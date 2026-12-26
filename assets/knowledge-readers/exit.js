/* Only an intentional press on the header control may leave the reader. */
;(() => {
  const exitSelector = '[data-site-exit]';
  const pressSelector = exitSelector + ',[data-reader-close]';
  let panel, press, touch;

  // Respect horizontal controls, long formulae, text editing, selection and pinch zoom.
  function canPanInside(target) {
    if (target.closest('input,select,textarea,[contenteditable],audio,video,canvas,[data-reader-horizontal],[role="slider"]')) return true;
    if (window.getSelection()?.isCollapsed === false) return true;
    for (let el = target; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 1 && /^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  }
  document.addEventListener('touchstart', event => {
    touch = null;
    if (event.touches.length !== 1) return;
    const p = event.touches[0];
    touch = {x:p.clientX, y:p.clientY, id:p.identifier, target:event.target};
  }, {passive:true, capture:true});
  document.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1) { touch = null; return; }
    const p = event.touches[0];
    if (p.identifier !== touch.id) { touch = null; return; }
    const dx = Math.abs(p.clientX - touch.x), dy = Math.abs(p.clientY - touch.y);
    if (!touch.horizontal) {
      if (Math.max(dx,dy) < 5) return;
      if (dx < dy * 1.35 || canPanInside(touch.target)) { touch = null; return; }
      touch.horizontal = true;
    }
    if (event.cancelable) event.preventDefault();
  }, {passive:false, capture:true});
  const resetTouch = () => { touch = null; };
  document.addEventListener('touchend', resetTouch, {passive:true, capture:true});
  document.addEventListener('touchcancel', resetTouch, {passive:true, capture:true});

  // A drag or cancelled touch that ends on the cross is never a close request.
  document.addEventListener('pointerdown', e => {
    if (!e.isPrimary) { if (press) press.drag = true; return; }
    const button = e.target.closest(pressSelector);
    press = button ? {button, id:e.pointerId, x:e.clientX, y:e.clientY, drag:false} : null;
  }, true);
  function track(e) {
    if (press && press.id === e.pointerId &&
        (e.type === 'pointercancel' || Math.hypot(e.clientX-press.x, e.clientY-press.y) > 9)) press.drag = true;
  }
  for (const type of ['pointermove','pointerup','pointercancel'])
    document.addEventListener(type,track,{passive:true,capture:true});

  function leave() {
    if (panel?.open) return;
    window.dispatchEvent(new Event('reader:pause'));
    // Use the host only if it explicitly provides a close API. Never insert history
    // entries, navigate to a guessed referrer, or close a containing browser tab.
    let requested = false;
    try {
      if (typeof window.openai?.requestClose === 'function') {
        Promise.resolve(window.openai.requestClose()).catch(() => {});
        requested = true;
      }
    } catch {}
    if (!requested && window.top === window && (window.opener || history.length <= 1)) {
      try { window.close(); } catch {}
    }
    // Some iOS web views and ordinary tabs ignore close requests. Keep the live
    // page intact and offer a direct way back, even without persistent storage.
    if (!panel) {
      panel = document.createElement('dialog');
      panel.id = 'reader-paused';
      panel.setAttribute('aria-labelledby','reader-paused-heading');
      panel.setAttribute('aria-describedby','reader-paused-tip');
      panel.setAttribute('closedby','none');
      panel.innerHTML = '<div><p class="reader-name"></p><h2 id="reader-paused-heading">学习已暂停</h2><p id="reader-paused-tip">要关闭页面，请点窗口上的「×」或关闭当前标签页。</p><button type="button" autofocus>继续学习</button></div>';
      panel.querySelector('.reader-name').textContent = document.title;
      document.body.append(panel);
      panel.querySelector('button').addEventListener('click', () => panel.close());
      panel.addEventListener('cancel',e => e.preventDefault());
      panel.addEventListener('close',() => window.dispatchEvent(new Event('reader:resume')));
    }
    panel.showModal();
  }
  document.addEventListener('click',e => {
    const button = e.target.closest(pressSelector);
    if (!button) return;
    const dragged = e.detail > 0 && press?.button === button && press.drag;
    press = null;
    if (!dragged && !button.matches(exitSelector)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!dragged) leave();
  },true);
  window.addEventListener('keydown',e => {
    if (panel?.open) e.stopImmediatePropagation();
  },true);
})();
