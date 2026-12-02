export const DURATION = 22 * 60 * 1000;
export const STORAGE_KEY = 'coffee-and-infinity:coffee-time:v1';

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
    find('number').textContent = `第 ${state.cup} 杯`;
    const level = state.status === 'idle' ? 0 : remaining / DURATION;
    find('liquid').setAttribute('y', String(88 - 37 * level));
    find('liquid').setAttribute('height', String(37 * level));
    const status = state.status === 'complete' ? '这杯喝完了，休息一下' : '';
    find('status').hidden = state.status !== 'complete';
    if (find('status').textContent !== status) find('status').textContent = status;
    const actionLabel = {idle: '倒咖啡，开始计时', running: '暂停计时', paused: '继续计时', complete: '再来一杯'}[state.status];
    action.setAttribute('aria-label', actionLabel);
    action.setAttribute('title', actionLabel);
    find('paused').hidden = state.status !== 'paused';
    toggle.setAttribute('aria-label', `${panel.hidden ? '展开' : '收起'}咖啡时间，第 ${state.cup} 杯，${state.status === 'complete' ? status : `剩余 ${clock}${state.status === 'paused' ? '，已暂停' : ''}`}`);
    find('storage').hidden = storageAvailable;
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
  toggle.addEventListener('click', () => expand(panel.hidden));
  find('details').addEventListener('click', () => expand(false));
  root.addEventListener('keydown', event => {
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
