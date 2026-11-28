import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
PROF={'nm':'Leo','c':{'games':3,'hits':4},'ach':{'novato':1},'wel':1,'coin':100,'own':{'fo:fo_mar':1},'eq':{'t':'novato','a':0,'fo':'fo_mar','w':'','h':''}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        c=await b.new_context(viewport={'width':360,'height':780},is_mobile=True,has_touch=True); g=await c.new_page(); g.on('pageerror',lambda e:errs.append('host '+str(e)))
        await g.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('bt-myav',JSON.stringify('jaguar'));localStorage.setItem('bt-name',JSON.stringify('Leo'));localStorage.setItem('bt-uid',JSON.stringify('uidsaul000'))}"%json.dumps(PROF))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000)
        print('nombre ya escrito:',await g.input_value('#mename'))
        await g.tap('#mebox [data-t="0"]'); await g.wait_for_timeout(600)
        print('jugador de la pantalla:',await g.evaluate('(()=>{const p=__j.NH.P.get("me");return [p.av,JSON.stringify(p.eq)]})()'))
        print('en la sala:',await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Leo"));return li?[li.querySelector(".j-ptit")&&li.querySelector(".j-ptit").textContent,li.querySelector(".j-pav").className,li.querySelector(".j-pav").innerHTML.includes("fg-mar")]:null})()'))
        await g.screenshot(path='me_lobby.png')
        await g.evaluate('__j.CFG.flash=0;__j.CFG.wheel=0'); await g.tap('#lobok'); await g.evaluate('__j.G.ri=2')
        await until(g,'__j.BZ&&__j.BZ.st==="go"',25000); await g.tap('.l3-half.h0')
        await until(g,'__j.R&&__j.R.phase==="play"',15000); await until(g,'!document.querySelector("#myans").hidden',10000)
        ans=await g.evaluate('__j.R.q.a[0][0]'); await g.tap('#myansi'); await g.keyboard.type(ans,delay=20); await g.keyboard.press('Enter'); await g.wait_for_timeout(2500)
        p1=await g.evaluate('__j.meLoad()'); print('después de atinar: atinadas',p1['c'].get('hits'),'| botones',p1['c'].get('bz'),'| fichas',p1['coin'],'| logros',list(p1['ach'].keys()))
        await g.evaluate('__j.G.sc=[300,0];__j.finStart()'); await g.wait_for_timeout(3000)
        p2=await g.evaluate('__j.meLoad()'); print('al final: partidas',p2['c'].get('games'),'| ganadas',p2['c'].get('wins'),'| fichas',p2['coin'])
        print('temporada:',await g.evaluate('JSON.stringify(__j.temp().p)'))
        p2['c'].get('games')!=4 and print('NO PASÓ: no contó la partida')
        print('errores',errs); await b.close()
asyncio.run(main())
