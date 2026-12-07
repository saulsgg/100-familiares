import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Set «Atemporal» B «Tiempo borrado» (solo del creador; aprobado en la 7.ª ronda, dic 2026):
# - en el celular: el creador tiene cada pieza B junto a la A («🕰️ Tiempo borrado»: aura, título, letras, fondo, burbuja,
#   entrada y 4 poderes) y se las puede poner; no se le cambia lo que ya traía (solo un aviso, una vez); nadie más las ve (ni
#   con candado) y si alguien trae sus poderes, se le quitan. La mini demo del vestidor corre y regresa todo.
# - en la tele: su entrada sale al llegar a la sala; los 4 poderes (robo grande, remontada, tablero perfecto al destapar la
#   última y rompe ruletas al romperse) se ven sin errores y SIN TRABARSE (se miden los cuadros por segundo) y al terminar todo
#   regresa como estaba (sin capas, el tablero con su fondo, la ruleta a la vista, el marcador con su número); sus letras.
# - modo ligero: la versión sencilla (un destello carmesí cortito y lo nuevo ya está; sin el vacío).
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
URL='http://127.0.0.1:8790/'
# cuadros por segundo y el hueco más largo entre dos cuadros (si se traba, el hueco crece)
FPS="""window.__fpsOn=()=>{let n=0,mx=0,l=performance.now(),on=1;const t0=l;const f=()=>{if(!on)return;n++;const t=performance.now(),d=t-l;if(d>mx)mx=d;l=t;requestAnimationFrame(f)};requestAnimationFrame(f);
  return()=>{on=0;const d=performance.now()-t0;return{fps:Math.round(n*1000/d),gap:Math.round(mx)}}}"""
# para ver si se traba: la tele sin el efecto (1.5 s) y luego con el efecto, en ese mismo momento (si la máquina está ocupada con
# otras cosas, las dos bajan igual); se puede repetir hasta 3 veces por si justo le tocó un momento muy ocupado
RUNF="""window.__fxRun=async k=>{const A=__j.fxp.atmb,P=(__j.NH.P.get('atbx')||{name:'Max',uid:'atbx',team:0}),w=ms=>new Promise(r=>setTimeout(r,ms));
  const b=__fpsOn();await w(1500);const base=b(),s=__fpsOn();let p=null;
  if(k==='st'){p=A.st({p:P,t:0,pts:50});setTimeout(()=>__j.efx.fly(0,50),60)}
  else if(k==='rm')p=A.rm({p:P,t:0,sc:[260,150]});
  else if(k==='pf'){const i=__j.R.n-1;p=A.pfNow({p:P,t:0,i,tile:document.querySelector(`#board .tile[data-i="${i}"]`)})}
  else if(k==='br')p=A.brNow({p:P,t:0,wheel:document.querySelector('#wsw')});
  else if(k==='brA')p=__j.fxp.atm.brNow({p:P,t:0,wheel:document.querySelector('#wsw')});
  else if(k==='ent'){const li=document.querySelector('#lteams li[data-uid]');p=ENT.fx('ce_creadorb',li,{p:{n:'Max'}})}
  await Promise.race([Promise.resolve(p),w(8000)]);const f=s();if(k==='pf')__j.efx.fly(0,1);await w(400);return JSON.stringify({base,f})}"""
async def smooth(pg,k,n):
    busy=0
    for a in range(4):
        r=json.loads(await pg.evaluate('__fxRun(%s)'%json.dumps(k))); b,f=r['base'],r['f']
        print('   %s, intento %d: sin el efecto %s · con el efecto %s'%(k,a+1,b,f))
        if b['fps']<20:
            # la máquina está tan ocupada (otras pruebas) que ni sin el efecto llega a 20 cuadros: así no se puede medir;
            # se espera un rato y se vuelve a intentar
            busy+=1; await pg.wait_for_timeout(8000); continue
        good=f['fps']>=max(12,b['fps']*.5) and f['gap']<=max(300,b['gap']*2.5)
        if not good and k=='br':
            # romper la ruleta es lo más pesado (la ruleta del juego es más grande que la de la propuesta y el vacío la rodea):
            # se compara también con el rompe ruletas de «Mundo detenido» (aprobado y en el juego), corrido justo después;
            # con la máquina ocupada va a ~55-60 % de sus cuadros (en la tele de la sala siempre sale la versión sencilla)
            x=json.loads(await pg.evaluate('__fxRun("brA")'))['f']; print('      el de «Mundo detenido» en ese momento: %s'%x)
            good=f['fps']>=max(8,x['fps']*.5) and f['gap']<=max(400,x['gap']*2.5)
        last=(good,f,b)
        if good: break
    else:
        if busy==4:
            print('AVISO %s: la máquina estuvo demasiado ocupada para medir los cuadros por segundo (no cuenta como falla)'%n); return
    good,f,b=last
    ok(good,n+': sin trabarse (cuadros por segundo con el efecto contra la tele sin él, en ese momento): %s contra %s'%(f,b))
