import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':1280,'height':720}); g=await c.new_page(); errs=[]
        g.on('pageerror',lambda e:errs.append(str(e)))
        await g.add_init_script("delete Element.prototype.getAnimations;delete window.ResizeObserver;")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); ok=await until(g,'__j.NH.net&&__j.NH.net.up&&!document.querySelector("#lobby").hidden',12000)
        print('sala visible en navegador viejito:',ok,'| caja de error:',await g.evaluate('!!document.querySelector("#errbox")'))
        if not ok or errs: print('NO PASÓ',errs[:2])
        await g.screenshot(path='old_lobby.png'); await b.close()
asyncio.run(main())
