export const DURATION = 22 * 60 * 1000;
export const STORAGE_KEY = 'coffee-and-infinity:coffee-time:v1';
export const PREFERENCES_KEY = 'coffee-and-infinity:coffee-preferences:v1';
export const COFFEES = [
  ['americano', 'Americano'], ['latte', 'Latte'], ['cappuccino', 'Cappuccino'],
  ['espresso', 'Espresso'], ['mocha', 'Mocha'], ['flat-white', 'Flat White'],
];

export function readPreferences(raw) {
  try {
    const value = JSON.parse(raw);
    return {
      coffee: COFFEES.some(([id]) => id === value?.coffee) ? value.coffee : 'americano',
      position: Number.isFinite(value?.position?.right) && Number.isFinite(value?.position?.bottom)
        ? {right: Math.max(8, value.position.right), bottom: Math.max(8, value.position.bottom)} : null,
    };
  } catch { return {coffee: 'americano', position: null}; }
}

export function clampPosition(position, width, height, viewportWidth, viewportHeight) {
  return {
    right: Math.max(8, Math.min(position.right, viewportWidth - width - 8)),
    bottom: Math.max(8, Math.min(position.bottom, viewportHeight - height - 8)),
  };
}

export function freshState() {
  return {version: 1, status: 'idle', cup: 1, startedAt: null, elapsed: 0};
}

export function readState(raw) {
  try {
    const s = JSON.parse(raw);
    if (s?.version !== 1 || !['idle', 'running', 'paused', 'complete'].includes(s.status)
      || !Number.isSafeInteger(s.cup) || s.cup < 1
      || !Number.isFinite(s.elapsed) || s.elapsed < 0 || s.elapsed > DURATION
      || (s.status === 'running' ? !Number.isFinite(s.startedAt) || s.startedAt < 0 : s.startedAt !== null)
      || (s.status === 'paused' && s.elapsed >= DURATION)) return freshState();
    return s;
  } catch { return freshState(); }
}

export function elapsedAt(state, now) {
  return state.elapsed + (state.status === 'running' ? Math.max(0, now - state.startedAt) : 0);
}

// A completed cup stays at rest. Only an unobserved running session catches up
// by full 22-minute intervals; neither refreshes nor resting add cups again.
export function settle(state, now) {
  const elapsed = elapsedAt(state, now);
  if (state.status !== 'running' || elapsed < DURATION) return state;
  return {...state, status: 'complete', startedAt: null, elapsed: DURATION,
    cup: Math.min(Number.MAX_SAFE_INTEGER, state.cup + Math.floor(elapsed / DURATION) - 1)};
}

export function act(state, now) {
  const current = settle(state, now);
  if (current !== state) return current;
  if (state.status === 'running') return {...state, status: 'paused', startedAt: null, elapsed: elapsedAt(state, now)};
  if (state.status === 'paused') return {...state, status: 'running', startedAt: now};
  return {...freshState(), status: 'running', startedAt: now,
    cup: state.status === 'complete' ? Math.min(Number.MAX_SAFE_INTEGER, state.cup + 1) : 1};
}

