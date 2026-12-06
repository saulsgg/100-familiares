"""v91: set «Papupistan» (el poder de cámara lenta, verde). Revisa:
- que es REGALO (dic 2026): ya no hay misiones ni compra; el creador lo regala por nombre (le llega como «setpapu» con los
  regalos) y el celular recibe todas las piezas, con el poder puesto solo; y lo mismo con «Caprini»;
- que cada pieza diga de dónde sale, el vestidor (aura, título, letras, burbuja, fondo, caballo, entrada y poder);
- en la tele: la entrada «Modo Papupistan» en la sala, el caballo con sus ecos en la carrera, las letras al contestar y el
  robo grande «Robo en cámara lenta» (sus capas, los ecos y que regrese todo a la normalidad).
FOTOS=1 guarda capturas (FOTOS_DIR)."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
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
FOTOS=os.environ.get('FOTOS');OUT=os.environ.get('FOTOS_DIR',HERE)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
LIST="(()=>{const R=__j.R,L=['Perro','Gato','Pájaro','Tortuga','Pez','Hámster','Iguana','Ratón'];for(let i=0;i<R.n;i++)R.q.a[i]=[L[i%L.length],[95,8,6,5,3,2,1,1][i],[]]})()"
SET={'bu:bu_papu':1,'ti:ti_papu':1,'fo:fo_papu':1,'hz:papu':1,'ce:ce_papu':1,'au:au_papu':1,'pw:papu_st':1,'wr:glitch':1}
EQ={'a':'au_papu','t':'ti_papu','w':'glitch','fo':'fo_papu','bu':'bu_papu','h':'papu','ce':'ce_papu','pw':{'st':'papu_st'}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        # ================= 1) el celular: el set es un regalo del creador =================
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('ev-date','2026-12-06');localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:0,nm:'Caro',comp:{r1:1},c:{games:10,hits:40,bz:9,ones:5,wins:4,steals:2},ach:{},own:{},eq:{}}));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}")
        q=await c.new_page();q.on('pageerror',lambda e:errs.append('Caro '+str(e)))
        await q.goto('http://127.0.0.1:8790/index.html');await until(q,'window.__dia&&window.__bt',10000);await q.wait_for_timeout(1200)
        ok(await q.evaluate("Object.keys(SETCH).length")==0,'ya no hay cadena de misiones')
        await q.evaluate("__dia.open()");await q.wait_for_timeout(400)
        ok(await q.evaluate("!document.querySelector('#dia .dia-ch')"),'en «Hoy» ya no sale la tarjeta de misiones de Papupistan')
        r=await q.evaluate("setGItems('papu')")
        ok(len(r)==8 and 'pw:papu_st' in r and 'wr:glitch' in r and 'au:au_papu' in r,'el set tiene sus 8 piezas (con el poder y las letras): %s'%r)
        r=await q.evaluate("(()=>{const c0=__bt.PF.coin;__bt.regGive([{id:'g1',f:0,a:['setpapu'],t:1}]);return[__bt.PF.coin-c0,setGItems('papu').every(k=>__bt.PF.own[k]),(__bt.PF.eq.pw||{}).st||'']})()")
        await q.wait_for_timeout(600);r.append(await q.evaluate("!!document.querySelector('#gbox')"))
        ok(r==[0,True,'papu_st',True],'al llegar el regalo «setpapu»: todas las piezas, sin fichas, el poder puesto solo y la caja de regalo: %s'%r)
        r=await q.evaluate("(()=>{const n=Object.keys(__bt.PF.own).length;__bt.regGive([{id:'g1',f:0,a:['setpapu'],t:1}]);return Object.keys(__bt.PF.own).length-n})()")
        ok(r==0,'el mismo regalo no se cobra dos veces')
        r=await q.evaluate("(()=>{__bt.regGive([{id:'g2',f:0,a:['setcapri','setnada'],t:1}]);return[setGItems('capri').length,setGItems('capri').every(k=>__bt.PF.own[k]),!!__bt.PF.own['pw:capri_st'],(__bt.PF.eq.pw||{}).st||'']})()")
        ok(r[0]>=8 and r[1] and r[2] and r[3]=='papu_st','y «setcapri» da el set «Caprini» con su poder de robo «Reinicio» (no le quita el que ya traía puesto en esa casilla): %s'%r)
        # de dónde sale cada pieza
        r=await q.evaluate("[cosOrigin('a','au_papu',{}),cosOrigin('t','ti_papu',{}),cosOrigin('h','papu',{}),setTxt('pw:papu_st'),cosOrigin('a','au_capri',{})]")
        ok(all('Regalo especial' in x for x in r) and 'Papupistan' in r[0] and 'Caprini' in r[4] and not any('Misión' in x or '1500' in x for x in r),'cada pieza dice que es regalo especial (sin misiones ni compra): %s'%r)
        # el panel del creador trae «Regalar set»
        ok(await q.evaluate("!!document.querySelector('#csetf #csets option[value=papu]')&&!!document.querySelector('#csetf #csets option[value=capri]')"),'en el panel del creador está «Regalar set» con los dos sets')
        ok(await q.evaluate("titCls('ti_papu').includes('tit-papu')"),'el título trae su efecto (tit-papu)')
        ok(await q.evaluate("shopIt('wr','glitch').n")=='Letras Papupistan','las letras se llaman «Letras Papupistan»')
        await c.close()
        # ================= 2) la tele con Ana y Beto (Beto con todo el set puesto) =================
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('j-robo2',JSON.stringify([0,0,0,0,0,0,0,0,0,0]));localStorage.setItem('lite','off')")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);await g.evaluate('__j.CFG.flash=0');link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-cfg[data-k="secs"] [data-v="30"]');await g.click('.j-cfg[data-k="rounds"] [data-v="3"]');await g.click('.j-tabs [data-tab="eq"]')
        await g.wait_for_timeout(2600)   # la tele lista para las entradas
        await g.evaluate("""(()=>{window.__ent2=[];const f=ENT.fx;ENT.fx=function(id,el,o){const r=f.apply(this,arguments);__ent2.push([id,!!(o&&o.lite)]);setTimeout(()=>__ent2.push(['L',!!document.querySelector('.kai-ent'),document.querySelectorAll('.kai-ent > *').length]),900);return r}})()""")
        PROF={'Ana':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{}},'Beto':{'wel':1,'coin':0,'comp':{'r1':1},'c':{'games':5},'ach':{},'own':SET,'eq':EQ}}
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True);pg=await cc.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link);await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P[n]=pg
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000)
        UB=await B.evaluate('__bt.P.uid')
        e=json.loads(await g.evaluate('JSON.stringify(__j.NH.P.get(%s).eq)'%json.dumps(UB)))
        ok(e.get('a')=='au_papu' and e.get('h')=='papu' and e.get('ce')=='ce_papu' and e.get('w')=='glitch' and (e.get('pw') or {}).get('st')=='papu_st','a la tele le llega todo lo que trae Beto: %s'%e)
        # el vestidor de Beto
        await B.evaluate("document.querySelector('#v-home [data-prof]').click()");await B.wait_for_timeout(400);await B.click('[data-ptab=v]');await B.wait_for_timeout(300)
        ok(await B.evaluate("!!document.querySelector('#vsav.aus-papu.auv')"),'en el vestidor su animalito trae el aura «Implante de neón»')
        await B.click('#vslots [data-vcat=a]');await B.wait_for_timeout(300)
        ok(await B.evaluate("!!document.querySelector('#profeq [data-cat=a] [data-g=a][data-v=au_papu]')"),'y sale entre sus auras')
        if FOTOS: await B.screenshot(path=os.path.join(OUT,'papu_vestidor.png'))
        await B.evaluate("document.querySelector('#prof').hidden=true")
        # la entrada en la sala (mítica: con su capa de efectos) y que se anote ya vista
        await until(g,"__ent2.some(x=>x[0]==='L')",15000)
        E2=json.loads(await g.evaluate('JSON.stringify(__ent2)'));sawL=any(x[0]=='ce_papu' and not x[1] for x in E2) and any(x[0]=='L' and x[1] and x[2]>=10 for x in E2)
        print('   (entradas: %s)'%E2)
        await until(g,"(JSON.parse(localStorage.getItem('j-entd')||'{}').u||[]).some(x=>x.indexOf('|ce_papu')>0)",12000)
        ok(sawL,'la entrada «Modo Papupistan» sale con su capa de efectos y se anota ya vista')
        await g.wait_for_timeout(600)
        ok(await g.evaluate("!document.querySelector('.kai-ent')&&[...document.querySelectorAll('#lteams li')].every(l=>!l.style.transform||l.getAnimations&&!l.getAnimations().length)"),'al terminar no queda nada encima y la fila regresa a su lugar')
        ok(await g.evaluate("[...document.querySelectorAll('#lteams li')].some(l=>l.textContent.includes('Beto')&&l.querySelector('.aus-papu'))"),'en la sala Beto trae su aura')
        # modo ligero: solo el brillo
        await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Beto"));ENT.fx("ce_papu",li,{lite:true,p:{n:"Beto"}})})()');await g.wait_for_timeout(3000)
        ok(await g.evaluate("!document.querySelector('.kai-ent')"),'en modo ligero también termina limpio')
        # ---- a jugar: la carrera (caballo con ecos), las letras y el robo grande
        await g.evaluate("document.querySelector('#lobok').click()");await g.evaluate('__j.G.ri=2')
        for pg in P.values(): await until(pg,'__bt.P.phase==="go"',25000)
        await hit(A);await B.wait_for_timeout(200);await hit(B)
        await until(g,"!!document.querySelector('.hr .hr-pe')",8000)
        ok(await g.evaluate("document.querySelectorAll('.hr .hr-pe').length")==8,'en la carrera el «Corcel cromado» deja 8 ecos (cada uno en otro paso del galope)')
        ok(await g.evaluate("(()=>{const l=[...document.querySelectorAll('.hr-lane')].find(x=>x.querySelector('.hr-pe'));return !!l&&!l.classList.contains('au')})()"),'y sin la estela del aura (lleva sus ecos)')
        if FOTOS: await g.wait_for_timeout(500);await g.screenshot(path=os.path.join(OUT,'papu_carrera.png'))
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',15000);await g.wait_for_timeout(1500);await g.evaluate(LIST)
        # el poder: se anota cuándo sale y qué hay en pantalla a media cámara lenta
        await g.evaluate("""(()=>{const P=__j.fxp.papu,o=P.st;window.__pst=[];P.st=x=>{__pst.push([x.p&&x.p.name,x.t,x.pts]);
          setTimeout(()=>{const g=document.querySelector('#game');__pst.push({lay:!!document.querySelector('.pw-papu'),gh:document.querySelectorAll('.pw-papu > *').length,flt:getComputedStyle(g).filter})},1500);return o(x)}})()""")
        await until(A,OPEN,20000);await A.click('#aski');await A.keyboard.type('Perro',delay=20);await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',12000);await g.wait_for_timeout(800)
        for k in range(3):
            await until(g,'__j.R.phase==="play"&&!__j.R.grace&&!document.querySelector("#say").classList.contains("grace")',12000);await g.wait_for_timeout(400);await g.click('#ctl [data-a="x"]');await g.wait_for_timeout(1200)
        await until(g,'__j.R.phase==="steal"',12000);await g.evaluate('__j.G.sc=[10,0]')
        await until(B,OPEN,20000);await B.click('#aski');await B.keyboard.type('Tortuga',delay=30)
        await B.keyboard.press('Enter')
        # las letras de Beto en la tele: el poder hecho letras (capa verde con rayitas y ecos de cada letra)
        await until(g,"!!document.querySelector('#saytx .ppx')",4000);await g.wait_for_timeout(250)
        lt=await g.evaluate("(()=>{const x=document.querySelector('#saytx .ppx');return{ppx:!!x,n:x?x.querySelectorAll('*').length:0,cv:!!(x&&x.querySelector('canvas'))}})()")
        ok(lt['ppx'] and lt['cv'] and lt['n']>=8,'las letras de Beto salen con el poder (capa verde, corchetes y el lienzo de los ecos): %s'%lt)
        if FOTOS: await g.screenshot(path=os.path.join(OUT,'papu_letras.png'))
        await until(g,'window.__pst.length>=1',8000)
        await g.wait_for_timeout(300)
        if FOTOS: await g.wait_for_timeout(700);await g.screenshot(path=os.path.join(OUT,'papu_robo.png'))
        await until(g,'window.__pst.length>=2',6000)
        s=json.loads(await g.evaluate('JSON.stringify(__pst)'))
        ok(s[0][0]=='Beto' and s[0][1]==1 and s[0][2]>0,'robo grande de Beto: sale «Robo en cámara lenta» con sus puntos %s'%s[0])
        ok(s[1]['lay'] and s[1]['gh']>=10 and 'sepia' in s[1]['flt'],'a media cámara lenta: su capa con los ecos y el juego en verde %s'%s[1])
        await g.wait_for_timeout(4200)
        r=await g.evaluate("(()=>{const g=document.querySelector('#game');return{lay:!!document.querySelector('.pw-papu'),flt:getComputedStyle(g).filter,tf:getComputedStyle(g).transform,tl:[...document.querySelectorAll('#board .tile')].filter(t=>getComputedStyle(t).filter!=='none').length}})()")
        ok(not r['lay'] and r['flt']=='none' and r['tl']==0 and r['tf'] in ('none','matrix(1, 0, 0, 1, 0, 0)'),'al acabar todo regresa a la normalidad: %s'%r)
        ok(await g.evaluate('__j.R.phase')=='done','y la ronda sigue normal')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
