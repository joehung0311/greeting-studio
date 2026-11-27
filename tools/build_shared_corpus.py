"""建立「白話實驗室共用語料」(baihua-lang-corpus/1.0)，並產生長輩圖工作室使用的 JS。

用法：
  python3 tools/build_shared_corpus.py <sticker-studio 資料夾> <moedict-data-twblg 資料夾> <V1.0.1 台語匯出 JSON>

做的事：
  1. 讀取貼圖工作室 data/taigi.json、data/kinmen.json（原封不動保留查核層級、來源、諧音、方言差編碼）
  2. 用貼圖工作室原本的 check() 方法，以 g0v/moedict-data-twblg 重新比對，確認層級沒變
  3. 依下方對照表，把適合長輩圖用途的句子標上 greeting.themes
  4. 加入長輩圖 V1.0.1 的台語句：俗諺／本身就是祝福語的辭典句保留；一般辭典例句移除；其餘維持「待覆核」
  5. 補充：教育部辭典詞目（台語）、教育部詞彙方言差金門點（金門話）
  6. 輸出 shared/taigi.json、shared/kinmen.json，以及 js/greetings/greetings-taigi.js、greetings-kinmen.js
"""
import csv, json, re, sys, os
from collections import Counter

STICKER, MOEDICT, V101 = sys.argv[1], sys.argv[2], sys.argv[3]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STICKER_COMMIT = os.popen(f'git -C "{STICKER}" rev-parse --short HEAD').read().strip() or 'unknown'
ORIGIN_STICKER = f'sticker-studio v1.4.1（commit {STICKER_COMMIT}）'

# ---------- 貼圖工作室原本的查核方法（tools/taigi_build.py） ----------
d = json.load(open(os.path.join(MOEDICT, 'dict-twblg.json')))
HEAD, EX = {}, []
for e in d:
    for h in e['heteronyms']:
        HEAD.setdefault(e['title'], []).append(h.get('trs', ''))
        for df in h.get('definitions', []):
            for x in df.get('example', []):
                m = re.match('￹(.*?)￺(.*?)￻(.*)', x)
                if m: EX.append(tuple(s.strip() for s in m.groups()))
PUNCT = set('？，！。、；「」 ')
strip = lambda s: ''.join(c for c in s if c not in PUNCT)
def seg(s):
    s2 = strip(s); n = len(s2); best = [None] * (n + 1); best[0] = []
    for i in range(n):
        if best[i] is None: continue
        for j in range(n, i, -1):
            if s2[i:j] in HEAD and (best[j] is None or len(best[i]) + 1 < len(best[j])): best[j] = best[i] + [s2[i:j]]
    return best[n]
def check(h):
    k = strip(h)
    for t, trs in HEAD.items():
        if strip(t) == k and trs and trs[0]: return 'headword', trs[0]
    for a, b, c in EX:
        if strip(a) == k: return 'example', b
        for part in re.split('[「」，。；]', a):
            if part and strip(part) == k and len(k) >= 4: return 'example', None
    return ('words', None) if seg(h) else ('manual', None)

CHECK_LABEL = {'headword': '辭典詞目', 'example': '辭典例句', 'words': '逐詞查核', 'manual': '人工確認',
               'dialect': '教育部詞彙方言差（金門點）', 'pending': '待覆核'}
MOE = {'name': '教育部臺灣台語常用詞辭典', 'url': 'https://sutian.moe.edu.tw/',
       'dataset': 'g0v/moedict-data-twblg dict-twblg.json（CC BY-ND 3.0 TW）'}
MOE_DIALECT = {'name': '教育部臺灣台語常用詞辭典・詞彙方言差', 'url': 'https://sutian.moe.edu.tw/',
               'dataset': 'g0v/moedict-data-twblg raw/詞彙方言差.csv（CC BY-ND 3.0 TW）'}

