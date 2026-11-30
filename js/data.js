/* baihua 長輩圖工作室｜內建資料
 * 祝福語、圖片主題、畫風、配色、字體等選項。
 * 祝福語資料庫已拆到 js/greetings/ 資料夾（V1.0.1）。
 */
window.BH = window.BH || {};

/* ---------- STEP 1：祝福主題 ---------- */
BH.THEME_GROUPS = [
  {
    id: 'daily', label: '每日問候', icon: '☀️',
    items: [
      { id: 'morning', label: '早安', icon: '🌅', bg: 'sunrise', color: 'warm' },
      { id: 'noon', label: '午安', icon: '🍵', bg: 'tea', color: 'cream' },
      { id: 'night', label: '晚安', icon: '🌙', bg: 'stars', color: 'purple' },
      { id: 'niceday', label: '美好的一天', icon: '🌈', bg: 'sakura', color: 'green' },
      { id: 'weekend', label: '週末愉快', icon: '🎈', bg: 'field', color: 'sky' },
      { id: 'wd1', label: '星期一', icon: '1️⃣', bg: 'sunrise', color: 'warm', weekday: 1 },
      { id: 'wd2', label: '星期二', icon: '2️⃣', bg: 'hydrangea', color: 'green', weekday: 2 },
      { id: 'wd3', label: '星期三', icon: '3️⃣', bg: 'coffee', color: 'cream', weekday: 3 },
      { id: 'wd4', label: '星期四', icon: '4️⃣', bg: 'lotus', color: 'pink', weekday: 4 },
      { id: 'wd5', label: '星期五', icon: '5️⃣', bg: 'sunflower', color: 'warm', weekday: 5 },
      { id: 'wd6', label: '星期六', icon: '6️⃣', bg: 'field', color: 'sky', weekday: 6 },
      { id: 'wd7', label: '星期日', icon: '7️⃣', bg: 'mountain', color: 'green', weekday: 7 }
    ]
  },
  {
    id: 'life', label: '日常祝福', icon: '💐',
    items: [
      { id: 'health', label: '平安健康', icon: '🍀', bg: 'mountain', color: 'green' },
      { id: 'happy', label: '幸福快樂', icon: '😊', bg: 'rose', color: 'pink' },
      { id: 'thanks', label: '感恩有你', icon: '🙏', bg: 'carnation', color: 'warm' },
      { id: 'wish', label: '心想事成', icon: '✨', bg: 'auspicious', color: 'redgold' },
      { id: 'wealth', label: '財運亨通', icon: '💰', bg: 'gold-ingot', color: 'redgold' },
      { id: 'cheer', label: '加油打氣', icon: '💪', bg: 'sunrise', color: 'warm' },
      { id: 'birthday', label: '生日快樂', icon: '🎂', bg: 'rose', color: 'pink' },
      { id: 'care', label: '關心朋友', icon: '🤝', bg: 'tea', color: 'cream' },
      { id: 'weather', label: '天氣與生活關懷', icon: '🌦️', bg: 'tea', color: 'sky' },
      { id: 'funny', label: '幽默問候', icon: '😄', bg: 'cat', color: 'warm' },
      { id: 'wisdom', label: '人生智慧', icon: '📜', bg: 'mountain', color: 'bw' }
    ]
  },
  {
    id: 'festival', label: '節日祝福', icon: '🏮',
    items: [
      { id: 'newyear', label: '新年快樂', icon: '🎉', bg: 'auspicious', color: 'redgold' },
      { id: 'cny', label: '春節', icon: '🧧', bg: 'auspicious', color: 'redgold' },
      { id: 'lantern', label: '元宵節', icon: '🏮', bg: 'auspicious', color: 'redgold' },
      { id: 'qingming', label: '清明節', icon: '🌿', bg: 'mountain', color: 'green' },
      { id: 'dragonboat', label: '端午節', icon: '🐉', bg: 'lake', color: 'green' },
      { id: 'midautumn', label: '中秋節', icon: '🥮', bg: 'stars', color: 'warm' },
      { id: 'chongyang', label: '重陽節', icon: '🌼', bg: 'mountain', color: 'warm' },
      { id: 'winter', label: '冬至', icon: '🥣', bg: 'tea', color: 'cream' },
      { id: 'mother', label: '母親節', icon: '🌸', bg: 'carnation', color: 'pink' },
      { id: 'father', label: '父親節', icon: '👔', bg: 'mountain', color: 'sky' },
      { id: 'xmas', label: '聖誕節', icon: '🎄', bg: 'stars', color: 'redgold' },
      { id: 'valentine', label: '情人節', icon: '💝', bg: 'rose', color: 'pink' }
    ]
  }
];



