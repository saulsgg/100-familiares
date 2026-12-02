import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Logros nuevos (pedazo B): temporadas y grupos («Dos casas», «Temporadista», «Podio» → celebración «Podio»,
# «Bicampeón» → caballo «Corona de oro») y el secreto «Mente de cien» (en la Ronda Relámpago, las 5 son la #1).
import asyncio,datetime
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
FLQ='!document.querySelector("#flp").hidden&&!document.querySelector("#flpq").hidden'
async def answer5(pg,ans):
    for a in ans:
        await until(pg,FLQ,8000); await pg.fill('#flpi',a); await pg.press('#flpi','Enter'); await pg.wait_for_timeout(150)
N=[8000]
async def pe(pg,e,v):
    N[0]+=1; await pg.evaluate(f"__pf.onPe({{e:'{e}',n:{N[0]},v:{v}}})")
async def cerrar(pg):
    for i in range(8):
        if await pg.evaluate('document.querySelector("#unl").hidden'): return
        await pg.click('#unl'); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'))")
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,f'[...__j.NH.P.values()].filter(p=>p.team>=0).length==={len(P)}',8000)
        A,B=P['Ana'],P['Beto']
        mes=datetime.date.today().strftime('%Y-%m')
        # ---- una partida de una ronda con Ronda Relámpago
        await g.wait_for_timeout(1200); await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await A.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(450)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(A,'!document.querySelector("#flp").hidden',8000); await A.click('#flpme'); await B.click('#flpme')
        await until(A,FLQ,8000); qs=await g.evaluate('__j.fl().qs.map(q=>q.a.map(a=>a[0]))')
        # 1a tanda: Ana contesta las 5 con la #1; Beto 4 con la #1 y una mal
        await asyncio.gather(answer5(A,[q[0] for q in qs]),answer5(B,[q[0] for q in qs[:4]]+['zzzz']))
        # 2a tanda (cada equipo tiene un solo celular: contestan otra vez): Ana otras; Beto todas la #1 (repite 4 suyas → valen 0)
        await until(A,FLQ,12000); await until(B,FLQ,8000)
        await asyncio.gather(answer5(A,[q[1] for q in qs]),answer5(B,[q[0] for q in qs]))
        await until(g,'__j.fl()&&__j.fl().dbl',45000); await A.wait_for_timeout(1500)
        ok(await A.evaluate('!!__pf.PF.ach.mente'),'Ana: las 5 de su tanda fueron la #1 → secreto «Mente de cien»')
        ok(await B.evaluate('!__pf.PF.ach.mente'),'Beto: 4 de 5, y en la 2a tanda repitió las suyas → no cuenta')
        await until(g,'!__j.fl()',15000); await until(A,'(__pf.PF.c.games||0)===1',20000); await until(B,'(__pf.PF.c.games||0)===1',8000)
        ok(await A.evaluate(f"!!(__pf.PF.grp&&__pf.PF.grp.fam&&__pf.PF.tms&&__pf.PF.tms['{mes}'])"),'al terminar la partida, el celular sabe el grupo (Familia) y la temporada ('+mes+')')
        await g.screenshot(path='lgb_tele_fin.png')
        # ---- Dos casas y Temporadista
        ok(await A.evaluate('!__pf.PF.ach.doscasas'),'con un solo grupo todavía no es «Dos casas»')
        await pe(A,'gend',"{rd:3,won:false,tie:false,diff:0,grp:'ami',m:'%s'}"%mes)
        ok(await A.evaluate('!!__pf.PF.ach.doscasas'),'jugar también en Amigos → «Dos casas»')
        await pe(A,'gend',"{rd:3,won:false,tie:false,diff:0,grp:'fam',m:'2026-01'}")
        ok(await A.evaluate('!__pf.PF.ach.temporadista'),'2 temporadas todavía no')
        await pe(A,'gend',"{rd:3,won:false,tie:false,diff:0,grp:'fam',m:'2026-02'}"); await pe(A,'gend',"{rd:3,won:false,tie:false,diff:0,grp:'zzz',m:'nada'}")
        ok(await A.evaluate('!!__pf.PF.ach.temporadista&&Object.keys(__pf.PF.grp).length===2&&Object.keys(__pf.PF.tms).length===3'),'3 temporadas → «Temporadista» (y lo raro no se guarda)')
        # ---- Podio y Bicampeón (premios de temporada)
        await pe(B,'temp',"{m:'2026-08',pl:3,mn:'agosto',pts:200}")
        ok(await B.evaluate('!!__pf.PF.ach.podio'),'quedar 3° en una temporada → «Podio»')
        await pe(B,'temp',"{m:'2026-09',pl:1,mn:'septiembre',pts:500}"); await pe(B,'temp',"{m:'2026-11',pl:1,mn:'noviembre',pts:500}")
        ok(await B.evaluate('!__pf.PF.ach.bicampeon'),'campeón en meses que no van seguidos no es «Bicampeón»')
        await pe(B,'temp',"{m:'2026-10',pl:1,mn:'octubre',pts:500}")
        ok(await B.evaluate('!!__pf.PF.ach.bicampeon'),'campeón dos meses seguidos → «Bicampeón»')
        await B.wait_for_timeout(600); await B.screenshot(path='lgb_tarjeta.png')
        # ---- vestidor: celebración «Podio» y caballo «Corona de oro»
        for pg in (A,B):
            await pg.evaluate("document.querySelector('#unl').hidden=true"); await pg.wait_for_timeout(200)
            await pg.evaluate("document.querySelector('#v-home [data-prof]').click()"); await pg.wait_for_timeout(300); await pg.click('[data-ptab=v]'); await pg.wait_for_timeout(200)
        await B.evaluate("document.querySelector('#vslots [data-vcat=ce]').click()"); await B.click('#profeq [data-g=ce][data-v=ce_podio]'); await B.wait_for_timeout(300)
        org=await B.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent).join(" | ")')
        ok(await B.evaluate("__pf.PF.eq.ce==='ce_podio'") and 'Celebración del logro «Podio»' in org,'celebración «Podio» puesta y dice de qué logro sale')
        await B.evaluate("document.querySelector('#vslots [data-vcat=h]').click()"); await B.click('#profeq [data-g=h][data-v=corona]'); await B.wait_for_timeout(300)
        org=await B.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent).join(" | ")')
        ok(await B.evaluate("__pf.PF.eq.h==='corona'") and 'Caballo del logro «Bicampeón»' in org,'caballo «Corona de oro» puesto y dice de qué logro sale')
        ok(await B.evaluate('!!document.querySelector("#profeq [data-g=a][data-v=lg_bicampeon]")'),'Beto ya tiene el aura propia de «Bicampeón»')
        lk=await A.evaluate('(()=>{const e=[...document.querySelectorAll("#profeq [data-cat=ce] .prof-chip.lk")].find(x=>x.textContent.includes("Podio"));return e?e.dataset.lk:""})()')
        ok('logro «Podio»' in lk,'a Ana la celebración le sale con candado y dice cómo sacarla: '+lk[:80])
        ok(await A.evaluate('!!document.querySelector("#profeq [data-g=a][data-v=lg_mente]")'),'Ana ya tiene el aura propia de «Mente de cien»')
        await B.evaluate("celebFx('ce_podio',document.querySelector('#profav'))"); await B.wait_for_timeout(1100); await B.screenshot(path='lgb_podio.png')
        await A.click('[data-ptab=l]'); await A.wait_for_timeout(200)
        n=await A.text_content('#lgsumt'); ok(n.endswith('de 57 logros'),'la lista de logros dice: '+n)
        sec=await A.evaluate('(()=>{const e=[...document.querySelectorAll("#proflg .prof-lg.ok")].find(x=>x.textContent.includes("Mente de cien"));return e?e.textContent:""})()')
        ok('📜' in sec and 'encuestas' in sec,'el secreto ya dice su historia')
        await A.evaluate('(()=>{const e=[...document.querySelectorAll("#proflg .prof-lg.ok")].find(x=>x.textContent.includes("Mente de cien"));e.scrollIntoView()})()'); await A.wait_for_timeout(200); await A.screenshot(path='lgb_secreto.png')
        # ---- caballos nuevos (para verlos)
        await g.evaluate("(()=>{const d=document.createElement('div');d.id='hzt';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#1a0b24;display:flex;gap:20px;align-items:center;justify-content:center';d.innerHTML=['pinto','corona'].map((h,i)=>`<div style=\"width:420px;color:#ff2d8a\">${horseSVG(i,h,i+1)}</div>`).join('');document.body.appendChild(d)})()")
        await g.wait_for_timeout(300); await g.screenshot(path='lgb_caballos.png'); await g.evaluate("document.querySelector('#hzt').remove()")
        # ---- quien juega desde la pantalla con su perfil también los cuenta
        await g.evaluate("localStorage.setItem('bt-prof',JSON.stringify({c:{},ach:{},tp:{'2026-09':1,'2026-10':1}}))")
        await g.evaluate("__mePe('gend',{rd:3,won:true,diff:10,grp:'ami',m:'2026-03'},{});__mePe('fm',{solo:120,team:150,all1:true},{})")
        ok(await g.evaluate("(()=>{const p=__j.meLoad();return p.grp.ami===1&&p.tms['2026-03']===1&&p.c.mente===1&&!!p.ach.mente&&!!p.ach.podio&&!!p.ach.bicampeon})()"),'en la pantalla: grupo, temporada, «Mente de cien», «Podio» y «Bicampeón» cuentan')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
