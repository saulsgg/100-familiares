import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
WHO='(()=>{const a=__ja().ask;if(!a||!a.open)return null;return a.uids.map(u=>__j.NH.P.get(u).name).join(",")})()'
async def answer(pg,text):
    await pg.click('#aski'); await pg.keyboard.type(text,delay=15); await pg.keyboard.press('Enter')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1100,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',0),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await pg.wait_for_timeout(400)
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(2500)
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); await P['Ana'].wait_for_timeout(120)
        for n in ['Beto','Caro','Dani']: await hit(P[n])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        print('orden del equipo:',await g.evaluate('__j.R.order.map(u=>__j.NH.P.get(u).name)'),'| le toca a',await g.evaluate(WHO))
        first=await g.evaluate(WHO)
        # 🤫 Dani silencia al que le toca
        await until(P[first],OPEN,6000); await P[first].wait_for_timeout(500); await P['Dani'].click('#cmdbar [data-k="s"]')
        await g.wait_for_timeout(3800); w2=await g.evaluate(WHO); print('🤫 silenciaron a',first,'→ ahora le toca a',w2)
        # 💡 el que sigue usa la pista; contesta bien
        q2=P[w2]; await until(q2,OPEN,6000); await q2.click('#askcmd [data-k="p"]'); await until(q2,'!document.querySelector("#askhint").hidden',5000)
        ans=await g.evaluate('__j.R.q.a.find((a,i)=>!__j.R.rev[i])[0]'); await answer(q2,ans); await until(g,'__j.R.rev.filter(Boolean).length>=1',8000); await g.wait_for_timeout(2600)
        w3=await g.evaluate(WHO); print('✓',w2,'atinó «'+ans+'» → ahora le toca a',w3,'| su recuadro trae la pista:',await P[w3].evaluate('document.querySelector("#askhint").hidden?"no":document.querySelector("#askhint").textContent'))
        ans2=await g.evaluate('__j.R.q.a.find((a,i)=>!__j.R.rev[i])[0]'); await until(P[w3],OPEN,6000); await answer(P[w3],ans2); await until(g,'__j.R.rev.filter(Boolean).length>=2',8000); await g.wait_for_timeout(2600)
        w4=await g.evaluate(WHO); print('✓',w3,'atinó → ahora le toca a',w4,'(debe regresar al silenciado:',first+')')
        # 🔁 repetir una que ya salió = ✕
        x0=await g.evaluate('__j.R.x'); await until(P[w4],OPEN,6000); await answer(P[w4],ans); await g.wait_for_timeout(3800)
        print('🔁',w4,'repitió «'+ans+'» → ✕:',await g.evaluate('__j.R.x'),'(antes',x0,') | le dijeron:',await P[w4].evaluate('document.querySelector("#ask").innerText.replace(/\\s+/g," ").slice(0,80)'),'| ahora le toca a',await g.evaluate(WHO))
        # 🔄 se recarga la pantalla a media ronda
        before=await g.evaluate('JSON.stringify({rev:__j.R.rev.filter(Boolean).length,x:__j.R.x,bank:__j.R.bank,ph:__j.R.phase})')
        await g.reload(); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.wait_for_timeout(1500)
        print('🔄 recargó: la sala ofrece continuar:',await g.evaluate('!document.querySelector("#saved").hidden'))
        await g.click('#cont'); await g.wait_for_timeout(2500)
        after=await g.evaluate('JSON.stringify({rev:__j.R.rev.filter(Boolean).length,x:__j.R.x,bank:__j.R.bank,ph:__j.R.phase})')
        print('   antes',before,'| después',after); await until(g,WHO.replace('return null','return null')+'!==null',12000); print('   y se abrió el recuadro a',await g.evaluate(WHO))
        # ⬆ se actualiza solo
        import atexit; _v=open(ROOT+'version.txt').read(); atexit.register(lambda: open(ROOT+'version.txt','w').write(_v))  # se deja como estaba al terminar
        open(ROOT+'version.txt','w').write('botones-prueba')
        d=P['Dani']; await d.evaluate('localStorage.setItem("bt-upd-test","true")'); 
        await d.evaluate('localStorage.setItem("upd-test","true")')
        await d.evaluate('__bt.updCheck()'); await d.wait_for_timeout(2500)
        await until(d,'window.__bt&&__bt.P.found',15000); print('⬆ el celular de Dani se actualizó y volvió a entrar solo:',await d.evaluate('__bt.P.found'),'| nombre',await d.evaluate('__bt.P.name'))
        print('errores',errs); await b.close()
asyncio.run(main())
