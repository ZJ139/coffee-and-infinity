import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const landscape={width:1024,height:768};
const filename='丘赛分析与微分方程_自学讲义.html';
const pathOf=url=>url.origin+url.pathname;

async function follow(page,link,expected){
  assert.ok(await link.isVisible(),'Missing link to '+expected.href);
  assert.equal(await link.evaluate(a=>a.origin+a.pathname),expected.href);
  const popup=await link.getAttribute('target')==='_blank';
  const [next]=await Promise.all([popup?page.context().waitForEvent('page'):page,link.click()]);
  await next.waitForURL(url=>pathOf(url)===expected.href,{waitUntil:'domcontentloaded'});
  return next;
}

async function enter(context,base){
  const zone=new URL('math/yau/',base);
  const course=new URL('analysis-differential-equations/',zone);
  const expected=new URL('reader.html',course);
  let page=await context.newPage();
  const response=await page.goto(new URL('math/',base).href,{waitUntil:'domcontentloaded'});
  assert.ok(response?.ok(),'Mathematics index HTTP '+response?.status());
  page=await follow(page,page.locator('a[href$="/math/yau/"]:visible').first(),zone);
  page=await follow(page,page.locator('a[href$="analysis-differential-equations/"]:visible').first(),course);
  const links=await page.locator('.lecture-toc-chapter .na-line a').evaluateAll(as=>as.map(a=>[a.origin+a.pathname,a.hash]));
  assert.equal(links.length,58,'Analysis course lecture links');
  assert.equal(await page.locator('.lecture-toc-chapter').count(),4);
  assert.equal(await page.locator('.lecture-toc-chapter .na-line .katex').count(),3);
  assert.equal(await page.locator('.lecture-toc-chapter .na-line .latex-svg').count(),3);
  assert.ok(links.every(([url,id])=>url===expected.href && /^#[RCDS]\d\d$/.test(id)),'Invalid lecture URL');
  const ids=links.map(([,id])=>id).sort();
  assert.equal(new Set(ids).size,58,'Repeated analysis lecture');
  const save=page.locator('a[download="'+filename+'"]');
  assert.equal(await save.evaluate(a=>a.origin+a.pathname),expected.href);
  const [download]=await Promise.all([page.waitForEvent('download'),save.click()]);
  assert.equal(download.suggestedFilename(),filename);
  const bytes=await readFile(await download.path(),'utf8');
  assert.ok(bytes.includes('data:font/'),'Missing offline fonts');
  const reader=await follow(page,page.locator('a[data-open-analysis]').first(),expected);
  await reader.locator('#tree .ls a').first().waitFor({state:'attached'});
  return {reader,bytes,ids};
}

async function lesson(page,ids){
  const nav=page.locator('#tree .ls a');
  await nav.first().waitFor({state:'attached'});
  assert.deepEqual(await nav.evaluateAll(as=>as.map(a=>a.hash).sort()),ids,'Reader and course directory differ');
  await page.locator('#tree a[href="#R02"]').click();
  await page.locator('#exR02-1').waitFor();
  assert.equal(new URL(page.url()).hash,'#R02');
  assert.equal(await page.locator('#practice .exercise').count(),2);
  assert.equal(await page.locator('.mathError,.katex-error').count(),0);
  const formulas=page.locator('#page .katex');
  assert.ok(await formulas.count()>0);
  assert.equal(await formulas.locator('.katex-mathml annotation').count(),await formulas.count());
  return page.locator('#page .prose .block').allTextContents();
}

async function offlineCopy(browser,bytes,ids,online){
  const context=await browser.newContext({viewport:landscape,offline:true,hasTouch:true,serviceWorkers:'block'});
  context.setDefaultTimeout(10000);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  const dir=await mkdtemp(join(tmpdir(),'yau-analysis-'));
  const file=join(dir,filename);
  try{
    await writeFile(file,bytes);
    await page.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'});
    assert.deepEqual(await lesson(page,ids),online,'Offline lesson differs');
    const exercise=page.locator('#exR02-1');
    for(const name of ['提示','完整题解']){
      const answer=exercise.locator('details').filter({has:page.locator('summary',{hasText:name})});
      assert.ok(await answer.locator('div').first().isHidden());
      await answer.locator('summary').click();
      await answer.locator('div').first().waitFor();
    }
    await exercise.locator('.pill').first().click();
    assert.equal(await exercise.locator('.pill').first().getAttribute('aria-pressed'),'true');
    assert.deepEqual(errors,[],'Offline page errors or network requests');
  }finally{await context.close();await rm(dir,{recursive:true,force:true});}
}

async function settle(page){
  await page.evaluate(async()=>{
    await new Promise(requestAnimationFrame);
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}

async function fonts(page,output){
  await page.locator('#type').click();
  assert.equal(await page.locator('html').getAttribute('data-math-face'),'lm','Default math font');
  assert.deepEqual(await page.locator('#tool [data-math]').allTextContents(),['Latin Modern','CM bea','AMM','KaTeX · CM']);
  const families=new Set();
  for(const choice of ['song','kai','sys','fz']){
    await page.locator('#tool [data-font="'+choice+'"]').click();
    await settle(page);
    assert.equal(await page.locator('html').getAttribute('data-font'),choice);
    const [stack,loaded]=await page.locator('#page .prose .block p').first().evaluate(async(el,font)=>{
      const css=getComputedStyle(el);
      return [css.fontFamily,!font || (css.fontFamily.includes(font) &&
        (await document.fonts.load(css.fontSize+' "'+font+'"','积分')).some(f=>f.status==='loaded'))];
    },{song:'FandolSong',kai:'FandolKai'}[choice]||'');
    if(choice==='song'||choice==='kai'){
      const extra=choice==='song'?'FandolSongExtra':'FandolKaiExtra';
      assert.ok(stack.includes(extra) && await page.evaluate(async family=>
        (await document.fonts.load('19px '+family,'丘赛')).some(f=>f.status==='loaded'),extra));
    }
    families.add(stack);
    assert.ok(loaded,'Missing Chinese font '+choice);
  }
  assert.ok(families.size>=3,'Analysis Chinese font controls did not change the text');
  for(const [choice,family] of [['cm','KaTeX_Math'],['bea','CIBIt'],['amm','CIAIt'],['lm','CILIt']]){
    await page.locator('#tool [data-math="'+choice+'"]').click();
    await settle(page);
    const result=await page.locator('#page .prose .mathnormal:not(.ci-nucleus)').first().evaluate(async el=>{
      const css=getComputedStyle(el),family=css.fontFamily.split(',')[0].replace(/["']/g,'');
      const faces=await document.fonts.load(css.fontStyle+' '+css.fontWeight+' '+css.fontSize+' "'+family+'"',el.textContent);
      return [document.documentElement.dataset.mathFace,family,faces.some(f=>f.status==='loaded')];
    });
    assert.deepEqual(result,[choice,family,true],'Analysis formula font '+choice);
    assert.equal(await page.locator('.mathError,.katex-error').count(),0);
  }
  const primes=await page.locator('#tool .stylePreview').evaluate(p=>
    ['.ci-nucleus','.ci-prime'].map(name=>Array.from(p.querySelectorAll(name),el=>getComputedStyle(el).fontFamily.split(',')[0])));
  assert.ok(primes[0].length>=2 && primes[0].every(f=>f==='KaTeX_Math'));
  assert.ok(primes[1].length>=2 && primes[1].every(f=>f==='KaTeX_Main'));
  await page.screenshot({path:join(output,'yau-analysis-fonts.png')});
  await page.locator('#tool [data-reader-close]').click();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('html[data-math-face="lm"][data-font="fz"] #exR02-1').waitFor();
}

// A folded sidebar is translated off-screen; Playwright still considers it visible.
async function sidebar(page,open){
  await page.waitForFunction(shown=>{
    const side=document.querySelector('#side'),rect=side.getBoundingClientRect();
    return document.querySelector('#menu').getAttribute('aria-expanded')===String(shown) &&
      side.inert===!shown && (shown ? rect.width>0 && rect.left>=-1 && rect.right<=innerWidth+1 : rect.right<=1);
  },open);
}

async function layout(page,output){
  const menu=page.locator('#menu');
  for(const viewport of [landscape,{width:1194,height:834},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    const wide=viewport.width>viewport.height;
    await sidebar(page,wide);
    await settle(page);
    const ok=await page.evaluate(()=>{
      const main=document.querySelector('#page').getBoundingClientRect();
      const math=[...document.querySelectorAll('#page .eq,#page .math.huge')].filter(el=>el.clientWidth);
      return document.documentElement.scrollWidth<=innerWidth+2 &&
        document.querySelector('#side').getBoundingClientRect().right<=main.left+1 &&
        math.length>0 && math.every(el=>{
          const r=el.getBoundingClientRect();
          return r.left>=main.left-1 && r.right<=innerWidth+1 &&
            (el.scrollWidth<=el.clientWidth+1 || ['auto','scroll'].includes(getComputedStyle(el).overflowX));
        });
    });
    assert.ok(ok,'Analysis layout at '+viewport.width);
    await page.screenshot({path:join(output,'yau-analysis-'+viewport.width+'.png')});
    await menu.click();
    await sidebar(page,!wide);
    await menu.click();
    await sidebar(page,wide);
  }
  await menu.click();
  await page.locator('#tree a[href="#R03"]').click();
  await page.locator('#exR03-1').waitFor();
  await sidebar(page,false);
  await page.setViewportSize(landscape);
  await sidebar(page,true);
  assert.equal(await page.locator('#tree a[aria-current="page"]').getAttribute('href'),'#R03');
  await menu.tap();
  await sidebar(page,false);
  await menu.tap();
  await sidebar(page,true);
  assert.equal(await page.locator('.mathError,.katex-error').count(),0);
}

export async function verifyYauAnalysis(browser,base,output){
  const attempts=new URL(base).protocol==='https:'?5:1;
  for(let attempt=1;attempt<=attempts;attempt++){
    const context=await browser.newContext({viewport:landscape,hasTouch:true,acceptDownloads:true,
      reducedMotion:'reduce',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
    context.setDefaultTimeout(10000);
    context.setDefaultNavigationTimeout(30000);
    const errors=[];
    context.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));
    try{
      let opened;
      try{opened=await enter(context,base);}
      catch(error){
        if(attempt===attempts)throw error;
        console.warn('Waiting for Yau analysis on Pages',attempt,error.message.slice(0,180));
        await delay(2000*attempt);
        continue;
      }
      const {reader,bytes,ids}=opened;
      await offlineCopy(browser,bytes,ids,await lesson(reader,ids));
      await fonts(reader,output);
      await layout(reader,output);
      assert.deepEqual(errors,[],'Analysis reader JS errors');
      console.log('Yau analysis passed: 58 lectures, online and offline, fonts, landscape TOC and mobile');
      return;
    }finally{await context.close();}
  }
}
