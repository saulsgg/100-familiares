import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8790/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':1100,'height':800}); g=await c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto(U+'juego.html?modo=pantalla&nueva=1'); await g.wait_for_timeout(1200); await g.click('#lobok'); await g.wait_for_timeout(1200)
        await g.evaluate('__j.G.sc[0]=55;__j.G.sc[1]=20;__j.G.ri=1;__j.G.fin=0;localStorage.setItem("j-game",JSON.stringify({ri:1,sc:[55,20],used:[],fin:0,ended:false,st:__j.G.st,cmd:__j.G.cmd,at:Date.now()}))')
        # a media partida: Sala y equipos
        await g.evaluate('document.querySelector("#ctl [data-a=sala]")?document.querySelector("#ctl [data-a=sala]").click():document.querySelector("#salab").click()'); await g.wait_for_timeout(500)
        print('1) Sala a media partida:',await g.text_content('#savedh'),'|',await g.text_content('#savedtx'),'|',await g.text_content('#cont'),'/',await g.text_content('#fresh'))
        await g.screenshot(path='s_live.png')
        await g.click('#fresh'); await g.wait_for_timeout(200); print('   primer toque:',await g.text_content('#fresh')); await g.click('#fresh'); await g.wait_for_timeout(1200)
        print('   reiniciada → marcador',await g.evaluate('__j.G.sc'),'ronda',await g.evaluate('__j.G.ri'),'| sala cerrada',await g.evaluate('document.querySelector("#lobby").hidden'),'| ronda nueva',await g.evaluate('!!__j.R'))
        # inicio con partida guardada
        await g.evaluate('localStorage.setItem("j-game",JSON.stringify({ri:2,sc:[80,40],used:[],fin:1,ended:false,at:Date.now()}))')
        await g.goto(U+'index.html'); await g.wait_for_timeout(800)
        print('2) inicio: card continuar',await g.evaluate('!document.querySelector("#contcard").hidden'),'| ligas de modo:',await g.evaluate('[...document.querySelectorAll("#modes a")].map(a=>a.getAttribute("href"))'))
        await g.evaluate('document.querySelector("#modes a").click()'); await g.wait_for_timeout(1400)
        print('   al entrar con "Crear partida":',await g.evaluate('!document.querySelector("#saved").hidden'),await g.text_content('#savedh'),'|',await g.text_content('#cont'),'/',await g.text_content('#fresh'),'| marcador',await g.evaluate('__j.G.sc'))
        await g.click('#cont'); await g.wait_for_timeout(1200); print('   continuar → ronda',await g.evaluate('__j.G.ri'),'marcador',await g.evaluate('__j.G.sc'))
        # partida que ya terminó
        await g.evaluate('localStorage.setItem("j-game",JSON.stringify({ri:4,sc:[300,250],used:[],fin:4,ended:true,at:Date.now()}))')
        await g.goto(U+'index.html'); await g.wait_for_timeout(800)
        print('3) terminada: card continuar',await g.evaluate('!document.querySelector("#contcard").hidden'),'| ligas:',await g.evaluate('document.querySelector("#modes a").getAttribute("href")'))
        await g.goto(U+'juego.html?modo=pantalla'); await g.wait_for_timeout(1200); await g.click('#lobok'); await g.wait_for_timeout(1200)
        print('   al jugar empieza limpia:',await g.evaluate('__j.G.sc'),'ronda',await g.evaluate('__j.G.ri'),'terminada',await g.evaluate('!!__j.G.ended'))
        print('errores',errs); await b.close()
asyncio.run(main())
