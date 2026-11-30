/* 日日好圖｜圖片底圖（V1.2.3）
 * 原創 AI 生成底圖（Vol.01、Vol.02 共 40 張），已轉成 WebP：大圖 1440、縮圖 320。
 * 只載入授權已確認（ai_generated_authorized／owned／licensed）且通過驗收（approved）的素材。
 * 排版規則依 ASSETS.md：以主角為中心填滿裁切 → 文字放在安全區；
 * 安全區被裁掉一半以上（多半是 16:9）→ 整張圖放一側，另一側用同色系色帶放字。 */
window.BH = window.BH || {};
(function () {
  const BASE = 'assets/backgrounds/';
  const OK_LICENSE = ['ai_generated_authorized', 'owned', 'licensed'];
  const CATS = [
    { id: 'flower', label: '真實花卉', icon: '🌷' }, { id: 'taiwan', label: '臺灣風景', icon: '🏞️' },
    { id: 'festival', label: '節慶', icon: '🏮' }, { id: 'ink', label: '水墨藝術', icon: '🖌️' },
    { id: 'life', label: '生活療癒', icon: '☕' }, { id: 'lucky', label: '傳統吉祥', icon: '🧧' },
    { id: 'cute', label: '可愛插畫', icon: '🐱' }
  ];
  let list = [], byId = {};
  const imgCache = new Map();

  const ready = fetch(BASE + 'backgrounds.json')
    .then(r => (r.ok ? r.json() : { assets: [] }))
    .then(d => {
      list = (d.assets || []).filter(a => a.review === 'approved' && a.license && OK_LICENSE.includes(a.license.status));
      byId = Object.fromEntries(list.map(a => [a.id, a]));
      return list;
    })
    .catch(() => []);

  function image(id) {
    if (imgCache.has(id)) return imgCache.get(id);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => { imgCache.delete(id); reject(new Error('load ' + id)); };
      img.src = BASE + 'full/' + id + '.webp';
    });
    imgCache.set(id, p);
    if (imgCache.size > 10) imgCache.delete(imgCache.keys().next().value);
    return p;
  }

  function cropWindow(focal, W, H) {
    const r = W / H, cw = r >= 1 ? 1 : r, ch = r >= 1 ? 1 / r : 1;
    return { x: Math.min(Math.max(focal.x - cw / 2, 0), 1 - cw), y: Math.min(Math.max(focal.y - ch / 2, 0), 1 - ch), w: cw, h: ch };
  }
  /* 回傳：mode safe／split、裁切窗、可放字的框（輸出像素） */
  function plan(a, W, H) {
    const win = cropWindow(a.focal, W, H);
    let best = null;
    for (const s of a.safe) {
      const x1 = Math.max(s.x, win.x), y1 = Math.max(s.y, win.y);
      const x2 = Math.min(s.x + s.w, win.x + win.w), y2 = Math.min(s.y + s.h, win.y + win.h);
      const iw = Math.max(0, x2 - x1), ih = Math.max(0, y2 - y1);
      const kept = (iw * ih) / (s.w * s.h);
      const box = { x: (x1 - win.x) / win.w * W, y: (y1 - win.y) / win.h * H, w: iw / win.w * W, h: ih / win.h * H };
      if (!best || kept > best.kept) best = { kept, box, pos: s.pos };
    }
    if (best && best.kept >= 0.5 && best.box.h >= H * 0.14) return { mode: 'safe', win, ...best };
    const side = Math.min(W, H);
    if (W >= H) {
      const imgRight = a.focal.x >= 0.5;
      return { mode: 'split', kept: best ? best.kept : 0, img: { x: imgRight ? W - side : 0, y: 0, s: side },
        box: { x: imgRight ? W * 0.03 : side + W * 0.02, y: H * 0.08, w: W - side - W * 0.05, h: H * 0.84 }, pos: 'middle' };
    }
    const imgTop = best && best.pos === 'bottom';
    return { mode: 'split', kept: best ? best.kept : 0, img: { x: 0, y: imgTop ? 0 : H - side, s: side },
      box: { x: W * 0.06, y: imgTop ? side : H * 0.02, w: W * 0.88, h: H - side - H * 0.02 }, pos: imgTop ? 'top' : 'bottom' };
  }
  const meanCache = {};
  function panelColor(img, a) {
    if (meanCache[a.id]) return meanCache[a.id];
    const s = a.safe[0], c = document.createElement('canvas'); c.width = c.height = 12;
    const g = c.getContext('2d'), N = img.naturalWidth;
    g.drawImage(img, s.x * N, s.y * N, s.w * N, s.h * N, 0, 0, 12, 12);
    const d = g.getImageData(0, 0, 12, 12).data; let r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4;
    return (meanCache[a.id] = [r / n | 0, gg / n | 0, b / n | 0]);
  }
  function drawBg(ctx, img, a, W, H, p) {
    const N = img.naturalWidth;
    if (p.mode === 'safe') { const w = p.win; ctx.drawImage(img, w.x * N, w.y * N, w.w * N, w.h * N, 0, 0, W, H); return; }
    const [r, g, b] = panelColor(img, a), col = `rgb(${r},${g},${b})`, clear = `rgba(${r},${g},${b},0)`;
    ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
    const { x, y, s } = p.img;
    ctx.drawImage(img, 0, 0, N, N, x, y, s, s);
    const f = s * 0.12;
    if (W >= H) {
      const edge = x === 0 ? s : x, x0 = x === 0 ? edge - f : edge;
      const gr = ctx.createLinearGradient(x0, 0, x0 + f, 0);
      gr.addColorStop(0, x === 0 ? clear : col); gr.addColorStop(1, x === 0 ? col : clear);
      ctx.fillStyle = gr; ctx.fillRect(x0, 0, f, H);
    } else {
      const edge = y === 0 ? s : y, y0 = y === 0 ? edge - f : edge;
      const gr = ctx.createLinearGradient(0, y0, 0, y0 + f);
      gr.addColorStop(0, y === 0 ? clear : col); gr.addColorStop(1, y === 0 ? col : clear);
      ctx.fillStyle = gr; ctx.fillRect(0, y0, W, f);
    }
  }

  BH.BGI = {
    ready, CATS, image, plan, drawBg,
    list: () => list,
    get: id => byId[id] || null,
    thumb: id => BASE + 'thumb/' + id + '.webp',
    byCat: cat => list.filter(a => a.category === cat),
    /* 主題相符的圖片：主題排第一的優先 */
    forTheme: theme => list.filter(a => a.themes.includes(theme)).sort((x, y) => x.themes.indexOf(theme) - y.themes.indexOf(theme))
  };
})();
