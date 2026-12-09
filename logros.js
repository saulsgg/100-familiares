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
  {id:'colocado',r:0,n:'Colocado',d:'Termina tus 5 partidas de colocación de la clasificatoria',k:'rkpl',f:p=>p&&p.rk&&p.rk.pl>=RKPL?1:0,goal:1},
  {id:'veloz',r:1,n:'Dedo veloz',d:'Gana el botón 5 veces',k:'bz',goal:5},
  {id:'ladron',r:1,n:'Ladronzuelo',d:'Atina una respuesta en un robo',k:'steals',goal:1},
  {id:'fiel',r:1,n:'Fiel',d:'Juega 5 partidas',k:'games',goal:5},
  {id:'atinado',r:1,n:'Atinado',d:'Atina 15 respuestas',k:'hits',goal:15},
  {id:'triunfo',r:1,n:'Primer triunfo',d:'Gana tu primera partida',k:'wins',goal:1},
  {id:'cuates',r:1,n:'Ojo para la #1',d:'Atina la respuesta #1 tres veces',k:'ones',goal:3},
  {id:'ruletero',r:1,n:'Ruletero',d:'Gira la ruleta 25 veces',k:'spins',goal:25},
  {id:'duelista',r:1,n:'Duelista',d:'Gana 3 duelos de Cara a cara',k:'duel',goal:3},
  {id:'doscasas',r:1,n:'Dos casas',d:'Juega en los dos grupos: Familia y Amigos',k:'casas',set:'grp',goal:2},
  {id:'mancuerna',r:1,n:'Buena mancuerna',d:'Gana 3 partidas en el mismo equipo con la misma persona',k:'dw',f:p=>lgDuo(p,'dw_'),goal:3},
  {id:'cazador',r:2,n:'Cazador de la #1',d:'Atina la respuesta #1 diez veces',k:'ones',goal:10},
  {id:'ganador',r:2,n:'Ganador',d:'Gana 3 partidas',k:'wins',goal:3},
  {id:'colmena',r:2,n:'Mente colmena',d:'Atina justo después de una junta de tu equipo',k:'hive',goal:1},
  {id:'comodinero',r:2,n:'Comodinero',d:'Tu equipo usa los 3 comodines en una partida',k:'cmd3',goal:1},
  {id:'constante',r:2,n:'De la casa',d:'Juega 15 partidas',k:'games',goal:15},
  {id:'enciclo',r:2,n:'Enciclopedia',d:'Atina 60 respuestas',k:'hits',goal:60},
  {id:'nariz',r:2,n:'Por una nariz',d:'Gana el botón en una foto final (el 2° llega a menos de 0.025 s)',k:'photo',goal:1,pr:'fondo «Línea de meta»'},
  {id:'racha',r:2,n:'En racha',d:'Gana el botón 3 veces seguidas en una partida',k:'bzrun',goal:3},
  {id:'temporadista',r:2,n:'Temporadista',d:'Juega en 3 temporadas distintas (3 meses diferentes)',k:'temps',set:'tms',goal:3},
  {id:'pasemagia',r:2,n:'Pase de magia',d:'Tu compañero gana el botón y tú atinas una respuesta en esa ronda (5 veces)',k:'pmag',goal:5},
  {id:'sangre',r:2,n:'Sangre dorada',d:'Llega a Oro en la clasificatoria',k:'rktop',f:p=>p&&p.rk&&p.rk.top>=2?1:0,goal:1},
  {id:'rey',r:3,n:'Rey del botón',d:'Gana el botón 50 veces',k:'bz',goal:50},
  {id:'maestro',r:3,n:'Robo maestro',d:'Atina 5 robos',k:'steals',goal:5},
  {id:'limpio',r:3,n:'Tablero limpio',d:'Tu equipo destapa todo el tablero sin ninguna ✕',k:'clean',goal:1},
  {id:'supergiro',r:3,n:'Súper giro',d:'Avienta la ruleta con muchísima fuerza',k:'sup',goal:1},
  {id:'triunfador',r:3,n:'Triunfador',d:'Gana 10 partidas',k:'wins',goal:10},
  {id:'jinete',r:3,n:'Jinete',d:'Gana 5 fotos finales con el botón',k:'photo',goal:5,pr:'caballo «Pinto»'},
  {id:'podio',r:3,n:'Podio',d:'Queda entre los 3 primeros de una temporada',k:'podio',set:'tp',goal:1,pr:'entrada «Podio»'},
  {id:'unamugre',r:3,n:'Uña y mugre',d:'Juega 25 partidas en el mismo equipo con la misma persona',k:'dg',f:p=>lgDuo(p,'dg_'),goal:25},
  {id:'escalador',r:3,n:'Escalador',d:'Sube 3 divisiones de la clasificatoria en un mismo mes',k:'rkesc',f:p=>p&&p.rk?Math.max(0,p.rk.esc|0):0,goal:3},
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
  {id:'rachaliga',r:4,n:'Racha de liga',d:'Gana 5 partidas de clasificatoria seguidas',k:'rkws',f:p=>p&&p.rk?Math.max(0,p.rk.wsm|0):0,goal:5},
  {id:'rompe',r:5,n:'Rompe ruletas',d:'Rompe la ruleta',k:'brk',goal:1},
  {id:'invicto',r:5,n:'Invicto',d:'Gana 5 partidas seguidas',k:'streak',goal:5},
  {id:'perfecto',r:5,n:'Perfecto',d:'Gana una partida sin que tu equipo tenga ni una ✕',k:'perfect',goal:1},
  {id:'gente',r:5,n:'Y la gente dijo…',d:'Tu equipo hace 200 puntos en la Ronda Relámpago',k:'fm200',goal:1},
  {id:'remontada',r:5,n:'Remontada imposible',d:'Gana después de ir 200 puntos abajo antes de la última ronda',k:'comeback',goal:1},
  {id:'luz',r:5,n:'Velocidad luz',d:'Gana el botón en menos de 0.14 s',k:'luz',goal:1},
  {id:'travieso',r:5,n:'Travieso',d:'Tócale al botón antes del ¡YA! 60 veces',k:'fouls',goal:60,pr:'animalito mítico «Chispita», el ayudante travieso'},
  {id:'muralla',r:5,n:'Muralla',d:'Gana 10 Cara a cara seguidos (sin perder ni empatar ninguno)',k:'duelMax',goal:10},
  {id:'bicampeon',r:5,n:'Bicampeón',d:'Queda en 1er lugar de la temporada dos meses seguidos',k:'camps',f:p=>lgCamps(p&&p.tp),goal:2,pr:'caballo «Corona de oro»'},
  {id:'imbatible',r:5,n:'Dupla imbatible',d:'Gana 5 partidas seguidas en el mismo equipo con la misma persona',k:'dwm',f:p=>lgDuo(p,'dwm_'),goal:5},
  {id:'mvpliga',r:5,n:'MVP de la liga',d:'Sé el MVP en 15 partidas de clasificatoria',k:'rkmvp',f:p=>p&&p.rk?Math.max(0,p.rk.mvp|0):0,goal:15},
  {id:'gemelos',r:6,n:'Gemelos',d:'Tocar el botón en el mismo milisegundo que alguien del otro equipo',k:'twin',goal:1,
    hi:'Cuentan que la primera noche que se jugó, dos primos tocaron el botón tan al mismo tiempo que la pantalla se quedó pensando quién había ganado. Desde entonces el botón se acuerda de cada pareja que lo vuelve a hacer.'},
  {id:'tigres',r:6,n:'Tres tristes tigres',d:'Tocar el botón en exactamente 0.333 s',k:'t333',goal:1,
    hi:'Tres tristes tigres tragaban trigo en un trigal, y cada uno tardaba justo un tercio de segundo en decirlo. Si tu dedo llega en 0.333 s, los tigres te aceptan como el cuarto.'},
  {id:'filo',r:6,n:'Al filo',d:'En la última ronda, atinar en el último segundo y que tu equipo gane',k:'edge',goal:1,
    hi:'Última ronda, el reloj a punto de tronar y todo el tablero en juego. Casi todos se congelan; solo los de sangre fría escriben en el último segundo… y le atinan.'},
  {id:'destino',r:6,n:'Ruleta del destino',d:'Romper la ruleta y que caiga en ×4',k:'brk4',goal:1,
    hi:'La ruleta guarda un secreto: cuando alguien la rompe, a veces el destino la deja caer en el ×4. Muy poca gente lo ha visto con sus propios ojos.'},
  {id:'mente',r:6,n:'Mente de cien',d:'En la Ronda Relámpago, que todas tus respuestas sean la número 1',k:'mente',goal:1,
    hi:'Dicen que cuando se levantaron las encuestas de este juego hubo alguien que contestó igualito que la mayoría en todas las preguntas. Nunca se supo quién fue. Si en la Ronda Relámpago todas tus respuestas son la número 1, a lo mejor eras tú.'},
  {id:'almas',r:6,n:'Almas gemelas',d:'En la Ronda Relámpago, tú y tu compañero contestan lo mismo en las 5 preguntas',k:'almas',goal:1,
    hi:'Cuentan que en una posada dos primos jugaron la Ronda Relámpago lado a lado, cada quien tapando su celular con la mano. Al destapar, sus cinco respuestas eran idénticas, hasta con la misma falta de ortografía. Nadie les creyó que no se habían copiado. Si a ti y a tu compañero les pasa lo mismo, ya saben lo que se siente.'},
  {id:'seissiete',r:6,n:'Seis siete',d:'En una partida de clasificatoria, en el mismo equipo, uno atina exactamente 6 respuestas y el otro exactamente 7',k:'sxs',goal:1,pr:'título «Six» (al de 6) o «Seven» (al de 7)',
    hi:'Dicen que el número de la mala suerte no existe para los que juegan en pareja: hubo una vez dos que, sin ponerse de acuerdo, terminaron la partida uno con seis atinadas y el otro con siete. Desde entonces uno es «Six», el otro es «Seven», y cuando juegan juntos se nota.'}];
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
    case 'robo':{const n=Math.min(99999,Math.floor(+v.pts||0));if(n>(c.roboMax||0))c.roboMax=n;return true}
    /* «Pase de magia»: tu compañero ganó el botón y tú atinaste en esa ronda */
    case 'pmag':add('pmag');return true;
    /* «Seis siete»: tú atinaste 6 (o 7) y alguien de tu equipo 7 (o 6) en una partida de clasificatoria; sx6/sx7 dan el título «Six»/«Seven» */
    case 'sxs':add('sxs');if(v.n===6||v.n===7)add('sx'+v.n);
      /* con quién (dic 2026): para el hilo de luz y la entrada juntos en la sala (lgDp) */
      if(Array.isArray(v.pu))v.pu.filter(lgPid).slice(0,7).forEach(id=>add('s67_'+id));return true}
  return false}
/* cuánto llevas de un logro: un contador (k), cuántas cosas distintas (set: grupos, meses, temporadas con premio) o una cuenta (f) */
function lgVal(p,l){p=p||{};const c=p.c||{};if(l.f)return +l.f(p)||0;if(l.set){const o=p[l.set];return o&&typeof o==='object'?Object.keys(o).length:0}
  return l.k==='streak'?(+c.streakMax||0):(+c[l.k]||0)}
/* cuántos meses seguidos quedaste en 1er lugar de la temporada (tp = {mes: lugar}) */
function lgCamps(tp){tp=tp&&typeof tp==='object'?tp:{};const M=Object.keys(tp).filter(m=>+tp[m]===1&&/^\d{4}-\d{2}$/.test(m)).map(m=>+m.slice(0,4)*12+(+m.slice(5)-1)).sort((a,b)=>a-b);
  let best=0,run=0;M.forEach((x,i)=>{run=i&&x===M[i-1]+1?run+1:i&&x===M[i-1]?run:1;best=Math.max(best,run)});return best}
/* al terminar una partida: en qué grupo (Familia o Amigos) y en qué temporada (mes) jugaste */
function lgGame(p,v){v=v||{};if(v.grp==='fam'||v.grp==='ami'){p.grp=p.grp&&typeof p.grp==='object'?p.grp:{};p.grp[v.grp]=1}
  if(typeof v.m==='string'&&/^\d{4}-\d{2}$/.test(v.m)){p.tms=p.tms&&typeof p.tms==='object'?p.tms:{};p.tms[v.m]=1}
  lgPair(p,v)}
/* parejas (dic 2026): «las mismas dos personas en el mismo equipo». La pantalla manda en gend pu = los id de tus compañeros de
   equipo (con 3 en el equipo, cada uno cuenta como pareja). Por compañero: partidas juntos c['dg_'+id], ganadas juntos c['dw_'+id]
   y la mejor racha de ganadas seguidas juntos c['dwm_'+id] (entre aparatos se queda la más alta: psMx en nube.js); la racha que va
   en curso es de cada aparato (p.dws, como p.drun). Empatar no la corta. */
const lgPid=x=>typeof x==='string'&&/^[\w-]{3,40}$/.test(x);
function lgPair(p,v){const L=Array.isArray(v.pu)?v.pu.filter(lgPid).slice(0,7):[];if(!L.length)return;const c=p.c=p.c||{};
  p.dws=p.dws&&typeof p.dws==='object'&&!Array.isArray(p.dws)?p.dws:{};
  L.forEach(id=>{c['dg_'+id]=(+c['dg_'+id]||0)+1;if(v.won){c['dw_'+id]=(+c['dw_'+id]||0)+1;p.dws[id]=(+p.dws[id]||0)+1;c['dwm_'+id]=Math.max(+c['dwm_'+id]||0,p.dws[id])}else if(!v.tie)p.dws[id]=0})}
/* las parejas con las que tus cosas interactúan (dic 2026): [[id,'imb'|'s67'],…]. «Dupla imbatible» con esa persona (5 ganadas
   seguidas juntos) o «Seis siete» con ella. Lo manda el celular (dp) y la tele, si los dos están en el mismo equipo en la sala,
   los une con un hilo de luz y les hace su entrada juntos (j_duo.js). */
function lgDp(p){const c=p&&p.c||{},o={};for(const k in c){const v=+c[k]||0;
    if(k.slice(0,4)==='dwm_'&&v>=5&&!o[k.slice(4)])o[k.slice(4)]='imb';else if(k.slice(0,4)==='s67_'&&v>0)o[k.slice(4)]='s67'}
  return Object.keys(o).filter(lgPid).slice(0,8).map(id=>[id,o[id]])}
const dpClean=a=>Array.isArray(a)?a.filter(x=>Array.isArray(x)&&lgPid(x[0])&&(x[1]==='imb'||x[1]==='s67')).slice(0,8).map(x=>[x[0],x[1]]):null;
/* lo más que llevas con una misma pareja (pre = 'dg_', 'dw_' o 'dwm_') */
function lgDuo(p,pre){const c=p&&p.c||{};let m=0;for(const k in c)if(k.slice(0,pre.length)===pre)m=Math.max(m,+c[k]||0);return m}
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
const TPTIT={tp_campeon:{n:'Campeón de temporada',r:5,c:' tit-camp'},tp_torneo:{n:'Campeón del torneo',r:5,c:' tit-camp'},tp_creador:{n:'Atemporal',r:6,c:' tit-atm'},tp_creadorb:{n:'Atemporal',r:6,c:' tit-atmb'},tp_diamante:{n:'Diamante',r:5,c:' tit-dia'},tp_67:{n:'6-7',r:6,c:' tit-67'},tp_six:{n:'Six',r:6,c:' tit-67'},tp_seven:{n:'Seven',r:6,c:' tit-67'}};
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
  r.ids=Array.isArray(r.ids)?r.ids.filter(x=>typeof x==='string').slice(-30):[];
  /* logros de la clasificatoria: racha de ganadas (ws, la mejor wsm), veces MVP, divisiones que subiste en el mes (esc, la mejor) desde s0 */
  ['ws','wsm','mvp','esc'].forEach(k=>r[k]=Math.max(0,Math.floor(+r[k]||0)));r.s0=r.s0==null?r.rp:Math.max(0,Math.floor(+r.s0||0));r.past=r.past&&typeof r.past==='object'&&!Array.isArray(r.past)?r.past:{};return r}
/* cambio de mes: insignia con lo más alto que llegaste y los puntos a la mitad; devuelve {s,b,c} si hubo premio */
function rkRoll(r,m){if(r.s===m)return null;let o=null;
  if(r.n>0&&r.pl>=RKPL){const b=rkOf(r.best);r.past[r.s]={t:b.t,d:b.d};o={s:r.s,b,c:RKPRZ[b.t]||0}}
  r.s=m;r.rp=Math.floor(r.rp/2);r.best=r.rp;r.s0=r.rp;r.n=0;r.pr=0;return o}
