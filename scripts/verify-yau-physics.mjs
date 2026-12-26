import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const tablet = {width:1024,height:768};
const title = '丘赛数学物理_自学讲义.html';
const book = page => page.locator('script#physics-book').textContent();
const menu = page => page.locator('header [data-do="menu"]');

async function settled(page) {
  await page.evaluate(async()=>{
    await new Promise(requestAnimationFrame);
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}

// Follow the same links a visitor uses, including the native download.
async function enter(context,base){
  const page=await context.newPage();
  const zone=new URL('math/yau/',base);
  const expected=new URL('mathematical-physics.html',zone);
  const response=await page.goto(new URL('math/',base).href,{waitUntil:'domcontentloaded'});
  assert.ok(response?.ok(),'Mathematics index HTTP '+response?.status());
  const entry=page.locator('a[href$="/math/yau/"]:visible').first();
  assert.ok(await entry.isVisible(),'Missing Yau section on mathematics index');
  await entry.click();
  await page.waitForURL(url=>url.origin+url.pathname===zone.href,{waitUntil:'domcontentloaded'});
  const links=page.locator('[data-yau-reader="physics"]');
  const open=links.locator('a[data-open-reader]'), save=links.locator('a[download]');
  for(const link of [open,save]){
    assert.ok(await link.isVisible(),'Missing mathematical physics reader link');
    assert.equal(await link.evaluate(a=>a.origin+a.pathname),expected.href);
  }
  assert.equal(await open.getAttribute('target'),'_blank');
  const [dl]=await Promise.all([page.waitForEvent('download'),save.click()]);
  assert.equal(dl.suggestedFilename(),title);
  const bytes=await readFile(await dl.path(),'utf8');
  assert.ok(bytes.includes('data:font/'),'Offline reader has no embedded fonts');
  const [reader]=await Promise.all([context.waitForEvent('page'),open.click()]);
  await reader.waitForURL(url=>url.origin+url.pathname===expected.href,{waitUntil:'domcontentloaded'});
  await reader.locator('#page .mathblock .katex').first().waitFor();
  return {reader,bytes};
}

async function checkDownload(context,bytes,payload) {
  const offline=await context.newPage();
  try{
    await offline.route(/^https?:/,route=>route.abort());
    await offline.setContent(bytes,{waitUntil:'domcontentloaded'});
    await offline.locator('#page .katex').first().waitFor();
    assert.ok(await book(offline)===payload,'Download and online book data differ');
    await offline.locator('#toc [data-to="guide"]').click();
    await offline.locator('#page [data-to="1.01"]').first().click();
    const exercise=offline.locator('#page .q').first();
    for(const section of ['提示','完整解答']){
      const details=exercise.locator('details').filter({hasText:section}).first();
      const answer=details.locator('.answer');
      assert.ok(await answer.isHidden(),'Offline exercise should start folded');
      await details.locator('summary').click();
      await answer.waitFor();
    }
    await exercise.locator('[data-do="mark"][data-v="-1"]').click();
    assert.equal(await exercise.locator('[data-v="-1"]').getAttribute('aria-pressed'),'true');
    assert.equal(await offline.locator('.katex-error').count(),0,'Offline math errors');
  }finally{await offline.close();}
}

async function checkFonts(reader,output){
  await reader.locator('header [data-do="prefs"]').click();
  assert.equal(await reader.locator('html').getAttribute('data-math-face'),'lm','Default math font');
  assert.deepEqual(await reader.locator('#panel [data-math]').allTextContents(),['Latin Modern','CM bea','AMM','KaTeX · CM']);
  const families=new Set();
  for(const name of ['song','kai','system','fz']){
    await reader.locator('#panel [data-font="'+name+'"]').click();
    await settled(reader);
    const family=await reader.locator('#page p').first().evaluate(el=>getComputedStyle(el).fontFamily);
    families.add(family);
    if(name==='song'||name==='kai'){
      const expected=name==='song'?'FandolSong':'FandolKai';
      const loaded=await reader.evaluate(async font=>Promise.all([font,font+'Extra'].map(async(f,i)=>
        (await document.fonts.load('20px "'+f+'"',i?'物熵磁':'函数')).some(face=>face.status==='loaded'))),expected);
      assert.ok(family.includes(expected+'Extra')&&loaded.every(Boolean),'Missing Chinese typeface '+expected);
    }else if(name==='fz'){
      assert.ok(family.includes('BookSong') && await reader.evaluate(async()=>
        (await document.fonts.load('20px BookSong','物理')).some(face=>face.status==='loaded')),'Missing embedded Founder Song');
    }
  }
  assert.equal(families.size,4,'Chinese typeface did not change');
  for(const [face,font] of [['cm','KaTeX_Math'],['bea','CIBIt'],['amm','CIAIt'],['lm','CILIt']]){
    await reader.locator('#panel [data-math="'+face+'"]').click();
    await settled(reader);
    const metrics=await reader.locator('#panel .plate').evaluate(async(el,expected)=>{
      const letter=el.querySelector('.mathnormal:not(.ci-nucleus)');
      const style=getComputedStyle(letter);
      const loaded=await document.fonts.load(style.fontStyle+' 400 24px "'+expected+'"',letter.textContent);
      const nucleus=el.querySelector('.ci-nucleus').getBoundingClientRect();
      const prime=el.querySelector('.ci-prime').getBoundingClientRect();
      return [style.fontFamily.split(',')[0].replace(/["']/g,''),loaded.some(f=>f.status==='loaded'),
        prime.width>0 && nucleus.width>0 && prime.left>nucleus.left &&
        prime.top+prime.height/2<nucleus.top+nucleus.height/2];
    },font);
    assert.deepEqual(metrics,[font,true,true],'Formula font and prime placement: '+face);
    assert.equal(await reader.locator('.katex-error').count(),0,'Math rendering under '+face);
  }
  await reader.screenshot({path:join(output,'yau-physics-fonts.png')});
  await reader.locator('#panel [data-do="close"]').first().click();
  await reader.reload({waitUntil:'domcontentloaded'});
  const letter=reader.locator('#page .mathnormal:not(.ci-nucleus)').first();
  await letter.waitFor();
  assert.match(await letter.evaluate(e=>getComputedStyle(e).fontFamily),/CILIt/,'Persisted Latin Modern');
}

async function checkLayout(reader,output){
  const side=reader.locator('#toc');
  for(const viewport of [tablet,{width:1194,height:834},{width:390,height:844}]){
    await reader.setViewportSize(viewport);
    const landscape=viewport.width>viewport.height;
    await side.waitFor({state:landscape?'visible':'hidden'});
    // Resize also schedules a redraw of the first chapter's interactive plot.
    await reader.waitForFunction(()=>{
      const plot=document.querySelector('#page svg.plot');
      return !plot || Math.abs(plot.viewBox.baseVal.width-plot.clientWidth)<=2;
    });
    await settled(reader);
    const bounds=await reader.evaluate(()=>{
      const toc=document.querySelector('#toc').getBoundingClientRect();
      const main=document.querySelector('main').getBoundingClientRect();
      const formulas=[...document.querySelectorAll('#page .mathblock')].filter(el=>el.clientWidth>0);
      return [toc.right<=main.left+1, document.documentElement.scrollWidth<=innerWidth+2,
        formulas.length>0 && formulas.every(el=>{
          const box=el.getBoundingClientRect();
          return box.left>=main.left-1 && box.right<=innerWidth+1 &&
            (el.scrollWidth<=el.clientWidth+1 || getComputedStyle(el).overflowX==='auto');
        })];
    });
    assert.deepEqual(bounds,[true,true,true],'Reader bounds at '+viewport.width);
    await reader.screenshot({path:join(output,'yau-physics-'+viewport.width+'.png')});
    await menu(reader).click();
    await side.waitFor({state:landscape?'hidden':'visible'});
    await menu(reader).click();
    await side.waitFor({state:landscape?'visible':'hidden'});
  }
  await menu(reader).click();
  await side.locator('[data-to="1.02"]').click();
  await side.waitFor({state:'hidden'});
  await reader.locator('#page .mathblock .katex').first().waitFor();
  assert.equal(await reader.locator('.katex-error').count(),0,'Mobile math after navigation');
  await reader.setViewportSize({width:768,height:1024});
  await side.waitFor({state:'hidden'});
  await reader.setViewportSize(tablet);
  await side.waitFor({state:'visible'});
  await settled(reader);
  assert.equal(await side.locator('[aria-current="page"]').getAttribute('data-to'),'1.02','Rotation preserved active lesson');
}

export async function verifyYauPhysics(browser,base,output){
  const attempts=new URL(base).protocol==='https:'?5:1;
  for(let attempt=1;attempt<=attempts;attempt++){
    const context=await browser.newContext({viewport:tablet,hasTouch:true,acceptDownloads:true,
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
        console.warn('Waiting for Yau reader on Pages',attempt,error.message.slice(0,200));
        await delay(2000*attempt);
        continue;
      }
      const {reader,bytes}=opened;
      const payload=await book(reader);
      const rows=JSON.parse(payload);
      assert.equal(rows.filter(b=>!b.exam).length,76);
      assert.equal(rows.filter(b=>b.exam).length,6);
      assert.equal(new Set(rows.map(b=>b.id)).size,82);
      assert.ok(await reader.locator('#page .katex-mathml annotation').count()>0);
      await checkDownload(context,bytes,payload);
      await checkFonts(reader,output);
      await checkLayout(reader,output);
      assert.deepEqual(errors,[],'Yau reader script errors');
      console.log('Yau mathematical physics passed: 76 lessons, 6 exams, online and offline, typefaces, landscape TOC and mobile');
      return;
    } finally {await context.close();}
  }
}
