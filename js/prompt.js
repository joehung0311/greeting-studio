/* baihua 長輩圖工作室｜祝福語挑選與繪圖指令產生
 * 指令是給 ChatGPT／Gemini 看的中文說明，使用者不需要看懂。 */
window.BH = window.BH || {};
(function () {

  BH.themeOf = st => {
    if (st.theme === 'custom') return { id: 'custom', label: st.customTheme || '自訂祝福', icon: '✏️', bg: 'sakura', color: 'warm' };
    return BH.findTheme(st.theme) || null;
  };

  BH.resolveBg = st => {
    if (st.bg && st.bg !== 'auto') return st.bg;
    const t = BH.themeOf(st);
    return (t && t.bg) || 'sunrise';
  };
  BH.bgGroupOf = bgId => (BH.BG_GROUPS.find(g => g.items.some(i => i.id === bgId)) || {}).id;
  BH.resolveStyle = st => {
    if (st.style && st.style !== 'auto') return st.style;
    const t = BH.themeOf(st) || {};
    if (t.id === 'qingming' || t.id === 'wisdom') return 'ink';
    if (t.id === 'xmas') return 'cute';
    if (t.id === 'valentine') return 'pastel';
    if (['newyear', 'cny', 'lantern', 'wealth', 'wish'].includes(t.id)) return 'lucky';
    const g = BH.bgGroupOf(BH.resolveBg(st));
    return { scenery: 'photo', flower: 'jwater', cute: 'cute', photo: 'photo' }[g] || 'jwater';
  };
  BH.resolveColor = st => {
    if (st.color && st.color !== 'auto') return st.color;
    const t = BH.themeOf(st);
    return (t && t.color) || 'warm';
  };
  BH.resolveTpl = bgId => {
    const b = BH.findBg(bgId);
    if (!b) return 'sunrise';
    if (b.id === 'stars') return 'night';
    return b.tpl || 'plain';
  };

  const VARIATIONS = ['近景特寫構圖', '寬廣的遠景構圖', '清晨柔和的光線', '溫暖午後的陽光', '搭配幾朵小花點綴', '搭配藍天白雲', '搭配溫馨的小物件'];

  /* 產生系列圖片的每張設定（V1.0.1）
   * - 每張用自己主題的句子，盡量不重複
   * - 一週七張：只用該星期的句子，不借用其他星期；沒有可正式推薦的句子就留空，提醒使用者補字
   * - 3／5 張：同主題句子不夠時才用通用祝福，並標示 */
  BH.buildSeries = function (st) {
    const n = st.count || 1;
    const items = [];
    const used = [];
    const theme = BH.themeOf(st);
    for (let i = 0; i < n; i++) {
      let themeId = st.theme, label = theme ? theme.label : '', bg = BH.resolveBg(st), note = '';
      if (n === 7) {
        themeId = 'wd' + (i + 1);
        label = BH.findTheme(themeId).label + '問候';
        if (st.bg === 'auto') bg = BH.WEEK_BGS[i];
        else note = VARIATIONS[i % VARIATIONS.length];
      } else if (st.bg === 'auto' && n > 1) {
        bg = i === 0 ? BH.resolveBg(st) : BH.SERIES_BGS[(i - 1) % BH.SERIES_BGS.length];
      } else if (n > 1) note = VARIATIONS[i % VARIATIONS.length];
      let text = '', generic = false, needText = false;
      if (st.lang !== 'none') {
        if (n !== 7 && i === 0 && st.textMode === 'custom' && (st.text || '').trim()) text = st.text;
        else {
          const o = BH.G.pick({ theme: themeId, lang: st.lang, style: st.gStyle || 'auto', len: st.gLen || 'all' }, used);
          if (o && !(n === 7 && o.group === 'generic')) { text = o.r.text; generic = o.group === 'generic'; }
          else needText = true;
        }
        if (text) used.push(text);
      }
      items.push({ idx: i, themeId, label, bg, note, text, generic, needText, done: false });
    }
    return items;
  };
  BH.seriesSig = st => JSON.stringify([st.theme, st.customTheme, st.bg, st.style, st.color, st.lang, st.textMode, st.textMode === 'custom' ? st.text : '', st.gStyle, st.gLen, st.font, st.pos, st.baseOnly, st.ratio, st.count]);

  const POS_TEXT = { auto: '放在畫面中最適合、不會擋住主角的位置（通常是上方或下方的空白處）', top: '放在畫面上方', middle: '放在畫面正中間', bottom: '放在畫面下方' };
  const LANG_NOTE = {
    zh: '文字使用台灣繁體中文。',
    taigi: '這是台語的漢字寫法，請一字不改照抄，不要改成華語用字。',
    kinmen: '這是金門話的寫法，請一字不改照抄。',
    en: '文字為英文，拼字必須完全正確。',
    ja: '文字為日文，請完全照抄。',
    ko: '文字為韓文，請完全照抄。',
    zhen: '上面一行是繁體中文，下面一行是英文，請分成兩行。'
  };

  /* 產生給 AI 平台的完整繪圖指令（純文字） */
  BH.buildPrompt = function (st, item) {
    const theme = BH.themeOf(st) || { label: '祝福' };
    const n = st.count || 1;
    const bgId = item ? item.bg : BH.resolveBg(st);
    const bg = BH.findBg(bgId) || {};
    const style = BH.find(BH.STYLES, BH.resolveStyle(st));
    const color = BH.find(BH.COLORS, BH.resolveColor(st));
    const ratio = BH.find(BH.RATIOS, st.ratio) || BH.RATIOS[0];
    const font = BH.find(BH.FONTS, st.font) || BH.FONTS[0];
    const text = item ? item.text : st.text;
    const usage = item ? item.label : theme.label;
    const L = [];
    L.push(n > 1
      ? `請幫我畫一張「長輩圖」風格的祝福圖片。這是 ${n} 張系列圖片中的第 ${item.idx + 1} 張，這次只要畫這一張。`
      : '請幫我畫一張「長輩圖」風格的祝福圖片。');
    L.push('');
    L.push(`【用途】${usage}祝福，要傳給長輩和親友，感覺溫暖、正面、討喜。`);
    let scene = bg.custom ? `一個原創角色：${st.customChar || '可愛、親切的小角色'}。請自己設計，不要畫成任何現有的卡通人物或知名角色` : (bg.desc || '溫暖美麗的畫面');
    if (item && item.note) scene += `，這張使用${item.note}`;
    L.push(`【畫面】${scene}。`);
    if (bg.photo) {
      L.push(bg.id === 'photo-travel' || bg.id === 'photo-other'
        ? '【照片】我會在這則訊息附上一張照片，請以照片內容為基礎，美化成祝福圖的畫面。'
        : '【照片】我會在這則訊息附上一張照片，請以照片中的主角為主角，保留長相特徵與表情，不要換成別人。');
    }
    L.push(`【畫風】${style ? style.desc : ''}。`);
    if (color) L.push(`【配色】以${color.desc || '和主題相襯的溫暖色彩'}為主。`);
    L.push(`【比例】${ratio.label.replace(' ', '，')}，請直接輸出這個比例的圖片。`);
    if (st.lang === 'none' || st.baseOnly || !text) {
      L.push(`【文字】圖片上不要出現任何文字、字母、數字或浮水印。請在${st.pos === 'auto' ? '畫面上方' : (POS_TEXT[st.pos] || '').replace('放在', '')}保留一塊乾淨、顏色單純的空間，方便之後加字。`);
    } else {
      L.push(`【文字】請在圖片上加上這段祝福文字，一字不差：`);
      L.push(`「${text.replace(/\n/g, '／')}」`);
      L.push(`文字${POS_TEXT[st.pos] || POS_TEXT.auto}。字體：${font.desc}，字要大、清楚，加上描邊讓字更醒目。${LANG_NOTE[st.lang] || ''}不要加入其他文字，不要有錯字。`);
    }
    L.push('');
    L.push('【注意】');
    L.push('・只畫一張完整的圖片，不要拼成多格、九宮格或拼貼。');
    L.push('・畫面明亮乾淨，主題清楚，適合用手機傳給親友。');
    L.push('・不要出現品牌商標、名人或知名卡通角色。');
    if (n > 1) L.push(`・這是同一系列的圖片，請維持一致的畫風與配色。`);
    return L.join('\n');
  };

  /* 第六步確認清單（V1.2.4）：[標題, 內容] */
  BH.summaryRows = function (st) {
    const t = BH.themeOf(st);
    const bg = BH.findBg(BH.resolveBg(st));
    const style = BH.find(BH.STYLES, st.style === 'auto' ? BH.resolveStyle(st) : st.style);
    const color = st.color && st.color !== 'auto' ? BH.find(BH.COLORS, st.color) : null;
    const lang = BH.find(BH.LANGS, st.lang);
    const ratio = BH.find(BH.RATIOS, st.ratio);
    const words = st.lang === 'none' ? '不加文字'
      : st.count > 1 ? `${lang ? lang.short : ''}（每張各一句，見下方清單）`
      : `${lang ? lang.short : ''}：${st.text ? '「' + st.text.replace(/\n/g, ' ') + '」' : '（還沒填）'}${st.baseOnly ? '（請 AI 只畫底圖）' : ''}`;
    return [
      ['祝福主題', `${t ? (t.icon ? t.icon + ' ' : '') + t.label : '—'}`],
      ['圖片主題', `${bg ? bg.label : '—'}${st.bg === 'auto' ? '（幫你搭配）' : ''}`],
      ['畫風', `${style ? style.label : '—'}${st.style === 'auto' ? '（幫你搭配）' : ''}${color ? '・' + color.label : ''}`],
      ['祝福語', words],
      ['尺寸與張數', `${ratio ? ratio.label : ''}・${st.count} 張${st.count === 7 ? '（一週每日問候）' : ''}`]
    ];
  };
  BH.summaryLines = function (st) {
    const t = BH.themeOf(st);
    const bg = BH.findBg(BH.resolveBg(st));
    const style = BH.find(BH.STYLES, st.style === 'auto' ? BH.resolveStyle(st) : st.style);
    const lang = BH.find(BH.LANGS, st.lang);
    const ratio = BH.find(BH.RATIOS, st.ratio);
    return [
      `${t ? t.label : '祝福'}祝福`,
      `${bg ? bg.label : ''} × ${style ? style.label : ''}${st.style === 'auto' ? '（幫你搭配）' : ''}`,
      `${lang ? lang.short : ''} × ${ratio ? ratio.label.split(' ')[0] + '圖片' : ''}`,
      `製作 ${st.count} 張${st.count === 7 ? '（一週每日問候）' : ''}`
    ];
  };
})();
