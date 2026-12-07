import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entrada «Atemporal» (el set del dueño): no hace fila. Si llega mientras otra entrada se está reproduciendo, todo se frena
# hasta congelarse y se pone gris, aparece él y el color y el tiempo regresan. Las animaciones de los demás se PAUSAN (no se
# cortan) y luego siguen exactamente en el mismo cuadro; la fila también se espera. Al arrancar la partida se quita todo.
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
def prof(ce,cre=0): return json.dumps({'wel':1,'coin':0,'c':{},'ach':{},'own':({'ce:'+ce:1} if ce and ce!='ce_creador' else {}),'eq':({'ce':ce} if ce else {}),**({'cre':1} if cre else {})})
REC='''window.__rec=[];window.__t0=performance.now();setInterval(()=>{const q=s=>document.querySelectorAll(s).length;
  __rec.push({t:Math.round(performance.now()-__t0),full:q('.ent-full'),room:q('.ent-room'),a:q('.ent-a'),frz:document.body.classList.contains('ent-frz')?1:0,rate:ENT.rate(),q:ENTQ.q.length,
    wait:q('#lteams li.ent-wait')})},40)'''
# tiempo de la animación de la pantalla completa (su fondo)
BIG='(()=>{const b=document.querySelector(".ent-full");const d=b&&b.firstElementChild;const a=d&&d.getAnimations&&d.getAnimations()[0];return a?[Math.round(a.currentTime),a.playState]:null})()'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        ok(await g.evaluate('ENT.tier("ce_creador")')==4,'la entrada del set del dueño es aparte (no hace fila)')
        P={}
        async def join(n,ce,cre=0):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(prof(ce,cre))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            P[n]=pg; return pg
        for n,ce,cre in [('Hugo','ce_kaiju',0),('Ana','ce_arcoiris',0),('Max','ce_creador',1)]: await join(n,ce,cre)
        await g.evaluate(REC)
        # ---- Hugo llega con su entrada de pantalla completa; Ana se forma; a la mitad llega Max
        await P['Hugo'].click('#pteams [data-t="1"]'); await until(g,'!!document.querySelector(".ent-full")',6000); await g.wait_for_timeout(250)
        await P['Ana'].click('#pteams [data-t="0"]'); await until(g,'ENTQ.q.length===1',5000)
        await g.wait_for_timeout(300); b0=await g.evaluate(BIG)
        # (dic 2026) cosas que se mueven en la pantalla y no son de las entradas: una animación de JS y una de CSS
        await g.evaluate("""()=>{const d=document.createElement('div');d.id='tmov';d.style.cssText='position:fixed;left:5px;bottom:5px;width:20px;height:20px;background:#f0f;z-index:5';document.body.appendChild(d);
          window.__tw=d.animate([{transform:'translateX(0)'},{transform:'translateX(300px)'}],{duration:4000,iterations:Infinity});
          const c=document.createElement('div');c.id='tcss';c.style.cssText='position:fixed;left:5px;bottom:40px;width:20px;height:20px;background:#0ff;z-index:5;animation:slide 4s linear infinite';document.body.appendChild(c)}""")
        await P['Max'].click('#pteams [data-t="0"]'); await until(g,'document.body.classList.contains("ent-frz")',5000)
        ok(await g.evaluate('ENTQ.q.length')==1 and not await g.evaluate('[...document.querySelectorAll("#lteams li.ent-wait")].some(l=>l.textContent.includes("Max"))'),'Max no se forma: entra luego luego')
        await until(g,'ENT.rate()===0',3000); f1=await g.evaluate(BIG); m1=await g.evaluate('[__tw.playState,Math.round(__tw.currentTime),document.getElementById("tcss").getAnimations().map(a=>a.playState+":"+Math.round(a.currentTime)).join()]')
        await g.evaluate("window.__tw2=document.getElementById('tmov').animate([{opacity:1},{opacity:.2}],{duration:900,iterations:Infinity})")
        await g.wait_for_timeout(600); f2=await g.evaluate(BIG); m2=await g.evaluate('[__tw.playState,Math.round(__tw.currentTime),document.getElementById("tcss").getAnimations().map(a=>a.playState+":"+Math.round(a.currentTime)).join()]')
        print('   lo demás que se movía:',m1,m2)
        ok(m1[0]=='paused' and m1[1]==m2[1] and m1[2]==m2[2] and 'paused' in m1[2],'lo que se movía en la pantalla (animaciones de JS y de CSS) también se detiene: %s'%m2)
        ok(await g.evaluate('__tw2.playState')=='paused','y lo que empieza a moverse mientras está congelado, también')
        print('   tarjeta grande de Hugo: antes',b0,'congelada',f1,f2)
        ok(f1 and f2 and f1[1]=='paused' and f1[0]==f2[0],'la entrada de Hugo se queda en pausa a media acción (no se corta): %s'%f1)
        ok(b0 and f1[0]>b0[0] and f1[0]<3600,'…en el mismo punto donde iba (iba en %s ms y se congeló en %s ms)'%(b0 and b0[0],f1[0]))
        ok(await g.evaluate('!!document.querySelector(".ent-full")'),'su pantalla completa sigue ahí (no se quitó)')
        # (dic 2026, «Mundo detenido») el gris es la esfera de oro (backdrop-filter) o, en ligero, la capa «saturación»
        gr=await g.evaluate('[...document.querySelectorAll(".ent-a")].some(d=>getComputedStyle(d).mixBlendMode==="saturation"||[...d.querySelectorAll("i")].some(i=>/grayscale/.test(getComputedStyle(i).backdropFilter||getComputedStyle(i).webkitBackdropFilter||"")))')
        ok(gr,'todo se pone gris')
        ok(await g.evaluate('[...document.querySelectorAll("#lteams li.ent-hide")].some(l=>l.textContent.includes("Max"))') and not await g.evaluate('[...document.querySelectorAll(".ent-a")].some(d=>/Max/.test(d.textContent))'),'y mientras está detenido NO se ve a Max (su lugar sigue vacío)')
        await g.screenshot(path='atm_congela.png')
        await until(g,'!document.body.classList.contains("ent-frz")&&ENT.rate()===1',4000)
        f3=await g.evaluate(BIG); await g.wait_for_timeout(250); f4=await g.evaluate(BIG); m3=await g.evaluate('[__tw.playState,Math.round(__tw.currentTime),document.getElementById("tcss").getAnimations().map(a=>a.playState+":"+Math.round(a.currentTime)).join()]')
        ok(m3[0]=='running' and m2[1]<m3[1]<m2[1]+1600,'y luego sigue donde se quedó (%s → %s ms)'%(m2[1],m3[1]))
        ok(await g.evaluate('__tw2.playState')=='running','lo que empezó congelado también arranca')
        ok(f3 and f4 and f4[1]=='running' and f4[0]>f3[0]>=f2[0],'después sigue exactamente desde donde se quedó: %s → %s → %s'%(f2[0],f3[0],f4[0]))
        await until(g,'!document.querySelector(".ent-a")',3000)
        ok(not await g.evaluate('document.querySelector("#lteams li.ent-hide")&&[...document.querySelectorAll("#lteams li.ent-hide")].some(l=>l.textContent.includes("Max"))'),'su tarjeta de la sala ya se ve')
        await until(g,'!ENTQ.busy&&!ENTQ.q.length&&!document.querySelector(".ent-l")',15000); await g.wait_for_timeout(200)
        r=await g.evaluate('__rec')
        fz=[x['t'] for x in r if x['frz']]; full=[x['t'] for x in r if x['full']]; room=[x['t'] for x in r if x['room']]
        dfz=(max(fz)-min(fz)) if fz else 0; dfull=(max(full)-min(full)) if full else 0
        print('   congelado %d ms · pantalla completa de Hugo %d ms · la de Ana empezó %s ms después'%(dfz,dfull,room and full and room[0]-max(full)))
        ok(500<=dfz<=1500,'el tiempo se queda detenido ~0.8 s (%d ms congelado)'%dfz)
        ok(dfull>=3600+dfz*.5,'la de Hugo duró lo suyo más lo que estuvo congelada (%d ms)'%dfull)
        ok(room and full and room[0]>max(full)+350,'la que esperaba en la fila (Ana) salió después, con su medio segundo')
        ok(all(x['q']>=1 for x in r if x['frz']),'mientras, la fila se esperó')
        # ---- si arrancan la partida a media congelada, se quita todo
        await g.evaluate('(()=>{const p=__ent.nhPlayers().find(p=>p.name==="Ana");__ent.entArrive(p,"ce_arcoiris",2)})()'); await g.wait_for_timeout(500)
        await g.evaluate('(()=>{const p=__ent.nhPlayers().find(p=>p.name==="Max");__ent.entArrive(p,"ce_creador",4)})()'); await until(g,'ENT.rate()===0',3000)
        await g.click('#lobok'); await g.wait_for_timeout(250)
        ok(await g.evaluate('!document.querySelector(".ent-a,.ent-l")&&!document.body.classList.contains("ent-frz")&&ENT.rate()===1'),'al arrancar la partida a media entrada se quita todo y el tiempo vuelve a la normalidad')
        # ---- modo ligero: solo el gris y aparecer
        await g.evaluate('document.documentElement.classList.add("lite")')
        t=await g.evaluate('''(async()=>{const li=document.querySelector("#lteams li[data-uid]")||document.body;const t0=performance.now();const pr=ENT.fx("ce_creador",li,{p:{n:"Max"}});
          /* lo más gris que llega (antes se medía a los 230 ms justos y con la máquina ocupada todavía iba entrando) */
          let op=0,hand=false,done=false;pr.then(()=>done=true);
          while(!done&&performance.now()-t0<2500){await new Promise(r=>setTimeout(r,25));const g=[...document.querySelectorAll(".ent-a")].find(d=>getComputedStyle(d).mixBlendMode==="saturation");if(g)op=Math.max(op,+getComputedStyle(g).opacity);hand=hand||!!document.querySelector(".ent-a i")}
          await pr;return [performance.now()-t0,op,hand]})()''')
        print("   ligero",t);ok(t[1]==1 and not t[2] and t[0]<1800,'modo ligero: solo un gris que entra y sale, sin esfera, y aparece (%d ms)'%t[0])
        await g.evaluate('document.documentElement.classList.remove("lite")')
        # ---- en la tienda/vestidor del celular: muestra chiquita, sin congelar nada
        A=P['Max']; await A.evaluate('document.querySelector("#unl")&&(document.querySelector("#unl").hidden=true)')
        t=await A.evaluate('(async()=>{const el=document.querySelector("#me")||document.body;const pr=ENT.fx("ce_creador",el,{prev:1});const c=!!document.querySelector(".ent-c"),f=document.body.classList.contains("ent-frz");await pr;return [c,f]})()')
        ok(t[0] and not t[1],'muestra de la tienda: chiquita, dentro de su caja y sin congelar el celular')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
