import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({channel:'chrome'});
const evidence=(...args)=>console.log('RECHECK',JSON.stringify(args));
const go=(url,opts={})=>fetch(url,{signal:AbortSignal.timeout(25000),...opts});
const officialBook='https://github.com/d2l-ai/d2l-zh/releases/download/v2.0.0/d2l-zh-pytorch-2.0.0.pdf';
const eth='https://www.research-collection.ethz.ch/server/api/core/bitstreams/8d4445f8-73dd-4d88-916d-8e8f5962737f/content';
const siam='10.1137/0132058', young='10.1038/498138a', cooling='10.1038/s43247-024-01908-4';
const words=/collins (english|concise|cobuild)|place (on|in|at)|university|a course|team|[a-z] position in|school |membership|a vacancy|a space in|available position/i;
const audit={method:'HEAD',headers:{'User-Agent':'Coffee-Infinity-Link-Audit/1.0 (+https://zj139.github.io/coffee-and-infinity/)'}};
async function check(url,match,extra=false){
  const page=await browser.newPage({acceptDownloads:false});
  await page.route(/\.(png|jpe?g|gif|mp4|webp|woff2?)(\?|$)/i,r=>r.abort());
  try{
    const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:23000});
    await page.waitForTimeout(1300);
    const body=await page.locator('body').innerText({timeout:3500});
    evidence(url,res?.status(),page.url().split('?')[0],await page.title(),body.length,body.split('\n').map(l=>l.trim()).filter(l=>l&&match?.test(l)).slice(0,12).map(l=>l.slice(0,108)));
    if(extra){
      const links=await page.locator('a[href]').evaluateAll(aa=>aa.map(a=>[a.innerText.trim().slice(0,45),a.href.split('?')[0].slice(0,128)]));
      evidence('sources',url,links.filter(i=>/full.text|\.pdf|download|open.access|digital copy/i.test(i.join(' '))).slice(0,6));
    }
  }catch(e){evidence(url,e.message.split('\n')[0]);}
  finally{await page.close();}
}
async function doc(url,book=false){
  const r=await go(url);
  const type=r.headers.get('content-type');
  if(!r.ok||!(type?.includes('pdf')||type?.includes('octet-stream')))return evidence(url,r.status,type);
  const input=Buffer.from(await r.arrayBuffer());
  const out=spawnSync('pdftotext',['-f','1','-l',book?'24':'2','-','-'],{input,timeout:12000,maxBuffer:2*1024*1024});
  const text=out.stdout.toString();
  evidence(url,r.status,type,r.headers.get('content-disposition')?.slice(0,55),input.length,createHash('sha256').update(input).digest('hex'),text.replace(/\s+/g,' ').slice(0,145),
    book?text.split('\n').filter(l=>/softmax回归|多层感知机|填充和步幅|多头注意力|Transformer|汇聚层|注意力评分函数|卷积神经网络|位置编码|自注意力/.test(l.replaceAll(' ',''))).slice(0,15).map(l=>l.slice(0,48)):[text.includes(cooling),text.includes('Haiwei Li')]);
}
async function inspect(doi){
  const requests=[
   ['openalex','https://api.openalex.org/works/https://doi.org/'+doi,j=>[j.title,j.open_access,j.ids?.pmid,j.locations?.map(l=>[l.landing_page_url,l.pdf_url]).slice(0,9)]],
   ['semantic','https://api.semanticscholar.org/graph/v1/paper/DOI:'+doi+'?fields=title,openAccessPdf,externalIds',j=>[j.title,j.openAccessPdf,j.externalIds]],
   ['europepmc','https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:'+doi+'&format=json&resultType=core',j=>j.resultList?.result?.map(m=>[m.title,m.pmid,m.pmcid,m.fullTextUrlList]).slice(0,1)],
   ['crossref','https://api.crossref.org/works/'+doi,j=>[j.message?.title,j.message?.link?.map(l=>l.URL),j.message?.relation]]
  ];
  for(const [src,url,format] of requests){
    try{const r=await go(url);evidence(src,doi,r.status,r.ok?format(await r.json()):'');}catch(err){evidence(src,doi,err.message);}
  }
}
async function status(url){
  try{
    let r=await go(url,audit);
    if(!r.ok)r=await go(url,{headers:audit.headers});
    evidence('audit',url,r.status,r.headers.get('content-type'));
  }catch(e){evidence(url,e.message);}
}
async function run(tasks){
  try {await Promise.allSettled(tasks.map(t=>t())).then(rr=>rr.forEach(r=>{if(r.reason)evidence('Check error',r.reason.message)}));} finally {await browser.close();}
}
const y='https://dict.youdao.com/result?word=place&lang=en';
const legacy='https://dict.youdao.com/w/eng/place/#collinsResult';
const alt='https://www.youdao.com/result?word=place&lang=en';
const {devices}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
async function word(url,device){
 const page=await browser.newPage(device?devices[device]:{});
 try{
  const res=await page.goto(url,{waitUntil:'commit',timeout:26000});
  const tab=page.getByText('柯林斯',{exact:true}).first();
  await page.locator('body').waitFor({timeout:17000});
  await page.waitForTimeout(4500);
  const b=await page.locator('body').innerText({timeout:5000});
  evidence('opened',device,url,res.status(),page.url(),await page.title(),b.length,b.includes('If you get a place on a team'),b.includes('名额'),await tab.count(),b.split('\n').filter(l=>/柯林斯|下载App|打开APP|打开应用/i.test(l)).slice(0,4).map(l=>l.slice(0,28)));
  if(await tab.count()){
   await tab.click({timeout:7000});
   const ok=await page.getByText(/If you get a place on a team/).first().waitFor({timeout:9000}).then(()=>true,()=>false);
   const c=await page.locator('body').innerText({timeout:3000});
   evidence('Collins',device,page.url(),ok,c.includes('If you get a place on a team'),c.length,await tab.getAttribute('class'));
  }
 }catch(e){evidence('word',device,url,e.message.split('\n')[0]);}finally{await page.close();}
}
await run([
 async()=>{await word(y,'Pixel 7');await word(y,'iPhone 13');},
 async()=>{await word(legacy,null);await word(alt,null);},
 async()=>{await word(y,null);},
 async()=>{for(const u of [y,'https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf#page=123',eth+'#page=2'])await status(u);},
 async()=>{for(const u of ['https://zbmath.org/3598590','https://openalex.org/works/W1983247438','https://www.nature.com/nature/journal/v498/n7453/full/498138a.html'])await check(u,/Young upstarts|Flanders|Wimmer|On the matrix equations|Publication|free PDF|login required/i,true);}
]);
