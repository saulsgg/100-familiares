/* ===================== TU PERFIL EN ESTA PANTALLA =====================
   Si esta pantalla es el celular (o la compu) donde también tienes la app, el jugador de «¿Juegas desde esta pantalla?»
   eres tú con tu perfil: tu animalito y lo que traes puesto, y lo que juegues suma a tus logros y fichas. */
const meProf=()=>{const p=LSx.get('bt-prof',null);return p&&typeof p==='object'?p:null};
function meLoad(){const p=meProf()||{};p.c=p.c&&typeof p.c==='object'?p.c:{};p.ach=p.ach&&typeof p.ach==='object'?p.ach:{};p.eq=eqClean(p.eq);
  p.coin=Number.isFinite(p.coin)&&p.coin>0?Math.floor(p.coin):0;p.own=p.own&&typeof p.own==='object'?p.own:{};p.tp=p.tp&&typeof p.tp==='object'?p.tp:{};tpFix(p);p.achr=p.achr&&typeof p.achr==='object'?p.achr:{};p.achc=p.achc&&typeof p.achc==='object'?p.achc:{};return p}
const meSave=p=>{LSx.set('bt-prof',p);try{psSaved(p,LSx.get('bt-myav',null))}catch(e){}};
/* el animalito del perfil con su piel, accesorio y fondo */
function meAv(p){const b=avFix(LSx.get('bt-myav',null));if(!(typeof b==='string'&&AVM[b]))return null;return avJoin(b,p.eq.sk,p.eq.ac,foFx(p.eq))}
let MEGAIN=0,MET=0;
function meCoin(p,n){n=Math.round(n);if(!(n>0))return;p.coin=(p.coin||0)+n;MEGAIN+=n}
function meCheck(p){const nu=[];LOGROS.forEach(l=>{if(p.ach[l.id])return;const v=lgVal(p,l);if(v>=l.goal){p.ach[l.id]=Date.now();p.achr[l.id]=lgR(l.id);nu.push(l)}});
  nu.forEach(l=>{const r=lgR(l.id);meCoin(p,COIN.ach[r]);later(400,()=>toast(`${['🏅','🎖️','💎','🔮','👑','🌈','🗝️'][r]||'🏅'} ¡Logro${r===6?' secreto':''}! «${l.n}» · +${COIN.ach[r]} <i class=coin></i>`))})}
/* si un logro bajó de rareza: compensación (una sola vez) y se queda con lo que le dio */
function meRar(){try{if(!meProf())return;const p=meLoad(),r=rarComp(p);if(r.coin>0){meCoin(p,r.coin);r.L.forEach((x,i)=>later(2500+i*2600,()=>toast(`🎁 «${x.l.n}» ahora es ${RAR[x.to].n}: te quedas con lo que te dio y +${x.n} <i class=coin></i>`)))}meDone(p)}catch(e){}}
/* el conteo de cuántos tienen cada logro (lo junta el servidor propio con lo que mandan los celulares) */
/* (se arma al usarse: LOCAL y CFURL vienen de archivos que se cargan después de este) */
const rarApi=()=>LOCAL?(CFLOCAL?'http://127.0.0.1:8787':''):(CFURL?CFURL.replace(/^wss:/,'https:').replace(/\/mq$/,''):'');
async function meRarSync(){const u=rarApi();if(!u)return;try{const d=await (await fetch(u+'/cuenta/censo')).json();if(d&&d.c&&rarSet(d))meRar()}catch(e){}}
function meDone(p){meSave(p);clearTimeout(MET);MET=later(1200,()=>{if(MEGAIN>0){toast(`<i class=coin></i> +${MEGAIN} monedas para ${ME&&ME.name||'ti'}`);MEGAIN=0}})}
const MEPEN=new Set();
window.__mePe=(e,v,x)=>{if(!meProf())return;if(x&&x.n!=null){if(MEPEN.has(x.n))return;MEPEN.add(x.n)}const p=meLoad(),c=p.c,add=(k,n)=>{c[k]=(c[k]||0)+(n==null?1:n)};
  switch(e){
    case 'q':{if(typeof x.id!=='string')return;let S=LSx.get('bt-seen',[]);if(!Array.isArray(S))S=[];if(!S.includes(x.id)){S.push(x.id);if(S.length>500)S=S.slice(-500);LSx.set('bt-seen',S)}const me=NH.P.get('me');if(me)me.seen=S;return}
    case 'hit':add('hits');if(v.i===0)add('ones');if(v.steal)add('steals');if(v.hive)add('hive');meCoin(p,COIN.hit+(v.i===0?COIN.one:0)+(v.steal?COIN.steal:0));break;
    case 'gend':add('games');lgGame(p,v);if(v.won){add('wins');add('streak');c.streakMax=Math.max(c.streakMax||0,c.streak);if(v.diff>=300)add('win300');if(v.perfect)add('perfect');if(v.comeback)add('comeback');if(v.edge)add('edge')}
      else if(!v.tie)c.streak=0;{const d=shopDay(),k=v.rd==null||v.rd>=3?1:.5;meCoin(p,k*(COIN.game+(v.won?COIN.win:v.tie?COIN.tie:0))+(p.day!==d?COIN.day:0)+(v.won&&c.streak>=3?COIN.streak:0));p.day=d}break;
    case 'fm':if(v.solo>0)meCoin(p,Math.min(COIN.flMax,Math.round(v.solo/10)));if(v.solo>=150)add('fm150');if(v.team>=200)add('fm200');if(v.all1)add('mente');if(v.almas)add('almas');break;
    default:if(['steal3','clean','sup','brk','brk4','cmd3'].includes(e))add(e);else if(!lgCount(p,e,v))return}
  meCheck(p);meDone(p)};
