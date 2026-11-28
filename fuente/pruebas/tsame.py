import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True)
        g=await c.new_page(); await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.wait_for_timeout(3500)
        code=await g.evaluate('__j.NH.code'); print('código',code,'| aviso en la sala visible:',await g.evaluate('!document.querySelector("#mehint").hidden'))
        await g.screenshot(path='r3_lobby.png')
        pg=await c.new_page(); await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(800)
        await pg.tap('[data-go="join"]'); await pg.fill('#code',code); await pg.fill('#pname','Leo'); await pg.tap('#joinf .big')
        await pg.wait_for_timeout(500); (await pg.evaluate('document.querySelector("#samehost").hidden')) and print('NO PASÓ: no salió el aviso');print('aviso mismo celular:',await pg.evaluate('!document.querySelector("#samehost").hidden'),'| modo',await pg.evaluate('__bt.P.code||"-"'))
        await pg.screenshot(path='r3_same.png',full_page=True)
        await pg.tap('#sameyes'); await pg.wait_for_timeout(1500); print('entró de todos modos:',await pg.evaluate('__bt.P.code'))
        # otro celular (otro aparato) no ve el aviso
        c2=await b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True); q=await c2.new_page(); await q.goto('http://127.0.0.1:8790/index.html'); await q.wait_for_timeout(800)
        await q.tap('[data-go="join"]'); await q.fill('#code',code); await q.fill('#pname','Ana'); await q.tap('#joinf .big'); await q.wait_for_timeout(800)
        print('otro aparato sin aviso:',await q.evaluate('document.querySelector("#samehost").hidden'),'| entró',await q.evaluate('__bt.P.code'))
        await b.close()
asyncio.run(main())
