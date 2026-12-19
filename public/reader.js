// Enhance the static documents in place. All content, downloads and fragment
// links are still available when storage or scripting is unavailable.
(() => {
  const root = document.documentElement;
  const article = document.querySelector('.article-shell');
  const archive = document.querySelector('.reading-year-page');
  const settings = document.getElementById('reader-settings');
  const english = archive || article?.dataset.section === 'english' || document.querySelector('.reading-trainer');
  if (settings && (english || article?.querySelector('.prose')) && 'showPopover' in settings) {
    document.querySelector('.type-button').hidden = false;
    for (const field of settings.querySelectorAll('fieldset')) {
      const key = field.dataset.preference;
      if (key === 'letters' && !english) { field.hidden = true; continue; }
      const buttons = [...field.querySelectorAll('button')];
      const storageKey = 'coffee-infinity:reader:' + key;
      function apply(value) {
        const current = buttons.find(b => b.value === value) || buttons.find(b => b.value === 'normal') || buttons[0];
        root.setAttribute('data-reader-' + key, current.value);
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === current));
      }
      let saved;
      try { saved = localStorage.getItem(storageKey); } catch { /* private browsing */ }
      apply(saved);
      for (const button of buttons) button.addEventListener('click', () => {
        apply(button.value);
        try { localStorage.setItem(storageKey, button.value); } catch { /* session only */ }
      });
    }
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
  if (menu) {
    const jump = document.createElement('a');
    if (!label.id) label.id = 'reader-chapter-contents';
    jump.href = '#' + label.id;
    jump.textContent = label.textContent.trim().replace(/：$/, '');
    jump.className = 'chapter-jump';
    jump.addEventListener('click', () => menu.hidePopover?.());
    menu.querySelector('.drawer-heading').after(jump);
  }
  const position = document.createComment('chapter contents');
  label.before(position);
  const sidebar = document.createElement('nav');
  sidebar.className = 'chapter-sidebar';
  sidebar.setAttribute('aria-label', label.textContent.trim());
  const wide = matchMedia('screen and (min-width: 1100px)');
  let printing = false;
  function placeDirectory() {
    if (wide.matches && !printing) {
      sidebar.append(label, list);
      article.querySelector('.reading-page').before(sidebar);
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
  followSections(links, link => {
    if (!wide.matches) return;
    const box = sidebar.getBoundingClientRect(), item = link.getBoundingClientRect();
    if (item.bottom > box.bottom || item.top < box.top) sidebar.scrollTop += item.top - box.top - 40;
  });
})();
