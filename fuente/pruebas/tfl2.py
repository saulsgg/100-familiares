import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
FLP='!document.querySelector("#flp").hidden'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1200)
        async def play_last_round(lob=True):
            if lob: await g.click('#lobok')
            await g.evaluate('__j.G.ri=2')
            for q in (A,B): await until(q,'__bt.P.phase==="go"',30000)
            await hit(A); await B.wait_for_timeout(200); await hit(B)
            await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1200)
            n=await g.evaluate('__j.R.n')
            for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(400)
            await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await play_last_round()
        await until(A,FLP,8000); print('[pantalla] relámpago arranca:',await g.evaluate('__j.fl().ph'),'| la tele no se recarga sola a media ronda:',not await g.evaluate('__j.upd.safe()'))
        # Beto recarga su celular a media elección
        await B.reload(); await B.wait_for_timeout(800); await B.click('#joinf .big'); await until(B,'__bt.P.found',15000); await until(B,FLP,8000); print('Beto recargó y le vuelve a salir:',await B.text_content('#flpt'))
        await A.click('#flpme'); await B.click('#flpme'); await until(A,'!document.querySelector("#flpq").hidden',8000)
        await A.fill('#flpi','algo'); await A.press('#flpi','Enter'); await g.wait_for_timeout(500)
        # Ana recarga a media pregunta
        await A.reload(); await A.wait_for_timeout(800); await A.click('#joinf .big'); await until(A,'__bt.P.found',15000); await until(A,'!document.querySelector("#flpq").hidden',8000); print('Ana recargó a media tanda y sigue contestando:',await A.text_content('#flpn'))
        await g.click('#rlpx button'); await g.wait_for_timeout(1200)
        print('saltar: sin relámpago',await g.evaluate('!__j.fl()'),'| overlay oculto:',await g.evaluate('document.querySelector("#rlp").hidden'),'| cels cerrados:',await A.evaluate('document.querySelector("#flp").hidden'),await B.evaluate('document.querySelector("#flp").hidden'))
        await until(g,'!document.querySelector("#fin").hidden',8000); print('ceremonia después de saltar ✓')
        # nueva partida y reiniciar a media relámpago
        await g.evaluate('document.querySelector("#finagain")&&document.querySelector("#finagain").click()'); await g.wait_for_timeout(1500)
        print('nueva partida: relámpago otra vez permitido:',await g.evaluate('!__j.G.flashDone'))
        await play_last_round(False)
        await until(A,FLP,8000); print('2a partida: relámpago otra vez ✓')
        await g.evaluate('document.querySelector("#salab").click()'); await g.wait_for_timeout(800)
        await g.evaluate('document.querySelector("#fresh").click()'); await g.wait_for_timeout(300); await g.evaluate('document.querySelector("#fresh").click()'); await g.wait_for_timeout(1500)
        print('reiniciar a media relámpago → se cancela:',await g.evaluate('!__j.fl()'),'| tele sin overlay:',await g.evaluate('document.querySelector("#rlp").hidden'),'| cels cerrados:',await A.evaluate('document.querySelector("#flp").hidden'),await B.evaluate('document.querySelector("#flp").hidden'))
        print('errores',errs); await b.close()
asyncio.run(main())
