/* ===================== EVENTOS DE TEMPORADA (plan grande, dic 2026) =====================
   Compartido por el celular (index.html, después de tienda.js) y la tele (build.py, después de tienda.js).
   - EVS: el calendario. Fechas grandes (big:1): partida Normal o Especial (preguntas temáticas con «ev» en
     preguntas.json), decoración de todo, misiones y racha del evento, ficha de evento muy rara (da el artículo
     exclusivo) y un secreto escondido. Fechas chicas: regalos por entrar cada día.
   - Para probar fuera de fecha: localStorage «ev-test» = id del evento (o «off» para apagarlos) y «ev-date» = 'AAAA-MM-DD'.
     En la tele también sirve ?ev=navidad en la dirección.
   - La decoración se arma aquí mismo (CSS y capas); en modo ligero (.lite) o teles viejas (.tvlow) va quieta. */
const EVS=[
  /* dic 2026 (lo pidió el dueño): el evento dura todo diciembre hasta el 6 de enero; Navidad y Reyes siguen siendo lo más
     fuerte: en los «días grandes» (hot) la ficha cae 3 veces más fácil (hotX) y hay regalo del día (hotGift). Tienda del
     evento: las piezas de SHOP con ev:'navidad' y evs:1 (diario.js, evShop). */
  {id:'navidad',e:'🎄',n:'Navidad a Reyes',big:1,a:'12-01',b:'01-06',deco:'nav',esp:'Especial de Navidad',
    item:'au:au_navidad',itemN:'Aura «Nevada mágica»',
    hot:{'12-24':'Nochebuena','12-25':'Navidad','12-31':'Fin de año','01-01':'Año Nuevo','01-06':'Día de Reyes'},hotX:3,hotGift:150,
    /* probabilidad de la ficha (ver CLAUDE.md, «Decisiones de la noche»): por partida, por pregunta del día y por misión.
       Con el evento más largo (37 días) se bajó para que siga siendo de panzazo (~55-60 % jugando seguido) */
    tok:{g:.005,q:.008,m:.03},
    egg:{c:300,h:'Hay un secreto navideño escondido en la app. Nadie te va a decir dónde… pero dicen que hay que pegarle con ganas.'},
    msn:[{k:'evg',n:5,c:150,t:'Juega 5 partidas Especiales de Navidad'},{k:'hits',n:40,c:180,t:'Atina 40 respuestas'},
      {k:'qd',n:10,c:150,t:'Contesta 10 preguntas del día'},{k:'ones',n:12,c:180,t:'Atina 12 veces la respuesta #1'},
      {k:'wins',n:8,c:220,t:'Gana 8 partidas',it:'ti:ti_navidad'},{k:'evd',n:10,c:300,t:'Juega 10 días distintos del evento',it:'ti:ti_reyes'}],
    rch:[[3,60],[5,100],[7,150,'ti:ti_posada'],[10,200],[14,400],[21,600]]},
  /* fechas chicas: regalo por entrar cada día (fichas); el último día uno más grande */
  {id:'reyes0',e:'👑',n:'Día de la Candelaria',a:'02-02',b:'02-02',gift:[60]},
  {id:'amor',e:'💘',n:'Día del Amor y la Amistad',a:'02-12',b:'02-14',gift:[30,30,80]},
  {id:'ninos',e:'🧸',n:'Día del Niño',a:'04-28',b:'04-30',gift:[30,30,80]},
  {id:'mamas',e:'🌷',n:'Día de las Mamás',a:'05-08',b:'05-10',gift:[30,30,80]},
  {id:'maestros',e:'🍎',n:'Día del Maestro',a:'05-15',b:'05-15',gift:[50]},
  {id:'patrias',e:'🇲🇽',n:'Fiestas Patrias',a:'09-14',b:'09-16',gift:[30,30,100]},
  {id:'muertos',e:'💀',n:'Día de Muertos',a:'10-31',b:'11-02',gift:[30,30,100]}];
