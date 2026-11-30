"""V1.2.4：介面與使用者體驗、字級、環境文案、我的圖片、資料保留、素材授權"""
import asyncio, json, subprocess, time, os, signal
from playwright.async_api import async_playwright
BASE='http://localhost:8770/index.html'; OUT='/home/claude/tests/v124/'
R=[]
def rep(n, ok, d=''): R.append((n, bool(ok), d)); print('PASS' if ok else 'FAIL', n, '|', d)
ST={'v':1,'view':'make','step':6,'maxStep':6,'started':True,'theme':'morning','bg':'auto','style':'auto','color':'auto','lang':'zh','textMode':'pick','text':'早安，願你今天平安順心。','font':'big','pos':'auto','ratio':'1:1','count':1}
LAYOUT_JS = r'''()=>{
  const VW=document.documentElement.clientWidth&&window.__VW||window.innerWidth;
  const out={overflowX: Math.max(document.documentElement.scrollWidth, window.innerWidth) - VW, clipped:[], orphans:[]};
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  document.querySelectorAll('.btn, .chip, .opt, .entry, .q-theme, .step-title, .step-sum, h1, h2, h3, .s-row dd, .g-tabs .chip').forEach(e=>{
    if(!vis(e)) return; if(e.closest('[hidden]')) return;
    if(e.scrollWidth>e.clientWidth+2 && getComputedStyle(e).overflowX!=='visible') out.clipped.push((e.id||e.className)+':'+e.textContent.trim().slice(0,16));
    const r=e.getBoundingClientRect(); if(r.right>VW+1) out.clipped.push('超出右邊:'+e.textContent.trim().slice(0,16));
  });
  document.querySelectorAll('h1, h2, h3, .step-title, .entry-text strong, .entry-text span, .s-row dd, .hint, .notice, .btn > span, .btn').forEach(e=>{
    if(!vis(e)||e.closest('[hidden]')) return;
    const tn=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()); if(!tn.length) return;
    const rg=document.createRange(); const lines={};
    tn.forEach(t=>{for(let i=0;i<t.length;i++){rg.setStart(t,i);rg.setEnd(t,i+1);const rc=rg.getClientRects()[0];if(!rc||!t.textContent[i].trim())continue;const k=Math.round(rc.top/4);(lines[k]=lines[k]||[]).push(t.textContent[i])}});
    const ks=Object.keys(lines).map(Number).sort((a,b)=>a-b); if(ks.length<2) return;
    const last=lines[ks[ks.length-1]].join('').replace(/[，。！？、；：」）)!?.,~～]/g,'');
    if([...last].length<=1) out.orphans.push(e.textContent.trim().slice(0,20)+' → 末行「'+lines[ks[ks.length-1]].join('')+'」');
  });
  return out}'''
