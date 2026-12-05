import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Modo público (plan grande, dic 2026): los que solo ven votan qué equipo se lleva la ronda (+10 🪙 si atinan; la votación
# se cierra con la primera respuesta o ✕) y los equipos tienen 👉 Señalar (le preguntan a alguien del público) y
# 🙋 Comodín del público (todos escriben y les sale lo más repetido), con el reloj en pausa.  FOTOS=1 guarda capturas.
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
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800});g=await hc.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]')
        ok(await g.evaluate('!!document.querySelector(".j-cfg[data-k=pub]")'),'en Ajustes está «Modo público»')
        await g.click('.j-cfg[data-k="pub"] [data-v="1"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-cfg[data-k="secs"] [data-v="30"]');await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Caro',1),('Eva',-1),('Fer',-1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000)
            if t>=0:await pg.click(f'#pteams [data-t="{t}"]')
            else:await pg.click('#pspec')
            P[n]=pg
        A,C,E,F=P['Ana'],P['Caro'],P['Eva'],P['Fer']
        await until(g,'__j.pub.pubSpecs().length===2&&[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000);await g.wait_for_timeout(2500)
        await g.click('#lobok')
        # votación del público
        await until(E,'window.__pub&&__pub.v&&__pub.v.open',12000);await until(F,'__pub.v&&__pub.v.open',5000)
        ok(await E.evaluate('!document.querySelector("#pubc").hidden'),'al público le sale «¿Quién se lleva esta ronda?»')
        e0=await E.evaluate('__bt.PF.coin||0');f0=await F.evaluate('__bt.PF.coin||0')
        await E.click('#pubc [data-pv="0"]');await F.click('#pubc [data-pv="1"]')
        await until(g,'Object.keys(__j.pub.pv.v).length===2',5000)
        t=await g.text_content('#pubchip');ok('1' in t and not await g.evaluate('document.querySelector("#pubchip").hidden'),f'en la tele se ve cuántos votaron («{t}»)')
        if FOTOS:await E.screenshot(path=os.path.join(OUT,'pub_cel_votar.png'))
        # botón
        for q in (A,C):await until(q,'__bt.P.phase==="go"',30000)
        await hit(A);await hit(C)
        await until(g,'__j.R&&__j.R.phase==="play"',12000);ctl=await g.evaluate('__j.R.ctl')
        ok(await g.evaluate('!!__j.c2.c2S()&&JSON.stringify(__j.c2.c2S().x)==\'[["sn","cp"],["sn","cp"]]\''),'con el modo público los dos equipos traen 👉 Señalar y 🙋 Comodín del público')
        Q=A if ctl==0 else C
        await until(Q,OPEN,8000);await until(Q,'__c2.st&&__c2.st.L.some(c=>c.k==="cp"&&c.c)',5000)
        # 🙋 comodín del público
        await Q.click('#askc2 [data-c2="cp"]')
        await until(E,'__pub.h',5000);await until(F,'__pub.h',5000)
        ok(await g.evaluate('!__j.CK.run'),'🙋 el reloj se pausa mientras el público piensa')
        if FOTOS:await E.screenshot(path=os.path.join(OUT,'pub_cel_ayuda.png'))
        await E.fill('#pubhi','Los tamales');await E.press('#pubhi','Enter');await F.fill('#pubhi','tamales');await F.press('#pubhi','Enter')
        await until(g,'!__j.pub.ph&&__j.CK.run',8000)
        t=await g.evaluate('__j.pub.txt');ok('(2)' in t,f'🙋 al equipo le sale lo más repetido («{t}») y sigue el reloj')
        await until(Q,'!document.querySelector("#askhint").hidden&&document.querySelector("#askhint").textContent.includes("público")',5000);ok(True,'y le llega a quien contesta en su celular')
        # 👉 señalar: escoge a Fer
        await until(Q,'__c2.st&&__c2.st.L.some(c=>c.k==="sn"&&c.c)',5000)
        await Q.click('#askc2 [data-c2="sn"]');await until(Q,'!document.querySelector("#c2sn").hidden',3000)
        uidF=await F.evaluate('__bt.P.uid');await Q.click(f'#c2sn [data-snu="{uidF}"]')
        await until(F,'__pub.h',5000);ok(not await E.evaluate('!!__pub.h'),'👉 «Señalar»: solo le pregunta a quien escogieron')
        await F.fill('#pubhi','El pozole');await F.press('#pubhi','Enter')
        await until(g,'!__j.pub.ph',8000);t=await g.evaluate('__j.pub.txt');ok('Fer' in t and 'pozole' in t,f'👉 le sopla la respuesta («{t}»)')
        # se destapa una: se cierra la votación y se paga al final
        await g.click('#board .tile[data-i="0"]');await g.wait_for_timeout(500)
        ok(await g.evaluate('!__j.pub.pv.open'),'al destapar la primera respuesta ya no se puede votar')
        await g.evaluate('__j.c2.ts.award(0,"prueba")');await g.wait_for_timeout(2500)
        e1=await E.evaluate('__bt.PF.coin||0');f1=await F.evaluate('__bt.PF.coin||0')
        ok(e1-e0==10 and f1==f0,f'quien le atinó gana 10 🪙 (Eva +{e1-e0}, Fer +{f1-f0})')
        ok(len(errs)==0,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
