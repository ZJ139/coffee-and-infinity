import {verifyYauPhysics} from './verify-yau-physics.mjs';
import {verifyYauAnalysis} from './verify-yau-analysis.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const courses = {
  'real-functions':[22,30], 'real-functions-v1':[31,40], 'complex-functions':[48,48],
  'abstract-algebra':[30,33], 'differential-geometry':[42,50], 'numerical-analysis':[106,106],
  'ordinary-differential-equations':[15,15],
};
const landscape = {width:1024,height:768};
const control = (page,action) => page.locator('[data-do="'+action+'"]').first();

async function openAndDownload(context, base, slug) {
  const page = await context.newPage();
  const url = new URL(slug==='all' ? 'math/' : 'math/'+slug+'/', base);
  const expected = new URL('knowledge/'+slug+'.html',base);
  const nav = page.locator('[data-knowledge-reader="'+slug+'"]');
  const response = await page.goto(url.href,{waitUntil:'domcontentloaded'});
  assert.ok(response?.ok() && await nav.count()===1, url+' HTTP '+response?.status()+' missing reader links');
  const open = nav.locator('a[data-open-reader]'), save = nav.locator('a[download]');
  for (const link of [open,save]) {
    assert.ok(await link.isVisible(),slug+' invisible link');
    const href = new URL(await link.evaluate(a=>a.href));
    assert.equal(href.origin+href.pathname,expected.href);
  }
  await save.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));
  const [download] = await Promise.all([page.waitForEvent('download'),save.click()]);
  assert.match(download.suggestedFilename(),/\.html$/i);
  const file = await download.path();
  assert.ok(file,slug+' failed to download');
  const bytes = await readFile(file,'utf8');
  const payload = bytes.match(/<script\b[^>]*\bid=["']books["'][^>]*>([\s\S]*?)<\/script>/i)?.[1];
  assert.ok(payload && bytes.includes('data:font/') && !/<script\b[^>]*\ssrc\s*=\s*(?!["']data:)/i.test(bytes),slug+' incomplete offline HTML');
  const offline = await context.newPage();
  try {
    await offline.route(/^https?:/,route=>route.abort());
    await offline.setContent(bytes,{waitUntil:'domcontentloaded'});
    await offline.locator('main .card .formula .katex').first().waitFor();
    assert.equal(await offline.locator('.katex-error').count(),0,slug+' offline math');
  } finally { await offline.close(); }
  await open.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));
  const popup = await open.getAttribute('target')==='_blank';
  const [reader] = await Promise.all([popup ? context.waitForEvent('page') : page,open.click()]);
  await reader.waitForURL(u=>u.origin===expected.origin && u.pathname===expected.pathname,{waitUntil:'domcontentloaded'});
  await reader.locator('main .card .formula .katex').first().waitFor();
  assert.ok(await reader.locator('#books').textContent()===payload,slug+' online and downloaded content differ');
  return reader;
}

// Give the Pages edge time to catch up without masking a real rendering failure.
async function withReader(browser,base,slug,test) {
  const attempts = new URL(base).protocol==='https:' ? 5 : 1;
  for(let attempt=1;attempt<=attempts;attempt++) {
    const ctx = await browser.newContext({viewport:landscape,acceptDownloads:true,reducedMotion:'reduce',
      extraHTTPHeaders:{'Cache-Control':'no-cache'}});
    ctx.setDefaultTimeout(9000);
    ctx.setDefaultNavigationTimeout(30000);
    const errors = [];
    ctx.on('page',page=>page.on('pageerror',e=>{if(page.url().includes('/knowledge/'))errors.push(e.message);}));
    try {
      let page;
      try { page=await openAndDownload(ctx,base,slug); }
      catch (error) {
        if(attempt===attempts)throw error;
        console.warn('Reader retry',slug,attempt,error.message.slice(0,180));
        await delay(2000*attempt);
        continue;
      }
      await test(page);
      assert.deepEqual(errors,[],slug+' JS errors');
      return;
    } finally { await ctx.close(); }
  }
}

async function settle(page) {
  await page.evaluate(async()=>{
    await new Promise(requestAnimationFrame);
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}

async function verifySettings(page,slug,output) {
  await control(page,'settings').click();
  const face = () => page.locator('html').getAttribute('data-math-face');
  assert.equal(await face(),'lm',slug+' initial math');
  const options=page.locator('#pane button[data-do^="math:"]');
  assert.deepEqual(await options.allTextContents(),['Latin Modern','CM bea','AMM','KaTeX · CM']);
  assert.equal(await options.first().getAttribute('aria-pressed'),'true');
  const stroke = () => page.evaluate(()=>[
    'main .read p','main .read .inline .katex','main .formula .katex'
  ].map(selector=>parseFloat(getComputedStyle(document.querySelector(selector)).webkitTextStrokeWidth)));
  const words = page.locator('[data-range="text-weight"]');
  const math = page.locator('[data-range="math-weight"]');
  assert.deepEqual(await stroke(),[0,0,0]);
  await words.press('End');
  const [heavy] = await stroke();
  assert.ok(heavy>0);
  assert.deepEqual(await stroke(),[heavy,0,0]);
  await math.press('Home');
  const [textEdge,inline,display] = await stroke();
  assert.ok(textEdge===heavy && inline>0 && display>0,slug+' independent weights');
  assert.equal(await math.getAttribute('aria-valuetext'),'纤细');
  await control(page,'reset').click();
  assert.deepEqual(await stroke(),[0,0,0]);
  assert.equal(await face(),'lm');
  await words.press('ArrowLeft');
  await math.press('ArrowRight');
  const size = ()=>page.evaluate(()=>['main .read p','main .read .inline .katex'].map(s=>parseFloat(getComputedStyle(document.querySelector(s)).fontSize)));
  const [text,eq] = await size();
  await page.locator('[data-range="fs"]').press('ArrowRight');
  assert.deepEqual(await size(),[text+1,eq],slug+' text size');
  await page.locator('[data-range="eq"]').press('ArrowRight');
  assert.deepEqual(await size(),[text+1,eq+1],slug+' equation size');
  const typefaces = new Set();
  for(const name of ['song','kai','system','fz']){
    await control(page,'font:'+name).click();
    await settle(page);
    const family=await page.locator('main .read p').first().evaluate(p=>getComputedStyle(p).fontFamily);
    typefaces.add(family);
    if(name==='song'||name==='kai'){
      const expected=name==='song'?'FandolSong':'FandolKai';
      assert.ok(family.includes(expected) && await page.evaluate(async f=>
        (await document.fonts.load('20px "'+f+'"','函数')).some(face=>face.status==='loaded'),expected),slug+' body '+name);
    }
  }
  // If Founder isn't installed, its effective fallback may equal Fandol Song.
  assert.ok(typefaces.size>=3,slug+' unchanged body font');
  for(const [choice,family] of [['bea','CIBIt'],['lm','CILIt'],['amm','CIAIt'],['cm','KaTeX_Math']]){
    await control(page,'math:'+choice).click();
    await settle(page);
    const result = await page.evaluate(async expected=>{
      const letter = document.querySelector('#pane .sample .inline .mathnormal:not(.ci-nucleus)');
      const base = document.querySelector('#pane .sample .ci-nucleus');
      const prime = document.querySelector('#pane .sample .ci-prime');
      const style = getComputedStyle(letter);
      const fonts = await document.fonts.load(style.fontStyle+' 400 24px "'+expected+'"',letter.textContent);
      const a = base.getBoundingClientRect(), p = prime.getBoundingClientRect();
      return [style.fontFamily.split(',')[0].replace(/["']/g,''),fonts.some(f=>f.status==='loaded'),
        p.width>0 && a.width>0 && p.left>a.left && p.top+p.height/2<a.top+a.height/2];
    },family);
    assert.deepEqual(result,[family,true,true],slug+' font and prime '+choice);
    if(choice==='lm' && slug==='all')await page.screenshot({path:join(output,'knowledge-fonts.png')});
  }
  await control(page,'close').click();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('main .read').first().waitFor();
  assert.deepEqual(await size(),[text+1,eq+1],slug+' saved preferences');
  assert.equal(await face(),'cm',slug+' manual KaTeX choice persists');
  await control(page,'settings').click();
  assert.deepEqual([await words.inputValue(),await math.inputValue()],['-1','1']);
  await control(page,'reset').click();
  assert.equal(await face(),'lm');
  await control(page,'close').click();
}

async function verifyCard(page,slug) {
  await page.locator('main [data-do^="star:"]').first().click();
  await control(page,'saved').click();
  await page.locator('#results .match').first().click();
  await page.locator('main [data-do^="toggle:how-"]').first().click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('main .card')).borderTopColor==='rgb(217, 119, 87)');
  assert.ok(await page.locator('.reveal').first().isVisible(),slug+' derivation');
  await control(page,'test').click();
  const answer = page.locator('main .quiz .answer').first();
  assert.ok(await answer.isHidden(),slug+' self test starts hidden');
  await page.locator('main [data-do^="toggle:answer-"]').first().click();
  assert.ok(await answer.isVisible(),slug+' self test answer');
  await control(page,'test').click();
}

async function verifyLayout(page,slug,output) {
  for(const viewport of [landscape,{width:390,height:844},{width:320,height:700}]){
    await page.setViewportSize(viewport);
    await settle(page);
    const tablet = viewport.width===1024;
    assert.equal(await page.locator('#side').isVisible(),tablet,slug+' sidebar');
    assert.equal(await page.locator('.dock').isVisible(),!tablet,slug+' mobile tools');
    const bounds = await page.evaluate(()=>{
      const main = document.querySelector('main').getBoundingClientRect();
      const side = document.querySelector('#side').getBoundingClientRect();
      return [document.documentElement.scrollWidth<=innerWidth+2,side.right<=main.left+1,
        !document.querySelector('.katex-error'),[...document.querySelectorAll('main .formula')].every(el=>{
          const box=el.getBoundingClientRect();
          return box.width>0 && box.left>=0 && box.right<=innerWidth+1 &&
            (el.scrollWidth<=el.clientWidth+1 || getComputedStyle(el).overflowX==='auto');
        })];
    });
    assert.deepEqual(bounds,[true,true,true,true],slug+' layout at '+viewport.width);
    if(tablet || viewport.width===390)await page.screenshot({path:join(output,'knowledge-'+slug+'-'+viewport.width+'.png')});
  }
}

async function verifyHomeReader(browser,base,output) {
  const context=await browser.newContext({hasTouch:true,reducedMotion:'reduce',
    extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  try {
    const page=await context.newPage();
    const response=await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
    assert.ok(response?.ok(),'Missing home page at '+base);
    const open=page.locator('main [data-knowledge-reader="all"] a[data-open-reader]');
    const expected=new URL('knowledge/all.html',base).href;
    assert.equal(await open.evaluate(a=>a.href),expected);
    for(const [width,height] of [[1440,900],[1024,768],[320,568],[390,844]]) {
      await page.setViewportSize({width,height});
      await settle(page);
      const fits=await open.evaluate(a=>{
        const {left,top,right,bottom,height}=a.getBoundingClientRect();
        const hit=document.elementFromPoint((left+right)/2,(top+bottom)/2);
        return left>=0 && top>=0 && right<=innerWidth+1 && bottom<=innerHeight &&
          height>=44 && a.contains(hit) && a.scrollWidth<=a.clientWidth+1;
      });
      assert.ok(fits,'Knowledge reader must be accessible without scrolling at '+width);
      if(width!==320)await page.screenshot({path:join(output,'home-reader-'+width+'.png')});
    }
    const [reader]=await Promise.all([page.waitForEvent('popup'),open.tap()]);
    await reader.waitForURL(expected,{waitUntil:'domcontentloaded'});
    await reader.locator('main .card .formula .katex').first().waitFor();
    assert.deepEqual(JSON.parse(await reader.locator('#books').textContent()).map(c=>c.key).sort(),
      Object.keys(courses).sort(),'Home must open the complete combined edition');
    console.log('Home reader link verified at desktop, tablet and phone widths');
  } finally { await context.close(); }
}

export async function verifyKnowledgeReaders(browser,base,output) {
  await verifyHomeReader(browser,base,output);
  await verifyYauPhysics(browser,base,output);
  await verifyYauAnalysis(browser,base,output);
  for(const slug of ['all',...Object.keys(courses)]){
    await withReader(browser,base,slug,async page=>{
      const counts = await page.evaluate(checkAll=>{
        const books=JSON.parse(document.querySelector('#books').textContent);
        const result={};
        for(const {key,secs,chapters} of books){
          const cards=secs.flatMap(s=>s.cards);
          result[key]=[secs.length,cards.length];
          if(checkAll){
            const parse=(src,displayMode=false)=>window.katex.renderToString(src,{strict:'error',throwOnError:true,displayMode});
            const inline=s=>s.split('$').forEach((part,i)=>{if(i%2)parse(part);});
            chapters.forEach(inline);
            secs.forEach(s=>inline(s.title));
            cards.forEach(c=>c.forEach((part,i)=>i===2?parse(part,true):inline(part)));
          }
        }
        return result;
      },slug==='all');
      assert.deepEqual(counts,slug==='all'?courses:{[slug]:courses[slug]});
      await verifySettings(page,slug,output);
      await verifyCard(page,slug);
      if(slug==='ordinary-differential-equations'){
        const files=page.locator('main .book-files a');
        assert.equal(await files.count(),2);
        for(const [i,ext] of ['pdf','tex'].entries()){
          const [item]=await Promise.all([page.waitForEvent('download'),files.nth(i).click()]);
          assert.ok(item.suggestedFilename().endsWith('.'+ext));
          const actual=await readFile(await item.path());
          const expected=await readFile('public/math/'+slug+'/lecture.'+ext);
          assert.ok(actual.equals(expected),slug+' '+ext+' download differs');
        }
        await page.locator('main .lecture details').evaluateAll(nodes=>nodes.forEach(node=>node.open=true));
        assert.ok(await page.locator('main [data-lesson="proof"]').first().isVisible());
        assert.equal(await page.locator('main .lecture .katex-error').count(),0);
      }
      await verifyLayout(page,slug,output);
      console.log('Knowledge reader verified',slug,JSON.stringify(counts));
    });
  }
}
