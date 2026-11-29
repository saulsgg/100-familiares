import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Modo «Cara a cara»: pasa uno de cada equipo (rotando), solo ellos tocan el botón; el primero contesta, si no es la #1
# contesta el otro y gana el turno la respuesta más alta; si ninguno atina, pasan los siguientes dos; fallar no cuenta ✕.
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
async def answer(pg,txt):
    await until(pg,OPEN,15000); await pg.click('#aski'); await pg.keyboard.type(txt,delay=15); await pg.keyboard.press('Enter')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="cara"] [data-v="1"]')
        ok(await g.evaluate('document.querySelector(\'.j-cfg[data-k="cara"] [data-v="1"]\').getAttribute("aria-pressed")==="true"'),'en Ajustes se prende «Cara a cara»')
        await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1),('Caro',0),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,f'[...__j.NH.P.values()].filter(p=>p.team>=0).length==={len(P)}',8000)
        uid={n:await P[n].evaluate('__bt.P.uid') for n in P}; who={v:k for k,v in uid.items()}
        await g.wait_for_timeout(1200); await g.click('#lobok')
        await until(g,'__j.R&&__j.R.phase==="buzz"&&__jc().pair',20000)
        # respuestas controladas: que ninguna respuesta equivocada de la prueba se parezca a una del tablero (si no, sale votación)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],40-i*4,[]]})()")
        pr=[who.get(u,'?') for u in await g.evaluate('__jc().pair')]; print('   primer cara a cara:',pr)
        ok(len(pr)==2 and pr[0] in ('Ana','Caro') and pr[1] in ('Beto','Dani'),'pasa uno de cada equipo')
        x0,y0=pr; fuera=[n for n in P if n not in pr]
        for n in pr: await until(P[n],'__bt.P.phase==="go"',20000)
        ok(all([await P[n].evaluate('__bt.P.phase==="watch"') for n in fuera]),'los demás celulares solo miran ('+', '.join(fuera)+')')
        await hit(P[fuera[0]]); await hit(P[x0]); await P[y0].wait_for_timeout(150); await hit(P[y0])
        await until(g,'__j.R&&__j.R.phase==="cara"',15000)
        ok(await g.evaluate('__jc().cara.q[0]')==uid[x0],f'contesta primero quien ganó el botón ({x0}); el que solo miraba no cuenta')
        # ninguno atina → pasan los siguientes dos
        await answer(P[x0],'un dinosaurio volador'); await until(g,'__jc().cara&&__jc().cara.k===1',12000)
        await answer(P[y0],'una nave espacial pirata'); await until(g,'__j.R.phase==="buzz"',25000)
        pr2=[who.get(u,'?') for u in await g.evaluate('__jc().pair')]; print('   segundo cara a cara:',pr2)
        ok(set(pr2)==set(fuera),'si ninguno atina, pasan los siguientes dos')
        ok(await g.evaluate('__j.R.x||0')==0,'fallar en el cara a cara no cuenta como ✕')
        await g.screenshot(path='cara_buzz.png')
        x1,y1=pr2
        for n in pr2: await until(P[n],'__bt.P.phase==="go"',20000)
        await hit(P[x1]); await P[y1].wait_for_timeout(150); await hit(P[y1])
        await until(g,'__j.R.phase==="cara"',15000)
        a1,a0=await g.evaluate('__j.R.q.a[1][0]'),await g.evaluate('__j.R.q.a[0][0]')
        await answer(P[x1],a1); await until(g,'__jc().cara&&__jc().cara.k===1',12000)
        ok(await g.evaluate('__j.R.rev[1]'),f'{x1} atinó la #2 (se destapa)')
        await answer(P[y1],a0); await until(g,'__j.R.phase==="play"',15000)
        ok(await g.evaluate('__j.R.ctl')==1,f'{y1} atinó la #1, más alta: su equipo se queda con el turno')
        ask=await g.evaluate('__ja().ask&&__ja().ask.uids[0]')
        await until(g,'!!__ja().ask',8000); ask=await g.evaluate('__ja().ask.uids[0]')
        ok(who.get(ask)==[n for n in ('Beto','Dani') if n!=y1][0],f'después contesta su compañero ({who.get(ask)}), no otra vez {y1}')
        ok(await g.evaluate('__j.R.x||0')==0 and await g.evaluate('__j.R.bank')>0,'sin ✕ y con los puntos de lo que se destapó en el banco')
        await g.screenshot(path='cara_play.png')
        ok(await P['Ana'].evaluate("bzComp('touch')===0&&bzComp('mouse')===BZ_TACTIL&&BZ_TACTIL>0"),'botón parejo: a los toques con mouse o teclado se les suma lo que tarda una pantalla táctil')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
