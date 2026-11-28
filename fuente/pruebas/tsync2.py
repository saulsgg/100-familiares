import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,statistics as st
from playwright.async_api import async_playwright
; sys.path.insert(0,HERE)
from tapp import until as _u,hit
from tlag import LAG
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OBS="""(()=>{window.__ck=[];window.__on={};const go=()=>{const n=document.querySelector('#cn');if(!n){setTimeout(go,200);return}
  new MutationObserver(()=>__ck.push([n.textContent,Date.now()])).observe(n,{childList:true,characterData:true,subtree:true});
  new MutationObserver(ms=>ms.forEach(m=>{const t=m.target;if(t.classList&&t.classList.contains('tile')&&t.classList.contains('on')&&!__on[t.dataset.i])__on[t.dataset.i]=Date.now()})).observe(document.querySelector('#board'),{attributes:true,subtree:true,attributeFilter:['class']})};go()})()"""
async def vframe(pg):
    for f in pg.frames:
        if 'ver.html' in f.url: return f
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t,lag in [('Ana',0,0),('Beto',1,300)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            if lag: await c.add_init_script(LAG%lag)
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(6000)
        print('diferencia de reloj que conoce cada celular:',{n:await q.evaluate('__bt.P.hoff') for n,q in P.items()})
        await g.evaluate(OBS)
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000)
        F={}
        for n,q in P.items():
            await until(q,'!!document.querySelector("#gvf")',5000); F[n]=await vframe(q); await F[n].evaluate(OBS)
        await g.wait_for_timeout(4500)
        await g.click('#ctl [data-a=x]'); await g.wait_for_timeout(2500)
        # destapar una respuesta desde la pantalla
        t0=await g.evaluate('Date.now()'); D=await g.evaluate('(()=>{let m=0;__j.NH.P.forEach(p=>{if(!p.local&&p.team>=0)m=Math.max(m,p.ping||0)});return m})()')
        await g.evaluate('document.querySelector("#board .tile[data-i=\\"1\\"]").click()'); await g.wait_for_timeout(2500)
        print('ping del celular más lento',D,'ms | la pantalla la destapó',(await g.evaluate('__on'))['1']-t0,'ms después del clic')
        hck=await g.evaluate('__ck'); hon=await g.evaluate('__on')
        for n,f in F.items():
            ck=await f.evaluate('__ck'); on=await f.evaluate('__on')
            hm={}; [hm.setdefault(v,t) for v,t in hck]; d=[t-hm[v] for v,t in ck if v.isdigit() and v in hm and int(v)<30]
            print(f'{n}: reloj vs pantalla (ms) → {d[:8]} | mediana {st.median(d) if d else "?"}', '| ficha destapada', (on.get('1',0)-hon.get('1',0)) if on.get('1') and hon.get('1') else '?','ms después')
        print('errores',errs); await b.close()
asyncio.run(main())
