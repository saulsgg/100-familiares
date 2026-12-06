"""v91 (el dueño: «a veces las respuestas del tablero se ven diminutas, en la compu y en el celular»): las respuestas largas
pasan a dos renglones con letra que se lee en vez de encogerse a 60 % en uno, en pantallas angostas la letra crece con su
cuadro, y se vuelven a medir cuando el tablero aparece o cambia de tamaño (el juego en vivo del celular se esconde mientras
uno toca el botón o contesta: lo que se destapaba ahí se quedaba chiquito). Revisa la compu (1366×657), la tele (1920×1080,
cambiando el tamaño de la ventana a media ronda) y el juego en vivo del celular (destapando con él escondido).
FOTOS=1 guarda capturas (FOTOS_DIR)."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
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
FOTOS=os.environ.get('FOTOS');OUT=os.environ.get('FOTOS_DIR',HERE)
LARGAS=['CEPILLARSE LOS DIENTES ANTES DE DORMIR','HACER EJERCICIO TODOS LOS DÍAS','LAVAR LOS TRASTES']
# por cada respuesta destapada: letras, tamaño de la letra, renglones y si cabe en su ficha
M=r'''(()=>[...document.querySelectorAll('#board .tile.on .l2-flw')].map(f=>{const c=f.querySelector('.l2-c'),P=f.parentElement,r=f.getBoundingClientRect(),
  cs=[...f.querySelectorAll('.l2-c')],fit=cs.every(x=>{const b=x.getBoundingClientRect();return b.right<=r.right+2&&b.left>=r.left-2})&&f.offsetHeight<=P.clientHeight;
  return{n:cs.length,px:c?+parseFloat(getComputedStyle(c).fontSize).toFixed(1):0,ln:c?Math.round((f.offsetHeight+2)/(c.offsetHeight+2)):0,fit}}))()'''
def chk(nm,L,minpx,ratio):
    if not L: ok(False,nm+': no hay respuestas destapadas');return
    mx=max(x['px'] for x in L);mn=min(x['px'] for x in L)
    ok(all(x['fit'] for x in L),f'{nm}: todas caben en su ficha')
    ok(mn>=minpx and mn>=mx*ratio,f'{nm}: ninguna diminuta (la más chica {mn} px, la más grande {mx} px) {[(x["n"],x["px"],x["ln"]) for x in L]}')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':1366,'height':657});g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await c.add_init_script("localStorage.setItem('j-e2','0')")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-tabs [data-tab="eq"]')
        P=[]
        for n,t,(vw,vh) in [('Ana',0,(390,844)),('Beto',1,(360,740))]:
            cc=await b.new_context(viewport={'width':vw,'height':vh},has_touch=True);pg=await cc.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link);await pg.wait_for_timeout(600)
            if await pg.is_visible('#pname'): await pg.fill('#pname',n)
            await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P.append(pg)
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000);await g.wait_for_timeout(800)
        await g.evaluate("document.querySelector('#lobok').click()");await until(g,'__j.R&&__j.R.q&&__j.R.n>=4',9000)
        A=P[0]
        await until(A,"!!document.querySelector('#gvf').src",12000)
        # el juego en vivo del celular, escondido mientras se destapa (como cuando uno está en el botón o contestando)
        await A.evaluate("document.querySelector('#gvf').style.setProperty('display','none','important')")
        n=await g.evaluate(f"(()=>{{const L={json.dumps(LARGAS,ensure_ascii=False)};L.forEach((s,i)=>{{__j.R.q.a[i+1][0]=s}});return __j.R.n}})()")
        n-=1  # se deja una tapada (destaparlas todas a media ronda de botón da los puntos a nadie)
        for i in range(n):
            await g.evaluate(f'__j.big.rv({i})');await g.wait_for_timeout(700)
        await g.wait_for_timeout(2200)
        chk('compu 1366×657',await g.evaluate(M),17,.7)
        L=await g.evaluate(M);lg=[x for x in L if x['n']>=25]
        ok(lg and all(x['ln']==2 for x in lg),'compu: las respuestas muy largas van en dos renglones '+str([(x['n'],x['ln']) for x in lg]))
        if FOTOS: await g.evaluate("(()=>{const z=document.querySelector('#bz');if(z)z.style.visibility='hidden'})()");await g.screenshot(path=os.path.join(OUT,'flw_compu.png'),full_page=True);await g.evaluate("(()=>{const z=document.querySelector('#bz');if(z)z.style.visibility=''})()")
        # la tele: la ventana cambia de tamaño a media ronda y las respuestas se vuelven a medir
        await g.set_viewport_size({'width':1920,'height':1080});await g.wait_for_timeout(900)
        chk('tele 1920×1080 (después de agrandar la ventana)',await g.evaluate(M),20,.8)
        if FOTOS: await g.evaluate("(()=>{const z=document.querySelector('#bz');if(z)z.style.visibility='hidden'})()");await g.screenshot(path=os.path.join(OUT,'flw_tele.png'),full_page=True);await g.evaluate("(()=>{const z=document.querySelector('#bz');if(z)z.style.visibility=''})()")
        await g.set_viewport_size({'width':844,'height':390});await g.wait_for_timeout(900)
        chk('celular acostado 844×390',await g.evaluate(M),14,.7)
        # el celular: al volver a enseñar el juego en vivo se miden de verdad
        print('   (botón del celular: %s)'%await A.evaluate("document.querySelector('#v-play').dataset.pad"))
        await A.evaluate("document.querySelector('#gvf').style.removeProperty('display');document.querySelector('#v-play').dataset.pad='idle'");await A.wait_for_timeout(1500)
        fr=next((f for f in A.frames if 'ver.html' in f.url),None)
        ok(fr is not None,'el celular tiene el juego en vivo')
        if fr:
            await until(fr,f"document.querySelectorAll('#board .tile.on').length>={n}&&[...document.querySelectorAll('#board .tile.on .l2-flw')].every(f=>f.__H>0)",9000);await A.wait_for_timeout(600)
            chk('celular 390×844 (juego en vivo destapado escondido)',await fr.evaluate(M),12,.6)
            if FOTOS: await A.screenshot(path=os.path.join(OUT,'flw_celular.png'))
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
