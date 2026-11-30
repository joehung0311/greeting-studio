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
    const jobs = [document.fonts.load(f.load, text || '祝福')];
    if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(text)) jobs.push(document.fonts.load('900 40px "RR Noto Sans KR"', text));
    if (/[\uD840-\uD87F]/.test(text)) jobs.push(document.fonts.load('900 40px "RR Chiron GoRound TC"', text));
    try {
      await Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 2500))]);
      fontReady.set(key, true);
    } catch (e) { /* 字型載入失敗時，改用系統字型 */ }
  }
  BH.ensureFont = ensureFont;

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

  /* 直排：只適用中文、台語漢字、日文；含英文字母或韓文、或太長時不適用（會明確提示，不偷改設定） */
  const VERT = { '，': '︐', '。': '︒', '、': '︑', '！': '︕', '？': '︖', '：': '︓', '；': '︔', '「': '﹁', '」': '﹂', '『': '﹃', '』': '﹄', '（': '︵', '）': '︶', '…': '︙', '～': '︴', '—': '︱', '-': '︱', '!': '︕', '?': '︖', ',': '︐' };
  const VPUNCT = '︐︒︑︕︖︓︔﹂﹄︶︙';
  BH.verticalCheck = function (text, lang) {
    const t = String(text || '').replace(/\s+/g, '');
    if (!t) return { ok: true };
    if (['en', 'ko', 'zhen'].includes(lang) || /[A-Za-z]{2,}/.test(t)) return { ok: false, why: '這句有英文或韓文，直排會很難讀' };
    if (/[가-힯]/.test(t)) return { ok: false, why: '這句有韓文，直排會很難讀' };
    if ([...t].length > 40) return { ok: false, why: '句子超過 40 個字，直排會太擠' };
    return { ok: true };
  };

  /* 文字要放的框：custom＝拖曳位置；圖片底圖＋自動＝安全區或分欄色帶；其他沿用上／中／下 */
  function textBox(cfg, w, h, plan, vertical) {
    if (cfg.pos === 'custom' && typeof cfg.cx === 'number') {
      const bw = vertical ? w * 0.5 : w * 0.86, bh = vertical ? h * 0.8 : h * 0.46;
      const x = Math.min(Math.max(cfg.cx * w - bw / 2, w * 0.02), w * 0.98 - bw);
      const y = Math.min(Math.max(cfg.cy * h - bh / 2, h * 0.02), h * 0.98 - bh);
      return { x, y, w: bw, h: bh, pos: 'middle' };
    }
    if (plan && (cfg.pos === 'auto' || !cfg.pos || plan.mode === 'split')) {
      const b = plan.box;
      if (cfg._wide && plan.mode === 'safe') return { x: w * 0.07, y: b.y, w: w * 0.86, h: b.h, pos: plan.pos === 'center' ? 'middle' : plan.pos, safe: true };
      return { x: b.x, y: b.y, w: b.w, h: b.h, pos: plan.mode === 'split' ? (cfg.pos && cfg.pos !== 'auto' ? cfg.pos : 'middle') : (plan.pos === 'center' ? 'middle' : plan.pos), safe: true };
    }
    const tplInfo = BH.find(BH.TEMPLATES, cfg.tpl) || {};
    const pos = cfg.pos && cfg.pos !== 'auto' ? cfg.pos : (tplInfo.pos || 'top');
    return { x: w * 0.07, y: h * 0.07, w: w * 0.86, h: h * 0.86, pos };
  }

  /* cfg: { tpl, color, ratio, photo, photoKey, text, sign, font, size(%), ink, pos, cx, cy, nudge, shade, stroke, shadow, vertical, lang } */
  BH.renderCard = async function (canvas, cfg) {
    const ratio = BH.find(BH.RATIOS, cfg.ratio) || BH.RATIOS[0];
    const w = ratio.w, h = ratio.h, s = Math.min(w, h);
    const text = (cfg.text || '').trim();
    const sign = (cfg.sign || '').trim();
    let asset = null, img = null, plan = null;
    if (cfg.tpl && cfg.tpl.startsWith('img:') && BH.BGI) {
      await BH.BGI.ready;
      asset = BH.BGI.get(cfg.tpl.slice(4));
      if (asset) { try { img = await BH.BGI.image(asset.id); } catch (e) { img = null; } }
      if (img) plan = BH.BGI.plan(asset, w, h);
    }
    if (text || sign) await ensureFont(cfg.font, text + sign);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (img) BH.BGI.drawBg(ctx, img, asset, w, h, plan);
    else ctx.drawImage(backgroundCanvas(asset || !(cfg.tpl || '').startsWith('img:') ? cfg : { ...cfg, tpl: 'plain' }, w, h), 0, 0);
    if (!text && !sign) return canvas;

    const st = BH.find(BH.FONTS, cfg.font) || BH.FONTS[0];
    const tplInfo = BH.find(BH.TEMPLATES, cfg.tpl) || {};
    const gold = st.fill === 'gold';
    const ink = st.fill === 'white' ? '#FFFFFF' : (cfg.ink || (asset && asset.ink) || tplInfo.ink || '#FFFFFF');
    const vCheck = BH.verticalCheck(text, cfg.lang);
    const vertical = !!cfg.vertical && vCheck.ok && !!text;
    const box = textBox(cfg, w, h, plan, vertical);
    /* 直排需要比較高的空間：安全區太矮時往下（或往上）延伸到畫面高度的 42% */
    if (vertical && box.safe && plan && plan.mode === 'safe' && box.h < h * 0.42) {
      const nh = h * 0.42;
      if (box.pos === 'bottom') box.y = Math.max(0, box.y + box.h - nh);
      box.h = nh;
    }
    const light = luminance(gold ? '#FFD54F' : ink) > 0.6;
    const strokeMode = cfg.stroke === 'off' ? 'none' : (st.stroke === 'none' && cfg.stroke !== 'thick') ? 'none' : (st.stroke === 'dark' ? 'dark' : 'auto');
    const strokeW = (cfg.stroke === 'thick' ? 0.24 : st.fill === 'white' ? 0.22 : 0.16);
    const shadowMode = cfg.shadow === 'off' ? 'none' : st.shadow;
    const scale = (cfg.size || 100) / 100;

    /* 排版：橫排或直排，字太多就縮小 */
    let size = s * 0.088 * scale, lines = [], cols = [], blockW = 0, blockH = 0;
    const maxW = box.w * (box.safe ? 0.92 : 1), maxH = box.h * 0.92;
    const signSizeOf = sz => Math.max(sz * 0.5, s * 0.032);
    for (let i = 0; i < 30; i++) {
      ctx.font = fontFor(cfg.font, size);
      const signH = sign ? signSizeOf(size) * 1.6 : 0;
      if (vertical) {
        const per = Math.max(1, Math.floor((maxH - signH) / (size * 1.06)));
        cols = [];
        text.split('\n').forEach(para => {
          const chars = [...para.replace(/\s+/g, '')].map(c => VERT[c] || c);
          /* 先依標點切成短句，一句盡量放在同一行；太長的句子才拆開。標點不放在行首 */
          const phrases = []; let cur = [];
          chars.forEach(ch => { cur.push(ch); if (VPUNCT.includes(ch)) { phrases.push(cur); cur = []; } });
          if (cur.length) phrases.push(cur);
          let col = [];
          phrases.forEach(ph => {
            if (col.length && col.length + ph.length > per) { cols.push(col); col = []; }
            ph.forEach(ch => {
              if (col.length >= per && !VPUNCT.includes(ch)) { cols.push(col); col = []; }
              col.push(ch);
            });
          });
          if (col.length) cols.push(col);
        });
        blockW = cols.length * size * 1.25;
        blockH = Math.max(...cols.map(c => c.length), 1) * size * 1.06 + signH;
        blockW = Math.max(blockW, sign ? ctx.measureText(sign).width * 0.5 : 0);
        if (blockW <= maxW && blockH <= maxH * 1.02) break;
      } else {
        lines = text ? wrap(ctx, text, maxW) : [];
        const widest = Math.max(...lines.map(l => ctx.measureText(l).width), 0);
        blockW = widest; blockH = lines.length * size * 1.32 + signH;
        if (lines.length <= 4 && widest <= maxW * 1.02 && blockH <= maxH * 1.02) break;
      }
      if (size < s * 0.035) break;
      size *= 0.93;
    }
    /* 安全區太窄、字被縮得太小（短邊 5% 以下）時，橫向放寬到畫面寬度的 86%，高度仍留在安全區 */
    if (!vertical && !cfg._wide && box.safe && plan && plan.mode === 'safe' && size < s * 0.05 && box.w < w * 0.86) {
      box.x = w * 0.07; box.w = w * 0.86;
      return BH.renderCard(canvas, { ...cfg, _wide: true });
    }
    const lh = size * 1.32, signSize = signSizeOf(size);
    let top;
    if (box.pos === 'top') top = box.y + Math.min(box.h * (box.safe ? 0.06 : 0), Math.max(0, (box.h - blockH) / 2));
    else if (box.pos === 'bottom') top = box.y + box.h - blockH - (box.safe ? Math.min(box.h * 0.06, Math.max(0, (box.h - blockH) / 2)) : 0);
    else top = box.y + (box.h - blockH) / 2;
    if (cfg.pos !== 'custom') top += (cfg.nudge || 0) * h * 0.02;
    top = Math.min(Math.max(top, h * 0.02), h - blockH - h * 0.02);
    const cx = box.x + box.w / 2;

    if (cfg.shade || st.band) {
      const c = light ? '0,0,0' : '255,255,255';
      if (st.band) {
        const pad = size * 0.45, bw = Math.min(w * 0.96, blockW + pad * 2), bh = blockH + pad * 1.2;
        const bx = cx - bw / 2, by = top - pad * 0.6, r = Math.min(size * 0.5, bh / 2);
        ctx.fillStyle = `rgba(${c},${light ? 0.55 : 0.78})`;
        ctx.beginPath(); ctx.moveTo(bx + r, by); ctx.arcTo(bx + bw, by, bx + bw, by + bh, r); ctx.arcTo(bx + bw, by + bh, bx, by + bh, r);
        ctx.arcTo(bx, by + bh, bx, by, r); ctx.arcTo(bx, by, bx + bw, by, r); ctx.closePath(); ctx.fill();
      } else {
        const g = ctx.createLinearGradient(0, top - size, 0, top + blockH + size);
        g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.25, `rgba(${c},.38)`); g.addColorStop(0.75, `rgba(${c},.38)`); g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, top - size, w, blockH + size * 2);
      }
    }

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const drawStr = (str, x, y, fs, isSign) => {
      ctx.font = fontFor(cfg.font, fs);
      if (gold && !isSign) {
        if (shadowMode !== 'none') for (let d = 5; d >= 1; d--) { ctx.fillStyle = '#6B3B00'; ctx.fillText(str, x + d * fs * 0.012, y + d * fs * 0.014); }
        if (strokeMode !== 'none') { ctx.lineWidth = fs * (cfg.stroke === 'thick' ? 0.16 : 0.1); ctx.strokeStyle = '#5A3000'; ctx.strokeText(str, x, y); }
        const g = ctx.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
        g.addColorStop(0, '#FFF8D2'); g.addColorStop(0.45, '#FFD54F'); g.addColorStop(0.55, '#D9971A'); g.addColorStop(1, '#FFE89A');
        ctx.fillStyle = g; ctx.fillText(str, x, y);
        return;
      }
      ctx.save();
      if (shadowMode === 'soft') { ctx.shadowColor = light ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.6)'; ctx.shadowBlur = fs * 0.12; ctx.shadowOffsetY = fs * 0.04; }
      if (shadowMode === 'glow') { ctx.shadowColor = light ? 'rgba(0,0,0,.75)' : 'rgba(255,255,255,.95)'; ctx.shadowBlur = fs * 0.35; }
      if (strokeMode !== 'none') {
        ctx.lineWidth = fs * (isSign ? strokeW * 0.85 : strokeW);
        ctx.strokeStyle = strokeMode === 'dark' || light ? 'rgba(40,25,15,.88)' : 'rgba(255,255,255,.95)';
        ctx.strokeText(str, x, y);
      } else if (shadowMode !== 'none') {
        ctx.fillStyle = ink; ctx.fillText(str, x, y); /* 只用陰影時，先畫一次讓光暈出現 */
        if (shadowMode === 'glow') ctx.fillText(str, x, y);
      }
      ctx.restore();
      ctx.fillStyle = isSign && gold ? '#FFE08A' : ink;
      ctx.fillText(str, x, y);
    };
    if (vertical) {
      const colW = size * 1.25, x0 = cx + blockW / 2 - colW / 2;
      cols.forEach((col, ci) => col.forEach((ch, k) => drawStr(ch, x0 - ci * colW, top + size * 1.06 * (k + 0.5), size, false)));
      if (sign) drawStr(sign, cx, top + blockH - signSize * 0.8, signSize, true);
    } else {
      let y = top + lh / 2;
      lines.forEach(l => { if (l) drawStr(l, cx, y, size, false); y += lh; });
      if (sign) drawStr(sign, cx, top + lines.length * lh + signSize * 0.8, signSize, true);
    }
    canvas.layout = { vertical, verticalBlocked: !!cfg.vertical && !vCheck.ok && !!text ? vCheck.why : '', size: Math.round(size), lines: vertical ? cols.length : lines.length, box, mode: plan ? plan.mode : 'tpl' };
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