# ---------- 對照表：貼圖工作室台語 → 長輩圖主題與風格 ----------
TAIGI_MAP = {
 't001': (['noon', 'care'], 's'), 't002': (['_general'], 's'), 't003': (['morning'], 's'), 't004': (['night'], 's'),
 't005': (['care'], 'w'), 't006': (['care'], 'w'), 't009': (['night'], 'w'), 't043': (['wealth'], 'p'),
 't044': (['noon', 'weekend'], 'w'), 't057': (['valentine', 'mother', 'father'], 'w'), 't062': (['valentine', 'care'], 'w'),
 't065': (['cheer'], 'w'), 't066': (['cheer'], 'p'), 't067': (['cheer', 'wisdom'], 'z'), 't068': (['cheer'], 'w'),
 't069': (['cheer', 'care'], 'w'), 't070': (['cheer'], 'p'), 't071': (['cheer'], 'p'), 't072': (['cheer'], 'w'),
 't073': (['cheer'], 'p'), 't074': (['care', 'health'], 'w'), 't075': (['thanks', 'mother', 'father'], 'w'),
 't076': (['thanks'], 'w'), 't079': (['thanks'], 's'), 't080': (['thanks'], 'w'), 't081': (['thanks'], 'w'),
 't087': (['noon'], 's'), 't091': (['noon'], 's'), 't093': (['weekend'], 's'), 't104': (['weekend', 'funny'], 'f'),
 't107': (['health', '_general'], 't'), 't108': (['health', 'chongyang'], 't'), 't109': (['birthday', 'chongyang', 'health'], 't'),
 't110': (['care', 'weather', 'qingming'], 'w'), 't111': (['weather', 'winter'], 'w'), 't112': (['care'], 'w'),
 't113': (['night'], 'w'), 't114': (['happy', 'funny'], 'z'), 't115': (['niceday', 'weather'], 's'),
 't117': (['newyear', 'cny'], 't'), 't118': (['cny', 'newyear', 'wealth'], 't'), 't119': (['cny'], 't'),
 't120': (['cny', 'wealth'], 't'), 't121': (['wealth'], 't'), 't122': (['wish', '_general', 'newyear'], 't'),
 't123': (['cny'], 't'), 't124': (['birthday'], 's'), 't125': (['midautumn'], 't'), 't126': (['wish', '_general'], 't'),
 't138': (['valentine'], 'w'), 't140': (['wisdom', 'thanks', 'qingming'], 'z'), 't145': (['wisdom'], 'z'),
 't146': (['cheer', 'wisdom'], 'z'), 't147': (['wisdom'], 'z'), 't150': (['wisdom'], 'z'), 't151': (['cheer'], 'p'),
}
# 金門話（貼圖工作室既有）→ 長輩圖主題。全部是單詞
KINMEN_MAP = {'km001': (['thanks'], 's'), 'km002': (['thanks', 'mother', 'father'], 's'), 'km044': (['night', 'weekend'], 'w'),
              'km058': (['valentine'], 'w'), 'km070': (['midautumn'], 's')}
# 金門話補充：同一份教育部詞彙方言差資料（華語詞目 → 長輩圖主題）
KINMEN_ADD = [('清明節', ['qingming'], 's'), ('端午節', ['dragonboat'], 's'), ('粽子', ['dragonboat'], 's'), ('重陽節', ['chongyang'], 's'),
              ('冬至', ['winter'], 's'), ('母親(面稱)', ['mother'], 'w'), ('父親(面稱)', ['father'], 'w'), ('祖父', ['chongyang'], 'w'),
              ('祖母', ['chongyang'], 'w'), ('爸母', ['mother', 'father'], 'w')]
# 台語補充：教育部辭典詞目（整個詞就是詞目，意思適合當祝福圖文字）
TAIGI_ADD = [('𠢕早', ['morning'], 's', '早安。問候語。'), ('歇睏日', ['weekend'], 's', '假日'),
             ('五日節', ['dragonboat'], 't', '端午節'), ('元宵', ['lantern'], 't', '元宵節'),
             ('中秋', ['midautumn'], 't', '中秋節'), ('重陽節', ['chongyang'], 't', '重陽節')]