const EVM={};EVS.forEach(e=>EVM[e.id]=e);
/* SETS CON CADENA DE MISIONES (v91): el set «Papupistan» se gana con 7 misiones seguidas, aparte de las normales. Se abre una
   nueva cada 3 días (desde a) y solo cuando ya terminaste la anterior; cada una cuenta desde que se abrió para ti. Hasta el
   31 de dic. (b). Del 27 al 31 (shop) las piezas 1 a buy que falten se compran ahí mismo a price fichas. Lo lleva diario.js. */
const SETCH={};   /* dic 2026: «Papupistan» ya no va por misiones (es regalo, ver SETG en tienda.js); la cadena se queda para otros sets */
/* de qué misión de cadena sale una pieza ('ti:ti_papu' → texto) o '' */
function setTxt(key){for(const id in SETCH){const S=SETCH[id],i=S.msn.findIndex(z=>z.it===key);if(i>=0)return `${S.e} Misión ${i+1} de ${S.msn.length} de «${S.n}» (diciembre): ${S.msn[i].t}`+(i<S.buy?` · del 27 al 31 de dic. también se compra (${S.price} monedas)`:'')}
  const ps=typeof psTxt==='function'?psTxt(key):'';if(ps)return ps;
  const g=typeof setGOf==='function'?setGOf(key):'';return g?`🎁 Regalo especial · set «${SETG[g].n}» (solo lo regala el creador)`:''}
const evLS=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
(function(){try{const m=/[?&]ev=([a-z0-9]+)/.exec(location.search);if(m)localStorage.setItem('ev-test',m[1])}catch(e){}})();
const evToday=()=>{const t=evLS('ev-date');if(/^\d{4}-\d\d-\d\d$/.test(t))return new Date(t+'T12:00:00');return new Date()};
const evMD=d=>String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const evIn=(md,a,b)=>a<=b?md>=a&&md<=b:md>=a||md<=b;
/* el evento de hoy (o null). Con ev-test se fuerza uno (para probarlo y para las demos). */
function evNow(d){d=d||evToday();const t=evLS('ev-test');if(t==='off')return null;if(t&&EVM[t])return EVM[t];const md=evMD(d);return EVS.find(e=>evIn(md,e.a,e.b))||null}
/* llave de esta vez del evento (navidad-2026 dura del 24 dic 2026 al 6 ene 2027) */
function evKey(e,d){d=d||evToday();if(!e)return '';let y=d.getFullYear();if(e.a>e.b&&evMD(d)<=e.b)y--;if(evLS('ev-test')===e.id&&!evIn(evMD(d),e.a,e.b))y=d.getFullYear();return e.id+'-'+y}
/* qué día del evento es (0 = el primero) y cuántos faltan */
function evDay(e,d){d=d||evToday();if(!e)return 0;const k=evKey(e,d),y=+k.split('-').pop(),[m,dd]=e.a.split('-').map(Number),s=new Date(y,m-1,dd,12);return Math.max(0,Math.round((d-s)/864e5))}
function evLen(e){const[m1,d1]=e.a.split('-').map(Number),[m2,d2]=e.b.split('-').map(Number),s=new Date(2001,m1-1,d1),f=new Date(e.a>e.b?2002:2001,m2-1,d2);return Math.round((f-s)/864e5)+1}
function evLeft(e,d){return e?Math.max(0,evLen(e)-1-evDay(e,d)):0}
/* ¿hoy es un «día grande» del evento (Nochebuena, Navidad…)? da su nombre o '' */
function evHot(e,d){return e&&e.hot&&e.hot[evMD(d||evToday())]||''}
/* ¿esta pregunta se puede usar? las de evento solo en su evento y en partida Especial */
const evQOk=(q,esp)=>!q.ev||(!!esp&&q.ev===esp&&!!evNow()&&evNow().id===q.ev);

