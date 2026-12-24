// Native links have their own measured ring. Other cards (including cards
// rendered after load) share one persistent selection, without moving focus.
(() => {
  let selected = null;
  function select(next) {
    if (selected === next) return;
    selected?.removeAttribute('data-frame-selected');
    selected = next;
    selected?.setAttribute('data-frame-selected', '');
  }
  function frameFor(target) {
    for (let node = target; node instanceof Element; node = node.parentElement) {
      if (node.matches(':disabled, [aria-disabled=true], [data-link-selected]')) return null;
      if (node.matches('.lecture-toc-chapter>summary,.lecture-toc-section>summary,.cs-help details>summary')) return node;
      const style = getComputedStyle(node);
      if (style.getPropertyValue('--study-frame').trim() === '1' && style.borderTopStyle === 'solid') return node;
      // Do not highlight the surrounding panel for an unrelated inner link.
      if (node.matches('a[href], [role=link], summary')) return null;
    }
    return null;
  }
  // Never select on touchstart: a swipe over a card is just a scroll.
  document.addEventListener('click', event => {
    if (event.button === 0) select(frameFor(event.target));
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key === 'Escape') select(null);
  }, true);
  document.addEventListener('focusin', event => {
    if (selected && !selected.contains(event.target)) select(null);
  });
})();
