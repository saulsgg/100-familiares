import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,time
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
CHAT='!document.querySelector("#chat").hidden'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo='+(sys.argv[1] if len(sys.argv)>1 else 'pantalla')+'&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            if n=='Caro':
                await pg.click('#myavb'); await pg.wait_for_timeout(300); await pg.screenshot(path='h_pickav.png'); await pg.click('#avg [data-av="xolo"]'); await pg.click('#avclose')
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; await pg.wait_for_timeout(400)
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(2500)
        print('animalitos en la sala:',await g.evaluate('[...__j.NH.P.values()].map(p=>p.name+":"+p.av).join(" ")'))
        await g.screenshot(path='h_lobby.png')
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); await P['Ana'].wait_for_timeout(120)
        for n in ['Beto','Caro','Dani']: await hit(P[n])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(2500)
        for k in range(2): await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(2600)
        await until(P['Caro'],CHAT,6000)
        print('2 ✕ → junta para robar | Caro/Dani:',await P['Caro'].evaluate(CHAT),await P['Dani'].evaluate(CHAT),'| Ana/Beto no:',not await P['Ana'].evaluate(CHAT),not await P['Beto'].evaluate(CHAT),'| tele:',await g.evaluate('!document.querySelector("#jhud").hidden'))
        print('   reloj de Ana sigue corriendo:',await g.evaluate('__ja().ck'))
        await P['Caro'].click('#chati'); await P['Caro'].keyboard.type('creo que es ahorrarlo',delay=40); await P['Dani'].wait_for_timeout(300)
        print('   Dani ve:',await P['Dani'].text_content('#chatty'),'| en la tele, Caro con puntitos:',await g.evaluate('!!document.querySelector("#jhudav .tk.ty")'))
        await P['Caro'].keyboard.press('Enter'); await P['Dani'].wait_for_timeout(700); await P['Dani'].click('#chatqk [data-q="👍 ¡Esa!"]'); await P['Dani'].wait_for_timeout(400); await P['Dani'].click('#chatclaim'); await g.wait_for_timeout(900)
        print('   mensajes de Dani:',await P['Dani'].evaluate('[...document.querySelectorAll("#chatm .bub p")].map(x=>x.textContent)'))
        print('   botón de Dani:',await P['Dani'].text_content('#chatclaim'),'| Caro ve:',await P['Caro'].text_content('#chatclaim'))
        print('   la tele NO muestra los mensajes:',('ahorrarlo' not in (await g.evaluate('document.body.innerText')).lower()),'| dice:',await g.text_content('#jhudx'),'| ✋:',await g.evaluate('!!document.querySelector("#jhudav .tk.cl")'))
        await g.wait_for_timeout(300); await g.screenshot(path='h_tv.png'); await P['Dani'].screenshot(path='h_dani.png')
        await P['Beto'].wait_for_timeout(500); await P['Beto'].screenshot(path='h_beto.png')
        await P['Caro'].click('#chatmin'); await P['Caro'].wait_for_timeout(400); await P['Caro'].screenshot(path='h_caro_min.png'); await P['Caro'].click('#chatmin')
        t0=time.time(); await g.click('#ctl [data-a="x"]'); await until(g,'__j.R.phase==="steal"',5000); await g.wait_for_timeout(2000)
        print('3 ✕ → robo | chat sigue:',await P['Caro'].evaluate(CHAT),'| reloj redondo en Caro:',await P['Caro'].evaluate('document.querySelector("#chatring").hidden?"no":document.querySelector("#chatring b").textContent'),'| tele:',await g.text_content('#jhudn'),await g.evaluate('document.querySelector("#jhudr b").textContent'))
        await P['Dani'].screenshot(path='h_dani_wait.png')
        await until(P['Dani'],OPEN,20000); el=time.time()-t0
        print(f'   a los {el:.1f} s se cerró la junta y a Dani le toca escribir:',await P['Dani'].evaluate(OPEN),'| chat cerrado:',not await P['Dani'].evaluate(CHAT),'| tele sin cuadrito:',await g.evaluate('document.querySelector("#jhud").hidden'))
        print('errores',errs); await b.close()
asyncio.run(main())
