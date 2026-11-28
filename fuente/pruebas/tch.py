import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio
from playwright.async_api import async_playwright
from tapp import until,hit,URL
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800}); host=await hc.new_page(); host.on('pageerror',lambda e:errs.append('host '+str(e)))
        await host.goto(URL); await host.click('[data-go=host]'); await until(host,'__bt.H.net&&__bt.H.net.up',10000); code=await host.text_content('#hcode')
        pls=[]
        for i,n in enumerate(['Rápido-lento','Normal']):
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            if i==0:
                cdp=await c.new_cdp_session(pg); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':300,'downloadThroughput':-1,'uploadThroughput':-1})
            await pg.goto(URL+'#j='+code); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{i}"]'); pls.append(pg)
        # cambiar de equipo: el segundo se pasa a Turquesas y regresa a Dorados
        await pls[1].wait_for_timeout(500); await pls[1].click('#chteam'); await pls[1].wait_for_timeout(300); vis=await pls[1].is_visible('#pick'); await pls[1].screenshot(path='p_chteam.png')
        await pls[1].click('#pteams [data-t="0"]'); ok=await until(host,'[...__bt.H.P.values()].find(p=>p.name==="Normal").team===0',5000); print('cambiar de equipo: se ve la pantalla',vis,'| la tele lo pasa a Turquesas',ok)
        await pls[1].click('#chteam'); await pls[1].click('#pteams [data-t="1"]'); ok=await until(host,'[...__bt.H.P.values()].find(p=>p.name==="Normal").team===1',5000); print('y regresa a Dorados',ok)
        await until(host,'[...__bt.H.P.values()].every(p=>p.ping!=null)',8000); print('señales',await host.evaluate('[...__bt.H.P.values()].map(p=>p.name+" "+p.ping+"ms")'),'retraso usado por la tele',await host.evaluate('Math.round(__bt.H.lat)'))
        # el de internet lento toca primero en SU tiempo; el normal toca después pero llega antes a la tele
        await host.click('#go')
        await until(pls[0],'__bt.P.phase==="go"',12000); await hit(pls[0])
        await until(pls[1],'__bt.P.phase==="go"',12000); await pls[1].wait_for_timeout(250); await hit(pls[1])
        await until(host,'__bt.H.phase==="res"',5000); await host.wait_for_timeout(1500)
        print('resultado con internet lento:',await host.evaluate('JSON.stringify({win:__bt.H.res.win,list:__bt.H.res.list.map(p=>p.name+" "+p.rt)})'))
        print('errores',errs); await b.close()
asyncio.run(main())
