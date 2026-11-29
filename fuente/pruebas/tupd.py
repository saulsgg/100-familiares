import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        await g.evaluate('localStorage.setItem("upd-test","true")')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page()
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(2000)
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); await hit(P['Beto']); await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        import atexit; _v=open(ROOT+'version.txt').read(); atexit.register(lambda: open(ROOT+'version.txt','w').write(_v))  # se deja como estaba al terminar
        open(ROOT+'version.txt','w').write('botones-prueba')
        await g.evaluate('__j.upd.updCheck()'); await g.wait_for_timeout(5000)
        print('a media ronda NO se recarga:',await g.evaluate('!!(window.__j&&__j.R&&__j.R.phase==="play")'),'| sabe que hay nueva:',await g.evaluate('__j.upd.UPD.new'))
        await g.evaluate('__j.R.q.a.forEach((a,i)=>{})');await g.evaluate('for(let i=0;i<__j.R.n;i++)document.querySelector(`#board .tile[data-i="${i}"]`).click()')
        await until(g,'__j.R.phase==="done"',15000); print('terminó la ronda → se recarga sola…')
        await g.wait_for_timeout(9000); await until(g,'window.__j&&__j.NH.net&&__j.NH.net.up',15000); await g.wait_for_timeout(2500)
        print('después de recargar: sala oculta',await g.evaluate('document.querySelector("#lobby").hidden'),'| fase',await g.evaluate('__j.R&&__j.R.phase'),'| fichas',await g.evaluate('__j.R&&__j.R.rev.filter(Boolean).length'),'| marcador',await g.evaluate('__j.G.sc'),'| botón',await g.evaluate('document.querySelector("#ctl").innerText.replace(/\\s+/g," ")'))
        print('errores',errs); await b.close()
asyncio.run(main())
