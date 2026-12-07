# Graba la muestra de los títulos con efecto propio: video (titulos2.mp4, ~34 s) y la hoja completa en imagen
# (titulos2.png y titulos2_ligero.png). Antes: fuente/pruebas/servidores.sh (página en 127.0.0.1:8790; PUERTO=… para otro).
#   python3 fuente/rediseno/titulos2/grabar.py
import asyncio,os,shutil,subprocess,tempfile,time
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
URL='http://127.0.0.1:%s/fuente/rediseno/titulos2/index.html'%os.environ.get('PUERTO','8790')
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
T='5,9,9,10'   # segundos de cada sección: antes y ahora, legendarios, míticos, secretos
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        # la hoja completa (quieta = el modo ligero, y con movimiento a media animación)
        for nm,q in [('titulos2.png',''),('titulos2_ligero.png','?lite=1')]:
            pg=await b.new_page(viewport={'width':1280,'height':720}); await pg.goto(URL+q); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=os.path.join(HERE,nm),full_page=True); await pg.close()
        tmp=tempfile.mkdtemp()
        c=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=tmp,record_video_size={'width':1280,'height':720})
        t0=time.time();pg=await c.new_page(); await pg.goto(URL+'?v=1&t='+T)
        await pg.wait_for_function('window.__go===1',timeout=20000); ss=time.time()-t0+.15   # desde que ya cargaron las letras
        await pg.wait_for_function('window.__done===1',timeout=60000); await pg.wait_for_timeout(int(T.split(',')[-1])*1000)
        v=pg.video; await c.close(); src=await v.path(); await b.close()
    out=os.path.join(HERE,'titulos2.mp4')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','%.2f'%ss,'-i',src,'-c:v','libx264','-crf','28','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
    shutil.rmtree(tmp,ignore_errors=True); print('listo',out)
asyncio.run(main())
