import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,math
from playwright.async_api import async_playwright
from tapp import until
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[];g=await b.new_page(viewport={'width':1100,'height':800}); g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'window.__j',8000); await g.click('#lobok'); await until(g,'__j.R&&__j.R.phase==="wheel"',8000); await g.wait_for_timeout(1200)
        bx=await g.locator('#wst').bounding_box(); cx=bx['x']+bx['width']/2; cy=bx['y']+bx['height']/2; r=bx['width']*.38
        print('encima:',await g.evaluate(f'(()=>{{const e=document.elementFromPoint({cx+r},{cy});return e?e.id+" "+e.className:null}})()'))
        await g.mouse.move(cx+r,cy); await g.mouse.down()
        for k in range(1,13): a=k*0.45; await g.mouse.move(cx+r*math.cos(a),cy+r*math.sin(a)); await g.wait_for_timeout(4)
        await g.mouse.up(); await g.wait_for_timeout(300); await g.evaluate('__j.fx(2600)'); await g.wait_for_timeout(500)
        print('giro:',await g.evaluate('JSON.stringify({spin:__j.WH.spin,om:__j.WH.om,res:__j.WH.res})'),await g.text_content('#wres'),'| letrero:',await g.text_content('#wfx'),await g.get_attribute('#wfx','class'),'| ruleta:',await g.get_attribute('#wst','class'))
        await g.screenshot(path='sp.png'); print('errores',errs); await b.close()
asyncio.run(main())