/* botones: lo que cuenta tu celular cuando ganas o empatas el botón */
const MERS=new Set();
function meRes(m){if(MERS.has(m.r)||!meProf())return;const p=meLoad();
  if(m.kind==='foul'&&m.foul){MERS.add(m.r);if(m.foul.uid==='me'){p.c.fouls=(p.c.fouls||0)+1;meCheck(p);meDone(p)}return}
  if(m.kind!=='ok'||!Array.isArray(m.list))return;const me=m.list.find(x=>x.uid==='me');if(!me)return;MERS.add(m.r);
  if(p.best==null||me.rt<p.best)p.best=me.rt;if(m.list[0].uid==='me'){p.c.bz=(p.c.bz||0)+1;meCoin(p,COIN.bz);if(me.rt<180)p.c.rayo=(p.c.rayo||0)+1;if(me.rt<140)p.c.luz=(p.c.luz||0)+1;if(lgPhoto(m.list,'me'))p.c.photo=(p.c.photo||0)+1}
  if(me.rt===333)p.c.t333=(p.c.t333||0)+1;if(m.list.some(x=>x.uid!=='me'&&x.team!==me.team&&x.rt===me.rt))p.c.twin=(p.c.twin||0)+1;meCheck(p);meDone(p)}
{const l0=NH.on.local;NH.on.local=m=>{if(m&&m.t==='res')try{meRes(m)}catch(e){}l0(m)}}
/* el jugador de esta pantalla toma tu perfil (si en este aparato hay uno) */
{const s0=meSync;meSync=function(){const r=s0.apply(this,arguments);try{const me=NH.P.get('me'),pr=meProf();if(me&&pr){const p=meLoad();me.eq=p.eq;me.av=meAv(p);try{me.dp=lgDp(p)}catch(e){}
      const S=LSx.get('bt-seen',[]);me.seen=Array.isArray(S)?S:[];const u=LSx.get('bt-uid',null);me.puid=typeof u==='string'?u:null}}catch(e){}return r}}
/* nombre de tu perfil ya escrito */
/* temporada: también cuentas tú (con el id de tu celular) y se te paga el premio aquí */
{try{const u=LSx.get('bt-uid',null);if(typeof u==='string'&&meProf()){const p=meLoad();let got=0;TEMP.past.slice(0,3).forEach(s=>{const i=s.top.findIndex(x=>x.u===u);if(i>=0&&!p.tp[s.m]){p.tp[s.m]=i+1;tpSetGive(p,i+1,s.m);meCoin(p,COIN.tp[i]);got=1;
      later(1500,()=>toast(`${['🥇','🥈','🥉'][i]} Quedaste ${i+1}° en la temporada de ${mesN(s.m)}${i===0?': título «Campeón de temporada»':''} · +${COIN.tp[i]} <i class=coin></i>`))}});if(got){meCheck(p);meDone(p)}}}catch(e){}}
meSync();
window.__j.meLoad=meLoad;window.__j.lgR=id=>lgR(id);window.__j.radj=()=>RADJ;
later(1200,meRar);later(5000,meRarSync);


