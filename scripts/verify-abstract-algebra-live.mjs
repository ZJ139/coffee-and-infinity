// Check the published course through its canonical Pages paths, including both PDFs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import config from '../site.config.json' with {type:'json'};
import catalog from '../src/abstractAlgebraCatalog.json' with {type:'json'};

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const sha = data => createHash('sha256').update(data).digest('hex');
const route = path => new URL(path, config.siteUrl).href;
const directory = route('math/abstract-algebra/');
const output = 'artifacts/daily-live/abstract-algebra';
const notes = [
  {name:'introduction', pdf:'introduction', neighbor:'ch01-s1'},
  {name:'ch01-s1', pdf:'1-1', neighbor:'introduction'},
  {name:'review'}
];
const source = name => 'notes/abstract-algebra/'+name+'.md';
const url = name => route('notes/'+sha(source(name)).slice(0,24)+'/');
const pdfPath = slug => 'notes/abstract-algebra/abstract-algebra-'+slug+'.pdf';
const widths = [320, 390, 768, 1440];
const sections = catalog.chapters.flatMap(chapter=>chapter.sections);
const first = sections.find(s=>s.sourcePath===source('ch01-s1'));
const shortcuts = [first.exerciseAnchor,first.challengeAnchor];
await mkdir(output, {recursive:true});

// A new publication can be visible on one CDN route before its linked resources.
async function retry(target, action) {
  for (let attempt=1; ; attempt++) {
    try {return await action();}
    catch (error) {
      if (attempt>=8) throw error;
      console.warn('Abstract algebra retry', target, attempt, error.message);
      await delay(Math.min(10000, attempt*2000));
    }
  }
}

