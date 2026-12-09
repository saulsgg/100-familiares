/* ===================== MODO CELULARES: el juego se ve en cada celular ===================== */
var CEL=!!LSx.get('j-cel',false),ME=LSx.get('j-me',null),SAYT='',MYA=0,LASTV='';
/* esta pantalla también puede jugar, con su propio botón */
function meSync(){const ok=ME&&ME.name&&(ME.team===0||ME.team===1);
  if(ok){let p=NH.P.get('me');if(!p){p={uid:'me',local:true,rtts:[],ping:0,kind:'',dc:null,pc:null};NH.P.set('me',p)}p.name=String(ME.name).slice(0,14);p.team=ME.team;p.last=performance.now()}
  else NH.P.delete('me');NH.on.players();nhState()}
/* lo que ve cada celular: pregunta, tablero, marcador, reloj y quién contesta */
function sayV(){const s=$('#say');if(s.hidden)return null;const cls=['hit','miss','dup','time'].find(c=>s.classList.contains(c))||(s.classList.contains('typing')?'typing':'said');
  return{who:$('#sayn').textContent,av:SAYAV,au:SAYAU,wr:SAYWR,bu:SAYBU,ti:SAYTI,cls,txt:cls==='typing'?'':SAYT,w:cls==='typing'?SAYW:''}}
function viewMsg(){const v={t:'view',on:CEL,rn:G.ri+1,rr:CFG.rounds,sd:R&&R.sd?1:0,sc:G.sc.slice(),av:AV,names:NAMES,pz:CFG.prize||''};
  if(R){const shown=R.phase!=='wheel';v.q=shown?R.q.q:'';v.n=R.n;v.rev=R.rev.map((x,i)=>x?[i,R.q.a[i][0],R.q.a[i][1]]:null).filter(Boolean);v.bank=R.bank;v.m=R.m||1;v.x=R.x;v.xs=R.xs||0;v.aw=R.aw||null;v.warn=R.warn&&R.phase==='play'?1-R.ctl:-1;v.fin=R.phase==='end'?R.fin||null:null;v.cmd=cmdState();v.hints=R.hints?Object.entries(R.hints).map(([i,l])=>[+i,l]):[];v.chat=R.chat?{t:R.chat.t,left:Math.max(0,Math.ceil((R.chat.end-performance.now())/1000)),ps:talkPs(R.chat.t),ty:talkTy(R.chat)}:null;v.hud=hudState(true);v.fl=flView();v.cev=CEV;v.ph=R.phase;v.ctl=R.ctl;
    v.ck={run:CK.run,left:CK.left,tot:CK.tot,pause:!!R.chat,nx:CK.run&&CK.nx?Math.round(CK.nx):0};v.say=sayV();
    if(R.phase==='wheel'){v.wsp=R.spinner||'';v.wspn=R.spinName||'';v.wth=WH.spin?null:Math.round(WH.th*1000)/1000;v.wid=WSN;v.wres=WH.res?F.m:0}}
  return v}
/* se manda en cuanto algo cambia (se revisa 20 veces por segundo) con la hora de esta pantalla, para que cada celular vaya al mismo paso */
let LASTVT=0;
function viewTick(){const v=viewMsg(),k=JSON.stringify(v),now=performance.now();if(k===LASTV&&now-LASTVT<3000)return;LASTV=k;LASTVT=now;v.hts=now;NH.P.forEach(p=>{if(!p.local)nhTo(p,v)})}
setInterval(viewTick,/\b(tv|tvlow)\b/.test(document.documentElement.className)?150:50);
{const h0=NH.on.hello;NH.on.hello=p=>{h0(p);if(p.off!=null)nhTo(p,{t:'off',off:p.off},1);const v=viewMsg();v.hts=performance.now();nhTo(p,v,1)}}
/* mensajes para el jugador de esta pantalla */
NH.on.local=m=>{if(m.t==='ask')myAsk(m);else if((m.t==='close'||m.t==='asked'||m.t==='judged'||m.t==='lock')&&m.a===MYA){myHide();if(m.t==='lock')toast(`${m.by} está escribiendo por el equipo.`)}};
function myAsk(m){MYA=m.a;const f=$('#myans'),i=$('#myansi');f.hidden=false;i.value='';i.disabled=false;$('#myanst').textContent=m.steal?'¡A robar! Escribe la respuesta':`¡Te toca, ${ME.name}! Escribe tu respuesta`;
  later(80,()=>{try{i.focus({preventScroll:true})}catch(e){}})}
