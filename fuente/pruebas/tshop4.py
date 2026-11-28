import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':360,'height':780},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await pg.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:5000}))}")
        await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(1500)
        print('animalitos visibles antes de comprar:',await pg.evaluate('avList([]).filter(a=>a.shop).length'))
        # fuerza una tienda con el panda para probar la compra
        await pg.evaluate('''(()=>{const it=SHOP.find(x=>x.id==="panda");window.shopToday=()=>[{it,p:it.p,star:0}].concat(SHOP.filter(x=>x.k!=="av").slice(0,6).map(it=>({it,p:it.p})))})()''')
        await pg.click('#v-home [data-shop]'); await pg.wait_for_timeout(400)
        await pg.click('[data-buy="0"]'); await pg.click('[data-buy="0"]'); await pg.wait_for_timeout(300); await pg.click('[data-buy="0"]'); await pg.wait_for_timeout(300)
        print('compró y se puso el panda:',await pg.evaluate('__bt.P.av'),'| fichas',await pg.evaluate('__shop.PF.coin'),'| botón',await pg.text_content('[data-buy="0"]'))
        print('ahora sale en su lista:',await pg.evaluate('avList([]).filter(a=>a.shop).map(a=>a.id)'))
        await pg.screenshot(path='sh4_shop.png')
        await pg.click('#shopx'); await pg.click('#v-home [data-prof]'); await pg.wait_for_timeout(300); await pg.click('#profav'); await pg.wait_for_timeout(300)
        print('en el selector:',await pg.evaluate('!!document.querySelector("#avg [data-av=panda]")'),'| dragón no:',await pg.evaluate('!document.querySelector("#avg [data-av=dragon]")'))
        await pg.screenshot(path='sh4_pick.png')
        print('errores',errs); await b.close()
asyncio.run(main())
