import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,subprocess,time
from playwright.async_api import async_playwright
from tapp import until
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('host '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await pg.goto('http://'+link); await pg.fill('#pname','Ana'); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
        print('antes:',await g.text_content('#lobstat'),'|',await pg.evaluate('document.querySelector("#pstat").title'))
        subprocess.run("pkill -f 'node broker.js'",shell=True); await g.wait_for_timeout(6000)
        await g.tap('#lobstat'); await g.wait_for_timeout(2500); print('registro:',await g.evaluate('document.querySelector("#netlog pre").textContent.replace(/\\n/g," | ")')); await g.screenshot(path='redo_log.png'); await g.tap('[data-nl=x]')
        print('servidor caído:',await g.text_content('#lobstat'),'|',await pg.evaluate('document.querySelector("#pstat").title'))
        subprocess.run("cd \""+os.path.join(HERE,"broker")+"\" && (nohup node broker.js >/tmp/broker.log 2>&1 &)",shell=True)
        ok=await until(g,'__j.NH.net.up&&/Listos/.test(document.querySelector("#lobstat").textContent)',30000)
        ok2=await until(pg,'__bt.P.found&&!/Sin internet|Se perdió|Buscando/.test(document.querySelector("#pstat").title)',30000)
        print('volvió:',await g.text_content('#lobstat'),'|',await pg.evaluate('document.querySelector("#pstat").title'))
        if not ok or not ok2: print('NO PASÓ: no se recuperó la conexión')
        print('errores',errs); await b.close()
asyncio.run(main())
