# Vigilante del juego en vivo del celular (v94): si la vista se congela o truena seguido, se recarga sola sin salir de la sala;
# una parte que truena ya no congela lo demás; y la tele repite la vista cada 3 s aunque no cambie.
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def fr(pg):
    for f in pg.frames:
        if f.url.endswith('ver.html'): return f
    return None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('#vmode [data-v="cel"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; await pg.wait_for_timeout(300)
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        await until(A,'!document.querySelector("#gv").hidden',10000)
        f=None
        for k in range(40):
            f=await fr(A)
            if f and await f.evaluate('document.readyState==="complete"&&!!document.querySelector("#ts0")'): break
            await A.wait_for_timeout(250)
        ok(bool(f),'el celular trae el juego en vivo (ver.html)')
        # 1) la tele repite la vista aunque no cambie nada (cada 3 s)
        await f.evaluate('window.__n=0;addEventListener("message",e=>{if(e.data&&e.data.t==="view")window.__n++})')
        await A.wait_for_timeout(7000); n=await f.evaluate('window.__n')
        ok(n>=2,f'sin cambios, en 7 s le llegaron {n} vistas repetidas (si una se pierde, se pone al día sola)')
        # 2) una parte que truena ya no congela lo demás
        # el código de ver.html va en un bloque: cambiar window.apply no lo toca. Para que una parte truene se le quita lo que usa
        await f.evaluate('window.__marca=1;document.querySelector("#rn").remove();0')
        await g.evaluate('__j.G.sc[1]=37'); await A.wait_for_timeout(1200)
        ok(await f.evaluate('document.querySelector("#ts1").textContent.trim()')=='37','aunque una parte truene, el marcador del juego en vivo se sigue actualizando')
        # 3) si truena seguido, se recarga sola (una vez)
        for k in range(4): await g.evaluate(f'__j.G.sc[0]={10+k}'); await A.wait_for_timeout(1700)
        got=False
        for k in range(60):
            f2=await fr(A)
            try:
                if f2 and await f2.evaluate('document.readyState==="complete"&&!!document.querySelector("#ts0")&&!window.__marca'): got=True; break
            except Exception: pass
            await A.wait_for_timeout(300)
        ok(got,'si la vista truena seguido, se recarga sola')
        ok(await A.evaluate('!document.querySelector("#gv").hidden&&!document.querySelector("#v-play").hidden'),'y el celular sigue en la sala')
        f=await fr(A); await A.wait_for_timeout(3500)
        ok(await f.evaluate('document.querySelector("#ts0").textContent.trim()')=='13','la vista recargada trae el marcador al día')
        # 4) si se congela (deja de contestar), también
        await A.wait_for_timeout(20500)
        # congelada: la vista deja de hablar con el celular (se le cambia «parent», que el navegador deja reemplazar): ya no
        # acepta lo que le llega ni contesta ver-ok, como si se hubiera trabado
        await f.evaluate('window.__marca=1;window.parent={postMessage(){}};0')
        await g.evaluate('__j.G.sc[0]=55')
        got=False
        for k in range(60):
            f2=await fr(A)
            try:
                if f2 and await f2.evaluate('document.readyState==="complete"&&!!document.querySelector("#ts0")&&!window.__marca&&document.querySelector("#ts0").textContent.trim()==="55"'): got=True; break
            except Exception: pass
            await A.wait_for_timeout(400)
        ok(got,'si la vista se congela (no contesta), en unos segundos se recarga y se pone al día')
        log=await g.evaluate('(__j.NH.net&&__j.NH.net.log||[]).join(" | ")')
        ok('se recargó solo' in log,'la tele lo anota en el registro de red de la sala')
        print('   registro:',[x for x in log.split(' | ') if 'Ana' in x][-3:])
        errs=[e for e in errs if 'prueba:' not in e]
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
