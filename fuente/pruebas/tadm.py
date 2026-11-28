import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import pinprueba
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
async def pin(pg,code):
    for d in code:
        await pg.locator(f'#pinpad .pin-k[data-d="{d}"]').dispatch_event('pointerdown'); await pg.wait_for_timeout(60)
async def adm(pg,sel): await pg.click('#admbody '+sel); await pg.wait_for_timeout(700)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        P={}
        for n,t in [('Leo',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        S=P['Leo']; await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        print('🔑 visible para todos:',await P['Beto'].evaluate('!document.querySelector("#admk").hidden'))
        await S.click('#admk'); await pin(S,'1111'); await S.wait_for_timeout(400); print('PIN malo →',await S.text_content('#pinmsg'))
        k1=await S.evaluate('[...document.querySelectorAll("#pinpad .pin-k")].map(b=>b.dataset.d).join("")')
        await S.click('#pinx'); await S.click('#admk'); k2=await S.evaluate('[...document.querySelectorAll("#pinpad .pin-k")].map(b=>b.dataset.d).join("")')
        await pin(S,PIN); await until(S,'__bt.AD.ok',6000)
        print('PIN bueno → anfitrión ✓ | teclado revuelto cada vez:',k1!=k2,'| el juego publicado no acepta el PIN de prueba:', pinprueba.ADM_T not in open(ROOT+'app.js').read() and pinprueba.ADM_T not in open(ROOT+'juego.html').read())
        await g.wait_for_timeout(1700); print('pantalla limpia:',await g.evaluate('document.body.classList.contains("admon")'),'| botón empezar oculto:',await g.evaluate('getComputedStyle(document.querySelector("#lobok")).display==="none"'),'| letrero:',await g.evaluate('document.querySelector("#admb").innerText'))
        await S.click('#admt'); await S.wait_for_timeout(400); await S.click('.adm-tabs [data-tab="a"]'); await adm(S,'[data-c="cfg"][data-k="wheel"][data-v="0"]')
        print('ruleta desde el panel:',await g.evaluate('__j.CFG.wheel'))
        await S.click('.adm-tabs [data-tab="b"]'); await S.wait_for_timeout(300); await adm(S,'[data-c="start"]')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await S.click('#admx'); await hit(S); await hit(P['Beto']); await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1200)
        await S.click('#admt'); await S.wait_for_timeout(500)
        print('panel en juego:',await S.evaluate('[...document.querySelectorAll("#admbody .adm-ctl button")].map(b=>b.textContent)'))
        await adm(S,'.adm-t[data-i="1"]'); await until(g,'__j.R.rev[1]',6000); print('destapó la 2 desde el cel ✓ banco',await g.evaluate('__j.R.bank'))
        await adm(S,'.adm-ctl [data-a="x"]'); await g.wait_for_timeout(1500); print('✕ desde el cel:',await g.evaluate('__j.R.x'))
        await S.click('.adm-tabs [data-tab="a"]'); await S.wait_for_timeout(300); await adm(S,'[data-c="undox"]'); print('quitar ✕:',await g.evaluate('__j.R.x'))
        await adm(S,'[data-c="pts"][data-t="1"][data-d="10"]'); print('+10 Beto:',await g.evaluate('__j.G.sc'))
        await adm(S,'[data-c="cover1"]'); await adm(S,'.adm-t[data-i="1"]'); print('tapar la 2:',await g.evaluate('__j.R.rev[1]'),'banco',await g.evaluate('__j.R.bank'))
        # el que contesta atina y luego "No contaba"
        await S.click('#admx'); w=[n for n,q in P.items() if await q.evaluate(OPEN)]
        if w:
            q=P[w[0]]; ans=await g.evaluate('__j.R.q.a.find((a,i)=>!__j.R.rev[i])[0]'); await q.click('#aski'); await q.keyboard.type(ans,delay=10); await q.keyboard.press('Enter'); await g.wait_for_timeout(1500)
            x0=await g.evaluate('__j.R.x'); await S.click('#admt'); await S.wait_for_timeout(500); await S.click('.adm-tabs [data-tab="b"]'); await S.wait_for_timeout(300)
            print('aparece "No contaba":',await S.evaluate('!!document.querySelector("#admbody [data-c=nocontaba]")'),await S.evaluate('(document.querySelector(".adm-nc small")||{}).textContent'))
            await adm(S,'[data-c="nocontaba"]'); await g.wait_for_timeout(1500); print('   → tapada:',not await g.evaluate(f'__j.R.rev.some(Boolean)'),'| ✕',x0,'→',await g.evaluate('__j.R.x'))
        q0=await g.evaluate('__j.R.q.q'); await S.click('.adm-tabs [data-tab="a"]'); await S.wait_for_timeout(300)
        await S.click('#admbody [data-c="blackq"]'); await S.wait_for_timeout(200); await S.click('#admbody [data-c="blackq"]'); await g.wait_for_timeout(2500)
        print('👎 quitada:',q0,'| nueva pregunta:',await g.evaluate('__j.R.q.q')!=q0,'| lista negra pantalla',await g.evaluate('JSON.parse(localStorage.getItem("j-black")).length'),'| en el cel',await S.evaluate('__bt&&JSON.parse(localStorage.getItem("adm-black")).length'))
        await S.reload(); await S.wait_for_timeout(800); await S.click('#joinf .big'); await until(S,'window.__bt&&__bt.P.found',15000); await until(S,'__bt.AD.ok',8000); print('🔄 al recargar el cel, sigue de anfitrión sin PIN ✓')
        await S.click('#admt'); await S.wait_for_timeout(400); await S.click('.adm-tabs [data-tab="a"]'); await S.wait_for_timeout(300); await S.click('#admhide'); await g.wait_for_timeout(1800)
        print('mostrar botones otra vez:',not await g.evaluate('document.body.classList.contains("admon")'))
        print('errores',errs); await b.close()
asyncio.run(main())
