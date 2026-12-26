// Production checks require --live. The default only contacts the local preview.
import {mkdir,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import config from '../site.config.json' with {type:'json'};

const {chromium} = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const live=process.argv.includes('--live');
const browser=await chromium.launch(live?{headless:true}:process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
const project = live?config.siteUrl:'http://127.0.0.1:4178'+new URL(config.siteUrl).pathname;
const dir=live?'artifacts/daily-live/tools':'artifacts/tools';
const image=new URL('icons/share.png',config.siteUrl).href;

async function checkSharing(page,path) {
  const tags=await page.evaluate(()=>Object.fromEntries(
    Array.from(document.head.querySelectorAll('meta[property],meta[name]'),
      m=>[m.getAttribute('property')||m.name,m.content])));
  assert.equal(tags['og:url'],new URL(path,config.siteUrl).href);
  assert.equal(tags['twitter:card'],'summary_large_image');
  assert.equal(tags['og:image'],image);
  for(const key of ['title','description','image']) {
    assert.ok(tags['og:'+key]?.trim(),path+' missing '+key);
    assert.equal(tags['twitter:'+key],tags['og:'+key]);
  }
  console.log('Verified Open Graph and Twitter Card',path,tags['og:title']);
}

await mkdir(dir,{recursive:true});
try {
  // The review job exercises all three widths. Fetch the full index only once on Pages.
  for (const width of live?[390]:[390,1024,1440]) {
    const context=await browser.newContext({viewport:{width,height:844},isMobile:width<1200,hasTouch:width<1200});
    const page=await context.newPage();
    page.setDefaultTimeout(live?60000:30000);
    const requests=[],errors=[];
    page.on('request', r=>requests.push(r.url()));
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250));});
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+'px overflow: '+page.url());
    await page.goto(project+'search/'+(live?'?v='+process.env.GITHUB_SHA:''));
    await page.locator('[data-search-page][aria-busy="false"]').waitFor();
    await checkSharing(page,'search/');
    if (width===390) {
      const response=await context.request.get(new URL('icons/share.png',project).href);
      assert.equal(response.status(),200);
      const png=await response.body();
      assert.equal(png.subarray(1,4).toString(),'PNG');
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
      console.log('Verified share image',image,png.length);
    }
    const cards=page.locator('[data-entry]');
    assert.equal(await cards.count(),24);
    console.log(width,'search',await page.locator('#result-count').innerText());
    assert.ok(!requests.some(url=>url.endsWith('index.bin')||url.includes('/latex/')));
    await fits();
    await page.screenshot({path:dir+'/search-'+width+'.png'});
    await page.locator('[data-pagination] a[rel=next]').click();
    await page.waitForURL('**/search/page/2/');
    await page.locator('#query').fill('Python');
    await page.locator('#query').press('Enter');
    const ready=page.locator('[data-search-page][aria-busy="false"]');
    await ready.waitFor();
    await page.locator('[data-pagination] a[rel=next]').click();
    await ready.waitFor();
    assert.ok(page.url().includes('page=2'));
    assert.ok(await cards.count()<=24);
    await page.goBack();
    await ready.waitFor();
    assert.equal(await cards.count(),24);
    await page.locator('#query').fill('数学证明的妙法与创造性思路');
    await page.locator('#query').press('Enter');
    await ready.waitFor();
    await page.locator('[data-entry-id="math/proof-methods"] a').waitFor();
    assert.equal(requests.filter(url=>url.endsWith('/index.bin')).length,1);
    await page.locator('#query').fill('nonexistent-phr4se-777');
    await page.locator('#query').press('Enter');
    await page.locator('#no-results').waitFor();
    const menu=page.locator('[aria-label="打开学习目录"]');
    if(await menu.isVisible()) {
      await menu.click();
      await page.locator('#study-menu a[href$="/latex/"]').click();
    } else {
      await page.goto(project+'math/');
      await page.locator('.support-links a[href$="/latex/"]').click();
    }
    await page.waitForURL('**/latex/');
    await checkSharing(page,'latex/');
    await fits();
    assert.ok(!requests.some(url=>url.includes('/latex/runtime/') || url.includes('/latex/pdfjs/')));
    await page.locator('#tex-compile').click();
    const canvas=page.locator('#tex-output');
    try { await canvas.waitFor(); }
    catch(e){console.error(await page.locator('#tex-status').textContent(),(await page.locator('#tex-log').textContent()).slice(-500));throw e;}
    // A canvas with just the horizontal fraction bars is not a successful preview.
    const ink=await canvas.evaluate(el=>{
      const pixels=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
      let n=0;
      for(let i=0;i<pixels.length;i+=4) if(pixels[i]<100)n++;
      return n;
    });
    assert.ok(ink>650,'Sample glyphs missing, dark pixels: '+ink);
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#tex-download').click()]);
    const pdf=await readFile(await download.path());
    assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
    assert.ok(pdf.subarray(-30).includes('%%EOF'));
    await fits();
    await page.screenshot({path:dir+'/latex-'+width+'.png',fullPage:true});
    const edit=page.locator('#tex-source');
    await edit.fill('\\documentclass{article}\\begin{document}One\\newpage Two\\end{document}');
    await page.locator('#tex-compile').click();
    await page.locator('#tex-next').click();
    await page.locator('#tex-number').filter({hasText:'2 / 2'}).waitFor();
    await edit.fill('\\documentclass{article}\\begin{document}\\notACommandSiteTest\\end{document}');
    await page.locator('#tex-compile').click();
    await page.locator('#tex-log[open]').waitFor();
    assert.equal(await canvas.isVisible(),false);
    await page.locator('#tex-compile').click();
    await page.locator('#tex-stop').click();
    assert.match(await page.locator('#tex-status').textContent(),/停止/);
    assert.deepEqual(errors,[]);
    assert.deepEqual(requests.filter(url=>/^https?:/.test(url)&&!url.startsWith(project)),[]);
    console.log('Verified mobile layout, query history, local TeX, PDF preview, download, paging, errors and cancel',width,pdf.length);
    await context.close();
  }
}finally{await browser.close();}
