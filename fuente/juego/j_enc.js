/* ===================== MODO ENCUESTA: "100 familiares dijeron" de verdad =====================
   Mientras esperan en la sala, a cada celular le llega una pregunta de encuesta. Las respuestas se guardan
   en el grupo (y viajan cifradas entre tus pantallas). Cuando una pregunta junta suficientes respuestas,
   el admin la revisa (puede quitar las de broma) y la aprueba: desde ahí sale en el juego con los puntos
   reales de lo que contestó tu familia o tus amigos. Nadie ve quién contestó qué. */
const ENCQ=['Menciona algo que llevas a la playa','Algo que haces antes de dormir','Un platillo que te recuerda a tu casa','Algo que siempre se te olvida','Un lugar al que te gustaría viajar',
  'Algo que compras cada semana','Algo que te da flojera hacer','Una canción que todos se saben','Algo que haces cuando estás aburrido','Algo que no puede faltar en tu refri',
  'Algo que te pone de buen humor','Una película que has visto muchas veces','Algo que haces el domingo','Un antojo de medianoche','Algo que te da miedo',
  'Algo que haces apenas llegas a tu casa','Un regalo que te gustaría recibir','Una app que usas todos los días','Algo que haces cuando llueve','Un deporte que te gusta ver',
  'Algo que dices cuando te enojas (sin groserías)','Algo que cuidas mucho','Una comida que no te gusta','Algo que haces en vacaciones','Un superpoder que te gustaría tener',
  'Algo que se te antoja cuando hace calor','Algo que nunca le prestarías a nadie','Un animal que te gustaría tener','Algo que haces para relajarte','Una bebida que tomas seguido',
  'Algo que haces en una reunión familiar','Algo que te hace reír','Un trabajo que no harías nunca','Algo que pides en una taquería','Algo que compras en el Oxxo',
  'Una caricatura que veías de niño','Algo que te da vergüenza','Un juego de mesa que te gusta','Algo que te hace enojar en el tráfico','Algo que llevas siempre contigo'];
const ENCMIN=6;
function encOwn(){const id=GR.cur;if(!id)return null;const o=GD[id].own;if(!o.enc||typeof o.enc!=='object')o.enc={};if(!o.cq||typeof o.cq!=='object')o.cq={};if(!o.encx||!Array.isArray(o.encx))o.encx=[];return o}
/* lo de todas las pantallas del grupo: respuestas {pregunta:{uid:respuesta}}, aprobadas y descartadas */
function encAll(){const id=GR.cur;if(!id)return{E:{},CQ:{},X:new Set()};const L=[GD[id].own].concat(Object.values(GD[id].oth||{})),E={},CQ={},X=new Set();
  L.forEach(o=>{const e=o&&o.enc&&typeof o.enc==='object'?o.enc:{};for(const k in e){if(!ENCQ[k])continue;const d=E[k]||(E[k]={});for(const u in e[k])if(typeof e[k][u]==='string')d[u]=e[k][u]}
    const c=o&&o.cq&&typeof o.cq==='object'?o.cq:{};for(const k in c)if(c[k]&&Array.isArray(c[k].a))CQ[k]=c[k];(o&&Array.isArray(o.encx)?o.encx:[]).forEach(x=>X.add(String(x)))});return{E,CQ,X}}
/* respuesta con sentido: letras, sin groserías, no un tecleo al azar */
function encOk(a){const v=nmCheck(String(a||'').replace(/[¿?¡!,]/g,' ').slice(0,30));if(v[0])return'';const s=v[1],w=nmNorm(s).replace(/[^a-z]/g,'');
  if(w.length<2||!/[aeiou]/.test(w)||/(.)\1\1/.test(w)||/[^aeiou]{5,}/.test(w))return'';return s}
/* juntar las que dicen lo mismo con otras palabras */
function encClust(ans){const C=[];ans.forEach(a=>{const g=mSig(a);let c=C.find(c=>c.L.some(x=>mCover(g,x)>0||mCover(mSig(x),a)>0));if(!c){c={L:[],n:0};C.push(c)}c.L.push(a);c.n++});
  C.forEach(c=>{const f={};c.L.forEach(x=>{const k=nmNorm(x);f[k]=(f[k]||0)+1});const top=Object.keys(f).sort((a,b)=>f[b]-f[a])[0];c.t=c.L.find(x=>nmNorm(x)===top);c.al=[...new Set(c.L.map(x=>nmNorm(x)))].filter(x=>x!==nmNorm(c.t)).slice(0,6)});
  return C.sort((a,b)=>b.n-a.n)}
