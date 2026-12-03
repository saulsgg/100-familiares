import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entrega 2 (parte técnica): datos para la presentación de equipos y el final.
# - El celular manda sus 2 datos de «Mi tarjeta» con su valor (si escogió uno que no tiene, van los de siempre).
# - La tele junta: puntos de cada quien (podio), el momento divertido (respuesta más random), el robo más grande (con la
#   respuesta, el marcador de antes y si lo volteó), el más rápido en el botón (y por cuánto ganó) y la mejor respuesta
#   (la #1 con más puntos). Al terminar guarda a los campeones para la corona de «Campeones vigentes».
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
PROF={'Ana':{'wel':1,'coin':0,'c':{'games':7,'hits':21},'ach':{},'own':{},'eq':{'md':'games,hits'}},
      'Beto':{'wel':1,'coin':0,'c':{'games':2,'wins':1,'bz':5},'ach':{},'own':{},'eq':{'md':'robo,podio'}}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        cl=await g.evaluate('''JSON.stringify(mdcClean([{k:'games',v:7},{k:'hack',v:'x'},{k:'games',v:'9'},{k:'hits',v:'1234567890123456789012345678'}]))''')
        ok(cl=='[{"k":"games","v":"7"},{"k":"hits","v":"123456789012345678901234"}]','la tele limpia lo que manda el celular (datos que existen, sin repetir, máx. 2, texto corto): %s'%cl)
        ok(await g.evaluate('mdcClean("x")===null&&mdcClean([{k:"nada"}])===null'),'y si no trae nada que sirva, nada')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        U={n:await P[n].evaluate('__bt.P.uid') for n in P}
        pd=json.loads(await g.evaluate('JSON.stringify(__j.e2.presData())'))
        A=pd['teams'][0]['P'][0]; B=pd['teams'][1]['P'][0]
        print('   presentación:',json.dumps(A['md'],ensure_ascii=False),json.dumps(B['md'],ensure_ascii=False))
        ok(A['n']=='Ana' and [(x['k'],x['v']) for x in A['md']]==[('games','7'),('hits','21')],'Ana: sus 2 datos con su valor (partidas jugadas 7, respuestas atinadas 21)')
        ok(A['md'][0]['n']=='Partidas jugadas' and A['md'][0]['e']=='🎮','el nombre y el emoji los pone la tele')
        ok([x['k'] for x in B['md']]==['wins','bz'] and B['md'][1]['v']=='5','Beto escogió datos de tienda que no tiene: le salen los de siempre (partidas ganadas y botones)')
        ok(pd['teams'][0]['n'] and pd['teams'][1]['P'][0]['av'] and 'ti' in A,'cada equipo trae su nombre y cada jugador su animalito, aura y título')
        ok(pd['champ']==-1,'sin partida anterior no hay campeones vigentes')
        # cambia su tarjeta desde el vestidor: la tele se entera
        await P['Ana'].evaluate("__pf.PF.c.ones=3;__pf.PF.ach.cuates=1;__pf.PF.eq.md='hits,ones';__bt.meSend()")
        await until(g,'(__j.NH.P.get(%s).md||[]).map(x=>x.k).join()==="hits,ones"'%json.dumps(U['Ana']),8000)
        ok((await g.evaluate('__j.e2.presData().teams[0].P[0].md[1].v'))=='3','si cambia su tarjeta en el vestidor, la tele se entera (veces que atinó la #1: 3)')
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[40,30,15,8,4,2,1,1][i],[]]})()")
        m=await g.evaluate('__j.R.m||1')
        # Ana atina la #1 desde su celular
        await until(P['Ana'],OPEN,20000); await P['Ana'].click('#aski'); await P['Ana'].keyboard.type('Perro',delay=30); await P['Ana'].keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000); await g.wait_for_timeout(800)
        # y luego una muy random (no se parece a nada del tablero)
        await until(P['Ana'],OPEN,20000); await P['Ana'].click('#aski'); await P['Ana'].keyboard.type('Una trompeta',delay=30); await P['Ana'].keyboard.press('Enter')
        await until(g,'!!(__j.G.st.mo&&__j.G.st.mo.rnd)',12000)
        for k in range(2):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000); await g.wait_for_timeout(400); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',12000)
        await until(P['Beto'],OPEN,20000); await P['Beto'].click('#aski'); await P['Beto'].keyboard.type('Tortuga',delay=30); await P['Beto'].keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#fin").hidden',10000); await g.wait_for_timeout(500)
        fd=json.loads(await g.evaluate('JSON.stringify(__j.e2.finData())'))
        print('   final:',json.dumps({k:fd[k] for k in ('w','sc')}),'podio',[(x['n'],x.get('r'),x['pts']) for x in fd['pod']])
        H={x['k']:x for x in fd['hl']}
        print('   momentos:',json.dumps([{k:v for k,v in x.items() if k in ('k','n','txt','pts','ms','by','flip','sc','ans')} for x in fd['hl']],ensure_ascii=False))
        ok(fd['w']==1 and fd['sc'][1]==(40+8)*m and fd['sc'][0]==0,'ganó Beto con el robo (%s puntos)'%((40+8)*m))
        ok([(x['n'],x['r']) for x in fd['pod']]==[('Beto','MVP'),('Ana','SVP')] and fd['pod'][0]['pts']==48*m and fd['pod'][1]['pts']==40*m,'MVP: Beto (el mejor del que ganó: se queda con todo lo que se robó) y SVP: Ana (la mejor del que perdió, con la #1)')
        ok(fd['pod'][0].get('why','').startswith('Se robó %d puntos'%(48*m)) and 'respuesta' in fd['pod'][1].get('why',''),'el podio dice por qué: %s / %s'%(fd['pod'][0].get('why'),fd['pod'][1].get('why')))
        st=json.loads(await g.evaluate('JSON.stringify(__j.G.st.p)'))
        ok(st[U['Ana']]['pts']==40*m,'a Ana se le cuentan sus puntos (la #1) aunque su equipo no se los quedó')
        ok([x['k'] for x in fd['hl']]==['fun','robo','fast','one'],'los 4 momentos en orden: divertido, robo, más rápido y mejor respuesta')
        f=H.get('fun',{}); ok(f.get('n')=='Ana' and f.get('uid')==U['Ana'] and f.get('txt')=='Una trompeta' and f.get('tm')==0,'el divertido: la respuesta random de Ana, con su animalito y equipo')
        r=H.get('robo',{}); ok(r.get('n')=='Beto' and r.get('pts')==(40+8)*m and (r.get('ans') or {}).get('txt')=='Tortuga' and r.get('sc')==[0,0] and r.get('flip') is True,'el robo: Beto, con la respuesta del robo, el marcador de antes y que lo volteó')
        q=H.get('fast',{}); ok(q.get('n')=='Ana' and q.get('ms',0)>0 and q.get('by') is not None and q.get('by')>0,'el más rápido: Ana, con su tiempo y por cuánto le ganó a Beto (%s ms)'%q.get('by'))
        o=H.get('one',{}); ok(o.get('n')=='Ana' and o.get('txt')=='Perro' and o.get('pts')==40,'la mejor respuesta: la #1 que atinó Ana (40 de cada 100)')
        ch=await g.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('j-champ')))")
        ok(U['Beto'] in ch and U['Ana'] not in ch,'se guardan los campeones para la siguiente presentación')
        ok(await g.evaluate('__j.e2.champTeam()')==1,'en la siguiente presentación la corona es del equipo de Beto')
        await g.evaluate("[...__j.NH.P.values()].forEach(p=>{p.team=1-p.team})")
        ok(await g.evaluate('__j.e2.champTeam()')==0,'si Beto se cambia de equipo, la corona se va con él')
        await g.evaluate("[...__j.NH.P.values()].forEach(p=>{p.team=1-p.team;p.md=null})")
        pd=json.loads(await g.evaluate('JSON.stringify(__j.e2.presData())'))
        ok(pd['teams'][0]['P'][0]['md']==[],'un celular viejo (sin datos de tarjeta) no rompe nada: sale sin datos')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