/* ===================== RELÁMPAGO Y JUNTA DE ROBO PARA QUIEN JUEGA DESDE ESTA PANTALLA (en «cada quien en su celular» esta pantalla es privada) ===================== */
function mePanel(id){let d=$('#'+id);if(!d){d=document.createElement('div');d.id=id;d.className='j-mepanel';d.hidden=true;document.body.appendChild(d)}
  /* que no tape los botones de abajo (✕ Error, etc.) */
  try{const c=$('#ctl'),r=c&&c.offsetParent?c.getBoundingClientRect():null;d.style.bottom=(r&&r.top>innerHeight*.5?Math.round(innerHeight-r.top+10):12)+'px'}catch(e){}return d}
let MEFL={id:0,i:0,qs:null,end:0,b:0,ord:[],pz:{}};
function meFl(m){const d=mePanel('mefl'),me=NH.P.get('me');if(!me)return;
  if(m.st==='off'||m.st==='rev'){d.hidden=true;return}
  if(m.st==='pick'){d.hidden=false;d.innerHTML=`<b>⚡ Ronda Relámpago</b><p>${m.me?'¡Vas a jugar por tu equipo! Espera tu turno…':'Dos de cada equipo contestan 5 preguntas en secreto. ¿Juegas tú?'}</p>${m.who&&m.who.length?`<small>Juegan: ${esc(m.who.filter(Boolean).join(', '))}</small>`:''}${m.me?'':'<button type="button" class="big gold" id="meflme">⚡ Yo juego</button>'}`;
    const b=$('#meflme');if(b)b.addEventListener('click',()=>{ac();flMe(me)});return}
  if(m.st==='wait'){d.hidden=false;d.innerHTML=`<b>⚡ Ronda Relámpago</b><p>${esc(m.txt||'')}</p>${m.sub?`<small>${esc(m.sub)}</small>`:''}`;return}
  if(m.st==='ask'){const qs=m.qs||[];MEFL={id:m.id,i:0,qs,end:m.end,b:m.b,ord:qs.map((q,k)=>k),pz:{}};meFlQ();return}}
