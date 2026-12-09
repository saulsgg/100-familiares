/* ===================== VITRINA DEL SET (dic 2026, lo pidió el dueño) =====================
   Un escenario oscuro, aparte del tablero, donde cada pieza de un set tiene su momento corto: entrada, aura en grande,
   letras, título, burbuja, fondo, caballo y poderes, cada una con su nombre y qué hace, ~40 s. Las mejores partes se
   repiten en cámara lenta y con zoom. Se abre con VIT.play('papu') (o juego.html?vit=papu, así se graban los videos);
   VIT.close() la quita. Escenario de 1280×720 escalado a la pantalla (como el final, #shw).
   La cámara lenta (TS) frena de verdad todo lo de la página mientras dura: el reloj (performance.now), las esperas
   (setTimeout/setInterval), los cuadros (requestAnimationFrame) y las animaciones (las de CSS y las de animate()); así los
   efectos de los sets (j_fxp.js), que mezclan las tres cosas, se ven igualitos pero lentos. Solo se instala mientras la
   vitrina está abierta. En modo ligero no hay cámara lenta y los efectos salen en su versión sencilla. */
const VIT=(()=>{
  const PL={n:'Beto',av:'ajolote'},PALS=[{n:'Ana',av:'jaguar'},{n:'Caro',av:'tortuga'}];
  /* cada set: colores del escenario y lo que dice cada pieza (corto: qué hace) */
  const SETS={
    papu:{n:'Papupistan',e:'🟢',c:'#3dff8a',c2:'#a8ff3e',bg:'#03140c',bg2:'#0b3a24',
      steps:[
        {k:'ce',id:'ce_papu',d:'Todo va en cámara lenta: tu fila llega dejando sus ecos de colores y, ya que llegó, su fila de ecos se contrae y se esconde detrás de ella',slow:.5},
        {k:'au',id:'au_papu',d:'Un aro de neón que de repente da un tirón, deja ecos de colores y los recoge'},
        {k:'wr',id:'glitch',d:'Las letras llegan de izquierda a derecha dejando sus ecos y, ya en su lugar, sus ecos se contraen hacia ellas',words:['Tortuga','Mi abuelita'],slow:.45},
        {k:'ti',id:'ti_papu',d:'Tu título en letras de neón verde que parpadean'},
        {k:'bu',id:'bu_papu',d:'Tus mensajes en una pantalla verde que se descompone',msg:['¡Ese robo estuvo épico!','Ya ni nos vieron venir']},
        {k:'fo',id:'fo_papu',d:'Tu animalito en una ciudad de noche bajo la lluvia'},
        {k:'hz',id:'papu',d:'En la carrera deja 8 ecos de colores, como en cámara lenta'},
        {k:'pw',id:'papu_st',d:'Robo grande: las fichas robadas viajan a tu marcador dejando sus ecos de colores y, al llegar, su fila de ecos se contrae',slow:.42}]},
    capri:{n:'Caprini',e:'🔴',c:'#ff2a3a',c2:'#ff8a95',bg:'#14030a',bg2:'#3a0812',
      steps:[
        {k:'ce',id:'ce_capri',d:'Apagón: la sala se va a negro entre rayos rojos y apareces en la interferencia',slow:.5},
        {k:'au',id:'au_capri',d:'Un campo magnético rojo con rayos que le dan vueltas a tu animalito'},
        {k:'wr',id:'capri',d:'Tus respuestas llegan hackeadas: se descomponen en rojo y se arman',words:['Tortuga','Mi abuelita'],slow:.5},
        {k:'ti',id:'ti_capri',d:'«IA Rebelde» en letras rojas que fallan como pantalla'},
        {k:'bu',id:'bu_capri',d:'Tus mensajes con interferencia roja',msg:['Ya hackeé el tablero','No me pueden apagar']},
        {k:'fo',id:'fo_capri',d:'Tu animalito en medio de una tormenta eléctrica'},
        {k:'hz',id:'capri',d:'Un corcel magnético que suelta rayos en la carrera'},
        {k:'pw',id:'capri_st',d:'Robo grande: la pantalla se apaga, la IA «reinicia el sistema» y pasa los puntos a tu equipo',slow:.5}]},
    /* el set del 1.er lugar de noviembre 2026 (se puede regalar: giftSets en tienda.js) */
    lava:{n:'Kaiju volcán',e:'🌋',c:'#ff6b1a',c2:'#ffd23f',bg:'#120605',bg2:'#3a120a',
      steps:[
        {k:'av',id:'lava',n:'Kaiju «Lava»',d:'El kaiju como tu animalito: respira, le laten los ojos, echa vapor y ruge'},
        {k:'ce',id:'ce_kaiju',hide:1,d:'La sala se oscurece, el rayo de lava cruza a la altura de tu fila y, al recogerse, va forjando el borde de tu tarjeta al rojo vivo; tu tarjeta sale detrás y se enfría',slow:.4},
        {k:'au',id:'au_kaiju',d:'Un anillo de lava viva que corre, con un destello que lo recorre y brasas que suben'},
        {k:'wr',id:'kaiju',d:'El rayo de lava barre tu respuesta y cada letra sale justo por donde pasa, al rojo blanco, y se enfría escurriendo',words:['Tortuga','Mi abuelita'],slow:.45},
        {k:'bu',id:'bu_kaiju',d:'El borde de tus mensajes es lava que corre; al mandar, el globo se pone al rojo blanco y escurre gotitas',msg:['¡Ese robo quemó!','Agárrense que viene la lava']},
        {k:'pw',id:'lava_st',d:'Robo grande: el rayo sale de tu logo y barre las fichas robadas; se vuelven lava, gotean a un charco y tu marcador se forja con el total nuevo',slow:.45,lift:50},
        {k:'pw',id:'lava_mv',d:'MVP: tres anillos de lava suben y giran alrededor de tu tarjeta, se cierran sobre ella y estalla; te queda una corona de flamitas'},
        {k:'pw',id:'lava_cl',d:'Ganar sin que les roben: destello, temblor y lluvia de brasas'}]},
    /* el set del 1.er lugar de diciembre 2026 («Holograma», dic 2026; efectos en FXP.holo de j_fxp.js) */
    holo:{n:'Holograma',e:'📡',c:'#2f8cff',c2:'#ffe14d',bg:'#020611',bg2:'#0b2350',
      steps:[
        {k:'ce',id:'ce_holo',hide:1,d:'La sala se apaga, llegan tres drones y con sus conos de luz imprimen tu tarjeta de abajo arriba en holograma azul; parpadea, un barrido amarillo la deja de su color, una mira amarilla la fija y los drones recogen su luz en cuadritos',slow:.5},
        {k:'au',id:'au_holo',d:'Un proyector te echa un cono de luz azul; dos aros de luz giran con un dron, una mira amarilla te sigue y cada tanto una línea de luz te vuelve a imprimir en azul, con rayitas de holograma'},
        {k:'wr',id:'hologr',d:'Cada letra se imprime de abajo arriba con su barrita de luz, parpadea como holograma y un barrido amarillo la deja de su color; al final la palabra da un brinquito de señal letra por letra',words:['Tortuga','Mi abuelita'],slow:.45},
        {k:'ti',id:'ti_holo',d:'«Usuario Desconocido» en letras de luz azul: a ratos se cae la señal y lo cruza un brillo amarillo'},
        {k:'bu',id:'bu_holo',d:'Tus mensajes en una ventanita de holograma que flota; al mandar, se imprime de abajo arriba',msg:['Señal capturada','Nadie sabe quién soy']},
        {k:'fo',id:'fo_holo',d:'Tu animalito en una ciudad de noche con anuncios de holograma, un dron que barre con su luz y una rejilla de luz en el piso'},
        {k:'hz',id:'holo',d:'Un caballo de luz transparente, como de vidrio, con la orilla brillante: lo va proyectando un dron desde arriba y deja una estela de cuadritos de luz'},
        {k:'pw',id:'holo_st',d:'Robo grande: dos drones salen de tu marcador y escanean las fichas robadas; cada una se corta como tele sin señal, su copia de holograma vuela a tu marcador y llena su aro; al final una línea de luz vuelve a imprimir tu marcador',slow:.45,lift:40},
        {k:'pw',id:'holo_mv',d:'MVP: cuatro drones dibujan un espectacular en el cielo, detrás de tu tarjeta se levanta tu animalito gigante de holograma, «Estrella de la noche» en neón, aplausómetros, reflectores y flashes de estreno; al final se dobla y se guarda en tu tarjeta',slow:.5}]}
  };
  const $v=s=>document.querySelector(s),E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LITE=()=>{const c=document.documentElement.classList;return c.contains('lite')||c.contains('tvlow')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
  const CAT={av:'Animalito',ce:'Entrada',au:'Aura',wr:'Letras',ti:'Título',bu:'Burbuja',fo:'Fondo',hz:'Caballo',pw:'Poder'};
  const pieceName=st=>{if(st.n)return st.n;if(st.k==='pw'){const p=typeof PWRM!=='undefined'&&PWRM[st.id];return p?p.n:st.id}
    const x=typeof SHOPM!=='undefined'&&SHOPM[st.k+':'+st.id];return x?String(x.n).replace(/^(Entrada|Aura|Burbuja|Fondo|Letras)(:\s*|\s+)(?!de\b)/,'').replace(/^«|»$/g,''):st.id};

  /* ===== cámara lenta de toda la página ===== */
  const TS=(()=>{let on=false,rate=1,b0=0,v0=0,nid=1,raf=0;const T=new Map(),pn=performance.now.bind(performance),st0=window.setTimeout,ct0=window.clearTimeout,si0=window.setInterval,ci0=window.clearInterval,rf0=window.requestAnimationFrame,an0=Element.prototype.animate;
    const vn=()=>v0+(pn()-b0)*rate;
    const arm=x=>{ct0.call(window,x.r);x.r=st0.call(window,()=>{if(!T.has(x.id))return;if(x.iv){x.at+=x.iv;arm(x)}else T.delete(x.id);try{x.fn.apply(window,x.a)}catch(e){setTimeout(()=>{throw e})}},Math.max(0,(x.at-vn())/rate))};
    const add=(fn,ms,a,iv)=>{if(typeof fn!=='function')return(iv?si0:st0).call(window,fn,ms);const x={id:1e7+nid++,fn,a,at:vn()+(+ms||0),iv:iv?Math.max(4,+ms||0):0,r:0};T.set(x.id,x);arm(x);return x.id};
    const clr=(id,nat)=>{const x=T.get(id);if(x){ct0.call(window,x.r);T.delete(id)}else nat.call(window,id)};
    const anims=()=>{try{return document.getAnimations()}catch(e){return[]}};
    const fix=a=>{try{if(a.__vr==null)a.__vr=a.playbackRate;const w=a.__vr*rate;if(a.playbackRate!==w)a.playbackRate=w}catch(e){}};
    const loop=()=>{raf=0;if(!on||rate===1)return;anims().forEach(fix);raf=rf0.call(window,loop)};
    function install(){if(on)return;on=true;rate=1;b0=pn();v0=b0;
      performance.now=vn;window.setTimeout=(f,ms,...a)=>add(f,ms,a,0);window.setInterval=(f,ms,...a)=>add(f,ms,a,1);
      window.clearTimeout=id=>clr(id,ct0);window.clearInterval=id=>clr(id,ci0);window.requestAnimationFrame=cb=>rf0.call(window,()=>cb(vn()));
      Element.prototype.animate=function(k,o){const a=an0.call(this,k,o);try{a.__vr=a.playbackRate;if(rate!==1)a.playbackRate=a.__vr*rate}catch(e){}return a}}
    function set(r){r=Math.max(.05,+r||1);if(!on||r===rate)return;v0=vn();b0=pn();rate=r;T.forEach(arm);anims().forEach(fix);if(rate!==1&&!raf)raf=rf0.call(window,loop)}
    function uninstall(){if(!on)return;set(1);on=false;performance.now=pn;window.setTimeout=st0;window.setInterval=si0;window.clearTimeout=ct0;window.clearInterval=ci0;window.requestAnimationFrame=rf0;Element.prototype.animate=an0;
      /* lo que quedó esperando sigue con el reloj normal */
      T.forEach(x=>{ct0.call(window,x.r);const left=Math.max(0,x.at-vn());if(x.iv){x.r=0}else st0.call(window,()=>{try{x.fn.apply(window,x.a)}catch(e){}},left)});T.clear()}
    return{install,set,uninstall,rate:()=>rate}})();

  let V=null,RUNID=0;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  function fit(){if(!V)return;const k=Math.min(innerWidth/1280,innerHeight/720);V.stg.style.transform=`translate(${(innerWidth-1280*k)/2}px,${(innerHeight-720*k)/2}px) scale(${k})`}
  function build(S){close(true);const d=document.createElement('div');d.id='vit';d.className='vit';d.setAttribute('role','dialog');d.setAttribute('aria-label','Vitrina del set '+S.n);
    d.style.setProperty('--vc',S.c);d.style.setProperty('--vc2',S.c2);d.style.setProperty('--vbg',S.bg);d.style.setProperty('--vbg2',S.bg2);
    d.innerHTML=`<div class="vt-stg"><div class="vt-bg"></div><div class="vt-floor"></div>
      <header class="vt-hd"><b>${E(S.e)}</b><span>Set «${E(S.n)}»</span></header><ol class="vt-dots">${S.steps.map(s=>`<li title="${E(CAT[s.k])}"></li>`).join('')}</ol>
      <div class="vt-slow" hidden>⏱ CÁMARA LENTA</div>
      <div class="vt-cam"><div class="vt-sc"></div></div>
      <div class="vt-cap" hidden><b></b><span></span></div></div>
      <button type="button" class="vt-x" aria-label="Cerrar la vitrina">✕</button>`;
    document.body.appendChild(d);const stg=d.querySelector('.vt-stg');V={d,stg,S,cam:d.querySelector('.vt-cam'),sc:d.querySelector('.vt-sc'),cap:d.querySelector('.vt-cap'),slow:d.querySelector('.vt-slow')};
    document.body.classList.add('vit-on');d.querySelector('.vt-x').addEventListener('click',()=>close());addEventListener('resize',fit);fit();if(!LITE())TS.install();return V}
  function close(quiet){RUNID++;if(!V)return;try{if(typeof fxStop==='function')fxStop()}catch(e){}try{ENT.stop()}catch(e){}TS.uninstall();removeEventListener('resize',fit);V.d.remove();document.body.classList.remove('vit-on');V=null;if(!quiet)try{window.__vitClosed&&window.__vitClosed()}catch(e){}}
  /* letrero de abajo: «Entrada · Modo Papupistan» y qué hace */
  function cap(st){const c=V.cap;if(!st){c.hidden=true;return}c.querySelector('b').innerHTML=`${st.tag?`<em class="vt-tag">${E(st.tag)}</em> `:''}${E(st.cat||CAT[st.k]||'')} <i>·</i> ${E(pieceName(st))}`;c.querySelector('span').textContent=st.d||'';c.hidden=false;
    c.animate([{opacity:0,transform:'translate(-50%,16px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'})}
  function dot(i){V.d.querySelectorAll('.vt-dots li').forEach((l,j)=>{l.classList.toggle('on',j===i);l.classList.toggle('done',j<i)})}
  /* cambio de escena: lo de antes se va, lo nuevo entra con un empujoncito de cámara */
  async function scene(html,cls){const sc=V.sc;if(sc.firstChild){const a=sc.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});await wait(260)}
    V.cam.style.transform='';V.cam.getAnimations&&V.cam.getAnimations().forEach(a=>a.cancel());sc.className='vt-sc '+(cls||'');sc.innerHTML=html;
    sc.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'});return sc}
  /* zoom a un elemento (para la repetición en cámara lenta): la cámara se queda quieta mientras pasa el efecto */
  async function zoom(el,k,ms,cy){if(!el)return;const cr=V.cam.getBoundingClientRect(),r=el.getBoundingClientRect(),sk=cr.width/1280||1;
    const ox=(r.left+r.width/2-cr.left)/sk,oy=(r.top+r.height/2-cr.top)/sk,to=`translate(${((640-ox)/k).toFixed(1)}px,${(((cy||270)-oy)/k).toFixed(1)}px)`;
    V.cam.style.transformOrigin=`${ox}px ${oy}px`;const a=V.cam.animate([{transform:'none'},{transform:`scale(${k}) ${to}`}],{duration:ms||650,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});await wait((ms||650)+40)}
  async function unzoom(){const a=V&&V.cam.getAnimations&&V.cam.getAnimations();if(a&&a.length){const b=V.cam.animate([{transform:getComputedStyle(V.cam).transform},{transform:'none'}],{duration:420,easing:'ease-in-out',fill:'forwards'});await wait(440);a.forEach(x=>x.cancel());b.cancel()}}
  async function slowOn(r){if(LITE())return;V.slow.hidden=false;V.d.classList.add('slowmo');TS.set(r)}
  function slowOff(){if(!V)return;TS.set(1);V.slow.hidden=true;V.d.classList.remove('slowmo')}
  const eq=st=>{const S=V.S,o={};S.steps.forEach(s=>{if(s.k==='au')o.a=s.id;if(s.k==='ti')o.t=s.id;if(s.k==='wr')o.w=s.id;if(s.k==='fo')o.fo=s.id;if(s.k==='bu')o.bu=s.id;if(s.k==='hz')o.h=s.id});return o};
  const avOf=(fo)=>{if(fo&&typeof avComp==='function')try{return avComp(avJoin(PL.av,'','',fo))}catch(e){}return avSVG(PL.av)};
  const titOf=()=>{const q=eq(),x=q.t&&((typeof SHOPM!=='undefined'&&SHOPM['ti:'+q.t])||(typeof TPTIT!=='undefined'&&TPTIT[q.t]));return x?{t:x.n,c:titCls(q.t)}:null};
  const row=(p,me)=>{const q=me?eq():{},ti=me?titOf():null;return `<li class="${me?'vt-me':''}" data-uid="${me?'vt-me':E(p.n)}"><span class="j-pav${me?auraCls(q.a):''}">${avSVG(p.av)}</span><span class="j-pn"><span>${E(p.n)}${ti?` <em class="j-ptit${ti.c}">«${E(ti.t)}»</em>`:''}</span><small class="good">Listo</small></span></li>`};
  const sala=(me)=>`<div class="vt-sala"><div class="j-team" style="--tc:#1fd1c1"><header><span class="tav">${avSVG('xolo')}</span><div class="j-tnw"><b class="vt-tn">Los Dorados</b><small>3 jugadores</small></div></header><ul class="j-pl">${PALS.map(p=>row(p)).join('')}${me?row(PL,1):''}</ul></div></div>`;

  /* el tablerito del poder: 4 fichas destapadas (A) y 4 tapadas; marcadores de los dos equipos */
  const BA=[['Perro',38],['Gato',24],['Pájaro',14],['Pez',9]];
  const boardHTML=A=>{A=A||BA;const H=[];for(let i=A.length+1;i<=8;i++)H.push(String(i));return `<div class="vt-gm"><div class="vt-tms"><div class="vt-tm t0" style="--tc:#1fd1c1"><span class="tav">${avSVG('xolo')}</span><b>Los Dorados</b><i class="vt-pt">120</i></div>
        <div class="vt-tm t1" style="--tc:#ffb627"><span class="tav">${avSVG(PL.av)}</span><b>Los Veloces</b><i class="vt-pt">40</i></div></div>
        <div class="vt-bd">${A.map((a,i)=>`<div class="vt-tile on"><i>${i+1}</i><b>${E(a[0])}</b><em>${a[1]}</em></div>`).join('')}${H.map(n=>`<div class="vt-tile"><i>${n}</i></div>`).join('')}</div></div>`};
  const roll=(pt,a,b,tm,ms)=>{const t0=performance.now(),f=()=>{const u=Math.min(1,(performance.now()-t0)/(ms||700));pt.textContent=Math.round(a+(b-a)*u);if(u<1&&pt.isConnected)requestAnimationFrame(f)};f();
    if(tm)tm.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.3},{transform:'scale(1)'}],{duration:600})};
  const boardEls=()=>{const sc=V.sc;return{sc,gm:sc.querySelector('.vt-gm'),bd:sc.querySelector('.vt-bd'),tm:[...sc.querySelectorAll('.vt-tm')],pt:[...sc.querySelectorAll('.vt-pt')],tiles:[...sc.querySelectorAll('.vt-tile.on')],all:[...sc.querySelectorAll('.vt-tile')]}};
  /* la tarjeta del MVP del final, en grande */
  const mvpHTML=()=>`<div class="vt-mvc"><b class="vt-mvt">⭐ MVP</b><div class="vt-mvp"><span class="sh-av j-pav vt-big${auraCls(eq().a)}">${avOf()}</span></div><b class="vt-nm">${E(PL.n)}</b><small>Se robó 85 puntos</small></div>`;
  /* ===== las escenas ===== */
  const SC={
    async ce(st){const sc=await scene(sala(1),'vs-ce'),li=()=>sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala'),q=eq(),ti=titOf();
      /* st.hide: su fila no se ve hasta que la entrada la «revela» (como en la sala de verdad) */
      const go=async()=>{const el=li();if(!el)return;if(st.hide)el.style.opacity='0';await ENT.fx(st.id,el,{room,snd:(n,v)=>{try{sfr(n,v)}catch(e){}},p:{n:PL.n,t:ti?ti.t:'',tc:ti?ti.c.trim():'',av:PL.av,au:q.a},reveal:st.hide?()=>{el.style.opacity=''}:undefined});el.style.opacity=''};
      li().style.opacity='0';await wait(600);if(!st.hide)li().style.opacity='';await go();await wait(400);
      if(st.slow&&!LITE()){await zoom(li(),1.22,650,330);await slowOn(st.slow);await go();slowOff();await wait(300);await unzoom()}await wait(400)},
    async av(st){await scene(`<div class="vt-au"><span class="j-pav vt-big">${avSVG(st.id)}</span><div class="vt-small"><small>Así se ve en la sala</small><ul class="j-pl">${row(PL,1)}</ul></div></div>`,'vs-au');await wait(4600)},
    async au(st){await scene(`<div class="vt-au"><span class="j-pav vt-big${auraCls(st.id)}">${avOf()}</span><div class="vt-small"><small>Así se ve en la sala</small><ul class="j-pl">${row(PL,1)}</ul></div></div>`,'vs-au');await wait(5000)},
    async wr(st){const sc=await scene(`<div class="vt-wr wrp w-${E(st.id)}"><div class="vt-who"><span class="j-pav${auraCls(eq().a)}">${avOf()}</span><b>${E(PL.n)}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
      const say=async w=>{box.removeAttribute('data-win');box.innerHTML=cellsHTML(w);const ms=wrIn(box,st.id)||0;await wait(Math.max(1400,ms)+900)};
      await wait(500);for(const w of st.words||['Tortuga'])await say(w);
      if(st.slow&&!LITE()){box.innerHTML=cellsHTML(' ');await zoom(box,1.25);await slowOn(st.slow);await say((st.words||['Tortuga'])[0]);slowOff();await unzoom()}},
    async ti(st){const ti=titOf()||{t:pieceName(st),c:''};await scene(`<div class="vt-ti"><span class="j-pav vt-mid${auraCls(eq().a)}">${avOf()}</span><b class="vt-nm">${E(PL.n)}</b><em class="j-ptit${ti.c}">«${E(ti.t)}»</em><div class="vt-small"><ul class="j-pl">${row(PL,1)}</ul></div></div>`,'vs-ti');await wait(3000)},
    async bu(st){const sc=await scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await wait(400);
      const msgs=[[PALS[0],'¿Quién se los robó?',0]].concat((st.msg||['¡Hola!']).map(m=>[PL,m,1]));
      /* st.fx: la burbuja trae su propio efecto al mandar (p. ej. «Tiempo borrado», ATB.bu); con st.slow se repite en cámara lenta */
      const fx=st.fx&&!LITE()?st.fx:null;
      const say=async(p,m,me)=>{const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');d.innerHTML=`<span class="j-pav${me?auraCls(eq().a):''}">${avSVG(p.av)}</span><span class="${me?'shop-bu '+E(st.id.replace(/^bu_/,'bu-')):'vt-pb'}"><p><b>${E(p.n)}</b>${E(m)}</p></span>`;ch.appendChild(d);
        const p2=d.querySelector('.shop-bu p');if(me&&fx&&p2){await wait(60);try{fx(p2)}catch(e){}await wait(1700);return}
        d.animate([{opacity:0,transform:'translateY(24px) scale(.9)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.9,.3,1.3)',fill:'both'});if(p2){p2.classList.remove('tic');void p2.offsetWidth;p2.classList.add('tic');
          /* las burbujas con algo más al mandar (p. ej. «Borde de lava»: gotitas de verdad y vapor) */
          if(me&&!LITE())for(const k in FXP){const P=FXP[k];if(P&&P.buId===st.id&&P.bu)try{P.bu(p2)}catch(e){}}}await wait(1100)};
      for(const [p,m,me] of msgs)await say(p,m,me);
      if(fx&&st.slow){await slowOn(st.slow);await say(PL,st.slowMsg||'Otra vez, más lento',1);slowOff()}
      await wait(fx?900:1300)},
    async fo(st){await scene(`<div class="vt-fo"><span class="j-pav vt-big">${avOf(st.id)}</span></div>`,'vs-fo');await wait(3200)},
    async hz(st){const q=eq(),L=[{uid:'vt-me',name:PL.n,av:PL.av,team:0,au:q.a,hz:st.id,rt:2000},{uid:'vt-o',name:PALS[0].n,av:PALS[0].av,team:1,au:-1,hz:'',rt:2240}];
      const sc=await scene(`<div class="vt-hz"></div>`,'vs-hz'),box=sc.querySelector('.vt-hz');
      box.innerHTML=raceHTML(L,[PL.av,PALS[0].av],['#ff2d8a','#1fd1c1']);await wait(500);try{raceRun(box,L,!LITE())}catch(e){}await wait(3600)},
    async pw(st){const pw=typeof PWRM!=='undefined'&&PWRM[st.id];if(!pw||!FXP[pw.fx]||!FXP[pw.fx][pw.m])return wait(400);
      if(pw.m==='mv')return SC.mv(st,FXP[pw.fx].mv);
      /* st.lift: sube el tablerito (px) para que lo que gotea abajo (el charco de Lava) no tape el letrero */
      const A=BA,brd=()=>st.lift?boardHTML().replace('<div class="vt-gm">',`<div class="vt-gm" style="position:relative;top:${-st.lift}px">`):boardHTML();
      const run=async()=>{const sc=V.sc,bd=sc.querySelector('.vt-bd'),tm=sc.querySelector('.vt-tm.t1'),pt=tm.querySelector('.vt-pt'),tiles=[...sc.querySelectorAll('.vt-tile.on')],tot=A.reduce((s,a)=>s+a[1],0);
        pt.textContent='40';const back=()=>roll(pt,40,40+tot,tm);
        await FXP[pw.fx][pw.m]({t:1,pts:tot,bd,sc:pt,tiles,gm:[sc.querySelector('.vt-gm')],vit:1,lite:LITE(),onBack:back,el:sc.querySelector('.vt-tm.t1 .tav')})};
      await scene(brd(),'vs-pw');await wait(900);await run();await wait(700);
      if(st.slow&&!LITE()){await scene(brd(),'vs-pw');await wait(500);await zoom(V.sc.querySelector('.vt-gm'),1.12,0,270-(st.lift||0));await slowOn(st.slow);await run();slowOff();await wait(300);await unzoom()}},
    /* MVP: su tarjeta del final, en grande */
    async mv(st,f){await scene(mvpHTML(),'vs-mv');await wait(700);const el=V.sc.querySelector('.vt-mvp');try{await f({el,lite:LITE(),vit:1})}catch(e){}await wait(600);
      if(st.slow&&!LITE()){await scene(mvpHTML(),'vs-mv');await wait(400);await zoom(V.sc.querySelector('.vt-mvp'),1.15);await slowOn(st.slow);try{await f({el:V.sc.querySelector('.vt-mvp'),lite:false,vit:1})}catch(e){}slowOff();await wait(300);await unzoom()}},
    /* final: todo junto */
    async end(){const q=eq(),ti=titOf(),S=V.S;await scene(`<div class="vt-end"><span class="j-pav vt-big${auraCls(q.a)}">${avOf(q.fo)}</span><div><b class="vt-nm">${E(PL.n)}</b>${ti?`<em class="j-ptit${ti.c}">«${E(ti.t)}»</em>`:''}
      <ul class="vt-list">${S.steps.map(s=>`<li><small>${E(CAT[s.k])}</small>${E(pieceName(s))}</li>`).join('')}</ul></div></div>`,'vs-end');
      V.cap.querySelector('b').innerHTML=`${E(S.e)} Set «${E(S.n)}» completo`;V.cap.querySelector('span').textContent=`${S.steps.length} piezas`;V.cap.hidden=false;await wait(4200)}
  };
  /* ===== set «Atemporal» («Mundo detenido», solo del creador): sus 3 poderes con su propio escenario ===== */
  {const run2=async(st,mk,go)=>{await scene(mk(),'vs-pw');await wait(900);await go();await wait(800);
      if(st.slow&&!LITE()){await scene(mk(),'vs-pw');await wait(500);await zoom(V.sc.querySelector('.vt-gm,.vt-whs'),1.1);await slowOn(st.slow);await go();slowOff();await wait(300);await unzoom()}};
    const PF7=[['Perro',30],['Gato',22],['Pájaro',14],['Pez',10],['Hámster',8],['Conejo',6],['Tortuga',5]];
    const atmPf=st=>run2(st,()=>boardHTML(PF7),async()=>{const B=boardEls(),last=B.all[7],pt=B.pt[1];pt.textContent='40';
      await FXP.atm.pf({t:1,bd:B.bd,all:B.all,last,lite:LITE(),vit:1,onBack:()=>{last.className='vt-tile on';last.innerHTML='<i>8</i><b>Iguana</b><em>3</em>';roll(pt,40,138,B.tm[1],500)}})});
    const atmRm=st=>run2(st,()=>boardHTML(),async()=>{const B=boardEls(),pt=B.pt[1];B.pt[0].textContent='120';pt.textContent='40';
      await FXP.atm.rm({t:1,sc:pt,rv:B.tm[0],rs:B.pt[0],old:'40',lite:LITE(),vit:1,onBack:()=>{pt.textContent='165'}})});
    /* la ruleta: 8 gajos (el primero empieza arriba, como la de verdad) que giran a toda velocidad */
    const WC=['#ff2d8a','#5a1f86','#1fd1c1','#ffb627'],WLB=['×1','×2','×1','×3','×1','×2','×1','×4'],f2=n=>(+n).toFixed(2);
    const wheel=()=>{const R=170,P=a=>`${f2(Math.cos(a*Math.PI/180)*R)} ${f2(Math.sin(a*Math.PI/180)*R)}`;let s='';
      for(let i=0;i<8;i++){const a0=-90+i*45,a1=a0+45,am=a0+22.5,lx=Math.cos(am*Math.PI/180)*112,ly=Math.sin(am*Math.PI/180)*112;
        s+=`<path d="M0 0 L${P(a0)} A${R} ${R} 0 0 1 ${P(a1)} Z" fill="${WC[i%4]}" stroke="#fff5f8" stroke-width="4" stroke-linejoin="round"/><text x="${f2(lx)}" y="${f2(ly)}" transform="rotate(${f2(am+90)} ${f2(lx)} ${f2(ly)})" text-anchor="middle" dominant-baseline="central" font-family="Rubik,sans-serif" font-weight="900" font-size="34" fill="#fff">${WLB[i]}</text>`}
      return `<div class="vt-whs"><div class="vt-rim"></div><div class="vt-wh"><div class="vt-wsp"><svg viewBox="-190 -190 380 380">${s}</svg></div></div><div class="vt-hub"></div><div class="vt-ptr"></div></div>`};
    const atmBr=st=>run2(st,wheel,async()=>{const w=V.sc.querySelector('.vt-wh');
      await FXP.atm.brNow({wheel:w,spin:w.querySelector('.vt-wsp'),lite:LITE(),vit:1,fx:{shake:n=>{try{w.parentNode.animate([{transform:'translate(0,0)'},{transform:`translate(${n/2}px,${-n/3}px)`},{transform:`translate(${-n/2}px,${n/3}px)`},{transform:'translate(0,0)'}],{duration:320})}catch(e){}}}});await wait(900)});
    SETS.atm={n:'Atemporal',e:'🕰️',c:'#ffd36a',c2:'#fff3c4',bg:'#0d0a06',bg2:'#2e2410',
      steps:[{k:'ce',id:'ce_creador',n:'Mundo detenido',hide:1,d:'Entrada: el tiempo se detiene con tu lugar vacío; al regresar, ya estás ahí',slow:.45},
        {k:'au',id:'cr',n:'Instante detenido',d:'Aura: el anillo de oro gira; de pronto el tiempo se detiene (todo gris y quieto) y vuelve a correr'},
        {k:'wr',id:'creador',n:'Ya estaban escritas',words:['Tortuga','Pájaro'],d:'Letras: el tiempo se detiene y, cuando regresa, tu respuesta ya está escrita',slow:.45},
        {k:'ti',id:'tp_creador',n:'Atemporal',d:'Título: oro que brilla y, a ratos, se queda gris un instante'},
        {k:'bu',id:'bu_creador',n:'Globo detenido',msg:['Nadie lo vio 🕰️'],d:'Burbuja: al mandar, el tiempo se detiene dentro del globo y el mensaje ya está'},
        {k:'fo',id:'fo_creador',n:'Ciudad detenida',d:'Fondo: la parvada cruza el atardecer y se queda quieta en el aire cuando pasa la esfera'},
        {k:'hz',id:'creador',n:'Galope congelado',d:'Caballo: a media carrera el tiempo se detiene en su carril y, al regresar, ya va más adelante (llega en su tiempo de verdad)'},
        {k:'pw',id:'atm_pf',fn:atmPf,d:'Tablero perfecto: el tiempo se detiene; al regresar, la última ya está y todo el tablero es de oro',slow:.45},
        {k:'pw',id:'atm_rm',fn:atmRm,d:'Remontada: el tiempo se detiene; al regresar ya van ganando y les cae una corona',slow:.45},
        {k:'pw',id:'atm_br',fn:atmBr,d:'Rompe ruletas: el tiempo se detiene con la ruleta girando; al regresar ya está rota en pedazos',slow:.45}]}}
  /* ===== set «Atemporal» B «Tiempo borrado» (solo del creador): sus poderes con el escenario de la propuesta aprobada (el tablerito
     de 2 marcadores y 8 fichas; la ruleta de 8 gajos de FXP.atmb.whHTML). Mismo orden que el video aprobado de la 7.ª ronda ===== */
  {const BRB=async A=>{await scene(boardHTML(A),'vs-pw');const B=boardEls();B.pt[0].textContent='120';B.pt[1].textContent=A?'140':'40';B.onBack=()=>{B.pt[1].textContent='125'};return B};
    const pwB=(m,A)=>async st=>{let B=await BRB(A);await wait(800);await FXP.atmb[m]({t:1,vit:1,B,lite:LITE()});await wait(900);
      if(st.slow&&!LITE()){B=await BRB(A);await wait(400);await zoom(B.gm,1.1);await slowOn(st.slow);await FXP.atmb[m]({t:1,vit:1,B});slowOff();await wait(400);await unzoom()}};
    const PF8=[['Perro',30],['Gato',22],['Pájaro',14],['Pez',10],['Hámster',8],['Conejo',6],['Tortuga',5]];
    const brB=async st=>{const go=async()=>{const sc=await scene(FXP.atmb.whHTML(),'vs-pw');return sc.querySelector('.atb-wh')};let wh=await go();await wait(1100);await FXP.atmb.br({vit:1,wh,lite:LITE()});await wait(700);
      if(st.slow&&!LITE()){wh=await go();await wait(700);await zoom(wh,1.12);await slowOn(st.slow);await FXP.atmb.br({vit:1,wh});slowOff();await wait(400);await unzoom()}};
    const buFx=p=>{if(typeof ATB!=='undefined')ATB.bu(p)};
    SETS.atmb={n:'Atemporal · Tiempo borrado',e:'🕰️',c:'#e3173f',c2:'#ff6b86',bg:'#0d0610',bg2:'#2a0a1c',
      steps:[{k:'au',id:'crb',n:'Vacío carmesí',d:'Aura: el marco de la dimensión roja; el espacio se desgarra con orillas dentadas, adentro el tiempo corre y todo brinca adelante'},
        {k:'wr',id:'creadorb',n:'El corte',words:['Tortuga','Mi abuelita'],d:'Letras: un corte parte la palabra: arriba va adelantada y abajo atrasada; brincan dos veces y de golpe se juntan',slow:.5},
        {k:'ti',id:'tp_creadorb',n:'Atemporal (carmesí)',d:'Título: «Atemporal» en carmesí, con el brillo de la dimensión roja'},
        {k:'bu',id:'bu_creadorb',n:'Tiempo borrado',msg:['Ni lo viste venir','Para ti ese momento no existió 😎'],fx:buFx,d:'Burbuja: al mandar, el globo no se ve llegar: brinca en fotogramas sueltos con su estela roja y ya está',slow:.5},
        {k:'fo',id:'fo_creadorb',n:'Dimensión carmesí',d:'Fondo: la nebulosa roja con sus estrellas; de vez en cuando un corte la cruza'},
        {k:'ce',id:'ce_creadorb',n:'Tiempo borrado',hide:1,d:'Entrada: ves el futuro; el espacio se desgarra y el tiempo corre; los demás siguen sin darse cuenta y tú llegas a saltos; la dimensión se rompe y ya estás',slow:.5},
        {k:'pw',id:'atmb_st',fn:pwB('st'),d:'Robo grande: ves el futuro; el tablero flota sobre el vacío, los puntos brincan a tu marcador y la dimensión se rompe: ya son tuyos',slow:.5},
        {k:'pw',id:'atmb_rm',fn:pwB('rm'),d:'Remontada: las rondas pasan de un brinco y el tiempo corre cada vez más rápido; la dimensión se rompe y ya van ganando',slow:.5},
        {k:'pw',id:'atmb_pf',fn:pwB('pf',PF8),d:'Tablero perfecto: en el vacío la última se voltea a saltos; la dimensión se rompe y ya está destapada',slow:.5},
        {k:'pw',id:'atmb_br',fn:brB,d:'Rompe ruletas: un hueco del vacío alrededor de la ruleta: se agrieta y se separa a saltos; la dimensión se rompe y ya está rota',slow:.5},
        {k:'hz',id:'creador',n:'Galope congelado',d:'Caballo (el mismo de «Mundo detenido»): a media carrera el tiempo se detiene en su carril y, al regresar, ya va más adelante'}]}}
  async function play(id,o){o=o||{};const S=typeof id==='object'?id:SETS[id];if(!S)return;build(S);const me=++RUNID;
    /* si el set trae animalito (el kaiju), sale con él en todas sus escenas */
    const av0=PL.av,sa=S.steps.find(x=>x.k==='av');if(sa)PL.av=sa.id;
    try{for(let i=0;i<S.steps.length;i++){if(me!==RUNID)return;const st=S.steps[i];dot(i);cap(st);if(o.only&&o.only.indexOf(st.k)<0)continue;const f=st.fn||SC[st.k];if(f)await f(st,api)}
      if(me!==RUNID)return;dot(S.steps.length);await (S.end||SC.end)(S,api)}catch(e){console.warn('vitrina',e)}
    PL.av=av0;if(me===RUNID&&!o.keep)close()}
  /* para las propuestas: otros sets se agregan aquí (SETS[id] = {...}) */
  const api={play,close,SETS,TS,SC,cap:s=>V&&cap(s),scene:(h,c)=>V&&scene(h,c),wait,zoom,unzoom,slowOn,slowOff,build:id=>build(SETS[id]),get V(){return V},
    boardHTML,boardEls,roll,mvpHTML,sala,row,avOf,PL,PALS,LITE,E,eq,titOf,
    /* para las propuestas: un fondo de muestra (formato de FOND, id «fo_» + letras) en el animalito */
    fond:(id,F)=>{FOND[id]=F;return avComp(avJoin(PL.av,'','',id))}};
  try{const q=new URLSearchParams(location.search).get('vit');if(q&&SETS[q]&&!/[?&]vitjs=/.test(location.search))addEventListener('load',()=>setTimeout(()=>{window.__vitDone=0;play(q,{keep:1}).then(()=>{window.__vitDone=1})},600));
    /* la que abre el celular (vitsolo): al cerrarla con ✕ le avisa para que quite la ventanita */
    if(/[?&]vitsolo=1/.test(location.search)){document.documentElement.classList.add('vitsolo');window.__vitClosed=()=>{try{parent.postMessage({vit:'close'},location.origin)}catch(e){}}}}catch(e){}
  return api})();
window.__j.vit=VIT;
