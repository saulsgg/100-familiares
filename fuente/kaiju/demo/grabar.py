"""Graba la demo de los efectos de Lava en cámara lenta (ver LEEME.txt, paso 7): la entrada con marco y los poderes
(robo grande de verdad en una partida, ganar sin que les roben y el MVP dentro del final nuevo), más su versión ligera.
Necesita fuente/pruebas/servidores.sh."""
import os,sys,asyncio,json,time
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until as _u,hit
OUT=os.environ.get('DEMO','/tmp/kaiju_demo')+'/v2'   # fuera del repo
os.makedirs(OUT,exist_ok=True)
K=float(os.environ.get('K','0.2'))   # cámara lenta durante los efectos
RM=os.environ.get('RAPIDA','')   # demo rápida: '1' = entrada y MVP; '2' = entrada y robo grande (con la regla nueva);
#   '3' = entrada, «Atemporal» a media entrada de Lava (todo se detiene) y robo grande con su letrero y las letras
RAPIDA=RM=='1'
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: print('NO LLEGÓ',e)
PROF={'Ana':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{}},
      'Caro':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{}},
      'Max':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{'ce':'ce_creador'},'cre':1},
      'Beto':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'tp':{'2026-11':1},'eq':{'a':'au_kaiju','ce':'ce_kaiju','bu':'bu_kaiju','w':'kaiju'}}}   # el set (y sus poderes) se los da tpFix
AVS={'Ana':'ajolote','Caro':'jaguar','Beto':'lava','Max':'zorro'}
HOOK="""(()=>{const O=window.AudioContext;if(O){const W=function(a){const c=a?new O(a):new O();window.__ac=c;return c};W.prototype=O.prototype;window.AudioContext=W;window.webkitAudioContext=W}
 const pn=performance.now.bind(performance),dn=Date.now,st=window.setTimeout.bind(window),si=window.setInterval.bind(window),raf=window.requestAnimationFrame.bind(window);
 const T={K:1,r0:pn(),v0:pn(),dr0:dn(),dv0:dn()};window.__realNow=dn;
 const vnow=()=>T.v0+(pn()-T.r0)*T.K;performance.now=vnow;Date.now=()=>T.dv0+(dn()-T.dr0)*T.K;
 window.setTimeout=function(f,ms){const a=[].slice.call(arguments,2);return st(function(){if(typeof f==='function')f.apply(this,a)},Math.max(0,+ms||0)/T.K)};
 window.setInterval=function(f,ms){const a=[].slice.call(arguments,2);return si(function(){if(typeof f==='function')f.apply(this,a)},Math.max(1,+ms||0)/T.K)};
 window.requestAnimationFrame=cb=>raf(()=>cb(vnow()));
 window.__setK=k=>{const v=vnow(),d=T.dv0+(dn()-T.dr0)*T.K;T.v0=v;T.r0=pn();T.dv0=d;T.dr0=dn();T.K=k;return[dn(),d]};})()"""
