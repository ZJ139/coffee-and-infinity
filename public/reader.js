// Enhance the static documents in place. All content, downloads and fragment
// links are still available when storage or scripting is unavailable.
(() => {
  const root = document.documentElement;
  const article = document.querySelector('.article-shell');
  const archive = document.querySelector('.reading-year-page');
  const settings = document.getElementById('reader-settings');
  const scriptBase = document.currentScript?.src || document.baseURI;
  if (settings) {
    const trigger = document.querySelector('.type-button');
    const popovers = 'showPopover' in settings;
    trigger.hidden = false;
    if (!popovers) {
      settings.hidden = true;
      trigger.onclick = () => { settings.hidden = !settings.hidden; };
      settings.querySelector('[popoverTargetAction="hide"]').onclick = () => { settings.hidden = true; };
    }
    const key = 'coffee-infinity:reader:';
    const read = name => { try { return localStorage.getItem(key + name); } catch { return null; } };
    const remember = (name, value) => {
      try { localStorage.setItem(key + name, value); }
      catch { settings.querySelector('[data-storage-message]').textContent = '浏览器未开放存储，本页仍可调节。'; }
    };
    const studyMenu = document.getElementById('study-menu');
    function restoreFocus() {
      if (!popovers || !studyMenu?.matches(':popover-open')) trigger.focus({preventScroll:true});
    }
    // Settings is a manual popover. Opening the study drawer must dismiss it
    // without moving focus away from the drawer's own controls.
    studyMenu?.addEventListener('beforetoggle', event => {
      if (event.newState === 'open' && settings.matches(':popover-open')) settings.hidePopover();
    });
    settings.addEventListener('toggle', event => {
      if (event.newState === 'open') {
        studyMenu?.hidePopover?.();
        settings.scrollTop = 0;
        settings.querySelector('[popoverTargetAction="hide"]').focus({preventScroll:true});
      } else restoreFocus();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (popovers && settings.matches(':popover-open')) settings.hidePopover();
      else if (!popovers && !settings.hidden) { settings.hidden = true; restoreFocus(); }
    });
    const sliders = [...settings.querySelectorAll('[data-range]')];
    const legacy = {size:{small:17,normal:20,large:23},spacing:{normal:35,loose:90}};
    const weightLabels = ['纤细','较细','稍细','标准','稍粗','较粗','加粗'];
    const mathAlpha = document.getElementById('reader-math-alpha');
    function adjust(input) {
      const name = input.dataset.range;
      const n = input.valueAsNumber;
      const css = root.style;
      let label;
      if (name === 'size') {
        css.setProperty('--reading-size', n + 'px');
        label = n + ' px';
      } else if (name === 'scale') {
        css.setProperty('--formula-factor', n / 100);
        css.setProperty('--formula-scale', n / 100 + 'em');
        label = n + '%';
      } else if (name === 'text-weight') {
        // Song faces have a single regular cut. Adjust only their edges,
        // keeping the original character widths and line breaks.
        const edge = n < 0 ? -n * .0035 + 'em var(--paper)' : n * .008 + 'em currentColor';
        css.setProperty('--reader-text-edge',edge);
        css.setProperty('--reader-weight-shift',n * 40);
        label = weightLabels[n + 3];
      } else if (name === 'math-weight') {
        // External TeX images do not inherit text styles. Change coverage
        // only at antialiased edges (0 and 1 stay fixed) in all renderers.
        // Limit thinning so small subscripts and fraction bars stay legible.
        mathAlpha.setAttribute('exponent',(n < 0 ? 1 - n * .22 : .75 ** n).toFixed(4));
        css.setProperty('--reader-math-filter',n ? 'url(#reader-math-ink)' : 'none');
        css.setProperty('--reader-light-filter',n ? 'url(#reader-math-ink)' : 'url(#reader-light-ink)');
        // Fade out the regular CM correction towards the original heaviest stop.
        css.setProperty('--reader-cm-trim',1 - Math.max(n,0) / 3);
        label = weightLabels[n + 3];
      } else {
        const d = n - 35;
        const line = 1.391 + d * .0065;
        const englishLine = 1.58 + d * .006;
        const activeLine = archive || article?.dataset.section === 'english' || document.querySelector('.reading-trainer,.practice-page') ? englishLine : line;
        css.setProperty('--reader-line', line.toFixed(4));
        css.setProperty('--english-line', englishLine.toFixed(4));
        css.setProperty('--flow', (1 + d * .012).toFixed(3));
        css.setProperty('--paragraph-gap', (.274 + d * .0062).toFixed(3) + 'em');
        label = (n < 30 ? '紧凑' : n > 45 ? '宽松' : '标准') + ' · ' + activeLine.toFixed(2) + ' 倍';
      }
      input.parentNode.querySelector('output').textContent = label;
      input.setAttribute('aria-valuetext', label);
      const fill = (n - Number(input.min)) / (Number(input.max) - Number(input.min));
      input.style.setProperty('--fill', 'calc(' + fill * 100 + '% + ' + (18 - fill * 36) + 'px)');
    }
    for (const input of sliders) {
      const name = input.dataset.range;
      const saved = read(name);
      const value = legacy[name]?.[saved] ?? Number(saved);
      input.value = value >= Number(input.min) && value <= Number(input.max) && saved !== null ? value : input.defaultValue;
      adjust(input);
      input.oninput = () => { adjust(input); remember(name, input.value); };
    }

    // TeX SVGs stay in the page for print, no-script access and any failed
    // switch. Only the selected face is loaded. Never replace the MathML.
    let formulas = [...document.querySelectorAll('.prose .katex')];
    for (const p of document.querySelectorAll('.article-shell:not([data-section=english]) .prose>p')) {
      if (p.firstChild?.nodeType === Node.TEXT_NODE && !p.matches('.s-lead,.exercise-equation') &&
          !p.previousElementSibling?.classList.contains('katex-display')) p.classList.add('reader-paragraph');
    }
    const note = settings.querySelector('[data-math-message]');
    const sample = settings.querySelector('.sample-formula');
    const sampleText = [...sample.childNodes];
    const original = settings.querySelector('[value=original]');
    // Capture the source before the table of contents moves to its sidebar.
    const sourceFont = new Map(formulas.map(el => [el,el.closest('.prose').dataset.mathFont]));
    const sources = new Set(sourceFont.values());
    if (sources.has('nt') || sources.has('stix-two')) {
      original.hidden = false;
      original.textContent = sources.has('nt') ? '原稿 · NT' : '原稿 · STIX Two';
    }
    if (sources.has('cm-bea')) settings.querySelector('[data-choice=math] [value=sans]').textContent = 'CM bea';
    let generation = 0, runtime, observer;
    function loadTypesetter() {
      if (!runtime) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.media = 'screen';
        link.href = new URL('reader-math/katex.css',scriptBase);
        const ready = new Promise((resolve,reject) => {
          link.onload = resolve;
          link.onerror = reject;
          document.head.append(link);
        });
        runtime = Promise.all([import(new URL('reader-math/katex.js',scriptBase).href), ready])
          .then(([module]) => module).catch(error => { runtime = null; link.remove(); throw error; });
      }
      return runtime;
    }
    // Never let a browser collapse two distinct notations into one. In
    // particular Latin Modern lacks the macron/overline in KaTeX MathML.
    // Also recognize nested tokens in pages built before normalization.
    function supportsNative(el) {
      const math = el.querySelector('math');
      // MathML Core ignores rowlines/columnlines. A missing rule can turn
      // a Cayley table or an augmented matrix into a different array.
      if (!math || math.querySelector(
        'mtable[rowlines],mtable[columnlines],' +
        '[data-tex-layout],mi>*,mo>*,mn>*,ms>*,mtext>*,menclose,mglyph,merror,' +
        '[mathvariant]:not([mathvariant=normal]),[accent=true],[accentunder=true]'
      )) return false;
      const body = math.querySelector('semantics')?.firstElementChild;
      const tex = math.querySelector('annotation[encoding="application/x-tex"]')?.textContent;
      // A prime is already raised in some OpenType fonts. Native msup /
      // msubsup can raise it a second time or lose the italic correction.
      // Keep the original TeX box (including its depth and any subscripts).
      if (body && /[′″‴⁗]/u.test(body.textContent)) return false;
      // Combining negation strokes, private glyphs and AMS variants do
      // not reliably survive a change of OpenType math font.
      return !!body && !!tex && !/[\u0338\u02c9\u203e\ue000-\uf8ff\ufffd]/.test(body.textContent) &&
        !/\\(?:varlimsup|varliminf|varnothing|emptyset|var(?:sub|sup)setneq{1,2}|[lg]vertneqq|nleqslant|ngeqslant|imath|jmath)(?![A-Za-z])/.test(tex);
    }
    // MathML Core ignores columnalign and columnspacing. Use each TeX
    // column's own alignment, including cases, mixed arrays and nested
    // matrices. A zero gap joins one pair of aligned columns only.
    function alignMathTables(el) {
      for (const table of el.querySelectorAll('math mtable[columnalign]')) {
        const align = table.getAttribute('columnalign').trim().split(/\s+/);
        const gaps = (table.getAttribute('columnspacing') || '').trim().split(/\s+/);
        for (const row of table.children) {
          for (const [i,cell] of Array.from(row.children).entries()) {
            const side = align[i] || align.at(-1);
            if (side === 'left' || side === 'right') cell.setAttribute('data-align',side);
            cell.toggleAttribute('data-join-start',gaps[i-1] === '0em');
            cell.toggleAttribute('data-join-end',gaps[i] === '0em');
          }
        }
      }
    }
    const regularClasses = new Set(['mord','mop','mopen','mclose','mpunct','mathnormal','mathrm','mainrm','mtight']);
    function renderGlyphs(render, tex, displayMode) {
      const box = document.createElement('span');
      render(tex, box, {displayMode,output:'html',strict:'ignore',throwOnError:true,trust:false});
      const glyphs = box.querySelector('.katex');
      glyphs.classList.replace('katex','reader-tex');
      glyphs.setAttribute('aria-hidden','true');
      // Only ordinary letters, digits and punctuation are heavier than their
      // TeX equivalents. A wrapper would also stroke its rules and operators.
      for (const atom of glyphs.querySelectorAll('.mord,.mop,.mopen,.mclose,.mpunct')) {
        if (atom.firstElementChild || ![...atom.classList].every(c => regularClasses.has(c))) continue;
        const text = atom.textContent;
        // KaTeX SansSerif has no lowercase Greek or dotless math glyphs.
        // Only switch complete, ordinary ASCII leaves, never their parents.
        if (/^[A-Za-z0-9]+$/.test(text)) atom.dataset.sansGlyph = '';
        if (atom.classList.contains('mop') && /^[A-Za-z]{2,}$/.test(text)) atom.dataset.cmGlyph = 'operator';
        else if (/^[A-Za-z0-9\u0370-\u03ff.,]+$/.test(text)) atom.dataset.cmGlyph = 'regular';
        else if (text === '(' || text === ')') atom.dataset.cmGlyph = 'paren';
      }
      return glyphs;
    }
    // A missing size font can silently turn a large operator into a small
    // glyph. Load the faces actually needed by each equation before hiding
    // its SVG. Share in-flight loads and allow retry after a network error.
    const fontLoads = new Map();
    function loadFace(spec) {
      if (!fontLoads.has(spec)) {
        const request = document.fonts.load(spec).then(faces => {
          if (!faces.length) throw Error('Missing ' + spec);
        }).catch(error => { fontLoads.delete(spec); throw error; });
        fontLoads.set(spec,request);
      }
      return fontLoads.get(spec);
    }
    const extraFaces = [
      ['.amsrm,.mathbb,.textbb','20px KaTeX_AMS'],
      ['.small-op,.delimsizing.size1,.delim-size1','20px KaTeX_Size1'],
      ['.large-op,.delimsizing.size2','20px KaTeX_Size2'],
      ['.delimsizing.size3','20px KaTeX_Size3'],
      ['.delimsizing.size4,.delim-size4','20px KaTeX_Size4'],
      ['.mathbf,.textbf','bold 20px KaTeX_Main'],
      ['.mathit,.textit','italic 20px KaTeX_Main'],
      ['.textbf.textit','bold italic 20px KaTeX_Main'],
      ['.boldsymbol','bold italic 20px KaTeX_Math'],
      ['.mathcal','20px KaTeX_Caligraphic'],
      ['.mathscr,.textscr','20px KaTeX_Script'],
      ['.mathfrak,.textfrak','20px KaTeX_Fraktur'],
      ['.mathboldfrak,.textboldfrak','bold 20px KaTeX_Fraktur'],
      ['.mathsf,.textsf','20px KaTeX_SansSerif'],
      ['.mathboldsf,.textboldsf,.textsf.textbf','bold 20px KaTeX_SansSerif'],
      ['.mathsfit,.mathitsf,.textitsf,.textsf.textit','italic 20px KaTeX_SansSerif'],
      ['.mathtt,.texttt','20px KaTeX_Typewriter']
    ];
    async function typeset(el, render, mode, id) {
      const display = el.parentNode.classList.contains('katex-display');
      try {
        let glyphs = el.querySelector('.reader-tex');
        if (!glyphs) {
          const tex = el.querySelector('annotation[encoding="application/x-tex"]')?.textContent;
          if (!tex) return;
          glyphs = renderGlyphs(render,tex,display);
          el.append(glyphs);
        }
        const loads = [];
        for (const [selector,spec] of extraFaces) {
          if (glyphs.querySelector(selector)) loads.push(loadFace(spec));
        }
        if (loads.length) await Promise.all(loads);
        if (generation !== id) return;
        el.classList.toggle('reader-sans',mode === 'sans');
        el.classList.toggle('reader-display',display);
        el.classList.add('reader-typeset');
      } catch {
        if (generation === id) note.textContent = '部分公式保留原稿排版。';
      }
    }
    async function mathStyle(mode) {
      const id = ++generation;
      observer?.disconnect();
      note.textContent = '';
      sample.replaceChildren(...sampleText);
      for (const el of formulas) el.classList.remove('reader-native','reader-typeset','reader-sans','reader-display');
      const katex = mode === 'katex';
      if (mode === 'original') return;
      // Text-only pages need the runtime only while previewing the setting.
      if (!formulas.length && (!katex || !settings.getClientRects().length)) return;
      const face = {lm:'Latin Modern Math',stix:'STIX Two Math'}[mode];
      try {
        if (face) {
          if (!window.MathMLElement || !(await document.fonts.load('20px "' + face + '"','x')).length) throw Error();
          if (id !== generation) return;
          root.style.setProperty('--math-face','"' + face + '"');
          for (const el of formulas) if (supportsNative(el)) {
            alignMathTables(el);
            el.classList.add('reader-native');
          }
        } else {
          const requested = mode === 'sans' ? 'cm-bea' : 'cm-ams';
          // The explicit KaTeX choice also replaces matching CM ams SVGs.
          const pending = katex ? formulas : formulas.filter(el => sourceFont.get(el) !== requested);
          if (!pending.length && !katex) return;
          const {render} = await loadTypesetter();
          if (id !== generation) return;
          const faces = ['20px KaTeX_Main','italic 20px KaTeX_Math'];
          if (mode === 'sans') faces.push('20px KaTeX_SansSerif','italic 20px KaTeX_SansSerif');
          await Promise.all(faces.map(loadFace));
          if (id !== generation) return;
          if (katex) sample.replaceChildren(renderGlyphs(render,'f(x)',false));
          if (pending.length > 350 && 'IntersectionObserver' in window) {
            const current = observer = new IntersectionObserver(entries => {
              if (generation !== id) return;
              for (const entry of entries) if (entry.isIntersecting) {
                typeset(entry.target,render,mode,id);
                current.unobserve(entry.target);
              }
            },{rootMargin:'900px'});
            pending.forEach(el => current.observe(el));
          } else pending.forEach(el => typeset(el,render,mode,id));
        }
      } catch {
        if (generation === id) note.textContent = '当前数学字体加载失败，已保留原稿公式。';
      }
    }
    // Global search replaces only the visible page. Drop the old card references
    // and apply the existing font choice to the incoming math labels.
    document.querySelector('[data-search-page]')?.addEventListener('search-results-change', () => {
      formulas = [...document.querySelectorAll('.prose .katex')];
      sourceFont.clear();
      for (const el of formulas) sourceFont.set(el, el.closest('.prose').dataset.mathFont);
      mathStyle(root.dataset.readerMath);
    });
    const groups = [...settings.querySelectorAll('fieldset[data-choice]')];
    if (!formulas.length) trigger.addEventListener('click', () => requestAnimationFrame(() => {
      if (root.dataset.readerMath === 'katex' && !sample.querySelector('.reader-tex')) mathStyle('katex');
    }));
    function choose(group,value) {
      const buttons = [...group.querySelectorAll('button')];
      const selected = buttons.find(b => b.value === value && !b.hidden) || buttons[0];
      for (const button of buttons) button.setAttribute('aria-pressed',String(button === selected));
      const name = group.dataset.choice;
      root.setAttribute('data-reader-' + name,selected.value);
      if (name === 'math') mathStyle(selected.value);
    }
    for (const group of groups) {
      const name = group.dataset.choice;
      // Old resets also saved CM. Give those readers the new default once,
      // then honour subsequent choices including a deliberate return to KaTeX.
      const storageKey = name === 'math' ? 'math-v2' : name;
      const previous = read(name);
      const legacyChoice = name === 'math' && ['cm','katex'].includes(previous) ? null : previous;
      choose(group,read(storageKey) ?? legacyChoice);
      group.onclick = event => {
        const button = event.target.closest('button');
        if (!button) return;
        choose(group,button.value);
        remember(storageKey,button.value);
      };
    }
    settings.querySelector('.reader-reset').onclick = () => {
      for (const input of sliders) { input.value = input.defaultValue; input.oninput(); }
      for (const group of groups) group.querySelector('button').click();
    };

    // Keep a licensed local font on this device only. Check its SFNT name
    // table before claiming ShuSong is active, and never upload font bytes.
    const fileInput = settings.querySelector('input[type=file]');
    const fontNote = settings.querySelector('[data-font-message]');
    const remove = settings.querySelector('[data-remove-font]');
    const pick = settings.querySelector('[data-choose-font]');
    let imported, action = 0;
    function fontStore(operation, bytes) {
      return new Promise((resolve,reject) => {
        const open = indexedDB.open('coffee-infinity-reader',1);
        open.onupgradeneeded = () => open.result.createObjectStore('faces');
        open.onerror = () => reject(open.error);
        open.onblocked = () => reject(new Error("Storage busy"));
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('faces',operation === 'get' ? 'readonly' : 'readwrite');
          const store = tx.objectStore('faces');
          const request = operation === 'put' ? store.put(bytes,'shusong') : store[operation]('shusong');
          tx.oncomplete = () => { db.close(); resolve(request.result); };
          tx.onabort = () => { db.close(); reject(tx.error); };
        };
      });
    }
    function isShuSong(bytes) {
      const view = new DataView(bytes);
      const u16 = offset => view.getUint16(offset);
      for (let i = 0; i < u16(4); i++) {
        const table = 12 + 16*i;
        if (view.getUint32(table) !== 0x6e616d65) continue; // name
        const offset = view.getUint32(table+8);
        for (let j = 0; j < u16(offset+2); j++) {
          const record = offset + 6 + j*12;
          if (![1,4,6].includes(u16(record+6))) continue;
          const start = offset + u16(offset+4) + u16(record+10);
          const name = new TextDecoder(u16(record) === 1 ? 'ascii' : 'utf-16be')
            .decode(new Uint8Array(bytes,start,u16(record+8)));
          if (/^(FZShuSong[- ]?Z01S|方正书宋简体)(?:-Regular)?$/i.test(name)) return true;
        }
      }
      return false;
    }
    async function install(bytes, token) {
      if (!isShuSong(bytes)) throw Error();
      const face = await new FontFace('Imported ShuSong',bytes,{
        unicodeRange:'U+2E80-9FFF,U+F900-FAFF,U+FE30-FE4F,U+FF01-FF60,U+20000-323AF'
      }).load();
      if (token !== action) return;
      if (imported) document.fonts.delete(imported);
      document.fonts.add(face);
      imported = face;
      remove.hidden = false;
      fontNote.textContent = '已使用方正书宋，仅保存在此浏览器。';
    }
    async function localStatus(token) {
      const found = await document.fonts.load('20px "Local ShuSong"','书宋').catch(() => []);
      if (token === action) fontNote.textContent = found.length ? '已使用本机方正书宋。'
        : '当前使用 Fandol 宋体。可导入 FZSSJW.TTF，仅保存在此浏览器。';
    }
    (async () => {
      const token = action;
      try {
        const bytes = await fontStore('get');
        if (bytes) { await install(bytes,token); return; }
      } catch { /* Storage may be unavailable. */ }
      await localStatus(token);
    })();
    pick.onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      if (!file) return;
      const token = ++action;
      fileInput.value = '';
      pick.disabled = remove.disabled = true;
      try {
        if (file.size > 32*1024*1024) throw Error();
        const bytes = await file.arrayBuffer();
        await install(bytes,token);
        try { await fontStore('put',bytes); }
        catch { fontNote.textContent = '方正书宋已启用，浏览器只允许本页使用。'; }
      } catch { fontNote.textContent = '未能导入。请选择有效的方正书宋简体 TTF 或 OTF 文件。'; }
      finally { pick.disabled = remove.disabled = false; }
    };
    remove.onclick = async () => {
      const token = ++action;
      pick.disabled = remove.disabled = true;
      try { await fontStore('delete'); }
      catch { fontNote.textContent = '浏览器无法清除本机记录。'; return; }
      finally { pick.disabled = remove.disabled = false; }
      document.fonts.delete(imported);
      imported = null;
      remove.hidden = true;
      await localStatus(token);
    };
  }

  // Follow the actual section, including keyboard jumps, manual scrolling and
  // layout changes after a font loads. Never write scroll position to history.
  function followSections(links, onChange) {
    const pairs = Array.from(links, link => [link, findFragment(link.hash)]).filter(([,target]) => target);
    if (!pairs.length) return;
    let active, pending = false;
    const update = () => {
      pending = false;
      const threshold = Math.min(innerHeight * .35, 200);
      const current = pairs.findLast(([,target]) => target.getBoundingClientRect().top <= threshold) || pairs[0];
      if (active === current) return;
      active?.[0].removeAttribute('aria-current');
      active = current;
      active[0].setAttribute('aria-current', 'location');
      onChange?.(active[0]);
    };
    const schedule = () => {
      if (!pending) { pending = true; requestAnimationFrame(update); }
    };
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule);
    new ResizeObserver(schedule).observe(document.body);
    update();
  }

  if (archive) {
    const editions = archive.querySelectorAll('.reading-editions a, .year-picker a');
    followSections(archive.querySelectorAll('.reading-passages a'), current => {
      for (const link of editions) link.hash = current.hash;
    });
    if (location.hash) document.fonts.ready.then(() => {
      findFragment(location.hash)?.scrollIntoView({block:'start', behavior:'instant'});
    });
  }
  const sectionLinks = article?.querySelectorAll('.reading-section-nav a');
  if (sectionLinks?.length && !article.hasAttribute('data-reading-comparison')) followSections(sectionLinks);

  // Use the author's actual table of contents, never a duplicate set of IDs.
  // Restore its exact position for print or a narrower window.
  const list = article?.querySelector('.prose[data-page-style="s"] > .toc-list');
  const label = list?.previousElementSibling;
  if (!label || !/^(?:本[章节篇]|正文)?(?:目次|目录|题号导航|目录与定理索引)：?$/.test(label.textContent.trim())) return;
  const links = list.querySelectorAll('a[href^="#"]');
  if (links.length < 3 || links.length !== list.querySelectorAll('a').length) return;
  const menu = document.getElementById('study-menu');
  const title = label.textContent.trim().replace(/：$/, '');
  if (menu) {
    const jump = document.createElement('a');
    if (!label.id) label.id = 'reader-chapter-contents';
    jump.href = '#' + label.id;
    jump.textContent = title;
    jump.className = 'chapter-jump';
    jump.addEventListener('click', () => menu.hidePopover?.());
    menu.querySelector('.drawer-heading').after(jump);
  }
  const position = document.createComment('chapter contents');
  label.before(position);
  const prose = list.parentElement;
  const sidebar = document.createElement('nav');
  sidebar.className = 'chapter-sidebar';
  sidebar.style.setProperty('--math-bleed',prose.style.getPropertyValue('--math-bleed'));
  sidebar.setAttribute('aria-label', title);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'chapter-toggle';
  if (!list.id) list.id = 'reader-chapter-links';
  toggle.setAttribute('aria-controls', list.id);
  sidebar.append(toggle);
  const wide = matchMedia('screen and (min-width: 1100px)');
  const preference = 'coffee-infinity:reader:chapter-collapsed';
  let printing = false;
  function showCurrent(link = list.querySelector('[aria-current=location]')) {
    if (!link || !sidebar.isConnected || toggle.getAttribute('aria-expanded') !== 'true') return;
    const box = list.getBoundingClientRect(), item = link.getBoundingClientRect();
    if (item.bottom > box.bottom || item.top < box.top) list.scrollTop += item.top - box.top;
  }
  function setExpanded(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '收起' + title : '展开目录');
    toggle.textContent = open ? '收起' : '目录';
    if (open) showCurrent();
  }
  let collapsed = false;
  try { collapsed = localStorage.getItem(preference) === '1'; } catch { /* Use the expanded default. */ }
  setExpanded(!collapsed || findFragment(location.hash) === label);
  toggle.addEventListener('click', () => {
    // Keep the paragraph being read in place when the text reflows.
    const y = Math.min(140, innerHeight * .25);
    const anchor = prose.getBoundingClientRect().top < y
      ? Array.from(prose.children).find(el => el.getBoundingClientRect().bottom > y) : null;
    const top = anchor?.getBoundingClientRect().top;
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setExpanded(open);
    if (anchor) scrollBy({top:anchor.getBoundingClientRect().top - top, behavior:'instant'});
    try { localStorage.setItem(preference, open ? '0' : '1'); } catch { /* Keep the in-page state. */ }
  });
  // Links back to the directory must work even when it was folded.
  const revealDirectory = () => {
    if (sidebar.isConnected && findFragment(location.hash) === label) setExpanded(true);
  };
  addEventListener('fragmentnavigation', revealDirectory);
  addEventListener('hashchange', revealDirectory);
  function placeDirectory() {
    if (wide.matches && !printing) {
      sidebar.append(label, list);
      article.querySelector('.reading-page').before(sidebar);
      showCurrent();
    } else {
      position.after(label, list);
      sidebar.remove();
    }
  }
  // A print dialog may take a snapshot before the media change event fires.
  addEventListener('beforeprint', () => { printing = true; placeDirectory(); });
  addEventListener('afterprint', () => { printing = false; placeDirectory(); });
  wide.addEventListener('change', placeDirectory);
  placeDirectory();
  followSections(links, showCurrent);
})();
