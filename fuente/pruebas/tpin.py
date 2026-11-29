import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import pinprueba
pinprueba.REAL=True   # aquí sí se le pregunta al servidor de prueba
# PIN del anfitrión y código del creador revisados por el servidor propio (de prueba). Necesita, con datos limpios:
#   cd servidor && rm -rf .wrangler/state && npx wrangler dev --port 8787 --var ARRANQUE_KH:<huella de LLAVE, ver abajo>
import asyncio,json,hashlib,os as _os,re,unicodedata,urllib.request,urllib.error
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
LLAVE='arranque-de-prueba-100familiares'   # llave de arranque SOLO del servidor de prueba
print('huella de la llave de arranque de prueba (para --var ARRANQUE_KH):',hashlib.sha256(('arranque|'+LLAVE).encode()).hexdigest())
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(a,d):
    rq=urllib.request.Request('http://127.0.0.1:8787/cuenta/'+a,data=json.dumps(d).encode(),headers={'content-type':'application/json'})
    try: return json.loads(op.open(rq,timeout=20).read())
    except urllib.error.HTTPError as e: return json.loads(e.read())
lenta=lambda v,s: hashlib.pbkdf2_hmac('sha256',v.encode(),s.encode(),10000).hex()
norm=lambda c: re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',c.lower()))
async def pin(pg,code):
    for d in code:
        await pg.locator(f'#pinpad .pin-k[data-d="{d}"]').dispatch_event('pointerdown'); await pg.wait_for_timeout(60)
async def main():
    sa,sc=_os.urandom(12).hex(),_os.urandom(12).hex()
    if post('anfitrion',{'pin':'x'}).get('e')=='bloqueado': raise SystemExit('NO PASÓ: el servidor de prueba trae datos de antes (esta prueba lo deja bloqueado el resto del día a propósito). Bórralos con rm -rf servidor/.wrangler/state y vuelve a prender wrangler.')
    r=post('arranque',{'b':LLAVE,'adm':{'s':sa,'h':lenta(PIN,sa)},'cre':{'s':sc,'h':lenta(norm(CRE),sc)}})
    ok(r.get('ok')==1 or r.get('e')=='usada','arranque del servidor de prueba: '+json.dumps(r))
    ok(post('arranque',{'b':LLAVE,'adm':{'s':sa,'h':lenta('0000',sa)},'cre':{'s':sc,'h':lenta('x',sc)}}).get('e')=='usada','la llave de arranque ya no sirve una segunda vez')
    ok(post('arranque',{'b':'otra-llave-que-no-es-xx','adm':{'s':sa,'h':lenta('0000',sa)},'cre':{'s':sc,'h':lenta('x',sc)}}).get('e')=='auth','con otra llave no se puede cambiar el PIN')
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1100,'height':800})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); S=await c.new_page(); S.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await S.goto('http://'+link); await S.fill('#pname','Leo'); await S.click('#joinf .big'); await until(S,'!document.querySelector("#pick").hidden',15000); await S.click('#pteams [data-t="0"]')
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===1',8000); await g.wait_for_timeout(800)
        await S.click('#admk'); await pin(S,'1111'); await until(S,'document.querySelector("#pinmsg").textContent.includes("incorrecto")',8000)
        ok(True,'PIN malo: el servidor dice que no')
        await pin(S,PIN); await until(S,'__bt.AD.ok',10000)
        k=await S.evaluate('__bt.AD.k'); ok(bool(re.match(r'^\d{12,14}\.[0-9a-f]{64}$',k)),'PIN bueno: el celular guarda la llave firmada por el servidor')
        ok(await g.evaluate('[...__j.NH.P.values()].some(p=>p.adm)'),'la pantalla le preguntó al servidor y lo reconoció como anfitrión')
        await S.reload(); await S.wait_for_timeout(800); await S.click('#joinf .big'); await until(S,'window.__bt&&__bt.P.found',15000); await until(S,'__bt.AD.ok',10000)
        ok(True,'al recargar el celular sigue de anfitrión sin volver a poner el PIN')
        # una llave falsa no sirve
        c2=await b.new_context(viewport={'width':390,'height':844},has_touch=True); await c2.add_init_script("localStorage.setItem('adm-k',JSON.stringify('9999999999999.'+'ab'.repeat(32)))")
        T=await c2.new_page(); T.on('pageerror',lambda e:errs.append('tramposo '+str(e)))
        await T.goto('http://'+link); await T.fill('#pname','Beto'); await T.click('#joinf .big'); await until(T,'!document.querySelector("#pick").hidden',15000); await T.click('#pteams [data-t="1"]'); await T.wait_for_timeout(2500)
        ok(not await T.evaluate('__bt.AD.ok') and await T.evaluate('__bt.AD.k')=='','una llave inventada no sirve y el celular la borra')
        # código del creador
        A=await (await b.new_context(viewport={'width':390,'height':844},has_touch=True)).new_page(); A.on('pageerror',lambda e:errs.append('A '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:10}))}")
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(800); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300)
        for i in range(5): await A.click('#proft')
        await until(A,'!!document.querySelector("#crepin")',3000); await A.fill('#crepin',PIN); await A.click('#creok'); await A.wait_for_timeout(1500)
        ok(await A.evaluate('__shop.PF.cre')==0,'el PIN de anfitrión no sirve como código del creador')
        for i in range(5): await A.click('#proft')
        await until(A,'!!document.querySelector("#crepin")',3000); await A.fill('#crepin',CRE); await A.click('#creok'); await until(A,'__shop.PF.cre===1',10000)
        ok(True,'con el código bueno, el servidor lo reconoce como el creador')
        print('errores',errs); await b.close()
    # muchos intentos: se bloquea (al final, para no estorbar lo de arriba)
    for i in range(6): x=post('anfitrion',{'pin':'0000'})
    ok(x.get('e')=='mal' and post('anfitrion',{'pin':PIN}).get('ok')==1,'varios PIN malos seguidos ya no te hacen esperar: el bueno entra luego luego')
    for i in range(30): x=post('anfitrion',{'pin':'0000'})
    ok(x.get('e')=='bloqueado' and post('anfitrion',{'pin':PIN}).get('e')=='bloqueado','con 30 malos en el día ya nadie entra ese día (para que no se pueda adivinar probando miles)')
    ok(all(s not in open(ROOT+f).read() for f in ('app.js','juego.html','ver.html','cfmq.js') for s in ('ADM_KH','CRE_KH')),'en el juego no queda nada del PIN ni del código')
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
