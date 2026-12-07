/* ===================== MODO PÚBLICO (plan grande, dic 2026; demo SIN publicar) =====================
   Opción en Ajustes («👀 Modo público», apagada de entrada). Los que entran a «Solo ver»:
   - En cada ronda, al salir la pregunta, votan en su celular qué equipo se la lleva (hasta que se destapa la primera
     respuesta o cae la primera ✕). Si le atinan: +10 fichas. En la tele se ve cuántos votaron por cada equipo.
   - Apuestan antes de la partida como todos (grupo.js; el público puede apostar por cualquiera).
   - Ayudan con los 2 comodines del público (j_cmd2.js): 👉 Señalar (el equipo escoge a uno y les sopla una respuesta) y
     🙋 Comodín del público (todos escriben y al equipo le sale lo más repetido). El reloj se pausa hasta 12 s.
   Canal: {t:'x',k:'pub',...} en los dos sentidos (st = lo que manda la tele; a = lo que manda el celular). */
const PUB_WIN=10,PUB_HELP=12;let PUBN=0;
const pubSpecs=()=>nhPlayers().filter(p=>p.team<0&&p.spec&&!p.local);
function pubTo(L,m){L.forEach(p=>nhTo(p,Object.assign({t:'x',k:'pub'},m),1))}
/* --- votos de quién se lleva la ronda --- */
function pubVoteOpen(){if(!pubOn()||!R||R.sd||R.pv)return;R.pv={id:++PUBN,v:{},open:1};pubTo(pubSpecs(),{st:'vote',id:R.pv.id,tn:[NAMES[0],NAMES[1]],q:R.q.q});pubDraw()}
function pubVoteClose(){if(R&&R.pv&&R.pv.open){R.pv.open=0;pubTo(pubSpecs(),{st:'vclose',id:R.pv.id});pubDraw()}}
function pubDraw(){let c=$('#pubchip');if(!c){c=document.createElement('span');c.id='pubchip';c.className='ev-chip pub-chip';const m=$('#mult');if(m)m.before(c);else return}
  const V=R&&R.pv?Object.values(R.pv.v):[],n=[0,1].map(t=>V.filter(x=>x===t).length);c.hidden=!(pubOn()&&R&&R.pv);
  c.textContent=c.hidden?'':`👀 El público: ${NAMES[0]} ${n[0]} · ${NAMES[1]} ${n[1]}${R.pv.open?'':' 🔒'}`}
{const q0=qReveal;qReveal=function(){const r=q0.apply(this,arguments);try{pubVoteOpen()}catch(e){}return r}}
{const r0=reveal;reveal=function(i,quiet){if(!quiet)try{pubVoteClose()}catch(e){}return r0.apply(this,arguments)}}
{const s0=strike;strike=function(){try{pubVoteClose()}catch(e){}return s0.apply(this,arguments)}}
{const a0=award;award=function(t,why,aid){const pv=R&&R.phase!=='done'?R.pv:null;const r=a0.apply(this,arguments);
  try{if(pv&&!pv.paid){pv.paid=1;pv.open=0;Object.entries(pv.v).forEach(([u,v])=>{const p=NH.P.get(u);if(p)pubTo([p],{st:'res',id:pv.id,win:v===t?1:0,c:v===t?PUB_WIN:0,tn:NAMES[t]})});pubDraw()}}catch(e){}return r}}
{const s0=startRound;startRound=function(){const r=s0.apply(this,arguments);try{pubDraw()}catch(e){}return r}}
/* --- la ayuda del público --- */
function pubHelp(t,kind,to,who){if(!R)return;const sp=pubSpecs();let L=kind==='sn'?sp.filter(p=>p.uid===to):sp;if(kind==='sn'&&!L.length)L=[sp[Math.floor(Math.random()*sp.length)]];
  const id=++PUBN,end=performance.now()+PUB_HELP*1000;R.ph={id,t,kind,ans:{},uids:L.map(p=>p.uid),end};ckPause();$('#clk').classList.add('paused');
  if(ASK)ASK.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'askpause',a:ASK.id},1)});
  pubTo(L,{st:'help',id,kind,q:R.q.q,tn:NAMES[t],by:who||'',sec:PUB_HELP,end});
  nhInfo(kind==='sn'?`👉 ${L[0].name} les ayuda`:'🙋 El público está pensando','El reloj está en pausa');toast(kind==='sn'?`👉 Le preguntan a ${L[0].name}`:`🙋 Le preguntan al público (${L.length})`);
  T(PUB_HELP*1000,()=>pubHelpEnd(id))}
