# IA para respuestas parecidas (v94): la tele le pregunta al servidor (/ia/juzgar) solo cuando lo que escribieron no sale igual.
# Aquí el servidor se imita: «alto» cuenta sola, «medio» decide el admin, «bajo» es ✕, y si no contesta sigue como siempre.
import os,sys,json,time
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
FAKE={'xoloitzcuintle':(0,'alto'),'felino':(1,'medio'),'zzqq':(-1,'bajo'),'sabueso':(0,'alto')}
# ojo: palabras que el comparador NO acepta solo (lomito, minino, perrito… ya son sinónimos en j_match.js y no llegan a la IA)
SEEN=[];TREQ={}
async def ia(route):
    rq=route.request
    if rq.method=='OPTIONS':
        return await route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'content-type'})
    b=json.loads(rq.post_data or '{}'); SEEN.append(b)
    if b.get('t','').lower()=='lento': TREQ['lento']=time.time(); await asyncio.sleep(12)
    i,s=FAKE.get(b.get('t','').lower(),(-1,'bajo'))
    await route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','content-type':'application/json'},body=json.dumps({'i':i,'s':s}))
async def answer(g,P,txt):
    W=None
    for k in range(60):
        for q in P:
            if await q.evaluate(OPEN): W=q; break
        if W: break
        await g.wait_for_timeout(250)
    if not W: raise SystemExit('NO PASÓ: nadie puede contestar')
    await W.click('#aski'); await W.keyboard.type(txt,delay=25); await W.keyboard.press('Enter')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        gc=await b.new_context(viewport={'width':1280,'height':720}); await gc.route('**/ia/juzgar',ia)
        g=await gc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]')
        ok(await g.evaluate('!document.querySelector(\'.j-cfg[data-k="ia"]\')&&__j.CFG.ia===1'),'la IA siempre está prendida (ya no hay opción en Ajustes)')
        await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; await pg.wait_for_timeout(300)
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        if await g.evaluate("!document.querySelector('#sndg').hidden"): await g.evaluate("document.querySelector('#sndgb').click()")
        await g.click('#lobok')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',30000)
        await hit(A); await B.wait_for_timeout(300); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1000)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],40-i*4,[]]})()")
        # 1) «alto»: cuenta sola
        await answer(g,[A],'xoloitzcuintle')
        await until(g,'__j.R.rev[0]',10000); ok(True,'«xoloitzcuintle»: la IA está segura → se destapa «Perro» sola')
        nt=await g.text_content('#note') or ''
        ok('Perro' in nt and '🤖' not in nt and 'IA' not in nt,'la tele avisa que contó, sin robot ni «IA»: '+nt)
        ok(len(SEEN)>=1 and set(SEEN[-1].keys())<={'q','t','a'} and 'Ana' not in json.dumps(SEEN[-1]) and 'Perro' in SEEN[-1]['a'][0],'a la IA solo le llega la pregunta, lo que escribieron y las respuestas (nada de nombres)')
        # 2) «medio»: decide el admin
        await g.wait_for_timeout(2500)
        await answer(g,[A],'felino')
        await until(g,"!!document.querySelector('#arbm')&&!document.querySelector('#arbm').hidden",10000)
        mv=await g.text_content('#arbmv')
        ok('duda' in mv and 'IA' not in mv and '🤖' not in mv,'«felino»: la IA no está segura → pregunta «¿Cuenta?» y decide el admin (sin robot): '+mv)
        await g.click('#arbm [data-arb="1"]'); await until(g,'__j.R.rev[1]',6000); ok(True,'el admin dijo que sí → «Gato»')
        # 3) una que ya salió: «ya salió»
        await g.wait_for_timeout(2500); x0=await g.evaluate('__j.R.x||0')
        await answer(g,[A],'sabueso')
        await until(g,f'(__j.R.x||0)>{x0}',10000); ok(True,'«sabueso» (ya había salido «Perro») cuenta como «ya salió» (✕)')
        # 4) «bajo»: ✕ normal
        await g.wait_for_timeout(2500); x0=await g.evaluate('__j.R.x||0')
        n0=len(SEEN)
        await answer(g,[A],'zzqq')
        await until(g,f'(__j.R.x||0)>{x0}||__j.R.phase==="steal"',12000); ok(True,'«zzqq»: la IA dice que no → ✕')
        # 5) la IA tarda: a los 4 s sigue como siempre
        await g.wait_for_timeout(2500)
        if await g.evaluate('__j.R.phase==="play"'): await answer(g,[A],'nada')
        await until(g,'__j.R.phase==="steal"||__j.R.phase==="done"',12000)
        if await g.evaluate('__j.R.phase==="steal"'):
            await until(B,OPEN,12000)
            await B.click('#aski'); await B.keyboard.type('lento',delay=25); await B.keyboard.press('Enter')
            await until(g,'__j.R.phase!=="steal"',20000); el=time.time()-TREQ.get('lento',time.time())
            # la IA de mentira tarda 12 s: si la tele la esperara, tardaría 12 s o más; a los 4 s debe seguir como siempre
            ok('lento' in TREQ and el<9,f'si la IA tarda, a los 4 s se sigue como siempre (desde la pregunta a la IA: {el:.1f} s; la IA tardaba 12 s)')
        print('preguntas a la IA:',len(SEEN))
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
