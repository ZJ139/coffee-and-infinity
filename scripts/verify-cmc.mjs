import {shareStandalone} from '../src/sharing.mjs';
// The public reader and the offline copy share one HTML file.
import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';

export async function verifyCmc(browser,base,live) {
  const file='cmc/senior-finals.html';
  const bytes=Buffer.from(shareStandalone(await readFile('public/'+file,'utf8'),file));
  const context=await browser.newContext({viewport:{width:1180,height:820}});
  try {
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if (live) {
      const url=new URL(file,base);
      url.searchParams.set('v',createHash('sha256').update(bytes).digest('hex').slice(0,16));
      const res=await page.goto(url.href);
      assert.equal(res.status(),200);
      assert.ok((await res.body()).equals(bytes),'CMC reader differs from the published revision');
    } else {
      await context.setOffline(true);
      await page.setContent(bytes.toString('utf8'));
    }
    const capture=async name=>{
      const folder=live?'artifacts/daily-live/cmc':'artifacts/english-exams/cmc';
      await mkdir(folder,{recursive:true});
      await page.screenshot({path:folder+'/'+name+'.png'});
    };
    await page.locator('#lead').waitFor();
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    assert.equal(await page.locator('#counts').innerText(),'168 题 · 326 个考点');
    await capture('overview');
    await page.locator('#reveal').click();
    await page.locator('#proof math').first().waitFor();
    await page.locator('[data-tab="read"]').click();
    await page.locator('#filter-search input').fill('17-06');
    await page.locator('#result .ref[data-id="17-06"]').click();
    await page.locator('#images img').first().evaluate(img=>img.decode());
    await page.locator('dialog .exercise summary').click();
    assert.equal(await page.locator('dialog details[open]').count(),1);
    await capture('example');
    await page.locator('dialog [data-close]').click();
    await page.locator('[data-tab="level"]').click();
    assert.equal(await page.locator('main .list-card').count(),13);
    await page.locator('[data-tab="years"]').click();
    await page.locator('[data-mode="bySubject"]').click();
    assert.equal(await page.locator('#ct tbody tr').count(),14);
    await page.locator('[data-tab="course"]').click();
    assert.equal(await page.locator('#courses [data-id]').count(),168);
    await page.locator('[data-tab="plan"]').click();
    assert.equal(await page.locator('main .topic').count(),12);
    await page.setViewportSize({width:390,height:844});
    await page.locator('[data-tab="rank"]').click();
    await capture('phone');
    await page.locator('#lead [data-id="9-05"]').click();
    await page.locator('#images img').first().evaluate(img=>img.decode());
    await capture('phone-card');
    assert.deepEqual(errors,[]);
    console.log('Verified CMC senior finals, 168 questions, offline formulas, cards and filters',live?'on Pages':'offline');
  } finally {
    await context.close();
  }
}
