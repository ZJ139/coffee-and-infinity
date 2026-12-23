import {readFileSync,mkdirSync} from 'node:fs';
import config from '../site.config.json' with {type:'json'};
import {verifyReaderMath} from './verify-reader-math.mjs';
const pw=await import(process.env.PLAYWRIGHT_MODULE);
const site = ['link-selection','algebra-index','fragment-navigation','reader','site'].map(name=>readFileSync('public/'+name+'.js','utf8').replace(/^export /gm,'')).join('\n');
await Promise.all(['webkit','chromium','firefox'].map(async engine=>{
  const browser=await pw[engine].launch();
  const output='results/'+engine;
  mkdirSync(output,{recursive:true});
  try{
    const testBrowser = {newPage:async options=>{
      const page=await browser.newPage({...options,...(engine==='webkit'?{isMobile:true}:{})});
      await page.route(/\/(reader|reading)\.[a-f0-9]{16}\.css$/,route=>route.fulfill({path:'public/'+route.request().url().split('/').pop().split('.')[0]+'.css',contentType:'text/css'}));
      await page.route(/\/site\.[a-f0-9]{16}\.js$/,route=>route.fulfill({body:site,contentType:'text/javascript'}));
      return page;
    }};
    const {createHash}=await import('node:crypto');
    const assert=(await import('node:assert/strict')).default;
    for(const [slug,marker,columns,rows] of [
      ['numerical-analysis/ch02-s1','\\begin{cases}',2,2],
      ['numerical-analysis/ch02-s3','\\begin{pmatrix}',3,3],
      ['differential-geometry/ch01-s2','\\begin{cases}',2,2],
    ]){
      const page=await testBrowser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
      page.on('pageerror',e=>console.log('page error',engine,e.message));
      const id=createHash('sha256').update('notes/'+slug+'.md').digest('hex').slice(0,24);
      const url=new URL('notes/'+id+'/',config.siteUrl).href;
      assert.equal((await page.goto(url,{waitUntil:'domcontentloaded'})).status(),200);
      const eq=page.locator('.katex-display>.katex').filter({hasText:marker}).first();
      const img=eq.locator('.latex-svg');
      const src=await img.getAttribute('src');
      const original=await eq.locator('annotation').textContent();
      const nt=slug.startsWith('differential');
      for(const mode of ['lm','stix','sans','katex','cm',...(nt?['original']:[])]){
        await page.locator('.type-button').click();
        await page.locator('[data-choice=math] button[value='+mode+']').click();
        await page.locator('[aria-label="关闭阅读设置"]').click();
        await eq.scrollIntoViewIfNeeded();
        const native=['lm','stix'].includes(mode);
        const svg=mode==='original'||mode==='cm'&&!nt||native&&nt;
        if(nt)assert.ok(await eq.locator('math [mathvariant=bold]').count(),'bold vector in the piecewise expression');
        if(native)await page.locator('.reader-native').first().waitFor();
        else if(!svg)await eq.locator('.reader-tex').waitFor();
        else await img.evaluate(el=>el.decode());
        const check=await eq.evaluate(async el=>{
          await document.fonts.ready;
          const states=[...el.children].filter(v=>v.getBoundingClientRect().width>1).map(v=>v.className);
          const tables=Array.from(el.querySelectorAll('mtable'));
          const layout=tables.map(table=>[...table.children].map(row=>[...row.children].map(cell=>{
            const r=cell.getBoundingClientRect();
            return [r.left,r.right,cell.getAttribute('data-align')];
          })));
          return {states,layout,overflow:document.documentElement.scrollWidth>innerWidth+1};
        });
        assert.deepEqual(check.states,[svg?'latex-svg':native?'katex-mathml':'reader-tex']);
        assert.equal(await eq.locator('annotation').textContent(),original);
        assert.equal(await img.getAttribute('src'),src);
        assert.equal(check.layout[0].length,rows);
        if(native&&!svg)for(const row of check.layout[0]){
          assert.equal(row.length,columns);
          for(const [i,[left,right,side]] of row.entries()){
            assert.ok(right>left&&(i===0||left>=row[i-1][1]-1));
            if(columns===2)assert.equal(side,'left');
          }
        }
        console.log(engine,slug,mode,check.states,check.layout.length,'tables, overflow:',check.overflow);
      }
      await page.close();
    }
    console.log(engine+' passed cases, matrices and original TeX checks.');
  }catch(e){console.error('Failure '+engine,e);process.exitCode=1}
  finally{await browser.close()}
}));