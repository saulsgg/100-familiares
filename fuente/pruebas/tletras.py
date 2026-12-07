import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entrega 2 (v55): el globo de «está escribiendo» con la burbuja del jugador, cada estilo de letras con su propia
# entrada en el tablero (y en el espejo del celular) y los títulos con efectos desde legendario.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
PROF={'wel':1,'c':{'bz':3},'ach':{'rayo':1,'novato':1},'eq':{'t':'rayo','a':'lg_rayo','w':'fuego','bu':'bu_corazon'}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            if n=='Ana': await pg.add_init_script(f"localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF))})")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        ti=await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Ana"));const e=li&&li.querySelector(".j-ptit");return e?e.className:""})()')
        ok('tx-rayo' in ti,'en la sala, el título legendario de Ana tiene su efecto propio: '+ti)
        await g.screenshot(path='l_sala.png')
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1200)
        ans=await g.evaluate('__j.R.q.a[1][0]'); await until(A,OPEN,8000); await A.click('#aski'); await A.keyboard.type(ans[:3],delay=60)
        await until(g,'document.querySelector("#say").classList.contains("typing")',5000); await g.wait_for_timeout(400)
        cls=await g.get_attribute('#saytb','class'); ok('bu-corazon' in cls,'el globo de «está escribiendo» trae la burbuja de corazón de Ana: '+cls)
        ok(await g.evaluate('!document.querySelector("#sayti").hidden&&document.querySelector("#sayti").textContent==="«Rayo»"&&document.querySelector("#sayti").classList.contains("tx-rayo")&&!!document.querySelector("#sayti t-w")'),'en el tablero, junto a su nombre sale su título «Rayo» con su efecto propio')
        await g.screenshot(path='l_typing.png')
        await A.keyboard.type(ans[3:],delay=20); await A.keyboard.press('Enter')
        await until(g,'document.querySelector("#saytx").getAttribute("data-win")==="fuego"',4000)
        ok(True,'la respuesta de Ana entra con la animación de las letras de fuego (no con el tablero que gira)')
        n=await g.evaluate('document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest("#saytx")).length')
        ok(n>0,f'hay {n} letras animándose en el tablero')
        await g.wait_for_timeout(150); await g.screenshot(path='l_entra.png')
        await until(g,'__j.R.rev[1]',8000)
        # Beto no trae letras: le toca el tablero que gira de siempre
        await g.evaluate('__j.moStar()')
        for k in range(3):
            await g.wait_for_timeout(2600); await g.click('#ctl [data-a="x"]')
        await until(g,'__j.R.phase==="steal"',6000); await until(B,OPEN,15000); await B.click('#aski'); await B.keyboard.type('un dinosaurio volador',delay=15); await B.keyboard.press('Enter')
        await g.wait_for_timeout(300)
        ok(await g.evaluate('!document.querySelector("#saytx").getAttribute("data-win")'),'sin estilo de letras sigue el tablero que gira')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
