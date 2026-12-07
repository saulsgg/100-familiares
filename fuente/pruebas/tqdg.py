import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Pregunta del día del grupo (dic 2026, lo pidió el dueño: «que todos puedan ver lo que contestaron los demás del grupo»).
# Con el servidor de prueba (como tresc): Ana contesta ANTES de tener la llave de su grupo; al recibirla, su respuesta se vuelve
# a mandar sola. Beto (Familia) ve quién ya contestó antes de contestar y, al contestar, qué dijeron. Caro está en los dos
# grupos (Familia y Amigos) y ve las respuestas de los dos juntas.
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
FAM=os.urandom(16).hex();AMI=os.urandom(16).hex();SUF=os.urandom(2).hex()
INIT="localStorage.setItem('cf-local','1');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        async def cel(nm,grk):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            pr={'wel':1,'nm':nm}
            await c.add_init_script(INIT+f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({json.dumps(pr)}));"+(f"localStorage.setItem('bt-grk',JSON.stringify({json.dumps(grk)}))" if grk else '')+"}")
            pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(nm+': '+str(e)))
            await pg.goto('http://127.0.0.1:8790/index.html');await until(pg,"window.__dia&&!!JSON.parse(localStorage.getItem('bt-acct')||'{}').k",25000)
            await pg.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)");return pg
        A=await cel('Ana'+SUF,None)
        await A.evaluate('__dia.open("hoy")');await A.wait_for_timeout(400)
        ok('Juega una partida en la tele' in await A.text_content('#diabody'),'sin la llave del grupo dice cómo conseguirla')
        await A.fill('#qdi','Los tamales');await A.click('#qdf button');await A.wait_for_timeout(1500)
        # la tele le da la llave del grupo (como en una partida): su respuesta se vuelve a mandar sola
        await A.evaluate(f"window.__btXm({{k:'grk',g:'{FAM}',gi:'fam'}})");await A.evaluate('__dia.open("hoy")')
        B=await cel('Beto'+SUF,{'fam':FAM})
        await B.evaluate('__dia.open("hoy")');await until(B,f"document.querySelector('#diabody').textContent.includes('Ya contestaron')",15000)
        t=await B.text_content('#diabody')
        ok(f'Ana{SUF}' in t and 'Los tamales' not in t,'antes de contestar, Beto ve que Ana ya contestó (sin ver qué)')
        await B.fill('#qdi','El ponche');await B.click('#qdf button')
        await until(B,"document.querySelector('#diabody').textContent.includes('Los tamales')",15000)
        ok('Lo que dijo tu grupo' in await B.text_content('#diabody'),'al contestar, Beto ve lo que dijo Ana')
        C=await cel('Caro'+SUF,{'fam':FAM,'ami':AMI})
        D=await cel('Dani'+SUF,{'ami':AMI})
        await D.evaluate('__dia.open("hoy")');await D.wait_for_timeout(800);await D.fill('#qdi','Los regalos');await D.click('#qdf button');await D.wait_for_timeout(1500)
        await C.evaluate('__dia.open("hoy")');await C.wait_for_timeout(800);await C.fill('#qdi','La piñata');await C.click('#qdf button')
        await until(C,"(t=>t.includes('Los tamales')&&t.includes('El ponche')&&t.includes('Los regalos'))(document.querySelector('#diabody').textContent)",15000)
        ok(True,'Caro (en los dos grupos) ve las respuestas de Familia y de Amigos juntas')
        t=await D.evaluate('__dia.open("hoy")');await until(D,"document.querySelector('#diabody').textContent.includes('La piñata')",15000)
        ok('Los tamales' not in await D.text_content('#diabody'),'Dani (solo Amigos) ve a Caro pero no a los de Familia')
        # se refresca solo: Ana ve después lo de Beto sin cerrar
        await until(A,"document.querySelector('#diabody').textContent.includes('El ponche')",50000)
        ok(True,'Ana ve lo de Beto sin cerrar «Hoy» (se refresca solo)')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
