// The CI preflight passes in its own Chromium instance, before npm ci.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {compileCmc,hashes} from './build-cmc.mjs';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const hub='math/cmc/';
const reader=hub+'reader.html';

async function checkSite(context,base,data,revision,capture){
  const page=await context.newPage();
  const url=path=>new URL(path,base);
  const visit=async path=>{
    const target=url(path);
    target.searchParams.set('v',revision);
    const response=await page.goto(target.href,{waitUntil:'domcontentloaded'});
    assert.equal(response?.status(),200,'页面不可用 '+path);
  };
  const hasLink=async href=>{
    const links=await page.locator('main a[href]').evaluateAll(nodes=>nodes.map(a=>a.href));
    assert(links.includes(url(href).href),page.url()+' 缺少入口 '+href);
  };
  for(const path of ['', 'math/', 'problems/collections/cmc-mathematics/']){
    await visit(path);
    await hasLink(hub);
  }
  await visit(hub);
  await hasLink(reader+'#q/5-01');
  await hasLink(reader+'#q/17-06');
  await hasLink(reader+'#group/12');
  const downloads=await page.locator('main a[download]').evaluateAll(nodes=>nodes.map(a=>a.href));
  assert(downloads.includes(url(reader).href),'缺少离线网页版');
  await capture('hub',page);
  for(const [name,expected] of Object.entries(hashes)){
    const target=url(hub+name);
    assert(downloads.includes(target.href),'缺少下载 '+name);
    target.searchParams.set('v',expected.slice(0,16));
    const res=await context.request.get(target.href,{timeout:60000});
    try{
      assert.equal(res.status(),200,name);
      assert.equal(sha(await res.body()),expected,'下载文件与构建源不符 '+name);
    }finally{await res.dispose();}
  }
  // Sample a textbook exercise anchor, an ODE section, a note and a problem page.
  for(const [id,key] of [['5-01','olink'],['5-05','link'],['16-08','link'],['17-06','link']]){
    const link=data.rows.find(q=>q.id===id)[key];
    const target=url(link);
    assert.equal(target.origin,url(hub).origin,'课程链接站点不符 '+link);
    await visit(target.href);
    if(target.hash)assert(await page.evaluate(hash=>!!document.getElementById(decodeURIComponent(hash.slice(1))),target.hash),'缺少课程锚点 '+link);
    const back=page.locator('.cmc-chapter a[data-cmc-question="'+id+'"]').first();
    assert.equal(await back.evaluate(a=>a.href),url(reader+'#q/'+id).href,'章节反向链接不符 '+link);
  }
  await page.close();
}

