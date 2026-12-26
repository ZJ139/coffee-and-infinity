// One source for the published book and its self-contained download.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import katex from 'katex';

const dir = 'assets/yau/physics/';
const shared = 'assets/knowledge-readers/';
const read = f=>readFile(f,'utf8');
const data = f=>readFile(f,'base64');
const [book,template,base,fonts,profiles,style,meta,lab,reader,engine] = await Promise.all([
  read(dir+'book.json'),read(dir+'reader.html'),read(shared+'katex.css'),read(shared+'text.css'),
  read(shared+'profiles.css'),read(dir+'reader.css'),read(dir+'meta.js'),read(dir+'lab.js'),
  read(dir+'reader.js'),data('node_modules/katex/dist/katex.min.js')
]);
const rows=JSON.parse(book);
assert.equal(new Set(rows.map(b=>b.id)).size,82);
assert.equal(rows.filter(b=>!b.exam).length,76);
assert.equal(rows.filter(b=>b.exam).length,6);
assert.equal(rows.flatMap(b=>b.body).filter(s=>s.startsWith('= ')).length,77);
assert.equal(rows.flatMap(b=>b.qs).length,170);
const styles=(base+fonts+profiles+style)
 .replace('__CILMath__',await data(shared+'CILMath.woff2'))
 .replace('__FandolSong__',await data(shared+'FandolSong.woff'))
 .replace('__FandolKai__',await data(shared+'FandolKai.woff'))
 .replace('__SourceSerif__',await data('public/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2'))
 .replace('__SongExtra__',await data(dir+'FandolSong-extra.woff'))
 .replace('__KaiExtra__',await data(dir+'FandolKai-extra.woff'))
 .replace('SHUSONG_DATA',await data(dir+'book-song.woff'));
assert.ok(!/url\(['"]?(?!data:)[a-zA-Z./]/.test(styles),'offline fonts must be embedded');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let count=0;
function math(text){
  const parts=text.split(/(\$\$.*?\$\$|\$[^$]*?\$)/g);
  return parts.map((s,i)=>{
    if(i%2===0){assert.ok(!s.includes('$'),'Unpaired formula delimiter in '+text);return esc(s);}
    const displayMode=s.startsWith('$$');
    const src=displayMode?s.slice(2,-2):s.slice(1,-1);
    const html=katex.renderToString(src,{displayMode,strict:'error',throwOnError:true,output:'htmlAndMathml',trust:false});
    count++;
    return '<span class="'+(displayMode?'mathblock':'imath')+'">'+html+'</span>';
  }).join('');
}
// Preserve a readable version in previewers without scripting. Rendering it
// here also checks every source expression before the Pages artifact exists.
const line=s=>{
  const [kind]=s.split(' ');
  const body=()=>math(s.slice(kind.length+1));
  switch(kind){
    case '%':return '';
    case '##':return '<h2>'+body()+'</h2>';
    case '=':return '<h3>例题　'+body()+'</h3>';
    case '!':return '<div class="key">'+body()+'</div>';
    case '~':return '<div class="caution">易错处　'+body()+'</div>';
    default:return '<p>'+math(s)+'</p>';
  }
};
const link=b=>'<a class="link" href="#'+b.id+'">'+b.id+'　'+esc(b.title)+'</a>';
const toc='<h1 id="guide">丘赛数学物理 · 自学讲义</h1>'+
  '<p>静态阅读版。用支持 JavaScript 的浏览器打开本文件，可切换字体、调节图形参数和记录进度。</p>'+
  '<p id="methods">阅读每讲的引导问题，遮住下一步推导尝试独立完成。先做两道随讲题，再用篇末题自评。</p>'+
  '<h2 id="map">全书目次</h2><div class="taglist">'+rows.map(link).join('')+'</div>';
const staticBook=toc+rows.map(b=>{
  assert.match(b.id,/^(?:[0-68]\.\d\d|E[1-6])$/);
  assert.equal(b.qs.length,b.exam?3:2);
  return '<section class="static-unit" id="'+b.id+'"><a href="#map">回目次</a><h1>'+b.id+'　'+math(b.title)+'</h1><p>'+math(b.hook)+'</p>'+
    (b.tags?'<p>'+math(b.tags)+'</p>':'')+b.body.map(line).join('')+
    b.qs.map(([q,h,a,score],i)=>'<section class="q"><h3>第 '+(i+1)+' 题</h3><p>'+math(q)+'</p>'+
     '<details><summary>提示</summary><p>'+math(h)+'</p></details>'+
     '<details><summary>完整解答</summary><p>'+math(a)+'</p>'+(score?'<p>'+math(score)+'</p>':'')+'</details></section>').join('')+'</section>';
}).join('\n');
assert.ok(count>=3246);
const compiled=template.replace('/*--KATEX--*/','').replace('/*--STYLE--*/',()=>styles)
 .replace('__BOOK__',()=>JSON.stringify(rows).replaceAll('<','\\u003c'))
 .replace('__KATEX__',()=>engine).replace('__PROGRAM__',()=>Buffer.from([meta,lab,reader].join('\n')).toString('base64'))
 .replace('<!--STATIC-->',()=>staticBook);
await mkdir('dist/math/yau',{recursive:true});
await writeFile('dist/math/yau/mathematical-physics.html',compiled);
console.log('Yau mathematical physics built: 76 lessons, 6 exams,',count,'strict KaTeX expressions.');