/* ---------- STEP 2：圖片 ---------- */
BH.BG_GROUPS = [
  { id: 'scenery', label: '美麗風景', icon: '🏞️', items: [
    { id: 'sunrise', label: '日出', icon: '🌅', desc: '金色陽光從山頭緩緩升起的日出景色，天空由橘轉金', tpl: 'sunrise' },
    { id: 'sunset', label: '日落', icon: '🌇', desc: '溫暖橘紅色夕陽映照天空與雲朵的日落景色', tpl: 'sunrise' },
    { id: 'mountain', label: '山水', icon: '⛰️', desc: '層層疊疊的青山與雲霧，山間有清澈流水', tpl: 'mountain' },
    { id: 'sea', label: '海邊', icon: '🏖️', desc: '藍色大海、白色浪花與乾淨沙灘的海邊風景', tpl: 'sunrise' },
    { id: 'forest', label: '森林', icon: '🌲', desc: '陽光穿過樹葉灑落的清新森林小徑', tpl: 'mountain' },
    { id: 'lake', label: '湖泊', icon: '🏞️', desc: '平靜如鏡的湖面倒映著青山與藍天', tpl: 'mountain' },
    { id: 'waterfall', label: '瀑布', icon: '💧', desc: '白色瀑布從綠色山壁流下，水氣清新', tpl: 'mountain' },
    { id: 'field', label: '田園', icon: '🌾', desc: '綠色稻田與小路延伸到遠方的田園風光', tpl: 'flowers' },
    { id: 'stars', label: '星空', icon: '🌌', desc: '深藍夜空中滿天星星與一輪明亮月亮', tpl: 'night' },
    { id: 'seasons', label: '四季風景', icon: '🍂', desc: '符合當下季節的優美自然風景', tpl: 'mountain' },
    { id: 'taiwan', label: '台灣風景', icon: '🗻', desc: '台灣常見的自然風景，例如高山雲海或綠色稻田（不要出現特定建築物的名稱文字）', tpl: 'mountain' }
  ] },
  { id: 'flower', label: '花卉與生活', icon: '🌷', items: [
    { id: 'rose', label: '玫瑰', icon: '🌹', desc: '盛開的粉紅與紅色玫瑰花束，帶有露珠', tpl: 'rose' },
    { id: 'lotus', label: '荷花', icon: '🪷', desc: '清雅的粉色荷花與圓圓荷葉浮在水面上', tpl: 'lotus' },
    { id: 'orchid', label: '蘭花', icon: '🌸', desc: '優雅的蝴蝶蘭花枝，花瓣潔白帶紫', tpl: 'flowers' },
    { id: 'sunflower', label: '向日葵', icon: '🌻', desc: '在藍天下燦爛盛開的金黃色向日葵', tpl: 'sunflower' },
    { id: 'peony', label: '牡丹', icon: '🌺', desc: '雍容華貴、大朵盛開的粉紅牡丹花', tpl: 'rose' },
    { id: 'sakura', label: '櫻花', icon: '🌸', desc: '粉嫩櫻花滿開的枝頭，花瓣隨風飄落', tpl: 'flowers' },
    { id: 'carnation', label: '康乃馨', icon: '💐', desc: '溫柔的粉紅康乃馨花束', tpl: 'flowers' },
    { id: 'hydrangea', label: '繡球花', icon: '💠', desc: '藍紫色與粉色交錯的繡球花', tpl: 'flowers' },
    { id: 'coffee', label: '咖啡', icon: '☕', desc: '木桌上一杯冒著熱氣的拿鐵咖啡，旁邊有咖啡豆', tpl: 'coffee' },
    { id: 'tea', label: '茶具', icon: '🍵', desc: '典雅的茶壺與茶杯，茶香裊裊', tpl: 'tea' },
    { id: 'fruit', label: '水果', icon: '🍑', desc: '新鮮多彩的水果，例如桃子、葡萄、橘子', tpl: 'flowers' },
    { id: 'food', label: '美食', icon: '🍲', desc: '溫暖可口的家常美食擺盤', tpl: 'tea' },
    { id: 'gold-ingot', label: '招財元寶', icon: '💰', desc: '金光閃閃的金元寶與金幣，喜氣吉祥', tpl: 'redgold' },
    { id: 'auspicious', label: '吉祥如意圖案', icon: '🧧', desc: '祥雲、如意、福字花紋等傳統吉祥圖案', tpl: 'redgold' }
  ] },
  { id: 'cute', label: '可愛角色', icon: '🐱', items: [
    { id: 'cat', label: '貓咪', icon: '🐱', desc: '一隻圓滾滾、笑咪咪的可愛小貓', tpl: 'cat' },
    { id: 'dog', label: '狗狗', icon: '🐶', desc: '一隻搖著尾巴、表情開心的可愛小狗', tpl: 'dog' },
    { id: 'rabbit', label: '兔子', icon: '🐰', desc: '一隻長耳朵、毛茸茸的可愛小兔子', tpl: 'cat' },
    { id: 'bear', label: '熊熊', icon: '🐻', desc: '一隻胖嘟嘟、抱著愛心的可愛小熊', tpl: 'dog' },
    { id: 'bird', label: '小鳥', icon: '🐦', desc: '兩隻停在花枝上的可愛小鳥', tpl: 'flowers' },
    { id: 'butterfly', label: '蝴蝶', icon: '🦋', desc: '彩色蝴蝶在花叢間飛舞', tpl: 'flowers' },
    { id: 'person', label: '可愛人物', icon: '🧑', desc: '一位笑容親切、Q 版可愛的人物', tpl: 'plain' },
    { id: 'kids', label: '童趣角色', icon: '🧸', desc: '童趣可愛的原創小角色，像繪本裡的朋友', tpl: 'plain' },
    { id: 'original', label: '自訂原創角色', icon: '✏️', desc: '', custom: true, tpl: 'plain' }
  ] },
  { id: 'photo', label: '自己的照片或純文字', icon: '📷', items: [
    { id: 'photo-self', label: '本人照片', icon: '🙂', photo: true, desc: '以我上傳的本人照片為主角', tpl: 'photo' },
    { id: 'photo-family', label: '家人照片', icon: '👨‍👩‍👧', photo: true, desc: '以我上傳的家人照片為主角', tpl: 'photo' },
    { id: 'photo-pet', label: '寵物照片', icon: '🐾', photo: true, desc: '以我上傳的寵物照片為主角', tpl: 'photo' },
    { id: 'photo-travel', label: '旅遊照片', icon: '🧳', photo: true, desc: '以我上傳的旅遊照片為背景', tpl: 'photo' },
    { id: 'photo-other', label: '其他照片', icon: '🖼️', photo: true, desc: '以我上傳的照片為主要畫面', tpl: 'photo' },
    { id: 'text-only', label: '純文字祝福圖', icon: '🔤', desc: '乾淨柔和的漸層背景，以文字為主角，可加少許花草點綴', tpl: 'plain' }
  ] }
];

