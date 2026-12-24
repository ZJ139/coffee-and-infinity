import assert from 'node:assert/strict';

// Exercise the global popover separately from the wide lecture's chapter list.
export async function verifyStudyMenu(browser, base, output, lecture) {
  const page = await browser.newPage({
    hasTouch:true, isMobile:true, reducedMotion:'reduce', viewport:{width:834,height:1194},
    extraHTTPHeaders:{'Cache-Control':'no-cache'}
  });
  page.setDefaultTimeout(12000);
  const open = page.locator('button[aria-label="打开学习目录"]');
  const drawer = page.locator('#study-menu');
  const close = drawer.locator('button[aria-label="关闭学习目录"]');
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  async function visit(path) {
    const response = await page.goto(new URL(path,base).href,{waitUntil:'domcontentloaded',timeout:60000});
    assert.equal(response?.status(),200,path);
    await open.waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await drawer.count(),1);
    assert.ok(await drawer.isHidden());
  }
  async function check(width,height) {
    await page.setViewportSize({width,height});
    const label = page.url()+' '+width+'x'+height;
    const bounds = await open.boundingBox();
    assert.ok(bounds && bounds.width>=44 && bounds.height>=44,label+' menu hit target');
    const header = page.locator('.site-header');
    if (await header.count()) {
      assert.equal(await header.locator('nav').isVisible(),width>900,label+' horizontal navigation');
      assert.equal(await header.locator('.search-link').isVisible(),width>900,label+' search');
      assert.ok(await header.locator('.type-button').isVisible(),label+' reader settings');
    }
    const fits = await open.evaluate(button=>{
      const items = [...button.parentElement.children].map(el=>el.getBoundingClientRect())
        .filter(box=>box.width && box.height);
      return items.every((box,i)=>box.left>=-1 && box.right<=innerWidth+1 &&
        (!i || items[i-1].right<=box.left+1));
    });
    assert.ok(fits,label+' header controls overlap or wrap');
    await open.tap();
    await drawer.waitFor();
    const panel = await drawer.boundingBox();
    assert.ok(panel && Math.abs(panel.x)<1 && panel.width<=width && panel.height<=height+1,label+' left drawer');
    assert.equal(await drawer.locator('a[data-icon]').count(),5);
    assert.equal(await drawer.locator('a[aria-current=page]').count(),1);
    if(width===1194 && page.url().includes('/math/ustc-analysis/')){
      await page.screenshot({path:output+'/ipad-landscape-menu.png'});
    }
    await drawer.evaluate(el=>{el.scrollTop=el.scrollHeight});
    const button = await close.boundingBox();
    assert.ok(button && button.y>=0 && button.y+button.height<=height+1,label+' close stays visible');
    await close.tap();
    await drawer.waitFor({state:'hidden'});
    console.log('Study menu passed',label);
  }
  try {
    await visit('math/ustc-analysis/');
    for(const [w,h] of [[834,1194],[1194,834],[1024,768],[901,700],[1061,780],[1180,820],[1366,1024],[820,1180]]){
      await check(w,h);
    }
    await open.tap();
    await drawer.waitFor();
    await page.setViewportSize({width:1194,height:834});
    await close.tap();
    await drawer.waitFor({state:'hidden'});
    await page.screenshot({path:output+'/ipad-landscape-header.png'});
    await page.locator('.type-button').tap();
    await page.locator('#reader-settings').waitFor();
    await open.tap();
    await drawer.waitFor();
    await page.locator('#reader-settings').waitFor({state:'hidden'});
    await drawer.locator('a[data-icon=home]').tap();
    await page.waitForURL(base);
    await check(1194,834);
    for(const path of ['math/','problems/','english/','cs/','english/full-exams/','english/full-exams/2026.html',lecture]){
      await visit(path);
      await check(1194,834);
    }
    assert.ok(await page.locator('.chapter-toggle').isVisible());
    await open.tap();
    await drawer.locator('.chapter-jump').tap();
    await drawer.waitFor({state:'hidden'});
    assert.ok(await page.locator('.chapter-sidebar > .toc-list').isVisible());
    assert.deepEqual(errors,[]);
  } catch(error) {
    await page.screenshot({path:output+'/study-menu-failure.png'}).catch(()=>{});
    throw error;
  } finally {
    await page.close();
  }
}
