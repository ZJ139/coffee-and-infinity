import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';

// The five USTC topics follow a learning sequence, with the original textbook
// sections nested in their exercise lists. Other courses follow chapter order.
const courses = [
  ['abstract-algebra',6,30], ['differential-geometry',7,42], ['numerical-analysis',14,106],
  ['complex-functions',9,48], ['real-functions',4,22], ['real-functions-v1',7,31],
  ['ustc-analysis',5,121],
];

export async function verifyCourseDirectories(browser, base, output) {
  const page=await browser.newPage({reducedMotion:'reduce',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  page.setDefaultTimeout(10000);
  try {
    for(const [slug,chapterCount,rowCount] of courses){
      const url=new URL('math/'+slug+'/',base).href;
      const ustc=slug==='ustc-analysis';
      const chapters=page.locator('.na-course details.lecture-toc-chapter'+(ustc?'':'[id^="chapter-"]'));
      const rows=chapters.locator(ustc?'.na-line[id^="exercise-"]':'.na-line[id^="section-"]');
      // Pages may still be serving the preceding directory on the first visit.
      for(let attempt=0;;attempt++){
        const response=await page.goto(url,{waitUntil:'domcontentloaded'});
        if(response?.ok() && await chapters.count()===chapterCount && await rows.count()===rowCount)break;
        if(attempt===6)assert.fail(slug+' HTTP '+response?.status()+', chapters '+await chapters.count()+', rows '+await rows.count());
        await delay(2000*(attempt+1));
      }
      const first=chapters.first();
      const summary=first.locator(':scope > summary');
      const rule=()=>first.evaluate(el=>[getComputedStyle(el).borderTopStyle,getComputedStyle(el).borderTopColor]);
      assert.deepEqual(await rule(),['solid','rgb(16, 19, 107)'],slug+' chapter divider');
      if(!await first.evaluate(el=>el.open))await summary.click();
      await summary.press('Enter');
      assert.ok(!await first.evaluate(el=>el.open),slug+' keyboard collapse');
      const target=await first.getAttribute('id');
      await page.goto(url+'#'+target);
      await page.waitForFunction(id=>document.getElementById(id)?.open,target);
      await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await summary.click();
      assert.ok(!await first.evaluate(el=>el.open),slug+' tap collapse');
      assert.deepEqual(await rule(),['solid','rgb(217, 119, 87)'],slug+' selected chapter divider');
      await page.goto(url+'#'+await rows.first().getAttribute('id'));
      await rows.first().waitFor({state:'visible'});
      await page.locator('.na-course details:not(.na-orbits)').evaluateAll(els=>els.forEach(el=>el.open=true));
      for(const width of [320,390,820,1440]){
        await page.setViewportSize({width,height:900});
        await page.evaluate(()=>document.fonts.ready);
        const bad=await rows.evaluateAll(nodes=>nodes.filter(row=>{
          if(row.children.length!==2 || !row.getClientRects().length)return true;
          const [label,meta]=Array.from(row.children,el=>el.getBoundingClientRect());
          return label.left < -1 || meta.right > innerWidth+1 ||
            (label.right>meta.left+1 && label.bottom>meta.top+1 && meta.bottom>label.top+1);
        }).map(row=>row.id));
        assert.deepEqual(bad,[],slug+' overlapping title and resource at '+width);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' overflow at '+width);
        if(width===390){
          await summary.evaluate(el=>el.scrollIntoView({block:'center'}));
          await page.screenshot({path:output+'/directory-'+slug+'.png'});
        }
      }
      console.log('Course directory verified',slug,chapterCount,rowCount);
    }
  } finally {
    await page.close();
  }
}
