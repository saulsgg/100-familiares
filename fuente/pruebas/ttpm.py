import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Premios de temporada por mes y sus momentos en la tele (entrega 3, parte técnica):
# - cada mes tiene su set (TPSETS); a quien ya ganó un mes se le completa solo si al set se le agrega algo (tpFix).
# - los momentos (robo grande y ganar sin que les roben) solo salen a quien trae puesto el set del 1er lugar, una vez
#   por partida cada uno, y el final espera al de ganar.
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
PROF={'Ana':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'tp':{'2026-11':3},'eq':{}},
      'Beto':{'wel':1,'coin':0,'c':{},'ach':{},'own':{'au:au_kaiju':1},'tp':{'2026-11':1},'eq':{'a':'au_kaiju'}}}
FX="""window.__tpc=[];__j.tpm.fx={lava:{steal:o=>{__tpc.push(['steal',o.p.name,o.t,o.pts])},win:o=>{__tpc.push(['win',o.p.name,o.t,performance.now()]);return new Promise(r=>setTimeout(r,1500))}}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('j-robo',JSON.stringify([0,0,0,0,0,0,0,0,0,0]))")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        # ---- los sets por mes
        r=json.loads(await g.evaluate("""JSON.stringify([tpSetOf('2026-10').n,tpSetOf('2026-11').n,tpSetOf('2027-06').n,tpWhere('wr:kaiju'),tpTxt('au:au_kaiju'),tpTxt('bu:bu_kaiju')])"""))
        print('  ',r[3],'|',r[4],'|',r[5])
        ok(r[0]==r[1]==r[2]=='Kaiju volcán','cada mes encuentra su set (antes del primero, el primero; después del último, el último)')
        ok(r[3]=={'n':'Kaiju volcán','m':'2026-11','pl':[1,2]},'cada pieza sabe de qué set y lugares sale')
        ok('noviembre 2026' in r[4] and 'solo para el 1er lugar' in r[4] and '1° y 3° lugar' in r[5],'y el vestidor dice de qué mes y qué lugar')
        r=json.loads(await g.evaluate("""(()=>{const p={tp:{'2026-11':2},own:{}};const a=tpFix(p),b=tpFix(p);__j.tpm.sets['2026-11'][2].push('bu:bu_x');const c=tpFix(p);__j.tpm.sets['2026-11'][2].pop();return JSON.stringify([a,b,c,Object.keys(p.own).sort()])})()"""))
        ok(r[:3]==[1,0,1] and r[3]==['bu:bu_x','wr:kaiju'],'si al set de un mes se le agrega una pieza, a quien ya lo ganó se le da sola (y una sola vez): %s'%r)
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        ok(await P['Ana'].evaluate("!!__pf.PF.own['bu:bu_kaiju']&&!!JSON.parse(localStorage.getItem('bt-prof')).own['bu:bu_kaiju']"),'el celular completa el set de quien ya ganó un mes al abrir (Ana, 3er lugar: la burbuja)')
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        U={n:await P[n].evaluate('__bt.P.uid') for n in P}
        w=await g.evaluate('(x=>x&&[x.p.name,x.S.fx])(__j.tpm.who(1))'); n0=await g.evaluate('__j.tpm.who(0)')
        ok(w==['Beto','lava'] and n0 is None,'la tele sabe quién trae puesto el set del 1er lugar (Beto, con el aura del kaiju) y quién no')
        await g.evaluate(FX)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[70,10,8,5,3,2,1,1][i],[]]})()")
        m=await g.evaluate('__j.R.m||1')
        await until(P['Ana'],OPEN,20000); await P['Ana'].click('#aski'); await P['Ana'].keyboard.type('Perro',delay=30); await P['Ana'].keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000); await g.wait_for_timeout(800)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000); await g.wait_for_timeout(400); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',12000)
        await until(P['Beto'],OPEN,20000); await P['Beto'].click('#aski'); await P['Beto'].keyboard.type('Tortuga',delay=30); await P['Beto'].keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(500)
        c=json.loads(await g.evaluate('JSON.stringify(__tpc)')); rob=await g.evaluate('__j.G.st.rob')
        print('   robo:',await g.evaluate('JSON.stringify(__j.R.bigSteal)'),'momentos',c,'robos en contra',rob)
        ok(c==[['steal','Beto',1,75*m]],'robo grande del equipo de Beto: sale su momento del kaiju, con los puntos (%s)'%(75*m))
        ok(rob==[1,0],'se cuenta a quién le robaron')
        await g.evaluate('window.__onBigSteal({t:1,pts:500,uid:%s})'%json.dumps(U['Beto']))
        ok(len(await g.evaluate('__tpc'))==1,'como mucho una vez por partida')
        await g.wait_for_timeout(2100); await g.click('#ctl [data-a=end]')
        await until(g,'__tpc.length===2',8000); t0=await g.evaluate('performance.now()')
        c=json.loads(await g.evaluate('JSON.stringify(__tpc)'))
        ok(c[1][:3]==['win','Beto',1],'ganaron sin que les robaran: sale su momento al ganar')
        h=await g.evaluate('document.querySelector("#fin").hidden')
        await until(g,'!document.querySelector("#fin").hidden',8000); t1=await g.evaluate('performance.now()')
        ok(h and t1-c[1][3]>=1400,'el final espera a que termine (%d ms)'%(t1-c[1][3]))
        r=await g.evaluate("""(()=>{const G=__j.G,o=[G.sc.slice(),G.st.rob.slice()];const a=[];G.sc=[100,0];G.st.rob=[1,0];a.push(__j.tpm.clean());G.st.rob=[0,1];a.push(__j.tpm.clean());G.sc=[50,50];a.push(__j.tpm.clean());G.sc=o[0];G.st.rob=o[1];return a})()""")
        ok(r==[-1,0,-1],'si al que ganó le robaron, o hay empate, no hay momento de ganar: %s'%r)
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
