"""V1.2.2：快速製圖＋斷行修正"""
import asyncio, json, sys
from playwright.async_api import async_playwright
BASE='http://localhost:8770/index.html'; OUT='/home/claude/tests/v123/'
R=[]
def rep(n, ok, d=''): R.append((n, ok, d)); print('PASS' if ok else 'FAIL', n, '|', d)
async def blank(pg, sel):
    return await pg.evaluate(f'''()=>{{const c=document.querySelector('{sel}');const x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=new Set();for(let i=0;i<x.length;i+=4000)s.add(x[i]+','+x[i+1]);return s.size}}''')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE+'#home'); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(600)
        rep('首頁有快速製圖和自由創作兩個入口', await pg.is_visible('#entryQuick') and await pg.is_visible('#entryStart'))
        await pg.click('#entryQuick'); await pg.wait_for_timeout(500)
        rep('進入快速製圖', await pg.is_visible('#view-quick') and await pg.is_visible('.q-today'))
        await pg.screenshot(path=OUT+'q1-pick.png', full_page=True)
        await pg.click('.q-langs .chip:has-text("韓文")'); await pg.wait_for_timeout(200)
        await pg.click('.q-theme:has-text("平安健康")'); await pg.wait_for_timeout(1200)
        q = await pg.evaluate('BH.state.quick')
        rep('自動配好底圖和韓文祝福語', bool(q['tpl']) and bool(q['text']) and any('가'<=c<='힯' for c in q['text']), f"{q['tpl']} / {q['text']}")
        rep('預覽圖有畫出來', (await blank(pg,'#quickCanvas'))>20)
        await pg.screenshot(path=OUT+'q2-result.png', full_page=True)
        t0=q['tpl']; await pg.click('#qNextBg'); await pg.wait_for_timeout(500)
        q2=await pg.evaluate('BH.state.quick'); rep('換一張圖：底圖改變、文字不變', q2['tpl']!=t0 and q2['text']==q['text'], f"{t0}→{q2['tpl']}")
        await pg.click('#qNextText'); await pg.wait_for_timeout(500)
        q3=await pg.evaluate('BH.state.quick'); rep('換一句話：文字改變、底圖不變', q3['text']!=q2['text'] and q3['tpl']==q2['tpl'], q3['text'])
        await pg.click('.q-langs .chip:has-text("台語")'); await pg.wait_for_timeout(500)
        q4=await pg.evaluate('BH.state.quick'); rep('換語言會立刻換成台語句子', q4['lang']=='taigi' and q4['text']!=q3['text'], q4['text'])
        await pg.click('#qEdit'); await pg.fill('#quickText','祝你身體健康，萬事如意'); await pg.wait_for_timeout(400)
        rep('改文字會更新', (await pg.evaluate('BH.state.quick.text'))=='祝你身體健康，萬事如意')
        await pg.reload(); await pg.wait_for_timeout(800)
        rep('重新整理後保留快速製圖結果', (await pg.evaluate('BH.state.quick.text'))=='祝你身體健康，萬事如意' and await pg.is_visible('#quickCanvas'))
        await pg.click('#qAdvanced'); await pg.wait_for_timeout(1000)
        e = await pg.evaluate('BH.state.editor')
        rep('進階編輯帶入同一組設定', location_ok:=(pg.url.endswith('#editor') and e['text']=='祝你身體健康，萬事如意' and e['tpl']==q4['tpl']), e['tpl'])
        rep('編輯器返回鍵回到快速製圖', (await pg.get_attribute('#editorBack','href'))=='#quick')
        await pg.goto(BASE+'#home'); await pg.wait_for_timeout(300)
        rep('首頁繼續上次製作提示', '快速製圖' in (await pg.inner_text('#continueHint')) or '現成底圖' in (await pg.inner_text('#continueHint')), await pg.inner_text('#continueHint'))
        # 今日推薦
        r = await pg.evaluate('''()=>[[2027,0,1,9],[2027,1,14,9],[2027,4,9,9],[2027,7,8,9],[2026,11,25,20],[2026,11,5,10],[2026,11,7,7],[2026,11,7,12],[2026,11,7,15],[2026,11,7,22]].map(a=>BH.Quick.today(new Date(a[0],a[1],a[2],a[3])).theme)''')
        rep('今日推薦（元旦、情人節、母親節、父親節、聖誕、週末、早午下午晚）', r==['newyear','valentine','mother','father','xmas','weekend','morning','noon','niceday','night'], str(r))
        # 斷行
        w = await pg.evaluate('''()=>{const c=document.createElement('canvas').getContext('2d');c.font='900 60px "Noto Sans TC", sans-serif';
          const t=(s,w)=>BH.wrapText(c,s,w);
          return {ko:t('가족 모두 건강하세요. 행복한 하루 되세요.',420), zh:t('新的一天，新的希望。',520), ja:t('感謝の気持ちで一日を始めましょう。',560), en:t('Wishing you and your family good health.',520)}}''')
        ko_ok = all(not (l and l[0] in '요다세') for l in w['ko']) and all(' ' not in l.strip() or True for l in w['ko'])
        words = '가족 모두 건강하세요. 행복한 하루 되세요.'.split(' ')
        joined = ' '.join(w['ko'])
        rep('韓文不從單字中間斷行', all(wd in joined.split(' ') for wd in words), json.dumps(w['ko'],ensure_ascii=False))
        rep('中文不留孤字', min(len(l) for l in w['zh'])>=3, json.dumps(w['zh'],ensure_ascii=False))
        rep('日文小假名不在行首', all(l[0] not in 'ょゃゅっぁぃぅぇぉ。、' for l in w['ja']), json.dumps(w['ja'],ensure_ascii=False))
        rep('英文以單字斷行', all(x in 'Wishing you and your family good health.'.split(' ') for l in w['en'] for x in l.split(' ')), json.dumps(w['en']))
        rep('沒有 JavaScript 錯誤', not errs, '; '.join(errs[:3]))
        await b.close()
    json.dump(R, open(OUT+'t20.json','w'), ensure_ascii=False)
    print(sum(1 for r in R if r[1]), '/', len(R))
asyncio.run(main())
