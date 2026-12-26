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
const cpdf='https://www.repository.cam.ac.uk/bitstreams/7ecc94dd-f3ac-4bde-a7e4-157061b89cbf/download';
const ypdf='https://www.nature.com/polopoly_fs/1.13172!/menu/main/topColumns/topLeftColumn/pdf/498138a.pdf';
const zpdf='https://zh.d2l.ai/d2l-zh-pytorch.pdf';
const collins=['https://www.iciba.com/word?w=place','https://dict.youdao.com/result?word=place&lang=en','https://www.yourdictionary.com/place','https://www.collinsdictionary.com/us/dictionary/english/place'];
const other=['https://pubmed.ncbi.nlm.nih.gov/23776948/','https://europepmc.org/article/MED/23776948','https://www.repository.cam.ac.uk/handle/1810/377335','https://www.semanticscholar.org/paper/314754','https://www.semanticscholar.org/paper/120431296'];
const match=/Collins|柯林斯|入学|录取|名额|团队|team or on a course|on a course|place on |accepted as a member|position in a|course.*team|university/i;
await run([
  async()=>{await doc(officialBook,true);await doc(zpdf,true);},
  async()=>{await doc(cpdf);await doc(ypdf);},
  async()=>{for(const url of collins)await check(url,match);},
  async()=>{for(const url of [ypdf,cpdf,zpdf,...collins])await status(url);},
  async()=>{for(const url of other)await check(url,/young upstarts|this article|version of record|cooling efficacy|matrix equations|availability|open access|publisher.s pdf|full text links|No abstract/i,true);},
  async()=>{for(const url of [zpdf,ypdf,cpdf])await check(url,/no pdf|access denied/i);}
]);
