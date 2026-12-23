import {readFileSync,mkdirSync} from 'node:fs';
import config from '../site.config.json' with {type:'json'};
import {verifyReaderMath} from './verify-reader-math.mjs';
const pw=await import(process.env.PLAYWRIGHT_MODULE);
const site = ['link-selection','algebra-index','fragment-navigation','reader','site'].map(name=>readFileSync('public/'+name+'.js','utf8').replace(/^export /gm,'')).join('\n');
await Promise.all(['webkit','chromium','firefox'].map(async engine=>{
  const browser=await pw[engine].launch();
  const output='results/'+engine;
  mkdirSync(output,{recursive:true});
  try{
    const testBrowser = {newPage:async options=>{
      const page=await browser.newPage({...options,...(engine==='webkit'?{isMobile:true}:{})});
      await page.route(/\/(reader|reading)\.[a-f0-9]{16}\.css$/,route=>route.fulfill({path:'public/'+route.request().url().split('/').pop().split('.')[0]+'.css',contentType:'text/css'}));
      await page.route(/\/site\.[a-f0-9]{16}\.js$/,route=>route.fulfill({body:site,contentType:'text/javascript'}));
      return page;
    }};
    const {createHash}=await import('node:crypto');
    const assert=(await import('node:assert/strict')).default;
    const page=await testBrowser.newPage({viewport:{width:320,height:840},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const id=createHash('sha256').update('notes/numerical-analysis/ch01-s1.md').digest('hex').slice(0,24);
    await page.goto(new URL('notes/'+id+'/',config.siteUrl).href,{waitUntil:'domcontentloaded'});
    const eq=page.locator('.katex-display>.katex').filter({hasText:'4.862'});
    const src=await eq.locator('annotation').textContent();
    let total=0;
    for(const [letters,size,scale,weight,spacing] of [
      ['sans',28,155,3,0],['serif',28,155,-3,100],['sans',15,80,-3,0],['serif',15,80,3,100]
    ]){
      await page.evaluate(({letters,size,scale,weight,spacing})=>{
        document.querySelector('[data-choice=letters] button[value='+letters+']').click();
        for(const [key,val] of Object.entries({size,scale,spacing,'math-weight':weight,'text-weight':weight})){
          const el=document.getElementById('reader-'+key);
          el.value=val;
          el.dispatchEvent(new Event('input',{bubbles:true}));
        }
      },{letters,size,scale,weight,spacing});
      for(const mode of ['cm','lm','katex','stix','sans']){
        await page.evaluate(mode=>document.querySelector('[data-choice=math] button[value='+mode+']').click(),mode);
        await eq.scrollIntoViewIfNeeded();
        const native=['lm','stix'].includes(mode);
        if(native)await eq.locator('math').waitFor();
        else if(mode!=='cm')await eq.locator('.reader-tex').waitFor();
        else await eq.locator('img').evaluate(img=>img.decode());
        const state=await eq.evaluate(async el=>{
          await document.fonts.ready;
          await new Promise(requestAnimationFrame);
          const isNative=el.classList.contains('reader-native');
          const xs=Array.from(el.querySelectorAll(isNative?'mtable>mtr>mtd:nth-child(2)':'.reader-tex .mtable>.col-align-l>.vlist-t>.vlist-r:first-child>.vlist>span'),cell=>cell.querySelector(isNative?'mo':'.mrel')).filter(a=>a?.textContent==='<'&&a.getBoundingClientRect().width>1).map(a=>a.getBoundingClientRect().left);
          const active=[...el.children].filter(e=>e.getBoundingClientRect().width>1);
          const view=el.parentElement;
          view.scrollLeft=0;
          const start=active[0].getBoundingClientRect().left>=view.getBoundingClientRect().left-1;
          view.scrollLeft=view.scrollWidth;
          const end=active[0].getBoundingClientRect().right<=view.getBoundingClientRect().right+1;
          view.scrollLeft=0;
          return {width:document.documentElement.scrollWidth,viewport:innerWidth,xs,start,end,n:active.length,tex:el.querySelector('annotation').textContent};
        });
        assert.equal(state.tex,src);
        delete state.tex;
        const key=engine+' '+letters+' '+size+'px '+scale+'% '+weight+' '+mode;
        console.log(key,JSON.stringify(state));
        assert.equal(state.n,1);
        assert.ok(state.start&&state.end&&state.width<=state.viewport+1,key);
        if(mode!=='cm')assert.ok(state.xs.length===3 && Math.max(...state.xs)-Math.min(...state.xs)<1,key);
        total++;
      }
    }
    console.log(engine,total,'settings checked; browser errors:',errors);
    await page.close();
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));