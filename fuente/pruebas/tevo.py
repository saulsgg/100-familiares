import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Cosméticos que evolucionan (plan grande, dic 2026): maestría del aura (3 niveles; nivel 2 capa de luz, nivel 3 color de
# energía; se gana jugando con ella puesta y con el reto de su tema; se puede enseñar un nivel más bajo) y la racha en la
# partida (cada 2 seguidas el aura se enciende un paso, hasta 3; un ✕ la apaga).  FOTOS=1 guarda capturas.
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
UNL='(()=>{const u=document.querySelector("#unl");return !u||u.hidden||getComputedStyle(u).display==="none"})()'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800});g=await hc.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(300)
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-cfg[data-k="secs"] [data-v="30"]');await g.click('.j-tabs [data-tab="eq"]')
        ana=json.dumps({'ach':{'imparable':1},'achr':{'imparable':4},'c':{'bzrun':5,'hits':10},'eq':{'a':'lg_imparable'},'ms':{'lg_imparable':55}})
        P={}
        for n,t,pre in [('Ana',0,"if(!localStorage.getItem('bt-prof'))localStorage.setItem('bt-prof',JSON.stringify(%s));"%ana),('Caro',1,'')]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');"+pre)
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P[n]=pg
        A,C=P['Ana'],P['Caro']
        ok(await A.evaluate('__evo.auKey(__bt.PF.eq.a)==="lg_imparable"&&__bt.PF.eq.ms.l===1'),'el aura legendaria de «Imparable» tiene maestría (va en nivel 1)')
        ok(await C.evaluate('__evo.auKey(__bt.PF.eq.a)===""'),'sin aura legendaria no hay maestría')
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000);await g.wait_for_timeout(2000)
        ua=await A.evaluate('__bt.P.uid')
        await g.click('#lobok')
        for q in (A,C):await until(q,'__bt.P.phase==="go"',30000)
        await hit(A);await hit(C)
        await until(g,'__j.R&&__j.R.phase==="play"',12000);ctl=await g.evaluate('__j.R.ctl')
        if ctl!=0: raise SystemExit('NO PASÓ: ganó el botón el equipo 1 (la prueba espera que gane Ana)')
        ok(await g.evaluate(f'__j.G.st.p["{ua}"].rx===1'),'ganar el botón suma 1 a la racha')
        await until(A,'!document.querySelector("#ask").hidden',8000)
        await g.evaluate(f'__j.evo.rxBump("{ua}","Ana",1)')
        await until(A,'__evo.rx===1&&!!document.querySelector("#me .me-av.rx1")&&!!document.querySelector("#rxm")',5000);ok(True,'con 2 seguidas su aura se enciende (paso 1) y sale el medidor en su celular')
        for i in range(4):await g.evaluate(f'__j.evo.rxBump("{ua}","Ana",1)')
        await until(A,'__evo.rx===3&&!!document.querySelector("#me .me-av.rx3")',5000);ok(True,'con 6 seguidas llega al paso 3 (al máximo)')
        await until(g,f'__j.evo.u==="{ua}"',8000)
        ok(await g.evaluate('document.querySelector("#sayav").classList.contains("rx3")&&document.querySelectorAll("#sayrx i.on").length===3'),'en la tele, la tarjeta de quien contesta trae el aura encendida y 🔥🔥🔥')
        if FOTOS:await A.screenshot(path=os.path.join(OUT,'evo_racha_cel.png'));await g.screenshot(path=os.path.join(OUT,'evo_racha_tele.png'))
        await g.evaluate(f'__j.evo.rxBump("{ua}","Ana",0)');await until(A,'__evo.rx===0&&!document.querySelector("#rxm")',5000);ok(True,'un ✕ apaga la racha')
        # maestría: termina la partida (con lo del reto de su tema: un botón seguido más)
        await A.evaluate('(()=>{const c=__bt.PF.c;c.bzrun=(+c.bzrun||0)+1;c.hits=(+c.hits||0)+2})()')
        await A.evaluate('window.__diaGend({rd:3,won:true})')
        d=await A.evaluate('({x:__evo.ms.lg_imparable,l:__bt.PF.eq.ms.l,last:__evo.last})')
        ok(d['x']==68 and d['l']==2,f'al terminar: jugar 3 + ganar 4 + 2 atinadas + reto de su tema 4 = +{d["last"]["add"]} → {d["x"]}: nivel 2')
        await until(g,f'__j.NH.P.get("{ua}").eq.ms.l===2',6000);ok(True,'la tele ya sabe que su aura va en nivel 2')
        # (con la partida en juego el aviso espera en la fila: aquí basta con que esté en ella o ya salió)
        await until(A,'__bt.UNQ.some(x=>x.id==="ms")||(!document.querySelector("#unl").hidden&&document.querySelector("#unl").textContent.includes("evolucion"))',10000);ok(True,'le sale «¡Tu aura evolucionó!»')
        await A.evaluate('(()=>{const Q=__bt.UNQ;for(let i=Q.length-1;i>=0;i--)Q.splice(i,1);const u=document.querySelector("#unl");if(u)u.hidden=true})()')
        # en el vestidor
        await A.evaluate('__bt.profOpen()');await A.wait_for_timeout(300);await A.click('[data-ptab="v"]');await A.wait_for_timeout(300);await A.click('#vslots [data-vcat="a"]')
        await until(A,'!!document.querySelector("#msbox")',5000);t=await A.text_content('#msbox')
        ok('nivel 2' in t and 'Gana el botón 5 veces' in t,f'en el vestidor: la barra de maestría con su reto («{t[:70]}»)')
        ok(await A.evaluate('document.querySelector("#msbox [data-msl=\'3\']").disabled'),'el nivel 3 todavía tiene candado')
        await A.click('#msbox [data-msl="1"]');await until(A,'__bt.PF.eq.ms.l===1',3000);ok(True,'se puede enseñar un nivel más bajo')
        await A.evaluate('(()=>{__evo.ms.lg_imparable=200;__evo.sync(1);__evo.box()})()')
        await A.click('#msbox [data-msl="3"]');await A.click('#msbox [data-msc="2"]')
        await until(A,'__bt.PF.eq.ms.l===3&&__bt.PF.eq.ms.c===2',3000)
        ok(await A.evaluate('document.querySelector("#profav").classList.contains("aum3")&&document.querySelector("#profav").classList.contains("aumc2")'),'nivel 3 con el color de energía turquesa en su animalito')
        if FOTOS:await A.screenshot(path=os.path.join(OUT,'evo_vestidor.png'))
        await until(g,f'__j.NH.P.get("{ua}").eq.ms.l===3',6000)
        d=await g.evaluate(f'(()=>{{const d=__j.e2.presData();return d.teams[0].P[0].ms}})()');ok(d=={'l':3,'c':2},f'en la presentación va su nivel y color ({d})')
        ok(len(errs)==0,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