/* ---------- STEP 3：畫風與配色 ---------- */
BH.STYLES = [
  { id: 'auto', label: '幫我搭配', icon: '🪄' },
  { id: 'photo', label: '真實攝影', icon: '📸', desc: '真實攝影風格，畫質清晰、光線自然' },
  { id: 'jwater', label: '日系水彩', icon: '🎨', desc: '日系水彩插畫風格，柔和透明的水彩筆觸' },
  { id: 'ink', label: '中國水墨', icon: '🖌️', desc: '中國水墨畫風格，墨色濃淡、留白優雅' },
  { id: 'gongbi', label: '國風工筆', icon: '🏯', desc: '國風工筆畫風格，線條細緻、色彩典雅' },
  { id: 'cute', label: '可愛插畫', icon: '🧸', desc: '可愛溫暖的插畫風格，線條圓潤、色彩明亮' },
  { id: '3d', label: '3D 公仔', icon: '🧩', desc: '3D 公仔風格，圓潤立體、像精緻小模型' },
  { id: 'retro', label: '復古風格', icon: '📻', desc: '復古懷舊風格，像老照片或老海報的色調' },
  { id: 'oil', label: '油畫風格', icon: '🖼️', desc: '古典油畫風格，筆觸厚實、色彩飽滿' },
  { id: 'pastel', label: '柔和粉彩', icon: '🩷', desc: '柔和粉彩風格，色彩淡雅溫柔' },
  { id: 'golden', label: '金色華麗', icon: '👑', desc: '金色華麗風格，金光閃爍、高雅大氣' },
  { id: 'lucky', label: '傳統吉祥', icon: '🧧', desc: '傳統吉祥喜慶風格，帶有祥雲與中國紋樣' },
  { id: 'fresh', label: '清新文青', icon: '🌿', desc: '清新文青風格，乾淨明亮、留白舒服' },
  { id: 'minimal', label: '極簡風格', icon: '⬜', desc: '極簡風格，畫面簡單、主題突出' }
];
BH.COLORS = [
  { id: 'auto', label: '自動搭配', sw: ['#F6B26B', '#93C47D'] },
  { id: 'redgold', label: '喜氣紅金', sw: ['#C0262D', '#E8B730'], desc: '喜氣的紅色與金色' },
  { id: 'warm', label: '溫暖橘黃', sw: ['#F28C28', '#FFD166'], desc: '溫暖的橘色與黃色' },
  { id: 'pink', label: '浪漫粉色', sw: ['#F4A6C1', '#FFE0EA'], desc: '浪漫柔和的粉紅色' },
  { id: 'green', label: '清新綠色', sw: ['#6BAF7B', '#D8EFD3'], desc: '清新的綠色' },
  { id: 'sky', label: '天空藍色', sw: ['#5BA4E6', '#D6ECFF'], desc: '明亮的天空藍' },
  { id: 'purple', label: '夢幻紫色', sw: ['#8E6CC9', '#E7DCFA'], desc: '夢幻的紫色' },
  { id: 'cream', label: '柔和奶油色', sw: ['#F3E3C3', '#FFF8EC'], desc: '柔和的奶油米白色' },
  { id: 'bw', label: '典雅黑白', sw: ['#222222', '#F2F2F2'], desc: '典雅的黑白灰色調' }
];

