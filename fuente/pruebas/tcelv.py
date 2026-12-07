# Vista propia del celular en el modo «cada quien en su celular» (sin la copia de la tele): se ve quién contesta con sus cuadritos,
# lo que dijo y si estaba, los ✕, «Vale ×N», el aviso de robo y los avisos grandes, y el final; y no se carga ver.html.
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
MAL=[]
def ok(c,m):
    print(('ok ' if c else 'MAL ')+m)
    if not c: MAL.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0;0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':780},has_touch=True); await c.add_init_script("localStorage.setItem('bt-gvn','1')")
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1200)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2;0')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(250); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); A=await g.evaluate('__j.R.q.a.map(x=>x[0])')
        ct=await g.evaluate('__j.R.ctl'); w,o=('Ana','Beto') if ct==0 else ('Beto','Ana'); pw,po=P[w],P[o]
        await until(po,'getComputedStyle(document.querySelector("#gvboard")).display!=="none"',8000)
        ok(await po.evaluate('!document.querySelector("#gvf").src||document.querySelector("#gvf").src==="about:blank"'),'no se carga la copia de la tele (ver.html)')
        ok(await po.evaluate('getComputedStyle(document.querySelector("#gvf")).display==="none"'),'la copia de la tele no se ve')
        ok('Vale ×' in await po.text_content('#gvr'),'dice de cuánto es la ronda: '+await po.text_content('#gvr'))
        n=await g.evaluate('__j.R.n'); ok(await po.evaluate('document.querySelectorAll("#gvboard li").length')==n,f'el tablero tiene {n} lugares')
        await until(pw,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',8000); await pw.click('#aski'); await pw.keyboard.type(A[0][:3],delay=60)
        await until(po,'!document.querySelector("#gvwho").hidden&&document.querySelector("#gvwho").classList.contains("typing")',5000)
        ok(await po.evaluate('document.querySelectorAll("#gvwho .gv-bl i").length')>=1,'se ven los cuadritos de quien escribe'); ok(w in await po.text_content('#gvwn'),'dice quién contesta')
        await pw.keyboard.type(A[0][3:],delay=20); await pw.keyboard.press('Enter')
        await until(po,'document.querySelector("#gvwho").classList.contains("hit")',8000); ok(True,'dice que sí estaba')
        await until(po,'document.querySelector("#gvboard li.on")&&!document.querySelector("#gvboard li.on .bl")',6000); ok(A[0].upper() in (await po.text_content('#gvboard li.on')).upper(),'la respuesta sale en el tablero')
        for m in range(3):
            await until(pw,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',12000); await pw.click('#aski'); await pw.keyboard.type('zzqq'+str(m),delay=15); await pw.keyboard.press('Enter')
            await until(po,f'document.querySelectorAll("#gvx i.on").length==={m+1}',8000)
            if m==1:
                r=await _u(po,'!document.querySelector("#gvcin").hidden&&/PREPÁRENSE/.test(document.querySelector("#gvcinb").textContent)',5000); ok(r,'aviso grande de «Prepárense»: '+await po.text_content('#gvcinb'))
        vis=await po.evaluate('(()=>{const r=document.querySelector("#gvx").getBoundingClientRect(),s=document.querySelector(".gv-sc").getBoundingClientRect();return r.top>s.bottom&&r.width>60})()'); ok(vis,'los ✕ están abajo del tablero (no encima del marcador)')
        await until(po,'!document.querySelector("#gvbn").hidden',8000); ok('Roban' in await po.text_content('#gvbn'),'aviso de robo: '+await po.text_content('#gvbn'))
        await po.screenshot(path='celv_robo.png')
        await until(g,'__j.R.phase==="done"||__j.R.phase==="steal"',8000)
        await until(po,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',15000); await po.click('#aski'); await po.keyboard.type('qqzz',delay=15); await po.keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await pw.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(pw,'!document.querySelector("#finph").hidden',20000); ok(True,'sale el final en el celular: '+await pw.text_content('#finpht'))
        ok(await po.evaluate('!document.querySelector("#gvf").src||document.querySelector("#gvf").src==="about:blank"'),'en toda la partida no se cargó la copia de la tele')
        # cambiar a «Como en la tele» desde el perfil y regresar
        await pw.click('#finphok'); await pw.evaluate('__bt.profOpen&&0')
        print('errores',errs); await b.close()
    if MAL: print('NO PASÓ:',MAL)
asyncio.run(main())
