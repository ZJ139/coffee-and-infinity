import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync} from 'node:fs';
import config from '../site.config.json' with {type:'json'};
const pw = await import(process.env.PLAYWRIGHT_MODULE);
const id = createHash('sha256').update('notes/numerical-analysis/ch01-s1.md').digest('hex').slice(0,24);
const url = new URL('notes/'+id+'/',config.siteUrl).href;
for (const engine of ['webkit','chromium']) {
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({viewport:{width:430,height:932},isMobile:true,deviceScaleFactor:2});
    page.on('pageerror',e=>console.log('pageerror', e.message));
    const res = await page.goto(url,{waitUntil:'networkidle',timeout:60000});
    console.log(engine,url,res.status());
    const eq = page.locator('.katex-display>.katex').filter({hasText:'4.862'}).first();
    await eq.scrollIntoViewIfNeeded();
    for(const mode of ['lm','stix','sans','katex','cm']){
      await page.evaluate(m=>document.querySelector('[data-choice=math] button[value='+m+']').click(),mode);
      await eq.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      for (const style of (mode === "lm"? ["old","reset","nowrap","reset-webkit"]:["old"])) {
      const overrides={old:'/* original */',reset:'.reader-native mtable mtd:nth-child(n){text-align:center!important}',nowrap:'.reader-native mtd *{text-align:initial!important;overflow-wrap:normal;white-space:nowrap}',"reset-webkit":'.reader-native mtable mtd:nth-child(n){text-align:center!important}.reader-native mtd *{text-align:initial!important;overflow-wrap:normal;white-space:nowrap}'};
      const sheet=await page.addStyleTag({content:overrides[style]});
      console.log(engine,mode,style,JSON.stringify(await eq.evaluate(async el=>{
        await document.fonts.ready;
        const g = e=>{const b=e.getBoundingClientRect();return [e.textContent.slice(0,8),Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
        const tokens = el.classList.contains('reader-native')?'mtd,mo,mi,mn':'.mrel,.mord.mathnormal';
        return {type:el.className,eq:g(el),widths:[innerWidth,document.documentElement.scrollWidth,el.parentElement.scrollWidth],positions:[...el.querySelectorAll(tokens)].map(g).filter(a=>a[3])};
      })));
      await sheet.evaluate(s=>s.remove()); }
    }
  } finally { await browser.close() }
}
