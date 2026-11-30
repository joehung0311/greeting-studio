/* baihua 長輩圖工作室｜共用介面小工具＋現成底圖加字編輯器 */
window.BH = window.BH || {};
(function () {
  /* ---------- 共用小工具 ---------- */
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(k => { if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); });
    return e;
  }
  let toastTimer;
  function toast(msg, isError) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false; t.classList.toggle('is-error', !!isError);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, isError ? 6000 : 4000);
  }
  function stamp() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  }
  /* 下載：在 Claude 的分享頁面裡改用平台提供的 downloads 功能；一般網站（GitHub Pages）用瀏覽器下載 */
  let dlNs = null;
  function getDownloads() {
    if (!window.claude || typeof window.claude.use !== 'function') return Promise.resolve(null);
    if (!dlNs) dlNs = Promise.resolve(window.claude.use('downloads')).catch(() => null);
    return dlNs;
  }
  getDownloads();
  /* Android App（日日好圖 APK）：透過 AndroidBridge 直接存到相簿、打開分享選單 */
  const App = window.AndroidBridge || null;
  const blobToB64 = blob => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
  async function downloadBlob(blob, name) {
    if (App) {
      const res = App.saveImage(await blobToB64(blob), name, blob.type || 'image/png');
      if (res === 'ok') return 'gallery';
      if (res === 'shared') return 'shared';
      throw new Error(res);
    }
    const d = await getDownloads();
    if (d) {
      try { await d.save({ filename: name, data: blob }); return 'saved'; }
      catch (e) { if (e && e.code === 'declined') return 'declined'; throw e; }
    }
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: name, style: { display: 'none' } });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return 'saved';
  }
  function opt(label, pressed, onclick, icon, small, cls) {
    return h('button', { type: 'button', class: 'opt' + (cls ? ' ' + cls : ''), 'aria-pressed': pressed ? 'true' : 'false', onclick },
      icon ? h('span', { class: 'ic', 'aria-hidden': 'true' }, icon) : null,
      h('span', null, label, small ? h('small', null, small) : null));
  }
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  BH.UI = { h, toast, stamp, downloadBlob, opt, isIOS, isApp: !!App };

  /* V1.2.4：標準／超大字切換（記住設定；不影響存出來的圖片） */
  function syncTextSize() {
    const xl = document.documentElement.classList.contains('text-xl');
    const b = document.getElementById('textSizeBtn');
    if (!b) return;
    b.innerHTML = `<span class="tb-ic" aria-hidden="true">🔠 </span>${xl ? '標準字' : '大字'}`;
    b.setAttribute('aria-pressed', xl ? 'true' : 'false');
    b.setAttribute('aria-label', xl ? '目前是超大字，按一下改回標準字' : '目前是標準字，按一下改成超大字');
  }
  document.getElementById('textSizeBtn').addEventListener('click', () => {
    const xl = document.documentElement.classList.toggle('text-xl');
    try { localStorage.setItem('bhgs.textSize', xl ? 'xl' : 'std'); } catch (e) {}
    syncTextSize();
    toast(xl ? '🔠 已改成超大字，下次打開也會記住。' : '🔠 已改回標準字。');
  });
  syncTextSize();

  /* ---------- 編輯器 ---------- */
  const INK_COLORS = ['#FFFFFF', '#33281F', '#C0262D', '#D84315', '#F2B705', '#2E7D5B', '#255FA8', '#B02E5A', '#6B3E1E', '#7B4BB7'];
  const PHOTO_KEY = 'editor-photo';
  let photoImg = null, photoStamp = '', renderToken = 0, rafId = 0, dragMode = false;

  function defaults() {
    return { tpl: 'sunrise', color: 'auto', ratio: '1:1', text: '早安，願你今天平安順心。', sign: '', font: 'big', size: 100, ink: '', pos: 'auto', nudge: 0, shade: false, themeId: 'morning', lang: 'zh', textIdx: 0, stroke: 'auto', shadow: 'auto', vertical: false };
  }
  const E = () => BH.state.editor;
  const persist = () => BH.App && BH.App.persist();

  function cfg() {
    const e = E();
    return { ...e, photo: e.tpl === 'photo' ? photoImg : null, photoKey: e.tpl === 'photo' ? photoStamp : '' };
  }
  function schedule() {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(async () => {
      const my = ++renderToken;
      const tmp = document.createElement('canvas');
      await BH.renderCard(tmp, cfg());
      if (my !== renderToken) return;
      const c = document.getElementById('editorCanvas');
      c.width = tmp.width; c.height = tmp.height;
      c.getContext('2d').drawImage(tmp, 0, 0);
    });
    persist();
  }

  async function setPhotoBlob(blob) {
    if (!blob) { photoImg = null; photoStamp = ''; return; }
    photoImg = await BH.blobToImage(blob);
    photoStamp = String(Date.now());
  }
  async function onPickPhoto(file, fromAI) {
    try {
      const blob = await BH.loadImageFile(file);
      await setPhotoBlob(blob);
      try { await BH.Store.putFile(PHOTO_KEY, blob); } catch (e) { /* 無法保存也可以繼續編輯 */ }
      E().tpl = 'photo';
      E().shade = true;
      if (fromAI) E().ink = '#FFFFFF';
      build(); schedule();
      toast('照片已放進來了！照片只在你的裝置裡，不會上傳。');
    } catch (e) {
      toast('這張照片打不開，請換一張試試看（建議用 JPG 或 PNG 照片）。', true);
    }
  }
  async function removePhoto() {
    await setPhotoBlob(null);
    try { await BH.Store.deleteFile(PHOTO_KEY); } catch (e) {}
    E().tpl = 'sunrise'; E().shade = false;
    build(); schedule();
    toast('照片已移除。');
  }

  function fileButton(label, onFile, cls) {
    const input = h('input', { type: 'file', accept: 'image/*', 'aria-label': label, onchange: ev => { const f = ev.target.files[0]; if (f) onFile(f); ev.target.value = ''; } });
    return h('label', { class: 'btn file-btn ' + (cls || 'btn-ghost') }, label, input);
  }

  /* 每個區塊都可以收合；記住使用者打開或收起的狀態，重畫時不會跳回去 */
  const OPEN_DEFAULT = { '① 選一張底圖': true, '② 祝福文字': true };
  const openState = (() => { try { return JSON.parse(localStorage.getItem('bhgs.edOpen.v1')) || {}; } catch (e) { return {}; } })();
  function section(title, ...kids) {
    const d = h('details', { class: 'ed-sec' }, h('summary', null, title), h('div', { class: 'ed-body' }, ...kids));
    d.open = title in openState ? openState[title] : !!OPEN_DEFAULT[title];
    d.addEventListener('toggle', () => { openState[title] = d.open; try { localStorage.setItem('bhgs.edOpen.v1', JSON.stringify(openState)); } catch (e) {} });
    return d;
  }

  function build() {
    const e = E();
    const root = document.getElementById('editorControls');
    root.innerHTML = '';
    syncDragClass();

    /* 1. 底圖：圖片底圖（分類）＋程式繪製底圖（13 款） */
    const cats = [{ id: 'rec', label: '⭐ 推薦' }, ...(BH.BGI ? BH.BGI.CATS.map(c => ({ id: c.id, label: `${c.icon} ${c.label}` })) : []), { id: 'canvas', label: '🎨 程式繪製' }];
    if (!e.bgCat) e.bgCat = e.tpl && e.tpl.startsWith('img:') ? 'rec' : (BH.BGI && BH.BGI.list().length ? 'rec' : 'canvas');
    const catRow = h('div', { class: 'chips bg-cats', role: 'group', 'aria-label': '底圖分類' },
      cats.map(c => h('button', { type: 'button', class: 'chip', 'aria-pressed': e.bgCat === c.id ? 'true' : 'false', onclick: () => { e.bgCat = c.id; build(); persist(); } }, c.label)));
    const grid = h('div', { class: 'tpl-grid' });
    const pickImg = a => { e.tpl = 'img:' + a.id; e.shade = false; e.ink = ''; if (e.pos === 'custom') e.pos = 'auto'; build(); schedule(); };
    if (e.bgCat === 'canvas' || !BH.BGI) {
      BH.TEMPLATES.forEach(t => {
        const cv = h('canvas', { width: 160, height: 160, 'aria-hidden': 'true' });
        BH.drawTemplate(cv.getContext('2d'), t.id, 160, 160, { color: e.color === 'auto' ? 'cream' : e.color });
        grid.append(h('button', { type: 'button', class: 'tpl', 'aria-pressed': e.tpl === t.id ? 'true' : 'false', onclick: () => { e.tpl = t.id; e.shade = false; e.ink = ''; build(); schedule(); } }, cv, t.label));
      });
    } else {
      let items = e.bgCat === 'rec' ? BH.BGI.forTheme(e.themeId || 'morning') : BH.BGI.byCat(e.bgCat);
      if (e.bgCat === 'rec') { const rest = BH.BGI.list().filter(a => !items.includes(a)); items = [...items, ...rest]; }
      items.forEach(a => grid.append(h('button', { type: 'button', class: 'tpl tpl-img', 'aria-pressed': e.tpl === 'img:' + a.id ? 'true' : 'false', onclick: () => pickImg(a) },
        h('img', { src: BH.BGI.thumb(a.id), alt: '', loading: 'lazy', decoding: 'async', width: 160, height: 160 }), a.title)));
    }
    if (photoImg) {
      const ph = h('div', { class: 'tpl-ph' });
      ph.style.backgroundImage = `url(${photoImg.src})`; ph.style.backgroundSize = 'cover'; ph.style.backgroundPosition = 'center'; ph.textContent = '';
      grid.append(h('button', { type: 'button', class: 'tpl', 'aria-pressed': e.tpl === 'photo' ? 'true' : 'false', onclick: () => { e.tpl = 'photo'; e.shade = true; build(); schedule(); } }, ph, '我的照片'));
    }
    root.append(section('① 選一張底圖', catRow, grid,
      h('div', { class: 'btn-row' },
        fileButton('📷 用自己的照片', f => onPickPhoto(f, false)),
        fileButton('🤖 用 AI 做好的底圖', f => onPickPhoto(f, true)),
        photoImg ? h('button', { type: 'button', class: 'btn btn-danger', onclick: removePhoto }, '🗑️ 移除照片') : null),
      h('p', { class: 'hint' }, '「推薦」和各分類是白話實驗室的原創底圖（AI 生成，已確認授權）；「程式繪製」是本站自己畫的 13 款模板。照片只會在這台手機或電腦裡處理，不會上傳。')));

    /* 2. 文字 */
    const ta = h('textarea', { id: 'edText', 'aria-label': '祝福文字', placeholder: '在這裡打字，例如：早安，平安喜樂' });
    ta.value = e.text;
    ta.addEventListener('input', () => { e.text = ta.value; schedule(); });
    ta.addEventListener('change', () => { if (BH.G.missingGlyphs(e.text).length || e.vertical) build(); });
        const swap = () => {
      const list = BH.greetings(e.themeId || 'morning', e.lang === 'none' ? 'zh' : (e.lang || 'zh'));
      if (!list.length) { toast('這個語言目前沒有內建的祝福語，請自己輸入。'); return; }
      e.textIdx = ((e.textIdx || 0) + 1) % list.length;
      e.text = list[e.textIdx]; ta.value = e.text; schedule();
    };
    const favs = BH.Store.getFavTexts().slice(0, 12);
    const miss = BH.G.missingGlyphs(e.text);
    const fixed = BH.G.toVariant(e.text || '');
    const signIn = h('input', { type: 'text', 'aria-label': '署名', placeholder: '署名（可不填），例如：阿明 敬上' });
    signIn.value = e.sign || '';
    signIn.addEventListener('input', () => { e.sign = signIn.value; schedule(); });
    root.append(section('② 祝福文字', ta,
      miss.length ? h('div', { class: 'warn' }, `⚠️ 這台裝置顯示不出「${miss.join('、')}」，圖片上會變成方塊。`,
        fixed !== e.text ? h('button', { type: 'button', class: 'btn btn-sage', onclick: () => { e.text = fixed; build(); schedule(); } }, `改成「${fixed.replace(/\n/g, ' ')}」`) : null) : null,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-sage', onclick: swap }, '🔁 換一句'),
        h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { e.text = ''; ta.value = ''; ta.focus(); schedule(); } }, '✏️ 清空自己打'),
        h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => {
          if (!(e.text || '').trim()) { toast('請先打上文字再收藏。', true); return; }
          BH.Store.addMyGreeting({ lang: e.lang && e.lang !== 'none' ? e.lang : 'zh', text: e.text, theme: e.themeId || '' });
          toast('⭐ 已收藏到「我的常用祝福語」。'); build();
        } }, '☆ 收藏這句')),
      favs.length ? h('div', null, h('p', { class: 'hint' }, '我的常用祝福語：'), h('div', { class: 'chips' }, favs.map(f => h('button', { type: 'button', class: 'chip', onclick: () => { e.text = f; ta.value = f; schedule(); } }, f.replace(/\n/g, ' '))))) : null,
      h('label', { class: 'field-label', for: 'edSign' }, '署名'), signIn));
    signIn.id = 'edSign';

    /* 3. 大小 */
    const out = h('output', null, e.size + '%');
    const range = h('input', { type: 'range', min: 50, max: 160, step: 5, value: e.size, 'aria-label': '文字大小' });
    const setSize = v => { e.size = Math.max(50, Math.min(160, v)); out.textContent = e.size + '%'; range.value = e.size; schedule(); };
    range.addEventListener('input', () => setSize(+range.value));
    root.append(h('p', { class: 'ed-group-title' }, '⚙️ 進階設定（想調整再打開）'));
    root.append(section('③ 文字大小',
      h('div', { class: 'stepper' },
        h('button', { type: 'button', class: 'btn btn-ghost', 'aria-label': '字變小', onclick: () => setSize(e.size - 10) }, 'A－'),
        out,
        h('button', { type: 'button', class: 'btn btn-ghost', 'aria-label': '字變大', onclick: () => setSize(e.size + 10) }, 'A＋')),
      range));

    /* 4. 顏色 */
    const colors = h('div', { class: 'colors' });
    colors.append(h('button', { type: 'button', class: 'opt', 'aria-pressed': !e.ink ? 'true' : 'false', onclick: () => { e.ink = ''; build(); schedule(); } }, h('span', { class: 'ic' }, '🪄'), '自動'));
    INK_COLORS.forEach(c => colors.append(h('button', { type: 'button', class: 'color-btn', style: { background: c }, 'aria-label': '文字顏色 ' + c, 'aria-pressed': e.ink === c ? 'true' : 'false', onclick: () => { e.ink = c; build(); schedule(); } })));
    const picker = h('input', { type: 'color', value: e.ink || '#FFFFFF', 'aria-label': '其他顏色' });
    picker.addEventListener('input', () => { e.ink = picker.value; schedule(); });
    colors.append(h('label', { class: 'color-pick' }, picker, '其他顏色'));
    const fixedInk = { gold: '目前是「金色立體字」，字會固定是金色。', outline: '目前是「白字粗框」，字會固定是白色。' }[e.font];
    root.append(section('④ 文字顏色', colors, fixedInk ? h('p', { class: 'hint' }, fixedInk) : null));

    /* 5. 位置 */
    const posRow = h('div', { class: 'opts' });
    BH.POSITIONS.forEach(p => posRow.append(opt(p.label, e.pos === p.id, () => { e.pos = p.id; e.nudge = 0; dragMode = false; build(); schedule(); })));
    posRow.append(opt('用手指移動', e.pos === 'custom' || dragMode, () => { dragMode = !dragMode; if (dragMode) { setMini(false); toast('✋ 在預覽圖上點一下或拖曳，文字就會移到那裡。'); } build(); }, '✋'));
    const shade = h('input', { type: 'checkbox' }); shade.checked = !!e.shade;
    shade.addEventListener('change', () => { e.shade = shade.checked; schedule(); });
    root.append(section('⑤ 文字位置', posRow,
      dragMode ? h('p', { class: 'warn' }, '✋ 移動文字中：在上面的預覽圖點一下或拖曳。移好後按「✋ 用手指移動」結束。') : null,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { e.nudge = Math.max(-20, (e.nudge || 0) - 1); schedule(); } }, '⬆️ 往上一點'),
        h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { e.nudge = Math.min(20, (e.nudge || 0) + 1); schedule(); } }, '⬇️ 往下一點')),
      h('label', { class: 'check' }, shade, '文字後面加一層淡淡的底色，比較好讀')));

    /* 6. 文字樣式（10 種）＋描邊、陰影、直排 */
    const fonts = h('div', { class: 'opts wide style-opts' });
    BH.FONTS.forEach(f => {
      const b = opt(f.label, e.font === f.id, () => { e.font = f.id; build(); schedule(); });
      const sample = h('span', { class: 'font-sample st-' + f.id, style: { font: f.css.replace('{s}', 26) }, 'aria-hidden': 'true' }, '平安');
      b.append(sample);
      fonts.append(b);
    });
    const seg = (label, key, items) => h('div', { class: 'seg-row' }, h('span', { class: 'seg-label' }, label),
      h('div', { class: 'chips' }, items.map(([v, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': (e[key] || items[0][0]) === v ? 'true' : 'false', onclick: () => { e[key] = v; build(); schedule(); } }, t))));
    const vc = BH.verticalCheck(e.text, e.lang);
    root.append(section('⑥ 文字樣式', fonts,
      seg('外框', 'stroke', [['auto', '自動'], ['thick', '加粗'], ['off', '不要']]),
      seg('陰影', 'shadow', [['auto', '自動'], ['off', '不要']]),
      seg('排列', 'vertical', [[false, '橫排'], [true, '直排']]),
      e.vertical && !vc.ok ? h('p', { class: 'warn', id: 'vertNotice' }, `⚠️ ${vc.why}，所以這張圖目前還是橫排。你的「直排」設定有保留，換成中文短句就會直排。`) : null,
      h('p', { class: 'hint' }, '所有字型都內建在 App 裡，沒有網路也能用（SIL OFL 開源授權）。')));

    /* 7. 比例 */
    const ratios = h('div', { class: 'opts' });
    BH.RATIOS.forEach(r => ratios.append(opt(r.label, e.ratio === r.id, () => { e.ratio = r.id; build(); schedule(); }, r.icon, r.hint)));
    root.append(section('⑦ 圖片形狀', ratios));

    /* 8. 儲存 */
    const canShare = !!App || !window.claude && !!(navigator.canShare && navigator.share && window.File && navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' })] }));
    root.append(h('p', { class: 'ed-group-title' }, '💾 更多儲存方式'));
    root.append(section(App ? '⑧ 存到相簿、存到我的圖片' : '⑧ 存成 PNG／JPG、存到我的圖片',
      h('div', { class: 'save-row' },
        h('button', { type: 'button', class: 'btn', onclick: () => save('png') }, App ? '📥 存到相簿（PNG 高畫質）' : '⬇️ 存成 PNG'),
        h('button', { type: 'button', class: 'btn', onclick: () => save('jpg') }, App ? '📥 存到相簿（JPG 檔案小）' : '⬇️ 存成 JPG'),
        h('button', { type: 'button', class: 'btn btn-sage wide', onclick: saveToGallery }, '💾 存到「我的圖片」'),
        canShare ? h('button', { type: 'button', class: 'btn btn-ghost wide', onclick: share }, '📤 直接分享（LINE 等）') : null),
      h('p', { class: 'hint' }, App
        ? '「存到相簿」會存進手機相簿的「日日好圖」資料夾（Android 9 以下會改開分享選單，請選要存的位置）。「存到我的圖片」是存在 App 裡，方便之後重新編輯。'
        : isIOS ? 'iPhone 小提醒：按「存成 PNG」後，如果跳出圖片預覽，請按分享按鈕，再選「儲存影像」。也可以直接長按上面的預覽圖儲存。' : 'PNG 畫質最好；JPG 檔案比較小，傳 LINE 比較快。')));
  }

  function syncDragClass() { const pv = document.getElementById('pvZoom'); if (pv) pv.classList.toggle('is-drag', dragMode); }
  async function exportBlob(type, c0) {
    const c = document.createElement('canvas');
    await BH.renderCard(c, c0 || cfg());
    return BH.canvasToBlob(c, type === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
  }
  /* 匯出（編輯器與快速製圖共用）：onDone 在成功後呼叫，用來寫入創作紀錄 */
  async function exportSave(c0, type, onDone) {
    try {
      const blob = await exportBlob(type, c0);
      const r = await downloadBlob(blob, `baihua-祝福圖-${stamp()}.${type}`);
      if (r === 'declined') { toast('已取消儲存。'); return; }
      onDone && onDone();
      if (r === 'gallery') { toast('✅ 已存到手機相簿的「日日好圖」資料夾。'); return; }
      if (r === 'shared') { toast('請在分享選單選擇要存到哪裡，或直接傳給親友。'); return; }
      toast(`✅ 圖片已存好（${type.toUpperCase()}），可以到手機的「下載」或相簿找找看。`);
    } catch (err) {
      toast(App ? '❌ 沒有存進相簿，請再按一次。如果還是不行，請按「分享」再選要存的位置。' : '❌ 儲存沒有成功，請再按一次。如果還是不行，可以長按預覽圖片儲存。', true);
    }
  }
  function canShareFiles() {
    return !!App || (!window.claude && !!(navigator.canShare && navigator.share && window.File &&
      navigator.canShare({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' })] })));
  }
  async function exportShare(c0, onDone) {
    if (!canShareFiles()) { toast('這個瀏覽器不能直接分享圖片，已改成幫你存圖，存好後再到 LINE 傳送。'); return exportSave(c0, 'jpg', onDone); }
    try {
      const blob = await exportBlob('jpg', c0);
      if (App) {
        const res = App.shareImage(await blobToB64(blob), `rrht-${stamp()}.jpg`, 'image/jpeg');
        if (res !== 'ok') throw new Error(res);
        onDone && onDone();
        return;
      }
      const file = new File([blob], `baihua-祝福圖-${stamp()}.jpg`, { type: 'image/jpeg' });
      await navigator.share({ files: [file] });
      onDone && onDone();
      toast('✅ 已開啟分享。');
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      toast('❌ 分享沒有成功，請改用「存到手機」再傳送。', true);
    }
  }
  const logEditor = () => BH.App && BH.App.logHistory('editor');
  const save = type => exportSave(cfg(), type, logEditor);
  const share = () => exportShare(cfg(), logEditor);
  async function saveToGallery() {
    try {
      const blob = await exportBlob('png');
      const e = E();
      let photoBlob = null;
      if (e.tpl === 'photo') { try { photoBlob = await BH.Store.getFile(PHOTO_KEY); } catch (x) {} }
      await BH.Store.putImage({ id: 'img-' + Date.now(), createdAt: Date.now(), title: (e.text || '祝福圖').split('\n')[0].slice(0, 24), blob, editor: { ...e }, photoBlob });
      BH.Store.addFavText(e.text);
      BH.App && BH.App.logHistory('editor');
      toast('✅ 已存到「我的圖片」，回首頁按「我的圖片」就能看到。');
    } catch (err) {
      toast(App ? '❌ 這次沒有存進「我的圖片」，請改按「存到相簿」。' : '❌ 這台裝置暫時不能存到「我的圖片」，請改按「存成 PNG」下載。', true);
    }
  }

  /* ---------- 預覽：收起／展開、放大 ---------- */
  function setMini(mini) {
    const card = document.getElementById('previewCard');
    const btn = document.getElementById('pvToggle');
    card.classList.toggle('is-mini', mini);
    btn.textContent = mini ? '展開預覽' : '收起預覽';
    btn.setAttribute('aria-expanded', mini ? 'false' : 'true');
    try { localStorage.setItem('bhgs.pvMini.v1', mini ? '1' : '0'); } catch (e) {}
  }
  function openZoom(c) {
    if (!(c instanceof HTMLCanvasElement)) c = document.getElementById('editorCanvas');
    const img = document.getElementById('lbImg');
    try { img.src = c.toDataURL('image/jpeg', 0.9); } catch (e) { return; }
    document.getElementById('lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('lbClose').focus();
  }
  function closeZoom() {
    document.getElementById('lightbox').hidden = true;
    document.body.style.overflow = '';
  }
  function wireChrome() {
    if (wireChrome.done) return; wireChrome.done = true;
    let mini = false; try { mini = localStorage.getItem('bhgs.pvMini.v1') === '1'; } catch (e) {}
    setMini(mini);
    document.getElementById('pvToggle').addEventListener('click', () => setMini(!document.getElementById('previewCard').classList.contains('is-mini')));
    const pv = document.getElementById('pvZoom');
    pv.addEventListener('click', () => { if (!dragMode) openZoom(); });
    let dragging = false;
    const moveTo = ev => {
      const c = document.getElementById('editorCanvas'), r = c.getBoundingClientRect();
      const e = E(); e.pos = 'custom';
      e.cx = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      e.cy = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
      schedule();
    };
    pv.addEventListener('pointerdown', ev => { if (!dragMode) return; dragging = true; pv.setPointerCapture(ev.pointerId); moveTo(ev); ev.preventDefault(); });
    pv.addEventListener('pointermove', ev => { if (dragMode && dragging) { moveTo(ev); ev.preventDefault(); } });
    const end = () => { if (dragging) { dragging = false; build(); } };
    pv.addEventListener('pointerup', end); pv.addEventListener('pointercancel', end);
    document.getElementById('barPreview').addEventListener('click', () => openZoom());
    document.getElementById('barSave').addEventListener('click', () => save('png'));
    document.getElementById('barShare').addEventListener('click', share);
    /* 沒有分享功能的瀏覽器（例如電腦），分享鈕改成「存到我的圖片」 */
    if (!canShareFiles()) {
      const b = document.getElementById('barShare');
      b.textContent = '⭐ 收藏';
      b.removeEventListener('click', share);
      b.addEventListener('click', saveToGallery);
    }
  }

  /* 放大預覽：編輯器和快速製圖共用 */
  document.getElementById('lbClose').addEventListener('click', closeZoom);
  document.getElementById('lightbox').addEventListener('click', ev => { if (ev.target.id === 'lightbox' || ev.target.id === 'lbImg') closeZoom(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeZoom(); });
  window.addEventListener('hashchange', closeZoom);

  BH.Editor = {
    defaults, exportSave, exportShare, zoomCanvas: openZoom,
    /* 開啟編輯器；preset 可帶入製作步驟的設定 */
    async open(preset) {
      if (!BH.state.editor) BH.state.editor = defaults();
      if (preset) Object.assign(BH.state.editor, preset);
      dragMode = false;
      const e = BH.state.editor;
      if (e.tpl === 'photo' || e.usePhotoKey) {
        try {
          const key = e.usePhotoKey || PHOTO_KEY;
          const blob = await BH.Store.getFile(key);
          if (blob) {
            await setPhotoBlob(blob);
            if (key !== PHOTO_KEY) await BH.Store.putFile(PHOTO_KEY, blob);
            e.tpl = 'photo';
          } else if (e.tpl === 'photo') e.tpl = 'plain';
        } catch (x) { if (e.tpl === 'photo') e.tpl = 'plain'; }
        delete e.usePhotoKey;
      }
      wireChrome();
      const back = document.getElementById('editorBack');
      const fromQuick = BH.state.editorFrom === 'quick';
      back.href = fromQuick ? '#quick' : '#make';
      back.textContent = fromQuick ? '← 回到快速製圖' : '← 回到步驟';
      build(); schedule();
    },
    async loadRecord(rec) {
      BH.state.editor = { ...defaults(), ...rec.editor };
      if (rec.photoBlob) { await BH.Store.putFile(PHOTO_KEY, rec.photoBlob); await setPhotoBlob(rec.photoBlob); }
    }
  };
})();
