# Compu con la ventana bajita: el juego se achica para caber y siempre se ven «Ronda», «Vale ×N», el marcador, la pregunta, el tablero
# y los botones de quien dirige, sin tener que mover la barra. En una ventana grande no se achica.
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
MAL=[]
def ok(c,m):
    print(('ok ' if c else 'MAL ')+m)
    if not c: MAL.append(m)
VIS='''(sel=>{const e=document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect();return r.height>0&&r.top>=-1&&r.bottom<=innerHeight+1})'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1366,'height':625}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.dispatch_event('body','pointerdown')
        await g.click('#lobok'); await g.wait_for_timeout(1400); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(1300)
        await g.click('#wok'); await until(g,'!document.querySelector("#bz").hidden',15000)
        await until(g,'document.querySelector("#bz").classList.contains("l3-go")',12000); await g.wait_for_timeout(150)
        bb=await g.locator('#bz .h1').bounding_box(); await g.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
        await until(g,'__j.R&&__j.R.phase==="play"',9000); await g.click('#board .tile[data-i="0"]'); await g.wait_for_timeout(1500)
        for w,h in [(1366,625),(1280,560),(1536,730)]:
            await g.set_viewport_size({'width':w,'height':h}); await g.wait_for_timeout(700)
            k=await g.evaluate('__j.fit()'); ok(k<1,f'{w}×{h}: se achica ({k:.2f})')
            for s,n in [('#mult','«Vale ×N»'),('.l3-rnd','la ronda'),('#tm0','el marcador'),('#qb','la pregunta'),('#marq','el tablero'),('#ctl','los botones de quien dirige')]:
                ok(await g.evaluate(VIS+f'("{s}")'),f'{w}×{h}: se ve {n}')
            ok(await g.evaluate('document.documentElement.scrollHeight<=innerHeight+2'),f'{w}×{h}: no hay que mover la barra')
        await g.screenshot(path='fit_1536.png')
        await g.click('#board .tile[data-i="1"]'); await g.wait_for_timeout(1200); ok(await g.evaluate('!!__j.R.rev[1]'),'se puede tocar una ficha con el juego achicado')
        await g.set_viewport_size({'width':1920,'height':1080}); await g.wait_for_timeout(700)
        print('1920x1080: alto',await g.evaluate('document.getElementById("game").offsetHeight'),'escala',await g.evaluate('__j.fit()'));await g.set_viewport_size({'width':2560,'height':1440}); await g.wait_for_timeout(700);ok(await g.evaluate('__j.fit()')==1,'en una ventana grande no se achica'); ok(await g.evaluate('!document.getElementById("game").style.transform'),'sin escala en la ventana grande')
        print('errores',errs); await b.close()
    if MAL: print('NO PASÓ:',MAL)
asyncio.run(main())
