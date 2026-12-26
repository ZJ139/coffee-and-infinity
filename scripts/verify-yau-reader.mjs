import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const course = 'math/yau/algebra-number-theory/';
const fonts = [
  ['song','bea','CIBIt'], ['kai','lm','CILIt'],
  ['sys','amm','CIAIt'], ['fz','cm','KaTeX_Math'],
];

async function settle(page) {
  await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

// Allow for an older copy of a directory at a Pages edge. Do not retry UI checks.
async function directory(page, base, path, selector) {
  const url = new URL(path,base);
  const attempts = url.protocol === 'https:' ? 4 : 1;
  for (let i = 1; i <= attempts; i++) {
    const response = await page.goto(url.href,{waitUntil:'domcontentloaded'});
    const link = page.locator(selector).first();
    if (response?.ok() && await link.isVisible()) return link;
    if (i === attempts) assert.fail(url+' HTTP '+response?.status()+' missing '+selector);
    await delay(2000*i);
  }
}

async function linksAndDownload(page, base, file) {
  for (const [path,next] of [['math/','math/yau/'],['math/yau/',course]]) {
    const link = await directory(page,base,path,'a[href$="/'+next+'"]:visible');
    assert.equal(await link.evaluate(a=>a.href),new URL(next,base).href);
  }
  const open = await directory(page,base,course,'a[data-open-yau]:visible');
  assert.equal(await page.locator('.lecture-toc-chapter').count(),13,'Yau chapters');
  assert.equal(await page.locator('.lecture-toc-chapter .na-line').count(),53,'Yau lessons');
  const targets=await page.locator('.lecture-toc-chapter .na-line a').evaluateAll(links=>links.map(a=>a.href));
  assert.deepEqual(targets,Array.from({length:53},(_,i)=>new URL(course+'reader.html#l'+(i+1),base).href));
  const save = page.locator('a[download][href*="reader.html"]:visible').first();
  const expected = new URL(course+'reader.html',base);
  for (const link of [open,save]) {
    const target = new URL(await link.evaluate(a=>a.href));
    assert.equal(target.origin+target.pathname,expected.href,'Yau reader link');
  }
  const [download] = await Promise.all([page.waitForEvent('download'),save.tap()]);
  assert.match(download.suggestedFilename(),/\.html$/i);
  await download.saveAs(file);
  const popup = await open.getAttribute('target') === '_blank';
  const [reader] = await Promise.all([popup ? page.context().waitForEvent('page') : page,open.tap()]);
  await reader.waitForURL(u=>u.origin===expected.origin && u.pathname===expected.pathname,
    {waitUntil:'domcontentloaded'});
  return reader;
}

async function checkToc(page, tablet) {
  const menu = page.locator('#menub'), side = page.locator('#side');
  await menu.waitFor();
  assert.equal(await page.locator('#toc a[href^="#l"]').count(),53);
  const state = async visible => {
    assert.equal(await side.isVisible(),visible,'Yau directory visibility');
    assert.equal(await menu.getAttribute('aria-expanded'),String(visible));
  };
  await state(tablet);
  if (tablet) {
    const width = () => page.locator('#main').evaluate(el=>el.clientWidth);
    const before = await width();
    const rect = await side.boundingBox();
    assert.ok(rect.width>0 && rect.x>=0 && rect.x+rect.width<=(await page.locator('#main').boundingBox()).x+1,
      'Yau landscape directory overlaps main text');
    await menu.tap();
    await state(false);
    assert.ok(await width()>before,'Yau collapse should leave more room to read');
  }
  await menu.tap();
  await state(true);
  const row = page.locator('#toc-l17');
  if (!(await row.isVisible())) await page.locator('#alltoc').tap();
  await row.tap();
  await page.locator('#toc-l17[aria-current="page"]').waitFor({state:'attached'});
  await page.locator('#main article.read .katex-display').first().waitFor();
  assert.match(await page.locator('#main h1').innerText(),/蛇引理/);
  await state(tablet);
}

async function checkReaderLines(page, tag) {
  const questions = page.locator('#practice .question');
  assert.ok(await questions.count() > 0,tag+' missing exercises');
  const navy = 'rgb(16, 19, 107)';
  const edges = await questions.evaluateAll(rows=>rows.map(row=>{
    const style = getComputedStyle(row);
    return [style.borderBottomWidth,style.borderBottomStyle,style.borderBottomColor];
  }));
  for (const edge of edges) assert.deepEqual(edge,['1px','solid',navy],tag+' exercise separator');
  const notes = page.locator('#notes');
  const border = () => notes.evaluate(el=>{
    const style = getComputedStyle(el);
    return [style.borderWidth,style.borderStyle,style.borderColor];
  });
  assert.deepEqual(await border(),['1px','solid',navy],tag+' notes border');
  await notes.focus();
  assert.equal(await notes.evaluate(el=>getComputedStyle(el).borderColor),'rgb(217, 119, 87)',tag+' active notes');
  await notes.blur();
  assert.deepEqual(await border(),['1px','solid',navy],tag+' inactive notes');
}

async function checkFonts(page, tag) {
  const families = new Set();
  await page.locator('#setting').tap();
  await page.locator('#prefs').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-math-face'),'lm','Default math font');
  assert.deepEqual(await page.locator('#mathface option').allTextContents(),['Latin Modern','CM bea','AMM','KaTeX · CM']);
  for (const [face,math,family] of fonts) {
    await page.locator('#face').selectOption(face);
    await page.locator('#mathface').selectOption(math);
    await settle(page);
    const result = await page.evaluate(async ({face,family})=>{
      const article = document.querySelector('#main article.read');
      const body = getComputedStyle(article.querySelector('p')).fontFamily;
      const letter = [...article.querySelectorAll('.katex-html .mathnormal:not(.ci-nucleus)')]
        .find(el=>/^[a-zA-Z]$/.test(el.textContent));
      const css = getComputedStyle(letter);
      const glyph = letter.getBoundingClientRect();
      const loaded = async (font,sample,style='normal') =>
        (await document.fonts.load(style+' 400 24px "'+font+'"',sample)).some(f=>f.status==='loaded');
      const cjk = face==='kai' ? 'FandolKai' : face==='song' ? 'FandolSong' : '';
      const boxes = [...article.querySelectorAll('.katex-display,.inmath.big')];
      return {
        body,
        face:document.documentElement.dataset.mathFace,
        cjk: face==='fz' ? (body.includes('BookSong') && await loaded('BookSong','蛇引理')) :
          !cjk || (body.includes(cjk+'Extra') && await loaded(cjk,'定理') && await loaded(cjk+'Extra','蛇歧')),
        type:css.fontFamily.split(',')[0].trim().replace(/["']/g,''),
        glyph:glyph.width>0 && glyph.height>0 && await loaded(family,letter.textContent,css.fontStyle),
        formulas:article.querySelectorAll('.katex').length,
        errors:document.querySelectorAll('.katex-error').length,
        layout:document.documentElement.scrollWidth<=innerWidth+2 &&
          [...article.querySelectorAll('p,.box')].every(e=>e.scrollWidth<=e.clientWidth+3) &&
          boxes.every(e=>{
            const b=e.getBoundingClientRect();
            return b.width>0 && b.left>=-1 && b.right<=innerWidth+2 &&
              (e.scrollWidth<=e.clientWidth+2 || ['auto','scroll'].includes(getComputedStyle(e).overflowX));
          })
      };
    },{face,family});
    families.add(result.body);
    assert.ok(result.face===math && result.type===family && result.cjk && result.glyph &&
      result.formulas>10 && result.errors===0 && result.layout,tag+' '+face+'/'+math+' '+JSON.stringify(result));
  }
  assert.ok(families.size===4,tag+' body typeface did not change');
  await page.locator('#setting').tap();
}

// Reuse the preflight/live browser. A fresh offline context opens the real file
// saved by the site's download link, without cached fonts or network access.
export async function verifyYauReader(browser,base,output) {
  const dir = await mkdtemp(join(tmpdir(),'yau-reader-'));
  const file = join(dir,'reader.html');
  let digest, url;
  try {
    for (const [width,height,offline=false] of [[1194,834],[1024,768],[390,844],[390,844,true]]) {
      const tag = 'yau-'+width+(offline?'-offline':'');
      const ctx = await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
        reducedMotion:'reduce',acceptDownloads:true,offline,serviceWorkers:'block',
        extraHTTPHeaders:{'Cache-Control':'no-cache'}});
      ctx.setDefaultTimeout(10000);
      ctx.setDefaultNavigationTimeout(30000);
      const errors=[];
      ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
      if (offline) ctx.on('request',r=>{if (/^https?:/.test(r.url())) errors.push(r.url());});
      let page = await ctx.newPage();
      try {
        if (!url) {
          page = await linksAndDownload(page,base,file);
          url = page.url();
        } else {
          const response = await page.goto(offline?pathToFileURL(file).href:url,{waitUntil:'domcontentloaded'});
          if (!offline) assert.ok(response?.ok(),tag+' HTTP '+response?.status());
        }
        const data = await page.locator('script#data').textContent();
        assert.equal(JSON.parse(data).less.length,53,tag+' payload');
        const hash = createHash('sha256').update(data).digest('hex');
        digest ??= hash;
        assert.equal(hash,digest,tag+' reader and download differ');
        await settle(page);
        await checkToc(page,width>900);
        await checkFonts(page,tag);
        if (width===1024) {
          // Match portrait to landscape rotation while the reader stays on the same lesson.
          for (const [w,h,open] of [[768,1024,false],[1024,768,true]]) {
            await page.setViewportSize({width:w,height:h});
            await page.locator('#menub[aria-expanded="'+open+'"]').waitFor();
            await settle(page);
            assert.equal(await page.locator('#side').isVisible(),open);
            assert.ok(page.url().endsWith('#l17'));
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
          }
        }
        if (output) await page.screenshot({path:join(output,tag+'.png')});
        await checkReaderLines(page,tag);
        assert.deepEqual(errors,[],tag+' JS or offline errors');
        console.log('Yau reader verified',tag,'53 lessons, directory, body fonts and math');
      } catch (error) {
        if (output) await page.screenshot({path:join(output,tag+'-failure.png')}).catch(()=>{});
        throw error;
      } finally { await ctx.close(); }
    }
  } finally { await rm(dir,{recursive:true,force:true}); }
}
