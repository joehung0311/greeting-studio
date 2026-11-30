/* baihua 長輩圖工作室｜Canvas 合成：底圖＋文字
 * 以實際輸出尺寸（例如 1080×1080）繪製，畫面只是縮小顯示，所以存下來的圖不會模糊。 */
window.BH = window.BH || {};
(function () {
  const bgCache = new Map();
  const fontReady = new Map();

  function fontFor(id, size) {
    const f = BH.find(BH.FONTS, id) || BH.FONTS[0];
    return f.css.replace('{s}', Math.round(size));
  }
  async function ensureFont(id, text) {
    const f = BH.find(BH.FONTS, id) || BH.FONTS[0];
    if (!document.fonts || !document.fonts.load) return;
    const key = f.id + '|' + text;
    if (fontReady.get(key)) return;
    try {
      await Promise.race([document.fonts.load(f.load, text || '祝福'), new Promise(r => setTimeout(r, 2500))]);
      fontReady.set(key, true);
    } catch (e) { /* 字型載入失敗時，改用系統字型 */ }
  }

  function backgroundCanvas(cfg, w, h) {
    const key = [cfg.tpl, cfg.color, w, h, cfg.photoKey || ''].join('|');
    if (bgCache.has(key)) return bgCache.get(key);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (cfg.tpl === 'photo' && cfg.photo) drawCover(ctx, cfg.photo, w, h);
    else BH.drawTemplate(ctx, cfg.tpl === 'photo' ? 'plain' : cfg.tpl, w, h, { color: cfg.color });
    if (bgCache.size > 24) bgCache.delete(bgCache.keys().next().value);
    bgCache.set(key, c);
    return c;
  }
  function drawCover(ctx, img, w, h) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const k = Math.max(w / iw, h / ih);
    const dw = iw * k, dh = ih * k;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  /* 斷行（V1.2.2）：先依標點分段；英文、韓文以「詞」為單位不從中間切；中日文逐字；
   * 行首避開標點與日文小假名；同樣行數下讓各行接近等長，避免最後一行只剩一兩個字 */
  const NO_START = '，。！？、；：」』）)…,.!?;:ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ～~';
  function wrapOnce(ctx, text, maxW) {
    const out = [];
    String(text).split('\n').forEach(para => {
      para = para.trim();
      if (!para) { out.push(''); return; }
      if (ctx.measureText(para).width <= maxW) { out.push(para); return; }
      const segs = para.match(/[^，、！？。；,!?]+[，、！？。；,!?]*\s*/g) || [para];
      let line = '';
      segs.forEach(seg => {
        if (ctx.measureText((line + seg).trimEnd()).width <= maxW) { line += seg; return; }
        if (line) { out.push(line.trimEnd()); line = ''; }
        if (ctx.measureText(seg.trimEnd()).width <= maxW) { line = seg; return; }
        const tokens = seg.match(/[A-Za-z0-9'’\-\u00C0-\u024F\u0300-\u036F]+[.,!?]*\s*|[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]+[.,!?]*\s*|\s+|./gu) || [];
        tokens.forEach(tk => {
          if (ctx.measureText((line + tk).trimEnd()).width <= maxW || !line.trim() || NO_START.includes(tk[0])) line += tk;
          else { out.push(line.trimEnd()); line = tk.trimStart(); }
        });
      });
      if (line.trim()) out.push(line.trimEnd());
    });
    return out;
  }
  function wrap(ctx, text, maxW) {
    const base = wrapOnce(ctx, text, maxW);
    if (base.filter(Boolean).length < 2) return base;
    let lo = maxW * 0.45, hi = maxW, best = base;
    for (let k = 0; k < 9; k++) {
      const mid = (lo + hi) / 2, t = wrapOnce(ctx, text, mid);
      if (t.length <= base.length) { best = t; hi = mid; } else lo = mid;
    }
    return best;
  }
  BH.wrapText = wrap;
  function luminance(color) {
    try { const [r, g, b] = BH.hexToRgb(color); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
    catch (e) { return 1; }
  }

  /* cfg: { tpl, color, ratio, photo, photoKey, text, sign, font, size(%), ink, pos, nudge, shade } */
  BH.renderCard = async function (canvas, cfg) {
    const ratio = BH.find(BH.RATIOS, cfg.ratio) || BH.RATIOS[0];
    const w = ratio.w, h = ratio.h, s = Math.min(w, h);
    const text = (cfg.text || '').trim();
    const sign = (cfg.sign || '').trim();
    if (text || sign) await ensureFont(cfg.font, text + sign);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(backgroundCanvas(cfg, w, h), 0, 0);
    if (!text && !sign) return canvas;

    const tplInfo = BH.find(BH.TEMPLATES, cfg.tpl) || {};
    let pos = cfg.pos && cfg.pos !== 'auto' ? cfg.pos : (tplInfo.pos || 'top');
    const ink = cfg.ink || tplInfo.ink || '#FFFFFF';
    const gold = cfg.font === 'gold';
    let size = s * 0.088 * ((cfg.size || 100) / 100);
    const maxW = w * 0.86;
    let lines;
    for (let i = 0; i < 12; i++) {
      ctx.font = fontFor(cfg.font, size);
      lines = wrap(ctx, text, maxW);
      const widest = Math.max(...lines.map(l => ctx.measureText(l).width), 0);
      if ((lines.length <= 4 && widest <= maxW * 1.02) || size < s * 0.035) break;
      size *= 0.9;
    }
    const lh = size * 1.32;
    const signSize = Math.max(size * 0.5, s * 0.032);
    const blockH = (text ? lines.length * lh : 0) + (sign ? signSize * 1.6 : 0);
    const margin = h * 0.07;
    let cy;
    if (pos === 'top') cy = margin + blockH / 2;
    else if (pos === 'bottom') cy = h - margin - blockH / 2;
    else cy = h / 2;
    cy += (cfg.nudge || 0) * h * 0.02;
    cy = Math.min(Math.max(cy, blockH / 2 + h * 0.02), h - blockH / 2 - h * 0.02);
    const top = cy - blockH / 2;

    const light = luminance(gold ? '#FFD54F' : ink) > 0.6;
    if (cfg.shade) {
      const g = ctx.createLinearGradient(0, top - size, 0, top + blockH + size);
      const c = light ? '0,0,0' : '255,255,255';
      g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.25, `rgba(${c},.38)`); g.addColorStop(0.75, `rgba(${c},.38)`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, top - size, w, blockH + size * 2);
    }

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const drawLine = (str, x, y, fs, isSign) => {
      ctx.font = fontFor(cfg.font, fs);
      if (gold && !isSign) {
        for (let d = 5; d >= 1; d--) {
          ctx.fillStyle = '#6B3B00'; ctx.fillText(str, x + d * fs * 0.012, y + d * fs * 0.014);
        }
        ctx.lineWidth = fs * 0.1; ctx.strokeStyle = '#5A3000'; ctx.strokeText(str, x, y);
        const g = ctx.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
        g.addColorStop(0, '#FFF8D2'); g.addColorStop(0.45, '#FFD54F'); g.addColorStop(0.55, '#D9971A'); g.addColorStop(1, '#FFE89A');
        ctx.fillStyle = g; ctx.fillText(str, x, y);
        return;
      }
      ctx.save();
      ctx.shadowColor = light ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.6)';
      ctx.shadowBlur = fs * 0.12; ctx.shadowOffsetY = fs * 0.04;
      ctx.lineWidth = fs * (isSign ? 0.14 : 0.16);
      ctx.strokeStyle = light ? 'rgba(40,25,15,.85)' : 'rgba(255,255,255,.95)';
      ctx.strokeText(str, x, y);
      ctx.restore();
      ctx.fillStyle = isSign && gold ? '#FFE08A' : ink;
      ctx.fillText(str, x, y);
    };
    let y = top + lh / 2;
    if (text) lines.forEach(l => { if (l) drawLine(l, w / 2, y, size, false); y += lh; });
    if (sign) drawLine(sign, w / 2, top + (text ? lines.length * lh : 0) + signSize * 0.8, signSize, true);
    return canvas;
  };

  BH.clearBgCache = () => bgCache.clear();

  BH.canvasToBlob = (canvas, type, quality) => new Promise((resolve, reject) => {
    try {
      if (canvas.toBlob) canvas.toBlob(b => (b ? resolve(b) : reject(new Error('blob'))), type, quality);
      else {
        const url = canvas.toDataURL(type, quality);
        fetch(url).then(r => r.blob()).then(resolve, reject);
      }
    } catch (e) { reject(e); }
  });

  /* 載入使用者照片：在裝置上縮到最長邊 2048px，不上傳到任何地方 */
  BH.loadImageFile = file => new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type || 'image/')) { reject(new Error('type')); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 2048, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      BH.canvasToBlob(c, 'image/jpeg', 0.9).then(resolve, reject);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
    img.src = url;
  });
  BH.blobToImage = blob => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
    img.src = url;
  });
})();
/* 底圖名稱（模板或圖片底圖） */
BH.tplLabel = id => {
  if (!id) return '';
  if (id.startsWith('img:')) { const a = BH.BGI && BH.BGI.get(id.slice(4)); return a ? a.title : '圖片底圖'; }
  if (id === 'photo') return '我的照片';
  const t = BH.find(BH.TEMPLATES, id); return t ? t.label : id;
};
