// Check the published course through its canonical Pages paths and compare PDFs byte for byte.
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
  {name:'introduction', pdf:'introduction', neighbors:['ch01-s1']},
  {name:'ch01-s1', pdf:'1-1', neighbors:['introduction','ch01-s2'], exercises:[1,2,3,4,5,6,7]},
  {name:'ch01-s2', pdf:'1-2', neighbors:['ch01-s1','ch01-s3'], exercises:[8,9,10]},
  {name:'ch01-s3', pdf:'1-3', neighbors:['ch01-s2','ch02-s1'], exercises:[11,12,13,14]},
  {name:'ch02-s1', pdf:'2-1', neighbors:['ch01-s3','ch02-s2'], exercises:[1,2,3,4,5,7,8,9,10,11,12,13,14]},
  {name:'ch02-s2', pdf:'2-2', neighbors:['ch02-s1','ch02-s3'], exercises:[6,15,16,17,18,19,20,21,22,23,24]},
  {name:'ch02-s3', pdf:'2-3', neighbors:['ch02-s2','ch02-s4'], exercises:[25,26,27,28,29,30,31,32,33,34,35,36]},
  {name:'ch02-s4', pdf:'2-4', neighbors:['ch02-s3','ch02-s5'], exercises:[37,38,39]},
  {name:'ch02-s5', pdf:'2-5', neighbors:['ch02-s4','ch03-s1'], exercises:[36,...Array.from({length:18},(_,i)=>i+40)]},
  {name:'ch03-s1', pdf:'3-1', neighbors:['ch02-s5','ch03-s2'], exercises:[1,2,3,4]},
  {name:'ch03-s2', pdf:'3-2', neighbors:['ch03-s1','ch03-s3'], exercises:[5,6,7,8,9,10,11,12,13]},
  {name:'ch03-s3', pdf:'3-3', neighbors:['ch03-s2','ch03-s4'], exercises:[14,15,16,17,18,19,20,21,22]},
  {name:'ch03-s4', pdf:'3-4', neighbors:['ch03-s3','ch03-s5'], exercises:[23,24,25,26,27,28,29,30,31]},
  {name:'ch03-s5', pdf:'3-5', neighbors:['ch03-s4','ch04-s1'], exercises:Array.from({length:15},(_,i)=>32+i)},
  {name:'ch04-s1', pdf:'4-1', neighbors:['ch03-s5','ch04-s2'], exercises:[1,3]},
  {name:'ch04-s2', pdf:'4-2', neighbors:['ch04-s1','ch04-s3'], exercises:[2,4,5,6,7,8,9]},
  {name:'ch04-s3', pdf:'4-3', neighbors:['ch04-s2','ch04-s4'], exercises:[10,11,12,13]},
  {name:'ch04-s4', pdf:'4-4', neighbors:['ch04-s3','ch04-s5'], exercises:[14,15,16]},
  {name:'ch04-s5', pdf:'4-5', neighbors:['ch04-s4','ch04-s6'], exercises:[17,18,19,20,23]},
  {name:'ch04-s6', pdf:'4-6', neighbors:['ch04-s5','ch04-s7'], exercises:[21,22,24]},
  {name:'ch04-s7', pdf:'4-7', neighbors:['ch04-s6','ch05-s1'], exercises:[25,26]},
  {name:'ch05-s1', pdf:'5-1', neighbors:['ch04-s7','ch05-s2'], exercises:[1,2]},
  {name:'ch05-s2', pdf:'5-2', neighbors:['ch05-s1','ch05-s3'], exercises:[3]},
  {name:'ch05-s3', pdf:'5-3', neighbors:['ch05-s2','ch05-s4'], exercises:[7,11]},
  {name:'ch05-s4', pdf:'5-4', neighbors:['ch05-s3','ch05-s5'], exercises:[4,5,6,8,9,10]},
  {name:'ch05-s5', pdf:'5-5', neighbors:['ch05-s4','ch06-s1'], exercises:[12,13,14,15,16,17]},
  {name:'ch06-s1', pdf:'6-1', neighbors:['ch05-s5','ch06-s2'], exercises:[1,2,5,6]},
  {name:'ch06-s2', pdf:'6-2', neighbors:['ch06-s1','ch06-s3'], exercises:[3,4]},
  {name:'ch06-s3', pdf:'6-3', neighbors:['ch06-s2','ch06-s4'], exercises:[7,8,9,10,11]},
  {name:'ch06-s4', pdf:'6-4', neighbors:['ch06-s3','ch06-s5'], exercises:[12,13]},
  {name:'ch06-s5', pdf:'6-5', neighbors:['ch06-s4'], exercises:[]},
  {name:'review', neighbors:[]}
];
const source = name => 'notes/abstract-algebra/'+name+'.md';
const url = name => route('notes/'+sha(source(name)).slice(0,24)+'/');
const pdfPath = slug => 'notes/abstract-algebra/abstract-algebra-'+slug+'.pdf';
const widths = [320, 390, 768, 1440];
const sections = catalog.chapters.flatMap(chapter=>chapter.sections);
const published = sections.filter(s=>s.acceptance!=='unpublished');
const accepted = published.filter(s=>s.acceptance==='accepted');
const next = sections.find(s=>s.acceptance==='unpublished');
const sectionFor = name => published.find(s=>s.sourcePath===source(name));
const shortcuts = section => [section.exerciseAnchor,section.challengeAnchor];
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
      if (actual>width+1) {
        const spills=await page.evaluate(()=>[...document.querySelectorAll('article p, article :is(h1,h2,h3), .article-tools')]
          .filter(el=>el.getBoundingClientRect().left+el.scrollWidth>innerWidth+1)
          .map(el=>[el.textContent.slice(0,50),el.scrollWidth]));
        console.error('Overflowing text at',width,name,spills);
      }
      assert.ok(actual<=width+1, name+' spills to '+actual+' px at '+width+' px');
      await page.screenshot({path:output+'/'+name+'-'+width+'.png'});
      console.log('Abstract algebra', name, width, 'px OK');
    }
  }
  await visit(directory,async()=>{
    assert.match(await article.locator('h1').innerText(),/抽象代数/);
    assert.equal(await article.locator('details.lecture-toc-chapter[id^="chapter-"] > summary').count(),catalog.chapters.length);
    assert.equal(await article.locator('.na-line[id^="section-"]').count(),catalog.total);
    const summary=await article.textContent();
    assert.ok(summary.includes('正文验收进度 '+accepted.length+' / '+catalog.total+' 节'));
    assert.ok(summary.includes('已提供 '+published.length+' 节'));
    if (next) assert.ok(summary.includes('下一节 §'+next.number+' '+next.title));
    for (const {name,pdf,exercises} of notes) {
      await link(article, url(name));
      if (pdf) await link(article, route('files/'+pdfPath(pdf)));
      if (exercises) {
        const section=sectionFor(name);
        assert.ok(section,'Missing section '+name);
        const slug=section.number.replace('.','-');
        const chapter=article.locator('#chapter-'+slug.split('-')[0]);
        const entry=chapter.locator('#section-'+slug);
        assert.match(await entry.textContent(),section.acceptance==='accepted'?/网页与 PDF 已验收/:/待线上验收/);
        const title=entry.locator(':scope > :first-child a').first();
        assert.ok((await title.textContent()).includes('§'+section.number+' '+section.title));
        assert.equal(await title.evaluate(a=>a.href),url(name));
        await link(entry.locator(':scope > :last-child'),route('files/'+pdfPath(pdf)));
        const resources=chapter.locator('#resources-'+slug);
        for (const id of shortcuts(section)) await link(resources,new URL('#'+id,url(name)).href);
      }
    }
  });
  console.log('Abstract algebra directory verified', accepted.length, 'accepted,', published.length, 'published');
  await viewports('directory');

  const chapterFourExercises=[], chapterFiveExercises=[], chapterSixExercises=[];
  for (const {name,pdf,neighbors,exercises} of notes) {
    const md=(await readFile('content/'+source(name),'utf8')).replace(/^---\r?\n[\s\S]*?\n---\r?\n/,'');
    // Each source formula has one matched pair of $ or $$ delimiters.
    const formulas=(md.match(/\$\$?/g) || []).length/2;
    const headings=(md.match(/^##\s+/gm) || []).length;
    assert.ok(Number.isInteger(formulas), 'Unpaired math delimiter in '+name);
    const info=await visit(url(name), async()=>{
      await link(article,directory);
      if (pdf) {
        await link(prose,directory);
        for (const neighbor of neighbors) await link(prose,url(neighbor));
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
          figures:el.querySelectorAll('img.article-figure').length,
          formulas:svgs.length, mathml:el.querySelectorAll('math').length,
          unpaired:svgs.filter(img=>!img.parentElement.querySelector('math')).length,
          errors:el.querySelectorAll('.katex-error').length,
          exercises:labels.map(t=>t.match(/^习题\s*(\d+)/)?.[1]).filter(Boolean).map(Number),
          problems:labels.map(t=>t.match(/^问题\s*([A-Z])/)?.[1]).filter(Boolean),
          headings:[...el.querySelectorAll('h2')].map(h=>h.id), anchors
        };
      });
      assert.deepEqual(stats.broken, [],name+' has undecodable images: '+stats.broken.join(', '));
      assert.equal(stats.errors,0);
      assert.equal(stats.formulas,formulas);
      assert.equal(stats.figures,(md.match(/^!\[/gm)||[]).length);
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
      if (exercises) {
        for (const id of shortcuts(sectionFor(name))) assert.ok(stats.headings.includes(id),'Invalid course shortcut #'+id);
        assert.deepEqual(stats.exercises,exercises);
        assert.deepEqual(stats.problems,['A','B','C','D']);
      }
      if (name==='ch04-s7') {
        assert.equal(stats.figures,2);
        assert.equal(stats.headings.length,8);
        assert.deepEqual(stats.headings.slice(5),['476-教材习题全解','477-原创进阶问题','478-第四章回顾与闭卷迁移']);
      }
      if (/^ch05-s[1-4]$/.test(name)) {
        assert.equal(stats.figures,1);
        assert.equal(stats.headings.length,8);
        assert.equal(stats.headings[7],'5'+name.at(-1)+'8-闭卷迁移与回顾');
      }
      if (name==='ch05-s5') {
        assert.equal(stats.figures,1);
        assert.equal(stats.headings.length,9);
        assert.deepEqual(stats.headings.slice(6),['557-教材习题全解','558-原创进阶问题','559-第五章回顾与闭卷迁移']);
      }
      if (/^ch06-s[1-4]$/.test(name)) {
        assert.equal(stats.figures,1);
        assert.equal(stats.headings.length,8);
        assert.equal(stats.headings[7],'6'+name.at(-1)+'8-闭卷迁移与回顾');
      }
      if (name==='ch06-s5') {
        assert.equal(stats.figures,2);
        assert.equal(stats.headings.length,8);
        assert.deepEqual(stats.headings.slice(5),['656-教材留题与全章习题索引','657-原创进阶问题','658-第六章回顾与闭卷迁移']);
      }
      return stats;
    });
    if (name.startsWith('ch06-')) chapterSixExercises.push(...info.exercises);
    if (name.startsWith('ch05-')) chapterFiveExercises.push(...info.exercises);
    if (name.startsWith('ch04-')) chapterFourExercises.push(...info.exercises);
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
  assert.deepEqual(chapterSixExercises.sort((a,b)=>a-b),Array.from({length:13},(_,i)=>i+1));
  console.log('Abstract algebra chapter six exercises 1–13 verified exactly once');
  assert.deepEqual(chapterFiveExercises.sort((a,b)=>a-b),Array.from({length:17},(_,i)=>i+1));
  console.log('Abstract algebra chapter five exercises 1–17 verified exactly once');
  assert.deepEqual(chapterFourExercises.sort((a,b)=>a-b),Array.from({length:26},(_,i)=>i+1));
  console.log('Abstract algebra chapter four exercises 1–26 verified exactly once');
} finally {
  await browser.close();
}
