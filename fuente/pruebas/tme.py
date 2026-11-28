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
        c=await b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True); g=await c.new_page(); errs=[]
        g.on('pageerror',lambda e:errs.append(str(e)))
        await g.add_init_script("localStorage.setItem('j-me',JSON.stringify({name:'saul',team:0}));localStorage.setItem('j-cel','true')")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares'); await g.wait_for_timeout(8000)
        errs and print('NO PASÓ',errs[:2]);print('errores',errs[:3]); print('estado:',await g.text_content('#lobstat'))
        try: print('log:',await g.evaluate('__j.NH.net.log'))
        except Exception as e: print('sin __j',str(e)[:100])
        await b.close()
asyncio.run(main())
