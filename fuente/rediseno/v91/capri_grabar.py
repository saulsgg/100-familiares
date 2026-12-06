# Graba la DEMO del set «Caprini» en rojo (con fuente/pruebas/servidores.sh corriendo): en la tele la entrada «Apagón» (normal,
# en cámara lenta y la de teles viejas), el aura en la sala, las «Letras hackeadas» al contestar y el poder del MVP «Pulso EMP»
# en el final, con su título, burbuja, fondo y caballo; en el celular la vista previa de cada pieza. Salen capri_tele.mp4 y capri_cel.mp4.
import asyncio,sys,os,json,glob,shutil,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until,hit
W=os.path.join(os.environ.get('OUT','/tmp'),'capri_vid');shutil.rmtree(W,ignore_errors=True);os.makedirs(W+'/tv');os.makedirs(W+'/cel')
URL='http://127.0.0.1:8790/'
SET={'ce:ce_capri':1,'au:au_capri':1,'pw:capri_mv':1,'wr:capri':1,'bu:bu_capri':1,'ti:ti_capri':1,'fo:fo_capri':1,'hz:capri':1}
EQ={'a':'au_capri','w':'capri','ce':'ce_capri','pw':{'mv':'capri_mv'},'t':'ti_capri','bu':'bu_capri','fo':'fo_capri','h':'capri'}
HIDE='.unl,.lite-note,.toast{display:none!important}'
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
LIST="(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[95,8,6,5,3,2,1,1][i],[]]})()"
CAP="""([t,fs,bt])=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';document.body.appendChild(d)}
  d.style.cssText=`position:fixed;left:50%;${bt?'bottom:14px':'top:10px'};transform:translateX(-50%);z-index:2147483647;background:rgba(24,2,6,.84);color:#fff0f2;font:700 ${fs}px Rubik,system-ui,sans-serif;padding:6px 16px;border-radius:12px;border:2px solid #ff2a3a;box-shadow:0 0 14px rgba(255,42,58,.6);max-width:92vw;text-align:center;pointer-events:none`;
  d.textContent=t;d.hidden=!t}"""
