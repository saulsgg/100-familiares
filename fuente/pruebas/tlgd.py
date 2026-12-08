import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Logros de pareja y de clasificatoria (dic 2026, 68 logros): «Buena mancuerna», «Pase de magia», «Uña y mugre», «Dupla imbatible»,
# «Almas gemelas» (Ronda Relámpago), «Colocado», «Sangre dorada», «Escalador», «Racha de liga», «MVP de la liga» y «Seis siete»
# (títulos «Six» y «Seven»). Partida de verdad con 2 parejas (Ana y Beto, Caro y Dani) y lo demás con avisos de la pantalla.
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
FLQ='!document.querySelector("#flp").hidden&&!document.querySelector("#flpq").hidden'
async def answer5(pg,ans):
    await until(pg,FLQ,45000)
    for a in ans:
        await until(pg,FLQ,8000); await pg.fill('#flpi',a); await pg.press('#flpi','Enter'); await pg.wait_for_timeout(150)
N=[9000]
async def pe(pg,e,v):
    N[0]+=1; await pg.evaluate(f"__pf.onPe({{e:'{e}',n:{N[0]},v:{v}}})")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'))")
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,f'[...__j.NH.P.values()].filter(p=>p.team>=0).length==={len(P)}',8000)
        A,B,C,D=P['Ana'],P['Beto'],P['Caro'],P['Dani']
        U={n:await g.evaluate(f"[...__j.NH.P.values()].find(p=>p.name==='{n}').uid") for n in P}
        # ---- una partida de una ronda (la última) con Ronda Relámpago
        await g.wait_for_timeout(1200); await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(A); await A.wait_for_timeout(150)
        for q in (B,C,D): await hit(q)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],40-i*4,[]]})()")
        ok(await g.evaluate(f"__j.R.bzW&&__j.R.bzW.u==='{U['Ana']}'&&__j.R.bzW.t===0"),'la pantalla anota que Ana ganó el botón de la ronda')
        await until(A,OPEN,8000); await A.click('#aski'); await A.keyboard.type('perro',delay=40); await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',8000)
        ok(await A.evaluate('!(__pf.PF.c.pmag>0)'),'Ana ganó el botón y atinó: eso no es «Pase de magia»')
        # sigue Beto (su compañero): atina → «Pase de magia» (una vez por ronda)
        await until(B,OPEN,10000); await B.click('#aski'); await B.keyboard.type('gato',delay=40); await B.keyboard.press('Enter')
        await until(B,'(__pf.PF.c.pmag||0)===1',8000); ok(True,'Beto atinó después de que su compañera ganó el botón → cuenta para «Pase de magia»')
        await until(A,OPEN,10000); await A.click('#aski'); await A.keyboard.type('pajaro',delay=40); await A.keyboard.press('Enter')
        await g.wait_for_timeout(1200)
        if await _u(B,OPEN,6000): await B.click('#aski'); await B.keyboard.type('tortuga',delay=40); await B.keyboard.press('Enter'); await g.wait_for_timeout(1200)
        ok(await B.evaluate('(__pf.PF.c.pmag||0)===1') and await C.evaluate('!(__pf.PF.c.pmag>0)'),'solo una vez por ronda y al otro equipo no le cuenta')
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f"(()=>{{const t=document.querySelector('#board .tile[data-i=\"{i}\"]');if(t&&!__j.R.rev[{i}])t.click()}})()"); await g.wait_for_timeout(400)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        # Ronda Relámpago: Ana y Beto contestan lo mismo en las 5; Caro y Dani no
        await until(A,'!document.querySelector("#flp").hidden',8000)
        for q in (A,B,C,D): await q.click('#flpme'); await q.wait_for_timeout(150)
        await until(A,FLQ,12000); qs=await g.evaluate('__j.fl().qs.map(q=>q.a.map(a=>a[0]))')
        same=[q[1] for q in qs]
        await asyncio.gather(answer5(A,same),answer5(B,same),answer5(C,same),answer5(D,[q[2] for q in qs[:4]]+[qs[4][1]]))
        await until(g,'__j.fl()&&__j.fl().dbl',45000); await A.wait_for_timeout(1500)
        ok(await A.evaluate('!!__pf.PF.ach.almas') and await B.evaluate('!!__pf.PF.ach.almas'),'Ana y Beto contestaron lo mismo en las 5 → secreto «Almas gemelas» (a los dos)')
        ok(await C.evaluate('!__pf.PF.ach.almas') and await D.evaluate('!__pf.PF.ach.almas'),'Caro y Dani contestaron distinto en 4 → no')
        await until(g,'!__j.fl()',15000)
        for q in P.values(): await until(q,'(__pf.PF.c.games||0)===1',20000)
        sc=await g.evaluate('__j.G.sc'); w=-1 if sc[0]==sc[1] else (0 if sc[0]>sc[1] else 1)
        ok(await A.evaluate(f"__pf.PF.c['dg_{U['Beto']}']===1&&!__pf.PF.c['dg_{U['Caro']}']") and await B.evaluate(f"__pf.PF.c['dg_{U['Ana']}']===1"),'cada quien cuenta 1 partida con su pareja (y no con los del otro equipo)')
        ok(await C.evaluate(f"__pf.PF.c['dg_{U['Dani']}']===1") and await D.evaluate(f"__pf.PF.c['dg_{U['Caro']}']===1"),'Caro y Dani también')
        if w>=0:
            W,Wp=(A,'Beto') if w==0 else (C,'Dani')
            ok(await W.evaluate(f"__pf.PF.c['dw_{U[Wp]}']===1&&__pf.PF.c['dwm_{U[Wp]}']===1"),'la pareja que ganó lleva 1 ganada juntos')
        # ---- Buena mancuerna, Uña y mugre y Dupla imbatible (con avisos de fin de partida)
        Q=C; pz="'zz-pareja1'"
        await pe(Q,'gend',"{rd:3,won:true,tie:false,diff:10,pu:[%s]}"%pz); await pe(Q,'gend',"{rd:3,won:true,tie:false,diff:10,pu:[%s]}"%pz)
        ok(await Q.evaluate('!__pf.PF.ach.mancuerna'),'2 ganadas juntos todavía no es «Buena mancuerna»')
        await pe(Q,'gend',"{rd:3,won:false,tie:true,diff:0,pu:[%s]}"%pz)
        await pe(Q,'gend',"{rd:3,won:true,tie:false,diff:10,pu:[%s,'zz-otro']}"%pz)
        ok(await Q.evaluate('!!__pf.PF.ach.mancuerna'),'3 ganadas con la misma persona → «Buena mancuerna» (el empate no cuenta)')
        await pe(Q,'gend',"{rd:3,won:true,tie:false,diff:10,pu:['zz-otro']}")
        ok(await Q.evaluate("__pf.PF.dws['zz-pareja1']===3&&!__pf.PF.ach.imbatible"),'jugar con otra persona no corta la racha con la pareja (va en 3, empate incluido)')
        await pe(Q,'gend',"{rd:3,won:false,tie:false,diff:10,pu:[%s]}"%pz)
        ok(await Q.evaluate("__pf.PF.dws['zz-pareja1']===0&&__pf.PF.c['dwm_zz-pareja1']===3"),'perder juntos corta la racha (la mejor se queda en 3)')
        for i in range(5): await pe(Q,'gend',"{rd:3,won:true,tie:false,diff:10,pu:[%s]}"%pz)
        ok(await Q.evaluate('!!__pf.PF.ach.imbatible'),'5 ganadas seguidas juntos → «Dupla imbatible»')
        ok(await Q.evaluate('!__pf.PF.ach.unamugre'),'todavía no son 25 partidas juntos')
        for i in range(15): await pe(Q,'gend',"{rd:3,won:false,tie:true,diff:0,pu:[%s,'mal id con espacios']}"%pz)
        ok(await Q.evaluate("!!__pf.PF.ach.unamugre&&!Object.keys(__pf.PF.c).some(k=>k.includes(' '))"),'25 partidas con la misma persona → «Uña y mugre» (y un id raro no se guarda)')
        ok(await Q.evaluate("psMx('dwm_zz-pareja1')&&!psMx('dw_zz-pareja1')"),'entre aparatos la mejor racha con la pareja se queda la más alta (no se suma)')
        # ---- Pase de magia hasta 5
        for i in range(4): await pe(B,'pmag','{}')
        ok(await B.evaluate('!!__pf.PF.ach.pasemagia'),'5 pases de magia → «Pase de magia»')
        # ---- Clasificatoria: colocación, Oro, divisiones del mes, racha de liga y MVP de la liga
        async def clas(i,cp,w,mvp):
            await D.evaluate(f"__btXh.clas({{t:'x',k:'clas',id:'tlgd-{i}',cp:{cp},sp:5,w:{w},mvp:{mvp},why:[]}})")
        for i in range(4): await clas(i,40,1,1)
        ok(await D.evaluate('!__pf.PF.ach.colocado&&__pf.PF.rk.pl===4'),'4 de colocación todavía no es «Colocado»')
        await clas(4,40,1,1)
        ok(await D.evaluate('!!__pf.PF.ach.colocado'),'5 de colocación → «Colocado»')
        ok(await D.evaluate('!!__pf.PF.ach.sangre&&__pf.PF.rk.top>=2'),'con la colocación llegó a Oro → «Sangre dorada»')
        ok(await D.evaluate('!!__pf.PF.ach.rachaliga'),'5 ganadas seguidas de clasificatoria → «Racha de liga»')
        await clas(5,-2,-1,0); ok(await D.evaluate('__pf.PF.rk.ws===0&&__pf.PF.rk.wsm===5'),'perder corta la racha de liga (la mejor se queda)')
        for i in range(6,9): await clas(i,40,1,1)
        ok(await D.evaluate('!__pf.PF.ach.escalador'),'2 divisiones todavía no es «Escalador»: '+str(await D.evaluate('__pf.PF.rk.esc')))
        await clas(9,40,1,1)
        ok(await D.evaluate('!!__pf.PF.ach.escalador'),'3 divisiones arriba en el mes (desde que terminó la colocación) → «Escalador»')
        for i in range(10,15): await clas(i,40,1,1)
        ok(await D.evaluate('!__pf.PF.ach.mvpliga&&__pf.PF.rk.mvp===14'),'14 veces MVP todavía no')
        await clas(15,40,1,1); await clas(15,40,1,1)
        ok(await D.evaluate('!!__pf.PF.ach.mvpliga&&__pf.PF.rk.mvp===15'),'15 veces MVP → «MVP de la liga» (la misma partida no cuenta dos veces)')
        # ---- Seis siete: títulos «Six» y «Seven»
        await pe(D,'sxs','{n:7}'); await pe(C,'sxs','{n:6}')
        ok(await D.evaluate('!!__pf.PF.ach.seissiete&&__pf.PF.c.sx7===1') and await C.evaluate('!!__pf.PF.ach.seissiete&&__pf.PF.c.sx6===1'),'6 y 7 atinadas en el mismo equipo → «Seis siete» a los dos')
        for q in (C,D):
            # la tarjeta del rango (clas.js) espera a que se quite el aviso de logro y sale hasta 1.5 s después: se espera y se cierra
            # (un jugador la cierra con «¡Va!»)
            await q.evaluate("document.querySelector('#unl').hidden=true"); await q.wait_for_timeout(1700)
            await q.evaluate("(()=>{const v=document.querySelector('#rkres');if(v)v.hidden=true})()"); await q.wait_for_timeout(200)
            await q.evaluate("document.querySelector('#v-home [data-prof]').click()"); await q.wait_for_timeout(300); await q.click('[data-ptab=v]'); await q.wait_for_timeout(200)
            await q.evaluate("document.querySelector('#vslots [data-vcat=t]').click()"); await q.wait_for_timeout(200)
        ok(await D.evaluate("!!document.querySelector('#profeq [data-g=t][data-v=tp_seven]')&&!document.querySelector('#profeq [data-g=t][data-v=tp_six]')"),'a Dani (el de 7) le sale el título «Seven»')
        await C.click('#profeq [data-g=t][data-v=tp_six]'); await C.wait_for_timeout(300)
        ok(await C.evaluate("__pf.PF.eq.t==='tp_six'"),'Caro (la de 6) se pone el título «Six»')
        await C.evaluate("document.querySelector('#vslots [data-vcat=a]').click()"); await C.wait_for_timeout(300)
        ok(await C.evaluate("!!document.querySelector('#profeq [data-g=a][data-v=lg_imbatible]')&&!!document.querySelector('#profeq [data-g=a][data-v=lg_seissiete]')"),'auras propias de «Dupla imbatible» y «Seis siete» en el vestidor')
        await C.screenshot(path='lgd_six.png')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