/* ===================== DECORACIÓN ===================== */
const EVDECO={};
EVDECO.nav=(function(){
  const u=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
  /* guirnalda: cable que cuelga y foquitos que prenden alternados (SMIL: sirve en Chrome 79) */
  const G=(anim)=>{const C=['#ff3b5c','#ffd23f','#2fd27a','#3fa9ff','#ff9a3c','#fff6d0'];let s='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="40" viewBox="0 0 240 40"><path d="M0 6Q60 30 120 6T240 6" fill="none" stroke="#1f5a34" stroke-width="3"/><path d="M0 6Q60 30 120 6T240 6" fill="none" stroke="#2e7d4a" stroke-width="1.2"/>';
    for(let i=0;i<6;i++){const x=20+i*40,t=x/240,y=6+24*Math.sin(Math.PI*((x%120)/120))*0.92,c=C[i];
      s+=`<g transform="translate(${x} ${y.toFixed(1)})"><rect x="-3" y="-2" width="6" height="5" rx="1" fill="#5b6b5f"/><ellipse cx="0" cy="9" rx="5.5" ry="8" fill="${c}"><${anim?'animate':'set'} attributeName="opacity" ${anim?`values="1;.35;1" dur="1.6s" begin="${(i%2)*.8}s" repeatCount="indefinite"`:'to="1"'}/></ellipse><ellipse cx="-1.8" cy="6" rx="1.6" ry="2.6" fill="#fff" opacity=".7"/></g>`}
    return s+'</svg>'};
  /* copitos de nieve (dos tamaños) */
  const F=(n,sz,seed)=>{let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}">`;for(let i=0;i<n;i++){const r=(Math.sin((i+seed)*91.7)*43758.5)%1,q=(Math.sin((i+seed)*37.3)*24634.6)%1,x=Math.abs(r)*sz,y=Math.abs(q)*sz,rr=1+Math.abs((r*7)%1)*2.2;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="#fff" opacity="${(.45+Math.abs(q*3)%.5).toFixed(2)}"/>`}return s+'</svg>'};
  /* gorrito de nieve para encima de las tarjetas */
  const CAP='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="22" viewBox="0 0 200 22" preserveAspectRatio="none"><path d="M0 9Q8 0 20 4T45 5T70 3T96 6T122 3T150 5T176 3T200 7V12Q192 22 182 14Q175 21 166 13Q158 20 150 13Q140 22 128 13Q118 19 108 12Q98 21 88 13Q78 20 68 12Q58 21 48 13Q38 20 28 12Q18 21 10 13Q4 19 0 14Z" fill="#fbfdff"/><path d="M0 9Q8 0 20 4T45 5T70 3T96 6T122 3T150 5T176 3T200 7" fill="none" stroke="#d8e8ff" stroke-width="1.5"/></svg>';
  /* ramas de pino con esferas para las esquinas de abajo */
  const PINO='<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140" viewBox="0 0 220 140"><g stroke="#123d24" stroke-width="3" stroke-linejoin="round"><path d="M-10 140L40 70L20 72L70 20L55 24L110 0L95 30L120 25L90 70L115 66L70 120L95 118L60 140Z" fill="#1f6b3d"/><path d="M-10 140L30 95L60 60L80 30" fill="none" stroke="#2e8a50" stroke-width="2"/></g><circle cx="78" cy="62" r="13" fill="#ff3b5c" stroke="#7a1022" stroke-width="3"/><circle cx="73" cy="57" r="4" fill="#fff" opacity=".6"/><circle cx="42" cy="104" r="11" fill="#ffd23f" stroke="#8a6410" stroke-width="3"/><circle cx="38" cy="100" r="3.5" fill="#fff" opacity=".6"/><circle cx="100" cy="22" r="9" fill="#3fa9ff" stroke="#14477a" stroke-width="3"/><path d="M78 49v-6M42 93v-5M100 13v-5" stroke="#c9a23a" stroke-width="3"/></svg>';
  const css=
  ':root[data-ev=nav] .ev-garl{position:fixed;left:0;right:0;top:0;height:30px;z-index:60;pointer-events:none;background:'+u(G(1))+' repeat-x 0 0/auto 30px}'+
  ':root.lite[data-ev=nav] .ev-garl,:root.tvlow[data-ev=nav] .ev-garl{background-image:'+u(G(0))+'}'+
  ':root[data-ev=nav] .ev-snow{position:fixed;left:0;right:0;top:-100vh;height:200vh;z-index:1;pointer-events:none;background:'+u(F(26,260,1))+' 0 0/260px 260px repeat,'+u(F(14,410,7))+' 40px 90px/410px 410px repeat;opacity:.55;animation:evsnow 26s linear infinite}'+
  '@keyframes evsnow{from{transform:translateY(0)}to{transform:translateY(50%)}}'+
  ':root.lite[data-ev=nav] .ev-snow,:root.tvlow[data-ev=nav] .ev-snow{animation:none;opacity:.25}'+
  ':root[data-ev=nav] .ev-pino{position:fixed;bottom:0;width:150px;height:96px;z-index:2;pointer-events:none;background:'+u(PINO)+' no-repeat 0 100%/contain}'+
  ':root[data-ev=nav] .ev-pino.l{left:-14px}:root[data-ev=nav] .ev-pino.r{right:-14px;transform:scaleX(-1)}'+
  ':root[data-ev=nav] .ev-cap{position:absolute;left:-3px;right:-3px;top:-9px;height:16px;z-index:3;pointer-events:none;background:'+u(CAP)+' 0 0/100% 100% no-repeat;filter:drop-shadow(0 2px 1px rgba(0,0,0,.25))}'+
  /* en el celular la barra de abajo tapa las ramas: van más chiquitas y más arriba */
  ':root[data-ev=nav] body:not(.ev-tv) .ev-pino{width:92px;height:60px;bottom:calc(var(--navh,64px) - 6px);opacity:.92}'+
  ':root[data-ev=nav] body:not([data-v=home]):not(.ev-tv) .ev-pino{bottom:0}'+
  /* chip del evento */
  '.ev-chip{display:inline-flex;align-items:center;gap:.35em;padding:.15em .7em;border-radius:999px;background:linear-gradient(90deg,#c8102e,#1f7a45);color:#fff;font-weight:800;font-size:.85em;box-shadow:0 0 0 2px #ffd23f inset}';
  return{css,cap:1};
})();
let EVON=null;const evQ=s=>Array.prototype.slice.call(document.querySelectorAll(s));
/* prende la decoración del evento de hoy (o la quita). caps = dónde ponerle nieve encima a las tarjetas */
function evDecoApply(caps){const e=evNow(),de=e&&e.deco&&EVDECO[e.deco],root=document.documentElement;
  if(!de){if(EVON){root.removeAttribute('data-ev');evQ('.ev-deco,.ev-cap').forEach(x=>x.remove());EVON=null}return null}
  if(!document.getElementById('evcss')){const st=document.createElement('style');st.id='evcss';st.textContent=de.css;document.head.appendChild(st)}
  root.setAttribute('data-ev',e.deco);
  if(!document.querySelector('.ev-deco')){const d=document.createElement('div');d.className='ev-deco';d.setAttribute('aria-hidden','true');d.innerHTML='<div class="ev-snow"></div><div class="ev-garl"></div><div class="ev-pino l"></div><div class="ev-pino r"></div>';document.body.appendChild(d)}
  (caps||[]).forEach(sel=>evQ(sel).forEach(el=>{if(el.querySelector(':scope>.ev-cap'))return;if(getComputedStyle(el).position==='static')el.style.position='relative';const i=document.createElement('i');i.className='ev-cap';i.setAttribute('aria-hidden','true');el.appendChild(i)}));
  EVON=e;return e}