# V1.0.1 裡直接取自辭典「一般例句」的句子：依 V1.0.2 規則移除（不當作祝福語）
V101_REMOVE = {'阿伯𠢕早。', '代誌做了真順序。', '你愛較拍拚咧。', '時間猶閣真早，慢慢仔來。', '外口真寒，你愛加穿一領衫。',
               '閣來就是寒人矣，寒衫愛先準備予好。', '今仔日親情族孫攏來矣，阿媽足歡喜的。'}
# V1.0.1 保留為「已確認」的辭典句：兩句俗諺詞目＋一句本身就是祝福語的例句
V101_KEEP_CONFIRMED = {'好額毋值著會食，好命毋值著勇健。', '歡歡喜喜一工，煩煩惱惱也一工。', '祝福你幸福美滿。'}

report = {'stickerRecheck': [], 'removed': [], 'dedup': []}

# ---------- 台語 ----------
st = json.load(open(os.path.join(STICKER, 'data', 'taigi.json')))
items = []
for p in st['phrases']:
    lvl, _ = check(p['hanji'])
    if lvl != p['check']: report['stickerRecheck'].append((p['id'], p['hanji'], p['check'], lvl))
    sticker = {k: p[k] for k in ('cat', 'pun', 'mix', 'note', 'rareChars') if k in p}
    g = TAIGI_MAP.get(p['id'])
    items.append({'id': p['id'], 'lang': 'taigi', 'text': p['hanji'], 'zh': p['zh'], 'tl': p.get('tl', ''),
                  'check': p['check'], 'origin': ORIGIN_STICKER, 'source': MOE, 'sticker': sticker,
                  'greeting': {'themes': g[0], 'style': g[1]} if g else None})
seen = {strip(i['text']) for i in items}
for n, (w, themes, style, zh) in enumerate(TAIGI_ADD, 1):
    lvl, tl = check(w)
    assert lvl == 'headword', (w, lvl)
    if strip(w) in seen: continue
    seen.add(strip(w))
    it = {'id': f'tx{n:02d}', 'lang': 'taigi', 'text': w, 'zh': zh, 'tl': tl, 'check': 'headword',
          'origin': 'greeting-studio v1.0.2（教育部辭典詞目補充）', 'source': MOE, 'greeting': {'themes': themes, 'style': style}}
    if any(ord(c) > 0xFFFF for c in w): it['note'] = '含 Unicode 擴充 B 區罕用字，部分手機缺字；長輩圖工作室會偵測並建議改用辭典異用字「賢早」。'
    items.append(it)
v = json.load(open(V101))
byText = {}
for r in v:
    byText.setdefault(r['text'], {'r': r, 'themes': []})['themes'].append(r['theme'])
n = 0
for text, o in byText.items():
    r = o['r']
    if text in V101_REMOVE: report['removed'].append(text); continue
    if strip(text) in seen: report['dedup'].append(text); continue
    seen.add(strip(text)); n += 1
    lvl, tl = check(text)
    it = {'id': f'tg{n:03d}', 'lang': 'taigi', 'text': text, 'zh': r['zh'], 'tl': tl or '',
          'origin': 'greeting-studio v1.0.1', 'greeting': {'themes': o['themes'], 'style': r['style']}}
    if text in V101_KEEP_CONFIRMED:
        it['check'] = lvl; it['source'] = MOE
        it['note'] = '俗諺詞目' if lvl == 'headword' else '辭典例句，本身就是祝福語'
    else:
        it['check'] = 'pending'; it['autoCheck'] = lvl
        it['source'] = {'name': '開發者依教育部辭典推薦用字撰寫（未經母語者覆核）', 'url': 'https://sutian.moe.edu.tw/'}
    items.append(it)

meta_keys = ['version', 'updated', 'about', 'reference', 'checkLevels', 'modes', 'categories', 'themes']
taigi = {'schema': 'baihua-lang-corpus/1.0', 'lang': 'taigi', 'name': '台語', 'updated': '2026-11-27',
         'about': '白話實驗室共用台語語料。貼圖工作室與長輩圖工作室共用；每筆保留原始查核層級與來源。',
         'checkLevels': CHECK_LABEL, 'stickerMeta': {k: st[k] for k in meta_keys if k in st}, 'items': items}

