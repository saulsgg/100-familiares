import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Poderes (dic 2026; reemplazan a los «momentos de temporada»):
# - categoría «Poder» del vestidor: un poder por momento (robo grande, MVP, ganar sin que les roben, tablero perfecto,
#   remontada); lo bloqueado dice de dónde sale. Al 1.° de noviembre se le dan los 3 de Lava y se le ponen solos.
# - en la tele: cuándo pasa cada momento; máximo 2 por partida (1 durante el juego y 1 al final); al final, el más raro
#   (si empatan, MVP > remontada > ganar sin robos); el MVP sale dentro del final nuevo y los demás antes del final, que
#   los espera.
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
PROF={'Ana':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{}},
      'Beto':{'wel':1,'coin':0,'c':{},'ach':{},'own':{'au:au_kaiju':1},'tp':{'2026-11':1},'eq':{'a':'au_kaiju'}}}
# efectos de mentira: anotan quién, qué y cuándo; los del final tardan 1.5 s
FX="""window.__pwc=[];(()=>{const rec=m=>o=>{__pwc.push([m,o.p.name,o.t,o.pts||0,performance.now(),!!(o.el&&o.el.closest&&o.el.closest('#shw'))]);return m==='st'||m==='pf'||m==='br'||m==='pn'?null:new Promise(r=>setTimeout(r,1500))};
  const P={};['st','mv','cl','pf','rm','br','pn'].forEach(m=>P[m]=rec(m));__j.pow.fx={lava:P,tst:P};
  const W=__j.pow.pwr;W.t_pf={id:'t_pf',m:'pf',fx:'tst',r:2};W.t_rm={id:'t_rm',m:'rm',fx:'tst',r:3}})()"""