/* ===================== PREGUNTA DEL DÍA (plan grande, dic 2026) =====================
   Una encuesta al día, igual para todos (QDQ[día % largo]; en un evento grande, sus propias). Lo que contesta cada quien
   lo ve su grupo y, en la tele, se junta con el modo encuesta para armar preguntas nuevas (ENCQ, ver j_ev.js).
   Ojo: no cambiar el orden ni quitar (la tele las guarda por número); las nuevas van al final. */
const QDQ=['Algo que haces nada más despertar','Un antojo que se te hace agua la boca','Algo que siempre traes en la bolsa o mochila','Una palabra que dices mucho',
  'Algo que te da pena hacer en público','Un lugar de tu casa donde te gusta estar','Algo que haces cuando no puedes dormir','Un postre que no rechazarías nunca',
  'Algo que te recuerda a tu infancia','Una tarea de la casa que odias','Algo que harías si te sacaras la lotería','Un apodo cariñoso que se usa en tu familia',
  'Algo que se te antoja un domingo en la mañana','Una canción para cantar a todo pulmón','Algo que tu mamá siempre te decía','Un olor que te encanta',
  'Algo que haces mientras esperas en una fila','Una botana para ver el futbol','Algo que siempre se pierde en tu casa','Un lugar para ir de vacaciones en familia',
  'Algo que llevas a una fiesta','Una excusa para llegar tarde','Algo que te pone nervioso','Una fruta que te encanta',
  'Algo que haces el primer día del año','Un sabor de helado','Algo que haces cuando se va la luz','Un consejo de la abuela',
  'Algo que compras y nunca usas','Un programa de tele que veías de niño','Algo que no puede faltar en una carne asada','Un juego del recreo',
  'Algo que haces para quitarte el estrés','Una comida que preparas cuando hay visitas','Algo que le dirías a tu yo de niño','Un animal que te da miedo',
  'Algo que haces en el baño además de bañarte','Una cosa que siempre se te olvida en el súper','Algo que te hace sentir importante','Un regalo que nunca falla',
  'Algo que se dice en una reunión familiar','Un lugar para una primera cita','Algo que te gustaría aprender','Un pan dulce de la panadería',
  'Algo que haces cuando estás feliz','Una cosa que no le prestas a nadie','Algo que se hace en una boda','Un superhéroe que te cae bien',
  'Algo que haces el fin de quincena','Un deporte que te gustaría practicar','Algo que se escucha en la calle de tu colonia','Un antojito de la calle',
  'Algo que te hace llorar de risa','Una costumbre de tu familia','Algo que llevas cuando sales de viaje','Un aparato que no podrías dejar',
  'Algo que dices cuando te pegas en el dedito del pie (sin groserías)','Una cosa que te gusta del lugar donde vives','Algo que haces antes de un examen','Un color para pintar tu cuarto'];
EVM.navidad.qdq=['Algo que pides en tu carta de Navidad','Algo que no puede faltar en la cena de Nochebuena','Un propósito de Año Nuevo','Algo que se hace en una posada',
  'Algo que encuentras en la rosca de Reyes','Un villancico que todos se saben','Algo que pides con las 12 uvas','Algo que se pone en el nacimiento',
  'Un regalo que te dieron y no te gustó','Algo que haces en las vacaciones de diciembre','Algo que se rellena en la piñata','Algo que tomas cuando hace frío',
  'Algo que te regala la tía de siempre','Algo que se hace el 31 de diciembre a la medianoche'];
/* la pregunta del día de una fecha: {i: número (para guardarla), q: texto} */
function qdOf(d){d=d||evToday();const e=evNow(d),n=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,1))/864e5);
  if(e&&e.qdq){const j=((n%e.qdq.length)+e.qdq.length)%e.qdq.length;return{i:QDQ.length+EVS.indexOf(e)*100+j,q:e.qdq[j],ev:e.id}}
  const j=((n%QDQ.length)+QDQ.length)%QDQ.length;return{i:j,q:QDQ[j]}}
