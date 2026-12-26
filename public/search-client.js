const root = document.querySelector('[data-search-page]');
const form = root.querySelector('form');
const input = form.elements.namedItem('q');
const category = form.elements.namedItem('category');
const list = root.querySelector('.entry-list');
const count = document.getElementById('result-count');
const empty = document.getElementById('no-results');
const pager = root.querySelector('[data-pagination]');
const size = Number(list.dataset.pageSize);
const site = new URL('../', form.action);
let worker, request = 0, initial, active;

function showExercises(row, card, query) {
  const nav = row.querySelector('[data-algebra-matches]');
  for (const exercise of card.exercises) {
    const link = document.createElement('a');
    link.href = new URL(exercise.url.slice(1), site);
    link.textContent = exercise.key + ' · PDF ' + exercise.page + (exercise.note === '—' ? '' : ' · ' + exercise.note);
    nav.append(link);
  }
  const more = document.createElement('a');
  const url = new URL(row.querySelector('h2 a').href);
  url.searchParams.set('exercise', query);
  more.href = url.href;
  more.textContent = '在目录中查看 ' + card.total + ' 道匹配题';
  nav.append(more);
  nav.hidden = false;
}

function resultURL(page) {
  const url = new URL(form.action);
  if (active.query) url.searchParams.set('q', active.query);
  if (active.category) url.searchParams.set('category', active.category);
  if (page > 1) url.searchParams.set('page', page);
  return url;
}

function failed() {
  worker?.terminate();
  worker = null;
  if (!active) return;
  count.textContent = '搜索索引加载失败，请检查网络后重新搜索。';
  root.setAttribute('aria-busy', 'false');
}

function display({data}) {
  if (data.id !== request) return;
  if (data.error) return failed();
  // Only the build's React-rendered cards are parsed. Query text is never HTML.
  list.innerHTML = data.cards.map(card => card.html).join('');
  data.cards.forEach((card, i) => {
    if (card.total) showExercises(list.querySelectorAll('[data-entry]')[i], card, active.query);
  });
  list.hidden = data.count === 0;
  root.dispatchEvent(new Event('search-results-change'));
  empty.hidden = !list.hidden;
  count.textContent = data.count + ' 份公开资料' + (active.query ? ' · 搜索：' + active.query : '');
  pager.hidden = data.pages < 2;
  pager.querySelector('[aria-current]').textContent = '第 ' + data.page + ' / ' + data.pages + ' 页';
  for (const [rel, page] of [['prev', data.page-1], ['next', data.page+1]]) {
    const link = pager.querySelector('[rel=' + rel + ']');
    link.hidden = page < 1 || page > data.pages;
    if (link.hidden) link.removeAttribute('href');
    else link.href = resultURL(page);
  }
  if (active.page !== data.page) history.replaceState(null, '', resultURL(data.page));
  root.setAttribute('aria-busy', 'false');
}

function update() {
  const params = new URLSearchParams(location.search);
  input.value = (params.get('q') || '').slice(0, 200);
  category.value = params.get('category') || '';
  request++;
  if (!input.value.trim() && !category.value) {
    active = null;
    if (initial) {
      list.innerHTML = initial.list;
      list.hidden = false;
      root.dispatchEvent(new Event('search-results-change'));
      count.textContent = initial.count;
      pager.innerHTML = initial.pager;
      pager.hidden = initial.hidden;
      empty.hidden = true;
    }
    root.setAttribute('aria-busy', 'false');
    return;
  }
  initial ??= {list:list.innerHTML, count:count.textContent, pager:pager.innerHTML, hidden:pager.hidden};
  active = {id:request, query:input.value, category:category.value, page:Number(params.get('page') || 1), size};
  count.textContent = '正在搜索…';
  root.setAttribute('aria-busy', 'true');
  list.hidden = pager.hidden = empty.hidden = true;
  try {
    if (!worker) {
      worker = new Worker(new URL('./search-worker.js', import.meta.url), {type:'module'});
      worker.onmessage = display;
      worker.onerror = failed;
    }
    worker.postMessage(active);
  } catch { failed(); }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!input.value.trim() && !category.value) {
    location.assign(form.action);
    return;
  }
  const url = new URL(form.action);
  if (input.value.trim()) url.searchParams.set('q', input.value);
  if (category.value) url.searchParams.set('category', category.value);
  history.pushState(null, '', url);
  update();
});

pager.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!active || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  update();
  count.tabIndex = -1;
  count.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
});
window.addEventListener('popstate', update);
update();
