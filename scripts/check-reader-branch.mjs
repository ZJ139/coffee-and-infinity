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
    await verifyReaderMath(testBrowser,config.siteUrl,output);
    console.log(engine+' passed all font checks.');
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));