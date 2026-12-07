# Graba la demo de las parejas en la sala de la tele: python3 grabar.py [puerto]  (necesita servidores.sh con ese puerto)
# Sale dupla.mp4 y dupla.png aquí mismo.
import os,sys,asyncio,glob,subprocess,shutil
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','..','pruebas'))
from playwright.async_api import async_playwright
PORT=sys.argv[1] if len(sys.argv)>1 else '8790'
async def until(pg,e,ms=15000):
    for i in range(ms//100):
        try:
            if await pg.evaluate(e): return True
        except Exception: pass
        await pg.wait_for_timeout(100)
    raise SystemExit('no: '+e)
async def main():
    vd=os.path.join(HERE,'_v');shutil.rmtree(vd,ignore_errors=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        tc=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=vd,record_video_size={'width':1280,'height':720})
        await tc.add_init_script("localStorage.setItem('j-e2','0');localStorage.setItem('ev-test','off')")
        g=await tc.new_page()
        await g.goto(f'http://127.0.0.1:{PORT}/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',15000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        P={}
        for n,t,au,ti in [('Ana',0,'imbatible',''),('Beto',0,'imbatible',''),('Caro',1,'seissiete','tp_six'),('Dani',1,'seissiete','tp_seven')]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));localStorage.setItem('bt-tuto','1');localStorage.setItem('bt-bdno','1')")
            pg=await c.new_page(); await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await pg.evaluate(f"(()=>{{const F=__bt.PF;F.ach['{au}']=Date.now();F.c.sx6=1;F.c.sx7=1;F.eq.a='lg_{au}';F.eq.t='{ti}';__bt.pfSave();__bt.meSend()}})()")
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',10000); await g.wait_for_timeout(2500)
        U={n:await g.evaluate(f"[...__j.NH.P.values()].find(p=>p.name==='{n}').uid") for n in P}
        await g.add_script_tag(path=os.path.join(HERE,'dupla.js')); await g.wait_for_timeout(600)
        await g.evaluate(f"DPL.ent('{U['Ana']}','{U['Beto']}','imb')"); await g.wait_for_timeout(3500)
        await g.evaluate(f"DPL.ent('{U['Caro']}','{U['Dani']}','s67')"); await g.wait_for_timeout(4500)
        await g.screenshot(path=os.path.join(HERE,'dupla.png'))
        await g.evaluate("document.querySelector('#lteams').scrollIntoView({block:'center'})"); await g.wait_for_timeout(300)
        box=await g.evaluate("(()=>{const r=document.querySelector('#lteams').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        x,y,w,h=box; await g.screenshot(path=os.path.join(HERE,'dupla_cerca.png'),clip={'x':max(0,x-60),'y':max(0,y-20),'width':min(1280,w+120),'height':min(720,h+40)})
        await g.wait_for_timeout(2500)
        await tc.close(); await b.close()
    v=glob.glob(os.path.join(vd,'*.webm'))[0]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',v,'-c:v','libx264','-crf','28','-pix_fmt','yuv420p',os.path.join(HERE,'dupla.mp4')],check=True)
    shutil.rmtree(vd,ignore_errors=True); print('listo')
asyncio.run(main())
