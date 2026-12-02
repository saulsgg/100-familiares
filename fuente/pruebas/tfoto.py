import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Foto del final cuando el celular está en el mismo internet que la pantalla (conexión directa): la pantalla confirma
# que le llegó y, si la conexión directa se quedó muerta (pasa al abrir la cámara), el celular la manda por el servidor.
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
NOTE='document.querySelector("#finphnote").textContent'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(250); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(450)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#fin").hidden',8000); w=await g.evaluate('__j.R.fin.w'); W=P['Ana'] if w==0 else P['Beto']
        await until(W,'!document.querySelector("#finph").hidden',25000)
        await until(W,'!!(__bt.P.dc&&__bt.P.dc.readyState==="open")',15000)
        # 1) conexión directa viva: llega y la pantalla confirma
        await W.set_input_files('#finphf','fam.jpg'); await until(W,'!document.querySelector("#finphpic").hidden',6000)
        await until(W,NOTE+'.includes("Ya sale")',8000); ok(True,'por conexión directa: la pantalla confirma que le llegó')
        ok(await g.evaluate('!document.querySelector("#finpic").hidden'),'la foto sale en la tele')
        # 2) conexión directa muerta (parece abierta pero ya no entrega nada): a los 4 s se va por el servidor
        await g.evaluate('document.querySelector("#finpic").hidden=true;document.querySelector("#finpicimg").removeAttribute("src")')
        await W.evaluate('(()=>{const d=__bt.P.dc;d.send=()=>{}})()')
        await W.set_input_files('#finphf','fam.jpg'); await W.wait_for_timeout(1500)
        ok(await W.evaluate(NOTE+'.includes("Mandando")'),'mientras no llega la confirmación dice «Mandando…» (no promete de más): '+await W.evaluate(NOTE))
        await until(g,'!document.querySelector("#finpic").hidden',15000); ok(True,'con la conexión directa muerta, la foto llega a la tele por el servidor')
        await until(W,NOTE+'.includes("Ya sale")',15000); ok(True,'y el celular recibe la confirmación por el servidor')
        L=P['Beto'] if W is P['Ana'] else P['Ana']; await L.wait_for_timeout(1500)
        ok(await L.evaluate('!document.querySelector("#finphgot").hidden'),'al celular del otro equipo también le llega la foto')
        await W.screenshot(path='foto_cel.png'); await g.screenshot(path='foto_tele.png')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