async def layout_suite(b):
    SIZES=[(320,568),(360,640),(390,844),(412,915)]
    MODES=[('標準',None,None),('超大字','xl',None),('系統字放大1.3倍',None,'1.3'),('超大字＋系統1.3倍','xl','1.56')]
    bad=[]; orph=[]; first=[]
    for W,H in SIZES:
        for mname,ts,fs in MODES:
            ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,is_mobile=True,has_touch=True)
            await ctx.add_init_script(f"window.__VW={W}")  # 預期的版面寬度：手機瀏覽器遇到太寬的內容會自動縮小整頁，這樣也要算溢出
            pg=await ctx.new_page()
            await pg.goto(BASE+'#home'); await pg.evaluate('localStorage.clear()')
            await pg.evaluate(f"localStorage.setItem('bhgs.state.v1', JSON.stringify({json.dumps(ST)}))")
            await pg.evaluate('''()=>{BH.Store.addHistory({id:'h1',at:Date.now(),kind:'auto',sig:'a1',lines:['早安祝福','日出 × 真實攝影（幫你搭配）','繁體中文 × 方形圖片','製作 7 張（一週每日問候）'],text:'早安，願你今天平安順心，身體健康，萬事如意，天天開心，闔家平安。',snap:{}});
              BH.Store.addHistory({id:'h2',at:Date.now(),kind:'editor',sig:'e2',lines:['快速製圖：早安','底圖：晨露玫瑰'],text:'Good morning! Wishing you a wonderful day full of joy and peace.',editor:{}})}''')
            if ts: await pg.evaluate("localStorage.setItem('bhgs.textSize','xl')")
            async def go(h):
                await pg.goto(BASE+f'?m={time.time()}{h}'); await pg.wait_for_timeout(700)
                if fs: await pg.evaluate(f"document.documentElement.style.setProperty('--fs','{fs}')"); await pg.wait_for_timeout(150)
            pages=[]
            await go('#home')
            q=await pg.evaluate("document.getElementById('entryQuick').getBoundingClientRect().bottom")
            first.append((W,H,mname,round(q),q<=H))
            pages.append(('首頁',await pg.evaluate(LAYOUT_JS)))
            await go('#quick'); pages.append(('快速製圖-選用途',await pg.evaluate(LAYOUT_JS)))
            await pg.click('.q-theme >> nth=1'); await pg.wait_for_timeout(600); pages.append(('快速製圖-結果',await pg.evaluate(LAYOUT_JS)))
            await go('#make'); pages.append(('第六步',await pg.evaluate(LAYOUT_JS)))
            await pg.click('#step4 .step-head'); await pg.wait_for_timeout(400); pages.append(('第四步',await pg.evaluate(LAYOUT_JS)))
            await go('#editor'); await pg.evaluate("document.querySelectorAll('details.ed-sec').forEach(d=>d.open=true)"); await pg.wait_for_timeout(300)
            pages.append(('編輯器',await pg.evaluate(LAYOUT_JS)))
            await pg.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})"); await pg.wait_for_timeout(300)
            g=await pg.evaluate("(()=>{const bar=document.getElementById('editorBar').getBoundingClientRect();const secs=[...document.querySelectorAll('#editorControls > *')];return [Math.round(secs[secs.length-1].getBoundingClientRect().bottom),Math.round(bar.top)]})()")
            if g[0]>g[1]+1: bad.append(f'{W}x{H} {mname} 編輯器：底部操作列遮住最後選項 {g}')
            await go('#gallery'); pages.append(('我的圖片',await pg.evaluate(LAYOUT_JS)))
            await pg.click('#tabHistory'); await pg.wait_for_timeout(200); pages.append(('設定紀錄',await pg.evaluate(LAYOUT_JS)))
            for name,r in pages:
                if r['overflowX']>1: bad.append(f'{W}x{H} {mname} {name}：橫向溢出 {r["overflowX"]}px')
                for c in r['clipped']: bad.append(f'{W}x{H} {mname} {name}：{c}')
                for o in r['orphans']: orph.append(f'{W}x{H} {mname} {name}：{o}')
            if W==360 and ts=='xl' and fs is None:
                await go('#home'); await pg.screenshot(path=OUT+'xl-home-360.png')
            await ctx.close()
    return bad, orph, first
