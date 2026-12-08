# v97 (lo pidió el dueño, dic 2026): la vista propia del celular en tamaño Android (412×915) e iPhone (390×844), con el set del
# creador y su aura puestos. Revisa que:
#  · tu ícono de arriba a la izquierda llene su cuadro y quede centrado, con su aura COMPLETA del mismo tamaño proporcional que
#    en la tarjeta de «va a contestar» (160 %), sin cortarse arriba ni tapar tu nombre, tus monedas o el marcador, y que la
#    guirnalda navideña quede detrás;
#  · el tablero sea «Rosa mexicano» como en la tele (fichas moradas con número rosa; destapadas rosas con letras de aeropuerto);
#  · la pregunta salga con letras de aeropuerto que giran (y quieta en modo ligero);
#  · los comodines no se encimen entre ellos ni con el botón de reacciones (también con letra grande del celular).
# Guarda las capturas en SHOTS (por omisión, aquí mismo: fuente/pruebas/tcelv2_*.png, que git no guarda).
# VIDEO=<carpeta> graba en video lo que ve cada celular.
# PORT=8791 sirve para correrla contra otra copia del juego (p. ej. la versión de antes, para las capturas de «antes»).
import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u,hit
PORT=os.environ.get('PORT','8790'); SHOTS=os.environ.get('SHOTS',HERE); os.makedirs(SHOTS,exist_ok=True)
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
MAL=[]
def ok(c,m):
    print(('ok ' if c else 'MAL ')+m)
    if not c: MAL.append(m)
def prof(a):
    B={'a':a,'t':'tp_creadorb' if a=='crb' else 'tp_creador','w':'creadorb' if a=='crb' else 'creador','fo':'fo_creadorb' if a=='crb' else 'fo_creador','bu':'bu_creadorb' if a=='crb' else 'bu_creador','ce':'ce_creadorb' if a=='crb' else 'ce_creador'}
    return {'wel':1,'coin':4345,'c':{},'ach':{},'own':{},'cre':1,'av':'mono','eq':B}
# el ícono de arriba: dibujo, aura, lo que tiene alrededor y la guirnalda
ICON='''(()=>{const me=document.querySelector('#me .me-av');if(!me)return {err:'no hay ícono'};const sv=me.querySelector('svg'),r=me.getBoundingClientRect(),s=sv.getBoundingClientRect(),b=getComputedStyle(me,'::before'),a=getComputedStyle(me,'::after');
  const bw=parseFloat(b.width),au={l:r.left+parseFloat(b.left),t:r.top+parseFloat(b.top)};au.r=au.l+bw;au.b=au.t+parseFloat(b.height);
  const R=e=>{if(!e)return null;const q=e.getBoundingClientRect();return q.width&&q.height?{l:q.left,t:q.top,r:q.right,b:q.bottom}:null};
  const tx=e=>{if(!e)return null;const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();return q.width?{l:q.left,t:q.top,r:q.right,b:q.bottom}:null};
  const ix=(p,q)=>!!(p&&q)&&Math.min(p.r,q.r)-Math.max(p.l,q.l)>.5&&Math.min(p.b,q.b)-Math.max(p.t,q.t)>.5;
  const near={nombre:tx(document.querySelector('#me>span')),monedas:R(document.querySelector('#mecoin')),estado:R(document.querySelector('#pstat')),marcador:R(document.querySelector('#gv .gv-sc'))};
  const hits=Object.keys(near).filter(k=>ix(au,near[k]));
  let gar='sin guirnalda';const gl=document.querySelector('.ev-garl');if(gl&&getComputedStyle(gl).display!=='none'){gl.style.pointerEvents='auto';const e=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(6,r.height/2));gar=e&&e.closest('#me')?'detrás':e===gl?'ENCIMA':'detrás (ahorita tapa otra ventana: '+(e&&(e.className||e.tagName))+')';gl.style.pointerEvents=''}
  const w=document.querySelector('#gvwav'),wv=w&&w.offsetWidth?parseFloat(getComputedStyle(w,'::before').width)/w.offsetWidth:null;
  return {cuadro:[r.left,r.top,r.width,r.height],dibujo:[s.left,s.top,s.width,s.height],dx:Math.abs((s.left+s.width/2)-(r.left+r.width/2)),dy:Math.abs((s.top+s.height/2)-(r.top+r.height/2)),dw:Math.abs(s.width-r.width),
    prop:bw/r.width,propVa:wv,recorte:[b.clipPath,a.clipPath],aura:au,fuera:au.l<-.5||au.t<-.5||au.r>innerWidth+.5,hits,gar}})()'''
