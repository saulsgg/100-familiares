import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Rarezas que se ajustan solas, compensación y "de dónde sale" cada cosmético.
# Necesita el servidor propio de prueba: cd servidor && npx wrangler dev --port 8787
import asyncio,json,urllib.request,urllib.error
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
API='http://127.0.0.1:8787/cuenta/censo'
def post(d):
    rq=urllib.request.Request(API,data=json.dumps(d).encode(),headers={'content-type':'application/json'})
    op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try: return json.loads(op.open(rq,timeout=10).read())
    except urllib.error.HTTPError as e: return json.loads(e.read())
async def nctx(b,init,**k):
    c=await b.new_context(**k); await c.add_init_script("localStorage.setItem('cf-local','1');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));"+init); return c
async def main():
    # 7 jugadores de prueba: todos tienen «Rayo» (legendario) → sale fácil y debe bajar 2 escalones
    for i in range(7): cn=post({'uid':f'trarsemilla{i}','k':f'clavedepruebatrar{i:04d}xx','a':['novato','rayo'],'g':5})
    ok(cn['n']>=7 and cn['c'].get('rayo',0)>=7,'el servidor cuenta jugadores y logros: '+json.dumps(cn)[:80])
    ok(post({'uid':'trarsemilla0','k':'otra-clave-que-no-es-la-buena','a':[],'g':9}).get('e')=='auth','con la clave equivocada no se puede cambiar lo de otro')
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        prof={'wel':1,'coin':100,'comp':{'r1':1},'c':{'games':2,'bz':1},'ach':{'rayo':1,'remontada':1,'novato':1},'eq':{'t':'rayo','a':'lg_rayo','w':'lgrayo','h':'fuego'}}
        A=await (await nctx(b,f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({json.dumps(prof)}))}}",viewport={'width':390,'height':844},has_touch=True)).new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.goto('http://127.0.0.1:8790/index.html')
        await until(A,'!document.querySelector("#unl").hidden',6000); await A.wait_for_timeout(2000)
        ok('Compensación' in await A.text_content('#unlr') and 'Remontada' in await A.text_content('#unln'),'«Remontada imposible» pasó de secreto a mítico: sale la tarjeta de compensación')
        print('   ',await A.text_content('#unld'),'|',await A.text_content('#unlt'))
        await A.screenshot(path='rar_comp.png')
        await until(A,'__rar.RADJ.rayo===2',12000)
        ok(True,'con el conteo del servidor «Rayo» bajó a Raro')
        await A.wait_for_timeout(500)
        ok(await A.evaluate('__pf.PF.coin')==100+100+80,'fichas: 100 + 100 (remontada) + 80 (rayo) = '+str(await A.evaluate('__pf.PF.coin')))
        ok(await A.evaluate('JSON.stringify(__pf.PF.achc)')=='{"remontada":5,"rayo":2}','se anota hasta dónde se compensó cada uno: '+await A.evaluate('JSON.stringify(__pf.PF.achc)'))
        await A.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        # se vuelve a abrir: no se paga dos veces
        await A.reload(); await A.wait_for_timeout(8000)
        ok(await A.evaluate('__pf.PF.coin')==280,'al volver a abrir no se paga otra vez')
        await A.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(500)
        ok(await A.text_content('#lgsumt')=='3 de 57 logros','hay 57 logros: '+await A.text_content('#lgsumt'))
        n=await A.evaluate('[...document.querySelectorAll("#proflg .prof-rg")].map(g=>g.querySelector("h4").textContent).join(" | ")')
        print('    grupos:',n)
        ok(await A.evaluate('[...document.querySelectorAll("#proflg .prof-rg")].some(g=>g.querySelector("h4").textContent.startsWith("Raro")&&g.textContent.includes("Rayo")&&g.textContent.includes("cuando era Legendario"))'),'«Rayo» se ve en Raro y dice que lo sacaste cuando era Legendario')
        ok(await A.evaluate('!!document.querySelector("#profeq [data-v=\\"lg_rayo\\"]")'),'se queda con el aura propia de «Rayo» aunque ya no sea legendario')
        orgs=await A.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent)')
        for o in orgs: print('    origen:',o)
        ok(any('Logro «Rayo»' in o for o in orgs) and any('Aura propia' in o for o in orgs) and any('Letras propias' in o for o in orgs),'título, aura y letras dicen de qué logro salen')
        ok(any('legendario' in o for o in orgs),'el caballo de fuego dice que sale por tener un legendario')
        await A.screenshot(path='rar_prof.png')
        await A.evaluate('document.querySelector(".prof-in").scrollTop=99999'); await A.wait_for_timeout(200); await A.screenshot(path='rar_prof2.png')
        # equipa algo de la tienda y revisa que diga que es de la tienda
        await A.evaluate("__pf.PF.own['au:au_oceano']=1"); await A.evaluate('document.querySelector("#profx").click()'); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300)
        await A.click('[data-ptab=v]'); await A.evaluate("document.querySelector('#vslots [data-vcat=a]').click()"); await A.click('#profeq [data-v="au_oceano"]'); await A.wait_for_timeout(300)
        # desde dic 2026 las piezas de las colecciones son estampas (ya no se venden): dice que es estampa y de qué colección
        ok(await A.evaluate('[...document.querySelectorAll("#profeq .prof-org")].some(e=>e.textContent.includes("Estampa")&&e.textContent.includes("Pirata")&&!e.textContent.includes("tiendita"))'),'un aura de colección dice que es estampa de la colección Pirata (ya no de la tiendita)')
        # la pantalla grande también lee el conteo
        g=await (await nctx(b,'',viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1')
        await until(g,'__j.radj().rayo===2',15000)
        ok(await g.evaluate('__j.lgR("rayo")===2&&__j.lgR("remontada")===5&&__j.lgR("tigres")===6'),'la pantalla usa las mismas rarezas')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
