/* ===================== GRUPOS: Familia y Amigos =====================
   Cada grupo tiene su temporada, su salón de la fama, su historial y sus preguntas ya vistas, y son iguales en todas
   tus pantallas (compu, celular, tele): cada pantalla sube su parte cifrada a "la nube" (nube.js) y arma la tabla
   juntando la de todas. Lo de un grupo nunca se ve en el otro. */
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const mesKey=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const mesN=k=>{const p=String(k||'').split('-');return(MESES[+p[1]-1]||'')+(+p[0]&&+p[0]!==new Date().getFullYear()?' '+p[0]:'')};
/* puntos de temporada: ganar 10 · empate 5 · jugar 2 · cada atinada 1 */
const tempPts=x=>(x.w||0)*10+(x.e||0)*5+(x.g||0)*2+(x.h||0);
const TPRIZE=[300,150,75];
/* desde diciembre de 2026 el podio del mes (título, fichas y el set de temporada de los kaijus) sale de los puntos de la
   clasificatoria (columnas 5 y 6: puntos y partidas, los pone j_clas.js) y hace falta jugar CLMIN partidas de clasificatoria.
   Los meses de antes (noviembre ya se repartió) se quedan con la tabla de siempre. */
const CLMIN=3,CLSP=30,CLDESDE='2026-12',tpNew=mk=>String(mk)>=CLDESDE;
const GRPS=[{id:'fam',ic:'👪',n:'Familia'},{id:'ami',ic:'🎮',n:'Amigos'}];
const GR=(g=>{g=g&&typeof g==='object'?g:{};if(!nubeValid(g.m||''))g.m=nubeCode();if(typeof g.dev!=='string'||!/^[a-z0-9]{6,12}$/.test(g.dev))g.dev=Math.random().toString(36).slice(2,10);
  if(!GRPS.some(x=>x.id===g.cur))g.cur=null;return g})(LSx.get('j-grp',null));
LSx.set('j-grp',GR);
const grpN=id=>{const x=GRPS.find(g=>g.id===id);return x?x.ic+' '+x.n:''};
const grOwn=id=>{let o=LSx.get('j-gd-'+id,null);o=o&&typeof o==='object'?o:{};['m','nm','fast','rec'].forEach(k=>{o[k]=o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])?o[k]:{}});
  ['hs','s','b'].forEach(k=>{o[k]=Array.isArray(o[k])?o[k]:[]});return o};
const GD={};GRPS.forEach(g=>{const c=LSx.get('j-gc-'+g.id,null);GD[g.id]={own:grOwn(g.id),oth:c&&typeof c==='object'?c:{}}});
const GRPT={};
function grSave(id,push){LSx.set('j-gd-'+id,GD[id].own);if(push){clearTimeout(GRPT[id]);GRPT[id]=setTimeout(()=>{try{nubePut(id,Object.assign({dev:GR.dev},GD[id].own))}catch(e){}},600)}}
function grNm(id,u,p){if(!u||!p)return;GD[id].own.nm[u]=[String(p.name||'Jugador').slice(0,14),(typeof pAv==='function'&&p.uid?pAv(p):p.av)||'',Date.now()]}
function grSeen(q){const id=GR.cur;if(!id||typeof q!=='string')return;const o=GD[id].own;if(!o.s.includes(q)){o.s.push(q);if(o.s.length>2500)o.s=o.s.slice(-2500);grSave(id,0)}}

