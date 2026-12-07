/* ===================== LO QUE HIZO CADA QUIEN (para las medallas del final) ===================== */
function stNew(){return{p:{},t:[0,1].map(()=>({hits:0,ones:0,steals:0,streak:0,cur:0}))}}
if(!G.st||!Array.isArray(G.st.t))G.st=stNew();
function stP(uid,name,team){if(!uid)return null;const s=G.st.p[uid]||(G.st.p[uid]={name:name||'',team:team,wins:0,best:null,fouls:0,hits:0,ones:0,steals:0});if(name)s.name=name;if(team===0||team===1)s.team=team;const pl=NH.P.get(uid);if(pl&&pl.av)s.av=pl.av;return s}
/* botones: quién ganó, el tiempo más rápido y quién se adelantó */
{const r0=NH.on.result;NH.on.result=res=>{try{
  if(res.kind==='ok'&&res.list&&res.list.length){const w=res.list[0],s=stP(w.uid,w.name,w.team);if(s)s.wins++;res.list.forEach(x=>{const q=stP(x.uid,x.name,x.team);if(q&&x.rt>=0&&(q.best==null||x.rt<q.best))q.best=x.rt})}
  else if(res.kind==='foul'&&res.foul){const s=stP(res.foul.uid,res.foul.name,res.foul.team);if(s)s.fouls++}saveG()}catch(e){}r0(res)}}
/* respuestas destapadas: el equipo (y quién la escribió, si fue desde un celular) */
function stReveal(i){if(!R)return;const steal=R.phase==='steal',t=steal?1-R.ctl:R.ctl;if(t!==0&&t!==1)return;const T=G.st.t[t];
  T.hits++;if(i===0)T.ones++;T.cur++;if(T.cur>T.streak)T.streak=T.cur;if(steal)T.steals++;
  if(R.by){const s=stP(R.by.uid,R.by.name,t);if(s){s.hits++;if(i===0)s.ones++;if(steal)s.steals++}}R.by=null;saveG()}
