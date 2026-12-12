// 앱 화면 파일만 기기에 보관해 통신이 없어도 열리게 한다. 도면·사진은 IndexedDB 에 있고, 서버 요청(POST)은 건드리지 않는다.
const CACHE = 'site-photo-v7';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  const path = u.pathname.replace(/^.*\//, '') || './';
  if (e.request.method !== 'GET' || u.origin !== location.origin || !SHELL.includes(path)) return;   // 앱 화면 파일만
  // 보관본을 먼저 보여 주고, 연결되면 새 판으로 바꿔 둔다
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
