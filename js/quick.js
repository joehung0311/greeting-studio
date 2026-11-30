/* 日日好圖｜快速製圖（V1.2.2）
 * 選用途 → 選語言 → 自動配好底圖和祝福語 → 預覽 → 存圖或傳 LINE。
 * 想細調時按「進階編輯」，會帶著同一組設定進入編輯器。 */
window.BH = window.BH || {};
(function () {
  const { h, toast } = BH.UI;
  const COMMON = ['morning', 'noon', 'night', 'health', 'happy', 'thanks', 'birthday', 'weekend', 'cheer', 'care'];
  const RECENT_MAX = 6;

  function Q() {
    const st = BH.state;
    if (!st.quick) st.quick = { theme: null, lang: null, tpl: '', text: '', recentTpl: [], recentText: [], step: 'theme' };
    if (!st.quick.lang) st.quick.lang = BH.LANGS.some(l => l.id === st.lang && l.id !== 'none') ? st.lang : 'zh';
    return st.quick;
  }
  const persist = () => BH.App && BH.App.persist();

  /* ---------- 今日推薦 ----------
   * 只用國曆固定日期判斷（元旦、情人節、母親節、父親節、聖誕節）＋週末＋時段。
   * 農曆節日（春節、端午、中秋等）與節氣需要查證過的日期表，V1.2.5 再加入。 */
  function secondSundayOfMay(y) {
    const d = new Date(y, 4, 1); const first = (7 - d.getDay()) % 7 + 1; return first + 7;
  }
  function today(date) {
    const d = date || new Date(), m = d.getMonth() + 1, day = d.getDate(), hr = d.getHours(), wd = d.getDay();
    if (m === 1 && day === 1) return { theme: 'newyear', why: '今天是元旦' };
    if (m === 2 && day === 14) return { theme: 'valentine', why: '今天是情人節' };
    if (m === 5 && day === secondSundayOfMay(d.getFullYear())) return { theme: 'mother', why: '今天是母親節' };
    if (m === 8 && day === 8) return { theme: 'father', why: '今天是父親節' };
    if (m === 12 && (day === 24 || day === 25)) return { theme: 'xmas', why: day === 24 ? '今天是聖誕夜' : '今天是聖誕節' };
    if ((wd === 6 || wd === 0) && hr >= 8 && hr < 17) return { theme: 'weekend', why: '今天是週末' };
    if (hr >= 4 && hr < 11) return { theme: 'morning', why: '現在是早上' };
    if (hr >= 11 && hr < 14) return { theme: 'noon', why: '現在是中午' };
    if (hr >= 14 && hr < 18) return { theme: 'niceday', why: '現在是下午' };
    return { theme: 'night', why: '現在是晚上' };
  }

  /* ---------- 底圖候選：圖片底圖（V1.2.3）優先，再加上 Canvas 模板 ---------- */
  const CANVAS_BY_THEME = {
    night: ['night'], midautumn: ['night'], xmas: ['night', 'redgold'],
    newyear: ['redgold'], cny: ['redgold'], lantern: ['redgold'], wealth: ['redgold'], wish: ['redgold', 'sunrise'],
    funny: ['cat', 'dog'], care: ['tea', 'coffee'], noon: ['tea', 'coffee'], weather: ['tea', 'flowers'],
    birthday: ['rose', 'flowers'], valentine: ['rose'], mother: ['flowers', 'rose'], happy: ['rose', 'sunflower'],
    wisdom: ['mountain'], health: ['mountain', 'lotus'], qingming: ['mountain'], dragonboat: ['lotus', 'mountain'],
    chongyang: ['mountain', 'flowers'], father: ['mountain'], winter: ['tea'], thanks: ['flowers', 'tea']
  };
  const CANVAS_GENERIC = ['sunrise', 'flowers', 'sunflower', 'lotus', 'rose', 'mountain', 'tea', 'coffee'];
  function candidates(theme) {
    const imgs = BH.BGI ? BH.BGI.forTheme(theme).map(a => 'img:' + a.id) : [];
    const t = BH.findTheme(theme);
    const own = CANVAS_BY_THEME[theme] || (t ? [BH.resolveTpl(t.bg)] : []);
    const canvas = [...new Set(own.length ? own : CANVAS_GENERIC)];
    return { imgs, canvas };
  }
  function pickTpl(theme, avoid) {
    const { imgs, canvas } = candidates(theme);
    const recent = Q().recentTpl;
    const fresh = list => list.filter(x => x !== avoid && !recent.includes(x));
    let pool = fresh(imgs);
    if (!pool.length) pool = fresh(canvas);
    if (!pool.length) pool = [...imgs, ...canvas].filter(x => x !== avoid);
    if (!pool.length) pool = canvas.length ? canvas : ['sunrise'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function pickText(theme, lang, avoid) {
    const q = Q();
    const ex = [...q.recentText, avoid].filter(Boolean);
    let o = BH.G.pick({ theme, lang }, ex, true) || BH.G.pick({ theme, lang }, [avoid].filter(Boolean), true) || BH.G.pick({ theme, lang });
    return o ? o.r.text : '';
  }
  function remember(list, v) { if (!v) return; const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); list.unshift(v); list.length = Math.min(list.length, RECENT_MAX); }

  function cfg() {
    const q = Q();
    const t = BH.findTheme(q.theme) || {};
    return Object.assign(BH.Editor.defaults(), {
      tpl: q.tpl, color: t.color || 'warm', ratio: '1:1', text: q.text, sign: '', font: 'big', size: 100,
      ink: '', pos: 'auto', nudge: 0, shade: false, themeId: q.theme, lang: q.lang
    });
  }

  let token = 0;
  async function draw() {
    const c = document.getElementById('quickCanvas');
    if (!c) return;
    const my = ++token;
    const tmp = document.createElement('canvas');
    await BH.renderCard(tmp, cfg());
    if (my !== token) return;
    c.width = tmp.width; c.height = tmp.height;
    c.getContext('2d').drawImage(tmp, 0, 0);
  }

  function generate(keep) {
    const q = Q();
    /* keep：要保留的部分（'text' 只換圖、'tpl' 只換字） */
    const old = q.tpl;
    if (keep !== 'tpl') { q.tpl = pickTpl(q.theme, q.tpl); remember(q.recentTpl, q.tpl); }
    if (keep !== 'text') { q.text = pickText(q.theme, q.lang, q.text); remember(q.recentText, q.text); }
    if (keep === 'text' && q.tpl === old) toast('這個祝福目前只有這一張圖，可以按「進階編輯」換其他底圖。');
    persist();
  }

  /* ---------- 畫面 ---------- */
  function themeBtn(id, extra) {
    const t = BH.findTheme(id); if (!t) return null;
    return h('button', { type: 'button', class: 'q-theme' + (extra ? ' q-today' : ''), onclick: () => chooseTheme(id) },
      h('span', { class: 'ic', 'aria-hidden': 'true' }, t.icon), h('span', null, extra ? extra : t.label));
  }
  function chooseTheme(id) {
    const q = Q(); q.theme = id; q.step = 'result'; q.editing = false;
    generate(); render();
    window.scrollTo(0, 0);
  }

  function render() {
    const q = Q();
    const root = document.getElementById('quickRoot');
    root.innerHTML = '';
    /* 語言：一直都在上面，換語言會立刻換一句 */
    const langs = h('div', { class: 'chips q-langs', role: 'group', 'aria-label': '祝福語的語言' },
      BH.LANGS.filter(l => l.id !== 'none').map(l => h('button', { type: 'button', class: 'chip', 'aria-pressed': q.lang === l.id ? 'true' : 'false', onclick: () => {
        if (q.lang === l.id) return;
        q.lang = l.id; BH.state.lang = l.id;
        if (q.step === 'result') { q.text = pickText(q.theme, q.lang, ''); remember(q.recentText, q.text); q.editing = false; }
        persist(); render();
      } }, l.short)));

    if (q.step !== 'result' || !q.theme) {
      const tp = today();
      const t = BH.findTheme(tp.theme);
      root.append(
        h('h2', { class: 'q-h' }, '① 祝福語用哪種語言？'), langs,
        h('h2', { class: 'q-h' }, '② 今天想送什麼祝福？'),
        h('div', { class: 'q-grid' },
          themeBtn(tp.theme, `✨ 今日推薦：${t ? t.label : ''}`),
          COMMON.filter(id => id !== tp.theme).map(id => themeBtn(id))),
        h('details', { class: 'q-more' }, h('summary', null, '更多祝福和節日'),
          BH.THEME_GROUPS.map(g => h('div', null, h('p', { class: 'q-gtitle' }, `${g.icon} ${g.label}`),
            h('div', { class: 'q-grid small' }, g.items.filter(i => !COMMON.includes(i.id)).map(i => themeBtn(i.id)))))),
        h('p', { class: 'hint' }, `今日推薦的理由：${tp.why}。農曆節日（春節、端午、中秋等）之後的版本會加入。`));
      return;
    }

    const t = BH.findTheme(q.theme) || { label: '', icon: '' };
    const ta = h('textarea', { id: 'quickText', 'aria-label': '祝福文字' }); ta.value = q.text;
    ta.addEventListener('input', () => { q.text = ta.value; persist(); draw(); });
    const miss = BH.G.missingGlyphs(q.text);
    root.append(...[
      h('div', { class: 'q-top' },
        h('span', { class: 'q-now' }, `${t.icon} ${t.label}`),
        h('button', { type: 'button', class: 'btn btn-ghost btn-small nowrap', onclick: () => { q.step = 'theme'; persist(); render(); } }, '↩ 換用途')),
      langs,
      h('button', { type: 'button', class: 'pv-canvas q-canvas', 'aria-label': '點一下放大預覽', onclick: () => BH.Editor.zoomCanvas(document.getElementById('quickCanvas')) },
        h('canvas', { id: 'quickCanvas', width: 1080, height: 1080, 'aria-hidden': 'true' })),
      miss.length ? h('div', { class: 'warn' }, `⚠️ 這台裝置顯示不出「${miss.join('、')}」，請按「換一句話」。`) : null,
      h('div', { class: 'q-actions' },
        h('button', { type: 'button', class: 'btn btn-ghost', id: 'qNextBg', onclick: () => { generate('text'); render(); } }, '🖼️ 換一張圖'),
        h('button', { type: 'button', class: 'btn btn-ghost', id: 'qNextText', onclick: () => { generate('tpl'); render(); } }, '💬 換一句話'),
        h('button', { type: 'button', class: 'btn btn-ghost', id: 'qEdit', 'aria-expanded': q.editing ? 'true' : 'false', onclick: () => { q.editing = !q.editing; render(); if (q.editing) document.getElementById('quickText').focus(); } }, q.editing ? '✔️ 改好了' : '✏️ 改文字'),
        h('button', { type: 'button', class: 'btn btn-ghost', id: 'qAdvanced', onclick: toEditor }, '🎨 進階編輯')),
      q.editing ? h('div', { class: 'q-editbox' }, ta, h('p', { class: 'hint' }, '直接修改上面的字，預覽會跟著變。')) : null,
      h('div', { class: 'q-main' },
        h('button', { type: 'button', class: 'btn', id: 'qSave', onclick: () => BH.Editor.exportSave(cfg(), 'jpg', logIt) }, '💾 存到手機'),
        h('button', { type: 'button', class: 'btn btn-sage', id: 'qShare', onclick: () => BH.Editor.exportShare(cfg(), logIt) }, '📤 傳給親友（LINE）'))
    ].filter(Boolean));
    draw();
  }
  function logIt() {
    const q = Q(), t = BH.findTheme(q.theme) || {};
    const c = cfg();
    BH.Store.addHistory({ id: 'h' + Date.now(), at: Date.now(), kind: 'editor', sig: 'q|' + c.tpl + '|' + c.text, lines: [`快速製圖：${t.label || ''}`, `底圖：${BH.tplLabel ? BH.tplLabel(c.tpl) : c.tpl}`], text: c.text || '', editor: c });
  }
  function toEditor() {
    BH.state.editor = cfg();
    BH.state.editorFrom = 'quick';
    persist();
    location.hash = '#editor';
  }

  BH.Quick = { render, today, candidates, cfg };
})();
