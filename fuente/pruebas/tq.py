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
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(1500)
        async def opened(): 
            await g.wait_for_timeout(1200); return [n for n,q in P.items() if await q.evaluate(OPEN)]
        # ronda 1, por turnos
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); 
        for n in ['Beto','Caro','Dani']: await hit(P[n])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); o=await opened(); print('por turnos, a quién le sale el recuadro:',o)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace',9000); await g.wait_for_timeout(300); await g.click('#ctl [data-a=x]'); await g.wait_for_timeout(1900)
        await until(g,'__j.R.phase==="steal"',6000); await g.wait_for_timeout(2700); o=await opened(); print('robo (por turnos), a quién le sale:',o)
        await g.click('#ctl [data-a=x]'); await until(g,'__j.R.phase==="done"',8000)
        # ronda 2, cualquiera del equipo
        await g.wait_for_timeout(2600); await g.click('#salab'); await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="ans"] [data-v="equipo"]'); await g.click('#lobok')
        await g.click('#ctl [data-a=next]')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Caro'])
        for n in ['Ana','Beto','Dani']: await hit(P[n])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); o=await opened(); print('cualquiera del equipo, a quién le sale:',o)
        w=o[0]; other=[n for n in o if n!=w][0]
        await P[w].click('#aski'); await P[w].keyboard.type('ab',delay=80); await P[other].wait_for_timeout(900)
        print(f'{w} empezó a escribir → a {other}:',await P[other].text_content('#askres b'),'| recuadro de',other,'bloqueado:',await P[other].evaluate('document.querySelector("#aski").disabled'))
        await P[other].screenshot(path='q_lock.png')
        print('errores',errs); await b.close()
asyncio.run(main())