/* ===== reinicio de las tablas viejas (una sola vez): compensación y las preguntas que ya salieron se quitan ===== */
if(!LSx.get('j-grmig',0)){try{const old=LSx.get('j-qplay',[]),ban=Array.isArray(old)?old.filter(x=>typeof x==='string'):[];
    GRPS.forEach(g=>{const o=GD[g.id].own;ban.forEach(x=>{if(!o.b.includes(x))o.b.push(x)});grSave(g.id,0)});
    const T=LSx.get('j-temp',null),C={},add=(u,n,pts)=>{if(!u||typeof u!=='string')return;const c=C[u]||(C[u]={n:String(n||'').slice(0,14),c:150});c.c=Math.min(1000,c.c+Math.round(+pts||0)*2)};
    if(T&&typeof T==='object'){const P0=T.p&&typeof T.p==='object'?T.p:{};for(const u in P0)add(u,P0[u].n,tempPts(P0[u]));(Array.isArray(T.past)?T.past:[]).forEach(s=>(s&&Array.isArray(s.top)?s.top:[]).forEach(x=>add(x.u,x.n,x.pts)))}
    LSx.set('j-comp',C);['j-temp','j-fame','j-hist','j-qplay','bt-rec'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}})}catch(e){}LSx.set('j-grmig',1)}
{try{const bl=(LSx.get('j-black',[])||[]).filter(x=>typeof x==='string').map(qid);GRPS.forEach(g=>{const o=GD[g.id].own;let ch=0;bl.forEach(x=>{if(!o.b.includes(x)){o.b.push(x);ch=1}});if(ch)grSave(g.id,0)})}catch(e){}}
/* la compensación le llega a cada quien cuando se conecta (su celular solo la cobra una vez) */
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);try{if(p.local)return;const C=LSx.get('j-comp',{});if(C&&C[p.uid])pe(p,'comp',{id:'tab-'+GR.dev,c:C[p.uid].c,d:'Reiniciamos la temporada y el salón de la fama: esto es por lo que ya llevabas'})}catch(e){}}}

/* ===== juntar lo de todas las pantallas del grupo ===== */
function grMerge(id){const L=[GD[id].own].concat(Object.values(GD[id].oth||{})).filter(x=>x&&typeof x==='object'),M={},NM={},HS=new Map(),F={},REC={},S=new Set(),B=new Set();
  L.forEach(o=>{const om=o.m&&typeof o.m==='object'?o.m:{};for(const mk in om){if(!/^\d{4}-\d{2}$/.test(mk))continue;const mm=M[mk]||(M[mk]={});for(const u in om[mk]){const a=om[mk][u];if(!Array.isArray(a))continue;const t=mm[u]||(mm[u]=[0,0,0,0,0,0]);for(let i=0;i<6;i++)t[i]=(t[i]||0)+(+a[i]||0)}}
    const on=o.nm&&typeof o.nm==='object'?o.nm:{};for(const u in on){const a=on[u];if(Array.isArray(a)&&typeof a[0]==='string'&&(!NM[u]||(+a[2]||0)>(+NM[u][2]||0)))NM[u]=a}
    (Array.isArray(o.hs)?o.hs:[]).forEach(h=>{if(h&&h.id&&Array.isArray(h.sc)&&!HS.has(h.id))HS.set(h.id,h)});
    const of=o.fast&&typeof o.fast==='object'?o.fast:{};for(const u in of){const a=of[u];if(Array.isArray(a)&&a[0]>0&&(!F[u]||a[0]<F[u][0]))F[u]=a}
    const orc=o.rec&&typeof o.rec==='object'?o.rec:{};for(const k in orc){const r=orc[k],v=x=>+(x.pts||x.n||0);if(r&&typeof r==='object'&&(!REC[k]||v(r)>v(REC[k])))REC[k]=r}
    (Array.isArray(o.s)?o.s:[]).forEach(x=>S.add(x));(Array.isArray(o.b)?o.b:[]).forEach(x=>B.add(x))});
  return{M,NM,HS:[...HS.values()].sort((a,b)=>b.ts-a.ts),F,REC,S,B}}
/* las preguntas que ya no deben salir en este grupo */
/* también lo que esta pantalla acaba de anotar (la vista GV se arma al cargar o al sincronizar) */
function grExcl(){const id=GR.cur;if(!id)return new Set();const V=GV||grMerge(id),x=new Set(V.S);(GD[id].own.s||[]).forEach(q=>x.add(q));V.B.forEach(q=>x.add(q));return x}

