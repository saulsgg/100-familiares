import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000,w=''):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+(w or e))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await g.dispatch_event('body','pointerdown'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.evaluate('__j.CFG.wheel=0;__j.CFG.flash=0'); P={};C={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page()
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; C[n]=c
        await g.wait_for_timeout(1500); await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); await P['Ana'].wait_for_timeout(150); await hit(P['Caro'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await until(g,'!!(__ja().ask&&__ja().ask.open)',8000)
        who=await g.evaluate('__ja().ask.uids[0]'); ana=await P['Ana'].evaluate('__bt.P.uid'); print('le toca a Ana:',who==ana)
        import time;t0=time.time();await C['Ana'].close()
        for k in range(9):
            await g.wait_for_timeout(1000); print('age',await g.evaluate('(()=>{const a=__ja().ask;const p=a&&__j.NH.P.get(a.uids[0]);return [a&&a.open,a&&a.uids.length,a&&a.writer,p?Math.round(performance.now()-(p.last||0)):"gone",__j.R.silenced||null,window.__dropBeat]})()'))
        ok=await _u(P['Beto'],'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',25000)
        print('segundos:',round(time.time()-t0,1),'err:',await g.evaluate('JSON.stringify([window.__dropErr,window.__dropBeat])'),'| toast:',await g.evaluate('(document.querySelector("#toast")||{}).textContent'));print('Ana se desconectó → le tocó a Beto:',ok,'| ✕:',await g.evaluate('__j.R.x'))
        if not ok or errs: print('NO PASÓ',errs[:2])
        await b.close()
asyncio.run(main())
