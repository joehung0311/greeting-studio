import asyncio, json
from playwright.async_api import async_playwright
BASE='http://localhost:8770/index.html'
MOCK="""window.__calls=[];window.AndroidBridge={saveImage:(b,n,m)=>{__calls.push(['save',n,m,b.length]);return 'ok'},shareImage:(b,n,m)=>{__calls.push(['share',n,m,b.length]);return 'ok'},copyText:t=>{__calls.push(['copy',t.slice(0,20)]);return true},version:()=>'1.2.0'};"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
        await ctx.add_init_script(MOCK)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE); await pg.wait_for_timeout(800)
        print('install box hidden:', await pg.locator('#installBox').is_hidden())
        await pg.evaluate("localStorage.setItem('bhgs.state.v1', JSON.stringify({v:1,view:'make',step:6,maxStep:6,started:true,lang:'zh',theme:'morning',textMode:'pick',text:'早安，願你今天平安順心。'}))")
        await pg.goto(BASE+'#make'); await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('#body6 .btn-chatgpt'); await pg.wait_for_timeout(300)
        print('guide:', await pg.text_content('.guide h3'))
        await pg.click('#btnMakeNow'); await pg.wait_for_timeout(1500)
        await pg.click('#barSave'); await pg.wait_for_timeout(800); print('toast:', await pg.text_content('#toast'))
        print('bar share label:', await pg.text_content('#barShare')); await pg.click('#barShare'); await pg.wait_for_timeout(800)
        print('calls:', await pg.evaluate('JSON.stringify(__calls)'))
        print('ERRS', errs)
        # plain browser still downloads
        c2 = await b.new_context(viewport={'width':390,'height':844}); p2 = await c2.new_page()
        await p2.goto(BASE+'#editor'); await p2.wait_for_timeout(1200)
        async with p2.expect_download() as d: await p2.click('#barSave')
        print('plain browser download:', (await d.value).suggested_filename)
        await b.close()
asyncio.run(main())
