// Use a long lecture with a real directory, inline math, displays and a PDF.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile} from 'node:fs/promises';
import config from '../site.config.json' with {type:'json'};
import {verifyReaderMath} from './verify-reader-math.mjs';
import {verifyStudyMenu} from './verify-study-menu.mjs';
import {verifyYauReader} from './verify-yau-reader.mjs';
import {verifyKnowledgeReaders} from './verify-knowledge-readers.mjs';
import {verifyCourseDirectories} from './verify-course-directories.mjs';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const id = sha('notes/abstract-algebra/ch02-s3.md').slice(0,24);
const url = new URL('notes/' + id + '/', config.siteUrl).href;
const output = 'artifacts/daily-live/reader-layout';
await mkdir(output, {recursive:true});
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:'reduce'});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const toggle = page.locator('.chapter-toggle');
const list = page.locator('.article-shell .toc-list').first();
const textWidth = () => page.locator('.reading-page').evaluate(el => el.clientWidth);
const capture = name => page.screenshot({path:output + '/' + name + '.png'});
async function checkSize(width) {
  await page.setViewportSize({width, height:844});
  await page.locator((width >= 1100 ? '.chapter-sidebar' : '.prose') + ' > .toc-list').waitFor();
  const sizes = await page.evaluate(async () => {
    await document.fonts.ready;
    const size = selector => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize);
    return {title:size('.article-header h1'), section:size('.prose h2'), sub:size('.prose h3'),
      body:size('.prose p'), math:size('.prose .katex'), link:size('.toc-list a'),
      width:document.documentElement.scrollWidth};
  });
  console.log('Reader', width, JSON.stringify(sizes));
  assert.ok(sizes.width <= width + 1);
  assert.ok(sizes.title > sizes.section && sizes.section > sizes.sub && sizes.sub > sizes.body);
  assert.ok(sizes.link >= 15 && sizes.link <= sizes.body);
  assert.ok(Math.abs(sizes.math - sizes.body * 1.1) < .1);
  assert.equal(await toggle.count(), width >= 1100 ? 1 : 0);
  if (width <= 600) {
    const lines = await list.evaluate(el => [
      getComputedStyle(el).borderBlockStartColor,
      getComputedStyle(el).borderBlockEndColor,
      getComputedStyle(el.querySelector('a')).borderBottomColor,
    ]);
    assert.deepEqual(lines, Array(3).fill('rgb(16, 19, 107)'), 'inline contents rules at ' + width);
  }
}
try {
  assert.equal((await page.goto(url, {waitUntil:'networkidle', timeout:60000})).status(), 200);
  const pdf = await page.request.get(await page.locator('a[download]').evaluate(a => a.href));
  assert.equal(pdf.status(), 200);
  assert.equal(sha(await pdf.body()), sha(await readFile('content/notes/abstract-algebra/abstract-algebra-2-3.pdf')));
  await checkSize(1440);
  assert.ok(await page.locator('.menu-button').isHidden(), 'Desktop keeps the horizontal header');
  await verifyStudyMenu(browser,config.siteUrl,output,url);
  const links = list.locator('a');
  assert.ok(await links.count() >= 3);
  assert.equal(await toggle.getAttribute('aria-controls'), await list.getAttribute('id'));
  const target = page.locator('.prose h2').nth(1);
  await links.nth(1).click();
  await page.waitForFunction(() => document.querySelector('.chapter-sidebar a[aria-current]')?.hash === location.hash);
  const top = () => target.evaluate(el => el.getBoundingClientRect().top);
  const y = await top(), width = await textWidth();
  assert.ok(y >= 0 && y < 200);
  await capture('expanded');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(await list.isHidden() && await textWidth() > width);
  assert.ok(Math.abs(await top() - y) < 5, 'Reading position moved');
  await capture('collapsed');
  await page.reload({waitUntil:'networkidle', timeout:60000});
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await page.emulateMedia({media:'print'});
  await page.locator('.prose > .toc-list').waitFor();
  await page.emulateMedia({media:'screen'});
  await toggle.waitFor();
  assert.ok(await list.isHidden());
  for (const w of [1099, 768, 390, 320]) {
    await checkSize(w);
    await links.nth(1).scrollIntoViewIfNeeded();
    await capture('inline-' + w);
  }
  await page.setViewportSize({width:1100,height:540});
  await toggle.press('Enter');
  assert.ok(await list.isVisible());
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await checkSize(1100);
  await page.locator('.type-button').click();
  for (const key of ['Home','End']) {
    await page.locator('#reader-size').press(key);
    await checkSize(1440);
  }
  // A large reader setting must not make index links bigger than their headings.
  for (const [path, title, link] of [
    ['', '.room-heading h2', '.directory-links a'],
    ['math/', '.math-shelf .section-heading h2', '.math-shelf li>a'],
    ['notes/', '.entry-row h2', '.entry-row .entry-meta']
  ]) {
    assert.equal((await page.goto(new URL(path,config.siteUrl).href)).status(), 200);
    for (const width of [1440,390]) {
      await page.setViewportSize({width,height:844});
      const size = selector => page.locator(selector).first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      const heading = await size(title), item = await size(link);
      assert.ok(item < heading, path + ' type hierarchy at ' + width);
      console.log('Index', page.url(), width, heading, item);
    }
  }
  assert.deepEqual(errors, []);
  await verifyReaderMath(browser, config.siteUrl, output);
  await verifyCourseDirectories(browser, config.siteUrl, output);
  await verifyKnowledgeReaders(browser, config.siteUrl, output);
  await verifyYauReader(browser, config.siteUrl, output);
  await verifyFrames();
  await verifyExamYearsAndTheorem();
  console.log('Reader layout passed:', url, 'sidebar, position, storage, keyboard, print, typography and PDF');
} catch (error) {
  await capture('failure').catch(() => {});
  throw error;
} finally {
  await browser.close();
}