/* ---------- STEP 4：語言、字體、位置 ---------- */
BH.LANGS = [
  { id: 'zh', label: '華語（繁體中文）', short: '繁體中文' },
  { id: 'taigi', label: '台語', short: '台語' },
  { id: 'en', label: '英文', short: '英文' },
  { id: 'ja', label: '日文', short: '日文' },
  { id: 'ko', label: '韓文', short: '韓文' },
  { id: 'zhen', label: '中英雙語', short: '中英雙語' },
  { id: 'none', label: '不加文字', short: '不加文字' }
];
/* V1.2.3：10 種文字樣式（字型全部內建、離線可用，SIL OFL 授權）
 * fill：ink＝依底圖建議色／gold＝金色／white＝固定白字；stroke：auto＝自動反差描邊／dark＝深色粗框／none＝不描邊；
 * shadow：soft＝一般陰影／glow＝柔光陰影；band＝文字後面加色帶。
 * 字型後面接「RR Noto Sans KR」顯示韓文；「𠢕」等擴充字由圓體補字。 */
const FB = '"RR Noto Sans KR", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
BH.FONTS = [
  { id: 'big', label: '大字易讀', desc: '粗黑體、大字、清楚易讀', css: `900 {s}px "RR Noto Sans TC", "RR Chiron GoRound TC", ${FB}`, load: '900 40px "RR Noto Sans TC"', fill: 'ink', stroke: 'auto', shadow: 'soft' },
  { id: 'brush', label: '手寫書法', desc: '手寫毛筆楷書風格', css: `400 {s}px "RR LXGW WenKai TC", ${FB}`, load: '400 40px "RR LXGW WenKai TC"', fill: 'ink', stroke: 'auto', shadow: 'soft' },
  { id: 'round', label: '可愛圓體', desc: '圓潤可愛的圓體字', css: `400 {s}px "RR Huninn", ${FB}`, load: '400 40px "RR Huninn"', fill: 'ink', stroke: 'auto', shadow: 'soft' },
  { id: 'elegant', label: '典雅明體', desc: '典雅的明體字', css: `400 {s}px "RR Cactus Classical Serif", ${FB}`, load: '400 40px "RR Cactus Classical Serif"', fill: 'ink', stroke: 'auto', shadow: 'soft' },
  { id: 'gold', label: '金色立體字', desc: '金色、有立體感與陰影的粗體字', css: `900 {s}px "RR Noto Sans TC", "RR Chiron GoRound TC", ${FB}`, load: '900 40px "RR Noto Sans TC"', fill: 'gold', stroke: 'dark', shadow: 'soft' },
  { id: 'hand', label: '溫柔手寫', desc: '自然溫柔的手寫字', css: `400 {s}px "RR Iansui", ${FB}`, load: '400 40px "RR Iansui"', fill: 'ink', stroke: 'auto', shadow: 'soft' },
  { id: 'goround', label: '圓潤粗體', desc: '圓潤厚實的粗體字', css: `900 {s}px "RR Chiron GoRound TC", ${FB}`, load: '900 40px "RR Chiron GoRound TC"', fill: 'ink', stroke: 'auto', shadow: 'soft' },
  { id: 'outline', label: '白字粗框', desc: '白色粗體字加深色粗外框，任何底圖都清楚', css: `900 {s}px "RR Noto Sans TC", "RR Chiron GoRound TC", ${FB}`, load: '900 40px "RR Noto Sans TC"', fill: 'white', stroke: 'dark', shadow: 'soft' },
  { id: 'band', label: '色帶標籤', desc: '文字後面加一條半透明色帶，像標籤一樣醒目', css: `900 {s}px "RR Noto Sans TC", "RR Chiron GoRound TC", ${FB}`, load: '900 40px "RR Noto Sans TC"', fill: 'ink', stroke: 'none', shadow: 'none', band: true },
  { id: 'soft', label: '柔光無框', desc: '不加外框，用柔和光暈襯托文字', css: `400 {s}px "RR Huninn", ${FB}`, load: '400 40px "RR Huninn"', fill: 'ink', stroke: 'none', shadow: 'glow' }
];
BH.POSITIONS = [
  { id: 'auto', label: '自動安排' }, { id: 'top', label: '上方' }, { id: 'middle', label: '中間' }, { id: 'bottom', label: '下方' }
];

