import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Exercise both notations for set limits and a CM ams article where the
// sans option needs to typeset Greek subscripts and large operators.
export async function verifyReaderMath(browser, base, output) {
  await verifyResidualBounds(browser, base, output);
  await verifyPrimesAndLinks(browser, base, output);
  const pages = [
    ['real-functions', 'ch01-s1', '\\varlimsup', '⋂⋃⋃⋂'],
    ['real-functions-v1', 'ch01-s1', '(1.1.12)', '⋂⋃⋃⋂'],
    ['abstract-algebra', 'ch01-s1', '\\bigcup_{\\alpha', '⋃⋂'],
    ['abstract-algebra', 'ch02-s4', '\\hline', '']
  ];
  for (const [course, chapter, marker, operators] of pages) {
    const id = createHash('sha256').update('notes/' + course + '/' + chapter + '.md').digest('hex').slice(0,24);
    const page = await browser.newPage({reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      const url = new URL('notes/' + id + '/', base).href;
      assert.equal((await page.goto(url, {waitUntil:'domcontentloaded', timeout:60000})).status(), 200);
      const formula = page.locator('.katex-display > .katex').filter({hasText:marker}).first();
      const original = await formula.locator('annotation').textContent();
      const bars = course === 'real-functions';
      const algebra = course === 'abstract-algebra';
      const table = marker === '\\hline';
      for (const [mode,width] of [['cm',1440],['lm',390],['sans',820],['stix',1440],['katex',390],['lm',820]]) {
        await page.setViewportSize({width,height:844});
        await page.locator('.type-button').click();
        await page.locator('[data-choice=math] button[value=' + mode + ']').click();
        await page.locator('[aria-label="关闭阅读设置"]').click();
        await formula.scrollIntoViewIfNeeded();
        const native = mode === 'lm' || mode === 'stix';
        // Wait for a different safe equation as well so that a failed
        // font download cannot be mistaken for a deliberate SVG fallback.
        if (native) await page.locator('.prose .reader-native').first().waitFor();
        const svg = native ? bars || table : mode === (algebra ? 'cm' : 'sans');
        const selector = svg ? '.latex-svg' : native ? '.katex-mathml' : '.reader-tex';
        if (!svg) await formula.locator(selector === '.reader-tex' ? '.reader-tex' : 'math').waitFor();
        if (svg) await formula.locator('img').evaluate(img => img.decode());
        const state = await formula.evaluate(async el => {
          await document.fonts.ready;
          const visible = [...el.children].filter(c => c.getBoundingClientRect().width > 1);
          const view = visible[0];
          const html = el.querySelector('.reader-tex');
          const row = view?.querySelectorAll('.op-symbol, mo') || [];
          const op = [...row].map(o=>o.textContent).filter(t=>t==='⋂'||t==='⋃').join('');
          const rules = ['overline','underline'].map(type => {
            const box = html?.querySelector('.katex-' + type);
            const line = box?.querySelector('.' + type + '-line')?.getBoundingClientRect();
            const lim = box?.querySelector('.mathrm')?.getBoundingClientRect();
            return !!(line && lim && line.width >= lim.width - 1 && line.height > 0 &&
              (type === 'overline' ? line.top < lim.y + lim.height / 2 : line.top > lim.y + lim.height / 2));
          });
          const alpha = [...(html?.querySelectorAll('.mathnormal') || [])].find(a=>a.textContent.includes('α'));
          const style = getComputedStyle(el);
          return {visible:visible.map(c=>c.className), op, rules,
            weight:[document.querySelector('#reader-math-weight').value,style.fontWeight,
              style.webkitTextStrokeWidth,getComputedStyle(view).filter],
            ruled:!!el.querySelector('mtable[rowlines][columnlines]'),
            alpha:alpha && getComputedStyle(alpha).fontFamily,
            overflow:document.documentElement.scrollWidth > innerWidth + 1,
            source:el.querySelector('annotation').textContent};
        });
        assert.deepEqual(state.visible,[selector.slice(1)],course + ' / ' + mode);
        assert.equal(state.source,original);
        assert.deepEqual(state.weight,['0','400','0px','none']);
        assert.equal(state.overflow,false);
        if (!svg) assert.equal(state.op,operators);
        if (bars && !svg) assert.deepEqual(state.rules,[true,true]);
        if (algebra && !table && mode === 'sans') assert.match(state.alpha,/KaTeX_Math/);
        if (table) {
          assert.ok(state.ruled);
          if (!svg) {
            assert.ok(await formula.locator('.reader-tex .katex-hline').count());
            assert.ok(await formula.locator('.reader-tex .vertical-separator').count());
          }
          await formula.screenshot({path:output + '/cayley-' + mode + '-' + width + '.png'});
        }
        if (native && course === 'real-functions-v1') {
          const positions = await page.locator('.reader-native').filter({hasText:'(1.1.1)'}).first()
            .locator('mtd:nth-child(2) mo').evaluateAll(ops => ops.filter(op=>op.textContent==='=')
              .map(op=>op.getBoundingClientRect().left));
          assert.equal(positions.length,4);
          assert.ok(Math.max(...positions)-Math.min(...positions)<1,'aligned set equalities');
        }
        if (bars) await formula.screenshot({path:output + '/limits-' + mode + '-' + width + '.png'});
      }
      assert.deepEqual(errors,[]);
      console.log('Verified reader math',course,chapter,'CM, sans, Latin Modern, STIX Two, KaTeX and cached switch');
    } finally {
      await page.close();
    }
  }
}
// A residual bound with unequal columns, a signed exponent, a stacked
// fraction and an empty left cell. All three right-hand '<' signs must
// line up, and none of the left column may paint on top of the right.
export async function verifyResidualBounds(browser,base,output) {
  const id=createHash('sha256').update('notes/numerical-analysis/ch01-s1.md').digest('hex').slice(0,24);
  const page=await browser.newPage({viewport:{width:430,height:932},deviceScaleFactor:2,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    const url=new URL('notes/'+id+'/',base).href;
    assert.equal((await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000})).status(),200);
    const eq=page.locator('.katex-display>.katex').filter({hasText:'4.862'});
    assert.equal(await eq.count(),1);
    const original=await eq.locator('annotation').textContent();
    assert.ok(original.includes('4.863')&&original.includes('21.3125'));
    const img=eq.locator('img.latex-svg');
    const href=await img.getAttribute('src');
    await img.evaluate(el=>el.decode());
    for (const [mode,width,scale] of [
      ['lm',430,110],['stix',390,110],['sans',320,155],['katex',430,110],
      ['cm',320,155],['lm',320,155],['katex',1440,80],['stix',820,110]
    ]) {
      const key=mode+'-'+width;
      await page.setViewportSize({width,height:900});
      await page.locator('.type-button').click();
      await page.locator('#reader-scale').evaluate((input,n)=>{
        input.value=n;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      },scale);
      await page.locator('[data-choice=math] button[value='+mode+']').click();
      await page.locator('[aria-label="关闭阅读设置"]').click();
      await eq.scrollIntoViewIfNeeded();
      if(mode==='lm'||mode==='stix')await page.locator('.reader-native math').first().waitFor();
      else if(mode!=='cm')await eq.locator('.reader-tex').waitFor();
      const check=await eq.evaluate(async el=>{
        await document.fonts.ready;
        const view=el.parentNode;
        view.scrollLeft=0;
        const first=view.getBoundingClientRect().left;
        const visible=[...el.children].filter(c=>c.getBoundingClientRect().width>1);
        const native=el.classList.contains('reader-native');
        const html=el.classList.contains('reader-typeset');
        const box=visible[0].getBoundingClientRect();
        const xs=[],ys=[];
        let separated=true;
        // On Chromium an inherited -webkit-right can look correct even
        // though WebKit offsets every token. Check the cascade as well.
        const isolated=!native||Array.from(el.querySelectorAll('mtd mi,mtd mn,mtd mo'))
          .every(atom=>!/^(-webkit-)?right$/.test(getComputedStyle(atom).textAlign));
        if(native||html) {
          const select=side=>Array.from(el.querySelectorAll(native
            ? 'mtable>mtr>mtd:nth-child('+(side==='l'?2:1)+')'
            : '.reader-tex .mtable>.col-align-'+side+'>.vlist-t>.vlist-r:first-child>.vlist>span'));
          const left=select('r');
          for(const [i,row] of select('l').entries()){
            const rel=row.querySelector(native?'mo':'.mrel');
            if(rel?.textContent!=='<')continue;
            const b=rel.getBoundingClientRect();
            xs.push(b.left);
            ys.push(b.top);
            const atoms=left[i].querySelectorAll(native?'mi,mn,mo':'.mord,.mrel,.mbin');
            for(const a of atoms)if(!a.firstElementChild&&a.getBoundingClientRect().right>b.left+1)separated=false;
          }
        }
        view.scrollLeft=view.scrollWidth;
        const end=visible[0].getBoundingClientRect().right;
        const last=view.getBoundingClientRect().right;
        view.scrollLeft=0;
        return {visible:visible.map(v=>v.className),xs,ys,separated,isolated,
          accessible:box.width>0&&box.height>0&&box.left>=first-1&&end<=last+1,
          overflow:document.documentElement.scrollWidth>innerWidth+1};
      });
      console.log('Residual bound',key,check);
      assert.equal(await eq.locator('annotation').textContent(),original);
      assert.equal(await img.getAttribute('src'),href);
      const expected=mode==='cm'?'latex-svg':mode==='lm'||mode==='stix'?'katex-mathml':'reader-tex';
      assert.deepEqual(check.visible,[expected],key);
      assert.ok(check.accessible&&!check.overflow,key+' ends of formula');
      if(check.visible[0]==='latex-svg') {
        assert.equal(await eq.locator('mtable>mtr').count(),3);
      } else {
        assert.equal(check.xs.length,3,key);
        assert.ok(check.isolated&&check.separated&&Math.max(...check.xs)-Math.min(...check.xs)<1,key+' columns');
        assert.ok(check.ys[1]>check.ys[0]+10&&check.ys[2]>check.ys[1]+10,key+' rows');
      }
      if(width<=430)await eq.locator('..').screenshot({path:output+'/residual-'+key+'.png'});
    }
    await page.evaluate(()=>{
      for(const mode of ['sans','stix','katex','lm','cm'])
        document.querySelector('[data-choice=math] button[value='+mode+']').click();
    });
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('.reader-native,.reader-typeset,.reader-tex:visible').count(),0);
    assert.ok(await img.isVisible());
    assert.deepEqual(errors,[]);
  } finally {await page.close()}
}

