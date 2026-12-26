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
import {writeFileSync} from 'node:fs';
const url='https://web.mst.edu/~bohner/sample.pdf';
const r=await fetch(url,{signal:AbortSignal.timeout(18000)});
if(!r.ok)throw Error('PDF unavailable');
const filename=process.env.RUNNER_TEMP+'/chapter.pdf';
writeFileSync(filename,Buffer.from(await r.arrayBuffer()));
const tasks=[1,2,4,6,8,9,10,11,12,13,14,16,18,20,22,24,28,30,35,40,50,60,69];
for(const i of tasks){
  const img=spawnSync('pdftoppm',['-gray','-f',String(i),'-l',String(i),'-r','120','-singlefile',filename],{maxBuffer:10000000,timeout:6000});
  if(img.status!==0)throw Error(img.stderr);
  const out=spawnSync('tesseract',['stdin','stdout','-l','eng'],{input:img.stdout,timeout:9000,env:{...process.env,OMP_THREAD_LIMIT:'1'}});
  const lines=out.stdout?.toString().trim().split('\n').map(x=>x.trim()).filter(Boolean)||[];
  const head=lines.slice(0,3).join(' ').slice(0,83);
  evidence('Sample page',i,head,lines.filter(l=>/(time scales calculus|right.scattered|right.dense|forward jump|delta derivative|^chapter 1)/i.test(l)).slice(0,2).map(l=>l.slice(0,76)));
}
await browser.close();
