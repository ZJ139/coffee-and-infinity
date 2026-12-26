import {shareStandalone} from '../src/sharing.mjs';
// Build the offline reader and the three public downloads from one handout.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const src='assets/proof-methods/', common='assets/knowledge-readers/';
const text=file=>readFile(file,'utf8');
const digest=b=>createHash('sha256').update(b).digest('hex');
export const hashes={
  'proof-methods.zip':'141a33d7efa839e6f85e29e20dfff26ee1d251e04bc0fc6faa05ad2c010f8c01',
  'proof-methods.pdf':'c67be058cbe096a4682893b84659c9adee63c7806b7c21a336c756c5d62abd1f',
  'proof-methods.tex':'26a235fb40d930ef7a61e5ee1285130b954d97f9c959043f1ab1f1310107e3dd'
};
export async function compileProof(){
  const pack=Buffer.concat(await Promise.all([0,1,2,3].map(i=>readFile(src+'pack/part-0'+i))));
  assert.equal(digest(pack),hashes['proof-methods.zip']);
  const original=JSON.parse(execFileSync('python3',['-c',[
    'import sys, zipfile, base64, json, io',
    'with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as z:',
    '    assert len(z.namelist()) == 3 and z.testzip() is None',
    '    print(json.dumps({n.rsplit(".",1)[1]:base64.b64encode(z.read(n)).decode() for n in z.namelist()}))'
  ].join('\n')],{input:pack,maxBuffer:8e6,encoding:'utf8'}));
  const downloads={'proof-methods.zip':pack,'proof-methods.pdf':Buffer.from(original.pdf,'base64'),'proof-methods.tex':Buffer.from(original.tex,'base64')};
  for(const [file,bytes] of Object.entries(downloads))assert.equal(digest(bytes),hashes[file]);
  const offline=Buffer.from(original.html,'base64');
  assert.equal(digest(offline),'50e27e20ae71a9f346f3ba803eb7506ceafe9a2fb7a74153af8ce46e97fdce9b');
  const runtime=Buffer.from(offline.toString().match(/<script>([\s\S]*?)<\/script>/)[1]);
  assert.equal(digest(runtime),'76efd111de93758031e773af182f3ddde256a7582dd7bf2a3bf31b6ae388c53e');
  const data=JSON.parse(await text(src+'book.json'));
  assert.equal(data.groups.length,5);
  assert.equal(data.methods.length,60);
  assert.equal(data.related.length,60);
  assert.equal(data.guide.length,4);
  assert.equal(data.paths.length,11);
  for(const m of data.methods)assert(m.length===17&&m.every(s=>typeof s==='string'&&s.trim()));
  data.kind='proof-methods';
  data.fractions=JSON.parse(await text(src+'fractions.json'));
  const [tpl,base,profiles,fonts,reader,logic,leave,layout,css,app]=await Promise.all([
    ...['template.html','katex.css','profiles.css','text.css','reader.css','reader.js','exit.js'].map(file=>text(common+file)),
    text('assets/cmc/reader.css'),text(src+'reader.css'),text(src+'reader.js')
  ]);
  let style=[base,profiles,fonts,await text(src+'glyphs.css'),reader,layout,css].join('\n');
  for(const [name,file] of Object.entries({FandolSongExtra:src+'FandolSong-extra.woff',FandolKaiExtra:src+'FandolKai-extra.woff',CILMath:common+'CILMath.woff2',FandolSong:common+'FandolSong.woff',FandolKai:common+'FandolKai.woff',SourceSerif:'public/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2'})){
    style=style.replace('__'+name+'__',await readFile(file,'base64'));
  }
  assert(!/__\w+__/.test(style.replace(/data:[^"')]+/g,'')));
  // Use the existing competition entry point only in this volume's copy.
  assert(logic.includes("DATA.kind==='cmc'")&&logic.includes('window.startCompetition('));
  const shell=logic.replace("DATA.kind==='cmc'","DATA.kind==='proof-methods'").replace('window.startCompetition(','window.startProofMethods(')
    .replace('设置、书签和掌握记录','阅读设置和收藏');
  const ids=['quick','paths','guide','sources','answers','saved','find',...data.methods.flatMap((_,i)=>['m/','a/'].map(s=>s+String(i+1).padStart(2,'0')))];
  const anchors='<div hidden>'+ids.map(id=>'<span id="'+id+'"></span>').join('')+'</div>';
  const html=tpl.replace('__TITLE__','数学证明的妙法与创造性思路 · Coffee &amp; Infinity')
    .replace('搜索知识点、方法或节号','搜索方法、例题或题源').replaceAll('>课程<','>资料<').replaceAll('>书签<','>收藏<')
    .replace('课程与下载','证明手册与下载').replace('__STYLES__',()=>style).replace('__KATEX__',()=>runtime.toString('base64'))
    .replace('__DATA__',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('__LEAVE__',()=>leave)
    .replace('<script id="logic">__LOGIC__</script>',()=>anchors+'<script id="logic" src="data:text/javascript;base64,'+Buffer.from(app+'\n;'+shell).toString('base64')+'"></script>');
  assert(html.includes('id="logic" src=') && !html.includes('__DATA__'));
  return {data,pack,downloads,html:shareStandalone(html,'math/proof-methods/reader.html',
    '从题目条件和目标选择证明方法，查阅 60 种方法、120 道例题及 60 道练习的解答。')};
}

export function checkMath(data,katex){
  const {fractions,...book}=data;
  let total=0;
  JSON.stringify(book,(_,s)=>{
    if(typeof s==='string'&&s.includes('$')){
      const rest=s.replace(/(\$\$?)([^$]+)\1/g,(_,delim,tex)=>{
        const result=katex.renderToString(fractions[tex]??tex,{displayMode:delim==='$$',output:'htmlAndMathml',strict:'error',throwOnError:true,trust:false});
        assert(result.includes('class="katex-mathml"')&&result.includes('class="katex-html"')&&!result.includes('katex-error'),tex);
        total++;
        return '';
      });
      assert(!rest.includes('$'),s);
    }
    return s;
  });
  assert.equal(total,2773);
  return total;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {html,data,downloads}=await compileProof();
  const total=checkMath(data,(await import('katex')).default);
  const dir='dist/math/proof-methods';
  await mkdir(dir,{recursive:true});
  for(const [name,buf] of Object.entries({...downloads,'reader.html':html}))await writeFile(join(dir,name),buf);
  console.log('Proof methods: 60 methods, 120 examples, 60 practice solutions,',total,'TeX occurrences checked.');
}
