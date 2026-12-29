/* 小说阅读器的离线缓存脚本。和阅读器的 HTML 放在同一个文件夹，文件名不要改。
   只缓存阅读器这一个页面，不影响网站的其他页面。书籍和进度不经过这里。 */
const CACHE = 'novel-reader-pdf-page-v1';
const ASSETS = ['pdf.min.mjs', 'pdf.worker.min.mjs', 'icon-180.png', 'icon-192.png'];
const PAGE = self.registration.scope;           // 阅读器页面的网址
const PATH = new URL(PAGE).pathname;

// 从网络取最新的页面并存入缓存
async function refresh() {
  const res = await fetch(PAGE, { cache: 'no-cache' });
  if (res.ok && !res.redirected) await (await caches.open(CACHE)).put(PAGE, res.clone());
  return res;
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const res = await refresh(); if (!res.ok) throw new Error('页面缓存失败');
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map(a => c.add(new URL(a, PAGE).href).catch(() => {})));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('novel-reader-pdf-page-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// 先用缓存立即打开，同时在后台更新，新版本下次打开时生效
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'GET' && url.pathname.startsWith(PATH) && ASSETS.some(a => url.pathname === PATH + a)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (e.request.mode !== 'navigate' || url.pathname !== PATH) return;
  const latest = refresh();
  e.waitUntil(latest.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(PAGE)).then(hit => hit || latest));
});
