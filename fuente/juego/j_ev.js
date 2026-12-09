/* ===================== EVENTOS EN LA TELE (plan grande, dic 2026) =====================
   Datos y decoración en eventos.js (compartido). Aquí: escoger partida Normal o Especial (preguntas del evento,
   «ev» en preguntas.json), poner la decoración y avisarle a los celulares si la partida fue Especial (gend.ev). */
function evHasQ(id){return DB.r.some(q=>q.ev===id)}
function evEsp(){const e=evNow();return e&&e.big&&CFG.ev===e.id&&evHasQ(e.id)?e.id:''}
function evRow(){const e=evNow(),row=$('#evrow');if(!row)return;const on=!!(e&&e.big&&evHasQ(e.id));row.hidden=!on;document.body.classList.toggle('ev-esp',!!evEsp());
  const c=$('#evchip');if(c){c.hidden=!evEsp();if(e)c.textContent=e.e+' '+e.esp}
  if(!on)return;
  $('#evrowt').textContent=e.e+' ¿Qué partida juegan?';const bs=$$('#evrow button');bs[1].textContent=e.e+' '+e.esp;
  bs.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.ev?e.id:'')===evEsp())))}
function evTvInit(){document.body.classList.add('ev-tv');const e=evNow();
  if(e&&e.big&&evHasQ(e.id)){const k=evKey(e);if(CFG.evk!==k){CFG.evk=k;CFG.ev=e.id;saveCfg()}}
  try{evDecoApply(['#qp','#tm0','#tm1','#lobby .j-lin'])}catch(er){}evRow()}
$('#evrow').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const e=evNow();if(!e)return;CFG.ev=b.dataset.ev?e.id:'';saveCfg();evRow();try{play(SY.pick)}catch(er){}});
/* a los celulares: la partida fue Especial (cuenta para las misiones del evento) */
{const p0=pe;pe=function(p,e,v,x){if(e==='gend'&&v&&typeof v==='object'){const es=evEsp();if(es)v.ev=es}return p0.apply(this,arguments)}}
setTimeout(evTvInit,0);
/* a medianoche (o si la tele se queda prendida) revisa si empezó o terminó un evento */
setInterval(()=>{const e=evNow();if((e&&e.id)!==(EVON&&EVON.id))evTvInit()},60000);
/* ===================== DIARIO EN LA TELE: pregunta del día, llave del grupo y cumpleaños ===================== */
/* las preguntas del día también son de encuesta (números 1000+: así no chocan con las de siempre) */
QDQ.forEach((q,j)=>{ENCQ[1000+j]=q});EVS.forEach((e,ei)=>(e.qdq||[]).forEach((q,j)=>{ENCQ[1000+QDQ.length+ei*100+j]=q}));
/* llave del grupo para que el celular vea lo que contestó su grupo (no se puede sacar el código del grupo de ella) */
async function evGrk(id){const s='grp|'+GR.m+'|'+id;try{if(crypto&&crypto.subtle){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(h)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('')}}catch(e){}
  let a=0x811c9dc5,b=0x9747b28c;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=Math.imul(b^c,2246822507)>>>0}return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0')+((a^b)>>>0).toString(16).padStart(8,'0')}
function evXSeen(p){if(!p||p.local||!p.x)return;const id=GR.cur;
  if(id&&!p.grkS){p.grkS=1;evGrk(id).then(g=>{try{nhTo(p,{t:'x',k:'grk',g,gi:id},1)}catch(e){}})}
  /* lo que contestó en la pregunta del día entra a las encuestas del grupo */
  const q=p.x.qd;if(id&&Array.isArray(q)&&ENCQ[1000+(q[0]|0)]){const o=encOwn(),a=encOk(q[1]);if(o&&a){const k=1000+(q[0]|0),d=o.enc[k]||(o.enc[k]={});if(d[p.uid]!==a){d[p.uid]=a;grSave(id,1)}}}}
/* cumpleaños: marco en su tarjeta de la sala y las mañanitas (una vez al día por jugador) */
const EVBD={};
function evBday(){const L=nhPlayers().filter(p=>p.x&&p.x.bd);$$('#lteams li[data-uid]').forEach(li=>li.classList.toggle('ev-bd',L.some(p=>p.uid===li.dataset.uid)));
  if($('#lobby').hidden||R&&R.phase!=='end')return;const d=new Date().toDateString(),sung=LSx.get('j-bdsung',{});
  const p=L.find(x=>sung[x.uid]!==d&&!EVBD[x.uid]);if(!p)return;EVBD[p.uid]=1;sung[p.uid]=d;LSx.set('j-bdsung',sung);
  toast(`🎂 ¡Hoy cumple ${p.name}! ¡Las mañanitas!`);try{MUS.duck(40000)}catch(e){}
  try{const a=new Audio('sounds/musica/mananitas.mp3');a.volume=Math.min(1,.8*volG('m'));a.play().catch(()=>{})}catch(e){}
  if(!fxLite()){try{const li=$(`#lteams li[data-uid="${p.uid}"]`);if(li)spk(li,30,['#ffd23f','#ff2d8a','#1fd1c1','#fff'])}catch(e){}}}
{const h0=NH.on.hello;NH.on.hello=p=>{if(h0)h0(p);try{evXSeen(p)}catch(e){}}}
{const p0=NH.on.players;NH.on.players=isNew=>{p0(isNew);try{NH.P.forEach(evXSeen);evBday()}catch(e){}}}
window.__j.ev={evEsp,evRow,evTvInit,evGrk,evBday,DB,evQOk,peGameEnd:(...a)=>peGameEnd(...a)};
/* ===================== IMAGEN PARA PRESUMIR (plan grande, dic 2026) =====================
   Al terminar, a cada celular le llega lo necesario para que arme su imagen con su mejor momento (diario.js). */
{const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{const d=(typeof SHW!=='undefined'&&SHW.fin)||finData(),ev=evNow();
  const cut=o=>({uid:o.uid,n:o.n,av:o.av,au:o.au,tm:o.tm,r:o.r,pts:o.pts,why:o.why,k:o.k,ms:o.ms,by:o.by,txt:o.txt,q:o.q,m:o.m,flip:o.flip,ans:o.ans?String(o.ans).slice(0,40):undefined});
  const msg={t:'x',k:'fin',w:d.w,sc:d.sc,names:d.names,pod:(d.pod||[]).map(cut),hl:(d.hl||[]).map(cut),ev:ev&&ev.deco?ev.e+' '+ev.n:'',esp:evEsp()?1:0};
  NH.P.forEach(p=>{if(!p.local&&p.team>=0)try{nhTo(p,msg,1)}catch(e){}});
  /* los de «Solo ver» (sin equipo) también pudieron apostar: les llega solo lo que hace falta para cobrar (grupo.js) */
  const bm={t:'x',k:'betfin',w:d.w,pod:(d.pod||[]).map(o=>({uid:o.uid,r:o.r}))};
  NH.P.forEach(p=>{if(!p.local&&!(p.team>=0))try{nhTo(p,bm,1)}catch(e){}})}catch(e){}return r}}
