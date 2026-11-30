"""產生 fonts/ 與 css/fonts.css（離線字型，全部 SIL OFL 1.1）。
來源：Fontsource 切片字型（與貼圖工作室相同的檔案）＋ @fontsource/noto-sans-kr（只取含韓文字母的切片）。
用法：python3 tools/build_fonts.py <貼圖工作室 repo> <noto-sans-kr npm 套件資料夾>"""
import os, re, shutil, sys
STICKER, KR = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAM = {  # 貼圖工作室字型名稱 → 日日好圖字型名稱
    'SS Noto Sans TC Black': 'RR Noto Sans TC', 'SS LXGW WenKai TC': 'RR LXGW WenKai TC', 'SS Huninn': 'RR Huninn',
    'SS Cactus Classical Serif': 'RR Cactus Classical Serif', 'SS Iansui': 'RR Iansui', 'SS Chiron GoRound TC': 'RR Chiron GoRound TC'}
out = ['/* 日日好圖｜離線字型（全部 SIL Open Font License 1.1，來源 Fontsource）。由 tools/build_fonts.py 產生，請勿手改。 */']
css = open(os.path.join(STICKER, 'css/fonts.css'), encoding='utf-8').read()
used = set()
for blk in re.findall(r'(/\*[^*]*\*/\s*)?@font-face\s*{(.*?)}', css, re.S):
    body = blk[1]
    fam = re.search(r"font-family:\s*'([^']+)'", body).group(1)
    if fam not in FAM: continue
    src = re.search(r'url\(\.\./fonts/([^)]+)\)', body).group(1)
    used.add(src)
    body = body.replace(f"'{fam}'", f"'{FAM[fam]}'")
    out.append('@font-face {' + body + '}')
for src in used:
    os.makedirs(os.path.join(ROOT, 'fonts', os.path.dirname(src)), exist_ok=True)
    shutil.copy(os.path.join(STICKER, 'fonts', src), os.path.join(ROOT, 'fonts', src))
for d in {os.path.dirname(s) for s in used}:
    shutil.copy(os.path.join(STICKER, 'fonts', d, 'LICENSE.txt'), os.path.join(ROOT, 'fonts', d, 'LICENSE.txt'))
# 韓文：只取 unicode-range 含韓文字母的切片
def has_hangul(rng):
    for p in rng.split(','):
        p = p.strip()[2:]; a, _, b = p.partition('-'); a = int(a, 16); b = int(b or p.partition('-')[0], 16)
        if a <= 0xD7AF and b >= 0xAC00 or a <= 0x11FF and b >= 0x1100 or a <= 0x318F and b >= 0x3130: return True
    return False
kcss = open(os.path.join(KR, '900.css'), encoding='utf-8').read()
os.makedirs(os.path.join(ROOT, 'fonts/noto-sans-kr'), exist_ok=True)
n = 0
for body in re.findall(r'@font-face\s*{(.*?)}', kcss, re.S):
    rng = re.search(r'unicode-range:\s*([^;]+);', body).group(1)
    if not has_hangul(rng): continue
    f = re.search(r"url\(\./files/([^)]+\.woff2)\)", body).group(1)
    shutil.copy(os.path.join(KR, 'files', f), os.path.join(ROOT, 'fonts/noto-sans-kr', f))
    body = re.sub(r"src:[^;]+;", f"src: url(../fonts/noto-sans-kr/{f}) format('woff2');", body).replace("'Noto Sans KR'", "'RR Noto Sans KR'")
    out.append('@font-face {' + body + '}'); n += 1
shutil.copy(os.path.join(KR, 'LICENSE'), os.path.join(ROOT, 'fonts/noto-sans-kr/LICENSE.txt'))
open(os.path.join(ROOT, 'css/fonts.css'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('TC slices', len(used), 'KR slices', n)
