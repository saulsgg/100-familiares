# Graba la demo de la entrada «Arcoíris» (con arcoiris_demo.patch aplicado y fuente/pruebas/servidores.sh corriendo).
# Hugo: normal · Caro: cámara lenta (ENT.speed) · Leo: modo ligero. El video sale en $OUT/arcoiris_vid.
import asyncio,sys,os,json,glob,shutil
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until
OUT=os.path.join(os.environ.get('OUT','/tmp'),'arcoiris_vid'); shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
URL='http://127.0.0.1:8790/'
def prof(ce): return {'wel':1,'coin':0,'c':{'games':20},'ach':{},'own':{'ce:'+ce:1},'eq':{'ce':ce}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        tv=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=OUT,record_video_size={'width':1280,'height':720})
        g=await tv.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        await g.add_init_script("localStorage.setItem('lite','off')"); await g.goto(URL+'juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown'); await until(g,'__ent.entTvReady()',8000)
        async def join(n,pf,team):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page()
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{team}"]'); return pg
        await join('Ana',prof('ce_confeti'),0); await g.wait_for_timeout(2500)
        await join('Hugo',prof('ce_arcoiris'),1); await until(g,'ENTQ.busy',8000); await until(g,'!ENTQ.busy',8000); await g.wait_for_timeout(1200)
        await g.evaluate('ENT.speed(.33)')
        await join('Caro',prof('ce_arcoiris'),0); await until(g,'ENTQ.busy',8000); await until(g,'!ENTQ.busy',15000); await g.wait_for_timeout(800)
        await g.evaluate('ENT.speed(1)')
        await g.evaluate("document.documentElement.classList.add('lite')")
        await join('Leo',prof('ce_arcoiris'),1); await until(g,'ENTQ.busy',8000); await until(g,'!ENTQ.busy',8000); await g.wait_for_timeout(1000)
        print('errores',errs); await tv.close(); await b.close()
asyncio.run(main())