LOG="""(()=>{window.__ksl=[];const K=__j.efx.snd;Object.keys(K).forEach(n=>{const f=K[n];K[n]=function(t,a){try{__ksl.push([n,Date.now()+(t-__ac.currentTime)*1000,a==null?null:a])}catch(e){}return f.apply(this,arguments)}})})()"""
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
LIST="(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[46,30,26,8,5,4,2,1][i],[]]})()"
# el robo grande solo cuenta si quien roba iba perdiendo y queda arriba: los Dorados van 40 a 120 (el robo de 102 o más les da la vuelta)
SC="(()=>{__j.G.sc=[120,40];[0,1].forEach(t=>{const e=document.querySelector('#ts'+t);e.dataset.v=__j.G.sc[t];e.textContent=__j.G.sc[t]})})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        ctx=await b.new_context(viewport={'width':1920,'height':1080},record_video_dir=OUT,record_video_size={'width':1920,'height':1080})
        g=await ctx.new_page(); T0=time.time(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        cdp=await ctx.new_cdp_session(g); await cdp.send('Animation.enable')
        await g.add_init_script("localStorage.setItem('j-robo2',JSON.stringify([0,0,0,0,0,0,0,0,0,0]));localStorage.setItem('lite','off');localStorage.setItem('j-e2','0')")
        await g.add_init_script(HOOK)
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        await g.evaluate(LOG)
        cal=await g.evaluate("""()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:9999;background:#ff00ff';document.body.appendChild(d);const t=__realNow();setTimeout(()=>d.remove(),400);return t}""")
        await g.wait_for_timeout(600)
        MK=[]   # cambios de velocidad: [tiempo real, tiempo del juego, K]
        async def slow(k):
            await cdp.send('Animation.setPlaybackRate',{'playbackRate':k})
            r=await g.evaluate(f'__setK({k})'); MK.append([r[0],r[1],k])
        async def cap(t,zoom=False):   # zoom: el letrero dentro del acercamiento de la entrada (armar.py recorta 960×540 desde 780,190)
            return await g.evaluate("""([t,z])=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:999;background:rgba(0,0,0,.75);color:#fff;font:700 34px Rubik,sans-serif;padding:10px 26px;border-radius:14px;pointer-events:none;white-space:nowrap';document.body.appendChild(d)}d.textContent=t;d.style.display=t?'block':'none';d.style.left=z?'1260px':'50%';d.style.top=z?'200px':'14px';d.style.fontSize=z?'22px':'34px';return [__realNow(),Date.now()]}""",[t,zoom])
        P={}
        for n,t in [('Ana',0),('Caro',0),('Beto',None)]+([('Max',None)] if RM=='3' else []):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('bt-myav',{json.dumps(json.dumps(AVS[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            if t is not None: await pg.click(f'#pteams [data-t="{t}"]')
            P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(2500)
        M={}
        W=lambda ms: g.wait_for_timeout(int(ms/K))
        # ---- 1. la entrada con marco (en cámara lenta) y la ligera
        M['a0']=await cap('Entrada de Lava (1.er lugar)',True); await g.wait_for_timeout(1300)
        await slow(K)
        await P['Beto'].click('#pteams [data-t="1"]')
        await until(g,'!!document.querySelector(".ent-full")',8000/K)
        await until(g,'!document.querySelector(".ent-l")',14000/K); await W(700)
        await slow(1)
        await cap('Modo ligero (teles viejas): entrada',True); await g.wait_for_timeout(900)
        await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Beto"));ENT.fx("ce_kaiju",li,{lite:true,p:{n:"Beto"}})})()')
        await g.wait_for_timeout(2500)
        M['a1']=await cap('')
        if RM=='3':   # ---- «Atemporal» llega a media entrada de Lava: todo se detiene y luego sigue donde se quedó
            M['f0']=await cap('«Atemporal» llega a media entrada de Lava',True); await g.wait_for_timeout(1300)
            await slow(K)
            await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Beto"));ENT.fx("ce_kaiju",li,{room:document.querySelector("#lobby .j-lin"),p:{n:"Beto"}})})()')
            await W(1500); await P['Max'].click('#pteams [data-t="1"]')
            await until(g,'document.body.classList.contains("ent-frz")',6000/K)
            await until(g,'!document.querySelector(".ent-a")&&!document.querySelector(".ent-l")',16000/K); await W(600)
            await slow(1); M['f1']=await cap('')
        # ---- 2. a jugar (esto no sale en el video): Ana y Caro destapan dos, fallan tres y Beto se roba los puntos
        await g.evaluate("document.querySelector('#lobok').click()"); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',25000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',15000); await g.wait_for_timeout(1500); await g.evaluate(LIST); await g.evaluate(SC)
        for ans in ['Perro','Gato']:
            who=None
            for _ in range(100):
                for n in ('Ana','Caro'):
                    if await P[n].evaluate(OPEN): who=P[n];break
                if who: break
                await g.wait_for_timeout(200)
            await who.click('#aski'); await who.keyboard.type(ans,delay=30); await who.keyboard.press('Enter'); await g.wait_for_timeout(3200)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000); await g.wait_for_timeout(400); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1300)
        await until(g,'__j.R.phase==="steal"',12000)
        await g.evaluate("window.__ckp=setInterval(()=>{try{ckPause()}catch(e){}},100)")
        await until(P['Beto'],OPEN,20000); await P['Beto'].click('#aski'); await P['Beto'].keyboard.type('Pájaro',delay=30)
        if RAPIDA:
            await P['Beto'].keyboard.press('Enter'); await g.wait_for_timeout(5000)
        # ---- 3. el robo grande de verdad (cámara lenta)
        if not RAPIDA:
          M['b0']=await cap('Robo grande de Lava: letras de lava, fichas que se derriten y letrero de roca' if RM=='3' else 'Robo grande de Lava: los Dorados iban perdiendo 40 a 120 y con el robo quedan arriba'); await g.wait_for_timeout(1000)
          await slow(K); await P['Beto'].keyboard.press('Enter')
          await until(g,'!!__j.R.bigSteal',8000/K); await W(5200)
          await slow(1)
          await cap('Modo ligero: robo grande'); await g.wait_for_timeout(700)
          await g.evaluate("void __j.fxp.lava.st({t:1,lite:true})"); await g.wait_for_timeout(2000)
          if RM in('2','3'):
            M['b1']=await cap('')
            json.dump({'T0':T0,'cal':cal,'M':M,'MK':MK,'K':K,'snd':[]},open(OUT+'/tl.json','w')); print('errores',errs)
            await ctx.close(); await b.close(); return
          await cap('Poder «Ganar sin que les roben» de Lava: Lluvia de brasas'); await g.wait_for_timeout(1000)
          await slow(K); await g.evaluate("void __j.fxp.lava.cl({t:1})"); await W(3100); await slow(1)
          await cap('Modo ligero: ganar sin que les roben'); await g.wait_for_timeout(700)
          await g.evaluate("void __j.fxp.lava.cl({t:1,lite:true})"); await g.wait_for_timeout(1600)
          M['b1']=await cap('')
        # ---- 4. el final: Beto queda MVP y sale su aliento de lava (cámara lenta)
        await g.evaluate("localStorage.setItem('j-e2','1')"); await g.wait_for_timeout(2500)
        # (la cámara lenta empieza antes: si se pone a media animación, Chrome congela las que ya iban)
        await slow(K); await g.click('#ctl [data-a=end]')
        await until(g,'__j.show.on',15000/K); M['c0']=await cap('Poder «MVP» de Lava: Aliento de lava')
        await until(g,'!!document.querySelector(".pw-lava")',12000/K); await W(5400); await slow(1)
        await cap('Modo ligero: MVP'); await g.wait_for_timeout(150)   # (el final ya pasó a los momentos: sale sobre la foto de Beto)
        await g.evaluate("(()=>{const e=document.querySelector('#shw .fx-mvl')||document.querySelector('#shw .sh-av');if(!e)return;e.classList.remove('fx-mvl');__j.fxp.lava.mv({el:e.closest('.sh-pl')||e.parentNode,t:1,lite:true})})()"); await g.wait_for_timeout(2500)
        M['c1']=await cap('')
        ksl=await g.evaluate('__ksl')
        json.dump({'T0':T0,'cal':cal,'M':M,'MK':MK,'K':K,'snd':ksl},open(OUT+'/tl.json','w'))
        print('sonidos',len(ksl),'errores',errs)
        await ctx.close(); await b.close()
asyncio.run(main())
