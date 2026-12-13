import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entrada de quien juega desde la pantalla (v79): el jugador de «¿Juegas desde esta pantalla?» (uid 'me', con el perfil de
# este aparato) tiene su entrada con las mismas reglas que los celulares, pero espera a que la tele ya se vea y se oiga
# (antes le salía al abrir la página, a escondidas y sin sonido).
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u
BASE=os.environ.get('BASE','http://127.0.0.1:8790')
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
def prof(ce): return json.dumps({'wel':1,'coin':0,'c':{},'ach':{},'own':({'ce:'+ce:1} if ce else {}),'eq':({'ce':ce} if ce else {})})
REC='''window.__rec=[];window.__t0=performance.now();setInterval(()=>{try{const q=s=>document.querySelectorAll(s).length;
  __rec.push({t:Math.round(performance.now()),l:q('.ent-l'),full:q('.ent-full'),me:window.ENTQ?(ENTQ.st.me||''):'',
  done:((JSON.parse(localStorage.getItem('j-entd')||'null')||{u:[]}).u||[]).some(x=>x==='me'||String(x).indexOf('me|')===0)})}catch(e){}},60)'''
async def tele(b,ce,me=True,errs=None):
    g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page()
    g.on('pageerror',lambda e:errs.append('tele '+str(e)))
    init=f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);"+(f"localStorage.setItem('bt-prof',{json.dumps(prof(ce))});localStorage.setItem('bt-myav','\"ajolote\"');" if ce is not None else '')+ \
         ("localStorage.setItem('j-me',JSON.stringify({name:'Tere',team:0}));" if me else '')+"}"
    await g.add_init_script(init); await g.add_init_script(REC)
    await g.goto(BASE+'/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000)
    return g
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox']); errs=[]
        # ---- con su entrada común (confeti): no sale al abrir la página; sale cuando la tele ya se ve y se oye
        g=await tele(b,'ce_confeti',errs=errs); await g.wait_for_timeout(2200)
        r=await g.evaluate('__rec')
        ok(await g.evaluate("!!document.querySelector('#lteams li[data-uid=\"me\"]')"),'el jugador de la pantalla está en la sala')
        ok(not any(x['l'] or x['done'] for x in r),'al abrir la página todavía no sale (nadie la vería ni se oiría)')
        await g.dispatch_event('body','pointerdown'); await g.evaluate('__rec.length=0')
        await until(g,'__rec.some(x=>x.l>0)',4000)
        ok(True,'en cuanto la tele ya se oye, le sale su entrada')
        await until(g,'!document.querySelector(".ent-l")',4000); await g.wait_for_timeout(1500)
        r=await g.evaluate('__rec'); ok(r[-1]['done'],'y queda anotada (no se repite)')
        n=sum(1 for i in range(len(r)) if r[i]['l'] and (i==0 or not r[i-1]['l'])); ok(n==1,'sale una sola vez: %d'%n)   # (con la máquina ocupada puede empezar en la primera medición)
        # mismas reglas (v104): si se va y vuelve a entrar, le sale otra vez
        ok(await g.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('j-entd'));d.v.me=Date.now()-31000;localStorage.setItem('j-entd',JSON.stringify(d));return !__ent.entDone().u.some(x=>String(x).indexOf('me|')===0)})()"),'mismas reglas: si se va y vuelve a entrar, le sale otra vez')
        await g.context.close()
        # ---- de pantalla completa (kaiju): su tarjeta aparece al final, como la de los celulares
        g=await tele(b,'ce_kaiju',errs=errs); await g.wait_for_timeout(2600)
        ok(not await g.evaluate('__rec.some(x=>x.full)'),'pantalla completa: tampoco sale al abrir la página')
        await g.dispatch_event('body','pointerdown')
        await until(g,'!!document.querySelector(".ent-full")',4000)
        ok(await g.evaluate("ENTQ.st.me==='hide'||ENTQ.st.me==='play'"),'sale en grande y su tarjeta espera escondida hasta el final')
        await until(g,'!document.querySelector(".ent-l")&&!ENTQ.st.me',9000)
        ok(await g.evaluate("!!document.querySelector('#lteams li[data-uid=\"me\"]:not(.ent-hide)')"),'al terminar aparece en su lugar de la sala')
        await g.context.close()
        # ---- se anota a jugar desde la pantalla ya con la sala abierta: le sale al escoger equipo
        g=await tele(b,'ce_confeti',me=False,errs=errs); await g.dispatch_event('body','pointerdown'); await g.wait_for_timeout(2800)
        ok(not await g.evaluate('__rec.some(x=>x.l)'),'(nadie juega desde la pantalla: no sale nada)')
        await g.fill('#mename','Tere'); await g.click('#mebox [data-t="1"]')
        await until(g,'__rec.some(x=>x.l>0)',4000); ok(True,'al anotarse desde la pantalla, le sale su entrada')
        await g.context.close()
        # ---- sin perfil en este aparato (una tele): no hay entrada y no truena
        g=await tele(b,None,errs=errs); await g.dispatch_event('body','pointerdown'); await g.wait_for_timeout(3200)
        ok(not await g.evaluate('__rec.some(x=>x.l)'),'sin perfil en la tele: llega normal, sin entrada')
        await g.context.close()
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
