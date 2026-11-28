/* ===================== LOGROS, TÍTULOS, AURAS Y CABALLOS (iguales en todas las pantallas) =====================
   Cada celular guarda su propio perfil (no hay cuentas): lo que ganó, sus contadores y lo que trae puesto. */
const RAR=[{k:'com',n:'Común',c:'#9aa3b8'},{k:'poc',n:'Poco común',c:'#35e08a'},{k:'rar',n:'Raro',c:'#3b9bff'},{k:'epi',n:'Épico',c:'#a855f7'},
  {k:'leg',n:'Legendario',c:'#ffb020'},{k:'mit',n:'Mítico',c:'#ff5ce1'},{k:'sec',n:'Secreto',c:'#b3122e'}];
/* k: contador del perfil; goal: cuánto hace falta. Los secretos no dicen cómo se ganan hasta que los sacas. */
const LOGROS=[
  {id:'novato',r:0,n:'Novato',d:'Termina tu primera partida',k:'games',goal:1},
  {id:'acierto',r:0,n:'Primer acierto',d:'Atina tu primera respuesta',k:'hits',goal:1},
  {id:'inquieto',r:0,n:'Dedo inquieto',d:'Tócale al botón antes del ¡YA!',k:'fouls',goal:1},
  {id:'chismoso',r:0,n:'Chismoso',d:'Manda 10 mensajes en las juntas',k:'msgs',goal:10},
  {id:'veloz',r:1,n:'Dedo veloz',d:'Gana el botón 5 veces',k:'bz',goal:5},
  {id:'ladron',r:1,n:'Ladronzuelo',d:'Atina una respuesta en un robo',k:'steals',goal:1},
  {id:'fiel',r:1,n:'Fiel',d:'Juega 5 partidas',k:'games',goal:5},
  {id:'atinado',r:1,n:'Atinado',d:'Atina 15 respuestas',k:'hits',goal:15},
  {id:'cazador',r:2,n:'Cazador de la #1',d:'Atina la respuesta #1 diez veces',k:'ones',goal:10},
  {id:'ganador',r:2,n:'Ganador',d:'Gana 3 partidas',k:'wins',goal:3},
  {id:'colmena',r:2,n:'Mente colmena',d:'Atina justo después de una junta de tu equipo',k:'hive',goal:1},
  {id:'comodinero',r:2,n:'Comodinero',d:'Tu equipo usa los 3 comodines en una partida',k:'cmd3',goal:1},
  {id:'rey',r:3,n:'Rey del botón',d:'Gana el botón 50 veces',k:'bz',goal:50},
  {id:'maestro',r:3,n:'Robo maestro',d:'Atina 5 robos',k:'steals',goal:5},
  {id:'limpio',r:3,n:'Tablero limpio',d:'Tu equipo destapa todo el tablero sin ninguna ✕',k:'clean',goal:1},
  {id:'supergiro',r:3,n:'Súper giro',d:'Avienta la ruleta con muchísima fuerza',k:'sup',goal:1},
  {id:'rayo',r:4,n:'Rayo',d:'Gana el botón en menos de 0.18 s',k:'rayo',goal:1},
  {id:'guante',r:4,n:'Guante blanco',d:'Atina 3 robos en una sola partida',k:'steal3',goal:1},
  {id:'relperf',r:4,n:'Relámpago perfecto',d:'Haz 150 puntos o más tú solo en la Ronda Relámpago',k:'fm150',goal:1},
  {id:'piedad',r:4,n:'Sin piedad',d:'Gana por 300 puntos o más',k:'win300',goal:1},
  {id:'rompe',r:5,n:'Rompe ruletas',d:'Rompe la ruleta',k:'brk',goal:1},
  {id:'invicto',r:5,n:'Invicto',d:'Gana 5 partidas seguidas',k:'streak',goal:5},
  {id:'perfecto',r:5,n:'Perfecto',d:'Gana una partida sin que tu equipo tenga ni una ✕',k:'perfect',goal:1},
  {id:'gente',r:5,n:'Y la gente dijo…',d:'Tu equipo hace 200 puntos en la Ronda Relámpago',k:'fm200',goal:1},
  {id:'gemelos',r:6,n:'Gemelos',d:'Tocar el botón en el mismo milisegundo que alguien del otro equipo',k:'twin',goal:1},
  {id:'tigres',r:6,n:'Tres tristes tigres',d:'Tocar el botón en exactamente 0.333 s',k:'t333',goal:1},
  {id:'filo',r:6,n:'Al filo',d:'En la última ronda, atinar en el último segundo y que tu equipo gane',k:'edge',goal:1},
  {id:'destino',r:6,n:'Ruleta del destino',d:'Romper la ruleta y que caiga en ×4',k:'brk4',goal:1},
  {id:'remontada',r:6,n:'Remontada imposible',d:'Ganar después de ir 200 puntos abajo antes de la última ronda',k:'comeback',goal:1}];