# ---------- 金門話 ----------
sk = json.load(open(os.path.join(STICKER, 'data', 'kinmen.json')))
kitems = []
for p in sk['phrases']:
    g = KINMEN_MAP.get(p['id'])
    kitems.append({'id': p['id'], 'lang': 'kinmen', 'text': p['hanji'], 'zh': p['zh'], 'tl': p['tl'], 'check': 'dialect',
                   'unit': 'word', 'origin': ORIGIN_STICKER, 'source': {**MOE_DIALECT, 'code': p['code']},
                   'sticker': {'cat': p['cat'], 'taipei': p['taipei'], 'differs': p['differs'], 'code': p['code']},
                   'greeting': {'themes': g[0], 'style': g[1]} if g else None})
rows = {r['詞目']: r for r in csv.DictReader(open(os.path.join(MOEDICT, 'raw', '詞彙方言差.csv'), encoding='utf-8'))}
def split(s): return [w.strip() for w in re.split(r'[,，]\s*', s or '') if w.strip() and '暫無資料' not in w]
have = {i['text'] for i in kitems}
n = 0
for term, themes, kstyle in KINMEN_ADD:
    r = rows[term]
    tp = [w.split('　')[0] for w in split(r['臺北'])]
    for w in split(r['金門']):
        parts = w.split('　', 1); hanji = parts[0].strip(); tl = parts[1].strip() if len(parts) > 1 else ''
        if '(' in tl: tl = tl.split('(')[0].strip()
        if hanji in have: continue
        have.add(hanji); n += 1
        kitems.append({'id': f'kmx{n:02d}', 'lang': 'kinmen', 'text': hanji, 'zh': term.replace('(面稱)', '（當面稱呼）'), 'tl': tl,
                       'check': 'dialect', 'unit': 'word', 'origin': 'greeting-studio v1.0.2（教育部詞彙方言差補充）',
                       'source': {**MOE_DIALECT, 'code': r['方言差編碼']},
                       'extra': {'taipei': tp, 'differs': hanji not in tp},
                       'greeting': {'themes': themes, 'style': kstyle}})
kinmen = {'schema': 'baihua-lang-corpus/1.0', 'lang': 'kinmen', 'name': '金門話', 'updated': '2026-11-27',
          'about': '白話實驗室共用金門話語料：全部取自教育部《臺灣台語常用詞辭典》詞彙方言差調查的「金門」點。是單詞，不是整句；臺羅為金門腔。',
          'checkLevels': CHECK_LABEL, 'stickerMeta': {k: sk[k] for k in ['version', 'updated', 'about', 'reference', 'categories'] if k in sk},
          'items': kitems}

os.makedirs(os.path.join(ROOT, 'shared'), exist_ok=True)
for name, data in (('taigi', taigi), ('kinmen', kinmen)):
    json.dump(data, open(os.path.join(ROOT, 'shared', f'{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    js = (f'/* 自動產生，請勿手動修改：由 tools/build_shared_corpus.py 從 shared/{name}.json 產生。\n'
          f' * 要新增或修正語料，請改 shared/{name}.json（或建置腳本的對照表）後重新產生。 */\n'
          f'BH.G.registerShared({json.dumps(data, ensure_ascii=False)});\n')
    open(os.path.join(ROOT, 'js', 'greetings', f'greetings-{name}.js'), 'w', encoding='utf-8').write(js)

# ---------- 報告 ----------
def summary(data):
    its = data['items']; g = [i for i in its if i.get('greeting')]
    return {'total': len(its), 'byOrigin': Counter(i['origin'] for i in its), 'byCheck': Counter(i['check'] for i in its),
            'greeting': len(g), 'greetingByOrigin': Counter(i['origin'] for i in g), 'greetingByCheck': Counter(i['check'] for i in g)}
report['taigi'] = summary(taigi); report['kinmen'] = summary(kinmen)
json.dump(report, open(os.path.join(ROOT, 'shared', 'build-report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=dict)
print(json.dumps(report, ensure_ascii=False, indent=1, default=dict))
