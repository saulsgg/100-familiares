import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800},has_touch=True); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        P={}
        for n,t in [('Leo',0),('Sobrino',1)]:
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        await g.click('#lobok'); await g.wait_for_timeout(1300); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(900); await g.click('#wok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Leo']); await P['Sobrino'].wait_for_timeout(150); await hit(P['Sobrino'])
        A=await g.evaluate('__j.R.q.a.map(a=>a[0])')
        s=P['Leo']; ready='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
        async def answer(text):
            await until(s,ready,12000); await s.click('#aski'); await s.keyboard.type(text,delay=50); await s.keyboard.press('Enter')
        for k in range(3):
            await answer(A[k]); await until(g,f'__j.R.rev[{k}]',8000); print(f'acierto {k+1} ✓')
            await g.wait_for_timeout(4500)  # ya pasó el tiempo en que antes se escondía
            vis=await s.evaluate(ready); print('   sigue saliendo el recuadro:',vis)
            if not vis: raise SystemExit('BUG')
        await answer('zzzz'); await until(g,'__j.R.x===1',9000); await g.wait_for_timeout(4500); print('error → recuadro otra vez:',await s.evaluate(ready))
        print('errores',errs); await b.close()
asyncio.run(main())