function stStrike(){if(R&&R.phase==='play'&&(R.ctl===0||R.ctl===1))G.st.t[R.ctl].cur=0;if(R&&(R.ctl===0||R.ctl===1)){const t=R.phase==='steal'?1-R.ctl:R.ctl;G.st.t[t].xx=(G.st.t[t].xx||0)+1}R&&(R.hive=null)}
/* las medallas: se las lleva quien más hizo cada cosa (si empatan, todos) */
function finMeds(){const P=Object.entries(G.st.p).map(([uid,s])=>Object.assign({uid},s)),T=G.st.t,out=[];
  const top=(key,min,lower)=>{let b=null;P.forEach(x=>{const v=x[key];if(v==null||v<min)return;if(!b||(lower?v<b[0][key]:v>b[0][key]))b=[x];else if(v===b[0][key])b.push(x)});return b};
  const who=l=>l.map(x=>x.name).join(' y '),n=(v,a,b)=>`${v} ${v===1?a:b}`,tm=l=>l[0].team;let x;
  if((x=top('best',1,true)))out.push({ic:'⚡',t:'Dedo más rápido',d:`${who(x)} · ${(x[0].best/1000).toFixed(2)} s`,c:'#3fe0cc',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  if((x=top('wins',2)))out.push({ic:'🔔',t:'Rey del botón',d:`${who(x)} · ganó ${n(x[0].wins,'vez','veces')}`,c:'#a77bff',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  if((x=top('hits',1)))out.push({ic:'🎯',t:'Ojo de águila',d:`${who(x)} · ${n(x[0].hits,'respuesta atinada','respuestas atinadas')}`,c:'#22c55e',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  else{const t=T[0].hits===T[1].hits?-1:T[0].hits>T[1].hits?0:1;if(t>=0&&T[t].hits)out.push({ic:'🎯',t:'Ojo de águila',d:`${NAMES[t]} · ${n(T[t].hits,'respuesta','respuestas')}`,c:'#22c55e',tm:t,team:t})}
  if((x=top('ones',1)))out.push({ic:'⭐',t:'Cazador de la #1',d:`${who(x)} · ${n(x[0].ones,'vez','veces')}`,c:'#ffc42e',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  else{const t=T[0].ones===T[1].ones?-1:T[0].ones>T[1].ones?0:1;if(t>=0&&T[t].ones)out.push({ic:'⭐',t:'Cazadores de la #1',d:`${NAMES[t]} · ${n(T[t].ones,'vez','veces')}`,c:'#ffc42e',tm:t,team:t})}
  if((x=top('steals',1)))out.push({ic:'🕵️',t:'Ladrón estrella',d:`${who(x)} · ${n(x[0].steals,'robo','robos')}`,c:'#ff2e88',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  else{const t=T[0].steals===T[1].steals?-1:T[0].steals>T[1].steals?0:1;if(t>=0&&T[t].steals)out.push({ic:'🕵️',t:'Reyes del robo',d:`${NAMES[t]} · ${n(T[t].steals,'robo','robos')}`,c:'#ff2e88',tm:t,team:t})}
  {const t=T[0].streak===T[1].streak?-1:T[0].streak>T[1].streak?0:1;if(t>=0&&T[t].streak>=2)out.push({ic:'🔥',t:'Mejor racha',d:`${NAMES[t]} · ${T[t].streak} seguidas sin fallar`,c:'#ff8a00',tm:t,team:t})}
  if((x=top('arm',20000)))out.push({ic:'💪',t:'Brazo de hierro',d:`${who(x)} · ${WLV[Math.min(4,Math.floor(x[0].arm/10000))].s}`,c:'#ff4d6d',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  if((x=top('fouls',1)))out.push({ic:'😅',t:'El más ansioso',d:`${who(x)} · se adelantó ${n(x[0].fouls,'vez','veces')}`,c:'#9cc0ff',tm:tm(x),who:x.map(p=>p.uid),av:x.length===1?x[0].av:null});
  return out}
/* al terminar: ceremonia en la pantalla y a cada celular sus medallas */
function finStart(){if(!R)return;const[a,b]=G.sc,w=a===b?-1:a>b?0:1,meds=finMeds();R.fin={w,sc:[a,b],prize:CFG.prize||'',meds,mo:finMoments(meds)};
  later(2700,()=>{if(R&&R.phase==='end'){finShow(R.fin);ctl('end')}});
  NH.P.forEach(p=>{if(p.local)return;const mine=meds.filter(m=>(m.who&&m.who.includes(p.uid))||(m.team!=null&&m.team===p.team)).map(({ic,t,d,c,team})=>({ic,t,d,c,team:team!=null}));
    nhTo(p,{t:'fin',w,sc:[a,b],prize:CFG.prize||'',mine,cel:CEL,n:meds.length,names:NAMES,meds:meds.map(({ic,t,d,c})=>({ic,t,d,c})),mo:R.fin.mo},1)})}
/* premio en la cabecera */
function drawPrize(){const pz=CFG.prize||'';$('#pzchip').hidden=!pz;$('#pzt').textContent=pz;if(document.activeElement!==$('#prize'))$('#prize').value=pz}
$('#prize').addEventListener('input',e=>{CFG.prize=e.target.value.trim().slice(0,40);saveCfg();drawPrize()});
$('#przs').addEventListener('click',e=>{const b=e.target.closest('[data-pz]');if(!b)return;CFG.prize=b.dataset.pz;saveCfg();$('#prize').value=CFG.prize;drawPrize();play(SY.pick)});
$('#finagain').addEventListener('click',()=>{finHide();const b=$('#ctl [data-a=again]');if(b)b.click()});
$('#fincl').addEventListener('click',finHide);
drawPrize();

/* ===================== LOGROS: la pantalla avisa a cada celular lo que hizo (el celular lleva la cuenta y los desbloquea) ===================== */
let PEN=0;
function pe(p,e,v,x){if(!p)return;if(p.local){if(window.__mePe)try{window.__mePe(e,v||{},x||{})}catch(er){}return}nhTo(p,Object.assign({t:'pe',e,v:v||null,n:++PEN},x||{}),1)}
const teamPe=(t,e,v)=>NH.P.forEach(p=>{if(p.team===t)pe(p,e,v)});
/* botones ganados seguidos en la partida («En racha» e «Imparable»): si gana otro, empieza de nuevo */
{const r0=NH.on.result;NH.on.result=res=>{try{if(R&&res.kind==='ok'&&res.list&&res.list.length){const w=res.list[0],b=G.st.bzr&&G.st.bzr.u===w.uid?G.st.bzr:{u:w.uid,n:0};b.n++;G.st.bzr=b;saveG();
    {const q=NH.P.get(w.uid);R.bzW=q?{u:w.uid,t:q.team}:null}
    if(b.n>=2){const p=NH.P.get(w.uid);if(p)pe(p,'bzrun',{n:b.n})}}}catch(e){}r0(res)}}
/* cada celular recuerda las preguntas que ya vio */
{const q0=qReveal;qReveal=function(){const r=q0.apply(this,arguments);try{if(R&&R.q&&!R.qSent){R.qSent=1;const id=qid(R.q.q);NH.P.forEach(p=>pe(p,'q',null,{id}));
    grSeen(id)}}catch(e){}return r}}
/* respuestas atinadas: quién, si fue la #1, en un robo, justo después de una junta, o en el último segundo */
{const r0=stReveal;stReveal=function(i){const by=R&&R.by,steal=R&&R.phase==='steal',t=R?(steal?1-R.ctl:R.ctl):-1,hive=!!(R&&R.hive===t);
  r0.apply(this,arguments);try{if(!by)return;const p=NH.P.get(by.uid);if(!p)return;pe(p,'hit',{i,steal,hive});if(R)R.hive=null;
    /* «Pase de magia»: tu compañero ganó el botón de esta ronda y tú atinaste (una vez por ronda, no en el robo) */
    if(!steal&&R&&!R.pmag&&R.bzW&&R.bzW.u!==p.uid&&R.bzW.t===p.team&&p.team===t){R.pmag=1;pe(p,'pmag')}
    if(steal){const s=G.st.p[p.uid];if(s&&s.steals>=3&&!s.st3){s.st3=1;pe(p,'steal3')}}
    if(lastRound()&&by.left!=null&&by.left<=1)R.edge={uid:p.uid,team:t}}catch(e){}}}
/* después de una junta, la siguiente que atine ese equipo cuenta para "Mente colmena" */
{const c0=chatEnd;chatEnd=function(resume){const t=R&&R.chat?R.chat.t:-1;const r=c0.apply(this,arguments);if(resume&&R&&t>=0)R.hive=t;return r}}
{const h0=hudEnd;hudEnd=function(why){const t=R&&R.hud?R.hud.t:-1,st=R&&R.phase==='steal';const r=h0.apply(this,arguments);if(st&&R&&t>=0)R.hive=t;return r}}
/* tablero limpio: el equipo destapa todo sin ninguna ✕ */
{const a0=award;award=function(t){try{if(R&&!R.cleanSent&&R.phase==='play'&&t===R.ctl&&!(R.x>0)&&R.rev.slice(0,R.n).every(Boolean)){R.cleanSent=1;teamPe(t,'clean')}}catch(e){}return a0.apply(this,arguments)}}
/* antes de la última ronda: ¿quién iba perdiendo por cuánto? (para "Remontada imposible") */
{const s0=startRound;startRound=function(){const r=s0.apply(this,arguments);try{if(lastRound()&&G.st.cbRi!==G.ri&&!G.sd){G.st.cbRi=G.ri;G.st.cb=G.sc[0]-G.sc[1];saveG()}}catch(e){}return r}}
/* al terminar la partida: a cada celular cómo le fue */
function peGameEnd(w,a,b){if(G.st.gend)return;G.st.gend=1;saveG();const diff=Math.abs(a-b),cb=G.st.cb;
  [0,1].forEach(t=>{const c=G.cmd&&G.cmd[t]||{};if(c.p&&c.s&&c.c)teamPe(t,'cmd3')});
  /* el id con el que cada quien cuenta a su pareja: el del celular, o el del perfil de quien juega desde la pantalla */
  const pid=q=>q.local?(q.puid||''):q.uid;
  NH.P.forEach(p=>{if(p.team<0)return;const won=w===p.team,pu=[];NH.P.forEach(q=>{if(q!==p&&q.team===p.team){const id=pid(q);if(id&&id!==pid(p)&&!pu.includes(id))pu.push(id)}});
    pe(p,'gend',{pu,rd:(G.ri|0)+1,won,tie:w<0,diff,perfect:won&&!(G.st.t[p.team].xx>0),comeback:won&&cb!=null&&(p.team===0?cb<=-200:cb>=200),edge:won&&!!(R&&R.edge&&R.edge.uid===p.uid),grp:GR.cur||'',m:mesKey()})})}
{const f0=finStart;finStart=function(){try{if(R){const[a,b]=G.sc;peGameEnd(a===b?-1:a>b?0:1,a,b)}}catch(e){}return f0.apply(this,arguments)}}

/* ===================== SALÓN DE LA FAMA (es del grupo: se arma con lo de todas sus pantallas, ver j_temp) ===================== */
const FAME={fast:[]};
const hoy=()=>new Date().toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'});
function fameSave(){}
const grU=x=>{if(!x)return null;if(x.uid==='me'||x.local){const m=NH.P.get('me');return m&&m.puid||null}return x.uid||null};
function fameFast(list){const id=GR.cur;if(!id)return;const o=GD[id].own,top=FAME.fast[0];let nu=null;
  list.forEach(x=>{if(!(x.rt>=0&&x.rt<15000)||!x.name)return;const u=grU(x);if(!u)return;const c=o.fast[u];if(!c||x.rt<c[0]){o.fast[u]=[x.rt,Date.now()];grNm(id,u,NH.P.get(x.uid)||x)}if(!nu||x.rt<nu.rt)nu=x});
  if(nu&&grU(nu)&&(!top||nu.rt<top.rt)){G.st.newRec={k:'fast',d:`${nu.name} · ${(nu.rt/1000).toFixed(2)} s`};saveG()}grSave(id,0);grView()}
{const r1=NH.on.result;NH.on.result=res=>{try{if(res.kind==='ok'&&res.list)fameFast(res.list)}catch(e){}r1(res)}}
function fameRec(k,obj,better){const id=GR.cur;if(!id)return;const o=GD[id].own,nw=Object.assign({},obj,{ts:Date.now()}),cur=o.rec[k];if(!cur||better(nw,cur)){o.rec[k]=nw;grSave(id,0)}
  const mg=FAME[k];if(!mg||better(nw,mg)){G.st.newRec=G.st.newRec||{k};saveG()}grView()}
function fameDraw(){const f=FAME,row=(i,t,d)=>`<div class="j-fr"><span>${i}</span><div><b>${t}</b><small>${d}</small></div></div>`;
  const all=new Set(DB.r.map(q=>qid(q.q))),gx=grExcl(),pl=DB.r.filter(q=>gx.has(qid(q.q))).length;
  let h=`<p class="j-qc">📚 <b>${DB.r.length}</b> preguntas en el juego · <b>${pl}</b> ya salieron (o ya no se usan) · faltan <b>${Math.max(0,DB.r.length-pl)}</b></p>`+'<h3>⚡ Los dedos más rápidos</h3>'+(f.fast.length?'<ol class="j-fl">'+f.fast.map((x,k)=>`<li${k===0?' class="top"':''}><b>${esc(x.n)}</b><span>${(x.rt/1000).toFixed(3)} s</span><small>${esc(x.d||'')}</small></li>`).join('')+'</ol>':'<p class="j-fe">Todavía nadie. ¡El primero que toque el botón entra!</p>');
  h+='<h3>🏅 Récords</h3>';
  h+=row('🕵️','El robo más grande',f.steal?`${esc(f.steal.who)} se robaron ${f.steal.pts} puntos · ${esc(f.steal.d)}`:'Todavía no hay');
  h+=row('💯','Más puntos en una partida',f.score?`${esc(f.score.who)} · ${f.score.pts} puntos · ${esc(f.score.d)}`:'Todavía no hay');
  h+=row('🔥','La racha más larga',f.streak?`${esc(f.streak.who)} · ${f.streak.n} seguidas sin fallar · ${esc(f.streak.d)}`:'Todavía no hay');
  $('#fame').innerHTML=h}
/* ===================== MOMENTOS DE LA PARTIDA ===================== */
const moN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9ñ ]/g,' ').replace(/\s+/g,' ').trim();
const tri=s=>{s=' '+moN(s)+' ';const o=new Set();for(let i=0;i<s.length-2;i++)o.add(s.slice(i,i+3));return o};
const jac=(a,b)=>{let n=0;a.forEach(x=>{if(b.has(x))n++});return n/Math.max(1,a.size+b.size-n)};
function G_mo(){return G.st.mo||(G.st.mo={stars:[]})}
/* la respuesta más "random": la que menos se parece a todas las del tablero */
function stMiss(A){const t=moN(A.text);if(!R||t.length<4||new Set(t.replace(/ /g,'')).size<3)return;const T=tri(t);let best=0;
  R.q.a.forEach(a=>{[a[0]].concat(a[2]||[]).forEach(x=>{best=Math.max(best,jac(T,tri(x)))})});if(best>.3)return;
  const mo=G_mo(),c=mo.rnd;if(c&&(c.sim<best||(c.sim===best&&c.txt.length>=A.text.length)))return;mo.rnd={by:A.by||NAMES[A.t]||'',txt:String(A.text).slice(0,60),q:R.q.q,sim:best};saveG()}
/* el robo más grande (y récord) */
{const r2=stReveal;stReveal=function(i){if(R&&R.phase==='steal'&&R.by){R.stealBy=R.by.name;R.stealUid=R.by.uid}return r2.apply(this,arguments)}}
{const a2=award;award=function(t){try{if(R&&R.phase==='steal'&&t!==R.ctl&&!R.stealRec){R.stealRec=1;const pts=(R.bank||0)*(R.m||1),who=R.stealBy?`${R.stealBy} (${NAMES[t]})`:losN(t,1),mo=G_mo();
    if(pts>0&&(!mo.steal||pts>mo.steal.pts)){mo.steal={who,pts,q:R.q.q};saveG()}if(pts>0)fameRec('steal',{who,pts},(a,b)=>a.pts>b.pts)}}catch(e){}return a2.apply(this,arguments)}}
/* ===== ROBO GRANDE: un robo que de verdad le da la vuelta al marcador (el equipo iba PERDIENDO antes del robo y queda
   arriba; empatados no cuenta) y está entre los más grandes de esta pantalla =====
   Desde dic 2026 (lo pidió el dueño: que sea sorpresa, no seguido) sale más o menos 1 de cada 9 partidas. Cada pantalla
   guarda el robo más grande que volteó el marcador en cada partida (las últimas 40, en j-robo2; 0 si no hubo) y el
   umbral es el que deja arriba a 1 de cada 9, nunca menos de 100. Con menos de 10 partidas usa 170 puntos (simulando
   20 000 partidas con las preguntas del juego, 170 con esta regla da ~1 de cada 9 o 10).
   R.bigSteal queda marcado (y window.__onBigSteal se entera) para los momentos especiales de los premios de temporada.
   Además, a quien contestó el robo se le avisa cuántos puntos se robó («robo más grande» de su tarjeta). */
const ROBO={def:170,min:100,n:40,k:9,ls:'j-robo2'};
const roboHist=()=>{const a=LSx.get(ROBO.ls,[]);return Array.isArray(a)?a.filter(x=>typeof x==='number'&&x>=0).slice(-ROBO.n):[]};
function roboUmbral(){const h=roboHist();if(h.length<10)return ROBO.def;const s=h.slice().sort((a,b)=>b-a);const v=s[Math.max(0,Math.ceil(h.length/ROBO.k)-1)];return Math.max(ROBO.min,v!=null?v:ROBO.def)}
{const a3=award;award=function(t){try{if(R&&R.phase==='steal'&&t!==R.ctl&&!R.roboChk){R.roboChk=1;const pts=(R.bank||0)*(R.m||1),lead=G.sc[t]-G.sc[1-t];
    if(lead<0&&lead+pts>0){G.st.roboMax=Math.max(G.st.roboMax||0,pts);if(pts>=roboUmbral()){R.bigSteal={t,pts,uid:R.stealUid||null};G.st.bigSteals=(G.st.bigSteals||0)+1;if(window.__onBigSteal)try{window.__onBigSteal(R.bigSteal)}catch(e){}}saveG()}
    if(pts>0&&R.stealUid){const p=NH.P.get(R.stealUid);if(p)pe(p,'robo',{pts})}}}catch(e){}return a3.apply(this,arguments)}}
{const f0=finStart;finStart=function(){try{if(G.st&&!G.st.roboC){G.st.roboC=1;const h=roboHist();h.push(G.st.roboMax||0);LSx.set(ROBO.ls,h.slice(-ROBO.n))}}catch(e){}return f0.apply(this,arguments)}}
window.__j.robo={umbral:()=>roboUmbral(),hist:()=>roboHist(),set:h=>LSx.set(ROBO.ls,h)};
/* ⭐ desde el celular del anfitrión: "esto hay que recordarlo" */
function moStar(){if(!R)return;const mo=G_mo(),txt=R.lastHit&&Date.now()-R.lastHit.at<45000?R.lastHit.txt:mo.lastMiss&&Date.now()-mo.lastMiss.at<45000?mo.lastMiss.txt:`Pregunta: ${R.q.q}`;
  mo.stars.push({txt,q:R.q.q});mo.stars=mo.stars.slice(-3);saveG();toast('⭐ ¡Momento guardado para el final!');try{pop($('#say').hidden?$('#board'):$('#say'),'⭐ ¡Momento!','l2-gd')}catch(e){}}
{const j0=stMiss;stMiss=function(A){try{G_mo().lastMiss={txt:`${A.by||''} dijo «${String(A.text).slice(0,60)}»`,at:Date.now()}}catch(e){}return j0(A)}}
function finMoments(meds){const mo=G.st.mo||{},out=[];let b=null;Object.values(G.st.p).forEach(x=>{if(x.best!=null&&(!b||x.best<b.best))b=x});
  if(mo.steal)out.push({ic:'🕵️',t:'El robo más grande',d:`${mo.steal.who} se robaron ${mo.steal.pts} puntos en «${mo.steal.q}»`});
  if(b){const d=`${b.name} · ${(b.best/1000).toFixed(2)} s`;if(!(meds||[]).some(m=>m.d===d))out.push({ic:'⚡',t:'El botón más rápido',d})}
  if(mo.rnd)out.push({ic:'🤪',t:'La respuesta más random',d:`${mo.rnd.by} dijo «${mo.rnd.txt}» en «${mo.rnd.q}»`});
  (mo.stars||[]).forEach(s=>out.push({ic:'⭐',t:'Momento estrella',d:s.txt}));
  if(G.st.newRec)out.push({ic:'🏆',t:'¡Nuevo récord en el Salón de la fama!',d:G.st.newRec.d||{steal:'El robo más grande',score:'Más puntos en una partida',streak:'La racha más larga'}[G.st.newRec.k]||''});
  return out}
/* récords de puntos y racha al terminar */
{const f1=finStart;finStart=function(){try{const[a,b]=G.sc,w=a===b?-1:a>b?0:1;if(w>=0)fameRec('score',{who:NAMES[w],pts:G.sc[w]},(x,y)=>x.pts>y.pts);
    const T=G.st.t,k=T[0].streak>=T[1].streak?0:1;if(T[k].streak>=3)fameRec('streak',{who:NAMES[k],n:T[k].streak},(x,y)=>x.n>y.n)}catch(e){}
  return f1.apply(this,arguments)}}
window.__j.moStar=()=>moStar();window.__j.fame=()=>FAME;
/* ===================== ENTREGA 2: datos para la presentación de equipos y el final (v76) =====================
   Se juntan durante la partida (en G.st, que se guarda con la partida):
   - pts de cada jugador: los puntos de las respuestas que escribió (con el ×2/×3 de la ronda; si se robó los puntos,
     todo lo que se robó) → el podio, con el «por qué» (why) debajo del nombre.
   - mo.rnd (la respuesta más random = el momento divertido) ahora con uid y equipo de quien la escribió.
   - mo.steal (el robo más grande) ahora con quién (uid), la respuesta del robo, el marcador de antes y si lo volteó.
   - bestM: por cuánto le ganó al segundo en su botón más rápido.
   - mo.one: la mejor respuesta = la #1 de la encuesta con más puntos que alguien atinó desde su celular.
   Al terminar con ganador, j-champ (por grupo) guarda quiénes ganaron: «Campeones vigentes» en la siguiente presentación
   (el equipo que traiga más de ellos; con empate en la partida siguen los de antes). */
{const r3=stReveal;stReveal=function(i){try{if(R&&R.q&&R.q.a[i]){const steal=R.phase==='steal',t=steal?1-R.ctl:R.ctl,a=R.q.a[i];
    if(steal)R.stealAns={i,txt:a[0],pts:a[1]};
    if(R.by&&(t===0||t===1)){const s=stP(R.by.uid,R.by.name,t);if(s)s.pts=(s.pts||0)+a[1]*(R.m||1);
      if(i===0){const mo=G_mo(),c=mo.one;if(!c||a[1]>c.pts)mo.one={uid:R.by.uid,name:R.by.name,t,q:R.q.q,txt:a[0],pts:a[1]}}}}}catch(e){}return r3.apply(this,arguments)}}
{const m1=stMiss;stMiss=function(A){const b=G_mo().rnd,r=m1.apply(this,arguments);try{const mo=G_mo();if(mo.rnd&&mo.rnd!==b){mo.rnd.uid=A.writer||(A.uids&&A.uids[0])||null;mo.rnd.t=A.t;saveG()}}catch(e){}return r}}
{const a4=award;award=function(t){let x=null;try{if(R&&R.phase==='steal'&&t!==R.ctl)x={pts:(R.bank||0)*(R.m||1),m:R.m||1,sc:G.sc.slice(),uid:R.stealUid||null,ans:R.stealAns||null,b:G_mo().steal}}catch(e){}
  const r=a4.apply(this,arguments);
  try{const mo=G_mo();if(x&&mo.steal&&mo.steal!==x.b){const d=x.sc[t]-x.sc[1-t];Object.assign(mo.steal,{uid:x.uid,t,ans:x.ans,sc:x.sc,m:x.m,flip:d<=0&&d+x.pts>0});saveG()}}catch(e){}
  /* (dic 2026) quien se roba los puntos se queda con todo lo que ganó su equipo con ese robo (no solo lo que valía su
     respuesta): así el MVP no sale con menos puntos que el SVP cuando ganaron por un robo. robo = su robo más grande */
  try{const s=x&&x.uid&&G.st.p[x.uid];if(s){const ap=x.ans?(x.ans.pts||0)*x.m:0;s.pts=(s.pts||0)+Math.max(0,x.pts-ap);s.robo=Math.max(s.robo||0,x.pts);saveG()}}catch(e){}return r}}
/* (los que tocan tarde, hasta 2.2 s después, llegan por NH.on.late: también cuentan para «le ganó por…») */
function stBestM(res){try{if(res&&res.kind==='ok'&&res.list&&res.list.length){const w=res.list[0],s=G.st.p[w.uid],n=res.list[1];
    if(s&&w.rt>=0&&s.best===w.rt){s.bestM=n&&n.rt>=0?Math.max(0,n.rt-w.rt):null;saveG()}}}catch(e){}}
{const r5=NH.on.result;NH.on.result=res=>{r5(res);stBestM(res)}}
{const l5=NH.on.late;NH.on.late=(res,chg)=>{l5(res,chg);stBestM(res)}}
{const f2=finStart;finStart=function(){try{if(R&&G.st&&!G.st.champ){G.st.champ=1;const[a,b]=G.sc;if(a!==b){const w=a>b?0:1,u=nhPlayers().filter(p=>p.team===w).map(p=>p.uid);
    if(u.length){const c=LSx.get('j-champ',{})||{};c[GR.cur||'']={u,at:Date.now()};LSx.set('j-champ',c)}}}}catch(e){}return f2.apply(this,arguments)}}
function champTeam(){const c=(LSx.get('j-champ',{})||{})[GR.cur||''];if(!c||!Array.isArray(c.u))return -1;
  const n=[0,1].map(t=>nhPlayers().filter(p=>p.team===t&&c.u.indexOf(p.uid)>=0).length);return n[0]===n[1]?-1:n[0]>n[1]?0:1}
/* los 2 datos de «Mi tarjeta» (el celular los manda; el jugador de la tele los saca de su perfil) */
function presMd(p){let L=p&&p.md;if(p&&p.local){try{const pr=meProf();if(pr){pr.c=pr.c||{};L=mdCard(pr,(k,id)=>!!(pr.own&&pr.own[k+':'+id]))}}catch(e){}}
  return (Array.isArray(L)?L:[]).map(x=>{const m=x&&MDM[x.k];return m?{k:x.k,e:m.e,n:m.n,v:String(x.v)}:null}).filter(Boolean).slice(0,2)}
function presP(p){const ti=pTit(p);return{uid:p.uid,n:p.name,av:pAv(p),au:pAu(p),ms:p.eq&&p.eq.ms||null,ti,tc:ti&&p.eq?titCls(p.eq.t).trim():'',tid:ti&&p.eq?p.eq.t:'',md:presMd(p)}}
/* presentación: los dos equipos con sus jugadores (los que tienen equipo) y quién trae la corona */
function presData(){return{champ:champTeam(),teams:[0,1].map(t=>({t,n:NAMES[t],c:TCOL[t],av:AV[t],P:nhPlayers().filter(p=>p.team===t).map(presP)}))}}
/* final: marcador, MVP y SVP, y los momentos que sí hubo, en orden */
function finData(){const[a,b]=G.sc,w=a===b?-1:a>b?0:1,mo=G.st.mo||{},S=G.st.p||{};
  const who=(uid,name,t)=>{const p=uid?NH.P.get(uid):null,s=(uid&&S[uid])||{};const o=p?presP(p):{uid,n:name||s.name||'',av:s.av&&AVM[s.av]?s.av:AV[t>=0?t:0],au:-1,ti:'',tc:'',md:[]};o.tm=t!=null&&t>=0?t:p?p.team:s.team;if(!o.n)o.n=name||s.name||'';return o};
  const ids=new Set(Object.keys(S));nhPlayers().forEach(p=>{if(p.team>=0)ids.add(p.uid)});
  /* MVP: el mejor del equipo que ganó; SVP: el mejor del que perdió (con empate, el mejor de cada equipo y MVP el de más puntos) */
  const cmp=(x,y)=>y.pts-x.pts||y.hits-x.hits||y.wins-x.wins,all=[...ids].map(uid=>{const s=S[uid]||{},p=NH.P.get(uid),t=p&&p.team>=0?p.team:s.team;return{uid,t,pts:s.pts||0,hits:s.hits||0,wins:s.wins||0,name:s.name}}),
    best=t=>all.filter(x=>x.t===t).sort(cmp)[0]||null,two=w>=0?[best(w),best(1-w)]:[best(0),best(1)].filter(Boolean).sort(cmp);
  /* por qué: lo que más hizo (se robó…, respuestas atinadas, botones ganados) */
  const why=x=>{const s=S[x.uid]||{},L=[],n=(k,a,b)=>k+' '+(k===1?a:b);if(s.robo>0)L.push(`Se robó ${s.robo} puntos`);if(s.hits>0&&!(s.robo>0&&s.hits===1))L.push(n(s.hits,'respuesta','respuestas'));if(s.wins>0)L.push(n(s.wins,'botón ganado','botones ganados'));return L[0]?L[0]+(L[1]&&(L[0]+L[1]).length<24?' · '+L[1]:''):''};
  const pod=[];two.forEach((x,i)=>{if(x)pod.push(Object.assign(who(x.uid,x.name,x.t),{pts:x.pts,r:i?'SVP':'MVP',why:why(x)}))});
  const hl=[];
  if(mo.rnd)hl.push(Object.assign(who(mo.rnd.uid,mo.rnd.by,mo.rnd.t),{k:'fun',txt:mo.rnd.txt,q:mo.rnd.q}));
  if(mo.steal&&mo.steal.pts>0)hl.push(Object.assign(who(mo.steal.uid,'',mo.steal.t),{k:'robo',pts:mo.steal.pts,m:mo.steal.m||1,q:mo.steal.q,ans:mo.steal.ans||null,sc:mo.steal.sc||null,flip:!!mo.steal.flip,team:mo.steal.uid?'':String(mo.steal.who||'')}));
  let f=null;Object.keys(S).forEach(uid=>{const s=S[uid];if(s.best!=null&&s.best>=0&&(!f||s.best<S[f].best))f=uid});
  if(f)hl.push(Object.assign(who(f,S[f].name,S[f].team),{k:'fast',ms:S[f].best,by:S[f].bestM!=null?S[f].bestM:null}));
  if(mo.one)hl.push(Object.assign(who(mo.one.uid,mo.one.name,mo.one.t),{k:'one',txt:mo.one.txt,pts:mo.one.pts,q:mo.one.q}));
  return{w,sc:[a,b],names:NAMES.slice(),pod,hl}}
window.__j.e2={presData:()=>presData(),finData:()=>finData(),champTeam:()=>champTeam()};