function myHide(){const f=$('#myans');if(f.hidden)return;try{$('#myansi').blur()}catch(e){}f.hidden=true;MYA=0}
$('#myansi').addEventListener('input',e=>{const p=NH.P.get('me');if(!p||!MYA)return;onAskMsg(p,{t:'typing',a:MYA,w:e.target.value.toUpperCase().trim().split(/\s+/).filter(Boolean).map(x=>x.length)})});
$('#myans').addEventListener('submit',e=>{e.preventDefault();const p=NH.P.get('me'),t=$('#myansi').value.trim();if(!p||!MYA)return;if(!t){shakeEl($('#myansi'),8);return}const a=MYA;myHide();onAskMsg(p,{t:'answer',a,text:t})});
/* mi botón: la mitad de mi equipo en la pantalla de botones */
function meTap(t,h,ts,pt){const p=NH.P.get('me');if(!p||p.team!==t||!BZ.net)return false;const pn=performance.now(),now=ts>0&&ts<=pn&&pn-ts<300?ts:pn;
  /* regla suave: tocar antes castiga 0.4 s, igual que en los celulares */
  const soft=()=>{if((BZ.meLock||0)<=now){BZ.meLock=now+400;animal(AV[t],.7)}vib(25);$('.l3-bs',h).textContent='¡Muy pronto! Espera tantito';return true};
  if(BZ.st==='wait'){if(NH.foul){if(BZ.meR!==NH.r){BZ.meR=NH.r;nhEarly(p,{r:NH.r,before:Math.max(0,(BZ.goPlan||0)-now)})}return true}return soft()}
  if((BZ.st==='go'||BZ.st==='done')&&BZ.meR!==NH.r&&NH.phase!=='idle'){const rt=Math.max(0,now-(BZ.t0||now));if(!NH.foul&&((BZ.meLock||0)>now||rt<80))return soft();BZ.meR=NH.r;nhPress(p,{r:NH.r,rt:rt+bzComp(pt||'mouse')});vib(30);return true}
  return BZ.st!=='card'}
