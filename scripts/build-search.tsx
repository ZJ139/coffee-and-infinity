import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createHash} from 'node:crypto';
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {algebraContext,isAlgebraIndex} from '../src/AlgebraDirectory';
import {EntryRow,entrySearchText} from '../src/components';
import {CsSearchRow,csSearchEntries} from '../src/cs/ComputerScience';
import type {PublicEntry} from '../src/content';

// Serialize only public search fields. Cards use the same React markup, math
// URLs and repository prefix as the static pages. No raw Markdown becomes HTML.
export function searchIndex(items:PublicEntry[],prefix:(html:string)=>string) {
  // React may hoist image preload hints before the article when rendering
  // a math label in isolation. Those hints belong only in the static page head.
  const card=(row:React.ReactElement)=>prefix(renderToStaticMarkup(row).replace(/^(?:<link rel="preload"[^>]*>)+/,''));
  return [
    ...items.map(e=>({
      category:e.category, topics:e.readingTopics,
      context:isAlgebraIndex(e)?algebraContext(e):undefined,
      algebra:isAlgebraIndex(e)?e.body:undefined,
      text:entrySearchText(e),
      html:card(<EntryRow e={e} filter="paged"/>),
    })),
    ...csSearchEntries.map(row=>({
      category:row.category, text:row.text,
      html:card(<CsSearchRow row={row}/>),
    })),
  ];
}

export async function buildSearch(output:string,items:PublicEntry[],prefix:(html:string)=>string) {
  const json=JSON.stringify(searchIndex(items,prefix));
  const scripts=['search-client.js','search-worker.js','search-filter.js','algebra-index.js'];
  const hash=createHash('sha256').update(json);
  for(const file of scripts)hash.update(await readFile(path.join(output,file)));
  const dir='search/'+hash.digest('hex').slice(0,16);
  await mkdir(path.join(output,dir),{recursive:true});
  for(const file of scripts)await rename(path.join(output,file),path.join(output,dir,file));
  await writeFile(path.join(output,dir,'index.json'),json);
  return '/'+dir+'/search-client.js';
}
