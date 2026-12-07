import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Saltar animaciones largas (final y, después, la presentación): solo el anfitrión (botón de la tele o su celular) o si
# TODOS los jugadores votan que sí (no por mayoría).
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
UNL="document.querySelector('#unl').hidden=true"
BTN='(()=>{const b=document.querySelector("#lgsk");return !!b&&!b.hidden})()'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1),('Caro',0)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===3',8000); await g.wait_for_timeout(800)
        # el botón de la tele (el anfitrión) salta de inmediato
        await g.evaluate("window.__sk=0;__j.long.start('prueba',()=>{window.__sk=1})")
        await until(g,'!document.querySelector("#lgskip").hidden',4000)
        for q in P.values(): await until(q,BTN,6000)
        ok(True,'mientras dura, sale «Saltar» en la tele y en los celulares')
        await g.click('#lgskip'); await g.wait_for_timeout(500)
        ok(await g.evaluate('window.__sk===1&&!__j.long.on'),'el botón de la tele (anfitrión) la salta de inmediato')
        await P['Ana'].wait_for_timeout(800); ok(not await P['Ana'].evaluate(BTN),'y en los celulares se quita el botón')
        # partida corta para llegar al final
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto']); await hit(P['Caro'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(450)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600)
        # v92: el final largo es el nuevo (MVP, SVP y momentos); el viejo de las medallas ya no sale en la tele
        await g.evaluate("localStorage.setItem('j-e2','1')"); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#shw").hidden&&__j.long.on',10000)
        meds=await g.evaluate('__j.R.fin.meds.length'); print('   medallas del final:',meds)
        for q in P.values(): await until(q,BTN,8000)
        await P['Ana'].evaluate(UNL); await P['Ana'].click('#lgsk'); await g.wait_for_timeout(700)
        ok(await g.evaluate('__j.long.on&&__j.long.votes===1'),'un voto no alcanza (no es por mayoría)')
        ok('1 de 3' in await g.text_content('#lgskip'),'la tele dice cuántos quieren saltar: '+await g.text_content('#lgskip'))
        ok(await P['Ana'].evaluate('document.querySelector("#lgsk").disabled'),'a quien ya votó le dice que espera a los demás')
        await P['Beto'].evaluate(UNL); await P['Beto'].click('#lgsk'); await g.wait_for_timeout(500)
        ok(await g.evaluate('__j.long.on'),'dos de tres tampoco')
        await P['Caro'].evaluate(UNL); await P['Caro'].click('#lgsk'); await g.wait_for_timeout(700)
        ok(not await g.evaluate('__j.long.on'),'cuando votan todos, se salta')
        ok(await g.evaluate('!document.querySelector("#fin").hidden&&document.querySelector("#shw").hidden&&!document.querySelector("#meds")'),'y sale de una vez el cierre (quién ganó, marcador y botones)')
        await P['Ana'].wait_for_timeout(600); ok(not await P['Ana'].evaluate(BTN),'el botón se quita de los celulares')
        await g.screenshot(path='skip_fin.png')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
