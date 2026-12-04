import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entradas en la sala de espera (v75; antes celebraciones del botón): común a épica y legendarias a la vez; míticas y de
# pantalla completa en fila (medio segundo entre cada una; las que esperan brillan con «entrando…» sin decir cuál traen; con
# más de 2 esperando, versión corta). Al arrancar la partida se saltan. Solo en la primera partida de la noche.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
def prof(ce): return json.dumps({'wel':1,'coin':0,'c':{},'ach':{},'own':({'ce:'+ce:1} if ce else {}),'eq':({'ce':ce} if ce else {})})
REC='''window.__rec=[];window.__t0=performance.now();setInterval(()=>{const q=s=>document.querySelectorAll(s).length;
  __rec.push({t:Math.round(performance.now()-__t0),c:q('.ent-c'),room:q('.ent-room'),full:q('.ent-full'),wait:q('#lteams li.ent-wait'),hide:q('#lteams li.ent-hide'),
  short:ENTQ.q.filter(x=>x.short).length,q:ENTQ.q.length})},40)'''
NAMES={'confeti':'Confeti','corona':'Corona','arcoiris':'Arco','kaiju':'Kaiju'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        await g.evaluate(REC)
        P={}
        async def join(n,ce,team=None):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(prof(ce))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            if team is not None: await pg.click(f'#pteams [data-t="{team}"]')
            P[n]=pg; return pg
        # ---- común (confeti): dentro de su tarjeta, sin fila
        await until(g,'__ent.entTvReady()',6000)   # (dic 2026) ninguna sale hasta que la tele lleva 2.5 s abierta y se ve
        await join('Ana','ce_confeti',0); await g.wait_for_timeout(500)
        r=await g.evaluate('__rec.slice(-30)'); ok(any(x['c']>0 for x in r) and not any(x['wait'] for x in r),'común: sale de una vez dentro de su tarjeta, sin fila')
        await g.wait_for_timeout(1200); ok(await g.evaluate('document.querySelectorAll(".ent-l").length')==0,'y se quita sola (~1 s)')
        # ---- sin entrada: llega normal
        await join('Gus','',1); await g.wait_for_timeout(1200)
        ok(not any(x['c'] or x['room'] or x['full'] for x in await g.evaluate('__rec.slice(-25)')),'sin entrada: llega normal')
        # ---- legendaria (corona): se sale un poco de la tarjeta
        await join('Beto','ce_corona',1); await g.wait_for_timeout(300)
        ok(await g.evaluate('!!document.querySelector(".ent-c.out")'),'legendaria: se sale un poco de su tarjeta')
        await g.wait_for_timeout(1500)
        # ---- fila: 3 míticas y 1 de pantalla completa que llegan casi al mismo tiempo
        for n,ce in [('Caro','ce_arcoiris'),('Dani','ce_arcoiris'),('Eli','ce_kaiju'),('Fer','ce_arcoiris')]: await join(n,ce)
        await g.evaluate('__rec.length=0;window.__t0=performance.now()')
        for n,t in [('Caro',0),('Dani',1),('Eli',0),('Fer',1)]:
            await P[n].click(f'#pteams [data-t="{t}"]'); await g.wait_for_timeout(60)
        await until(g,'document.querySelectorAll("#lteams li.ent-wait").length>=2',4000)
        w=await g.evaluate('(()=>{const li=document.querySelector("#lteams li.ent-wait");return [getComputedStyle(li,"::after").content,li.textContent]})()')
        ok('entrando' in w[0],'las que esperan dicen «entrando…»: '+w[0])
        ok(not any(x in w[1] for x in ['Arco','arco','Kaiju','kaiju','Confeti','Corona']),'y no dicen qué entrada traen: '+w[1].strip()[:60])
        await g.screenshot(path='ent_fila.png')
        await until(g,'!ENTQ.busy&&!ENTQ.q.length&&!document.querySelector(".ent-l")',30000); await g.wait_for_timeout(300)
        r=await g.evaluate('__rec')
        ok(max(x['room']+x['full'] for x in r)==1,'de la fila sale una a la vez')
        ok(max(x['wait'] for x in r)>=3,'mientras, las demás brillan esperando (%d)'%max(x['wait'] for x in r))
        ok(max(x['short'] for x in r)>=3,'con más de 2 esperando van en versión corta')
        ok(any(x['full'] and not x['hide'] for x in r),'la de Lava sale en su propia fila (dic 2026: su borde se vuelve roca, la tarjeta se ve desde el principio)')
        # tramos de cada entrada de la fila y la pausa entre ellas
        segs=[];cur=None
        for x in r:
            on=x['room']+x['full']>0
            if on and cur is None: cur=x['t']
            if not on and cur is not None: segs.append((cur,x['t'])); cur=None
        gaps=[segs[i+1][0]-segs[i][1] for i in range(len(segs)-1)]
        ok(len(segs)==4,'salieron las 4 de la fila: %d'%len(segs))
        ok(all(380<=gp<=900 for gp in gaps),'medio segundo entre cada una: %s ms'%gaps)
        # la primera arranca antes de que la fila crezca: sale completa (la mítica «Arcoíris» dura 2.2 s desde la v83);
        # las que esperaban (más de 2 en fila) van en versión corta
        ok(bool(segs) and segs[0][1]-segs[0][0]<=2600 and all(e-s<=2200 for s,e in segs[1:]),'la primera completa y las que esperaban, cortas (≤2 s cada una): %s'%[e-s for s,e in segs])
        d=await g.evaluate('(JSON.parse(localStorage.getItem("j-entd"))||{u:[]}).u.length'); ok(d==6,'se anota a quién ya se le hizo (no se repite si se desconecta): %d'%d)
        # ---- la de pantalla completa en grande (kaiju, plantilla)
        await g.evaluate('ENTQ.st={}'); await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Eli"));ENT.fx("ce_kaiju",li,{p:{n:"Eli",t:"",av:"ajolote"}})})()')
        await g.wait_for_timeout(1500); ok(await g.evaluate('!!document.querySelector(".ent-full")&&!document.querySelector(".ent-big")&&!/LLEG/.test(document.querySelector(".ent-full").textContent)'),'pantalla completa: sin anuncio ni cuadro aparte (pidió el dueño)')
        await g.screenshot(path='ent_full.png'); await until(g,'!document.querySelector(".ent-l")',5000)
        # ---- mítica en grande
        await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Caro"));ENT.fx("ce_arcoiris",li,{})})()'); await g.wait_for_timeout(900); await g.screenshot(path='ent_mit.png')
        await until(g,'!document.querySelector(".ent-l")',5000)
        # ---- la sala ya no se rehace con cada ping: la tarjeta es la misma
        await g.evaluate('window.__li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Ana"))'); await g.wait_for_timeout(2500)
        ok(await g.evaluate('document.body.contains(__li)'),'la tarjeta de la sala sigue siendo la misma después de varios pings')
        # ---- si arrancan la partida, se saltan las que falten
        await g.evaluate('(()=>{const L=__ent.nhPlayers().filter(p=>["Caro","Dani","Fer"].includes(p.name));L.forEach(p=>__ent.entArrive(p,"ce_arcoiris",2))})()')
        await g.wait_for_timeout(300); ok(await g.evaluate('ENTQ.q.length')>=1,'(hay entradas en fila)')
        await g.click('#lobok'); await g.wait_for_timeout(200)
        ok(await g.evaluate('!ENTQ.q.length&&!document.querySelector(".ent-l")&&!Object.keys(ENTQ.st).length'),'al arrancar la partida se saltan las que faltaban')
        uids=await g.evaluate('__ent.nhPlayers().filter(p=>p.team>=0).map(p=>p.uid)')
        rr=await g.evaluate('JSON.parse(localStorage.getItem("j-entr")||"null")'); ok(rr and sorted(rr['u'])==sorted(uids),'se anota quiénes jugaron esta partida')
        # ---- cuándo hay entrada: primera partida de la noche
        u0=uids[0]
        ok(not await g.evaluate(f'__ent.entOk({{uid:{json.dumps(u0)}}})'),'«Jugar otra vez» con la misma gente: no hay')
        ok(await g.evaluate('__ent.entOk({uid:"alguien-nuevo"})'),'si no estuvo en la anterior: sí hay')
        await g.evaluate('(()=>{const r=JSON.parse(localStorage.getItem("j-entr"));r.at-=3*3600e3+60e3;localStorage.setItem("j-entr",JSON.stringify(r))})()')
        ok(await g.evaluate(f'__ent.entOk({{uid:{json.dumps(u0)}}})'),'más de 3 horas después: sí hay')
        await g.evaluate('(()=>{const r=JSON.parse(localStorage.getItem("j-entr"));r.at=Date.now();r.c="OTRA";localStorage.setItem("j-entr",JSON.stringify(r))})()')
        ok(await g.evaluate(f'__ent.entOk({{uid:{json.dumps(u0)}}})'),'primera partida de otra sala: sí hay')
        ok(await g.evaluate('__ent.entLive()'),'con la partida en curso no se revisan entradas (nunca durante el juego)')
        # ---- ya no hay celebración al ganar el botón
        await g.evaluate('__j.G.ri=2')
        for q in [P['Ana'],P['Beto']]: await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(150); await hit(P['Beto'])
        await until(g,'!!document.querySelector("#bzc .hr")',8000); await g.wait_for_timeout(2500)
        ok(not await g.evaluate('!!document.querySelector(".celeb,.ent-l")'),'al ganar el botón ya no sale celebración en la tele')
        ok(not await P['Ana'].evaluate('!!document.querySelector(".celeb,.ent-l")'),'ni en el celular')
        # ---- modo ligero: versión sencilla
        await g.evaluate('document.documentElement.classList.add("lite")')
        t=await g.evaluate('(async()=>{const t0=performance.now();const el=document.querySelector("#ts0")||document.body;const pr=ENT.fx("ce_arcoiris",el,{});const svg=!!document.querySelector(".ent-l svg");await pr;return [performance.now()-t0,svg]})()')
        ok(t[0]<1500 and not t[1],'modo ligero: mítica sencilla y más corta (%d ms)'%t[0])
        # ---- en la tienda del celular se ve una muestra chiquita
        A=P['Ana']; await A.evaluate('document.querySelector("#unl")&&(document.querySelector("#unl").hidden=true)')
        t=await A.evaluate('(async()=>{const el=document.querySelector("#me")||document.body;const pr=ENT.fx("ce_kaiju",el,{prev:1});const f=!!document.querySelector(".ent-full"),c=!!document.querySelector(".ent-c");await pr;return [f,c]})()')
        ok(t[1] and not t[0],'muestra de la tienda: chiquita, dentro de su caja')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
