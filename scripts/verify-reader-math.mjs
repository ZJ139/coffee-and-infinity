import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

// Exercise both notations for set limits and a CM ams article where the
// sans option needs to typeset Greek subscripts and large operators.
export async function verifyReaderMath(browser, base, output) {
  const pages = [
    ['real-functions', '\\varlimsup', '⋂⋃⋃⋂'],
    ['real-functions-v1', '(1.1.12)', '⋂⋃⋃⋂'],
    ['abstract-algebra', '\\bigcup_{\\alpha', '⋃⋂']
  ];
  for (const [course, marker, operators] of pages) {
    const id = createHash('sha256').update('notes/' + course + '/ch01-s1.md').digest('hex').slice(0,24);
    const page = await browser.newPage({reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      const url = new URL('notes/' + id + '/', base).href;
      assert.equal((await page.goto(url, {waitUntil:'domcontentloaded', timeout:60000})).status(), 200);
      const formula = page.locator('.katex-display > .katex').filter({hasText:marker}).first();
      const original = await formula.locator('annotation').textContent();
      const bars = course === 'real-functions';
      const greek = course === 'abstract-algebra';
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
        const svg = native ? bars : mode === (greek ? 'cm' : 'sans');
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
          return {visible:visible.map(c=>c.className), op, rules,
            alpha:alpha && getComputedStyle(alpha).fontFamily,
            overflow:document.documentElement.scrollWidth > innerWidth + 1,
            source:el.querySelector('annotation').textContent};
        });
        assert.deepEqual(state.visible,[selector.slice(1)],course + ' / ' + mode);
        assert.equal(state.source,original);
        assert.equal(state.overflow,false);
        if (!svg) assert.equal(state.op,operators);
        if (bars && !svg) assert.deepEqual(state.rules,[true,true]);
        if (greek && mode === 'sans') assert.match(state.alpha,/KaTeX_Math/);
        if (bars) await formula.screenshot({path:output + '/limits-' + mode + '-' + width + '.png'});
      }
      assert.deepEqual(errors,[]);
      console.log('Verified reader math',course,'CM, sans, Latin Modern, STIX Two, KaTeX and cached switch');
    } finally {
      await page.close();
    }
  }
}
