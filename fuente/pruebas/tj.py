import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,time
from playwright.async_api import async_playwright
from tapp import until,hit
URL='http://127.0.0.1:8790/'
async def main():
    W,Hh,tag=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':W,'height':Hh},has_touch=True); g=await hc.new_page()
        g.on('pageerror',lambda e:errs.append('tele '+str(e))); g.on('response',lambda r:errs.append('HTTP %d %s'%(r.status,r.url)) if r.status>=400 and 'favicon' not in r.url else None)
        await g.goto(URL+'juego.html'); ok=await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.wait_for_timeout(600); await g.screenshot(path=f'{tag}_lobby.png')
        code=await g.text_content('#lobcode'); link=await g.text_content('#qrlink'); print('sala',ok,code,link)
        # ---- sin celulares: botones en la misma pantalla ----
        await g.click('#lobok'); await g.wait_for_timeout(1400); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(1300); await g.screenshot(path=f'{tag}_wheel.png')
        print('ruleta ×',await g.evaluate('__j.F.m'))
        await g.click('#wok'); await g.wait_for_timeout(2600); await g.screenshot(path=f'{tag}_q.png')
        await until(g,'!document.querySelector("#bz").hidden',15000); print('botones en pantalla (sin celulares), net=',await g.evaluate('!!__j.BZ.net'))
        await until(g,'document.querySelector("#bz").classList.contains("l3-go")',12000); await g.wait_for_timeout(150)
        bb=await g.locator('#bz .h1').bounding_box(); await g.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
        await until(g,'__j.R&&__j.R.phase==="play"',9000); await g.wait_for_timeout(900); print('contesta equipo',await g.evaluate('__j.R.ctl'),'reloj',await g.evaluate('__j.CK.run'))
        await g.click('#board .tile[data-i="0"]'); await g.wait_for_timeout(1500); await g.click('#board .tile[data-i="2"]'); await g.wait_for_timeout(1800)
        await g.screenshot(path=f'{tag}_play.png'); print('banco',await g.evaluate('__j.R.bank'),'×',await g.evaluate('__j.R.m'))
        for k in range(3):
            await g.click('#ctl [data-a=x]'); await g.wait_for_timeout(1700)
        await until(g,'__j.R.phase==="steal"',5000); await g.wait_for_timeout(900); await g.screenshot(path=f'{tag}_steal.png'); print('fase',await g.evaluate('__j.R.phase'))
        await g.click('#board .tile[data-i="1"]'); await until(g,'__j.R.phase==="done"',6000); await g.wait_for_timeout(2600)
        await g.screenshot(path=f'{tag}_award.png'); print('puntos',await g.evaluate('JSON.stringify(__j.G.sc)'))
        await g.click('#ctl [data-a=rest]'); await g.wait_for_timeout(3500); await g.screenshot(path=f'{tag}_rest.png')
        # ---- con celulares ----
        pls=[]
        for i,n in enumerate(['Leo','Sobrino']):
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{i}"]'); pls.append(pg)
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(2500)
        await g.click('#salab'); await g.wait_for_timeout(500); await g.screenshot(path=f'{tag}_lobby2.png'); await g.click('#lobok')
        await g.click('#ctl [data-a=next]'); await g.wait_for_timeout(1400); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(900); await g.click('#wok')
        await until(g,'!document.querySelector("#bz").hidden',15000); print('botones por celular, net=',await g.evaluate('!!__j.BZ.net'))
        for q in pls: await until(q,'__bt.P.phase==="go"',12000)
        await g.wait_for_timeout(100); await g.screenshot(path=f'{tag}_netgo.png')
        await hit(pls[0]); await pls[1].wait_for_timeout(150); await hit(pls[1])
        await until(g,'__j.BZ.st==="card"',6000); await g.wait_for_timeout(700); await g.screenshot(path=f'{tag}_netcard.png')
        await until(g,'__j.R.phase==="play"',8000); await g.wait_for_timeout(800)
        print('contesta',await g.evaluate('__j.R.ctl'),'| celular de Leo dice:',await pls[0].text_content('#pmsg'),'/',await pls[0].text_content('#psub'))
        await pls[1].screenshot(path=f'{tag}_phone.png')
        # falta por celular en la siguiente ronda
        await g.click('#ctl [data-a=buzz]'); await until(pls[1],'__bt.P.phase==="wait"',12000); await pls[1].wait_for_timeout(700); await hit(pls[1])
        await until(g,'__j.BZ.st==="card"',6000); await g.wait_for_timeout(500); await g.screenshot(path=f'{tag}_netfoul.png')
        await until(g,'__j.R.phase==="play"',8000); print('tras la falta contesta',await g.evaluate('__j.R.ctl'))
        print('errores',errs); await b.close()
asyncio.run(main())
