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
async def pin(pg,code):
    for d in code:
        await pg.locator(f'#pinpad .pin-k[data-d="{d}"]').dispatch_event('pointerdown'); await pg.wait_for_timeout(60)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('[data-tab="aj"]'); await g.wait_for_timeout(300)
        await g.locator('.j-lite').scroll_into_view_if_needed(); await g.screenshot(path='n_aj.png')
        await g.click('.j-lite [data-lite="on"]'); print('Ajustes → Sí:',await g.evaluate('document.documentElement.classList.contains("lite")'))
        await g.click('.j-lite [data-lite="auto"]'); print('Ajustes → Auto:',not await g.evaluate('document.documentElement.classList.contains("lite")'))
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); S=await c.new_page(); S.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await S.goto('http://'+link); await S.fill('#pname','Leo'); await S.click('#joinf .big'); await until(S,'!document.querySelector("#pick").hidden',15000); await S.click('#pteams [data-t="0"]')
        await S.wait_for_timeout(800); await S.click('#admk'); await pin(S,PIN); await until(S,'__bt.AD.ok',6000)
        await S.wait_for_timeout(1200); await S.click('#admt'); await S.wait_for_timeout(400); await S.click('.adm-tabs [data-tab="a"]'); await S.wait_for_timeout(400)
        await S.click('#admbody [data-c="lite"][data-v="on"]'); await g.wait_for_timeout(1200)
        print('panel → Sí en la tele:',await g.evaluate('document.documentElement.classList.contains("lite")'),'| botón marcado en el panel:',await S.evaluate('document.querySelector("#admbody [data-c=lite][data-v=on]").getAttribute("aria-pressed")'))
        await S.locator('#admbody [data-c="lite"]').first.scroll_into_view_if_needed(); await S.screenshot(path='n_admlite.png')
        await S.click('#admbody [data-c="lite"][data-v="auto"]'); await g.wait_for_timeout(1200); print('panel → Auto:',not await g.evaluate('document.documentElement.classList.contains("lite")'))
        print('errores',errs); await b.close()
asyncio.run(main())