/* ===== lo que se muestra (se vuelve a armar cada vez que llega algo) ===== */
const TEMP={m:mesKey(),p:{},past:[]},HIST=[];let GV=null;
const fDate=ts=>new Date(ts).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'});
function grView(){const id=GR.cur;FAME.fast=[];['steal','score','streak'].forEach(k=>{delete FAME[k]});TEMP.m=mesKey();TEMP.p={};TEMP.past=[];HIST.length=0;GV=null;if(!id)return;
  const V=GV=grMerge(id),nm=u=>V.NM[u]||['Jugador','',0],cur=V.M[TEMP.m]||{};
  for(const u in cur){const a=cur[u];TEMP.p[u]={n:nm(u)[0],av:nm(u)[1],g:a[0],w:a[1],e:a[2],h:a[3],sp:+a[4]||0,cg:+a[5]||0}}
  Object.keys(V.M).filter(k=>k<TEMP.m).sort().reverse().slice(0,12).forEach(k=>{const top=tpNew(k)
      ?Object.entries(V.M[k]).map(([u,a])=>({u,n:nm(u)[0],av:nm(u)[1],g:+a[5]||0,w:a[1],pts:+a[4]||0})).filter(x=>x.g>=CLMIN).sort((a,b)=>b.pts-a.pts||b.g-a.g||String(a.n).localeCompare(String(b.n))).slice(0,3)
      :Object.entries(V.M[k]).map(([u,a])=>({u,n:nm(u)[0],av:nm(u)[1],g:a[0],w:a[1],pts:tempPts({g:a[0],w:a[1],e:a[2],h:a[3]})})).filter(x=>x.g>0).sort((a,b)=>b.pts-a.pts||b.w-a.w).slice(0,3);if(top.length)TEMP.past.push({m:k,top})});
  V.HS.slice(0,12).forEach(h=>HIST.push(h));
  FAME.fast=Object.entries(V.F).map(([u,a])=>({n:nm(u)[0],rt:a[0],d:a[1]?fDate(a[1]):''})).sort((a,b)=>a.rt-b.rt).slice(0,5);
  for(const k in V.REC){const r=V.REC[k];FAME[k]=Object.assign({},r,{d:r.ts?fDate(r.ts):''})}}
function tempRank(){if(tpNew(TEMP.m))return Object.entries(TEMP.p).map(([u,x])=>Object.assign({},x,{u,pts:x.sp,ok:x.cg>=CLMIN})).filter(x=>x.cg>0).sort((a,b)=>b.ok-a.ok||b.pts-a.pts||b.cg-a.cg||String(a.n).localeCompare(String(b.n)));
  return Object.entries(TEMP.p).map(([u,x])=>Object.assign({},x,{u,pts:tempPts(x)})).filter(x=>x.g>0).sort((a,b)=>b.pts-a.pts||b.w-a.w||String(a.n).localeCompare(String(b.n)))}
function tempRoll(){if(TEMP.m!==mesKey())grView()}
function tempAdd(){}
function histAdd(){}
/* el campeón del mes pasado (sale con 👑 en la sala) */
const tempChamp=uid=>{const L=TEMP.past[0];if(!L||!L.top[0]||L.top[0].u!==uid)return false;const d=new Date(),pm=mesKey(new Date(d.getFullYear(),d.getMonth()-1,1));return L.m===pm};
/* premios de temporada: se le avisan al celular cada vez que se conecta (el celular solo lo cobra una vez) */
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);try{if(p.local)return;TEMP.past.slice(0,3).forEach(s=>{const i=s.top.findIndex(x=>x.u===p.uid);if(i>=0)pe(p,'temp',{m:s.m,pl:i+1,mn:mesN(s.m),pts:s.top[i].pts})})}catch(e){}}}

/* ===== al terminar la partida se anota en el grupo y se sube ===== */
function grGame(w){const id=GR.cur;if(!id)return;const o=GD[id].own,mk=mesKey(),now=Date.now(),mm=o.m[mk]||(o.m[mk]={}),pl=[[],[]],pu=[[],[]];
  NH.P.forEach(p=>{if(!(p.team===0||p.team===1))return;const u=p.local?p.puid:p.uid;if(!u)return;const s=G.st.p[p.uid]||{},a=mm[u]||(mm[u]=[0,0,0,0]);
    a[0]++;if(w<0)a[2]++;else if(w===p.team)a[1]++;a[3]+=s.hits||0;grNm(id,u,p);pl[p.team].push(String(p.name||'Jugador').slice(0,14));pu[p.team].push(u)});
  let mo=null;try{const L=finMoments([]);mo=L.find(x=>x.ic==='⭐')||L[0]||null}catch(e){}
  o.hs.unshift({id:GR.dev+'-'+now.toString(36),ts:now,n:[NAMES[0],NAMES[1]],sc:[G.sc[0],G.sc[1]],w,pl,pu,mo:mo?{ic:mo.ic,t:mo.t,d:String(mo.d).slice(0,140)}:null,fl:!!G.flashDone});
  o.hs.length=Math.min(o.hs.length,30);grSave(id,1);grView()}
{const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{if(R&&!G.st.hist){G.st.hist=1;saveG();const[a,b]=G.sc;grGame(a===b?-1:a>b?0:1)}}catch(e){}return r}}

