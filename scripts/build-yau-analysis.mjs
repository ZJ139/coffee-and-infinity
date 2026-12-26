// A single, self-contained reader serves the online link and the HTML download.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import katex from 'katex';

const root='assets/yau/analysis/', shared='assets/knowledge-readers/';
const text=path=>readFile(path,'utf8'), data=path=>readFile(path,'base64');
const [book,guide,template,css,fonts,profiles,style,plots,reader,exit,engine]=await Promise.all([
  text(root+'book.json'),text(root+'guide.json'),text(root+'template.html'),
  text(shared+'katex.css'),text(shared+'text.css'),text(shared+'profiles.css'),text(root+'reader.css'),
  text(root+'plots.js'),text(root+'reader.js'),text(shared+'exit.js'),data('node_modules/katex/dist/katex.min.js')
]);
const lessons=JSON.parse(book),tools=JSON.parse(guide);
const {parts,codes,topics,weeks,entry,priors,finals,refs}=tools;
const ids=lessons.map(l=>l.id);
assert.equal(ids.length,58);
assert.equal(new Set(ids).size,58);
assert.deepEqual(parts.map((_,p)=>lessons.filter(l=>l.p===p).length),[17,17,19,5]);
assert.deepEqual(topics.map(t=>t.length),[7,8,7]);
assert.equal(weeks.length,12);
assert.deepEqual(weeks.flatMap(w=>w[1].split(' ')).sort(),[...ids].sort());
assert.equal(entry.length,9);
assert.equal(priors.length,10);
assert.equal(finals.length,6);
const song='@font-face{font-family:BookSong;font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,'+
  await data(root+'book-song.woff2')+') format("woff2");unicode-range:U+2E80-9FFF,U+F900-FAFF,U+FF00-FFEF,U+2000-206F}';
const extras=(await Promise.all(['FandolSong','FandolKai'].map(async family=>
  '@font-face{font-family:'+family+'Extra;src:url(data:font/woff;base64,'+
  await data(root+family+'-extra.woff')+') format("woff");font-display:swap}'
))).join('');
const styles=(song+css+fonts+extras+profiles+style)
  .replace('__CILMath__',await data(shared+'CILMath.woff2'))
  .replace('__FandolSong__',await data(shared+'FandolSong.woff'))
  .replace('__FandolKai__',await data(shared+'FandolKai.woff'))
  .replace('__SourceSerif__',await data('public/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2'));
assert.ok(!/url\(['"]?(?!data:)[a-zA-Z./]/.test(styles),'Offline fonts must be embedded');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let count=0;
function math(s){
  return s.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g).map((chunk,i)=>{
    if(i%2===0){assert.ok(!chunk.includes('$'),'Unpaired TeX in '+s);return esc(chunk);}
    const displayMode=chunk.startsWith('$$'),n=displayMode?2:1;
    count++;
    return katex.renderToString(chunk.slice(n,-n),{displayMode,strict:'error',throwOnError:true,trust:false,output:'htmlAndMathml'});
  }).join('');
}
const paragraphs=s=>s.split('~~').map(p=>'<p>'+math(p)+'</p>').join('');
const fold=(label,body)=>'<details><summary>'+label+'</summary>'+paragraphs(body)+'</details>';
const link=id=>{assert.ok(ids.includes(id));return '<a href="#'+id+'">'+id+'</a>';};
const links=s=>s.split(' ').map(link).join('　');
// Check each formula at build time and provide an equally navigable no-script edition.
const chapters=lessons.map(({id,title,ask,blocks,p,topic})=>{
  assert.equal(id,codes[p]+String(lessons.filter(l=>l.p===p).findIndex(l=>l.id===id)+1).padStart(2,'0'));
  assert.ok(p===3||topics[p][topic-1]);
  assert.equal(blocks.filter(b=>b[0]==='例题').length,1);
  assert.deepEqual(blocks.slice(-6).map(b=>b[0]),['练习','提示','题解','练习','提示','题解']);
  return '<section id="'+id+'"><a href="#map">返回目次</a><h2>'+id+'　'+math(title)+'</h2>'+paragraphs(ask)+
    blocks.map(([kind,body])=>{
      if(['提示','题解','证明','解答'].includes(kind))return fold(kind,body);
      if(kind==='节')return '<h3>'+math(body)+'</h3>';
      return (kind==='段'?'':'<h3>'+kind+'</h3>')+paragraphs(body);
    }).join('')+'</section>';
}).join('\n');
assert.ok(count>=3327,'Incomplete lecture formulas');
const toc='<h1 id="home">分析与微分方程 · 丘赛自学讲义</h1>'+
  '<p>静态阅读版。开启 JavaScript 后，可以使用交互图、切换字体、记录笔记和自评。</p>'+
  '<p id="review"><a href="#plan">十二周计划</a>　<a href="#test">入门自测</a>　<a href="#final">分编闭卷自测</a></p>'+
  '<h2 id="map">大纲与目次</h2>'+parts.map((part,p)=>'<h2 id="part'+p+'">'+part+'</h2>'+
    (topics[p]||[]).map((t,j)=>'<p>'+math(t)+'　'+lessons.filter(l=>l.p===p&&l.topic===j+1).map(l=>link(l.id)).join('　')+'</p>').join('')+
    lessons.filter(l=>l.p===p).map(l=>'<p>'+link(l.id)+'　'+math(l.title)+'</p>').join('')+
    (refs[p]||[]).map(row=>paragraphs(row.join('　'))).join('')).join('');
const plan='<h2 id="plan">十二周计划</h2>'+weeks.map(([t,s,goal],i)=>'<h3>第 '+(i+1)+' 周　'+math(t)+'</h3>'+links(s)+paragraphs(goal)).join('');
const test='<h2 id="test">入门自测</h2>'+entry.map(([q,options,right,why],i)=>
  paragraphs((i+1)+'. '+q)+paragraphs(options.map((o,j)=>'ABC'[j]+'. '+o).join('　'))+fold('答案与解释','ABC'[right]+'　'+why)).join('');
const prep='<h2>先修工具</h2>'+priors.map(([s,title,body])=>'<h3>'+math(title)+'</h3>'+links(s)+paragraphs(body)).join('');
const finalsHtml='<h2 id="final">分编闭卷自测</h2>'+finals.map(([code,title,s,q,h,a,rubric],i)=>
  '<h3'+(i%2===0?' id="final:g'+i/2+'"':'')+'>'+parts[codes.indexOf(code)]+'　'+math(title)+'</h3>'+links(s)+paragraphs(q)+fold('提示',h)+fold('解答与评分',a+'~~'+rubric)).join('');
const program=[
  'const lessons=JSON.parse(document.getElementById("analysis-book").textContent)',
  'const {parts,en,cn,roman,codes,leads,topics,refs,weeks,entry,synth,finals,priors}='+JSON.stringify(tools),
  plots,reader,exit
].join('\n;\n');
const blocks={css:styles,static:toc+plan+test+prep+chapters+finalsHtml,
  data:JSON.stringify(lessons).replaceAll('<','\\u003c'),katex:engine,program:Buffer.from(program).toString('base64')};
const html=template.replace(/@@(\w+)@@/g,(_,token)=>{assert.ok(blocks[token]);return blocks[token];});
const output='dist/math/yau/analysis-differential-equations/';
await mkdir(output,{recursive:true});
await writeFile(output+'reader.html',html);
console.log('Yau analysis built: 58 lectures, 116 exercises, 3 assessments,',count,'strict KaTeX expressions.');
