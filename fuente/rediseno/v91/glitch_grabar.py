# DEMO rápida (con fuente/pruebas/servidores.sh corriendo): el «efecto especial» del fondo «Tormenta eléctrica» (set «Caprini»):
# el animalito se glitchea con los rayos. 1) de cerca, en grande y en chiquito (como en la sala y el marcador); 2) en el vestidor
# del celular, la opción para prenderlo y apagarlo. Sale glitch_demo.mp4.
import asyncio,sys,os,json,glob,shutil,subprocess,time
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until
W=os.path.join(os.environ.get('OUT','/tmp'),'glitch_vid');shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
URL='http://127.0.0.1:8790/'
SET={'ce:ce_capri':1,'au:au_capri':1,'pw:capri_mv':1,'wr:capri':1,'bu:bu_capri':1,'ti:ti_capri':1,'fo:fo_capri':1,'hz:capri':1}
EQ={'a':'au_capri','w':'capri','t':'ti_capri','bu':'bu_capri','fo':'fo_capri','fg':1}
HIDE='.unl,.lite-note,.toast{display:none!important}'
CAP="""([t,fs])=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';document.body.appendChild(d)}
  d.style.cssText=`position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483647;background:rgba(24,2,6,.84);color:#fff0f2;font:700 ${fs}px Rubik,system-ui,sans-serif;padding:6px 16px;border-radius:12px;border:2px solid #ff2a3a;box-shadow:0 0 14px rgba(255,42,58,.6);max-width:92vw;text-align:center;pointer-events:none`;
  d.textContent=t;d.hidden=!t}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']);errs=[]
        prof={'wel':1,'coin':300,'comp':{'r1':1},'nm':'Caro','c':{'games':30},'ach':{},'own':SET,'eq':EQ}
        cc=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,record_video_dir=W,record_video_size={'width':780,'height':1688})
        await cc.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('lite','off');localStorage.setItem('bt-prof',{json.dumps(json.dumps(prof))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
        q=await cc.new_page();q.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await q.goto(URL+'index.html');await until(q,'window.__bt',10000);await q.add_style_tag(content=HIDE);await q.wait_for_timeout(1200)
        t0=time.time()
        cq=lambda t:q.evaluate(CAP,[t,17])
        # 1) de cerca: grande, mediano y chiquito
        await q.evaluate("""()=>{const d=document.createElement('div');d.id='gbig';d.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#1a0b24;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px';
          const id=avJoin(__bt.P.av,'','','fo_caprig');d.innerHTML='<div style="width:300px;height:300px">'+avSVG(id)+'</div><div style="display:flex;gap:26px;align-items:center"><div style="width:110px;height:110px">'+avSVG(id)+'</div><div style="width:56px;height:56px">'+avSVG(id)+'</div><div style="width:30px;height:30px">'+avSVG(id)+'</div></div>';document.body.appendChild(d)}""")
        await cq('Fondo «Tormenta eléctrica» con su efecto especial: el animalito se glitchea con los rayos');await q.wait_for_timeout(8200)
        await cq('En cámara lenta: un rayo se lo lleva en pedazos y otro lo regresa')
        await q.evaluate('''()=>{const S=[...document.querySelectorAll('#gbig svg')];S.forEach(v=>v.pauseAnimations());const a=.38*3.7,z=.57*3.7,t0=performance.now();
          const f=()=>{if(!document.getElementById('gbig'))return;const t=a+((performance.now()-t0)/1000*.18)%(z-a);S.forEach(v=>v.setCurrentTime(t));requestAnimationFrame(f)};f()}''')
        await q.wait_for_timeout(8400)
        await q.evaluate("()=>{const d=document.getElementById('gbig'),h=d.innerHTML;d.innerHTML=h}");await cq('A velocidad normal otra vez');await q.wait_for_timeout(4200)
        await q.evaluate("document.getElementById('gbig').remove()")
        # 2) en el vestidor: la opción
        await q.evaluate("__bt.profOpen()");await q.wait_for_timeout(400);await q.click('[data-ptab=v]');await q.wait_for_timeout(300)
        await q.click('#vslots [data-vcat=fo]');await q.wait_for_timeout(500)
        await q.evaluate("document.getElementById('fgbox').scrollIntoView({block:'center'})")
        await cq('En el vestidor (Fondo) se prende o se apaga');await q.wait_for_timeout(4400)
        await q.click('#fgbox [data-fgo="0"]');await cq('Apagado: el fondo normal');await q.wait_for_timeout(1500)
        await q.evaluate("window.scrollTo(0,0);(document.querySelector('#prof .pscroll')||document.scrollingElement).scrollTo(0,0)");await q.wait_for_timeout(2600)
        await q.evaluate("document.getElementById('fgbox').scrollIntoView({block:'center'})");await q.click('#fgbox [data-fgo="1"]');await cq('Prendido otra vez');await q.wait_for_timeout(4400)
        t1=time.time();await cc.close();await b.close();print('errores',errs)
    v=max(glob.glob(W+'/*.webm'),key=os.path.getsize);a=1.2;z=t1-t0+1.2
    out=os.path.join(os.environ.get('VOUT',HERE),'glitch_demo.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',v,'-vf',f'trim=start={a:.2f}:end={z:.2f},setpts=PTS-STARTPTS,fps=25,format=yuv420p','-c:v','libx264','-crf','27','-preset','medium','-movflags','+faststart',out],check=True)
    print('video',out,os.path.getsize(out)//1024,'KB')
asyncio.run(main())
