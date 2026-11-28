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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('host '+str(e)))
        await g.goto('http://127.0.0.1:8790/'); await g.click('[data-go="create"]'); await g.wait_for_timeout(400); await g.screenshot(path='m_home.png')
        await g.click('a[href^="juego.html?modo=celulares"]'); await until(g,'window.__j&&__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        print('modo celulares activo:',await g.evaluate('CEL'), '| recuadro "¿juegas?" resaltado:',await g.evaluate('document.querySelector("#mebox").classList.contains("want")'))
        await g.fill('#mename','Leo'); await g.click('#mebox [data-t="0"]')
        P={}
        for n,t in [('Ana',-1),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            if t>=0: await pg.click(f'#pteams [data-t="{t}"]')
            P[n]=pg
        await until(g,'[...__j.NH.P.values()].length===5',8000); await g.wait_for_timeout(1500); await g.screenshot(path='m_lobby.png',full_page=True)
        # la pantalla pone a Ana en un equipo
        await g.click('.j-chip button[data-to="0"]'); await until(P['Ana'],'!document.querySelector("#pad").hidden||!document.querySelector("#gv").hidden',6000); print('Ana quedó en equipo:',await P['Ana'].evaluate('__bt.P.team'))
        # nombre del equipo
        await g.click('.j-tname[data-t="0"]'); await g.keyboard.press('Control+A'); await g.keyboard.type('Los Tigres'); await g.keyboard.press('Enter'); await until(P['Beto'],'document.querySelector("#me small").textContent==="Los Tigres"',6000); print('nombre nuevo en el celular ✓')
        # revolver
        await g.click('#shuffle'); await g.wait_for_timeout(800); print('equipos tras revolver:',await g.evaluate('[0,1].map(t=>[...__j.NH.P.values()].filter(p=>p.team===t).length)'))
        # sacar a Dani (dos toques)
        await g.click('[data-kick]:not([data-kick="me"]) >> nth=-1'); await g.wait_for_timeout(200); await g.click('[data-kick]:not([data-kick="me"]) >> nth=-1')
        await g.wait_for_timeout(1200); kicked=[n for n,q in P.items() if not await q.evaluate('document.querySelector("#v-play").hidden===false')]; print('sacado:',kicked)
        # ajustes
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="secs"] [data-v="20"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="ans"] [data-v="equipo"]')
        await g.screenshot(path='m_ajustes.png',full_page=True); print('ajustes:',await g.evaluate('JSON.stringify(__j.CFG)'),'focos del reloj:',await g.evaluate('document.querySelectorAll("#cbulbs i").length'))
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        await until(g,'__j.R&&__j.R.phase==="buzz"',15000); print('sin ruleta: directo a la pregunta ✓ | ronda:',await g.text_content('#rn'))
        pls=[q for n,q in P.items() if n not in kicked]
        for q in pls: await until(q,'__bt.P.phase==="go"',30000)
        await g.wait_for_timeout(100); await g.screenshot(path='m_buzz.png')
        me=await g.evaluate('__j.NH.P.get("me").team'); bb=await g.locator(f'#bz .h{me}').bounding_box(); await g.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
        for q in pls: await hit(q)
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(900)
        team=await g.evaluate('__j.R.ctl'); asked=[await q.evaluate('!document.querySelector("#ask").hidden') for q in pls]; print('contestan equipo',team,'| a cuántos celulares les salió el recuadro:',sum(asked),'| pantalla:',await g.evaluate('!document.querySelector("#myans").hidden'))
        await g.screenshot(path='m_play.png'); 
        A=await g.evaluate('__j.R.q.a.map(a=>a[0])'); await g.click('#myansi'); await g.keyboard.type(A[0],delay=30); await g.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',8000); await g.wait_for_timeout(2500); await g.screenshot(path='m_hit.png')
        await pls[0].screenshot(path='m_phone.png')
        for i in range(1,__import__('builtins').min(9,len(A))):
            ok=await g.evaluate(f'__j.R&&__j.R.phase==="done"')
            if ok: break
            await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\')&&document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(700)
        await until(g,'__j.R.phase==="done"',12000); await g.wait_for_timeout(2500)
        print('botón final:',await g.evaluate('!!document.querySelector("#ctl [data-a=end]")')); await g.click('#ctl [data-a=end]'); await g.wait_for_timeout(1500); await g.screenshot(path='m_end.png')
        await pls[0].wait_for_timeout(800); print('celular dice:',await pls[0].text_content('#gvturn'),'|',await pls[0].text_content('#gvr'))
        print('errores',errs); await b.close()
asyncio.run(main())
