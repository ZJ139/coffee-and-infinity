import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import config from '../site.config.json' with {type:'json'};
import python from '../src/cs/python.json' with {type:'json'};
import algorithms from '../src/cs/algorithms.json' with {type:'json'};
import computing from '../src/cs/computing.json' with {type:'json'};

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const tracks={python,algorithms,computing};
const reports='artifacts/daily-live/cs';
await mkdir(reports,{recursive:true});
const browser=await chromium.launch({headless:true});
const deadline=setTimeout(()=>{console.error('CS verification exceeded two minutes'); void browser.close()},120000);
try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',error=>errors.push(page.url()+' '+error.message));
  const locate=selector=>page.locator(selector);
  const screenshot=name=>page.screenshot({path:reports+'/'+name+'.png',fullPage:true});
  async function visit(path,allWidths=false){
    const href=new URL(path,config.siteUrl).href;
    console.log('CS check',href);
    for(let attempt=0;;attempt++){
      try{
        assert.equal((await page.goto(href,{waitUntil:'domcontentloaded'}))?.status(),200,href);
        break;
      }catch(error){
        if(attempt===2)throw error;
        await delay(1200*(attempt+1));
      }
    }
    for(const width of allWidths?[320,390,820,1440]:[390]){
      await page.setViewportSize({width,height:960});
      const measured=await page.evaluate(async()=>{
        await document.fonts.ready;
        return document.documentElement.scrollWidth;
      });
      assert.ok(measured<=width+1,href+' width '+measured+' at '+width);
    }
  }
  const editor=locate('textarea#cs-editor');
  async function run(code,expected){
    await editor.fill(code);
    await locate('#cs-run').click();
    await locate('#cs-run:enabled').waitFor({timeout:30000});
    const output=(await locate('pre#cs-output').textContent()).trim();
    if(expected instanceof RegExp)assert.match(output,expected);
    else assert.equal(output,expected,page.url()+' output: '+output);
  }

  await visit('',true);
  for(const parent of ['.study-grid','header.site-header nav','#study-menu']){
    assert.ok(await locate(parent+' a[href$="/cs/"]').count(),parent+' missing CS');
  }
  await visit('search/?q=Python');
  await locate('[data-entry]:visible a[href*="/cs/"]').first().waitFor();
  await visit('cs/',true);
  const side=locate('#cs-side');
  assert.equal(await side.getAttribute('max'),'10');
  for(const n of [5,10]){
    await side.fill(String(n));
    assert.match(await locate('#cs-difference').textContent(),new RegExp('(^|[^0-9])'+(2*n+1)+'([^0-9]|$)'));
  }
  await screenshot('overview');
  for(const [track,lessons] of Object.entries(tracks)){
    const base='cs/'+track+'/';
    await visit(base);
    const links=await locate('main a').evaluateAll(as=>as.map(a=>a.href));
    for(const lesson of lessons){
      const path=base+lesson.id+'/';
      assert.ok(links.includes(new URL(path,config.siteUrl).href),path+' missing from directory');
      const first=lesson===python[0];
      await visit(path,first);
      assert.equal(await editor.inputValue(),lesson.starter,path);
      if(first){
        await screenshot('first-lesson');
        await locate('#cs-edit-example').click();
        await locate('#cs-demo').fill('print(11 ** 2 - 10 ** 2)');
        await locate('#cs-example').click();
        await locate('#cs-example:enabled').waitFor({timeout:30000});
        assert.equal((await locate('#cs-example-result').textContent()).trim(),'21');
        assert.equal(await editor.inputValue(),lesson.starter);
      }
      if(lesson!==lessons[0])continue;
      await run(lesson.solution,lesson.expected);
      assert.match(await locate('#cs-feedback').textContent(),/样例通过/);
      const done=locate('#cs-complete');
      if(await done.getAttribute('aria-pressed')!=='true')await done.click();
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal(await editor.inputValue(),lesson.solution,path+' saved draft');
      assert.equal(await done.getAttribute('aria-pressed'),'true',path+' completion');
      console.log('CS solution and progress verified',path);
    }
  }

  await visit('cs/lab/',true);
  await run('print(6*7)','42');
  await locate('.cs-stdin summary').click();
  await locate('#cs-input').fill('coffee');
  await run('print(input().upper())','COFFEE');
  await run('if True print(1)',/SyntaxError|语法错误/);
  await editor.fill('while True:\n    pass');
  await locate('#cs-run').click();
  await page.waitForFunction(()=>document.getElementById('cs-output').textContent==='正在运行…');
  await locate('#cs-stop').click();
  await locate('#cs-run:enabled').waitFor();
  await run('print(42 + 1)','43');
  assert.deepEqual(errors,[]);
  console.log('CS verified',Object.values(tracks).flat().length,'lessons, search, slider, lab errors, stop and recovery');
}finally{
  clearTimeout(deadline);
  await browser.close();
}
