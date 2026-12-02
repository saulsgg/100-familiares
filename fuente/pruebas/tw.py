import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def flick(pg):
    b=await pg.locator('#wphc').bounding_box(); cx=b['x']+b['width']/2; cy=b['y']+b['height']/2; r=b['width']*.35
    import math
    await pg.mouse.move(cx+r,cy); await pg.mouse.down()
    for k in range(1,9):
        a=k*0.28; await pg.mouse.move(cx+r*math.cos(a),cy+r*math.sin(a)); await pg.wait_for_timeout(12)
    await pg.mouse.up()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        for modo in ['celulares','pantalla']:
            hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
            await g.goto(f'http://127.0.0.1:8790/juego.html?modo={modo}&nueva=1'); await g.dispatch_event('body','pointerdown'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
            P={}
            for n,t in [('Ana',0),('Beto',1)]:
                c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
                await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
            await g.click('#lobok'); await until(g,'__j.R&&__j.R.spinner',8000)
            sp=await g.evaluate('__j.R.spinName'); other='Beto' if sp=='Ana' else 'Ana'; print(f'[{modo}] le toca girar a',sp,'| pantalla dice:',await g.text_content('#wtit'))
            await until(P[sp],'!document.querySelector("#wph").hidden',6000); await P[sp].wait_for_timeout(500); await P[sp].screenshot(path=f'w_{modo}_spinner.png')
            print('   al otro le sale la ruleta:',await P[other].evaluate('!document.querySelector("#wph").hidden'))
            for _ in range(3):
                await flick(P[sp]); await g.wait_for_timeout(1200)
                if await g.evaluate('!!__j.WH.spin'): break
                print('   (el gesto salió flojo, otra vez)')
            await until(g,'__j.WH.spin',4000); print('   la aventó desde el celular ✓')
            await P[sp].wait_for_timeout(700); await P[sp].screenshot(path=f'w_{modo}_spin.png')
            await until(g,'__j.WH.res',15000); m=await g.evaluate('__j.F.m'); th=await g.evaluate('__j.WH.th')
            await until(P[sp],'__bt.WP.res>0',8000); pm=await P[sp].evaluate('[__bt.WP.res,__bt.WP.th]')
            line=f'   cayó ×{m} en la pantalla (ángulo {th:.3f}) · celular de {sp}: ×{pm[0]} ({pm[1]:.3f})'
            if modo=='celulares':
                await until(P[other],'__bt.WP.res>0',8000); po=await P[other].evaluate('[__bt.WP.res,__bt.WP.th]'); line+=f' · celular de {other}: ×{po[0]} ({po[1]:.3f})'
            print(line); await P[sp].screenshot(path=f'w_{modo}_res.png')
            await until(g,'__j.R.phase!=="wheel"',8000); print('   siguió solo a la pregunta ✓'); await P[sp].wait_for_timeout(1600); print('   la ruleta se quitó del celular:',await P[sp].evaluate('document.querySelector("#wph").hidden'))
            await hc.close()
        print('errores',errs); await b.close()
asyncio.run(main())
