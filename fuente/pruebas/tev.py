import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Eventos de temporada (plan grande, dic 2026): con el evento «Navidad a Reyes» (forzado con ev-test) la tele se decora,
# sale «¿Qué partida juegan?» con Especial de Navidad escogida, las preguntas salen del evento, el celular recibe la llave
# de su grupo, y al terminar la partida le cuenta como partida Especial (misión del evento) y día del evento.
# Fuera del evento no sale nada de eso y las preguntas del evento no salen.  FOTOS=1 guarda capturas para la demo.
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
async def tele(b,ev):
    c=await b.new_context(viewport={'width':1280,'height':720})
    await c.add_init_script(f"localStorage.setItem('ev-test',{json.dumps(ev)})")
    g=await c.new_page();return c,g
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        # ---- fuera del evento: nada
        c0,g0=await tele(b,'off');g0.on('pageerror',lambda e:errs.append('tele0 '+str(e)))
        await g0.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g0,'__j.NH.net&&__j.NH.net.up',10000);await g0.wait_for_timeout(600)
        d=await g0.evaluate('({row:!document.querySelector("#evrow").hidden,deco:!!document.querySelector(".ev-deco"),esp:__j.ev.evEsp(),ev:__j.ev.DB.r.filter(q=>q.ev).length,ok:__j.ev.DB.r.filter(q=>q.ev).every(q=>!__j.ev.evQOk(q,""))})')
        ok(not d['row'] and not d['deco'] and d['esp']=='','fuera del evento no hay decoración ni «Especial»')
        ok(d['ev']>=60 and d['ok'],f'las {d["ev"]} preguntas del evento no salen en una partida normal')
        await c0.close()
        # ---- con el evento
        c,g=await tele(b,'navidad');g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(500)
        d=await g.evaluate('({row:!document.querySelector("#evrow").hidden,txt:document.querySelector("#evrow").textContent,deco:!!document.querySelector(".ev-deco .ev-garl"),attr:document.documentElement.dataset.ev,esp:__j.ev.evEsp(),caps:document.querySelectorAll(".ev-cap").length})')
        ok(d['row'] and 'Especial de Navidad' in d['txt'] and d['esp']=='navidad','sale «¿Qué partida juegan?» con Especial de Navidad escogida')
        ok(d['deco'] and d['attr']=='nav' and d['caps']>=3,f'la tele se decora (guirnalda, nieve y {d["caps"]} gorritos de nieve)')
        P={}
        for nm,t in (('Ana',0),('Beto',1)):
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await cc.add_init_script("localStorage.setItem('ev-test','navidad');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            q=await cc.new_page();q.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)));P[nm]=q
            await q.goto('http://'+link);await q.fill('#pname',nm);await q.click('#joinf .big');await until(q,'!document.querySelector("#pick").hidden',15000);await q.click(f'#pteams [data-t="{t}"]')
        await g.wait_for_timeout(1500)
        if FOTOS:await g.screenshot(path=os.path.join(OUT,'ev_tele_sala.png'))
        # Normal ↔ Especial
        await g.click('#evrow [data-ev=""]');ok(await g.evaluate('__j.ev.evEsp()===""&&__j.CFG.ev===""'),'se puede escoger partida Normal')
        await g.click('#evrow [data-ev="1"]');ok(await g.evaluate('__j.ev.evEsp()==="navidad"'),'y otra vez Especial')
        # el celular recibe la llave de su grupo (para ver lo que contestó su grupo en la pregunta del día)
        await until(P['Ana'],'Object.keys(JSON.parse(localStorage.getItem("bt-grk")||"{}")).length>0',8000);ok(True,'el celular recibió la llave de su grupo')
        await g.click('#lobok');await g.wait_for_timeout(1300);await g.click('#wauto');await until(g,'__j.WH.res',20000);await g.wait_for_timeout(900);await g.click('#wok')
        await until(g,'__j.R&&__j.R.q',8000);q=await g.evaluate('({ev:__j.R.q.ev,q:__j.R.q.q})')
        ok(q['ev']=='navidad',f'la pregunta es del evento: «{q["q"]}»')
        ok(await g.evaluate('!document.querySelector("#evchip").hidden'),'en el marcador dice «Especial de Navidad»')
        await g.wait_for_timeout(2500)
        if FOTOS:await g.screenshot(path=os.path.join(OUT,'ev_tele_tablero.png'));await P['Ana'].screenshot(path=os.path.join(OUT,'ev_cel_juego.png'))
        # fin de partida: cuenta como Especial y como día del evento
        e0=await P['Ana'].evaluate('__bt.PF.c.evg||0')
        await g.evaluate("__j.G.ri=2;__j.ev.peGameEnd(0,250,120)");await until(P['Ana'],f'(__bt.PF.c.evg||0)>{e0}',8000)
        d=await P['Ana'].evaluate('(()=>{const k=Object.keys(__bt.PF.rw).filter(x=>x.startsWith("evd:navidad-"));return {evg:__bt.PF.c.evg,dias:k.length,pxp:__bt.PF.c.pxp||0,m:__dia.missions().filter(x=>x.g==="me"&&x.k==="evg")[0]}})()')
        ok(d['evg']>=1 and d['dias']==1,'el celular cuenta la partida Especial y el día del evento')
        ok(d['m']['p']==1,'la misión «Juega 3 partidas Especiales» va 1 de 3')
        ok(d['pxp']>=25,f'el pase sube con la partida ({d["pxp"]} ⭐)')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
