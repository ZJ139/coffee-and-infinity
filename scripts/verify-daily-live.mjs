import assert from 'node:assert/strict';
import {mkdir, writeFile, appendFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {dailySources, sha256, subjects} from './daily-pages-manifest.mjs';

// Run against deployed GitHub Pages, never a local build or preview server.
const {chromium} = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const {config, pages: expected} = await dailySources(process.env.SOURCE_ROOT || process.cwd());
const revision = process.env.SOURCE_REVISION;
assert.match(revision || '', /^[a-f0-9]{40}$/);
// The separate push-time audit can be running against an older deployment.
// Check the new typography contract when the styles and tests are from the same revision.
const sameRevision = !process.env.SOURCE_ROOT || revision === process.env.GITHUB_SHA;
const base = new URL(config.siteUrl);
assert.equal(base.protocol, 'https:');
assert.equal(base.hostname, 'zj139.github.io');
assert.equal(base.pathname, '/coffee-and-infinity/');
await mkdir('artifacts/daily-live', {recursive: true});
const report = {revision, baseUrl: base.href, startedAt: new Date().toISOString(),
  collections: [], pages: [], navigation: [], errors: [], status: 'running'};
const browser = await chromium.launch({headless: true});
const context = await browser.newContext({viewport: {width: 1280, height: 900},
  deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block'});
const page = await context.newPage();
const failures = [];
page.on('pageerror', error => failures.push(String(error)));
page.on('response', response => {
  if (response.url().startsWith(base.href) && response.status() >= 400)
    failures.push(`${response.status()} ${response.url()}`);
});

async function visit(url) {
  const response = await page.goto(url, {waitUntil: 'networkidle', timeout: 60000});
  assert.equal(response?.status(), 200, url);
  assert.equal(new URL(page.url()).pathname, new URL(url).pathname, 'Unexpected redirect');
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),
    new URL(new URL(url).pathname, base.origin).href, 'Incorrect canonical URL');
  return response;
}
async function ready() {
  const inspect = () => page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.querySelectorAll('img')];
    await Promise.all(images.map(img => img.decode().catch(() => {})));
    return images.filter(img => !img.complete || !img.naturalWidth).map(img => img.src);
  });
  let broken = await inspect();
  const retried = new Map();
  for (let attempt = 1; broken.length && attempt <= 3; attempt++) {
    const eligible = broken.filter(url => failures.some(error =>
      /^(502|503|504) /.test(error) && error.slice(4) === url));
    if (!eligible.length) break;
    await new Promise(resolve => setTimeout(resolve, attempt * 1000));
    const replacements = eligible.map(url => {
      const retry = new URL(url);
      retry.searchParams.set('daily-verification-retry', String(attempt));
      const target = retry.href;
      const original = retried.get(url) || url;
      retried.set(url, original);
      retried.set(target, original);
      (report.resourceRetries ||= []).push({page: page.url(), original, failedUrl: url,
        retryUrl: target, attempt});
      return {url, target};
    });
    await page.evaluate(async replacements => {
      const targets = new Map(replacements.map(item => [item.url, item.target]));
      const images = [...document.querySelectorAll('img')].filter(img => targets.has(img.src));
      for (const img of images) img.src = targets.get(img.src);
      await Promise.all(images.map(img => img.decode().catch(() => {})));
    }, replacements);
    broken = await inspect();
  }
  // Preserve every transient failure in the report. Only a resource that actually
  // decoded in this browser may resolve its earlier 502/503/504 response.
  const stillBroken = new Set(broken.map(url => retried.get(url) || url));
  for (let i = failures.length - 1; i >= 0; i--) {
    const error = failures[i];
    if (!/^(502|503|504) /.test(error)) continue;
    const original = retried.get(error.slice(4));
    if (original && !stillBroken.has(original)) {
      (report.recoveredResourceErrors ||= []).push(error);
      failures.splice(i, 1);
    }
  }
  assert.deepEqual(broken, [], 'Missing image or formula SVG');
}
async function layout(label) {
  const result = await page.evaluate(() => ({width: innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyColor: getComputedStyle(document.body).color,
    background: getComputedStyle(document.body).backgroundColor,
    titleColor: getComputedStyle(document.querySelector('h1')).color,
    tinyControls: [...document.querySelectorAll('.daily-exercise-fold > summary')]
      .filter(el => el.getClientRects().length && el.getBoundingClientRect().height < 44).length,
    invalidFormulas: [...document.querySelectorAll('.katex')].filter(el => {
      if (!el.getClientRects().length) return false;
      const style = getComputedStyle(el);
      return el.scrollWidth > el.clientWidth + 2 && !['auto', 'scroll'].includes(style.overflowX);
    }).length}));
  assert.ok(result.documentWidth <= result.width + 1, `${label}: page overflow ${JSON.stringify(result)}`);
  assert.equal(result.bodyColor, 'rgb(0, 0, 0)', label);
  assert.equal(result.background, 'rgb(255, 255, 255)', label);
  assert.equal(result.titleColor, 'rgb(16, 19, 107)', label);
  assert.equal(result.tinyControls, 0, label);
  assert.equal(result.invalidFormulas, 0, label);
  return result;
}
async function renderedFonts() {
  const cdp = await context.newCDPSession(page);
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const {root} = await cdp.send('DOM.getDocument');
    const fonts = {};
    for (const [name, selector, face] of [
      ['title', '.article-header h1', /FandolSong-Regular/i],
      ['body', '.daily-exercise .prose p', /FandolSong-Regular/i],
    ]) {
      const {nodeIds} = await cdp.send('DOM.querySelectorAll', {nodeId: root.nodeId, selector});
      assert.ok(nodeIds.length, `Missing ${selector}`);
      for (const nodeId of nodeIds.slice(0, 20)) {
        const candidates = (await cdp.send('CSS.getPlatformFontsForNode', {nodeId})).fonts;
        if (candidates.some(font => face.test(font.postScriptName || font.familyName)
          && font.isCustomFont && font.glyphCount > 0)) { fonts[name] = candidates; break; }
      }
      assert.ok(fonts[name], `Fandol not rendered: ${name}`);
    }
    const typography = await page.locator('.article-header h1').evaluate(element => {
      const css = getComputedStyle(element);
      return [css.fontFamily, css.fontWeight, css.webkitTextStrokeWidth, css.fontSynthesis];
    });
    assert.match(typography[0], /Local ShuSong.*Reader Song/);
    assert.deepEqual(typography.slice(1), ['400','0px','none'], 'Song uses its native weight without outlines');
    return fonts;
  } finally { await cdp.detach(); }
}

