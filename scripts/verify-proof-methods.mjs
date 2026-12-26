// Called both before npm ci and against the deployed Pages revision.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {compileProof,hashes} from './build-proof-methods.mjs';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const hub='math/proof-methods/';
const reader=hub+'reader.html';

async function checkSite(page,base,revision){
  const visit=async path=>{
    const target=new URL(path,base);
    target.searchParams.set('v',revision);
    const response=await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:60000});
    assert.equal(response?.status(),200,'页面不可用 '+path);
    return page.locator('main a[href]').evaluateAll(nodes=>nodes.map(a=>a.href));
  };
  const math=await visit('math/');
  assert(math.includes(new URL(hub,base).href),'数学栏目缺少证明方法专区');
  const links=await visit(hub);
  for(const route of ['m/01','quick','paths','guide','answers']){
    assert(links.includes(new URL(reader+'#'+route,base).href),'缺少入口 '+route);
  }
  const downloads=await page.locator('main a[download]').evaluateAll(nodes=>nodes.map(a=>a.href));
  for(const [name,hash] of Object.entries(hashes)){
    const target=new URL(hub+name,base);
    assert(downloads.includes(target.href),'缺少下载 '+name);
    target.searchParams.set('v',hash.slice(0,16));
    const response=await page.request.get(target.href,{timeout:60000});
    try{
      assert.equal(response.status(),200,name);
      assert.equal(sha(await response.body()),hash,'下载文件与构建源不符 '+name);
    }finally{await response.dispose();}
  }
}

