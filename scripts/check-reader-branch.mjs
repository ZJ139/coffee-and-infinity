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
    const test=await testBrowser.newPage({viewport:{width:430,height:840}});
    await test.goto(new URL('notes/003cf5eaf7f390cd4bb5952c/',config.siteUrl).href,{waitUntil:'networkidle'});
    for(const [mode,width,scale] of [['lm',430,110],['stix',390,110],['sans',320,155],['katex',430,110],['cm',320,155],['lm',320,155],['stix',320,155],['katex',320,155]]){
      await test.setViewportSize({width,height:900});
      await test.evaluate(([m,n])=>{
        const scale=document.querySelector('#reader-scale');
        scale.value=n;scale.dispatchEvent(new Event('input',{bubbles:true}));
        document.querySelector('[data-choice=math] button[value='+m+']').click();
      },[mode,scale]);
      await test.waitForTimeout(400);
      const stats=await test.evaluate(async()=>{
        await document.fonts.ready;
        const bad=[...document.querySelectorAll('body *')].filter(el=>!el.parentElement.closest('.katex,.katex-display')&&el.getBoundingClientRect().right>innerWidth+1&&el.getBoundingClientRect().width>0);
        const ps=[...document.querySelectorAll('body,main,.article-shell,.reading-page,.prose,.prose>p,.prose li,.prose h2,.site-header')].filter(el=>el.scrollWidth>el.clientWidth+1);
        const coords=el=>[el.nodeName,el.className,el.getBoundingClientRect().right,el.clientWidth,el.scrollWidth,el.textContent.trim().slice(0,28)];
        const widths=[innerWidth,document.documentElement.clientWidth,document.documentElement.scrollWidth];
        const rules=['.prose{line-break:anywhere!important}', '.prose>p:has(>strong:first-child){line-break:anywhere!important}', '.math-inline-group{display:inline-block;max-width:100%}', '.katex-mathml{display:none!important}', '.katex-display{max-width:100%!important}', '.prose>p{word-break:break-all!important}', '.katex .latex-svg{visibility:hidden}', '.katex-display{display:none}', '.prose>p{display:none}', '.site-header{display:none!important}'];
        const base=[widths,bad.map(coords).slice(0,3),ps.map(coords).slice(-4)];
        if(widths[2]>widths[0]+1) base.push(rules.map(s=>{const css=document.createElement('style');css.textContent=s;document.head.append(css);const x=document.documentElement.scrollWidth;css.remove();return x}));
        return base;
      });
      console.log('Dimensions',engine,mode,width,JSON.stringify(stats))
    }
    await test.close();
    if(engine==='webkit')await verifyReaderMath(testBrowser,config.siteUrl,output);
    console.log(engine+' finished diagnostics.');
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));