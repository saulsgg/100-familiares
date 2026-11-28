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
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1),('Caro',0),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e.stack)[:400]))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(3000)
        # ícono secreto para el equipo 1 (truco: 5 toques en el título)
        await g.click('#lteams .tav[data-t="1"]'); await g.wait_for_timeout(300)
        n0=await g.evaluate('document.querySelectorAll("#avgrid button").length')
        for _ in range(5): await g.click('#avtitle',delay=20)
        await g.wait_for_timeout(500); n1=await g.evaluate('document.querySelectorAll("#avgrid button").length')
        print('íconos antes/después del truco:',n0,n1,'| secretos:',await g.evaluate('[...document.querySelectorAll("#avgrid .av-sec span")].map(e=>e.textContent)'))
        await g.screenshot(path='r_sheet.png'); await g.click('#avgrid [data-av="potra"]'); await g.click('#avclose')
        await g.wait_for_timeout(1200); print('el celular de Beto ve el ícono:',await P['Beto'].evaluate('__bt.P.st&&__bt.P.st.av'))
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await P['Dani'].evaluate('(()=>{const o=raceRun;window.raceRun=(b,L,...a)=>{(window.__L=window.__L||[]).push(JSON.stringify(L));return o(b,L,...a)}})()')
        await hit(P['Ana']); await P['Caro'].wait_for_timeout(10); await hit(P['Caro']); await hit(P['Beto']); await P['Dani'].wait_for_timeout(250); await hit(P['Dani'])
        await until(g,'!document.querySelector("#bzc").hidden',8000); await g.wait_for_timeout(700); await g.screenshot(path='r_mid.png')
        await P['Caro'].screenshot(path='r_ph_mid.png')
        await g.wait_for_timeout(2300); await g.screenshot(path='r_end.png'); await P['Caro'].screenshot(path='r_ph_end.png')
        print('tiempos:',await g.evaluate('[...document.querySelectorAll("#bzc .hr-t")].map(e=>e.textContent)'),'| todos llegaron:',await g.evaluate('[...document.querySelectorAll("#bzc .hr-lane")].every(l=>l.classList.contains("fin"))'))
        await until(g,'document.querySelector("#bzc").hidden',8000); print('la tarjeta se cerró sola ✓')
        print('lista en el cel de Dani:',await P['Dani'].evaluate('window.__L'))
        print('errores',[e[:150] for e in errs]); await b.close()
asyncio.run(main())
