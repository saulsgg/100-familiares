/* ===================== LOGROS, TÍTULOS, AURAS Y CABALLOS (iguales en todas las pantallas) =====================
   Cada celular guarda su propio perfil (no hay cuentas): lo que ganó, sus contadores y lo que trae puesto. */
const RAR=[{k:'com',n:'Común',c:'#9aa3b8'},{k:'poc',n:'Poco común',c:'#35e08a'},{k:'rar',n:'Raro',c:'#3b9bff'},{k:'epi',n:'Épico',c:'#a855f7'},
  {k:'leg',n:'Legendario',c:'#ffb020'},{k:'mit',n:'Mítico',c:'#ff5ce1'},{k:'sec',n:'Secreto',c:'#b3122e'}];
/* k: contador del perfil; goal: cuánto hace falta. Los secretos no dicen cómo se ganan hasta que los sacas (hi: su historia).
   Rarezas: legendario = aura con animación leve · mítico = difícil y bien animado · secreto = muy difícil, con historia.
   Hay menos secretos que míticos. Si un logro sale fácil, el juego lo baja de rareza solo (ver RADJ más abajo). */
const LOGROS=[
  {id:'novato',r:0,n:'Novato',d:'Termina tu primera partida',k:'games',goal:1},
  {id:'acierto',r:0,n:'Primer acierto',d:'Atina tu primera respuesta',k:'hits',goal:1},
  {id:'boton1',r:0,n:'¡Mío!',d:'Gana el botón por primera vez',k:'bz',goal:1},
  {id:'inquieto',r:0,n:'Dedo inquieto',d:'Tócale al botón antes del ¡YA!',k:'fouls',goal:1},
  {id:'chismoso',r:0,n:'Chismoso',d:'Manda 10 mensajes en las juntas',k:'msgs',goal:10},
  {id:'giro',r:0,n:'Primer giro',d:'Gira la ruleta por primera vez',k:'spins',goal:1},
  {id:'manoamano',r:0,n:'Mano a mano',d:'Juega tu primer Cara a cara',k:'cara',goal:1},
  {id:'veloz',r:1,n:'Dedo veloz',d:'Gana el botón 5 veces',k:'bz',goal:5},
  {id:'ladron',r:1,n:'Ladronzuelo',d:'Atina una respuesta en un robo',k:'steals',goal:1},
  {id:'fiel',r:1,n:'Fiel',d:'Juega 5 partidas',k:'games',goal:5},
  {id:'atinado',r:1,n:'Atinado',d:'Atina 15 respuestas',k:'hits',goal:15},
  {id:'triunfo',r:1,n:'Primer triunfo',d:'Gana tu primera partida',k:'wins',goal:1},
  {id:'cuates',r:1,n:'Ojo para la #1',d:'Atina la respuesta #1 tres veces',k:'ones',goal:3},
  {id:'ruletero',r:1,n:'Ruletero',d:'Gira la ruleta 25 veces',k:'spins',goal:25},
  {id:'duelista',r:1,n:'Duelista',d:'Gana 3 duelos de Cara a cara',k:'duel',goal:3},
  {id:'doscasas',r:1,n:'Dos casas',d:'Juega en los dos grupos: Familia y Amigos',k:'casas',set:'grp',goal:2},
  {id:'cazador',r:2,n:'Cazador de la #1',d:'Atina la respuesta #1 diez veces',k:'ones',goal:10},
  {id:'ganador',r:2,n:'Ganador',d:'Gana 3 partidas',k:'wins',goal:3},
  {id:'colmena',r:2,n:'Mente colmena',d:'Atina justo después de una junta de tu equipo',k:'hive',goal:1},
  {id:'comodinero',r:2,n:'Comodinero',d:'Tu equipo usa los 3 comodines en una partida',k:'cmd3',goal:1},
  {id:'constante',r:2,n:'De la casa',d:'Juega 15 partidas',k:'games',goal:15},
  {id:'enciclo',r:2,n:'Enciclopedia',d:'Atina 60 respuestas',k:'hits',goal:60},
  {id:'nariz',r:2,n:'Por una nariz',d:'Gana el botón en una foto final (el 2° llega a menos de 0.025 s)',k:'photo',goal:1,pr:'fondo «Línea de meta»'},
  {id:'racha',r:2,n:'En racha',d:'Gana el botón 3 veces seguidas en una partida',k:'bzrun',goal:3},
  {id:'temporadista',r:2,n:'Temporadista',d:'Juega en 3 temporadas distintas (3 meses diferentes)',k:'temps',set:'tms',goal:3},
  {id:'rey',r:3,n:'Rey del botón',d:'Gana el botón 50 veces',k:'bz',goal:50},
  {id:'maestro',r:3,n:'Robo maestro',d:'Atina 5 robos',k:'steals',goal:5},
  {id:'limpio',r:3,n:'Tablero limpio',d:'Tu equipo destapa todo el tablero sin ninguna ✕',k:'clean',goal:1},
  {id:'supergiro',r:3,n:'Súper giro',d:'Avienta la ruleta con muchísima fuerza',k:'sup',goal:1},
  {id:'triunfador',r:3,n:'Triunfador',d:'Gana 10 partidas',k:'wins',goal:10},
  {id:'jinete',r:3,n:'Jinete',d:'Gana 5 fotos finales con el botón',k:'photo',goal:5,pr:'caballo «Pinto»'},
  {id:'podio',r:3,n:'Podio',d:'Queda entre los 3 primeros de una temporada',k:'podio',set:'tp',goal:1,pr:'entrada «Podio»'},
  {id:'rayo',r:4,n:'Rayo',d:'Gana el botón en menos de 0.18 s',k:'rayo',goal:1},
  {id:'guante',r:4,n:'Guante blanco',d:'Atina 3 robos en una sola partida',k:'steal3',goal:1},
  {id:'relperf',r:4,n:'Relámpago perfecto',d:'Haz 150 puntos o más tú solo en la Ronda Relámpago',k:'fm150',goal:1},
  {id:'piedad',r:4,n:'Sin piedad',d:'Gana por 300 puntos o más',k:'win300',goal:1},
  {id:'trueno',r:4,n:'Mano de trueno',d:'Gana el botón 150 veces',k:'bz',goal:150},
  {id:'sabio',r:4,n:'El sabio',d:'Atina 250 respuestas',k:'hits',goal:250},
  {id:'asalto',r:4,n:'Asalto perfecto',d:'Atina 20 robos',k:'steals',goal:20},
  {id:'barrida',r:4,n:'Barrida',d:'Tu equipo deja el tablero limpio 5 veces',k:'clean',goal:5},
  {id:'helios',r:4,n:'Daitaku Helios',d:'Resuelve el acertijo del sol: son 3 pasos y aquí abajo va saliendo la pista de cada uno',k:'helios',goal:3,pr:'caballo «Daitaku Helios»',
    pasos:[{n:'La corredora escondida',p:'Entre los animalitos se esconden unos secretos: toca varias veces el título de su hoja… y escoge a la que corre con el número 1.'},
      {n:'A calentar en la pista',p:'Una corredora entrena: gana el botón 3 veces en una misma partida trayendo puesta a la Potranca.'},
      {n:'El nombre del sol',p:'Helios es el sol en griego. En una junta, escríbele a tu equipo el nombre del sol.'}]},
  {id:'imparable',r:4,n:'Imparable',d:'Gana el botón 5 veces seguidas en una partida',k:'bzrun',goal:5},
  {id:'gigantes',r:4,n:'Mata gigantes',d:'Gana un Cara a cara contra el campeón de la temporada (el de la corona 👑)',k:'giant',goal:1},
  {id:'rompe',r:5,n:'Rompe ruletas',d:'Rompe la ruleta',k:'brk',goal:1},
  {id:'invicto',r:5,n:'Invicto',d:'Gana 5 partidas seguidas',k:'streak',goal:5},
  {id:'perfecto',r:5,n:'Perfecto',d:'Gana una partida sin que tu equipo tenga ni una ✕',k:'perfect',goal:1},
  {id:'gente',r:5,n:'Y la gente dijo…',d:'Tu equipo hace 200 puntos en la Ronda Relámpago',k:'fm200',goal:1},
  {id:'remontada',r:5,n:'Remontada imposible',d:'Gana después de ir 200 puntos abajo antes de la última ronda',k:'comeback',goal:1},
  {id:'luz',r:5,n:'Velocidad luz',d:'Gana el botón en menos de 0.14 s',k:'luz',goal:1},
  {id:'travieso',r:5,n:'Travieso',d:'Tócale al botón antes del ¡YA! 60 veces',k:'fouls',goal:60,pr:'animalito mítico «Chispita», el ayudante travieso'},
  {id:'muralla',r:5,n:'Muralla',d:'Gana 10 Cara a cara seguidos (sin perder ni empatar ninguno)',k:'duelMax',goal:10},
  {id:'bicampeon',r:5,n:'Bicampeón',d:'Queda en 1er lugar de la temporada dos meses seguidos',k:'camps',f:p=>lgCamps(p&&p.tp),goal:2,pr:'caballo «Corona de oro»'},
  {id:'gemelos',r:6,n:'Gemelos',d:'Tocar el botón en el mismo milisegundo que alguien del otro equipo',k:'twin',goal:1,
    hi:'Cuentan que la primera noche que se jugó, dos primos tocaron el botón tan al mismo tiempo que la pantalla se quedó pensando quién había ganado. Desde entonces el botón se acuerda de cada pareja que lo vuelve a hacer.'},
  {id:'tigres',r:6,n:'Tres tristes tigres',d:'Tocar el botón en exactamente 0.333 s',k:'t333',goal:1,
    hi:'Tres tristes tigres tragaban trigo en un trigal, y cada uno tardaba justo un tercio de segundo en decirlo. Si tu dedo llega en 0.333 s, los tigres te aceptan como el cuarto.'},
  {id:'filo',r:6,n:'Al filo',d:'En la última ronda, atinar en el último segundo y que tu equipo gane',k:'edge',goal:1,
    hi:'Última ronda, el reloj a punto de tronar y todo el tablero en juego. Casi todos se congelan; solo los de sangre fría escriben en el último segundo… y le atinan.'},
  {id:'destino',r:6,n:'Ruleta del destino',d:'Romper la ruleta y que caiga en ×4',k:'brk4',goal:1,
    hi:'La ruleta guarda un secreto: cuando alguien la rompe, a veces el destino la deja caer en el ×4. Muy poca gente lo ha visto con sus propios ojos.'},
  {id:'mente',r:6,n:'Mente de cien',d:'En la Ronda Relámpago, que todas tus respuestas sean la número 1',k:'mente',goal:1,
    hi:'Dicen que cuando se levantaron las encuestas de este juego hubo alguien que contestó igualito que la mayoría en todas las preguntas. Nunca se supo quién fue. Si en la Ronda Relámpago todas tus respuestas son la número 1, a lo mejor eras tú.'}];
/* rareza que tenía un logro antes de cambiarlo de lugar (a quien ya lo tenía se le respeta y se le compensa) */
const OLDR={remontada:6};
const LGM={};LOGROS.forEach(l=>LGM[l.id]=l);
/* contadores de los logros de la ruleta, el Cara a cara y las rachas del botón (los usan el celular y la pantalla):
   p = el perfil · e = lo que avisó la pantalla · regresa true si era de estos.
   Las rachas guardan la mejor (bzrun, duelMax: en varios aparatos se queda la más alta, ver PSMX en nube.js) y la racha
   de duelos que va en curso es de cada aparato (p.drun, no se suma entre aparatos). */
function lgCount(p,e,v){v=v||{};const c=p.c,add=k=>{c[k]=(c[k]||0)+1};
  switch(e){
    case 'spin':add('spins');return true;
    /* duelo de Cara a cara: lo jugaste; si lo ganaste suma y sigue tu racha (perder o empatar la corta) */
    case 'duel':add('cara');if(v.won){add('duel');p.drun=(+p.drun||0)+1;c.duelMax=Math.max(c.duelMax||0,p.drun);if(v.giant)add('giant')}else p.drun=0;return true;
    /* botones ganados seguidos en una partida (se guarda la mejor racha) */
    case 'bzrun':{const n=Math.min(99,Math.floor(+v.n||0));if(n>(c.bzrun||0))c.bzrun=n;return true}
    /* el robo más grande que has contestado (para «Mi tarjeta») */
    case 'robo':{const n=Math.min(99999,Math.floor(+v.pts||0));if(n>(c.roboMax||0))c.roboMax=n;return true}}
  return false}
