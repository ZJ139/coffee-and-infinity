// Recheck the published lecture, navigation and PDF. Pass a section number to revisit an earlier lecture.
import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import catalog from '../src/differentialGeometryCatalog.json' with {type:'json'};
import config from '../site.config.json' with {type:'json'};

const sections = catalog.chapters.flatMap(c => c.sections);
const accepted = sections.filter(s => s.acceptance === 'accepted');
const section = process.argv[2] ?? accepted.at(-1)?.number;
const checks = new Map([
  ['2.4', {formulas:550, exercises:11, screenshot:'frenet'}],
  ['2.5', {formulas:486, exercises:7, screenshot:'reconstruction'}],
  ['2.6', {formulas:412, exercises:4, screenshot:'contact'}],
  ['2.7', {formulas:379, exercises:8, screenshot:'pairs'}],
  ['2.8', {formulas:449, exercises:8, screenshot:'plane'}],
  ['3.1', {formulas:581, exercises:9, figures:3, screenshot:'surfaces'}],
  ['3.2', {formulas:367, exercises:6, figures:2, screenshot:'tangent'}],
  ['3.3', {formulas:444, exercises:8, figures:2, screenshot:'metric'}],
  ['3.4', {formulas:361, exercises:3, figures:2, screenshot:'orthogonal'}],
  ['3.5', {formulas:460, exercises:5, figures:2, screenshot:'isometry'}],
  ['3.6', {formulas:510, exercises:12, figures:2, screenshot:'developable'}],
  ['4.1', {formulas:407, exercises:6, figures:2, screenshot:'second-form'}],
  ['4.2', {formulas:460, exercises:8, figures:2, screenshot:'normal-curvature'}],
  ['4.3', {formulas:337, exercises:6, figures:2, screenshot:'weingarten'}],
  ['4.4', {formulas:394, exercises:9, figures:2, screenshot:'principal'}],
  ['4.5', {formulas:337, exercises:8, figures:2, screenshot:'dupin'}],
  ['4.6', {formulas:414, exercises:8, figures:2, screenshot:'special-surfaces'}],
  ['5.1', {formulas:222, exercises:5, figures:1, screenshot:'natural-frame'}],
  ['5.2', {formulas:211, exercises:3, figures:1, screenshot:'uniqueness'}],
  ['5.3', {formulas:290, exercises:5, figures:1, screenshot:'gauss-codazzi'}],
  ['5.4', {formulas:250, exercises:4, figures:1, screenshot:'existence'}],
  ['5.5', {formulas:395, exercises:7, figures:1, screenshot:'intrinsic'}],
  ['6.1', {formulas:386, exercises:10, figures:2, screenshot:'darboux'}],
  ['6.2', {formulas:409, exercises:12, figures:2, screenshot:'geodesics'}],
  ['6.3', {formulas:280, exercises:3, figures:2, screenshot:'normal-coordinates'}],
  ['6.4', {formulas:326, exercises:7, figures:2, screenshot:'constant-curvature'}],
  ['6.5', {formulas:261, exercises:3, figures:2, screenshot:'parallel-transport'}],
  ['6.6', {formulas:244, exercises:0, figures:1, screenshot:'atlas'}],
  ['6.7', {formulas:317, exercises:0, figures:1, screenshot:'connection'}],
  ['6.8', {formulas:328, exercises:0, figures:1, screenshot:'curvature-tensor'}],
  ['6.9', {formulas:281, exercises:0, figures:3, screenshot:'gauss-bonnet'}],
  ['7.1', {formulas:374, exercises:6, figures:1, screenshot:'exterior-forms'}],
  ['7.2', {formulas:399, exercises:7, figures:1, screenshot:'exterior-derivative'}],
  ['7.3', {formulas:351, exercises:4, figures:1, screenshot:'frame-space'}],
  ['7.4', {formulas:478, exercises:5, figures:1, screenshot:'frame-sphere'}],
  ['7.5', {formulas:376, exercises:3, figures:1, screenshot:'curve-cylinder'}],
  ['7.6', {formulas:277, exercises:0, figures:1, screenshot:'parallel-cylinder'}]
]);
const check = checks.get(section);
assert.ok(check, 'Expected a section from 2.4 through 7.6');
const index = sections.findIndex(s => s.number === section);
assert.ok(index > 0, 'Missing §'+section+' or its predecessor in the course catalog');
const item = sections[index];
const slug = section.replace('.', '-');
const secondHeading = section.replace('.', '')+'2-';
// Each inline or display formula in these lectures has one pair of $ or $$ delimiters.
const source = await readFile('content/'+item.sourcePath,'utf8');
const formulas = (source.match(/\$\$?/g) || []).length / 2;
assert.ok(Number.isInteger(formulas) && formulas > 0);
if (check.formulas !== undefined) assert.equal(formulas, check.formulas);
const headings = (source.match(/^## /gm) || []).length;
assert.ok(headings > 1);
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const route = path => new URL(path, config.siteUrl).href;
const note = path => route('notes/' + hash(path).slice(0, 24) + '/');
const url = note(item.sourcePath);
const previous = note(sections[index-1].sourcePath);
const pdf = 'notes/differential-geometry/differential-geometry-'+slug+'.pdf';
const expected = await readFile('content/' + pdf);
const output = 'artifacts/daily-live/differential-geometry';
await mkdir(output, {recursive:true});
const retry = async (target, action) => {
  for (let attempt=1; ; attempt++) {
    try { return await action(); }
    catch (error) {
      if (attempt >= 8) throw error;
      console.warn('DG retry',target,attempt,error.message);
      await delay(Math.min(10000,2000*attempt));
    }
  }
};
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({reducedMotion:'reduce',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  page.setDefaultTimeout(30000);
  // Retry the canonical routes themselves while the previous CDN version expires.
  const visit = (target, validate) => retry(target, async () => {
    const resp = await page.goto(target, {waitUntil:'domcontentloaded', timeout:30000});
    assert.equal(resp?.status(), 200, target);
    await validate();
  });
  const hasLink = (root, destination) => root.locator('a').evaluateAll((links, dest)=>links.some(a=>a.href===dest),destination);
  const directory = route('math/differential-geometry/');
  await visit(directory,async () => {
    const entry = page.locator('#chapter-'+slug.split('-')[0]+' .na-line#section-'+slug);
    assert.ok(await hasLink(entry.locator(':scope > :first-child'),url), 'Missing lecture in directory');
    assert.ok(await hasLink(entry.locator(':scope > :last-child'),route('files/'+pdf)), 'Missing PDF in directory');
    if (item.acceptance === 'accepted') {
      const progress = '正文验收进度：'+accepted.length+' / '+catalog.total+' 节';
      assert.ok((await page.locator('article').innerText()).includes(progress), progress);
      const registered = await page.locator('.na-line[id^="section-"]').evaluateAll(rows =>
        rows.filter(row => row.textContent.includes('网页与 PDF 已验收')).map(row => row.id));
      assert.deepEqual(registered, accepted.map(s => 'section-'+s.number.replace('.', '-')));
      console.log('DG register verified',progress,registered.at(-1));
    }
  });
  await visit(previous,async () => {
    assert.ok(await hasLink(page.locator('article'),url), 'Missing next lecture link');
  });
  // Keep the original resource URLs. Report each failed decode and check a fresh
  // response to that same URL before accepting a transient transport failure.
  const failures = new Map();
  page.on('response', r => {
    if (r.request().resourceType()==='image' && r.status()>=400) failures.set(r.url(), r.status());
  });
  page.on('requestfailed', r => {
    if (r.resourceType()==='image' && !failures.has(r.url())) failures.set(r.url(), r.failure()?.errorText);
  });
  const prose = page.locator('article .prose[data-math-font="cm-ams"]');
  await visit(url,async () => {
    assert.ok((await page.locator('article h1').innerText()).includes(item.title));
    assert.ok(await hasLink(prose,previous), 'Missing previous lecture link');
    assert.ok(await hasLink(prose,directory), 'Missing course directory link');
    assert.equal(await prose.locator('img.article-figure').count(),check.figures ?? 2);
  });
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
    if (broken.some(src => [400,401,403,410].includes(failures.get(src)))) break;
    await delay(1000*trial);
    failures.clear();
    // Same-origin refetch with cache reload, then decode the actual DOM elements again.
    const refetched = await prose.evaluate(async (el,urls) => {
      return Promise.allSettled(urls.map(async src => {
        const response = await fetch(src,{cache:'reload'});
        if(!response.ok) throw new Error(src+' HTTP '+response.status);
        await response.arrayBuffer();
        const imgs=[...el.querySelectorAll('img')].filter(img=>img.src===src);
        for(const img of imgs) img.src=src;
      })).then(results=>results.filter(r=>r.status==='rejected').map(r=>String(r.reason)));
    },broken);
    for(const reason of refetched) console.warn('DG refetch failed',reason);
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
    advanced: [...el.querySelectorAll('h3')].filter(h=>/^问题 [A-D]/.test(h.innerText)).length,
    anchors: new Set([...el.closest('article').querySelectorAll('.toc-list a[href^="#"]')].map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(h=>h?.tagName==='H2')).size
  }));
  assert.equal(info.bad,0);
  assert.equal(info.formulas,formulas);
  assert.equal(info.mathml,info.formulas);
  assert.equal(info.anchors,headings);
  assert.equal(info.exercises,check.exercises);
  if (['2.7','2.8','3.1','3.2','3.3','3.4','3.5','3.6','4.1','4.2','4.3','4.4','4.5','4.6','5.1','5.2','5.3','5.4','5.5','6.1','6.2','6.3','6.4','6.5','6.6','6.7','6.8','6.9','7.1','7.2','7.3','7.4','7.5','7.6'].includes(section)) assert.equal(info.advanced,4);
  const pdfURL = await page.locator('article a[download]').evaluate(a=>a.href);
  assert.equal(pdfURL, route('files/'+pdf));
  const served = await retry(pdfURL,async () => {
    const response = await page.request.get(pdfURL,{headers:{'Cache-Control':'no-cache'}});
    assert.equal(response.status(),200);
    const bytes = await response.body();
    assert.equal(hash(bytes),hash(expected));
    return bytes;
  });
  console.log('DG §'+section+' verified', JSON.stringify({...info,pdfBytes:served.length,sha256:hash(served),url}));
  const widths = section.startsWith('7.')
    ? [320,360,375,390,430,768,820,1024,1100,1440] : [320,390,820,1440];
  for (const width of widths) {
    await page.setViewportSize({width,height:960});
    // The site's reader moves the same list to a sidebar at 1100 px.
    const toc = page.locator('article .toc-list');
    await toc.locator('a[href^="#'+secondHeading+'"]').click();
    await page.waitForURL(current => current.hash.startsWith('#'+secondHeading));
    const anchor = await page.evaluate(()=>decodeURIComponent(location.hash.slice(1)));
    const heading = page.locator('h2[id^="'+secondHeading+'"]');
    assert.equal(anchor, await heading.getAttribute('id'));
    await heading.scrollIntoViewIfNeeded();
    const scrollWidth = await page.evaluate(()=>document.documentElement.scrollWidth);
    assert.ok(scrollWidth<=width+1, 'Document overflow: '+scrollWidth+' at '+width);
    await page.screenshot({path:output+'/'+check.screenshot+'-'+width+'.png'});
    console.log('DG §'+section+' viewport',width,'document',scrollWidth,'anchor OK');
  }
} finally {
  await browser.close();
}