async function checkTypography(titles, captions) {
  const styles = await page.evaluate(({titles, captions}) => {
    const measure = selector => {
      const el = document.querySelector(selector);
      if (!el) throw new Error('Missing ' + selector);
      const css = getComputedStyle(el);
      return {weight: Number(css.fontWeight), stroke: css.webkitTextStrokeWidth, color: css.color};
    };
    return {titles: titles.map(measure), captions: captions.map(measure)};
  }, {titles, captions});
  styles.titles.forEach(({weight, stroke}, i) => {
    assert.ok(weight >= 400 && weight <= 500, titles[i] + ' weight ' + weight);
    assert.equal(stroke, '0px', titles[i]);
  });
  styles.captions.forEach(({color}, i) => assert.equal(color, 'rgb(20, 20, 19)', captions[i]));
  return styles.titles.map(t => t.weight);
}

try {
  // Pages can take a short time to expose the new publication at every edge.
  let manifest;
  for (let attempt = 0; attempt < 24; attempt++) {
    const response = await context.request.get(new URL(`daily-publication.json?revision=${revision}`, base).href);
    if (response.ok()) {
      const candidate = await response.json();
      if (candidate.revision === revision) { manifest = candidate; break; }
    }
    if (attempt < 23) await new Promise(resolve => setTimeout(resolve, 10000));
  }
  assert.ok(manifest, `Published revision ${revision} did not become available`);
  assert.equal(manifest.siteUrl, base.href);
  assert.deepEqual(manifest.pages.map(({htmlSha256, ...entry}) => entry), expected,
    'Published exercises differ from the checked-out source');
  report.manifest = {url: new URL('daily-publication.json', base).href,
    revision: manifest.revision, count: manifest.pages.length};

  // Preserve the existing main navigation and every existing problem collection.
  for (const route of ['', 'math/', 'english/', 'problems/']) {
    await visit(new URL(route, base).href);
    assert.ok(await page.locator('header.site-header nav a').count() >= 4);
    if (sameRevision) {
      await checkTypography(['.brand','main h1','main h2'], route ? ['.footer-meta'] :
        ['.coffee-note','.recent-list time','.footer-meta']);
      if (!route) await page.screenshot({path: 'artifacts/daily-live/home-typography.png'});
    }
    report.navigation.push(page.url());
  }
  const collectionLinks = await page.locator('.problem-collection-grid > a').evaluateAll(
    links => links.map(link => ({href: link.href, title: link.textContent.trim()})));
  assert.ok(collectionLinks.length >= 11, 'An existing collection disappeared');
  for (const subject of subjects) {
    const url = new URL(`problems/collections/${subject}/`, base).href;
    assert.ok(collectionLinks.some(link => link.href === url), `Missing parent link: ${subject}`);
    await visit(url);
    await ready();
    const wanted = expected.filter(entry => entry.category === subject).map(entry => entry.url).sort();
    const actual = await page.locator('[data-problem-results] .entry-row h2 a')
      .evaluateAll(links => links.map(link => link.href).sort());
    assert.deepEqual(actual, wanted, `Missing or duplicate exercises: ${subject}`);
    assert.equal(new Set(actual).size, actual.length);
    await page.setViewportSize({width: 390, height: 844});
    const mobile = await layout(subject);
    if (sameRevision) {
      await checkTypography(['.entry-row h2'], ['.entry-row time','.breadcrumb span']);
      const hint = await page.locator('#query').evaluate(el => getComputedStyle(el, '::placeholder').color);
      assert.equal(hint, 'rgb(20, 20, 19)');
    }
    await page.screenshot({path: `artifacts/daily-live/${subject}-directory.png`, fullPage: true});
    // Exercise the live filter, then restore the complete directory.
    await page.locator('#query').fill('zzzz-no-matching-exercise-987654321');
    await page.locator('form.search-form button').click();
    assert.equal(await page.locator('[data-entry]:visible').count(), 0);
    await page.locator('#query').fill('');
    await page.locator('form.search-form button').click();
    assert.equal(await page.locator('[data-entry]:visible').count(), wanted.length);
    report.collections.push({subject, url, status: 200, count: wanted.length, mobile});
  }

  for (const entry of manifest.pages) {
    const result = {url: entry.url, sourcePath: entry.sourcePath, title: entry.title, viewports: []};
    report.pages.push(result);
    await page.setViewportSize({width: 1280, height: 900});
    const response = await visit(entry.url);
    assert.equal(sha256(await response.body()), entry.htmlSha256, `Stale HTML: ${entry.url}`);
    await ready();
    assert.equal(await page.locator('.article-header h1').textContent(), entry.title);
    assert.equal(await page.locator('article').getAttribute('data-category'), entry.category);
    assert.equal(await page.locator('article').getAttribute('data-page-style'), 's');
    assert.equal(await page.locator('.katex-error').count(), 0);
    assert.doesNotMatch(await page.locator('.daily-exercise').innerText(), /\*\*/, 'Visible Markdown markers');
    const mathFonts = await page.locator('.prose').evaluateAll(elements =>
      [...new Set(elements.map(el => el.dataset.mathFont))]);
    assert.deepEqual(mathFonts, ['cm-ams']);
    result.formulas = await page.locator('img.latex-svg').count();
    assert.ok(result.formulas > 0);
    assert.equal(await page.locator('.katex-mathml math').count(), result.formulas);
    result.fonts = await renderedFonts();
    const folds = page.locator('details.daily-exercise-fold');
    assert.ok(await folds.count() >= 4);
    assert.equal(await page.locator('details.daily-exercise-fold[open]').count(), 0);
    result.viewports.push(await layout(entry.sourcePath));
    await page.screenshot({path: `artifacts/daily-live/${entry.sourcePath.split('/').pop()}-desktop.png`});
    for (const width of [390, 320]) {
      await page.setViewportSize({width, height: 844});
      const topFolds = page.locator('.daily-exercise > details.daily-exercise-fold');
      for (let i = 0; i < await topFolds.count(); i++) {
        const fold = topFolds.nth(i);
        await fold.locator(':scope > summary').click();
        assert.equal(await fold.getAttribute('open'), '');
        assert.ok(await fold.locator(':scope > .daily-exercise-fold-body').isVisible());
        assert.doesNotMatch(await page.locator('.daily-exercise').innerText(), /\*\*/, 'Visible Markdown markers');
        await layout(`${entry.sourcePath} ${width} fold ${i}`);
        await fold.locator(':scope > summary').click();
        assert.equal(await fold.getAttribute('open'), null);
      }
      result.viewports.push(await layout(entry.sourcePath));
    }
    await page.setViewportSize({width: 390, height: 844});
    const solution = page.locator('details.daily-exercise-fold').filter({
      has: page.locator(':scope > summary', {hasText: '点击查看完整解答'})}).first();
    await solution.locator(':scope > summary').click();
    await ready();
    const target = solution.locator('h2[id], h3[id]').first();
    const fragment = await target.getAttribute('id');
    assert.ok(fragment);
    // A newly opened shared URL must reveal the answer, even before clicking a disclosure.
    await page.goto('about:blank');
    await visit(entry.url + '#' + encodeURIComponent(fragment));
    assert.ok(await page.locator(`[id=${JSON.stringify(fragment)}]`).isVisible());
    assert.ok(await page.locator('details.daily-exercise-fold[open]').count() > 0);
    await ready();
    await page.screenshot({path: `artifacts/daily-live/${entry.sourcePath.split('/').pop()}-mobile-solution.png`});
    await page.locator('.article-end a').click();
    assert.equal(page.url(), new URL(`problems/collections/${entry.category}/`, base).href);
    assert.equal(await page.locator('[data-entry]:visible').count(), expected.filter(e => e.category === entry.category).length);
    result.status = 'passed';
  }

  // Exercise real fonts, resizing and persistence in a fresh visit to an
  // already verified article. This runs against the published asset paths.
  const readerUrl = expected.find(e => e.sourcePath === 'problems/daily-algebra-01.md').url;
  await visit(readerUrl);
  await ready();
  await page.locator('.type-button').click();
  const settings = page.locator('#reader-settings');
  assert.ok(await settings.isVisible());
  // A push-time audit may be looking at the previous Pages revision.
  const choices = await settings.locator('[data-choice=math] button:visible')
    .evaluateAll(buttons => buttons.map(b => b.value));
  const firstChoice = choices[0];
  if (sameRevision) {
    assert.equal(firstChoice,'lm');
    assert.equal(choices.at(-1),'katex');
  }
  async function checkDefaultMath() {
    assert.equal(await settings.locator('[data-choice=math] button[aria-pressed=true]').getAttribute('value'),firstChoice);
    if (firstChoice === 'lm') {
      const native = page.locator('.daily-exercise .reader-native math:visible').first();
      await native.waitFor();
      assert.match(await native.evaluate(el => getComputedStyle(el).fontFamily), /Latin Modern Math/);
    } else {
      assert.ok(await page.locator('.daily-exercise .latex-svg').first().isVisible());
    }
  }
  await checkDefaultMath();
  await page.locator('#reader-size').press('ArrowRight');
  await page.locator('#reader-scale').press('ArrowRight');
  await page.locator('#reader-spacing').press('Home');
  const textWeight = settings.locator('#reader-text-weight');
  const mathWeight = settings.locator('#reader-math-weight');
  const paragraph = page.locator('.daily-exercise .prose p').first();
  const svg = page.locator('.daily-exercise .latex-svg').first();
  const textStroke = () => paragraph.evaluate(el => getComputedStyle(el).webkitTextStrokeWidth);
  const svgFilter = () => svg.evaluate(el => getComputedStyle(el).filter);
  assert.equal(await textStroke(),'0px');
  assert.equal(await svgFilter(),'none');
  const readTitles = () => checkTypography(['.article-header h1','.daily-exercise-fold>summary','#reader-title'],
    ['.article-info summary','.article-info time']);
  const initialTitles = sameRevision && await readTitles();
  await textWeight.press('End');
  const thickText = await textStroke();
  assert.ok(parseFloat(thickText) > 0);
  if (sameRevision) {
    assert.deepEqual(await readTitles(), initialTitles);
    console.log('Verified screen headings, caption color #141413 and title independence at maximum body weight.');
  }
  assert.equal(await svgFilter(),'none');
  await mathWeight.press('Home');
  assert.equal(await textStroke(),thickText);
  assert.match(await svgFilter(),/reader-math-ink/);
  assert.equal(await page.locator('.daily-exercise .katex').first().evaluate(el => getComputedStyle(el).webkitTextStrokeWidth),'0px');
  await page.screenshot({path:'artifacts/daily-live/reader-panel.png'});
  const checks = report.reader = [];
  // The independent push audit may still be visiting the preceding deployment.
  const modes = ['sans','lm','stix','cm'];
  if (sameRevision || await settings.locator('button[value=katex]').count()) modes.push('katex');
  for (const mode of modes) {
    await page.setViewportSize({width:1440,height:900});
    const button = settings.locator('[data-choice=math] button[value=' + mode + ']');
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    const native = mode === 'lm' || mode === 'stix';
    const html = mode === 'sans' || mode === 'katex';
    const target = native ? '.reader-native math' : html ? '.reader-typeset .reader-tex' : '.katex .latex-svg';
    await page.locator(target + ':visible').first().waitFor({timeout:15000});
    await ready();
    assert.equal(await settings.locator('[data-math-message]').innerText(), '');
    if (mode === 'katex') {
      const face = selector => page.locator(selector + ':visible').first().evaluate(el => getComputedStyle(el).fontFamily);
      assert.match(await face('.daily-exercise .prose p'), /system-ui/);
      assert.match(await face('.sample-formula .mathnormal'), /KaTeX_Math/);
      assert.match(await face('.daily-exercise p .reader-tex .mathbb'), /KaTeX_AMS/);
      assert.match(await face('.daily-exercise .katex-display .reader-tex .mathnormal'), /KaTeX_Math/);
      assert.equal(await page.locator('.daily-exercise .reader-sans,.daily-exercise .latex-svg:visible').count(),0);
      const loaded = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family));
      for (const family of ['KaTeX_Main','KaTeX_Math','KaTeX_AMS']) assert.ok(loaded.includes(family),family);
    }
    // Compare the painted equation, not just the position of the slider.
    const equation = page.locator('.daily-exercise .katex-display ' +
      (native ? '.reader-native>.katex-mathml' : html ? '.reader-typeset>.reader-tex' : '.latex-svg') + ':visible').first();
    const dimensions = () => equation.evaluate(el => [el.offsetWidth,el.offsetHeight,getComputedStyle(el).fontSize]);
    const before = await dimensions();
    const light = await equation.screenshot();
    let standard;
    if (mode === 'katex' && sameRevision) {
      for (let i=0;i<3;i++) await mathWeight.press('ArrowRight');
      assert.equal(await mathWeight.inputValue(),'0');
      assert.equal(await mathWeight.getAttribute('aria-valuetext'),'标准');
      assert.equal(await equation.evaluate(el => getComputedStyle(el).filter),'none');
      const edge = selector => page.locator(selector + ':visible').first().evaluate(el => {
        const style = getComputedStyle(el);
        return parseFloat(style.webkitTextStrokeWidth) / parseFloat(style.fontSize);
      });
      for (const selector of ['.sample-formula .mathnormal','.daily-exercise p .reader-tex .mathnormal',
        '.daily-exercise .katex-display .reader-tex .mathnormal','.daily-exercise .msupsub .mathnormal']) {
        assert.ok(Math.abs(await edge(selector) - .015) < .001,selector);
      }
      for (const selector of ['.daily-exercise .reader-tex .mrel','.daily-exercise .reader-tex .mathbb'])
        assert.equal(await edge(selector),0,selector);
      standard = await equation.screenshot();
      assert.ok(!light.equals(standard));
      assert.deepEqual(await dimensions(),before);
      assert.equal(await textStroke(),thickText);
    }
    await mathWeight.press('End');
    const heavy = await equation.screenshot();
    assert.ok(!light.equals(heavy),mode + ' equation did not change weight');
    if (standard) assert.ok(!standard.equals(heavy));
    assert.deepEqual(await dimensions(),before);
    if (standard) {
      for (let i=0;i<3;i++) await mathWeight.press('ArrowLeft');
    } else await mathWeight.press('Home');
    const metrics = await page.locator('.daily-exercise .prose').first().evaluate(el => {
      const style = getComputedStyle(el);
      return {size:parseFloat(style.fontSize),line:parseFloat(style.lineHeight)/parseFloat(style.fontSize),
        formula:parseFloat(getComputedStyle(document.querySelector('.daily-exercise .katex')).fontSize),
        face:getComputedStyle(document.querySelector('.reader-native math') || el).fontFamily};
    });
    assert.equal(metrics.size,21);
    assert.ok(Math.abs(metrics.formula - 24.15) < .1);
    assert.ok(metrics.line < 1.3);
    if (native) assert.ok(metrics.face.includes(mode === 'lm' ? 'Latin Modern Math' : 'STIX Two Math'));
    await settings.locator('[aria-label="关闭阅读设置"]').click();
    for (const width of [320,390,768,1440]) {
      await page.setViewportSize({width,height:844});
      const layoutCheck = await layout('reader ' + mode + ' ' + width);
      checks.push({mode,metrics,layout:layoutCheck});
      if (width === 390) await page.screenshot({path:'artifacts/daily-live/reader-' + mode + '.png'});
    }
    await page.locator('.type-button').click();
    if (standard) await mathWeight.press('Home');
  }
  await page.reload({waitUntil:'networkidle'});
  if (modes.includes('katex')) {
    await page.locator('.daily-exercise .reader-typeset>.reader-tex:visible').first().waitFor();
    assert.equal(await settings.locator('button[value=katex]').getAttribute('aria-pressed'),'true');
  }
  assert.equal(await page.locator('#reader-size').inputValue(),'21');
  assert.equal(await page.locator('#reader-scale').inputValue(),'115');
  assert.equal(await page.locator('#reader-spacing').inputValue(),'0');
  assert.equal(await textWeight.inputValue(),'3');
  assert.equal(await mathWeight.inputValue(),'-3');
  assert.equal(await textStroke(),thickText);
  assert.match(await svgFilter(),/reader-math-ink/);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.daily-exercise .reader-tex:visible').count(),0);
  assert.ok(await svg.isVisible());
  assert.equal(await textStroke(),'0px');
  assert.equal(await svgFilter(),'none');
  await page.emulateMedia({media:'screen'});
  await page.locator('.type-button').click();
  await page.locator('.reader-reset').click();
  await checkDefaultMath();
  assert.doesNotMatch(await paragraph.evaluate(el => getComputedStyle(el).fontFamily),/system-ui/);
  assert.equal(await page.locator('#reader-size').inputValue(),'20');
  assert.equal(await page.locator('#reader-scale').inputValue(),'110');
  assert.equal(await page.locator('#reader-spacing').inputValue(),'35');
  assert.equal(await textWeight.inputValue(),'0');
  assert.equal(await mathWeight.inputValue(),'0');
  assert.equal(await textStroke(),'0px');
  assert.equal(await svgFilter(),'none');
  console.log('Verified ' + modes.join(', ') + ' at 320, 390, 768 and 1440 px, independent text and equation weights, rendered pixels, print, reload and reset.');

  if (sameRevision) {
    const phone = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
    try {
      await phone.goto(readerUrl,{waitUntil:'networkidle'});
      await phone.locator('.type-button').click();
      await phone.locator('#reader-settings [value=katex]').click();
      await phone.locator('#reader-settings [aria-label="关闭阅读设置"]').click();
      await phone.locator('.daily-exercise .reader-tex .mathnormal:visible').first().waitFor();
      await phone.evaluate(() => document.fonts.ready);
      assert.equal(await phone.locator('#reader-math-weight').inputValue(),'0');
      assert.equal(await phone.locator('#reader-text-weight').inputValue(),'0');
      assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await phone.screenshot({path:'artifacts/daily-live/reader-katex-standard-3x.png'});
      console.log('Verified KaTeX at standard weight on a 390 px mobile viewport at 3x.');
    } finally { await phone.close(); }
  }

  // Native reading and answer disclosures must also work with JavaScript disabled.
  const plain = await browser.newContext({javaScriptEnabled: false, viewport: {width: 390, height: 844}});
  try {
    const staticPage = await plain.newPage();
    for (const subject of subjects) {
      const entry = expected.find(e => e.category === subject);
      assert.equal((await staticPage.goto(entry.url))?.status(), 200);
      assert.equal(await staticPage.locator('details[open]').count(), 0);
      await staticPage.getByText('点击查看完整解答', {exact: true}).click();
      assert.equal(await staticPage.locator('details[open]').count(), 1);
      await staticPage.locator('.article-end a').click();
      assert.ok(await staticPage.locator('[data-entry] h2 a').count() > 0);
    }
  } finally { await plain.close(); }
  assert.deepEqual(failures, [], 'Browser errors or failed resources');
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.errors.push(error.stack || String(error), ...failures);
  await page.screenshot({path: 'artifacts/daily-live/failure.png', fullPage: true}).catch(() => {});
  process.exitCode = 1;
} finally {
  report.completedAt = new Date().toISOString();
  await writeFile('artifacts/daily-live/report.json', JSON.stringify(report, null, 2) + '\n');
  const summary = [`## Daily exercises: ${report.status}`, '', `Revision: \`${revision}\``, '',
    ...report.collections.map(item => `- [${item.subject}](${item.url}): ${item.count} pages, HTTP 200`),
    ...report.pages.map(item => `- [${item.title}](${item.url}): ${item.status || 'failed'}`),
    '', ...report.errors.map(error => '```text\n' + error + '\n```')].join('\n');
  await writeFile('artifacts/daily-live/report.md', summary + '\n');
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  console.log(summary);
  await browser.close();
}
