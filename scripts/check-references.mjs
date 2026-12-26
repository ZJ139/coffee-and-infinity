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
const d2='https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf';
const op='https://content.openalex.org/works/W4230394800.pdf';
async function word(phone) {
 const p=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{});
 try{
  await p.route(/\.(png|jpe?g|gif|mp4|webp|woff2?)(\?|$)/i,r=>r.abort());
  const res=await p.goto(y,{waitUntil:'commit',timeout:30000});
  const tab=p.getByText('柯林斯',{exact:true}).first();
  await tab.waitFor({timeout:25000});
  evidence('Youdao',phone,p.url(),res.status(),await p.title());
  await tab.click({timeout:10000});
  await p.getByText(/If you get a place on a team/).first().waitFor({timeout:7000});
  const body=await p.locator('body').innerText();
  evidence('Collins tab',phone,p.url(),body.includes('If you get a place on a team'),body.includes('柯林斯'),body.match(/.{0,5}If you get a place on a team[^\n]{0,160}/)?.[0]);
 }catch(e){evidence('dictionary',phone,e.message.split('\n')[0]);}finally{await p.close();}
}
async function pageNumbers(){
 const r=await go(d2,{signal:AbortSignal.timeout(50000)});
 const input=Buffer.from(await r.arrayBuffer());
 const out=spawnSync('pdftotext',['-layout','-','-'],{input,timeout:25000,maxBuffer:30000000});
 const pages=out.stdout.toString().normalize('NFKC').split('\f').map(p=>p.replace(/\s+/g,''));
 const hits=['3.4softmax回归','3.4.1','3.5图像分类数据集','6卷积神经网络','10.3注意力评分函数','10.5多头注意力','10.6自注意力和位置编码','10.7Transformer'];
 evidence('Exact references',r.status,r.url,hits.map(heading=>[heading,pages.map((p,i)=>i>50&&p.includes(heading)?i+1:0).filter(Boolean).slice(0,5)]));
 evidence('chapter text',pages.flatMap((p,i)=>(i>=92&&i<=145||i>=409&&i<=432)&&/3\.4softmax|3\.4\.1|10\.3注意力评分函数|10\.5多头注意力|10\.6自注意力和位置编码|10\.7Transformer/.test(p)?[[i+1,p.slice(0,20)]]:[]).slice(0,18));
}
async function repositories(doi){
 const url='https://api.openaire.eu/search/publications?doi='+doi+'&format=json';
 try{
 const r=await go(url);const obj=await r.json();
 const entries=JSON.stringify(obj).match(/https?:[^"\s]+/g)||[];
 evidence('OpenAIRE',doi,r.status,[...new Set(entries)].filter(x=>!x.includes('w3.org')&&!x.includes('openaire.eu')).slice(0,14));
 }catch(e){evidence('OpenAIRE',doi,e.message);}
}
await run([
  async()=>{await doc(op);await check(op,/required|forbidden|access/i);},
  async()=>{await status(y);await status(op);await repositories(young);await repositories(siam);},
  async()=>{await word(false);await word(true);},
  async()=>{await pageNumbers();},
  async()=>{for(const u of ['https://openalex.org/works/W4230394800','https://www.semanticscholar.org/paper/DOI:10.1038/498138a','https://www.mathematik.uni-wuerzburg.de/mitarbeiter/wimmer/','https://zbmath.org/?q=doi%3A10.1137%2F0132058'])await check(u,/Young upstarts|Flanders|Harald|Wimmer|On the matrix equations|Publication|free PDF|login required/i,true);}
]);
