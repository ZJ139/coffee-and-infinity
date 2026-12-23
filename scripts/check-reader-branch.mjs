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
    const test=await testBrowser.newPage({viewport:{width:320,height:820}});
    await test.goto(new URL('notes/f22c773fbdd0db22f62514b9/',config.siteUrl).href,{waitUntil:'networkidle'});
    for(const mode of ['cm','lm','stix','sans','katex']){
      await test.evaluate(m=>document.querySelector('[data-choice=math] button[value='+m+']').click(),mode);
      await test.waitForTimeout(600);
      for(const style of ['/*unmodified*/','.prose>p{line-break:auto!important}', '.prose>p{line-break:anywhere!important}', '.prose p strong:first-child{display:inline-block;max-width:100%}', '.prose >p{hanging-punctuation:none;white-space:normal}.prose>p>strong:first-child{margin-inline-end:.18em}', '.prose>p{white-space-collapse:preserve-breaks;overflow-wrap:anywhere}', '.math-inline-group{display:inline-block;max-width:100%}', '.prose p strong:first-child{display:inline-block;max-width:calc(100% - 1em)}', '.prose>p{word-break:break-all!important}']){
        const sheet=await test.addStyleTag({content:style});
        const stats=await test.evaluate(async()=>{
          await document.fonts.ready;
          const right=x=>Math.round(x.getBoundingClientRect().right*10)/10;
          const bad=[...document.querySelectorAll('body *')].filter(el=>!el.closest('.katex')&&right(el)>innerWidth+.5&&el.getBoundingClientRect().width>0);
          const ps=[...document.querySelectorAll('.prose p,.prose li,.prose h2')].filter(el=>el.scrollWidth>el.clientWidth+1);
          const ranges=[];
          if(document.documentElement.scrollWidth>innerWidth&&ps.length){
            for(const p of ps){
              const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
              for(let n; n=walker.nextNode();){
                if(n.parentElement.closest('.katex'))continue;
                const range=new Range();
                range.selectNodeContents(n);
                for(const b of range.getClientRects())if(b.right>innerWidth)ranges.push([n.textContent.slice(0,45),b.x,b.right]);
              }
            }
          }
          return [innerWidth,document.documentElement.scrollWidth,ranges.slice(0,2),bad.map(el=>[el.nodeName,el.className,right(el),el.textContent.slice(0,25)]).slice(0,3),ps.map(el=>[el.scrollWidth,el.textContent.slice(0,35)]).slice(0,4)]
        })
        console.log('Review',engine,mode,style,JSON.stringify(stats));
        await sheet.evaluate(s=>s.remove());
        if(stats[0]>=stats[1]&&style.startsWith('/*'))break;
      }
    }
    await test.close();
    console.log(engine+' index measured.');
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));