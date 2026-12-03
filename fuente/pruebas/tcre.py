import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:10}))}")
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(1000)
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300)
        for i in range(5): await A.click('#proft')
        await until(A,'!!document.querySelector("#crepin")',3000); await A.fill('#crepin',PIN); await A.click('#creok'); await A.wait_for_timeout(600)
        print('el PIN de anfitrión no sirve como código → creador:',await A.evaluate('__shop.PF.cre'))
        for i in range(5): await A.click('#proft')
        await A.fill('#crepin',CRE); await A.click('#creok'); await until(A,'__shop.PF.cre===1',8000); await A.wait_for_timeout(900)
        print('equipado:',await A.evaluate('JSON.stringify(__shop.PF.eq)')); print('tarjeta:',await A.text_content('#unlr'),'/',await A.text_content('#unln'))
        await A.screenshot(path='cre_unl.png'); await A.wait_for_timeout(4500)
        try: await A.click('#unlok')
        except Exception: pass
        await A.wait_for_timeout(600); await A.screenshot(path='cre_prof.png'); await A.evaluate('document.querySelector("#prof .prof-in").scrollTop=420'); await A.wait_for_timeout(300); await A.screenshot(path='cre_prof2.png')
        await A.evaluate('document.querySelector("#prof").hidden=true')
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        await A.goto('http://'+link); await A.fill('#pname','Creador'); await A.click('#joinf .big'); await until(A,'!document.querySelector("#pick").hidden',15000); await A.click('#pteams [data-t="0"]')
        await until(g,'(()=>{const f=document.querySelector(".ent-full");return !!f&&!!f.firstElementChild&&f.firstElementChild.style.background.includes("90, 42, 122")&&!/LLEG|CREADOR/.test(f.textContent)})()',8000); await g.wait_for_timeout(1200); await g.screenshot(path='cre_celeb.png'); print('entrada del creador en la sala de la tele: sí')
        c2=await b.new_context(viewport={'width':390,'height':844},has_touch=True); B=await c2.new_page(); await B.goto('http://'+link); await B.fill('#pname','Beto'); await B.click('#joinf .big'); await until(B,'!document.querySelector("#pick").hidden',15000); await B.click('#pteams [data-t="1"]')
        await g.wait_for_timeout(1500)
        print('sala:',await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Creador"));return li?[li.querySelector(".j-ptit")&&li.querySelector(".j-ptit").className,li.querySelector(".j-pav").className,li.querySelector(".j-pav").innerHTML.includes("fg-creador")]:null})()'))
        await g.screenshot(path='cre_lobby.png')
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'!!document.querySelector("#bzc .hz-creador")',8000)
        await g.wait_for_timeout(2500); print('al ganar el botón ya no hay celebración:',not await g.evaluate('!!document.querySelector(".celeb,.ent-l")'))
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1200)
        ans=await g.evaluate('__j.R.q.a[1][0]'); await until(A,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',8000); await A.click('#aski'); await A.keyboard.type(ans,delay=20); await A.keyboard.press('Enter')
        await g.wait_for_timeout(300); print('letras del creador en la tele:',await g.evaluate('document.querySelector("#say").classList.contains("w-creador")'))
        await g.wait_for_timeout(400); await g.screenshot(path='cre_say.png')
        print('errores',errs); await b.close()
asyncio.run(main())
