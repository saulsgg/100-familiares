# Graba la DEMO de «Retos» en un celular de 390×844 (con fuente/pruebas/servidores.sh corriendo): «Retos» en medio de la barra,
# la página («Del día»), el «Pase de Navidad» con su fila de premios, un premio que se desbloquea y cada premio en grande
# (aura, letras, burbuja, fondo, título, entrada en una mini sala y caballo en una carrera).
# Salen retos.mp4 (crf 28) y retos.png aquí mismo. PUERTO=8796 para usar otra copia del servidor de la página.
import asyncio,sys,os,json,shutil,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until
W=os.path.join(os.environ.get('OUT','/tmp'),'retos_vid');shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
URL='http://127.0.0.1:%s/index.html'%os.environ.get('PUERTO','8790')
PF={'wel':1,'nm':'Ana','coin':1240,'comp':{'r1':1},'c':{'games':14,'wins':7,'pxp':0},'ach':{},'own':{},'eq':{'a':-1}}
CAP="""t=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';document.body.appendChild(d)}
  d.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483647;background:rgba(26,11,36,.9);color:#fff5f8;font:800 16px Rubik,system-ui,sans-serif;padding:7px 14px;border-radius:12px;border:2px solid #ff2d8a;box-shadow:0 0 14px rgba(255,45,138,.5);width:max-content;max-width:94vw;text-align:center;pointer-events:none';
  d.textContent=t;d.hidden=!t}"""
# en la tira de premios: solo «Así se ve», en grande
BIG='''#vtry .vt-col:not(.new){display:none}#vtry .vt-cmp{margin:0}#vtry .vt-col.new>small{display:none}
#vtry{align-items:center}#vtry .vt-in{width:100%;min-height:66vh}#vtry .vt-col.new .vt-sc{min-height:360px}#vtry .vt-col.new .vt-sc>*{zoom:1.9}#vtry .vt-col em{font-size:16px}
#vtry .vt-how,#vtry .vt-on,#vtry .vt-wear,#vtry .vt-ms,#vtry .vt-again{display:none!important}#vtry .vt-race{zoom:1.25}#vtry .vt-sala{zoom:1.25}'''
STRIP=[('a','au_pnav','Nivel 20 · Aura «Luces de posada»',2600),('w','pnav','Nivel 8 · Letras «Bastón de caramelo»',2600),
       ('bu','bu_pnav','Nivel 4 · Burbuja «Esfera navideña»',1800),('fo','fo_posada','Nivel 16 · Fondo «Noche de posada»',1800),
       ('t','ti_pnav','Nivel 30 · Título «Leyenda del Pase de Navidad»',1700),('ce','ce_pnav','Nivel 24 · Entrada «Nevada»',3000),
       ('h','pnav','Nivel 27 · Caballo «Reno»',3400)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'])
        errs=[]
        t0=time.time()
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=1,record_video_dir=W,record_video_size={'width':390,'height':844})
        await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',%s);localStorage.setItem('ev-date','2026-12-10');localStorage.setItem('ev-test','navidad');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));localStorage.setItem('lite','off')}sessionStorage.setItem('spl','1')"%json.dumps(json.dumps(PF)))
        q=await c.new_page();q.on('pageerror',lambda e:errs.append(str(e)))
        await q.goto(URL);await until(q,'window.__dia&&window.__bt',15000);await q.wait_for_timeout(800)
        # ya va en el nivel 19 (lo de antes, cobrado sin animación) y el día empieza sin contestar
        await q.evaluate('''(()=>{const P=__bt.PF,m=P.mi.pm;for(let l=1;l<=19;l++)P.rw["ps:"+m+":"+l]=1;[4,8,12,16].forEach(l=>P.rw["pp:"+m+":"+l]=1);
          ["bu:bu_pnav","wr:pnav","ti:ti_duende","fo:fo_posada"].forEach(k=>P.own[k]=1);P.c.pxp=(+P.mi.pb||0)+120*19+70;__bt.pfSave();__dia.draw()})()''')
        await q.evaluate('__bt.UNQ.length=0');await q.reload();await until(q,'window.__dia&&window.__bt',15000);await q.wait_for_timeout(1500)
        t1=time.time()-t0
        cap=lambda t:q.evaluate(CAP,t)
        await cap('Nuevo: «Retos» en medio de la barra');await q.wait_for_timeout(2000)
        await q.click('#tabbar [data-htab=retos]');await cap('Pregunta del día, misiones y el pase del mes');await q.wait_for_timeout(1300)
        await q.evaluate('document.querySelector("#dia .prof-in").scrollTo({top:300,behavior:"smooth"})');await q.wait_for_timeout(1200)
        await q.click('#diabody .dia-psm');await cap('Diciembre: «Pase de Navidad»');await q.wait_for_timeout(1800)
        await q.evaluate('document.querySelector("#dia .prof-in").scrollTo({top:420,behavior:"smooth"})');await q.wait_for_timeout(900)
        await cap('Sus premios: solo en el pase, no se venden')
        await q.evaluate('(()=>{const t=document.querySelector("#pstrk");t.scrollTo({left:0,behavior:"auto"})})()');await q.wait_for_timeout(300)
        await q.evaluate('(()=>{const t=document.querySelector("#pstrk"),x=t.scrollWidth-t.clientWidth,s=performance.now();(function f(n){const k=Math.min(1,(n-s)/3200);t.scrollLeft=x*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2);if(k<1)requestAnimationFrame(f)})(s)})()')
        await q.wait_for_timeout(3400)
        await q.evaluate('document.querySelector("#dia .prof-in").scrollTo({top:0,behavior:"smooth"})');await q.wait_for_timeout(600)
        # sube al nivel 20: se desbloquea el aura y se pone sola
        await cap('Al subir de nivel, el premio se cobra solo');await q.wait_for_timeout(500)
        await q.evaluate('__bt.PF.c.pxp=(+__bt.PF.mi.pb||0)+120*20+15;__dia.check();__dia.draw()');await q.wait_for_timeout(3200)
        await q.evaluate('__bt.UNQ.length=0;document.querySelector("#unl").click()');await q.wait_for_timeout(600)
        await q.click('#diax');await q.wait_for_timeout(300)
        await q.add_style_tag(content=BIG)
        for g,v,t,ms in STRIP:
            await cap(t);await q.evaluate('([g,v])=>window.__vtry(g,v,"")',[g,v]);await q.wait_for_timeout(ms)
        await q.evaluate('(()=>{const s=document.getElementById("vtry");if(s)s.remove()})()');await cap('')
        # la foto: la barra y el pase
        await q.click('#tabbar [data-htab=inicio]');await q.wait_for_timeout(500);await q.screenshot(path=W+'/a.png')
        await q.click('#tabbar [data-htab=retos]');await q.click('#diatabs [data-dt=pase]');await q.wait_for_timeout(800);await q.screenshot(path=W+'/b.png')
        t2=time.time()-t0
        await c.close();await b.close()
        print('errores',errs)
    vid=[f for f in os.listdir(W) if f.endswith('.webm')][0]
    out=os.path.join(HERE,'retos.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','%.2f'%t1,'-to','%.2f'%(t2-1.4),'-i',os.path.join(W,vid),'-c:v','libx264','-crf','28','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',W+'/a.png','-i',W+'/b.png','-filter_complex','hstack','-frames:v','1',os.path.join(HERE,'retos.png')],check=True)
    print('listo',out,'%.1f s'%(t2-1.4-t1))
asyncio.run(main())