/* opciones de la sala */
function drawOpts(){$$('#vmode button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.v==='cel')===CEL)));
  const t=ME&&ME.name?ME.team:-1;$$('#mebox [data-t]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.t===t)));const dn=meDefName();if(dn&&ME&&ME.name!==dn){ME.name=dn;LSx.set('j-me',ME)}$('#mename').readOnly=!!dn;if(document.activeElement!==$('#mename'))$('#mename').value=dn||ME&&ME.name||''}
/* si en este aparato tienes tu perfil de la app, tu nombre ya sale escrito */
function meDefName(){const p=LSx.get('bt-prof',null);return p&&typeof p.nm==='string'?p.nm.slice(0,14):''}
$('#vmode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;CEL=b.dataset.v==='cel';LSx.set('j-cel',CEL);drawOpts();play(SY.pick);viewTick()});
$('#mebox').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=+b.dataset.t;let n=meDefName();if(!n&&t>=0){const v=nmCheck($('#mename').value);if(v[0]){toast(v[0]);$('#mename').focus();return}n=v[1]}ME=t>=0?{name:n,team:t}:null;LSx.set('j-me',ME);meSync();drawOpts();drawLobby();play(SY.pick)});
$('#mename').addEventListener('change',()=>{if(ME&&!meDefName()){const v=nmCheck($('#mename').value),n=v[0]?'':v[1];if(n){ME.name=n;LSx.set('j-me',ME);meSync();drawLobby()}}});
/* que la pantalla no se apague */
let WL=null;async function wake(){try{if('wakeLock' in navigator&&!WL&&document.visibilityState==='visible'){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}catch(e){}}
document.addEventListener('visibilitychange',wake);document.addEventListener('pointerdown',wake,{once:true});
meSync();drawOpts();
/* cuando pasa algo importante se avisa a los celulares en ese mismo instante (sin esperar la siguiente revisión) */
{const now=f=>function(...a){const r=f.apply(this,a);viewTick();return r};
  startSteal=now(startSteal);turnStart=now(turnStart);showEnd=now(showEnd);showSay=now(showSay);sayState=now(sayState);hideSay=now(hideSay)}

/* ===== que todos lo vean en el mismo instante =====
   Esta pantalla avisa por adelantado a los celulares "esto pasa a tal hora" (su hora ya convertida en cada celular)
   y ella misma lo muestra a esa misma hora. El adelanto es lo que tarda en llegar un mensaje al celular más lento,
   así da igual si un celular está directo por Wi-Fi o por el servidor de internet. */
function syncD(){if(!CEL)return 0;let m=0;NH.P.forEach(p=>{if(p.local||p.team<0||p.off==null)return;m=Math.max(m,nhRtt(p)/2)});return m>0?Math.round(Math.min(450,m+40)):0}
function evAll(e){NH.P.forEach(p=>{if(!p.local&&(p.team>=0||p.spec))nhTo(p,e,1)})}
function synced(kind,go,ann){const D=syncD();if(D<25){go();viewTick();return}const qid=R.q.q,e=ann();e.t='ev';e.k=kind;e.q=qid;e.at=performance.now()+D;evAll(e);
  later(D,()=>{if(R&&R.q.q===qid){go();viewTick()}})}
{const r0=reveal,s0=strike,a0=award,q0=qReveal;
  reveal=function(i,quiet){if(!R||R.rev[i]||(R.pend&&R.pend['r'+i]))return;R.pend=R.pend||{};R.pend['r'+i]=1;
    synced('rev',()=>{delete R.pend['r'+i];r0(i,quiet)},()=>({i,text:R.q.a[i][0],pts:R.q.a[i][1],quiet:!!quiet}))};
  strike=function(){if(!R||(R.phase!=='play'&&R.phase!=='steal')||R.pendX)return;R.pendX=1;
    synced('x',()=>{R.pendX=0;s0()},()=>({x:R.phase==='play'?Math.min(3,R.x+1):R.x}))};
  award=function(t,why){if(!R||R.phase==='done'||R.pendA)return;R.pendA=1;const id=Date.now();
    synced('aw',()=>{R.pendA=0;a0(t,why,id)},()=>({aw:{id,t,pts:R.bank*R.m,why}}))};
  qReveal=function(){if(!R||R.pendQ)return;R.pendQ=1;synced('q',()=>{R.pendQ=0;q0()},()=>({n:R.n}))}}

/* este celular/compu es la pantalla de esta partida: lo apunta para que la app de jugador del mismo aparato lo sepa */
function aliveMark(){if(document.visibilityState==='visible'&&NH.code)LSx.set('j-alive',{code:NH.code,ts:Date.now()})}
setInterval(aliveMark,3000);
/* si esta pantalla se fue a segundo plano con jugadores conectados, avisa al volver */
{let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){hidAt=Date.now();return}aliveMark();
  if(hidAt&&Date.now()-hidAt>6000&&[...NH.P.values()].some(p=>!p.local&&p.team>=0))toast('Esta pantalla estuvo en segundo plano y los celulares no recibían nada. Déjala abierta mientras juegan.');hidAt=0})}
