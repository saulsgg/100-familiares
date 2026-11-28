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
        hc=await b.new_context(viewport={'width':884,'height':800},has_touch=True); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.fill('#mename','Leo'); await g.click('#mebox [data-t="0"]'); await g.click('.j-tabs [data-tab="aj"]'); await g.click('#vmode [data-v="cel"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Mamá',0),('Sobrino',1)]:
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===3',8000); await g.wait_for_timeout(1500); await g.screenshot(path='c_lobby.png')
        s=P['Sobrino']; await until(s,'!document.querySelector("#gv").hidden',5000); print('celular en modo juego ✓')
        await g.click('#lobok'); await g.wait_for_timeout(1300); await s.screenshot(path='c_ph_wheel.png'); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(900); await g.click('#wok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await s.screenshot(path='c_ph_go.png')
        bb=await g.locator('#bz .h0').bounding_box(); await g.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)  # Leo en la pantalla
        await P['Mamá'].wait_for_timeout(250); await hit(P['Sobrino']); await hit(P['Mamá'])
        await until(g,'__j.BZ.st==="card"',6000); await g.wait_for_timeout(600); await g.screenshot(path='c_card.png'); print('ganó equipo',await g.evaluate('__j.F.turn'))
        await until(g,'!document.querySelector("#myans").hidden',12000); print('a Leo le sale su recuadro en la pantalla ✓')
        A=await g.evaluate('__j.R.q.a.map(a=>a[0])')
        await g.click('#myansi'); await g.keyboard.type(A[1].lower(),delay=40); await g.wait_for_timeout(300); await g.screenshot(path='c_myans.png'); await s.screenshot(path='c_ph_typing.png'); await g.keyboard.press('Enter')
        await until(g,'__j.R.rev[1]',8000); await s.wait_for_timeout(700); await s.screenshot(path='c_ph_hit.png'); print('Leo atinó desde la pantalla ✓')
        m=P['Mamá']; await until(m,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',12000); print('luego le toca a Mamá ✓')
        await m.click('#aski'); await m.keyboard.type('zzzz',delay=40); await m.keyboard.press('Enter'); await until(g,'__j.R.x===1',9000); await s.wait_for_timeout(600); await s.screenshot(path='c_ph_x.png')
        print('celular del Sobrino ve:',await s.evaluate('JSON.stringify({x:document.querySelectorAll("#gvx i.on").length,rev:[...document.querySelectorAll("#gvboard li.on .gv-a")].map(e=>e.textContent),turn:document.querySelector("#gvturn").textContent,q:document.querySelector("#gvq").textContent})'))
        print('errores',errs); await b.close()
asyncio.run(main())
