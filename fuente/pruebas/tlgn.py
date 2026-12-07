import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Logros nuevos (pedazo A): ruleta (Primer giro, Ruletero), Cara a cara (Mano a mano, Duelista, Mata gigantes, Muralla),
# rachas del botón en una partida (En racha, Imparable) y fotos finales (Por una nariz → fondo «Línea de meta»,
# Jinete → caballo «Pinto»).
import asyncio,math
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
async def answer(pg,txt):
    await until(pg,OPEN,15000); await pg.click('#aski'); await pg.keyboard.type(txt,delay=15); await pg.keyboard.press('Enter')
async def flick(pg):
    b=await pg.locator('#wphc').bounding_box(); cx=b['x']+b['width']/2; cy=b['y']+b['height']/2; r=b['width']*.35
    await pg.mouse.move(cx+r,cy); await pg.mouse.down()
    for k in range(1,9):
        a=k*0.28; await pg.mouse.move(cx+r*math.cos(a),cy+r*math.sin(a)); await pg.wait_for_timeout(12)
    await pg.mouse.up()
N=[7000]
async def pe(pg,e,v=None):
    N[0]+=1; await pg.evaluate(f"__pf.onPe({{e:'{e}',n:{N[0]},v:{v or 'null'}}})")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="1"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="cara"] [data-v="1"]')
        await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'))")
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,f'[...__j.NH.P.values()].filter(p=>p.team>=0).length==={len(P)}',8000)
        A,B=P['Ana'],P['Beto']
        uid={n:await P[n].evaluate('__bt.P.uid') for n in P}
        res=lambda w,o:"__j.NH.on.result({kind:'ok',win:%d,list:[{uid:'%s',name:'%s',team:%d,rt:300},{uid:'%s',name:'%s',team:%d,rt:420}]})"%(w[2],uid[w[0]],w[0],w[2],uid[o[0]],o[0],o[2])
        an,be=('Ana',0,0),('Beto',0,1)
        await g.evaluate(res(an,be)); await g.wait_for_timeout(300)
        ok(await g.evaluate('!__j.G.st.bzr'),'fuera de una ronda (en la sala) el botón no cuenta para las rachas')
        # ---- la ruleta: quien la avienta desde su celular
        await g.wait_for_timeout(800); await g.click('#lobok'); await until(g,'__j.R&&__j.R.spinner',8000)
        sp='Ana' if await g.evaluate('__j.R.spinner')==uid['Ana'] else 'Beto'; S=P[sp]
        await until(S,'!document.querySelector("#wph").hidden',6000); await S.wait_for_timeout(500)
        for _ in range(4):
            await flick(S); await g.wait_for_timeout(1200)
            if await g.evaluate('!!__j.WH.spin'): break
        await until(S,'(__pf.PF.c.spins||0)===1',6000)
        ok(await S.evaluate('!!__pf.PF.ach.giro'),f'{sp} aventó la ruleta → «Primer giro»')
        o='Beto' if sp=='Ana' else 'Ana'
        ok(await P[o].evaluate('!(__pf.PF.c.spins)'),f'a {o} (que no la aventó) no se le cuenta')
        await until(g,'__j.R.phase==="buzz"&&__jc().pair',25000)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],40-i*4,[]]})()")
        # ---- Beto es el campeón de la temporada pasada (el de la corona) y Ana le gana el cara a cara
        await g.evaluate("(()=>{const d=new Date(),x=new Date(d.getFullYear(),d.getMonth()-1,1),m=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0'),o=__j.GD[__j.GR.cur].own;(o.m[m]=o.m[m]||{})['%s']=[4,3,0,10];o.nm['%s']=['Beto','',Date.now()];__j.grView()})()"%(uid['Beto'],uid['Beto']))
        ok(await g.evaluate("__tempChamp('%s')"%uid['Beto']),'Beto sale como campeón de la temporada (👑)')
        for n in P: await until(P[n],'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(150); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="cara"',15000)
        a0=await g.evaluate('__j.R.q.a[0][0]'); await answer(A,a0)
        await until(g,'__j.R.phase==="play"',15000)
        await until(A,'(__pf.PF.c.duel||0)===1',6000); await until(B,'(__pf.PF.c.cara||0)===1',6000)
        ok(await A.evaluate('!!(__pf.PF.ach.manoamano&&__pf.PF.ach.gigantes)'),'Ana: «Mano a mano» y «Mata gigantes» (le ganó al campeón)')
        ok(await B.evaluate('!!__pf.PF.ach.manoamano&&!__pf.PF.ach.gigantes&&!(__pf.PF.c.duel)'),'Beto: «Mano a mano», sin duelo ganado')
        ok(await A.evaluate('__pf.PF.c.duelMax')==1 and await B.evaluate('(__pf.PF.drun||0)')==0,'la racha de duelos: Ana 1, Beto 0')
        print('   Ana:',await A.evaluate('JSON.stringify(__pf.PF.c)'))
        # ---- rachas del botón: la pantalla cuenta cuántos seguidos gana cada quien en la partida (Ana ya ganó el del cara a cara)
        ok(await g.evaluate("__j.G.st.bzr&&__j.G.st.bzr.n")==1,'el botón del cara a cara ya cuenta 1 para la racha de Ana')
        for _ in range(2): await g.evaluate(res(an,be)); await g.wait_for_timeout(150)
        await until(A,'!!__pf.PF.ach.racha',6000)
        ok(await A.evaluate('__pf.PF.c.bzrun')==3,'3 botones seguidos en la partida → «En racha»')
        await g.evaluate(res(be,an)); await g.evaluate(res(an,be)); await g.wait_for_timeout(400)
        ok(await g.evaluate('__j.G.st.bzr.n')==1 and await A.evaluate('__pf.PF.c.bzrun')==3,'si gana otro, la racha empieza de nuevo (y se guarda la mejor)')
        ok(not await B.evaluate('!!__pf.PF.ach.racha'),'Beto no tiene «En racha»')
        await g.screenshot(path='lgn_tele.png')
        # ---- fotos finales (lo cuenta el celular con el resultado del botón)
        me=uid['Ana']
        fr=lambda r,a,b2,first=True:A.evaluate("__pf.pfRes({kind:'ok',r:%d,list:[%s]})"%(r,("{uid:'%s',rt:%d,team:0},{uid:'x',rt:%d,team:1}"%(me,a,b2)) if first else ("{uid:'x',rt:%d,team:1},{uid:'%s',rt:%d,team:0}"%(a,me,b2))))
        await fr(901,300,330); await fr(902,300,310,False)
        ok(not await A.evaluate('(__pf.PF.c.photo||0)'),'ganar por 30 ms o perder la foto no cuenta')
        await fr(903,300,312)
        ok(await A.evaluate('!!__pf.PF.ach.nariz'),'ganar por 12 ms → «Por una nariz»')
        for r in range(904,908): await fr(r,280,300)
        ok(await A.evaluate('__pf.PF.c.photo')==5 and await A.evaluate('!!__pf.PF.ach.jinete'),'5 fotos finales → «Jinete»')
        # ---- más duelos y giros (avisos de la pantalla)
        for _ in range(9): await pe(B,'duel','{won:true}')
        await pe(B,'duel','{won:false}')
        ok(await B.evaluate('!!__pf.PF.ach.duelista&&!__pf.PF.ach.muralla'),'Beto: «Duelista»; 9 seguidos y uno perdido no es «Muralla»')
        for _ in range(10): await pe(B,'duel','{won:true}')
        ok(await B.evaluate('!!__pf.PF.ach.muralla&&__pf.PF.c.duelMax===10'),'10 Cara a cara seguidos → «Muralla»')
        for _ in range(25): await pe(B,'spin')
        ok(await B.evaluate('!!__pf.PF.ach.ruletero'),'25 giros → «Ruletero»')
        await pe(B,'bzrun','{n:5}')
        ok(await B.evaluate('!!__pf.PF.ach.imparable&&!!__pf.PF.ach.racha'),'5 botones seguidos → «Imparable» (y «En racha»)')
        # ---- vestidor: fondo «Línea de meta» y caballo «Pinto» (Ana) / con candado (Beto)
        for pg in (A,B):
            await pg.evaluate("document.querySelector('#unl').hidden=true;document.querySelector('#ask').hidden=true"); await pg.wait_for_timeout(200)
            await pg.evaluate("document.querySelector('#v-home [data-prof]').click()"); await pg.wait_for_timeout(300); await pg.click('[data-ptab=v]'); await pg.wait_for_timeout(200)
        ok(await A.evaluate('!!document.querySelector("#profeq [data-g=fo][data-v=fo_meta]")'),'Ana ya puede ponerse el fondo «Línea de meta»')
        await A.evaluate("document.querySelector('#vslots [data-vcat=fo]').click()"); await A.click('#profeq [data-g=fo][data-v=fo_meta]'); await A.wait_for_timeout(300)
        org=await A.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent).join(" | ")')
        ok('Fondo del logro «Por una nariz»' in org,'el fondo dice de qué logro sale: '+org[:120])
        ok(await A.evaluate("__pf.PF.eq.fo==='fo_meta'&&document.querySelector('#profav').innerHTML.includes('fg-meta')"),'el animalito ya trae el fondo puesto')
        await A.evaluate("document.querySelector('#vslots [data-vcat=h]').click()"); await A.click('#profeq [data-g=h][data-v=pinto]'); await A.wait_for_timeout(300)
        org=await A.evaluate('[...document.querySelectorAll("#profeq .prof-org")].map(e=>e.textContent).join(" | ")')
        ok(await A.evaluate("__pf.PF.eq.h==='pinto'") and 'Caballo del logro «Jinete»' in org,'caballo «Pinto» puesto y dice de qué logro sale')
        await A.evaluate("document.querySelector('#vslots [data-vcat=fo]').click()"); await A.evaluate('document.querySelector("#profeq [data-cat=fo]").scrollIntoView()'); await A.wait_for_timeout(200); await A.screenshot(path='lgn_vestidor.png')
        lk=await B.evaluate('(()=>{const e=[...document.querySelectorAll("#profeq [data-cat=fo] .prof-chip.lk")].find(x=>x.textContent.includes("Línea de meta"));return e?e.dataset.lk:""})()')
        ok('Por una nariz' in lk,'a Beto le sale con candado y dice cómo sacarlo: '+lk[:90])
        ok(await B.evaluate('!!document.querySelector("#profeq [data-g=a][data-v=lg_imparable]")&&!!document.querySelector("#profeq [data-g=a][data-v=lg_muralla]")'),'Beto ya tiene las auras propias de «Imparable» y «Muralla»')
        await B.evaluate("document.querySelector('#vslots [data-vcat=a]').click()"); await B.click('#profeq [data-g=a][data-v=lg_muralla]'); await B.wait_for_timeout(300)
        ok(await B.evaluate("document.querySelector('#profav').className.includes('aul-muralla')"),'el aura de «Muralla» se ve en el perfil')
        await B.evaluate("document.querySelector('#vslots [data-vcat=w]').click()"); await B.click('#profeq [data-g=w][data-v=lgimparable]'); await B.wait_for_timeout(900)
        await B.click('[data-ptab=l]'); await B.wait_for_timeout(200)
        n=await B.text_content('#lgsumt'); ok(n.endswith('de 68 logros'),'la lista de logros dice: '+n)
        await B.screenshot(path='lgn_logros.png')
        # ---- quien juega desde la pantalla con su perfil también los cuenta
        await g.evaluate("localStorage.setItem('bt-prof',JSON.stringify({c:{},ach:{}}))")
        await g.evaluate("__mePe('spin',{},{});__mePe('duel',{won:true,giant:true},{});__mePe('bzrun',{n:3},{})")
        ok(await g.evaluate("(()=>{const p=__j.meLoad();return p.c.spins===1&&p.c.duel===1&&p.c.giant===1&&p.c.bzrun===3&&!!p.ach.giro&&!!p.ach.gigantes&&!!p.ach.racha})()"),'en la pantalla: giro, duelo contra el campeón y racha cuentan')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