export async function verifyProofMethods(browser,base,live){
  const {data,html,pack}=await compileProof();
  assert.equal(data.methods.length,60);
  assert(Object.entries(hashes).some(([name,hash])=>name.endsWith('.zip')&&sha(pack)===hash),'全套压缩包与校验值不符');
  const revision=sha(html).slice(0,16);
  const output=join(live?'artifacts/daily-live':'artifacts/english-exams','proof-methods');
  await mkdir(output,{recursive:true});
  const context=await browser.newContext({viewport:{width:1180,height:820},reducedMotion:'reduce'});
  let temporary;
  try{
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const el=selector=>page.locator(selector).first();
    const capture=name=>page.screenshot({path:join(output,name+'.png'),animations:'disabled'});
    const layout=async label=>{
      const metrics=await page.evaluate(async()=>{
        await document.fonts.ready;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const rect=s=>document.querySelector(s).getBoundingClientRect();
        return {overflow:document.documentElement.scrollWidth-innerWidth,
          columns:rect('#side').width>0&&rect('#side').right<=rect('main').left,
          errors:document.querySelectorAll('.katex-error').length};
      });
      assert(metrics.overflow<=1,label+' 页面超宽 '+metrics.overflow+' px');
      assert.equal(metrics.errors,0,label+' 公式渲染失败');
      assert.deepEqual(errors,[],label+' 脚本异常 '+errors.join(', '));
      return metrics;
    };
    const route=async hash=>{
      const before=await el('main').innerText();
      await page.evaluate(value=>{location.hash=value},hash);
      await page.waitForFunction(text=>document.querySelector('main').innerText!==text,before);
      assert.equal(new URL(page.url()).hash,'#'+hash);
      assert((await el('main').innerText()).trim(),hash+' 内容为空');
      await layout(hash);
    };
    if(live){
      const target=new URL(reader,base);
      target.searchParams.set('v',revision);
      const response=await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:60000});
      assert.equal(response?.status(),200,'线上证明方法阅读器不可用');
      assert.equal(sha(await response.body()),sha(html),'线上阅读器与构建源不符');
    }else{
      temporary=await mkdtemp(join(tmpdir(),'proof-methods-'));
      const file=join(temporary,'reader.html');
      await writeFile(file,html);
      await context.setOffline(true);
      await page.goto(pathToFileURL(file).href);
    }

    const current=id=>el('#side .toc a[aria-current="page"][href="#m/'+id+'"]');
    const proofs=page.locator('#main details.proof');
    const reveal=el('#main [data-reveal]');
    const star=el('#main [data-star]');
    const state=()=>proofs.evaluateAll(nodes=>nodes.map(d=>d.open));
    await current('01').waitFor();
    assert.deepEqual(await state(),[false,false]);
    await proofs.first().locator('summary').first().click();
    assert.deepEqual(await state(),[true,false]);
    await proofs.first().locator('summary').first().click();
    await reveal.click();
    assert.deepEqual(await state(),[true,true]);
    await el('details.proof .formula .katex').waitFor();
    assert(await proofs.evaluateAll(nodes=>nodes.every(d=>d.querySelector('.katex-mathml annotation')?.textContent)),'证明缺少数学标记');
    await layout('展开证明');
    await reveal.click();
    assert.deepEqual(await state(),[false,false]);

    assert.equal(await star.getAttribute('aria-pressed'),'false');
    await star.click();
    assert.equal(await star.getAttribute('aria-pressed'),'true');
    await page.reload({waitUntil:'domcontentloaded',timeout:60000});
    await current('01').waitFor();
    assert.equal(await star.getAttribute('aria-pressed'),'true','刷新后收藏丢失');
    await el('header [data-do="find"]').click();
    await el('#pane input[type="search"]').fill(data.methods.at(-1)[0]);
    await el('#dialog a[href="#m/60"]').click();
    await current('60').waitFor();
    assert((await el('main').innerText()).includes(data.methods.at(-1)[0]));
    await layout('检索末节');
    await el('header [data-do="saved"]').click();
    await el('#dialog a[href="#m/01"]').click();
    await current('01').waitFor();
    await star.click();
    assert.equal(await star.getAttribute('aria-pressed'),'false');

    const faces=()=>page.evaluate(async()=>{
      await document.fonts.ready;
      return ['main p:has(.katex)','main .katex .mathnormal'].map(s=>getComputedStyle(document.querySelector(s)).fontFamily);
    });
    const initial=await faces();
    await el('header [data-do="settings"]').click();
    for(const [type,attr,choices] of [
      ['font','data-font',['song','system','fz','kai']],
      ['math','data-math-face',['amm','cm','lm','bea']]
    ]){
      for(const value of choices){
        await el('#dialog [data-do="'+type+':'+value+'"]').click();
        assert.equal(await el('html').getAttribute(attr),value);
        await page.evaluate(()=>document.fonts.ready.then(()=>true));
      }
    }
    const changed=await faces();
    assert.notEqual(changed[0],initial[0],'正文字体未切换');
    assert.notEqual(changed[1],initial[1],'公式字体未切换');
    await capture('fonts');
    await el('#dialog [data-do="reset"]').click();
    await el('#dialog [data-reader-close]').click();
    assert.deepEqual(await faces(),initial);

    await reveal.click();
    await page.evaluate(()=>scrollTo(0,0));
    for(const [width,height] of [[1024,768],[1180,820],[1366,1024]]){
      await page.setViewportSize({width,height});
      await el('#side [data-do="fold"]').click();
      await el('#side').waitFor({state:'hidden'});
      await layout(width+' 收起目录');
      await el('#main [data-do="fold"]').click();
      await current('01').waitFor();
      assert((await layout(width+' 展开目录')).columns,width+' 横屏目录遮挡正文');
      await capture('tablet-'+width);
    }
    await page.setViewportSize({width:390,height:844});
    await el('#side').waitFor({state:'hidden'});
    await layout('手机正文');
    await capture('phone');
    await el('.dock [data-do="toc"]').click();
    await el('#dialog a[href="#m/01"]').waitFor();
    await capture('phone-toc');
    await el('#dialog [data-reader-close]').click();
    await route('quick');
    assert.equal(await page.locator('main tbody tr').count(),60);
    await page.setViewportSize({width:1180,height:820});
    await layout('速查表');
    await capture('quick');
    for(const hash of ['paths','guide','answers','sources','a/01'])await route(hash);
    assert(await page.locator('main .katex-mathml annotation').count()>0,'练习解答缺少公式');
    if(live)await checkSite(page,base,revision);
    assert.deepEqual(errors,[]);
    console.log('Verified proof methods, bookmarks, search, proofs, math, fonts and navigation',live?'on Pages with downloads':'offline');
  }finally{
    await context.close();
    if(temporary)await rm(temporary,{recursive:true,force:true});
  }
}
