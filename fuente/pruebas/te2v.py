import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entrega 2: presentación de equipos al empezar y final con MVP/SVP y momentos destacados (j_show.js).
# - Al tocar «¡Listo, a jugar!» sale la presentación (8 a 10 s) y la partida empieza al terminar; los celulares pueden
#   votar para saltarla. Todas las tarjetas de un equipo entran a la vez, con los 2 datos de «Mi tarjeta». Corona de
#   «Campeones vigentes» al equipo de quien ganó la partida pasada.
# - Al terminar: MVP (el mejor del que ganó) y SVP (el mejor del que perdió), luego los momentos que hubo, con los números
#   de la partida tal cual (el robo suma justo lo que dice; la respuesta lleva su lugar y sus puntos), y al final el resumen.
# - «Jugar otra vez» también la trae; el anfitrión la salta; en modo ligero no hay rayitos ni confeti.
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
PROF={'Ana':{'wel':1,'coin':0,'c':{'games':7,'hits':21},'ach':{},'own':{},'eq':{'md':'games,hits','a':2}},
      'Beto':{'wel':1,'coin':0,'c':{'games':2,'wins':1,'bz':5},'ach':{},'own':{},'eq':{}}}
REC='''window.__sh=[];window.__t0=performance.now();setInterval(()=>{const o=document.querySelector('#shw'),on=!!o&&!o.hidden,q=s=>on?o.querySelectorAll(s).length:0,tx=s=>{const e=on&&o.querySelector(s);return e?e.textContent:''};
  __sh.push({t:Math.round(performance.now()-__t0),on,cards:q('.sh-pc'),vs:q('.sh-vs'),champ:on&&o.querySelector('.sh-side.sh-R .sh-champ')?1:on&&o.querySelector('.sh-side.sh-L .sh-champ')?0:-1,go:q('.sh-go'),streak:q('.sh-streak'),
    R:!!__j.R,pl:on?[...o.querySelectorAll('.sh-pl b')].map(e=>e.textContent):[],st:on?[...o.querySelectorAll('.sh-step em')].map(e=>e.textContent):[],h3:tx('.sh-hl h3'),
    tile:tx('.sh-tile'),big:tx('.sh-big'),sc:on?[...o.querySelectorAll('.sh-sc2 b')].map(e=>e.textContent):[],lab:on?[...o.querySelectorAll('.sh-lab')].map(e=>e.textContent).join('|'):'',bub:tx('.sh-bub'),card:tx('.sh-side.sh-L .sh-pc'),
    fin:!document.querySelector('#fin').hidden,long:__j.long.on})},120)'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        gc=await b.new_context(viewport={'width':1280,'height':720}); await gc.add_init_script("localStorage.setItem('j-e2','1')")
        g=await gc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        U={n:await P[n].evaluate('__bt.P.uid') for n in P}
        await g.evaluate("localStorage.setItem('j-champ',JSON.stringify({[__j.GR.cur||'']:{u:[%s],at:Date.now()}}))"%json.dumps(U['Beto']))
        ok(await g.evaluate('__j.e2.champTeam()')==1,'(Beto ganó la partida pasada)')
        # ===== presentación =====
        await g.evaluate(REC); t0=await g.evaluate('performance.now()-__t0')
        await g.click('#lobok'); await g.wait_for_timeout(400)
        ok(await g.evaluate('__j.show.on&&!__j.R'),'al tocar «¡Listo, a jugar!» sale la presentación y la partida todavía no empieza')
        await until(P['Ana'],'!document.querySelector("#lgsk").hidden',5000)
        ok(True,'los celulares ven el botón para votar por saltarla')
        await until(g,'!__j.show.on',14000); await until(g,'!!__j.R',5000)
        R=json.loads(await g.evaluate('JSON.stringify(__sh)')); S=[x for x in R if x['t']>=t0 and x['on']]
        dur=(S[-1]['t']-S[0]['t'])/1000 if S else 0
        print('   presentación: %.1f s'%dur)
        ok(8<=dur<=11,'dura unos 8 a 10 s (con corona)')
        ok(all(not x['R'] for x in S),'mientras sale, la partida no ha empezado')
        ok(max(x['cards'] for x in S)==2 and any(x['vs'] for x in S) and any(x['go'] for x in S),'salen las tarjetas de los dos equipos, el VS y ¡A JUGAR!')
        ok(any(x['champ']==1 for x in S) and not any(x['champ']==0 for x in S),'la corona de «Campeones vigentes» va en el equipo de Beto')
        cd=[x['card'] for x in S if x['card']]; print('   tarjeta de Ana:',cd[-1] if cd else '')
        ok(cd and 'Partidas jugadas' in cd[-1] and '7' in cd[-1] and 'Respuestas atinadas' in cd[-1] and '21' in cd[-1],'la tarjeta de Ana trae sus 2 datos de «Mi tarjeta»')
        ok(any(x['streak'] for x in S),'con rayitos de luz (sin modo ligero)')
        ok(not await g.evaluate('__j.long.on'),'al terminar ya no hay nada que saltar')
        # ===== la partida: Ana atina la #1, dice una muy random y Beto se roba el tablero =====
        await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1500)
        await g.evaluate("(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[40,30,15,8,4,2,1,1][i],[]]})()")
        m=await g.evaluate('__j.R.m||1'); qq=await g.evaluate('__j.R.q.q')
        await until(P['Ana'],OPEN,20000); await P['Ana'].click('#aski'); await P['Ana'].keyboard.type('Perro',delay=30); await P['Ana'].keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000); await g.wait_for_timeout(800)
        await until(P['Ana'],OPEN,20000); await P['Ana'].click('#aski'); await P['Ana'].keyboard.type('Una trompeta',delay=30); await P['Ana'].keyboard.press('Enter')
        await until(g,'!!(__j.G.st.mo&&__j.G.st.mo.rnd)',12000)
        for k in range(2):
            await until(g,'__j.R.phase==="play"&&!document.querySelector("#say").classList.contains("grace")',12000); await g.wait_for_timeout(400); await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',12000)
        await until(P['Beto'],OPEN,20000); await P['Beto'].click('#aski'); await P['Beto'].keyboard.type('Tortuga',delay=30); await P['Beto'].keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(2600)
        t1=await g.evaluate('performance.now()-__t0'); await g.click('#ctl [data-a=end]')
        await until(g,'__j.show.on',8000)
        ok(await g.evaluate('document.querySelector("#fin").hidden'),'al terminar sale primero el final nuevo (el resumen de siempre después)')
        await until(g,'!document.querySelector("#fin").hidden',45000); await g.wait_for_timeout(400)
        ok(not await g.evaluate('__j.show.on'),'y al final el resumen de siempre (con «Jugar otra vez»)')
        R=json.loads(await g.evaluate('JSON.stringify(__sh)')); S=[x for x in R if x['t']>=t1 and x['on']]
        tot=(S[-1]['t']-S[0]['t'])/1000 if S else 0; print('   final: %.1f s'%tot)
        pl=[x['pl'] for x in S if len(x['pl'])==2]; st=[x['st'] for x in S if len(x['st'])==2]
        print('   podio:',pl[-1] if pl else None,st[-1] if st else None)
        ok(pl and pl[-1]==['Beto','Ana'] and st and st[-1]==['MVP','SVP'],'MVP: Beto (el mejor del que ganó) y SVP: Ana (la mejor del que perdió); nadie más en el podio')
        hs=[]
        for x in S:
            if x['h3'] and (not hs or hs[-1]!=x['h3']): hs.append(x['h3'])
        print('   momentos:',hs)
        ok(hs==['😂 El momento divertido','💰 El robo más grande','⚡ El más rápido en el botón','⭐ La mejor respuesta'],'los 4 momentos, en orden')
        fun=[x for x in S if x['h3'].startswith('😂')]
        ok(any('Una trompeta' in x['bub'] and qq in x['bub'] for x in fun),'el divertido: lo que dijo Ana, con la pregunta')
        rb=[x for x in S if x['h3'].startswith('💰')]; last=rb[-1] if rb else {}
        print('   robo:',json.dumps({k:last.get(k) for k in ('tile','big','sc','lab')},ensure_ascii=False))
        sc=await g.evaluate('JSON.stringify(__j.G.sc)'); sc=json.loads(sc)
        ok(last and last['tile'].replace(' ','')=='4Tortuga8','el robo muestra la respuesta del robo con su lugar (#4) y sus puntos (8), igual que en el tablero')
        ok(last and last['big']=='+%d'%((40+8)*m) and last['sc']==['0',str((40+8)*m)],'el +%d es justo lo que sube el marcador de los que robaron (0 → %d), el otro equipo no cambia'%((40+8)*m,(40+8)*m))
        ok(sc==[0,(40+8)*m],'y cuadra con el marcador final de la partida %s'%sc)
        ok(any('vuelta al marcador' in x['lab'] for x in rb),'como volteó el marcador, lo dice')
        fs=[x for x in S if x['h3'].startswith('⚡')]
        ok(any(x['big'].endswith(' s') for x in fs) and any('Le ganó a todos por' in x['lab'] for x in fs),'el más rápido: su tiempo y por cuánto le ganó a Beto')
        on=[x for x in S if x['h3'].startswith('⭐')]; lo=on[-1] if on else {}
        ok(lo and lo['tile'].replace(' ','')=='1Perro40' and '40 de cada 100' in lo['lab'] and qq in lo['lab'],'la mejor respuesta: la #1 (Perro, 40) con su pregunta y «40 de cada 100»')
        ok(20<=tot<=32,'el final completo dura lo que debe (%.1f s)'%tot)
        # ===== jugar otra vez: presentación otra vez (ahora la corona es de Beto por esta partida); el anfitrión la salta =====
        await g.click('#finagain'); await until(g,'__j.show.on',5000); await g.wait_for_timeout(6500)
        R=json.loads(await g.evaluate('JSON.stringify(__sh.slice(-20))'))
        ok(any(x['champ']==1 for x in R),'con «Jugar otra vez» también sale, y la corona es de Beto (ganó la que acaba de terminar)')
        await g.click('#lgskip'); await g.wait_for_timeout(500)
        ok(not await g.evaluate('__j.show.on') and await g.evaluate('!!__j.R'),'el anfitrión la salta y la partida empieza')
        # ===== saltar el final: el resumen sale de una vez con todo =====
        await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(800)
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(600)
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(2600)
        await g.evaluate('__j.G.sc[1]=0'); await g.click('#ctl [data-a=end]')
        await until(g,'__j.show.on',8000); await g.wait_for_timeout(1500)
        await g.click('#lgskip'); await g.wait_for_timeout(500)
        ok(not await g.evaluate('__j.show.on') and await g.evaluate('!document.querySelector("#fin").hidden'),'saltar el final: se va directo al resumen')
        ok(await g.evaluate('!document.querySelector("#meds")&&document.querySelectorAll("#fin.j-cierre #finsc span").length===2') and not await g.evaluate('__j.long.on'),'queda el cierre (quién ganó y el marcador; ya sin las medallas del final viejo) y ya sin botón de saltar')
        # ===== modo ligero =====
        await g.evaluate("document.documentElement.classList.add('lite');window.__pd=0;__j.show.presRun(()=>{window.__pd=1})"); await g.wait_for_timeout(2500)
        ok(await g.evaluate('__j.show.on&&!document.querySelectorAll("#shw .sh-streak").length&&document.querySelector("#shw").classList.contains("sh-lt")'),'modo ligero: sin rayitos de luz')
        await g.evaluate('__j.long.skip()'); await g.wait_for_timeout(300)
        ok(await g.evaluate('window.__pd===1&&!__j.show.on'),'y se puede saltar igual')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
