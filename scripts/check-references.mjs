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
  async()=>{for(const url of flagged.filter(u=>u.includes('cambridge.org')))await check(url);},
  async()=>{for(const u of flagged.filter(u=>!u.includes('cambridge.org')&&!u.endsWith('.pdf')))await check(u);},
  async()=>{for(const u of ['https://worldview.stratfor.com/','https://www.stratfor.com/','https://www.ranenetwork.com/','https://zh-v2.d2l.ai/','https://github.com/d2l-ai/d2l-zh'])await check(u);},
  async()=>{for(const d of ['10.1038/498138a','10.1038/s43247-024-01908-4','10.1137/0132058'])await doi(d);
    await check('https://web.mst.edu/~bohner/',/publication|papers|books/i);
    await check('https://web.mst.edu/~bohner/publications.html',/the time scales calculus|bpexp|tsc\.pdf/i);
    await check('https://math.unl.edu/person/allan-peterson/',/homepage|~apeterson|publications/i);
  },
  async()=>{for (const u of [flagged.find(u=>u.endsWith('.pdf')),'https://math.unl.edu/~apeterson1/pub/bpexp.pdf','https://web.mst.edu/~bohner/papers/tsc.pdf'])await pdf(u);}
];
try {await Promise.all(tasks.map(t=>t()));} finally {await browser.close();}