const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({reducedMotion:'reduce', extraHTTPHeaders:{'Cache-Control':'no-cache'}});
  page.setDefaultTimeout(15000);
  const article = page.locator('article.article-shell');
  const prose = article.locator('.prose');
  const visit = (target, check) => retry(target, async () => {
    const response = await page.goto(target, {waitUntil:'domcontentloaded', timeout:30000});
    assert.equal(response?.status(), 200, target);
    assert.equal(await article.count(), 1, 'Missing course article at '+target);
    return await check();
  });
  const link = async (root, href) => {
    assert.ok(await root.locator('a').evaluateAll((links,dest) => links.some(a=>a.href===dest),href),
      'Missing link to '+href+' on '+page.url());
  };
  async function viewports(name, anchors=[]) {
    for (const [i,width] of widths.entries()) {
      await page.setViewportSize({width, height:960});
      await page.evaluate(async()=>{await document.fonts.ready;});
      if (anchors.length) {
        // On desktop reader.js moves the list to the sidebar inside the article.
        const index = (i+1)%anchors.length;
        const id = anchors[index];
        await article.locator('.toc-list a[href^="#"]').nth(index).click();
        await page.waitForURL(current => decodeURIComponent(current.hash.slice(1))===id);
        assert.ok(await page.evaluate(key=>{
          const rect=document.getElementById(key).getBoundingClientRect();
          return rect.top<innerHeight && rect.bottom>0;
        },id), 'Off-screen heading '+id+' at '+width);
      }
      const actual = await page.evaluate(()=>document.documentElement.scrollWidth);
      assert.ok(actual<=width+1, name+' spills to '+actual+' px at '+width+' px');
      await page.screenshot({path:output+'/'+name+'-'+width+'.png'});
      console.log('Abstract algebra', name, width, 'px OK');
    }
  }
  await visit(directory,async()=>{
    assert.match(await article.locator('h1').innerText(),/抽象代数/);
    assert.equal(await article.locator('section[id^="chapter-"]').count(),catalog.chapters.length);
    assert.equal(await article.locator('section[id^="section-"]').count(),catalog.total);
    const entry = article.locator('#section-1-1');
    assert.match(await entry.innerText(),first.acceptance==='accepted'?/已验收/:/待线上验收/);
    for (const id of shortcuts) await link(entry,new URL('#'+id,url('ch01-s1')).href);
    for (const {name,pdf} of notes) {
      await link(article, url(name));
      if (pdf) await link(article, route('files/'+pdfPath(pdf)));
    }
  });
  await viewports('directory');

  for (const {name,pdf,neighbor} of notes) {
    const md=(await readFile('content/'+source(name),'utf8')).replace(/^---\r?\n[\s\S]*?\n---\r?\n/,'');
    // Each source formula has one matched pair of $ or $$ delimiters.
    const formulas=(md.match(/\$\$?/g) || []).length/2;
    const headings=(md.match(/^##\s+/gm) || []).length;
    assert.ok(Number.isInteger(formulas), 'Unpaired math delimiter in '+name);
    const info=await visit(url(name), async()=>{
      await link(article,directory);
      if (neighbor) {
        await link(prose,directory);
        await link(prose,url(neighbor));
        assert.equal(await prose.getAttribute('data-math-font'),'cm-ams');
      }
      const stats=await prose.evaluate(async el=>{
        const images=[...el.querySelectorAll('img')];
        for (const img of images) img.loading='eager';
        const decoded=await Promise.allSettled(images.map(img=>img.decode()));
        const labels=[...el.querySelectorAll('h3')].map(h=>h.textContent.trim());
        const anchors=[...el.closest('article').querySelectorAll('.toc-list a[href^="#"]')]
          .map(a=>decodeURIComponent(a.hash.slice(1)));
        const svgs=[...el.querySelectorAll('img.latex-svg')];
        return {
          broken:[...new Set(images.filter((img,i)=>decoded[i].status==='rejected' ||
            !img.complete || !img.naturalWidth || !img.naturalHeight).map(img=>img.src))],
          formulas:svgs.length, mathml:el.querySelectorAll('math').length,
          unpaired:svgs.filter(img=>!img.parentElement.querySelector('math')).length,
          errors:el.querySelectorAll('.katex-error').length,
          exercises:labels.filter(t=>/^习题\s*\d/.test(t)).length,
          problems:labels.filter(t=>/^问题\s*[A-D]/.test(t)).length,
          headings:[...el.querySelectorAll('h2')].map(h=>h.id), anchors
        };
      });
      assert.deepEqual(stats.broken, [],name+' has undecodable images: '+stats.broken.join(', '));
      assert.equal(stats.errors,0);
      assert.equal(stats.formulas,formulas);
      assert.equal(stats.mathml,formulas);
      assert.equal(stats.unpaired,0);
      if (pdf) {
        assert.ok(headings>0 && formulas>0);
        assert.equal(stats.headings.length,headings);
        assert.deepEqual(stats.anchors,stats.headings,'The directory must cover all section headings in order');
        const href=route('files/'+pdfPath(pdf));
        await link(article.locator('.article-tools'),href);
        assert.equal(await article.locator('a[download]').evaluate(a=>a.href),href);
      }
      if (name==='ch01-s1') {
        for (const id of shortcuts) assert.ok(stats.headings.includes(id),'Invalid course shortcut #'+id);
        assert.equal(stats.exercises,7);
        assert.equal(stats.problems,4);
      }
      return stats;
    });
    console.log('Abstract algebra',url(name),JSON.stringify(info));
    if (pdf) {
      const href=route('files/'+pdfPath(pdf));
      const expected=await readFile('content/'+pdfPath(pdf));
      await retry(href,async()=>{
        const response=await page.request.get(href,{headers:{'Cache-Control':'no-cache'}});
        assert.equal(response.status(),200);
        const bytes=await response.body();
        assert.equal(sha(bytes),sha(expected),'PDF differs from source at '+href);
        console.log('Abstract algebra PDF',href,bytes.length,'bytes',sha(bytes));
      });
    }
    await viewports(name,pdf?info.anchors:[]);
  }
} finally {
  await browser.close();
}
