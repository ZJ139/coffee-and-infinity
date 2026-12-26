import {verifyProofMethods} from './verify-proof-methods.mjs';
import {verifyCmcReader} from './verify-cmc-reader.mjs';
import {verifyCmc} from './verify-cmc.mjs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import config from '../site.config.json' with {type:'json'};
import {partition,checkBudgets} from './course-capacity.mjs';

const revision=process.env.COURSE_REVISION;
assert.match(revision,/^[0-9a-f]{40}$/);
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch();
const base=new URL(config.siteUrl);
async function checkLive(){
  const page=await browser.newPage();
  const url=new URL('manage/',base);
  url.searchParams.set('capacity',revision);
  const [res]=await Promise.all([
    page.waitForResponse(r=>new URL(r.url()).pathname===base.pathname+'publication-capacity.json'),
    page.goto(url.href,{waitUntil:'domcontentloaded'})
  ]);
  assert.equal(res.status(),200);
  const {pages,readers,files}=await res.json();
  assert.equal(readers.revision,revision);
  assert.equal(readers.count,files.length);
  assert.equal(readers.bytes,files.reduce((n,f)=>n+f.bytes,0));
  assert.equal(pages.limit,1e9);
  assert.equal(readers.limit,1e9);
  checkBudgets(pages.bytes,readers.bytes);
  const meters=page.locator('#publication-capacity meter');
  await meters.first().waitFor({state:'attached'});
  assert.deepEqual(await meters.evaluateAll(els=>els.map(e=>e.value)),[pages.bytes,readers.bytes]);
  console.log('Verified publication capacity on Pages:',JSON.stringify({pages,readers}));
}
async function stress(){
  const tmp=await mkdtemp(join(tmpdir(),'course-check-'));
  try {
    const dir=join(tmp,'knowledge');
    await mkdir(dir);
    const names=execFileSync('git',['ls-tree','--name-only',revision],{encoding:'utf8'}).trim().split('\n');
    const slug='numerical-analysis';
    const key=slug+'.html';
    let original;
    for(const name of names) {
      assert.match(name,/^[a-z0-9-]+\.html$/);
      const bytes=execFileSync('git',['show',revision+':'+name],{maxBuffer:100_000_000});
      if(name===key) original=bytes;
      await writeFile(join(dir,name),bytes);
      const id=name.slice(0,-5);
      const course=join(tmp,'math',id==='all'?'':id);
      await mkdir(course,{recursive:true});
      await writeFile(join(course,'index.html'),'<!doctype html><body><nav data-knowledge-reader="'+id+'"><a href="../../knowledge/'+name+'" download="reader.html">Save</a></nav></body>');
    }
    const report=await partition(tmp,revision,0);
    assert(report.files.every(f=>!f.local));
    const ctx=await browser.newContext({acceptDownloads:true});
    ctx.setDefaultTimeout(75000);
    // A local secure origin on localhost, with actual cross-origin GitHub requests.
    await ctx.route('http://localhost/**',async route=>{
      const path=new URL(route.request().url()).pathname;
      if(!['/knowledge/'+key,'/math/'+slug+'/'].includes(path))return route.fulfill({status:404});
      const file=path.endsWith('/')?path+'index.html':path;
      await route.fulfill({contentType:'text/html;charset=utf-8',body:await readFile(join(tmp,file))});
    });
    const page=await ctx.newPage();
    await page.goto('http://localhost/math/'+slug+'/');
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('a').click()]);
    assert(original.equals(await readFile(await download.path())),'分流后的下载内容不符');
    await page.goto('http://localhost/knowledge/'+key);
    await page.locator('main .card .formula .katex').first().waitFor();
    assert.equal(await page.locator('.katex-error').count(),0);
    assert.equal(JSON.parse(await page.locator('#books').textContent())[0].key,slug);
    await ctx.setOffline(true);
    await page.setContent(original.toString('utf8'),{waitUntil:'domcontentloaded'});
    await page.locator('main .card .formula .katex').first().waitFor();
    await ctx.close();
    console.log('Verified forced overflow, online reading and byte-identical offline HTML:',revision,key,original.length);
  } finally {await rm(tmp,{force:true,recursive:true});}
}
try {
  const live=process.argv.includes('--live');
  await verifyCmc(browser,base,live);
  await verifyCmcReader(browser,base,live);
  await verifyProofMethods(browser,base,live);
  if(live)await checkLive();else await stress();
}
finally {await browser.close();}
