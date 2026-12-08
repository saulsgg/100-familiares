# Graba el video de la vitrina de un set (dic 2026): abre juego.html?vit=<set> a 1280×720 y graba hasta que termina.
# Uso: python3 fuente/rediseno/vitrina/grabar.py papu  (con fuente/pruebas/servidores.sh corriendo; o solo la página en 8790).
# Propuestas (fuera del juego): python3 fuente/rediseno/vitrina/grabar.py capri_p fuente/rediseno/vitrina/prop_capri.js
# Sale fuente/rediseno/vitrina/<set>.mp4 (VOUT= otra carpeta).
# Sonido (dic 2026): el video de Playwright no graba audio; si la página anota sus sonidos en window.__vsnd ({n: nombre en FXSND,
# t: Date.now() al sonar, a: volumen, r: velocidad de la cámara lenta}), aquí se meten al video en su momento (en cámara lenta, más graves).
import asyncio,sys,os,glob,shutil,subprocess,time,json
PORT=os.environ.get('PORT','8790')   # otra copia del juego: PORT=8791
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..','..'));SET=sys.argv[1] if len(sys.argv)>1 else 'papu';JS=sys.argv[2] if len(sys.argv)>2 else ''
W=os.path.join(os.environ.get('OUT','/tmp'),'vit_'+SET);shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        c=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=W,record_video_size={'width':1280,'height':720})
        t0=time.time();g=await c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
        await g.add_init_script("localStorage.setItem('lite','off')")
        if JS:
            await g.goto(f'http://127.0.0.1:{PORT}/juego.html?nueva=1&vitjs=1');await g.wait_for_function('!!(window.__j&&__j.vit)',timeout=20000);await g.wait_for_timeout(800)
            await g.add_script_tag(path=JS);await g.evaluate(f"window.__vitDone=0;void __j.vit.play('{SET}',{{keep:1}}).then(()=>{{window.__vitDone=1}})")
        else: await g.goto(f'http://127.0.0.1:{PORT}/juego.html?vit={SET}&nueva=1')
        await g.wait_for_function('!!document.getElementById("vit")',timeout=20000);ts=time.time()-t0
        await g.wait_for_function('window.__vitDone===1',timeout=240000,polling=500);await g.wait_for_timeout(300);te=time.time()-t0
        snd=await g.evaluate('window.__vsnd||[]');files=await g.evaluate('window.FXSND||{}')
        await c.close();await b.close();print('errores',errs)
    v=max(glob.glob(W+'/*.webm'),key=os.path.getsize);out=os.path.join(os.environ.get('VOUT',HERE),SET+'.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',f'{max(0,ts-.1):.2f}','-to',f'{te:.2f}','-i',v,'-vf','fps=25,format=yuv420p','-c:v','libx264','-crf','24','-preset','medium','-movflags','+faststart',out],check=True)
    if snd:
        ins=[];fl=[];k=0
        for x in snd:
            u=files.get(x['n']);f=os.path.join(ROOT,u) if u else ''
            if not f or not os.path.exists(f): continue
            ms=int(round((x['t']/1000-t0-max(0,ts-.1))*1000))
            if ms<0: continue
            k+=1;ins+=['-i',f];r=float(x.get('r') or 1)
            fl.append(f"[{k}:a]aformat=sample_rates=44100:channel_layouts=mono,"+(f"asetrate={int(44100*r)},aresample=44100," if r<.99 else '')+f"volume={.5*min(1.5,float(x.get('a') or 1)):.3f},adelay={ms}[a{k}]")
        if k:
            tmp=out+'.tmp.mp4';os.replace(out,tmp)
            fc=';'.join(fl)+';'+''.join(f'[a{i}]' for i in range(1,k+1))+f'amix=inputs={k}:normalize=0:dropout_transition=0,alimiter=limit=0.95,apad[aout]'
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp]+ins+['-filter_complex',fc,'-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',out],check=True)
            os.remove(tmp);print('sonidos',k)
        json.dump({'t0':t0,'ts':ts,'snd':snd},open(os.path.join(W,'snd.json'),'w'))
    print('video',out,os.path.getsize(out)//1024,'KB',round(te-ts,1),'s')
asyncio.run(main())
