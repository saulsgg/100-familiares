import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Robo grande: un robo que de verdad le da la vuelta al marcador (iban perdiendo y quedan arriba) y está entre los más
# grandes de esta pantalla (umbral que se ajusta solo para que salga ~1 de cada 9 partidas, nunca menos de 100; 170 puntos
# mientras hay menos de 10 partidas). A quien contestó el robo se le
# guarda su robo más grande (para «Mi tarjeta»).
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
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        ok(await g.evaluate('__j.robo.umbral()')==170,'con menos de 10 partidas el robo grande es de 170 puntos o más')
        await g.evaluate('__j.robo.set([50,80,90,100,120,130,150,170,180,200,220,250,0,0,0])')
        ok(await g.evaluate('__j.robo.umbral()')==220,'con historial: el umbral deja arriba a 1 de cada 9 partidas (15 partidas → el 2.° más grande)')
        await g.evaluate('__j.robo.set([0,0,0,0,300,0,0,0,0,0,0,0,0,0,0])')
        ok(await g.evaluate('__j.robo.umbral()')==100,'si casi no hay robos que volteen el marcador, cualquiera de 100 o más cuenta')
        await g.evaluate('__j.robo.set([0,0,0,0,0,0,0,0,40,60])')
        ok(await g.evaluate('__j.robo.umbral()')==100,'nunca menos de 100 puntos')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[60,45,15,8,4,2,1,1][i],[]]})()")
        for i in range(2): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(700)
        print('   banco antes del robo:',await g.evaluate('__j.R.bank'))
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace',9000); await g.wait_for_timeout(300); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',8000)
        await g.evaluate('__j.G.sc=[20,0]')   # los Dorados iban perdiendo (empatados ya no cuenta como robo grande)
        await until(P['Beto'],OPEN,20000); await P['Beto'].click('#aski'); await P['Beto'].keyboard.type('Tortuga',delay=30); await P['Beto'].keyboard.press('Enter')
        await until(g,'!!__j.R.bigSteal',15000)
        bs=await g.evaluate('JSON.stringify(__j.R.bigSteal)'); print('   robo grande:',bs)
        ok(await g.evaluate('__j.R.bigSteal.t')==1 and await g.evaluate('__j.R.bigSteal.pts')>=100,'Beto le dio la vuelta al marcador con un robo grande')
        await until(P['Beto'],'(__pf.PF.c.roboMax||0)>0',8000)
        ok(await P['Beto'].evaluate('__pf.PF.c.roboMax')==await g.evaluate('__j.R.bigSteal.pts'),'a Beto se le guarda su robo más grande')
        ok(not await P['Ana'].evaluate('(__pf.PF.c.roboMax||0)'),'a Ana no')
        await g.wait_for_timeout(2500); await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#fin").hidden',10000); await g.wait_for_timeout(500)
        h=await g.evaluate('__j.robo.hist()'); ok(len(h)==11 and h[-1]>=100,f'al terminar se anota el robo más grande de la partida en el historial: {h}')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
