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
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.goto('http://'+link); await A.fill('#pname','Ana'); await A.click('#joinf .big'); await until(A,'!document.querySelector("#pick").hidden',15000); await A.click('#pteams [data-t="0"]'); await g.wait_for_timeout(1200)
        await g.evaluate('__j.enc.encTick()'); await until(A,"!!document.querySelector('#encb')&&!document.querySelector('#encb').hidden",8000); ok(True,'al celular le llega una encuesta en la sala')
        await A.screenshot(path='enc_cel.png')
        q=await A.text_content('#encb p'); await A.fill('#enci','asdfgh'); await A.click('#encb [type=submit]'); await g.wait_for_timeout(800)
        ok(await g.evaluate("Object.keys(__j.GD[__j.GR.cur].own.enc||{}).length")==0,'«asdfgh» no se guarda (sin sentido)')
        await g.evaluate("__j.enc.ENCS[[...__j.NH.P.keys()].find(k=>k!=='me')].at=0"); await g.evaluate('__j.enc.encTick()'); await until(A,"!document.querySelector('#encb').hidden",8000)
        await A.fill('#enci','Tacos'); await A.click('#encb [type=submit]'); await g.wait_for_timeout(800)
        ok((await g.evaluate("JSON.stringify(__j.GD[__j.GR.cur].own.enc)")).find('Tacos')>=0,'la respuesta con sentido sí se guarda')
        # simular que ya contestaron 7 personas una pregunta
        await g.evaluate("(()=>{const o=__j.GD[__j.GR.cur].own;o.enc=o.enc||{};o.enc[0]={u1:'Toalla',u2:'toallas',u3:'Bloqueador',u4:'Traje de baño',u5:'toalla',u6:'bloqueador solar',u7:'pelota'};})()")
        await g.click('.j-tabs [data-tab="fama"]'); await g.wait_for_timeout(500)
        ok(await g.evaluate("!!document.querySelector('.j-enc[data-ek=\"0\"]')"),'la encuesta lista aparece para que el admin la revise')
        print('   grupos:',await g.evaluate("[...document.querySelectorAll('.j-enc[data-ek=\"0\"] li')].map(l=>l.textContent.trim()).join(' | ')"))
        g.on('dialog',lambda d:asyncio.ensure_future(d.accept(PIN))); await g.click('[data-eok="0"]'); await g.wait_for_timeout(800)
        ok((await g.evaluate("JSON.stringify(Object.values(__j.GD[__j.GR.cur].own.cq||{}))")).find('Toalla')>=0,'el admin la aprueba y entra al juego')
        await g.screenshot(path='enc_tv.png')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