/* ---------- STEP 5：比例與張數 ---------- */
BH.RATIOS = [
  { id: '1:1', label: '方形 1:1', hint: 'LINE 分享推薦', w: 1080, h: 1080, icon: '⬛' },
  { id: '9:16', label: '直式 9:16', hint: '手機全螢幕', w: 1080, h: 1920, icon: '📱' },
  { id: '2:3', label: '直式 2:3', hint: '直立照片', w: 1080, h: 1620, icon: '🖼️' },
  { id: '16:9', label: '橫式 16:9', hint: '電腦與電視', w: 1920, h: 1080, icon: '🖥️' }
];
BH.COUNTS = [
  { id: 1, label: '1 張' }, { id: 3, label: '3 張' }, { id: 5, label: '5 張' }, { id: 7, label: '7 張', hint: '一週每日問候' }
];

/* 一週系列使用的畫面輪替（保持同一畫風，畫面各不同） */
BH.WEEK_BGS = ['sunrise', 'rose', 'coffee', 'lotus', 'sunflower', 'field', 'mountain'];
BH.SERIES_BGS = ['sunrise', 'sakura', 'lotus', 'sunflower', 'mountain', 'rose', 'tea'];

/* ---------- 工具 ---------- */
BH.allThemes = () => BH.THEME_GROUPS.flatMap(g => g.items);
BH.findTheme = id => BH.allThemes().find(t => t.id === id);
BH.allBgs = () => BH.BG_GROUPS.flatMap(g => g.items);
BH.findBg = id => BH.allBgs().find(b => b.id === id);
BH.find = (list, id) => list.find(x => x.id === id);
