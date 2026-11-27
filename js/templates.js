/* baihua 長輩圖工作室｜原創底圖模板
 * 全部以 Canvas 程式繪製（本專案原創），不使用任何外部圖片素材。
 * 這些是「內建模板」，不是 AI 即時生成的圖片。
 */
window.BH = window.BH || {};
(function () {
  const TAU = Math.PI * 2;

  function rng(seed) { // mulberry32：固定亂數，讓同一模板每次畫出來都一樣
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function vgrad(ctx, h, stops, y0 = 0) {
    const g = ctx.createLinearGradient(0, y0, 0, h);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  }
  function fillAll(ctx, w, h, style) { ctx.fillStyle = style; ctx.fillRect(0, 0, w, h); }
  function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
  function ellipse(ctx, x, y, rx, ry, rot, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
  function glow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function ridge(ctx, w, h, base, amp, rand, fill, sharp) {
    const p1 = rand() * TAU, p2 = rand() * TAU, p3 = rand() * TAU;
    const f1 = 1.5 + rand() * 1.5, f2 = 3 + rand() * 3, f3 = 7 + rand() * 4;
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 160) {
      const t = x / w;
      let y = Math.sin(t * f1 * TAU / 2 + p1) * 0.6 + Math.sin(t * f2 * TAU / 2 + p2) * 0.3 + Math.sin(t * f3 * TAU / 2 + p3) * 0.1;
      if (sharp) y = -Math.abs(y) * 1.4 + 0.4;
      ctx.lineTo(x, base - y * amp);
    }
    ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function cloud(ctx, x, y, s, color) {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.ellipse(x, y, s * 1.2, s * 0.45, 0, 0, TAU);
    ctx.ellipse(x - s * 0.55, y - s * 0.1, s * 0.55, s * 0.4, 0, 0, TAU);
    ctx.ellipse(x + s * 0.35, y - s * 0.25, s * 0.6, s * 0.5, 0, 0, TAU);
    ctx.fill();
  }
  function heart(ctx, x, y, s, fill) {
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.05, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
    ctx.fillStyle = fill; ctx.fill();
  }
  function sparkle(ctx, x, y, s, fill) {
    ctx.beginPath(); ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.fillStyle = fill; ctx.fill();
  }
  function leaf(ctx, x, y, len, rot, fill) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
    ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, len * 0.025);
    ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke();
    ctx.restore();
  }
  function smallFlower(ctx, x, y, r, petal, center, n = 5, rot = 0) {
    for (let i = 0; i < n; i++) {
      const a = rot + i * TAU / n;
      ellipse(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.36, a, petal);
    }
    circle(ctx, x, y, r * 0.3, center);
  }
  function steam(ctx, x, y, hgt, s, alpha) {
    ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = s * 0.018; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); const x0 = x + k * s * 0.06;
      ctx.moveTo(x0, y);
      ctx.bezierCurveTo(x0 - s * 0.04, y - hgt * 0.33, x0 + s * 0.04, y - hgt * 0.66, x0, y - hgt);
      ctx.stroke();
    }
    ctx.restore();
  }
  function dots(ctx, w, h, rand, colors, n, rmin, rmax) {
    for (let i = 0; i < n; i++) circle(ctx, rand() * w, rand() * h, rmin + rand() * (rmax - rmin), colors[i % colors.length]);
  }

  /* ---------- 模板 ---------- */
  const T = {};

  T.sunrise = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(11);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#2F4C8F'], [0.38, '#C9707A'], [0.6, '#F7A35C'], [0.78, '#FFD98A']]));
    const sx = w * 0.5, sy = h * 0.66;
    glow(ctx, sx, sy, s * 0.75, 'rgba(255,226,150,.85)');
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFF4C8';
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + (i + 0.5) * Math.PI / 14;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a - 0.04) * s * 2, sy + Math.sin(a - 0.04) * s * 2);
      ctx.lineTo(sx + Math.cos(a + 0.04) * s * 2, sy + Math.sin(a + 0.04) * s * 2);
      ctx.fill();
    }
    ctx.restore();
    circle(ctx, sx, sy, s * 0.12, '#FFF1B8');
    cloud(ctx, w * 0.2, h * 0.3, s * 0.11, 'rgba(255,230,220,.45)');
    cloud(ctx, w * 0.82, h * 0.42, s * 0.09, 'rgba(255,230,220,.4)');
    ridge(ctx, w, h, h * 0.7, s * 0.07, r, '#C87468');
    ridge(ctx, w, h, h * 0.78, s * 0.06, r, '#8F4D5C');
    ridge(ctx, w, h, h * 0.88, s * 0.05, r, '#4D2C48');
  };

  T.mountain = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(23);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#F8F4EA'], [0.6, '#EEF1E8'], [1, '#DCE6DD']]));
    circle(ctx, w * 0.78, h * 0.2, s * 0.06, 'rgba(204,64,54,.85)');
    const layers = [[0.5, 0.16, 'rgba(150,172,165,.55)'], [0.6, 0.14, 'rgba(110,140,130,.65)'], [0.72, 0.12, 'rgba(76,105,95,.75)'], [0.86, 0.08, 'rgba(46,70,62,.85)']];
    layers.forEach(([b, a, c], i) => {
      ridge(ctx, w, h, h * b, s * a, r, c, true);
      const g = ctx.createLinearGradient(0, h * b - s * 0.02, 0, h * b + s * 0.12);
      g.addColorStop(0, 'rgba(248,246,238,0)'); g.addColorStop(1, 'rgba(248,246,238,.85)');
      ctx.fillStyle = g; ctx.fillRect(0, h * b - s * 0.02, w, s * 0.14);
      if (i === 1) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, h * 0.63, w, s * 0.03); }
    });
    ctx.save(); ctx.strokeStyle = 'rgba(50,60,55,.7)'; ctx.lineWidth = s * 0.005; ctx.lineCap = 'round';
    [[0.28, 0.3], [0.33, 0.27], [0.37, 0.31]].forEach(([x, y]) => {
      const bx = w * x, by = h * y, b = s * 0.018;
      ctx.beginPath(); ctx.moveTo(bx - b, by - b * 0.4); ctx.quadraticCurveTo(bx - b * 0.4, by - b * 0.6, bx, by);
      ctx.quadraticCurveTo(bx + b * 0.4, by - b * 0.6, bx + b, by - b * 0.4); ctx.stroke();
    });
    ctx.restore();
  };

  T.lotus = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(37);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#F1F8F5'], [0.5, '#D7EBE4'], [1, '#A9CFC4']]));
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = s * 0.004;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(r() * w, h * (0.55 + r() * 0.4), s * (0.08 + r() * 0.12), s * 0.02, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    const pad = (x, y, rr, a) => {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.ellipse(x, y, rr, rr * 0.42, 0, a + 0.25, a + TAU - 0.25); ctx.closePath();
      ctx.fillStyle = '#5E9E6E'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = s * 0.003;
      for (let k = 0; k < 8; k++) { const b = a + 0.5 + k * 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b) * rr * 0.9, y + Math.sin(b) * rr * 0.38); ctx.stroke(); }
    };
    pad(w * 0.22, h * 0.86, s * 0.2, 0.4); pad(w * 0.8, h * 0.9, s * 0.22, 2.4); pad(w * 0.62, h * 0.8, s * 0.13, 4.2);
    const petal = (x, y, len, wid, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      const g = ctx.createLinearGradient(0, 0, 0, -len);
      g.addColorStop(0, '#FFF6F9'); g.addColorStop(0.6, '#F7B6CC'); g.addColorStop(1, '#E2668F');
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wid, -len * 0.35, -wid * 0.6, -len * 0.85, 0, -len);
      ctx.bezierCurveTo(wid * 0.6, -len * 0.85, wid, -len * 0.35, 0, 0);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(200,80,120,.35)'; ctx.lineWidth = s * 0.003; ctx.stroke();
      ctx.restore();
    };
    const flower = (x, y, k) => {
      [-1.1, 1.1, -0.75, 0.75].forEach(a => petal(x, y, s * 0.2 * k, s * 0.09 * k, a));
      [-0.38, 0.38].forEach(a => petal(x, y, s * 0.23 * k, s * 0.1 * k, a));
      petal(x, y, s * 0.25 * k, s * 0.1 * k, 0);
      ellipse(ctx, x, y + s * 0.01 * k, s * 0.1 * k, s * 0.03 * k, 0, '#5E9E6E');
    };
    ctx.strokeStyle = '#4F8A5E'; ctx.lineWidth = s * 0.012;
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.76); ctx.lineTo(w * 0.5, h); ctx.stroke();
    flower(w * 0.5, h * 0.76, 1.1);
    ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.82); ctx.quadraticCurveTo(w * 0.3, h * 0.92, w * 0.33, h); ctx.stroke();
    flower(w * 0.32, h * 0.82, 0.55);
  };

  T.rose = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(41);
    const g = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, Math.max(w, h) * 0.8);
    g.addColorStop(0, '#FFF5F7'); g.addColorStop(1, '#F5BFCD');
    fillAll(ctx, w, h, g);
    for (let i = 0; i < 18; i++) circle(ctx, r() * w, r() * h * 0.7, s * (0.02 + r() * 0.06), `rgba(255,255,255,${0.15 + r() * 0.25})`);
    const rose = (x, y, rr, c1, c2) => {
      for (let i = 0; i < 5; i++) leaf(ctx, x, y, rr * 1.7, -0.3 - i * 0.6 + (i > 2 ? 3.6 : 0), i % 2 ? '#5F8F57' : '#4E7D48');
      circle(ctx, x, y, rr, c2);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.39996, d = rr * (1 - i / 17) * 0.55, pr = rr * (1 - i / 19) * 0.62;
        const px = x + Math.cos(a) * d * 0.4, py = y + Math.sin(a) * d * 0.4;
        ctx.beginPath(); ctx.arc(px, py, pr, a, a + Math.PI * 1.15);
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
        pg.addColorStop(0, c1); pg.addColorStop(1, c2);
        ctx.fillStyle = pg; ctx.fill();
        ctx.strokeStyle = 'rgba(120,10,40,.35)'; ctx.lineWidth = Math.max(1, rr * 0.03); ctx.stroke();
      }
    };
    rose(w * 0.18, h * 0.9, s * 0.16, '#F7A1B5', '#D2445F');
    rose(w * 0.82, h * 0.88, s * 0.18, '#FFC2CF', '#E3647E');
    rose(w * 0.5, h * 0.97, s * 0.13, '#F48FA6', '#C23352');
  };

  T.sunflower = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(53);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#6FBCEB'], [0.65, '#D8F0FF'], [1, '#F3FBFF']]));
    cloud(ctx, w * 0.22, h * 0.22, s * 0.1, 'rgba(255,255,255,.85)');
    cloud(ctx, w * 0.78, h * 0.32, s * 0.08, 'rgba(255,255,255,.75)');
    ridge(ctx, w, h, h * 0.88, s * 0.03, r, '#7FB65A');
    const sf = (x, y, rr) => {
      ctx.strokeStyle = '#4C8B3A'; ctx.lineWidth = rr * 0.16;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + rr * 0.2, y + rr * 2, x, h + 10); ctx.stroke();
      leaf(ctx, x + rr * 0.1, y + rr * 1.5, rr * 1.1, -0.5, '#5A9C45'); leaf(ctx, x, y + rr * 2.1, rr * 1, 3.5, '#4F8E3C');
      for (let layer = 0; layer < 2; layer++) {
        const n = 22;
        for (let i = 0; i < n; i++) {
          const a = i * TAU / n + layer * (TAU / n / 2);
          ctx.save(); ctx.translate(x, y); ctx.rotate(a);
          ctx.beginPath(); ctx.ellipse(rr * 0.78, 0, rr * 0.42, rr * 0.13, 0, 0, TAU);
          ctx.fillStyle = layer ? '#FFC21A' : '#F6A609'; ctx.fill(); ctx.restore();
        }
      }
      circle(ctx, x, y, rr * 0.5, '#6B3E1E');
      for (let i = 0; i < 90; i++) {
        const d = Math.sqrt(i / 90) * rr * 0.46, a = i * 2.39996;
        circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 0.03, i % 2 ? '#4A2A12' : '#8A5426');
      }
    };
    sf(w * 0.28, h * 0.78, s * 0.14); sf(w * 0.74, h * 0.72, s * 0.17); sf(w * 0.52, h * 0.9, s * 0.1);
  };

  T.coffee = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(67);
    const ty = h * 0.7;
    fillAll(ctx, w, h, vgrad(ctx, ty, [[0, '#FFF8EC'], [1, '#F4E2C6']]));
    ctx.fillStyle = vgrad(ctx, h, [[0, '#B98557'], [1, '#8A5A35']], ty); ctx.fillRect(0, ty, w, h - ty);
    ctx.strokeStyle = 'rgba(60,30,10,.18)'; ctx.lineWidth = s * 0.004;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, ty + (h - ty) * i / 5); ctx.lineTo(w, ty + (h - ty) * i / 5); ctx.stroke(); }
    const cx = w * 0.5, cy = h * 0.8, cw = s * 0.2;
    ellipse(ctx, cx, cy + cw * 0.55, cw * 1.6, cw * 0.32, 0, 'rgba(60,30,10,.25)');
    ellipse(ctx, cx, cy + cw * 0.45, cw * 1.5, cw * 0.3, 0, '#FFFFFF');
    ellipse(ctx, cx, cy + cw * 0.42, cw * 1.05, cw * 0.18, 0, '#EFE7DC');
    ctx.lineWidth = cw * 0.14; ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(cx + cw * 1.0, cy - cw * 0.15, cw * 0.32, cw * 0.36, 0, -1.6, 1.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - cw, cy - cw * 0.6); ctx.lineTo(cx + cw, cy - cw * 0.6);
    ctx.quadraticCurveTo(cx + cw * 0.95, cy + cw * 0.4, cx + cw * 0.55, cy + cw * 0.42);
    ctx.lineTo(cx - cw * 0.55, cy + cw * 0.42); ctx.quadraticCurveTo(cx - cw * 0.95, cy + cw * 0.4, cx - cw, cy - cw * 0.6);
    const cg = ctx.createLinearGradient(cx - cw, 0, cx + cw, 0);
    cg.addColorStop(0, '#E9E2D8'); cg.addColorStop(0.4, '#FFFFFF'); cg.addColorStop(1, '#DDD3C6');
    ctx.fillStyle = cg; ctx.fill();
    ellipse(ctx, cx, cy - cw * 0.6, cw, cw * 0.22, 0, '#F6F1EA');
    ellipse(ctx, cx, cy - cw * 0.6, cw * 0.88, cw * 0.17, 0, '#9A6234');
    ctx.save(); ctx.translate(cx, cy - cw * 0.62); ctx.scale(1, 0.4); heart(ctx, 0, cw * 0.15, cw * 0.38, '#F7E7D2'); ctx.restore();
    steam(ctx, cx, cy - cw * 0.85, s * 0.22, s, 0.8);
    for (let i = 0; i < 9; i++) {
      const bx = r() < 0.5 ? r() * w * 0.25 : w * 0.75 + r() * w * 0.25, by = ty + (h - ty) * (0.2 + r() * 0.7), br = s * 0.025;
      ellipse(ctx, bx, by, br, br * 0.7, r() * TAU, '#4B2A14');
      ctx.strokeStyle = '#2A170A'; ctx.lineWidth = br * 0.15; ctx.beginPath(); ctx.moveTo(bx - br * 0.6, by); ctx.lineTo(bx + br * 0.6, by); ctx.stroke();
    }
  };

  T.tea = (ctx, w, h) => {
    const s = Math.min(w, h), ty = h * 0.74;
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#F2F6EC'], [1, '#CFE0C7']]));
    ctx.fillStyle = 'rgba(110,140,100,.25)'; ctx.fillRect(0, ty, w, h - ty);
    for (let i = 0; i < 7; i++) leaf(ctx, w * 1.02, h * (0.02 + i * 0.05), s * (0.22 + (i % 3) * 0.04), Math.PI * (0.8 + i * 0.07), i % 2 ? '#7BA56A' : '#5E8F50');
    for (let i = 0; i < 5; i++) leaf(ctx, -w * 0.02, h * (0.08 + i * 0.05), s * 0.2, -0.3 + i * 0.12, i % 2 ? '#88B276' : '#6A9A5B');
    const px = w * 0.4, py = h * 0.78, pr = s * 0.17;
    ellipse(ctx, px, py + pr * 0.95, pr * 1.6, pr * 0.2, 0, 'rgba(60,70,50,.25)');
    ctx.lineWidth = pr * 0.14; ctx.strokeStyle = '#7A4B30';
    ctx.beginPath(); ctx.ellipse(px - pr * 1.05, py - pr * 0.05, pr * 0.35, pr * 0.45, 0, 1.4, 4.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + pr * 0.8, py + pr * 0.1); ctx.quadraticCurveTo(px + pr * 1.3, py - pr * 0.1, px + pr * 1.55, py - pr * 0.6);
    ctx.lineTo(px + pr * 1.42, py - pr * 0.62); ctx.quadraticCurveTo(px + pr * 1.1, py - pr * 0.15, px + pr * 0.75, py - pr * 0.25); ctx.closePath();
    ctx.fillStyle = '#80512F'; ctx.fill();
    const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr * 1.1);
    g.addColorStop(0, '#B07A52'); g.addColorStop(1, '#6E4127');
    ellipse(ctx, px, py, pr, pr * 0.85, 0, g);
    ellipse(ctx, px, py - pr * 0.78, pr * 0.5, pr * 0.14, 0, '#5E3820');
    circle(ctx, px, py - pr * 0.95, pr * 0.12, '#5E3820');
    const cup = (x, y, k) => {
      ctx.beginPath(); ctx.moveTo(x - k, y - k * 0.6); ctx.lineTo(x + k, y - k * 0.6); ctx.lineTo(x + k * 0.7, y + k * 0.5); ctx.lineTo(x - k * 0.7, y + k * 0.5); ctx.closePath();
      ctx.fillStyle = '#F7F4EC'; ctx.fill(); ctx.strokeStyle = 'rgba(90,110,80,.4)'; ctx.lineWidth = k * 0.06; ctx.stroke();
      ellipse(ctx, x, y - k * 0.6, k, k * 0.2, 0, '#F7F4EC'); ellipse(ctx, x, y - k * 0.6, k * 0.85, k * 0.14, 0, '#C9A24A');
      ctx.strokeStyle = '#6E9A5E'; ctx.lineWidth = k * 0.07; ctx.beginPath(); ctx.moveTo(x - k * 0.85, y - k * 0.1); ctx.lineTo(x + k * 0.85, y - k * 0.1); ctx.stroke();
    };
    cup(w * 0.72, h * 0.86, s * 0.065); cup(w * 0.88, h * 0.88, s * 0.055);
    steam(ctx, w * 0.72, h * 0.81, s * 0.14, s * 0.7, 0.9);
  };

  function cuteBg(ctx, w, h, c1, c2, dotColors, seed) {
    const s = Math.min(w, h), r = rng(seed);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, c1], [1, c2]]));
    dots(ctx, w, h, r, dotColors, 40, s * 0.008, s * 0.022);
    for (let i = 0; i < 6; i++) heart(ctx, r() * w, r() * h * 0.6, s * (0.02 + r() * 0.02), 'rgba(255,140,160,.45)');
    return s;
  }
  T.cat = (ctx, w, h) => {
    const s = cuteBg(ctx, w, h, '#FFF6E6', '#FFE2C2', ['rgba(255,190,120,.35)', 'rgba(150,200,170,.35)'], 71);
    const cx = w / 2, hr = s * 0.2, cy = h - hr * 1.15;
    ellipse(ctx, cx, h + hr * 0.2, hr * 1.5, hr * 1.0, 0, '#F4B266');
    const ear = (dir) => {
      ctx.beginPath(); ctx.moveTo(cx + dir * hr * 0.95, cy - hr * 0.2); ctx.lineTo(cx + dir * hr * 0.75, cy - hr * 1.25); ctx.lineTo(cx + dir * hr * 0.2, cy - hr * 0.8); ctx.closePath();
      ctx.fillStyle = '#F4B266'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + dir * hr * 0.8, cy - hr * 0.35); ctx.lineTo(cx + dir * hr * 0.7, cy - hr * 1.0); ctx.lineTo(cx + dir * hr * 0.35, cy - hr * 0.75); ctx.closePath();
      ctx.fillStyle = '#F9C7C4'; ctx.fill();
    };
    ear(-1); ear(1);
    ellipse(ctx, cx, cy, hr * 1.12, hr, 0, '#F7BE76');
    ctx.strokeStyle = '#E59A47'; ctx.lineWidth = hr * 0.07; ctx.lineCap = 'round';
    [-0.25, 0, 0.25].forEach(o => { ctx.beginPath(); ctx.moveTo(cx + o * hr, cy - hr * 0.95); ctx.lineTo(cx + o * hr * 0.8, cy - hr * 0.7); ctx.stroke(); });
    ctx.strokeStyle = '#4A3326'; ctx.lineWidth = hr * 0.07;
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.arc(cx + d * hr * 0.42, cy - hr * 0.05, hr * 0.14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
    [-1, 1].forEach(d => circle(ctx, cx + d * hr * 0.65, cy + hr * 0.2, hr * 0.13, 'rgba(255,130,140,.5)'));
    ctx.beginPath(); ctx.moveTo(cx - hr * 0.08, cy + hr * 0.12); ctx.lineTo(cx + hr * 0.08, cy + hr * 0.12); ctx.lineTo(cx, cy + hr * 0.22); ctx.closePath(); ctx.fillStyle = '#E8737A'; ctx.fill();
    ctx.lineWidth = hr * 0.05;
    ctx.beginPath(); ctx.arc(cx - hr * 0.1, cy + hr * 0.25, hr * 0.1, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + hr * 0.1, cy + hr * 0.25, hr * 0.1, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.lineWidth = hr * 0.03; ctx.strokeStyle = 'rgba(74,51,38,.6)';
    [-1, 1].forEach(d => [-0.08, 0.06].forEach(o => { ctx.beginPath(); ctx.moveTo(cx + d * hr * 0.75, cy + hr * (0.15 + o)); ctx.lineTo(cx + d * hr * 1.3, cy + hr * (0.08 + o * 2)); ctx.stroke(); }));
    [-1, 1].forEach(d => ellipse(ctx, cx + d * hr * 0.55, h - hr * 0.08, hr * 0.32, hr * 0.22, 0, '#FBD3A0'));
  };
  T.dog = (ctx, w, h) => {
    const s = cuteBg(ctx, w, h, '#EEF6FF', '#D3E7FA', ['rgba(120,170,230,.35)', 'rgba(255,200,120,.35)'], 79);
    const cx = w / 2, hr = s * 0.2, cy = h - hr * 1.15;
    ellipse(ctx, cx, h + hr * 0.2, hr * 1.45, hr, 0, '#E0AE73');
    [-1, 1].forEach(d => ellipse(ctx, cx + d * hr * 0.95, cy + hr * 0.05, hr * 0.32, hr * 0.62, d * 0.35, '#9C6B43'));
    ellipse(ctx, cx, cy, hr * 1.05, hr * 0.98, 0, '#E9BC84');
    ellipse(ctx, cx, cy + hr * 0.35, hr * 0.55, hr * 0.4, 0, '#FBE6C8');
    ellipse(ctx, cx - hr * 0.4, cy - hr * 0.15, hr * 0.22, hr * 0.2, 0, 'rgba(156,107,67,.45)');
    [-1, 1].forEach(d => { circle(ctx, cx + d * hr * 0.38, cy - hr * 0.1, hr * 0.1, '#33261D'); circle(ctx, cx + d * hr * 0.38 + hr * 0.035, cy - hr * 0.14, hr * 0.035, '#fff'); });
    ellipse(ctx, cx, cy + hr * 0.2, hr * 0.14, hr * 0.1, 0, '#33261D');
    ctx.strokeStyle = '#33261D'; ctx.lineWidth = hr * 0.045; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy + hr * 0.3); ctx.lineTo(cx, cy + hr * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - hr * 0.12, cy + hr * 0.4, hr * 0.12, 0.1, Math.PI - 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + hr * 0.12, cy + hr * 0.4, hr * 0.12, 0.3, Math.PI - 0.1); ctx.stroke();
    ellipse(ctx, cx, cy + hr * 0.6, hr * 0.1, hr * 0.13, 0, '#F2828B');
    [-1, 1].forEach(d => circle(ctx, cx + d * hr * 0.68, cy + hr * 0.22, hr * 0.12, 'rgba(255,130,140,.45)'));
    [-1, 1].forEach(d => ellipse(ctx, cx + d * hr * 0.55, h - hr * 0.08, hr * 0.32, hr * 0.22, 0, '#F4D2A4'));
  };

  T.redgold = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(89);
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
    g.addColorStop(0, '#D8303A'); g.addColorStop(1, '#8A0E16');
    fillAll(ctx, w, h, g);
    ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = '#F7D774'; ctx.lineWidth = s * 0.006;
    const step = s * 0.16;
    for (let y = step / 2; y < h; y += step) for (let x = (Math.round(y / step) % 2) * step / 2; x < w + step; x += step) {
      ctx.beginPath(); ctx.arc(x, y, step * 0.28, 0, TAU); ctx.stroke();
      ctx.strokeRect(x - step * 0.08, y - step * 0.08, step * 0.16, step * 0.16);
    }
    ctx.restore();
    for (let i = 0; i < 26; i++) sparkle(ctx, r() * w, r() * h, s * (0.008 + r() * 0.018), `rgba(255,225,130,${0.5 + r() * 0.5})`);
    const gold = ctx.createLinearGradient(0, 0, w, h);
    gold.addColorStop(0, '#FFE9A3'); gold.addColorStop(0.5, '#E2AE3A'); gold.addColorStop(1, '#FFE08A');
    ctx.strokeStyle = gold; ctx.lineWidth = s * 0.012; ctx.strokeRect(s * 0.035, s * 0.035, w - s * 0.07, h - s * 0.07);
    ctx.lineWidth = s * 0.004; ctx.strokeRect(s * 0.06, s * 0.06, w - s * 0.12, h - s * 0.12);
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x ? x - s * 0.06 : s * 0.06, y ? y - s * 0.06 : s * 0.06, s * 0.035, 0, TAU); ctx.fillStyle = gold; ctx.fill();
    });
    const lantern = (x, y, k) => {
      ctx.strokeStyle = '#E2AE3A'; ctx.lineWidth = k * 0.05; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - k * 0.7); ctx.stroke();
      ctx.fillStyle = '#E2AE3A'; ctx.fillRect(x - k * 0.35, y - k * 0.78, k * 0.7, k * 0.16); ctx.fillRect(x - k * 0.35, y + k * 0.62, k * 0.7, k * 0.16);
      const lg = ctx.createRadialGradient(x - k * 0.2, y - k * 0.2, k * 0.1, x, y, k);
      lg.addColorStop(0, '#FF5A4E'); lg.addColorStop(1, '#B3121C');
      ellipse(ctx, x, y, k * 0.75, k * 0.68, 0, lg);
      ctx.strokeStyle = 'rgba(255,215,110,.6)'; ctx.lineWidth = k * 0.03;
      [-0.4, 0, 0.4].forEach(o => { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(o) * k * 1.4 + k * 0.05, k * 0.68, 0, 0, TAU); ctx.stroke(); });
      ctx.strokeStyle = '#E2AE3A'; ctx.lineWidth = k * 0.04;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * k * 0.06, y + k * 0.78); ctx.lineTo(x + i * k * 0.08, y + k * 1.25); ctx.stroke(); }
    };
    lantern(w * 0.16, h * 0.17, s * 0.075); lantern(w * 0.84, h * 0.17, s * 0.075);
  };

  T.flowers = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(97);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#F3FAF1'], [1, '#FFF8EC']]));
    const cols = [['#F7A8C4', '#FFE27A'], ['#FFD36E', '#F08A3C'], ['#A9C8F5', '#FFF3B0'], ['#FFFFFF', '#F7C548'], ['#E6B3F2', '#FFE27A']];
    const cluster = (cx, cy, spread, n) => {
      for (let i = 0; i < n; i++) leaf(ctx, cx + (r() - 0.5) * spread, cy + (r() - 0.5) * spread, s * (0.08 + r() * 0.08), r() * TAU, i % 2 ? '#8DBE7E' : '#6FA463');
      for (let i = 0; i < n; i++) {
        const [p, c] = cols[i % cols.length];
        smallFlower(ctx, cx + (r() - 0.5) * spread, cy + (r() - 0.5) * spread, s * (0.035 + r() * 0.035), p, c, 5, r() * TAU);
      }
    };
    cluster(w * 0.06, h * 0.06, s * 0.45, 12);
    cluster(w * 0.94, h * 0.94, s * 0.45, 12);
    cluster(w * 0.96, h * 0.08, s * 0.22, 5);
    cluster(w * 0.04, h * 0.95, s * 0.22, 5);
    dots(ctx, w, h, r, ['rgba(240,150,180,.4)', 'rgba(140,190,120,.4)'], 30, s * 0.005, s * 0.012);
  };

  T.plain = (ctx, w, h, opts = {}) => {
    const s = Math.min(w, h), r = rng(101);
    const pal = (BH.find(BH.COLORS, opts.color || 'cream') || BH.COLORS[7]).sw;
    const c = opts.color === 'auto' || !opts.color ? ['#F6B26B', '#FFF3E0'] : pal;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, mix(c[1], '#FFFFFF', 0.2)); g.addColorStop(1, mix(c[0], '#FFFFFF', 0.55));
    fillAll(ctx, w, h, g);
    for (let i = 0; i < 10; i++) circle(ctx, r() * w, r() * h, s * (0.05 + r() * 0.15), 'rgba(255,255,255,.22)');
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = s * 0.008; ctx.strokeRect(s * 0.04, s * 0.04, w - s * 0.08, h - s * 0.08);
  };

  T.night = (ctx, w, h) => {
    const s = Math.min(w, h), r = rng(113);
    fillAll(ctx, w, h, vgrad(ctx, h, [[0, '#0D1838'], [0.6, '#33306A'], [1, '#6B4E94']]));
    for (let i = 0; i < 160; i++) circle(ctx, r() * w, r() * h * 0.85, s * (0.001 + r() * 0.004), `rgba(255,255,240,${0.4 + r() * 0.6})`);
    for (let i = 0; i < 8; i++) sparkle(ctx, r() * w, r() * h * 0.7, s * (0.01 + r() * 0.012), 'rgba(255,250,220,.9)');
    const mx = w * 0.74, my = h * 0.24;
    glow(ctx, mx, my, s * 0.32, 'rgba(255,240,190,.45)');
    circle(ctx, mx, my, s * 0.11, '#FFF3C4');
    circle(ctx, mx - s * 0.03, my - s * 0.02, s * 0.02, 'rgba(230,210,150,.5)');
    circle(ctx, mx + s * 0.04, my + s * 0.03, s * 0.014, 'rgba(230,210,150,.5)');
    ridge(ctx, w, h, h * 0.9, s * 0.04, r, 'rgba(20,20,50,.85)');
  };

  /* 模板清單：ink＝建議文字顏色；pos＝自動文字位置 */
  BH.TEMPLATES = [
    { id: 'sunrise', label: '日出', icon: '🌅', ink: '#FFFFFF', pos: 'top' },
    { id: 'mountain', label: '山水', icon: '⛰️', ink: '#2E4A3E', pos: 'top' },
    { id: 'lotus', label: '荷花', icon: '🪷', ink: '#B02E5A', pos: 'top' },
    { id: 'rose', label: '玫瑰', icon: '🌹', ink: '#B02E5A', pos: 'top' },
    { id: 'sunflower', label: '向日葵', icon: '🌻', ink: '#D84315', pos: 'top' },
    { id: 'coffee', label: '咖啡', icon: '☕', ink: '#6B3E1E', pos: 'top' },
    { id: 'tea', label: '茶道', icon: '🍵', ink: '#3E5B3A', pos: 'top' },
    { id: 'cat', label: '可愛貓咪', icon: '🐱', ink: '#D2601E', pos: 'top' },
    { id: 'dog', label: '可愛狗狗', icon: '🐶', ink: '#255FA8', pos: 'top' },
    { id: 'redgold', label: '紅金喜氣', icon: '🧧', ink: '#FFD54F', pos: 'middle', gold: true },
    { id: 'flowers', label: '清新花卉', icon: '🌼', ink: '#2E7D5B', pos: 'middle' },
    { id: 'plain', label: '極簡純色', icon: '⬜', ink: '#4A3A2C', pos: 'middle' },
    { id: 'night', label: '星空月亮', icon: '🌙', ink: '#FFF3C4', pos: 'bottom' }
  ];
  BH.drawTemplate = function (ctx, id, w, h, opts) {
    (T[id] || T.plain)(ctx, w, h, opts || {});
  };

  function mix(a, b, t) {
    const pa = hex(a), pb = hex(b);
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
  }
  function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
  BH.hexToRgb = hex;
})();
