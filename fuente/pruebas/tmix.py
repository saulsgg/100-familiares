import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,time
from playwright.async_api import async_playwright
from tapp import until,hit,URL
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        host=await (await b.new_context(viewport={'width':1280,'height':800})).new_page(); host.on('pageerror',lambda e:errs.append('host '+str(e)))
        await host.goto(URL); await host.click('[data-go=host]'); await until(host,'__bt.H.net&&__bt.H.net.up',10000); code=await host.text_content('#hcode')
        link=await host.text_content('#hlink'); print('link del QR:',link)
        pls=[]
        for i,(n,rtc) in enumerate((('Directo',True),('Sin directo',False))):
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True)
            if not rtc: await c.add_init_script('window.RTCPeerConnection=undefined')
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{i}"]'); pls.append(pg)
        await until(host,'[...__bt.H.P.values()].every(p=>p.ping!=null)&&[...__bt.H.P.values()].some(p=>p.dc&&p.dc.readyState==="open")',15000); await host.wait_for_timeout(4500)
        print('estado:',[await q.text_content('#pstat') for q in pls],await host.evaluate('[...__bt.H.P.values()].map(p=>p.name+": "+(p.dc&&p.dc.readyState==="open"?"directo":"servidor")+" "+p.ping+"ms")'))
        for k in range(2):
            await until(host,'!document.querySelector("#go").disabled',5000); await host.click('#go')
            for q in pls: await until(q,'__bt.P.phase==="go"',12000)
            order=pls if k==0 else pls[::-1]
            await hit(order[0]); t0=time.time(); await order[1].wait_for_timeout(120); await hit(order[1])
            await until(host,'__bt.H.phase==="res"',5000); dt=time.time()-t0
            print(f'ronda {k+1}: gana',await host.evaluate('__bt.H.res.list[0].name'),f'| la tele decidió {dt:.2f} s después del primer toque')
        await pls[0].wait_for_timeout(1500); await pls[1].screenshot(path='p_res_mix.png')
        print('errores',errs); await b.close()
asyncio.run(main())