// Exercise the real selection handlers. Suppress only navigation so the
// original card remains available for comparison after the tap.
async function verifyFrames() {
  const mobile = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  try {
    const navy = 'rgb(16, 19, 107)', orange = 'rgb(217, 119, 87)';
    const edge = el => {
      const css = getComputedStyle(el);
      return [css.borderTopColor,css.borderTopStyle,css.borderTopWidth,css.borderTopLeftRadius,css.boxShadow];
    };
    const layout = el => {
      const css = getComputedStyle(el);
      return [el.offsetWidth,el.offsetHeight,css.padding,css.fontFamily,css.fontSize,css.lineHeight];
    };
    // Preventing a native link navigation leaves its card on screen. Filters
    // use pushState and replace the entire menu, so exercise them separately
    // in verifyExamYearsAndTheorem with their real navigation enabled.
    for (const [path,selector] of [
      ['math/','.problem-collection-grid>a'],
      ['english/','.english-primary>a:not([data-filter])'],
    ]) {
      await mobile.goto(new URL(path,config.siteUrl).href);
      await mobile.evaluate(async () => {
        await document.fonts.ready;
        document.addEventListener('click',e=>e.preventDefault(),true);
      });
      const cards = mobile.locator(selector);
      assert.ok(await cards.count() >= 2, path+' card count');
      const first = cards.first();
      const before = await first.evaluate(layout);
      assert.deepEqual(await first.evaluate(edge),[navy,'solid','2px','12px','none'],path+' resting frame');
      await first.tap();
      const ring = first.locator('.link-selection-ring');
      assert.equal(await ring.count(),1);
      assert.deepEqual(await ring.evaluate(edge),[orange,'solid','2px','12px','none'],path+' single selected frame');
      assert.equal(await ring.evaluate(el=>getComputedStyle(el).borderTopWidth),'2px');
      assert.deepEqual(await first.evaluate(layout),before,path+' selection moved the card');
      await first.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await mobile.screenshot({path:output+'/'+path.slice(0,-1)+'-frames.png'});
      await cards.nth(1).tap();
      assert.deepEqual(await first.evaluate(edge),[navy,'solid','2px','12px','none'],path+' released frame');
      assert.equal(await cards.nth(1).locator('.link-selection-ring').count(),1);
      await mobile.locator('body').dispatchEvent('click');
      assert.equal(await mobile.locator('.link-selection-ring').count(),0);
      console.log('Screen frames verified',path,'navy, orange, switch, clear and unchanged geometry');
    }
  } finally {
    await mobile.close();
  }
}

// Use the actual English category click, including its browser history.
// No prevented navigation or DOM fixtures for this pass.
async function verifyExamYearsAndTheorem() {
  const phone = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  try {
    const years = phone.locator('.exam-year:visible');
    const menu = phone.locator('.english-filters');
    await phone.goto(new URL('english/',config.siteUrl).href);
    await phone.locator('.english-primary [data-filter="exams"]').tap();
    await years.first().waitFor();
    assert.ok(await menu.isHidden());
    assert.equal(await phone.locator('[data-entry]:visible').count(),0);
    assert.equal(await phone.locator('.page-heading h1').textContent(),'往年考研真题');
    assert.equal(await years.count(),29);
    assert.equal(new Set(await years.locator('.exam-year-link span:first-child').allTextContents()).size,29);
    assert.equal(await years.locator('.exam-download[download]').count(),29);
    assert.equal(await years.locator('a[href*="/full-exams/"]').count(),7);
    assert.equal(await years.first().locator('.exam-download').evaluate(el=>getComputedStyle(el).textDecorationLine),'none');
    await phone.evaluate(()=>document.fonts.ready);
    await phone.screenshot({path:output+'/exam-years.png'});
    await phone.locator('#query').fill('2024');
    await phone.locator('.search-form button').tap();
    assert.equal(await years.count(),1);
    assert.match(await years.first().innerText(),/2024/);
    await phone.goBack();
    await phone.waitForFunction(()=>document.querySelectorAll('.exam-year:not([hidden])').length===29);
    await phone.goBack();
    await menu.waitFor();
    assert.ok(await phone.locator('[data-exam-directory]').isHidden());
    console.log('English exam index verified: 29 years, seven online papers, search, back and no repeated menu');

    const note = sha('notes/real-functions-v1/ch04-s3.md').slice(0,24);
    await phone.goto(new URL('notes/'+note+'/',config.siteUrl).href);
    const name = phone.locator('.s-box-theorem .theorem-latin').filter({hasText:'Riemann–Lebesgue'}).first();
    await name.waitFor();
    await name.evaluate(async el=>{await document.fonts.ready;el.scrollIntoView({block:'center',behavior:'instant'});});
    assert.deepEqual(await name.evaluate(el=>[getComputedStyle(el).fontWeight,getComputedStyle(el).webkitTextStrokeWidth]),['350','0px']);
    assert.equal(await name.locator('xpath=..').evaluate(el=>getComputedStyle(el).fontWeight),'400');
    await phone.screenshot({path:output+'/theorem-latin.png'});
    console.log('Riemann–Lebesgue verified: Latin 350, CJK 400, zero stroke');
  } finally {
    await phone.close();
  }
}
