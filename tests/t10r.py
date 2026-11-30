import asyncio, json
from playwright.async_api import async_playwright
OUT='/home/claude/tests/v111-'; BASE='http://localhost:8770/index.html'
R=[]
def rep(name, ok, detail=''):
    R.append((name, ok, detail)); print(('PASS' if ok else 'FAIL'), name, '|', detail)
async def setup(pg, **st):
    base={'v':1,'view':'make','step':4,'maxStep':4,'started':True,'lang':'zh','textMode':'pick','text':''}
    base.update(st)
    await pg.goto(BASE+'#home'); await pg.evaluate('localStorage.clear()')
    await pg.evaluate(f"localStorage.setItem('bhgs.state.v1', JSON.stringify({json.dumps(base)}))")
    await pg.goto(BASE+'#make'); await pg.reload(); await pg.wait_for_timeout(250)
async def lang(pg, name):
    await pg.click(f'#body4 .opts button.opt:has-text("{name}")'); await pg.wait_for_timeout(200)
async def txt(pg): return await pg.input_value('#mkText')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        # 1 星期二＋台語
        await setup(pg, theme='wd2'); await lang(pg,'台語')
        t=await txt(pg); badges=await pg.locator('#gCards .badge-warn').count()
        groups=await pg.locator('#gCards .g-group').all_text_contents()
        hint=await pg.locator('#body4 .hint').all_text_contents()
        rep('1 星期二＋台語', t=='早安' and badges>=3 and any('通用' in g for g in groups), f'自動文字={t!r}（沒有已確認的星期二台語句，改用標示「通用祝福」的貼圖工作室語料）; 星期二待覆核卡片={badges}; 分組={groups}')
        await pg.screenshot(path=OUT+'1-wd2-taigi.png', full_page=True)
        # 2 金門話已暫停
        await setup(pg, theme='morning')
        opts=await pg.locator('#body4 .opts').first.locator('button.opt').all_text_contents()
        rep('2 金門話選項已移除', not any('金門' in o for o in opts), f'語言選項={opts}')
        await setup(pg, theme='thanks', lang='kinmen', text='勞力')
        t=await txt(pg); cur=await pg.evaluate("BH.state.lang")
        rep('2b 舊設定是金門話→自動改回繁中', cur=='zh' and t!='勞力' and t!='', f'語言={cur}; 文字={t!r}')
        # 3-6
        for name, theme, lname, check in [('3 晚安＋日文','night','日文',lambda s: any('぀'<=c<='ヿ' for c in s)),
                                          ('4 生日＋韓文','birthday','韓文',lambda s: any('가'<=c<='힯' for c in s)),
                                          ('5 平安健康＋英文','health','英文',lambda s: s.isascii() and len(s)>3),
                                          ('6 春節＋台語','cny','台語',lambda s: s=='新年快樂')]:
            await setup(pg, theme=theme); await lang(pg,lname)
            t=await txt(pg); cards=await pg.locator('#gCards .g-card').count(); best=await pg.locator('#gCards .g-group').first.text_content()
            rep(name, check(t) and cards>=1, f'自動文字={t!r}; 卡片={cards}; 第一組={best}')
        await pg.screenshot(path=OUT+'6-cny-taigi.png', full_page=True)
        await setup(pg, theme='thanks'); await lang(pg,'台語')
        t=await txt(pg); greens=await pg.locator('#gCards .badge-ok').all_text_contents()
        rep('T1 感恩＋台語（優先已確認）', t=='多謝' and '✓ 辭典詞目' in greens, f'自動文字={t!r}; 查核標籤={sorted(set(greens))}')
        await pg.screenshot(path=OUT+'T1-thanks-taigi.png', full_page=True)
        removed=await pg.evaluate("BH.G.all('taigi').filter(r=>['阿伯𠢕早。','代誌做了真順序。','你愛較拍拚咧。','外口真寒，你愛加穿一領衫。'].includes(r.text)).length")
        rep('T2 不把辭典一般例句當祝福語', removed==0, f'V1.0.1 的一般例句剩下 {removed} 句')
        picks=await pg.evaluate("Array.from({length:40},()=>BH.G.pick({theme:'cny',lang:'taigi'},[],true)).map(o=>o.r.review)")
        rep('T3 幫我選一句只選已確認', all(p!='pending' for p in picks), f'40 次隨機推薦的查核層級={sorted(set(picks))}')
        # 8 切換語言
        await setup(pg, theme='morning'); t1=await txt(pg); await lang(pg,'英文'); t2=await txt(pg)
        await pg.fill('#mkText','我自己打的祝福'); await lang(pg,'日文')
        ask=await pg.locator('.ask').count(); stillLang=await pg.evaluate("JSON.parse(localStorage.getItem('bhgs.state.v1')).lang")
        await pg.click('.ask button:has-text("保留我打的字")'); await pg.wait_for_timeout(200)
        t3=await txt(pg); l3=await pg.evaluate("JSON.parse(localStorage.getItem('bhgs.state.v1')).lang")
        await lang(pg,'韓文'); await pg.click('.ask button:has-text("換成韓文的推薦句")'); await pg.wait_for_timeout(200); t4=await txt(pg)
        rep('8 切換語言重新推薦／手打提醒', t1!=t2 and t2.isascii() and ask==1 and stillLang=='en' and t3=='我自己打的祝福' and l3=='ja' and any('가'<=c<='힯' for c in t4),
            f'華語={t1!r} → 英文={t2!r}; 手打後切日文出現提醒={ask}（語言尚未切換={stillLang}）; 保留={t3!r}/{l3}; 換韓文推薦={t4!r}')
        await pg.screenshot(path=OUT+'8-ask.png')
        # 9 換一批
        await setup(pg, theme='morning'); total=None; seen=[]; wraps=0
        for i in range(6):
            ids=await pg.locator('#gCards .g-text').all_text_contents(); seen.append(ids)
            await pg.click('button:has-text("換一批")'); await pg.wait_for_timeout(150)
        flat=[x for batch in seen[:5] for x in batch]
        poolsize=await pg.evaluate("BH.G.pool({theme:'morning',lang:'zh'}).length")
        firstcycle=[]; 
        for batch in seen:
            if any(x in firstcycle for x in batch): break
            firstcycle+=batch
        rep('9 換一批不重複', len(firstcycle)==poolsize and len(set(firstcycle))==poolsize, f'句庫={poolsize}; 依序看完前不重複={len(firstcycle)} 句; 每批={ [len(x) for x in seen] }')
        # 10 收藏及新增
        await setup(pg, theme='health'); await lang(pg,'英文')
        await pg.locator('#gCards .g-star').first.click(); await pg.wait_for_timeout(150)
        await pg.fill('#body4 textarea[aria-label="新增常用祝福語"]','Stay strong, my friend!'); await pg.click('#body4 button:has-text("存到我的常用")'); await pg.wait_for_timeout(150)
        mine=await pg.evaluate("JSON.parse(localStorage.getItem('bhgs.myGreetings.v1'))")
        await pg.locator('.mine-item').first.locator('button:has-text("修改")').click()
        await pg.locator('.mine-edit textarea').fill('Stay strong, dear friend!'); await pg.click('.mine-edit button'); await pg.wait_for_timeout(150)
        edited=await pg.evaluate("JSON.parse(localStorage.getItem('bhgs.myGreetings.v1'))[0].text")
        d=pg.locator('.mine-item').nth(1).locator('button:has-text("刪除")'); await d.click(); await d.click(); await pg.wait_for_timeout(150)
        after=await pg.evaluate("JSON.parse(localStorage.getItem('bhgs.myGreetings.v1')).length")
        await lang(pg,'繁體中文'); zhCount=await pg.locator('.mine-item').count()
        hintc=await pg.locator('#body4 details.group .hint').first.text_content()
        rep('10 收藏／新增／修改／刪除／依語言分類', len(mine)==2 and edited=='Stay strong, dear friend!' and after==1 and zhCount==0,
            f'收藏+新增後={len(mine)} 筆; 修改後={edited!r}; 刪除後={after} 筆; 切到繁中顯示={zhCount} 筆; 分類提示={hintc!r}')
        await pg.screenshot(path=OUT+'10-mine.png', full_page=True)
        # 7c 七張＋華語 不重複、各自星期
        await setup(pg, theme='morning', step=6, maxStep=6, count=7)
        texts=await pg.locator('.s-card .s-text').all_text_contents()
        days='一二三四五六日'
        okday=all(('星期'+days[i] in t or '週'+days[i] in t) for i,t in enumerate(texts))
        rep('7c 七張＋繁中 各星期專屬且不重複', len(set(texts))==7 and okday, ' / '.join(texts))
        # 7d 七張＋台語 (pending only) → 提醒
        await setup(pg, theme='morning', lang='taigi', step=6, maxStep=6, count=7)
        warns=await pg.locator('.s-card .warn').count()
        await pg.locator('.s-card').nth(1).locator('button:has-text("修改這張")').click()
        chips=await pg.locator('.s-card').nth(1).locator('.s-edit .chip').all_text_contents()
        rep('7d 七張＋台語（只有待覆核）', warns==7 and len(chips)==3 and all('待覆核' in c for c in chips), f'提醒={warns}; 星期二可點選={chips}')
        # 11 不加文字
        await setup(pg, theme='morning'); await lang(pg,'不加文字')
        note=await pg.locator('#body4 .notice').count()
        await pg.click('#body4 button:has-text("下一步")'); await pg.click('#body5 button:has-text("完成設定")'); await pg.wait_for_timeout(200)
        prompt=await pg.evaluate("BH.buildPrompt(BH.state)")
        rep('11 不加文字模式', note==1 and '不要出現任何文字' in prompt, '指令含「圖片上不要出現任何文字」')
        # 12 手機大字
        await setup(pg, theme='morning')
        m=await pg.evaluate("""(()=>{const q=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent);
          const fs=s=>Math.min(...q(s).map(e=>parseFloat(getComputedStyle(e).fontSize)));
          const mh=s=>Math.min(...q(s).map(e=>e.getBoundingClientRect().height));
          return {cardText:fs('.g-text'), body:parseFloat(getComputedStyle(document.body).fontSize), btnFont:fs('#body4 .btn:not(.btn-small)'), minBtnH:mh('#body4 button'), minChipH:mh('#body4 .chip'), overflow:document.documentElement.scrollWidth>innerWidth};})()""")
        rep('12 手機版大字體', m['cardText']>=22 and m['body']>=18 and m['btnFont']>=20 and m['minBtnH']>=48 and not m['overflow'], json.dumps(m))
        await pg.screenshot(path=OUT+'12-mobile-step4.png', full_page=False)
        await pg.screenshot(path=OUT+'12-mobile-step4-full.png', full_page=True)
        # regression: editor + quick
        await setup(pg, theme='cny', lang='taigi', step=6, maxStep=6)
        await pg.click('#btnMakeNow'); await pg.wait_for_timeout(1500)
        await pg.click('#editorControls button:has-text("換一句")'); await pg.wait_for_timeout(300)
        et=await pg.input_value('#edText')
        rep('R 編輯器換一句（台語只用可推薦句）', et in await pg.evaluate("BH.greetings('cny','taigi')"), repr(et))
        print('ERRS', errs)
        json.dump(R, open('/home/claude/tests/v111-results.json','w'), ensure_ascii=False, indent=1)
        await b.close()
asyncio.run(main())
