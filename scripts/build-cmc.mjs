import {shareStandalone} from '../src/sharing.mjs';
// The archive is authoritative. Only the downloadable file, never the parts,
// is served. Building in verification and in publication uses the same input.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {algebraSlug} from '../public/algebra-index.js';
import {attachCmcCourses} from './cmc-courses.mjs';
const text=f=>readFile(f,'utf8');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const hashes={
 'cmc-complete.zip':'0c664eb72e118f6a74bad041b08b57473f6cb6690b9d44c4e6291f8f795e66b6',
 'solutions.pdf':'b5874619fee32fba81842bccfde5098e2170ce0a5ab50c4208a5d7279225c793',
 'training.pdf':'4f93753631c8e04dd2258515923beb9be34de234f1232e098f4001217e60a967'
};
const ode={'5-05':'1.2','6-08':'3.3','13-04':'1.2','14-04':'1.1','15-04':'1.3','16-04':'1.3','17-04':'2.3'};
const assets='assets/knowledge-readers/';
export async function compileCmc(){
  const pack=Buffer.concat(await Promise.all(Array.from({length:9},(_,i)=>readFile('assets/cmc/pack/part-0'+i))));
  assert.equal(hash(pack),hashes['cmc-complete.zip']);
  const raw=execFileSync('python3',['-c',`
from io import BytesIO
from zipfile import ZipFile
import sys
with ZipFile(BytesIO(sys.stdin.buffer.read())) as z:
    assert z.testzip() is None
    assert sum(n.startswith('cards/') and n.endswith('.md') for n in z.namelist())==168
    sys.stdout.buffer.write(z.read('CMC决赛高年级组_逐题分析与解答.html'))
`],{input:pack,maxBuffer:16e6,encoding:'utf8'});
  const data=JSON.parse(raw.match(/id="db">([\s\S]*?)<\/script>/)[1]);
  const paper=JSON.parse(raw.match(/id="paper">([\s\S]*?)<\/script>/)[1]);
  const runtime=Buffer.from(raw.match(/<script>([\s\S]*?)<\/script>/)[1]);
  assert.equal(hash(runtime),'103a53763cc033bba8d175bf3f0ba597c3505c9b6747dd3f2c7bc2a6bfcc8ae7');
  data.kind='cmc';data.fractions=JSON.parse(await text('assets/cmc/fractions.json'));
  const ids=data.rows.map(q=>q.id);
  assert.equal(new Set(ids).size,168);
  assert.equal(data.stat.hot.length,341);
  assert.deepEqual(data.train.flatMap(g=>g.ids).sort(),[...ids].sort());
  // Both books contain several dozen sections under a single stable URL.
  // Use their real Markdown headings for both primary and secondary links.
  const books=await Promise.all([
    ['高代绿皮','problems/green-algebra-v0.md'],['丘氏解几','notes/qiu-analytic-geometry-summary.md']
  ].map(async ([label,file])=>{
    const source=await text('content/'+file);
    const headings=new Map([...source.matchAll(/^### ((?:习题 )?(\d+\.\d+) .+)$/gm)].map(m=>[m[2],algebraSlug(m[1])]));
    return {label,headings};
  }));
  for(const q of data.rows){
    for(const [name,url] of [['course','link'],['other','olink']]){
      const book=books.find(b=>q[name]?.startsWith(b.label));
      if(!q[url]||!book)continue;
      const n=q[name].match(/§(\d+\.\d+)/)[1];
      const anchor=book.headings.get(n);
      assert(anchor,'缺少题目对应的小节 '+q.id+' '+q[name]);
      q[url]=q[url].split('#')[0]+'#'+anchor;
    }
    // Break the long identity at minus signs without changing its terms.
    if(q.id==='17-06')q.question=q.question
      .replace('^\\top-(I-AA^','^\\top\\\\&\\quad{}-(I-AA^')
      .replace('^{-1}-(I-BB^','^{-1}\\\\&\\quad{}-(I-BB^');
    if(ode[q.id])q.link+='#section-'+ode[q.id].replace('.','-');
    if(q.id==='12-12')q.chapter='概率论（建议） §3.3 独立和的极限定理';
    assert(q.question&&q.sol&&q.chapter&&q.tags.length&&q.imgs.every(([n])=>paper[n]));
  }
  const [tpl,base,profiles,fonts,reader,logic,leave,css,cmc]=await Promise.all([
    ...['template.html','katex.css','profiles.css','text.css','reader.css','reader.js','exit.js'].map(f=>text(assets+f)),
    text('assets/cmc/reader.css'),text('assets/cmc/reader.js')
  ]);
  let styles=[base,profiles,fonts,reader,css].join('\n');
  for(const [token,file] of Object.entries({CILMath:assets+'CILMath.woff2',FandolSong:assets+'FandolSong.woff',FandolKai:assets+'FandolKai.woff',SourceSerif:'public/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2'})){
    styles=styles.replace('__'+token+'__',await readFile(file,'base64'));
  }
  assert(!/__\w+__/.test(styles.replace(/data:[^"')]+/g,'')));
  const routes=['index','level','years','read','course','plan',...ids.map(id=>'q/'+id),...data.train.map((_,i)=>'group/'+(i+1))];
  const anchors='<div hidden>'+routes.map(id=>'<span id="'+id+'"></span>').join('')+'</div>';
  const safeJson=value=>JSON.stringify(value).replaceAll('<','\\u003c');
  const html=tpl.replace('__TITLE__','全国大学生数学竞赛 · 决赛高年级组 · Coffee &amp; Infinity')
    .replace('搜索知识点、方法或节号','搜索题号、考点或课程')
    .replaceAll('>课程<','>资料<').replace('课程与下载','竞赛资料与下载')
    .replace('__STYLES__',()=>styles).replace('__KATEX__',()=>runtime.toString('base64'))
    .replace('__DATA__',()=>safeJson(data)).replace('__LEAVE__',()=>leave)
    .replace('<script id="logic">__LOGIC__</script>',()=>anchors+'<script type="application/json" id="paper">'+safeJson(paper)+'</script>'+
      '<script id="logic" src="data:text/javascript;base64,'+Buffer.from(cmc+'\n;'+logic).toString('base64')+'"></script>');
  return {data,pack,html:shareStandalone(html,'math/cmc/reader.html',
    '全国大学生数学竞赛第 5 至 17 届高年级组决赛 168 题，按届次、考点和课程查阅题解与专题训练。')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=resolve('dist'), dir=join(root,'math/cmc');
  const {data,pack,html}=await compileCmc();
  const {default:katex}=await import('katex');
  let n=0;
  function check(v){
    if(typeof v==='string'){
      for(const m of v.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g)){
        const tex=m[1]||m[2];
        katex.renderToString(data.fractions[tex]??tex,{displayMode:!!m[1],strict:'error',throwOnError:true,trust:false});n++;
      }
    }else if(v&&typeof v==='object')Object.values(v).forEach(check);
  }
  check(data.rows);assert(n>4000);
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'cmc-complete.zip'),pack);
  await writeFile(join(dir,'reader.html'),html);
  for(const [name,digest] of Object.entries(hashes))assert.equal(hash(await readFile(join(dir,name))),digest);
  await attachCmcCourses(root,data.rows);
  console.log('CMC archive verified. Questions:',data.rows.length,'math checks:',n);
}
