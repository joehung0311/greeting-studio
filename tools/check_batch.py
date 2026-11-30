"""日日好圖｜底圖批次自動驗收（對應《底圖生產規格 V1.1》第九節）

用法：python3 check_batch.py <素材包根目錄> [--convert 輸出資料夾]
需要：Python 3.9+、Pillow（含 WebP）
結果：FAIL（硬性不合格，不可交付）、WARN（可交付但要在 QC 報告說明）、PASS。
--convert 會依第七節產生 full/、thumb/ WebP，並回報容量。
"""
import hashlib, json, os, re, sys
from PIL import Image, ImageStat

APP_THEMES = {
    'morning': '早安', 'noon': '午安', 'night': '晚安', 'niceday': '美好的一天', 'weekend': '週末愉快',
    'health': '平安健康', 'happy': '幸福快樂', 'thanks': '感恩有你', 'wish': '心想事成', 'wealth': '財運亨通',
    'cheer': '加油打氣', 'birthday': '生日快樂', 'care': '關心朋友', 'weather': '天氣與生活關懷', 'funny': '幽默問候',
    'wisdom': '人生智慧', 'newyear': '新年快樂', 'cny': '春節', 'lantern': '元宵節', 'qingming': '清明節',
    'dragonboat': '端午節', 'midautumn': '中秋節', 'chongyang': '重陽節', 'winter': '冬至', 'mother': '母親節',
    'father': '父親節', 'xmas': '聖誕節', 'valentine': '情人節'}
CATS = {'flower', 'taiwan', 'festival', 'ink', 'life', 'lucky', 'cute'}
LICENSES = {'ai_generated_authorized', 'owned', 'licensed', 'pending'}
SCOPE = {'app-bundled', 'offline', 'crop-convert-composite', 'user-export-share', 'public-release', 'commercial'}
RATIOS = {'1:1': (1080, 1080), '9:16': (1080, 1920), '2:3': (1080, 1620), '16:9': (1920, 1080)}

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def lum(rgb):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * c(rgb[0]) + 0.7152 * c(rgb[1]) + 0.0722 * c(rgb[2])

def contrast(a, b):
    x, y = sorted([lum(a), lum(b)], reverse=True)
    return (x + 0.05) / (y + 0.05)

def window(f, w, h):
    r = w / h; cw, ch = (1.0, 1 / r) if r >= 1 else (r, 1.0)
    return (min(max(f['x'] - cw / 2, 0), 1 - cw), min(max(f['y'] - ch / 2, 0), 1 - ch), cw, ch)

def kept(safe, win):
    tot = sum(s['w'] * s['h'] for s in safe); best = 0
    for s in safe:
        iw = max(0, min(s['x'] + s['w'], win[0] + win[2]) - max(s['x'], win[0]))
        ih = max(0, min(s['y'] + s['h'], win[1] + win[3]) - max(s['y'], win[1]))
        best = max(best, iw * ih / (s['w'] * s['h']))
    return best

