import {shareStandalone} from '../src/sharing.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,readdir,stat,appendFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import config from '../site.config.json' with {type:'json'};
import {deliverCourse,fromCollection} from './course-delivery.mjs';

const GB = 1_000_000_000;
const reportName = 'publication-capacity.json';
const sum = files => files.reduce((n,file)=>n+file.bytes,0);
export function checkBudgets(pages,readers) {
  for (const [label,n] of [['Pages 主站',pages],['知识阅读器分区',readers]]) {
    assert(Number.isSafeInteger(n) && n>=0, label+' 字节数无效');
    if(n>GB) throw new Error(label+' 超过独立的 1 GB 上限 '+(n-GB)+' 字节，已阻止发布。');
  }
}
async function bytesIn(dir) {
  let bytes=0;
  for(const item of await readdir(dir,{withFileTypes:true})) {
    const file=join(dir,item.name);
    assert(item.isDirectory()||item.isFile(),'无效发布文件 '+file);
    bytes+=item.isDirectory()?await bytesIn(file):(await stat(file)).size;
  }
  return bytes;
}

// Check all files against the actual previously published Git tree, not its branch name.
function storeTree(revision) {
  assert.match(revision,/^[0-9a-f]{40}$/);
  const records=execFileSync('git',['ls-tree','-z',revision],{encoding:'utf8',maxBuffer:32*1024*1024});
  return new Map(records.split('\0').filter(Boolean).map(line=>{
    const match=/^100644 blob ([a-f0-9]{40})\t([a-z0-9-]+\.html)$/.exec(line);
    assert(match,'阅读器分区出现意外文件');
    return [match[2],match[1]];
  }));
}
function deliveryCode(data,downloadOnly) {
  const source='('+deliverCourse.toString()+')('+JSON.stringify(data)+','+fromCollection.toString()+','+downloadOnly+');';
  assert(!/<\/script/i.test(source));
  return '<script>'+source+'</script>';
}
async function route(root,info) {
  const directory=join(root,'math',info.slug==='all'?'':info.slug,'index.html');
  const html=await readFile(directory,'utf8');
  assert(html.includes('data-knowledge-reader="'+info.slug+'"') && html.includes('</body>'),'缺少课程目录 '+info.slug);
  const title=info.title || '知识阅读器';
  const loader=shareStandalone('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title></head><body><p role="status">正在读取课程…</p><p><a href="../math/">返回数学目录</a></p>'+
    deliveryCode(info,false)+'</body></html>','knowledge/'+info.slug+'.html');
  await writeFile(join(root,'knowledge',info.slug+'.html'),loader);
  const code=deliveryCode(info,true);
  await writeFile(directory,html.replace('</body>',()=>code+'</body>'));
  return Buffer.byteLength(loader)+Buffer.byteLength(code);
}
export async function partition(root,revision,cacheCeiling=970_000_000) {
  const dir=join(root,'knowledge');
  const tree=revision?storeTree(revision):null;
  if(process.env.GITHUB_ACTIONS==='true') assert(tree,'发布需要核验阅读器分区');
  const files=[];
  const names=(await readdir(dir)).sort();
  assert(names.includes('all.html'));
  if(tree) assert.deepEqual([...tree.keys()].sort(),names,'阅读器分区文件清单不符');
  for(const name of names) {
    assert.match(name,/^[a-z0-9]+(-[a-z0-9]+)*\.html$/);
    const body=await readFile(join(dir,name));
    assert(body.length>0 && body.length<=90_000_000,'单份阅读器超过分区文件限制或为空 '+name);
    const sha256=createHash('sha256').update(body).digest('hex');
    if(tree) {
      const hash=createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex');
      assert.equal(hash,tree.get(name),'阅读器原件不符 '+name);
    }
    files.push({slug:name.slice(0,-5),bytes:body.length,sha256,local:true});
  }
  const readers=sum(files);
  let size=await bytesIn(root);
  checkBudgets(size-readers,readers);
  // Use one same-origin copy when a course can be reconstructed exactly.
  // Keep non-reconstructible volumes local until the existing overflow limit.
  if(tree) {
    const all=await readFile(join(dir,'all.html'),'utf8');
    const combined=files.find(f=>f.slug==='all');
    const singles=files.filter(f=>f!==combined).sort((a,b)=>b.bytes-a.bytes);
    const keepCombined=size-sum(singles)+12_000*files.length<=cacheCeiling;
    for(const file of [...singles,combined]) {
      if(size<=cacheCeiling && file===combined) break;
      const title=(await readFile(join(dir,file.slug+'.html'),'utf8')).match(/<title>([^<]*)<\/title>/)?.[1];
      const data={...file,revision,repo:config.repository,title};
      if(keepCombined && file!==combined) {
        let restored;
        try {restored=fromCollection(all,file.slug);} catch { /* separate course */ }
        if(restored && createHash('sha256').update(restored).digest('hex')===file.sha256)
          data.collection=new URL('knowledge/all.html',config.siteUrl).pathname+'?v='+combined.sha256.slice(0,16);
      }
      if(size<=cacheCeiling && !data.collection)continue;
      size+=await route(root,data)-file.bytes;
      file.local=false;
    }
  }
  const snapshot={pages:{limit:GB,bytes:0},readers:{limit:GB,bytes:readers,count:files.length,revision:revision||null},files};
  await writeFile(join(root,reportName),JSON.stringify(snapshot)+'\n');
  console.log('Standalone course readers:',files.length,readers,'bytes, direct Pages copies:',files.filter(f=>f.local).length);
  return snapshot;
}
export async function finalize(root) {
  const path=join(root,reportName);
  const snapshot=JSON.parse(await readFile(path,'utf8'));
  const base=await bytesIn(root)-(await stat(path)).size;
  let body;
  do {
    body=JSON.stringify(snapshot)+'\n';
    snapshot.pages.bytes=base+Buffer.byteLength(body);
  } while(body!==JSON.stringify(snapshot)+'\n');
  const {pages,readers}=snapshot;
  checkBudgets(pages.bytes,readers.bytes);
  await writeFile(path,body);
  const message='Pages: '+pages.bytes+' / '+GB+' bytes, remaining '+(GB-pages.bytes)+' bytes. Readers: '+readers.bytes+' / '+GB+' bytes, remaining '+(GB-readers.bytes)+' bytes.';
  console.log(message);
  if(pages.bytes>900_000_000) console.warn('::warning::主站剩余 '+((GB-pages.bytes)/1e6).toFixed(2)+' MB。新增独立知识阅读器使用课程分区。');
  if(process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,message+'\n');
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const root=resolve('dist');
  if(process.argv[2]!=='--final') await partition(root,process.env.COURSE_REVISION);
  await finalize(root);
}