/* cuánto llevas de un logro: un contador (k), cuántas cosas distintas (set: grupos, meses, temporadas con premio) o una cuenta (f) */
function lgVal(p,l){p=p||{};const c=p.c||{};if(l.f)return +l.f(p)||0;if(l.set){const o=p[l.set];return o&&typeof o==='object'?Object.keys(o).length:0}
  return l.k==='streak'?(+c.streakMax||0):(+c[l.k]||0)}
/* cuántos meses seguidos quedaste en 1er lugar de la temporada (tp = {mes: lugar}) */
function lgCamps(tp){tp=tp&&typeof tp==='object'?tp:{};const M=Object.keys(tp).filter(m=>+tp[m]===1&&/^\d{4}-\d{2}$/.test(m)).map(m=>+m.slice(0,4)*12+(+m.slice(5)-1)).sort((a,b)=>a-b);
  let best=0,run=0;M.forEach((x,i)=>{run=i&&x===M[i-1]+1?run+1:i&&x===M[i-1]?run:1;best=Math.max(best,run)});return best}
/* al terminar una partida: en qué grupo (Familia o Amigos) y en qué temporada (mes) jugaste */
function lgGame(p,v){v=v||{};if(v.grp==='fam'||v.grp==='ami'){p.grp=p.grp&&typeof p.grp==='object'?p.grp:{};p.grp[v.grp]=1}
  if(typeof v.m==='string'&&/^\d{4}-\d{2}$/.test(v.m)){p.tms=p.tms&&typeof p.tms==='object'?p.tms:{};p.tms[v.m]=1}}
/* ganaste el botón en una foto final: el 2° llegó a menos de 25 ms (igual que la foto de la carrera) */
const lgPhoto=(list,uid)=>!!(list&&list[0]&&list[1]&&list[0].uid===uid&&list[1].rt-list[0].rt<25);
/* ===================== RAREZA QUE SE AJUSTA SOLA =====================
   El servidor propio cuenta cuántos jugadores tienen cada logro (solo números, sin nombres). Si un logro lo tiene
   demasiada gente para lo raro que es, baja de rareza: nunca sube y baja a lo más 2 escalones.
   RCAP: la parte de los jugadores que puede tener un logro de cada rareza. Hace falta un mínimo de jugadores y de gente con el logro. */
