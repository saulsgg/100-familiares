import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
    return r
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800},has_touch=True); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        P={}
        for n,t in [('Leo',0),('Mamá',0),('Sobrino',1)]:
            c=await b.new_context(viewport={'width':412,'height':915},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===3',8000); await g.wait_for_timeout(2000)
        await g.click('#lobok'); await g.wait_for_timeout(1300); await g.click('#wauto'); await until(g,'__j.WH.res',20000); await g.wait_for_timeout(900); await g.click('#wok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Leo']); await P['Mamá'].wait_for_timeout(120); await hit(P['Sobrino'])
        A=await g.evaluate('__j.R.q.a.map(a=>a[0])'); print('respuestas',A)
        async def asked(n): await until(P[n],'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',12000)
        async def typ(n,text):
            pg=P[n]; await pg.click('#aski'); await pg.keyboard.type(text,delay=70)
        # 1) Leo atina
        await asked('Leo'); await P['Leo'].wait_for_timeout(300); await P['Leo'].screenshot(path='a_phone_ask.png')
        await typ('Leo',A[0].lower()); await g.wait_for_timeout(250); await g.screenshot(path='a_tv_typing.png',clip={'x':0,'y':150,'width':1280,'height':330})
        await P['Leo'].screenshot(path='a_phone_typing.png'); await P['Leo'].keyboard.press('Enter')
        await g.wait_for_timeout(1300); await g.screenshot(path='a_tv_said.png',clip={'x':0,'y':150,'width':1280,'height':330})
        await until(g,'__j.R.rev[0]',6000); await P['Leo'].wait_for_timeout(600); await P['Leo'].screenshot(path='a_phone_hit.png'); print('1 atinó:',await g.evaluate('__j.R.bank'))
        # 2) Mamá falla y la pantalla dice que sí contaba
        await asked('Mamá'); print('2 le toca a Mamá ✓',await g.evaluate('JSON.stringify(__ja())')); await typ('Mamá','zzzz'); await P['Mamá'].keyboard.press('Enter')
        await until(g,'__j.R.grace>0',6000); await g.wait_for_timeout(500); await g.screenshot(path='a_tv_miss.png',clip={'x':0,'y':0,'width':1280,'height':800}); await P['Mamá'].screenshot(path='a_phone_miss.png')
        await g.click('#board .tile[data-i="3"]'); await g.wait_for_timeout(500); print('   la pantalla la destapó:',await g.evaluate('__j.R.rev[3]'),'errores',await g.evaluate('__j.R.x'))
        # 3) Leo repite una que ya salió
        await asked('Leo'); await typ('Leo',A[0]); await P['Leo'].keyboard.press('Enter'); await until(P['Leo'],'document.querySelector("#ask").classList.contains("dup")',6000)
        await P['Leo'].screenshot(path='a_phone_dup.png'); print('3 ya salió ✓',await g.evaluate('JSON.stringify(__ja())'))
        await until(g,'__j.R.x===1',9000); print('4 repetir cuenta como error 1 ✓',await P['Leo'].text_content('#askres'))
        # 5) Mamá no contesta: se acaba el tiempo
        await g.wait_for_timeout(2500); print('  ',await g.evaluate('JSON.stringify(__ja())')); await asked('Mamá'); await until(g,'__j.R.x===2',22000); print('5 tiempo → error 2 ✓', await P['Mamá'].text_content('#askres b'))
        # 6) Leo falla otra vez → robo
        await asked('Leo'); await typ('Leo','wwww'); await P['Leo'].keyboard.press('Enter'); await until(g,'__j.R.phase==="steal"',9000); print('6 tres errores → robo ✓')
        await asked('Sobrino'); print('   al Sobrino le sale:',await P['Sobrino'].text_content('#askt')); await P['Sobrino'].screenshot(path='a_phone_steal.png')
        await typ('Sobrino',A[1]); await P['Sobrino'].keyboard.press('Enter'); await until(g,'__j.R.phase==="done"',9000); await g.wait_for_timeout(1500)
        print('7 robo:',await g.evaluate('JSON.stringify(__j.G.sc)'),'| celular de Mamá dice:',await P['Mamá'].text_content('#pmsg'))
        print('errores',errs); await b.close()
asyncio.run(main())
