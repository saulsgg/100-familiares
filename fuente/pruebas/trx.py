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
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        pg=await (await b.new_context(viewport={'width':390,'height':844},has_touch=True)).new_page(); pg.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await pg.goto('http://'+link); await pg.fill('#pname','Ana'); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click('#pteams [data-t="0"]')
        await pg.wait_for_timeout(1500); await pg.click('#rxk'); await pg.click('#rxp [data-e="3"]'); await pg.wait_for_timeout(400)
        print('reacción de jugador con equipo → en su cel:',await pg.evaluate('document.querySelectorAll(".rx").length'),'| en la tele:',await g.evaluate('document.querySelectorAll(".rx").length'))
        print('errores',errs); await b.close()
asyncio.run(main())