const pubClean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
/* para juntar las que dicen lo mismo: sin acentos, sin artículos y en singular («Los tamales» = «tamal») */
const PUBSW=new Set('el la los las un una unos unas de del al y'.split(' '));
const pubKey=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ ]/g,' ').split(/\s+/).filter(w=>w&&!PUBSW.has(w)).map(w=>w.length>4&&/[^aeiou]es$/.test(w)?w.slice(0,-2):w.length>3&&/s$/.test(w)?w.slice(0,-1):w).join(' ');
function pubHelpEnd(id){const H=R&&R.ph;if(!H||H.id!==id)return;R.ph=null;$('#clk').classList.remove('paused');
  const A=Object.entries(H.ans).filter(([u,x])=>x);let txt;
  if(H.kind==='sn'){const p=NH.P.get(H.uids[0]),nm=p?p.name:'Tu ayudante';txt=A.length?`👉 ${nm} dice: «${A[0][1]}»`:`👉 ${nm} no alcanzó a contestar`}
  else{const C={};A.forEach(([u,x])=>{const k=pubKey(x);if(!k)return;(C[k]=C[k]||{t:x,n:0}).n++});const top=Object.values(C).sort((a,b)=>b.n-a.n).slice(0,3);
    txt=top.length?'🙋 El público dice: '+top.map(x=>`«${x.t}»${x.n>1?' ('+x.n+')':''}`).join(' · '):'🙋 El público no alcanzó a contestar'}
  R.phTxt=txt;pubTo(H.uids.map(u=>NH.P.get(u)).filter(Boolean),{st:'hend',id});
  cinta(H.kind==='sn'?'👉 ¡TE SEÑALARON!':'🙋 ¡EL PÚBLICO DICE!',txt.replace(/^\S+\s/,''),H.t?'c-gold':'c-teal',false);
  if(ASK&&ASK.open){ASK.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'hint',a:ASK.id,text:txt},1)});ckResume();const end=CK.nx+(CK.left-1)*1000;ASK.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'askresume',a:ASK.id,sec:CK.left,end},1)})}}
/* --- lo que mandan los celulares del público --- */
XH.pub=(pl,m)=>{if(!pubOn())return;
  if(m.a==='vote'){const v=m.v|0;if(!R||!R.pv||R.pv.id!==m.id||!R.pv.open||!(v===0||v===1)||!(pl.team<0&&pl.spec))return;R.pv.v[pl.uid]=v;pubDraw();pubTo([pl],{st:'voted',id:m.id,v});return}
  if(m.a==='help'){const H=R&&R.ph;if(!H||H.id!==m.id||!H.uids.includes(pl.uid)||H.ans[pl.uid])return;H.ans[pl.uid]=pubClean(m.txt);
    if(H.uids.every(u=>H.ans[u]))T(600,()=>pubHelpEnd(H.id))}};
/* si un celular del público se reconecta a media votación, que le vuelva a salir */
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);try{if(pubOn()&&p&&p.spec&&R&&R.pv&&R.pv.open&&!(p.uid in R.pv.v))later(500,()=>pubTo([p],{st:'vote',id:R.pv.id,tn:[NAMES[0],NAMES[1]],q:R.q.q}))}catch(e){}}}
window.__j.pub={pubSpecs,get pv(){return R&&R.pv},get ph(){return R&&R.ph},get txt(){return R&&R.phTxt}};
