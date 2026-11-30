import asyncio, json
from playwright.async_api import async_playwright
BASE='http://localhost:8770/index.html'
R=[]
def rep(n, ok, d=''): R.append((n, ok, d)); print('PASS' if ok else 'FAIL', n, '|', d)
async def run(b, W, H, label):
    ctx = await b.new_context(viewport={'width':W,'height':H}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(BASE+'#home'); await pg.evaluate('localStorage.clear()')
    await pg.goto(BASE+'#editor'); await pg.wait_for_timeout(1500)
    m = await pg.evaluate("""(()=>{const tb=document.querySelector('.topbar').getBoundingClientRect();const hb=document.getElementById('topHome');const r=hb.getBoundingClientRect();
      const lh=parseFloat(getComputedStyle(hb).lineHeight)||28; const pv=getComputedStyle(document.getElementById('previewCard')).position;
      const cv=document.getElementById('editorCanvas').getBoundingClientRect();
      return {topbarH:Math.round(tb.height), homeH:Math.round(r.height), homeOneLine: hb.scrollHeight < 2*parseFloat(getComputedStyle(hb).fontSize)*1.6+20, previewPos:pv, canvasH:Math.round(cv.height), vh:innerHeight, overflowX: document.documentElement.scrollWidth>innerWidth}})()""")
    rep(f'[{label}] 頁首單行、首頁不換行', m['topbarH']<=72 and m['homeOneLine'], f"頁首高 {m['topbarH']}px、首頁鈕高 {m['homeH']}px")
    rep(f'[{label}] 預覽不固定、尺寸小', m['previewPos']!='sticky' and m['canvasH']<=m['vh']*0.36, f"position={m['previewPos']}、預覽高 {m['canvasH']}px／螢幕 {m['vh']}px")
    rep(f'[{label}] 沒有橫向溢出', not m['overflowX'])
    # scroll: page scrolls; preview leaves viewport
    await pg.evaluate('window.scrollTo(0, 900)'); await pg.wait_for_timeout(200)
    top = await pg.evaluate("document.getElementById('previewCard').getBoundingClientRect().bottom")
    rep(f'[{label}] 往下捲時預覽跟著捲走', top < 0, f'預覽底部位置 {round(top)}px')
    # pick template mid-list (dog) via tap
    await pg.evaluate('window.scrollTo(0,0)')
    await pg.locator('.bg-cats .chip:has-text("程式繪製")').tap(); await pg.wait_for_timeout(300)  # V1.2.3：模板在「程式繪製」分類
    btn = pg.locator('.tpl:has-text("可愛狗狗")'); await btn.scroll_into_view_if_needed(); await btn.tap(); await pg.wait_for_timeout(300)
    rep(f'[{label}] 點選中間的底圖', await pg.locator('.tpl[aria-pressed=true]').text_content()=='可愛狗狗')
    # expand advanced: font section, pick last font
    sm = pg.locator('details.ed-sec > summary:has-text("⑥ 文字樣式")'); await sm.scroll_into_view_if_needed(); await sm.tap(); await pg.wait_for_timeout(200)
    f = pg.locator('#editorControls button.opt:has-text("金色立體字")'); await f.scroll_into_view_if_needed(); await f.tap(); await pg.wait_for_timeout(300)
    ok = await pg.locator('#editorControls button.opt:has-text("金色立體字")').get_attribute('aria-pressed')
    still_open = await pg.evaluate("[...document.querySelectorAll('details.ed-sec')].find(d=>d.textContent.includes('⑥ 文字樣式')).open")
    rep(f'[{label}] 展開進階設定並選最後的字體', ok=='true' and still_open, f'選取={ok}、重畫後仍展開={still_open}')
    # bottom bar does not cover the last content
    await pg.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)'); await pg.wait_for_timeout(300)
    g = await pg.evaluate("""(()=>{const bar=document.getElementById('editorBar').getBoundingClientRect();const secs=[...document.querySelectorAll('#editorControls > *')];const last=secs[secs.length-1].getBoundingClientRect();return {barTop:Math.round(bar.top), lastBottom:Math.round(last.bottom), barH:Math.round(bar.height)}})()""")
    rep(f'[{label}] 底部操作列不遮住最後的選項', g['lastBottom'] <= g['barTop'], f"最後區塊底 {g['lastBottom']}px、操作列頂 {g['barTop']}px（高 {g['barH']}px）")
    # zoom
    await pg.tap('#barPreview'); await pg.wait_for_timeout(300)
    vis = await pg.locator('#lightbox').is_visible(); await pg.tap('#lbClose'); hid = await pg.locator('#lightbox').is_hidden()
    rep(f'[{label}] 放大預覽可開可關', vis and hid)
    await pg.evaluate('window.scrollTo(0,0)')
    await pg.tap('#pvToggle'); await pg.wait_for_timeout(200)
    mh = await pg.evaluate("Math.round(document.getElementById('editorCanvas').getBoundingClientRect().height)")
    rep(f'[{label}] 預覽可收成小圖', mh<=80, f'收起後高 {mh}px')
    await pg.tap('#pvToggle')
    await pg.screenshot(path=f'/home/claude/tests/v121-{label}-top.png')
    await pg.evaluate('window.scrollTo(0, 1100)'); await pg.wait_for_timeout(200)
    await pg.screenshot(path=f'/home/claude/tests/v121-{label}-mid.png')
    # bar hidden on other views
    await pg.goto(BASE+'#home'); await pg.wait_for_timeout(300)
    rep(f'[{label}] 其他頁面不顯示底部操作列', await pg.locator('#editorBar').is_hidden())
    if errs: rep(f'[{label}] JS 錯誤', False, str(errs))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W,H,l in [(390,844,'390x844'),(360,640,'360x640'),(320,568,'320x568')]:
            await run(b,W,H,l)
        # kinmen migration notice
        ctx = await b.new_context(viewport={'width':390,'height':844}); pg = await ctx.new_page()
        await pg.goto(BASE+'#home'); await pg.evaluate("localStorage.setItem('bhgs.state.v1', JSON.stringify({v:1,view:'make',step:4,maxStep:4,started:true,lang:'kinmen',theme:'morning',textMode:'pick',text:''}))")
        await pg.goto(BASE+'#make'); await pg.reload(); await pg.wait_for_timeout(500)
        note = await pg.locator('#body4 .ask').first.text_content()
        rep('金門話舊設定：明確提示改用繁中', '暫停開放' in note, note[:50])
        await pg.goto(BASE+'#home'); await pg.evaluate("localStorage.setItem('bhgs.state.v1', JSON.stringify({v:1,view:'make',step:4,maxStep:4,started:true,lang:'taigi',theme:'morning',textMode:'pick',text:''}))")
        await pg.goto(BASE+'#make'); await pg.reload(); await pg.wait_for_timeout(500)
        rep('台語舊設定保留', await pg.evaluate('BH.state.lang')=='taigi')
        await b.close()
    json.dump(R, open('/home/claude/tests/v121-results.json','w'), ensure_ascii=False, indent=1)
asyncio.run(main())
