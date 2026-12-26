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
  const page=await browser.newPage();
  for(const u of ['https://web.mst.edu/~bohner/','https://www.math.unl.edu/~apeterson1/']){
    try{
      const r=await page.goto(u,{waitUntil:'domcontentloaded',timeout:16000});
      const links=await page.locator('a[href],area[href],frame[src]').evaluateAll(aa=>aa.map(a=>[a.innerText?.trim().slice(0,34)||a.title||a.alt||a.querySelector('img')?.alt,a.href||a.src]));
      evidence(u,r.status(),links.filter(i=>i[1]?.includes('~bohner/')||i[1]?.includes('~apeterson')).slice(0,50));
    }catch(e){evidence(u,e.message.split('\n')[0]);}
  }
  await page.close();
},
async()=>{
  await check('https://worldview.ranenetwork.com/');
  await check(flagged.at(-1));
  await check('https://www.math.unl.edu/~apeterson1/pub/');
},
async()=>{
  for (const u of ['https://www.collinsdictionary.com/robots.txt','https://www.collinsdictionary.com/sitemap.xml']){
    try{const r=await fetch(u,{signal:AbortSignal.timeout(13000)});const xml=await r.text();evidence(u,r.status(),xml.split('\n').filter(l=>l.toLowerCase().includes('sitemap')&&l.length<250).slice(0,10));}catch(e){evidence(u,e.message);}
  }
},
async()=>{
  try{
    const r=await fetch('https://api.crossref.org/works?query.bibliographic=Bohner%20Peterson%20The%20Time%20Scales%20Calculus&rows=8',{signal:AbortSignal.timeout(20000)});
    evidence('Bohner Peterson',r.status,(await r.json()).message.items.map(x=>[x.title?.[0],x.DOI,x.author?.map(a=>a.family)]));
  }catch(e){evidence(e.message);}
  await check('https://web.mst.edu/~bohner/papers/',/the time scales calculus|bpexp|tsc\.pdf/i);
}
];
try {await Promise.all(tasks.map(t=>t()));} finally {await browser.close();}
