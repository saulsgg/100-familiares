import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# v87 (lo pidió el dueño): 1) desde diciembre de 2026 el podio de la temporada (título, fichas y set de los kaijus) sale de
# los puntos de la clasificatoria, con mínimo de 3 partidas; los meses de antes se quedan con la tabla vieja.
# 2) quien juega desde la pantalla con su perfil también lleva rango (se guarda en su perfil de ese aparato).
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
NM={'uidaaa0000':['Ana','ajolote',1],'uidbbb0000':['Beto','venado',1],'uidccc0000':['Caro','jaguar',1],'uidddd0000':['Dani','colibri',1],'uideee0000':['Eva','tlacuache',1]}
GDF={'m':{'2026-11':{'uidaaa0000':[5,4,0,10],'uidbbb0000':[5,1,0,3]},
          '2026-12':{'uidaaa0000':[10,8,0,20,12,2],'uidbbb0000':[4,1,0,3,70,3],'uidccc0000':[3,1,0,2,50,4],'uidddd0000':[3,3,0,9,40,3]},
          '2027-01':{'uideee0000':[1,1,0,1,20,1]}},'nm':NM}
# la tele «vive» el 10 de enero de 2027
FECHA="(()=>{const D0=Date,off=D0.UTC(2027,0,10,18)-D0.now();function D(...a){if(!(this instanceof D))return new D0(D0.now()+off).toString();return a.length?new D0(...a):new D0(D0.now()+off)}D.prototype=D0.prototype;D.now=()=>D0.now()+off;D.UTC=D0.UTC;D.parse=D0.parse;window.Date=D})();"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        # ===== 1) el podio =====
        c=await b.new_context(viewport={'width':1280,'height':800});g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele1 '+str(e)))
        await g.add_init_script(FECHA+'if(!sessionStorage.getItem("y")){sessionStorage.setItem("y",1);localStorage.setItem("j-grp",JSON.stringify({cur:"fam"}));localStorage.setItem("j-grmig","1");localStorage.setItem("j-gd-fam",JSON.stringify(%s))}'%json.dumps(GDF))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'window.__j&&__j.temp&&__j.temp().m==="2027-01"',15000)
        T=await g.evaluate('__j.temp().past')
        P={x['m']:x['top'] for x in T}
        d=P.get('2026-12',[])
        ok([x['u'] for x in d]==['uidbbb0000','uidccc0000','uidddd0000'] and [x['pts'] for x in d]==[70,50,40],
           f'diciembre: el podio sale de la clasificatoria y Ana (2 partidas de clasificatoria) no entra aunque ganó más normales ({[(x["n"],x["pts"]) for x in d]})')
        n=P.get('2026-11',[])
        ok(n and n[0]['u']=='uidaaa0000' and n[0]['pts']==60,f'noviembre se queda con la tabla de siempre ({[(x["n"],x["pts"]) for x in n]})')
        ok(await g.evaluate('__tempChamp("uidbbb0000")&&!__tempChamp("uidaaa0000")'),'el campeón de la temporada pasada (corona) es Beto')
        h=await g.evaluate('__j.tempHTML()')
        ok('Clasificatoria' in h and 'Para el podio hacen falta' in h and 'Eva' in h and 'le faltan 2' in h,'en el salón de la fama la temporada dice que cuentan las de clasificatoria (Eva: le faltan 2)')
        await c.close()
        # ===== 2) rango de quien juega desde la pantalla =====
        mk=None
        PROF={'nm':'Leo','c':{'games':3,'hits':4},'ach':{},'wel':1,'coin':100,'own':{},'eq':{'t':'','a':0,'w':'','h':''}}
        c=await b.new_context(viewport={'width':1280,'height':800},has_touch=True);g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele2 '+str(e)))
        await g.goto('http://127.0.0.1:8790/version.txt')
        mk=await g.evaluate('(()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")})()')
        PROF['rk']={'s':mk,'rp':290,'pl':5,'n':3,'top':1,'pr':0,'best':290}
        await g.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('bt-myav',JSON.stringify('jaguar'));localStorage.setItem('bt-name',JSON.stringify('Leo'));localStorage.setItem('bt-uid',JSON.stringify('uidleo0000'))}"%json.dumps(PROF))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(300);await g.evaluate("__j.grSet('fam')")
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="clas"] [data-v="1"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-tabs [data-tab="eq"]')
        await g.click('#mebox [data-t="0"]');await g.wait_for_timeout(600)
        c2=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await c2.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');")
        A=await c2.new_page();A.on('pageerror',lambda e:errs.append('Ana '+str(e)))
        await A.goto('http://'+link);await A.fill('#pname','Ana');await A.click('#joinf .big');await until(A,'!document.querySelector("#pick").hidden',15000);await A.click('#pteams [data-t="1"]')
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000)
        await until(g,'!document.querySelector("#clastab").hidden&&document.querySelector("#clastab").textContent.includes("Leo")',8000)
        t=await g.text_content('#clastab');ok('Plata I' in t,f'en la tabla de rangos de la sala sale Leo (el de la pantalla) con su rango («{t[:90]}»)')
        d=await g.evaluate('(()=>{const d=__j.e2.presData();return d.teams[0].P.map(p=>p.rk||null)})()')
        ok(d and d[0] and d[0]['t']==1,f'en la presentación va su rango ({d})')
        await g.wait_for_timeout(1500);await g.click('#lobok')
        await until(g,'__j.G.st&&__j.G.st.clas===1',8000)
        ua=await A.evaluate('__bt.P.uid')
        await g.evaluate(f'''(()=>{{const S=__j.G.st;S.p.me=Object.assign(S.p.me||{{}},{{name:"Leo",team:0,hits:2,ones:1,steals:0,pts:120,wins:1}});
          S.p["{ua}"]=Object.assign(S.p["{ua}"]||{{}},{{name:"Ana",team:1,hits:1,ones:0,steals:0,pts:30,wins:0}});__j.G.sc[0]=250;__j.G.sc[1]=100;__j.G.ri=2;__j.finStart()}})()''')
        await until(g,'(__j.meLoad().rk||{}).n===4',12000)
        r=await g.evaluate('__j.meLoad().rk')
        ok(r['rp']==323 and r['pr']==2 and len(r['ids'])==1,f'Leo ganó con 2 atinadas, la #1 y MVP: +33 → {r["rp"]} RP, sube a Oro con 2 protecciones ({r["pr"]})')
        await until(g,'[...document.querySelectorAll(".toast,#toast,.j-toast")].some(x=>/subiste a Oro/.test(x.textContent))||/subiste a Oro/.test(document.body.innerText)',8000)
        ok(True,'en la pantalla le sale «¡subiste a Oro!»')
        m=await g.evaluate(f'__j.GD.fam.own.m["{mk}"]["uidleo0000"]')
        ok(m and m[4]==21 and m[5]==1,f'en la temporada del grupo cuenta con el id de su perfil: 21 pts de clasificatoria y 1 partida ({m})')
        await until(A,'window.__rk&&__rk.r.pl===1',12000);ok(True,'a Ana (celular) también le llega lo suyo')
        # si se vuelve a mandar no cuenta dos veces
        await g.evaluate('__j.clas.clasMeGot(__j.clas.R.id+"-me",{cp:30})');await g.wait_for_timeout(300)
        ok(await g.evaluate('__j.meLoad().rk.n===4'),'la misma partida no se cuenta dos veces')
        ok(len(errs)==0,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
