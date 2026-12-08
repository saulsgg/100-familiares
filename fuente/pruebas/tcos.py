import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# v57: el logro «Travieso» da a Chispita, el acertijo del sol (3 pasos) da el caballo «Daitaku Helios»,
# y el premio de temporada reparte el set del kaiju (1°: todo · 2°: letras · 3°: burbuja).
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
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:10,c:{fouls:59,games:3},ach:{novato:1,inquieto:1}}));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}")
        A=await c.new_page(); A.on('pageerror',lambda e:errs.append(str(e)))
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(2500)
        async def cerrar():
            # la tarjeta de desbloqueo también se cierra sola: si ya se está cerrando (_hd) no se toca, y si se cierra
            # justo entre revisar y tocar no se espera 30 s (con la máquina ocupada pasaba)
            for i in range(12):
                st=await A.evaluate('(()=>{const b=document.querySelector("#unl");return b.hidden?0:b._hd?1:2})()')
                if st==0: return
                if st==2:
                    try: await A.click('#unl',timeout=3000)
                    except Exception: pass
                await A.wait_for_timeout(700)
        await cerrar()
        # ---- Travieso → Chispita
        ok(await A.evaluate('!document.querySelector("#avg")||!document.querySelector("#avg [data-av=chispita]")'),'Chispita no sale antes de tener el logro')
        await A.evaluate("__pf.PF.c.fouls=60;__pf.pfCheck()"); await until(A,'!document.querySelector("#unl").hidden',5000); await A.wait_for_timeout(1500)
        t=await A.text_content('#unlt'); ok('Chispita' in t,'al sacar «Travieso» la tarjeta dice que da a Chispita: '+t[:80])
        await cerrar()
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300); await A.click('#profav'); await A.wait_for_timeout(400)
        ok(await A.evaluate('!!document.querySelector("#avg [data-av=chispita]")'),'ya sale Chispita entre los animalitos')
        await A.click('#avg [data-av=chispita]'); await A.wait_for_timeout(300)
        o=await A.text_content('#avorg'); ok('logro «Travieso»' in o,'Chispita dice de qué logro sale: '+o)
        # ---- acertijo del sol, paso 1: encontrar los secretos y ponerse a la Potranca
        for i in range(5): await A.click('#avtitle')
        await A.wait_for_timeout(600); await A.click('#avg [data-av=potra]'); await A.wait_for_timeout(300)
        ok(await A.evaluate('__pf.PF.c.helios')==1,'paso 1: ponerse a la Potranca')
        await A.evaluate("document.querySelector('#avsheet').hidden=true")
        lg=await A.evaluate('(()=>{const e=[...document.querySelectorAll("#proflg .prof-lg")].find(x=>x.textContent.includes("Daitaku Helios"));return e?e.textContent:""})()')
        ok('A calentar en la pista' in lg and '💡' in lg and '✔ La corredora escondida' in lg,'en el logro se ve el paso 1 hecho y la pista del paso 2')
        await A.evaluate('document.querySelector(".prof-in").scrollTop=document.querySelector("#proflg .prof-pasos").offsetTop-200'); await A.wait_for_timeout(200); await A.screenshot(path='cos_acertijo.png')
        # paso 2: ganar el botón 3 veces en una partida con la Potranca (aquí se le pasan los resultados del botón)
        for r in range(1,4): await A.evaluate(f"__pf.pfRes({{kind:'ok',r:{r},list:[{{uid:__bt.P.uid,rt:420,team:0}}]}})")
        ok(await A.evaluate('__pf.PF.c.helios')==2,'paso 2: 3 botones ganados con la Potranca')
        # paso 3: escribir «Helios» en una junta
        await A.evaluate("document.querySelector('#chati').value='¡HELIOS!';document.querySelector('#chatf').requestSubmit()"); await A.wait_for_timeout(800)
        ok(await A.evaluate('!!__pf.PF.ach.helios'),'paso 3: escribir el nombre del sol → logro «Daitaku Helios»')
        await cerrar(); await A.evaluate("document.querySelector('#prof').hidden=true"); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300)
        ok(await A.evaluate('!!document.querySelector("#profeq [data-v=helios][data-g=h]")'),'en el vestidor ya está el caballo «Daitaku Helios»')
        await A.click('[data-ptab=v]'); await A.evaluate("document.querySelector('#vslots [data-vcat=h]').click()"); await A.click('#profeq [data-g=h][data-v=helios]'); await A.wait_for_timeout(300)
        org=await A.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent).join(" | ")')
        ok('Caballo del logro «Daitaku Helios»' in org,'el caballo dice de qué logro sale')
        # ---- premio de temporada: set del kaiju
        await A.evaluate("__pf.onPe({e:'temp',n:901,v:{m:'2026-10',pl:2,mn:'octubre',pts:400}})"); await A.wait_for_timeout(300)
        ok(await A.evaluate("!__pf.PF.own['wr:kaiju']&&!__pf.PF.own['au:au_kaiju']&&!__pf.PF.own['bu:bu_kaiju']"),'2° lugar: ya no da las letras del kaiju (son solo del 1.er lugar)')
        # (dic 2026) a quien se las dieron por quedar 2.° en noviembre se le quitan (y si las traía puestas, también); al 1.° no
        ok(await A.evaluate("(()=>{const p={tp:{'2026-11':2},own:{'wr:kaiju':1,'bu:bu_coral':1},eq:{w:'kaiju',bu:'bu_coral'}},n=tpFix(p);return n===1&&!p.own['wr:kaiju']&&p.own['bu:bu_coral']===1&&p.eq.w===''&&p.eq.bu==='bu_coral'})()"),'al 2.° de noviembre se le quitan las letras del kaiju')
        ok(await A.evaluate("(()=>{const p={tp:{'2026-11':1},own:{'wr:kaiju':1},eq:{w:'kaiju'}};tpFix(p);return p.own['wr:kaiju']===1&&p.eq.w==='kaiju'})()"),'al 1.° de noviembre no se le quitan')
        # (desde la v69, quedar en el podio también da el logro «Podio»: sale su tarjeta y se cierra)
        await until(A,'!!__pf.PF.ach.podio',5000); await A.wait_for_timeout(600); t=await A.text_content('#unlt'); ok('Podio' in t,'2° lugar: logro «Podio» con su celebración: '+t[:80]); await cerrar()
        await A.evaluate("__pf.onPe({e:'temp',n:902,v:{m:'2026-11',pl:1,mn:'noviembre',pts:900}})"); await A.wait_for_timeout(1500)
        ok(await A.evaluate("['au:au_kaiju','wr:kaiju','bu:bu_kaiju','ce:ce_kaiju'].every(k=>__pf.PF.own[k])"),'1° lugar: el set completo')
        t=await A.text_content('#unlt'); ok('Kaiju' in t,'la tarjeta de campeón dice que trae el set: '+t[:90])
        await cerrar(); await A.evaluate("document.querySelector('#prof').hidden=true"); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300)
        await A.click('[data-ptab=v]'); await A.evaluate("document.querySelector('#vslots [data-vcat=a]').click()"); await A.click('#profeq [data-g=a][data-v=au_kaiju]'); await A.wait_for_timeout(300)
        org=await A.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent).join(" | ")')
        ok('Premio de la temporada de noviembre 2026' in org and '1er lugar' in org,'el aura del kaiju dice que es premio de la temporada de noviembre, del 1er lugar')
        await A.screenshot(path='cos_vestidor.png')
        # en la tienda no se venden
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