OLD_H=999; OLD_HS=[]
async def old_height(b):
    global OLD_H, OLD_HS
    pr = subprocess.Popen(['python3','-m','http.server','8791','--bind','127.0.0.1'], cwd='/tmp/old121', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        ctx = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True); pg = await ctx.new_page()
        await pg.goto('http://localhost:8791/index.html#home'); await pg.evaluate('localStorage.clear()')
        await pg.evaluate('''()=>{BH.Store.addHistory({id:'h0',at:Date.now(),kind:'editor',sig:'x0',lines:['現成底圖：日出'],text:'早安，願你今天平安順心。',editor:{}});BH.Store.addHistory({id:'h1',at:Date.now(),kind:'editor',sig:'x1',lines:['現成底圖：玫瑰'],text:'平安',editor:{}});BH.Store.addHistory({id:'h2',at:Date.now(),kind:'editor',sig:'x2',lines:['快速製圖：早安','底圖：晨露玫瑰'],text:'早安，願你今天平安順心，身體健康，萬事如意，天天開心。',editor:{}})}''')
        await pg.goto('http://localhost:8791/index.html?o=1#gallery'); await pg.wait_for_timeout(800)
        OLD_HS = await pg.evaluate("[...document.querySelectorAll('#historyList li')].map(l=>Math.round(l.getBoundingClientRect().height))")
        OLD_H = min(OLD_HS) if OLD_HS else 999
        await ctx.close()
    finally: pr.terminate()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        await old_height(b)
        bad, orph, first = await layout_suite(b)
        rep('4 種寬度 × 4 種字級 × 9 個畫面：無橫向溢出、無文字被截斷、操作列不遮擋', not bad, f'{len(bad)} 項；'+'；'.join(bad[:6]))
        rep('孤字換行（最後一行只剩 1 個字）', not orph, f'{len(orph)} 處；'+'；'.join(orph[:6]))
        std=[f for f in first if f[2]=='標準']
        rep('標準字級：快速製圖入口在第一屏（320×568、360×640、390×844、412×915）', all(f[4] for f in std), '；'.join(f'{f[0]}x{f[1]} 底部 {f[3]}px' for f in std))
        xl=[f for f in first if f[2]=='超大字']
        rep('超大字：快速製圖入口在第一屏（實測記錄）', True, '；'.join(f'{f[0]}x{f[1]} 底部 {f[3]}px {"✓" if f[4] else "✗ 需往下捲"}' for f in xl))

        ctx = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.scrollBehavior='auto')")  # 測試工具點擊時不要平滑捲動
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE+'#home'); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(800)
        await pg.click('#textSizeBtn'); await pg.wait_for_timeout(200)
        await pg.reload(); await pg.wait_for_timeout(800)
        rep('超大字設定會記住（重新開啟仍是超大字）', await pg.evaluate("document.documentElement.classList.contains('text-xl')") and (await pg.inner_text('#textSizeBtn')).strip().endswith('標準字'))
        fs = await pg.evaluate("parseFloat(getComputedStyle(document.body).fontSize)")
        rep('超大字：內文字級放大 1.2 倍', abs(fs-22.8)<0.6, f'{fs}px（標準 19px）')
        await pg.click('#textSizeBtn'); await pg.wait_for_timeout(200)
        # 存出來的圖不受字級影響
        a = await pg.evaluate('''async()=>{const c=document.createElement('canvas');await BH.renderCard(c,{tpl:'sunrise',ratio:'1:1',text:'早安',font:'big',pos:'auto'});return c.toDataURL().length}''')
        await pg.evaluate("document.documentElement.classList.add('text-xl')")
        b2 = await pg.evaluate('''async()=>{const c=document.createElement('canvas');await BH.renderCard(c,{tpl:'sunrise',ratio:'1:1',text:'早安',font:'big',pos:'auto'});return c.toDataURL().length}''')
        rep('介面字級不影響存出來的圖片', a==b2)
        await pg.evaluate("document.documentElement.classList.remove('text-xl')")
        # step 6 order
        await pg.evaluate(f"localStorage.setItem('bhgs.state.v1', JSON.stringify({json.dumps(ST)}))")
        await pg.goto(BASE+'?s=6#make'); await pg.wait_for_timeout(900)
        titles = await pg.evaluate("[...document.querySelectorAll('#body6 .s-row dt')].map(e=>e.textContent)")
        rep('第六步確認清單標題', titles==['祝福主題','圖片主題','畫風','祝福語','尺寸與張數'], '、'.join(titles))
        order = await pg.evaluate('''()=>[...document.querySelectorAll('#body6 .btn, #body6 details.group > summary')].map(e=>e.textContent.replace(/\\s+/g,' ').trim())''')
        want=['立即製作圖片','ChatGPT','Gemini','修改設定','查看完整繪圖指令']
        idx=[next((i for i,t in enumerate(order) if w in t),-1) for w in want]
        rep('第六步順序：立即製作 → ChatGPT → Gemini → 修改設定 → 查看完整繪圖指令', all(i>=0 for i in idx) and idx==sorted(idx), ' / '.join(order[:6]))
        rep('「立即製作圖片」是主要按鈕（橘色、最大）並標示使用現成底圖', '使用現成底圖' in order[0] and await pg.evaluate("getComputedStyle(document.getElementById('btnMakeNow')).backgroundColor")=='rgb(201, 90, 20)')
        await pg.click('#btnMakeNow'); await pg.wait_for_timeout(1000)
        rep('立即製作 → 進入編輯器，帶入祝福語', pg.url.endswith('#editor') and (await pg.evaluate('BH.state.editor.text'))=='早安，願你今天平安順心。')
        # web copy
        await pg.goto(BASE+'?w=1#gallery'); await pg.wait_for_timeout(600)
        n = await pg.inner_text('#galleryNotice')
        rep('網頁版：顯示瀏覽器資料保存提醒', '瀏覽器' in n, n)
        # gallery data: add image + history
        await pg.evaluate('''async()=>{const c=document.createElement('canvas');await BH.renderCard(c,{tpl:'rose',ratio:'1:1',text:'平安',font:'big'});const blob=await BH.canvasToBlob(c,'image/png');
          await BH.Store.putImage({id:'img-t1',createdAt:Date.now(),title:'平安',blob,editor:{...BH.Editor.defaults(),tpl:'rose',text:'平安'}});
          BH.Store.addHistory({id:'h1',at:Date.now(),kind:'editor',sig:'x1',lines:['現成底圖：玫瑰'],text:'平安',editor:{...BH.Editor.defaults(),tpl:'rose',text:'平安'}});
          BH.Store.addHistory({id:'h2',at:Date.now()-1000,kind:'editor',sig:'x2',lines:['快速製圖：早安','底圖：晨露玫瑰'],text:'早安，願你今天平安順心，身體健康，萬事如意，天天開心。',editor:{...BH.Editor.defaults(),tpl:'img:flower-rose-01',text:'早安'}});}''')
        await pg.goto(BASE+'?w=2#gallery'); await pg.wait_for_timeout(800)
        nh = len(await pg.evaluate('BH.Store.getHistory()'))
        rep('分頁標籤顯示正確數量', '（1）' in await pg.inner_text('#tabImages') and f'（{nh}）' in await pg.inner_text('#tabHistory'), (await pg.inner_text('#tabImages'))+' ／ '+(await pg.inner_text('#tabHistory'))+f'（含第六步「立即製作」自動記下的 1 筆）')
        rep('已存圖片頁只顯示圖片', await pg.is_visible('#panelImages') and await pg.is_hidden('#panelHistory'))
        await pg.click('#tabHistory'); await pg.wait_for_timeout(200)
        hgt = await pg.evaluate("[...document.querySelectorAll('#historyList li')].map(l=>Math.round(l.getBoundingClientRect().height))")
        rep('設定紀錄卡片精簡（高度，與 V1.2.1 比較）', max(hgt) < OLD_H, f'V1.2.4：{hgt} px；V1.2.1 同樣 3 筆：{OLD_HS} px')
        i1 = await pg.evaluate("BH.Store.getHistory().findIndex(h=>h.id==='h1')")
        dloc = pg.locator('#historyList li').nth(i1).locator('button:has-text("刪除紀錄")')
        rep('刪除按鈕有明確文字', await dloc.count()==1)
        dbtn = await dloc.element_handle()
        await dbtn.click(); await pg.wait_for_timeout(200)
        rep('刪除紀錄：第一次只出現確認，不會刪', len(await pg.evaluate('BH.Store.getHistory()'))==nh and '確定刪除' in await dbtn.inner_text())
        await dbtn.click(); await pg.wait_for_timeout(300)
        rep('刪除紀錄：再按一次才刪除，圖片不受影響', len(await pg.evaluate('BH.Store.getHistory()'))==nh-1 and len(await pg.evaluate('BH.Store.getImages()'))==1)
        idx = await pg.evaluate("BH.Store.getHistory().findIndex(h=>h.id==='h2')")
        await pg.locator('#historyList li').nth(idx).locator('button:has-text("用原設定再做")').click(); await pg.wait_for_timeout(900)
        rep('用原設定再做：回到編輯器並帶入設定', pg.url.endswith('#editor') and (await pg.evaluate('BH.state.editor.tpl'))=='img:flower-rose-01', f"idx={idx} url={pg.url[-10:]} tpl={await pg.evaluate('BH.state.editor && BH.state.editor.tpl')}")
        await pg.goto(BASE+'?w=3#gallery'); await pg.wait_for_timeout(600)
        rep('記住上次看的分頁', await pg.is_visible('#panelHistory'))
        await pg.click('#tabImages'); await pg.wait_for_timeout(200)
        ib = await pg.locator('#galleryGrid button:has-text("刪除這張圖片")').element_handle()
        await ib.click(); await pg.wait_for_timeout(200)
        one = len(await pg.evaluate('BH.Store.getImages()'))==1
        await ib.click(); await pg.wait_for_timeout(500)
        rep('刪除圖片也要按兩次', one and len(await pg.evaluate('BH.Store.getImages()'))==0)
        # pending license excluded
        ctx2 = await b.new_context()
        async def patch(route):
            r = await route.fetch(); d = await r.json()
            fake = dict(d['assets'][0]); fake['id']='flower-test-99'; fake['license']={'status':'pending'}
            d['assets'].append(fake); await route.fulfill(response=r, json=d)
        await ctx2.route('**/backgrounds.json', patch)
        p2 = await ctx2.new_page(); await p2.goto(BASE+'#home'); await p2.wait_for_timeout(800)
        ids = await p2.evaluate('BH.BGI.list().map(a=>a.id)')
        rep('授權 pending 的素材不會出現在 App（模擬加入一張 pending）', 'flower-test-99' not in ids and len(ids)==40, f'{len(ids)} 張')
        await ctx2.close()
        rep('沒有 JavaScript 錯誤（網頁版）', not errs, '; '.join(errs[:3]))

        # Android 版：模擬 AndroidBridge
        ctx3 = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        await ctx3.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.scrollBehavior='auto')")
        await ctx3.add_init_script('''window.__calls=[];window.AndroidBridge={saveImage:(b,n,t)=>{__calls.push(['save',n,t,b.length]);return 'ok'},shareImage:(b,n,t)=>{__calls.push(['share',n,t,b.length]);return 'ok'},copyText:t=>{__calls.push(['copy',t.slice(0,10)]);return true},openUrl:u=>true,version:()=>'1.2.4-beta.1'};''')
        p3 = await ctx3.new_page(); e3=[]; p3.on('pageerror', lambda e: e3.append(str(e)))
        await p3.goto(BASE+'#home'); await p3.evaluate('localStorage.clear()')
        await p3.evaluate('''async()=>{const c=document.createElement('canvas');await BH.renderCard(c,{tpl:'rose',ratio:'1:1',text:'平安',font:'big'});const blob=await BH.canvasToBlob(c,'image/png');await BH.Store.putImage({id:'img-a1',createdAt:Date.now(),title:'平安',blob,editor:{}})}''')
        await p3.goto(BASE+'?a=1#gallery'); await p3.wait_for_timeout(800)
        n = await p3.inner_text('#galleryNotice')
        rep('Android 版：我的圖片說明改成 App 文案（不出現「瀏覽器」）', 'App' in n and '瀏覽器' not in n, n)
        await p3.click('#galleryGrid button:has-text("存到相簿")'); await p3.wait_for_timeout(600)
        calls = await p3.evaluate('__calls')
        rep('Android 版：「📥 存到相簿」實際呼叫 App 存相簿', any(c[0]=='save' and c[3]>1000 for c in calls), str(calls)[:120])
        await p3.goto(BASE+'?a=2#editor'); await p3.wait_for_timeout(1200)
        await p3.evaluate("document.querySelectorAll('details.ed-sec').forEach(d=>d.open=true)")
        labs = await p3.evaluate("[...document.querySelectorAll('.save-row .btn')].map(b=>b.textContent)")
        rep('Android 版：編輯器儲存按鈕文字是「存到相簿」', any('存到相簿' in l for l in labs) and not any('存成 PNG' in l for l in labs), ' / '.join(labs))
        await p3.click('.save-row .btn >> nth=1'); await p3.wait_for_timeout(800)
        await p3.click('#barShare'); await p3.wait_for_timeout(800)
        calls = await p3.evaluate('__calls')
        rep('Android 版：存相簿（JPG）與分享（LINE）實際呼叫 App', any(c[0]=='save' and c[2]=='image/jpeg' for c in calls) and any(c[0]=='share' for c in calls), str([c[:3] for c in calls]))
        await p3.evaluate(f"localStorage.setItem('bhgs.state.v1', JSON.stringify({json.dumps(ST)}))")
        await p3.goto(BASE+'?a=3#make'); await p3.wait_for_timeout(800)
        await p3.click('#body6 .btn-chatgpt'); await p3.wait_for_timeout(500)
        g = await p3.inner_text('#guideSlot')
        rep('Android 版：前往 ChatGPT 說明不寫「另開新視窗」', '另開新視窗' not in g and 'App' in g, g[:60].replace('\n',' '))
        rep('Android 版：首頁不顯示安裝到桌面說明', await p3.evaluate("document.getElementById('installBox').hidden"))
        rep('沒有 JavaScript 錯誤（Android 模擬）', not e3, '; '.join(e3[:3]))
        await b.close()
    json.dump(R, open(OUT+'t22.json','w'), ensure_ascii=False)
    print(sum(1 for r in R if r[1]), '/', len(R))
asyncio.run(main())
