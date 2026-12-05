import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Clasificatoria (plan grande, dic 2026): opción en Ajustes; la sala enseña la tabla de rangos; la partida trae comodines;
# al final cada celular recibe sus puntos de rango (las 5 de colocación cuentan doble), sube de rango con su animación,
# la protección al subir, el título «Diamante», la tabla del mes del grupo (desde 3 partidas), el rango en la presentación
# y el cambio de mes (insignia, fichas y puntos a la mitad).  FOTOS=1 guarda capturas.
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
FOTOS=os.environ.get('FOTOS')
OUT=os.environ.get('FOTOS_DIR',HERE)
MK='2026-12'
HIDE="(()=>{const v=document.querySelector('#rkres');if(v)v.hidden=true})()"
UNL='(()=>{const u=document.querySelector("#unl");return !u||u.hidden||getComputedStyle(u).display==="none"})()'
async def res(pg,js):
    await until(pg,UNL,40000);await pg.evaluate(HIDE);await pg.evaluate(js);await pg.wait_for_timeout(1500);await pg.evaluate(HIDE)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800});g=await hc.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(300);await g.evaluate("__j.grSet('fam')")
        mk=await g.evaluate('__j.clas&&(()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")})()')
        await g.click('.j-tabs [data-tab="aj"]')
        ok(await g.evaluate('!!document.querySelector(".j-cfg[data-k=clas]")'),'en Ajustes está «Clasificatoria»')
        await g.click('.j-cfg[data-k="clas"] [data-v="1"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-tabs [data-tab="eq"]')
        P={}
        caro=json.dumps({'rk':{'s':mk,'rp':290,'pl':5,'n':3,'top':1,'pr':0,'best':290}})
        for n,t,pre in [('Ana',0,''),('Caro',1,"if(!localStorage.getItem('bt-prof'))localStorage.setItem('bt-prof',JSON.stringify(%s));"%caro)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');"+pre)
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P[n]=pg
        A,C=P['Ana'],P['Caro']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000)
        await until(g,'!document.querySelector("#clastab").hidden&&document.querySelector("#clastab").textContent.includes("Plata I")',8000)
        t=await g.text_content('#clastab');ok('sin rango' in t,f'en la sala sale la tabla de rangos («{t[:90]}»)')
        if FOTOS:await g.screenshot(path=os.path.join(OUT,'clas_sala.png'))
        d=await g.evaluate('(()=>{const d=__j.e2.presData();return d.teams.map(t=>t.P.map(p=>p.rk||null))})()')
        ok(d[1][0] and d[1][0]['t']==1 and d[0][0] is None,f'en la presentación va el rango de cada quien ({d})')
        await g.wait_for_timeout(2000);await g.click('#lobok')
        await until(g,'__j.G.st&&__j.G.st.clas===1&&!!__j.c2.c2S()',8000);ok(True,'la partida queda como clasificatoria y trae los comodines')
        ok(await g.evaluate('!document.querySelector("#clchip").hidden'),'en el marcador dice «🏆 Clasificatoria»')
        # se arma el final: Caro (Dorados) gana con un robo; Ana atinó 3 (una la #1)
        ua=await A.evaluate('__bt.P.uid');uc=await C.evaluate('__bt.P.uid')
        await g.evaluate(f'''(()=>{{const S=__j.G.st;S.p["{ua}"]=Object.assign(S.p["{ua}"]||{{}},{{name:"Ana",team:0,hits:3,ones:1,steals:0,pts:60,wins:1}});
          S.p["{uc}"]=Object.assign(S.p["{uc}"]||{{}},{{name:"Caro",team:1,hits:2,ones:0,steals:1,robo:90,pts:150,wins:1}});__j.G.sc[0]=100;__j.G.sc[1]=250;__j.G.ri=2;__j.finStart()}})()''')
        await until(C,'window.__rk&&__rk.r.n===4',12000)
        r=await C.evaluate('__rk.r');ok(r['rp']==326 and r['pr']==2,f'Caro ganó con robo y MVP: +36 → {r["rp"]} RP, sube a Oro con 2 protecciones ({r["pr"]})')
        await until(C,'!document.querySelector("#rkres").hidden',30000)
        t=await C.text_content('#rkres');ok('Subiste a Oro' in t and '+36' in t,f'le sale la animación de ascenso («{t[:60]}»)')
        if FOTOS:await C.wait_for_timeout(1500);await C.screenshot(path=os.path.join(OUT,'clas_sube.png'))
        await until(A,'__rk.r.pl===1',8000);r=await A.evaluate('__rk.r')
        ok(r['rp']==0 and r['n']==1,f'Ana (colocación, perdió con 3 atinadas y SVP: −6 → la mitad) lleva {r["rp"]} RP, colocación 1/5')
        await until(A,'!document.querySelector("#rkres").hidden',30000);t=await A.text_content('#rkres');ok('Colocación 1/5' in t,'a Ana le sale «Colocación 1/5»')
        await A.evaluate("document.querySelector('#rkok').click()");await C.evaluate("document.querySelector('#rkok').click()")
        # tabla del mes del grupo
        d=await g.evaluate(f'(()=>{{const m=__j.GD.fam.own.m["{mk}"];return [m["{uc}"],m["{ua}"]]}})()')
        ok(d[0][4]==24 and d[0][5]==1 and d[1][4]==7,f'en la temporada del grupo: Caro 24 pts y Ana 7 de clasificatoria ({d})')
        h=await g.evaluate('__j.tempHTML()');ok('Clasificatoria' in h and 'le faltan 2' in h,'en el salón de la fama la temporada es la tabla de la clasificatoria (desde 3 partidas)')
        # no se cuenta dos veces
        rid=await g.evaluate(f'__j.clas.R.id+"-{uc}"')
        await C.evaluate(f'window.__btXh.clas({{id:"{rid}",cp:36,why:[]}})');await C.wait_for_timeout(300)
        ok(await C.evaluate('__rk.r.n===4'),'si le vuelve a llegar la misma partida no la cuenta dos veces')
        # protección al subir
        for i in range(3):await res(C,f'window.__btXh.clas({{id:"pr{i}",cp:-12,why:["Perdieron −12"]}})')
        r=await C.evaluate('__rk.r');ok(r['rp']==300 and r['pr']==1,f'🛡️ perdiendo 3 veces no baja de Oro: {r["rp"]} RP, le queda {r["pr"]} protección')
        # el rango en «Mi perfil»
        await C.evaluate("__bt.profOpen()");await C.wait_for_timeout(300)
        await until(C,'!document.querySelector("#rkcard").hidden',5000);t=await C.text_content('#rkcard');ok('Oro III' in t,f'en «Mi perfil» sale su rango («{t[:60]}»)')
        if FOTOS:await C.screenshot(path=os.path.join(OUT,'clas_perfil.png'))
        # Diamante → título
        await C.evaluate('(()=>{const r=__rk.r;r.rp=595;r.best=595;__bt.pfSave()})()');await res(C,'window.__btXh.clas({id:"dia",cp:20,why:[]})')
        ok(await C.evaluate('__rkTop()===4'),'al llegar a Diamante se gana el título')
        await C.click('[data-ptab="v"]');await C.wait_for_timeout(300);await C.click('#vslots [data-vcat="t"]');await C.wait_for_timeout(300)
        ok(await C.evaluate('!!document.querySelector(\'[data-g="t"][data-v="tp_diamante"]\')'),'en el vestidor sale el título «💎 Diamante»')
        # cambio de mes
        c0=await C.evaluate('__bt.PF.coin||0')
        await C.evaluate("localStorage.setItem('ev-date','2027-01-03')");await C.reload();await until(C,'window.__rk&&__rk.r.s==="2027-01"',8000)
        r=await C.evaluate('({rk:__rk.r,c:__bt.PF.coin||0})')
        ok(r['rk']['past'].get(mk,{}).get('t')==4 and r['rk']['rp']==307 and r['c']-c0==300,f'cambio de mes: insignia de Diamante, +{r["c"]-c0} 🪙 y empieza con {r["rk"]["rp"]} RP')
        ok(len(errs)==0,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