// Keep the original baseline of prime-bearing expressions even after
// switching back from KaTeX. Use real links that move between containers.
async function verifyPrimesAndLinks(browser,base,output) {
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  async function visit(source) {
    const id=createHash('sha256').update('notes/'+source+'.md').digest('hex').slice(0,24);
    const response=await page.goto(new URL('notes/'+id+'/',base).href,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200);
  }
  async function choose(mode) {
    await page.locator('.type-button').click();
    await page.locator('[data-choice=math] button[value='+mode+']').click();
    await page.locator('[aria-label="关闭阅读设置"]').click();
  }
  try {
    await visit('numerical-analysis/ch06-s5');
    const choices=page.locator('#reader-settings [data-choice=math] button');
    assert.equal(await choices.first().getAttribute('value'),'lm');
    assert.equal(await choices.last().getAttribute('value'),'katex');
    assert.equal(await choices.first().getAttribute('aria-pressed'),'true');
    const defaultMath=page.locator('.prose .reader-native math').first();
    await defaultMath.waitFor();
    assert.match(await defaultMath.evaluate(el=>getComputedStyle(el).fontFamily),/Latin Modern Math/);
    const all=page.locator('.prose .katex');
    const prime=all.filter({hasText:'′'}).first();
    const svg=prime.locator('.latex-svg');
    const src=await svg.getAttribute('src');
    await choose('katex');
    await prime.scrollIntoViewIfNeeded();
    await prime.locator('.reader-tex').waitFor();
    for(const [mode,width] of [['lm',390],['stix',1440]]) {
      await page.setViewportSize({width,height:850});
      await choose(mode);
      await page.locator('.prose .reader-native math').first().waitFor();
      await svg.evaluate(img=>img.decode());
      const annotations=await all.evaluateAll(nodes=>nodes.filter(el=>
        /[′″‴⁗]/u.test(el.querySelector('semantics').firstElementChild.textContent)
      ).map(el=>el.querySelector('.latex-svg').getBoundingClientRect().width>0?
        el.querySelector('annotation').textContent:null));
      assert.ok(!annotations.includes(null),mode+' hidden derivative');
      for(const needle of ["f'","f''","p_n'"])assert.ok(annotations.some(s=>s.includes(needle)),needle);
      assert.equal(await svg.getAttribute('src'),src);
      assert.ok(await page.locator('.prose [data-math-operator]').filter({hasText:'sin'}).count()>0);
      await prime.locator('..').screenshot({path:output+'/prime-'+mode+'.png'});
    }
    await visit('real-functions-v1/ch01-s4');
    const link=page.locator('.chapter-sidebar .toc-list a:has(.katex)').first();
    await link.waitFor();
    assert.equal(await link.locator('.katex').count(),2);
    assert.ok(await link.evaluate(a=>document.getElementById(decodeURIComponent(a.hash.slice(1)))!==null));
    assert.deepEqual(await link.evaluate(a=>[getComputedStyle(a).fontWeight,getComputedStyle(a).webkitTextStrokeWidth]),['350','0px']);
    await choose('lm');
    await link.locator('.reader-native math').first().waitFor();
    await choose('sans');
    await link.locator('.latex-svg').first().waitFor();
    assert.equal(await page.locator('[data-math-message]').textContent(),'');
    await page.setViewportSize({width:390,height:844});
    await page.locator('.prose .toc-list .latex-svg').first().waitFor();
    assert.deepEqual(errors,[]);
  } finally {await page.close()}
}
