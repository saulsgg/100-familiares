# Graba el video de la vitrina de un set (dic 2026): abre juego.html?vit=<set> a 1280×720 y graba hasta que termina.
# Uso: python3 fuente/rediseno/vitrina/grabar.py papu  (con fuente/pruebas/servidores.sh corriendo; o solo la página en 8790).
# Propuestas (fuera del juego): python3 fuente/rediseno/vitrina/grabar.py capri_p fuente/rediseno/vitrina/prop_capri.js
# Sale fuente/rediseno/vitrina/<set>.mp4 (VOUT= otra carpeta).
import asyncio,sys,os,glob,shutil,subprocess,time
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));SET=sys.argv[1] if len(sys.argv)>1 else 'papu';JS=sys.argv[2] if len(sys.argv)>2 else ''
W=os.path.join(os.environ.get('OUT','/tmp'),'vit_'+SET);shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        c=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=W,record_video_size={'width':1280,'height':720})
        g=await c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
        await g.add_init_script("localStorage.setItem('lite','off')")
        t0=time.time()
        if JS:
            await g.goto('http://127.0.0.1:8790/juego.html?nueva=1&vitjs=1');await g.wait_for_function('!!(window.__j&&__j.vit)',timeout=20000);await g.wait_for_timeout(800)
            await g.add_script_tag(path=JS);await g.evaluate(f"window.__vitDone=0;void __j.vit.play('{SET}',{{keep:1}}).then(()=>{{window.__vitDone=1}})")
        else: await g.goto(f'http://127.0.0.1:8790/juego.html?vit={SET}&nueva=1')
        await g.wait_for_function('!!document.getElementById("vit")',timeout=20000);ts=time.time()-t0
        await g.wait_for_function('window.__vitDone===1',timeout=240000,polling=500);await g.wait_for_timeout(300);te=time.time()-t0
        await c.close();await b.close();print('errores',errs)
    v=max(glob.glob(W+'/*.webm'),key=os.path.getsize);out=os.path.join(os.environ.get('VOUT',HERE),SET+'.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{max(0,ts-.1):.2f}','-to',f'{te:.2f}','-i',v,'-vf','fps=25,format=yuv420p','-c:v','libx264','-crf','24','-preset','medium','-movflags','+faststart',out],check=True)
    print('video',out,os.path.getsize(out)//1024,'KB',round(te-ts,1),'s')
asyncio.run(main())
