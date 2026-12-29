/* 小说阅读器的离线缓存脚本。和阅读器的 HTML 放在同一个文件夹，文件名不要改。
   只缓存阅读器这一个页面，不影响网站的其他页面。书籍和进度不经过这里。 */
const CACHE = 'novel-reader-pdf-page-v2';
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
  e.waitUntil(refresh().then(res => { if (!res.ok) throw new Error('页面缓存失败'); }));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('novel-reader-pdf-page-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// 先用缓存立即打开，同时在后台更新，新版本下次打开时生效
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || new URL(e.request.url).pathname !== PATH) return;
  const latest = refresh();
  e.waitUntil(latest.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(PAGE)).then(hit => hit || latest));
});
