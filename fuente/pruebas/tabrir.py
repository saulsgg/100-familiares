import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Animación al abrir la app (v75): sale encima mientras carga, dura ~1.4 s y se quita sola o al tocar; solo la primera
# vez en la sesión (no al recargar ni al volver de la tele); en modo ligero es la versión sencilla.
import asyncio
from playwright.async_api import async_playwright
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
URL='http://127.0.0.1:8790/index.html'
HAS='!!document.getElementById("spl")'
async def gone_after(pg,ms):
    t=0
    while t<ms:
        if not await pg.evaluate(HAS): return t
        await pg.wait_for_timeout(50); t+=50
    return None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL,wait_until='commit'); await pg.wait_for_selector('#spl',state='attached',timeout=5000)
        ok(await pg.evaluate(HAS),'al abrir la app sale la animación')
        await pg.wait_for_timeout(500)
        ok(await pg.evaluate('getComputedStyle(document.querySelector("#spl .spl-l b")).opacity>.5'),'a medio camino ya se ve el «100»')
        t=await gone_after(pg,2500); ok(t is not None,'se quita sola (en menos de 2 s): %s ms después'%t)
        ok(await pg.evaluate('!document.querySelector("#v-home").hidden'),'y atrás ya está la app lista')
        await pg.reload(); await pg.wait_for_timeout(300)
        ok(not await pg.evaluate(HAS),'al recargar en la misma sesión ya no sale')
        await c.close()
        # al tocar se quita de inmediato
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL,wait_until='commit'); await pg.wait_for_selector('#spl',state='attached',timeout=5000); await pg.wait_for_timeout(200)
        await pg.touchscreen.tap(195,420)
        t=await gone_after(pg,700); ok(t is not None,'al tocar la pantalla se quita al instante (%s ms)'%t)
        await c.close()
        # modo ligero: versión sencilla y más corta
        c=await b.new_context(viewport={'width':390,'height':844}); await c.add_init_script("try{localStorage.setItem('lite','on')}catch(e){}"); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL,wait_until='commit'); await pg.wait_for_selector('#spl',state='attached',timeout=5000)
        ok(await pg.evaluate('document.getElementById("spl").classList.contains("spl-lite")'),'en modo ligero sale la versión sencilla')
        ok(await pg.evaluate('getComputedStyle(document.querySelector("#spl .spl-k")).display==="none"'),'sin chispitas ni brillos')
        t=await gone_after(pg,1800); ok(t is not None,'y se va más rápido (%s ms)'%t)
        await c.close()
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
