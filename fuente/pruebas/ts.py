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
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]; c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); g=await c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
        U='http://127.0.0.1:8790/'
        await g.goto(U+'juego.html?modo=pantalla&nueva=1'); await until(g,'window.__j',8000); await g.wait_for_timeout(500)
        print('nueva: caja guardada visible?',await g.evaluate('!document.querySelector("#saved").hidden'),'| url:',g.url.split('/')[-1])
        await g.click('#lobok'); await g.wait_for_timeout(1300); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(900); await g.click('#wok')
        await until(g,'document.querySelector("#bz").classList.contains("l3-go")',20000); bb=await g.locator('#bz .h1').bounding_box(); await g.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
        await until(g,'__j.R&&__j.R.phase==="play"',12000)
        n=await g.evaluate('__j.R.n')
        for i in range(n):
            await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(500)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2500); sc=await g.evaluate('JSON.stringify(__j.G.sc)'); print('ronda 1 terminada, marcador',sc)
        await g.reload(); await until(g,'window.__j',8000); await g.wait_for_timeout(800)
        print('tras recargar: caja visible?',await g.evaluate('!document.querySelector("#saved").hidden'),'|',await g.text_content('#savedtx'),'|',await g.text_content('#savedat'))
        await g.screenshot(path='s_lobby.png')
        await g.goto(U); await g.wait_for_timeout(600); print('inicio: continuar visible?',await g.evaluate('!document.querySelector("#contcard").hidden'),'|',await g.text_content('#contsm'))
        await g.click('[data-go="create"]'); await g.wait_for_timeout(300); print('aviso de partida nueva visible?',await g.evaluate('!document.querySelector("#modesnote").hidden')); await g.screenshot(path='s_home.png',full_page=True)
        await g.click('#contcard'); await until(g,'window.__j',8000); await g.wait_for_timeout(600); await g.click('#cont'); await until(g,'__j.R',5000)
        print('continuar → ronda',await g.text_content('#rn'),'marcador',await g.evaluate('JSON.stringify(__j.G.sc)'))
        await g.reload(); await until(g,'window.__j',8000); await g.wait_for_timeout(600)
        await g.click('#fresh'); print('primer toque:',await g.text_content('#fresh')); await g.click('#fresh'); await until(g,'__j.R',5000)
        print('empezar de nuevo → ronda',await g.text_content('#rn'),'marcador',await g.evaluate('JSON.stringify(__j.G.sc)'))
        print('errores',errs); await b.close()
asyncio.run(main())
