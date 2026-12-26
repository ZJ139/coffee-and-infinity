import {shareStandalone} from '../src/sharing.mjs';
// One maintained source for the courses and their combined offline edition.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import katex from 'katex';

const keys=['real-functions','real-functions-v1','complex-functions','abstract-algebra','differential-geometry','numerical-analysis','ordinary-differential-equations'];
const text=file=>readFile(new URL('../assets/knowledge-readers/'+file,import.meta.url),'utf8');
const base64=file=>readFile(new URL('../'+file,import.meta.url),'base64');
const target=path.resolve('dist/knowledge');
const courses=await Promise.all(keys.map(async key=>JSON.parse(await text(key+'.json'))));
const ode=courses.find(book=>book.key==='ordinary-differential-equations');
const figures=[
  ['两条特征直线和双曲线轨道','鞍点的稳定直线与不稳定直线',460],
  ['左右两个中心与同宿分界线','橙线为 $E=0$ 的分界线，内、外蓝线分别对应负能量与正能量。',640],
  ['单位圆两侧的轨线逆时针趋向圆周','吸引两侧轨线的单位圆',460],
  ['端点值为零、在分界处连续的两段直线','固定 $s$ 时的 Green 函数',420]
];
ode.figures=await Promise.all(figures.map(async ([alt,caption,width],i)=>({
  alt,caption,width,data:await base64('assets/knowledge-readers/ode/'+(i+1)+'.svg')
})));
ode.files={
  pdf:await base64('public/math/'+ode.key+'/lecture.pdf'),
  tex:await base64('public/math/'+ode.key+'/lecture.tex')
};
let total=0;
function validateText(s) {
  const prose=s.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g,(_,block,phrase)=>{
    check(block||phrase,Boolean(block));return '';
  });
  assert.ok(!prose.includes('$')&&!prose.includes('\\'),'Unparsed lecture text '+prose);
}
for (const f of ode.figures)validateText(f.caption);
const blocks=ode.secs.flatMap(s=>s.lesson);
for(const [kind,count] of [['thm',19],['ex',15],['test',5]])
  assert.equal(blocks.filter(d=>d.kind===kind).length,count);
assert.deepEqual(blocks.filter(d=>d.fig).map(d=>d.fig),[1,2,3,4]);
for(const d of blocks){
  for(const field of ['title','body','proofidea','hint','solution'])if(d[field])validateText(d[field]);
  if(d.kind==='thm')assert.ok(d.proofidea);
  if(['test','ex'].includes(d.kind))assert.ok(d.solution);
}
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
  await writeFile(path.join(target,slug+'.html'),shareStandalone(html,'knowledge/'+slug+'.html'));
}
console.log('Knowledge readers built:',courses.length+1,'HTML files,',total,'strict KaTeX checks');