/* lo que una partida le hace al rango: colocación (doble al ganar, mitad al perder), protección al subir y títulos */
function rkGame(r,cp,x){x=x||{};const b0=rkOf(r.rp),pl0=r.pl,plc=pl0<RKPL;let d=Math.max(-12,Math.min(40,cp|0)),prot=0;
  if(plc){d=d>0?d*2:Math.round(d/2);r.pl++}
  let rp=Math.max(0,r.rp+d);
  if(!plc&&d<0&&r.pr>0&&b0.t>0&&rp<rkTierFl(b0.t)){rp=rkTierFl(b0.t);r.pr--;prot=1}
  const a=rkOf(rp);if(!plc&&a.t>b0.t)r.pr=2;
  r.rp=rp;r.n++;r.best=Math.max(r.best,rp);const t0=r.top;if(r.pl>=RKPL)r.top=Math.max(r.top,a.t);
  /* para los logros: x.w = 1 ganó, 0 empate, -1 perdió · x.mvp = fue el MVP. Las divisiones cuentan desde que terminas la colocación */
  if(x.w>0){r.ws=(r.ws|0)+1;r.wsm=Math.max(r.wsm|0,r.ws)}else if(x.w<0)r.ws=0;if(x.mvp)r.mvp=(r.mvp|0)+1;
  const dv=q=>Math.floor(Math.min(q,RKTOP)/RKDIV);if(r.pl>=RKPL){if(plc)r.s0=rp;else r.esc=Math.max(r.esc|0,dv(rp)-dv(r.s0|0))}
  const up=r.pl>=RKPL&&!plc&&(a.t>b0.t||a.t===b0.t&&a.d<b0.d),dn=!plc&&(a.t<b0.t||a.t===b0.t&&a.d>b0.d),done=plc&&r.pl>=RKPL;
  return{d,b0,a,plc,done,up,dn,prot,pl:r.pl,dia:r.top>=4&&t0<4,s67:r.top>=5&&t0<5}}
/* lo que se enseña de tu rango (en la sala y en la presentación) */
function rkPub(r){if(!r||!r.n&&!r.pl&&r.top<0)return null;const o=rkOf(r.rp);return{t:o.t,d:o.d,pl:r.pl<RKPL?r.pl:0,rp:r.pl<RKPL?0:r.rp}}

/* cosas del creador del juego: solo se activan en su perfil con su código */
const CRE={a:'cr',w:'creador',h:'creador',fo:'fo_creador',bu:'bu_creador',ce:'ce_creador'};
/* el set B «Tiempo borrado» (dic 2026): también solo del creador; trae los dos y escoge pieza por pieza (el caballo es el mismo) */
const CREB={a:'crb',w:'creadorb',t:'tp_creadorb',fo:'fo_creadorb',bu:'bu_creadorb',ce:'ce_creadorb'};
const shopIt=(k,id)=>{try{return shopGet(k,id)}catch(e){return null}};
const lgTitle=id=>LGM[id]?LGM[id].n:TPTIT[id]?TPTIT[id].n:(shopIt('ti',id)||{}).n||'';
/* aura alrededor del animalito: clase según la rareza */
const lgAu=a=>typeof a==='string'&&a.slice(0,3)==='lg_'&&LGM[a.slice(3)]&&LGM[a.slice(3)].r>=4&&LGAU[a.slice(3)];
const lgW=w=>typeof w==='string'&&/^lg[a-z]+$/.test(w)&&lgAu('lg_'+w.slice(2)),lgB=b=>typeof b==='string'&&/^bu_lg[a-z]+$/.test(b)&&lgAu('lg_'+b.slice(5));
/* «auv»: las auras que ya tienen su dibujo nuevo (auras.js las arma y deja la lista en window.AUV) */
const auvC=k=>{try{return window.AUV&&window.AUV[k]?' auv':''}catch(e){return''}};
const auraCls=a=>typeof a==='string'?(a===CRE.a?' aura aus-creador'+auvC('creador'):a===CREB.a?' aura aus-creadorb'+auvC('creadorb'):lgAu(a)?' aura aul-'+a.slice(3)+auvC(a.slice(3)):shopIt('au',a)?' aura aus-'+a.slice(3)+auvC('s:'+a.slice(3)):''):a>=0&&a<RAR.length?' aura aura-'+RAR[a].k+auvC(RAR[a].k):'';
/* lo que un jugador trae puesto, ya revisado (para que nadie mande cosas raras) */
/* ===== COSMÉTICOS QUE EVOLUCIONAN (plan grande, dic 2026; demo): maestría del aura (nivel 1 a 3, el que se enseña) y color de
   energía (solo en nivel 3). eq.ms = {l, c}. La cuenta la lleva el celular (evo.js); aquí solo se limpia y se dibuja. ===== */
const MSCOL=[{n:'Original',c:'#ffd23f'},{n:'Rosa',c:'#ff2d8a'},{n:'Turquesa',c:'#1fd1c1'},{n:'Dorado',c:'#ffb627'},{n:'Morado',c:'#b06cff'}];
const msClean=m=>m&&typeof m==='object'?{l:Math.max(1,Math.min(3,m.l|0)),c:Math.max(0,Math.min(MSCOL.length-1,m.c|0))}:{l:1,c:0};
const msCls=e=>{const m=e&&e.ms;if(!m||!((m.l|0)>=2)||e.a==null||e.a===-1)return '';return ' aum'+Math.min(3,m.l|0)+((m.l|0)>=3&&(m.c|0)>0&&(m.c|0)<MSCOL.length?' aumc'+(m.c|0):'')};
/* el fondo que va en el id del animalito: «Tormenta eléctrica» con su efecto especial prendido es fo_caprig */
const foFx=e=>e&&e.fo==='fo_capri'&&e.fg?'fo_caprig':e&&e.fo||'';
function eqClean(e){e=e&&typeof e==='object'?e:{};const S=(k,v)=>typeof v==='string'&&shopIt(k,v)?v:'';
  return{t:LGM[e.t]||TPTIT[e.t]||S('ti',e.t)?e.t:'',a:Number.isInteger(e.a)&&e.a>=0&&e.a<RAR.length?e.a:S('au',e.a)||(e.a===CRE.a||e.a===CREB.a||lgAu(e.a)?e.a:-1),h:HORSES.some(x=>x.id===e.h)?e.h:S('hz',e.h)||(e.h===CRE.h?CRE.h:''),w:WRITES.some(x=>x.id===e.w)?e.w:S('wr',e.w)||(e.w===CRE.w||e.w===CREB.w||lgW(e.w)?e.w:''),
    sk:S('sk',e.sk),ac:S('ac',e.ac),fo:S('fo',e.fo)||(e.fo===CRE.fo||e.fo===CREB.fo?e.fo:''),bu:S('bu',e.bu)||(e.bu===CRE.bu||e.bu===CREB.bu||lgB(e.bu)?e.bu:''),ce:S('ce',e.ce)||(e.ce===CRE.ce||e.ce===CREB.ce?e.ce:''),md:mdClean(e.md),pw:typeof pwClean==='function'?pwClean(e.pw):{},ms:msClean(e.ms),fg:e.fg?1:0}}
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
/* títulos con efecto desde legendario (más raro = más efecto; ver cmd.css). Los de la tienda de rareza 4 o más sin clase
   propia siguen con el de su rareza (.tit-leg/.tit-mit/.tit-sec); los logros traen el suyo (TXL, abajo) */
const titCls=id=>{const si=!LGM[id]&&!TPTIT[id]&&shopIt('ti',id);if(si&&si.c)return si.c;const r=LGM[id]?lgR(id):TPTIT[id]?-2:(si||{r:-1}).r;
  return r===-2?TPTIT[id].c:r>=4?(LGM[id]&&TXL[id]?' tit-x tx'+r+' tx-'+id:' tit-'+RAR[r].k):''};
/* ===================== TÍTULOS CON EFECTO PROPIO (dic 2026) =====================
   Cada logro legendario, mítico o secreto trae su efecto (estilos «.tx-<id>» al final de cmd.css): legendario = su tema y
   un movimiento · mítico = dos capas y partículas · secreto = una historia corta. titCls(id) da « tit-x tx<r> tx-<id>»
   (r = la rareza que tiene HOY, lgR: si bajó, el efecto se simplifica solo con .tx4/.tx5; si bajó de legendario queda normal).
   titH(id,s,sm) arma lo de adentro: <t-w> con la palabra (la letra de verdad es el contorno y una copia encima, ::after, el
   relleno), cada letra en su <t-l> si el efecto las mueve (l:1) y los adornos <t-d> (sin texto: textContent sigue igual,
   las «» quedan afuera; si va letra por letra, cada palabra en su <t-g> para que solo se corte el renglón entre palabras).
   sm = chiquito junto al nombre (sala, marcador, tu barra del celular…): más discreto.
   titSet(el,id,s,sm) lo pone en un elemento solo si cambió (para no reiniciar la animación); titFit(el) lo achica si no cabe. */
const TXL={rayo:{d:'b'},guante:{d:'g'},relperf:{d:'s'},piedad:{d:'k'},trueno:{},sabio:{d:'u p'},asalto:{d:'m'},barrida:{d:'s1 s2 s3'},
  helios:{d:'s'},imparable:{},gigantes:{d:'c p f'},
  rompe:{l:1,d:'f s1 s2 s3 s4'},invicto:{d:'st'},perfecto:{d:'r s1 s2 s3 s4'},gente:{l:1,d:'c1 c2 c3'},remontada:{l:1,d:'a1 a2 a3'},
  luz:{d:'c1 c2'},travieso:{l:1,d:'sp'},muralla:{d:'al fb k'},bicampeon:{d:'c1 c2 g1 g2'},
  gemelos:{d:'a b f'},tigres:{d:'z1 z2 z3'},filo:{d:'tk bl h1 h2',t:'h1 h2'},destino:{d:'pt x4'},mente:{l:1,d:'n1'}};
const titEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function titH(id,s,sm){s=String(s==null?'':s);const q=TXL[id];if(!q||!LGM[id]||!(lgR(id)>=4))return titEsc(s);
  let a='',z='';const m=s.match(/^(«?)([\s\S]*?)(»?)$/);if(m&&m[2]){a=m[1];s=m[2];z=m[3]}
  const C=[...s],T=q.t?q.t.split(' '):[];let inner,i=0;
  if(q.l)inner=C.map(c=>{const k=i++;return c===' '?'</t-g> <t-g>':`<t-l data-c="${titEsc(c)}" style="--i:${k}">${titEsc(c)}</t-l>`}).join('').replace(/^/,'<t-g>')+'</t-g>';else inner=titEsc(s);
  const d=(q.d||'').split(' ').filter(Boolean).map(k=>`<t-d class="${k}"${T.includes(k)?` data-t="${titEsc(s)}"`:''}></t-d>`).join('');
  return `${a}<t-w class="${q.l?'L':'W'}${sm?' s':''}" data-t="${titEsc(s)}" style="--n:${Math.max(1,C.length)}">${inner}${d}</t-w>${z}`}
/* si no cabe a lo ancho de su lugar (la sala de la tele, el vestidor), lo achica un poco (hasta 62 %) en vez de cortarlo */
function titFit(e,a){if(!e||!e.parentElement||!e.querySelector('t-w'))return;e.style.fontSize='';const inl=getComputedStyle(e).display==='inline',
    r=inl?e.offsetWidth:e.scrollWidth;a=a||(inl?e.parentElement.clientWidth:e.clientWidth);   /* medidas sin la escala (la presentación va escalada) */
  if(a>0&&r>a+1){const f=parseFloat(getComputedStyle(e).fontSize)||12;e.style.fontSize=(f*Math.max(.62,(a-2)/r)).toFixed(2)+'px'}}
function titSet(el,id,s,sm){if(!el)return;const h=id?titH(id,s,sm):titEsc(s);if(el.__th!==h||!el.__tc||!el.contains(el.__tc)){el.__th=h;el.innerHTML=h;el.__tc=el.firstChild}}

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
  rachaliga:{c:['#ff2d8a','#ffd23f'],e:'📈',t:1.1,lw:['#ff8fc4','#ffe27a']},
  imbatible:{c:['#1fd1c1','#ff2d8a'],e:'🤝',g:'conic-gradient(#1fd1c1 0 25%,#ff2d8a 0 50%,#1fd1c1 0 75%,#ff2d8a 0)',s:2.4,t:1.6,lw:['#9ff3e8','#ff9bd1']},
  mvpliga:{c:['#ffd23f','#8fb8ff'],e:'🏅',g:'conic-gradient(from 0deg,#ffd23f,#fff3a8 15%,#8fb8ff 35%,#ffd23f 55%,#3b6dff 75%,#ffd23f)',s:2.8,t:1.3,lw:['#ffe27a','#c9dcff']},
  almas:{c:['#ff9bd1','#9ff3e8'],e:'💞',g:'conic-gradient(#ff9bd1 0 50%,#9ff3e8 0)',s:3.2,t:2.2,lw:['#ffd0e8','#d6fff8']},
  seissiete:{c:['#ff2d8a','#1fd1c1'],e:'6️⃣',g:'conic-gradient(#ff2d8a 0 46%,#0c0420 0 54%,#1fd1c1 0 100%)',s:1.8,t:.9,lw:['#ff8fc4','#9ff3e8']},
  mente:{c:['#1fd1c1','#ff2d8a'],e:'🧠',g:'conic-gradient(from 0deg,#0c0420,#1fd1c1,#ff2d8a 10%,#0c0420 20%,#1fd1c1)',s:3,lw:['#9ff3e8','#ff9bd1']},
  luz:{c:['#fffbe6','#ffd23f'],e:'💫',g:'conic-gradient(from 0deg,#fffbe6,#ffd23f 12%,#fff0 25%,#fffbe6 37%,#ffd23f 50%,#fff0 62%,#fffbe6 75%,#ffd23f 87%,#fffbe6)',s:1.2,t:.8,lw:['#fffbe6','#ffd23f']}};
