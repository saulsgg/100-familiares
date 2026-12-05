import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Torneo (plan grande, dic 2026): se empieza en la sala (3 partidas), la tabla suma ganar 3 · empate 1 · MVP 2 · SVP 1,
# al final hay ceremonia y a cada celular le llega su lugar con fichas; el 1.º gana el título «Campeón del torneo».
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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':1280,'height':720});g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(300)
        P={}
        for nm,t in (('Ana',0),('Beto',1)):
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await cc.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            q=await cc.new_page();q.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)));P[nm]=q
            await q.goto('http://'+link);await q.fill('#pname',nm);await q.click('#joinf .big');await until(q,'!document.querySelector("#pick").hidden',15000);await q.click(f'#pteams [data-t="{t}"]')
        await g.wait_for_timeout(1200)
        await g.click('#tortab [data-tor="3"]');await g.wait_for_timeout(300)
        ok(await g.evaluate('__j.tor.TOR.on===1&&__j.tor.TOR.n===3&&!document.querySelector("#torchip").hidden'),'se empieza el torneo de 3 partidas desde la sala (con chip en el marcador)')
        for i,sc in enumerate(([300,100],[150,250],[280,120])):
            await g.evaluate(f'__j.G.sc={json.dumps(sc)};__j.tor.torGame()')
            if i==1 and os.environ.get('FOTOS'):await g.wait_for_timeout(300);await g.screenshot(path=os.path.join(os.environ.get('FOTOS_DIR',HERE),'torneo_tabla.png'))
        L=await g.evaluate('__j.tor.torRank().map(x=>[x.n,x.p,x.w])')
        ok(L[0][0]=='Ana' and L[0][2]==2,f'la tabla del torneo: {L}')
        ok(await g.evaluate('__j.tor.TOR.end===1'),'después de la 3.ª partida toca la ceremonia')
        await g.evaluate('__j.tor.torCer()');await g.wait_for_timeout(800)
        ok(await g.evaluate('!document.querySelector("#torc").hidden&&document.querySelectorAll("#torc .j-torpp").length===2'),'ceremonia con el podio')
        if os.environ.get('FOTOS'):await g.screenshot(path=os.path.join(os.environ.get('FOTOS_DIR',HERE),'torneo_ceremonia.png'))
        await until(P['Ana'],'Array.isArray(__bt.PF.tor)&&__bt.PF.tor.length===1',6000);await until(P['Beto'],'Array.isArray(__bt.PF.tor)&&__bt.PF.tor.length===1',6000)
        d=await P['Ana'].evaluate('({t:__bt.PF.tor[0],coin:__bt.PF.coin})');ok(d['t']['p']==1 and d['coin']>=500,f'a Ana le llega el 1.er lugar con 500 🪙 ({d})')
        d=await P['Beto'].evaluate('({t:__bt.PF.tor[0],coin:__bt.PF.coin})');ok(d['t']['p']==2 and d['coin']>=250,f'a Beto el 2.º con 250 🪙')
        await P['Ana'].evaluate("document.querySelectorAll('.unl,.unl-o,#unl').forEach(x=>x.remove&&0)")
        await P['Ana'].evaluate('__bt.profOpen()');await P['Ana'].wait_for_timeout(300);await P['Ana'].evaluate("document.querySelector('#prof [data-ptab=v]').click()");await P['Ana'].wait_for_timeout(300)
        await P['Ana'].evaluate("document.querySelector('#vslots [data-vcat=t]').click()");await P['Ana'].wait_for_timeout(300)
        ok(await P['Ana'].evaluate('!!document.querySelector("#profeq [data-cat=t] [data-v=tp_torneo]")'),'Ana ya puede ponerse el título «Campeón del torneo»')
        ok(await g.evaluate('__j.tor.TOR.on===0&&!!document.querySelector("#tortab [data-tor=\\"3\\"]")'),'el torneo termina y la sala ofrece empezar otro')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
