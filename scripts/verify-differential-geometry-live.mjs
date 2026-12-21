// Check the actual course links and the bytes served by Pages on a new publication.
// Uses the read-only verify-live job's existing Chromium. No login or extra permissions.
import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import catalog from '../src/differentialGeometryCatalog.json' with {type:'json'};
import config from '../site.config.json' with {type:'json'};

const item = catalog.chapters.flatMap(c => c.sections).find(s => s.number === '2.4');
if (item?.acceptance !== 'pending') {
  console.log('§2.4 has no pending publication.');
  process.exit(0);
}
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const route = path => new URL(path, config.siteUrl).href;
const note = path => route('notes/' + hash(path).slice(0, 24) + '/');
const url = note(item.sourcePath);
const previous = note('notes/differential-geometry/ch02-s3.md');
const pdf = 'notes/differential-geometry/differential-geometry-2-4.pdf';
const expected = await readFile('content/' + pdf);
const output = 'artifacts/daily-live/differential-geometry';
await mkdir(output, {recursive:true});
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(30000);
  const visit = async target => {
    const resp = await page.goto(target, {waitUntil:'domcontentloaded', timeout:60000});
    assert.equal(resp?.status(), 200, target);
  };
  // Allow the previously deployed directory to expire at the CDN.
  for (let i = 0; i < 12; i++) {
    await visit(route('math/differential-geometry/'));
    if (await page.locator('#section-2-4 h3 a').count()) break;
    if (i < 11) await delay(5000);
  }
  assert.equal(await page.locator('#section-2-4 h3 a').evaluate(a=>a.href), url);
  assert.equal(await page.locator('#section-2-4 a[href$=".pdf"]').evaluate(a=>a.href), route('files/'+pdf));
  await visit(previous);
  assert.ok(await page.locator('a').evaluateAll((links, dest)=>links.some(a=>a.href===dest),url));
  // Keep the original resource URLs. Report each failed decode and check a fresh
  // response to that same URL before accepting a transient transport failure.
  const failures = new Map();
  page.on('response', r => {
    if (r.request().resourceType()==='image' && r.status()>=400) failures.set(r.url(), r.status());
  });
  page.on('requestfailed', r => {
    if (r.resourceType()==='image' && !failures.has(r.url())) failures.set(r.url(), r.failure()?.errorText);
  });
  await visit(url);
  assert.match(await page.locator('article h1').innerText(),/曲线的挠率和 Frenet 公式/);
  const prose = page.locator('article .prose[data-math-font="cm-ams"]');
  assert.equal(await prose.locator('img.article-figure').count(),2);
  const inspect = () => prose.evaluate(async el => {
    const imgs = [...el.querySelectorAll('img')];
    for (const img of imgs) if (img.loading==='lazy') img.loading='eager';
    await document.fonts.ready;
    const result = await Promise.allSettled(imgs.map(img => img.decode()));
    return [...new Set(imgs.filter((img,i) => result[i].status==='rejected' ||
      !img.complete || !img.naturalWidth || !img.naturalHeight).map(img=>img.src))];
  });
  let broken = await inspect();
  for(let trial=1;broken.length && trial<=3;trial++){
    for(const src of broken) console.warn('DG image decode failed', src, failures.get(src), 'attempt', trial);
    if (broken.some(src => [400,401,403,404,410].includes(failures.get(src)))) break;
    await delay(1000*trial);
    failures.clear();
    // Same-origin refetch with cache reload, then decode the actual DOM elements again.
    await prose.evaluate(async (el,urls) => {
      for(const src of urls){
        const response = await fetch(src,{cache:'reload'});
        if(!response.ok) throw new Error(src+' HTTP '+response.status);
        await response.arrayBuffer();
        const imgs=[...el.querySelectorAll('img')].filter(img=>img.src===src);
        for(const img of imgs) img.src=src;
      }
    },broken);
    broken=await inspect();
  }
  assert.deepEqual(broken, [], 'Undecodable images: '+broken.join(', '));
  const info = await prose.evaluate(el => ({
    formulas: el.querySelectorAll('img.latex-svg').length,
    mathml: el.querySelectorAll('math').length,
    svgFiles: new Set([...el.querySelectorAll('img.latex-svg')].map(i=>i.src)).size,
    images: el.querySelectorAll('img.article-figure').length,
    bad: el.querySelectorAll('.katex-error').length,
    exercises: [...el.querySelectorAll('h3')].filter(h=>h.innerText.startsWith('习题')).length,
    anchors: [...el.closest('article').querySelectorAll('.toc-list a[href^="#"]')].filter(a=>document.getElementById(decodeURIComponent(a.hash.slice(1)))).length
  }));
  assert.equal(info.bad,0);
  assert.equal(info.formulas,550);
  assert.equal(info.mathml,info.formulas);
  assert.equal(info.anchors,9);
  assert.equal(info.exercises,11);
  const pdfURL = await page.locator('article a[download]').evaluate(a=>a.href);
  assert.equal(pdfURL, route('files/'+pdf));
  const response = await page.request.get(pdfURL);
  assert.equal(response.status(),200);
  const served = await response.body();
  assert.equal(hash(served),hash(expected));
  console.log('DG §2.4 verified', JSON.stringify({...info,pdfBytes:served.length,sha256:hash(served),url}));
  for (const width of [390,820,1440]) {
    await page.setViewportSize({width,height:960});
    // The site's reader moves the same list to a sidebar at 1100 px.
    const toc = page.locator('article .toc-list');
    await toc.locator('a[href^="#242-"]').click();
    await page.waitForURL(current => current.hash.startsWith('#242-'));
    const anchor = await page.evaluate(()=>decodeURIComponent(location.hash.slice(1)));
    assert.equal(anchor, await page.locator('h2[id^="242-"]').getAttribute('id'));
    await page.locator('h2[id^="242-"]').scrollIntoViewIfNeeded();
    const scrollWidth = await page.evaluate(()=>document.documentElement.scrollWidth);
    assert.ok(scrollWidth<=width+1, 'Document overflow: '+scrollWidth+' at '+width);
    await page.screenshot({path:output+'/frenet-'+width+'.png'});
    console.log('DG §2.4 viewport',width,'document',scrollWidth,'anchor OK');
  }
} finally {
  await browser.close();
}
