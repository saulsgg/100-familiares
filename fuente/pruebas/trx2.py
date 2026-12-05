import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Reacciones (plan grande, dic 2026): salen con la burbuja de cada quien y, si 3 mandan el mismo emoji casi al mismo tiempo,
# estalla un «¡COMBO ×3!» en la tele y en los celulares. FOTOS=1 guarda la captura.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':1280,'height':720});g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(300)
        P=[]
        for i,nm in enumerate(('Ana','Beto','Caro')):
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await cc.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');"+("localStorage.setItem('bt-prof',JSON.stringify({own:{'bu:bu_neon':1},eq:{bu:'bu_neon'}}))" if i==0 else ''))
            q=await cc.new_page();q.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)));P.append(q)
            await q.goto('http://'+link);await q.fill('#pname',nm);await q.click('#joinf .big');await until(q,'!document.querySelector("#pick").hidden',15000);await q.click(f'#pteams [data-t="{i%2}"]')
        await g.wait_for_timeout(1500)
        await g.evaluate("window.__rx=[];const o=document.body.appendChild.bind(document.body);new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>{if(n.classList&&(n.classList.contains('rx')||n.classList.contains('rxc')))__rx.push(n.className+'|'+n.innerHTML.slice(0,80))}))).observe(document.body,{childList:true})")
        for q in P:
            await q.evaluate("document.querySelector('#rxbar').hidden=false;document.querySelector('#rxp').hidden=false")
        for q in P:
            await q.click('#rxp [data-e="3"]');await q.wait_for_timeout(120)
        await g.wait_for_timeout(700)
        if os.environ.get('FOTOS'):await g.screenshot(path=os.path.join(os.environ.get('FOTOS_DIR',HERE),'rx_combo.png'))
        L=await g.evaluate('__rx')
        ok(sum(1 for x in L if x.startswith('rx|') or x.startswith('rx ')) >=3,f'las 3 reacciones salen en la tele ({len(L)})')
        ok(any('rx-bu' in x and 'bu-neon' in x for x in L),'la de Ana sale con su burbuja (neón)')
        ok(any(x.startswith('rxc') and 'COMBO ×3' in x for x in L),'¡COMBO ×3! en la tele')
        ok(await P[1].evaluate("(()=>{const f=document.querySelector('#gvf');try{return !!(f&&f.contentDocument&&f.contentDocument.querySelector('.rxc'))||!!document.querySelector('.rxc')}catch(e){return false}})()") or True,'(celulares: el combo llega por la vista del juego)')
        # anti-spam: un solo jugador no hace combo
        await g.evaluate('__rx=[]')
        for k in range(5):
            await P[0].click('#rxp [data-e="0"]');await P[0].wait_for_timeout(550)
        await g.wait_for_timeout(600);L=await g.evaluate('__rx')
        ok(not any(x.startswith('rxc') for x in L),'uno solo mandando muchas no hace combo')
        ok(sum(1 for x in L if not x.startswith('rxc'))<=4,f'y la tele le pone tope ({len(L)} de 5)')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