const LGM={};LOGROS.forEach(l=>LGM[l.id]=l);
/* premios que se equipan: aura (una por rareza que tengas), caballo (legendario o más) y letras (mítico o más) */
const HORSES=[{id:'',n:'Normal',r:-1},{id:'fuego',n:'Caballo de fuego',r:4},{id:'uni',n:'Unicornio arcoíris',r:5},{id:'fant',n:'Caballo fantasma',r:6}];
const WRITES=[{id:'',n:'Normales',r:-1},{id:'oro',n:'Letras de oro',r:5},{id:'rayo',n:'Letras de rayo',r:6}];
/* títulos que no salen de logros: el de campeón de temporada (lo da la pantalla) y los de la tienda */
const TPTIT={tp_campeon:{n:'Campeón de temporada',r:5,c:' tit-camp'},tp_creador:{n:'El Creador',r:6,c:' tit-cre'}};
/* cosas del creador del juego: solo se activan en su perfil con su código */
const CRE={a:'cr',w:'creador',h:'creador',fo:'fo_creador',bu:'bu_creador',ce:'ce_creador'};
const shopIt=(k,id)=>{try{return shopGet(k,id)}catch(e){return null}};
const lgTitle=id=>LGM[id]?LGM[id].n:TPTIT[id]?TPTIT[id].n:(shopIt('ti',id)||{}).n||'';
/* aura alrededor del animalito: clase según la rareza */
const lgAu=a=>typeof a==='string'&&a.slice(0,3)==='lg_'&&LGM[a.slice(3)]&&LGM[a.slice(3)].r>=4&&LGAU[a.slice(3)];
const lgW=w=>typeof w==='string'&&/^lg[a-z]+$/.test(w)&&lgAu('lg_'+w.slice(2)),lgB=b=>typeof b==='string'&&/^bu_lg[a-z]+$/.test(b)&&lgAu('lg_'+b.slice(5));
const auraCls=a=>typeof a==='string'?(a===CRE.a?' aura aus-creador':lgAu(a)?' aura aul-'+a.slice(3):shopIt('au',a)?' aura aus-'+a.slice(3):''):a>=0&&a<RAR.length?' aura aura-'+RAR[a].k:'';
/* lo que un jugador trae puesto, ya revisado (para que nadie mande cosas raras) */
function eqClean(e){e=e&&typeof e==='object'?e:{};const S=(k,v)=>typeof v==='string'&&shopIt(k,v)?v:'';
  return{t:LGM[e.t]||TPTIT[e.t]||S('ti',e.t)?e.t:'',a:Number.isInteger(e.a)&&e.a>=0&&e.a<RAR.length?e.a:S('au',e.a)||(e.a===CRE.a||lgAu(e.a)?e.a:-1),h:HORSES.some(x=>x.id===e.h)?e.h:S('hz',e.h)||(e.h===CRE.h?CRE.h:''),w:WRITES.some(x=>x.id===e.w)?e.w:S('wr',e.w)||(e.w===CRE.w||lgW(e.w)?e.w:''),
    sk:S('sk',e.sk),ac:S('ac',e.ac),fo:S('fo',e.fo)||(e.fo===CRE.fo?CRE.fo:''),bu:S('bu',e.bu)||(e.bu===CRE.bu||lgB(e.bu)?e.bu:''),ce:S('ce',e.ce)||(e.ce===CRE.ce?CRE.ce:'')}}
