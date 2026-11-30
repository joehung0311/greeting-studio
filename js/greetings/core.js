/* baihua 長輩圖工作室｜祝福語引擎（V1.0.1）
 * 負責：註冊各語言資料、展開成完整紀錄、依「主題 × 語言 × 長度 × 風格」排序推薦、換一批不重複。
 *
 * 每筆紀錄展開後都有：
 *   id, lang, theme, style, text, zh（地方語言的華語意思）, len（short/long）,
 *   source（參考來源）, review（na / dict / verified / pending / mine）
 */
window.BH = window.BH || {};
(function () {
  const G = BH.G = { data: {}, meta: {} };

  G.LANG_NAMES = { zh: '繁體中文', taigi: '台語', kinmen: '金門話', en: '英文', ja: '日文', ko: '韓文', zhen: '中英雙語' };
  G.STYLES = [
    { id: 'auto', label: '自動搭配', icon: '🪄' },
    { id: 't', label: '傳統吉祥', icon: '🧧' },
    { id: 'w', label: '溫馨關懷', icon: '🤗' },
    { id: 'f', label: '幽默有趣', icon: '😄' },
    { id: 'p', label: '勵志正能量', icon: '💪' },
    { id: 'z', label: '人生智慧', icon: '📜' },
    { id: 's', label: '簡單問候', icon: '👋' }
  ];
  G.LENS = [{ id: 'all', label: '不限長短' }, { id: 'short', label: '簡短祝福' }, { id: 'long', label: '完整句子' }];
  G.REVIEW_LABEL = { na: '', dict: '辭典原句', verified: '已覆核', pending: '待覆核', mine: '我的常用',
    headword: '✓ 辭典詞目', example: '✓ 辭典例句', words: '✓ 逐詞查核', dialect: '✓ 教育部方言差', manual: '⚠ 人工確認' };
  /* 可被「幫我選一句」自動推薦的狀態，以及排序強度（越大越優先） */
  const STRENGTH = { headword: 3, example: 3, dialect: 3, dict: 3, verified: 3, mine: 3, na: 2, words: 2 };

  /* 「自動搭配」時，各主題優先的風格 */
  const DAILY = ['w', 'p', 's'];
  G.THEME_STYLE = {
    morning: DAILY, noon: ['w', 's'], night: ['w', 's'], niceday: DAILY, weekend: ['w', 'f', 's'],
    wd1: DAILY, wd2: DAILY, wd3: DAILY, wd4: DAILY, wd5: DAILY, wd6: DAILY, wd7: DAILY,
    health: ['w', 't'], happy: ['w', 's'], thanks: ['w', 'z'], wish: ['t', 'w'], wealth: ['t', 'f'],
    cheer: ['p', 'w'], birthday: ['t', 'w'], care: ['w', 's'], weather: ['w'], funny: ['f'], wisdom: ['z'],
    newyear: ['t', 'w'], cny: ['t', 'w'], lantern: ['t', 'w'], qingming: ['w', 'z'], dragonboat: ['t', 'w'],
    midautumn: ['t', 'w'], chongyang: ['t', 'w'], winter: ['w', 't'], mother: ['w'], father: ['w'],
    xmas: ['w', 't'], valentine: ['w', 'z'], _general: ['w', 's'], custom: ['w', 't']
  };
  /* 主題沒有句子時，改用「語意相關」的通用祝福。星期不會互相借用。 */
  G.RELATED = {
    wd1: ['morning'], wd2: ['morning'], wd3: ['morning'], wd4: ['morning'], wd5: ['morning', 'weekend'], wd6: ['weekend'], wd7: ['weekend'],
    noon: ['niceday'], niceday: ['morning'], weekend: ['niceday'],
    wish: ['wealth'], wealth: ['wish'], care: ['weather', 'health'], weather: ['care'], happy: ['niceday'],
    newyear: ['cny'], cny: ['newyear'], lantern: ['cny'], chongyang: ['health'], winter: ['weather'],
    mother: ['thanks'], father: ['thanks'], birthday: ['health', 'happy'], funny: ['happy']
  };

  const PUNCT = /[\s，。！？、；：「」『』（）,.!?;:'"…~～\-—]/g;
  function lenOf(lang, text) {
    const first = String(text).split('\n')[0];
    if (lang === 'en') return first.split(/\s+/).filter(Boolean).length <= 5 ? 'short' : 'long';
    const n = first.replace(PUNCT, '').length;
    const limit = { ko: 9, ja: 12 }[lang] || 8;
    return n <= limit ? 'short' : 'long';
  }

  /* 註冊資料
   * 一般語言：{ theme: ['風格|文字', ...] }；雙語：'風格|中文||English'
   * 地方語言：{ theme: [[風格, 文字, 華語意思, 覆核狀態?, 來源?], ...] } */
  G.register = function (lang, meta, themes) {
    G.meta[lang] = meta;
    const list = [];
    Object.entries(themes).forEach(([theme, arr]) => {
      arr.forEach((e, i) => {
        let style, text, zh = '', review = meta.review || 'na', source = meta.source || '';
        if (Array.isArray(e)) {
          [style, text, zh] = e;
          if (e[3]) review = e[3];
          if (e[4]) source = e[4];
        } else {
          const k = e.indexOf('|');
          style = e.slice(0, k); text = e.slice(k + 1);
          if (lang === 'zhen') { const [a, b] = text.split('||'); text = a + '\n' + b; }
        }
        list.push({ id: `${lang}-${theme}-${String(i + 1).padStart(2, '0')}`, lang, theme, style, text, zh, len: lenOf(lang, text), source, review });
      });
    });
    G.data[lang] = list;
  };

  /* V1.0.2：註冊共用語料（baihua-lang-corpus/1.0，見 shared/README.md）
   * 只取有 greeting.themes 的項目；一個項目可對應多個主題。保留原始 check（查核層級）、來源與出處。 */
  G.shared = {};
  G.registerShared = function (corpus) {
    G.shared[corpus.lang] = corpus;
    G.meta[corpus.lang] = { source: corpus.about, review: 'pending' };
    const list = [];
    corpus.items.forEach(it => {
      if (!it.greeting) return;
      it.greeting.themes.forEach(theme => {
        const extra = it.sticker || it.extra || {};
        list.push({
          id: `${corpus.lang}-${it.id}@${theme}`, srcId: it.id, lang: corpus.lang, theme, style: it.greeting.style,
          text: it.text, zh: it.zh, tl: it.tl || '', len: lenOf(corpus.lang, it.text),
          source: [it.source && it.source.name, it.source && it.source.code].filter(Boolean).join(' '),
          origin: it.origin, review: it.check, unit: it.unit || 'phrase',
          taipei: extra.taipei || null, differs: !!extra.differs, note: it.note || ''
        });
      });
    });
    G.data[corpus.lang] = list;
  };

  G.all = lang => G.data[lang] || [];
  G.isRecommendable = r => !!r && r.review in STRENGTH;
  G.strength = r => STRENGTH[r && r.review] || 0;

  /* 我的常用祝福語 → 轉成紀錄 */
  G.mine = function (lang) {
    const list = (BH.Store && BH.Store.getMyGreetings) ? BH.Store.getMyGreetings() : [];
    return list.filter(m => !lang || m.lang === lang).map(m => ({
      id: m.id, lang: m.lang, theme: m.theme || '', style: 'w', text: m.text, zh: m.zh || '',
      len: lenOf(m.lang, m.text), source: '使用者自行新增', review: 'mine', mine: true
    }));
  };

  /* 推薦清單：回傳 [{ r, group }]，group = best / theme / mine / generic */
  G.pool = function ({ theme, lang, style = 'auto', len = 'all' }) {
    if (!lang || lang === 'none') return [];
    const all = G.all(lang);
    const prefer = style !== 'auto' ? [style] : (G.THEME_STYLE[theme] || ['w']);
    const styleScore = r => { const i = prefer.indexOf(r.style); return i < 0 ? 0 : 3 - Math.min(i, 2); };
    const lenOk = r => len === 'all' || r.len === len;
    const styleOk = r => style === 'auto' || r.style === style;
    /* 先看「已確認」，再看「用途（風格）是否符合」，最後保持語料原本的排列順序 */
    const rank = (a, b) => ((G.strength(b) > 0) - (G.strength(a) > 0)) || (styleScore(b) - styleScore(a)) || 0;
    const exact = theme && theme !== 'custom' ? all.filter(r => r.theme === theme) : [];
    const best = exact.filter(r => styleOk(r) && lenOk(r)).sort(rank);
    const rest = exact.filter(r => !best.includes(r)).sort((a, b) => (lenOk(b) - lenOk(a)) || rank(a, b));
    const mine = G.mine(lang).filter(m => !m.theme || m.theme === theme || m.theme === '_any');
    const out = [];
    best.forEach(r => out.push({ r, group: 'best' }));
    rest.forEach(r => out.push({ r, group: 'theme' }));
    mine.forEach(r => out.push({ r, group: 'mine' }));
    /* 通用祝福：相關主題 → 通用。星期主題只會借「早安／週末」，不會借其他星期 */
    const genericThemes = (G.RELATED[theme] || []).concat('_general');
    const seen = new Set(out.map(o => o.r.text));
    genericThemes.forEach(t => all.filter(r => r.theme === t).sort(rank).forEach(r => {
      if (!seen.has(r.text) && !(theme && /^wd\d$/.test(theme) && /^wd\d$/.test(r.theme))) {
        seen.add(r.text);
        out.push({ r, group: 'generic' });
      }
    }));
    return out;
  };

  /* 自動選一句：只從可正式推薦的句子挑（地方語言的「待覆核」不會被自動選用） */
  G.pick = function (opts, exclude = [], random = false) {
    /* 只挑已確認的句子；手機字型顯示不出來的字（例如「𠢕」）先跳過 */
    const cands = G.pool(opts).filter(o => G.isRecommendable(o.r) && !exclude.includes(o.r.text) && !G.missingGlyphs(o.r.text).length);
    if (!cands.length) return null;
    const firstGroup = cands[0].group;
    const top = cands.filter(o => o.group === firstGroup).slice(0, random ? 4 : 1);
    return top[random ? Math.floor(Math.random() * top.length) : 0];
  };

  /* 舊介面相容：可推薦文字清單 */
  BH.greetings = function (themeId, lang) {
    return G.pool({ theme: themeId, lang: lang || 'zh' }).filter(o => G.isRecommendable(o.r)).map(o => o.r.text);
  };

  /* 罕用字檢查：手機字型若沒有某個字（例如台語「𠢕」），畫面和圖片會變成方塊。
   * 用 Canvas 比對「該字」與「一定不存在的字」的畫法，一樣就代表顯示不出來。 */
  const glyphCache = {};
  G.missingGlyphs = function (text) {
    const astral = [...new Set([...String(text || '')].filter(ch => ch.codePointAt(0) > 0xFFFF))];
    if (!astral.length || typeof document === 'undefined') return [];
    const c = document.createElement('canvas'); c.width = c.height = 40;
    const ctx = c.getContext('2d');
    const draw = ch => { ctx.clearRect(0, 0, 40, 40); ctx.font = '900 32px "RR Noto Sans TC", "RR Chiron GoRound TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif'; ctx.fillText(ch, 2, 32); return c.toDataURL(); };
    const tofu = draw(String.fromCodePoint(0x10FFFD));
    return astral.filter(ch => { if (!(ch in glyphCache)) glyphCache[ch] = draw(ch) === tofu; return glyphCache[ch]; });
  };
  G.resetGlyphCache = () => { Object.keys(glyphCache).forEach(k => delete glyphCache[k]); };
  /* V1.2.3：App 內建字型（含「𠢕」等擴充字），開啟時先載入，避免誤判成缺字 */
  G.fontsReady = (typeof document !== 'undefined' && document.fonts && document.fonts.load)
    ? Promise.race([
      Promise.all(['900 32px "RR Noto Sans TC"', '900 32px "RR Chiron GoRound TC"'].map(f => document.fonts.load(f, '𠢕早'))).catch(() => null),
      new Promise(r => setTimeout(r, 3000))
    ]).then(() => G.resetGlyphCache())
    : Promise.resolve();
  /* 教育部辭典列出的異用字（只收已查證的詞） */
  G.VARIANTS = [['𠢕早', '賢早']];
  G.toVariant = text => G.VARIANTS.reduce((t, [a, b]) => t.split(a).join(b), text);

  /* 統計（給 README 與檢查用） */
  G.stats = function () {
    const out = {};
    Object.keys(G.data).forEach(lang => {
      const list = G.data[lang];
      const byTheme = {};
      list.forEach(r => { byTheme[r.theme] = (byTheme[r.theme] || 0) + 1; });
      const review = {};
      list.forEach(r => { review[r.review] = (review[r.review] || 0) + 1; });
      out[lang] = { total: list.length, unique: new Set(list.map(r => r.text)).size, byTheme, review };
    });
    return out;
  };
})();
