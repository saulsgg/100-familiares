/* ===================== RESPUESTAS ESCRITAS EN EL CELULAR ===================== */
let ASK=null,ASKN=0;
/* quien juega desde esta misma pantalla también contesta aunque todavía no haya otros celulares (por ejemplo, probando solo) */
const teamPhones=t=>{const net=nhReady();return nhPlayers().filter(p=>p.team===t&&(net||p.local))};
/* orden en que contesta cada quien del equipo: empieza el que ganó el botón */
function orderFor(t,first){const L=teamPhones(t).map(p=>p.uid);if(first&&L.includes(first)){L.splice(L.indexOf(first),1);L.unshift(first)}return L}
function ckPause(){clearInterval(CK.id);CK.run=false}
function clearGrace(){if(R&&R.grace){clearTimeout(R.grace);R.grace=0;$('#say').classList.remove('grace');return true}return false}
/* le toca a alguien: el reloj corre y a su celular le sale el recuadro */
function turnStart(again){if(!R||(R.phase!=='play'&&R.phase!=='steal')||CK.run||R.grace||ASK)return;
  const steal=R.phase==='steal',t=steal?1-R.ctl:R.ctl;ckStart();
  if(openAsk(t,steal,again))note(ASK.uids.length===1&&ASK.uids[0]==='me'?`${ASK.name} contesta aquí en esta pantalla. Si lo dicen en voz alta, también pueden tocar la ficha o ✕ Error.`:steal?`${losN(t,1)} escriben en su celular. También pueden tocar la ficha o “Falló el robo”.`:`Contesta${ASK.uids.length>1?'n '+losN(t):' '+ASK.name} en su celular. Si lo dicen en voz alta, también pueden tocar la ficha o ✕ Error.`)}
function openAsk(t,steal,again){let ps=teamPhones(t);if(!ps.length)return null;let tg;
  /* a quien silenciaron no le toca esta vez */
  if(R.silenced&&ps.length>1)ps=ps.filter(p=>p.uid!==R.silenced);
  const all=CFG.ans==='equipo';
  if(all)tg=ps;
  else if(steal){if(!R.thief||!ps.some(p=>p.uid===R.thief))R.thief=ps[G.ri%ps.length].uid;tg=[NH.P.get(R.thief)]}
  else{/* la fila de turnos es siempre la del equipo completo; si le tocaba al silenciado, pasa al siguiente y después sigue la fila normal */
    const full=teamPhones(t),o=(R.order||[]).filter(u=>full.some(p=>p.uid===u));full.forEach(p=>{if(!o.includes(p.uid))o.push(p.uid)});R.order=o;
    if(o[R.ai%o.length]===R.silenced&&o.length>1)R.ai++;tg=[NH.P.get(o[R.ai%o.length])]}
  ASK={id:++ASKN,uids:tg.map(p=>p.uid),t,steal,open:true,name:all?NAMES[t]:tg[0].name,writer:tg.length===1?tg[0].uid:null};
  const m={t:'ask',a:ASK.id,q:R.q.q,hint:hintTxt(),sec:CK.tot,end:CK.run&&CK.nx?CK.nx+(CK.left-1)*1000:performance.now()+CK.tot*1000,steal:!!steal,all,team:t,again:!!again};tg.forEach(p=>nhTo(p,m,1));
  nhInfo(steal?`¡Roban ${losN(t)}!`:all?`Contestan ${losN(t)}`:`Contesta ${tg[0].name}`,steal?(all?'Tienen una sola oportunidad':`Escribe ${tg[0].name}: tienen una sola oportunidad`):scoreLine());
  showSay(t,all?`${losN(t,1)}`:tg[0].name,all?'están pensando':'está escribiendo',all?AV[t]:pAv(tg[0]),all?null:tg[0]);return ASK}