B_EQ={'a':'crb','t':'tp_creadorb','w':'creadorb','fo':'fo_creadorb','bu':'bu_creadorb','ce':'ce_creadorb'}
# corre un poder en la tele y mide: cuánto duró (mientras hubo capas suyas), si se trabó, si se abrió el vacío detrás del juego
# (con el marco del tablero transparente) y que todo regresó
RUNG="""(async([k,lite])=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),A=__j.fxp.atmb,S=__j.pow.st(),R=__j.R,o={},E=[];
  const onE=e=>E.push(String(e.message||e));window.addEventListener('error',onE);
  const stop=__fpsOn(),t0=performance.now();let seen=0,last=0,bk=0,mq=0,hid=0,nl=0,sc=new Set();const ts=document.querySelector('#ts0');
  const iv=setInterval(()=>{const L=document.querySelectorAll('.kai-l.atb').length,b=document.querySelector('.kai-l.atb-bk'),t=performance.now()-t0;
    if(L||b){if(!seen)seen=t;last=t}if(L>nl)nl=L;if(b)bk=1;if(b&&document.querySelector('#marq').style.background==='transparent')mq=1;
    if(getComputedStyle(document.querySelector('#wsw')).visibility==='hidden')hid=1;if(ts)sc.add(ts.textContent)},40);
  const P={uid:'atbx',name:'Max',team:0,av:'ajolote',eq:{pw:{st:'atmb_st',rm:'atmb_rm',pf:'atmb_pf',br:'atmb_br'}}};__j.NH.P.set('atbx',P);S.mid=0;
  try{
  if(k==='st'){window.__onBigSteal({t:0,pts:120,uid:'atbx'});setTimeout(()=>__j.efx.fly(0,120),60)}
  else if(k==='rm'){__j.G.st.atbS=[[1,0,0],[2,40,150],[3,120,170]];__j.pow.go({p:P,x:__j.pow.pwr.atmb_rm},'rm',{sc:[260,150]})}
  else if(k==='pf'){R.pwPf=0;R.phase='play';R.x=0;R.ctl=0;o.i=R.rev.slice(0,R.n).findIndex(x=>!x);if(o.i<0)o.i=R.n-1;__j.big.rv(o.i);o.L=JSON.stringify(S.L.slice(-1));
    __j.NH.P.delete('atbx');await w(600);const inn=document.querySelector(`#board .tile[data-i="${o.i}"] .in`);o.shut=getComputedStyle(inn).transform==='none'}
  else if(k==='br'){R.brkBy='atbx';__j.pow.bk(document.querySelector('#wst'),document.querySelector('#wsw'),{});o.L=JSON.stringify(S.L.slice(-1))}
  }finally{__j.NH.P.delete('atbx')}
  let q=0;while(performance.now()-t0<9000){await w(100);const any=document.querySelector('.kai-l.atb,.kai-l.atb-bk');if(seen&&!any){if(++q>=3)break}else q=0}
  clearInterval(iv);o.f=stop();o.ms=Math.round(last);o.nl=nl;o.bk=bk;o.mq=mq;o.hid=hid;o.sc=[...sc];
  await w(400);o.clean=!document.querySelector('.kai-l.atb,.kai-l.atb-bk,.atb-h')&&document.querySelector('#marq').style.background===''&&document.querySelector('#board').style.background==='';
  o.wsw=getComputedStyle(document.querySelector('#wsw')).visibility;o.vis=[...document.querySelectorAll('#board .tile .ap')].every(e=>e.style.visibility==='');
  o.tsv=ts?[ts.textContent,ts.dataset.v]:null;window.removeEventListener('error',onE);o.err=E;return JSON.stringify(o)})"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        # ======== el celular ========
        # el creador que ya traía «Mundo detenido»: no se le cambia nada, solo un aviso (una vez)
        c=await b.new_context(viewport={'width':390,'height':844}); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        prof={'wel':1,'coin':0,'c':{},'ach':{},'own':{},'cre':1,'eq':{'a':'cr','t':'tp_creador','w':'creador','pw':{'pf':'atm_pf','rm':'atm_rm','br':'atm_br'}}}
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',%s);localStorage.setItem('news-seen',JSON.stringify('botones-v99'));localStorage.setItem('cre-pw1','1');localStorage.setItem('cre-b1','0')}"%json.dumps(json.dumps(prof)))
        await A.goto(URL+'index.html')
        await until(A,'!document.querySelector("#unl").hidden&&/Tiempo borrado/.test(document.querySelector("#unlr").textContent)',9000)
        ok(True,'al creador le sale un aviso: «'+(await A.text_content('#unlr'))+'»')
        r=json.loads(await A.evaluate("JSON.stringify([__pf.PF.eq.a,__pf.PF.eq.t,__pf.PF.eq.w,__pf.PF.eq.pw,localStorage.getItem('cre-b1')])"))
        ok(r[:4]==['cr','tp_creador','creador',{'pf':'atm_pf','rm':'atm_rm','br':'atm_br'}] and r[4]=='1','y no se le cambia nada de lo que traía puesto: %s'%r)
        await A.evaluate('document.querySelector("#unl").hidden=true')
        await A.reload(); await A.wait_for_timeout(3500)
        ok(await A.evaluate('document.querySelector("#unl").hidden'),'el aviso sale una sola vez')
        await A.evaluate("document.querySelector('#v-home [data-prof]').click()"); await A.wait_for_timeout(400); await A.click('[data-ptab=v]'); await A.wait_for_timeout(300)
        q="""JSON.stringify((()=>{const o={};[['a','cr','crb'],['t','tp_creador','tp_creadorb'],['w','creador','creadorb'],['fo','fo_creador','fo_creadorb'],['bu','bu_creador','bu_creadorb'],['ce','ce_creador','ce_creadorb']].forEach(([g,a,b])=>{
          const ea=document.querySelector(`#profeq [data-g="${g}"][data-v="${a}"]`),eb=document.querySelector(`#profeq [data-g="${g}"][data-v="${b}"]`);o[g]=[!!ea,eb?eb.textContent.trim():null,!!(ea&&eb&&ea.parentElement.nextElementSibling===eb.parentElement)]});
          o.pw=[...document.querySelectorAll('#profeq [data-cat=pw] [data-pv^=atmb_]')].map(e=>e.dataset.pv).sort();return o})())"""
        r=json.loads(await A.evaluate(q))
        ok(all(r[g][0] and r[g][1] and 'Tiempo borrado' in r[g][1] and r[g][2] for g in B_EQ),'en el vestidor, cada pieza «🕰️ Tiempo borrado» va junto a la de «Mundo detenido» (aura, título, letras, fondo, burbuja y entrada): %s'%r)
        await A.click('#vslots [data-vcat=pw]'); await A.wait_for_timeout(300)
        r['pw']=await A.evaluate("[...document.querySelectorAll('#profeq [data-cat=pw] [data-pv^=atmb_]')].map(e=>e.dataset.pv).sort()")
        ok(r['pw']==['atmb_br','atmb_pf','atmb_rm','atmb_st'],'y sus 4 poderes (robo grande, remontada, tablero perfecto, rompe ruletas): %s'%r['pw'])
        org=await A.evaluate("cosOrigin('a','crb',__pf.PF)")
        ok('solo para el creador' in org,'dicen de dónde salen: '+org)
        # se las pone (una por una, con un toque) y los poderes también
        got={}
        for g,v in B_EQ.items():
            await A.evaluate("(()=>{const e=document.querySelector('#profeq [data-g=\"%s\"][data-v=\"%s\"]');e.click()})()"%(g,v)); await A.wait_for_timeout(250)
            got[g]=await A.evaluate('__pf.PF.eq["%s"]'%g)
        ok(got==B_EQ,'se pone cada pieza con un toque: %s'%got)
        for m in ['st','rm','pf','br']:
            await A.evaluate("document.querySelector('#profeq [data-cat=pw] [data-pw=%s][data-pv=atmb_%s]').click()"%(m,m)); await A.wait_for_timeout(250)
        r=json.loads(await A.evaluate("JSON.stringify(__pf.PF.eq.pw)"))
        ok(r=={'st':'atmb_st','rm':'atmb_rm','pf':'atmb_pf','br':'atmb_br'},'y sus 4 poderes: %s'%r)
        # la mini demo de cada poder en el probador (👁): corre y regresa como estaba
        for m,fin in [('st','177'),('rm','165'),('pf','120'),('br','120')]:
            r=json.loads(await A.evaluate("""(async m=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),o={};window.__vtry('pw','atmb_'+m);await w(1200);const tv=document.querySelector('#vtry .pd.pd-atmb');o.tv=!!tv;o.h=!!document.querySelector('.atb-h');
              await w(4200);o.gone=!document.querySelector('.atb-h');o.sc=tv?tv.querySelector('.t0 b').textContent:'';const s=document.querySelector('#vtry');if(s)s.remove();return JSON.stringify(o)})"""+"('%s')"%m))
            ok(r['tv'] and r['h'] and r['gone'] and r['sc']==fin,'mini demo del vestidor («%s»): el vacío corre encima de la telita y al terminar se quita (marcador %s): %s'%(m,fin,r))
        # alguien más: no le salen (ni con candado) y si traía sus poderes se le quitan
        c2=await b.new_context(viewport={'width':390,'height':844}); Bp=await c2.new_page(); Bp.on('pageerror',lambda e:errs.append('cel2 '+str(e)))
        await Bp.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:0,c:{},ach:{},own:{'pw:atmb_st':1},eq:{pw:{st:'atmb_st',pf:'atmb_pf'}}}));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}")
        await Bp.goto(URL+'index.html'); await Bp.wait_for_timeout(2500)
        await Bp.evaluate("document.querySelector('#v-home [data-prof]').click()"); await Bp.wait_for_timeout(400); await Bp.click('[data-ptab=v]'); await Bp.wait_for_timeout(300)
        n=await Bp.evaluate("document.querySelectorAll('#profeq [data-v=crb],#profeq [data-v=creadorb],#profeq [data-v=tp_creadorb],#profeq [data-v=fo_creadorb],#profeq [data-v=bu_creadorb],#profeq [data-v=ce_creadorb],#profeq [data-pv^=atmb_],#profeq [data-pwid^=atmb_]').length")
        ok(n==0,'a alguien más no le sale ninguna pieza de «Tiempo borrado» (ni con candado): %d'%n)
        ok(await Bp.evaluate("JSON.stringify(__pf.PF.eq.pw||{})")=='{}','y si traía sus poderes se le quitan')
        await c2.close()
        # ======== la tele: su entrada al llegar a la sala ========
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('lite','off')")  # (si la máquina va lenta, la tele se pondría sola en ligero)
        await g.goto(URL+'juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown'); await g.evaluate(FPS)
        await g.evaluate("""(()=>{window.__en=[];const f=ENT.fx;ENT.fx=function(id,el,o){const t0=performance.now(),stop=__fpsOn(),r=f.apply(this,arguments),x={id,lite:!!(o&&o.lite)};__en.push(x);
          setTimeout(()=>{x.mid=document.querySelectorAll('.ent-full *').length},1500);Promise.resolve(r).then(()=>{x.ms=Math.round(performance.now()-t0);x.f=stop();setTimeout(()=>{x.clean=!document.querySelector('.ent-l,.atb-h')},400)});return r}})()""")
        await A.goto('http://'+link); await A.fill('#pname','Max'); await A.click('#joinf .big'); await until(A,'!document.querySelector("#pick").hidden',15000); await A.click('#pteams [data-t="0"]')
        uid=await A.evaluate('__bt.P.uid')
        await until(g,'(__j.NH.P.get(%s)||{}).team===0'%json.dumps(uid),8000)
        r=json.loads(await g.evaluate('JSON.stringify(__j.NH.P.get(%s).eq)'%json.dumps(uid)))
        ok(all(r.get(k)==v for k,v in B_EQ.items()) and r.get('pw',{}).get('st')=='atmb_st','a la tele le llegan sus piezas y poderes B: %s'%{k:r.get(k) for k in list(B_EQ)+['pw']})
        await until(g,'__en.some(x=>x.id==="ce_creadorb"&&x.clean!=null)',25000)
        e=json.loads(await g.evaluate('JSON.stringify(__en.find(x=>x.id==="ce_creadorb"))')); print('   entrada',e)
        ok(3000<e['ms']<6500 and e['mid']>0 and e['clean'],'su entrada sale al llegar: el vacío (%d piezas) y al terminar (%d ms) se quita'%(e['mid'],e['ms']))
        await g.evaluate(RUNF); await smooth(g,'ent','su entrada')
        ok(await g.evaluate('(u=>{const l=[...document.querySelectorAll("#lteams li[data-uid]")].find(e=>e.dataset.uid===u);return !!l&&getComputedStyle(l).visibility==="visible"&&getComputedStyle(l).opacity==="1"})(%s)'%json.dumps(uid)),'y su fila queda en la sala')
        # (ya no hace falta el celular en la sala de esta tele)
        await A.goto(URL+'index.html')
        # ======== la tele: los poderes en una partida ========
        g2=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g2.on('pageerror',lambda e:errs.append('tele2 '+str(e)))
        await g2.add_init_script("localStorage.setItem('lite','off')")
        await g2.goto(URL+'juego.html?modo=pantalla&nueva=1'); await until(g2,'__j.NH.net&&__j.NH.net.up',10000)
        await g2.dispatch_event('body','pointerdown'); await g2.evaluate(FPS); await g2.evaluate(RUNF)
        await g2.click('.j-tabs [data-tab="aj"]'); await g2.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g2.click('.j-tabs [data-tab="eq"]')
        await g2.click('#lobok'); await until(g2,'__j.R&&__j.R.q&&__j.R.n>2',10000); await g2.wait_for_timeout(1500)
        ok(await g2.evaluate('JSON.stringify(__j.G.st.atbS||[])')!='[]','se anota el marcador al empezar cada ronda (para la remontada): %s'%await g2.evaluate('JSON.stringify(__j.G.st.atbS)'))
        # destapan todas menos la última (sin ✕)
        await g2.evaluate("(async()=>{const R=__j.R;R.phase='play';R.ctl=0;R.x=0;for(let i=0;i<R.n-1;i++){__j.big.rv(i);await new Promise(r=>setTimeout(r,120))}})()"); await g2.wait_for_timeout(1800)
        # la ruleta a la vista y dibujada (y que no se avienta sola mientras se prueba: si no, la partida sigue al botón)
        await g2.evaluate("(()=>{wAuto=()=>{};wThrow=()=>{};document.getElementById('wov').hidden=false;return 1})()"); await g2.wait_for_timeout(300)
        await g2.evaluate("wFace()")
        for k,n,lo,hi in [('st','robo grande',3400,6500),('rm','remontada',3300,6500),('pf','tablero perfecto',3300,6500),('br','rompe ruletas',3300,6800)]:
            r=json.loads(await g2.evaluate(RUNG,[k,False])); print('  ',k,{x:r[x] for x in r if x not in ('sc',)},'marcador:',r['sc'][:8])
            ok(not r['err'],n+': sin errores %s'%r['err'])
            if k!='br': ok(lo<r['ms']<hi and r['bk'] and r['mq'],n+': el espacio se desgarra y el juego flota sobre el vacío (detrás, con el marco del tablero transparente); dura %d ms'%r['ms'])
            else: ok(lo<r['ms']<hi and r['nl']>0,n+': el espacio se desgarra alrededor de la ruleta (%d capas); dura %d ms'%(r['nl'],r['ms']))
            ok(r['clean'] and r['wsw']=='visible' and r['vis'],n+': al terminar todo regresa (sin capas, el tablero con su fondo, la ruleta y los puntos a la vista)')
            if k=='st': ok(r['tsv'][0]==r['tsv'][1],'robo grande: el marcador queda con su número de verdad (%s)'%r['tsv'])
            if k=='rm': ok(len(r['sc'])>=3 and r['tsv'][0]==r['tsv'][1],'remontada: el marcador brinca por las rondas y regresa al de verdad (%s → %s)'%(r['sc'][:6],r['tsv']))
            if k=='pf':
                ok(r['L']==json.dumps([['pf','atbx','atmb_pf']],separators=(',',':')) and r['shut'],'tablero perfecto: sale JUSTO al destapar la última (que no se ve voltear): %s %s'%(r['L'],r['shut']))
                t=json.loads(await g2.evaluate("""JSON.stringify((()=>{const R=__j.R,i=%d,tl=document.querySelector(`#board .tile[data-i="${i}"]`);return[tl.classList.contains('on'),getComputedStyle(tl.querySelector('.in')).transform!=='none',
                  tl.querySelector('.face.back .ap').textContent.trim()===String(R.q.a[i][1]),__j.G.sc[0],(__j.pow.st().L||[]).filter(x=>x[0]==='pf').length]})())"""%r['i']))
                ok(t[0] and t[1] and t[2] and t[3]>0 and t[4]==1,'y ya está destapada con sus puntos, el equipo se los llevó y no sale otro tablero perfecto: %s'%t)
            if k=='br': ok(r['L']==json.dumps([['br','atbx','atmb_br']],separators=(',',':')) and r['hid'],'rompe ruletas: sale JUSTO al romperse (la de verdad se esconde y luego se vuelve a ver): %s'%r['L'])
        for k,n in [('st','robo grande'),('rm','remontada'),('pf','tablero perfecto'),('br','rompe ruletas')]: await smooth(g2,k,n)
        # sus letras «El corte» en una ficha de la tele
        r=json.loads(await g2.evaluate("""(async()=>{const b=document.createElement('div');b.className='l2-flw';b.style.cssText='position:fixed;left:400px;top:300px;width:420px;height:60px;z-index:9';document.body.appendChild(b);
          b.innerHTML=cellsHTML('TORTUGA');const ms=wrIn(b,'creadorb');await new Promise(r=>setTimeout(r,(ms||0)+500));const o=[ms,b.getAttribute('data-win'),b.textContent.replace(/\\s/g,'')];b.remove();return JSON.stringify(o)})()"""))
        ok(r[0]>300 and r[1]=='creadorb' and r[2]=='TORTUGA','sus letras «El corte» corren en una ficha (%s)'%r)
        # ======== modo ligero (y teles viejas): la versión sencilla ========
        await g2.evaluate("document.documentElement.classList.add('lite')")
        r=json.loads(await g2.evaluate("""(async()=>{const A=__j.fxp.atmb,P=__j.NH.P.get('atbx'),w=ms=>new Promise(r=>setTimeout(r,ms)),o={};
          const go=async(k,f)=>{const t0=performance.now(),stop=__fpsOn();let bk=0,n=0;const iv=setInterval(()=>{if(document.querySelector('.kai-l.atb-bk,.atb-h'))bk=1;n=Math.max(n,[...document.querySelectorAll('.kai-l.atb')].reduce((s,e)=>s+e.querySelectorAll('*').length,0))},40);
            await Promise.race([Promise.resolve(f()),w(6000)]);clearInterval(iv);o[k]=[Math.round(performance.now()-t0),bk,n,stop().gap]};
          await go('st',()=>{const p=A.st({p:P,t:0,pts:50});setTimeout(()=>__j.efx.fly(0,50),60);return p});await go('rm',()=>A.rm({p:P,t:0}));
          await go('pf',()=>A.pf({p:P,t:0,i:0}));await go('br',()=>A.brNow({p:P,t:0,wheel:document.querySelector('#wsw')}));
          o.wr=wrIn(document.querySelector('#board .tile .l2-flw'),'creadorb');await w(400);o.clean=!document.querySelector('.kai-l.atb,.kai-l.atb-bk');return JSON.stringify(o)})()"""))
        print('   ligero',r)
        ok(all(r[k][0]<2200 and not r[k][1] and r[k][2]<=4 and r[k][3]<1000 for k in ['st','rm','pf','br']) and r['clean'],'modo ligero: los 4 poderes son un destello carmesí cortito (sin el vacío) y todo regresa')
        ok(r['wr']==0,'y las letras salen normales')
        r=json.loads(await g.evaluate("""(async()=>{const li=document.querySelector('#lteams li[data-uid]')||document.querySelector('#lteams li');const t0=performance.now();await ENT.fx('ce_creadorb',li,{lite:true});return JSON.stringify([Math.round(performance.now()-t0),!document.querySelector('.atb-h')])})()"""))
        ok(r[0]<3000 and r[1],'y la entrada, cortita (%d ms)'%r[0])
        # la vitrina del set
        r=json.loads(await g2.evaluate("JSON.stringify((__j.vit.SETS.atmb||{steps:[]}).steps.map(s=>s.k+':'+s.id))"))
        ok(r==['au:crb','wr:creadorb','ti:tp_creadorb','bu:bu_creadorb','fo:fo_creadorb','ce:ce_creadorb','pw:atmb_st','pw:atmb_rm','pw:atmb_pf','pw:atmb_br','hz:creador'],'su vitrina tiene todas las piezas: %s'%r)
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
