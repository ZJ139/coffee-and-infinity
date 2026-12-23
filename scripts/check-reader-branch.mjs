import {mkdirSync} from 'node:fs';
import config from '../site.config.json' with {type:'json'};
import {verifyReaderMath} from './verify-reader-math.mjs';
import {verifyCourseDirectories} from './verify-course-directories.mjs';
const pw=await import(process.env.PLAYWRIGHT_MODULE);
await Promise.all(['webkit','firefox'].map(async engine=>{
  const browser=await pw[engine].launch();
  const output='results/'+engine;
  mkdirSync(output,{recursive:true});
  try{
    const mobile={newPage:async options=>{
      const page=await browser.newPage({
        ...options,...(engine==='webkit'?{isMobile:true,hasTouch:true}:{}),
        extraHTTPHeaders:{'Cache-Control':'no-cache'}
      });
      page.on('pageerror',err=>console.error(engine,page.url(),page.viewportSize(),err.message));
      const resize=page.setViewportSize.bind(page);
      page.setViewportSize=async size=>{
        await resize(size);
        await page.evaluate(async()=>{
          await document.fonts.ready;
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
        });
      };
      return page;
    }};
    console.log('Visiting',config.siteUrl,engine);
    await verifyCourseDirectories(mobile,config.siteUrl,output);
    console.log(engine,'verified all seven live course directories');
    await verifyReaderMath(mobile,config.siteUrl,output);
    console.log(engine,'verified live reader and all font switches');
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));