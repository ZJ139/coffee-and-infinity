// Use a long lecture with a real directory, inline math, displays and a PDF.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile} from 'node:fs/promises';
import config from '../site.config.json' with {type:'json'};
import {verifyReaderMath} from './verify-reader-math.mjs';
import {verifyStudyMenu} from './verify-study-menu.mjs';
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
  console.log('Reader layout passed:', url, 'sidebar, position, storage, keyboard, print, typography and PDF');
} catch (error) {
  await capture('failure').catch(() => {});
  throw error;
} finally {
  await browser.close();
}