def main(root, conv=None):
    m = json.load(open(os.path.join(root, 'manifest.json'), encoding='utf-8'))
    res, seen = [], set()
    if m.get('schema_version') != '1.1': res.append(('WARN', '-', 'schema_version 不是 1.1'))
    for a in m.get('assets', []):
        i = a.get('id', '?')
        def F(msg): res.append(('FAIL', i, msg))
        def W(msg): res.append(('WARN', i, msg))
        # 1 命名與欄位
        for k in ('id', 'category', 'title', 'tags', 'themes', 'season', 'tone', 'ink', 'focal', 'safe', 'files', 'source', 'license', 'review', 'production'):
            if k not in a: F('缺少欄位 ' + k)
        if any(k not in a for k in ('focal', 'safe', 'production', 'license', 'themes')): continue
        if i in seen: F('id 重複')
        seen.add(i)
        if not re.fullmatch(r'[a-z]+-[a-z0-9]+-\d{2}', i): F('id 命名不符')
        if a.get('category') not in CATS or not i.startswith(a.get('category', '') + '-'): F('分類代碼錯誤')
        bad = [t for t in a['themes'] if t not in APP_THEMES]
        if bad: F('非 App 主題代號：' + ','.join(bad))
        if not 1 <= len(a['themes']) <= 6: W('themes 建議 1～6 個')
        if a.get('tone') not in ('light', 'dark'): F('tone 只能 light/dark')
        if not re.fullmatch(r'#[0-9A-F]{6}', a.get('ink', '')): F('ink 格式須為 #RRGGBB（大寫）')
        f = a['focal']
        if not (0 <= f['x'] <= 1 and 0 <= f['y'] <= 1): F('focal 超出 0～1')
        if not a['safe']: F('safe 至少一個')
        for s in a['safe']:
            if min(s['x'], s['y']) < 0 or s['x'] + s['w'] > 1.0001 or s['y'] + s['h'] > 1.0001: F('safe 超出畫面')
            if s.get('pos') not in ('top', 'middle', 'bottom'): F('safe.pos 只能 top/middle/bottom')
            if s['h'] < 0.18: W('safe 高度小於 0.18，長句會縮字')
            if s['w'] < 0.6: W('safe 寬度小於 0.6')
        if a['files'].get('full') != f'full/{i}.webp' or a['files'].get('thumb') != f'thumb/{i}.webp': F('files 路徑不符')
        # 2 授權
        L = a['license']
        if L.get('status') not in LICENSES: F('license.status 不在允許值')
        elif L['status'] == 'pending': W('授權 pending：不會打包進 App')
        if L.get('status') == 'ai_generated_authorized':
            for k in ('confirmed_by', 'confirmed', 'scope', 'exclusive', 'note'):
                if k not in L: F('授權紀錄缺少 ' + k)
            if set(L.get('scope', [])) - SCOPE: F('license.scope 有未定義值')
            if L.get('exclusive') is not False: F('AI 生成素材 exclusive 須為 false')
        if a['source'].get('type') != 'ai-generated' and L.get('status') == 'ai_generated_authorized': F('source.type 與授權狀態不一致')
        for k in ('tool', 'creator', 'created', 'batch'):
            if k not in a['source']: F('source 缺少 ' + k)
        if a.get('review') not in ('approved', 'draft', 'rejected'): F('review 值錯誤')
        # 3 檔案
        P = a['production']
        for tag in ('delivery', 'original'):
            meta = P.get(tag) or {}
            p = os.path.join(root, meta.get('path', ''))
            if not meta.get('path') or not os.path.isfile(p): F(f'{tag} 檔案不存在'); continue
            if sha(p) != meta.get('sha256'): F(f'{tag} SHA-256 不符')
            if os.path.getsize(p) != meta.get('bytes'): F(f'{tag} 位元組數不符')
        dp = os.path.join(root, (P.get('delivery') or {}).get('path', ''))
        if not os.path.isfile(dp): continue
        im = Image.open(dp); im.load()
        if im.size[0] != im.size[1]: F('交付圖不是正方形')
        if im.size[0] < 1536: F('交付圖小於 1536')
        elif im.size[0] != 2048: W('交付圖不是 2048')
        nat = (P.get('original') or {}).get('width', 0)
        if nat and nat < 1024: F('原生解析度小於 1024')
        if 'A' in im.getbands() and im.getchannel('A').getextrema()[0] < 255: F('有透明區')
        rgb = im.convert('RGB'); N = rgb.size[0]
        # 4 安全區可讀性
        s = a['safe'][0]
        reg = rgb.crop(tuple(int(v * N) for v in (s['x'], s['y'], s['x'] + s['w'], s['y'] + s['h'])))
        mean = tuple(ImageStat.Stat(reg).mean); busy = ImageStat.Stat(reg.convert('L')).stddev[0]
        ink = tuple(int(a['ink'][k:k + 2], 16) for k in (1, 3, 5))
        cr = contrast(mean, ink)
        if cr < 3.0: F(f'文字對比 {cr:.2f} < 3.0')
        elif cr < 4.5: W(f'文字對比 {cr:.2f} < 4.5')
        if busy > 28: F(f'安全區太雜（{busy:.1f} > 28）')
        elif busy > 20: W(f'安全區偏雜（{busy:.1f} > 20）')
        if (lum(mean) > 0.18) != (a['tone'] == 'light'): W('tone 與安全區亮度不一致')
        # 5 裁切
        for r, (w, h) in RATIOS.items():
            k = kept(a['safe'], window(f, w, h))
            if r in ('9:16', '2:3') and k < 0.5: F(f'{r} 安全區只保留 {k:.0%}（須 ≥ 50%）')
            elif r in ('9:16', '2:3') and k < 0.65: W(f'{r} 安全區保留 {k:.0%}')
        # 6 QC
        q = (P.get('qc') or {}).get('score', 0)
        if a['review'] == 'approved' and q < 85: F(f'QC {q} < 85 卻標 approved')
        # 7 轉檔
        if conv:
            for sub, size, qual in (('full', 1440, 80), ('thumb', 320, 70)):
                os.makedirs(os.path.join(conv, sub), exist_ok=True)
                out = os.path.join(conv, sub, i + '.webp')
                rgb.resize((size, size), Image.LANCZOS).save(out, 'WEBP', quality=qual, method=6)
                kb = os.path.getsize(out) / 1024
                if sub == 'full' and kb > 400: W(f'full WebP {kb:.0f} KB > 400')
                if sub == 'thumb' and kb > 30: W(f'thumb WebP {kb:.0f} KB > 30')
    n = len(m.get('assets', []))
    fails = [r for r in res if r[0] == 'FAIL']; warns = [r for r in res if r[0] == 'WARN']
    for r in res: print(*r, sep='\t')
    if conv:
        tot = sum(os.path.getsize(os.path.join(conv, d, x)) for d in ('full', 'thumb') for x in os.listdir(os.path.join(conv, d)))
        print(f'WebP 合計 {tot / 1048576:.2f} MB')
    print(f'\n共 {n} 張｜FAIL {len(fails)}｜WARN {len(warns)}｜結果：{"不合格" if fails else "合格"}')
    return 1 if fails else 0

if __name__ == '__main__':
    args = sys.argv[1:]
    conv = None
    if '--convert' in args:
        k = args.index('--convert'); conv = args[k + 1]; del args[k:k + 2]
    sys.exit(main(args[0], conv))