const RCAP=[1,.85,.65,.45,.3,.2,.12],RMIN={n:6,h:3};
let RADJ=(()=>{try{const o=JSON.parse(localStorage.getItem('bt-rar')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}})();
/* rareza de hoy de un logro */
const lgR=id=>{const l=LGM[id];if(!l)return-1;const a=RADJ[id];return Number.isInteger(a)&&a>=Math.max(0,l.r-2)&&a<l.r?a:l.r};
function rarCalc(cn){const o={};if(!cn||!(cn.n>=RMIN.n)||!cn.c||typeof cn.c!=='object')return o;
  LOGROS.forEach(l=>{const h=+cn.c[l.id]||0;if(h<RMIN.h)return;let r=l.r;while(r>Math.max(0,l.r-2)&&h/cn.n>RCAP[r])r--;if(r<l.r)o[l.id]=r});return o}
/* con el conteo que llega del servidor: regresa true si algo bajó */
function rarSet(cn){const o=rarCalc(cn);let ch=false;for(const id in o)if(o[id]<lgR(id)){RADJ[id]=o[id];ch=true}
  if(ch)try{localStorage.setItem('bt-rar',JSON.stringify(RADJ))}catch(e){}return ch}
/* rareza con la que se queda quien ya tenía el logro (se respeta lo que valía cuando lo sacó) */
const lgKept=(p,id)=>{const k=p&&p.achr&&p.achr[id];return Number.isInteger(k)?Math.max(k,lgR(id)):lgR(id)};
/* a quien se le bajó un logro: fichas por la diferencia (según lo difícil que era) y se queda con todo lo que le dio */
function rarComp(p){p.achr=p.achr&&typeof p.achr==='object'?p.achr:{};p.achc=p.achc&&typeof p.achc==='object'?p.achc:{};let coin=0;const L=[];
  for(const id in p.ach){const l=LGM[id];if(!l)continue;if(!Number.isInteger(p.achr[id]))p.achr[id]=OLDR[id]!=null?OLDR[id]:lgR(id);
    const e=lgR(id),pd=Number.isInteger(p.achc[id])?p.achc[id]:p.achr[id];
    if(e<pd){const n=COIN.ach[pd]-COIN.ach[e];coin+=n;p.achc[id]=e;L.push({l,from:pd,to:e,n})}}
  return{coin,L}}
/* lo que se manda para el conteo (solo qué logros y cuántas partidas) */
const rarCensus=p=>({a:Object.keys(p&&p.ach||{}).filter(k=>LGM[k]),g:+(p&&p.c&&p.c.games)||0});
/* premios que se equipan: aura (una por rareza que tengas), caballo (legendario o más) y letras (mítico o más) */
const HORSES=[{id:'',n:'Normal',r:-1},{id:'fuego',n:'Caballo de fuego',r:4},{id:'uni',n:'Unicornio arcoíris',r:5},{id:'fant',n:'Caballo fantasma',r:6},{id:'helios',n:'Daitaku Helios',r:-1,lg:'helios'},{id:'pinto',n:'Pinto',r:-1,lg:'jinete'},{id:'corona',n:'Corona de oro',r:-1,lg:'bicampeon'}];
const WRITES=[{id:'',n:'Normales',r:-1},{id:'oro',n:'Letras de oro',r:5},{id:'rayo',n:'Letras de rayo',r:6}];
/* títulos que no salen de logros: el de campeón de temporada (lo da la pantalla) y los de la tienda */
const TPTIT={tp_campeon:{n:'Campeón de temporada',r:5,c:' tit-camp'},tp_torneo:{n:'Campeón del torneo',r:5,c:' tit-camp'},tp_creador:{n:'Atemporal',r:6,c:' tit-atm'},tp_diamante:{n:'Diamante',r:5,c:' tit-dia'},tp_67:{n:'6-7',r:6,c:' tit-67'}};
/* ===== CLASIFICATORIA (plan grande, dic 2026; demo): rangos por puntos de rango (RP). Bronce a Diamante con 3 divisiones
   (III, II, I) de 50 RP cada una y arriba de todo «6-7». Lo comparten el celular (clas.js) y la tele (j_clas.js). ===== */
const RKT=[{k:'br',n:'Bronce',c:'#d08a4e',e:'🥉'},{k:'pl',n:'Plata',c:'#cfd8e3',e:'🥈'},{k:'or',n:'Oro',c:'#ffd23f',e:'🥇'},{k:'pt',n:'Platino',c:'#5ee0d0',e:'💠'},{k:'di',n:'Diamante',c:'#8fb8ff',e:'💎'},{k:'67',n:'6-7',c:'#ff2d8a',e:'🔥'}];
const RKDIV=50,RKTOP=15*RKDIV,RKPL=5;
const rkTierFl=t=>t*3*RKDIV;
function rkOf(rp){rp=Math.max(0,Math.floor(+rp||0));if(rp>=RKTOP)return{t:5,d:0,fl:RKTOP,nx:null,rp};const t=Math.floor(rp/(3*RKDIV)),d=3-Math.floor((rp-rkTierFl(t))/RKDIV);
  return{t,d,fl:rkTierFl(t)+(3-d)*RKDIV,nx:rkTierFl(t)+(4-d)*RKDIV,rp}}
const rkName=r=>{const t=r&&r.t|0;if(!(t>=0&&t<RKT.length))return '';return RKT[t].n+(t<5&&r.d>=1&&r.d<=3?' '+['I','II','III'][r.d-1]:'')};
/* insignia del rango (el nombre se arma aquí, nunca con texto que llegue de fuera) */
function rkBadge(r,sm){if(!r)return '';const t=r.t|0;if(!(t>=0&&t<RKT.length))return '';const T=RKT[t],pl=r.pl|0;
  return `<span class="rkb rk-${T.k}${sm?' sm':''}" style="--rk:${T.c}"><i aria-hidden="true">${pl?'🎯':T.e}</i>${pl?`Colocación ${Math.min(pl,RKPL)}/${RKPL}`:rkName(r)}</span>`}
/* el rango guardado en el perfil (PF.rk): lo usan el celular (clas.js) y quien juega desde la pantalla (j_clas.js) */
const RKPRZ=[40,80,120,200,300,500];
function rkNorm(r,m){r=r&&typeof r==='object'?r:{};r.s=typeof r.s==='string'&&/^\d{4}-\d{2}$/.test(r.s)?r.s:m;r.rp=Math.max(0,Math.floor(+r.rp||0));r.pl=Math.max(0,Math.min(RKPL,r.pl|0));
  r.pr=Math.max(0,Math.min(2,r.pr|0));r.best=Math.max(r.rp,Math.floor(+r.best||0));r.top=r.top==null?-1:Math.max(-1,Math.min(5,r.top|0));r.n=Math.max(0,r.n|0);
  r.ids=Array.isArray(r.ids)?r.ids.filter(x=>typeof x==='string').slice(-30):[];r.past=r.past&&typeof r.past==='object'&&!Array.isArray(r.past)?r.past:{};return r}
/* cambio de mes: insignia con lo más alto que llegaste y los puntos a la mitad; devuelve {s,b,c} si hubo premio */
function rkRoll(r,m){if(r.s===m)return null;let o=null;
  if(r.n>0&&r.pl>=RKPL){const b=rkOf(r.best);r.past[r.s]={t:b.t,d:b.d};o={s:r.s,b,c:RKPRZ[b.t]||0}}
  r.s=m;r.rp=Math.floor(r.rp/2);r.best=r.rp;r.n=0;r.pr=0;return o}
/* lo que una partida le hace al rango: colocación (doble al ganar, mitad al perder), protección al subir y títulos */
function rkGame(r,cp){const b0=rkOf(r.rp),pl0=r.pl,plc=pl0<RKPL;let d=Math.max(-12,Math.min(40,cp|0)),prot=0;
  if(plc){d=d>0?d*2:Math.round(d/2);r.pl++}
  let rp=Math.max(0,r.rp+d);
  if(!plc&&d<0&&r.pr>0&&b0.t>0&&rp<rkTierFl(b0.t)){rp=rkTierFl(b0.t);r.pr--;prot=1}
  const a=rkOf(rp);if(!plc&&a.t>b0.t)r.pr=2;
  r.rp=rp;r.n++;r.best=Math.max(r.best,rp);const t0=r.top;if(r.pl>=RKPL)r.top=Math.max(r.top,a.t);
  const up=r.pl>=RKPL&&!plc&&(a.t>b0.t||a.t===b0.t&&a.d<b0.d),dn=!plc&&(a.t<b0.t||a.t===b0.t&&a.d>b0.d),done=plc&&r.pl>=RKPL;
  return{d,b0,a,plc,done,up,dn,prot,pl:r.pl,dia:r.top>=4&&t0<4,s67:r.top>=5&&t0<5}}
/* lo que se enseña de tu rango (en la sala y en la presentación) */
function rkPub(r){if(!r||!r.n&&!r.pl&&r.top<0)return null;const o=rkOf(r.rp);return{t:o.t,d:o.d,pl:r.pl<RKPL?r.pl:0,rp:r.pl<RKPL?0:r.rp}}

/* cosas del creador del juego: solo se activan en su perfil con su código */
const CRE={a:'cr',w:'creador',h:'creador',fo:'fo_creador',bu:'bu_creador',ce:'ce_creador'};
const shopIt=(k,id)=>{try{return shopGet(k,id)}catch(e){return null}};
const lgTitle=id=>LGM[id]?LGM[id].n:TPTIT[id]?TPTIT[id].n:(shopIt('ti',id)||{}).n||'';
/* aura alrededor del animalito: clase según la rareza */
const lgAu=a=>typeof a==='string'&&a.slice(0,3)==='lg_'&&LGM[a.slice(3)]&&LGM[a.slice(3)].r>=4&&LGAU[a.slice(3)];
const lgW=w=>typeof w==='string'&&/^lg[a-z]+$/.test(w)&&lgAu('lg_'+w.slice(2)),lgB=b=>typeof b==='string'&&/^bu_lg[a-z]+$/.test(b)&&lgAu('lg_'+b.slice(5));
/* «auv»: las auras que ya tienen su dibujo nuevo (auras.js las arma y deja la lista en window.AUV) */
const auvC=k=>{try{return window.AUV&&window.AUV[k]?' auv':''}catch(e){return''}};
const auraCls=a=>typeof a==='string'?(a===CRE.a?' aura aus-creador'+auvC('creador'):lgAu(a)?' aura aul-'+a.slice(3)+auvC(a.slice(3)):shopIt('au',a)?' aura aus-'+a.slice(3)+auvC('s:'+a.slice(3)):''):a>=0&&a<RAR.length?' aura aura-'+RAR[a].k+auvC(RAR[a].k):'';
/* lo que un jugador trae puesto, ya revisado (para que nadie mande cosas raras) */
/* ===== COSMÉTICOS QUE EVOLUCIONAN (plan grande, dic 2026; demo): maestría del aura (nivel 1 a 3, el que se enseña) y color de
   energía (solo en nivel 3). eq.ms = {l, c}. La cuenta la lleva el celular (evo.js); aquí solo se limpia y se dibuja. ===== */
const MSCOL=[{n:'Original',c:'#ffd23f'},{n:'Rosa',c:'#ff2d8a'},{n:'Turquesa',c:'#1fd1c1'},{n:'Dorado',c:'#ffb627'},{n:'Morado',c:'#b06cff'}];
const msClean=m=>m&&typeof m==='object'?{l:Math.max(1,Math.min(3,m.l|0)),c:Math.max(0,Math.min(MSCOL.length-1,m.c|0))}:{l:1,c:0};
const msCls=e=>{const m=e&&e.ms;if(!m||!((m.l|0)>=2)||e.a==null||e.a===-1)return '';return ' aum'+Math.min(3,m.l|0)+((m.l|0)>=3&&(m.c|0)>0&&(m.c|0)<MSCOL.length?' aumc'+(m.c|0):'')};
/* el fondo que va en el id del animalito: «Tormenta eléctrica» con su efecto especial prendido es fo_caprig */
const foFx=e=>e&&e.fo==='fo_capri'&&e.fg?'fo_caprig':e&&e.fo||'';
function eqClean(e){e=e&&typeof e==='object'?e:{};const S=(k,v)=>typeof v==='string'&&shopIt(k,v)?v:'';
  return{t:LGM[e.t]||TPTIT[e.t]||S('ti',e.t)?e.t:'',a:Number.isInteger(e.a)&&e.a>=0&&e.a<RAR.length?e.a:S('au',e.a)||(e.a===CRE.a||lgAu(e.a)?e.a:-1),h:HORSES.some(x=>x.id===e.h)?e.h:S('hz',e.h)||(e.h===CRE.h?CRE.h:''),w:WRITES.some(x=>x.id===e.w)?e.w:S('wr',e.w)||(e.w===CRE.w||lgW(e.w)?e.w:''),
    sk:S('sk',e.sk),ac:S('ac',e.ac),fo:S('fo',e.fo)||(e.fo===CRE.fo?CRE.fo:''),bu:S('bu',e.bu)||(e.bu===CRE.bu||lgB(e.bu)?e.bu:''),ce:S('ce',e.ce)||(e.ce===CRE.ce?CRE.ce:''),md:mdClean(e.md),pw:typeof pwClean==='function'?pwClean(e.pw):{},ms:msClean(e.ms),fg:e.fg?1:0}}
/* ===================== «MI TARJETA» (v75): 2 datos que salen en la presentación de los equipos =====================
   g 0: gratis · g 1: se abre con el logro lg · g 2: se compra ahí mismo (p fichas; queda en PF.own['td:'+k]).
   v(p): el valor con el perfil p. Se guardan en eq.md como «k1,k2» (el más viejo primero). */
const MDAT=[
  {k:'games',g:0,e:'🎮',n:'Partidas jugadas',v:p=>p.c.games||0},
  {k:'wins',g:0,e:'🏆',n:'Partidas ganadas',v:p=>p.c.wins||0},
  {k:'bz',g:0,e:'🔔',n:'Botones ganados',v:p=>p.c.bz||0},
  {k:'hits',g:0,e:'🎯',n:'Respuestas atinadas',v:p=>p.c.hits||0},
  {k:'streak',g:1,lg:'ganador',e:'🔥',n:'Racha más larga',v:p=>p.c.streakMax||0},
  {k:'ones',g:1,lg:'cuates',e:'⭐',n:'Veces que atinó la #1',v:p=>p.c.ones||0},
  {k:'steals',g:1,lg:'ladron',e:'🕵️',n:'Robos hechos',v:p=>p.c.steals||0},
  {k:'best',g:1,lg:'veloz',e:'⚡',n:'Mejor tiempo en el botón',v:p=>p.best!=null&&p.best>0?(p.best/1000).toFixed(2)+' s':'—'},
  {k:'robo',g:2,p:700,e:'💰',n:'Robo más grande',v:p=>p.c.roboMax||0},
  {k:'podio',g:2,p:1200,e:'🏅',n:'Veces en el podio',v:p=>Object.values(p.tp||{}).filter(x=>x>=1&&x<=3).length},
  {k:'raro',g:2,p:1200,e:'💎',n:'Logro más raro',v:p=>{const k=lgRarest(p);return k?LGM[k].n:'—'}}];
const MDM={};MDAT.forEach(x=>MDM[x.k]=x);
const MDDEF='wins,bz';
function mdClean(v){const L=String(v||'').split(',').filter((k,i,a)=>MDM[k]&&a.indexOf(k)===i).slice(-2);return L.join(',')}
/* el logro más raro que tiene el perfil (por la rareza con la que lo sacó; empate: el que va más abajo en la lista) */
function lgRarest(p){let b=null,br=-1;Object.keys((p&&p.ach)||{}).forEach(k=>{if(!LGM[k])return;const r=lgKept(p,k);if(r>br||(r===br&&LOGROS.indexOf(LGM[k])>LOGROS.indexOf(LGM[b]))){b=k;br=r}});return b}
/* ¿ya puede usar ese dato? own(k,id) es la función de la tienda del celular */
function mdOk(p,x,own){return !x?false:x.g===0?true:x.g===1?!!(p.ach&&p.ach[x.lg]):!!(own&&own('td',x.k))}
/* los 2 datos de la tarjeta con su valor (para mandarlos a la tele) */
function mdCard(p,own){const s=mdClean((p.eq&&p.eq.md)||MDDEF)||MDDEF;let L=s.split(',').filter(k=>mdOk(p,MDM[k],own));
  MDDEF.split(',').forEach(k=>{if(L.length<2&&!L.includes(k))L.push(k)});return L.slice(0,2).map(k=>{const x=MDM[k];let v='';try{v=x.v(p)}catch(e){}return{k,e:x.e,n:x.n,v:String(v)}})}
/* lo que llega a la tele: [{k,v}] (máx. 2, solo datos que existen; el nombre y el emoji los pone la tele con MDM) */
function mdcClean(a){if(!Array.isArray(a))return null;const o=[];a.slice(0,6).forEach(x=>{if(o.length>=2||!x||typeof x!=='object'||!MDM[x.k]||o.some(y=>y.k===x.k))return;o.push({k:x.k,v:String(x.v==null?'':x.v).slice(0,24)})});return o.length?o:null}
/* identificador corto y estable de cada pregunta (para recordar cuáles ya vio cada celular) */
function qid(q){const s=String(q||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)}
/* títulos con efecto desde legendario (más raro = más efecto; ver cmd.css) */
const titCls=id=>{const si=!LGM[id]&&!TPTIT[id]&&shopIt('ti',id);if(si&&si.c)return si.c;const r=LGM[id]?lgR(id):TPTIT[id]?-2:(si||{r:-1}).r;return r===-2?TPTIT[id].c:r>=4?' tit-'+RAR[r].k:''};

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
  remontada:{c:['#22c55e','#ffd23f'],e:'🚀',g:'conic-gradient(from 0deg,#22c55e,#ffd23f 20%,#22c55e 40%,#0b3d1e 60%,#22c55e)',s:2.6,t:1.2},
  trueno:{c:['#7df9ff','#3b1bff'],e:'🌩️',t:.6,f:1,lw:['#bff8ff','#9d8bff']},
  sabio:{c:['#2ec4b6','#ffd23f'],e:'📚',t:2.4,lw:['#9ff3e8','#ffd23f']},
  asalto:{c:['#ff3b6b','#1b1030'],e:'🦹',t:1.5,lw:['#ff8fab','#ffffff']},
  barrida:{c:['#ffffff','#22d3ee'],e:'🧹',t:2,lw:['#e0fbff','#22d3ee']},
  travieso:{c:['#4fd8a4','#ff4d6d'],e:'🔧',g:'conic-gradient(#4fd8a4,#ffd23f,#ff4d6d,#3fc6ff,#4fd8a4)',s:1.4,t:1,lw:['#b8f5dc','#ffd23f']},
  helios:{c:['#ffb020','#ff5c9a'],e:'☀️',g:'repeating-conic-gradient(#ffd23f 0 10deg,#ff8a3d 10deg 20deg)',s:5,lw:['#ffe27a','#ff9bd1']},
  imparable:{c:['#ff6a00','#ffd23f'],e:'🔥',t:.9,lw:['#ffb347','#fff1a8']},
  gigantes:{c:['#8b5cf6','#ffd23f'],e:'⚔️',t:1.6,lw:['#d9c2ff','#ffd23f']},
  muralla:{c:['#c2522a','#e8d9c4'],e:'🧱',g:'repeating-conic-gradient(#c2522a 0 13deg,#5a2412 13deg 15deg)',s:7,t:1.8,lw:['#ffb08a','#e8d9c4']},
  bicampeon:{c:['#ffd23f','#ff2d8a'],e:'🏆',g:'conic-gradient(#ffd23f,#fff3a8,#ffb020,#ff2d8a,#ffd23f)',s:2.2,t:1.4,lw:['#ffe27a','#ff8fc4']},
  mente:{c:['#1fd1c1','#ff2d8a'],e:'🧠',g:'conic-gradient(from 0deg,#0c0420,#1fd1c1,#ff2d8a 10%,#0c0420 20%,#1fd1c1)',s:3,lw:['#9ff3e8','#ff9bd1']},
  luz:{c:['#fffbe6','#ffd23f'],e:'💫',g:'conic-gradient(from 0deg,#fffbe6,#ffd23f 12%,#fff0 25%,#fffbe6 37%,#ffd23f 50%,#fff0 62%,#fffbe6 75%,#ffd23f 87%,#fffbe6)',s:1.2,t:.8,lw:['#fffbe6','#ffd23f']}};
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
  au_fantasma:['#dce6ff','#9fb2ff'],au_prisma:['#ff5ce1','#3fe0cc'],au_sol:['#ffb020','#ff8a00'],au_selva:['#22c55e','#5fe06a'],au_fuego:['#ff5a00','#ffb020'],au_tormenta:['#6a3cff','#ffffff'],au_oceano:['#1e9bff','#3fd0ff'],au_sombra:['#5b3c88','#2a1f3d'],au_kaiju:['#ff6b1a','#a855f7']};
function auraCol(a){try{if(typeof a==='string'){if(a===CRE.a)return['#e9c46a','#fff0b8'];if(a.slice(0,3)==='lg_'&&LGAU[a.slice(3)])return LGAU[a.slice(3)].c;return AUCOL[a]||null}
  if(a>=0&&a<RAR.length)return[RAR[a].c,'#ffffff']}catch(e){}return null}

/* ===================== DE DÓNDE SALE CADA COSMÉTICO =====================
   g: grupo del vestidor (t título · a aura · h caballo · w letras · bu burbuja · sk piel · ac accesorio · fo fondo · ce entrada · av animalito)
   p: el perfil (para decir qué logro tuyo te lo dio). Regresa un texto corto, o '' si es lo normal. */
