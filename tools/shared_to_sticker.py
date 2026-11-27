"""從共用語料 shared/*.json 還原成貼圖工作室的 data/taigi.json、data/kinmen.json 格式。

用法：python3 tools/shared_to_sticker.py <輸出資料夾> [貼圖工作室 data 資料夾（用來比對）]

只輸出原本就屬於貼圖工作室的項目（有 sticker 欄位的），讓兩個 App 可以共用同一份語料來源。
若提供比對資料夾，會檢查還原結果是否和原檔完全一致。
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = sys.argv[1]; cmp_dir = sys.argv[2] if len(sys.argv) > 2 else None
os.makedirs(out_dir, exist_ok=True)

t = json.load(open(os.path.join(ROOT, 'shared', 'taigi.json')))
phr = []
for i in t['items']:
    if 'sticker' not in i: continue
    s = i['sticker']; p = {'id': i['id'], 'cat': s['cat'], 'hanji': i['text'], 'zh': i['zh'], 'check': i['check']}
    for k in ('pun', 'mix'):
        if k in s: p[k] = s[k]
    if i.get('tl'): p['tl'] = i['tl']
    for k in ('rareChars', 'note'):
        if k in s: p[k] = s[k]
    phr.append(p)
taigi = dict(t['stickerMeta']); taigi['phrases'] = phr
order = ['version', 'updated', 'about', 'reference', 'checkLevels', 'modes', 'categories', 'phrases', 'themes']
taigi = {k: taigi[k] for k in order if k in taigi}

k = json.load(open(os.path.join(ROOT, 'shared', 'kinmen.json')))
kp = [{'id': i['id'], 'cat': i['sticker']['cat'], 'hanji': i['text'], 'tl': i['tl'], 'zh': i['zh'],
       'taipei': i['sticker']['taipei'], 'differs': i['sticker']['differs'], 'code': i['sticker']['code']}
      for i in k['items'] if 'sticker' in i]
kinmen = dict(k['stickerMeta']); kinmen['phrases'] = kp

ok = True
for name, data in (('taigi', taigi), ('kinmen', kinmen)):
    json.dump(data, open(os.path.join(out_dir, f'{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if cmp_dir:
        orig = json.load(open(os.path.join(cmp_dir, f'{name}.json')))
        same = orig == data
        ok &= same
        print(f'{name}.json 還原 {len(data["phrases"])} 筆，與原檔一致：{same}')
sys.exit(0 if ok else 1)
