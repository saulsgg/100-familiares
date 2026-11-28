import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,time,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8790/'
async def until(pg,expr,ms=15000):
    t=time.time()
    while time.time()-t<ms/1000:
        try:
            if await pg.evaluate(expr): return True
        except Exception: pass
        await pg.wait_for_timeout(40)
    return False
async def hit(pg):
    bb=await pg.locator('#dome').bounding_box(); await pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800}); host=await hc.new_page(); host.on('pageerror',lambda e:errs.append('host '+str(e)))
        await host.goto(URL); await host.wait_for_timeout(500); await host.screenshot(path='home.png')
        await host.click('[data-go=host]')
        ok=await until(host,'__bt.H.net&&__bt.H.net.up',10000); code=await host.text_content('#hcode'); print('sala abierta',ok,code)
        players=[];names=['Leo','Sobrino','Papá']
        for i,n in enumerate(names):
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto(URL+'#j='+code); await pg.wait_for_timeout(300); await pg.fill('#pname',n); await pg.click('#joinf .big')
            ok=await until(pg,'!document.querySelector("#pick").hidden',10000); print(n,'conectado',ok)
            await pg.click(f'#pteams [data-t="{[0,1,0][i]}"]'); players.append(pg)
        await players[0].screenshot(path='p_pick.png') if False else None
        await until(host,'__bt.H.P.size===3&&[...__bt.H.P.values()].every(p=>p.team>=0&&p.ping!=null)',8000)
        ok=await until(host,'[...__bt.H.P.values()].every(p=>p.dc&&p.dc.readyState==="open")',15000); await host.wait_for_timeout(2500)
        print('conexión directa con los 3:',ok,[await q.text_content('#pstat') for q in players])
        await host.screenshot(path='h_lobby.png'); await players[0].screenshot(path='p_idle.png')
        print('equipos en la pantalla:',await host.evaluate('[...__bt.H.P.values()].map(p=>p.name+":"+p.team+":"+p.ping+"ms")'))
        # ronda 1: gana Dorados (Sobrino), luego Leo y Papá
        await host.click('#go'); await players[1].wait_for_timeout(1300); await players[1].screenshot(path='p_wait.png'); await host.screenshot(path='h_wait.png')
        for pg in players: await until(pg,'__bt.P.phase==="go"',9000)
        await host.screenshot(path='h_go.png'); await players[1].screenshot(path='p_go.png')
        await players[0].mouse.click(30,700); await players[0].wait_for_timeout(80); print('tocar fuera del botón no cuenta:',await players[0].evaluate('__bt.P.phase'))
        await hit(players[1]); await players[0].wait_for_timeout(120); await hit(players[0]); await players[2].wait_for_timeout(200); await hit(players[2])
        await until(host,'__bt.H.phase==="res"',4000); await host.wait_for_timeout(1500)
        await host.screenshot(path='h_res1.png'); await players[1].screenshot(path='p_win.png'); await players[0].screenshot(path='p_lose.png')
        print('ronda 1:',await host.evaluate('JSON.stringify({kind:__bt.H.res.kind,win:__bt.H.res.win,list:__bt.H.res.list.map(p=>p.name+" "+p.rt)})'))
        # ronda 2: Leo se adelanta → le toca a Dorados
        await until(host,'!document.querySelector("#go").disabled',4000); await host.click('#go')
        await until(players[0],'__bt.P.phase==="wait"',4000); await players[0].wait_for_timeout(500); await hit(players[0]); await players[0].wait_for_timeout(300); await players[0].screenshot(path='p_early.png')
        await until(host,'__bt.H.phase==="res"',4000); await host.wait_for_timeout(1500); await host.screenshot(path='h_foul.png'); await players[0].screenshot(path='p_foul.png'); await players[1].screenshot(path='p_tocar.png')
        print('ronda 2:',await host.evaluate('JSON.stringify({kind:__bt.H.res.kind,win:__bt.H.res.win,foul:__bt.H.res.foul&&__bt.H.res.foul.name})'))
        # ronda 3: regla suave; Papá toca antes (solo espera) y luego gana
        await host.click('#rule [data-r=soft]'); await until(host,'!document.querySelector("#go").disabled',4000); await host.click('#go')
        await until(players[2],'__bt.P.phase==="wait"',4000); await players[2].wait_for_timeout(400); await hit(players[2]); await players[2].wait_for_timeout(100)
        print('regla suave, Papá sigue en:',await players[2].evaluate('__bt.P.phase'))
        for pg in players: await until(pg,'__bt.P.phase==="go"',9000)
        await hit(players[2]); await players[1].wait_for_timeout(150); await hit(players[1])
        await until(host,'__bt.H.phase==="res"',4000); await host.wait_for_timeout(1200)
        print('ronda 3:',await host.evaluate('JSON.stringify({kind:__bt.H.res.kind,win:__bt.H.res.win,list:__bt.H.res.list.map(p=>p.name+" "+p.rt)})'))
        # reconexión: Papá cierra y vuelve a entrar
        await players[2].context.close(); await until(host,'__bt.H.P.size===2',8000); print('al salir Papá quedan',await host.evaluate('__bt.H.P.size'))
        c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); await pg.goto(URL+'#j='+code); await pg.fill('#pname','Papá'); await pg.click('#joinf .big')
        ok=await until(host,'__bt.H.P.size===3',10000); print('Papá regresó',ok,'(equipo nuevo uid → escoge otra vez:',await pg.evaluate('__bt.P.team'),')')
        await host.click('#lobbyb'); await host.wait_for_timeout(400); await host.click('.tav[data-t="1"]'); await host.wait_for_timeout(300); await host.screenshot(path='h_sheet.png')
        await host.click('#avg [data-av="xolo"]'); await host.click('#avclose'); await until(players[1],'__bt.P.st.av[1]==="xolo"',3000); print('animalito nuevo llega al celular:',await players[1].evaluate('__bt.P.st.av[1]'))
        # código mal escrito
        c2=await b.new_context(viewport={'width':412,'height':915}); q=await c2.new_page(); await q.goto(URL); await q.click('[data-go=join]'); await q.fill('#code','ZZZZ'); await q.fill('#pname','Prueba'); await q.click('#joinf .big'); await q.wait_for_timeout(7000); print('código malo:',await q.text_content('#pstat'),'|',await q.text_content('#pmsg'))
        print('errores',errs); await b.close()
if __name__=="__main__": asyncio.run(main())
