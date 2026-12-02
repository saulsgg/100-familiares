/* ===================== MODO «CARA A CARA» (como en la tele; se prende en Ajustes) =====================
   Antes de cada pregunta pasa uno de cada equipo (van rotando) y solo ellos dos pueden tocar el botón.
   El primero que toca contesta: si es la #1, su equipo se queda con el turno. Si no, contesta el otro y gana el turno
   quien tenga la respuesta más alta. Si ninguno atina, pasan los siguientes dos. Fallar en el cara a cara no cuenta ✕.
   Se necesitan celulares en los dos equipos; si no, el botón funciona como siempre. */
const caraOn=()=>!!CFG.cara&&nhReady()&&teamPhones(0).length>0&&teamPhones(1).length>0;
/* los dos que pasan al botón (uno de cada equipo, por turnos) */
function caraPair(){const n=G.caraN|0;return[0,1].map(t=>{const L=teamPhones(t);return L[n%L.length]})}
/* al abrir el botón: si toca cara a cara, solo esos dos pueden tocar */
function caraArm(){NH.only=null;if(!R||R.caraDone||!caraOn()){if(R)R.caraP=null;return null}
  if(!R.caraP||!R.caraP.every(u=>NH.P.has(u))){const P2=caraPair();R.caraP=P2.map(p=>p.uid)}
  NH.only=new Set(R.caraP);NH.onlyTxt=R.caraP.map(u=>{const p=NH.P.get(u);return p?p.name:'?'}).join(' contra ');return R.caraP}
const caraName=t=>{if(!R||!R.caraP)return'';const p=NH.P.get(R.caraP[t]);return p?p.name:''};
/* ganó el botón alguien del cara a cara: empieza a contestar */
function caraBegin(uid){const other=R.caraP.find(u=>u!==uid);const tm=u=>{const p=NH.P.get(u);return p?p.team:R.caraP.indexOf(u)};
  R.phase='cara';R.cara={q:[uid,other],t:[tm(uid),tm(other)],k:0,res:[]};NH.only=null;ctl('play');caraAsk()}
function caraAsk(){const c=R&&R.cara;if(!c||c.done)return;const uid=c.q[c.k],p=NH.P.get(uid);if(!p){caraRes(-1);return}
  closeAsk();clearGrace();ckStart();setTurn(p.team);R.ctl=p.team;/* (para que el espejo de los celulares pinte el color de quien contesta) */
  ASK={id:++ASKN,uids:[uid],t:p.team,steal:false,open:true,name:p.name,writer:uid,cara:true};
  nhTo(p,{t:'ask',a:ASK.id,q:R.q.q,hint:hintTxt(),sec:CK.tot,end:performance.now()+CK.tot*1000,steal:false,all:false,team:p.team,again:false,cara:true},1);
  nhInfo(`Cara a cara: contesta ${p.name}`,c.k?'Si atina más arriba que el otro, su equipo se queda con el turno':'Si es la respuesta #1, su equipo se queda con el turno');
  showSay(p.team,p.name,'está escribiendo',pAv(p),p);
  note(c.k?`Ahora contesta ${p.name}. Gana el turno quien tenga la respuesta más alta.`:`${p.name} ganó el botón: contesta primero.`)}
/* lo que contestó (el tablero ya lo revisó) */
function caraJudge(A,r){
  if(r.kind==='hit'){sayState('hit','¡SÍ ESTÁ!');ckDraw('ok');tellAsk(A,{res:'hit',ans:R.q.a[r.i][0],pts:R.q.a[r.i][1],by:A.by});T(450,()=>{R.by={uid:A.writer||A.uids[0],name:A.by,left:CK.left};reveal(r.i)});return}
  if(r.kind==='dup'){sayState('dup','¡ESA YA SALIÓ!');tellAsk(A,{res:'dup',ans:R.q.a[r.i][0],by:A.by});T(1700,()=>caraRes(-1));return}
  sayState('miss','NO ESTÁ EN EL TABLERO');tellAsk(A,{res:'miss',by:A.by});try{stMiss(A)}catch(e){}$('#say').classList.add('grace');
  note('¿Sí contaba? Toquen la ficha correcta antes de que se acabe la barrita.');
  if(!RM())$('#saybar i').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:3200,easing:'linear'});
  R.grace=T(3200,()=>{if(!R)return;R.grace=0;$('#say').classList.remove('grace');caraRes(-1)})}
/* se anota lo de quien contestaba: i = la respuesta que atinó, -1 = no atinó */
function caraRes(i){const c=R&&R.cara;if(!c||c.done||c.res[c.k]!=null)return;c.res[c.k]=i;
  if(c.k===0){if(i===0){caraWin(0);return}c.k=1;T(1500,()=>{if(R&&R.phase==='cara')caraAsk()});return}
  const a=c.res[0],b=c.res[1];
  if(a<0&&b<0){caraPe(c,-1);c.done=1;G.caraN=(G.caraN|0)+1;saveG();R.caraP=null;R.cara=null;closeAsk();
    cinta('¡NINGUNO LE ATINÓ!','Pasan los siguientes dos al botón','c-pink');nhInfo('Cara a cara: nadie atinó','Pasan los siguientes dos');
    T(2600,()=>{if(R&&R.phase==='cara')buzzOpen()});return}
  caraWin(a>=0&&(b<0||a<b)?0:1)}
/* logros: a los dos se les cuenta el duelo (k: quién ganó, -1 si nadie); ganarle al campeón de la temporada (👑) cuenta aparte */
function caraPe(c,k){try{const champ=u=>{const p=NH.P.get(u);return!!p&&!!window.__tempChamp&&window.__tempChamp(p.local?p.puid:p.uid)};
  c.q.forEach((u,i)=>{const p=NH.P.get(u);if(p)pe(p,'duel',{won:i===k,giant:i===k&&champ(c.q[1-i])})})}catch(e){}}
function caraWin(k){const c=R.cara;caraPe(c,k);c.done=1;R.caraDone=1;G.caraN=(G.caraN|0)+1;saveG();const uid=c.q[k],t=c.t[k],p=NH.P.get(uid);F.wuid=uid;R.caraP=null;closeAsk();
  cinta(`¡${NAMES[t].toUpperCase()} SE QUEDAN CON EL TURNO!`,`${p?p.name:'Su compañero'} ganó el cara a cara`,t?'c-gold':'c-teal');sfr('bz'+t,.9);
  T(2100,()=>{if(R&&R.phase==='cara')ctlStart(t,true)})}
window.__jc=()=>({on:caraOn(),pair:R&&R.caraP,cara:R&&R.cara&&{q:R.cara.q,k:R.cara.k,res:R.cara.res,done:R.cara.done},n:G.caraN|0,done:R&&R.caraDone,phase:R&&R.phase});
