import asyncio, json
from playwright.async_api import async_playwright
BASE='http://localhost:8770/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True,
            user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE); await pg.wait_for_timeout(1500)
        cdp = await ctx.new_cdp_session(pg)
        man = await cdp.send('Page.getAppManifest'); print('manifest errors', man.get('errors'), 'url', man.get('url'))
        inst = await cdp.send('Page.getInstallabilityErrors'); print('installability errors', inst)
        sw = await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))"); print('SW active', sw)
        await pg.reload(); await pg.wait_for_timeout(800)
        keys = await pg.evaluate("caches.keys().then(async ks=>Promise.all(ks.map(async k=>[k,(await (await caches.open(k)).keys()).length])))"); print('caches', keys)
        print('install box:', (await pg.text_content('#installBox'))[:120])
        await pg.screenshot(path='/home/claude/tests/v110-home-android.png', full_page=True)
        # offline
        await ctx.set_offline(True)
        await pg.goto(BASE+'#make'); await pg.wait_for_timeout(800)
        ok = await pg.locator('#view-maker').is_visible(); print('offline maker visible', ok)
        await pg.evaluate("localStorage.setItem('bhgs.state.v1', JSON.stringify({v:1,view:'make',step:6,maxStep:6,started:true,lang:'zh',theme:'morning',textMode:'pick',text:'早安，願你今天平安順心。'}))")
        await pg.reload(); await pg.wait_for_timeout(600)
        await pg.click('#btnMakeNow'); await pg.wait_for_timeout(1500)
        w = await pg.evaluate("editorCanvas.width"); print('offline editor canvas', w)
        await ctx.set_offline(False)
        print('ERRS', errs)
        # iPhone in LINE / Safari variants
        for name, uaS in [('iphone-line','Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.9.0'),
                          ('iphone-safari','Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1')]:
            c2 = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, user_agent=uaS)
            p2 = await c2.new_page(); await p2.goto(BASE); await p2.wait_for_timeout(600)
            print(name, '|', (await p2.text_content('#installBox'))[:160])
            await p2.screenshot(path=f'/home/claude/tests/v110-{name}.png', full_page=True); await c2.close()
        await b.close()
asyncio.run(main())
