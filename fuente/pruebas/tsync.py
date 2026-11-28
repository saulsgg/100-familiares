import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u
from tlag import LAG,BOT
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
WATCH="""window.__ya=[];setInterval(()=>{const g=window.__bt?__bt.P.phase==='go':(window.__j&&__j.BZ.st==='go');if(g&&!window.__on){window.__on=1;__ya.push(Date.now())}else if(!g)window.__on=0},1)"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t,lag in [('Lento',0,450),('Rapido',1,0)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            if lag: await c.add_init_script(LAG%lag)
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',20000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(6000)
        print('desfase de reloj medido:',await g.evaluate('JSON.stringify([...__j.NH.P.values()].map(p=>[p.name,p.ping,p.off!=null]))'))
        for q in [g]+list(P.values()): await q.evaluate(WATCH)
        await g.click('#lobok')
        for k,(ra,rb) in enumerate([(220,260),(280,240),(230,235)]):
            await P['Lento'].evaluate(BOT%ra); await P['Rapido'].evaluate(BOT%rb)
            if k>0:
                await until(g,'__j.R&&__j.R.phase==="play"',15000); await g.wait_for_timeout(300); await g.click('#ctl [data-a=buzz]')
            await until(g,'__j.BZ.st==="card"',20000)
            ts={'tele':(await g.evaluate('__ya'))[-1]}; 
            for n,q in P.items(): ts[n]=(await q.evaluate('__ya'))[-1]
            r=json.loads(await g.evaluate('JSON.stringify({win:__j.F.turn,list:__j.NH.res.list.map(x=>[x.name,Math.round(x.rt)])})'))
            print(f'¡YA! visto · tele {0:+d} ms · Lento {ts["Lento"]-ts["tele"]:+d} ms · Rápido {ts["Rapido"]-ts["tele"]:+d} ms | ganó', 'Lento' if r['win']==0 else 'Rápido', '✓' if r['win']==(0 if ra<rb else 1) else '✗', r['list'])
            await until(g,'__j.R&&__j.R.phase==="play"',15000)
        print('errores',errs); await b.close()
asyncio.run(main())
