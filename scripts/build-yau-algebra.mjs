// One file for both online and offline reading. Native MathML remains available
// without JavaScript. Interactive mode uses the site's own KaTeX font profiles.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import katex from 'katex';
import {staticReader} from '../assets/yau-algebra/static-reader.mjs';

const load=(name,format='utf8')=>readFile(new URL('../'+name,import.meta.url),format);
const shared=file=>load('assets/knowledge-readers/'+file);
const local=file=>load('assets/yau-algebra/'+file);
const data=JSON.parse(await local('book.json'));
assert.deepEqual([data.less.length,data.topics.length,data.pre.length,data.exam.length],[53,13,6,4]);
assert.equal(data.less.reduce((n,l)=>n+l.questions.length,0),116);
assert.equal(data.exam.reduce((n,l)=>n+l.questions.length,0),20);
let count=0;
function check(obj){
  if(obj && typeof obj==='object'){Object.values(obj).forEach(check);return}
  if(typeof obj!=='string')return;
  const text=obj.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g,(all,display,inline)=>{
    katex.renderToString(display||inline,{displayMode:!!display,trust:false,throwOnError:true,strict:'ignore'});
    count++;return '';
  });
  assert.ok(!text.includes('$'),'Unbalanced formula in '+obj);
}
check(data);
let n=1;
for(const [i,chapter] of data.topics.entries()){
  assert.equal(chapter.a,n);
  for(;n<=chapter.b;n++){
    const lesson=data.less[n-1];
    assert.ok(lesson.chapter===i && lesson.quiz.length===3 && lesson.txt.some(s=>s.startsWith('## 例题')));
    assert.ok(lesson.questions.every(q=>q.q && q.hint && q.ans.length));
  }
}
assert.equal(n,54);
const payload=JSON.stringify(data).replaceAll('<','\\u003c');
const fallback=staticReader(data);
const face=async name=>load('assets/knowledge-readers/'+name,'base64');
let css=[await shared('katex.css'),await shared('profiles.css'),await shared('text.css'),await local('reader.css')].join('\n')
  .replace('__BookSong__',await load('assets/yau-algebra/book-song.woff','base64'))
  .replace('__SourceSerif__',await load('public/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2','base64'))
  .replace('__CILMath__',await face('CILMath.woff2'));
for(const family of ['FandolSong','FandolKai']){
  // Explicit family fallback also works when a browser only uses the last matching @font-face.
  const extra=await load('assets/yau-algebra/'+family+'-extra.woff','base64');
  const rule='@font-face{font-family:'+family+';';
  css=css.replace(rule,'@font-face{font-family:'+family+'Extra;src:url(data:font/woff;base64,'+extra+') format("woff");font-display:swap}\n'+rule)
    .replace('__'+family+'__',await face(family+'.woff'));
}
const code=["'use strict';",await shared('exit.js'),await local('labs.js'),await local('reader.js')].join('\n');
const runtime=await load('node_modules/katex/dist/katex.min.js','base64');
const html=(await local('template.html')).replace('@@MATHCSS@@',()=>css).replace('@@MAINCSS@@','')
  .replace('@@NOSCRIPT@@',()=>fallback).replace('@@KATEX@@',()=>runtime)
  .replace('@@JS@@',()=>Buffer.from(code,'utf8').toString('base64')).replace('@@DATA@@',()=>payload);
assert.ok(!/@@\w+@@|__(?:CILMath|SourceSerif|BookSong|FandolSong|FandolKai)__/.test(html));
assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:|url\(["']?https?:/.test(html));
const target='dist/math/yau/algebra-number-theory/';
await mkdir(target,{recursive:true});
await writeFile(target+'reader.html',html);
console.log('Yau algebra and number theory:',count,'KaTeX checks,',data.less.length,'lectures,',Buffer.byteLength(html),'bytes');