/* mandar una pregunta de encuesta a quien está esperando en la sala */
const ENCS={};
function encTick(){if(R){for(const u in ENCS)ENCS[u].w=null;return}if(!GR.cur||!NH.net)return;const{E,CQ,X}=encAll();
  NH.P.forEach(p=>{if(p.local||p.adm||!(p.team===0||p.team===1))return;const s=ENCS[p.uid]||(ENCS[p.uid]={n:0,at:0,w:null});if(s.n>=3||s.w||Date.now()-s.at<25000)return;
    const k=ENCQ.map((q,i)=>i).filter(i=>!CQ[i]&&!X.has(String(i))&&!(E[i]&&E[i][p.uid]));if(!k.length)return;const i=k[Math.floor(Math.random()*k.length)];
    s.w=i;s.at=Date.now();nhTo(p,{t:'enc',id:i,q:ENCQ[i]},1)})}
setInterval(encTick,6000);
NH.on.encr=(pl,m)=>{const s=ENCS[pl.uid];if(!s||s.w!==m.id)return;s.w=null;s.at=Date.now();if(m.skip)return;s.n++;const a=encOk(m.a);if(!a)return;const o=encOwn();if(!o)return;
  const d=o.enc[m.id]||(o.enc[m.id]={});d[pl.uid]=a;grSave(GR.cur,1)};
/* en el salón de la fama: las encuestas que ya juntaron suficientes respuestas */
function encHTML(){const{E,CQ,X}=encAll();const L=Object.keys(E).filter(k=>!CQ[k]&&!X.has(k)&&Object.keys(E[k]).length>=ENCMIN);const n=Object.keys(CQ).length;
  let h=`<h3>📋 Encuestas de este grupo</h3><p class="j-qc">Mientras esperan en la sala, a cada quien le llegan preguntas de encuesta. Con ${ENCMIN} o más respuestas, el admin la revisa y entra al juego con los puntos reales. ${n?`Ya hay <b>${n}</b> pregunta${n===1?'':'s'} de encuesta en el juego.`:''}</p>`;
  if(!L.length)return h+'<p class="j-fe">Todavía ninguna encuesta junta suficientes respuestas.</p>';
  return h+L.map(k=>{const A=Object.values(E[k]),C=encClust(A);return `<div class="j-enc" data-ek="${k}"><b>${esc(ENCQ[k])}</b><small>${A.length} respuestas</small><ul>${C.slice(0,8).map((c,i)=>`<li><label><input type="checkbox" data-ei="${i}" ${c.n>=2||i<5?'checked':''}> ${esc(c.t)} <i>(${c.n})</i></label></li>`).join('')}</ul>`+
    `<div><button type="button" class="l2-b l2-gd" data-eok="${k}">✅ Usar en el juego</button><button type="button" class="l2-b" data-ex="${k}">🗑 Descartar</button></div></div>`}).join('')}
{const fd=fameDraw;fameDraw=function(){fd.apply(this,arguments);try{$('#fame').insertAdjacentHTML('beforeend',encHTML())}catch(e){}}}
document.addEventListener('click',async e=>{const ok=e.target.closest('[data-eok]'),x=e.target.closest('[data-ex]');if(!ok&&!x)return;if(!(await grPin()))return;const o=encOwn();if(!o)return;
  if(x){o.encx.push(x.dataset.ex);grSave(GR.cur,1);fameDraw();toast('Encuesta descartada.');return}
  const k=ok.dataset.eok,box=ok.closest('.j-enc'),{E}=encAll(),A=Object.values(E[k]||{}),C=encClust(A),sel=[...box.querySelectorAll('[data-ei]')].filter(c=>c.checked).map(c=>C[+c.dataset.ei]).filter(Boolean).slice(0,8);
  if(sel.length<3){toast('Escoge por lo menos 3 respuestas.');return}const tot=sel.reduce((s,c)=>s+c.n,0);
  let a=sel.map(c=>[c.t,Math.max(1,Math.round(100*c.n/A.length)),c.al]);a.sort((p,q)=>q[1]-p[1]);
  o.cq[k]={q:ENCQ[k],a,ts:Date.now(),n:A.length};grSave(GR.cur,1);encLoad();fameDraw();toast(`¡Listo! «${ENCQ[k]}» ya sale en el juego (${tot} de ${A.length} respuestas).`)});
/* las aprobadas entran al banco de preguntas (solo salen con su grupo) */
function encLoad(){const{CQ}=encAll();for(const k in CQ){const c=CQ[k],q='📋 '+c.q;if(DB.r.some(x=>x.q===q))continue;DB.r.push({q,a:c.a.map(x=>[String(x[0]),+x[1]||1,Array.isArray(x[2])?x[2]:[]]),g:GR.cur,c:'enc'})}}
{const gv=grView;grView=function(){gv.apply(this,arguments);try{encLoad()}catch(e){}}}
encLoad();
window.__j.enc={encAll,encClust,encOk,encTick,ENCS,ENCQ};