export async function verifyCmcReader(browser,base,live){
  const {html,pack,data}=await compileCmc();
  assert.equal(sha(pack),hashes['cmc-complete.zip']);
  const revision=sha(html).slice(0,16);
  const output=live?'artifacts/daily-live/cmc':'artifacts/english-exams/cmc';
  await mkdir(output,{recursive:true});
  const context=await browser.newContext({viewport:{width:1180,height:820},reducedMotion:'reduce'});
  let temporary;
  try{
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const capture=async(name,target=page)=>{
      await target.evaluate(()=>document.fonts.ready.then(()=>true));
      await target.screenshot({path:join(output,'reader-'+name+'.png'),animations:'disabled'});
    };
    if(live){
      const target=new URL(reader,base);
      target.searchParams.set('v',revision);
      target.hash='q/5-01';
      const response=await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:60000});
      assert.equal(response?.status(),200,'线上竞赛阅读器不可用');
      assert.ok((await response.body()).equals(Buffer.from(html)),'线上竞赛阅读器与构建源不符');
    }else{
      temporary=await mkdtemp(join(tmpdir(),'cmc-reader-'));
      const file=join(temporary,'reader.html');
      await writeFile(file,html);
      await context.setOffline(true);
      await page.goto(pathToFileURL(file).href+'#q/5-01');
    }

    const el=selector=>page.locator(selector).first();
    const readCard=async()=>{
      await el('main .card #readQ .katex').waitFor();
      await el('main #sol .katex').waitFor();
      assert.equal(await page.locator('main .katex-error').count(),0);
    };
    await readCard();
    assert.equal(await page.locator('#side .row[data-jump]').count(),data.rows.length);
    const border=selector=>el(selector).evaluate(node=>{
      const css=getComputedStyle(node);
      return [css.borderTopWidth,css.borderTopStyle,css.borderTopColor];
    });
    assert.deepEqual(await border('.read>.card'),['2px','solid','rgb(217, 119, 87)']);
    assert.deepEqual(await border('main .core'),['2px','solid','rgb(16, 19, 107)']);
    assert.equal(await el('main .unit').getAttribute('data-current'),'5-01');
    await el('#brand').click();
    assert.equal(await page.locator('#dialog[open] .files a[download]').count(),4);
    await el('#dialog [data-reader-close]').click();
    const round=el('#side details[data-year="17"]');
    if(!await round.evaluate(d=>d.open))await round.locator('summary').click();
    await el('#side .row[data-jump="17-06"]').click();
    await el('main .unit[data-current="17-06"]').waitFor();
    await readCard();
    assert.equal(new URL(page.url()).hash,'#q/17-06');
    const fac=el('details#fac');
    if(!await fac.evaluate(d=>d.open))await fac.locator('summary').click();
    await el('#paperbox img').waitFor({state:'attached'});
    await page.locator('#paperbox img').evaluateAll(nodes=>Promise.all(nodes.map(img=>img.decode())));
    assert.equal(await page.locator('#paperbox img').count(),data.rows.find(q=>q.id==='17-06').imgs.length);
    await capture('paper');
    await fac.locator('summary').click();

    const faces=async()=>page.evaluate(async()=>{
      await document.fonts.ready;
      return ['#readQ p','#readQ .katex .mathnormal'].map(s=>getComputedStyle(document.querySelector(s)).fontFamily);
    });
    const initial=await faces();
    await el('.ttools [data-do="settings"]').click();
    await el('#dialog[open] [data-do="font:kai"]').click();
    await el('#dialog [data-do="math:bea"]').click();
    const root=el('html');
    assert.equal(await root.getAttribute('data-font'),'kai');
    assert.equal(await root.getAttribute('data-math-face'),'bea');
    const changed=await faces();
    assert.notEqual(changed[0],initial[0],'文字字形未切换');
    assert.notEqual(changed[1],initial[1],'公式字形未切换');
    for(const face of ['amm','cm','lm','bea']){
      await el('#dialog [data-do="math:'+face+'"]').click();
      assert.equal(await root.getAttribute('data-math-face'),face);
      await page.evaluate(()=>document.fonts.ready.then(()=>true));
    }
    for(const font of ['song','system','fz','kai']){
      await el('#dialog [data-do="font:'+font+'"]').click();
      assert.equal(await root.getAttribute('data-font'),font);
    }
    console.log('CMC fonts:',initial,changed);
    for(const kind of ['text','math']){
      const control=el('#dialog input[data-range="'+kind+'-weight"]');
      const edge=()=>root.evaluate((r,k)=>r.style.getPropertyValue('--'+k+'-edge'),kind);
      const before=await edge();
      await control.press('ArrowRight');
      assert.notEqual(await edge(),before,kind+' 粗细未更新');
    }
    await capture('settings');
    await el('#dialog [data-do="reset"]').click();
    assert.equal(await root.getAttribute('data-math-face'),'lm');
    await el('#dialog [data-reader-close]').click();
    await el('#dialog').waitFor({state:'hidden'});
    await page.evaluate(()=>scrollTo(0,0));
    for(const [width,height] of [[1024,768],[1180,820],[1366,1024]]){
      await page.setViewportSize({width,height});
      const side=el('#side');
      await side.waitFor();
      await el('#side [data-do="fold"]').click();
      await side.waitFor({state:'hidden'});
      await el('main .reopen').click();
      await side.waitFor();
      await readCard();
      const layout=await page.evaluate(()=>{
        const side=document.querySelector('#side').getBoundingClientRect();
        const main=document.querySelector('main').getBoundingClientRect();
        return {nextTo:side.width>0&&side.right<=main.left,overflow:document.documentElement.scrollWidth-innerWidth};
      });
      assert(layout.nextTo&&layout.overflow<=1,'目录或页面溢出 '+width+' '+JSON.stringify(layout));
      assert.equal(await page.locator('#readQ .formula').evaluateAll(nodes=>nodes.filter(n=>n.scrollWidth>n.clientWidth+1).length),0,'平板公式超宽 '+width);
      await capture('tablet-'+width);
    }
    await page.setViewportSize({width:390,height:844});
    await el('.dock [data-do="toc"]').click();
    await el('#dialog[open] [data-jump="17-06"]').waitFor({state:'attached'});
    await capture('phone-toc');
    await el('#dialog [data-reader-close]').click();
    await el('#dialog').waitFor({state:'hidden'});
    await readCard();
    const stops=await page.locator('#readQ p:first-child .cmc-bound').evaluateAll(nodes=>nodes.map(n=>{
      const r=document.createRange();r.selectNodeContents(n.lastChild);
      return [n.lastChild.textContent,r.getBoundingClientRect().left,n.getBoundingClientRect().left];
    }));
    assert(stops.length>=3&&stops.every(([p,x,start])=>p==='，'&&x>start+3),'数学标点脱行 '+JSON.stringify(stops));
    await page.waitForSelector('#readQ .formula[tabindex="0"]+.cmc-pan');
    await capture('phone');
    await page.setViewportSize({width:1180,height:820});
    for(const route of ['index','years','level','course','plan']){
      await page.evaluate(r=>{location.hash=r;},route);
      await el('#side a[href="#'+route+'"][aria-current="location"]').waitFor();
      await el('main .totals tbody tr').waitFor();
      assert.equal(await page.locator('main #readQ').count(),0,route);
      assert.equal(await page.locator('main .katex-error').count(),0,route);
      if(route==='index'||route==='plan')await capture(route);
    }
    assert.equal(await page.locator('main section.lesson[id^="train"]').count(),data.train.length);
    await el('#train1 [data-train="1"]').click();
    await el('main .unit[data-current="'+data.train[0].ids[0]+'"]').waitFor();
    assert.deepEqual(errors,[]);
    if(live)await checkSite(context,base,data,revision,capture);
    console.log('Verified CMC reader, course navigation, math, settings and responsive controls',live?'on Pages':'offline');
  }finally{
    await context.close();
    if(temporary)await rm(temporary,{recursive:true,force:true});
  }
}
