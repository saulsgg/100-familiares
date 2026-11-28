import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        # mismo celular: la app instalada y Chrome comparten el mismo almacenamiento → mismo uid
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        A=await c.new_page(); A.on('pageerror',lambda e:errs.append('app '+str(e)))
        await A.goto('http://'+link); await A.fill('#pname','amogus'); await A.click('#joinf .big'); await until(A,'!document.querySelector("#pick").hidden',15000); await A.click('#pteams [data-t="0"]')
        await g.wait_for_timeout(2500)
        B=await c.new_page(); B.on('pageerror',lambda e:errs.append('web '+str(e)))
        await B.goto('http://'+link); await B.wait_for_timeout(400); await B.click('#joinf .big'); await g.wait_for_timeout(4000)
        print('uids iguales:',await A.evaluate('__bt.P.uid')==await B.evaluate('__bt.P.uid'))
        print('jugadores en la pantalla:',await g.evaluate('[...__j.NH.P.values()].filter(p=>!p.local).map(p=>p.name+"/"+p.team)'))
        print('la pestaña vieja dice:',await A.evaluate('document.querySelector("#pstat").textContent'),'| la nueva:',await B.evaluate('document.querySelector("#pstat").textContent'))
        await A.close(); await g.wait_for_timeout(6000)
        print('después de cerrar la app, en la pantalla:',await g.evaluate('[...__j.NH.P.values()].filter(p=>!p.local).map(p=>p.name+"/"+p.team)'),'| la web sigue:',await B.evaluate('document.querySelector("#pstat").textContent'))
        print('errores',errs); await b.close()
asyncio.run(main())