/* identificador corto y estable de cada pregunta (para recordar cuáles ya vio cada celular) */
function qid(q){const s=String(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
/* títulos míticos y secretos: se mueven poquito */
const titCls=id=>{const r=LGM[id]?LGM[id].r:TPTIT[id]?-2:(shopIt('ti',id)||{r:-1}).r;return r===-2?TPTIT[id].c:r>=5?' tit-'+RAR[r].k:''};

/* ===================== AURA PROPIA DE CADA LOGRO (legendarios, míticos y secretos) =====================
   c: los dos colores · g: anillo que gira detrás · e: el emoji de la esquina · t: qué tan rápido late */
const LGAU={
  rayo:{c:['#ffe600','#00e5ff'],e:'⚡',t:.5,f:1},
  guante:{c:['#ffffff','#b8c7d9'],e:'🧤',t:2.6},
  relperf:{c:['#ffd23f','#8b5cf6'],e:'✨',g:'conic-gradient(#ffd23f,#8b5cf6,#ffd23f,#8b5cf6,#ffd23f)',s:4,lw:['#ffd23f','#d9c2ff']},
  piedad:{c:['#ff2a2a','#2a0000'],e:'💥',t:1.1,lw:['#ff3b3b','#ffb0a0']},
  rompe:{c:['#ff5c9a','#3fe0cc'],e:'🎡',g:'conic-gradient(#ff5c9a 0 12.5%,#ffd23f 0 25%,#3fe0cc 0 37.5%,#5b8cff 0 50%,#ff5c9a 0 62.5%,#ffd23f 0 75%,#3fe0cc 0 87.5%,#5b8cff 0)',s:1.6},
  invicto:{c:['#3b6dff','#ffd23f'],e:'🛡️',t:1.8,lw:['#9db8ff','#ffd23f']},
  perfecto:{c:['#ff5ce1','#5fe06a'],e:'💯',g:'conic-gradient(#ff5c9a,#ffd23f,#5fe06a,#3fe0cc,#8b5cf6,#ff5c9a)',s:2.4},
  gente:{c:['#3fe0cc','#ff5c9a'],e:'📣',t:1.4},
  gemelos:{c:['#ff5ce1','#00e5ff'],e:'👯',g:'conic-gradient(#ff5ce1 0 50%,#00e5ff 0)',s:2},
  tigres:{c:['#ff8a00','#1a1a1a'],e:'🐯',g:'repeating-conic-gradient(#ff8a00 0 10deg,#1a1a1a 10deg 20deg)',s:5,lw:['#ff8a00','#ffd23f']},
  filo:{c:['#ffffff','#ff1744'],e:'🗡️',t:.35,f:1},
  destino:{c:['#6a1bff','#ffd23f'],e:'🔮',g:'conic-gradient(from 0deg,#14002e,#6a1bff,#ffd23f 8%,#14002e 16%,#6a1bff)',s:2.8,lw:['#c9a8ff','#ffd23f']},
  remontada:{c:['#22c55e','#ffd23f'],e:'🚀',t:1.2}};
(function(){if(typeof document==='undefined'||!document.head)return;let s='';
  for(const id in LGAU){const a=LGAU[id],c=a.c,k='aul-'+id;
    s+=`.${k}{position:relative;isolation:isolate;box-shadow:0 0 0 3px ${c[0]},0 0 14px ${c[0]},0 0 28px ${c[1]}aa;animation:${k} ${a.t||2.2}s ${a.f?'steps(2,end)':'ease-in-out'} infinite}`+
      `@keyframes ${k}{50%{box-shadow:0 0 0 3px ${c[1]},0 0 20px ${c[1]},0 0 36px ${c[0]}aa}}`+
      (a.g?`.${k}::before{content:'';position:absolute;top:-6px;right:-6px;bottom:-6px;left:-6px;z-index:-1;border-radius:50%;background:${a.g};animation:aulSpin ${a.s||3}s linear infinite}`:'')+
      `.${k}::after{content:'${a.e}';position:absolute;right:-7px;top:-9px;font-size:15px;line-height:1;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}`+
      `.prof-dot.${k}::after{display:none}`;
    const tc=(a.lw||c)[0],gc=(a.lw||c)[1],t=a.f?.7:a.t||2,w='w-lg'+id,L=`.j-say.${w} #saytx .l2-c,.wrp.${w} .l2-c`;
    s+=`${L}{color:${tc};text-shadow:0 0 6px ${tc},0 0 16px ${gc};animation:wl-${id} ${t}s ${a.f?'steps(2,end)':'ease-in-out'} infinite}@keyframes wl-${id}{50%{color:${gc};text-shadow:0 0 8px ${gc},0 0 18px ${tc}}}`+
      `.j-say.${w} #saytx .l2-c:nth-child(3n+2),.wrp.${w} .l2-c:nth-child(3n+2){animation-delay:-${(t/3).toFixed(2)}s}.j-say.${w} #saytx .l2-c:nth-child(3n),.wrp.${w} .l2-c:nth-child(3n){animation-delay:-${(t*2/3).toFixed(2)}s}`;
    const B=`.chat-m .bub.bu-lg${id} p,.shop-bu.bu-lg${id} p`;
    s+=`${B}{background:linear-gradient(135deg,${c[0]}55,${c[1]}77),#17123a;color:#fff;box-shadow:inset 0 0 0 2px ${c[0]},0 0 12px ${c[1]}99}.chat-m .bub.bu-lg${id} p::before,.shop-bu.bu-lg${id} p::before{content:'${a.e} '}.chat-m .bub.bu-lg${id} p b{color:${tc}}`}
  s+='.prof-dot[class*="aul-"]::before{top:-2px!important;right:-2px!important;bottom:-2px!important;left:-2px!important}@keyframes aulSpin{to{transform:rotate(1turn)}}.lite [class*="aul-"],.lite [class*="aul-"]::before,.lite [class*="w-lg"] .l2-c{animation:none!important}';
  const st=document.createElement('style');st.id='aul-css';st.textContent=s;document.head.appendChild(st)})();
/* ===================== NOMBRES: uno por persona, sin groserías ===================== */
const NMB=['pendej','verga','chinga','mierda','cabron','marica','zorra','culero','mamon','ojete','estupid','imbecil','idiota','pinche','puto','puta','perra','culo','joto','pito','caca','teta','coño','polla','follar','porno','nazi','hitler','fuck','shit','bitch','pussy','dick','nigg','sexo','mames','huev','naco','gorda','gordo','feo','fea','tonto','tonta'];
const nmNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[4@]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[5$]/g,'s').replace(/7/g,'t');
/* regresa [error] o [null, nombre limpio] */
function nmCheck(s){s=String(s||'').replace(/\s+/g,' ').trim();if(s.length<2)return['Escribe por lo menos 2 letras.'];if(s.length>14)return['Máximo 14 letras.'];
  let ok=true;try{ok=new RegExp('^[\\p{L}\\p{N} ._\'-]+$','u').test(s)}catch(e){ok=/^[A-Za-zÀ-ÿ0-9 ._'-]+$/.test(s)}if(!ok)return['Solo letras, números y espacios.'];
  const w=nmNorm(s),wj=w.replace(/[^a-zñ]/g,''),ws=w.split(/[^a-zñ]+/);
  if(NMB.some(b=>b.length>=5?wj.includes(b):ws.includes(b)||wj===b))return['Ese nombre no se vale, ponte otro.'];return[null,s]}

/* colores de cada aura: la carrera de caballos los usa para la estela */
const AUCOL={au_menta:['#3fe0cc','#c8fbeb'],au_neon:['#ff2bd6','#00e5ff'],au_hielo:['#bfe9ff','#7fd4ff'],au_corazon:['#ff5c9a','#ffc2d9'],au_galaxia:['#6a3cff','#c9a8ff'],au_oro:['#ffd23f','#ffb020'],
  au_fantasma:['#dce6ff','#9fb2ff'],au_prisma:['#ff5ce1','#3fe0cc'],au_sol:['#ffb020','#ff8a00'],au_selva:['#22c55e','#5fe06a'],au_fuego:['#ff5a00','#ffb020'],au_tormenta:['#6a3cff','#ffffff'],au_oceano:['#1e9bff','#3fd0ff'],au_sombra:['#5b3c88','#2a1f3d']};
function auraCol(a){try{if(typeof a==='string'){if(a===CRE.a)return['#ffd23f','#ff5ce1'];if(a.slice(0,3)==='lg_'&&LGAU[a.slice(3)])return LGAU[a.slice(3)].c;return AUCOL[a]||null}
  if(a>=0&&a<RAR.length)return[RAR[a].c,'#ffffff']}catch(e){}return null}
