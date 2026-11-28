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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        for modo in ['pantalla','celulares']:
            hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
            await g.goto(f'http://127.0.0.1:8790/juego.html?modo={modo}&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
            await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('#przs [data-pz="Escogen la película"]'); await g.click('.j-tabs [data-tab="eq"]')
            P={}
            for n,t in [('Ana',0),('Beto',1)]:
                c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
                await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
            await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
            print(f'[{modo}] premio en la cabecera:',await g.text_content('#pzchip'))
            for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
            await hit(P['Ana']); await P['Beto'].wait_for_timeout(250); await hit(P['Beto'])
            await until(g,'__j.R&&__j.R.phase==="play"',12000); A=await g.evaluate('__j.R.q.a.map(x=>x[0])')
            w='Ana' if await g.evaluate('__j.R.ctl')==0 else 'Beto'; pw=P[w]
            await until(pw,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',8000); await pw.click('#aski'); await pw.keyboard.type(A[0],delay=25); await pw.keyboard.press('Enter'); await until(g,'__j.R.rev[0]',8000)
            await g.wait_for_timeout(2500); n=await g.evaluate('__j.R.n')
            for i in range(1,n): 
                await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(600)
            await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
            await until(g,'!document.querySelector("#fin").hidden',6000); await g.wait_for_timeout(1500+1300*4)
            meds=await g.evaluate('[...document.querySelectorAll("#meds .l2-med")].map(e=>e.querySelector("b").textContent+" — "+e.querySelector("small").textContent)')
            print('   ganador:',await g.text_content('#finw'),'| premio:',await g.text_content('#finpzt'),'| medallas:',meds); await g.screenshot(path=f'f_{modo}_tele.png')
            if modo=='celulares':
                fv=await P['Ana'].evaluate('(()=>{const d=document.querySelector("#gvf").contentWindow.document;return {fin:!d.querySelector("#fin").hidden,meds:d.querySelectorAll("#meds .l2-med").length}})()'); print('   en el celular se ve la ceremonia:',fv)
                await P['Ana'].screenshot(path='f_cel_ver.png')
            await until(pw,'!document.querySelector("#finph").hidden',20000); print('   celular de',w,':',await pw.text_content('#finpht'),'|',await pw.text_content('#finphmt'),'|',[await e.text_content() for e in await pw.query_selector_all('#finphm b')])
            await pw.screenshot(path=f'f_{modo}_phone.png'); await hc.close()
        print('errores',errs); await b.close()
asyncio.run(main())
