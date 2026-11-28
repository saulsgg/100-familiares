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
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(3000)
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana'])
        for n in ['Beto','Caro','Dani']: await hit(P[n])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); team=await g.evaluate('__j.R.ctl'); print('contesta equipo',team)
        A,B,C,D=P['Ana'],P['Beto'],P['Caro'],P['Dani']
        await until(A,OPEN,8000); await A.wait_for_timeout(600)
        # 💡 pista
        await A.click('#askcmd [data-k="p"]'); await until(A,'!document.querySelector("#askhint").hidden',5000)
        await g.wait_for_timeout(1800); print('💡 pista en el celular de Ana:',await A.text_content('#askhint'),'| en la pantalla:',await g.evaluate('[...document.querySelectorAll("#board .l2-hint")].map(e=>e.textContent)'))
        await g.screenshot(path='c_tele.png'); await A.screenshot(path='c_ask.png'); await C.screenshot(path='c_bar.png')
        await A.click('#askcmd [data-k="p"]'); await A.wait_for_timeout(500); print('   otra vez:',await A.evaluate('document.querySelector(".toast").textContent'))
        # 💬 junta
        l0=await g.evaluate('__j.CK.left'); await A.click('#askcmd [data-k="c"]'); await until(B,'!document.querySelector("#chat").hidden',5000)
        await g.wait_for_timeout(2500); l1=await g.evaluate('__j.CK.left'); run=await g.evaluate('__j.CK.run')
        print(f'💬 junta abierta para Beto ✓ | reloj antes {l0}, 2.5 s después {l1}, corriendo={run}, a Ana: {await A.text_content("#asksec")}')
        await B.fill('#chati','creo que es la de comer'); await B.press('#chati','Enter'); await until(A,'document.querySelectorAll("#chatm > *").length>=2',5000); print('   Ana recibió:',await A.text_content('#chatm > :last-child'))
        print('   el otro equipo ve la junta:',not await C.evaluate('document.querySelector("#chat").hidden'))
        await A.screenshot(path='c_chat.png'); await B.click('#chatok'); await until(A,'document.querySelector("#chat").hidden',5000); await g.wait_for_timeout(1300)
        print('   se cerró y sigue el reloj desde',await g.evaluate('__j.CK.left'),'corriendo=',await g.evaluate('__j.CK.run'))
        # 🤫 silencio contra Ana
        await C.click('#cmdbar [data-k="s"]'); await until(A,'document.querySelector("#ask").hidden',4000); print('🤫 a Ana se le cerró el recuadro:',await A.evaluate('document.querySelector(".toast").textContent'))
        await until(B,OPEN,8000); print('   ahora escribe Beto ✓ | silencios usados:',await g.evaluate('JSON.stringify(__j.G.cmd)'))
        # carrera 1: Dani silencia mientras Beto escribe y Beto manda DESPUÉS → no cuenta
        await g.evaluate('__j.G.cmd[1].s=0'); await B.wait_for_timeout(500); await B.click('#aski'); await B.keyboard.type('agua',delay=20)
        await D.click('#cmdbar [data-k="s"]'); await B.wait_for_timeout(120); await B.keyboard.press('Enter'); await g.wait_for_timeout(1500)
        print('⏱ carrera 1 (silencio primero): Beto silenciado =',await B.evaluate('document.querySelector("#ask").hidden'),'| revelada:',await g.evaluate('__j.R.rev.filter(Boolean).length'),'| X:',await g.evaluate('__j.R.x'),'| silencio gastado:',await g.evaluate('!!__j.G.cmd[1].s'))
        # carrera 2: la respuesta se escribió ANTES del silencio pero llegó después por lag → sí cuenta y el silencio no se gasta
        await g.evaluate('__j.G.cmd[1].s=0'); await until(A,OPEN,9000); await A.wait_for_timeout(500)
        r=await g.evaluate('''()=>{const j=__j,R=j.R,me=[...j.NH.P.values()].find(p=>p.name==="Dani"),ana=[...j.NH.P.values()].find(p=>p.name==="Ana");
           const ptA=performance.now()-ana.off-40; j.NH.on.cmdmsg(me,{t:'cmd',k:'s',pt:performance.now()-me.off});
           j.NH.on.msg(ana,{t:'answer',a:__ja().ask?__ja().ask.id:0,text:'zzzz',pt:ptA});return {sil:!!R.silP}}''')
        await g.wait_for_timeout(900)
        print('⏱ carrera 2 (respuesta antes, llegó tarde): Ana siguió =',not await A.evaluate('document.querySelector(".toast").textContent.includes("silenciaron")'),'| silencio gastado:',await g.evaluate('!!__j.G.cmd[1].s'),'| a Dani:',await D.evaluate('document.querySelector(".toast").textContent'))
        print('errores',errs); await b.close()
asyncio.run(main())