(function(){if(typeof document==='undefined'||!document.head)return;let s='';
  for(const id in LGAU){const a=LGAU[id],c=a.c,k='aul-'+id;
    s+=`.${k}{position:relative;isolation:isolate;box-shadow:0 0 0 3px ${c[0]},0 0 14px ${c[0]},0 0 28px ${c[1]}aa;animation:${k} ${a.t||2.2}s ${a.f?'steps(2,end)':'ease-in-out'} infinite}`+
      `@keyframes ${k}{50%{box-shadow:0 0 0 3px ${c[1]},0 0 20px ${c[1]},0 0 36px ${c[0]}aa}}`+
      (a.g?`.${k}::before{content:'';position:absolute;top:-6px;right:-6px;bottom:-6px;left:-6px;z-index:-1;border-radius:50%;background:${a.g};animation:aulSpin ${a.s||3}s linear infinite}`:'')+
      /* (dic 2026) ya sin el emoji en la esquina del animalito: el dueño pidió quitar ese «mini icono» */'';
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
function auraCol(a){try{if(typeof a==='string'){if(a===CRE.a)return['#e9c46a','#fff0b8'];if(a===CREB.a)return['#e3173f','#ff6b86'];if(a.slice(0,3)==='lg_'&&LGAU[a.slice(3)])return LGAU[a.slice(3)].c;return AUCOL[a]||null}
  if(a>=0&&a<RAR.length)return[RAR[a].c,'#ffffff']}catch(e){}return null}

/* ===================== DE DÓNDE SALE CADA COSMÉTICO =====================
   g: grupo del vestidor (t título · a aura · h caballo · w letras · bu burbuja · sk piel · ac accesorio · fo fondo · ce entrada · av animalito)
   p: el perfil (para decir qué logro tuyo te lo dio). Regresa un texto corto, o '' si es lo normal. */
const COSK={t:'ti',a:'au',h:'hz',w:'wr',bu:'bu',sk:'sk',ac:'ac',fo:'fo',ce:'ce',av:'av'};
function cosOrigin(g,v,p){if(v===''||v===-1||v==null)return'';const RN=r=>RAR[r]?RAR[r].n:'';
  const lg=id=>{const l=LGM[id];return l?`🏅 Logro «${l.n}» (${RN(lgR(id))}): ${l.d}`:''};
  const tier=r=>{const mine=p&&p.ach?Object.keys(p.ach).filter(k=>LGM[k]&&lgKept(p,k)===r).map(k=>'«'+LGM[k].n+'»'):[];
    return `🏅 Premio por tener un logro ${RN(r).toLowerCase()}`+(mine.length?` (tú: ${mine.slice(0,3).join(', ')}${mine.length>3?'…':''})`:` (cualquiera de los ${['comunes','poco comunes','raros','épicos','legendarios','míticos','secretos'][r]})`)};
  if(v==='cr'||v==='crb'||v==='creador'||v==='creadorb'||v==='tp_creador'||v==='tp_creadorb'||/^(fo|bu|ce)_creadorb?$/.test(v))return'🕰️ Set «Atemporal»: solo para el creador del juego';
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
  if(x.ps){const t=x.pm&&typeof psTxt==='function'?psTxt(x.k+':'+x.id):'';return t||`🎫 Pase del mes: nivel ${x.ps} (en los meses sin premios propios)`}
  if(x.est){let c=null;try{c=COLS.find(o=>o.it.includes(x.k+':'+x.id))}catch(e){}
    return `🧩 Estampa`+(c?` de la colección «${c.n}» ${c.ic}`:'')+`: ya no se compra, sale de premio en misiones, la racha diaria, la pregunta del día o al terminar una partida`}
  if(x.ns)return'🎁 Compensación: se le dio a quien ya jugaba cuando se reiniciaron las tablas';
  let c=null;try{c=COLS.find(o=>o.it.includes(x.k+':'+x.id))}catch(e){}
  return `🛒 De la tiendita (${x.p} monedas)`+(c?` · pieza de la colección «${c.n}» ${c.ic}`:'')}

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
  /* kaiju «Lava», «Salen del rayo» (dic 2026, aprobadas): el rayo de lava barre la palabra y cada letra sale justo por donde pasa (wrLavaIn, abajo) */
  kaiju:{f:(b,snd)=>wrLavaIn(b,snd)},
  pnav:{k:[{opacity:0,transform:'translateY(-95%) rotate(-28deg)'},{opacity:1,transform:'translateY(8%) rotate(12deg)',offset:.55},{transform:'translateY(-3%) rotate(-6deg)',offset:.78},{opacity:1,transform:'translateY(0) rotate(0deg)'}],d:560,s:50,or:'50% 0%',e:'ease-out'},
  creador:{f:(b,snd)=>wrAtmIn(b,snd)},   /* «Atemporal»: aparecen rebobinando (wrAtmIn, abajo) */
  creadorb:{f:(b,snd)=>wrAtbIn(b,snd)},   /* «Atemporal» B «Tiempo borrado»: «El corte» (ATB.wr, abajo) */
  glitch:{f:(b,snd)=>wrPapuIn(b,snd)},
  hologr:{f:(b,snd)=>wrHoloIn(b,snd)},   /* «Impresión holográfica» del set «Holograma» (dic 2026; FXP.holo.wr en j_fxp.js, wrHoloIn abajo) */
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
  lgrachaliga:{k:[{opacity:0,transform:'translateY(90%) scale(.7)'},{opacity:1,transform:'translateY(-18%) scale(1.12)',offset:.6},{opacity:1,transform:'translateY(0) scale(1)'}],d:380,s:38,e:'ease-out'},
  lgimbatible:{k:[{opacity:0,transform:'translateX(-60%)'},{opacity:1,transform:'translateX(6%)',offset:.7},{opacity:1,transform:'translateX(0)'}],d:420,s:45,o:'pair'},
  lgmvpliga:{k:[{opacity:0,transform:'scale(.2) rotate(-30deg)',filter:'brightness(3)'},{opacity:1,transform:'scale(1.25) rotate(6deg)',filter:'brightness(1.6)',offset:.6},{opacity:1,transform:'scale(1) rotate(0deg)',filter:'brightness(1)'}],d:480,s:50},
  lgalmas:{k:[{opacity:0,transform:'translateY(-40%) scale(.8)',filter:'blur(3px)'},{opacity:.7,transform:'translateY(4%) scale(1.04)',filter:'blur(0px)',offset:.7},{opacity:1,transform:'none',filter:'blur(0px)'}],d:600,s:55,o:'pair'},
  lgseissiete:{k:[{opacity:0,transform:'translateY(-110%) rotate(-12deg)'},{opacity:1,transform:'translateY(8%) rotate(4deg)',offset:.6},{transform:'translateY(-4%) rotate(-2deg)',offset:.8},{opacity:1,transform:'none'}],d:440,s:67,e:'ease-in'},
  lgmente:{k:[{opacity:0,transform:'scale(2.2)',filter:'blur(4px)'},{opacity:.6,transform:'scale(.9)',filter:'blur(0px)',offset:.6},{opacity:1,transform:'scale(1)',filter:'blur(0px)'}],d:520,s:40,o:'rnd'},
  lgmuralla:{k:[{opacity:0,transform:'translateY(-130%)'},{opacity:1,transform:'translateY(0)',offset:.7},{transform:'translateY(-7%)',offset:.85},{opacity:1,transform:'translateY(0)'}],d:420,s:55,o:'pair',e:'ease-in',sh:1},
  lgluz:{k:[{opacity:0,transform:'scale(.15)',filter:'blur(8px) brightness(5)'},{opacity:1,transform:'scale(1.05)',filter:'blur(0px) brightness(2)',offset:.5},{opacity:1,transform:'scale(1)',filter:'blur(0px) brightness(1)'}],d:260,s:18,e:'ease-out'}};
const wrLite=()=>{try{return document.documentElement.classList.contains('lite')}catch(e){return false}};
/* anima las letras que ya están en box con la entrada de su estilo; regresa cuándo termina (ms) o 0 si no hay entrada */
/* ===================== «MUNDO DETENIDO» (set «Atemporal» del creador; aprobado al 100 % en dic 2026) =====================
   El motor de todo el set (letras, entrada, burbuja, caballo y poderes). REGLA del dueño: mientras el tiempo está detenido NO se
   ve pasar nada; cuando el tiempo regresa, lo nuevo YA ESTÁ. ATM.stop(x,y,o): desde (x,y) se abre una esfera de oro cuyo
   cascarón invierte los colores; detrás todo se queda gris y QUIETO (se pausan las animaciones de la página que no son del
   efecto; body.ent-frz pausa las de CSS y pone las auras quietas). o.box = solo ese rectángulo (con sus esquinas o.rad);
   o.thin = esfera delgada (cosas chicas); o.pause:false = no pausa nada (lo hace quien lo llama); o.keep = elementos que no se
   pausan; o.z = capa. .back(ms,fin): el gris se CONTRAE hacia (x,y) y, al cerrarse, el tiempo regresa y se llama fin().
   ATM.pop(el): lo que «ya está» al regresar (destello de oro, brillo que lo cruza y un aro). En modo ligero, tele vieja o sin
   backdrop-filter: solo un gris que entra y sale. */
const ATM=(()=>{const G='#ffd36a',GW='#fff3c4',GRAY='grayscale(1) sepia(.32) hue-rotate(28deg) brightness(.8) contrast(1.2)',INV='invert(1) hue-rotate(180deg)';
  const lite=()=>{try{const c=document.documentElement.classList;return c.contains('lite')||c.contains('tvlow')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}};
  const bf=(()=>{try{return CSS.supports('backdrop-filter','invert(1)')||CSS.supports('-webkit-backdrop-filter','invert(1)')}catch(e){return false}})();
  const px=v=>typeof v==='number'?v+'px':v,f2=n=>(+n).toFixed(2);
  const P=(par,css,html)=>{const e=document.createElement('i');e.style.cssText='position:absolute;display:block;pointer-events:none;'+css;if(html)e.innerHTML=html;par.appendChild(e);return e};
  const A=(e,k,o)=>{try{return e.animate(k,o)}catch(x){return null}};
  const host=z=>{const d=document.createElement('div');d.className='atm-h ent-a';d.setAttribute('aria-hidden','true');d.style.cssText=`position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:${z||95}`;document.body.appendChild(d);return d};
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);
  const SHELL=t=>t?'radial-gradient(circle closest-side,transparent 86%,#000 91%,#000 97%,transparent 100%)':'radial-gradient(circle closest-side,transparent 70%,#000 80%,#000 95%,transparent 100%)';
  /* lo que se pausa mientras está detenido (y se reanuda en el mismo cuadro) */
  const freeze=(F,o,extra)=>{const S={a:[],v:[],c:0};if(o.pause===false)return S;
    try{if(document.getAnimations)S.a=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.nodeType===1&&!F.contains(t)&&!(extra&&extra.contains(t))&&a.playState==='running'&&!(t.closest&&t.closest('.ent-a'))&&!(o.keep||[]).some(k=>k&&(k===t||k.contains(t)))});S.a.forEach(a=>a.pause())}catch(e){}
    try{if(!document.body.classList.contains('ent-frz')){document.body.classList.add('ent-frz');S.c=1}}catch(e){}
    try{[].slice.call(document.querySelectorAll('svg')).forEach(v=>{if(F.contains(v)||(v.closest&&v.closest('.ent-a'))||(v.animationsPaused&&v.animationsPaused()))return;v.pauseAnimations();S.v.push(v)})}catch(e){}return S};
  const thaw=S=>{S.a.forEach(a=>{try{a.play()}catch(e){}});S.a=[];if(S.c){try{document.body.classList.remove('ent-frz')}catch(e){}S.c=0}S.v.forEach(v=>{try{v.unpauseAnimations()}catch(e){}});S.v=[]};
  function stop(x,y,o){o=o||{};const own=!o.F,F=o.F||host(o.z),W=innerWidth,H=innerHeight,b=o.box,D=o.ms||300,ox=b?b.left:0,oy=b?b.top:0,bw=b?b.width:W,bh=b?b.height:H,L=o.lite!=null?!!o.lite:(lite()||!bf);
    let gray,Pn=F,S={a:[],v:[],c:0};
    if(L){/* sencillo: una capa gris (mezcla «saturación») directo en la página, recortada a la caja si hay */
      gray=document.createElement('div');gray.className='ent-a';gray.setAttribute('aria-hidden','true');
      gray.style.cssText=`position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${o.z||95};background:#808080;mix-blend-mode:saturation;opacity:0`+(b?`;clip-path:inset(${f2(b.top)}px ${f2(W-b.left-b.width)}px ${f2(H-b.top-b.height)}px ${f2(b.left)}px round ${px(o.rad||18)})`:'');
      document.body.appendChild(gray);A(gray,[{opacity:0},{opacity:1}],{duration:Math.min(150,D),fill:'forwards'});
      setTimeout(()=>{S=freeze(F,o,gray)},Math.min(150,D))}
    else{const far=Math.hypot(Math.max(x-ox,ox+bw-x),Math.max(y-oy,oy+bh-y)),SZ=far*(o.thin?2.2:2.7),GS=o.thin?.94:.76;
      /* ojo: una máscara o filtro en el contenedor rompe el backdrop-filter de adentro; por eso la caja solo recorta */
      if(b)Pn=P(F,`left:${f2(b.left)}px;top:${f2(b.top)}px;width:${f2(b.width)}px;height:${f2(b.height)}px;overflow:hidden;border-radius:${px(o.rad||18)}`);
      const GD=`backdrop-filter:${GRAY};-webkit-backdrop-filter:${GRAY};background:rgba(40,48,18,.1)`;
      gray=P(Pn,`left:0;top:0;width:100%;height:100%;${GD};opacity:0`);
      const disc=(s,c)=>P(Pn,`left:${f2(x-ox-s/2)}px;top:${f2(y-oy-s/2)}px;width:${f2(s)}px;height:${f2(s)}px;border-radius:50%;transform:scale(0);`+c);
      const SH=`backdrop-filter:${INV};-webkit-backdrop-filter:${INV};-webkit-mask-image:${SHELL(o.thin)};mask-image:${SHELL(o.thin)}`,
        RIM=o.thin?`box-shadow:0 0 0 1.5px rgba(255,243,196,.9),0 0 8px ${G}`:`box-shadow:0 0 0 2px rgba(255,243,196,.8),0 0 22px ${G}`;
      const sweep=(inw,ms,ez)=>{const gc=disc(SZ*GS,GD),sh=disc(SZ,SH),rm=disc(SZ,RIM),kf=inw?[{transform:'scale(1)'},{transform:'scale(0)'}]:[{transform:'scale(0)'},{transform:'scale(1)'}];
        [gc,sh,rm].forEach(e=>A(e,kf,{duration:ms,easing:ez,fill:'forwards'}));later(F,ms+30,()=>[gc,sh,rm].forEach(e=>e.remove()))};
      sweep(0,D,'cubic-bezier(.25,.6,.45,1)');
      setTimeout(()=>{gray.style.opacity='1';S=freeze(F,o)},D);
      o.sweep=sweep}
    let gone=false;
    const api={F,lite:L,back(ms,fin){if(gone)return;ms=ms||260;if(L)A(gray,[{opacity:1},{opacity:0}],{duration:Math.min(150,ms),fill:'forwards'});else{gray.style.opacity='0';o.sweep(1,ms,'cubic-bezier(.55,0,.75,.5)')}
        setTimeout(()=>{if(gone)return;thaw(S);if(L)gray.remove();if(Pn!==F)setTimeout(()=>Pn.remove(),40);try{fin&&fin()}catch(e){}},L?Math.min(150,ms):ms)},
      kill(){gone=true;thaw(S);try{gray.remove()}catch(e){}if(own)try{F.remove()}catch(e){}}};
    return api}
  /* el brillo que cruza algo una vez (franja de luz recortada a su forma) y un aro que se abre */
  const glint=(F,r,rad,d,dur)=>{const b=P(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${px(rad||12)};overflow:hidden`),
      s=P(b,`left:0;top:-20%;width:${f2(Math.max(30,r.width*.18))}px;height:140%;background:linear-gradient(90deg,rgba(255,246,216,0),rgba(255,246,216,.85),rgba(255,246,216,0));transform:translateX(-120%) skewX(-20deg)`);
    A(s,[{transform:'translateX(-120%) skewX(-20deg)'},{transform:`translateX(${f2(r.width*1.2)}px) skewX(-20deg)`}],{duration:dur||320,delay:d||0,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});return b};
  const ring=(F,x,y,c,s,dur,d,w)=>{const e=P(F,`left:${f2(x-s/2)}px;top:${f2(y-s/2)}px;width:${f2(s)}px;height:${f2(s)}px;border-radius:50%;border:${w||2}px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    A(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||500,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});return e};
  /* «ya está»: aparece de golpe con un destello de oro, un brillo que lo cruza y un aro */
  const pop=(F,el,o)=>{o=o||{};if(!el)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let rad='12px';try{rad=getComputedStyle(el).borderRadius||rad}catch(e){}
    A(el,[{filter:`brightness(2.3) drop-shadow(0 0 14px ${G})`},{filter:'brightness(1) drop-shadow(0 0 0 rgba(255,211,106,0))'}],{duration:o.ms||560,easing:'ease-out'});
    if(o.lite)return;const e=P(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${rad};box-shadow:0 0 0 2px ${GW},0 0 18px rgba(255,211,106,.75)`);
    A(e,[{opacity:1,transform:'scale(1.05)'},{opacity:0,transform:'scale(1)'}],{duration:620,fill:'forwards'});
    glint(F,r,rad,30,380);ring(F,x,y,G,Math.max(r.width,r.height)*(o.rk||1.15),620,0,2)};
  return{G,GW,GRAY,INV,lite,bf,host,stop,pop,glint,ring,P,A,later,freeze,thaw}})();
/* LETRAS «Mundo detenido» (aprobadas al 100 %, dic 2026): al escribir, el tiempo se detiene (la esfera de oro invierte y todo se
   queda gris y quieto) y NO se ve nada; el gris se contrae y, cuando el tiempo regresa, las letras YA ESTÁN, de golpe, con un
   destello de oro, un brillo que cruza la palabra y dos aros (ahí suena el tic). ~1.6 s. */
function wrAtmIn(box,snd){let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  /* si ya estaba corriendo en esta caja (p. ej. al tocarla otra vez en el vestidor), se quita lo de antes */
  const old=box.__atm;if(old)old.r();
  const R=box.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+R.height/2,T0=240,HOLD=460,BK=300,END=T0+HOLD+BK+640,TM=[],W=(t,f)=>TM.push(setTimeout(f,t));
  const vis=cs.map(el=>el.style.opacity);cs.forEach(el=>{el.style.opacity='0'});
  const S=ATM.stop(cx,cy,{ms:T0,z:200});
  W(T0+HOLD,()=>S.back(BK,()=>{cs.forEach((el,i)=>{el.style.opacity=vis[i];ATM.A(el,[{filter:`brightness(2.6) drop-shadow(0 0 10px ${ATM.G})`},{filter:'brightness(1) drop-shadow(0 0 0 rgba(255,211,106,0))'}],{duration:600,easing:'ease-out'})});
    if(!S.lite){const r2=box.getBoundingClientRect();ATM.glint(S.F,{left:r2.left-4,top:r2.top-4,width:r2.width+8,height:r2.height+8},16,20,420);ATM.ring(S.F,cx,cy,ATM.G,r2.width*1.05,620,0,2);ATM.ring(S.F,cx,cy,ATM.GW,r2.width*.62,480,70,1.5)}
    if(snd)try{snd()}catch(e){}}));
  const fin=()=>{TM.forEach(clearTimeout);S.kill();cs.forEach((el,i)=>{el.style.opacity=vis[i]});if(box.__atm===me)box.__atm=null};
  const me={r:fin};box.__atm=me;W(END+60,fin);
  return T0+HOLD+BK+600}
/* ===================== «TIEMPO BORRADO» (set «Atemporal» B del creador; aprobado en la 7.ª ronda, dic 2026) =====================
   El motor de todo el set B (letras «El corte», burbuja, entrada y poderes), copiado tal cual de la propuesta aprobada
   (fuente/rediseno/vitrina/prop_atm7.js: «te quedó increíble… ya no le toques a los efectos de nada»). Idea: el tiempo se BORRA.
   Un corte de luz abre un DESGARRE de orillas dentadas; detrás queda el VACÍO carmesí (nebulosa, estrellas y el tiempo que corre
   como rayas) y lo de encima sigue a color; lo que se mueve brinca en FOTOGRAMAS sueltos que dejan su estela roja; los demás
   siguen en lo suyo sin darse cuenta; al regresar el tiempo la dimensión se cuartea y cae en pedazos: debajo YA PASÓ.
   Texturas ya hechas en ATBT (fuente/rediseno/vitrina/atb_tex.py; las mismas de la propuesta). Ojo con la fluidez: las copias
   caras se arman antes (casi invisibles) y la nebulosa va quieta debajo de lo que se mueve. En modo ligero, tele vieja o sin
   backdrop-filter: solo un destello carmesí y lo nuevo ya está (ATB.lite()). */
/* ATBT> */const ATBT={neb:'data:image/webp;base64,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',s1:'data:image/webp;base64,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',s2:'data:image/webp;base64,UklGRqAPAABXRUJQVlA4WAoAAAAQAAAA/wAA/wAAQUxQSLkIAAAd8IT/nyHJ37Z9vt+IVFX16G/bNk7bPrf2Wstzha3Pc2VjZdu2zZ8x6M7KzMiI7/dzctBTXXH6jIgJwP+mHr7wy1PNbbbh0j5PY7VdaaC3TkC/wTo7CUFk2tKNt6pMdoJWz3ZubmuusR4StFtjMYelCrvyIXPK69P4kgdi2w0//2h9lRuIoqG11el2FfU9/mavMT7wjH94aSmrocZnh5u3izYaUOWcWLKfTBJU6wxjMdjuTBpBrd/K9N0kjnpP+/JXDeqe34L/YL7c78eqe/EWfvPBirs8XOqn/ZPn7L3//NGK6DV+xtdnP09NF1/zwM11YS3sffr6T2yb8xN26rK0KjLPlTDemFJ/gnPbDhTRJQpAjqwCPHTdG5zbMAhUmRp1wLmvA6wrzu+GoiqyhkiDseQ6OM9NUKiIro2YOaBTdQlEEZTqpNPdWFukIOqzN/1f790BoNTVOz50SfM8r87nX+v6fuh7+ZK6+r2fb7uh67v4+odu7NdlXhdUdhpFBLCH1uW5l6ggrLKwCgzGgtwHFUF9r4TTWfpiAUErDBPEWKTNQKSECsuJILxbKaJiFYY5g5TGDCJEladJgC5bcNQ657Xc2gmqnt+D/1Pj5rKu1+1CuVLGo+LaZY3ZHsoXR9N94JO/nex4CNdiryXZ4xeFXAqyhoZp5LEwaPfMd/7g4vsLQq4yYNUA8iaPBMBLVFyYV11UV41uLqdHwt7zY7/4kYNeEG3QEHVFdHdPdhzw8Zy86cIFMVADAkWKu+t8HODWDbcouBif9mwrhuHp7d8VhBD/+uw4QDp1XJTPev5aSjaLO21jjH9x80i4SP/gN/u+60yXHuucEip8Bc3LxG2jIqyxvTjNGppqI6hxnombdW5BBHWeZpKtFQmo9XkCW2ZhtcGm9W96VP7v4b9Dhpd8/Jdl1lu3VeaO+ZSVtosSyjrQ4+laZZuoIlg2LK6jVVgYEES9tKSbjBU2QFQD1s7NyGz11UJUwlOw7AuNKNX15jctacl2whefDl3f91+fa+sf/6FrYtTh6iPIq6UiqO3HHxMNij9/ij0dLMyo75UwLxSGoKpSYTMcxaRNqiqo8jMYgW5WUa2zPNGp7RyoUmdY93BtFwiqnfN68x9Q+dd/t/b+3///j3p5r/F3aq7ZtNfy2TparW16xRqiy1mqs25QkVWjO6a1xuSEEkJmW0ie1VivohqzCs3N1wprIRqaF/Ovi7mwwl79WePZfizsX95td9tLX/podf3J1+1Otrv2teufpf24P0WFr6Bb+ju8XINSamxxolh0a1QVNc4zLSwtsmpAnaeFhq4UVdT6uAgbZGG1Ie/XmwF1z5/Hf2oOMlWdxPeLP5VZbWHXYEUjecp11m2LSmZLIM011vUuIgWRJihzfYUBCCKZLWnAbNU1EEFUjZFOszhVVysiQUKWWOiEZ1ZWEAFUt0+VJ0eaAyiV9ekxpXVZlTzxOPRty6+vrJ+3po1NE54WH8mlrJZR238JQRS59Rifek0KzeWOrnzYd7NqmAF3t4QhUAMEt990sXvO33qeWS9YAIe5StYoon57u8jg84bUKR1h4ZN++a94HhLNSUYUkSC4bdkBAUw9CZTp2GovN53l6ZT3DqeBRjbIKgi8ra1AAeSeMHhej6thJzJ3wf1J3jueCslGsiBk3G4TRVRUpkEKTTDzmAqXFO3UiDlv3TtwNKDxIrjD3lUR1EtfxGDkekztGFpJLYr5xHsHrCk/QdypRIUEaLfCjSRwTO2eQTJejY85lH9zHgD8jt+RqgAShtef6Z/9W4XH04ten+YEe0qz6br4/efkLn7RbpqnaZ4WvONKPwyb7fBzP3Q8/eHPbLYDrj4+TNNccL9+8dlm2G6G/umv+eVpmed5v8fhl5gPBRaYlVL6JgjuWydBWvqzjb44iAB68CS+6GO/stiBmMxKGVaEeB+xOGjwHD1oEMGhl6ETTwNs2Y2HANdhtltMA+7jRd3prnEVFQSRw9ZsBGDuCJ5wPAR2nehWF9zPuZB052ZS0UAc9rBRD/B/hR1LOgDAOP/qNdznIxykNgkiIgduR0SqpI7OAbo/CMAf4L4/U3eiX0SEOOytimjQknuYDe7Ih+EQjkUo7SIgDnwnEFFF7tzYOlCOBeRUln8UHP7GVUX1WSVfp3/IoP1PPn4sALj1kzj87/nsvK557bZ84fXYPGxSTlDXj08aVVS74dSMv5+toLL//GaQGHV54Onjc1mWAKktZMDpdtrZVjWhwhch3R1tCip7qbCc4aRLk0R1RI3vCSc1rlA9qxW5+slfbXePZwDBfhbIXCdyqWmGkfOedwkcDR6bRYSo0u7Egi8bFx/zXQLSYjkFQZ02G1HBtPMiNvJuAXzgx1CrW1ENXHqyiO/vXsU2ERo0zJviXmSuInnB+3wrbyOqSNCnejnNoCPXTzuEpt/7uue/sfu8/TxNS4s3pqHfbKavrR3ZRaqnDtQp/av9t/X9ph1OXvinaZ2XuUPlygkgcG9JIs8A+HAQwP/8Ep8LIaV2doCKyDzQhEwZQDYajd2iUYKgctsgKqLmrUlxwQQAo7jRNpOGAK2dDiKqyrWn0Q3MAFKiW+imAEXtSoSIaNhlJnOCLAAwJiGGSZTV8/Iti9GGF+T+H4JGieHPRgBIo+tmRAW/dCjFC8vEpzQaYtD4l/O/AtbHvhk1/CNPdm3TtDa/6G8v55xSTvj3eVpFNAeklEdCd0UDFLyNWl5Bmrs0SRuKqlTXQjGHaVwVQVHhnAg6pVkhKlphyIlOaLOIQlHlaQruoUmCaueYVZsFNc/1b34OlZ+n2vs/pl576l9Unexe8JJfHNd621xhWQddrtdad8mjp00hr1faZbZqpbPiaa2yJkpoWprlolOVfS7m/bLJuzCcDN/79zX2w9INXX/lQaZp6VDjf0shHglPA8RQ5ZzccggpBpE6wy26oZtiRK3zCXpsFmW1AbemuQiqnn/x+/h///+//ysbAFZQOCDABgAA0DMAnQEqAAEAAT5hMJRIJCKiISFTOciADAlnbuNFRJzwB/ABpUSwfN/quVO7Y8c5d/1325fBL1D+YB+p/Sd8w/7T+tJ6JvQA/YfrE/QQ/YD04P25+Cb9yP3D+AT9iv//1gHUD9J/5b+KX6AeAb8XstxKRcdnJRNfB3yetQf+N/2XrI+gB+lYrl/Zxvs9gFb0/2JHNC5JixSkRZxlaJRqYh0sBF8ryqJAsI7Q5r2ITq/PQE/21SgrCpXERcKVFsBLS0XlMfSRqJ0Q78x9F8uhAYT8GPcvrKhoEmD2Hc4ik5AAb877MuT1Lw0cp5AdSIuFKi/GP2cb9ERcKVF+Mfs42/89gxOcQlKHHRghp3Tk1itxYhzh4VzZKJUn0OuyGfnDr3kCLqY/oy4GT1hZ+ef/xbnlGDLRK7Tjowby0pTiDocYIzoMBePoqhC0zKu0vYSqrXD2jCSKlEYsMokV8VpxFFocddmGXt4Z+ZJHb1J5fXH65viCvV+IotDkOziXHaGXs4j4j4U4ftdGVaVoNAV39OyLhSovwyqqEX4x+zjfoiLhSovxj9hAAP7PoztLjKXzN8H/KZKHy2TLRlVgVe1QWx6yoDNMChvvPuutu2afNqT1gp8+po86+XfQBIfGFXwbh77MIAHMxxdHPL9mvrTGOcZiWJiHZTrq/Nk27iAmHTT8QpAkz56SMolghD+9VGphktWnHr2v9EE/5KNCR/WygfHqF07UsBpmnJ7KmXrrQd0P9wOoOphm1SDV2OXT5GHcc5GZbyAnz6xrKSwL4G4qST6n0ihdBCTYkIBqPf9OZF4kABDYcL/9//4YT//RCCD/sNdjLMqX0TmbYvD0pEscVoi7WnO8q4SFRhbfwD0KwIa9xo7G5742DsI1hBbWP//8t7cN0sCw+3sBGAhvTrxLhapoViPPTqvBlzm/JRxzm1p/vGJjXRzyh5mQTH0hjYqqkUI2Q3vksTEXHHF/mHyc775hr+Xmgt/8rc0N50B23mr9orZt4/Uk3eRXUA1sa9v+TCyzaBZzTeaw9RaT4gkb9Mtk9URy9/dix1y0wbb66+UWZnME5YIz+sHiAAAePkr2n7PET5DNcZ5dJ8acT26AmjZBvCJssAPMMtTIxUEh8yC5AtMC93tk21xWR4xSOJFvpFBDseGzZ7ssTdD0pJjepEzXdfM1TSEdtvvn+Wv6jLh9RkNlMGszHLfcxZTX8q+IaOXBBL4338HeQAT6joLeGhtixFd2hR4H38+UoxQ5J7b/kNKfRiEdftb2UBoG0pZ9WZQXs+7Ceexn7NikQ5khVxbFmMq2aR77yXxDSuXxCqISJG3/JDI+enaUlEWBwybYo8E5qy7QOPqDj2Zhem69FG5SuCyvovlKkCxJhibW/MaFB400cHeQXBC0Uye88ER7CpeNLYDf9hCEmj0AGZK3OZBR9i6GnQ2pmWLAQ6lJpW4/ZZECv4pyc1W/SRjeynNTBHJBycFAcsnnsmNKDEQNH2P7dHnqalOyixe/QNEy4j4ze/jIv/wjFdQqAymytlxTofJyHkEJyEd36gyKKWRxAXDNoilrE1pC0kAC/5Qsd1c3xxCFX4ZknMYoVLjeW4cl7Ljd9f0xrns1sWGrZGq//JkZ3CYB6oIVEdVvc5GUUsTqRwGfEwkEj181VEuQem0hXJVvAVaMh3Vx/KFSonAOnnJpJPxsiyRGpFpLCO0lGT6yQ4XI7aBIRYiKcstEPcvO5000jRjS36GvTOeLC4ixMK0Hn7t5d0G/+0v/32wsjee/Jq1HPfn3kMVyboG4qamx2hUF87C1jZ6IoMSg10defyeeGWdBzbw+yS7MVqt7z6xe3GF40MJiXb73Dm2VIkwaexXvkp0A6H+KJNVXlj5zrefnykRnsmYGY1LQkCPWbW4QY9T4ksglQzz/zapJmgIkC5P+ef3QCyu64rVFyverIMPLJpYncpLb3LsIxj/dwtQ13c8r53rZ2Up4ofO9Io26bW/gvCQYh/4gKHJtWXn/k4syDrX7J72RpA/NFKvyehIUygB0EoOHK+ApAdAMdcciCFDYQ1Mm0RboaQqerIYE+oUYl08B1sYhZfhoujVat1m8vz/E0qIwWkLv2zH0Ea0i3X5MnzsWW/+x0+NYiP0iLresdDdQ62lcnGJ/S5+i6SVZiq7e/lSl4WGTTh09eqc6VrGrRpVJKhm0zxMnyidwq/2j44cGG4BYgXpM5SmUonen3X7j6/Gx6fGkrks7ybKf0ArEbBckb6ucvN6VyXgQWHWpftmP2Dv9wKOTCbH6ut0T52TGHXkO7JFLkAAAAAAA'};/* <ATBT */
const ATB=(()=>{const CR='#e3173f',CRL='#ff6b86',CRW='#ffd6de',MG='#c2185b',PU='#7a1fa2',GD='#ffb627',TEX=typeof ATBT!=='undefined'?ATBT:{neb:'',s1:'',s2:''};
  const bf=ATM.bf,lite=()=>ATM.lite()||!bf;
  const kR=(a,b)=>a+Math.random()*(b-a),kC=(v,a,b)=>v<a?a:v>b?b:v,f2=n=>(+n).toFixed(2),px=v=>typeof v==='number'?v+'px':v;
  const kP=(par,css,html)=>{const e=document.createElement('i');e.className='atb-p';e.style.cssText='position:absolute;left:0;top:0;display:block;pointer-events:none;'+(css||'');if(html)e.innerHTML=html;par.appendChild(e);return e};
  /* con varios cuadros, la curva va en cada tramo (si un cuadro trae la suya, se respeta) */
  const kA=(e,k,o)=>{if(!e||!e.animate)return null;o=Object.assign({fill:'forwards',easing:'ease-out'},o);if(k.length>2){const ez=o.easing;o.easing='linear';k=k.map(f=>f.easing?f:Object.assign({easing:ez},f))}
    try{return e.animate(k,o)}catch(x){return null}};
  /* capa encima de todo (las letras y la burbuja; la tele y los poderes traen la suya) */
  const host=z=>{const d=document.createElement('div');d.className='atb-h';d.setAttribute('aria-hidden','true');d.style.cssText=`position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:${z||95}`;document.body.appendChild(d);return d};
  /* las esperas; en la sala (F.__ck) van con el reloj de las entradas (ENT.tset), así «Mundo detenido» también la congela */
  const later=(F,ms,f)=>{const g=()=>{if(F.isConnected)try{f()}catch(e){}};if(F.__ck&&typeof ENT!=='undefined'&&ENT.tset)ENT.tset(g,ms);else setTimeout(g,ms)};
  const fxRect=el=>{try{return el.getBoundingClientRect()}catch(e){return{left:0,top:0,width:0,height:0,right:0,bottom:0}}};
  /* copia con su estilo calculado ya puesto (como fxClone de la tele); con r, encima de donde está y con su misma escala */
  const inl=(a,b)=>{const cs=getComputedStyle(a);let t='';for(let i=0;i<cs.length;i++){const p=cs[i];if(/^(transition|animation)/.test(p))continue;t+=p+':'+cs.getPropertyValue(p)+';'}
    b.style.cssText=t+'transition:none;animation:none';
    /* lo de adentro de un dibujo (los animalitos) se queda con sus atributos: copiar el estilo de cada pieza tardaba casi medio segundo
       por cada fila de la sala y la entrada se trababa */
    if(a.tagName==='svg'||a.tagName==='SVG')return;for(let i=0;i<a.children.length&&i<b.children.length;i++)inl(a.children[i],b.children[i])};
  const fxClone=(el,r)=>{const c=el.cloneNode(true);if(c.removeAttribute){c.removeAttribute('id');c.removeAttribute('data-fxatb')}c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));c.querySelectorAll('.atb-au').forEach(z=>z.remove());inl(el,c);
    if(r){const w=el.offsetWidth||r.width,h=el.offsetHeight||r.height,k=w?r.width/w:1;c.style.position='absolute';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.width=w+'px';c.style.height=h+'px';
      c.style.margin='0';c.style.pointerEvents='none';c.style.opacity='1';c.style.filter='none';c.style.transformOrigin='0 0';c.style.transform=k!==1?`scale(${k.toFixed(4)})`:'none';c.__k=k}return c};
  /* algo escondido (la fila que todavía no llega) se copia como si se viera */
  const vis=(el,f)=>{const o=el.style.opacity,v=el.style.visibility;el.style.opacity='1';el.style.visibility='visible';try{return f()}finally{el.style.opacity=o;el.style.visibility=v}};
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const pad=(r,p,q)=>({left:r.left-p,top:r.top-(q==null?p:q),width:r.width+p*2,height:r.height+(q==null?p:q)*2});
  const rel=(r,R)=>({left:r.left-R.left,top:r.top-R.top,width:r.width,height:r.height});
  const ring=(F,x,y,c,s,dur,d,w)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:${w||2}px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    kA(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||500,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});return e};
  const cells=box=>[].slice.call(box.querySelectorAll('.l2-c')).filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const radOf=(el,d)=>{let v='';try{v=getComputedStyle(el).borderRadius}catch(e){}return v&&v!=='0px'?v:(d||'12px')};
  /* destello de colores separados (rojo/cian) al aparecer de golpe */
  const chroma=(el,ms,big)=>{const d=big?5:3;kA(el,[{filter:`drop-shadow(${d}px 0 0 rgba(255,40,80,.95)) drop-shadow(-${d*2}px 0 0 rgba(120,220,255,.7)) drop-shadow(0 0 12px ${CR})`},{filter:'drop-shadow(0 0 0 rgba(255,40,80,0)) drop-shadow(0 0 0 rgba(120,220,255,0)) drop-shadow(0 0 0 rgba(227,23,63,0))'}],{duration:ms||420,easing:'ease-out',fill:'none'})};
  /* un pedazo de la dimensión roja (la burbuja): la nebulosa quieta y las estrellas que se mueven ENCIMA, en su propia capa */
  const dimEl=(par,css,sc)=>{sc=sc||1;const a=Math.round(300*sc),b=Math.round(180*sc);
    return kP(par,`background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 45%,rgba(10,0,8,.55)),url(${TEX.s1}) ${kR(0,180)|0}px ${kR(0,180)|0}px/${b}px,url(${TEX.neb}) ${kR(0,300)|0}px ${kR(0,300)|0}px/${a}px;background-color:#16000a;`+(css||''))};
  const starL=(par,sc,ms)=>{sc=sc||1;const c=Math.round(260*sc),e=kP(par,`left:-25%;top:-25%;width:150%;height:150%;background:url(${TEX.s2}) ${kR(0,260)|0}px ${kR(0,260)|0}px/${c}px,url(${TEX.s1}) 0 0/${Math.round(240*sc)}px`);
    kA(e,[{transform:'translate(0,0)'},{transform:`translate(${f2(-36*sc*(ms||3000)/3000)}px,${f2(14*sc*(ms||3000)/3000)}px)`}],{duration:ms||3000,easing:'linear',fill:'forwards'});par.__st=e;return e};
  /* el filtro de contornos (en el tiempo borrado, los fotogramas de la burbuja son solo líneas de luz) */
  const wdef=()=>{if(document.getElementById('atbw'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0';
    s.innerHTML=`<filter id="atbw" x="-6%" y="-10%" width="112%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".21 .385 .105 .3 0 .21 .385 .105 .3 0 .21 .385 .105 .3 0 0 0 0 0 1" result="L"/>
      <feGaussianBlur in="L" stdDeviation=".6" result="Lb"/><feConvolveMatrix in="Lb" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="E"/>
      <feColorMatrix in="E" type="matrix" values="0 0 0 0 1 0 0 0 0 .92 0 0 0 0 .95 3.2 0 0 0 0" result="W"/><feGaussianBlur in="W" stdDeviation="2.2" result="Bl"/>
      <feColorMatrix in="Bl" type="matrix" values="0 0 0 0 1 0 0 0 0 .12 0 0 0 0 .3 0 0 0 1.8 0" result="G"/><feMerge><feMergeNode in="G"/><feMergeNode in="W"/><feMergeNode in="W"/></feMerge></filter>`;document.body.appendChild(s)};
  const wire=(par,el,r,t)=>{wdef();r=r||fxRect(el);const g=fxClone(el,r);g.style.filter='url(#atbw)';if(t){if(!g.__k||Math.abs(g.__k-1)<.001)g.style.transformOrigin='50% 50%';g.style.transform=(g.style.transform&&g.style.transform!=='none'?g.style.transform+' ':'')+t}if(par.__st&&par.__st.parentNode===par)par.insertBefore(g,par.__st);else par.appendChild(g);return g};
  /* EL CORTE: una línea de luz con las puntas afiladas (blanca con brillo carmesí) que se dibuja de un jalón y luego se adelgaza */
  const corte=(F,x1,y1,x2,y2,o)=>{o=o||{};const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),w=o.w||4,h=Math.ceil(w*3+8),ms=o.ms||90;
    const lens=(ww,fill,op)=>`<path d="M0 ${h} Q${f2(L*.5)} ${f2(h-ww)} ${f2(L)} ${h} Q${f2(L*.5)} ${f2(h+ww)} 0 ${h}Z" fill="${fill}" opacity="${op}"/>`;
    const e=kP(F,`left:${f2(x1)}px;top:${f2(y1-h)}px;width:${f2(L)}px;height:${h*2}px;transform-origin:0 50%;transform:rotate(${f2(a)}rad);filter:drop-shadow(0 0 ${f2(w*1.6)}px ${CR}) drop-shadow(0 0 2px #fff)`,
      svgNS(f2(L),h*2,`0 0 ${f2(L)} ${h*2}`,lens(w*2.4,CRL,.5)+lens(w,'#fff',1),'display:block;overflow:visible;transform-origin:50% 50%'));
    kA(e,[{clipPath:'inset(-60% 100% -60% 0)'},{clipPath:'inset(-60% 0% -60% 0)'}],{duration:ms,easing:'linear',fill:'forwards'});
    kA(e.firstChild,[{transform:'scaleY(1)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.2},{transform:'scaleY(.12)',opacity:.85,offset:.6},{transform:'scaleY(.03)',opacity:0}],{duration:o.hold||380,delay:ms,easing:'ease-in',fill:'both'});
    const t=kP(F,`left:${f2(x1-16)}px;top:${f2(y1-16)}px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle,#fff 0 16%,rgba(255,107,134,.85) 38%,rgba(227,23,63,0) 70%)`);
    kA(t,[{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${f2(x2-x1)}px,${f2(y2-y1)}px) scale(1.3)`,opacity:1,offset:ms/(ms+110)},{transform:`translate(${f2(x2-x1)}px,${f2(y2-y1)}px) scale(.2)`,opacity:0}],{duration:ms+110,easing:'linear',fill:'forwards'});
    return e};
  /* el parpadeo que invierte los colores (un instante) */
  const inv=(F,r,rad,ms)=>{const f='invert(1) hue-rotate(180deg) saturate(1.5)',e=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${px(rad||0)};backdrop-filter:${f};-webkit-backdrop-filter:${f}`);later(F,ms||70,()=>e.remove());return e};
  /* una ventana a la dimensión roja con la forma de r (sus esquinas) */
  const win=(F,r,rad,o)=>{o=o||{};const w=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${px(rad||0)};overflow:hidden;box-shadow:0 0 0 1.5px rgba(255,107,134,.85),0 0 16px rgba(227,23,63,.7)`);
    dimEl(w,'left:0;top:0;width:100%;height:100%',o.sc||1);starL(w,o.sc||1,o.ms||3000);return w};
  /* al regresar: pedazos de la dimensión roja que se desprenden de las orillas y se van */
  const shards=(F,r,n,o)=>{o=o||{};const cx=r.left+r.width/2,cy=r.top+r.height/2,sz=o.s||1;
    for(let i=0;i<n;i++){const sd=i%4;let X,Y;if(sd<2){X=r.left+kR(.05,.95)*r.width;Y=sd?r.top:r.top+r.height}else{X=sd>2?r.left:r.left+r.width;Y=r.top+kR(.1,.9)*r.height}
      const s=kR(12,28)*sz,a=Math.atan2(Y-cy,X-cx)+kR(-.5,.5),go=kR(36,96)*sz,tri=`${kR(0,40)|0}% 0,100% ${kR(20,60)|0}%,${kR(20,70)|0}% 100%,0 ${kR(30,80)|0}%`;
      const e=kP(F,`left:${f2(X-s/2)}px;top:${f2(Y-s/2)}px;width:${f2(s)}px;height:${f2(s)}px;background:linear-gradient(${kR(0,360)|0}deg,rgba(255,214,222,0) 55%,rgba(255,214,222,.9)),url(${TEX.neb}) ${kR(0,300)|0}px ${kR(0,300)|0}px/150px;clip-path:polygon(${tri})`);
      kA(e,[{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1},{transform:`translate(${f2(Math.cos(a)*go)}px,${f2(Math.sin(a)*go+kR(8,36)*sz)}px) rotate(${kR(-200,200)|0}deg) scale(.35)`,opacity:0}],{duration:kR(380,640),easing:'cubic-bezier(.15,.7,.4,1)',fill:'forwards'})}};
  /* se abre desde un punto (círculo que crece) */
  const openAt=(w,cx,cy,R,ms)=>kA(w,[{clipPath:`circle(0px at ${f2(cx)}px ${f2(cy)}px)`},{clipPath:`circle(${f2(R)}px at ${f2(cx)}px ${f2(cy)}px)`}],{duration:ms||240,easing:'cubic-bezier(.3,.6,.4,1)',fill:'forwards'});
  const addSh=(e,s)=>{const b=e.style.boxShadow;e.style.boxShadow=(b&&b!=='none'?b+',':'')+s};
  /* transformar una copia alrededor de su centro (las copias llevan su escala con el origen arriba a la izquierda) */
  const tf=(g,r,t)=>{const k=g.__k||1,cx=r.width/2,cy=r.height/2;g.style.transformOrigin='0 0';g.style.transform=`translate(${f2(cx)}px,${f2(cy)}px) ${t||''} translate(${f2(-cx)}px,${f2(-cy)}px) scale(${k.toFixed(4)})`;return g};
  /* un fotograma a color (copia en su lugar, movida con t) */
  const frm=(par,el,r,t)=>{const g=fxClone(el,r);tf(g,r,t);par.appendChild(g);return g};
  /* lo que queda de un fotograma cuando brinca al siguiente: su estela roja que se apaga */
  const GF='grayscale(1) brightness(.66) sepia(1) saturate(7) hue-rotate(-52deg)';
  const ghost=(g,ms)=>{if(!g||!g.isConnected)return;g.getAnimations&&g.getAnimations().forEach(a=>a.cancel());g.style.filter=GF;
    kA(g,[{opacity:.72},{opacity:0}],{duration:ms||320,easing:'ease-out',fill:'forwards'});setTimeout(()=>{try{g.remove()}catch(e){}},(ms||320)+60)};
  /* EL VACÍO de fondo, en el rectángulo r (con sus esquinas); (cx,cy) = de dónde se abre (ahí brilla más y de ahí salen las estrellas) */
  const voidL=(F,r,rad,o)=>{o=o||{};const W=r.width,H=r.height,cx=o.cx==null?W/2:o.cx,cy=o.cy==null?H/2:o.cy,ms=o.ms||3000,sc=o.sc||1;
    const w=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(W)}px;height:${f2(H)}px;border-radius:${px(rad||0)};overflow:hidden;`+
      `background:radial-gradient(ellipse at ${f2(cx)}px ${f2(cy)}px,#5c0a2c 0%,#2c0214 38%,#0c0007 100%);box-shadow:0 0 0 1.5px rgba(255,107,134,.85),0 0 26px rgba(227,23,63,.65)`);
    const a=Math.round(440*sc),n=kP(w,`left:-20%;top:-20%;width:140%;height:140%;opacity:.88;background:url(${TEX.neb}) ${kR(0,a)|0}px ${kR(0,a)|0}px/${a}px`);
    kA(n,[{transform:'translate(0,0) scale(1)'},{transform:`translate(${f2(-34*sc)}px,${f2(12*sc)}px) scale(1.07)`}],{duration:ms,easing:'linear',fill:'forwards'});
    kP(w,`left:0;top:0;width:100%;height:100%;background:radial-gradient(circle at ${f2(cx)}px ${f2(cy)}px,rgba(255,120,150,.3),rgba(227,23,63,.1) 26%,rgba(0,0,0,0) 52%)`);
    const st=(img,sz,k)=>{const e=kP(w,`left:-25%;top:-25%;width:150%;height:150%;background:url(${img}) ${kR(0,sz)|0}px ${kR(0,sz)|0}px/${sz}px;transform-origin:${f2(cx+W*.25)}px ${f2(cy+H*.25)}px`);
      kA(e,[{transform:'scale(1)'},{transform:`scale(${k})`}],{duration:ms,easing:'linear',fill:'forwards'});return e};
    st(TEX.s1,Math.round(230*sc),1.1);st(TEX.s2,Math.round(320*sc),1.28);if(o.stream!==0)w.__sm=stream(w,W,H,cx,cy,{sp:o.sp||1,q:o.sq});
    kP(w,`left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 52%,rgba(8,0,4,.72));box-shadow:inset 0 0 44px rgba(227,23,63,.5)`);
    w.__vn=w.children.length;return w};
  /* un corte de orilla a orilla de G que pasa por (x,y) */
  const thru=(G,x,y,deg)=>{const t=Math.tan(deg*Math.PI/180),X1=G.left-40,X2=G.left+G.width+40;return[X1,y+(X1-x)*t,X2,y+(X2-x)*t]};
  /* abrir el tiempo borrado en G: el corte, el parpadeo en negativo y el vacío que se abre por el desgarre */
  const cutOpen=(F,w,G,rad,x,y,deg,done)=>{const[a1,b1,a2,b2]=thru(G,x,y,deg);corte(F,a1,b1,a2,b2,{ms:110,w:4,hold:440});
    later(F,95,()=>{inv(F,G,rad,70);later(F,25,()=>{w.style.opacity='';rip(F,w,G,a1-G.left,b1-G.top,a2-G.left,b2-G.top,360);done&&done()})})};
  /* el futuro: una ventanita del vacío encima de algo, con ESE algo a color como va a quedar, que parpadea. o.pt = el número (selector)
     que va a cambiar y o.n su valor; o.crown = sobre quién va la corona */
  const vision=(F,el,ms,o)=>{o=o||{};const r=fxRect(el),P=14,R2=pad(r,P),w=voidL(F,R2,'20px',{sc:.55,ms:ms||900}),c=fxClone(el,{left:P,top:P,width:r.width,height:r.height});
    c.style.background='rgba(26,11,36,.82)';addSh(c,'0 0 18px rgba(227,23,63,.6)');w.appendChild(c);
    if(o.pt){const e=c.querySelector(o.pt);if(e)e.textContent=o.n}
    if(o.crown){const ar=rel(fxRect(o.crown),R2);kP(w,`left:${f2(ar.left+ar.width/2)}px;top:${f2(ar.top+6)}px;transform:translate(-50%,-100%);font-size:30px;line-height:1`,'👑')}
    const fr=kP(F,`left:${f2(R2.left)}px;top:${f2(R2.top)}px;width:${f2(R2.width)}px;height:${f2(R2.height)}px`);
    [[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>kP(fr,`left:${a?'auto':'-7px'};right:${a?'-7px':'auto'};top:${b?'auto':'-7px'};bottom:${b?'-7px':'auto'};width:22px;height:22px;border:0 solid #fff;border-top-width:${b?0:4}px;border-bottom-width:${b?4:0}px;border-left-width:${a?0:4}px;border-right-width:${a?4:0}px;filter:drop-shadow(0 0 4px ${CR})`));
    const FK=[{opacity:0},{opacity:1,offset:.06},{opacity:.4,offset:.3},{opacity:1,offset:.4},{opacity:.55,offset:.64},{opacity:1,offset:.78},{opacity:0}];
    [w,fr].forEach(e=>kA(e,FK,{duration:ms||800,easing:'steps(1,end)',fill:'forwards'}));return w};
  /* ---- cortar polígonos (para romper la dimensión en pedazos) ---- */
  const splitP=(P,a,b,c)=>{const L=[],R=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=a*p[0]+b*p[1]+c,dq=a*q[0]+b*q[1]+c;
    if(dp>=0)L.push(p);if(dp<=0)R.push(p);if((dp>0&&dq<0)||(dp<0&&dq>0)){const t=dp/(dp-dq),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];L.push(x);R.push(x)}}return[L,R]};
  const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
  const cent=P=>{let x=0,y=0,A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=a[0]*b[1]-b[0]*a[1];A+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c}
    if(Math.abs(A)<1e-6){P.forEach(p=>{x+=p[0];y+=p[1]});return[x/P.length,y/P.length]}return[x/(3*A),y/(3*A)]};
  const polysOf=(W,H,L)=>{let P=[[[0,0],[W,0],[W,H],[0,H]]];L.forEach(([x,y,an])=>{const x2=x+Math.cos(an),y2=y+Math.sin(an),a=y2-y,b=x-x2,c=-(a*x+b*y),N=[];
    P.forEach(p=>{const[l,r]=splitP(p,a,b,c);if(l.length>2&&area(l)>6)N.push(l);if(r.length>2&&area(r)>6)N.push(r)});P=N});return P};
  const span=(R,x,y,a,m)=>{m=m==null?30:m;const c=Math.cos(a),s=Math.sin(a),X0=R.left-m,X1=R.left+R.width+m,Y0=R.top-m,Y1=R.top+R.height+m;let t0=-1e9,t1=1e9;
    if(Math.abs(c)>1e-6){let a1=(X0-x)/c,a2=(X1-x)/c;if(a1>a2)[a1,a2]=[a2,a1];t0=Math.max(t0,a1);t1=Math.min(t1,a2)}
    if(Math.abs(s)>1e-6){let b1=(Y0-y)/s,b2=(Y1-y)/s;if(b1>b2)[b1,b2]=[b2,b1];t0=Math.max(t0,b1);t1=Math.min(t1,b2)}
    return[x+c*t0,y+s*t0,x+c*t1,y+s*t1]};
  /* EL DESGARRE: w se abre a lo largo de la línea (x1,y1)-(x2,y2) con orillas dentadas; las orillas brillan y se separan */
  const rip=(F,w,G,x1,y1,x2,y2,ms)=>{const W=G.width,H=G.height,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,N=18,D=Math.hypot(W,H),J=15;
    const A=[x1-ux*D*.3,y1-uy*D*.3],LL=L+D*.6,jt=[],jb=[];for(let i=0;i<=N;i++){jt.push(kR(-1,1)*J*(i%2?1:.4));jb.push(kR(-1,1)*J*(i%2?.4:1))}
    const at=i=>[A[0]+ux*LL*i/N,A[1]+uy*LL*i/N];
    const P=(h,k)=>{const T=[],Bt=[];for(let i=0;i<=N;i++){const[px,py]=at(i),o=h+jt[i]*k;T.push(`${f2(px+nx*o)}px ${f2(py+ny*o)}px`)}
      for(let i=N;i>=0;i--){const[px,py]=at(i),o=h+jb[i]*k;Bt.push(`${f2(px-nx*o)}px ${f2(py-ny*o)}px`)}return`polygon(${T.concat(Bt).join(',')})`};
    const OF=[0,.16,.45,1],HH=[0,8,74,D],KK=[0,1,1,1],OP=[0,1,.85,0],EZ='cubic-bezier(.3,.6,.4,1)';
    kA(w,OF.map((o,i)=>({clipPath:P(HH[i],KK[i]),offset:o})),{duration:ms,easing:EZ,fill:'forwards'});
    const pl=s=>{let d='';for(let i=0;i<=N;i++){const[px,py]=at(i),o=s>0?jt[i]:jb[i];d+=(i?'L':'M')+f2(px+s*nx*o)+' '+f2(py+s*ny*o)}return d};
    [1,-1].forEach(s=>{const e=kP(F,`left:${f2(G.left)}px;top:${f2(G.top)}px;width:${f2(W)}px;height:${f2(H)}px;overflow:hidden;border-radius:${w.style.borderRadius||0}`,
        svgNS(f2(W),f2(H),`0 0 ${f2(W)} ${f2(H)}`,`<path d="${pl(s)}" fill="none" stroke="${CR}" stroke-width="9" stroke-opacity=".5" stroke-linejoin="bevel"/><path d="${pl(s)}" fill="none" stroke="${CRL}" stroke-width="4" stroke-linejoin="bevel"/><path d="${pl(s)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="bevel"/>`,'display:block;overflow:visible'));
      kA(e.firstChild,OF.map((o,i)=>({transform:`translate(${f2(s*nx*HH[i])}px,${f2(s*ny*HH[i])}px)`,opacity:OP[i],offset:o})),{duration:ms,easing:EZ,fill:'forwards'});later(F,ms+30,()=>e.remove())})};
  /* EL TIEMPO QUE CORRE: estrellas que pasan como rayas desde (cx,cy); set(v,ms) cambia la velocidad */
  /* o.q (<1) = el lienzo con menos pixeles (lo mismo dibujado más chico y estirado): para un vacío muy grande, como el de la ruleta del juego */
  const stream=(par,W,H,cx,cy,o)=>{o=o||{};const q=o.q>0&&o.q<1?o.q:1,c=document.createElement('canvas');c.width=Math.max(2,Math.round(W*q));c.height=Math.max(2,Math.round(H*q));c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';par.appendChild(c);
    const x=c.getContext('2d'),M=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+20,N=Math.round(kC(W*H/4200,24,170)),P=[];
    const mk=f=>({a:kR(0,6.2832),r:f?kR(6,M):kR(2,26),v:kR(.5,1.35),w:kR(.6,1.9),c:Math.random()<.3?'255,107,134':'255,222,230'});
    for(let i=0;i<N;i++)P.push(mk(1));let sp=o.sp||1,last=performance.now(),run=1;
    const f=()=>{if(!run||!c.isConnected)return;const t=performance.now(),dt=Math.min(48,t-last);last=t;x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,W,H);x.lineCap='round';
      for(const p of P){const v=p.v*sp*(.22+p.r/M)*dt*.36;p.r+=v;const tl=Math.min(6+v*10,140),r1=Math.max(0,p.r-tl),ca=Math.cos(p.a),sa=Math.sin(p.a),al=Math.min(1,p.r/90)*Math.max(0,1-Math.max(0,p.r-M*.82)/(M*.18));
        x.strokeStyle=`rgba(${p.c},${(al*.85).toFixed(3)})`;x.lineWidth=p.w;x.beginPath();x.moveTo(cx+ca*r1,cy+sa*r1);x.lineTo(cx+ca*p.r,cy+sa*p.r);x.stroke();if(p.r>M)Object.assign(p,mk(0))}
      requestAnimationFrame(f)};requestAnimationFrame(f);
    return{c,set(s,ms){const s0=sp,t0=performance.now();if(!ms){sp=s;return}const g=()=>{const u=Math.min(1,(performance.now()-t0)/ms);sp=s0+(s-s0)*u;if(u<1&&run)requestAnimationFrame(g)};g()},stop(){run=0}}};
  /* LA DIMENSIÓN SE ROMPE. bake = una copia de w tal como se ve en ese instante (animaciones y lienzos incluidos) */
  const bake=(s,d)=>{try{if(s.getAnimations&&s.getAnimations().length){const cs=getComputedStyle(s);d.style.transform=cs.transform;d.style.opacity=cs.opacity;const cp=cs.clipPath;if(cp&&cp!=='none')d.style.clipPath=cp}}catch(e){}
    if(s.tagName==='CANVAS'){try{d.width=s.width;d.height=s.height;d.getContext('2d').drawImage(s,0,0)}catch(e){}}
    for(let i=0;i<s.children.length&&i<d.children.length;i++)bake(s.children[i],d.children[i])};
  const cpCv=(a,b)=>{const A=a.querySelectorAll('canvas'),B=b.querySelectorAll('canvas');B.forEach((c,i)=>{if(A[i])try{c.width=A[i].width;c.height=A[i].height;c.getContext('2d').drawImage(A[i],0,0)}catch(e){}})};
  /* LO QUE YA PASÓ: una copia de lo de verdad (ya con el resultado), armada al principio (casi invisible) y que al romperse queda ENCIMA
     de los pedazos: la dimensión cae por detrás y las cosas siguen ahí. tw(e) = la copia de e (para sus brillos) */
  const twin=(e,root,cl)=>{const path=[];let x=e;while(x&&x!==root){const p=x.parentElement;if(!p)return e;path.unshift([].indexOf.call(p.children,x));x=p}let y=cl;for(const i of path)y=y&&y.children[i];return y||e};
  const resTop=(F,el)=>{const c=fxClone(el,fxRect(el));cpCv(el,c);c.style.opacity='.01';F.appendChild(c);return{c,show(){c.style.opacity='1'},end(ms){later(F,ms||1450,()=>c.remove())},tw:e=>twin(e,el,c)}};
  /* las grietas corren desde (ox,oy) (≈200 ms); go() rompe: los pedazos (copias congeladas del vacío) caen y se apagan */
  const vcrack=(F,w,G,ox,oy,o)=>{o=o||{};const W=G.width,H=G.height,lx=ox-G.left,ly=oy-G.top,n=o.n||5,L=[],R0={left:0,top:0,width:W,height:H};
    for(let i=0;i<n;i++){const a=(i/n)*Math.PI+kR(-.22,.22),j=i?1:0;L.push([lx+kR(-.2,.2)*W*j,ly+kR(-.2,.2)*H*j,a])}
    if(w.__sm)w.__sm.set(.15,200);
    const crk=kP(F,`left:${f2(G.left)}px;top:${f2(G.top)}px;width:${f2(W)}px;height:${f2(H)}px;overflow:hidden;border-radius:${w.style.borderRadius||0};filter:drop-shadow(0 0 5px ${CR}) drop-shadow(0 0 2px #fff)`,svgNS(f2(W),f2(H),`0 0 ${f2(W)} ${f2(H)}`,'','display:block'));
    const sv=crk.firstChild;L.forEach(([x,y,a],i)=>{const sp=span(R0,x,y,a,6);[[sp[0],sp[1]],[sp[2],sp[3]]].forEach(([ex,ey])=>{const len=Math.hypot(ex-x,ey-y);
      [[CRL,4.5,.6],['#fff',1.7,1]].forEach(([c,sw,op])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${f2(x)} ${f2(y)}L${f2(ex)} ${f2(ey)}`);
        p.setAttribute('fill','none');p.setAttribute('stroke',c);p.setAttribute('stroke-width',sw);p.setAttribute('stroke-opacity',op);p.style.strokeDasharray=f2(len);p.style.strokeDashoffset=f2(len);sv.appendChild(p);
        kA(p,[{strokeDashoffset:f2(len)},{strokeDashoffset:'0'}],{duration:170,delay:i*28,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'})})})});
    const fl=kP(F,`left:${f2(ox-60)}px;top:${f2(oy-60)}px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#fff 0 12%,rgba(255,107,134,.8) 34%,rgba(227,23,63,0) 70%)`);
    kA(fl,[{transform:'scale(.2)',opacity:1},{transform:'scale(1.2)',opacity:0}],{duration:320,fill:'forwards'});
    return{go(k,top){k=k||1;const m=w.cloneNode(false),nv=w.__vn||w.children.length;for(let i=0;i<nv&&i<w.children.length;i++){const ch=w.children[i];if(o.ncv&&ch.tagName==='CANVAS'){m.appendChild(document.createElement('i'));continue}m.appendChild(ch.cloneNode(true))}bake(w,m);m.style.left='0px';m.style.top='0px';m.style.opacity='1';m.style.clipPath=w.style.borderRadius&&w.style.borderRadius!=='0'&&w.style.borderRadius!=='0px'?`inset(0 round ${w.style.borderRadius})`:'none';
      const BR=w.style.borderRadius||'0',RX=/%$/.test(BR)?parseFloat(BR)*W/100:(parseFloat(BR)||0),RY=/%$/.test(BR)?parseFloat(BR)*H/100:RX;const PF=o.pf||F,wrap=kP(PF,`left:${f2(G.left)}px;top:${f2(G.top)}px;width:${f2(W)}px;height:${f2(H)}px`),P=polysOf(W,H,L);if(top&&top.parentNode===PF)PF.insertBefore(wrap,top);
      const pcs=P.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(([x,y])=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});
        x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;const bw=Math.ceil(x1)-x0+1,bh=Math.ceil(y1)-y0+1,pts=p.map(([x,y])=>[f2(x-x0),f2(y-y0)]);
        const d=document.createElement('div');d.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${bw}px;height:${bh}px;clip-path:polygon(${pts.map(([a,b])=>a+'px '+b+'px').join(',')})`;
        const cc=m.cloneNode(true);cpCv(m,cc);cc.style.left=-x0+'px';cc.style.top=-y0+'px';d.appendChild(cc);
        const ed=document.createElement('i');ed.style.cssText=`position:absolute;display:block;left:0;top:0;width:${bw}px;height:${bh}px`+(RX>0?`;clip-path:inset(${-y0}px ${x0+bw-W}px ${y0+bh-H}px ${-x0}px round ${f2(RX)}px / ${f2(RY)}px)`:'');const pp=pts.map(q=>q.join(' ')).join(' ');
        ed.innerHTML=svgNS(bw,bh,`0 0 ${bw} ${bh}`,`<polygon points="${pp}" fill="none" stroke="${CR}" stroke-opacity=".8" stroke-width="9" stroke-linejoin="round"/><polygon points="${pp}" fill="none" stroke="${CRW}" stroke-width="3" stroke-linejoin="round"/>`,'display:block');d.appendChild(ed);
        const[cx,cy]=cent(p);d.style.transformOrigin=`${f2(cx-x0)}px ${f2(cy-y0)}px`;wrap.appendChild(d);return{d,cx,cy}});
      w.remove();kA(crk,[{opacity:1},{opacity:0}],{duration:120,fill:'forwards'});later(F,140,()=>crk.remove());
      const MD=Math.max.apply(null,pcs.map(q=>Math.hypot(q.cx-lx,q.cy-ly)).concat([0]))||1,T0=a=>`perspective(900px) translate(${f2(a[0])}px,${f2(a[1])}px) rotateX(${f2(a[2]||0)}deg) rotateY(${f2(a[3]||0)}deg) rotate(${f2(a[4]||0)}deg)`;
      pcs.forEach(q=>{const dx=q.cx-lx,dy=q.cy-ly,l=Math.hypot(dx,dy)||1,u=l/MD,out=(kR(40,90)+u*kR(110,230))*k,ux=dx/l,uy=dy/l,fall=kR(220,460)*k,rz=kR(-40,40),rx=kR(-75,75),ry=kR(-75,75);
        kA(q.d,[{transform:T0([0,0]),opacity:1},{transform:T0([ux*5,uy*5]),opacity:1,offset:.08},{transform:T0([ux*out*.45,uy*out*.45+fall*.06,rx*.4,ry*.4,rz*.4]),opacity:1,offset:.36},
          {transform:T0([ux*out,uy*out+fall,rx,ry,rz]),opacity:0}],{duration:kR(1000,1350),delay:u*90,easing:'cubic-bezier(.25,.55,.55,1)',fill:'forwards'})});
      later(F,1600,()=>wrap.remove());return wrap}}};
  /* la versión sencilla (modo ligero, tele vieja o sin backdrop-filter): un destello carmesí en r y lo nuevo ya está */
  const flash=(F,r,rad,ms)=>{const e=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${px(rad||0)};background:radial-gradient(ellipse at 50% 50%,rgba(255,107,134,.55),rgba(227,23,63,.42) 45%,rgba(60,0,20,.5));box-shadow:0 0 0 2px ${CRL},0 0 24px ${CR}`);
    kA(e,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:ms||560,easing:'ease-out',fill:'forwards'});return e};
  const glow=(el,ms)=>{if(el)kA(el,[{boxShadow:`0 0 0 2px ${CRL},0 0 22px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:ms||800,fill:'none'})};
  /* ===== LETRAS «El corte» (B): un corte cruza la palabra y las letras ya están, pero partidas: la mitad de arriba va ADELANTADA y
     la de abajo ATRASADA (dos momentos distintos); brincan dos veces (dejan su estela roja) y de golpe se juntan. ~1.1 s ===== */
  function wr(box,snd){/* en la tele cada letra es el <i> de su casilla; en la tienda y el vestidor la letra es la casilla misma */
    let C=cells(box),L=C.map(c=>c.querySelector('i'));if(!C.length){L=[].slice.call(box.querySelectorAll('.l2-c')).filter(c=>c.textContent.trim());C=L}
    if(!C.length)return 0;const old=box.__atb;if(old)old.r();
    const R=fxRect(box),F=host(200),SL=150,J1=SL+190,J2=J1+160,END=J2+700;
    const me={r:()=>{try{F.remove()}catch(e){}L.forEach(l=>{l.style.opacity=''});if(box.__atb===me)box.__atb=null}};box.__atb=me;setTimeout(()=>{if(box.__atb===me)me.r();else try{F.remove()}catch(e){}},END+60);
    if(lite()){C.forEach(c=>glow(c,520));if(snd)try{snd()}catch(e){}return 600}
    L.forEach(l=>{l.style.opacity='0'});
    const x1=R.left-60,x2=R.right+60,ya=R.top+R.height*.8,yb=R.top+R.height*.2,yAt=x=>ya+(yb-ya)*(x-x1)/(x2-x1);
    corte(F,x1,ya,x2,yb,{ms:SL,w:3.8,hold:620});
    const half=(l,r,top,dx)=>{const g=fxClone(l,r),s=g.__k||1,yl=(yAt(r.left)-r.top)/s,yr=(yAt(r.right)-r.top)/s;
      g.style.clipPath=top?`polygon(0 -60%,100% -60%,100% ${f2(yr)}px,0 ${f2(yl)}px)`:`polygon(0 ${f2(yl)}px,100% ${f2(yr)}px,100% 160%,0 160%)`;
      tf(g,r,`translateX(${dx}px)`);g.style.filter=`drop-shadow(0 0 5px ${CR})`;F.appendChild(g);return g};
    const P=[],LR=L.map(l=>fxRect(l)),ks=kC(R.height/56,.3,1),OF=[[34*ks,-44*ks],[13*ks,-18*ks]];   /* (en chiquito, los brincos a su tamaño) */
    L.forEach((l,i)=>{const r=LR[i],t=SL*kC((r.left+r.width/2-x1)/(x2-x1),0,1);later(F,t,()=>{P[i]=vis(l,()=>[half(l,r,1,OF[0][0]),half(l,r,0,OF[0][1])])})});
    later(F,J1,()=>P.forEach((pp,i)=>{if(!pp)return;pp.forEach(g=>ghost(g,300));P[i]=vis(L[i],()=>[half(L[i],LR[i],1,OF[1][0]),half(L[i],LR[i],0,OF[1][1])])}));
    later(F,J2,()=>{P.forEach(pp=>pp&&pp.forEach(g=>ghost(g,300)));C.forEach(c=>inv(F,fxRect(c),radOf(c,'8px'),40));L.forEach(l=>{l.style.opacity='';chroma(l,480)});
      C.forEach(c=>kA(c,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:520,fill:'none'}));if(snd)try{snd()}catch(e){}});
    return END}
  /* ===== BURBUJA «Tiempo borrado»: al mandar, el globo se borra: parpadea en negativo, adentro se abre la dimensión roja, el
     mensaje pasa en 3 fotogramas de contornos de luz (derechos, de lado) y de golpe ya está, con pedacitos que se desprenden ===== */
  function bu(p){if(!p||!p.isConnected)return;const old=p.__atb;if(old)old();const r=fxRect(p);if(!r.width)return;const F=host(200),rad=radOf(p,'16px'),TC=470,END=1100;
    const fin=()=>{try{F.remove()}catch(e){}p.style.opacity='';if(p.__atb===fin)p.__atb=null};p.__atb=fin;setTimeout(()=>{if(p.__atb===fin)fin()},END+60);
    if(lite()){glow(p,700);return}
    p.style.opacity='0';inv(F,r,rad,60);let w=null;later(F,40,()=>{w=win(F,r,rad,{sc:.6,ms:1000});openAt(w,24,r.height/2,Math.hypot(r.width,r.height),140)});
    [-38,-17,-4].forEach((dx,k)=>later(F,110+k*115,()=>{if(!w)return;const g=vis(p,()=>wire(w,p,{left:0,top:0,width:r.width,height:r.height},`translateX(${dx}px)`));
      later(F,90,()=>{g.style.opacity='.3'});later(F,210,()=>g.remove())}));
    later(F,TC,()=>{if(w)w.remove();inv(F,r,rad,40);p.style.opacity='';chroma(p,460);shards(F,r,6,{s:.6});
      kA(p,[{boxShadow:`0 0 0 2px ${CRL},0 0 22px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:560,fill:'none'})})}
  /* ===== ENTRADA «Tiempo borrado»: primero VES EL FUTURO (tu fila ya en su lugar, en una ventanita del vacío que parpadea); luego
     el espacio se desgarra: el fondo de tu equipo es el vacío y el tiempo corre (rayas); los demás siguen en lo suyo sin darse
     cuenta (brincan y dejan su estela) y tú llegas en 3 fotogramas sueltos. Al regresar el tiempo la dimensión se cuartea y se
     rompe en pedazos: ya estás en tu lugar. ~3.6 s. F = la capa; room = tu equipo (o la sala); o.reveal() = tu fila de verdad
     ya se puede ver (debajo del vacío). ===== */
  const ROWBG='rgba(46,24,60,.94)',ENTMS=3700;
  function ent(F,li,room,o){o=o||{};return new Promise(res=>{const show=()=>{try{o.reveal&&o.reveal()}catch(e){}};room=room||li.parentElement;
    if(!li||!room||!li.isConnected){show();res();return}
    if(o.lite!=null?o.lite:lite()){const R=fxRect(room);flash(F,pad(fxRect(li),6),radOf(li,'14px'),620);kA(kP(F,`left:${f2(R.left)}px;top:${f2(R.top)}px;width:${f2(R.width)}px;height:${f2(R.height)}px;border-radius:${radOf(room,'18px')};background:rgba(227,23,63,.16)`),[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:560,fill:'forwards'});
      later(F,220,()=>{show();glow(li,900)});setTimeout(res,1200);return}
    const r=fxRect(li),R=fxRect(room),rad=radOf(room,'18px'),[x,y]=ctr(li),VS=680,GO=VS+60,TO=GO+460,DT=180,CK=TO+3*DT+160,TC=CK+240,END=TC+1500;
    later(F,END,()=>res());setTimeout(res,END+60);
    const rs=vis(li,()=>resTop(F,room));
    vis(li,()=>vision(F,li,VS));
    const w=voidL(F,R,rad,{cx:x-R.left,cy:y-R.top,ms:3600});w.style.opacity='.01';
    const rc=fxClone(room,{left:0,top:0,width:R.width,height:R.height});rc.style.background='transparent';const meC=twin(li,room,rc),oth=[];
    [].forEach.call(rc.querySelectorAll('li'),e=>{e.style.background=ROWBG;addSh(e,'0 0 18px rgba(227,23,63,.55)');if(e!==meC)oth.push(e)});w.appendChild(rc);
    later(F,GO,()=>cutOpen(F,w,R,rad,x,y,-8));
    const rr=rel(r,R);let prev=null;const MV=[-12,-5,0];
    [-250,-104,-20].forEach((dx,k)=>later(F,TO+k*DT,()=>{ghost(prev,DT*2.4);const c=vis(li,()=>frm(w,li,rr,`translateX(${dx}px)`));c.style.background=ROWBG;addSh(c,'0 0 22px rgba(227,23,63,.65)');chroma(c,DT*.8,1);prev=c;
      oth.forEach((e,i)=>{const a=e.querySelector('.j-pav');if(!a)return;const g=a.cloneNode(true),ar=rel(fxRect(a),R);Object.assign(g.style,{position:'absolute',left:ar.left+'px',top:ar.top+'px',margin:'0'});w.appendChild(g);ghost(g,DT*2.2);
        a.style.transform=`translateY(${MV[(k+i)%3]}px)`})}));
    let vc=null;later(F,TO+2*DT+50,show);later(F,CK,()=>{vc=vcrack(F,w,R,x,y,{n:5})});
    later(F,TC,()=>{rs.show();vc&&vc.go(.9,rs.c);const L2=rs.tw(li);chroma(L2,620,1);
      kA(L2,[{boxShadow:`0 0 0 2px ${CRL},0 0 26px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:900,fill:'none'});ring(F,x,y,CRL,r.width*1.1,620,60,2);rs.end()})})}
  /* ===== la entrada CORTA (cuando hay 3 o más en la fila, ~1.5 s) y la vista previa en chiquito (tienda y vestidor): lo mismo en
     pequeño. El corte cruza tu fila, parpadea en negativo, detrás se abre el vacío y tu fila llega en 2 fotogramas sueltos con su
     estela roja; se cuartea, se rompe y ya estás. Lleva su propia capa (los pedazos caen después de que la sala quita la suya). ===== */
  function entS(li,o){o=o||{};return new Promise(res=>{const F=host(97),show=()=>{try{o.reveal&&o.reveal()}catch(e){}};F.__ck=o.ck?1:0;
    if(!li||!li.isConnected){F.remove();show();res();return}
    const r=fxRect(li),rad=radOf(li,'14px'),[x,y]=ctr(li),done=ms=>later(F,ms,()=>{try{F.remove()}catch(e){}res()});
    if(o.lite!=null?o.lite:lite()){flash(F,pad(r,6),rad,620);later(F,200,()=>{show();glow(li,800)});done(1000);return}
    const R=pad(r,10),TO=300,DT=150,CK=TO+2*DT+80,TC=CK+200,END=TC+1450;done(END);setTimeout(res,END+60);
    const rs=vis(li,()=>resTop(F,li)),w=voidL(F,R,rad,{cx:x-R.left,cy:y-R.top,ms:1400,sc:.6});w.style.opacity='.01';
    cutOpen(F,w,R,rad,x,y,-8);
    const rr=rel(r,R);let prev=null;
    [-120,-30].forEach((dx,k)=>later(F,TO+k*DT,()=>{ghost(prev,DT*2.4);const c=vis(li,()=>frm(w,li,rr,`translateX(${dx}px)`));c.style.background=ROWBG;addSh(c,'0 0 22px rgba(227,23,63,.65)');chroma(c,DT*.8,1);prev=c}));
    let vc=null;later(F,TO+DT+50,show);later(F,CK,()=>{vc=vcrack(F,w,R,x,y,{n:3})});
    later(F,TC,()=>{rs.show();vc&&vc.go(.6,rs.c);chroma(rs.c,520,1);kA(rs.c,[{boxShadow:`0 0 0 2px ${CRL},0 0 22px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:800,fill:'none'});ring(F,x,y,CRL,r.width*1.05,520,40,2);rs.end(1000)})})}
  /* ===== para los poderes (j_fxp.js) y la mini demo del vestidor: el tablero en el tiempo borrado. Su fondo se vuelve el vacío y
     todo lo de encima flota A COLOR (copia armada antes, casi invisible, porque copiar el tablero tarda); go() la enseña con el
     desgarre; crack() corre las grietas; brk() la rompe. o.tm / o.tile = selectores de los marcadores y las fichas (se oscurecen
     y brillan carmesí); tw(e) = la copia de e ===== */
  const boardVoid=(F,gm,x,y,o)=>{o=o||{};const G=fxRect(gm),rad=radOf(gm,o.rad||'18px'),V={G,rad,w:null};
    const w=voidL(F,G,rad,{cx:x-G.left,cy:y-G.top,ms:o.ms||3800,sc:o.sc});w.style.opacity='.01';
    const g=fxClone(gm,{left:0,top:0,width:G.width,height:G.height});cpCv(gm,g);g.style.background='transparent';g.style.boxShadow='none';
    if(o.tm)[].forEach.call(g.querySelectorAll(o.tm),t=>{t.style.background='rgba(26,11,36,.9)';addSh(t,'0 0 24px rgba(227,23,63,.55)')});
    if(o.tile)[].forEach.call(g.querySelectorAll(o.tile),t=>addSh(t,'0 0 18px rgba(227,23,63,.6)'));
    w.appendChild(g);Object.assign(V,{el:w,g,tw:e=>twin(e,gm,g)});
    V.go=()=>cutOpen(F,w,G,rad,x,y,o.deg==null?-10:o.deg,()=>{V.w=w});V.crack=(cx,cy,n)=>{V.vc=vcrack(F,w,G,cx,cy,{n:n||6})};V.brk=(k,top)=>{if(V.vc)V.vc.go(k,top)};return V};
  /* el otro equipo sigue en lo suyo sin darse cuenta: su marcador (t, la copia dentro del vacío) brinca y deja su estela */
  const unaware=(V,t,k)=>{if(!t||!V.w)return;const g=t.cloneNode(true),tr=rel(fxRect(t),V.G);Object.assign(g.style,{position:'absolute',left:tr.left+'px',top:tr.top+'px',width:t.offsetWidth+'px',height:t.offsetHeight+'px',margin:'0',transform:'none'});
    V.w.appendChild(g);ghost(g,420);t.style.transform=[`translate(-10px,-6px)`,`translate(8px,-2px)`,'none'][k]||'none'};
  return{CR,CRL,CRW,MG,PU,GD,TEX,bf,lite,kR,kC,kP,kA,f2,px,host,later,fxRect,fxClone,vis,svgNS,ctr,pad,rel,ring,cells,radOf,chroma,dimEl,starL,wire,corte,inv,win,shards,openAt,
    addSh,tf,frm,GF,ghost,voidL,thru,cutOpen,vision,polysOf,rip,stream,bake,cpCv,twin,resTop,vcrack,flash,glow,wr,bu,ent,entS,ENTMS,ROWBG,boardVoid,unaware}})();
/* las letras «El corte» (WRIN.creadorb) */
function wrAtbIn(box,snd){return ATB.wr(box,snd)}
/* la burbuja «Tiempo borrado» lleva la nebulosa de ATBT (por eso su estilo va aquí y no en cmd.css) */
(function(){if(typeof document==='undefined'||!document.head)return;try{const s=document.createElement('style');s.id='atb-css';
  s.textContent=`.chat-m .bub.bu-creadorb p,.shop-bu.bu-creadorb p{background:linear-gradient(160deg,rgba(58,10,38,.84),rgba(22,3,16,.9) 60%,rgba(42,6,56,.86))${ATB.TEX.neb?`,url(${ATB.TEX.neb}) 0 0/260px`:''}!important;`+
    `border:2px solid #e3173f;color:#ffe6ea!important;box-shadow:0 0 12px rgba(227,23,63,.5),inset 0 0 14px rgba(122,31,162,.45)}.chat-m .bub.bu-creadorb p b,.shop-bu.bu-creadorb p b{color:#ff6b86!important}`;
  document.head.appendChild(s)}catch(e){}})();
/* LETRAS «Papupistan» (v91; antes «Letras glitch», mismo id 'glitch' para que nadie pierda nada). Es el poder del set del
   mismo nombre. v6 (dic 2026, lo pidió el dueño con una imagen del poder de cámara lenta: «primero llegan las letras dejando los
   ecos a su paso y, cuando llegan, el eco termina el recorrido», con su paleta):
   1) se ACTIVA: pulso verde, rayita que barre, corchetes y tinte de «tiempo lento».
   2) las letras entran de IZQUIERDA A DERECHA, en línea recta y en cámara lenta, como un tren (la de hasta la derecha va
      adelante); cada una va dejando MUCHOS ecos de sí misma (uno cada 28 ms) que se quedan donde pasó, muy juntitos, de colores
      como en el poder de verdad: rosa-morado los que acaba de dejar, luego morado, azul y cian claro los más lejos.
   3) cada letra frena suave y se queda en su lugar (sin pasarse ni rebotar). Entonces su fila de ecos SE CONTRAE (v9, el dueño:
      «no que los absorba; que regresen juntos, como contraerse»): todos se mueven a la vez hacia la letra conservando su orden,
      cada vez más pegaditos, y se esconden detrás de ella uno por uno, el más cercano primero.
   4) cuando entró el último eco, el tiempo REGRESA de golpe: onda lima y un jalón de color. Los ecos van en un lienzo (.ppx) con
      «sellos» de cada letra ya pintados en 10 colores (así salen fluidos aunque sean cientos). Inspirado en el «poder de cámara
      lenta con ecos» de las historias cyberpunk, con diseño propio (sin nombres ni logos de nadie). */
/* la paleta de los ecos (u=0 el más nuevo, junto al original; u=1 el más viejo): rosa-morado → morado → azul → cian claro */
const PPSV=[[300,88,60],[274,86,64],[240,90,66],[208,92,66],[188,90,76]];
function ppSV(u,a,dl){u=Math.max(0,Math.min(1,u));const f=u*(PPSV.length-1),i=Math.min(PPSV.length-2,Math.floor(f)),t=f-i,A=PPSV[i],B=PPSV[i+1];
  const h=Math.round(A[0]+(B[0]-A[0])*t),s=Math.round(A[1]+(B[1]-A[1])*t),l=Math.min(96,Math.round(A[2]+(B[2]-A[2])*t)+(dl||0));return a==null?`hsl(${h},${s}%,${l}%)`:`hsla(${h},${s}%,${l}%,${a})`}
/* letras de Lava «Salen del rayo» (dic 2026, aprobadas): en la tele, el rayo atómico de lava barre la palabra y cada letra va SALIENDO
   justo por donde pasa su punta, al rojo blanco, y se enfría escurriendo gotitas (FXP.lava.wr en j_fxp.js, que deja window.__lavaWr).
   En el celular (no trae ese motor) y en teles viejas, la sencilla: de izquierda a derecha cada letra se destapa al rojo blanco y se
   enfría a su color. */
function wrLavaIn(box,snd){const big=window.__lavaWr,dc=document.documentElement.classList,low=dc.contains('tvlow')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(big&&!low)try{const r=big(box,snd);if(r)return r}catch(e){}
  let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));cs=cs.filter(c=>(c.textContent||'').trim());const n=cs.length;if(!n)return 0;
  const st=Math.min(110,n>1?1100/(n-1):110),D=900,F0='inset(-50% 100% -50% -50%)',F1='inset(-50% -50% -50% -50%)';let end=0;
  cs.forEach((el,i)=>{const dl=Math.round(i*st);
    try{el.animate([{clipPath:F0,filter:'brightness(3) sepia(0) saturate(0) hue-rotate(0deg) drop-shadow(0 0 6px #ffd27a)'},
      {clipPath:F1,filter:'brightness(2.2) sepia(1) saturate(5) hue-rotate(-15deg) drop-shadow(0 0 8px #ff8a1a)',offset:.25},
      {clipPath:F1,filter:'brightness(1.4) sepia(.6) saturate(3) hue-rotate(-15deg) drop-shadow(0 0 4px #e2540f)',offset:.6},
      {clipPath:F1,filter:'brightness(1) sepia(0) saturate(1) hue-rotate(0deg) drop-shadow(0 0 0 rgba(226,84,15,0))'}],{duration:D,delay:dl,easing:'linear',fill:'backwards'})}catch(e){}
    if(snd)setTimeout(snd,dl);end=Math.max(end,dl+D)});
  return end}
/* «Impresión holográfica» (set «Holograma», dic 2026): en la tele la de verdad es FXP.holo.wr (j_fxp.js, window.__holoWr: cada letra
   se imprime de abajo arriba en holograma azul con su barrita de luz, parpadea, se queda de su color y un barrido amarillo la remata).
   Aquí la sencilla (celular, tele vieja, «menos movimiento»): cada letra sube impresa por una línea de luz, azul, y se queda de su color */
function wrHoloIn(box,snd){const big=window.__holoWr,dc=document.documentElement.classList,low=dc.contains('tvlow')||dc.contains('lite')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(big&&!low)try{const r=big(box,snd);if(r)return r}catch(e){}
  let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));cs=cs.filter(c=>(c.textContent||'').trim());const n=cs.length;if(!n)return 0;
  const st=Math.min(70,n>1?900/(n-1):70),D=620;let end=0;
  cs.forEach((el,i)=>{const dl=Math.round(i*st);
    try{el.animate([{clipPath:'inset(100% -30% -30% -30%)',filter:'brightness(1.8) sepia(1) saturate(4) hue-rotate(170deg)',opacity:.9},
      {clipPath:'inset(0% -30% -30% -30%)',filter:'brightness(1.6) sepia(1) saturate(4) hue-rotate(170deg)',opacity:.85,offset:.45},
      {clipPath:'inset(0% -30% -30% -30%)',filter:'brightness(1.6) sepia(1) saturate(4) hue-rotate(170deg)',opacity:.35,offset:.55},
      {clipPath:'inset(0% -30% -30% -30%)',filter:'brightness(1.6) sepia(1) saturate(4) hue-rotate(170deg)',opacity:.9,offset:.62},
      {clipPath:'inset(0% -30% -30% -30%)',filter:'brightness(1.6) sepia(1) saturate(4) hue-rotate(170deg)',opacity:1,offset:.8,easing:'steps(1,end)'},
      {clipPath:'inset(0% -30% -30% -30%)',filter:'brightness(1.25) sepia(0) saturate(1) hue-rotate(0deg)',opacity:1,offset:.81},
      {clipPath:'inset(-30% -30% -30% -30%)',filter:'brightness(1) sepia(0) saturate(1) hue-rotate(0deg)',opacity:1}],{duration:D,delay:dl,easing:'linear',fill:'backwards'})}catch(e){}
    if(snd)setTimeout(snd,dl);end=Math.max(end,dl+D)});
  /* su final propio: un brinquito de señal letra por letra */
  cs.forEach((el,i)=>{try{el.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-14%)',opacity:.55,offset:.3},{transform:'translateY(0)',opacity:1}],{duration:280,delay:end+60+i*38,easing:'cubic-bezier(.22,1,.36,1)'})}catch(e){}});
  return end+60+n*38+280}
function wrPapuIn(box,snd){let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  const old=box.__ppu;if(old){old.a.forEach(a=>{try{a.cancel()}catch(e){}});old.t.forEach(clearTimeout);old.r()}
  [].slice.call(box.querySelectorAll('.ppx')).forEach(e=>e.remove());
  const fx=v=>+(+v).toFixed(3),AN=[],TM=[],ps=cs.map(el=>[el.style.position,el.style.zIndex]);
  const A=(el,kf,o)=>{try{const a=el.animate(kf,o);AN.push(a);return a}catch(e){return null}},W=(t,f)=>TM.push(setTimeout(f,t));
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  const cs0=getComputedStyle(cs[0]),fs=parseFloat(cs0.fontSize)||16,bw=box.clientWidth||box.offsetWidth,bh=box.clientHeight||box.offsetHeight;
  /* dónde está cada letra dentro de la caja (offsetLeft: no le afectan la escala ni las animaciones) */
  const bR=box.getBoundingClientRect(),sc=box.offsetWidth?bR.width/box.offsetWidth||1:1;
  const pos=el=>{let x=0,y=0,e=el;while(e&&e!==box){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e===box)return [x,y,el.offsetWidth,el.offsetHeight];
    const r=el.getBoundingClientRect();return [(r.left-bR.left)/sc,(r.top-bR.top)/sc,r.width/sc,r.height/sc]};
  /* tiempos: TA se activa; cada letra tarda D en llegar (la de la derecha sale primero y las demás ST ms después cada una); CT lo
     que tardan sus ecos en terminar el recorrido */
  const TA=230,D=1300,CT=620,ST=Math.min(38,n>1?300/(n-1):38),LAND=TA+Math.round((n-1)*ST)+D,TB=LAND+CT+60,END=TB+260,EI=28,NC=10;
  /* el recorrido: todas desde la misma distancia a la izquierda; arrancan rápido y frenan suave hasta su lugar (sin pasarse) */
  const L=Math.max(fs*5,Math.min(bw*.8,fs*9)),ease=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),2.6),X=u=>-L*(1-ease(u)),AC=2*L/(CT*CT);
  const ov=document.createElement('span');ov.className='ppx';ov.style.cssText=`position:absolute;left:0;top:0;width:${bw}px;height:${bh}px;pointer-events:none;z-index:1;overflow:visible`;
  box.insertBefore(ov,box.firstChild);
  const mk=(html,css)=>{const e=document.createElement('span');e.style.cssText='position:absolute;display:block;'+css;e.innerHTML=html||'';ov.appendChild(e);return e};
  /* 1) se activa: destello verde, rayita que barre la caja y el tinte de «tiempo lento» que se queda */
  const tint=mk('',`left:-6px;top:-6px;right:-6px;bottom:-6px;border-radius:10px;background:radial-gradient(ellipse at 50% 50%,rgba(61,255,138,.05),rgba(61,255,138,.2));box-shadow:inset 0 0 0 2px rgba(61,255,138,.5),0 0 18px rgba(61,255,138,.3);opacity:0`);
  A(tint,[{opacity:0},{opacity:1,offset:fx(TA*.6/TB)},{opacity:.75,offset:fx((TB-60)/TB)},{opacity:1,offset:fx((TB-20)/TB)},{opacity:0}],{duration:TB+260,fill:'both'});
  const scan=mk('',`left:0;top:-10%;width:${fx(fs*.18)}px;height:120%;background:linear-gradient(90deg,rgba(61,255,138,0),#eafff2 45%,#3dff8a 60%,rgba(61,255,138,0));box-shadow:0 0 14px #3dff8a;opacity:0`);
  A(scan,[{transform:'translateX(-20px)',opacity:0},{transform:'translateX(0)',opacity:1,offset:.1},{transform:`translateX(${bw}px)`,opacity:1,offset:.9},{transform:`translateX(${bw+20}px)`,opacity:0}],{duration:TA+80,easing:'cubic-bezier(.6,0,.4,1)',fill:'both'});
  const ring=(t,c)=>{const z=Math.max(bw,bh)*1.3,e=mk('',`left:${fx(bw/2-z/2)}px;top:${fx(bh/2-z/2)}px;width:${fx(z)}px;height:${fx(z)}px;border-radius:50%;border:2px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    A(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:520,delay:t,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'})};
  ring(0,'#3dff8a');ring(TB,'#a8ff3e');
  /* corchetes de mira en las esquinas mientras dura */
  [[0,0,'border-left','border-top'],[1,0,'border-right','border-top'],[0,1,'border-left','border-bottom'],[1,1,'border-right','border-bottom']].forEach(([x,y,b1,b2])=>{const z=Math.max(8,Math.min(18,bh*.35)),e=mk('',`${x?'right':'left'}:-4px;${y?'bottom':'top'}:-4px;width:${z}px;height:${z}px;${b1}:2px solid #3dff8a;${b2}:2px solid #3dff8a;opacity:0`);
    A(e,[{opacity:0,transform:`translate(${x?8:-8}px,${y?8:-8}px)`},{opacity:1,transform:'translate(0,0)',offset:fx(TA/TB)},{opacity:1,transform:'translate(0,0)',offset:.97},{opacity:0,transform:`translate(${x?-3:3}px,${y?-3:3}px)`}],{duration:TB,easing:'ease-out',fill:'both'})});
  /* 2) cada letra hace su recorrido en línea recta (ladeada un poquito por la velocidad) y frena suave en su lugar */
  const tu=s=>String(cs0.textTransform)==='uppercase'?s.toUpperCase():s;
  const K=[];for(let k=0;k<=30;k++){const u=k/30,v=Math.pow(1-u,1.6);K.push({offset:k?fx(.02+.98*u):0,opacity:k?1:0,transform:`translateX(${fx(X(u))}px) skewX(${fx(-14*v)}deg)`,
    filter:`brightness(${fx(1+1.1*v)})`,textShadow:`0 0 ${fx(.04+.16*v)}em #ff7af0,0 0 ${fx(.02+.05*v)}em #fff`})}
  const L1=cs.map((el,i)=>{const q=pos(el),dl=TA+Math.round((n-1-i)*ST),tl=dl+D;el.style.position='relative';el.style.zIndex='2';
    A(el,K,{duration:D,delay:dl,easing:'linear',fill:'backwards'});
    /* al llegar se queda brillando; cuando le entra el último eco da un destello; luego, hasta que el tiempo regresa */
    A(el,[{filter:'brightness(1.5)',textShadow:'0 0 .12em #ff7af0,0 0 .04em #fff'},{filter:'brightness(1.25)',textShadow:'0 0 .16em #b77bff',offset:.7},{filter:'brightness(2.1)',textShadow:'0 0 .3em #7fe8ff,0 0 .06em #fff',offset:.9},{filter:'brightness(1)',textShadow:'0 0 0 rgba(61,255,138,0)'}],{duration:Math.max(200,TB-tl)+220,delay:tl,easing:'linear'});
    /* los ecos que suelta: uno cada EI ms (si casi no se movió, no suelta otro para que no se amontonen al frenar) */
    const P=[];let lx=-1e9;for(let t=EI;t<D;t+=EI){const x=X(t/D);if(x-lx<fs*.3||x>-fs*.25)continue;lx=x;P.push([dl+t,x])}
    return{cx:q[0]+q[2]/2,cy:q[1]+q[3]/2,ch:tu((el.textContent||'').trim()),P,dl,tl}});
  if(snd)W(TA+D,snd);
  /* el lienzo de los ecos: cubre la caja y lo de su izquierda (de donde llegan) */
  const PL=Math.ceil(L+fs*1.6),PR=Math.ceil(fs),PT=Math.ceil(fs*1.1),cw=bw+PL+PR,chh=bh+PT*2,dpr=Math.min(3,Math.max(1,(window.devicePixelRatio||1)*sc));
  let cv=null,x=null;try{cv=document.createElement('canvas');cv.width=Math.ceil(cw*dpr);cv.height=Math.ceil(chh*dpr);x=cv.getContext('2d')}catch(e){x=null}
  let raf=0,dead=false;
  if(x){cv.style.cssText=`position:absolute;left:${-PL}px;top:${-PT}px;width:${cw}px;height:${chh}px;pointer-events:none`;ov.appendChild(cv);
    const font=`${cs0.fontStyle||'normal'} ${cs0.fontWeight||'700'} ${fs}px ${cs0.fontFamily}`;
    /* sellos: cada letra pintada una vez por color (relleno de color, contorno claro y un brillito) */
    const SP={},sw=Math.ceil(fs*1.9),shh=Math.ceil(fs*1.7);
    const stamp=(c,ci)=>{const key=c+'|'+ci;if(SP[key])return SP[key];const s=document.createElement('canvas');s.width=Math.ceil(sw*dpr);s.height=Math.ceil(shh*dpr);
      const z=s.getContext('2d');z.scale(dpr,dpr);z.font=font;z.textAlign='center';z.textBaseline='middle';z.lineJoin='round';const u=ci/(NC-1),mx=sw/2,my=shh/2+fs*.04;
      /* v8: silueta lisa de su color con un brillo suave (sin contorno claro: así los ecos encimados se leen como franjas de
         colores y no como letras revueltas) */
      z.shadowColor=ppSV(u,.8);z.shadowBlur=fs*.18;z.fillStyle=ppSV(u);z.fillText(c,mx,my);z.shadowBlur=0;
      z.globalAlpha=.35;z.fillStyle=ppSV(u,null,24);z.fillText(c,mx,my-fs*.03);return SP[key]=s};
    const put=(c,k,px,py,a)=>{if(a<=.01||!c)return;const s=stamp(c,k);x.globalAlpha=Math.min(1,a);x.setTransform(dpr,0,0,dpr,(px+PL)*dpr,(py+PT)*dpr);x.drawImage(s,-sw/2,-shh/2,sw,shh)};
    const t0=performance.now(),FAR=L*.8;
    const fr=()=>{if(dead)return;const t=performance.now()-t0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
      for(const l of L1){const lx=t>=l.tl?0:X((t-l.dl)/D),cat=Math.max(0,t-l.tl);
        /* del más viejo (el más lejos) al más nuevo, para que los nuevos queden encima */
        /* ya que llegó la letra, su fila de ecos se CONTRAE: la distancia de cada eco se encoge igual (todos a la vez, en orden) y
           cada uno se apaga al quedar detrás de la letra (el más cercano primero) */
        const cc=cat?1-Math.pow(1-Math.min(1,cat/CT),2.2):0;
        for(const p of l.P){if(t<p[0])break;const px=p[1]*(1-cc),cv=fs*.2;if(cat&&px>-cv)continue;
          const fd=cat?Math.min(1,(-px-cv)/Math.max(1,Math.min(fs*.35,-p[1]-cv))):1;
          const u=Math.min(1,(lx-px)/FAR),a=(.92-.5*u)*Math.min(1,(t-p[0])/50)*fd;put(l.ch,Math.round(u*(NC-1)),l.cx+px,l.cy,a)}}
      x.globalAlpha=1;
      if(t<END)raf=requestAnimationFrame(fr);else{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height)}};
    raf=requestAnimationFrame(fr)}
  /* 4) el tiempo regresa: jalón de color en toda la palabra */
  cs.forEach(el=>A(el,[{textShadow:'0 0 0 rgba(0,0,0,0)'},{textShadow:'-.12em 0 0 rgba(255,90,240,.9),.08em 0 0 rgba(90,220,255,.7)',offset:.25},{textShadow:'.06em 0 0 rgba(255,90,240,.6),-.04em 0 0 rgba(90,220,255,.4)',offset:.6},{textShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:300,delay:TB}));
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