# los comodines: cada nombre dentro de su botón, los botones sin encimarse y nada debajo del botón de reacciones
CMD='''(()=>{const vis=e=>e&&e.offsetWidth&&getComputedStyle(e).visibility!=='hidden';const R=e=>{const q=e.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom}};
  const tx=e=>{const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom,w:q.width}};
  const ix=(p,q)=>Math.min(p.r,q.r)-Math.max(p.l,q.l)>.5&&Math.min(p.b,q.b)-Math.max(p.t,q.t)>.5;const bad=[];
  const bar=document.querySelector('#cmdbar');if(vis(bar)){const L=[...bar.querySelectorAll('.ctk')];
    L.forEach((c,i)=>{const t=c.querySelector('.ctk-t'),q=R(c);if(t){const a=tx(t);if(a.w&&(a.r>q.r+.5||a.l<q.l-.5))bad.push('el nombre de «'+t.textContent.trim()+'» se sale de su botón')}
      L.slice(i+1).forEach(d=>{if(ix(q,R(d)))bad.push('se enciman «'+c.textContent.trim()+'» y «'+d.textContent.trim()+'»')});
      L.forEach(d=>{const t2=d.querySelector('.ctk-t');if(d!==c&&t2&&tx(t2).w&&ix(tx(t2),q))bad.push('el botón «'+c.textContent.trim()+'» tapa el nombre de «'+t2.textContent.trim()+'»')})})}
  const fab=document.querySelector('.rxbar'),fr=vis(fab)?R(fab):null;
  const cards=[...document.querySelectorAll('#c2bar .c2c,#cmdbar .ctk')].filter(vis);
  if(fr)cards.forEach(c=>{if(ix(fr,R(c)))bad.push('el botón de reacciones tapa «'+c.textContent.trim().slice(0,30)+'»')});
  return {bad,clase:bar?bar.className:'',boton:!!fr,tarjetas:cards.length}})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await hc.add_init_script("localStorage.setItem('ev-test','navidad')")
        await g.goto(f'http://127.0.0.1:{PORT}/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0;0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="c2"] [data-v="1"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}; VP={}
        for n,t,vp,au in [('Ana',0,(412,915),'crb'),('Beto',1,(390,844),'cr')]:
            VID=os.environ.get('VIDEO');c=await b.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=True,is_mobile=True,device_scale_factor=2,**({'record_video_dir':VID,'record_video_size':{'width':vp[0],'height':vp[1]}} if VID else {}))
            await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-gvn','1');localStorage.setItem('lite','off');localStorage.setItem('ev-test','navidad');localStorage.setItem('bt-prof',%s);localStorage.setItem('news-seen',JSON.stringify('botones-v999'));localStorage.setItem('cre-pw1','1');localStorage.setItem('cre-b1','1')}"%json.dumps(json.dumps(prof(au))))
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; VP[n]=f'{vp[0]}×{vp[1]}'
        # se anota si la pregunta llega a verse con sus letras girando (cuadritos en blanco que se van llenando)
        for pg in P.values(): await pg.evaluate('(()=>{const q=document.querySelector("#gvq");new MutationObserver(()=>{if(q.querySelector(".l2-c.bl"))window.__sawBl=1;if(window.__sawBl&&q.querySelector(".l2-c:not(.bl)")&&q.querySelector(".l2-c.bl"))window.__sawMix=1}).observe(q,{subtree:true,childList:true,attributes:true,characterData:true});const bd=document.querySelector("#gvboard");new MutationObserver(()=>{if(bd.querySelector("li.on .gv-a .l2-c.bl"))window.__sawAbl=1}).observe(bd,{subtree:true,childList:true,attributes:true})})()')
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        await g.click('#lobok')
        await until(g,'__j.c2&&__j.c2.c2S()',8000)
        await g.evaluate('__j.c2.c2S().d=[["dr","tt","ca"],["dr","tt","rr"]]')
        for n,pg in P.items():
            await until(pg,'window.__c2&&__c2.st&&__c2.st.pick',8000)
            await pg.click('#c2bar [data-c2="dr"]'); await pg.wait_for_timeout(250); await pg.click('#c2bar [data-c2="tt"]')
        # la pregunta: letras de aeropuerto que giran (se alcanza a ver mientras giran) y luego quedan todas
        for q in P.values(): await until(q,'__bt.P.phase==="go"',25000)
        for n,pg in P.items(): ok(await pg.evaluate('!!(window.__sawBl&&window.__sawMix)'),f'{n}: la pregunta sale con letras de aeropuerto que giran')
        Q=await g.evaluate('__j.R.q.q')
        for n,pg in P.items():
            await _u(pg,'document.querySelector("#gvq.gv-fq")&&!document.querySelector("#gvq .bl")',8000)
            got=await pg.evaluate('[...document.querySelectorAll("#gvq .l2-w")].map(w=>w.textContent).join(" ")')
            ok(got==' '.join(Q.upper().split()),f'{n}: la pregunta queda completa en sus cuadritos')
        await hit(P['Beto']); await P['Ana'].wait_for_timeout(250); await hit(P['Ana'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000)
        ct=await g.evaluate('__j.R.ctl'); w,o=('Ana','Beto') if ct==0 else ('Beto','Ana'); pw,po=P[w],P[o]
        await until(po,'getComputedStyle(document.querySelector("#gvboard")).display!=="none"',8000)
        A=await g.evaluate('__j.R.q.a.map(x=>x[0])')
        # el ícono comparado con la tarjeta de «va a contestar» (mientras escribe quien contesta)
        await until(pw,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',8000); await pw.click('#aski'); await pw.keyboard.type(A[0][:2],delay=40)
        await until(po,'!document.querySelector("#gvwho").hidden',6000); await po.wait_for_timeout(500)
        await po.screenshot(path=os.path.join(SHOTS,f'tcelv2_{o}_{VP[o]}_inicio.png'))
        ic=await po.evaluate(ICON)
        if ic.get('propVa'): ok(abs(ic['prop']-ic['propVa'])<.05,f'{o}: el aura de arriba es del mismo tamaño proporcional que en «va a contestar» ({ic["prop"]:.2f} y {ic["propVa"]:.2f})')
        await pw.keyboard.type(A[0][2:],delay=20); await pw.keyboard.press('Enter')
        await until(po,'document.querySelector("#gvboard li.on")',8000)
        r=await _u(po,'window.__sawAbl===1',3000); ok(r,f'{o}: la respuesta se destapa con letras de aeropuerto')
        await until(po,'!document.querySelector("#gvboard li.on .bl")',6000)
        ok(' '.join(A[0].upper().split()) in await po.evaluate('[...document.querySelectorAll("#gvboard li.on .gv-a .l2-w")].map(w=>w.textContent).join(" ")'),f'{o}: la respuesta destapada dice «{A[0]}»')
        await po.wait_for_timeout(400); await po.screenshot(path=os.path.join(SHOTS,f'tcelv2_{o}_{VP[o]}_destapada.png'))
        for m in range(3):
            await until(pw,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',12000); await pw.click('#aski'); await pw.keyboard.type('zzqq'+str(m),delay=15); await pw.keyboard.press('Enter')
            await until(po,f'document.querySelectorAll("#gvx i.on").length==={m+1}',8000)
        await until(pw,'!document.querySelector("#gvbn").hidden',8000)
        await until(pw,'document.querySelector("#gvcin").hidden',6000); await pw.wait_for_timeout(500)
        # colores del tablero como en la tele
        for n,pg in P.items():
            col=await pg.evaluate('''(()=>{const cs=e=>e?getComputedStyle(e).backgroundImage:'';const B=document.querySelector('#gvboard');return {tapada:cs(B.querySelector('li:not(.on)')),num:cs(B.querySelector('li:not(.on) .gv-n')),destapada:cs(B.querySelector('li.on')),letra:cs(B.querySelector('li.on .l2-c'))}})()''')
            ok('rgb(200, 24, 122)' in col['tapada'],f'{n}: las fichas tapadas son rosas (el dueño las pidió rosas, no moradas)')
            ok('rgb(255, 122, 184)' in col['num'],f'{n}: el número de las fichas es rosa como en la tele')
            ok('rgb(255, 45, 138)' in col['destapada'],f'{n}: las respuestas destapadas son rosas como en la tele')
            ok('rgb(138, 10, 88)' in col['letra'],f'{n}: las letras de la respuesta van en cuadritos de aeropuerto')
        # el ícono de arriba y los comodines en los dos tamaños
        for n,pg in P.items():
            await pg.screenshot(path=os.path.join(SHOTS,f'tcelv2_{n}_{VP[n]}_robo.png'))
            bb=await pg.locator('#me .me-av').bounding_box()
            await pg.screenshot(path=os.path.join(SHOTS,f'tcelv2_{n}_{VP[n]}_icono.png'),clip={'x':0,'y':0,'width':min(260,bb['x']+bb['width']+150),'height':bb['y']+bb['height']+40})
            ic=await pg.evaluate(ICON); print(n,VP[n],json.dumps(ic,ensure_ascii=False))
            ok(ic['dx']<1 and ic['dy']<1 and ic['dw']<1,f'{n} ({VP[n]}): el dibujo llena su cuadro y queda centrado (se movía {ic["dx"]:.1f} y {ic["dy"]:.1f} px; {ic["dw"]:.1f} px más chico)')
            ok(ic['recorte']==['none','none'],f'{n}: el aura va completa, sin recortarse')
            ok(1.55<ic['prop']<1.65,f'{n}: el aura mide 160 % del ícono, como en «va a contestar» ({ic["prop"]:.2f})')
            ok(not ic['fuera'],f'{n}: el aura no se sale de la pantalla')
            ok(not ic['hits'],f'{n}: el aura no tapa nada'+(' (tapa: '+', '.join(ic['hits'])+')' if ic['hits'] else ''))
            ok(ic['gar']!='ENCIMA',f'{n}: la guirnalda va detrás de tu ícono ({ic["gar"]})')
            cm=await pg.evaluate(CMD); print(n,json.dumps(cm,ensure_ascii=False))
            ok(not cm['bad'],f'{n}: los comodines no se enciman'+(': '+'; '.join(cm['bad']) if cm['bad'] else ''))
            # letra grande del celular (accesibilidad de Android): los nombres más anchos tampoco se enciman
            await pg.add_style_tag(content='#cmdbar .ctk-t b{font-size:21px!important}#c2bar .c2c b{font-size:16px!important}')
            await pg.evaluate('window.__bt&&__bt.cmdFit&&__bt.cmdFit(document.querySelector("#cmdbar"));dispatchEvent(new Event("resize"))'); await pg.wait_for_timeout(300)
            cm=await pg.evaluate(CMD)
            ok(not cm['bad'],f'{n}: con letra grande los comodines tampoco se enciman (barra: {cm["clase"]})'+(': '+'; '.join(cm['bad']) if cm['bad'] else ''))
            await pg.screenshot(path=os.path.join(SHOTS,f'tcelv2_{n}_{VP[n]}_letragrande.png'))
            # el medidor de racha 🔥🔥🔥 (evo.js) en tu barra: en fila, completo y sin encimarse con tu nombre ni tus monedas
            rx=await pg.evaluate('''(()=>{const me=document.querySelector('#me');let m=document.querySelector('#rxm'),add=!m;if(add){m=document.createElement('span');m.id='rxm';m.className='rx-m';m.innerHTML='<i class="on">🔥</i><i class="on">🔥</i><i>🔥</i>';me.appendChild(m)}
              const R=e=>{const q=e.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom,w:q.width,h:q.height}};const tx=e=>{const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom}};
              const ix=(p,q)=>Math.min(p.r,q.r)-Math.max(p.l,q.l)>.5&&Math.min(p.b,q.b)-Math.max(p.t,q.t)>.5;const I=[...m.children].map(R),q=R(m);
              const fila=I.every(i=>Math.abs(i.t-I[0].t)<2),todo=I.every(i=>i.l>=q.l-.5&&i.r<=q.r+.5&&i.w>4),sp=document.querySelector('#me>span'),a=tx(sp),c=R(sp),nom=ix(q,{l:Math.max(a.l,c.l),t:Math.max(a.t,c.t),r:Math.min(a.r,c.r),b:Math.min(a.b,c.b)}),mon=ix(q,R(document.querySelector('#mecoin')));
              if(add)m.remove();return {fila,todo,nom,mon}})()''')
            ok(rx['fila'] and rx['todo'],f'{n}: el medidor de racha sale en fila y completo ({rx})')
            ok(not rx['nom'] and not rx['mon'],f'{n}: el medidor de racha no tapa tu nombre ni tus monedas')
        # modo ligero: la pregunta sale quieta (sin dar vueltas)
        pg=P['Ana']; has=await pg.evaluate('!!(window.__bt&&__bt.gvQ)'); ok(has,'hay pregunta con letras de aeropuerto en el celular')
        if has:
            r=await pg.evaluate('''(()=>{const v=__bt.P&&0;document.documentElement.classList.add('lite');__bt.gvQ({q:'Prueba del modo ligero',ph:'play'},true);const a=document.querySelectorAll('#gvq .bl').length,t=[...document.querySelectorAll('#gvq .l2-w')].map(w=>w.textContent).join(' ');
              document.documentElement.classList.remove('lite');__bt.gvQ({q:'Otra prueba sin modo ligero',ph:'play'},true);const b=document.querySelectorAll('#gvq .bl').length;return {a,t,b}})()''')
            ok(r['a']==0 and r['t']=='PRUEBA DEL MODO LIGERO','en modo ligero la pregunta sale de una vez, sin girar')
            ok(r['b']>0,'sin modo ligero la pregunta gira')
        print('errores',errs); await b.close()
    if MAL: print('NO PASÓ:',MAL)
asyncio.run(main())
