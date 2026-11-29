import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# «Rompe ruletas»: un súper giro a veces rompe la ruleta, para que salga ~1 de cada 30–40 partidas (nunca muy seguido,
# y si ya pasaron muchas partidas, el siguiente súper giro la rompe). Los giros normales no cambian.
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'!!(window.__j&&__j.brk)',10000)
        ok(await g.evaluate('__j.brk.decide(1000)')==1 and await g.evaluate('__j.brk.decide(2000)')==2,'los giros normales y «¡qué fuerza!» no cambian')
        await g.evaluate("__j.brk.set({g:3,G:100,S:100})")
        ok(all([await g.evaluate('__j.brk.decide(3000)')==3 for _ in range(30)]),'recién rota, un súper giro no la vuelve a romper luego luego')
        await g.evaluate("__j.brk.set({g:60,G:100,S:100})")
        ok(await g.evaluate('__j.brk.decide(3000)')==4 and await g.evaluate('__j.brk.get().g')==0,'si ya pasaron muchas partidas, el siguiente súper giro la rompe (y vuelve a contar desde cero)')
        n=await g.evaluate("(()=>{let k=0;for(let i=0;i<7600;i++){__j.brk.set({g:20,G:100,S:100});if(__j.brk.decide(3000)===4)k++}return k})()")
        print('   roturas en 7600 súper giros (1 por partida):',n)
        ok(100<=n<=320,'con un súper giro por partida, se rompe más o menos 1 de cada 38')
        await g.evaluate("__j.brk.set({g:2,G:5,S:1})")
        ok(await g.evaluate('__j.brk.decide(4500)')==4,'aventarla a más de 4000 °/s la sigue rompiendo siempre')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
