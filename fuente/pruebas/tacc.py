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
import re
NEWSV=re.search(r"v:'(botones-v\d+)'",open(ROOT+'news.js',encoding='utf-8').read()).group(1)  # la versión de hoy: que no salga la hoja de novedades
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def nctx(b,init,**k):
    c=await b.new_context(**k); await c.add_init_script("localStorage.setItem('cf-local','1');localStorage.setItem('news-seen',JSON.stringify(NEWS_V));".replace('NEWS_V',json.dumps(NEWSV))+init); return c
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        import random;nm='Ana'+str(random.randint(100,999))
        A=await (await nctx(b,"if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',JSON.stringify('uidcelana'+String(Date.now()).slice(-6)));localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:300,comp:{r1:1},nm:''}))}",viewport={'width':390,'height':844},has_touch=True)).new_page(); A.on('pageerror',lambda e:errs.append('A '+str(e)))
        B=await (await nctx(b,"if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:50,comp:{r1:1}}))}",viewport={'width':1280,'height':800})).new_page(); B.on('pageerror',lambda e:errs.append('B '+str(e)))
        for pg in (A,B): await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(700); await pg.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        ok(await A.evaluate(f"__acc.nmClaim('{nm}')")=='','A aparta su nombre'); await A.evaluate(f"__acc.nmSet('{nm}',1)")
        ok('ya lo tiene' in await B.evaluate(f"__acc.nmClaim('{nm.lower()}')"),'B no puede usar el mismo nombre (aunque sea en minúsculas)')
        await A.evaluate("document.querySelector('#newsh').hidden=true"); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300); await A.click('#accpin'); await A.fill('#accpi','2468'); await A.click('#accpf button'); await until(A,"__shop&&document.querySelector('#accbox').textContent.includes('PIN guardado')",8000); ok(True,'A le pone PIN')
        await B.evaluate("document.querySelector('#newsh').hidden=true"); await B.click('#v-home [data-prof]'); await B.wait_for_timeout(300); await B.click('#accin'); await B.fill('#accin1',nm); await B.fill('#accin2','1111'); await B.click('#accif button'); await B.wait_for_timeout(800)
        ok('incorrecto' in await B.text_content('#accerr'),'PIN malo no entra')
        await B.fill('#accin2','2468'); await B.click('#accif button'); await until(B,"document.querySelector('#accbox').textContent.includes('aprueba')",8000)
        await A.evaluate("__acc.accWatch()"); await until(A,"!!document.querySelector('#accq')&&!document.querySelector('#accq').hidden",8000); ok(True,'a A le pregunta si deja entrar')
        await A.click('#accq [data-ay="1"]')
        await until(B,"document.querySelector('#accbox').textContent.includes('Ya estás')",15000); ok(True,'B entra a la cuenta')
        await until(B,"__shop.PF.coin===350",15000); ok(await B.evaluate("JSON.parse(localStorage.getItem('bt-uid'))")==await A.evaluate("__bt.P.uid"),'B usa la misma cuenta y junta las fichas (350)')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
