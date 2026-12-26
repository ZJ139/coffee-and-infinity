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
  try{
    const res=await page.goto(flagged.at(-1),{waitUntil:'domcontentloaded',timeout:20000});
    evidence('Original document',res.status(),res.headers()['content-type'],await res.securityDetails());
    const input=await res.body();
    const out=spawnSync('pdftotext',['-f','1','-l','1','-','-'],{input,timeout:4000});
    evidence('First page',input.length,input.slice(0,5).toString(),out.stdout?.toString().replace(/\s+/g,' ').slice(0,210));
  }catch(e){evidence(e.message.split('\n')[0]);}
  await page.close();
},
async()=>{
  const page=await browser.newPage();
  try{
    const download=page.waitForEvent('download',{timeout:10000}).catch(()=>null);
    await page.setContent('<a download href="about:blank">PDF</a>');
    await page.goto('https://www.math.unl.edu/~apeterson1/pub/',{timeout:15000});
    await page.locator('a[href="bpexp.pdf"]').evaluate(a=>{a.download='bpexp.pdf';a.click()});
    const d=await download;
    if(d) {
      const path=await d.path();
      const out=spawnSync('pdftotext',['-f','1','-l','1',path,'-'],{timeout:6000});
      evidence('PDF download',d.url(),out.status,out.stdout?.toString().replace(/\s+/g,' ').slice(0,190));
    }
  }catch(e){evidence(e.message.split('\n')[0]);}
  await page.close();
},
async()=>{
  for (const u of ['https://www.collinsdictionary.com/robots.txt','https://www.collinsdictionary.com/sitemap.xml']){
    try{const r=await fetch(u,{signal:AbortSignal.timeout(14000)});const xml=await r.text();evidence(u,r.status,xml.match(/https?:[^<\s]+sitemap[^<\s]*/ig)?.slice(0,12));}catch(e){evidence(u,e.message);}
  }
},
async()=>{
  await doi('10.1007/978-1-4612-0201-1_1');
  await check('https://link.springer.com/chapter/10.1007/978-1-4612-0201-1_1');
  await check('https://web.mst.edu/~bohner/bope.html',/chapter 1|sample|\.pdf|time scales calculus/i);
  await check('https://web.mst.edu/~bohner/pub.html',/the time scales calculus|bpexp/i);
}
];
try {await Promise.all(tasks.map(t=>t()));} finally {await browser.close();}
