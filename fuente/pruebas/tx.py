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
        for modo in ['pantalla','celulares']:
            hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
            await g.goto(f'http://127.0.0.1:8790/juego.html?modo={modo}&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
            await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
            P={}
            for n,t in [('Ana',0),('Beto',1)]:
                c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
                await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500); await g.click('#lobok')
            for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
            await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
            await until(g,'__j.R&&__j.R.phase==="play"',12000); ctl=await g.evaluate('__j.R.ctl'); o=1-ctl
            for k in range(2):
                await until(g,'__j.R.phase==="play"&&!__j.R.grace',9000); await g.wait_for_timeout(300); await g.click('#ctl [data-a=x]'); await g.wait_for_timeout(500)
            await g.wait_for_timeout(1500); await g.screenshot(path=f'x_{modo}_tele.png')
            ready=await g.evaluate(f'document.querySelector("#tm{o}").classList.contains("ready")'); rib=await g.text_content('#ribB')
            pl={0:'Ana',1:'Beto'}; ladron=P[pl[o]]; otro=P[pl[ctl]]
            if modo=='pantalla':
                await ladron.wait_for_timeout(300); print(f'[{modo}] pantalla: equipo {o} listo={ready} · letrero: {rib} | celular que roba:',await ladron.text_content('#warnbt'),'| celular que contesta:',await otro.text_content('#warnbt'))
                await ladron.screenshot(path='x_phone.png')
            else:
                await ladron.wait_for_timeout(300); vr=await ladron.evaluate(f'document.querySelector("#gvf").contentWindow.document.querySelector("#tm{o}").classList.contains("ready")')
                print(f'[{modo}] pantalla: listo={ready} · {rib} | en el juego del celular el equipo que roba brilla: {vr}'); await ladron.screenshot(path='x_cel.png')
            await until(g,'__j.R.phase==="play"&&!__j.R.grace',9000); await g.wait_for_timeout(300); await g.click('#ctl [data-a=x]'); await until(g,'__j.R.phase==="steal"',6000)
            print('   al robar se quita el aviso:',not await g.evaluate(f'document.querySelector("#tm{o}").classList.contains("ready")'))
            await hc.close()
        print('errores',errs); await b.close()
asyncio.run(main())