const COSK={t:'ti',a:'au',h:'hz',w:'wr',bu:'bu',sk:'sk',ac:'ac',fo:'fo',ce:'ce',av:'av'};
function cosOrigin(g,v,p){if(v===''||v===-1||v==null)return'';const RN=r=>RAR[r]?RAR[r].n:'';
  const lg=id=>{const l=LGM[id];return l?`🏅 Logro «${l.n}» (${RN(lgR(id))}): ${l.d}`:''};
  const tier=r=>{const mine=p&&p.ach?Object.keys(p.ach).filter(k=>LGM[k]&&lgKept(p,k)===r).map(k=>'«'+LGM[k].n+'»'):[];
    return `🏅 Premio por tener un logro ${RN(r).toLowerCase()}`+(mine.length?` (tú: ${mine.slice(0,3).join(', ')}${mine.length>3?'…':''})`:` (cualquiera de los ${['comunes','poco comunes','raros','épicos','legendarios','míticos','secretos'][r]})`)};
  if(v==='cr'||v==='creador'||v==='tp_creador'||/^(fo|bu|ce)_creador$/.test(v))return'🕰️ Set «Atemporal»: solo para el creador del juego';
  if(v==='tp_campeon')return'👑 Premio de temporada: quedar en 1er lugar del mes';
  if(g==='t'&&LGM[v])return lg(v);
  if(g==='a'){if(typeof v==='number')return tier(v);if(/^lg_/.test(v)&&LGM[v.slice(3)])return lg(v.slice(3)).replace('🏅 Logro','🏅 Aura propia del logro')}
  if(g==='w'){if(/^lg[a-z]+$/.test(v)&&LGM[v.slice(2)])return lg(v.slice(2)).replace('🏅 Logro','🏅 Letras propias del logro');const w=WRITES.find(x=>x.id===v);if(w&&w.r>=0)return tier(w.r)}
  if(g==='bu'&&/^bu_lg[a-z]+$/.test(v)&&LGM[v.slice(5)])return lg(v.slice(5)).replace('🏅 Logro','🏅 Burbuja propia del logro');
  if(g==='h'){const h=HORSES.find(x=>x.id===v);if(h&&h.lg)return lg(h.lg).replace('🏅 Logro','🏅 Caballo del logro');if(h&&h.r>=0)return tier(h.r)}
  const x=shopIt(COSK[g]||g,v);if(!x)return'';
  if(x.lg&&LGM[x.lg])return lg(x.lg).replace('🏅 Logro','🏅 '+((typeof SHOPK!=='undefined'&&SHOPK[x.k])||'Premio')+' del logro');
  if(x.tp)return tpTxt(x.k+':'+x.id);
  if(x.ev){const e=typeof EVM!=='undefined'&&EVM[x.ev];const en=e?e.e+' '+e.n:'evento';if(x.tok)return `🎟️ Exclusivo del evento «${en}»: solo con la ficha de evento (muy rara)`;const m=e&&e.msn&&e.msn.find(z=>z.it===x.k+':'+x.id);if(m)return `${e.e} Misión del evento «${e.n}»: ${m.t}`;const r=e&&e.rch&&e.rch.find(z=>z[2]===x.k+':'+x.id);if(r)return `${e.e} Racha del evento «${e.n}»: juega ${r[0]} días seguidos`;return `${e?e.e:'🎉'} Premio del evento «${e?e.n:''}»`}
  if(x.set&&typeof setTxt==='function')return setTxt(x.k+':'+x.id)||(x.set==='capri'?'🎁 Regalo especial · set «Caprini»':'🎁 Regalo especial · set «Papupistan»');
  if(x.ps)return `🎫 Pase de temporada: nivel ${x.ps}`;
  if(x.est)return `🧩 Estampa: sale en misiones, la racha diaria, la pregunta del día o al terminar una partida`;
  if(x.ns)return'🎁 Compensación: se le dio a quien ya jugaba cuando se reiniciaron las tablas';
  let c=null;try{c=COLS.find(o=>o.it.includes(x.k+':'+x.id))}catch(e){}
  return `🛒 De la tiendita (${x.p} 🪙)`+(c?` · pieza de la colección «${c.n}» ${c.ic}`:'')}

/* ===================== CÓMO APARECEN LAS LETRAS DE CADA ESTILO EN EL TABLERO =====================
   Cada estilo tiene su propia entrada (sin estilo se queda el tablero que gira).
   k: cuadros de la animación de cada letra (o una función por letra) · d: cuánto dura · s: espera entre letras
   e: suavizado · or: punto de giro · o: orden ('rnd' en desorden, 'rev' de derecha a izquierda, 'pair' de dos en dos) */
