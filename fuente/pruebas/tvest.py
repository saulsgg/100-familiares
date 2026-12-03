import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Vestidor nuevo (v75): arriba «Lo que traes puesto» en casillas; al tocar una se abre solo esa categoría (lo que tienes y,
# aparte, «Ver N por conseguir»); «Mi tarjeta» (2 datos para la presentación: gratis, por logro o de tienda) y logros
# compactos («Cerca de lograrlos», por rareza y filtros).
import asyncio,json
from playwright.async_api import async_playwright
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
PROF={'wel':1,'coin':500,'nm':'Prueba','c':{'games':4,'wins':2,'bz':3,'hits':20,'steals':1},'ach':{'novato':1,'ladron':1}}
VIS='(s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getClientRects().length>0})'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}"%json.dumps(PROF))
        A=await c.new_page(); A.on('pageerror',lambda e:errs.append(str(e)))
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(2500)
        async def cerrar():
            for i in range(8):
                if await A.evaluate('document.querySelector("#unl").hidden'): return
                await A.click('#unl'); await A.wait_for_timeout(700)
        await cerrar()
        vis=lambda s: A.evaluate(VIS+'(%s)'%json.dumps(s))
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(400); await A.click('[data-ptab=v]'); await A.wait_for_timeout(300)
        # ---- casillas de «Lo que traes puesto»
        n=await A.evaluate('document.querySelectorAll("#vslots [data-vcat]").length')
        ok(n==12,'arriba salen las 10 casillas, «Mi tarjeta» y «Poder»: %d'%n)
        ok(await vis('#vslots') and await A.evaluate('[...document.querySelectorAll("#profeq [data-cat]")].every(x=>x.hidden)'),'al entrar al vestidor no hay ninguna categoría abierta')
        ok(not await A.evaluate('!!document.querySelector("#vslots .vsl-nw")'),'la primera vez no salen números de cosas nuevas')
        # algo nuevo: sale el número rosa en su casilla
        await A.evaluate("__pf.PF.own['au:au_prisma']=1")
        await A.click('[data-ptab=p]'); await A.click('[data-ptab=v]'); await A.wait_for_timeout(300)
        nw=await A.evaluate('(document.querySelector("#vslots [data-vcat=a] .vsl-nw")||{}).textContent')
        ok(nw=='+1','al comprar un aura sale «+1» en la casilla del aura: %s'%nw)
        # ---- abrir una categoría
        await A.click('#vslots [data-vcat=a]'); await A.wait_for_timeout(300)
        ok(not await vis('#vslots') and await vis('#profeq [data-cat=a]'),'al tocar la casilla se abre solo el aura')
        ok(await A.evaluate('[...document.querySelectorAll("#profeq [data-cat]")].filter(x=>!x.hidden).length')==1,'y las demás categorías siguen cerradas')
        hd=await A.text_content('#profeq [data-cat=a] .vc-hd span'); ok(hd.startswith('Tienes '),'dice cuántas tienes: '+hd)
        ok(not await vis('#profeq [data-cat=a] .vc-lk'),'lo que falta está guardado al principio')
        mt=await A.text_content('#profeq [data-cat=a] [data-vmore]'); ok('Ver' in mt and 'por conseguir' in mt,'botón: '+mt.strip())
        await A.click('#profeq [data-cat=a] [data-vmore]'); await A.wait_for_timeout(300)
        ok(await vis('#profeq [data-cat=a] .vc-lk'),'al tocarlo se despliega lo que falta')
        nlk=await A.evaluate('document.querySelectorAll("#profeq [data-cat=a] .vc-lk .prof-chip.lk").length'); ok(nlk>0,'con candado: %d'%nlk)
        org=await A.evaluate('(()=>{const e=document.querySelector("#profeq [data-cat=a] .vc-lk .lkh, #profeq [data-cat=a] .vc-lk h5");return e?e.textContent:""})()')
        ok(len(org)>0,'agrupado por de dónde sale: '+org)
        await A.click('#profeq [data-g="a"][data-v="au_prisma"]'); await A.wait_for_timeout(300)
        ok(await A.evaluate('__pf.PF.eq.a')=='au_prisma','al tocar el aura se la pone')
        ok(await vis('#profeq [data-cat=a]'),'y se queda en la misma categoría')
        await A.click('#profeq [data-cat=a] [data-vback]'); await A.wait_for_timeout(300)
        ok(await vis('#vslots') and not await vis('#profeq [data-cat=a]'),'«‹» regresa a lo que traes puesto')
        ok(not await A.evaluate('!!document.querySelector("#vslots [data-vcat=a] .vsl-nw")'),'y ya no sale el «+1» (ya lo viste)')
        sw=await A.evaluate('(()=>{const e=document.querySelector("#prof .prof-in");return e.scrollWidth-e.clientWidth})()'); ok(sw<=1,'nada se sale a lo ancho (%d)'%sw)
        await A.screenshot(path='vest_slots.png')
        # ---- Mi tarjeta
        await A.click('#vslots [data-vcat=md]'); await A.wait_for_timeout(300)
        ok(await vis('#profeq [data-cat=md]'),'«Mi tarjeta» se abre')
        cur=await A.evaluate('mdCard(__pf.PF,()=>false).map(x=>x.k).join(",")') if await A.evaluate('typeof mdCard==="function"') else ''
        ok(cur=='wins,bz','de entrada trae partidas ganadas y botones ganados: '+cur)
        ds=await A.evaluate('[...document.querySelectorAll("#profeq [data-cat=md] .md-ds b")].map(x=>x.textContent).join("|")'); ok(ds=='2|3','la tarjeta muestra los números: '+ds)
        await A.click('#profeq [data-md=games]'); await A.wait_for_timeout(250)
        ok(await A.evaluate('__pf.PF.eq.md')=='bz,games','un tercer dato cambia al más viejo: '+str(await A.evaluate('__pf.PF.eq.md')))
        await A.click('#profeq [data-md=steals]'); await A.wait_for_timeout(250)
        ok(await A.evaluate('__pf.PF.eq.md')=='games,steals','«Robos hechos» se puede porque tiene «Ladronzuelo»')
        md0=await A.evaluate('__pf.PF.eq.md')
        await A.click('#profeq [data-md=streak]'); await A.wait_for_timeout(250)
        t=await A.text_content('#toast'); ok('Ganador' in t and await A.evaluate('__pf.PF.eq.md')==md0,'el de logro sin el logro no se pone y dice de cuál sale: '+t)
        await A.evaluate('__pf.PF.coin=500'); await A.click('#profeq [data-md=robo]'); await A.wait_for_timeout(250)
        t=await A.text_content('#toast'); ok('Te faltan 200' in t and await A.evaluate('__pf.PF.coin')==500,'sin fichas suficientes no se compra: '+t)
        await A.evaluate('__pf.PF.coin=1000'); await A.click('#profeq [data-md=robo]'); await A.wait_for_timeout(250)
        t=await A.text_content('#profeq [data-md=robo]'); ok('Toca otra vez' in t and await A.evaluate('__pf.PF.coin')==1000,'el primer toque pregunta: '+t.strip())
        await A.click('#profeq [data-md=robo]'); await A.wait_for_timeout(300)
        ok(await A.evaluate('__pf.PF.coin')==300 and await A.evaluate("!!__pf.PF.own['td:robo']"),'el segundo toque lo compra (cuesta 700)')
        ok(await A.evaluate('__pf.PF.eq.md')=='steals,robo','y se lo pone en la tarjeta')
        ok(await A.evaluate('!document.querySelector("#profeq [data-md=robo]").classList.contains("lock")'),'ya sale como suyo')
        await A.screenshot(path='vest_md.png')
        saved=await A.evaluate('JSON.parse(localStorage.getItem("bt-prof")).eq.md'); ok(saved=='steals,robo','se guarda en el perfil: %s'%saved)
        await A.click('#profeq [data-cat=md] [data-vback]'); await A.wait_for_timeout(300)
        sm=await A.text_content('#vslots [data-vcat=md] small'); ok('🕵️ 1' in sm,'la casilla de «Mi tarjeta» dice lo que trae: '+sm)
        # ---- logros compactos
        await A.click('[data-ptab=l]'); await A.wait_for_timeout(300)
        st=await A.text_content('#lgsumt'); ok(st.endswith('de 57 logros'),'resumen: '+st)
        nn=await A.evaluate('document.querySelectorAll("#proflg .lgc-near .prof-lg").length'); ok(1<=nn<=6,'«Cerca de lograrlos»: %d'%nn)
        ok(await A.evaluate('[...document.querySelectorAll("#proflg .lgc-near .prof-lg")].every(x=>!x.classList.contains("ok"))'),'ahí solo salen los que faltan')
        ok(await A.evaluate('[...document.querySelectorAll("#proflg details.prof-rg")].every(x=>!x.open)'),'por rareza salen cerrados')
        r=await A.query_selector('#proflg .lgc-near .prof-lg'); await r.click(); await A.wait_for_timeout(200)
        ok(await A.evaluate('(()=>{const r=document.querySelector("#proflg .lgc-near .prof-lg.op .lgc-x");return !!r&&getComputedStyle(r).display!=="none"&&r.textContent.includes("🎁")})()'),'al tocar uno dice qué da')
        await A.click('#lgf [data-lf=no]'); await A.wait_for_timeout(250)
        ok(await A.evaluate('(()=>{const r=[...document.querySelectorAll("#proflg .prof-lg")];return r.length>0&&r.every(x=>!x.classList.contains("ok"))})()'),'filtro «Me faltan»')
        await A.click('#lgf [data-lf=ok]'); await A.wait_for_timeout(250)
        k=await A.evaluate('Object.keys(__pf.PF.ach).filter(k=>LGM[k]).length') if await A.evaluate('typeof LGM!=="undefined"') else await A.evaluate('Object.keys(__pf.PF.ach).length')
        ok(await A.evaluate('document.querySelectorAll("#proflg .prof-lg.ok").length')==k and await A.evaluate('document.querySelectorAll("#proflg .prof-lg:not(.ok)").length')==0,'filtro «Los tengo»: %d'%k)
        await A.click('#lgf [data-lf=sec]'); await A.wait_for_timeout(250)
        s=await A.evaluate('[...document.querySelectorAll("#proflg .prof-lg")].map(x=>x.querySelector("b").textContent)')
        ok(len(s)==5 and all(x.startswith('???') for x in s),'filtro «Secretos»: 5 sin decir cuáles')
        await A.click('#lgf [data-lf=near]'); await A.wait_for_timeout(250)
        await A.screenshot(path='vest_lg.png')
        # ---- al recargar, todo sigue
        await A.reload(); await A.wait_for_timeout(2500); await cerrar()
        ok(await A.evaluate('__pf.PF.eq.md')=='steals,robo' and await A.evaluate('__pf.PF.eq.a')=='au_prisma','al volver a abrir sigue con su tarjeta y su aura')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