const pAu=p=>p&&p.eq?p.eq.a:-1,pTit=p=>p&&p.eq&&p.eq.t?lgTitle(p.eq.t):'';
/* el animalito de cada jugador (si no escogió, el de su equipo) */
function pAv(p){return p&&p.av&&AVM[p.av]?p.av:AV[p&&p.team>=0?p.team:0]||AV[0]}
function closeAsk(why){if(!ASK)return false;const A=ASK;ASK=null;A.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'close',a:A.id,why:why||''},1)});return true}
function tellAsk(A,m){A.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'judged',a:A.id,...m},1)})}
/* el recuadro de la pantalla grande: quién contesta y lo que escribió */
var SAYAV='',SAYAU=-1,SAYWR='',SAYBU='',SAYTI='';
/* el título del jugador junto a su nombre (con su efecto) */
function sayTi(t){const e=$('#sayti');if(!e)return;const n=t?lgTitle(t):'';e.hidden=!n;titSet(e,n?t:'',n?'«'+n+'»':'',1);e.className='j-sayti'+(n?titCls(t):'')}
/* clase de la burbuja de chat (bu_x → bu-x) para el globo de «está escribiendo» */
const buCls=b=>typeof b==='string'&&/^bu_[a-z]+$/.test(b)?' shop-bu bu-'+b.slice(3):'';
function showSay(t,name,st,av,p){const s=$('#say');s.style.setProperty('--tc',TCOL[t]);s.className='j-say typing';SAYAV=av||AV[t];SAYAU=pAu(p);SAYWR=p&&p.eq?p.eq.w:'';SAYBU=p&&p.eq?p.eq.bu||'':'';$('#saytb').className='j-typb'+buCls(SAYBU);SAYTI=p&&p.eq&&p.eq.t||'';sayTi(SAYTI);
  $('#sayav').innerHTML=avSVG(SAYAV);$('#sayav').className='j-sayav'+auraCls(SAYAU);if(SAYWR)s.classList.add('w-'+SAYWR);$('#sayn').textContent=name;$('#sayst').textContent=st;
  $('#sayq').textContent=R.q.q;$('#saytx').innerHTML='';SAYW='';SAYT='';s.hidden=false;$('#qp').classList.add('saying');
  if(!RM())s.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.3,1.4,.5,1)'})}
function sayState(cls,st){const s=$('#say');s.classList.remove('typing','hit','miss','dup','time','grace');s.classList.add(cls);$('#sayst').textContent=st;
  if(!RM())$('#sayst').animate([{transform:'scale(1.5)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.6,.5,1)'})}
function hideSay(){const s=$('#say');if(s.hidden)return;s.hidden=true;s.className='j-say';$('#qp').classList.remove('saying')}
let SAYW='';
/* mientras escribe solo se ven los cuadritos vacíos, como en el tablero */
function sayTyping(w){const k=w.join(' ');if(k===SAYW)return;SAYW=k;$('#saytx').innerHTML=w.length?w.map(n=>`<span class="l2-w">${'<span class="l2-c bl"><i></i></span>'.repeat(n)}</span>`).join(''):''}
function onAskMsg(pl,m){if(!ASK||!ASK.open||m.a!==ASK.id||!ASK.uids.includes(pl.uid)||!R)return;
  if(!ASK.writer){ASK.writer=pl.uid;ASK.name=pl.name;ASK.uids.forEach(u=>{if(u!==pl.uid){const p=NH.P.get(u);if(p)nhTo(p,{t:'lock',a:ASK.id,by:pl.name},1)}})}
  else if(ASK.writer!==pl.uid)return;
  if(m.t==='typing'){const w=(Array.isArray(m.w)?m.w:[]).slice(0,8).map(n=>Math.max(1,Math.min(16,n|0)));sayTyping(w);if(ASK.uids.length>1)$('#sayn').textContent=pl.name;return}
  if(m.t!=='answer')return;if(!silCheck(pl,m))return;if(R.chat)chatEnd(false);const text=String(m.text||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);if(!text)return;
  const A=ASK;A.open=false;A.text=text;A.by=pl.name;SAYT=text;ckPause();ckDraw('idle');
  A.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'asked',a:A.id,by:pl.name,text},1)});
  const s=$('#say');s.classList.remove('typing');$('#sayn').textContent=pl.name;$('#sayst').textContent='contestó:';
  const end=sayWrite($('#saytx'),text,SAYWR);T(end+750,()=>judge(A))}
