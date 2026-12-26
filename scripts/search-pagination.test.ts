import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Collection,searchPages,searchPageSize,searchRoute} from '../src/components';
import {csSearchEntries} from '../src/cs/ComputerScience';
import type {PublicEntry} from '../src/content';
import {createSearch} from '../public/search-filter.js';
import {unpackIndex} from '../public/search-data.js';
import {searchIndex,packIndex} from './build-search';

function fixture(i:number):PublicEntry {
  const date='2026-10-19T00:00:00.000Z';
  return {id:'n'+i,title:'讲义 '+i,section:'notes',category:'',updated_at:date,created_at:date,sourcePath:'notes/n'+i+'.md',
    owner_id:'',subject:'',description:'',tags:'[]',body:'OnlyInBody '+i,source_url:'',status:'published',file_key:null,
    file_name:null,file_type:null,file_size:null,version:1,deleted_at:null,attachmentPath:null};
}

test('each static page contains at most 24 cards, without full text, and links to adjacent pages',()=>{
  const items=Array.from({length:1162-csSearchEntries.length},(_,i)=>fixture(i));
  const ids:string[]=[];
  for(let page=1;page<=searchPages(items);page++) {
    const html=renderToStaticMarkup(createElement(Collection,{items,page,client:'/search/version/search-client.js'}));
    const visible=[...html.matchAll(/data-entry-id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(visible.length,Math.min(1163-ids.length,searchPageSize));
    assert.doesNotMatch(html,/data-search=|OnlyInBody|data-collection=/i);
    if(page>1)assert.ok(html.includes('rel="prev" href="'+searchRoute(page-1)+'"'));
    if(page<searchPages(items))assert.ok(html.includes('rel="next" href="'+searchRoute(page+1)+'"'));
    ids.push(...visible);
  }
  assert.deepEqual(ids,[...[...items,...csSearchEntries].map(e=>e.id),'math/proof-methods']);
});

test('worker preserves ordering, excerpts, reading subtopics, deep algebra matches and CS; page bounds and no hits are safe',()=>{
  const items=Array.from({length:50},(_,i)=>fixture(i));
  items[48].readingTopics=['reading-types/detail'];
  items[49].category='algebra';
  items[49].sourcePath='problems/qws-algebra-v2.md';
  items[49].body+='\n## 第 8 章 八\n### 习题 8.1\n| 习题 8.1 第 26 题 | [PDF 第 20 页](/files/problems/qws.pdf#page=20) | — |';
  const search=createSearch(searchIndex(items,html=>html.replaceAll('href="/','href="/coffee-and-infinity/')));
  const find=(query:string,page=1,category='')=>search({query,page,category,size:searchPageSize});
  const last=find('onLYinbody',999);
  assert.equal(last.page,3);
  assert.equal(last.count,50);
  assert.equal(last.cards.length,2);
  assert.match(last.cards[0].html,/href="\/coffee-and-infinity\/notes\/n48\/"/);
  assert.equal(find('OnlyInBody',-2,'uncategorized').count,49);
  assert.equal(find('OnlyInBody',1,'reading-types').count,1);
  assert.equal(find('不存在的关键词').count,0);
  assert.equal(find('8.1 26',1,'algebra').cards[0].exercises[0].page,20);
  assert.equal(find('8.1 27',1,'algebra').count,0);
  assert.equal(find('数学证明的妙法与创造性思路').count,1);
  assert.match(find('证明方法',1,'math/proof-methods').cards[0].html,/href="\/coffee-and-infinity\/math\/proof-methods\/"/);
  assert.equal(find('Python',1,'cs').count,csSearchEntries.length);
});

test('both browser and JS catalogue decompressors preserve multilingual cards and every search key',async()=>{
  const data=searchIndex([fixture(0),fixture(1)],s=>s);
  const encoded=packIndex(JSON.stringify(data));
  assert.ok(encoded.length<Buffer.byteLength(JSON.stringify(data)));
  for(const decoder of [globalThis.DecompressionStream,null]){
    const actual=await unpackIndex(new Response(encoded),decoder);
    assert.deepEqual(actual,JSON.parse(JSON.stringify(data)));
    assert.equal(createSearch(actual)({query:'数学证明的妙法',category:'',page:1,size:24}).count,1);
  }
});
