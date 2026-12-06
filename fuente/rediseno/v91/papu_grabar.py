# Graba el video del set «Papupistan» (con fuente/pruebas/servidores.sh corriendo): primero la tele (entrada, carrera,
# letras y el robo grande en cámara lenta, y sus versiones para teles viejas) y luego el celular (misiones en «Hoy» y la
# vista previa de cada pieza). Salen fuente/rediseno/v91/papu_tele.mp4 y papu_cel.mp4 (OUT= carpeta de trabajo).
import asyncio,sys,os,json,glob,shutil,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until,hit
W=os.path.join(os.environ.get('OUT','/tmp'),'papu_vid');shutil.rmtree(W,ignore_errors=True);os.makedirs(W+'/tv');os.makedirs(W+'/cel')
URL='http://127.0.0.1:8790/'
SET={'bu:bu_papu':1,'ti:ti_papu':1,'fo:fo_papu':1,'hz:papu':1,'ce:ce_papu':1,'au:au_papu':1,'pw:papu_st':1,'wr:glitch':1}
EQ={'a':'au_papu','t':'ti_papu','w':'glitch','fo':'fo_papu','bu':'bu_papu','h':'papu','ce':'ce_papu','pw':{'st':'papu_st'}}
HIDE='.unl,.lite-note,.toast{display:none!important}'
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
LIST="(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[95,8,6,5,3,2,1,1][i],[]]})()"
CAP="""([t,fs,bt])=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';document.body.appendChild(d)}
  d.style.cssText=`position:fixed;left:50%;${bt?'bottom:14px':'top:10px'};transform:translateX(-50%);z-index:2147483647;background:rgba(6,20,12,.82);color:#effff4;font:700 ${fs}px Rubik,system-ui,sans-serif;padding:6px 16px;border-radius:12px;border:2px solid #3dff8a;box-shadow:0 0 14px rgba(61,255,138,.6);max-width:92vw;text-align:center;pointer-events:none`;
  d.textContent=t;d.hidden=!t}"""
RACE='''(()=>{const d=document.createElement("div");d.id="kra";d.style.cssText="position:fixed;left:3%;top:30%;width:94%;z-index:2147483646;background:#1a0b24;border:3px solid #3dff8a;border-radius:18px;padding:16px;box-shadow:0 0 40px rgba(61,255,138,.45);--hw:150px";document.body.appendChild(d);
  const L=[{name:"Ana",team:0,rt:1300,uid:"a"},{name:"Beto",team:1,rt:1750,hz:"papu",uid:"b"}],go=()=>{if(!d.isConnected)return;d.innerHTML=raceHTML(L,["ajolote","venado"],["#1fd1c1","#ffb627"],"b");const h=d.querySelector(".hr");h.style.zoom=2.2;raceRun(d,L,true);setTimeout(go,3700)};go()})()'''