/* sin estilo de letras: el tablero que gira; con estilo: su propia entrada (WRIN en logros.js) */
function sayWrite(box,text,w){box.removeAttribute('data-win');if(!w||!WRIN[w]||RM()||wrLite())return flapText(box,text);box.innerHTML=cellsHTML(text);return wrIn(box,w,flapSnd)||flapText(box,text)}
function judge(A,force){if((ASK!==A&&!force)||!R)return;ASK=null;const r=force||matchAns(A.text);
  if(r.kind==='miss'&&!A.arb){const ni=mNear(A.text);if(ni>=0){arbStart(A,ni);return}}
  if(A.cara){caraJudge(A,r);return}
  if(r.kind==='hit'){sayState('hit','¡SÍ ESTÁ!');ckDraw('ok');tellAsk(A,{res:'hit',ans:R.q.a[r.i][0],pts:R.q.a[r.i][1],by:A.by});if(!A.steal)R.ai++;T(450,()=>{R.by={uid:A.writer||A.uids[0],name:A.by,left:CK.left};if(!A.steal)R.lastHit={i:r.i,at:Date.now(),txt:`${A.by||''}: «${A.text||''}» → ${R.q.a[r.i][0]}`};reveal(r.i)});return}
  if(r.kind==='dup'){sayState('dup','¡ESA YA SALIÓ!');tellAsk(A,{res:'dup',ans:R.q.a[r.i][0],by:A.by});sfr('peg',.7);shakeEl(tile(r.i),8);note('Esa ya estaba en el tablero: cuenta como error.');T(1700,()=>{if(!R||(R.phase!=='play'&&R.phase!=='steal'))return;if(!A.steal)R.ai++;strike()});return}
  /* no está: unos segundos para que la pantalla diga si sí contaba */
  sayState('miss','NO ESTÁ EN EL TABLERO');tellAsk(A,{res:'miss',by:A.by});try{stMiss(A)}catch(e){}$('#say').classList.add('grace');
  note('¿Sí contaba? Toquen la ficha correcta antes de que se acabe la barrita.');
  if(!RM())$('#saybar i').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:3200,easing:'linear'});
  R.grace=T(3200,()=>{if(!R)return;R.grace=0;$('#say').classList.remove('grace');if(!A.steal)R.ai++;strike()})}
/* se acabó el tiempo y no mandaron nada */
function onTimeUp(){if(!ASK||!R)return;const A=ASK;ASK=null;tellAsk(A,{res:'time'});sayState('time','¡SE ACABÓ EL TIEMPO!');if(!A.steal)R.ai++;T(1500,strike)}
NH.on.msg=onAskMsg;
NH.on.hello=p=>{if(ASK&&ASK.open&&R&&ASK.uids.includes(p.uid)){nhTo(p,{t:'ask',a:ASK.id,q:R.q.q,hint:hintTxt(),sec:Math.max(2,CK.left),end:CK.run&&CK.nx?CK.nx+(CK.left-1)*1000:undefined,steal:ASK.steal,all:ASK.uids.length>1,team:ASK.t},1);if(ASK.writer&&ASK.writer!==p.uid)nhTo(p,{t:'lock',a:ASK.id,by:ASK.name},1)}};
window.__ja=()=>({ask:ASK&&{id:ASK.id,uids:ASK.uids,open:ASK.open,steal:ASK.steal},ai:R&&R.ai,order:R&&R.order,ck:CK.run,grace:R&&R.grace,phase:R&&R.phase,x:R&&R.x});

