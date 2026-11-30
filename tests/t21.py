"""V1.2.3：內建字型、10 種文字樣式、40 張圖片底圖、直排、拖曳、相容性"""
import asyncio, json, base64, io
from playwright.async_api import async_playwright
from PIL import Image
BASE='http://localhost:8770/index.html'; OUT='/home/claude/tests/v123/'
R=[]
def rep(n, ok, d=''): R.append((n, bool(ok), d)); print('PASS' if ok else 'FAIL', n, '|', d)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE+'#home'); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(1500)
        n = await pg.evaluate('BH.BGI.list().length')
        rep('圖片底圖載入 40 張（授權已確認）', n==40, str(n))
        cats = await pg.evaluate('Object.fromEntries(BH.BGI.CATS.map(c=>[c.id,BH.BGI.byCat(c.id).length]))')
        rep('7 個分類都有圖（含 lucky、cute）', all(v>0 for v in cats.values()), json.dumps(cats))
        rep('原有 13 款 Canvas 底圖保留', (await pg.evaluate('BH.TEMPLATES.length'))==13)
        rep('文字樣式 10 種', (await pg.evaluate('BH.FONTS.length'))==10)
        miss = await pg.evaluate("BH.G.missingGlyphs('𠢕早')")
        rep('內建字型可顯示台語「𠢕」（不再判定缺字）', miss==[], str(miss))
        # 𠢕 in each style: compare with tofu
        r = await pg.evaluate('''async()=>{const out={};for(const f of BH.FONTS){await BH.ensureFont(f.id,'𠢕早');
          const c=document.createElement('canvas');c.width=c.height=80;const x=c.getContext('2d');
          const d=ch=>{x.clearRect(0,0,80,80);x.font=f.css.replace('{s}',64);x.fillText(ch,4,66);return c.toDataURL()};
          out[f.id]=d('𠢕')!==d(String.fromCodePoint(0x10FFFD))&&d('𠢕')!==d(String.fromCodePoint(0x2A6D6+1));}return out}''')
        rep('10 種樣式都畫得出「𠢕」', all(r.values()), json.dumps(r))
        # Korean and Japanese glyphs in each style (not tofu)
        r = await pg.evaluate('''async()=>{const out={};for(const f of BH.FONTS){await BH.ensureFont(f.id,'좋은아침おはよう');
          const c=document.createElement('canvas');c.width=c.height=80;const x=c.getContext('2d');
          const d=ch=>{x.clearRect(0,0,80,80);x.font=f.css.replace('{s}',64);x.fillText(ch,4,66);return c.toDataURL()};
          const tofu=d(String.fromCodePoint(0x10FFFD));out[f.id]=d('좋')!==tofu&&d('お')!==tofu;}return out}''')
        rep('10 種樣式都畫得出韓文、日文', all(r.values()), json.dumps(r))
        loaded = await pg.evaluate('''()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/"/g,'')).filter((v,i,a)=>a.indexOf(v)===i)''')
        rep('內建字型確實從本機載入', sum(1 for f in loaded if f.startswith('RR '))>=6, ', '.join(sorted(f for f in loaded if f.startswith('RR '))))
        # 10 styles render distinct
        sig = await pg.evaluate('''async()=>{const out={};for(const f of BH.FONTS){const c=document.createElement('canvas');
          await BH.renderCard(c,{tpl:'img:flower-rose-01',ratio:'1:1',text:'早安，平安喜樂',font:f.id,size:100,pos:'auto',lang:'zh'});
          const d=c.getContext('2d').getImageData(200,40,680,240).data;let h=0;for(let i=0;i<d.length;i+=97)h=(h*31+d[i])>>>0;out[f.id]=h}return out}''')
        rep('10 種樣式畫出來都不一樣', len(set(sig.values()))==10, json.dumps(sig))
        # 13 canvas templates
        ok = await pg.evaluate('''async()=>{let n=0;for(const t of BH.TEMPLATES){const c=document.createElement('canvas');await BH.renderCard(c,{tpl:t.id,ratio:'1:1',text:'平安',font:'big',pos:'auto'});if(c.width===1080)n++}return n}''')
        rep('13 款 Canvas 底圖都能加字輸出', ok==13, str(ok))
        # full matrix 40 x 4 x 6 x 2
        res = await pg.evaluate('''async()=>{const L=['zh','taigi','en','ja','ko','zhen'],RT=['1:1','9:16','2:3','16:9'],out=[];
          for(const a of BH.BGI.list()){for(const r of RT){for(const [li,l] of L.entries()){
            const pool=BH.G.pool({theme:a.themes[0],lang:l}).filter(o=>BH.G.isRecommendable(o.r)&&!BH.G.missingGlyphs(o.r.text).length).map(o=>o.r.text);
            const pick=pool[li%Math.max(1,pool.length)]||'', longest=pool.reduce((x,y)=>[...x].length>=[...y].length?x:y,'');
            for(const [kind,t] of [['pick',pick],['longest',longest]]){const c=document.createElement('canvas');const t0=performance.now();
              await BH.renderCard(c,{tpl:'img:'+a.id,ratio:r,text:t,font:'big',size:100,pos:'auto',lang:l});
              const L2=c.layout;const B=L2.box;out.push({id:a.id,r,l,kind,ok:!!t,size:L2.size/Math.min(c.width,c.height)*100,lines:L2.lines,mode:L2.mode,ms:performance.now()-t0,inside:B.x>=0&&B.y>=0&&B.x+B.w<=c.width+1&&B.y+B.h<=c.height+1})}}}}return out}''')
        rep('40 張 × 4 比例 × 6 語言 × 2 句長 = 1920 組全部完成', len(res)==1920 and all(x['ok'] for x in res), str(len(res)))
        rep('每組最多 4 行、文字框在畫面內', all(x['lines']<=4 and x['inside'] for x in res))
        sm=[x for x in res if x['kind']=='pick' and x['size']<4.5]
        rep('一般句字級都 ≥ 短邊 4.5%', not sm, f"最小 {min(x['size'] for x in res if x['kind']=='pick'):.1f}%；{[(x['id'],x['r'],x['l']) for x in sm[:5]]}")
        rep('16:9 全部改用左右分欄；其他比例全部用安全區', all((x['mode']=='split')==(x['r']=='16:9') for x in res))
        ms=sorted(x['ms'] for x in res); rep('單張排版時間（含解碼快取）中位數', True, f"{ms[len(ms)//2]:.0f} ms，最慢 {ms[-1]:.0f} ms")
        json.dump(res, open(OUT+'t21-matrix.json','w'), ensure_ascii=False)
        # vertical
        v = await pg.evaluate('''async()=>{const c=document.createElement('canvas');await BH.renderCard(c,{tpl:'img:ink-landscape-01',ratio:'9:16',text:'平安喜樂，福壽安康',font:'brush',vertical:true,pos:'auto',lang:'zh'});
          const d=document.createElement('canvas');await BH.renderCard(d,{tpl:'img:ink-landscape-01',ratio:'9:16',text:'Peace and joy to you.',font:'brush',vertical:true,pos:'auto',lang:'en'});
          return [c.layout.vertical,d.layout.vertical,d.layout.verticalBlocked,c.toDataURL('image/jpeg',.8)]}''')
        open(OUT+'vertical.jpg','wb').write(base64.b64decode(v[3].split(',')[1]))
        rep('中文可以直排', v[0]==True)
        rep('英文不適用直排：維持橫排並回報原因', v[1]==False and bool(v[2]), v[2])
        # editor UI
        await pg.goto(BASE+'#editor'); await pg.wait_for_timeout(1500)
        await pg.click('.bg-cats .chip:has-text("傳統吉祥")'); await pg.wait_for_timeout(300)
        nimg = await pg.locator('#editorControls .tpl-img').count()
        rep('編輯器分類：傳統吉祥 2 張', nimg==2, str(nimg))
        await pg.locator('#editorControls .tpl-img').first.click(); await pg.wait_for_timeout(800)
        rep('選圖片底圖', (await pg.evaluate('BH.state.editor.tpl')).startswith('img:lucky'), await pg.evaluate('BH.state.editor.tpl'))
        await pg.click('.bg-cats .chip:has-text("程式繪製")'); await pg.wait_for_timeout(300)
        rep('程式繪製分類顯示 13 款', (await pg.locator('#editorControls .tpl-grid > .tpl').count())==13)
        await pg.evaluate("document.querySelectorAll('details.ed-sec').forEach(d=>d.open=true)"); await pg.wait_for_timeout(200)
        await pg.click('.style-opts .opt:has-text("白字粗框")'); await pg.wait_for_timeout(300)
        rep('選文字樣式：白字粗框', (await pg.evaluate('BH.state.editor.font'))=='outline')
        await pg.evaluate("BH.state.editor.text='Good morning, have a nice day!'"); 
        await pg.click('.seg-row .chip:has-text("直排")'); await pg.wait_for_timeout(500)
        rep('英文選直排：明確提示、設定保留', await pg.is_visible('#vertNotice') and (await pg.evaluate('BH.state.editor.vertical'))==True, await pg.inner_text('#vertNotice') if await pg.is_visible('#vertNotice') else '')
        await pg.click('.seg-row .chip:has-text("橫排")'); await pg.wait_for_timeout(300)
        await pg.click('#editorControls .opt:has-text("用手指移動")'); await pg.wait_for_timeout(300)
        await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(200)
        bb = await pg.locator('#editorCanvas').bounding_box()
        await pg.mouse.move(bb['x']+bb['width']*0.5, bb['y']+bb['height']*0.5); await pg.mouse.down()
        await pg.mouse.move(bb['x']+bb['width']*0.5, bb['y']+bb['height']*0.82, steps=5); await pg.mouse.up(); await pg.wait_for_timeout(600)
        e = await pg.evaluate('BH.state.editor')
        rep('用手指拖曳文字', e['pos']=='custom' and e['cy']>0.75, f"cx={e.get('cx'):.2f} cy={e.get('cy'):.2f}")
        rep('拖曳模式不會打開放大預覽', await pg.is_hidden('#lightbox'))
        await pg.screenshot(path=OUT+'editor-drag.png')
        # old state compatibility
        await pg.goto(BASE+'#home')
        await pg.evaluate('''localStorage.setItem('bhgs.state.v1', JSON.stringify({v:1,view:'editor',started:true,lang:'taigi',editor:{tpl:'rose',color:'auto',ratio:'1:1',text:'𠢕早，祝你今仔日平安順序。',sign:'',font:'elegant',size:100,ink:'',pos:'auto',nudge:0,shade:false,themeId:'morning',lang:'taigi'}}))''')
        await pg.goto(BASE+'?reload=1#editor'); await pg.wait_for_timeout(1500)
        e = await pg.evaluate('BH.state.editor'); lang = await pg.evaluate('BH.state.lang')
        rep('舊版設定（V1.2.1）可以直接開啟：台語、典雅字體、玫瑰模板保留', e['tpl']=='rose' and e['font']=='elegant' and lang=='taigi' and e['text'].startswith('𠢕'))
        rep('台語「𠢕」沒有被自動替換、也不顯示缺字警告', not await pg.locator('#editorControls .warn:has-text("顯示不出")').count())
        await pg.screenshot(path=OUT+'editor-taigi.png')
        rep('沒有 JavaScript 錯誤', not errs, '; '.join(errs[:3]))
        await b.close()
    json.dump(R, open(OUT+'t21.json','w'), ensure_ascii=False)
    print(sum(1 for r in R if r[1]), '/', len(R))
asyncio.run(main())