ZIN='''(()=>{const li=%s,L=document.querySelector("#lobby")||li.parentElement,a=L.getBoundingClientRect(),r=li.getBoundingClientRect();L.style.transition="transform .6s ease";L.style.transformOrigin=(r.left+r.width/2-a.left)+"px "+(r.top+r.height/2-a.top)+"px";L.style.transform="scale(2.2)"})()'''
ZAV='''(()=>{const li=%s,v=li.querySelector(".j-pav")||li.querySelector("svg"),L=document.querySelector("#lobby")||li.parentElement;L.style.transition="none";L.style.transform="";void L.offsetWidth;const a=L.getBoundingClientRect(),r=v.getBoundingClientRect();L.style.transformOrigin=(r.left+r.width/2-a.left)+"px "+(r.top+r.height/2-a.top)+"px";L.style.transform="scale(5)"})()'''
ZOUT='(()=>{const L=document.querySelector("#lobby");L.style.transition="none";L.style.transform="";void L.offsetWidth})()'
# una carrerita grande con su caballo (en la partida pasa muy rápido y en chiquito)
RACE='''(()=>{const d=document.createElement("div");d.id="kra";d.style.cssText="position:fixed;left:3%;top:30%;width:94%;z-index:2147483646;background:#1a0b24;border:3px solid #ff2a3a;border-radius:18px;padding:16px;box-shadow:0 0 40px rgba(255,42,58,.5);--hw:150px";document.body.appendChild(d);
  const L=[{name:"Beto",team:1,rt:1300,hz:"capri",uid:"b"},{name:"Ana",team:0,rt:1700,uid:"a"}],go=()=>{if(!d.isConnected)return;d.innerHTML=raceHTML(L,["ajolote","venado"],["#1fd1c1","#ffb627"],"b");const h=d.querySelector(".hr");h.style.zoom=2.2;raceRun(d,L,true);setTimeout(go,2900)};go()})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        # ======================= LA TELE =======================
        t0=time.time()
        tv=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=W+'/tv',record_video_size={'width':1280,'height':720})
        g=await tv.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('lite','off');localStorage.setItem('j-e2','1')")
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
        await cap('🔴 Set «Caprini» (demo) · Entrada «Apagón»');await g.wait_for_timeout(800)
        await join('Beto',{'wel':1,'coin':0,'comp':{'r1':1},'c':{'games':9},'ach':{},'own':SET,'eq':EQ},1)
        await until(g,'ENTQ.busy',8000);await until(g,'!ENTQ.busy',10000);await g.wait_for_timeout(1500)
        LI='[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Beto"))'
        await cap('De cerca y en cámara lenta');await g.evaluate(ZIN%LI);await g.wait_for_timeout(900)
        await g.evaluate('ENT.speed(.4)');await g.evaluate(f'ENT.fx("ce_capri",{LI},{{room:document.querySelector("#lobby .j-lin"),p:{{n:"Beto"}}}})');await g.wait_for_timeout(5600);await g.evaluate('ENT.speed(1)');await g.wait_for_timeout(500)
        await cap('Su aura «Campo magnético», título «IA Rebelde» y fondo «Tormenta eléctrica»')
        await g.evaluate(ZAV%LI);await g.wait_for_timeout(5200);await g.evaluate(ZOUT);await g.evaluate(ZIN%LI);await g.wait_for_timeout(700)
        await cap('Su caballo «Corcel magnético»');await g.evaluate(RACE);await g.wait_for_timeout(6200);await g.evaluate('document.getElementById("kra").remove()')
        await cap('Teles viejas y modo ligero: versión sencilla');await g.wait_for_timeout(400)
        await g.evaluate(f'ENT.fx("ce_capri",{LI},{{lite:true,p:{{n:"Beto"}}}})');await g.wait_for_timeout(1900)
        await g.evaluate('(()=>{const L=document.querySelector("#lobby");if(L){L.style.transition="";L.style.transform=""}})()');await g.wait_for_timeout(300)
        # a jugar
        await g.set_viewport_size({'width':1920,'height':1080});cap=lambda t,fs=40:g.evaluate(CAP,[t,fs,1])
        await cap('')
        await g.evaluate("document.querySelector('#lobok').click()");await g.evaluate('__j.G.ri=2')
        for pg in P.values(): await until(pg,'__bt.P.phase==="go"',25000)
        A,B=P['Ana'],P['Beto']
        await hit(B);await A.wait_for_timeout(180);await hit(A)
        await until(g,'!!document.querySelector(".hr")',8000)
        await g.wait_for_timeout(2600)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===1',15000);await g.wait_for_timeout(800);await g.evaluate(LIST)
        await cap('Beto contesta: su burbuja «Interferencia» y sus «Letras hackeadas»')
        await g.evaluate('(()=>{const G=document.querySelector("#game"),s=document.querySelector("#say"),a=G.getBoundingClientRect(),r=s.getBoundingClientRect();G.style.transition="transform .6s ease";G.style.transformOrigin=(r.left+r.width/2-a.left)+"px "+(r.top+r.height/2-a.top)+"px";G.style.transform="scale(2.1)"})()')
        await until(B,OPEN,20000);await B.click('#aski');await B.keyboard.type('Perro',delay=70);await B.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000);await g.wait_for_timeout(3000);await g.evaluate('(()=>{const G=document.querySelector("#game");G.style.transform=""})()');await g.wait_for_timeout(1200);await cap('')
        await g.evaluate("""(()=>{const P=__j.fxp.capri,o=P.mv;P.mv=x=>{const d=document.getElementById('kcap');if(d){d.textContent='⚡ Poder del MVP «Pulso EMP»';d.hidden=false}return o(x)}})()""")
        await g.evaluate('(()=>{for(let i=1;i<__j.R.n;i++)if(!__j.R.rev[i])__j.big.rv(i)})()')
        await until(g,'__j.R.phase==="done"',20000);await g.wait_for_timeout(2500);await g.evaluate("document.querySelector('#ctl [data-a=end]').click()")
        await until(g,"!!document.querySelector('#shw .sh-av')",30000);await until(g,"!!document.querySelector('.pw-capri')",30000);await g.wait_for_timeout(6000)
        tB=time.time()-t0
        for pg in P.values(): await pg.context.close()
        await tv.close()
        # ======================= EL CELULAR =======================
        t1=time.time()
        prof={'wel':1,'coin':300,'comp':{'r1':1},'nm':'Caro','c':{'games':30,'hits':90,'bz':20,'ones':12,'wins':10,'steals':4},'ach':{},'own':SET,'eq':EQ}
        cc=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,record_video_dir=W+'/cel',record_video_size={'width':780,'height':1688})
        await cc.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('lite','off');localStorage.setItem('bt-prof',{json.dumps(json.dumps(prof))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
        q=await cc.new_page();q.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await q.goto(URL+'index.html');await until(q,'window.__bt',10000);await q.add_style_tag(content=HIDE);await q.wait_for_timeout(1500)
        cq=lambda t:q.evaluate(CAP,[t,17])
        await q.evaluate("__bt.profOpen()");await q.wait_for_timeout(400);await q.click('[data-ptab=v]');await q.wait_for_timeout(300)
        tC=time.time()-t1
        await cq('Vestidor: el set «Caprini» puesto');await q.wait_for_timeout(2400)
        for gk,v,t,ms in [('a','au_capri','Aura «Campo magnético»',4200),('w','capri','Letras hackeadas',3600),('ce','ce_capri','Entrada «Apagón» (en chiquito)',3400),
                          ('t','ti_capri','Título «IA Rebelde»',3000),('bu','bu_capri','Burbuja «Interferencia»',3200),('fo','fo_capri','Fondo «Tormenta eléctrica»',4000),
                          ('h','capri','Caballo «Corcel magnético»',4200),('pw','capri_mv','Poder «Pulso EMP» (mini demo)',4200)]:
            await q.evaluate("(()=>{const s=document.querySelector('#vtry');if(s)s.remove()})()")
            await cq(t);await q.evaluate(f"__vtry({json.dumps(gk)},{json.dumps(v)},'')");await q.wait_for_timeout(ms)
        tD=time.time()-t1
        await cc.close();await b.close()
        print('errores',errs)
    vt=glob.glob(W+'/tv/*.webm');vc=glob.glob(W+'/cel/*.webm')
    big=lambda L:max(L,key=os.path.getsize)
    def enc(src,a,z,out,extra=''):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-vf',f'trim=start={max(0,a-.2):.2f}:end={z:.2f},setpts=PTS-STARTPTS,fps=25{extra},format=yuv420p','-c:v','libx264','-crf','27','-preset','medium','-movflags','+faststart',out],check=True)
        print('video',out,os.path.getsize(out)//1024,'KB')
    enc(big(vt),tA,tB,os.path.join(os.environ.get('VOUT',HERE),'capri_tele.mp4'))
    enc(big(vc),tC,tD,os.path.join(os.environ.get('VOUT',HERE),'capri_cel.mp4'))
asyncio.run(main())
