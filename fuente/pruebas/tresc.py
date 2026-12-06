import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import pinprueba
pinprueba.REAL=True   # aquí sí se le pregunta al servidor de prueba (el creador tiene que tener llave de verdad)
# Rescate de perfil: alguien pierde su perfil (por ejemplo, jugaba en modo incógnito) y el creador lo aprueba con
# fichas de vuelta; como tenía la copia automática en la nube, le vuelve todo. Y los avisos de iPhone / incógnito.
# Necesita el servidor de prueba con datos limpios, como tpin.
import asyncio,json,hashlib,re,unicodedata,urllib.request,urllib.error
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(a,d):
    rq=urllib.request.Request('http://127.0.0.1:8787/cuenta/'+a,data=json.dumps(d).encode(),headers={'content-type':'application/json'})
    try: return json.loads(op.open(rq,timeout=20).read())
    except urllib.error.HTTPError as e: return json.loads(e.read())
lenta=lambda v,s: hashlib.pbkdf2_hmac('sha256',v.encode(),s.encode(),10000).hex()
norm=lambda c: re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',c.lower()))
INIT="localStorage.setItem('cf-local','1');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));"
async def main():
    sa,sc=os.urandom(12).hex(),os.urandom(12).hex()
    r=post('arranque',{'b':'arranque-de-prueba-100familiares','adm':{'s':sa,'h':lenta(PIN,sa)},'cre':{'s':sc,'h':lenta(norm(CRE),sc)}})
    ok(r.get('ok')==1 or r.get('e')=='usada','servidor de prueba listo')
    nm='Kel'+os.urandom(2).hex()
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        async def cel(init,**k):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True,**k); await c.add_init_script(INIT+init); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); return c,pg
        # ---- el celular de antes (en «incógnito»): tiene su perfil y la copia automática en la nube
        prof={'wel':1,'comp':{'r1':1,'pre':1},'nm':nm,'coin':500,'c':{'games':12,'hits':40},'ach':{'novato':1,'acierto':1,'fiel':1,'atinado':1,'rayo':1},'achr':{'rayo':4},'own':{'au:au_oceano':1}}
        cA,A=await cel(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({json.dumps(prof)}))}}")
        await A.goto('http://127.0.0.1:8790/index.html')
        await until(A,"!!localStorage.getItem('bt-nubeok')&&JSON.parse(localStorage.getItem('bt-nubeok')).length>5",25000)
        ok(True,'la copia en la nube se arma sola y su código queda en la cuenta')
        uidA=await A.evaluate("JSON.parse(localStorage.getItem('bt-uid'))"); await A.wait_for_timeout(2500)
        await cA.close()   # se cerró la pestaña de incógnito: todo se borró
        # ---- el celular nuevo (ya con la app): pide el rescate
        cB,B=await cel('')
        await B.goto('http://127.0.0.1:8790/index.html'); await B.wait_for_timeout(1500)
        ok(await B.evaluate('__pf.PF.coin||0')==0,'en el aparato nuevo no hay nada')
        await B.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)"); await B.click('#v-home [data-prof]'); await B.wait_for_timeout(300)
        await B.click('#rescb'); await B.fill('#rescn',nm.lower()); await B.click('#rescf button'); await until(B,"document.querySelector('#rescbox').textContent.includes('creador')",8000)
        ok(True,'pidió el rescate con su nombre de antes')
        # ---- el creador lo aprueba desde su celular con 150 fichas
        cC,C=await cel("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:10}))}")
        await C.goto('http://127.0.0.1:8790/index.html'); await C.wait_for_timeout(1200); await C.click('#v-home [data-prof]'); await C.wait_for_timeout(300)
        ok(await C.evaluate("document.querySelector('#crep').hidden"),'el panel del creador no se ve si no eres el creador')
        for i in range(5): await C.click('#proft')
        await until(C,'!!document.querySelector("#crepin")',3000); await C.fill('#crepin',CRE); await C.click('#creok'); await until(C,'__shop.PF.cre===1',10000)
        await C.wait_for_timeout(900)
        try: await C.click('#unlok',timeout=3000)
        except Exception: pass
        await C.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        await until(C,f"!!document.querySelector('.cre-r')&&document.querySelector('.cre-r').textContent.includes('{nm}')",12000)
        txt=await C.text_content('.cre-r'); ok('copia en la nube' in txt,'el creador ve el rescate y que tiene copia en la nube: '+txt[:90])
        await C.fill('.cre-r .cre-f','150'); await C.click('.cre-r [data-ok="1"]'); await C.wait_for_timeout(200); await C.click('.cre-r [data-ok="1"]')
        await until(C,"!document.querySelector('.cre-r')",10000); ok(True,'lo aprobó (con «¿seguro?» antes) y ya no sale pendiente')
        await C.screenshot(path='resc_creador.png')
        # ---- al celular nuevo le llega todo
        await until(B,f"__pf.PF.nm==='{nm}'",20000)
        await until(B,"__pf.PF.coin===650",20000); ok(True,'le volvieron sus 500 fichas de la nube y las 150 del creador (650)')
        ok(await B.evaluate("!!__pf.PF.ach.rayo&&!!__pf.PF.own['au:au_oceano']"),'le volvieron sus logros y lo que había comprado')
        ok(await B.evaluate("JSON.parse(localStorage.getItem('bt-uid'))")==uidA,'y su cuenta (su nombre ya es suyo en este aparato)')
        await B.wait_for_timeout(3000); r=await B.evaluate("(async()=>{const a=JSON.parse(localStorage.getItem('bt-acct'));const r=await fetch('http://127.0.0.1:8787/cuenta/nube',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({uid:JSON.parse(localStorage.getItem('bt-uid')),k:a.k,m:'luna-sol-tigre-mango-42'})});return (await r.json())})()")
        ok(r.get('ok')==1,'después del rescate, el servidor sigue reconociendo su celular (aunque la nube traiga la llave vieja)')
        await B.wait_for_timeout(1500); await B.screenshot(path='resc_nuevo.png')
        # ---- el creador le regala fichas por nombre y le llegan al abrir el juego (sin rescate)
        await C.fill('#cregn',nm); await C.fill('#cregc','300'); await C.click('#cregb'); await C.wait_for_timeout(200); await C.click('#cregb')
        await C.wait_for_timeout(1500)
        await C.wait_for_timeout(1500); await B.evaluate('__resc.regalos()'); await until(B,'__pf.PF.coin===950',10000)
        ok(True,'el creador le regaló 300 fichas desde su panel y le llegaron (950)')
        ok(await B.evaluate("!Object.keys(__pf.PF.rw||{}).some(k=>/^(md|mw|me|ps):/.test(k))"),'con el rescate no se cobraron solas las misiones ni el pase (cuentan desde que lo recuperó)')
        await B.evaluate('__resc.regalos()'); await B.wait_for_timeout(1500); ok(await B.evaluate('__pf.PF.coin')==950,'el regalo se cobra una sola vez')
        # ---- el creador revisa qué tiene guardado alguien y le da logros a mano (dos toques)
        await C.fill('#creln',nm); await C.click('#crelv'); await until(C,"document.querySelector('#crelinfo').textContent.length>10",8000)
        info=await C.text_content('#crelinfo'); ok('logro' in info and 'partidas' in info,'«Ver qué tiene» dice sus logros guardados y sus partidas: '+info[:80])
        await C.evaluate("document.querySelectorAll('#crell input').forEach(x=>x.checked=false);['piedad','guante'].forEach(id=>{const x=document.querySelector('#crell input[value='+id+']');if(x)x.checked=true})")
        await C.click('#crelb'); await C.wait_for_timeout(200); ok('Toca otra vez' in await C.text_content('#crelb'),'pide un segundo toque para confirmar')
        await C.click('#crelb'); await C.wait_for_timeout(1500)
        await B.evaluate('__resc.regalos()'); await until(B,'!!__pf.PF.ach.piedad&&!!__pf.PF.ach.guante',10000)
        ok(await B.evaluate('__pf.PF.coin')==950,'le llegaron los logros que le dio el creador (sin fichas de más)')
        # ---- alguien que NO tenía copia en la nube (de antes de la v60): vuelven sus logros y partidas del conteo
        nm2='Vie'+os.urandom(2).hex(); vj={'uid':'viejo'+os.urandom(3).hex(),'k':'llave-vieja-de-prueba-'+os.urandom(4).hex()}
        post('nombre',dict(vj,n=nm2)); post('censo',dict(vj,a=['novato','veloz','ladron'],g=7))
        cD,D=await cel('')
        await D.goto('http://127.0.0.1:8790/index.html'); await D.wait_for_timeout(1200); await D.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        await D.click('#v-home [data-prof]'); await D.wait_for_timeout(300); await D.click('#rescb'); await D.fill('#rescn',nm2); await D.click('#rescf button')
        await C.evaluate('__resc.creRes()'); await until(C,f"!!document.querySelector('.cre-r')&&document.querySelector('.cre-r').textContent.includes('{nm2}')",12000)
        ok('sin copia en la nube' in await C.text_content('.cre-r'),'sin copia en la nube, el creador ve que solo vuelven logros y partidas')
        await C.click('.cre-r [data-ok="1"]'); await C.wait_for_timeout(200); await C.click('.cre-r [data-ok="1"]')
        await until(D,f"__pf.PF.nm==='{nm2}'",20000); await D.wait_for_timeout(2500)
        ok(await D.evaluate("!!__pf.PF.ach.veloz&&!!__pf.PF.ach.ladron&&__pf.PF.c.games===7&&__pf.PF.comp.r1===1"),'le volvieron sus logros y partidas (sin cobrar otra vez compensaciones viejas)')
        # ---- un celular con versión vieja (no sabe cobrar logros) no se los lleva: el servidor se los guarda
        tc=post('creador',{'c':CRE})['t']; vj2={'uid':'viejo'+os.urandom(3).hex(),'k':'llave-vieja-de-prueba-'+os.urandom(4).hex()}; nm3='Ant'+os.urandom(2).hex()
        post('nombre',dict(vj2,n=nm3)); post('darlogros',{'t':tc,'n':nm3,'a':['piedad']}); post('regalo',{'t':tc,'n':nm3,'f':50})
        r1=post('regalos',vj2); r2=post('regalos',dict(vj2,lg=1))
        ok([x.get('f') for x in r1['g']]==[50] and [x.get('a') for x in r2['g']]==[['piedad']],'un celular viejo cobra sus fichas pero los logros se le guardan hasta que tenga la versión nueva')
        await C.screenshot(path='resc_darlogros.png')
        # ---- regalar un set con mensaje (dic 2026): el creador lo manda desde su panel y al otro le llega la caja con el mensaje
        nmB=await B.evaluate('__pf.PF.nm')
        await C.evaluate("document.querySelector('#csets').value='tp202611'"); await C.fill('#csetn',nmB); await C.fill('#csetm','¡Felicidades <b>campeona</b>!   Te lo ganaste')
        await C.click('#csetb'); await C.wait_for_timeout(200); await C.click('#csetb'); await C.wait_for_timeout(1500)
        r=post('darlogros',{'t':tc,'n':nm3,'a':['setpapu'],'m':'Hola\u0000 <script>x</script> '+'a'*300}); r3=post('regalos',dict(vj2,lg=1))
        m3=[x.get('m','') for x in r3['g'] if x.get('a')==['setpapu']]
        ok(r.get('ok') and m3 and '<' not in m3[0] and '\u0000' not in m3[0] and len(m3[0])<=160,'el servidor guarda el mensaje del regalo limpio y cortito: %s'%(m3[:1],))
        await B.evaluate('__resc.regalos()'); await until(B,"!!document.querySelector('#gbox')",10000)
        await B.click('#gbox .gb-box'); await until(B,"!document.querySelector('#gbox .gb-open').hidden",4000)
        t=await B.text_content('#gbox .gb-msg')
        ok('Kaiju volcán' in await B.text_content('#gbox h3') and 'campeona' in t and '<' not in t and 'Te lo ganaste' in t,'le llega la caja de regalo con el set y el mensaje del creador: '+t[:60])
        ok(await B.evaluate("giftSet('tp202611').items.every(k=>__pf.PF.own[k])"),'y ya tiene todas las piezas del set')
        # ---- avisos
        ios='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
        cI,I=await cel("localStorage.setItem('aviso-prueba','true');",user_agent=ios)
        await I.goto('http://127.0.0.1:8790/index.html'); await until(I,"!!document.querySelector('#aviso')",8000)
        t=await I.text_content('#aviso'); ok('pantalla de inicio' in t or 'incógnito' in t,'en iPhone sale el aviso para instalar la app: '+t[:70])
        await I.screenshot(path='resc_aviso.png')
        ok(isinstance(await I.evaluate('__resc.esIncognito()'),bool),'la revisión de modo incógnito funciona sin errores')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
