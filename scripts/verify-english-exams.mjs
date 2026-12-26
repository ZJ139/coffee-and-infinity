import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const source=path.resolve('public/english/full-exams');
let server;
let base=process.env.EXAM_BASE_URL;
// The standalone browser job only has Playwright. The production job also
// installs the site's pinned React and tsx dependencies.
let onlineExam;
if(base){
  const {tsImport}=await import('tsx/esm/api');
  ({onlineExam}=await tsImport('./study-menu.tsx',import.meta.url));
}
async function expectedPaper(name){
  const bytes=await readFile(path.join(source,name));
  return onlineExam ? Buffer.from(onlineExam(bytes.toString('utf8'),name)) : bytes;
}
if(!base){
  server=createServer(async(req,res)=>{try{const name=new URL(req.url,'http://localhost').pathname.slice(1);if(!/^(?:index|202[0-6])\.html$/.test(name)){res.writeHead(404).end();return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(await readFile(path.join(source,name)));}catch{res.writeHead(500).end();}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  base=`http://127.0.0.1:${server.address().port}/`;
}
const artifact=process.env.EXAM_ARTIFACT_DIR||'artifacts/english-exams';
await mkdir(artifact,{recursive:true});
const browser=await chromium.launch();
const results=[];
async function checkExamFonts(page){
  const fonts=await page.evaluate(async()=>{
    const family=getComputedStyle(document.body).fontFamily;
    const consistent=[...document.querySelectorAll('h1,button,dialog,textarea,.translation')].every(el=>getComputedStyle(el).fontFamily===family);
    const matches=async(weight,text)=>(await document.fonts.load(`${weight} 18px ${family}`,text)).map(face=>face.family);
    const faces=await Promise.all([400,700].map(async weight=>({
      english:await matches(weight,'English 2026'),chinese:await matches(weight,'真题阅读译文')
    })));
    const titles = [...document.querySelectorAll('.brand,h1,h2,h3,.bank-heading')];
    return {family,consistent,faces,weights:titles.map(el=>Number(getComputedStyle(el).fontWeight))};
  });
  assert.match(fonts.family,/\bsystem-ui\b/);
  assert.ok(fonts.consistent,'Headings, controls and translations must use the exam font stack');
  assert.ok(fonts.weights.length && fonts.weights.every(weight=>weight===500),'Use medium headings on screen');
  for(const face of fonts.faces){
    assert.deepEqual(face.english,['ExamLatin']);
    assert.deepEqual(face.chinese,[],'Chinese must use system fonts');
  }
}
try{
  for(const width of [390,1440]){
    const context=await browser.newContext({viewport:{width,height:980}});
    const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const index=await page.goto(new URL(`index.html?review=${process.env.SOURCE_REVISION||'check'}`,base).href);
    assert.equal(index.status(),200);
    assert.ok((await index.body()).equals(await expectedPaper('index.html')));
    await checkExamFonts(page);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    for(let year=2020;year<=2026;year++){
      const response=await page.goto(new URL(`${year}.html?review=${process.env.SOURCE_REVISION||'check'}`,base).href);
      assert.equal(response.status(),200);
      assert.equal(createHash('sha256').update(await response.body()).digest('hex'),createHash('sha256').update(await expectedPaper(`${year}.html`)).digest('hex'),'Published HTML must match the checked source');
      for(let ti=1;ti<=4;ti++){
        await page.locator(`[data-section="reading${ti}"]`).click();
        const reading=page.locator('#fullContent');
        assert.equal(await reading.locator('.vocab-word,.evidence-line').count(),0);
        assert.equal(await reading.locator('.translation:visible').count(),0);
        await reading.locator('[data-ftranslation="0"]').press('Enter');
        assert.equal(await reading.locator('.translation:visible').count(),1);
        if(ti===1)await checkExamFonts(page);
        assert.equal(await reading.locator('.vocab-word').count(),0);
        await reading.locator('[data-fall]').click();
        if(await page.locator('#confirmDialog').isVisible())await page.locator('#dialogOK').click();
        assert.ok(await reading.locator('.evidence-line').count()>0);
        assert.ok(await reading.locator('.vocab-word').count()>0);
        await reading.locator('[data-ftranslateall]').click();
        assert.ok(await reading.locator('.translation .vocab-word').count()>0);
        assert.equal(await reading.locator('.translation:visible').count(),await reading.locator('[data-ftranslation]').count());
        const appearance=await page.evaluate(()=>{
          const get=s=>getComputedStyle(document.querySelector(s));
          return {ink:get('#fullContent .small').color,blue:get('#fullContent .vocab-word').color,orange:get('#fullContent .panel').borderTopColor,underline:get('#fullContent .evidence-line').textDecorationColor,paper:get('body').backgroundColor,overflow:document.documentElement.scrollWidth>innerWidth+1};
        });
        assert.deepEqual(appearance,{ink:'rgb(20, 20, 19)',blue:'rgb(16, 19, 107)',orange:'rgb(217, 119, 87)',underline:'rgb(217, 119, 87)',paper:'rgb(255, 255, 255)',overflow:false});
        if(year===2023&&ti===1)await page.screenshot({path:path.join(artifact,`reading-${width}.png`),fullPage:true});
        await reading.locator('[data-fall]').click();
        assert.equal(await reading.locator('.vocab-word,.evidence-line').count(),0);
        await reading.locator('[data-ftranslation="0"]').click();
        assert.equal(await reading.locator('[data-ftranslation="0"]').getAttribute('aria-expanded'),'false');
        await reading.locator('[data-fopt="1"]').click();
        await reading.locator('[data-fsubmit]').click();
        if(await page.locator('#confirmDialog').isVisible())await page.locator('#dialogOK').click();
        assert.equal(await reading.locator('.vocab-word,.evidence-line').count(),0);
        results.push({year,text:ti,width,passed:true});
      }
      await page.reload();await page.locator('[data-section="reading1"]').click();
      assert.equal(await page.locator('[data-fsubmit]').isDisabled(),true);
      assert.equal(await page.locator('#fullContent .vocab-word,#fullContent .evidence-line').count(),0);
      assert.equal(await page.locator('[data-fopt="1"]').getAttribute('aria-pressed'),'true');
      await page.locator('[data-section="partB"]').click();assert.equal(await page.locator('[data-ftranslation]').count(),0);
      await page.locator('[data-section="translation"]').click();assert.ok(await page.getByText('参考译文',{exact:true}).count()>0);
      await page.locator('[data-section="writing"]').click();assert.ok(await page.getByText('参考范文 · 直接展示',{exact:true}).count()>0);
    }
    assert.deepEqual(errors,[]);await context.close();
  }
  await writeFile(path.join(artifact,'results.json'),JSON.stringify({base,checks:results},null,2));
  console.log(`Passed ${results.length} reading checks across 7 years at desktop and mobile widths.`);
}finally{await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
