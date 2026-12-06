# Graba el video corto de lo nuevo de «Papupistan» (dic 2026, lo que pidió el dueño): las letras con su columna de fotogramas
# (de cerca, 3 palabras) y el robo grande donde las fichas proyectan sus fotogramas hacia el marcador (en una partida de verdad
# y otra vez). Con fuente/pruebas/servidores.sh corriendo. Sale fuente/rediseno/v91/papu3.mp4 (OUT= carpeta de trabajo).
import asyncio,sys,os,json,glob,shutil,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until,hit
W=os.path.join(os.environ.get('OUT','/tmp'),'papu3_vid');shutil.rmtree(W,ignore_errors=True);os.makedirs(W+'/tv')
URL='http://127.0.0.1:8790/'
SET={'bu:bu_papu':1,'ti:ti_papu':1,'fo:fo_papu':1,'hz:papu':1,'ce:ce_papu':1,'au:au_papu':1,'pw:papu_st':1,'wr:glitch':1}
EQ={'a':'au_papu','t':'ti_papu','w':'glitch','fo':'fo_papu','bu':'bu_papu','h':'papu','ce':'ce_papu','pw':{'st':'papu_st'}}
HIDE='.unl,.lite-note,.toast{display:none!important}'
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
LIST="(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[95,8,6,5,3,2,1,1][i],[]]})()"
CAP="""([t,fs,bt])=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';document.body.appendChild(d)}
  d.style.cssText=`position:fixed;left:50%;${bt?'bottom:14px':'top:10px'};transform:translateX(-50%);z-index:2147483647;background:rgba(6,20,12,.82);color:#effff4;font:700 ${fs}px Rubik,system-ui,sans-serif;padding:6px 16px;border-radius:12px;border:2px solid #3dff8a;box-shadow:0 0 14px rgba(61,255,138,.6);max-width:92vw;text-align:center;pointer-events:none`;
  d.textContent=t;d.hidden=!t}"""
# el recuadro de lo que contestan, en grande sobre fondo oscuro (para ver las letras sin nada alrededor)
SAYBIG="""(()=>{const s=document.querySelector('#say'),L=document.querySelector('#lobby');if(L){L.dataset.kh=L.hidden?1:0;L.hidden=true}
  s.hidden=false;s.dataset.k=s.style.cssText;s.style.cssText+=';position:fixed;left:50%;top:52%;transform:translate(-50%,-50%) scale(2.1);z-index:99;box-shadow:0 0 0 200vmax rgba(12,5,20,.9)';
  document.querySelector('#sayn').textContent='Beto';document.querySelector('#sayst').textContent='contestó:'})()"""
SAYOFF="""(()=>{const s=document.querySelector('#say'),L=document.querySelector('#lobby');s.style.cssText=s.dataset.k||'';s.hidden=true;if(L)L.hidden=L.dataset.kh==='1';document.querySelector('#saytx').innerHTML=''})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        tv=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=W+'/tv',record_video_size={'width':1280,'height':720})
        g=await tv.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('lite','off');localStorage.setItem('j-robo2',JSON.stringify([0,0,0,0,0,0,0,0,0,0]))")
        t0=time.time()
        await g.goto(URL+'juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);await g.evaluate('__j.CFG.flash=0');link=await g.text_content('#qrlink')
        await g.add_style_tag(content=HIDE);await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-cfg[data-k="secs"] [data-v="30"]');await g.click('.j-cfg[data-k="rounds"] [data-v="3"]');await g.click('.j-tabs [data-tab="eq"]')
        cap=lambda t,fs=34,bt=0:g.evaluate(CAP,[t,fs,bt])
        # ===== 1) las letras, de cerca =====
        await g.evaluate(SAYBIG);await cap('Letras «Papupistan» (nuevas): cada letra llega con su columna de fotogramas');await g.wait_for_timeout(600)
        tA=time.time()-t0
        for w in ['Tortuga','Mi abuelita','Cerveza','Edgerunner']:
            await g.evaluate(f"sayWrite(document.querySelector('#saytx'),{json.dumps(w)},'glitch')");await g.wait_for_timeout(2700)
        await g.evaluate(SAYOFF);await cap('')
        # ===== 2) una partida: Beto se roba los puntos =====
        P={}
        async def join(n,pf,team):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{team}"]');P[n]=pg;return pg
        await join('Ana',{'wel':1,'coin':0,'comp':{'r1':1},'c':{'games':4},'ach':{},'own':{},'eq':{}},0)
        await join('Beto',{'wel':1,'coin':0,'comp':{'r1':1},'c':{'games':9},'ach':{},'own':SET,'eq':EQ},1)
        await g.evaluate("document.querySelector('#lobok').click()");await g.evaluate('__j.G.ri=2')
        for pg in P.values(): await until(pg,'__bt.P.phase==="go"',25000)
        A,B=P['Ana'],P['Beto']
        await hit(A);await B.wait_for_timeout(180);await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',15000);await g.wait_for_timeout(800);await g.evaluate(LIST)
        tB=time.time()-t0
        await cap('En una partida: Ana contesta y luego tres taches',30,1)
        await until(A,OPEN,20000);await A.click('#aski');await A.keyboard.type('Perro',delay=40);await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000);await g.wait_for_timeout(1300)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000);await g.wait_for_timeout(250);await g.click('#ctl [data-a="x"]');await g.wait_for_timeout(1000)
        await until(g,'__j.R.phase==="steal"',12000);await g.evaluate('__j.G.sc=[10,0]')
        await cap('Beto se roba los puntos: primero sus letras, luego su poder «Robo en cámara lenta»',30,1)
        await until(B,OPEN,20000);await B.click('#aski');await B.keyboard.type('Tortuga',delay=60);await B.keyboard.press('Enter')
        await until(g,"!!document.querySelector('.pw-papu')",20000)
        await cap('Las fichas se quedan y proyectan sus fotogramas hacia el marcador',30,1);await g.wait_for_timeout(4800)
        await cap('Otra vez el robo grande',30,1);await g.wait_for_timeout(500)
        await g.evaluate("void __j.fxp.papu.st({t:1,pts:100})");await g.wait_for_timeout(4400)
        tC=time.time()-t0
        for pg in P.values(): await pg.context.close()
        await tv.close();await b.close()
        print('errores',errs)
    vt=max(glob.glob(W+'/tv/*.webm'),key=os.path.getsize)
    # se quita lo de en medio (cuando se unen y empieza la partida)
    out=os.path.join(os.environ.get('VOUT',HERE),'papu3.mp4')
    fc=f"[0:v]trim=start={max(0,tA-.2):.2f}:end={tA+11.4:.2f},setpts=PTS-STARTPTS[a];[0:v]trim=start={tB:.2f}:end={tC:.2f},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[c];[c]fps=25,format=yuv420p[v]"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',vt,'-filter_complex',fc,'-map','[v]','-c:v','libx264','-crf','26','-preset','medium','-movflags','+faststart',out],check=True)
    print('video',out,os.path.getsize(out)//1024,'KB')
asyncio.run(main())
