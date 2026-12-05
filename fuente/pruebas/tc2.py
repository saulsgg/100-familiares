import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Comodines nuevos (plan grande, dic 2026): con la opción de Ajustes, a cada equipo le salen 3 y escoge 2 (en el celular o en
# la tele); tomar el turno, reloj rápido (−5 s), pasar al compañero (+5 s), doble respuesta (otra oportunidad sin ✕),
# cambio de pregunta, espejo, los puntos de robo doble / candado / tomar el turno / seguro y +5 s en la Ronda Relámpago.
# FOTOS=1 guarda capturas para la demo.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
FOTOS=os.environ.get('FOTOS')
OUT=os.environ.get('FOTOS_DIR',HERE)
async def tv(g,sel):
    await g.evaluate('(s=>document.querySelector(s).click())',sel)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800});g=await hc.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]')
        ok(await g.evaluate('!!document.querySelector(".j-cfg[data-k=c2]")'),'en Ajustes está «Comodines nuevos»')
        await g.click('.j-cfg[data-k="c2"] [data-v="1"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-cfg[data-k="secs"] [data-v="30"]');await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P[n]=pg
        A,B,C,D=P['Ana'],P['Beto'],P['Caro'],P['Dani']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000);await g.wait_for_timeout(2500)
        await g.click('#lobok')
        await until(g,'__j.c2.c2S()',5000)
        d=await g.evaluate('__j.c2.c2S().d')
        ok(all(len(set(x))==3 for x in d),f'a cada equipo le salen 3 distintos {d}')
        # para que la prueba siempre sea igual
        await g.evaluate('__j.c2.c2S().d=[["pa","dr","ca"],["tt","rr","rd"]]')
        await until(A,'window.__c2&&__c2.st&&__c2.st.pick&&__c2.st.L[0].k==="pa"',5000)
        ok(await A.evaluate('!document.querySelector("#c2bar").hidden&&document.querySelectorAll("#c2bar .c2c").length===3'),'en el celular salen los 3 para escoger')
        if FOTOS:await A.screenshot(path=os.path.join(OUT,'c2_cel_escoger.png'))
        await A.click('#c2bar [data-c2="pa"]');await A.wait_for_timeout(300);await B.click('#c2bar [data-c2="dr"]')
        await tv(g,'.l2-c2[data-t="1"] [data-c="tt"]');await tv(g,'.l2-c2[data-t="1"] [data-c="rr"]')
        await until(g,'__j.c2.c2S().p[0].length===2&&__j.c2.c2S().p[1].length===2',5000)
        ok(await g.evaluate('JSON.stringify(__j.c2.c2S().p)')=='[["pa","dr"],["tt","rr"]]','escogen 2 desde el celular o la tele')
        await until(A,'__c2.st&&!__c2.st.pick&&__c2.st.L.length===2',5000);ok(True,'el celular ya enseña sus 2 comodines')
        # botón
        for q in P.values():await until(q,'__bt.P.phase==="go"',30000)
        await hit(A)
        for q in (B,C,D):await hit(q)
        await until(g,'__j.R&&__j.R.phase==="play"',12000)
        ctl=await g.evaluate('__j.R.ctl')
        if ctl!=0: raise SystemExit('NO PASÓ: ganó el botón el equipo 1 (la prueba espera que gane Ana)')
        await until(A,OPEN,8000)
        if FOTOS:await g.screenshot(path=os.path.join(OUT,'c2_tele.png'))
        # ✋ tomar el turno (equipo 1)
        await C.click('#c2bar [data-c2="tt"]')
        await until(g,'__j.R.ctl===1&&__j.R.c2x&&__j.R.c2x.tt===1',4000);ok(True,'✋ «Tomar el turno»: ahora contesta el equipo que perdió el botón')
        await until(g,'__ja().ask&&__ja().ask.open',6000)
        # ⏩ reloj rápido (equipo 1, desde la tele) contra el equipo 0
        await tv(g,'.l2-c2[data-t="1"] [data-c="rr"]');ok(await g.evaluate('__j.c2.c2S().rr[0]===1'),'⏩ «Reloj rápido» queda puesto para el otro equipo')
        # el equipo 0 no puede usar la doble respuesta si no le toca
        await B.click('#c2bar [data-c2="dr"]');await B.wait_for_timeout(700)
        t=await B.evaluate('(document.querySelector(".toast")||{}).textContent||""');ok('toca contestar' in t,f'si no se puede, el celular dice por qué («{t}»)')
        # se cambia el turno a mano: el equipo 0 contesta con 5 s menos
        await g.click('#ctl [data-a="swap"]');await until(g,'__j.R.ctl===0&&__j.CK.run',6000)
        d=await g.evaluate('({left:__j.CK.left,rr:__j.c2.c2S().rr[0]})');ok(d['left']<=25 and d['rr']==0,f'el reloj rápido le quita 5 s (quedan {d["left"]} de 30)')
        await until(A,OPEN,6000)
        # 🤝 pasar al compañero (+5 s) desde el recuadro de contestar
        await until(A,'!document.querySelector("#askc2").hidden',4000);await A.click('#askc2 [data-c2="pa"]')
        uidB=await B.evaluate('__bt.P.uid')
        await until(g,f'__ja().ask&&__ja().ask.uids[0]==="{uidB}"&&__j.CK.run',8000)
        d=await g.evaluate('__j.CK.left');ok(d>=32,f'🤝 «Pasar al compañero»: le toca a Beto con 5 s más ({d} s)')
        await until(B,OPEN,6000)
        # ✌️ doble respuesta: falla y le vuelve a tocar sin ✕
        await B.click('#askc2 [data-c2="dr"]');await until(g,'__j.R.c2x&&__j.R.c2x.dr===0',4000)
        await B.fill('#aski','qqqzzzxx');await B.press('#aski','Enter')
        await until(g,'__j.R.c2x.dr===-1',8000);await g.wait_for_timeout(3000)
        d=await g.evaluate('({x:__j.R.x,ask:__ja().ask&&__ja().ask.uids[0]})');ok(d['x']==0 and d['ask']==uidB,'✌️ «Doble respuesta»: no estaba, pero no cuenta ✕ y le vuelve a tocar')
        # 🔄 cambio de pregunta y 🪞 espejo (se le cambian los comodines al equipo 0 para probarlos)
        await g.evaluate('(()=>{const S=__j.c2.c2S();S.p[0]=["cq","es"];S.u[0]={}})()');q0=await g.evaluate('__j.R.q.q')
        await g.wait_for_timeout(600);await tv(g,'.l2-c2[data-t="0"] [data-c="cq"]')
        await until(g,f'__j.R.q.q!=={json.dumps(q0)}',6000);await until(g,'__j.CK.run',6000)
        ok(await g.evaluate('__j.R.ctl===0&&__j.R.rev.every(x=>!x)'),'🔄 «Cambio de pregunta»: otra pregunta y el turno se queda con ellos')
        await g.evaluate('__j.c2.c2S().rr[0]=1');await g.wait_for_timeout(500);await tv(g,'.l2-c2[data-t="0"] [data-c="es"]')
        ok(await g.evaluate('__j.c2.c2S().rr[0]===0&&__j.c2.c2S().rr[1]===1'),'🪞 «Espejo»: el reloj rápido se regresa al otro equipo')
        # los puntos (se arman a mano los casos)
        async def caso(x,ctl,bank,to):
            await g.evaluate(f'(()=>{{const R=__j.R;R.phase="steal";R.aw=null;R.pendA=0;R.ctl={ctl};R.m=1;R.bank={bank};R.c2x={json.dumps(x)};__j.c2.ts.award({to},"prueba")}})()')
            await until(g,'__j.R.aw&&__j.R.phase==="done"',6000);await g.wait_for_timeout(300)
            return await g.evaluate('__j.R.aw.pts')
        v=await caso({'rd':1},0,40,1);ok(v==80,f'💰 «Robo doble»: el robo de 40 vale {v}')
        v=await caso({'ca':0},0,40,1);ok(v==20,f'🔒 «Candado»: el robo de 40 solo da {v}')
        v=await caso({'tt':0},0,40,1);ok(v==60,f'✋ «Tomar el turno» y perder: el otro equipo se lleva {v} de 40')
        s0=await g.evaluate('__j.G.sc[0]');v=await caso({'se':0},0,50,1);await g.wait_for_timeout(3300)
        s1=await g.evaluate('__j.G.sc[0]');ok(v==50 and s1-s0==10,f'🛟 «Seguro»: les roban 50 y se quedan con {s1-s0}')
        # ⏱️ +5 s en la Ronda Relámpago
        await g.evaluate('(()=>{const S=__j.c2.c2S();S.p[0]=["m5","rr"];S.u[0]={};__j.CFG.rounds=3;__j.G.ri=2;__j.c2.ts.ctl("done")})()')
        await g.click('#ctl [data-a=end]')
        await until(g,'__j.fl()&&__j.fl().ph==="pick"',10000)
        for q in (A,C):
            await until(q,'!document.querySelector("#flpme").hidden&&!document.querySelector("#flpme").disabled',8000);await q.click('#flpme')
        await until(g,'__j.fl()&&__j.fl().ph==="b1"',30000);await g.wait_for_timeout(800)
        e0=await g.evaluate('__j.fl().end');await tv(g,'.l2-c2[data-t="0"] [data-c="m5"]');await g.wait_for_timeout(800)
        e1=await g.evaluate('__j.fl().end');ok(4900<e1-e0<5100,f'⏱️ «+5 segundos» en la Ronda Relámpago (+{round(e1-e0)} ms)')
        ok(len(errs)==0,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
