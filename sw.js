/* 日日好圖｜離線快取（Service Worker）
 * 更新網站時，請把 VERSION 改成新的版本號，使用者下次開啟就會拿到新檔案。 */
const VERSION = 'v1.1.0';
const CORE = `rrht-core-${VERSION}`;
const FONTS = 'rrht-fonts';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/data.js', 'js/store.js', 'js/templates.js', 'js/render.js', 'js/prompt.js', 'js/editor.js', 'js/app.js', 'js/pwa.js',
  'js/greetings/core.js', 'js/greetings/greetings-zh.js', 'js/greetings/greetings-taigi.js', 'js/greetings/greetings-kinmen.js',
  'js/greetings/greetings-en.js', 'js/greetings/greetings-ja.js', 'js/greetings/greetings-ko.js', 'js/greetings/greetings-bilingual.js',
  'assets/cover.webp', 'assets/cover.png', 'assets/icons/icon-32.png', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png',
  'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rrht-core-') && k !== CORE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* Google 字型：先用快取，背景更新 */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;

  /* 頁面：先上網拿最新，沒網路就用快取 */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      caches.open(CORE).then(c => c.put('index.html', res.clone()));
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }

  /* 其他檔案：先用快取（秒開），同時在背景更新 */
  e.respondWith(caches.open(CORE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
