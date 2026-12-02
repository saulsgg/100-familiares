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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:10,ach:{gemelos:1,rayo:1,novato:1}}))}")
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(800); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300); await A.click('[data-ptab=v]')
        chips=await A.evaluate('[...document.querySelectorAll("#profeq [data-g=a]")].map(x=>x.dataset.v)'); print('auras:',chips)
        await A.evaluate("document.querySelector('#vslots [data-vcat=a]').click()"); await A.click('#profeq [data-g="a"][data-v="lg_gemelos"]'); await A.wait_for_timeout(300)
        print('puesta:',await A.evaluate('__shop.PF.eq.a'),'| avatar del perfil:',await A.evaluate('document.querySelector("#profav").className'))
        await A.screenshot(path='aul_prof.png')
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await A.goto('http://'+link); await A.fill('#pname','Ana'); await A.click('#joinf .big'); await until(A,'!document.querySelector("#pick").hidden',15000); await A.click('#pteams [data-t="0"]'); await g.wait_for_timeout(1500)
        cls=await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Ana"));return li?li.querySelector(".j-pav").className:null})()'); print('en la tele:',cls)
        if 'aul-gemelos' not in (cls or '') or 'lg_rayo' not in chips or errs: print('NO PASÓ',errs[:2])
        print('errores',errs); await b.close()
asyncio.run(main())
