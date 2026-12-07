# Junta para robar: el equipo que va a robar ve en vivo lo que contesta el otro equipo (quién, cuadritos, qué dijo, si estaba y sus ✕)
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
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
CHAT='!document.querySelector("#chat").hidden'
LIVE='document.querySelector("#chatlive")'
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
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; await pg.wait_for_timeout(300)
        A,B,C,D=P['Ana'],P['Beto'],P['Caro'],P['Dani']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(2000)
        if await g.evaluate("!document.querySelector('#sndg').hidden"): await g.evaluate("document.querySelector('#sndgb').click()")
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(A); await A.wait_for_timeout(120)
        for q in (B,C,D): await hit(q)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],40-i*4,[]]})()")
        for k in range(2): await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(2600)
        await until(C,CHAT,6000)
        await until(C,f'!{LIVE}.hidden',4000); ok(True,'en la junta para robar sale la franja en vivo')
        ok(await C.evaluate(f'{LIVE}.querySelectorAll(".cl-x i.on").length')==2,'la franja trae las 2 ✕ del otro equipo')
        ok(await A.evaluate('!document.querySelector("#chatlive")||document.querySelector("#chatlive").hidden'),'al equipo que contesta no le sale')
        # escribe quien contesta: el otro equipo ve los cuadritos (sin las letras)
        w=[n for n,q in (('Ana',A),('Beto',B)) if await q.evaluate(OPEN)]
        if not w: await until(A,OPEN,8000); w=['Ana']
        W=P[w[0]]
        await W.click('#aski'); await W.keyboard.type('per',delay=60)
        await until(C,f'{LIVE}.textContent.includes("escribiendo")',5000)
        ok(await _u(C,f'{LIVE}.querySelectorAll(".cl-bl i").length===3',3000),'mientras escribe, Caro ve 3 cuadritos (no ve las letras)')
        ok('per' not in (await C.evaluate(f'{LIVE}.textContent')).lower(),'y no se ven las letras')
        await W.keyboard.type('ro',delay=60); await W.keyboard.press('Enter')
        await until(C,f'{LIVE}.textContent.includes("Perro")||{LIVE}.textContent.toLowerCase().includes("perro")',6000)
        await until(C,f'{LIVE}.textContent.includes("Sí está")',6000); ok(True,'Caro ve «dijo «perro» ✅ ¡Sí está!»')
        await C.screenshot(path='jlive_cel.png')
        # minimizada también se ve
        await C.click('#chatmin'); await C.wait_for_timeout(400)
        ok(await C.evaluate(f'getComputedStyle({LIVE}).display!=="none"'),'con la junta chiquita la franja se sigue viendo')
        await C.screenshot(path='jlive_min.png'); await C.click('#chatmin')
        # la que no está
        await g.wait_for_timeout(2500)
        w=[q for q in (A,B) if await q.evaluate(OPEN)]
        if not w:
            for q in (A,B):
                if await _u(q,OPEN,6000): w=[q]; break
        if w:
            W=w[0]; await W.click('#aski'); await W.keyboard.type('zzqq',delay=40); await W.keyboard.press('Enter')
            await until(C,f'{LIVE}.textContent.includes("No está")||!document.querySelector("#chat").hidden&&{LIVE}.hidden',8000)
            ok('zzqq' in (await C.evaluate(f'{LIVE}.textContent')).lower() or await C.evaluate(f'{LIVE}.hidden'),'Caro ve que dijeron «zzqq» y que no está')
        else: print('(no le tocó contestar a nadie del otro equipo otra vez)')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
