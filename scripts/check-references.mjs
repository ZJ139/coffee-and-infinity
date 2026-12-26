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
const i='https://www.iciba.com/word?w=place';
const d2='https://zh-v2.d2l.ai/d2l-zh-pytorch.pdf';
const years=['https://link.springer.com/article/10.1038/498138a','https://www.nature.com/news/young-upstarts-1.13172','https://link.springer.com/content/pdf/10.1038/498138a.pdf','https://www.nature.com/articles/498138a','https://epubs.siam.org/doi/10.1137/0132058'];
async function word(url,phone){
 const p=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{});
 try{
  const res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:19000});
  await p.waitForTimeout(1300);
  const t=p.getByText('柯林斯',{exact:true}).first();
  evidence('dictionary',url,phone,res.status(),await p.title(),await t.count(),await p.locator('a[href]').evaluateAll(aa=>aa.filter(a=>/柯林斯|Collins/i.test(a.innerText)).map(a=>[a.textContent.slice(0,15),a.getAttribute('href')]).slice(0,3)));
  if(await t.isVisible())await t.click({timeout:3500});
  await p.waitForTimeout(500);
  const b=(await p.locator('body').innerText({timeout:2500}));
  const sense=/place (at|on|in) (a |an |the )?(university|school|college|course|team|group)|member of the team|入学|录取|名额|队员|资格|course.*team|team.*course|attend a|accepted (as|by|on)|more meanings/i;
  evidence('definition',p.url(),b.length,b.split('\n').filter(l=>sense.test(l)).slice(0,7).map(l=>l.slice(0,125)),b.split('\n').filter(l=>/展开|更多|查看全部|显示全部|全部释义/.test(l)).slice(0,4).map(l=>l.slice(0,30)));
  if(url===y)evidence('tab',await t.evaluate(el=>[el.className,el.getAttribute('id'),el.getAttribute('href')]).catch(()=>[]));
 }catch(e){evidence(url,e.message.split('\n')[0]);}finally{await p.close();}
}
async function chapter(url){
 const r=await go(url,{signal:AbortSignal.timeout(55000)});
 const mime=r.headers.get('content-type');
 if(!r.ok||!mime?.includes('pdf'))return evidence('book unavailable',url,r.status,mime);
 const input=Buffer.from(await r.arrayBuffer());
 const out=spawnSync('pdftotext',['-layout','-','-'],{input,timeout:36000,maxBuffer:30000000});
 const pages=out.stdout.toString().normalize('NFKC').split('\f').map(p=>p.replace(/\s+/g,''));
 const tests=['softmax回归','多层感知机','卷积神经网络','填充和步幅','注意力评分函数','多头注意力','位置编码','Transformer'];
 evidence('book',url,r.url,r.status,mime,input.length,out.status,pages.length,pages[0].slice(0,135),tests.map(t=>[t,pages.map((p,i)=>p.slice(0,65).includes(t)&&i>23&&!p.slice(0,150).includes('....')?i+1:0).filter(Boolean).slice(0,4)]));
 evidence('headings',pages.flatMap((p,i)=>/^(3(\.\d+)?softmax回归|第[346]|[346]卷积神经网络|10.*?注意力|6\.\d+卷积)/.test(p.slice(0,26))&&i>24?[[i+1,p.slice(0,18)]]:[]).slice(0,20));
}
async function paper(){
 const r=await go(eth);
 const input=Buffer.from(await r.arrayBuffer());
 const out=spawnSync('pdftotext',['-layout','-','-'],{input,timeout:10000,maxBuffer:4000000});
 const pages=out.stdout.toString().normalize('NFKC').split('\f').map(p=>p.replace(/\s+/g,' '));
 evidence('ETH PDF',r.status,pages.length-1,pages[1].slice(0,220),[cooling,'Haiwei Li','Yongling Zhao','Chenghao Wang','J. Carmeliet','Ronita Bardhan','182 studies','110'].map(t=>[t,pages[1].includes(t)]));
 await check(eth,/error/i);
}
await run([
  async()=>{for(const phone of [false,true])await word(y,phone);await word(i,false);},
  async()=>{await chapter(d2);await chapter('https://zh.d2l.ai/d2l-zh-pytorch.pdf');},
  async()=>{await status(d2);await check(d2,/unavailable/i);await paper();},
  async()=>{for(const u of years)await check(u,/Young upstarts|On the matrix equations|Service Unavailable|Login required/i,true);},
  async()=>{for(const doi of [siam,young]){
   const r=await go('https://api.openalex.org/works/https://doi.org/'+doi);
   if (r.ok){const j=await r.json();evidence('full text records',doi,j.id,j.has_fulltext,j.has_content,j.content_urls,j.ids?.mag);}
   const s=await go('https://api.openalex.org/works?search='+encodeURIComponent(doi===siam?'On the matrix equations AX XB C and AX YB C':'Young upstarts')+'&per_page=5');
   if(s.ok)evidence('related versions',doi,(await s.json()).results.map(x=>[x.title?.slice(0,79),x.publication_year,x.open_access?.oa_url]));
  }}
]);
