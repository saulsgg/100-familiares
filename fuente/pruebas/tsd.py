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
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
TV=[None]
async def ans(pg,t):
    if not await _u(pg,OPEN,12000):
        # diagnóstico: qué tenía la tele y el celular cuando no se abrió el recuadro
        try: print('DIAG tele',await TV[0].evaluate('JSON.stringify({ph:__j.R&&__j.R.phase,ck:__j.CK.run,gr:__j.R&&!!__j.R.grace,sdA:__j.R&&__j.R.sdA,hud:__j.R&&!!__j.R.hud,thief:__j.R&&__j.R.thief,say:(document.querySelector("#say")||{}).className})'))
        except Exception as e: print('DIAG tele error',e)
        try: print('DIAG cel',await pg.evaluate('JSON.stringify({ph:__bt.P.phase,hid:document.querySelector("#ask").hidden,dis:document.querySelector("#aski").disabled,cls:document.querySelector("#ask").className})'))
        except Exception as e: print('DIAG cel error',e)
        raise SystemExit('NO PASÓ: '+OPEN)
    await pg.click('#aski'); await pg.keyboard.type(t,delay=15); await pg.keyboard.press('Enter')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e))); TV[0]=g
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2'); await g.evaluate('__j.G.sc=[50,50]')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        for k in range(3): await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(2700)
        await until(g,'__j.R.phase==="steal"',6000); await ans(B,'zzz qqq')
        await until(g,'__j.R.phase==="done"',15000); print('última ronda sin puntos → marcador',await g.evaluate('__j.G.sc'))
        await g.wait_for_timeout(1500); await g.click('#ctl [data-a=end]'); await g.wait_for_timeout(600)
        print('empate → desempate:',await g.evaluate('__j.R.sd'),'| letrero:',await g.text_content('#rn')); await g.screenshot(path='sd_start.png')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); a=await g.evaluate('__j.R.q.a.map(x=>x[0])'); print('pregunta del desempate:',await g.evaluate('__j.R.q.q'))
        await ans(A,a[1]); await until(g,'__j.R.phase==="steal"',10000); print('Ana atinó la #2 → le toca a Beto | dice la tele:',await g.evaluate('document.querySelector(".rib b, #ribB")?document.querySelector("#ribB").textContent:""'))
        await ans(B,a[0]); await until(g,'__j.R.phase==="done"',10000); print('Beto atinó la #1 → marcador',await g.evaluate('__j.G.sc'))
        await g.wait_for_timeout(1500); await g.click('#ctl [data-a=end]'); await until(g,'!document.querySelector("#fin").hidden',8000)
        print('ganador:',await g.text_content('#finw'))
        print('errores',errs); await b.close()
asyncio.run(main())
