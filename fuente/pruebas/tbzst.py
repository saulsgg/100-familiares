import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# ¿El botón es parejo? (plan grande, dic 2026): cada pantalla guarda sus botones (quién tocó desde la pantalla y quién desde
# un celular) y en el registro de red de la sala sale el resumen; con 30 o más dice si conviene mover BZ_TACTIL.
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
        c=await b.new_context(viewport={'width':1280,'height':720});g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000)
        await g.click('#lobstat');await until(g,'!!document.querySelector("#netlog .j-bzf")',4000)
        t=await g.text_content('#netlog .j-bzf');ok('faltan datos' in t,f'sin datos lo dice («{t[:60]}…»)')
        await g.click('#netlog [data-nl=x]')
        # 40 botones: la pantalla gana 32 (le «tocaban» 20)
        await g.evaluate('''(()=>{const B=__j.bzst.BZST;B.length=0;for(let i=0;i<40;i++){const me=[1,250],cel=[0,300];B.push({ts:Date.now(),p:i<32?[me,cel]:[cel,me]})}})()''')
        f=await g.evaluate('__j.bzst.bzFair()');ok(f['n']==40 and f['won']==32 and round(f['exp'])==20,f'cuenta bien ({f})')
        t=await g.evaluate('__j.bzst.bzFairTxt()');ok('gana de más' in t,'si la pantalla gana de más, lo avisa')
        # un botón de verdad pasa por NH.on.result
        n0=await g.evaluate('__j.bzst.BZST.length')
        await g.evaluate("__j.NH.on.result({kind:'ok',win:0,list:[{uid:'me',name:'Yo',team:0,rt:280},{uid:'zz',name:'Cel',team:1,rt:310}]})")
        d=await g.evaluate('__j.bzst.BZST.slice(-1)[0].p');ok(await g.evaluate('__j.bzst.BZST.length')==min(300,n0+1) and d==[[1,280],[0,310]],f'cada botón se guarda ({d})')
        # dic 2026: la tele manda sola esos botones al servidor propio, solo con números (sin nombres ni ids de jugadores)
        q=await g.evaluate('__j.bzst.BZQ.slice(-1)[0]');ok(q==[[1,280],[0,310]],f'el botón con pantalla y celular queda en la cola para mandarse ({q})')
        sent=[]
        async def rt(route):
            sent.append(json.loads(route.request.post_data or '{}'));await route.fulfill(status=200,content_type='application/json',body=json.dumps({'ok':1,'n':1}),headers={'access-control-allow-origin':'*'})
        await g.route('**/cuenta/bzst',rt)
        await g.evaluate("localStorage.setItem('cf-local','1')")
        await g.reload();await until(g,'__j.bzst&&__j.bzst.BZQ',10000)  # con cf-local no hace falta que se conecte: el envío lo contesta la ruta de arriba
        await g.evaluate('__j.bzst.bzqSend()');await g.wait_for_timeout(800)
        b0=sent[0] if sent else {}
        txt=json.dumps(b0)
        ok(bool(sent) and [[1,280],[0,310]] in b0.get('e',[]) and isinstance(b0.get('v'),int) and len(b0.get('d',''))==8,f'se manda al servidor ({txt[:120]})')
        ok('Yo' not in txt and 'Cel' not in txt and 'zz' not in txt and 'uid' not in txt,'lo que se manda no trae nombres ni ids de jugadores')
        ok(await g.evaluate('__j.bzst.BZQ.length')==0,'al confirmarlo el servidor, la cola se vacía')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
