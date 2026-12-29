/* 小说阅读器离线缓存：只缓存 /reader/ 这一个页面，不影响网站其他页面。
   联网打开时先用缓存（打开快），同时在后台下载新版存入缓存，下次打开生效。
   断网打开时直接用缓存。 */
const CACHE = 'coffee-reader-v1';
const DIR = new URL('./', self.location.href).pathname;        /* /coffee-and-infinity/reader/ */
const INDEX = new URL('./index.html', self.location.href).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll([DIR, INDEX]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  /* 只管阅读器页面本身，其他请求一律放行、不缓存 */
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname !== DIR && url.pathname !== INDEX) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = (await cache.match(DIR)) || (await cache.match(INDEX));
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            cache.put(DIR, response.clone());
            cache.put(INDEX, response.clone());
          }
          return response;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network); /* 后台更新，下次打开生效 */
        return cached;
      }
      const fresh = await network;
      if (fresh) return fresh;
      throw new Error('offline and no cache');
    })
  );
});