function mount(root) {
  const find = name => root.querySelector(`[data-coffee-${name}]`);
  const panel = root.querySelector('#coffee-time-panel');
  const toggle = find('toggle');
  const action = find('action');
  let state = freshState();
  let storageAvailable = true;
  let lastStatus;
  let preferences = readPreferences(null);
  try { preferences = readPreferences(localStorage.getItem(PREFERENCES_KEY)); } catch {}
  function savePreferences() {
    try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)); } catch {}
  }
  function position() {
    const box = root.getBoundingClientRect();
    const next = clampPosition(preferences.position || {right: 16, bottom: 20},
      box.width, box.height, window.innerWidth, window.innerHeight);
    root.style.right = `${next.right}px`;
    root.style.bottom = `${next.bottom}px`;
    return next;
  }
  function renderCoffee() {
    const [id, name] = COFFEES.find(([id]) => id === preferences.coffee);
    root.dataset.coffeeKind = id;
    find('kind-button').textContent = name;
    find('kind-button').setAttribute('aria-label', `${name}，点击切换咖啡`);
  }
  function changeCoffee(step) {
    const index = COFFEES.findIndex(([id]) => id === preferences.coffee);
    preferences.coffee = COFFEES[(index + step + COFFEES.length) % COFFEES.length][0];
    renderCoffee();
    savePreferences();
  }
  function load() {
    try { state = readState(localStorage.getItem(STORAGE_KEY)); }
    catch { storageAvailable = false; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { storageAvailable = false; }
  }
  function render() {
    const now = Date.now();
    const current = settle(state, now);
    if (current !== state) { state = current; save(); }
    if (state.status === 'complete' && lastStatus !== 'complete') {
      panel.hidden = false;
      toggle.hidden = true;
      toggle.setAttribute('aria-expanded', 'true');
    }
    lastStatus = state.status;
    const remaining = Math.max(0, DURATION - elapsedAt(state, now));
    const seconds = Math.ceil(remaining / 1000);
    const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    find('clock').textContent = clock;
    find('minutes').textContent = `${Math.ceil(remaining / 60000)}′`;
    find('number').textContent = `${state.cup}°`;
    find('number').setAttribute('aria-label', `第 ${state.cup} 杯`);
    const level = state.status === 'idle' ? 0 : remaining / DURATION;
    find('liquid').setAttribute('y', String(88 - 37 * level));
    find('liquid').setAttribute('height', String(37 * level));
    find('surface').style.opacity = String(level);
    const status = state.status === 'complete' ? '休息一下' : '';
    find('status').hidden = state.status !== 'complete';
    if (find('status').textContent !== status) find('status').textContent = status;
    const actionLabel = {idle: '倒咖啡，开始计时', running: '暂停计时', paused: '继续计时', complete: '再来一杯'}[state.status];
    action.setAttribute('aria-label', actionLabel);
    action.setAttribute('title', actionLabel);
    find('paused').hidden = state.status !== 'paused';
    toggle.setAttribute('aria-label', `${panel.hidden ? '展开' : '收起'}咖啡时间，第 ${state.cup} 杯，${state.status === 'complete' ? status : `剩余 ${clock}${state.status === 'paused' ? '，已暂停' : ''}`}`);
    find('storage').hidden = storageAvailable;
    position();
  }
  function expand(open) {
    panel.hidden = !open;
    toggle.hidden = open;
    toggle.setAttribute('aria-expanded', String(open));
    render();
    (open ? action : toggle).focus();
  }
  load();
  render();
  root.hidden = false;
  renderCoffee();
  position();
  window.addEventListener('resize', position);
  find('kind-button').addEventListener('click', () => changeCoffee(1));
  find('kind-button').addEventListener('keydown', event => {
    if (!event.altKey && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      changeCoffee(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  // Keep taps as clicks; only movement beyond the threshold becomes a drag.
  // Capturing on the original button preserves ordinary click behavior.
  let drag = null;
  let suppressClick = false;
  root.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY,
      origin: position(), moved: false, target: event.target.closest('button') || root};
    drag.target.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    root.classList.add('is-dragging');
    preferences.position = {right: drag.origin.right - dx, bottom: drag.origin.bottom - dy};
    position();
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    suppressClick = drag.moved;
    if (drag.moved) {
      preferences.position = position();
      savePreferences();
    }
    root.classList.remove('is-dragging');
    drag = null;
  }
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('lostpointercapture', endDrag);
  root.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }
  }, true);
  toggle.addEventListener('click', () => expand(panel.hidden));
  find('details').addEventListener('click', () => expand(false));
  root.addEventListener('keydown', event => {
    if (event.altKey && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) {
      event.preventDefault();
      const current = position();
      preferences.position = event.key === 'Home' ? null : {
        right: current.right + (event.key === 'ArrowLeft' ? 10 : event.key === 'ArrowRight' ? -10 : 0),
        bottom: current.bottom + (event.key === 'ArrowUp' ? 10 : event.key === 'ArrowDown' ? -10 : 0),
      };
      const next = position();
      if (preferences.position) preferences.position = next;
      savePreferences();
    }
    if (event.key === 'Escape' && !panel.hidden) { expand(false); toggle.focus(); }
  });
  action.addEventListener('click', () => {
    if (storageAvailable) load();
    state = act(state, Date.now());
    save();
    render();
  });
  function refresh() { if (storageAvailable) load(); render(); }
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) refresh();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  // This only schedules painting. Time always comes from timestamps, including
  // after browser throttling, sleep, navigation and restoration from bfcache.
  window.setInterval(() => { if (!document.hidden && state.status === 'running') render(); }, 250);
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('coffee-time');
  if (root) mount(root);
}
