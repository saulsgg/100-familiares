import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        P={}
        for n,t in [('Ana',0),('Beto',1),('Caro',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B,C=P['Ana'],P['Beto'],P['Caro']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===3',8000); await g.wait_for_timeout(1000)
        if await g.evaluate("!document.querySelector('#sndg').hidden"): await g.evaluate("document.querySelector('#sndgb').click()")
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        await g.wait_for_timeout(1500)
        if await g.evaluate("__j.R&&__j.R.phase==='wheel'"):
            await g.get_by_text('Girar por mí').click(); await g.wait_for_timeout(5500); await g.get_by_text('¡Continuar!').click()
        await g.wait_for_timeout(500); print('fases',[await q.evaluate('__bt.P.phase') for q in (A,B,C)],await g.evaluate('__j.R&&__j.R.phase'))
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(300); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',15000); await g.wait_for_timeout(1000)
        # respuestas controladas: que no dependa de la pregunta que salga al azar
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],40-i*4,[]];R.q.a[R.n-1]=['Comer helado',8,['helado']];R.q.a[R.n-2]=['Tomar café',10,['cafe']]})()")
        ne,so=await g.evaluate("__j.mNear('comer')"),await g.evaluate("__j.matchAns('comer').kind"); n=await g.evaluate('__j.R.n')
        ok(ne==n-1 and so=='miss',f'«comer» no cuenta sola y es «casi» «Comer helado» (cerca: {ne}, sola: {so})')
        await until(A,OPEN,8000); await A.click('#aski'); await A.keyboard.type('comer',delay=20); await A.keyboard.press('Enter')
        await until(g,"!!document.querySelector('#arbm')&&!document.querySelector('#arbm').hidden",8000); ok(True,'la pantalla pregunta si cuenta')
        await until(B,"!!document.querySelector('#arbm')&&!document.querySelector('#arbm').hidden",6000); ok(await A.evaluate("!document.querySelector('#arbm')||document.querySelector('#arbm').hidden"),'a quien contestó no le preguntan')
        await g.screenshot(path='arb_tv.png'); await B.screenshot(path='arb_cel.png')
        await B.click('#arbm [data-v="1"]'); await C.click('#arbm [data-v="1"]')
        await until(g,"__j.R.rev[__j.R.n-1]",8000); ok(True,'votaron que sí: se destapa «Comer helado»')
        # mientras votan, la pantalla destapa la ficha a mano: la votación se cancela y no se cuenta ✕ después
        await g.wait_for_timeout(2500); x0=await g.evaluate('__j.R.x||0')
        await until(A,OPEN,15000); await A.click('#aski'); await A.keyboard.type('tomar',delay=20); await A.keyboard.press('Enter')
        await until(g,"!!document.querySelector('#arbm')&&!document.querySelector('#arbm').hidden",8000)
        await g.click(f'#board .tile[data-i="{n-2}"]'); await g.wait_for_timeout(600)
        ok(await g.evaluate("document.querySelector('#arbm').hidden") and await g.evaluate(f'__j.R.rev[{n-2}]'),'si la pantalla destapa la ficha mientras votan, la votación se quita')
        await g.wait_for_timeout(17500)
        ok(await g.evaluate('__j.R.x||0')==x0,'y cuando se habría acabado el tiempo de votar, no se cuenta una ✕ de más')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
