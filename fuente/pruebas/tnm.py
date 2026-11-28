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
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-name',JSON.stringify('Viejo'));localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:500,c:{games:5},own:{'ac:ac_pirata':1,'fo:fo_mar':1,'ti:ti_capitan':1}}))}")
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(3500)
        pf=await A.evaluate('__shop.PF'); ok(pf.get('comp',{}).get('r1')==1 and pf['coin']==650 and pf['own'].get('ti:ti_veterano')==1,'compensación: 500+150 y título Veterano (%s)'%pf['coin'])
        await A.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        s1=await A.evaluate("shopToday('2026-12-01','aaa').map(o=>o.it.id).join()"); s2=await A.evaluate("shopToday('2026-12-01','bbb').map(o=>o.it.id).join()")
        ok(s1!=s2,'tienda distinta para cada quien')
        ok(await A.evaluate("!shopToday('2026-12-01','x').some(o=>o.it.ns)"),'Veterano no sale a la venta')
        # colección: comprar la última pieza
        await A.evaluate("__shop.PF.own['au:au_oceano']=1;colCheck()"); pf=await A.evaluate('__shop.PF'); ok(pf['col'].get('pirata')==1 and pf['coin']==850,'colección pirata completa +200 (%s)'%pf['coin'])
        ok(await A.evaluate("nmCheck('puto')[0]!=null && nmCheck('P3ndejo')[0]!=null && nmCheck('Penélope')[0]==null && nmCheck('Ignacio')[0]==null && nmCheck('a')[0]!=null"),'filtro de nombres')
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await A.goto('http://'+link); await A.wait_for_timeout(500)
        ok(await A.evaluate("!document.querySelector('#pname').hidden && document.querySelector('#pname').value===''"),'sin nombre: hay que escribirlo (el viejo se borró)')
        await A.fill('#pname','puto'); await A.click('#joinf .big'); await A.wait_for_timeout(300); ok('no se vale' in (await A.text_content('#joinerr')),'no deja nombre feo')
        await A.fill('#pname','Ana'); await A.click('#joinf .big'); await until(A,'!document.querySelector("#pick").hidden',15000); await A.click('#pteams [data-t="0"]'); await g.wait_for_timeout(1500)
        ok(await A.evaluate('__shop.PF.nm')=='Ana','el nombre se queda en el perfil')
        g.on('dialog',lambda d:asyncio.ensure_future(d.accept('Anita')))
        await g.click('#lteams [data-ren]'); await A.wait_for_timeout(1500)
        ok(await A.evaluate('__shop.PF.nm')=='Anita','el anfitrión le cambia el nombre (gratis)')
        ok('Anita' in await g.text_content('#lteams'),'la pantalla ya dice Anita')
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(600); await A.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        await A.click('[data-go="join"]') if await A.query_selector('[data-go="join"]') else None
        ok(await A.evaluate("document.querySelector('#pname').hidden && document.querySelector('#nmfixn').textContent==='Anita'"),'al entrar otra vez ya no pide nombre')
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300); await A.screenshot(path='nm_dbg.png'); await A.click('#nmchg'); await A.fill('#nmin','Ana Banana'); await A.click('#nmok'); await A.click('#nmok'); await A.wait_for_timeout(300)
        pf=await A.evaluate('__shop.PF'); ok(pf['nm']=='Ana Banana' and pf['coin']==550,'cambiar nombre cuesta 300 (%s)'%pf['coin'])
        await A.screenshot(path='nm_prof.png')
        print('errores',errs); 
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