/* ===== en el salón de la fama ===== */
const hDate=ts=>{const d=new Date(ts);return d.toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'})};
function grSync(){const n=Object.keys(GD[GR.cur]&&GD[GR.cur].oth||{}).length;return NUBE.up?`☁️ Conectado${n?` · junta lo de ${n+1} pantallas`:' · solo esta pantalla por ahora'}`:'☁️ Sin conexión: se sube en cuanto haya internet'}
function tempHTML(){tempRoll();const L=tempRank(),d=new Date(),fin=new Date(d.getFullYear(),d.getMonth()+1,1),dias=Math.ceil((fin-d)/864e5);
  let h=`<div class="j-grh"><b>${esc(grpN(GR.cur)||'Sin grupo')}</b><small>${esc(grSync())}</small></div>`;
  h+=`<h3>📅 Temporada de ${esc(mesN(TEMP.m))} <small>· ${dias<=1?'¡último día!':`faltan ${dias} días`}</small></h3>`;
  const prz=`Al terminar el mes, el 1er lugar se lleva el título <b class="tit-camp">«Campeón de temporada»</b> y monedas: 🥇 ${TPRIZE[0]} · 🥈 ${TPRIZE[1]} · 🥉 ${TPRIZE[2]}, y los 3 su premio del set de temporada.`;
  if(tpNew(TEMP.m)){
    h+=`<p class="j-qc">Cuentan las partidas con <b>🏆 Clasificatoria</b> (se prende en Ajustes): Jugar <b>2</b> · Ganar <b>10</b> · Empate <b>5</b> · Cada atinada <b>1</b> · La #1 <b>+2</b> · Robo <b>+5</b> · MVP <b>+5</b> (máximo ${CLSP} por partida). Para el podio hacen falta <b>${CLMIN} partidas</b>. ${prz}</p>`;
    h+=L.length?'<ol class="j-fl j-tp">'+L.slice(0,10).map((x,k)=>`<li${x.ok&&k===0?' class="top"':''}${x.ok?'':' style="opacity:.55"'}><i class="j-tpav">${avSVG(AVM[x.av]?x.av:AV[0])}</i><b>${x.ok?(['🥇','🥈','🥉'][k]||(k+1)+'°'):'·'} ${esc(x.n)}</b><span>${x.pts} pts</span><small>${x.cg} partida${x.cg===1?'':'s'}${x.ok?'':` · le falta${CLMIN-x.cg===1?'':'n'} ${CLMIN-x.cg}`}</small></li>`).join('')+'</ol>'
      :'<p class="j-fe">Todavía nadie este mes. Para entrar a la temporada jueguen con «🏆 Clasificatoria» prendida en Ajustes (con su celular, o desde esta pantalla con tu perfil).</p>'}
  else{
    h+=`<p class="j-qc">Ganar <b>10</b> · Empate <b>5</b> · Jugar <b>2</b> · Cada atinada <b>1</b>. ${prz}</p>`;
    h+=L.length?'<ol class="j-fl j-tp">'+L.slice(0,10).map((x,k)=>`<li${k===0?' class="top"':''}><i class="j-tpav">${avSVG(AVM[x.av]?x.av:AV[0])}</i><b>${['🥇','🥈','🥉'][k]||(k+1)+'°'} ${esc(x.n)}</b><span>${x.pts} pts</span><small>${x.w} ganada${x.w===1?'':'s'} de ${x.g} · ${x.h} atinada${x.h===1?'':'s'}</small></li>`).join('')+'</ol>'
      :'<p class="j-fe">Todavía nadie este mes. Cuentan todos los que juegan con su celular (y tú desde esta pantalla).</p>'}
  if(TEMP.past.length)h+='<p class="j-tpp">👑 Campeones: '+TEMP.past.slice(0,4).map(s=>`<b>${esc(mesN(s.m))}</b> ${esc(s.top[0].n)}`).join(' · ')+'</p>';
  return h}
/* la tabla de siempre: todo lo que llevan desde el reinicio */
function allHTML(){if(!GV)return '';const T={};for(const mk in GV.M)for(const u in GV.M[mk]){const a=GV.M[mk][u],t=T[u]||(T[u]={u,g:0,w:0,e:0,h:0});t.g+=a[0];t.w+=a[1];t.e+=a[2];t.h+=a[3]}
  const L=Object.values(T).filter(x=>x.g>0).map(x=>Object.assign(x,{pts:tempPts(x),n:(GV.NM[x.u]||['Jugador'])[0],av:(GV.NM[x.u]||[])[1]})).sort((a,b)=>b.pts-a.pts||b.w-a.w).slice(0,10);
  if(!L.length)return '';
  return '<h3>🏆 Tabla de siempre</h3><ol class="j-fl j-tp">'+L.map((x,k)=>`<li${k===0?' class="top"':''}><i class="j-tpav">${avSVG(AVM[x.av]?x.av:AV[0])}</i><b>${['🥇','🥈','🥉'][k]||(k+1)+'°'} ${esc(x.n)}</b><span>${x.pts} pts</span><small>${x.w} ganada${x.w===1?'':'s'} de ${x.g} · ${x.h} atinada${x.h===1?'':'s'}</small></li>`).join('')+'</ol>'}
function histHTML(){if(!HIST.length)return '<h3>📜 Últimas partidas</h3><p class="j-fe">Aquí van a salir las partidas que terminen con este grupo.</p>';
  return '<h3>📜 Últimas partidas</h3><ol class="j-hs">'+HIST.slice(0,12).map(x=>{const w=x.w,pl=Array.isArray(x.pl)?x.pl:[[],[]],nm=Array.isArray(x.n)?x.n:['',''];
    return `<li><small class="j-hd">${esc(hDate(x.ts))}${x.fl?' · ⚡ con Relámpago':''}</small><b><span class="${w===0?'w':''}" style="color:${TCOL[0]}">${esc(nm[0])}</span> <em>${+x.sc[0]||0}</em> – <em>${+x.sc[1]||0}</em> <span class="${w===1?'w':''}" style="color:${TCOL[1]}">${esc(nm[1])}</span>${w<0?' · 🤝 empate':''}</b>`+
      (pl[0]&&pl[1]&&(pl[0].length||pl[1].length)?`<small>👥 ${esc(pl[0].join(', ')||'—')} <i>vs</i> ${esc(pl[1].join(', ')||'—')}</small>`:'')+
      (x.mo&&x.mo.t?`<small class="j-hm">${esc(x.mo.ic)} ${esc(x.mo.t)}: ${esc(x.mo.d)}</small>`:'')+'</li>'}).join('')+'</ol>'}
{const fd=fameDraw;fameDraw=function(){fd.apply(this,arguments);try{const f=$('#fame');f.insertAdjacentHTML('afterbegin',tempHTML()+allHTML());f.insertAdjacentHTML('beforeend',histHTML()+
    '<p class="j-grlk"><button type="button" class="l2-b" data-grp="1">👪🎮 Cambiar de grupo o vincular otra pantalla</button></p>')}catch(e){}}}

/* ===== escoger el grupo de esta pantalla (cambiarlo pide el PIN) y vincular otra pantalla ===== */
async function grPin(){const v=prompt('PIN del anfitrión:');if(v==null)return false;const r=await admPost('anfitrion',{pin:String(v).trim()});if(r.ok)return true;toast(r.e==='bloqueado'?'Muchos intentos: espera un rato.':r.e==='red'?'Sin conexión con el servidor: intenta otra vez.':r.e==='sinclave'?'El PIN todavía no está listo.':'PIN incorrecto.');return false}
function grDraw(){const b=$('#grpb');if(b){b.textContent=(GR.cur?grpN(GR.cur):'¿Con quién juegan?')+(NUBE.up?'':' · ☁️✕');b.classList.toggle('none',!GR.cur)}}
function grSet(id){if(!GRPS.some(g=>g.id===id))return;GR.cur=id;LSx.set('j-grp',GR);grView();grDraw();try{if(!$('#tab-fama').hidden)fameDraw()}catch(e){}toast(`Ahora esta pantalla juega con ${grpN(id)}`)}
function grModal(first){let m=$('#grpm');if(!m){m=document.createElement('div');m.id='grpm';m.className='j-grpm';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');document.body.appendChild(m)}
  m.innerHTML=`<div class="j-grpi"><h2>${first?'¿Con quién se juega en esta pantalla?':'Grupo de esta pantalla'}</h2><p>Cada grupo tiene su propia tabla, salón de la fama e historial. Los de un grupo nunca ven los nombres del otro.</p>`+
    `<div class="j-grpo">${GRPS.map(g=>`<button type="button" class="l2-b${GR.cur===g.id?' l2-gd':''}" data-gs="${g.id}">${g.ic} ${g.n}</button>`).join('')}</div>`+
    `<details><summary>🔗 Vincular con otra pantalla (compu, celular o tele)</summary><p>Para que otra pantalla tenga las mismas tablas, escribe allá este código (o aquí el de la otra):</p><p class="j-grc">${esc(GR.m)}</p>`+
    `<form id="grpf"><input id="grpin" placeholder="código-de-la-otra-pantalla" autocomplete="off" spellcheck="false"><button class="l2-b" type="submit">Usar ese código</button></form></details>`+
    `${first?'':'<button type="button" class="l2-b" data-gx="1">Cerrar</button>'}</div>`;m.hidden=false;
  $('#grpf',m).addEventListener('submit',e=>{e.preventDefault();const c=nubeNorm($('#grpin',m).value);if(!nubeValid(c)){toast('Ese código no está completo: son 4 palabras y un número.');return}if(c===GR.m){toast('Ese ya es el código de esta pantalla.');return}
    GR.m=c;LSx.set('j-grp',GR);GRPS.forEach(g=>{try{localStorage.removeItem('j-gc-'+g.id)}catch(e){}});toast('¡Listo! Esta pantalla ya comparte las tablas con la otra.');setTimeout(()=>location.reload(),1200)})}
document.addEventListener('click',async e=>{const s=e.target.closest('[data-gs]'),x=e.target.closest('[data-gx]'),o=e.target.closest('#grpb,[data-grp]');
  if(s){grSet(s.dataset.gs);$('#grpm').hidden=true;return}if(x){$('#grpm').hidden=true;return}
  if(o){if(GR.cur&&!(await grPin()))return;grModal(!GR.cur)}});
/* lo que llega de las otras pantallas */
NUBE.onState=grDraw;
(async()=>{try{for(const g of GRPS){await nubeJoin(g.id,GR.m+'|'+g.id,'d_'+GR.dev,(slot,d)=>{if(!/^d_[a-z0-9]{6,12}$/.test(slot))return;GD[g.id].oth[slot]=d;LSx.set('j-gc-'+g.id,GD[g.id].oth);if(g.id===GR.cur){grView();try{if(!$('#tab-fama').hidden)fameDraw()}catch(e){}}});grSave(g.id,1)}}catch(e){}})();
grView();grDraw();
/* la primera vez se pregunta (en pruebas automáticas se usa Familia) */
if(!GR.cur){if(navigator.webdriver)grSet('fam');else setTimeout(()=>{if(!GR.cur)grModal(true)},1200)}
window.__tempChamp=tempChamp;window.__j.temp=()=>TEMP;window.__j.tempHTML=tempHTML;window.__j.hist=()=>HIST;window.__j.tempRoll=tempRoll;window.__j.GR=GR;window.__j.GD=GD;window.__j.grSet=grSet;window.__j.grView=grView;window.__j.grSave=grSave;window.__j.grGame=grGame;window.__j.grExcl=grExcl;
