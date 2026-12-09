import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Apuestas (plan grande, dic 2026): en la sala se puede apostar hasta el 20 % de las fichas a que gana tu equipo (×2) o a
# quién de tu equipo sale MVP (×3); al empezar la partida se cierra y al final se cobra. Los de «Solo ver» apuestan a lo que
# quieran y también cobran al final (la tele les manda «betfin»; antes no les llegaba nada y solo se les devolvía a las 6 h).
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
        for nm,t in (('Ana',0),('Beto',1),('Cuca',-1)):
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await cc.add_init_script("if(!sessionStorage.getItem('b1')){sessionStorage.setItem('b1','1');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');localStorage.setItem('bt-prof',JSON.stringify({coin:500}))}")
            q=await cc.new_page();q.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)));P[nm]=q
            await q.goto('http://'+link);await q.fill('#pname',nm);await q.click('#joinf .big');await until(q,'!document.querySelector("#pick").hidden',15000);
            if t>=0:await q.click(f'#pteams [data-t="{t}"]')
            else:await q.click('#pspec')
        a=P['Ana'];await until(a,'!!document.querySelector("#betc:not([hidden]) .bet-op")',8000)
        L=await a.evaluate('[...document.querySelectorAll("#betc .bet-op")].map(x=>x.textContent)')
        ok(len(L)==2 and 'Gana' in L[0] and 'MVP' in L[1] and 'Ana' in L[1],f'Ana solo puede apostar por su equipo y por alguien de su equipo: {L}')
        mx=await a.evaluate('Math.max(...[...document.querySelectorAll("#betc [data-am]")].map(x=>+x.dataset.am))');ok(mx==100,f'lo más que puede apostar es el 20 % ({mx} de 500)')
        if os.environ.get('FOTOS'):await a.screenshot(path=os.path.join(os.environ.get('FOTOS_DIR',HERE),'apuesta.png'))
        await a.click('#betc [data-am="100"]');await a.click('#betc .bet-op');await a.wait_for_timeout(300)
        ok(await a.evaluate('__bt.PF.coin===400&&__bt.PF.bet&&__bt.PF.bet.a===100'),'apostar le quita las fichas apostadas')
        await a.click('#betc [data-bet=x]');await a.wait_for_timeout(200)
        ok(await a.evaluate('__bt.PF.coin===500&&!__bt.PF.bet'),'antes de empezar puede quitar su apuesta')
        await a.click('#betc [data-am="100"]');await a.click('#betc .bet-op');await a.wait_for_timeout(300)
        cu=P['Cuca'];await until(cu,'document.querySelectorAll("#betc .bet-op").length>=4',8000)
        L=await cu.evaluate('[...document.querySelectorAll("#betc .bet-op")].map(x=>x.textContent)')
        ok(any('Gana' in x and 'Turquesas' in x for x in L) and any('Beto' in x for x in L),f'quien solo ve puede apostar a lo que quiera: {L}')
        await cu.click('#betc [data-am="100"]');await cu.click('#betc .bet-op');await cu.wait_for_timeout(300)
        ok(await cu.evaluate('__bt.PF.coin===400&&__bt.PF.bet&&__bt.PF.bet.k==="tm"&&__bt.PF.bet.v===0'),'quien solo ve apostó 100 a que ganan los Turquesas')
        await g.click('#lobok');await until(a,'!document.querySelector("#betc [data-bet=x]")',8000)
        ok(await a.evaluate('document.querySelector("#betc").textContent.includes("Ya empezó")'),'al empezar la partida se cierra')
        await a.evaluate("window.__btXh.fin({w:0,sc:[300,120],names:['Turquesas','Dorados'],pod:[],hl:[]})");await a.wait_for_timeout(300)
        ok(await a.evaluate('__bt.PF.coin>=600&&!__bt.PF.bet'),'ganó su equipo: se lleva el doble (+200)')
        await g.evaluate('__j.G.sc[0]=300;__j.G.sc[1]=120;__j.G.ri=2;__j.finStart()')
        ok(await _u(cu,'__bt.PF.coin>=600&&!__bt.PF.bet',10000),'al terminar la partida, quien solo ve cobra su apuesta (+200)')
        ok(await cu.evaluate('!(__bt.PF.hist||[]).length'),'a quien solo ve no se le anota la partida como jugada')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
