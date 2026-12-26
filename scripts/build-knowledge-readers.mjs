// One maintained source for the six courses and their combined offline edition.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import katex from 'katex';

const keys=['real-functions','real-functions-v1','complex-functions','abstract-algebra','differential-geometry','numerical-analysis'];
const text=file=>readFile(new URL('../assets/knowledge-readers/'+file,import.meta.url),'utf8');
const base64=file=>readFile(new URL('../'+file,import.meta.url),'base64');
const target=path.resolve('dist/knowledge');
const courses=await Promise.all(keys.map(async key=>JSON.parse(await text(key+'.json'))));
let total=0;
function check(tex,displayMode=false) {
  katex.renderToString(tex,{displayMode,strict:'error',throwOnError:true,trust:false});
  total++;
}
function inline(s){
  const parts=s.split('$');
  assert.ok(parts.length%2===1,'Unclosed math in '+s);
  parts.forEach((part,i)=>{if(i%2)check(part)});
}
for(const [i,c] of courses.entries()){
  assert.equal(c.key,keys[i]);
  c.chapters.forEach(inline);
  const numbers=new Set();
  for(const s of c.secs){
    assert.ok(!numbers.has(s.n) && c.chapters[s.ch-1] && s.cards.length,c.key+' '+s.n);
    numbers.add(s.n);
    inline(s.title);
    for(const card of s.cards){
      assert.equal(card.length,7);
      card.forEach((field,j)=>{assert.ok(field.trim());if(j===2)check(field,true);else inline(field)});
    }
  }
}
const [template,base,profiles,fonts,reader,logic,leave,runtime,lm,song,kai,serif]=await Promise.all([
  ...['template.html','katex.css','profiles.css','text.css','reader.css','reader.js','exit.js'].map(text),
  base64('node_modules/katex/dist/katex.min.js'),
  base64('assets/knowledge-readers/CILMath.woff2'),
  base64('assets/knowledge-readers/FandolSong.woff'),
  base64('assets/knowledge-readers/FandolKai.woff'),
  base64('public/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2')
]);
const styles=(base+profiles+fonts+reader).replace('__CILMath__',lm)
  .replace('__FandolSong__',song).replace('__FandolKai__',kai).replace('__SourceSerif__',serif);
const common=template.replace('__STYLES__',()=>styles).replace('__KATEX__',()=>runtime)
  .replace('__LOGIC__',()=>logic).replace('__LEAVE__',()=>leave);
await mkdir(target,{recursive:true});
for(const book of [...courses,null]){
  const slug=book?.key??'all';
  const data=JSON.stringify(book?[book]:courses).replaceAll('<','\\u003c');
  const html=common.replace('__TITLE__',(book?.name??'后续数学课程合订版')+' · 知识阅读器').replace('__DATA__',()=>data);
  assert.ok(!/__\w+__/.test(html.slice(0,html.indexOf('<body>')).replace(/data:[^"')]+/g,'')),slug+' unresolved placeholders');
  await writeFile(path.join(target,slug+'.html'),html);
}
console.log('Knowledge readers built:',courses.length+1,'HTML files,',total,'strict KaTeX checks');
