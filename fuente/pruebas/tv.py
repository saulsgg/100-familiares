import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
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
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await g.dispatch_event('body','pointerdown'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=await c.new_page()
            pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e))); pg.on('console',lambda m,n=n:errs.append(n+' consola '+m.text) if m.type=='error' else None)
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await pg.evaluate('window.__snd=[];addEventListener("message",e=>{if(e.data&&e.data.t==="snd")__snd.push(e.data.n)})')
        a=P['Ana']; await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        await until(a,'!!(document.querySelector("#gvf").contentWindow&&document.querySelector("#gvf").contentWindow.document.querySelector("#qb"))',8000); print('el juego en vivo cargó en el celular ✓')
        await g.click('#lobok'); await until(g,'__j.R&&__j.R.phase==="wheel"',8000); await g.wait_for_timeout(800); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(700); await g.click('#wok')
        await until(g,'__j.R.phase==="q"',5000); await a.wait_for_timeout(1500); await a.screenshot(path='v_reveal.png')
        await until(g,'__j.R.phase==="buzz"',15000); qb=await a.evaluate('document.querySelector("#gvf").contentWindow.document.querySelector("#qb").textContent'); print('pregunta en el celular:',qb)
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(a); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000)
        A=await g.evaluate('__j.R.q.a.map(x=>x[0])'); await until(a,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',8000)
        await a.click('#aski'); await a.keyboard.type(A[0],delay=30); await a.keyboard.press('Enter'); await until(g,'__j.R.rev[0]',8000)
        await a.wait_for_timeout(3600); await a.screenshot(path='v_hit.png')
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace',8000); await g.wait_for_timeout(300); await g.click('#ctl [data-a=x]'); await g.wait_for_timeout(1900)
        await until(g,'__j.R.phase==="steal"',6000); await a.wait_for_timeout(500); await a.screenshot(path='v_steal.png')
        await g.wait_for_timeout(2600); await g.click('#board .tile[data-i="1"]'); await until(g,'__j.R.phase==="done"',8000); await a.wait_for_timeout(1400); await a.screenshot(path='v_award.png')
        await a.wait_for_timeout(1500); fs=await a.evaluate('(()=>{const d=document.querySelector("#gvf").contentWindow.document;return {sc:[d.querySelector("#ts0").textContent,d.querySelector("#ts1").textContent],x:d.querySelectorAll("#xslots .xt").length,on:d.querySelectorAll("#board .tile.on").length}})()')
        print('celular de Ana muestra:',fs,'| pantalla:',await g.evaluate('JSON.stringify(__j.G.sc)'))
        snd=await a.evaluate('__snd'); from collections import Counter; print('sonidos que tocó el celular:',dict(Counter(snd)))
        print('errores',errs); await b.close()
asyncio.run(main())