LIST="(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[95,8,6,5,3,2,1,1][i],[]]})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('j-robo2',JSON.stringify([0,0,0,0,0,0,0,0,0,0]))")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        # ---- los datos
        r=json.loads(await g.evaluate("""JSON.stringify([pwClean({st:'lava_st',mv:'lava_st',cl:'zzz',pf:5}),eqClean({pw:{mv:'lava_mv'}}).pw,tpTxt('pw:lava_mv'),
          (()=>{const p={tp:{'2026-11':1},own:{},eq:{}};tpFix(p);return [Object.keys(p.own).filter(k=>k.startsWith('pw:')).sort(),p.eq.pw]})(),
          (()=>{const p={tp:{'2026-11':1},own:{},eq:{pw:{cl:'lava_cl'}}};p.eq.pw.st=undefined;tpFix(p);return p.eq.pw})(),
          (()=>{const p={tp:{'2026-11':2},own:{},eq:{}};tpFix(p);return Object.keys(p.own).filter(k=>k.startsWith('pw:'))})()])"""))
        ok(r[0]=={'st':'lava_st'} and r[1]=={'mv':'lava_mv'},'solo se guarda un poder que existe y en su momento: %s %s'%(r[0],r[1]))
        ok('noviembre 2026' in r[2] and '1er lugar' in r[2],'cada poder dice de dónde sale: '+r[2])
        ok(r[3][0]==['pw:lava_cl','pw:lava_mv','pw:lava_st'] and r[3][1]=={'st':'lava_st','mv':'lava_mv','cl':'lava_cl'},'al 1.° de noviembre se le dan los 3 poderes de Lava y se le ponen solos')
        ok(r[5]==[],'al 2.° no')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']
        ok(await B.evaluate("JSON.stringify(__pf.PF.eq.pw)")=='{"st":"lava_st","mv":"lava_mv","cl":"lava_cl"}','el celular de Beto (1.° de noviembre) ya trae sus poderes puestos')
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        U={n:await P[n].evaluate('__bt.P.uid') for n in P}
        tvpw=lambda n:g.evaluate('JSON.stringify((__j.NH.P.get(%s).eq||{}).pw||{})'%json.dumps(U[n]))
        ok(await tvpw('Beto')=='{"st":"lava_st","mv":"lava_mv","cl":"lava_cl"}','y le llegan a la tele')
        # ---- el vestidor
        async def vest(pg):
            await pg.evaluate("document.querySelector('#v-home [data-prof]').click()"); await pg.wait_for_timeout(400); await pg.click('[data-ptab=v]'); await pg.wait_for_timeout(300)
            sl=await pg.text_content('#vslots [data-vcat=pw]')
            await pg.click('#vslots [data-vcat=pw]'); await pg.wait_for_timeout(300); return sl
        sl=await vest(B)
        ok('Poder' in sl and 'Robo grande' in sl and 'MVP' in sl,'la casilla «Poder» dice lo que trae puesto: '+' '.join(sl.split()))
        r=json.loads(await B.evaluate("""JSON.stringify([document.querySelectorAll('#profeq [data-cat=pw] .pw-m').length,[...document.querySelectorAll('#profeq [data-cat=pw] .pw-op.on')].map(b=>b.dataset.pw+':'+b.dataset.pv),
          document.querySelectorAll('#profeq [data-cat=pw] .pw-none').length,[...document.querySelectorAll('#profeq [data-cat=pw] .pw-d')].map(e=>e.textContent),document.querySelector('#profeq [data-cat=pw] .prof-org').textContent])"""))
        ok(r[0]==7 and r[1]==['st:lava_st','mv:lava_mv','cl:lava_cl','pf:','rm:','br:','pn:'],'una casilla por momento, con lo que trae puesto: %s'%r[1])
        ok(r[2]==4,'tablero perfecto, remontada, rompe ruletas y por una nariz dicen que todavía no hay poderes')
        ok(all(len(x)>10 for x in r[3]) and 'derriten' in r[4] and 'noviembre' in r[4],'cada momento dice cuándo sale y cada poder qué hace y de dónde sale: '+r[4][:90])
        await B.click('#profeq [data-cat=pw] [data-pw=cl][data-pv=""]'); await B.wait_for_timeout(300)
        ok(await B.evaluate("JSON.stringify(__pf.PF.eq.pw)")=='{"st":"lava_st","mv":"lava_mv"}','se puede quitar uno («Ninguno»)')
        await until(g,'!(__j.NH.P.get(%s).eq.pw||{}).cl'%json.dumps(U['Beto']),6000); ok(True,'y la tele se entera')
        await B.click('#profeq [data-cat=pw] [data-pw=cl][data-pv=lava_cl]'); await B.wait_for_timeout(300)
        await until(g,'(__j.NH.P.get(%s).eq.pw||{}).cl==="lava_cl"'%json.dumps(U['Beto']),6000); ok(True,'y volver a ponerlo')
        sl=await vest(A)
        ok('Efectos en la tele' in sl,'sin poderes, la casilla explica qué son')
        n=await A.evaluate("document.querySelectorAll('#profeq [data-cat=pw] .pw-lk').length")
        # (desde el vestidor 2 de dic 2026, tocar algo con candado abre el probador, que dice qué hace y de dónde sale)
        await A.click('#profeq [data-cat=pw] .pw-lk'); await A.wait_for_timeout(400)
        ts=await A.evaluate('(document.querySelector("#vtry")||document.querySelector("#toast")||{}).textContent||""')
        ok(n==7 and 'noviembre 2026' in ts,'lo que no tiene sale con candado (los 3 de Lava, el de «Papupistan», el de «Caprini» y los 2 de «Holograma») y al tocarlo dice de dónde sale (%d): %s'%(n,ts[:80]))
        await A.evaluate("(()=>{const s=document.querySelector('#vtry');if(s)s.remove()})()")
        lk=await A.evaluate("(document.querySelector('#profeq [data-cat=pw] .pw-lk[data-pwid=papu_st]')||{}).textContent||''")
        ok('Papupistan' in lk and 'Regalo especial' in lk,'el de «Papupistan» dice que es regalo especial del set: '+lk[:90])
        if await A.evaluate('!!document.querySelector("#vtry")'): await A.click('#vtry [data-vtx]')
        for pg in P.values(): await pg.click('#profx')
        await g.wait_for_timeout(800)
        # ---- partida 1: tablero perfecto de Ana (sale el suyo), luego el robo grande de Beto ya no sale (1 por partida);
        #      al final ganan los de Beto: MVP (más raro) en vez de ganar sin robos o la remontada
        await g.evaluate(FX)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=1')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate(LIST); nA=await g.evaluate('__j.R.n')
        await g.evaluate("(()=>{const p=__j.NH.P.get(%s);p.eq=Object.assign({},p.eq,{pw:{pf:'t_pf'}});const q=__j.NH.P.get(%s);q.eq.pw=Object.assign({},q.eq.pw,{rm:'t_rm'})})()"%(json.dumps(U['Ana']),json.dumps(U['Beto'])))
        L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón']
        for i in range(nA):
            await until(A,OPEN,20000); await A.click('#aski'); await A.keyboard.type(L[i],delay=20); await A.keyboard.press('Enter')
            await until(g,'__j.R.rev[%d]'%i,12000); await g.wait_for_timeout(300)
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(500)
        c=json.loads(await g.evaluate('JSON.stringify(__pwc)'))
        ok([x[:3] for x in c]==[['pf','Ana',0]],'tablero perfecto (todas sin ✕): sale el poder de Ana (%s)'%[x[:3] for x in c])
        await g.evaluate('__j.G.sc=[150,0]'); await g.wait_for_timeout(2200); await g.click('#ctl [data-a=next]')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        ok(await g.evaluate('__j.G.st.dfx[1]')>=100,'se anota por cuánto iba perdiendo cada equipo al empezar la ronda: %s'%await g.evaluate('JSON.stringify(__j.G.st.dfx)'))
        await g.evaluate(LIST); await g.evaluate('__j.G.sc=[10,0]')
        await until(A,OPEN,20000); await A.click('#aski'); await A.keyboard.type('Perro',delay=20); await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000); await g.wait_for_timeout(800)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000); await g.wait_for_timeout(400); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',12000)
        await until(B,OPEN,20000); await B.click('#aski'); await B.keyboard.type('Tortuga',delay=20); await B.keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(500)
        bs=await g.evaluate('JSON.stringify(__j.R.bigSteal)'); c=json.loads(await g.evaluate('JSON.stringify(__pwc)'))
        ok(bs!='null' and len(c)==1,'hubo robo grande (%s) pero ya salió uno durante el juego: el de Beto no sale'%bs)
        ok(await g.evaluate('JSON.stringify(__j.G.st.rob)')=='[1,0]','se cuenta a quién le robaron')
        await g.wait_for_timeout(2200); await g.evaluate("localStorage.setItem('j-e2','1')"); await g.click('#ctl [data-a=end]')
        await until(g,'__pwc.length===2',20000); c=json.loads(await g.evaluate('JSON.stringify(__pwc)'))
        ok(c[1][:3]==['mv','Beto',1] and c[1][5],'al final: el MVP de Beto (el más raro, empata con «ganar sin robos» y le gana a la remontada), sobre su tarjeta del final')
        await until(g,'!document.querySelector("#fin").hidden',30000); await g.wait_for_timeout(1500)
        ok(len(await g.evaluate('__pwc'))==2,'y nada más: uno durante el juego y uno al final')
        # ---- quién gana al final (sin jugar)
        r=await g.evaluate("""(()=>{const G=__j.G,o=[G.sc.slice(),G.st.rob.slice(),(G.st.dfx||[]).slice(),G.st.pw.end],S=__j.pow.st(),a=[],B=[...__j.NH.P.values()].find(p=>p.name==='Beto'),mvp={uid:B.uid};
          const pk=m=>{S.end=0;const k=__j.pow.pick(m);return k?k.m:null};
          G.sc=[0,300];G.st.rob=[0,0];G.st.dfx=[0,150];a.push(pk(mvp));a.push(pk(null));
          B.eq.pw={cl:'lava_cl',rm:'t_rm'};a.push(pk(null));B.eq.pw={rm:'t_rm'};a.push(pk(null));
          G.st.dfx=[0,60];a.push(pk(null));B.eq.pw={st:'lava_st',mv:'lava_mv',cl:'lava_cl',rm:'t_rm'};G.st.rob=[0,1];a.push(pk(null));
          G.sc=[300,0];a.push(pk(null));G.sc=[50,50];a.push(pk(null));S.end=1;G.sc=[0,300];G.st.rob=[0,0];a.push(__j.pow.pick(mvp));
          G.sc=o[0];G.st.rob=o[1];G.st.dfx=o[2];S.end=o[3];return a})()""")
        ok(r==['mv','cl','cl','rm',None,None,None,None,None],'el más raro (MVP > remontada > ganar sin robos si empatan); sin robos ni remontada no hay; si ganó el otro equipo o hay empate, nada; ya salió uno, nada: %s'%r)
        # ---- partida 2: robo grande de Beto (ahora sí sale, con los puntos) y ganan sin que les roben: sale antes del final, que lo espera
        await g.evaluate("localStorage.setItem('j-e2','0')"); await g.evaluate(FX)
        await g.click('#finagain'); await g.wait_for_timeout(500); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await q.evaluate("(()=>{const f=document.querySelector('#finph');if(f)f.hidden=true})()"); await until(q,'__bt.P.phase==="go"',25000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        ok(await g.evaluate('JSON.stringify(__j.G.st.pw||null)') in ('null','{"mid":0,"end":0,"L":[]}'),'cada partida empieza sin poderes usados')
        await g.evaluate(LIST); m=await g.evaluate('__j.R.m||1')
        await until(A,OPEN,20000); await A.click('#aski'); await A.keyboard.type('Perro',delay=20); await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000); await g.wait_for_timeout(800)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000); await g.wait_for_timeout(400); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',12000); await g.evaluate('__j.G.sc=[10,0]')   # robo grande = iban perdiendo
        await until(B,OPEN,20000); await B.click('#aski'); await B.keyboard.type('Tortuga',delay=20); await B.keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(500)
        c=json.loads(await g.evaluate('JSON.stringify(__pwc)'))
        ok([x[:4] for x in c]==[['st','Beto',1,100*m]],'robo grande: sale el poder de Beto, con los puntos (%s)'%[x[:4] for x in c])
        await g.evaluate('window.__onBigSteal({t:1,pts:500,uid:%s})'%json.dumps(U['Beto']))
        ok(len(await g.evaluate('__pwc'))==1,'como mucho uno durante el juego')
        await g.wait_for_timeout(2200); await g.click('#ctl [data-a=end]')
        await until(g,'__pwc.length===2',8000); c=json.loads(await g.evaluate('JSON.stringify(__pwc)'))
        ok(c[1][:3]==['cl','Beto',1],'ganaron sin que les robaran (sin final nuevo, no hay MVP): sale «ganar sin robos»')
        h=await g.evaluate('document.querySelector("#fin").hidden')
        await until(g,'!document.querySelector("#fin").hidden',8000); t1=await g.evaluate('performance.now()')
        ok(h and t1-c[1][4]>=1400,'el final espera a que termine (%d ms)'%(t1-c[1][4]))
        # ---- rompe ruletas y por una nariz (dic 2026): los dos son «durante el juego», sale el primero
        r=await g.evaluate("""(async()=>{const W=__j.pow.pwr,S=__j.pow.st(),R=__j.R,A=[...__j.NH.P.values()].find(p=>p.name==='Ana'),B=[...__j.NH.P.values()].find(p=>p.name==='Beto'),o=[];
          W.t_br={id:'t_br',m:'br',fx:'tst',r:3};W.t_pn={id:'t_pn',m:'pn',fx:'tst',r:3};A.eq=Object.assign({},A.eq,{pw:{br:'t_br',pn:'t_pn'}});B.eq=Object.assign({},B.eq,{pw:{pn:'t_pn'}});
          const n0=__pwc.length,w=ms=>new Promise(r=>setTimeout(r,ms));S.mid=0;
          R.brkBy=B.uid;__j.pow.ws(2);await w(800);o.push(__pwc.length-n0);              // Beto la rompió pero no trae ese poder
          S.mid=0;R.brkBy=A.uid;__j.pow.ws(4);await w(800);o.push(__pwc.slice(n0).map(x=>x[0]+':'+x[1]).join());
          R.brkBy=A.uid;__j.pow.ws(4);await w(800);o.push(__pwc.length-n0);              // ya salió uno durante el juego
          return o})()""")
        ok(r==[0,'br:Ana',1],'rompe ruletas: sale el de quien la rompió y solo si trae ese poder; después ya no sale otro: %s'%r)
        # (dic 2026) un rompe ruletas que sale JUSTO al romperse (brNow, «Mundo detenido»): en lugar de la rotura de siempre
        r=await g.evaluate("""(async()=>{const W=__j.pow.pwr,S=__j.pow.st(),R=__j.R,A=[...__j.NH.P.values()].find(p=>p.name==='Ana'),F=__j.pow.fx,w=ms=>new Promise(r=>setTimeout(r,ms)),o=[];
          F.tbn={br:()=>null,brNow:x=>{__pwc.push(['brNow',x.p.name,!!x.wheel]);return null}};W.t_bn={id:'t_bn',m:'br',fx:'tbn',r:3};A.eq=Object.assign({},A.eq,{pw:{br:'t_bn'}});
          const st=document.querySelector('#wst'),wh=document.querySelector('#wsw'),n0=__pwc.length;S.mid=0;R.brkBy=A.uid;__j.pow.bk(st,wh,{});await w(150);
          o.push(__pwc.slice(n0).map(x=>x.slice(0,3).join(':')).join(),!!st.querySelector('.wbrk'));
          R.brkBy=A.uid;__j.pow.ws(4);await w(700);o.push(__pwc.length-n0);   // y al detenerse ya no sale otra vez
          S.mid=1;__j.pow.bk(st,wh,{});await w(150);o.push(!!st.querySelector('.wbrk'));return o})()""")
        ok(r==['brNow:Ana:true',False,1,True],'rompe ruletas «justo al romperse»: sale en lugar de la rotura de siempre y no se repite al detenerse; si ya salió otro poder, rotura normal: %s'%r)
        r=await g.evaluate("""(async()=>{const S=__j.pow.st(),P=[...__j.NH.P.values()],A=P.find(p=>p.name==='Ana'),B=P.find(p=>p.name==='Beto'),n0=__pwc.length,w=ms=>new Promise(r=>setTimeout(r,ms)),o=[];
          const res=d=>({kind:'ok',win:B.team,list:[{uid:B.uid,name:'Beto',team:B.team,rt:200},{uid:A.uid,name:'Ana',team:A.team,rt:200+d}]});
          S.mid=0;__j.BZ.card=false;__j.pow.nc(res(80));__j.BZ.st='off';await w(4500);o.push(__pwc.length-n0);   // por 80 ms: no es foto final
          S.mid=0;__j.BZ.card=false;__j.pow.nc(res(12));__j.BZ.st='off';await w(4500);o.push(__pwc.slice(n0).map(x=>x[0]+':'+x[1]).join());
          return o})()""")
        ok(r==[0,'pn:Beto'],'por una nariz: solo cuando gana por menos de 25 ms, y sale al terminar la carrera: %s'%r)
        # ---- sus sonidos (dic 2026, los escogió el dueño): se bajan antes de que hagan falta y suenan desde la primera vez
        LS='Object.keys(__j.efx.files).filter(n=>n.startsWith("lava:")).sort()'
        ok(await g.evaluate(LS)==['lava:aliento','lava:carga','lava:explosion','lava:pisoton','lava:rugido'],'Lava trae sus 5 sonidos: carga, rugido, aliento, pisotón y explosión')
        st=await g.evaluate('(async()=>{const r=[];for(const n of %s){const x=await fetch(__j.efx.files[n]);r.push(x.status)}return r})()'%LS)
        ok(st==[200]*5,'y los archivos existen: %s'%st)
        await g.dispatch_event('body','pointerdown')
        await until(g,LS+'.every(n=>__j.efx.sndBuf[n]&&__j.efx.sndBuf[n].duration>0)',10000); ok(True,'se preparan junto con los demás sonidos de la tele (antes de su momento)')
        r=await g.evaluate("""(async()=>{const F=__j.fxp.lava,L=__j.efx.sndLog,el=document.querySelector('#tm1'),w=(p,ms)=>Promise.race([Promise.resolve(p),new Promise(r=>setTimeout(r,ms))]);
          L.length=0;await w(F.mv({el,t:1}),6000);const mv=L.slice();L.length=0;await w(F.cl({t:1}),4000);return [mv,L.slice()]})()""")
        ok(r[0]==['lava:carga','lava:rugido','lava:explosion'],'MVP «Corona de magma»: carga → rugido → explosión al cerrarse los anillos: %s'%r[0])
        ok(r[1][:1]==['lava:pisoton'] and 'lava:explosion' in r[1],'ganar sin robos: pisotón con el temblor: %s'%r[1])
        # ---- el paquete de Lava de verdad (que no truene): sus 3 poderes y su entrada, normales y ligeros
        r=await g.evaluate("""(async()=>{const F=__j.fxp.lava,e=[];const go=async(f,o)=>{try{await Promise.race([Promise.resolve(f(o)),new Promise(r=>setTimeout(r,6000))])}catch(x){e.push(String(x))}};
          const el=document.querySelector('#tm1');for(const lite of [false,true]){await go(F.cl,{t:1,lite});await go(F.mv,{el,t:1,lite});}
          return [e,document.querySelectorAll('.kai-l').length,typeof ENT.X.kaiju,ENT.X.kaiju&&ENT.X.kaiju.ms]})()""")
        ok(r[0]==[] and r[1]==0 and r[2]=='function' and r[3]>=3600,'los efectos de Lava corren sin errores, se limpian solos y la entrada con marco está registrada: %s'%r)
        # ---- el set «Holograma» (dic 2026): sus 13 sonidos y sus 2 poderes y su entrada corren sin errores, normales y ligeros
        H=await g.evaluate('Object.keys(__j.efx.files).filter(n=>n.startsWith("holo:")).length')
        ok(H==13,'Holograma trae sus 13 sonidos: %s'%H)
        r=await g.evaluate("""(async()=>{const F=__j.fxp.holo,e=[];const go=async(f,o)=>{try{await Promise.race([Promise.resolve(f(o)),new Promise(r=>setTimeout(r,9000))])}catch(x){e.push(String(x))}};
          const el=document.querySelector('#tm1');for(const lite of [false,true]){await go(F.st,{t:1,lite});await go(F.mv,{el,t:1,lite});}
          return [e,document.querySelectorAll('.kai-l').length,typeof ENT.X.holo,ENT.X.holo&&ENT.X.holo.ms,typeof window.__holoWr,__j.pow.pwr.holo_st.fx+__j.pow.pwr.holo_mv.fx]})()""")
        ok(r[0]==[] and r[1]==0 and r[2]=='function' and r[3]>=3600 and r[4]=='function' and r[5]=='holoholo','los efectos de Holograma corren sin errores, se limpian solos, y la entrada, las letras y los 2 poderes están registrados: %s'%r)
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
