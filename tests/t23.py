"""版本更新資料保留：同一個網址先用舊版建立資料，再換成 V1.2.4 開啟"""
import asyncio, json, subprocess, time, shutil
from playwright.async_api import async_playwright
OUT='/home/claude/tests/v124/'; R=[]
def rep(n, ok, d=''): R.append((n, bool(ok), d)); print('PASS' if ok else 'FAIL', n, '|', d)
def serve(d):
    pr = subprocess.Popen(['python3','-m','http.server','8790','--bind','127.0.0.1'], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); return pr
URL='http://localhost:8790/index.html'
async def run(b, old, label):
    ud = f'/tmp/ud-{label}'; shutil.rmtree(ud, ignore_errors=True)
    pr = serve(old)
    ctx = await p_.chromium.launch_persistent_context(ud, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width':390,'height':844})
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    await pg.goto(URL+'#home'); await pg.wait_for_timeout(1200)
    await pg.evaluate('''async()=>{
      localStorage.setItem('bhgs.state.v1', JSON.stringify({v:1,view:'make',step:4,maxStep:4,started:true,theme:'morning',lang:'taigi',textMode:'pick',text:'𠢕早'}));
      BH.Store.addHistory({id:'hx',at:Date.now(),kind:'editor',sig:'sx',lines:['現成底圖：玫瑰'],text:'平安',editor:{tpl:'rose',text:'平安'}});
      BH.Store.addMyGreeting({lang:'zh',text:'我的常用祝福測試',theme:'morning'});
      const c=document.createElement('canvas');c.width=c.height=50;const blob=await new Promise(r=>c.toBlob(r,'image/png'));
      await BH.Store.putImage({id:'img-old',createdAt:Date.now(),title:'舊版圖片',blob,editor:{tpl:'rose',text:'平安'}});
      await BH.Store.putFile('editor-photo', blob);
    }''')
    await pg.wait_for_timeout(300); await ctx.close(); pr.terminate(); time.sleep(0.5)
    pr = serve('/home/claude/greeting-studio')
    ctx = await p_.chromium.launch_persistent_context(ud, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width':390,'height':844})
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    await pg.goto(URL+'?new=1#gallery'); await pg.wait_for_timeout(1500)
    ver = await pg.evaluate("document.querySelector('script[src*=\"quick.js\"]')?'v1.2.4 系列':'舊'")
    st = await pg.evaluate('BH.state'); imgs = await pg.evaluate('BH.Store.getImages().then(l=>l.map(x=>x.title))')
    hist = await pg.evaluate('BH.Store.getHistory().map(h=>h.id)'); mine = await pg.evaluate('BH.Store.getMyGreetings().map(m=>m.text)')
    photo = await pg.evaluate("BH.Store.getFile('editor-photo').then(b=>!!b)")
    xl = await pg.evaluate("!!document.getElementById('textSizeBtn')")
    rep(f'{label} → V1.2.4：製作進度保留（台語、第 4 步、𠢕早）', st['lang']=='taigi' and st['step']==4 and st['text']=='𠢕早', f"{st['lang']} 第{st['step']}步 {st['text']}")
    rep(f'{label} → V1.2.4：已存圖片保留', '舊版圖片' in imgs, str(imgs))
    rep(f'{label} → V1.2.4：創作紀錄、我的常用祝福語、上傳照片保留', 'hx' in hist and '我的常用祝福測試' in mine and photo)
    rep(f'{label} → V1.2.4：確認是新版程式', xl, ver)
    await ctx.close(); pr.terminate(); time.sleep(0.5)
async def main():
    global p_
    async with async_playwright() as p_:
        await run(None, '/tmp/old121', 'V1.2.1')
        await run(None, '/tmp/old123', 'V1.2.3-beta.1')
    json.dump(R, open(OUT+'t23.json','w'), ensure_ascii=False)
    print(sum(1 for r in R if r[1]), '/', len(R))
asyncio.run(main())
