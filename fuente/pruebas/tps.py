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
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        ca=await b.new_context(viewport={'width':390,'height':844},has_touch=True); A=await ca.new_page(); A.on('pageerror',lambda e:errs.append('A '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',JSON.stringify('uidcel'));localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:500,nm:'Leo',comp:{r1:1},c:{games:10,wins:4,streak:2,streakMax:3},ach:{novato:1},own:{'ac:ac_gorra':1}}))}")
        cb=await b.new_context(viewport={'width':1280,'height':800}); B=await cb.new_page(); B.on('pageerror',lambda e:errs.append('B '+str(e)))
        await B.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',JSON.stringify('uidpc'));localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:100,nm:'Leo',comp:{r1:1},c:{games:3,wins:1,streak:0,streakMax:5},ach:{rayo:1},own:{'ac:ac_mago':1}}))}")
        for pg in (A,B): await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(800); await pg.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)"); await pg.click('#v-home [data-prof]'); await pg.wait_for_timeout(300)
        await A.click('#psmk'); await A.wait_for_timeout(300); code=await A.text_content('.ps-code'); print('código:',code)
        await B.click('#psin'); await B.fill('#psi',code); await B.click('#psf button')
        await until(B,"__shop.PF.coin===600",15000); ok(True,'B junta las fichas: 600')
        await until(A,"__shop.PF.coin===600",15000); ok(True,'A también ve 600')
        pa=await A.evaluate('__shop.PF'); ok(pa['c']['games']==13 and pa['c']['streakMax']==5 and pa['ach'].get('rayo') and pa['own'].get('ac:ac_mago'),'se suman partidas, logros y cosas (%s)'%pa['c'])
        ok(await B.evaluate("JSON.parse(localStorage.getItem('bt-uid'))")=='uidcel','la compu usa el mismo id que el celular (para las tablas)')
        await A.evaluate("coinAdd(20)"); await until(B,"__shop.PF.coin===620",15000); ok(True,'gana 20 en el cel → la compu ve 620')
        await B.evaluate("__shop.PF.coin-=50;pfSave()"); await until(A,"__shop.PF.coin===570",15000); ok(True,'gasta 50 en la compu → el cel ve 570')
        await B.evaluate("nmSet('Leo G')"); await until(A,"__shop.PF.nm==='Leo G'",15000); ok(True,'el nombre nuevo pasa al otro aparato')
        # la pantalla del juego en la compu usa el mismo perfil
        print('antes',await B.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('bt-psync'));return [s.own.coin,Object.values(s.oth).map(o=>o.coin),JSON.parse(localStorage.getItem('bt-prof')).coin]})()"))
        g=await cb.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.wait_for_timeout(1500)
        print('después',await g.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('bt-psync'));return [s.own.coin,Object.values(s.oth).map(o=>o.coin)]})()"));print('dbg',await g.evaluate("JSON.parse(localStorage.getItem('bt-prof')).coin"),await g.input_value('#mename'),await g.evaluate('!!document.querySelector("#mename")'))
        ok(await g.evaluate("JSON.parse(localStorage.getItem('bt-prof')).coin")==570 and await g.input_value('#mename')=='Leo G','la pantalla del juego en la compu trae tu perfil junto')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