ZAV='''(()=>{const li=%s,v=li.querySelector(".j-pav")||li.querySelector("svg"),L=document.querySelector("#lobby")||li.parentElement;L.style.transition="none";L.style.transform="";void L.offsetWidth;const a=L.getBoundingClientRect(),r=v.getBoundingClientRect();L.style.transformOrigin=(r.left+r.width/2-a.left)+"px "+(r.top+r.height/2-a.top)+"px";L.style.transform="scale(5)"})()'''
ZOUT='(()=>{const L=document.querySelector("#lobby");L.style.transition="none";L.style.transform="";void L.offsetWidth})()'
# el aura en grande (en la sala, en chiquito, se recorta al círculo): su animalito grande y en chiquito, sin recorte
BIG='''(()=>{const li=%s,v=li.querySelector(".j-pav"),d=document.createElement("div");d.id="kau";
 d.style.cssText="position:fixed;inset:0;z-index:2147483646;background:radial-gradient(circle,#2a1238,#12061a 70%%);display:flex;align-items:center;justify-content:center;gap:12vw";
 const c=v.cloneNode(true),c2=v.cloneNode(true);c.style.cssText+=";width:40vh;height:40vh;flex:none;margin:0";c2.style.cssText+=";width:12vh;height:12vh;flex:none;margin:0";d.appendChild(c);d.appendChild(c2);
 const st=document.createElement("style");st.textContent="#kau .auv::before,#kau .auv::after{clip-path:none!important}";d.appendChild(st);document.body.appendChild(d)})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        # ======================= LA TELE =======================
        t0=time.time()
        tv=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=W+'/tv',record_video_size={'width':1280,'height':720})
        g=await tv.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('lite','off');localStorage.setItem('j-robo2',JSON.stringify([0,0,0,0,0,0,0,0,0,0]))")
        await g.goto(URL+'juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);await g.evaluate('__j.CFG.flash=0');link=await g.text_content('#qrlink')
        await g.add_style_tag(content=HIDE);await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-cfg[data-k="secs"] [data-v="30"]');await g.click('.j-cfg[data-k="rounds"] [data-v="3"]');await g.click('.j-tabs [data-tab="eq"]')
        await until(g,'__ent.entTvReady()',8000)
        cap=lambda t,fs=40:g.evaluate(CAP,[t,fs])
        P={}
        async def join(n,pf,team):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{team}"]');P[n]=pg;return pg
        await join('Ana',{'wel':1,'coin':0,'comp':{'r1':1},'c':{'games':4},'ach':{},'own':{},'eq':{}},0);await g.wait_for_timeout(1500)
        tA=time.time()-t0
        await cap('🟢 Set «Papupistan» · Entrada «Modo Papupistan»');await g.wait_for_timeout(800)
        await join('Beto',{'wel':1,'coin':0,'comp':{'r1':1},'c':{'games':9},'ach':{},'own':SET,'eq':EQ},1)
        await until(g,'ENTQ.busy',8000);await until(g,'!ENTQ.busy',10000);await g.wait_for_timeout(1500)
        LI='[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Beto"))'
        await cap('La misma entrada, en cámara lenta');await g.wait_for_timeout(600)
        await g.evaluate('ENT.speed(.35)');await g.evaluate(f'ENT.fx("ce_papu",{LI},{{p:{{n:"Beto"}}}})');await g.evaluate('ENT.speed(1)');await g.wait_for_timeout(500)   # ENT.fx espera a que termine
        await cap('Teles viejas y modo ligero: versión sencilla');await g.wait_for_timeout(500)
        await g.evaluate(f'ENT.fx("ce_papu",{LI},{{lite:true,p:{{n:"Beto"}}}})');await g.wait_for_timeout(500)
        await cap('En la sala: su aura «Implante de neón» y su título «Edgerunner»')
        await g.evaluate(f'(()=>{{const li={LI},L=document.querySelector("#lobby")||li.parentElement,a=L.getBoundingClientRect(),r=li.getBoundingClientRect();L.style.transition="transform .7s ease";L.style.transformOrigin=(r.left+r.width/2-a.left)+"px "+(r.top+r.height/2-a.top)+"px";L.style.transform="scale(2.4)"}})()')
        await g.wait_for_timeout(3000);await cap('El aura de cerca: delgadita, y cada tanto da un tirón y deja sus ecos')
        await g.evaluate('(()=>{const L=document.querySelector("#lobby");if(L){L.style.transition="";L.style.transform=""}})()')
        await g.evaluate(BIG%LI);await g.wait_for_timeout(7000);await g.evaluate('document.getElementById("kau").remove()');await g.wait_for_timeout(300)
        await cap('Su caballo «Corcel cromado»: 8 ecos, cada uno en otro paso del galope');await g.evaluate(RACE);await g.wait_for_timeout(7400);await g.evaluate('document.getElementById("kra").remove()')
        # a jugar
        await g.set_viewport_size({'width':1920,'height':1080});cap=lambda t,fs=40:g.evaluate(CAP,[t,fs,1])   # la partida, en tamaño de tele (letrero abajo: arriba va el marcador)
        await cap('')
        await g.evaluate("document.querySelector('#lobok').click()");await g.evaluate('__j.G.ri=2')
        for pg in P.values(): await until(pg,'__bt.P.phase==="go"',25000)
        A,B=P['Ana'],P['Beto']
        await hit(A);await B.wait_for_timeout(180);await hit(B)
        await until(g,"!!document.querySelector('.hr')",8000);await cap('El botón: el «Corcel cromado» deja ecos verdes en la carrera');await g.evaluate('(()=>{const c=document.querySelector(".hr").parentElement;c.style.transformOrigin="50% 100%";c.style.transform="scale(1.7)"})()')
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',15000);await cap('');await g.wait_for_timeout(800);await g.evaluate(LIST)
        await until(A,OPEN,20000);await A.click('#aski');await A.keyboard.type('Perro',delay=40);await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000);await g.wait_for_timeout(1500)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000);await g.wait_for_timeout(300);await g.click('#ctl [data-a="x"]');await g.wait_for_timeout(1100)
        await until(g,'__j.R.phase==="steal"',12000);await g.evaluate('__j.G.sc=[10,0]')
        await g.evaluate("""(()=>{const P=__j.fxp.papu,o=P.st;P.st=x=>{const d=document.getElementById('kcap');if(d){d.textContent='⚡ Poder «Robo en cámara lenta» (robo grande)';d.hidden=false}return o(x)}})()""")
        await cap('Beto se roba los puntos: sus letras son el poder')
        await until(B,OPEN,20000);await B.click('#aski');await B.keyboard.type('Tortuga',delay=70);await B.keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',20000);await g.wait_for_timeout(7500)
        await cap('Teles viejas y modo ligero: robo grande sencillo');await g.wait_for_timeout(500)
        await g.evaluate("void __j.fxp.papu.st({t:1,lite:true})");await g.wait_for_timeout(2300)
        await cap('Otra vez el robo grande: los ecos llegan primero y la respuesta los sigue');await g.wait_for_timeout(600)
        await g.evaluate("void __j.fxp.papu.st({t:1,pts:100})");await g.wait_for_timeout(4600)
        tB=time.time()-t0
        for pg in P.values(): await pg.context.close()
        await tv.close()
        # ======================= EL CELULAR =======================
        t1=time.time()
        prof={'wel':1,'coin':1800,'comp':{'r1':1},'nm':'Caro','c':{'games':30,'hits':90,'bz':20,'ones':12,'wins':10,'steals':4},'ach':{},'own':{'bu:bu_papu':1,'ti:ti_papu':1,'fo:fo_papu':1},
              'rw':{'ch:papu:0':1,'ch:papu:1':1,'ch:papu:2':1},'mi':{'ch':{'papu':{'i':3,'b':{'ones':9}}}},'eq':{}}
        cc=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,record_video_dir=W+'/cel',record_video_size={'width':780,'height':1688})
        await cc.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('lite','off');localStorage.setItem('ev-date','2026-12-16');localStorage.setItem('bt-prof',{json.dumps(json.dumps(prof))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')}}")
        q=await cc.new_page();q.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await q.goto(URL+'index.html');await until(q,'window.__bt',10000);await q.add_style_tag(content=HIDE);await q.wait_for_timeout(1500)
        cq=lambda t:q.evaluate(CAP,[t,17])
        tC=time.time()-t1
        await q.evaluate("Object.assign(__bt.PF.own,%s);__bt.PF.eq=eqClean(%s);__bt.pfSave()"%(json.dumps(SET),json.dumps(EQ)))
        await q.evaluate("__bt.profOpen()");await q.wait_for_timeout(400);await q.click('[data-ptab=v]');await q.wait_for_timeout(300)
        await cq('Vestidor con todo el set puesto');await q.wait_for_timeout(2600)
        for gk,v,t,ms in [('a','au_papu','Aura «Implante de neón»',3800),('t','ti_papu','Título «Edgerunner»',2600),('w','glitch','Letras «Papupistan»',3400),('bu','bu_papu','Burbuja «Pantalla rota»',3000),
                          ('fo','fo_papu','Fondo «Ciudad bajo la lluvia»',3200),('h','papu','Caballo «Corcel cromado»',4600),('ce','ce_papu','Entrada «Modo Papupistan»',3600),('pw','papu_st','Poder «Robo en cámara lenta»',4200)]:
            await q.evaluate("(()=>{const s=document.querySelector('#vtry');if(s)s.remove()})()")
            await cq(t);await q.evaluate(f"__vtry({json.dumps(gk)},{json.dumps(v)},'')");await q.wait_for_timeout(ms)
        tD=time.time()-t1
        await cc.close();await b.close()
        print('errores',errs)
    # ======================= JUNTARLOS =======================
    vt=glob.glob(W+'/tv/*.webm');vc=glob.glob(W+'/cel/*.webm')
    big=lambda L:max(L,key=os.path.getsize)
    def enc(src,a,z,out,extra=''):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-vf',f'trim=start={max(0,a-.2):.2f}:end={z:.2f},setpts=PTS-STARTPTS,fps=25{extra},format=yuv420p','-c:v','libx264','-crf','27','-preset','medium','-movflags','+faststart',out],check=True)
        print('video',out,os.path.getsize(out)//1024,'KB')
    enc(big(vt),tA,tB,os.path.join(os.environ.get('VOUT',HERE),'papu_tele.mp4'))
    enc(big(vc),tC,tD,os.path.join(os.environ.get('VOUT',HERE),'papu_cel.mp4'))
asyncio.run(main())
