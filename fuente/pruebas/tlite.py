import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=2); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('bt-name',JSON.stringify('Leo'))")
        await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(2500)
        print('novedades a quien ya jugó:',await pg.evaluate('!document.querySelector("#newsh").hidden'),'|',await pg.evaluate('document.querySelectorAll("#newl li").length'),'puntos')
        await pg.screenshot(path='n_news.png'); await pg.click('#newok')
        await pg.click('#install'); await pg.wait_for_timeout(300); print('instalar → pasos:',await pg.evaluate('!document.querySelector("#instsh").hidden')); await pg.screenshot(path='n_inst.png'); await pg.click('#instok')
        cdp=await c.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':40})
        await pg.evaluate('(()=>{const d=document.createElement("div");d.id="busy";document.body.appendChild(d);setInterval(()=>{const t=performance.now();while(performance.now()-t<45){}},16)})()')
        await pg.wait_for_timeout(14000); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
        print('se trabó → modo ligero solo:',await pg.evaluate('document.documentElement.classList.contains("lite")'),'| aviso:',await pg.evaluate('!!document.querySelector(".lite-note")'))
        await pg.screenshot(path='n_lite.png')
        await pg.click('.lite-note button'); await pg.wait_for_timeout(300); print('quitarlo:',not await pg.evaluate('document.documentElement.classList.contains("lite")'),'| guardado:',await pg.evaluate('localStorage.getItem("lite")'))
        print('errores',errs); await b.close()
asyncio.run(main())
