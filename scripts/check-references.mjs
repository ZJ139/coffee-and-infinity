const flagged = [
  "https://zh.d2l.ai/",
  "https://dictionary.cambridge.org/grammar/british-grammar/comparison-clauses-bigger-than-we-had-imagined",
  "http://www.Straitford.com",
  "https://www.nature.com/articles/s43247-024-01908-4",
  "https://www.nature.com/articles/498138a",
  "https://dictionary.cambridge.org/grammar/british-grammar/cleft-sentences-it-was-in-june-we-got-married",
  "https://dictionary.cambridge.org/dictionary/english/address",
  "https://dictionary.cambridge.org/dictionary/english/mark",
  "https://dictionary.cambridge.org/dictionary/english/qualified",
  "https://dictionary.cambridge.org/dictionary/english/trial",
  "https://www.collinsdictionary.com/dictionary/english/place",
  "https://epubs.siam.org/doi/10.1137/0132058",
  "https://www.math.unl.edu/~apeterson1/pub/bpexp.pdf"
];
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({channel:'chrome'});
const evidence=(...args)=>console.log('RECHECK',JSON.stringify(args));
async function check(url, match) {
  const page=await browser.newPage({acceptDownloads:false});
  await page.route(/\.(png|jpe?g|gif|mp4|webp|woff2?)(\?|$)/i,r=>r.abort());
  try {
    const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:23000});
    await page.waitForTimeout(900);
    evidence(url,res?.status(),page.url(),await page.title(),(await page.locator('body').innerText({timeout:3000})).replace(/\s+/g,' ').slice(0,140));
    if(match) {
      const items=await page.locator('a[href]').evaluateAll(aa=>aa.map(a=>[a.innerText.trim().slice(0,80),a.href,(a.closest('li,tr,p')?.innerText||'').trim().slice(0,170)]));
      evidence('citation',url,items.filter(i=>match.test(i.join(' '))).slice(0,9));
    }
  } catch(e){evidence(url,e.message.split('\n')[0]);}
  finally {await page.close();}
}
async function pdf(url){
  try {
    const r=await fetch(url,{signal:AbortSignal.timeout(23000)});
    const mime=r.headers.get('content-type');
    if(!r.ok||!mime?.includes('pdf'))return evidence(url,r.status,r.url,mime);
    const input=Buffer.from(await r.arrayBuffer());
    const out=spawnSync('pdftotext',['-f','1','-l','1','-','-'],{input,timeout:4000});
    evidence(url,r.status,r.url,mime,input.length,out.stdout?.toString().replace(/\s+/g,' ').slice(0,190));
  }catch(e){evidence(url,e.cause?.message||e.message);}
}
async function doi(doi){
  try {
    const meta=await fetch('https://api.crossref.org/works/'+doi,{signal:AbortSignal.timeout(16000)});
    const m=(await meta.json()).message;
    const r=await fetch('https://doi.org/'+doi,{redirect:'manual',signal:AbortSignal.timeout(14000)});
    evidence(doi,meta.status,m.title,m.resource?.primary?.URL,r.status,r.headers.get('location'));
  }catch(e){evidence(doi,e.message);}
}
const tasks=[
async()=>{
  const u='https://web.mst.edu/~bohner/sample.pdf';
  await pdf(u);
  await check(u);
  const r=await fetch(u,{signal:AbortSignal.timeout(20000)});
  if(!r.ok)return;
  const input=Buffer.from(await r.arrayBuffer());
  const doc=spawnSync('pdftotext',['-','-'],{input,timeout:7000}).stdout.toString();
  const pages=doc.split('\f').filter(p=>p.trim());
  evidence('Sample contents',pages.length,pages.slice(0,8).map((p,i)=>[i+1,p.trim().replace(/\s+/g,' ').slice(0,85)]),pages.map((p,i)=>/the time scales calculus|right-dense|forward jump|right-scattered|delta derivative/i.test(p)?i+1:0).filter(Boolean).slice(0,45));
  evidence('Sample metadata',spawnSync('pdfinfo',['-'],{input,timeout:6000}).stdout.toString().split('\n').filter(l=>/^(Author|Title|Pages|Subject):/.test(l)));
},
async()=>{
  for (const u of ['https://doi.org/10.1007/978-1-4612-0201-1_1','https://worldview.ranenetwork.com/','https://www.stratfor.com/','https://web.mst.edu/~bohner/sample.pdf']){
    try {const r=await fetch(u,{method:'HEAD',headers:{'User-Agent':'Coffee-Infinity-Link-Audit/1.0 (+https://zj139.github.io/coffee-and-infinity/)'},signal:AbortSignal.timeout(16000)});evidence('HTTP audit',u,r.status,r.url,r.headers.get('content-type'));}catch(e){evidence(u,e.message);}
  }
},
async()=>{
  const address=flagged.find(s=>s.includes('collinsdictionary'));
  const r=await fetch('https://archive.org/wayback/available?url='+encodeURIComponent(address),{signal:AbortSignal.timeout(20000)});
  if (r.ok)evidence('Archived status only, not a current 200',address,(await r.json()).archived_snapshots?.closest);
  else evidence('Archived status unavailable',r.status);
}
];
try {await Promise.allSettled(tasks.map(t=>t())).then(rr=>rr.forEach(r=>{if(r.reason)evidence('Check error',r.reason.message)}));} finally {await browser.close();}
