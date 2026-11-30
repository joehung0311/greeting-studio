/* 日日好圖｜離線快取（Service Worker）
 * 更新網站時，請把 VERSION 改成新的版本號，使用者下次開啟就會拿到新檔案。 */
const VERSION = 'v1.2.4-beta.1';
const CORE = `rrht-core-${VERSION}`;
const FONTS = 'rrht-fonts';
const LOCAL = 'rrht-local-v1'; /* 內建字型切片與底圖大圖：用到才存，之後離線可用 */
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/fonts.css', 'js/backgrounds.js', 'assets/backgrounds/backgrounds.json',
  'js/data.js', 'js/store.js', 'js/templates.js', 'js/render.js', 'js/prompt.js', 'js/editor.js', 'js/quick.js', 'js/app.js', 'js/pwa.js',
  'js/greetings/core.js', 'js/greetings/greetings-zh.js', 'js/greetings/greetings-taigi.js',
  'js/greetings/greetings-en.js', 'js/greetings/greetings-ja.js', 'js/greetings/greetings-ko.js', 'js/greetings/greetings-bilingual.js',
  'assets/cover.webp', 'assets/cover.png', 'assets/icons/icon-32.png', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png',
  'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png',
  /* 底圖縮圖（約 0.3 MB）：選單離線也看得到 */
  'assets/backgrounds/thumb/flower-rose-01.webp',
  'assets/backgrounds/thumb/flower-lotus-01.webp',
  'assets/backgrounds/thumb/flower-sunflower-01.webp',
  'assets/backgrounds/thumb/flower-sakura-01.webp',
  'assets/backgrounds/thumb/taiwan-alishan-01.webp',
  'assets/backgrounds/thumb/taiwan-sunrise-01.webp',
  'assets/backgrounds/thumb/taiwan-ricefield-01.webp',
  'assets/backgrounds/thumb/taiwan-trail-01.webp',
  'assets/backgrounds/thumb/festival-cny-01.webp',
  'assets/backgrounds/thumb/festival-midautumn-01.webp',
  'assets/backgrounds/thumb/festival-dragonboat-01.webp',
  'assets/backgrounds/thumb/festival-mother-01.webp',
  'assets/backgrounds/thumb/festival-chongyang-01.webp',
  'assets/backgrounds/thumb/festival-xmas-01.webp',
  'assets/backgrounds/thumb/ink-landscape-01.webp',
  'assets/backgrounds/thumb/ink-bamboo-01.webp',
  'assets/backgrounds/thumb/ink-plum-01.webp',
  'assets/backgrounds/thumb/life-tea-01.webp',
  'assets/backgrounds/thumb/life-coffee-01.webp',
  'assets/backgrounds/thumb/life-window-01.webp',
  'assets/backgrounds/thumb/taiwan-starry-01.webp',
  'assets/backgrounds/thumb/ink-moonboat-01.webp',
  'assets/backgrounds/thumb/life-picnic-01.webp',
  'assets/backgrounds/thumb/taiwan-bikepath-01.webp',
  'assets/backgrounds/thumb/taiwan-maple-01.webp',
  'assets/backgrounds/thumb/lucky-ruyi-01.webp',
  'assets/backgrounds/thumb/lucky-koi-01.webp',
  'assets/backgrounds/thumb/flower-peony-01.webp',
  'assets/backgrounds/thumb/cute-cat-01.webp',
  'assets/backgrounds/thumb/cute-dog-01.webp',
  'assets/backgrounds/thumb/cute-sparrow-01.webp',
  'assets/backgrounds/thumb/festival-skylantern-01.webp',
  'assets/backgrounds/thumb/festival-tangyuan-01.webp',
  'assets/backgrounds/thumb/festival-qingming-01.webp',
  'assets/backgrounds/thumb/festival-valentine-01.webp',
  'assets/backgrounds/thumb/festival-father-01.webp',
  'assets/backgrounds/thumb/festival-birthday-01.webp',
  'assets/backgrounds/thumb/flower-hydrangea-01.webp',
  'assets/backgrounds/thumb/life-umbrella-01.webp',
  'assets/backgrounds/thumb/flower-orchid-01.webp'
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

  /* 內建字型、底圖大圖：用到才下載，存起來以後離線可用（檔名不變，版本更新時不重新下載） */
  if (url.pathname.includes('/fonts/') || url.pathname.includes('/assets/backgrounds/full/')) {
    e.respondWith(caches.open(LOCAL).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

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
