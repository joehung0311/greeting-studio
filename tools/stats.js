// 語料統計：node tools/stats.js
global.window = global; global.BH = {};
const path = require('path');
const dir = path.join(__dirname, '..', 'js');
require(path.join(dir, 'data.js'));
['core', 'greetings-zh', 'greetings-taigi', 'greetings-kinmen', 'greetings-en', 'greetings-ja', 'greetings-ko', 'greetings-bilingual']
  .forEach(f => require(path.join(dir, 'greetings', f + '.js')));
const st = BH.G.stats();
const themes = BH.allThemes().map(t => t.id).concat('_general');
const langs = ['zh', 'taigi', 'kinmen', 'en', 'ja', 'ko', 'zhen'];
console.log('LANG totals:');
langs.forEach(l => console.log(l, st[l].total, 'unique', st[l].unique, JSON.stringify(st[l].review)));
console.log('\nTheme coverage (theme: ' + langs.join(' ') + ')');
themes.forEach(t => console.log(t.padEnd(11), langs.map(l => String(st[l].byTheme[t] || 0).padStart(3)).join(' ')));
// duplicates within language
langs.forEach(l => {
  const seen = {}; BH.G.all(l).forEach(r => { seen[r.text] = (seen[r.text] || 0) + 1; });
  const d = Object.entries(seen).filter(([, n]) => n > 1);
  if (d.length) console.log('DUP', l, d);
});
// unknown themes / styles
const known = new Set(themes);
langs.forEach(l => BH.G.all(l).forEach(r => { if (!known.has(r.theme)) console.log('UNKNOWN THEME', r.id); if (!'twfpzs'.includes(r.style)) console.log('BAD STYLE', r.id); }));
const lens = {}; langs.forEach(l => { lens[l] = { short: 0, long: 0 }; BH.G.all(l).forEach(r => lens[l][r.len]++); });
console.log('\nlength', JSON.stringify(lens));
const sty = {}; langs.forEach(l => { sty[l] = {}; BH.G.all(l).forEach(r => sty[l][r.style] = (sty[l][r.style] || 0) + 1); });
console.log('style', JSON.stringify(sty));

// Markdown 覆蓋表：node tools/stats.js --md
if (process.argv.includes('--md')) {
  const names = { zh: '繁中', taigi: '台語', kinmen: '金門話', en: '英文', ja: '日文', ko: '韓文', zhen: '中英' };
  const label = id => id === '_general' ? '通用祝福' : (BH.findTheme(id) || {}).label;
  let md = '\n| 主題 | ' + langs.map(l => names[l]).join(' | ') + ' |\n|---|' + langs.map(() => '---:').join('|') + '|\n';
  themes.forEach(t => { md += `| ${label(t)} | ` + langs.map(l => st[l].byTheme[t] || 0).join(' | ') + ' |\n'; });
  md += '| **合計** | ' + langs.map(l => `**${st[l].total}**`).join(' | ') + ' |\n';
  console.log(md);
}
