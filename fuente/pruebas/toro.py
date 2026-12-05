import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Pregunta de oro (plan grande, dic 2026): nunca en la 1.ª ronda; cuando sale, después de la ruleta se anuncia (letrero,
# tablero dorado) y la ronda vale el doble de lo que dio la ruleta; los celulares se enteran; como mucho una por partida;
# sale más seguido si un equipo va perdiendo por mucho; se apaga en Ajustes.  FOTOS=1 guarda una captura para la demo.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
FOTOS=os.environ.get('FOTOS')
OUT=os.environ.get('FOTOS_DIR',HERE)
NEXT='(()=>{const c=document.querySelector("#ctl");c.innerHTML=\'<button type="button" data-a="next">x</button>\';c.querySelector("button").click()})()'
async def ruleta(g):
    await until(g,'!document.querySelector("#wov").hidden',8000);await g.click('#wauto');await until(g,'__j.WH.res',20000);await g.wait_for_timeout(700);await g.click('#wok')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':1280,'height':720})
        await c.add_init_script("localStorage.setItem('j-oro','1')")
        g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(400)
        for nm,t in (('Ana',0),('Beto',1)):
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await cc.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            q=await cc.new_page();q.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)))
            await q.goto('http://'+link);await q.fill('#pname',nm);await q.click('#joinf .big');await until(q,'!document.querySelector("#pick").hidden',15000);await q.click(f'#pteams [data-t="{t}"]')
        await g.wait_for_timeout(1200)
        d=await g.evaluate('({ok:__j.oro.ORO.ok(),row:!!document.querySelector("#tab-aj .j-cfg[data-k=oro]"),p0:(__j.G.sc=[0,0],__j.oro.ORO.p()),p1:(__j.G.sc=[0,300],__j.oro.ORO.p())})')
        await g.evaluate('__j.G.sc=[0,0]')
        ok(d['ok'] and d['row'],'la pregunta de oro está prendida y tiene su opción en Ajustes')
        ok(d['p1']>d['p0']+.3,f'sale más seguido si un equipo va perdiendo por mucho ({d["p0"]:.2f} → {d["p1"]:.2f})')
        # ronda 1: nunca es de oro (aunque se fuerce)
        await g.evaluate('__j.oro.force()');await g.click('#lobok');await ruleta(g)
        await until(g,'__j.R&&__j.R.phase!=="wheel"',8000)
        ok(await g.evaluate('!__j.R.oro&&!document.body.classList.contains("oro")'),'la primera ronda nunca es de oro')
        # ronda 2: forzada
        await g.evaluate(NEXT);await ruleta(g)
        await until(g,'document.body.classList.contains("oro")',6000)
        d=await g.evaluate('({m:__j.R.m,w:__j.F.m,mult:document.querySelector("#multv").textContent,cls:document.querySelector("#mult").classList.contains("oro"),rib:document.querySelector("#ribB").textContent,vm:__j.vm().oro,st:__j.G.st.oro,ri:__j.G.ri})')
        ok(d['m']==2*d['w'],f'vale el doble de lo que dio la ruleta (×{d["w"]} → ×{d["m"]})')
        ok(d['mult']=='×'+str(d['m']) and d['cls'],f'el marcador dice {d["mult"]} en dorado')
        ok('ORO' in d['rib'],f'sale el letrero «{d["rib"]}»')
        ok(d['vm']==1,'los celulares se enteran (view.oro)')
        ok(d['st']==d['ri']==1,'queda anotado que ya hubo pregunta de oro en esta partida')
        if FOTOS:await g.wait_for_timeout(700);await g.screenshot(path=os.path.join(OUT,'oro_anuncio.png'))
        await until(g,'__j.F.qshown||__j.R.phase==="buzz"',9000)
        ok(await g.evaluate('__j.R.m')==d['m'],'después del anuncio se destapa la pregunta (y no se vuelve a doblar)')
        if FOTOS:await g.wait_for_timeout(200);await g.screenshot(path=os.path.join(OUT,'oro_tablero.png'))
        # «Cambiar la pregunta»: sigue siendo de oro, sin doblar otra vez
        m0=d['m'];await g.evaluate('(()=>{const c=document.querySelector("#ctl");c.innerHTML=\'<button type="button" data-a="skip">x</button>\';c.querySelector("button").click()})()')
        await g.wait_for_timeout(2500)
        ok(await g.evaluate(f'__j.R.oro&&__j.R.m==={m0}&&document.body.classList.contains("oro")'),'al cambiar la pregunta sigue siendo de oro con el mismo valor')
        # ronda 3: ya no puede haber otra
        await g.evaluate('__j.oro.force()');await g.evaluate(NEXT);await ruleta(g)
        await until(g,'__j.R&&__j.R.phase!=="wheel"',8000);await g.wait_for_timeout(500)
        ok(await g.evaluate('!__j.R.oro&&!document.body.classList.contains("oro")'),'como mucho una por partida')
        # apagada en Ajustes
        await g.evaluate('__j.CFG.oro=0');ok(not await g.evaluate('__j.oro.ORO.ok()'),'se puede apagar en Ajustes')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