const WRIN={
  oro:{k:[{opacity:0,transform:'scale(2.4)',filter:'brightness(3)'},{opacity:1,transform:'scale(.88)',filter:'brightness(1.6)',offset:.6},{opacity:1,transform:'scale(1)',filter:'brightness(1)'}],d:460,s:60},
  rayo:{k:[{opacity:0,transform:'translateY(-70%) skewX(-25deg)'},{opacity:1,transform:'translateY(0) skewX(-10deg)',offset:.2},{opacity:.1,transform:'none',offset:.35},{opacity:1,transform:'none',offset:.5},{opacity:.35,transform:'none',offset:.68},{opacity:1,transform:'none'}],d:380,s:32,e:'linear'},
  neon:{k:[{opacity:0},{opacity:1,offset:.08},{opacity:0,offset:.18},{opacity:.85,offset:.32},{opacity:.1,offset:.44},{opacity:1}],d:620,s:70,o:'rnd',e:'linear'},
  hielo:{k:[{opacity:0,transform:'scale(.35) rotate(-12deg)',filter:'blur(6px)'},{opacity:1,transform:'scale(1.12) rotate(3deg)',filter:'blur(0px)',offset:.7},{opacity:1,transform:'scale(1) rotate(0deg)',filter:'blur(0px)'}],d:520,s:55},
  fuego:{k:[{opacity:0,transform:'translateY(75%) scaleY(.3)'},{opacity:1,transform:'translateY(-14%) scaleY(1.3)',offset:.6},{opacity:1,transform:'translateY(0) scaleY(1)'}],d:440,s:45,or:'50% 100%'},
  arcoiris:{k:[{opacity:0,transform:'translate(-45%,-95%) rotate(-40deg)'},{opacity:1,transform:'translate(0,12%) rotate(8deg)',offset:.7},{opacity:1,transform:'translate(0,0) rotate(0deg)'}],d:540,s:55},
  chicle:{k:[{opacity:0,transform:'scale(0)'},{opacity:1,transform:'scale(1.5)',offset:.45},{transform:'scale(.82)',offset:.7},{transform:'scale(1.06)',offset:.85},{opacity:1,transform:'scale(1)'}],d:560,s:55},
  tiza:{k:[{opacity:.5,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],d:240,s:115,e:'ease-out'},
  comic:{k:[{opacity:0,transform:'scale(3.2) rotate(-25deg)'},{opacity:1,transform:'scale(.78) rotate(7deg)',offset:.5},{transform:'scale(1.12) rotate(-3deg)',offset:.75},{opacity:1,transform:'scale(1) rotate(0deg)'}],d:400,s:70},
  retro:{k:[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}],d:300,s:85,e:'steps(4,end)'},
  mar:{k:[{opacity:0,transform:'translateY(95%) rotate(22deg)'},{opacity:1,transform:'translateY(-28%) rotate(-10deg)',offset:.55},{transform:'translateY(9%) rotate(4deg)',offset:.8},{opacity:1,transform:'translateY(0) rotate(0deg)'}],d:720,s:40,e:'ease-out'},
  sombra:{k:[{opacity:0,transform:'perspective(240px) rotateX(-95deg)'},{opacity:1,transform:'perspective(240px) rotateX(18deg)',offset:.7},{opacity:1,transform:'perspective(240px) rotateX(0deg)'}],d:500,s:50,or:'50% 100%'},
  holo:{k:[{opacity:0,transform:'scaleY(0)',filter:'hue-rotate(0deg) brightness(2.2)'},{opacity:.65,transform:'scaleY(1.25)',filter:'hue-rotate(180deg) brightness(1.6)',offset:.5},{opacity:.4,transform:'scaleY(1.1)',offset:.65},{opacity:1,transform:'scaleY(1)',filter:'hue-rotate(360deg) brightness(1)'}],d:640,s:40,or:'50% 100%',e:'ease-out'},
  /* kaiju «Lava» (dic 2026): cada letra brota de abajo como lava al rojo blanco, rebota y se enfría a su color; al final pisotón */
  kaiju:{k:[{opacity:0,transform:'translateY(110%) scale(.45,1.6)',filter:'brightness(3)'},{opacity:1,transform:'translateY(-38%) scale(1.15,.86)',filter:'brightness(2.3)',offset:.5},{transform:'translateY(7%) scale(.94,1.06)',filter:'brightness(1.5)',offset:.74},{opacity:1,transform:'translateY(0) scale(1,1)',filter:'brightness(1)'}],d:560,s:55,o:'rnd',e:'ease-out',or:'50% 100%',sh:1},
  creador:{f:(b,snd)=>wrAtmIn(b,snd)},   /* «Atemporal»: aparecen rebobinando (wrAtmIn, abajo) */
  glitch:{f:(b,snd)=>wrPapuIn(b,snd)},
  capri:{f:(b,snd)=>wrCapIn(b,snd)},   /* «Letras hackeadas» del set «Caprini» (demo, dic 2026; wrCapIn, abajo) */   /* «Papupistan» (v91, antes «glitch»): el poder de cámara lenta con ecos verdes (wrPapuIn, abajo) */
  /* letras propias de los logros legendarios, míticos y secretos */
  lgrayo:{k:[{opacity:0,transform:'scale(1.8)',filter:'brightness(4)'},{opacity:1,transform:'scale(1)',filter:'brightness(2.5)',offset:.15},{opacity:.2,offset:.3},{opacity:1,filter:'brightness(1.5)',offset:.45},{transform:'translateX(2px)',offset:.6},{transform:'translateX(-2px)',offset:.75},{opacity:1,transform:'translateX(0)',filter:'brightness(1)'}],d:420,s:28,e:'linear'},
  lgguante:{k:[{opacity:0,transform:'translateX(140%)'},{opacity:.6,transform:'translateX(-8%)',offset:.75},{opacity:1,transform:'translateX(0)'}],d:520,s:50,o:'rev',e:'ease-out'},
  lgrelperf:{k:[{opacity:0,transform:'scale(0) rotate(180deg)',filter:'brightness(2.5)'},{opacity:1,transform:'scale(1.3) rotate(-10deg)',offset:.6},{opacity:1,transform:'scale(1) rotate(0deg)',filter:'brightness(1)'}],d:480,s:40,o:'rnd'},
  lgpiedad:{k:[{opacity:0,transform:'translateY(-140%) scale(1.3,1.3)'},{opacity:1,transform:'translateY(8%) scale(1.1,.8)',offset:.55},{transform:'translateY(-6%) scale(.95,1.08)',offset:.75},{opacity:1,transform:'translateY(0) scale(1,1)'}],d:460,s:65,e:'ease-in'},
  lgrompe:{k:[{opacity:0,transform:'rotate(-720deg) scale(.3)'},{opacity:1,transform:'rotate(15deg) scale(1.1)',offset:.8},{opacity:1,transform:'rotate(0deg) scale(1)'}],d:700,s:45,e:'ease-out'},
  lginvicto:{k:[{opacity:0,transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1.25)',offset:.6},{opacity:1,transform:'scaleX(1)'}],d:420,s:55},
  lgperfecto:{k:[{opacity:0,transform:'scale(0)',filter:'hue-rotate(0deg)'},{opacity:1,transform:'scale(1.35)',filter:'hue-rotate(270deg)',offset:.55},{opacity:1,transform:'scale(1)',filter:'hue-rotate(360deg)'}],d:600,s:50},
  lggente:{k:[{opacity:0,transform:'translateY(60%)'},{opacity:1,transform:'translateY(-45%)',offset:.3},{transform:'translateY(0)',offset:.5},{transform:'translateY(-25%)',offset:.7},{opacity:1,transform:'translateY(0)'}],d:700,s:40},
  lggemelos:{k:i=>[{opacity:0,transform:`translateX(${i%2?'':'-'}160%)`},{opacity:1,transform:`translateX(${i%2?'-':''}10%)`,offset:.75},{opacity:1,transform:'translateX(0)'}],d:480,s:90,o:'pair'},
  lgtigres:{k:[{opacity:0,transform:'translate(-120%,40%) rotate(-30deg)'},{opacity:1,transform:'translate(10%,-30%) rotate(10deg)',offset:.6},{opacity:1,transform:'translate(0,0) rotate(0deg)'}],d:500,s:33},
  lgfilo:{k:[{opacity:1,clipPath:'polygon(0 0,0 0,-30% 100%,-30% 100%)'},{opacity:1,clipPath:'polygon(0 0,130% 0,100% 100%,-30% 100%)'}],d:180,s:30,e:'ease-in'},
  lgdestino:{k:[{opacity:0,transform:'rotateY(360deg) scale(.5)',filter:'blur(5px)'},{opacity:1,transform:'rotateY(0deg) scale(1.1)',filter:'blur(0px)',offset:.75},{opacity:1,transform:'rotateY(0deg) scale(1)',filter:'blur(0px)'}],d:760,s:60,o:'rnd'},
  lgremontada:{k:[{opacity:0,transform:'translateY(220%) scaleY(1.6)'},{opacity:1,transform:'translateY(-12%) scaleY(1.1)',offset:.6},{opacity:1,transform:'translateY(0) scaleY(1)'}],d:440,s:35,e:'cubic-bezier(.2,.9,.3,1)'},
  lgtrueno:{k:[{opacity:0,transform:'scaleY(3)',filter:'brightness(5)'},{opacity:1,transform:'scaleY(.8)',filter:'brightness(3)',offset:.2},{opacity:.3,offset:.35},{opacity:1,transform:'scaleY(1.05)',filter:'brightness(1.5)',offset:.55},{opacity:1,transform:'scaleY(1)',filter:'brightness(1)'}],d:460,s:30,o:'rnd',e:'linear'},
  lgsabio:{k:[{opacity:0,transform:'perspective(260px) rotateY(-100deg)'},{opacity:1,transform:'perspective(260px) rotateY(12deg)',offset:.7},{opacity:1,transform:'perspective(260px) rotateY(0deg)'}],d:520,s:60,or:'0 50%'},
  lgasalto:{k:[{opacity:0,transform:'scale(.6)'},{opacity:0,transform:'scale(.6)',offset:.7},{opacity:1,transform:'scale(1.15)',offset:.85},{opacity:1,transform:'scale(1)'}],d:500,s:55,o:'rnd',e:'linear'},
  lgbarrida:{k:[{opacity:0,transform:'translateX(-260%) skewX(30deg)'},{opacity:1,transform:'translateX(6%) skewX(-8deg)',offset:.7},{opacity:1,transform:'translateX(0) skewX(0deg)'}],d:420,s:30,e:'ease-out'},
  lgtravieso:{k:[{opacity:0,transform:'scale(.2) rotate(-40deg)'},{opacity:1,transform:'scale(1.25) rotate(20deg)',offset:.5},{transform:'scale(.95) rotate(-12deg)',offset:.7},{transform:'scale(1.03) rotate(6deg)',offset:.85},{opacity:1,transform:'scale(1) rotate(0deg)'}],d:560,s:45,o:'rnd'},
  lghelios:{k:[{opacity:0,transform:'translateY(90%) scale(.6)',filter:'brightness(2.5) sepia(1)'},{opacity:1,transform:'translateY(-10%) scale(1.1)',filter:'brightness(1.6) sepia(.3)',offset:.6},{opacity:1,transform:'translateY(0) scale(1)',filter:'brightness(1) sepia(0)'}],d:620,s:55,e:'ease-out'},
  lgimparable:{k:[{opacity:0,transform:'translateX(-130%) scale(.6)',filter:'brightness(2.4)'},{opacity:1,transform:'translateX(10%) scale(1.18)',filter:'brightness(1.5)',offset:.6},{opacity:1,transform:'translateX(0) scale(1)',filter:'brightness(1)'}],d:340,s:26,e:'ease-out'},
  lggigantes:{k:[{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'scale(1.75)',offset:.5},{transform:'scale(.88)',offset:.78},{opacity:1,transform:'scale(1)'}],d:620,s:60},
  lgbicampeon:{k:[{opacity:0,transform:'translateY(-90%) rotate(-20deg) scale(.5)'},{opacity:1,transform:'translateY(8%) rotate(6deg) scale(1.15)',offset:.6},{opacity:1,transform:'translateY(0) rotate(0deg) scale(1)'}],d:520,s:50,o:'pair'},
  lgmente:{k:[{opacity:0,transform:'scale(2.2)',filter:'blur(4px)'},{opacity:.6,transform:'scale(.9)',filter:'blur(0px)',offset:.6},{opacity:1,transform:'scale(1)',filter:'blur(0px)'}],d:520,s:40,o:'rnd'},
  lgmuralla:{k:[{opacity:0,transform:'translateY(-130%)'},{opacity:1,transform:'translateY(0)',offset:.7},{transform:'translateY(-7%)',offset:.85},{opacity:1,transform:'translateY(0)'}],d:420,s:55,o:'pair',e:'ease-in',sh:1},
  lgluz:{k:[{opacity:0,transform:'scale(.15)',filter:'blur(8px) brightness(5)'},{opacity:1,transform:'scale(1.05)',filter:'blur(0px) brightness(2)',offset:.5},{opacity:1,transform:'scale(1)',filter:'blur(0px) brightness(1)'}],d:260,s:18,e:'ease-out'}};
const wrLite=()=>{try{return document.documentElement.classList.contains('lite')}catch(e){return false}};
/* anima las letras que ya están en box con la entrada de su estilo; regresa cuándo termina (ms) o 0 si no hay entrada */
/* LETRAS «Atemporal» (v89, la opción A sin reloj): donde va la palabra se carga una chispa de luz dorada (le llegan
   rayitos de luz y un aro se cierra sobre ella), tiembla y ESTALLA: salen volando las letras, pedazos de cristal y
   engranes. El tiempo se detiene (todo quieto en gris, onda dorada) y todo se rebobina: los pedazos regresan al centro y
   se apagan en un brillo, y las letras regresan volteadas con sus ecos, de la última a la primera, se voltean y se clavan
   (ahí suena el tic de cada letra); destello y una luz pasa por toda la palabra. Los efectos van en una capa .atx dentro
   de la caja (encima de las fichas y debajo de las letras) que se quita sola al terminar. */
function wrAtmIn(box,snd){let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  /* si ya estaba corriendo en esta caja (p. ej. al tocarla otra vez), se quita lo de antes */
  const old=box.__atm;if(old){old.a.forEach(a=>{try{a.cancel()}catch(e){}});old.t.forEach(clearTimeout);old.r()}
  [].slice.call(box.querySelectorAll('.atx')).forEach(e=>e.remove());
  const R=(a,b)=>a+Math.random()*(b-a),fx=v=>+(+v).toFixed(3),RD=Math.PI/180,st=Math.min(70,n>1?1500/(n-1):70),d=950;
  const TI=480,BD=340,FZ=460,TF=TI+BD+FZ,LAND=TF+Math.round((n-1)*st)+d,TP=TF+Math.min(820,Math.round((LAND-TF)*.6)),sh=Math.min(45,600/n),TEND=LAND+n*sh+420;
  const AN=[],TM=[],ps=cs.map(el=>[el.style.position,el.style.zIndex]);
  const A=(el,kf,o)=>{try{const a=el.animate(kf,o);AN.push(a);return a}catch(e){return null}},W=(t,f)=>TM.push(setTimeout(f,t));
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  const fs=parseFloat(getComputedStyle(cs[0]).fontSize)||16;
  /* dónde está cada letra respecto al centro de la caja (con offsetLeft: no le afectan las animaciones ni la escala) */
  const bw=box.clientWidth||box.offsetWidth,bh=box.clientHeight||box.offsetHeight;const bR=box.getBoundingClientRect(),sc=box.offsetWidth?bR.width/box.offsetWidth||1:1;
  const pos=el=>{let x=0,y=0,e=el;while(e&&e!==box){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}
    if(e===box)return [(bw/2-(x+el.offsetWidth/2))/fs,(bh/2-(y+el.offsetHeight/2))/fs];
    const r=el.getBoundingClientRect();return [(bR.left+bR.width/2-(r.left+r.width/2))/sc/fs,(bR.top+bR.height/2-(r.top+r.height/2))/sc/fs]};
  const GR=(g,b)=>`grayscale(${g}) brightness(${b})`,tf=(x,y,r,s,k)=>`translate(${fx(x)}em,${fx(y)}em) rotate(${fx(r)}deg) scaleX(${s}) scale(${k})`;
  /* ===== capa de efectos ===== */
  const ov=document.createElement('span');ov.className='atx';ov.style.cssText=`position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:1;font-size:${fs}px`;
  box.insertBefore(ov,box.firstChild);
  const mk=(html,css)=>{const e=document.createElement('span');e.style.cssText='position:absolute;left:0;top:0;display:block;'+css;e.innerHTML=html||'';ov.appendChild(e);return e};
  const ring=(t,c,w,s)=>{const e=mk('',`width:1em;height:1em;margin:-.5em 0 0 -.5em;border-radius:50%;border:${w}em solid ${c};opacity:0`);
    A(e,[{transform:'scale(.2)',opacity:0},{transform:'scale(.2)',opacity:1,offset:.001},{transform:`scale(${s||5.5})`,opacity:0}],{duration:700,delay:t,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'})};
  const flash=(t,sz,c)=>{const e=mk('',`width:${sz}em;height:${sz}em;margin:-${sz/2}em 0 0 -${sz/2}em;border-radius:50%;background:radial-gradient(circle,#fff 0,${c} 30%,rgba(255,210,120,0) 70%);opacity:0`);
    A(e,[{transform:'scale(.2)',opacity:0},{transform:'scale(.4)',opacity:1,offset:.15},{transform:'scale(1.6)',opacity:0}],{duration:380,delay:t,easing:'ease-out',fill:'both'})};
  /* 1) la carga: una chispa de luz que crece y tiembla, rayitos que le llegan de todos lados y aros que se cierran */
  const D0=TI+90,o0=t=>fx(t/D0);
  const core=mk('',`width:1.6em;height:1.6em;margin:-.8em 0 0 -.8em;border-radius:50%;background:radial-gradient(circle,#fff 0,#fff3c8 18%,rgba(255,206,96,.7) 40%,rgba(255,180,60,0) 70%);opacity:0`);
  const cj=[];for(let k=0;k<6;k++)cj.push({transform:`translate(${fx(R(-.05,.05))}em,${fx(R(-.05,.05))}em) scale(${fx(.85+k*.07)})`,opacity:1,offset:o0(TI-200+k*32)});
  A(core,[{transform:'translate(0,0) scale(0)',opacity:0},{transform:'translate(0,0) scale(.6)',opacity:1,offset:o0(130)},{transform:'translate(0,0) scale(.7)',opacity:1,offset:o0(TI-230)},...cj,
    {transform:'translate(0,0) scale(1.3)',opacity:1,offset:o0(TI)},{transform:'translate(0,0) scale(2.2)',opacity:0}],{duration:D0,fill:'both'});
  const cr=(t,s,c)=>{const e=mk('',`width:${s}em;height:${s}em;margin:-${s/2}em 0 0 -${s/2}em;border-radius:50%;border:.07em solid ${c};box-shadow:0 0 .2em ${c};opacity:0`);
    A(e,[{transform:'scale(1.1)',opacity:0},{transform:'scale(.9)',opacity:.95,offset:.3},{transform:'scale(.1)',opacity:.4,offset:.97},{transform:'scale(.1)',opacity:0}],{duration:TI-t,delay:t,easing:'cubic-bezier(.5,0,.9,.5)',fill:'both'})};
  cr(0,3.6,'#ffd27a');cr(130,2.6,'rgba(143,246,255,.9)');
  for(let k=0;k<14;k++){const a=k/14*360+R(-10,10),ds=R(1.9,3),t0=R(0,170),len=R(.35,.65),c=k%3?'#ffe9a8':'#8ff6ff',
    e=mk('',`width:${fx(len)}em;height:.1em;margin-top:-.05em;border-radius:.05em;background:linear-gradient(90deg,#fff,${c} 30%,rgba(255,255,255,0));box-shadow:0 0 .12em ${c};transform-origin:0 50%;opacity:0`);
    A(e,[{transform:`rotate(${fx(a)}deg) translateX(${fx(ds)}em) scaleX(.4)`,opacity:0},{transform:`rotate(${fx(a)}deg) translateX(${fx(ds*.8)}em) scaleX(1)`,opacity:1,offset:.25},
      {transform:`rotate(${fx(a)}deg) translateX(.1em) scaleX(.3)`,opacity:1,offset:.9},{transform:`rotate(${fx(a)}deg) translateX(0) scaleX(.1)`,opacity:0}],{duration:TI-50-t0,delay:t0,easing:'cubic-bezier(.5,0,.9,.6)',fill:'both'})}
  /* 2) estalla; 3) el tiempo se detiene (ondas); al final, destello */
  flash(TI,2.6,'#ffe9a8');ring(TI,'#fff3c8',.1,4.2);ring(TI+BD,'#ffd27a',.07);ring(TI+BD+110,'rgba(230,230,240,.85)',.04);flash(LAND-60,2.2,'#ffd27a');
  /* pedazos de cristal y engranes: salen con el estallido, se quedan quietos en gris, regresan al centro y se apagan */
  const gear=c=>{let p='';for(let k=0;k<8;k++){const a=k*45*RD,b=a+22.5*RD;p+=`${k?'L':'M'}${fx(10+Math.cos(a-.2)*9.5)} ${fx(10+Math.sin(a-.2)*9.5)}L${fx(10+Math.cos(a+.2)*9.5)} ${fx(10+Math.sin(a+.2)*9.5)}L${fx(10+Math.cos(b-.25)*7)} ${fx(10+Math.sin(b-.25)*7)}L${fx(10+Math.cos(b+.25)*7)} ${fx(10+Math.sin(b+.25)*7)}`}
    return `<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="${p}Z" fill="${c}" stroke="#7a4a08" stroke-width="1"/><circle cx="10" cy="10" r="2.6" fill="#140a22" stroke="#7a4a08" stroke-width=".8"/></svg>`};
  const shard=(c,s)=>{const pts=[[R(0,6),R(0,8)],[R(14,20),R(0,6)],[R(8,20),R(14,20)],[R(0,6),R(12,20)]].slice(0,Math.random()<.5?3:4).map(p=>p.map(fx).join(' ')).join(' ');
    return `<svg viewBox="0 0 20 20" width="100%" height="100%"><polygon points="${pts}" fill="${c}" stroke="${s}" stroke-width="1.1" stroke-linejoin="round"/></svg>`};
  const PCS=[];for(let k=0;k<11;k++)PCS.push([shard(k%3?'rgba(200,250,255,.75)':'#f2b53a',k%3?'#fff':'#7a4a08'),R(.2,.34)]);for(let k=0;k<5;k++)PCS.push([gear(k%2?'#ffd27a':'#e0a030'),R(.3,.44)]);
  PCS.forEach(([h,s],k)=>{const e=mk(h,`width:${fx(s)}em;height:${fx(s)}em;margin:-${fx(s/2)}em 0 0 -${fx(s/2)}em;opacity:0`),a=k/PCS.length*Math.PI*2+R(-.25,.25),ds=R(1.5,3.2),px=Math.cos(a)*ds*1.35,py=Math.sin(a)*ds*.9,rr=R(240,720)*(Math.random()<.5?-1:1),T2=TP+R(-60,60);
    const p=(x,y,r,k2)=>`translate(${fx(x)}em,${fx(y)}em) rotate(${fx(r)}deg) scale(${k2})`;
    A(e,[{transform:p(0,0,0,.3),opacity:0,filter:GR(0,1.4)},{transform:p(0,0,0,.3),opacity:0,filter:GR(0,1.4),offset:fx(TI/T2),easing:'cubic-bezier(.12,.75,.3,1)'},
      {transform:p(px,py,rr,1),opacity:1,filter:GR(0,1.3),offset:fx((TI+BD)/T2)},{transform:p(px,py,rr,1),opacity:1,filter:GR(1,.75),offset:fx((TI+BD+80)/T2)},
      {transform:p(px,py,rr,1),opacity:1,filter:GR(1,.75),offset:fx(TF/T2),easing:'cubic-bezier(.55,0,.8,.4)'},{transform:p(px*1.06,py*1.06,rr*1.04,1),opacity:1,filter:GR(0,1.9),offset:fx((TF+90)/T2),easing:'cubic-bezier(.5,0,.75,0)'},
      {transform:p(0,0,0,.4),opacity:0,filter:GR(0,2.2)}],{duration:T2,fill:'both'})});
  const gl=mk('',`width:2em;height:2em;margin:-1em 0 0 -1em;border-radius:50%;background:radial-gradient(circle,rgba(255,240,200,.95) 0,rgba(255,206,96,.45) 35%,rgba(255,180,60,0) 70%);opacity:0`);
  A(gl,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.35},{opacity:0,transform:'scale(1.5)'}],{duration:520,delay:TP-160,easing:'ease-out',fill:'both'});
  /* ===== las letras: salen disparadas del centro, se detienen en gris y rebobinan ===== */
  let end=0;
  cs.forEach((el,i)=>{const q=pos(el),dx=q[0],dy=q[1];
    const dl=TF+Math.round((n-1-i)*st),T=dl+d,a=R(0,Math.PI*2),dist=R(2.4,3.8),ox=Math.cos(a)*dist,oy=Math.sin(a)*dist*.75,cv=R(.35,.6)*(Math.random()<.5?-1:1),r0=R(140,260)*(Math.random()<.5?-1:1);
    /* los ecos van hacia donde venía la letra (en sus propias medidas, porque va volteada y girada) */
    const echo=(x,y,r,s,o)=>{if(o<=0)return '0 0 5px rgba(143,246,255,.9),0 0 14px rgba(67,214,239,.55)';const t=-r*RD,lx=(x*Math.cos(t)-y*Math.sin(t))*s,ly=x*Math.sin(t)+y*Math.cos(t),k=.32;
      return `${fx(lx*k)}em ${fx(ly*k)}em 0 rgba(143,246,255,${o}),${fx(lx*k*2)}em ${fx(ly*k*2)}em 0 rgba(143,246,255,${fx(o/2)}),0 0 5px rgba(143,246,255,.9)`};
    const at=t=>fx(t/T),bx=(dx-ox)*.55,by=(dy-oy)*.55;
    const kf=[{offset:0,opacity:0,transform:tf(dx,dy,0,1,.2),textShadow:echo(0,0,0,1,0),filter:GR(0,3)},
      {offset:at(TI),opacity:0,transform:tf(dx,dy,0,1,.2),textShadow:echo(0,0,0,1,0),filter:GR(0,3),easing:'cubic-bezier(.12,.75,.3,1)'},
      /* sale disparada y se voltea en el aire */
      {offset:at(TI+BD),opacity:1,transform:tf(ox,oy,r0,-1,1.25),textShadow:echo(bx,by,r0,-1,.55),filter:GR(0,1.9)},
      /* el tiempo se detiene: gris y quieta */
      {offset:at(TI+BD+80),opacity:1,transform:tf(ox,oy,r0,-1,1.25),textShadow:echo(bx*.5,by*.5,r0,-1,.3),filter:GR(1,.78)},
      {offset:at(dl),opacity:1,transform:tf(ox,oy,r0,-1,1.25),textShadow:echo(bx*.5,by*.5,r0,-1,.3),filter:GR(1,.78),easing:'ease-out'},
      /* rebobina */
      {offset:at(dl+d*.1),opacity:1,transform:tf(ox*1.05,oy*1.05,r0*1.04,-1,1.22),textShadow:echo(ox,oy,r0,-1,.5),filter:GR(0,2.1),easing:'cubic-bezier(.55,0,.85,.45)'},
      {offset:at(dl+d*.38),opacity:1,transform:tf(ox*.5-oy*cv,oy*.5+ox*cv,r0*.45,-1,1.12),textShadow:echo(ox*.5-oy*cv,oy*.5+ox*cv,r0*.45,-1,.45),filter:GR(0,1.6),easing:'cubic-bezier(.4,0,.6,1)'},
      {offset:at(dl+d*.68),opacity:1,transform:tf(ox*.1,oy*.1,r0*.08,-1,1.06),textShadow:echo(ox*.1,oy*.1,r0*.08,-1,.25),filter:GR(0,1.4),easing:'ease-out'},
      {offset:at(dl+d*.82),opacity:1,transform:tf(0,0,0,1,1.18),textShadow:echo(0,0,0,1,0),filter:GR(0,2.3)},
      {offset:1,opacity:1,transform:tf(0,0,0,1,1),textShadow:echo(0,0,0,1,0),filter:GR(0,1)}];
    el.style.position='relative';el.style.zIndex='2';
    A(el,kf,{duration:T,fill:'backwards'});if(snd)W(dl+d*.82,snd);end=Math.max(end,T)});
  cs.forEach((el,i)=>A(el,[{filter:'brightness(1)'},{filter:'brightness(2.4)',textShadow:'0 0 8px #fff,0 0 22px rgba(143,246,255,1)',offset:.35},{filter:'brightness(1)'}],{duration:340,delay:end+60+Math.round(i*sh)}));
  const fin=()=>{ov.remove();cs.forEach((el,i)=>{el.style.position=ps[i][0];el.style.zIndex=ps[i][1]});if(box.__atm===me)box.__atm=null};
  const me={a:AN,t:TM,r:fin};box.__atm=me;W(TEND+200,fin);
  return end+60+Math.round(n*sh)+340}
/* LETRAS «Papupistan» (v91; antes «Letras glitch», mismo id 'glitch' para que nadie pierda nada). Es el poder del set del
   mismo nombre. v2 (dic 2026, lo pidió el dueño: «más fotogramas, muy fluido», como la entrada y el robo):
   1) se ACTIVA: pulso verde, rayita que barre, corchetes de mira y el tinte de «tiempo lento».
   2) EL ARRANQUE: cada letra llega en vertical (una de arriba, la siguiente de abajo, para que su columna de ecos no se
      encime con las de al lado): primero salen 5 ecos de luz (solo su contorno, del aguamarina al amarillo) que dibujan su
      camino con una rayita de luz: los ecos llegan primero.
   3) la letra los SIGUE en cámara lenta (estirada y enderezándose); cada eco que alcanza brilla y se apaga, y ella suelta
      los suyos cada vez que avanza casi media letra (fotogramas separados que se leen), que se quedan donde pasó, cambian
      de color y se desvanecen.
   4) se clava con un chispazo; cuando llega la última el tiempo REGRESA de golpe: los ecos que quedan se recogen hacia su
      letra, onda lima y un jalón de color.
   Los ecos se dibujan en un lienzo (.ppx, encima de las fichas y debajo de las letras) con «sellos» de cada letra ya pintados
   en 8 colores: así salen cientos de fotogramas sin trabarse. Se quita solo. Inspirado en el «poder de cámara lenta con
   ecos» de las historias cyberpunk, con diseño propio (sin nombres ni logos de nadie). */
function wrPapuIn(box,snd){let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  const old=box.__ppu;if(old){old.a.forEach(a=>{try{a.cancel()}catch(e){}});old.t.forEach(clearTimeout);old.r()}
  [].slice.call(box.querySelectorAll('.ppx')).forEach(e=>e.remove());
  const fx=v=>+(+v).toFixed(3),R=(a,b)=>a+Math.random()*(b-a),AN=[],TM=[],ps=cs.map(el=>[el.style.position,el.style.zIndex]);
  const A=(el,kf,o)=>{try{const a=el.animate(kf,o);AN.push(a);return a}catch(e){return null}},W=(t,f)=>TM.push(setTimeout(f,t));
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  const cs0=getComputedStyle(cs[0]),fs=parseFloat(cs0.fontSize)||16,bw=box.clientWidth||box.offsetWidth,bh=box.clientHeight||box.offsetHeight;
  const bR=box.getBoundingClientRect(),sc=box.offsetWidth?bR.width/box.offsetWidth||1:1;
  const pos=el=>{let x=0,y=0,e=el;while(e&&e!==box){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e===box)return [x,y,el.offsetWidth,el.offsetHeight];
    const r=el.getBoundingClientRect();return [(r.left-bR.left)/sc,(r.top-bR.top)/sc,r.width/sc,r.height/sc]};
  const TA=200,st=Math.min(34,n>1?560/(n-1):34),DA=150,D=900,NE=5,LIFE=480,LAND=TA+Math.round((n-1)*st)+DA+D,TB=LAND+60,END=TB+420;
  const EC=u=>`hsl(${Math.round(168-112*u)},100%,${Math.round(58+12*u)}%)`,NC=8;
  const ov=document.createElement('span');ov.className='ppx';ov.style.cssText=`position:absolute;left:0;top:0;width:${bw}px;height:${bh}px;pointer-events:none;z-index:1;overflow:visible`;
  box.insertBefore(ov,box.firstChild);
  const mk=(html,css)=>{const e=document.createElement('span');e.style.cssText='position:absolute;display:block;'+css;e.innerHTML=html||'';ov.appendChild(e);return e};
  /* 1) se activa: destello verde, rayita que barre la caja y el tinte de «tiempo lento» que se queda */
  const tint=mk('',`left:-6px;top:-6px;right:-6px;bottom:-6px;border-radius:10px;background:radial-gradient(ellipse at 50% 50%,rgba(61,255,138,.05),rgba(61,255,138,.22));box-shadow:inset 0 0 0 2px rgba(61,255,138,.55),0 0 18px rgba(61,255,138,.35);opacity:0`);
  A(tint,[{opacity:0},{opacity:1,offset:fx(TA*.6/TB)},{opacity:.75,offset:fx((TB-60)/TB)},{opacity:1,offset:fx((TB-20)/TB)},{opacity:0}],{duration:TB+260,fill:'both'});
  const scan=mk('',`left:0;top:-10%;width:${fx(fs*.18)}px;height:120%;background:linear-gradient(90deg,rgba(61,255,138,0),#eafff2 45%,#3dff8a 60%,rgba(61,255,138,0));box-shadow:0 0 14px #3dff8a;opacity:0`);
  A(scan,[{transform:'translateX(-20px)',opacity:0},{transform:'translateX(0)',opacity:1,offset:.1},{transform:`translateX(${bw}px)`,opacity:1,offset:.9},{transform:`translateX(${bw+20}px)`,opacity:0}],{duration:TA+80,easing:'cubic-bezier(.6,0,.4,1)',fill:'both'});
  const ring=(t,c)=>{const z=Math.max(bw,bh)*1.3,e=mk('',`left:${fx(bw/2-z/2)}px;top:${fx(bh/2-z/2)}px;width:${fx(z)}px;height:${fx(z)}px;border-radius:50%;border:2px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    A(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:520,delay:t,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'})};
  ring(0,'#3dff8a');ring(TB,'#a8ff3e');
  /* corchetes de mira en las esquinas mientras dura */
  [[0,0,'border-left','border-top'],[1,0,'border-right','border-top'],[0,1,'border-left','border-bottom'],[1,1,'border-right','border-bottom']].forEach(([x,y,b1,b2])=>{const z=Math.max(8,Math.min(18,bh*.35)),e=mk('',`${x?'right':'left'}:-4px;${y?'bottom':'top'}:-4px;width:${z}px;height:${z}px;${b1}:2px solid #3dff8a;${b2}:2px solid #3dff8a;opacity:0`);
    A(e,[{opacity:0,transform:`translate(${x?8:-8}px,${y?8:-8}px)`},{opacity:1,transform:'translate(0,0)',offset:fx(TA/TB)},{opacity:1,transform:'translate(0,0)',offset:.97},{opacity:0,transform:`translate(${x?-3:3}px,${y?-3:3}px)`}],{duration:TB,easing:'ease-out',fill:'both'})});
  /* 2) y 3) el camino de cada letra (u = tiempo de 0 a 1; frena al llegar) y su animación en cámara lenta */
  const ease=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),2.2),tu=s=>String(cs0.textTransform)==='uppercase'?s.toUpperCase():s;
  /* v2.1: cada letra llega en vertical (una de arriba, la siguiente de abajo): así su columna de ecos no se enciman con las
     letras de al lado y cada fotograma se lee */
  const Ls=cs.map(()=>fs*R(2.4,2.7)),Lmx=Math.max.apply(null,Ls);
  const L1=cs.map((el,i)=>{const q=pos(el),sg=i%2?1:-1,L=Ls[i]*sg,dl=TA+Math.round(i*st),tw0=dl+DA,ch=tu((el.textContent||'').trim());
    const P=u=>{const e=ease(u);return[0,L*(1-e)]};
    el.style.position='relative';el.style.zIndex='2';
    const K=[];for(let k=0;k<=16;k++){const u=k/16,p=P(u);K.push({offset:k?fx(.02+.98*u):0,opacity:k?1:0,transform:`translate(${fx(p[0])}px,${fx(p[1])}px) scaleY(${fx(1+.22*(1-u))}) scaleX(${fx(1-.08*(1-u))})`,
      filter:`brightness(${fx(1+1.1*(1-u))})`,textShadow:`0 0 ${fx(.16*(1-u)+.02)}em #3dff8a,0 ${fx(-.07*sg*(1-u))}em 0 rgba(33,255,207,${fx(.6*(1-u))})`})}
    A(el,K,{duration:D,delay:tw0,easing:'linear',fill:'backwards'});
    /* al clavarse: chispazo blanco-verde */
    A(el,[{filter:'brightness(1)'},{filter:'brightness(2.7)',textShadow:'0 0 6px #fff,0 0 16px #3dff8a',offset:.3},{filter:'brightness(1)'}],{duration:260,delay:tw0+D});
    if(snd)W(tw0+D,snd);
    /* los ecos que suelta: uno cada vez que avanza SP (así quedan separados, como fotogramas), cada uno con su color */
    const SP=Math.max(fs*.34,q[3]*.46),TE=[];let lx=L;for(let te=8;te<D;te+=8){const xx=P(te/D)[1];if(Math.abs(xx-lx)>=SP){TE.push(te);lx=xx}}
    /* los del arranque: parejos en distancia; uI = cuándo los alcanza la letra */
    const DU=[];for(let k=1;k<=NE;k++){const v=k/(NE+1);DU.push([v,1-Math.pow(1-v,1/2.2)])}
    return{cx:q[0]+q[2]/2,cy:q[1]+q[3]/2,ch,dl,tw0,P,TE,DU}});
  /* el lienzo de los ecos: cubre la caja y lo que queda a su izquierda (de donde llegan las letras) */
  const PL=Math.ceil(fs),PR=Math.ceil(fs),PT=Math.ceil(Lmx+fs*1.2),cw=bw+PL+PR,chh=bh+PT*2,dpr=Math.min(3,Math.max(1,(window.devicePixelRatio||1)*sc));
  let cv=null,x=null;try{cv=document.createElement('canvas');cv.width=Math.ceil(cw*dpr);cv.height=Math.ceil(chh*dpr);x=cv.getContext('2d')}catch(e){x=null}
  let raf=0,dead=false;
  if(x){cv.style.cssText=`position:absolute;left:${-PL}px;top:${-PT}px;width:${cw}px;height:${chh}px;pointer-events:none`;ov.appendChild(cv);
    const font=`${cs0.fontStyle||'normal'} ${cs0.fontWeight||'700'} ${fs}px ${cs0.fontFamily}`;
    /* sellos: cada letra pintada una vez por color (contorno de luz, brillo suave y un relleno muy tenue) */
    const SP={},sw=Math.ceil(fs*1.9),shh=Math.ceil(fs*1.7);
    const stamp=(c,ci)=>{const key=c+'|'+ci;if(SP[key])return SP[key];const s=document.createElement('canvas');s.width=Math.ceil(sw*dpr);s.height=Math.ceil(shh*dpr);
      const z=s.getContext('2d');z.scale(dpr,dpr);z.font=font;z.textAlign='center';z.textBaseline='middle';z.lineJoin='round';const col=EC(ci/(NC-1)),mx=sw/2,my=shh/2+fs*.04;
      z.globalAlpha=.2;z.strokeStyle=col;z.lineWidth=fs*.13;z.strokeText(c,mx,my);z.globalAlpha=.12;z.fillStyle=col;z.fillText(c,mx,my);
      z.globalAlpha=1;z.lineWidth=Math.max(1.2,fs*.06);z.strokeText(c,mx,my);return SP[key]=s};
    const ci=u=>Math.max(0,Math.min(NC-1,Math.round(u*(NC-1)))),tri=v=>{const f=v%2;return f<1?f:2-f};
    const put=(c,k,px,py,a,sk)=>{if(a<=.01||!c)return;const s=stamp(c,k);x.globalAlpha=Math.min(1,a);x.setTransform(dpr,0,0,dpr,(px+PL)*dpr,(py+PT)*dpr);if(sk)x.scale(1+sk*.4,1-sk);x.drawImage(s,-sw/2,-shh/2,sw,shh)};
    const t0=performance.now();
    const fr=()=>{if(dead)return;const t=performance.now()-t0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
      /* al regresar el tiempo, los ecos que quedan se recogen hacia su letra */
      const bk=t>TB?Math.min(1,(t-TB)/230):0,cl=(1-bk)*(1-bk);
      L1.forEach(l=>{if(t<l.dl)return;
        /* la rayita de luz del arranque */
        const ra=t<l.tw0?1:Math.max(0,1-(t-l.tw0)/500);if(ra>0){const v=Math.min(1,(t-l.dl)/DA),p0=l.P(0),p1=l.P(v);x.setTransform(dpr,0,0,dpr,PL*dpr,PT*dpr);x.lineCap='round';
          [[fs*.28,.12],[fs*.1,.35],[Math.max(1,fs*.035),.85]].forEach(([lw,al],j)=>{x.globalAlpha=al*ra;x.lineWidth=lw;x.strokeStyle=j===2?'#efffd8':'#3dff8a';x.beginPath();x.moveTo(l.cx+p0[0],l.cy+p0[1]);x.lineTo(l.cx+p1[0],l.cy+p1[1]);x.stroke()})}
        /* los ecos del arranque: llegan primero, esperan y la letra los alcanza */
        l.DU.forEach(([v,u],k)=>{const tA=l.dl+DA*v,tP=l.tw0+D*u;if(t<tA)return;let a;
          if(t<tA+40)a=.9*(t-tA)/40;else if(t<tP-30)a=.62+.1*Math.sin((t-tA)/45+k);else if(t<tP+20)a=1;else if(t<tP+150)a=1-(t-tP-20)/130;else return;
          const p=l.P(u);put(l.ch,ci(v),l.cx+p[0]*cl,l.cy+p[1]*cl,a*(1-bk),-.2*(1-u)*cl)});
        /* los ecos que va soltando la letra: uno cada TR ms, se quedan donde pasó y cambian de color */
        for(let j=0;j<l.TE.length;j++){const te=l.TE[j],ta=l.tw0+te;if(ta>t)break;const age=t-ta;if(age>LIFE)continue;const u=te/D,p=l.P(u),a=.9*Math.pow(1-age/LIFE,1.3);
          put(l.ch,ci(tri(ta/520)),l.cx+p[0]*cl,l.cy+p[1]*cl,a*(1-bk),-.23*(1-u)*cl)}});
      x.globalAlpha=1;
      if(t<END)raf=requestAnimationFrame(fr);else{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height)}};
    raf=requestAnimationFrame(fr)}
  /* 4) el tiempo regresa: jalón de color en toda la palabra */
  cs.forEach(el=>A(el,[{textShadow:'0 0 0 rgba(0,0,0,0)'},{textShadow:'-.12em 0 0 rgba(61,255,138,.9),.08em 0 0 rgba(255,43,214,.7)',offset:.25},{textShadow:'.06em 0 0 rgba(61,255,138,.6),-.04em 0 0 rgba(255,43,214,.4)',offset:.6},{textShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:300,delay:TB}));
  const fin=()=>{dead=true;cancelAnimationFrame(raf);ov.remove();cs.forEach((el,i)=>{el.style.position=ps[i][0];el.style.zIndex=ps[i][1]});if(box.__ppu===me)box.__ppu=null};
  const me={a:AN,t:TM,r:fin};box.__ppu=me;W(END+150,fin);
  return TB+300}
/* LETRAS «hackeadas» del set «Caprini» (regalo, dic 2026; DEMO en rojo): una IA se mete a la pantalla. Cada letra sale
   como código rojo que cambia sin parar y se «descifra» en su lugar, de izquierda a derecha; un rayo rojo salta de la letra
   que ya quedó a la que se está descifrando, y al final la palabra da un pulso con doble imagen roja. */
function wrCapIn(box,snd){let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  const old=box.__cpi;if(old){old.a.forEach(a=>{try{a.cancel()}catch(e){}});old.t.forEach(clearTimeout);clearInterval(old.iv);old.r()}
  [].slice.call(box.querySelectorAll('.cpx')).forEach(e=>e.remove());
  const fx=v=>+(+v).toFixed(2),R=(a,b)=>a+Math.random()*(b-a),AN=[],TM=[],ps=cs.map(el=>[el.style.position,el.style.zIndex,el.style.opacity]);
  const A=(el,kf,o)=>{try{const a=el.animate(kf,o);AN.push(a);return a}catch(e){return null}},W=(t,f)=>TM.push(setTimeout(f,t));
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  const cs0=getComputedStyle(cs[0]),fs=parseFloat(cs0.fontSize)||16,bw=box.clientWidth||box.offsetWidth,bh=box.clientHeight||box.offsetHeight;
  const bR=box.getBoundingClientRect(),sc=box.offsetWidth?bR.width/box.offsetWidth||1:1;
  const pos=el=>{let x=0,y=0,e=el;while(e&&e!==box){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e===box)return [x,y,el.offsetWidth,el.offsetHeight];
    const r=el.getBoundingClientRect();return [(r.left-bR.left)/sc,(r.top-bR.top)/sc,r.width/sc,r.height/sc]};
  const GL='01<>/\\#%&$@=+*?ABCDEFX0123456789',TA=160,st=Math.min(60,n>1?760/(n-1):60),SCR=420,LAND=TA+Math.round((n-1)*st)+SCR,END=LAND+560;
  const ov=document.createElement('span');ov.className='cpx';ov.style.cssText=`position:absolute;left:0;top:0;width:${bw}px;height:${bh}px;pointer-events:none;z-index:1;overflow:visible`;box.insertBefore(ov,box.firstChild);
  const mk=(html,css)=>{const e=document.createElement('span');e.style.cssText='position:absolute;display:block;'+css;e.innerHTML=html||'';ov.appendChild(e);return e};
  /* 1) interferencia: la caja parpadea en rojo con rayitas de pantalla vieja */
  const tint=mk('',`left:-6px;top:-6px;right:-6px;bottom:-6px;border-radius:10px;background:repeating-linear-gradient(0deg,rgba(255,40,60,.2) 0 2px,rgba(255,40,60,0) 2px 5px),radial-gradient(ellipse at 50% 50%,rgba(255,40,60,.05),rgba(255,30,50,.22));box-shadow:inset 0 0 0 2px rgba(255,42,58,.55),0 0 18px rgba(255,30,50,.35);opacity:0`);
  A(tint,[{opacity:0},{opacity:1,offset:.04},{opacity:.3,offset:.07},{opacity:1,offset:.1},{opacity:.8,offset:.85},{opacity:0}],{duration:LAND+200,fill:'both'});
  for(let k=0;k<6;k++){const y=fx(bh*R(.05,.95)),e=mk('',`left:-4%;top:${y}px;width:108%;height:${k%3?1:2}px;background:linear-gradient(90deg,rgba(255,40,60,0),rgba(255,120,130,.8),rgba(255,40,60,0));opacity:0`);
    A(e,[{opacity:0,transform:'translateX(0)'},{opacity:1,transform:`translateX(${fx(R(-10,10))}px)`,offset:.3},{opacity:0,transform:`translateX(${fx(R(-20,20))}px)`}],{duration:R(90,180),delay:R(0,LAND),fill:'both'})}
  /* 2) cada letra: código que cambia y se descifra en su lugar */
  const fam="ui-monospace,Menlo,Consolas,monospace",G=[];
  cs.forEach((el,i)=>{const q=pos(el),ch=(el.textContent||'').trim(),dl=TA+Math.round(i*st),lk=dl+SCR;el.style.position='relative';el.style.zIndex='2';
    A(el,[{opacity:0},{opacity:0,offset:.999},{opacity:1}],{duration:lk,fill:'backwards'});
    A(el,[{filter:'brightness(3)',textShadow:'0 0 6px #fff,0 0 18px #ff2a3a',transform:'translateX(-3px)'},{filter:'brightness(1.6)',textShadow:'-.1em 0 0 rgba(255,40,60,.8),.06em 0 0 rgba(255,236,238,.6)',transform:'translateX(2px)',offset:.3},{filter:'brightness(1)',textShadow:'0 0 0 rgba(0,0,0,0)',transform:'none'}],{duration:320,delay:lk});
    if(snd)W(lk,snd);
    if(!ch)return;
    const g=mk('',`left:${fx(q[0])}px;top:${fx(q[1])}px;width:${fx(q[2])}px;height:${fx(q[3])}px;line-height:${fx(q[3])}px;text-align:center;font-family:${fam};font-weight:800;font-size:${fx(fs*.92)}px;color:#ff4d5e;text-shadow:0 0 .2em #ff2a3a,0 0 .5em rgba(255,20,45,.8);opacity:0`);
    A(g,[{opacity:0},{opacity:0,offset:fx(dl/lk)},{opacity:1,offset:fx(Math.min(.99,(dl+40)/lk))},{opacity:1}],{duration:lk,fill:'both'});
    G.push({g,dl,lk,q})});
  /* el código cambia cada 50 ms y el rayo salta de la letra que ya quedó a la que se descifra */
  const sv=mk(`<svg width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}" style="overflow:visible"><polyline fill="none" stroke="#ff2a3a" stroke-width="${fx(fs*.28)}" stroke-opacity=".35" stroke-linejoin="round" stroke-linecap="round"/><polyline fill="none" stroke="#fff0f2" stroke-width="${fx(Math.max(1,fs*.08))}" stroke-linejoin="round" stroke-linecap="round"/></svg>`,`left:0;top:0;width:${bw}px;height:${bh}px;overflow:visible`);
  const PL=[].slice.call(sv.querySelectorAll('polyline')),t0=Date.now();
  /* la barra que escanea de izquierda a derecha siguiendo a la letra que se descifra */
  if(G.length){const xa=G[0].q[0],xb=G[G.length-1].q[0]+G[G.length-1].q[2],sb=mk('',`left:${fx(xa-6)}px;top:${fx(-bh*.15)}px;width:4px;height:${fx(bh*1.3)}px;background:linear-gradient(180deg,rgba(255,40,60,0),#fff0f2 30%,#ff2a3a 70%,rgba(255,40,60,0));box-shadow:0 0 10px #ff2a3a,0 0 22px rgba(255,30,50,.7);opacity:0`);
    A(sb,[{opacity:0,transform:'translateX(0)'},{opacity:1,transform:'translateX(0)',offset:.06},{opacity:1,transform:`translateX(${fx(xb-xa+8)}px)`,offset:.94},{opacity:0,transform:`translateX(${fx(xb-xa+12)}px)`}],{duration:LAND-TA+SCR*.2,delay:TA+SCR*.6,easing:'linear',fill:'both'})}
  /* al quedar cada letra: chispitas rojas que saltan */
  G.forEach(o=>{const cx=o.q[0]+o.q[2]/2,cy=o.q[1]+o.q[3]/2;for(let k=0;k<4;k++){const a=R(0,6.28),d=R(.5,1.1)*fs,e=mk('',`left:${fx(cx-2)}px;top:${fx(cy-2)}px;width:4px;height:4px;border-radius:50%;background:#fff0f2;box-shadow:0 0 6px #ff2a3a,0 0 2px #fff;opacity:0`);
    A(e,[{opacity:1,transform:'translate(0,0) scale(1)'},{opacity:0,transform:`translate(${fx(Math.cos(a)*d)}px,${fx(Math.sin(a)*d)}px) scale(.3)`}],{duration:R(220,340),delay:o.lk,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'})}});
  const iv=setInterval(()=>{const t=Date.now()-t0;let a=null,b=null;
    G.forEach(o=>{if(t>=o.dl&&t<o.lk){o.g.textContent=GL[Math.floor(Math.random()*GL.length)];o.g.style.color=Math.random()<.22?'#fff0f2':'#ff4d5e';if(!b)b=o}else if(t>=o.lk){if(o.g.isConnected)o.g.remove();a=o}});
    if(a&&b&&Math.random()<.85){const x0=a.q[0]+a.q[2]/2,y0=a.q[1]+a.q[3]/2,x1=b.q[0]+b.q[2]/2,y1=b.q[1]+b.q[3]/2,P=[[x0,y0]];
      for(let k=1;k<6;k++){const u=k/6;P.push([x0+(x1-x0)*u+R(-2,2),y0+(y1-y0)*u+R(-.45,.45)*fs])}P.push([x1,y1]);const s=P.map(p=>fx(p[0])+','+fx(p[1])).join(' ');PL.forEach(l=>l.setAttribute('points',s))}
    else PL.forEach(l=>l.setAttribute('points',''));
    if(t>LAND+60){clearInterval(iv);PL.forEach(l=>l.setAttribute('points',''))}},50);
  /* 3) el pulso final: aro rojo y doble imagen roja en toda la palabra */
  const z=Math.max(bw,bh)*1.3,rg=mk('',`left:${fx(bw/2-z/2)}px;top:${fx(bh/2-z/2)}px;width:${fx(z)}px;height:${fx(z)}px;border-radius:50%;border:2px solid #ff2a3a;box-shadow:0 0 14px #ff2a3a;opacity:0`);
  A(rg,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:560,delay:LAND,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
  cs.forEach(el=>A(el,[{textShadow:'0 0 0 rgba(0,0,0,0)'},{textShadow:'-.12em 0 0 rgba(255,40,60,.9),.08em 0 0 rgba(255,236,238,.7)',offset:.25},{textShadow:'.06em 0 0 rgba(255,40,60,.6),-.04em 0 0 rgba(255,236,238,.4)',offset:.6},{textShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:320,delay:LAND+40}));
  const fin=()=>{clearInterval(iv);ov.remove();cs.forEach((el,i)=>{el.style.position=ps[i][0];el.style.zIndex=ps[i][1]});if(box.__cpi===me)box.__cpi=null};
  const me={a:AN,t:TM,iv,r:fin};box.__cpi=me;W(END+150,fin);
  return LAND+300}
function wrIn(box,w,snd){const a=WRIN[w];if(!a||!box||wrLite())return 0;if(a.f){let r=0;try{r=a.f(box,snd)||0}catch(e){}box.setAttribute('data-win',w);return r}let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  const st=Math.min(a.s,n>1?1500/(n-1):a.s);let ord=cs.map((_,i)=>i);
  if(a.o==='rnd')for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),t=ord[i];ord[i]=ord[j];ord[j]=t}else if(a.o==='rev')ord=ord.reverse();else if(a.o==='pair')ord=ord.map(i=>i>>1);
  let end=0;cs.forEach((el,i)=>{const dl=Math.round(ord[i]*st);if(a.or)el.style.transformOrigin=a.or;try{el.animate(typeof a.k==='function'?a.k(i):a.k,{duration:a.d,delay:dl,easing:a.e||'cubic-bezier(.3,1.3,.5,1)',fill:'backwards'})}catch(e){}
    if(snd)setTimeout(snd,dl);end=Math.max(end,dl+a.d)});
  /* las que pisan fuerte hacen temblar el recuadro al final */
  if(a.sh)try{box.animate([{transform:'translate(0,0)'},{transform:'translate(-5px,3px)'},{transform:'translate(4px,-3px)'},{transform:'translate(-2px,1px)'},{transform:'translate(0,0)'}],{duration:280,delay:Math.max(0,end-120)})}catch(e){}
  box.setAttribute('data-win',w);return end}