/* ===================== ÁRBITRO: cuando lo que escribieron "casi" es una respuesta =====================
   Solo decide el admin (dic 2026, lo pidió el dueño): desde su celular (con la llave de anfitrión) o aquí en la pantalla.
   Los jugadores ya no votan y nada se decide solo: el reloj se queda en pausa hasta que el admin diga. */
function arbTo(p){const a=R&&R.arb;if(!a||!p||p.local||!p.adm)return;nhTo(p,{t:'arb',id:a.id,txt:a.A.text,ans:R.q.a[a.i][0],adm:true},1)}
function arbStart(A,i){A.arb=1;const id=Date.now().toString(36),ans=R.q.a[i][0];R.arb={id,A,i};ckPause();
  sayState('grace','🧑‍⚖️ ¿CUENTA?');sfr('peg',.5);
  let d=$('#arbm');if(!d){d=document.createElement('div');d.id='arbm';d.className='j-arbm';d.setAttribute('role','dialog');document.body.appendChild(d)}
  d.innerHTML=`<b>🧑‍⚖️ ¿Cuenta?</b><p>«${esc(A.text)}» como <em>«${esc(ans)}»</em></p><small id="arbmv">Decide el admin: en su celular o aquí en la pantalla</small><div><button type="button" class="l2-b l2-gd" data-arb="1">✅ Sí cuenta</button><button type="button" class="l2-b" data-arb="0">❌ No cuenta</button></div>`;d.hidden=false;arbPlace(d);
  NH.P.forEach(arbTo)}
/* v97: antes la ventana iba en medio de la pantalla y tapaba fichas del tablero (quien maneja la pantalla ya no podía destapar
   esas con el mouse). Ahora va en lo que queda libre debajo del tablero; si ahí no cabe, arriba del tablero (sobre la pregunta). */
function arbPlace(d){if(!d)return;clearTimeout(d._pt);if(d.hidden)return;const m=$('#marq');d.classList.add('dock');if(!m)return;
  const H=innerHeight,b=m.getBoundingClientRect(),h=d.offsetHeight,lo=H-b.bottom;
  d.style.top=Math.round(lo>=h+8?b.bottom+(lo-h)/2:b.top>=h+8?b.top-h-6:Math.max(4,H-h-4))+'px';
  /* mientras esté abierta se vuelve a acomodar (el juego se reacomoda al cambiar de tamaño un poco después) */
  d._pt=setTimeout(()=>arbPlace(d),500)}
addEventListener('resize',()=>arbPlace($('#arbm')));
/* la pantalla ya decidió (destapó una ficha o marcó ✕) o empezó otra ronda: se cancela sin juzgar otra vez.
   adv: lo que contestó ya se usó, así que le toca al siguiente (igual que cuando se juzga normal) */
function arbCancel(adv){const a=R&&R.arb;if(!a)return;R.arb=null;const d=$('#arbm');if(d)d.hidden=true;
  NH.P.forEach(p=>{if(!p.local)nhTo(p,{t:'arbx',id:a.id},1)});if(adv&&!a.A.steal)R.ai++}
{const s0=startRound;startRound=function(){try{arbCancel(false)}catch(e){}const d=$('#arbm');if(d)d.hidden=true;return s0.apply(this,arguments)}}
function arbEnd(ok){const a=R&&R.arb;if(!a)return;R.arb=null;ok=!!ok;
  const d=$('#arbm');if(d)d.hidden=true;NH.P.forEach(p=>{if(!p.local)nhTo(p,{t:'arbx',id:a.id},1)});
  note(ok?'🧑‍⚖️ El admin dijo que sí cuenta.':'🧑‍⚖️ El admin dijo que no cuenta.');
  judge(a.A,ok?{kind:'hit',i:a.i}:{kind:'miss'})}
/* solo vale lo que manda el celular del admin (aunque haya sido él quien contestó) */
NH.on.arbv=(pl,m)=>{const a=R&&R.arb;if(!a||!m||m.id!==a.id||!pl.adm)return;arbEnd(!!m.v)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-arb]');if(b&&R&&R.arb)arbEnd(b.dataset.arb==='1')});
