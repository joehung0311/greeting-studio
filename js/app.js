/* baihua 長輩圖工作室｜主程式：首頁、六步驟、前往 AI 平台、系列圖片、我的圖片 */
(function () {
  const { h, toast, opt, downloadBlob, stamp } = BH.UI;
  const PLATFORMS = {
    chatgpt: { name: 'ChatGPT', url: 'https://chatgpt.com/', cls: 'btn-chatgpt', icon: '💬' },
    gemini: { name: 'Gemini', url: 'https://gemini.google.com/app', cls: 'btn-gemini', icon: '✨' }
  };
  const MAKER_PHOTO = 'maker-photo';
  const IS_APP_ENV = !!window.AndroidBridge;
  const STEP_COUNT = 6;

  function freshState() {
    return {
      v: 1, view: 'make', step: 1, maxStep: 1, started: false,
      theme: null, customTheme: '', bg: 'auto', customChar: '', hasPhoto: false,
      style: 'auto', color: 'auto', lang: 'zh', textMode: 'pick', textIdx: 0, text: '',
      font: 'big', pos: 'auto', baseOnly: false,
      gStyle: 'auto', gLen: 'all', gShown: [], gSeen: [], gKey: '', gMore: false, pendingLang: null, textGeneric: false, ratio: '1:1', count: 1,
      series: [], seriesSig: '', updatedAt: 0, editor: null
    };
  }
  BH.state = Object.assign(freshState(), BH.Store.loadState() || {});
  /* V1.1.1：金門話暫停開放（還沒有足夠的祝福語語料），之前選金門話的改回繁體中文 */
  const LANG_OK = id => BH.LANGS.some(l => l.id === id);
  if (!LANG_OK(BH.state.lang)) {
    const old = { kinmen: '金門話', matsu: '馬祖語' }[BH.state.lang] || '原本選的語言';
    BH.state.langNotice = `${old}目前暫停開放，這次先改用繁體中文。你可以在第 4 步改選台語、英文等其他語言，或用「自己輸入」打任何語言。`;
    BH.state.lang = 'zh'; BH.state.textMode = 'pick'; BH.state.text = ''; BH.state.series = []; BH.state.seriesSig = '';
  }
  if (BH.state.pendingLang && !LANG_OK(BH.state.pendingLang)) BH.state.pendingLang = null;
  if (BH.state.editor && BH.state.editor.lang && !LANG_OK(BH.state.editor.lang) && BH.state.editor.lang !== 'none') BH.state.editor.lang = 'zh';
  const S = () => BH.state;

  function persist() { S().updatedAt = Date.now(); BH.Store.saveState(S()); }

  /* ---------- 小工具 ---------- */
  function twoTap(btn, confirmLabel, action) {
    if (btn.dataset.armed === '1') { btn.dataset.armed = ''; btn.textContent = btn.dataset.old; action(); return; }
    btn.dataset.old = btn.textContent;
    btn.dataset.armed = '1'; btn.textContent = confirmLabel;
    setTimeout(() => { if (btn.dataset.armed === '1') { btn.dataset.armed = ''; btn.textContent = btn.dataset.old; } }, 5000);
  }
  async function copyText(text) {
    if (window.AndroidBridge) { try { if (window.AndroidBridge.copyText(text)) return true; } catch (e) {} }
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* 改用備用方式 */ }
    try {
      const ta = h('textarea', { readonly: true, style: { position: 'fixed', top: '0', left: '0', opacity: '0', fontSize: '16px' } });
      ta.value = text; document.body.append(ta);
      ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function resetText() {
    const st = S();
    if (st.lang === 'none') { st.text = ''; st.textGeneric = false; return; }
    if (st.textMode === 'custom' && (st.text || '').trim()) return;
    const o = st.theme ? BH.G.pick({ theme: st.theme, lang: st.lang, style: st.gStyle || 'auto', len: st.gLen || 'all' }) : null;
    st.textMode = 'pick'; st.text = o ? o.r.text : ''; st.textGeneric = !!(o && o.group === 'generic');
    st.gShown = [];
  }
  function themeByHour() {
    const hr = new Date().getHours();
    if (hr >= 4 && hr < 11) return 'morning';
    if (hr >= 11 && hr < 14) return 'noon';
    if (hr >= 14 && hr < 18) return 'niceday';
    return 'night';
  }

  /* ---------- 路由 ---------- */
  const VIEWS = ['home', 'quick', 'make', 'editor', 'gallery'];
  function route() {
    let v = (location.hash || '#home').slice(1);
    if (!VIEWS.includes(v)) v = 'home';
    VIEWS.forEach(n => { document.getElementById('view-' + (n === 'make' ? 'maker' : n)).hidden = n !== v; });
    document.getElementById('topHome').hidden = v === 'home';
    document.body.classList.toggle('has-bar', v === 'editor');
    if (v === 'home') renderHome();
    if (v === 'quick') { S().view = 'quick'; S().started = true; BH.Quick.render(); persist(); }
    if (v === 'make') { S().view = 'make'; renderMaker(); }
    if (v === 'editor') { S().view = 'editor'; S().started = true; BH.Editor.open(); persist(); }
    if (v === 'gallery') renderGallery();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------- 首頁 ---------- */
  function renderHome() {
    const st = S();
    if (st.langNotice && !renderHome.told) { renderHome.told = true; setTimeout(() => toast('📌 ' + st.langNotice), 400); }
    const btn = document.getElementById('entryContinue');
    const hint = document.getElementById('continueHint');
    const has = st.started && (st.theme || st.editor || (st.quick && st.quick.theme));
    btn.disabled = !has;
    if (has) {
      const t = BH.themeOf(st);
      const d = new Date(st.updatedAt || Date.now());
      const qt = st.quick && BH.findTheme(st.quick.theme);
      const md = `${d.getMonth() + 1}/${d.getDate()}`;
      hint.textContent = st.view === 'quick' && qt ? `快速製圖：${qt.label}（${md}）`
        : st.view === 'editor' ? `編輯中的圖片（${md}）`
        : `第 ${st.step} 步：${t ? t.label : '尚未選祝福'}（${md}）`;
    } else hint.textContent = '還沒有製作紀錄';
  }
  document.getElementById('entryStart').addEventListener('click', ev => {
    ev.preventDefault();
    const keepEditor = S().editor, keepQuick = S().quick;
    if (S().theme) logHistory('auto');
    BH.state = freshState(); BH.state.editor = keepEditor; BH.state.quick = keepQuick; BH.state.started = true;
    BH.Store.deleteFile(MAKER_PHOTO).catch(() => {});
    persist();
    if (location.hash === '#make') route(); else location.hash = '#make';
  });
  document.getElementById('entryContinue').addEventListener('click', () => {
    location.hash = { editor: '#editor', quick: '#quick' }[S().view] || '#make';
  });

  /* ---------- 六步驟 ---------- */
  function sumOf(n) {
    const st = S();
    switch (n) {
      case 1: { const t = BH.themeOf(st); return t ? `${t.icon || ''} ${t.label}` : ''; }
      case 2: { const b = BH.findBg(BH.resolveBg(st)); return b ? (st.bg === 'auto' ? `幫我搭配：${b.label}` : `${b.icon} ${b.label}`) : ''; }
      case 3: { const s = BH.find(BH.STYLES, st.style); const c = BH.find(BH.COLORS, st.color); return `${s.label}${st.color !== 'auto' ? '・' + c.label : ''}`; }
      case 4: { const l = BH.find(BH.LANGS, st.lang); return st.lang === 'none' ? '不加文字' : `${l.short}：${(st.text || '（還沒填）').replace(/\n/g, ' ').slice(0, 18)}${st.baseOnly ? '（只做底圖）' : ''}`; }
      case 5: return `${BH.find(BH.RATIOS, st.ratio).label}・${st.count} 張`;
      default: return '';
    }
  }
  function renderHeads() {
    const st = S();
    for (let n = 1; n <= STEP_COUNT; n++) {
      const li = document.getElementById('step' + n);
      li.classList.toggle('is-open', st.step === n);
      li.classList.toggle('is-done', n < st.maxStep || (n === st.maxStep && n < st.step));
      li.querySelector('.step-sum').textContent = st.step === n ? '' : (n <= st.maxStep ? sumOf(n) : '');
      li.querySelector('.step-head').disabled = n > st.maxStep;
      li.querySelector('.step-head').setAttribute('aria-expanded', st.step === n ? 'true' : 'false');
    }
    document.getElementById('progressText').textContent = `第 ${st.step} 步／共 ${STEP_COUNT} 步`;
    document.getElementById('progressFill').style.width = (st.step / STEP_COUNT * 100) + '%';
  }
  function renderMaker() {
    renderHeads();
    const body = document.getElementById('body' + S().step);
    body.innerHTML = '';
    [null, step1, step2, step3, step4, step5, step6][S().step](body);
  }
  function openStep(n, scroll = true) {
    const st = S();
    st.step = n; st.maxStep = Math.max(st.maxStep, n); st.started = true;
    persist(); renderMaker();
    if (scroll) requestAnimationFrame(() => document.getElementById('step' + n).scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  const next = n => openStep(n + 1);
  document.querySelectorAll('.step-head').forEach(btn => btn.addEventListener('click', () => {
    const n = +btn.closest('.step').dataset.step;
    if (n !== S().step) openStep(n);
  }));
  function nextBtn(n, label) {
    return h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-block', onclick: () => next(n) }, label || '下一步 ▶'));
  }
  function group(label, icon, open, picked, ...kids) {
    const d = h('details', { class: 'group' + (picked ? ' is-picked' : '') }, h('summary', null, h('span', { 'aria-hidden': 'true' }, icon), label + (picked ? `（已選：${picked}）` : '')), h('div', { class: 'group-body' }, ...kids));
    if (open) d.open = true;
    return d;
  }

  /* STEP 1 */
  function step1(body) {
    const st = S();
    body.append(h('p', { class: 'hint' }, '先點一個分類，再點想送的祝福，會自動到下一步。'));
    BH.THEME_GROUPS.forEach(g => {
      const picked = g.items.find(t => t.id === st.theme);
      const grid = h('div', { class: 'opts' });
      g.items.forEach(t => grid.append(opt(t.label, st.theme === t.id, () => {
        st.theme = t.id; resetText(); next(1);
      }, t.icon)));
      body.append(group(g.label, g.icon, !!picked, picked && picked.label, grid));
    });
    const input = h('input', { type: 'text', placeholder: '例如：恭喜孫子考上大學', 'aria-label': '自訂祝福主題', maxlength: 30 });
    input.value = st.customTheme || '';
    body.append(group('自訂祝福主題', '✏️', st.theme === 'custom', st.theme === 'custom' ? st.customTheme : '',
      h('p', { class: 'hint' }, '想送的祝福上面沒有？在這裡打幾個字就好。'), input,
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => {
        const v = input.value.trim();
        if (!v) { toast('請先打上想送的祝福主題喔！', true); input.focus(); return; }
        st.theme = 'custom'; st.customTheme = v; resetText(); next(1);
      } }, '使用這個主題 ▶'))));
    if (st.theme) body.append(nextBtn(1));
  }

  /* STEP 2 */
  function step2(body) {
    const st = S();
    const autoBg = BH.findBg(BH.themeOf(st) ? BH.themeOf(st).bg : 'sunrise');
    body.append(h('div', { class: 'opts wide' }, opt('幫我搭配', st.bg === 'auto', () => { st.bg = 'auto'; next(2); }, '🪄', `依祝福自動選：${autoBg ? autoBg.label : '日出'}`, 'auto')));
    BH.BG_GROUPS.forEach(g => {
      const picked = g.items.find(b => b.id === st.bg);
      const grid = h('div', { class: 'opts' });
      g.items.forEach(b => grid.append(opt(b.label, st.bg === b.id, () => {
        st.bg = b.id;
        if (b.photo || b.custom) { persist(); renderMaker(); requestAnimationFrame(() => { const el = document.getElementById(b.photo ? 'uploadBox' : 'charBox'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); }
        else next(2);
      }, b.icon)));
      body.append(group(g.label, g.icon, !!picked, picked && picked.label, grid));
    });
    const bg = BH.findBg(st.bg);
    if (bg && bg.custom) {
      const ci = h('input', { type: 'text', placeholder: '例如：戴著草帽、笑咪咪的胖胖小熊貓', 'aria-label': '描述你的角色', maxlength: 60 });
      ci.value = st.customChar || '';
      ci.addEventListener('input', () => { st.customChar = ci.value; persist(); });
      body.append(h('div', { class: 'upload', id: 'charBox' }, h('label', { class: 'field-label' }, '✏️ 用幾個字描述你的角色'), ci,
        h('p', { class: 'hint' }, '請描述自己想像的角色，不要使用卡通或電影裡的知名角色。')));
    }
    if (bg && bg.photo) body.append(uploadBox());
    body.append(nextBtn(2));
  }
  function uploadBox() {
    const st = S();
    const box = h('div', { class: 'upload', id: 'uploadBox' });
    const prev = h('div', { class: 'upload-preview' });
    const draw = async () => {
      box.innerHTML = '';
      let blob = null;
      try { blob = await BH.Store.getFile(MAKER_PHOTO); } catch (e) {}
      st.hasPhoto = !!blob;
      prev.innerHTML = '';
      if (blob) prev.append(h('img', { src: URL.createObjectURL(blob), alt: '你選的照片' }));
      const input = h('input', { type: 'file', accept: 'image/*', 'aria-label': '選擇照片', onchange: async ev => {
        const f = ev.target.files[0]; if (!f) return;
        try {
          const b = await BH.loadImageFile(f);
          await BH.Store.putFile(MAKER_PHOTO, b);
          toast('✅ 照片放好了！');
        } catch (e) { toast('這張照片打不開，請換一張試試看。', true); }
        persist(); draw();
      } });
      box.append(h('label', { class: 'field-label' }, '📷 放上你的照片'), prev,
        h('div', { class: 'btn-row' },
          h('label', { class: 'btn file-btn' }, blob ? '🔄 更換照片' : '📷 選擇照片', input),
          blob ? h('button', { type: 'button', class: 'btn btn-danger', onclick: async () => { await BH.Store.deleteFile(MAKER_PHOTO).catch(() => {}); toast('照片已移除。'); draw(); } }, '🗑️ 移除照片') : null),
        h('p', { class: 'notice' }, '🔒 照片只存在這台手機或電腦裡，不會自動上傳到任何地方。'),
        h('p', { class: 'warn' }, '📌 如果之後要用 ChatGPT 或 Gemini 製作，到了那邊要自己再上傳一次這張照片（按輸入框旁邊的「＋」）。'));
    };
    draw();
    return box;
  }

  /* STEP 3 */
  function step3(body) {
    const st = S();
    const grid = h('div', { class: 'opts' });
    BH.STYLES.forEach(s => grid.append(opt(s.label, st.style === s.id, () => { st.style = s.id; persist(); renderMaker(); }, s.icon, s.id === 'auto' ? `會用：${BH.find(BH.STYLES, BH.resolveStyle({ ...st, style: 'auto' })).label}` : '', s.id === 'auto' ? 'auto' : '')));
    body.append(grid);
    const cgrid = h('div', { class: 'opts' });
    BH.COLORS.forEach(c => {
      const b = opt(c.label, st.color === c.id, () => { st.color = c.id; persist(); renderMaker(); });
      b.prepend(h('span', { class: 'swatch', 'aria-hidden': 'true' }, h('i', { style: { background: c.sw[0] } }), h('i', { style: { background: c.sw[1] } })));
      cgrid.append(b);
    });
    body.append(group('配色（可以不用選）', '🎨', st.color !== 'auto', st.color !== 'auto' ? BH.find(BH.COLORS, st.color).label : '', cgrid));
    body.append(nextBtn(3));
  }

  /* STEP 4（V1.0.1：多語言祝福語卡片） */
  const BATCH = 6;
  const gOpts = () => ({ theme: S().theme, lang: S().lang, style: S().gStyle || 'auto', len: S().gLen || 'all' });
  const GROUP_TITLE = {
    best: '✅ 最符合你的選擇', theme: '同一個祝福的其他句子', mine: '⭐ 我的常用祝福語',
    generic: '📌 通用祝福（這個祝福的句子不夠時，用意思相近的通用句子）'
  };
  function findRecord(lang, text) {
    return BH.G.all(lang).find(r => r.text === text) || BH.G.mine(lang).find(r => r.text === text) || null;
  }
  function isMine(lang, text) { return BH.Store.getMyGreetings().some(m => m.lang === lang && m.text === text); }
  function toggleMine(r) {
    const st = S();
    const hit = BH.Store.getMyGreetings().find(m => m.lang === r.lang && m.text === r.text);
    if (hit) { BH.Store.removeMyGreeting(hit.id); toast('已從「我的常用祝福語」移除。'); }
    else { BH.Store.addMyGreeting({ lang: r.lang, text: r.text, zh: r.zh, theme: st.theme, fromId: r.id }); toast('⭐ 已收藏到「我的常用祝福語」。'); }
  }
  function applyLang(id, keepText) {
    const st = S();
    st.lang = id; st.pendingLang = null; st.gShown = []; st.gSeen = []; st.gMore = false;
    if (keepText) st.textMode = 'custom';
    else { st.textMode = 'pick'; st.text = ''; resetText(); }
    persist(); renderMaker();
  }
  function requestLang(id) {
    const st = S();
    if (id === st.lang) { st.pendingLang = null; persist(); renderMaker(); return; }
    if (st.textMode === 'custom' && (st.text || '').trim()) { st.pendingLang = id; persist(); renderMaker(); return; }
    applyLang(id, false);
  }
  function badgeRow(r, group) {
    const b = [];
    const lbl = BH.G.REVIEW_LABEL[r.review];
    if (r.review === 'pending') b.push(h('span', { class: 'badge badge-warn' }, '待覆核'));
    else if (lbl && r.review !== 'mine') b.push(h('span', { class: 'badge badge-ok' }, lbl));
    if (r.unit === 'word') b.push(h('span', { class: 'badge badge-soft' }, '單詞'));
    if (group === 'generic') b.push(h('span', { class: 'badge' }, '通用祝福'));
    if (r.mine) b.push(h('span', { class: 'badge' }, '我的常用'));
    if (r.origin && /sticker-studio/.test(r.origin)) b.push(h('span', { class: 'badge badge-soft' }, '來自貼圖工作室'));
    if (r.style && !r.mine) b.push(h('span', { class: 'badge badge-soft' }, (BH.G.STYLES.find(s => s.id === r.style) || {}).label));
    return b.length ? h('span', { class: 'g-badges' }, b) : null;
  }
  function greetingCard(o, onPick) {
    const st = S(), r = o.r;
    const selected = r.text === st.text;
    const starred = isMine(r.lang, r.text);
    return h('div', { class: 'g-card' + (selected ? ' is-on' : '') + (r.review === 'pending' ? ' is-pending' : '') },
      h('button', { type: 'button', class: 'g-pick', 'aria-pressed': selected ? 'true' : 'false', onclick: () => onPick(o) },
        h('span', { class: 'g-text' }, r.text),
        r.zh && r.zh !== r.text ? h('span', { class: 'g-zh' }, '華語：' + r.zh) : null,
        r.tl ? h('span', { class: 'g-zh' }, (r.lang === 'kinmen' ? '臺羅（金門腔）：' : '臺羅：'), h('span', { class: 'g-tl' }, r.tl)) : null,
        r.taipei && r.differs ? h('span', { class: 'g-zh' }, '臺北說法：' + r.taipei.join('／')) : null,
        badgeRow(r, o.group)),
      h('button', { type: 'button', class: 'g-star', 'aria-label': starred ? '取消收藏' : '收藏這句', onclick: () => { toggleMine(r); renderMaker(); } }, starred ? '★ 已收藏' : '☆ 收藏'));
  }

  function step4(body) {
    const st = S();
    st.gStyle = st.gStyle || 'auto'; st.gLen = st.gLen || 'all';
    if (st.textMode === 'pick' && !st.text && st.theme && st.lang !== 'none') resetText();
    if (st.langNotice) body.append(h('div', { class: 'warn ask', role: 'status' }, h('p', null, '📌 ' + st.langNotice),
      h('button', { type: 'button', class: 'btn btn-ghost btn-small', onclick: () => { st.langNotice = ''; persist(); renderMaker(); } }, '知道了')));
    body.append(h('span', { class: 'field-label' }, '🗣️ 用什麼語言？'));
    const lg = h('div', { class: 'opts' });
    BH.LANGS.forEach(l => lg.append(opt(l.label, (st.pendingLang || st.lang) === l.id, () => requestLang(l.id))));
    body.append(lg);
    if (st.pendingLang) {
      const name = BH.find(BH.LANGS, st.pendingLang).short;
      body.append(h('div', { class: 'warn ask', role: 'alert' },
        h('p', null, `你自己打了「${st.text.replace(/\n/g, ' ').slice(0, 20)}」，改成${name}之後要怎麼處理？`),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn btn-sage', onclick: () => applyLang(st.pendingLang, true) }, '保留我打的字'),
          h('button', { type: 'button', class: 'btn', onclick: () => applyLang(st.pendingLang, false) }, `換成${name}的推薦句`),
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { st.pendingLang = null; persist(); renderMaker(); } }, '先不要換語言'))));
    }
    if (st.lang === 'none') {
      body.append(h('p', { class: 'notice' }, '好的，圖片上不放任何文字。之後也可以用「現成底圖製作」自己加字。'));
      body.append(nextBtn(4)); return;
    }
    if (st.lang === 'taigi') body.append(h('p', { class: 'notice' }, '📌 台語句子沿用貼圖工作室的語料，用字依教育部《臺灣台語常用詞辭典》。綠色標籤是查核層級（辭典詞目、辭典例句、逐詞查核）；橘色「待覆核」的句子還沒請老師確認，網站不會自動幫你選。'));
    if (st.lang === 'kinmen') body.append(h('p', { class: 'notice' }, '📌 金門話沿用貼圖工作室的語料，全部取自教育部詞彙方言差調查的「金門」說法。這些是單詞（例如「勞力」＝謝謝），不是整句；想說更多可以自己輸入，再按「收藏」存起來。'));

    /* 目前文字 */
    body.append(h('label', { class: 'field-label', for: 'mkText' }, '💬 圖片上的文字（可以直接修改）'));
    const ta = h('textarea', { id: 'mkText', placeholder: '點下面的句子，或在這裡自己打字' });
    ta.value = st.text || '';
    ta.addEventListener('input', () => { st.text = ta.value; st.textMode = 'custom'; st.textGeneric = false; persist(); renderHeads(); });
    body.append(ta);
    const rec = st.text ? findRecord(st.lang, st.text) : null;
    if (rec && rec.zh && rec.zh !== rec.text) body.append(h('p', { class: 'hint' }, `華語意思：${rec.zh}（只給你看，不會放進圖片）`));
    const miss = BH.G.missingGlyphs(st.text);
    if (miss.length) {
      const fixed = BH.G.toVariant(st.text);
      body.append(h('div', { class: 'warn' },
        h('p', null, `⚠️ 這台裝置的字型顯示不出「${miss.join('、')}」，做成圖片會變成方塊。`),
        fixed !== st.text ? h('button', { type: 'button', class: 'btn btn-sage', onclick: () => { st.text = fixed; st.textMode = 'custom'; persist(); renderMaker(); toast('已改成教育部辭典列出的異用字寫法。'); } }, `改成「${fixed.replace(/\n/g, ' ')}」`) : h('p', null, '請改用其他寫法，或換一句。')));
    }
    if (rec && rec.review === 'pending') body.append(h('p', { class: 'hint warn-text' }, '⚠️ 這句的用字還在待覆核，請確認後再使用。'));
    if (st.textGeneric) body.append(h('p', { class: 'hint' }, '📌 這句是通用祝福（這個祝福的專屬句子不夠）。'));
    body.append(h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { st.textMode = 'custom'; st.text = ''; st.textGeneric = false; persist(); renderMaker(); requestAnimationFrame(() => document.getElementById('mkText').focus()); } }, '✏️ 自己輸入'),
      h('button', { type: 'button', class: 'btn btn-ghost', disabled: !(st.text || '').trim(), onclick: () => { const r = rec || { lang: st.lang, text: st.text.trim(), zh: '' }; if (isMine(st.lang, r.text)) toast('這句已經在「我的常用祝福語」裡了。'); else { toggleMine(r); } renderMaker(); } }, '☆ 收藏目前文字')));

    /* 風格與長度 */
    body.append(h('span', { class: 'field-label' }, '🎨 祝福風格'));
    body.append(h('div', { class: 'chips' }, BH.G.STYLES.map(s => h('button', { type: 'button', class: 'chip', 'aria-pressed': st.gStyle === s.id ? 'true' : 'false', onclick: () => { st.gStyle = s.id; st.gShown = []; if (st.textMode === 'pick') resetText(); persist(); renderMaker(); } }, `${s.icon} ${s.label}`))));
    body.append(h('div', { class: 'chips' }, BH.G.LENS.map(l => h('button', { type: 'button', class: 'chip', 'aria-pressed': st.gLen === l.id ? 'true' : 'false', onclick: () => { st.gLen = l.id; st.gShown = []; if (st.textMode === 'pick') resetText(); persist(); renderMaker(); } }, l.label))));

    /* 句子卡片 */
    const pool = BH.G.pool(gOpts());
    const key = JSON.stringify(gOpts());
    if (st.gKey !== key) { st.gKey = key; st.gSeen = []; st.gShown = []; st.gMore = false; }
    const nextBatch = seen => pool.filter(o => !seen.includes(o.r.id)).slice(0, BATCH).map(o => o.r.id);
    if (!st.gShown || !st.gShown.length) st.gShown = nextBatch(st.gSeen || []);
    const t = BH.themeOf(st);
    const lname = BH.find(BH.LANGS, st.lang).short;
    const wrap = h('div', { class: 'g-wrap', id: 'gCards' });
    if (!pool.length) {
      wrap.append(h('div', { class: 'empty' }, `目前沒有「${t ? t.label : ''}」的${lname}${st.lang === 'kinmen' ? '單詞' : '句子'}。請在上面自己輸入，或到下面「我的常用祝福語」新增。`));
    } else {
      const visible = st.gMore ? pool : pool.filter(o => st.gShown.includes(o.r.id));
      const batchNo = Math.floor((st.gSeen || []).length / BATCH) + 1;
      wrap.append(h('p', { class: 'hint' }, st.gMore ? `「${t ? t.label : ''}」的${lname}句子，全部 ${pool.length} 句：` : `「${t ? t.label : ''}」的${lname}推薦（第 ${batchNo} 批，共 ${pool.length} 句）。點一下就會套用。`));
      let last = '';
      const grid = h('div', { class: 'g-grid' });
      visible.forEach(o => {
        if (o.group !== last) { grid.append(h('p', { class: 'g-group' }, GROUP_TITLE[o.group])); last = o.group; }
        grid.append(greetingCard(o, picked => {
          st.text = picked.r.text; st.textMode = 'pick'; st.textGeneric = picked.group === 'generic';
          persist(); renderMaker(); toast(picked.r.review === 'pending' ? '已套用。這句待覆核，請確認用字。' : '✅ 已套用這句。');
        }));
      });
      wrap.append(grid);
    }
    const recCount = pool.filter(o => BH.G.isRecommendable(o.r)).length;
    wrap.append(h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn btn-sage', disabled: !recCount, onclick: () => {
        const o = BH.G.pick(gOpts(), [st.text], true);
        if (!o) { toast('這個語言目前沒有可以自動推薦的句子，請自己點選或輸入。', true); return; }
        st.text = o.r.text; st.textMode = 'pick'; st.textGeneric = o.group === 'generic'; persist(); renderMaker(); toast('🪄 幫你選好了！');
      } }, '🪄 幫我選一句'),
      h('button', { type: 'button', class: 'btn btn-sage', disabled: pool.length <= BATCH, onclick: () => {
        st.gSeen = [...new Set((st.gSeen || []).concat(st.gShown))];
        let nb = nextBatch(st.gSeen);
        if (!nb.length) { st.gSeen = []; nb = nextBatch([]); toast(`全部 ${pool.length} 句都看過了，從第一批重新開始。`); }
        st.gShown = nb; st.gMore = false; persist(); renderMaker();
        requestAnimationFrame(() => document.getElementById('gCards').scrollIntoView({ behavior: 'smooth', block: 'start' }));
      } }, '🔄 換一批'),
      h('button', { type: 'button', class: 'btn btn-ghost', disabled: pool.length <= BATCH, onclick: () => { st.gMore = !st.gMore; persist(); renderMaker(); } }, st.gMore ? '➖ 收起' : '➕ 查看更多')));
    if (!recCount && pool.length) wrap.append(h('p', { class: 'hint' }, '這些句子都還在待覆核，所以「幫我選一句」不能用，請自己點選並確認。'));
    body.append(wrap);

    body.append(myGreetingsBox());

    body.append(h('span', { class: 'field-label' }, '🔤 字體'));
    const fg = h('div', { class: 'opts wide' });
    BH.FONTS.forEach(f => {
      const b = opt(f.label + (f.id === 'big' ? '（推薦）' : ''), st.font === f.id, () => { st.font = f.id; persist(); renderMaker(); });
      b.append(h('span', { class: 'font-sample', style: { font: f.css.replace('{s}', 24), color: f.id === 'gold' ? '#C08A10' : '' }, 'aria-hidden': 'true' }, '平安'));
      fg.append(b);
    });
    body.append(fg);
    body.append(h('span', { class: 'field-label' }, '📍 文字位置'));
    const pg = h('div', { class: 'opts' });
    BH.POSITIONS.forEach(p => pg.append(opt(p.label, st.pos === p.id, () => { st.pos = p.id; persist(); renderMaker(); })));
    body.append(pg);
    const cb = h('input', { type: 'checkbox' }); cb.checked = !!st.baseOnly;
    cb.addEventListener('change', () => { st.baseOnly = cb.checked; persist(); renderHeads(); });
    body.append(h('label', { class: 'check' }, cb, h('span', null, '只請 AI 畫底圖，字我稍後自己加', h('small', { style: { display: 'block', fontWeight: 500 } }, 'AI 有時會寫錯字，勾這個比較保險。做好的底圖可以拿回本站加字。'))));
    body.append(nextBtn(4));
  }

  /* 我的常用祝福語：收藏、新增、修改、刪除、依語言分類 */
  function myGreetingsBox() {
    const st = S();
    const all = BH.Store.getMyGreetings();
    const mine = all.filter(m => m.lang === st.lang);
    const lname = BH.find(BH.LANGS, st.lang).short;
    const list = h('ul', { class: 'mine-list' });
    if (!mine.length) list.append(h('li', { class: 'hint' }, `還沒有${lname}的常用祝福語。可以在句子卡片按「☆ 收藏」，或在下面新增。`));
    mine.forEach(m => {
      const li = h('li', { class: 'mine-item' + (m.text === st.text ? ' is-on' : '') },
        h('span', { class: 'mine-text' }, m.text, m.zh ? h('small', null, '華語：' + m.zh) : null),
        h('span', { class: 'mine-actions' },
          h('button', { type: 'button', class: 'btn btn-small', onclick: () => { st.text = m.text; st.textMode = 'pick'; st.textGeneric = false; persist(); renderMaker(); toast('✅ 已套用。'); } }, '套用'),
          h('button', { type: 'button', class: 'btn btn-ghost btn-small', onclick: () => {
            const ed = li.querySelector('.mine-edit');
            if (ed) { ed.remove(); return; }
            const t = h('textarea', { 'aria-label': '修改文字' }); t.value = m.text;
            const z = h('input', { type: 'text', 'aria-label': '華語意思', placeholder: '華語意思（可不填）' }); z.value = m.zh || '';
            li.append(h('div', { class: 'mine-edit' }, t, ['taigi', 'kinmen'].includes(m.lang) ? z : null,
              h('button', { type: 'button', class: 'btn btn-small', onclick: () => {
                if (!t.value.trim()) { toast('文字不能是空的喔。', true); return; }
                BH.Store.updateMyGreeting(m.id, { text: t.value.trim(), zh: z.value.trim() }); renderMaker(); toast('✅ 已修改。');
              } }, '💾 儲存修改')));
          } }, '修改'),
          h('button', { type: 'button', class: 'btn btn-danger btn-small', onclick: ev => twoTap(ev.currentTarget, '再按一次刪除', () => { BH.Store.removeMyGreeting(m.id); renderMaker(); toast('🗑️ 已刪除。'); }) }, '刪除')));
      list.append(li);
    });
    const counts = BH.LANGS.filter(l => l.id !== 'none').map(l => [l, all.filter(m => m.lang === l.id).length]).filter(([, n]) => n);
    const addT = h('textarea', { 'aria-label': '新增常用祝福語', placeholder: `新增一句${lname}祝福語` });
    const addZ = h('input', { type: 'text', 'aria-label': '華語意思', placeholder: '華語意思（可不填，只給自己看）' });
    const local = ['taigi', 'kinmen'].includes(st.lang);
    return group(`我的常用祝福語（${lname} ${mine.length} 句）`, '⭐', st.lang === 'kinmen' || mine.length > 0, '',
      counts.length ? h('p', { class: 'hint' }, '已收藏：' + counts.map(([l, n]) => `${l.short} ${n} 句`).join('、') + '。這裡只顯示目前語言的句子。') : null,
      list,
      h('label', { class: 'field-label' }, '➕ 新增一句'), addT, local ? addZ : null,
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => {
        const v = addT.value.trim();
        if (!v) { toast('請先打上要新增的祝福語。', true); addT.focus(); return; }
        BH.Store.addMyGreeting({ lang: st.lang, text: v, zh: local ? addZ.value : '', theme: '' });
        st.gShown = []; persist(); renderMaker(); toast('⭐ 已新增到「我的常用祝福語」。');
      } }, '存到我的常用')),
      h('p', { class: 'hint' }, '常用祝福語只存在這台裝置，換手機或清除瀏覽器資料會不見。'));
  }

  /* STEP 5 */
  function step5(body) {
    const st = S();
    body.append(h('span', { class: 'field-label' }, '📐 圖片形狀'));
    const rg = h('div', { class: 'opts' });
    BH.RATIOS.forEach(r => rg.append(opt(r.label, st.ratio === r.id, () => { st.ratio = r.id; persist(); renderMaker(); }, r.icon, r.hint + (r.id === '1:1' ? '（推薦）' : ''))));
    body.append(rg);
    body.append(h('span', { class: 'field-label' }, '🔢 做幾張？'));
    const cg = h('div', { class: 'opts' });
    BH.COUNTS.forEach(c => cg.append(opt(c.label, st.count === c.id, () => { st.count = c.id; persist(); renderMaker(); }, null, c.hint)));
    body.append(cg);
    if (st.count > 1) body.append(h('p', { class: 'notice' }, st.count === 7
      ? '每一張都是獨立的圖片（不會拼成九宮格）。會自動排好星期一到星期日的不同祝福語，畫風保持一致，可以一張一張做。'
      : `每一張都是獨立的圖片（不會拼成九宮格），會自動換不同的祝福語和畫面，可以一張一張做。`));
    body.append(nextBtn(5, '完成設定，看看結果 ▶'));
  }

  /* STEP 6 */
  function ensureSeries() {
    const st = S();
    if (st.count <= 1) return;
    const sig = BH.seriesSig(st);
    if (st.seriesSig !== sig || !st.series || st.series.length !== st.count) {
      st.series = BH.buildSeries(st); st.seriesSig = sig; persist();
    }
  }
  function step6(body) {
    const st = S();
    if (!st.theme) {
      body.append(h('p', { class: 'warn' }, '還沒選要送什麼祝福喔！'), h('button', { type: 'button', class: 'btn btn-block', onclick: () => openStep(1) }, '回到第 1 步'));
      return;
    }
    ensureSeries();
    /* 確認清單：祝福主題、圖片主題、畫風、祝福語、尺寸與張數 */
    const dl = h('dl', { class: 's-list' }, BH.summaryRows(st).map(([k, v]) => h('div', { class: 's-row' }, h('dt', null, k), h('dd', null, v))));
    body.append(h('div', { class: 'summary' }, dl));

    const target = st.count > 1 ? (st.series.find(i => !i.done) || st.series[0]) : null;
    const tag = target ? `（第 ${target.idx + 1} 張）` : '';
    const guideSlot = h('div', { id: 'guideSlot' });
    /* 1. 主要功能：用現成底圖立即製作 */
    body.append(h('div', { class: 'make-main' },
      h('button', { type: 'button', class: 'btn', id: 'btnMakeNow', onclick: () => toEditor(target) }, h('span', null, `🖼️ 立即製作圖片${tag}`), h('span', { class: 'sub' }, '（使用現成底圖）')),
      h('p', { class: 'hint' }, '不用登入、不用 AI，馬上就能存圖、傳 LINE。')));
    /* 2、3. 選用：外部 AI 平台 */
    body.append(h('div', { class: 'ai-box' },
      h('h3', null, '✨ 進階 AI 創作（選用）'),
      h('p', { class: 'hint' }, IS_APP_ENV ? '會自動複製繪圖指令，再打開 ChatGPT 或 Gemini（瀏覽器或對方的 App）。可能要先登入，每天能做的數量也有限制。' : '會自動複製繪圖指令，再另開 ChatGPT 或 Gemini 網站。可能要先登入，每天能做的數量也有限制。'),
      h('div', { class: 'actions' },
        h('button', { type: 'button', class: 'btn btn-chatgpt', onclick: () => goAI('chatgpt', target, guideSlot) }, h('span', null, '💬 進階 AI 創作：'), h('span', { class: 'keep' }, `ChatGPT${tag}`)),
        h('button', { type: 'button', class: 'btn btn-gemini', onclick: () => goAI('gemini', target, guideSlot) }, h('span', null, '✨ 進階 AI 創作：'), h('span', { class: 'keep' }, `Gemini${tag}`)))));
    body.append(guideSlot);
    /* 4. 修改設定 */
    body.append(h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: () => openStep(1) }, '✏️ 修改設定')));

    if (st.count > 1) body.append(seriesList());
    /* 5. 查看完整繪圖指令 */
    const pre = h('div', { class: 'prompt-box' }, BH.buildPrompt(st, target || undefined));
    body.append(group('查看完整繪圖指令', '📄', false, '', h('p', { class: 'hint' }, '這是要交給 ChatGPT／Gemini 的文字說明，一般不用看，也不需要修改。'), pre,
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: async () => toast(await copyText(BH.buildPrompt(st, target || undefined)) ? '✅ 已複製。' : '自動複製沒有成功，請長按上面的文字，選「全選」再「拷貝」。', false) }, '📋 複製這段文字'))));
  }

  function toEditor(item) {
    const st = S();
    const bgId = item ? item.bg : BH.resolveBg(st);
    const tpl = BH.resolveTpl(bgId);
    const preset = {
      tpl, color: BH.resolveColor(st), ratio: st.ratio,
      text: st.lang === 'none' ? '' : (item ? item.text : st.text),
      font: st.font, pos: st.pos, size: 100, ink: '', nudge: 0, shade: tpl === 'photo',
      themeId: item ? item.themeId : st.theme, lang: st.lang === 'none' ? 'zh' : st.lang, textIdx: st.textIdx || 0
    };
    if (tpl === 'photo') preset.usePhotoKey = MAKER_PHOTO;
    BH.state.editor = Object.assign(BH.Editor.defaults(), preset);
    BH.state.editorFrom = 'make';
    logHistory('editor');
    persist();
    location.hash = '#editor';
  }

  async function goAI(key, item, slot) {
    const st = S();
    const p = PLATFORMS[key];
    const text = BH.buildPrompt(st, item || undefined);
    const ok = await copyText(text);
    logHistory(key);
    const bg = BH.findBg(item ? item.bg : BH.resolveBg(st));
    const needPhoto = bg && bg.photo;
    const isPhone = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const g = h('div', { class: 'guide', role: 'region', 'aria-label': `前往 ${p.name} 的說明` });
    if (ok) {
      g.append(h('h3', null, '✅ 已經幫你複製好了！'),
        h('p', { class: 'big-msg' }, `祝福圖的製作內容已複製，請開啟 ${p.name}，貼上後按送出，就可以開始製作圖片。`));
    } else {
      const ta = h('textarea', { readonly: true, 'aria-label': '製作內容' }); ta.value = text;
      g.append(h('h3', null, '📋 請手動複製這段文字'),
        h('p', { class: 'big-msg' }, '自動複製沒有成功，沒關係！請照著做：'),
        h('p', null, isPhone ? '長按下面框框裡的文字 → 選「全選」→ 再選「拷貝」。' : '按下面的「全選文字」，再按鍵盤 Ctrl＋C（Mac 按 ⌘＋C）。'),
        ta, h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); } }, '🔲 全選文字')));
    }
    g.append(h('a', { class: `btn btn-block ${p.cls}`, href: p.url, target: '_blank', rel: 'noopener' }, IS_APP_ENV ? `${p.icon} 打開 ${p.name}` : `${p.icon} 打開 ${p.name}（另開新視窗）`));
    if (IS_APP_ENV) g.append(h('p', { class: 'hint' }, `會離開日日好圖，用瀏覽器或 ${p.name} App 打開。做完後回到日日好圖即可，進度會保存。`));
    g.append(h('ol', { class: 'how' },
      needPhoto ? h('li', null, h('span', null, h('span', { class: 'how-ic' }, '📷 '), `先按輸入框旁邊的「＋」，上傳你剛剛選的照片。`)) : null,
      h('li', null, h('span', null, h('span', { class: 'how-ic' }, '👆 '), `打開 ${p.name} 後，點一下畫面最下面的輸入框。`)),
      h('li', null, h('span', null, h('span', { class: 'how-ic' }, '📋 '), isPhone ? '長按輸入框，選「貼上」。' : '按鍵盤 Ctrl＋V（Mac 按 ⌘＋V）貼上。')),
      h('li', null, h('span', null, h('span', { class: 'how-ic' }, '⬆️ '), '按送出（箭頭按鈕），等圖片慢慢出現，大約要 1 分鐘。')),
      h('li', null, h('span', null, h('span', { class: 'how-ic' }, '💾 '), isPhone ? '圖片出來後，長按圖片選「儲存」，或按下載按鈕。' : '圖片出來後，按圖片上的下載按鈕儲存。'))));
    g.append(h('p', { class: 'warn' }, `⚠️ ${p.name} 是外部網站，可能需要先登入，每天能做的圖片數量也有限制，這是對方平台的規定。本站不會自動幫你送出，也不會直接產生圖片。`));
    if (st.baseOnly || st.lang === 'none') g.append(h('p', { class: 'notice' }, '💡 底圖做好、存到手機後，可以回到本站，用「使用現成底圖製作」→「🤖 用 AI 做好的底圖」自己加字。'));
    const row = h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-ghost', onclick: async () => toast(await copyText(text) ? '✅ 已再複製一次。' : '自動複製沒有成功，請用上面的方法手動複製。', !ok) }, '📋 再複製一次'));
    if (item) row.append(h('button', { type: 'button', class: 'btn btn-sage', onclick: () => { item.done = true; persist(); renderMaker(); toast(`✅ 第 ${item.idx + 1} 張標記完成！`); } }, '✓ 這張做好了'));
    g.append(row);
    slot.innerHTML = ''; slot.append(g);
    requestAnimationFrame(() => g.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function seriesList() {
    const st = S();
    const wrap = h('div', null, h('h2', { class: 'sec-title' }, `📚 ${st.count} 張圖片，一張一張做`),
      h('p', { class: 'hint' }, `已完成 ${st.series.filter(i => i.done).length}／${st.count} 張。進度會自動保存。`));
    const list = h('div', { class: 'series' });
    st.series.forEach(item => {
      const bg = BH.findBg(item.bg);
      const slot = h('div');
      const card = h('div', { class: 's-card' + (item.done ? ' is-done' : '') },
        h('h3', null, `第 ${item.idx + 1} 張／共 ${st.count} 張｜${item.label}`, item.done ? h('span', { class: 'badge' }, '✓ 已完成') : null),
        st.lang !== 'none' ? h('div', { class: 's-text' }, item.text ? `「${item.text}」` : '（還沒有文字）') : null,
        st.lang !== 'none' && !item.text ? h('p', { class: 'warn' }, `📌 ${BH.find(BH.LANGS, st.lang).short}目前沒有「${item.label}」已確認、可以直接推薦的句子（沒有收錄，或還在待覆核）。請按「✏️ 修改這張」補上文字，網站不會自己亂寫。`) : null,
        item.generic ? h('p', { class: 'hint' }, '📌 這張用的是通用祝福。') : null,
        h('p', { class: 'hint' }, `畫面：${bg ? bg.label : ''}${item.note ? '・' + item.note : ''}`),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn btn-chatgpt', onclick: () => goAI('chatgpt', item, slot) }, '💬 ChatGPT'),
          h('button', { type: 'button', class: 'btn btn-gemini', onclick: () => goAI('gemini', item, slot) }, '✨ Gemini'),
          h('button', { type: 'button', class: 'btn btn-sage', onclick: () => toEditor(item) }, '🖼️ 現成底圖')),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => { item.done = !item.done; persist(); renderMaker(); } }, item.done ? '↩️ 取消完成' : '✓ 標記完成'),
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: ev => toggleEdit(item, ev.target.closest('.s-card')) }, '✏️ 修改這張'),
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: () => {
            const others = st.series.filter(x => x !== item).map(x => x.text);
            const o = st.lang === 'none' ? null : BH.G.pick({ theme: item.themeId, lang: st.lang, style: st.gStyle || 'auto', len: st.gLen || 'all' }, others.concat(item.text), true);
            if (o && !(st.count === 7 && o.group === 'generic')) { item.text = o.r.text; item.generic = o.group === 'generic'; item.needText = false; }
            item.done = false; persist(); renderMaker();
            toast(o ? `🔁 第 ${item.idx + 1} 張換了新的祝福語，可以重新製作。` : `🔁 第 ${item.idx + 1} 張已重設為未完成。沒有其他可推薦的句子，請用「修改這張」換文字。`);
          } }, '🔁 重新製作')),
        slot);
      list.append(card);
    });
    wrap.append(list);
    return wrap;
  }
  function toggleEdit(item, card) {
    const old = card.querySelector('.s-edit');
    if (old) { old.remove(); return; }
    const st = S();
    const ta = h('textarea', { 'aria-label': '這張的祝福文字' }); ta.value = item.text || '';
    const sel = h('select', { 'aria-label': '這張的畫面' });
    BH.BG_GROUPS.forEach(g => {
      const og = h('optgroup', { label: g.label });
      g.items.filter(b => !b.custom).forEach(b => { const o = h('option', { value: b.id }, b.label); if (b.id === item.bg) o.selected = true; og.append(o); });
      sel.append(og);
    });
    const cands = st.lang === 'none' ? [] : BH.G.pool({ theme: item.themeId, lang: st.lang, style: 'auto', len: 'all' })
      .filter(o => !(st.count === 7 && o.group === 'generic')).slice(0, 12);
    const box = h('div', { class: 's-edit' },
      st.lang !== 'none' ? [h('label', { class: 'field-label' }, '這張的祝福文字'), ta] : null,
      cands.length ? [h('p', { class: 'hint' }, `可以點選「${item.label}」的句子（標「待覆核」的請自己確認用字）：`),
        h('div', { class: 'chips' }, cands.map(o => h('button', { type: 'button', class: 'chip', onclick: () => { ta.value = o.r.text; } }, o.r.text.replace(/\n/g, ' / ') + (o.r.review === 'pending' ? '（待覆核）' : ''))))] : null,
      h('label', { class: 'field-label' }, '這張的畫面'), sel,
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn', onclick: () => {
        item.text = ta.value.trim(); item.generic = false; item.needText = !item.text; item.bg = sel.value; item.done = false; persist(); renderMaker(); toast(`✅ 第 ${item.idx + 1} 張已更新。`);
      } }, '💾 儲存這張')));
    card.append(box);
  }

  /* ---------- 快速搭配、重新製作 ---------- */
  document.getElementById('btnQuick').addEventListener('click', () => {
    const st = S();
    if (!st.theme) { st.theme = themeByHour(); resetText(); }
    if (st.lang !== 'none' && !st.text) resetText();
    st.maxStep = STEP_COUNT;
    toast('🪄 已經幫你全部搭配好了！');
    openStep(6);
  });
  document.getElementById('btnRestart').addEventListener('click', ev => twoTap(ev.currentTarget, '再按一次確定重新製作', () => {
    if (S().theme) logHistory('auto');
    const keepEditor = S().editor;
    BH.state = freshState(); BH.state.editor = keepEditor; BH.state.started = true;
    BH.Store.deleteFile(MAKER_PHOTO).catch(() => {});
    persist(); renderMaker(); window.scrollTo(0, 0);
    toast('已重新開始，請從第 1 步選祝福。');
  }));

  /* ---------- 創作紀錄 ---------- */
  const SNAP_KEYS = ['theme', 'customTheme', 'bg', 'customChar', 'style', 'color', 'lang', 'textMode', 'textIdx', 'text', 'font', 'pos', 'baseOnly', 'ratio', 'count', 'gStyle', 'gLen'];
  function logHistory(kind) {
    const st = S();
    if (kind === 'editor' && location.hash === '#editor') {
      const e = st.editor || {};
      BH.Store.addHistory({ id: 'h' + Date.now(), at: Date.now(), kind: 'editor', sig: 'e|' + e.tpl + '|' + e.text, lines: [`現成底圖：${BH.tplLabel(e.tpl)}`], text: e.text || '', editor: { ...e } });
      return;
    }
    if (!st.theme) return;
    const snap = {}; SNAP_KEYS.forEach(k => { snap[k] = st[k]; });
    BH.Store.addHistory({ id: 'h' + Date.now(), at: Date.now(), kind, sig: JSON.stringify(snap), lines: BH.summaryLines(st), text: st.text || '', snap });
  }

  /* ---------- 我的圖片（V1.2.4：分成「已存圖片」和「創作設定紀錄」兩頁） ---------- */
  const urls = [];
  const IS_APP = BH.UI.isApp;
  let galleryTab = (() => { try { return localStorage.getItem('bhgs.galleryTab') || 'images'; } catch (e) { return 'images'; } })();
  function setGalleryTab(t) {
    galleryTab = t; try { localStorage.setItem('bhgs.galleryTab', t); } catch (e) {}
    [['images', 'tabImages', 'panelImages'], ['history', 'tabHistory', 'panelHistory']].forEach(([id, tab, panel]) => {
      const on = id === t;
      document.getElementById(tab).setAttribute('aria-selected', on ? 'true' : 'false');
      document.getElementById(tab).setAttribute('aria-pressed', on ? 'true' : 'false');
      document.getElementById(panel).hidden = !on;
    });
  }
  document.getElementById('tabImages').addEventListener('click', () => setGalleryTab('images'));
  document.getElementById('tabHistory').addEventListener('click', () => setGalleryTab('history'));
  const hm = d => `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  async function renderGallery() {
    document.getElementById('galleryNotice').textContent = IS_APP
      ? '📌 圖片和紀錄存在這支手機的「日日好圖」App 裡，不會上傳。解除安裝 App 或清除 App 資料時會一起刪除，重要的圖片請按「📥 存到相簿」。'
      : '📌 圖片和紀錄只存在這台手機或電腦的瀏覽器裡，不會上傳。清除瀏覽器資料或換一台裝置，紀錄可能會消失，重要的圖片請記得下載。';
    urls.splice(0).forEach(u => URL.revokeObjectURL(u));
    const grid = document.getElementById('galleryGrid');
    grid.innerHTML = '';
    let imgs = [], failed = false;
    try { imgs = await BH.Store.getImages(); }
    catch (e) { failed = true; grid.append(h('div', { class: 'empty' }, IS_APP ? '這次讀不到已存的圖片，請關掉 App 再打開試試看。做好的圖可以直接按「存圖」存到相簿。' : '這個瀏覽器不能保存圖片（可能是無痕模式）。做好的圖請直接下載。')); }
    if (!imgs.length && !failed) grid.append(h('div', { class: 'empty' }, '還沒有已存的圖片。在編輯器按「💾 更多儲存方式」→「存到我的圖片」，就會出現在這裡。'));
    imgs.forEach(rec => {
      const u = URL.createObjectURL(rec.blob); urls.push(u);
      grid.append(h('div', { class: 'g-item' },
        h('img', { src: u, alt: rec.title || '祝福圖', loading: 'lazy' }),
        h('div', { class: 'g-meta' }, `${hm(new Date(rec.createdAt))}｜${rec.title || ''}`),
        h('div', { class: 'g-actions' },
          h('button', { type: 'button', class: 'btn', onclick: async () => { try { const r = await downloadBlob(rec.blob, `baihua-祝福圖-${stamp()}.png`); toast(r === 'declined' ? '已取消。' : r === 'gallery' ? '✅ 已存到手機相簿的「日日好圖」資料夾。' : r === 'shared' ? '請在分享選單選擇要存到哪裡。' : '✅ 已開始下載。'); } catch (e) { toast(IS_APP ? '❌ 沒有存成功，請再試一次。' : '❌ 下載沒有成功，請再試一次。', true); } } }, IS_APP ? '📥 存到相簿' : '⬇️ 下載'),
          h('button', { type: 'button', class: 'btn btn-sage', onclick: async () => { await BH.Editor.loadRecord(rec); persist(); location.hash = '#editor'; } }, '✏️ 重新編輯'),
          h('button', { type: 'button', class: 'btn btn-danger wide', onclick: ev => twoTap(ev.currentTarget, '⚠️ 再按一次確定刪除', async () => {
            try { await BH.Store.deleteImage(rec.id); toast('🗑️ 已刪除這張圖片。'); } catch (e) { toast('刪除沒有成功，請再試一次。', true); }
            renderGallery();
          }) }, '🗑️ 刪除這張圖片'))));
    });

    const hl = document.getElementById('historyList');
    hl.innerHTML = '';
    const hist = BH.Store.getHistory();
    if (!hist.length) hl.append(h('li', null, h('span', { class: 'h-text' }, '還沒有創作設定紀錄。')));
    hist.forEach(item => {
      hl.append(h('li', null,
        h('span', { class: 'h-text' },
          h('span', { class: 'h-title' }, (item.lines || []).join('｜')),
          h('span', { class: 'h-sub' }, `${hm(new Date(item.at))}　${item.text ? '「' + item.text.replace(/\n/g, ' ') + '」' : ''}`)),
        h('div', { class: 'h-actions' },
          h('button', { type: 'button', class: 'btn btn-small', onclick: () => {
            if (item.kind === 'editor') { BH.state.editor = { ...BH.Editor.defaults(), ...item.editor }; if (BH.state.editor.tpl === 'photo') BH.state.editor.tpl = 'plain'; persist(); location.hash = '#editor'; return; }
            const keepEditor = S().editor;
            BH.state = Object.assign(freshState(), item.snap, { editor: keepEditor, started: true, step: 6, maxStep: 6 });
            persist(); location.hash = '#make';
          } }, '🔁 用原設定再做'),
          h('button', { type: 'button', class: 'btn btn-danger btn-small', onclick: ev => twoTap(ev.currentTarget, '⚠️ 再按一次確定刪除', () => { BH.Store.removeHistory(item.id); toast('🗑️ 已刪除這筆紀錄（圖片不受影響）。'); renderGallery(); }) }, '🗑️ 刪除紀錄'))));
    });
    document.getElementById('tabImages').textContent = `🖼️ 已存圖片（${imgs.length}）`;
    document.getElementById('tabHistory').textContent = `📝 設定紀錄（${hist.length}）`;
    setGalleryTab(galleryTab);
  }
  document.getElementById('btnClearAll').addEventListener('click', ev => {
    const hint = document.getElementById('clearConfirmHint');
    hint.hidden = false;
    twoTap(ev.currentTarget, '⚠️ 確定清除', async () => {
      await BH.Store.clearAll();
      BH.state = freshState();
      hint.hidden = true;
      toast('🗑️ 已清除全部紀錄。');
      renderGallery();
    });
  });

  BH.App = { persist, logHistory, toast };
  /* 先等內建字型和圖片底圖清單（都在本機，通常不到半秒），最多等 2 秒 */
  Promise.race([Promise.all([BH.G.fontsReady, BH.BGI ? BH.BGI.ready : null]), new Promise(r => setTimeout(r, 2000))]).then(route);
})();