function meFlQ(){const d=mePanel('mefl'),me=NH.P.get('me');if(!me||!MEFL.qs)return;
  if(!MEFL.ord.length){flAns(me,{t:'fld'});d.innerHTML='<b>⚡ ¡Listo!</b><p>Ya contestaste las 5. Espera a ver qué dijeron…</p>';return}
  MEFL.i=MEFL.ord[0];const again=MEFL.pz[MEFL.i]?'<em class="j-mepz">⏭ La pasaste: ¡otra vez!</em>':'';
  const left=()=>Math.max(0,Math.ceil((MEFL.end-performance.now())/1000));d.hidden=false;
  d.innerHTML=`<b>⚡ Pregunta ${MEFL.i+1} de ${MEFL.qs.length} <span id="meflt">${left()} s</span></b>${again}<p class="j-meq">${esc(MEFL.qs[MEFL.i])}</p><form id="meflf" autocomplete="off"><input id="mefli" maxlength="60" placeholder="Escribe rápido… (o «paso»)" autocapitalize="off" spellcheck="false"><button class="big gold">→</button><button type="button" class="big j-mepaso" id="meflp">⏭ Paso</button></form><small>«Paso» (o Enter en blanco) la manda al final: si te alcanza el tiempo, te vuelve a salir</small>`;
  const i=$('#mefli');i.focus();clearInterval(MEFL.t);MEFL.t=setInterval(()=>{const t=$('#meflt');if(!t||!t.isConnected||!FL){clearInterval(MEFL.t);return}t.textContent=left()+' s';if(left()<=0){clearInterval(MEFL.t)}},250);
  const pass=()=>{const k=MEFL.i;flAns(me,{t:'flp',i:k});MEFL.pz[k]=(MEFL.pz[k]||0)+1;MEFL.ord=MEFL.ord.filter(x=>x!==k).concat([k]);meFlQ()};
  $('#meflp').addEventListener('click',pass);
  $('#meflf').addEventListener('submit',e=>{e.preventDefault();const v=i.value.trim();if(!v||flIsPaso(v)){pass();return}flAns(me,{t:'fla',i:MEFL.i,txt:v});const k=MEFL.i;MEFL.ord=MEFL.ord.filter(x=>x!==k);meFlQ()})}
{const l1=NH.on.local;NH.on.local=m=>{if(m&&m.t==='fl'){try{meFl(m)}catch(e){}return}l1(m)}}
/* junta para robar: los mensajes y para escribir */
let MEHUDN=-1;
function meHud(){const d=mePanel('mehud'),me=NH.P.get('me'),H=R&&R.hud;if(!H||!me||me.team!==H.t||!CEL){if(!d.hidden){d.hidden=true;MEHUDN=-1}return}
  if(d.hidden){d.hidden=false;MEHUDN=-1;d.innerHTML=`<b>🕵️ Junta para robar (solo la ven ustedes)</b><div class="j-mem" id="mehudm"></div><form id="mehudf" autocomplete="off"><input id="mehudi" maxlength="80" placeholder="Escribe a tu equipo…"><button class="big gold">Enviar</button></form><button type="button" class="ghost sm" id="mehudc">✋ Yo la digo</button>`;
    $('#mehudf').addEventListener('submit',e=>{e.preventDefault();const i=$('#mehudi');if(R&&R.hud&&i.value.trim()){hudMsg(me,i.value);i.value=''}});
    $('#mehudc').addEventListener('click',()=>{if(R&&R.hud)hudClaim(me)})}
  $('#mehudc').hidden=CFG.ans==='equipo'||H.claim===me.uid;
  if(H.msgs.length!==MEHUDN){MEHUDN=H.msgs.length;const b=$('#mehudm');b.innerHTML=H.msgs.slice(-30).map(m=>m.sys?`<p class="sys">${esc(m.text)}</p>`:`<p class="${m.uid==='me'?'me':''}"><b>${esc(m.from)}:</b> ${esc(m.text)}</p>`).join('');b.scrollTop=b.scrollHeight}}
{const h0=hudTick;hudTick=function(){h0.apply(this,arguments);try{meHud()}catch(e){}}}
{const e0=hudEnd;hudEnd=function(){const r=e0.apply(this,arguments);try{meHud()}catch(e){}return r}}
window.__j.finStart=()=>finStart();window.__j.meFlOn=()=>!$('#mefl').hidden;
window.__j.flStart=()=>flStart();window.__j.hudStart=()=>hudStart();
setInterval(()=>{try{if(!(R&&R.hud))meHud()}catch(e){}},500);
/* si a quien le toca contestar se le cae el internet, le pasa el turno a otro de su equipo (sin ✕) y avisa */
{const p0=NH.on.players;NH.on.players=function(){const r=p0.apply(this,arguments);try{const A=ASK;
  if(R&&A&&A.open&&(R.phase==='play'||R.phase==='steal')&&A.uids.length&&A.uids.every(u=>!NH.P.get(u))){const t=R.phase==='steal'?1-R.ctl:R.ctl,nm=A.name||'Un jugador';
    if(teamPhones(t).length){if(R.phase==='steal')R.thief=null;closeAsk('Se desconectó');clearGrace();hideSay();ckReset();toast(`📵 ${nm} se desconectó: le toca a otro de su equipo`);T(700,turnStart)}
    else toast(`📵 ${nm} se desconectó. Pueden contestar en voz alta y tocar la ficha o ✕ Error.`)}}catch(e){}return r}}
/* no esperar a que lo saquen: si su celular lleva 6 s sin dar señales, también se le pasa el turno */
setInterval(()=>{try{const A=ASK;if(!R||!A||!A.open||A.uids.length!==1||!(R.phase==='play'||R.phase==='steal')||R.silenced)return;const p=NH.P.get(A.uids[0]);
  if(p&&(p.local||!(performance.now()-(p.last||performance.now())>6000)))return;const t=R.phase==='steal'?1-R.ctl:R.ctl;if(teamPhones(t).length<(p?2:1))return;
  const u=A.uids[0],nm=p?p.name:(A.name||'Un jugador');if(R.phase==='steal')R.thief=null;if(p)R.silenced=u;closeAsk('Se desconectó');clearGrace();hideSay();ckReset();toast(`📵 ${nm} perdió la conexión: le toca a otro de su equipo`);
  T(700,()=>{turnStart();if(R&&R.silenced===u)R.silenced=null})}catch(e){}},1000);

/* tu perfil junto con el de tus otros aparatos (si ya los juntaste en la app de jugador) */
psStart({get:()=>meLoad(),av:()=>LSx.get('bt-myav',null),put:(p,av)=>{LSx.set('bt-prof',p);if(av&&AVM[av])LSx.set('bt-myav',av)},changed:()=>{try{meSync();drawLobby()}catch(e){}}});
