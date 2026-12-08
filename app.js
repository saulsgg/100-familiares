/* 100 Familiares · Botones en vivo
   La pantalla grande abre una partida con un código de 4 letras.
   Pantalla y celulares se hablan por un servidor de mensajes en internet (MQTT por WebSocket):
   así funciona en cualquier Wi-Fi o con datos, sin depender de que los aparatos se "vean" entre sí.
   Para que sea justo, cada celular mide su propio tiempo desde que A ÉL le salió el ¡YA!,
   así no importa si el internet de uno va un poquito más lento. */
{
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const later=(ms,f)=>setTimeout(f,ms);
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const NAMES=['Turquesas','Dorados'],TCOL=['#3fe0cc','#ffc42e'];
const losN=(t,cap)=>{const n=NAMES[t];return /^(los|las|el|la)\s/i.test(n)?n:(cap?'Los ':'los ')+n};

const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
/* servidores públicos de mensajes; si uno falla, se usa el siguiente */
const BROKERS=LOCAL?(CFLOCAL?['cf:ws://127.0.0.1:8787/mq']:['ws://127.0.0.1:8883/mqtt']):(CFURL?['cf:'+CFURL]:[]).concat(['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt']);
const NS='fam100dijeron/v1/';
const sec=ms=>(Math.max(0,ms)/1000).toFixed(2)+' s';
const yaWait=()=>{const r=Math.random();return r<.3?600+Math.random()*700:r<.7?1600+Math.random()*1400:3300+Math.random()*2200};
const vib=p=>{try{const u=navigator.userActivation;if(u&&!u.hasBeenActive)return;navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
let tt;function toast(m){const t=$('#toast');coinTx(t,m);t.classList.add('on');clearTimeout(tt);tt=later(Math.max(3600,String(m).split(COIN_I).join('00').length*60),()=>t.classList.remove('on'))}
/* en celulares angostos, la etiqueta de conexión va cortita (la completa queda en title) */
const STAT_S={'Conectado directo (Wi-Fi)':'📶 Wi-Fi','Conectado directo':'📶 Directo','Conectado por servidor':'🌐 Internet','Conectado por relevo':'🌐 Relevo'};
function setStat(sel,text,cls){const p=$(sel);p.textContent=sel==='#pstat'&&innerWidth<430&&STAT_S[text]?STAT_S[text]:text;p.title=text;p.setAttribute('aria-label',text);p.className='pill '+(cls||'')}

/* ===================== CONEXIÓN ===================== */
/* o: {id, bi (servidor), rotate (probar otro si falla), subs, onMsg, onUp, onDown} */
function Net(o){
  const N={c:null,up:false,bi:o.bi||0,fails:0,closed:false,log:[],
    note(t,e){const d=new Date();N.log.push(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')} ${(BROKERS[N.bi%BROKERS.length]||'').replace(/^wss?:\/\/(broker\.|test\.)?/,'').split(/[.:]/)[0]} ${t}${e&&(e.errorCode||e.errorMessage)?' ('+(e.errorCode||'')+' '+String(e.errorMessage||'').slice(0,60)+')':''}`);if(N.log.length>14)N.log.shift()},
    pub(t,m,q,ret){if(!N.up||!N.c)return false;try{N.c.send(t,JSON.stringify(m),q||0,!!ret);return true}catch(e){return false}},
    close(){N.closed=true;N.up=false;try{N.c&&N.c.isConnected()&&N.c.disconnect()}catch(e){}}};
  function go(){if(N.closed)return;const uri=BROKERS[N.bi%BROKERS.length];let c;
    try{c=mqClient(uri,(o.id+'-'+Math.random().toString(36).slice(2,8)).slice(0,23))}catch(e){fail();return}
    N.c=c;N.note('conectando…');
    c.onMessageArrived=msg=>{if(N.c!==c)return;let m;try{m=JSON.parse(msg.payloadString)}catch(e){return}if(m&&typeof m==='object')o.onMsg(msg.destinationName,m)};
    /* si se cae seguido justo después de conectarse, ese servidor anda mal: se prueba otro */
    c.onConnectionLost=e=>{if(N.c!==c||N.closed)return;N.note('se cayó',e);N.up=false;N.lost=N.upAt&&Date.now()-N.upAt<20000?(N.lost||0)+1:1;o.onDown&&o.onDown('lost');if(N.lost>=3&&o.rotate){N.lost=0;N.bi++}later(1200,go)};
    const opts={timeout:7,keepAliveInterval:20,cleanSession:true,mqttVersion:4,
      onSuccess:()=>{if(N.c!==c)return;N.fails=0;let n=o.subs.length;const done=()=>{if(N.c!==c||N.up)return;N.up=true;N.upAt=Date.now();clearTimeout(N.wd);N.note('conectado ✔');o.onUp&&o.onUp(N.bi%BROKERS.length)};if(!n)done();
        o.subs.forEach(s=>c.subscribe(s,{qos:1,timeout:6,onSuccess:()=>{if(--n===0)done()},onFailure:()=>{if(--n===0)done()}}))},
      onFailure:e=>{if(N.c===c){N.note('no conectó',e);fail()}}};
    if(uri.startsWith('wss'))opts.useSSL=true;
    /* por si se queda atorado sin conectar ni fallar */
    clearTimeout(N.wd);N.wd=later(16000,()=>{if(N.c===c&&!N.up&&!N.closed){N.note('atorado, se reintenta');N.c=null;try{c.isConnected()&&c.disconnect()}catch(e){}fail()}});
    try{c.connect(opts)}catch(e){fail()}}
  function fail(){N.fails++;if(o.rotate)N.bi++;o.onDown&&o.onDown('fail');if(!N.closed)later(Math.min(5000,700+N.fails*500),go)}
  N.switchTo=bi=>{N.bi=bi;const c=N.c;N.c=null;N.up=false;try{c&&c.isConnected()&&c.disconnect()}catch(e){}go()};
  /* al volver el internet o regresar a la app, reconectar de una vez sin esperar */
  const kick=()=>{if(!N.closed&&!N.up)N.switchTo(N.bi)};addEventListener('online',kick);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')later(300,kick)});
  go();return N}

/* conexión directa entre la pantalla y cada celular (cuando el Wi-Fi lo permite): casi sin retraso.
   Se arregla por el servidor de mensajes; si no se logra, todo sigue por el servidor. */
const ICE=LOCAL?[]:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},
  {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}];
const RTC_OK=typeof RTCPeerConnection==='function';
function gathered(pc,ms){return new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=later(ms,ok);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})})}
function dcOpen(dc){return dc&&dc.readyState==='open'}
/* la conexión directa «viva»: abierta y con señal de la pantalla hace poco (la pantalla manda un ping cada 2 s). Al volver
   de otra app (por ejemplo, de la cámara) puede quedar muerta aunque diga que está abierta: entonces va por el servidor */
const dcLive=()=>dcOpen(P.dc)&&performance.now()-(P.dcAt||0)<6000;
async function pathType(pc){try{const st=await pc.getStats();let pair=null;
  st.forEach(r=>{if(r.type==='transport'&&r.selectedCandidatePairId)pair=st.get(r.selectedCandidatePairId)});
  if(!pair)st.forEach(r=>{if(r.type==='candidate-pair'&&r.state==='succeeded'&&(r.nominated||r.selected))pair=r});
  if(!pair)return'';const l=st.get(pair.localCandidateId),m=st.get(pair.remoteCandidateId),t=[l&&l.candidateType,m&&m.candidateType];
  return t.includes('relay')?'relevo':t[0]==='host'&&t[1]==='host'?'casa':'internet'}catch(e){return''}}
const KIND={casa:'directo por Wi-Fi',internet:'directo por internet',relevo:'por relevo'};
/* qué caminos encontró un aparato para la conexión directa (para el registro de red): red de la casa, internet y relevo */
function rtcTypes(sdp){const t=String(sdp||''),h=/typ host/.test(t),x=/typ srflx|typ prflx/.test(t),r=/typ relay/.test(t);return(h?'casa✓':'casa✗')+' '+(x?'internet✓':'internet✗')+' '+(r?'relevo✓':'relevo✗')}
/* busca el servidor de mensajes que responde más rápido desde aquí */
function fastestBroker(){if(BROKERS.length<2)return Promise.resolve(0);return new Promise(ok=>{let done=false;const cs=[];
  const fin=i=>{if(done)return;done=true;ok(i);cs.forEach(c=>{try{c.isConnected()&&c.disconnect()}catch(e){}})};
  BROKERS.forEach((u,i)=>{try{const c=mqClient(u,'t'+Math.random().toString(36).slice(2,10));cs.push(c);c.connect({timeout:5,keepAliveInterval:30,cleanSession:true,mqttVersion:4,useSSL:u.startsWith('wss'),onSuccess:()=>{if(i===BROKERS.length-1)later(1500,()=>fin(i));else fin(i)},onFailure:()=>{}})}catch(e){}});
  later(5500,()=>fin(LS.get('bt-bi',0)))})}

/* ===================== SONIDO ===================== */
let AC=null,OUT=null,loading=null;const BUF={};
const FILES=['lr','ya','bz0','bz1','fin','rec','went','ok1','top1','pts','flap2','peg','thr','wx1','wx2','wx3','wx4'];
/* sonidos de la pantalla del juego (se cargan cuando el juego se ve en el celular) */
const FILES2=['pa','flap','qok','cinta_4','tic','tac','cd1','cd2','cd3','cd4','cd5','grow','tmo','med','medf','cmd'];if(!FILES.includes('grow'))FILES.push('grow');
/* silenciar este celular (se guarda; las vibraciones siguen) */
let MUTED=!!LS.get('bt-mute',false);
function muteSet(on){MUTED=!!on;LS.set('bt-mute',MUTED);if(OUT)OUT.gain.value=MUTED?0:1;const b=$('#mutek');if(b){b.textContent=MUTED?'🔇':'🔊';b.setAttribute('aria-pressed',String(MUTED));b.setAttribute('aria-label',MUTED?'Activar el sonido de este celular':'Silenciar este celular')}}
/* volumen de este aparato (v92, lo pidió el dueño): música y efectos por separado, de 0 a 100 (de entrada 70), guardados aquí
   (bt-vmus/bt-vfx). Los efectos van después del compresor (si fuera antes casi no se notaría). La música del celular es la de
   las vitrinas de los sets (juego.html?vitsolo=1 lee estas mismas llaves); la barra va al cuadrado (70 % ≈ la mitad de fuerte). */
let VO=null;
const pvolGet=w=>{const v=+LS.get(w==='m'?'bt-vmus':'bt-vfx',70);return isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):70};
const pvolG=w=>{const v=pvolGet(w)/100;return v*v};
function pvolApply(){if(!AC||!VO)return;try{const t=AC.currentTime;VO.gain.cancelScheduledValues(t);VO.gain.setValueAtTime(VO.gain.value,t);VO.gain.linearRampToValueAtTime(pvolG('f'),t+.08)}catch(e){}}
function pvolUI(){$$('input[data-pvol]').forEach(i=>{const v=pvolGet(i.dataset.pvol);if(+i.value!==v)i.value=v});$$('output[data-pvolo]').forEach(o=>{o.textContent=pvolGet(o.dataset.pvolo)+' %'})}
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||i.dataset.pvol==null)return;LS.set(i.dataset.pvol==='m'?'bt-vmus':'bt-vfx',Math.max(0,Math.min(100,Math.round(+i.value||0))));ac();pvolApply();pvolUI()});
document.addEventListener('change',e=>{const i=e.target;if(i&&i.dataset&&i.dataset.pvol==='f'&&!MUTED){if(BUF.ok1)sf('ok1',.8);else tick()}});
pvolUI();
function ac(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-8;c.ratio.value=12;VO=AC.createGain();VO.gain.value=pvolG('f');c.connect(VO);VO.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=MUTED?0:1;OUT.connect(c)}if(AC.state==='suspended')AC.resume();return true}catch(e){return false}}
function loadSounds(){if(loading)return loading;if(!ac())return Promise.resolve();loading=Promise.all(FILES.map(f=>fetch('sounds/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{BUF[f]=b}).catch(()=>{})));return loading}
function loadOne(n){if(BUF[n]||BUF['_'+n]||!ac())return;BUF['_'+n]=1;fetch('sounds/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{BUF[n]=b}).catch(()=>{delete BUF['_'+n]})}
/* el grito del animalito de cada equipo (cuando se adelantan) */
function animal(id,vol){const n='an_'+(AVM[id]&&AVM[id].snd||id);if(BUF[n])sf(n,vol==null?.9:vol);else loadOne(n)}
const preAnimals=ids=>ids.forEach(id=>loadOne('an_'+(AVM[id]&&AVM[id].snd||id)));
function sf(n,vol){if(!AC||!BUF[n])return;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[n];g.gain.value=vol==null?.85:vol;s.connect(g);g.connect(OUT);s.start()}catch(e){}}
function tick(){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(260,t+.07);g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+.12)}catch(e){}}
document.addEventListener('pointerdown',()=>{ac();loadSounds()},{capture:true});

/* la pantalla no se apaga mientras juegan */
let WL=null,MODE='';
async function wake(){try{if('wakeLock' in navigator&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&MODE)wake()});
function show(v){['home','host','play'].forEach(k=>$('#v-'+k).hidden=k!==v);document.body.dataset.v=v;scrollTo(0,0)}
function spk(el,n,cols){if(RM()||!el)return;if(document.documentElement.classList.contains('lite'))n=Math.ceil(n*.35);const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<n;i++){const p=document.createElement('i');p.className='spk';p.style.cssText=`left:${cx}px;top:${cy}px;background:${cols[i%cols.length]};box-shadow:0 0 8px ${cols[i%cols.length]}`;document.body.appendChild(p);
    const a=Math.random()*Math.PI*2,d=r.width*.45+Math.random()*r.width*.55;p.animate([{transform:'translate(-50%,-50%) scale(1.3)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:600+Math.random()*450,easing:'cubic-bezier(.15,.7,.35,1)'}).onfinish=()=>p.remove()}}
function pop(el,ms){if(RM()||!el)return;el.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:ms||450,easing:'cubic-bezier(.3,1.5,.5,1)'})}
function shake(el){if(RM()||!el)return;el.animate([0,-12,12,-9,7,-4,0].map(x=>({transform:`translateX(${x}px) rotate(${x*.6}deg)`})),{duration:460,easing:'ease-out'})}

/* ===================== PANTALLA GRANDE ===================== */
const H={raceTok:0,raceAt:0,net:null,code:'',bi:0,P:new Map(),mem:{},av:(a=>Array.isArray(a)&&a.length===2&&AVM[a[0]]&&AVM[a[1]]&&a[0]!==a[1]?a:['ajolote','jaguar'])(LS.get('bt-av',null)),
  foul:LS.get('bt-foul',true),r:0,phase:'lobby',T:[],presses:[],res:null,first:0,early:null,pingT:0,resAt:0,lat:0};
function newCode(){let s='';for(let i=0;i<4;i++)s+=ABC[Math.floor(Math.random()*ABC.length)];return s}
const tp=(code,k)=>NS+code+'/'+k;
function hostStart(){MODE='host';show('host');wake();drawRule();drawTeams();
  const code=LS.get('bt-code',null)||newCode();H.code=code;$('#hcode').textContent=code;$('#qr').innerHTML='';$('#hlink').textContent='';setStat('#hstat','Conectando…','');
  setStat('#hstat','Buscando el servidor más rápido…','');
  fastestBroker().then(bi=>{if(MODE!=='host')return;H.net=Net({id:'h'+code,bi,rotate:true,subs:[tp(code,'h')],onMsg:hostMsg,
    onUp:bi=>{H.bi=bi;LS.set('bt-code',code);LS.set('bt-bi',bi);setStat('#hstat','Listos para jugadores','ok');drawQR();hostUp()},
    onDown:why=>{setStat('#hstat',why==='fail'?'Buscando servidor…':'Reconectando…','bad')}})});
  clearInterval(H.pingT);H.pingT=setInterval(pingAll,2000)}
/* aviso guardado en el servidor: "aquí hay pantalla grande" (los celulares lo ven al llegar) */
function hostUp(){H.net.pub(tp(H.code,'up'),{t:'up',at:Date.now()},1,true);bcastState()}
function hostStop(){clearHT();clearInterval(H.pingT);H.P.forEach(dropRTC);if(H.net){H.net.pub(tp(H.code,'up'),{t:'down'},1,true);const n=H.net;later(300,()=>n.close())}H.net=null;H.P.clear();H.phase='lobby';MODE='';show('home')}
function joinURL(){return location.origin+location.pathname.replace(/index\.html$/,'')+'#j='+H.code+'-'+H.bi}
function drawQR(){const u=joinURL();$('#hlink').textContent=u.replace(/^https?:\/\//,'');try{const q=qrcode(0,'M');q.addData(u);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:8,margin:2,scalable:true,alt:'Código QR para unirse a la partida'})}catch(e){$('#qr').textContent=''}}
function toP(p,m,q){if(p.dc&&dcOpen(p.dc)){try{p.dc.send(JSON.stringify(m));return}catch(e){}}if(H.net)H.net.pub(tp(H.code,'p/'+p.uid),m,q||0)}
function bcast(m,q){H.P.forEach(p=>toP(p,m,q))}
function hostMsg(topic,m){const uid=String(m.u||'').slice(0,40);if(!uid)return;
  if(m.t==='hello'){const old=H.P.get(uid),tm=old?old.team:H.mem[uid]!=null?H.mem[uid]:(m.team===0||m.team===1?m.team:-1);
    H.P.set(uid,{uid,name:String(m.name||'Jugador').slice(0,14),team:tm,av:AVM[m.av]?String(m.av):old?old.av:null,ping:old?old.ping:null,last:performance.now()});H.mem[uid]=tm;sendState(uid);drawTeams();if(!old&&H.phase==='lobby')sf('went',.4);
    /* si entra a media ronda, que vea el resultado */
    if(H.res&&H.phase==='res')toP(H.P.get(uid),{t:'res',r:H.r,...H.res});return}
  const pl=H.P.get(uid);if(!pl){toP({uid},{t:'who'});return}
  pl.last=performance.now();
  if(m.t==='me'){if(AVM[m.av])pl.av=String(m.av);drawTeams();return}
  if(m.t==='team'&&(m.team===0||m.team===1||m.team===-1)){pl.team=m.team;H.mem[uid]=m.team;drawTeams();bcastState();return}
  if(m.t==='pong'){const v=performance.now()-(+m.ts||0);if(v>=0&&v<20000){pl.rtts=(pl.rtts||[]).concat(v).slice(-6);pl.ping=Math.round(Math.min(...pl.rtts))}drawTeams();return}
  if(m.t==='bye'){dropRTC(pl);H.P.delete(uid);drawTeams();bcastState();return}
  if(m.t==='rtc-offer'){hostRTC(pl,m);return}
  if(m.t==='early')onEarly(pl,m);else if(m.t==='press')onPress(pl,m)}
function dropRTC(p){try{p.pc&&p.pc.close()}catch(e){}p.pc=null;p.dc=null}
async function hostRTC(p,m){if(!RTC_OK||typeof m.sdp!=='string')return;dropRTC(p);const pc=new RTCPeerConnection({iceServers:ICE});p.pc=pc;
  pc.ondatachannel=e=>{const dc=e.channel;dc.onopen=()=>{if(p.pc!==pc)return;p.dc=dc;p.ping=null;p.rtts=[];drawTeams();later(800,async()=>{p.kind=await pathType(pc);drawTeams()})};dc.onclose=()=>{if(p.dc===dc){p.dc=null;p.rtts=[];drawTeams()}};
    dc.onmessage=ev=>{let x;try{x=JSON.parse(ev.data)}catch(er){return}if(x&&typeof x==='object'){x.u=p.uid;hostMsg('dc',x)}}};
  try{await pc.setRemoteDescription({type:'offer',sdp:m.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc,2500);
    if(p.pc===pc&&H.net)H.net.pub(tp(H.code,'p/'+p.uid),{t:'rtc-answer',sdp:pc.localDescription.sdp},1)}catch(e){dropRTC(p)}}
const players=()=>[...H.P.values()];
const sigCls=p=>p==null?'':p<120?'good':p<300?'mid':'slow';
function drawTeams(){const L=players();
  $('#teams').innerHTML=[0,1].map(t=>{const ps=L.filter(p=>p.team===t);return `<div class="team" style="--tc:${TCOL[t]}"><header><button type="button" class="tav" data-t="${t}" aria-label="Cambiar el animalito de ${NAMES[t]}">${avSVG(H.av[t])}</button><h3>${NAMES[t]}<small>${ps.length} ${ps.length===1?'jugador':'jugadores'}</small></h3></header><ul class="plist">${ps.length?ps.map(p=>`<li>${esc(p.name)}<span class="sig ${sigCls(p.ping)}">${p.ping==null?'…':(dcOpen(p.dc)?(KIND[p.kind]||'directo'):'por servidor')+' · '+p.ping+' ms'}</span></li>`).join(''):'<li class="empty">Aún nadie. Escaneen el QR.</li>'}</ul></div>`}).join('')+
    (L.some(p=>p.team<0)?`<p class="waiting">Escogiendo equipo: ${L.filter(p=>p.team<0).map(p=>esc(p.name)).join(', ')}</p>`:'');
  if(!$('#arena').hidden)drawSides()}
function stateMsg(){return{t:'state',av:H.av,foul:H.foul,counts:[0,1].map(t=>players().filter(p=>p.team===t).length)}}
function sendState(uid){const p=H.P.get(uid);if(p)toP(p,{...stateMsg(),team:p.team},1)}
function bcastState(){H.P.forEach(p=>toP(p,{...stateMsg(),team:p.team}))}
function pingAll(){if(!H.net||!H.net.up)return;const now=performance.now();let gone=false;
  H.P.forEach((p,k)=>{if(now-(p.last||now)>9000){dropRTC(p);H.P.delete(k);gone=true}});if(gone){drawTeams();bcastState()}
  bcast({t:'ping',ts:now});
  /* retraso típico de ida (la mitad de la vuelta) para que el semáforo de la tele vaya parejo con los celulares */
  const best=players().filter(p=>p.rtts&&p.rtts.length).map(p=>Math.min(...p.rtts)).sort((a,b)=>a-b);H.lat=best.length?Math.min(300,best[best.length-1]/2):0;
  if(H.phase==='lobby'&&Math.random()<.2)hostUp()}
function drawRule(){$$('#rule button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.r==='foul')===H.foul)))}
function clearHT(){H.T.forEach(clearTimeout);H.T=[];clearTimeout(H.dT)}
function showArena(on){$('#lobby').hidden=on;$('#arena').hidden=!on;$('#lobbyb').hidden=!on;if(on)drawSides(true)}
function drawSides(full){const L=players();[0,1].forEach(t=>{const s=$(t?'#sideB':'#sideA');s.style.setProperty('--tc',TCOL[t]);const n=L.filter(p=>p.team===t).length,txt=`${n} ${n===1?'jugador':'jugadores'}`;
  if(full||!$('.sav',s))s.innerHTML=`<div class="sav">${avSVG(H.av[t])}</div><b>${NAMES[t]}</b><small>${txt}</small>`;else $('small',s).textContent=txt})}
function lamp(k,c,col){const l=$$('#lamps i')[k];l.className=c;if(col)l.style.setProperty('--wc',col);if(!RM())l.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:220})}
function semt(text,cls,col){const s=$('#semt');s.textContent=text;s.className='semt '+(cls||'');if(col)s.style.setProperty('--wc',col);pop(s,380)}
function hostGo(){ac();loadSounds();preAnimals(H.av);if(!H.net||!H.net.up){toast('Todavía me estoy conectando. Espera tantito.');return}
  if(!players().some(p=>p.team>=0)){toast('Aún no hay jugadores con equipo: que escaneen el QR.');return}
  clearHT();H.r++;H.phase='arm';H.presses=[];H.res=null;H.first=0;H.early=null;
  const lights=[900,1500,2100],d=2100+yaWait(),lat=Math.round(H.lat);
  H.armAt=performance.now();H.d=d;bcast({t:'arm',r:H.r,lights,d,foul:H.foul},1);
  showArena(true);$('#result').hidden=true;$$('#arena .stamp').forEach(s=>s.remove());$$('.side').forEach(s=>s.classList.remove('win','lose','foul'));$$('#lamps i').forEach(l=>{l.className='';l.style.removeProperty('--wc')});semt('Prepárense…','');
  $('#go').disabled=true;$('#go').textContent='En juego…';
  lights.forEach((ms,k)=>H.T.push(later(ms+lat,()=>{if(H.phase==='arm'){lamp(k,'r');sf('lr',.6)}})));
  H.T.push(later(d+lat,()=>{if(H.phase!=='arm')return;H.phase='go';$$('#lamps i').forEach(l=>l.className='g');semt('¡YA!','go');sf('ya',.85);
    H.T.push(later(7000,()=>{if(H.phase==='go')finish('none')}))}))}
function onEarly(pl,m){if(m.r!==H.r||!H.foul||pl.team<0||(H.phase!=='arm'&&H.phase!=='go'))return;H.early={uid:pl.uid,name:pl.name,team:pl.team,before:Math.max(0,Math.min(15000,+m.before||0))};finish('foul')}
function onPress(pl,m){const rt=+m.rt;if(m.r!==H.r||pl.team<0||!(rt>=0&&rt<15000)||H.presses.some(p=>p.uid===pl.uid))return;
  H.presses.push({uid:pl.uid,name:pl.name,team:pl.team,av:pl.av||null,rt:Math.round(rt)});
  /* se espera un ratito por si el toque más rápido viene de un celular con internet más lento */
  if(H.phase==='arm'||H.phase==='go'){if(!H.first)H.first=performance.now();decideSoon()}
  else if(H.phase==='res'&&H.res&&H.res.kind==='ok'&&performance.now()-H.resAt<2200){H.res.list=sorted();
    /* si el que llegó tarde en realidad fue más rápido, se corrige el ganador */
    const b=H.res.list[0];if(b.team!==H.res.win){H.res.win=b.team;drawResult(true)}else drawResult(false);bcast({t:'res',r:H.r,...H.res},1)}}
const sorted=()=>H.presses.slice().sort((a,b)=>a.rt-b.rt);
/* un toque más rápido que el mejor de ahorita llegaría, a más tardar, a: envío + espera + su tiempo + la vuelta de su conexión */
const rttOf=p=>{const r=(p.rtts||[]).slice().sort((a,b)=>a-b);return r.length?r[Math.floor(r.length/2)]:800};
function decideSoon(){clearTimeout(H.dT);const best=Math.min(...H.presses.map(p=>p.rt)),now=performance.now();
  const wait=players().filter(p=>p.team>=0&&!H.presses.some(x=>x.uid===p.uid)).map(p=>H.armAt+H.d+best+rttOf(p)*1.2+80);
  const at=Math.min(H.first+1200,Math.max(now+30,...wait));H.dT=later(Math.max(0,at-now),()=>finish('ok'))}
function finish(kind){if(H.phase==='res'||H.phase==='lobby')return;clearHT();clearTimeout(H.dT);H.phase='res';H.resAt=performance.now();
  if(kind==='foul'){const f=H.early;H.res={kind:'foul',win:1-f.team,foul:f,list:[]}}
  else{const L=sorted();H.res=L.length?{kind:'ok',win:L[0].team,list:L}:{kind:'none',win:-1,list:[]}}
  if(H.res.kind==='ok'){const rec=LS.get('bt-rec',null),b=H.res.list[0];if(!rec||b.rt<rec.rt){H.res.rec={rt:b.rt,name:b.name,nuevo:true};LS.set('bt-rec',{rt:b.rt,name:b.name})}else H.res.rec={rt:rec.rt,name:rec.name,nuevo:false}}
  bcast({t:'res',r:H.r,...H.res},1);drawResult(true);
  later(900,()=>{$('#go').disabled=false;$('#go').textContent='¡Otra vez!'})}
function drawResult(first){const R=H.res,box=$('#result');
  if(first){const sides=[$('#sideA'),$('#sideB')];sides.forEach(s=>s.classList.remove('win','lose'));
    if(R.kind==='foul'){const f=R.foul;sides[f.team].classList.add('foul','lose');$$('#lamps i').forEach(l=>l.className='r');semt('¡FALTA!','fl');animal(H.av[f.team],1);
      const st=document.createElement('div');st.className='stamp';st.textContent='¡SE ADELANTÓ!';sides[f.team].appendChild(st);pop(st,520);shake(sides[f.team]);
      H.T.push(later(1000,()=>{sides[R.win].classList.add('win');$$('#lamps i').forEach((l,k)=>lamp(k,'t',TCOL[R.win]));semt(`¡Turno de ${NAMES[R.win]}!`,'wn',TCOL[R.win]);sf('bz'+R.win,.9);spk($('.sav',sides[R.win]),26,[TCOL[R.win],'#fff','#fff3c4'])}))}
    else if(R.kind==='ok'){sides[R.win].classList.add('win');sides[1-R.win].classList.add('lose');$$('#lamps i').forEach((l,k)=>lamp(k,'t',TCOL[R.win]));semt(`¡${NAMES[R.win]}!`,'wn',TCOL[R.win]);sf('bz'+R.win,.9);spk($('.sav',sides[R.win]),26,[TCOL[R.win],'#fff','#fff3c4'])}
    else{semt('Nadie tocó','')}}
  let h='';
  if(R.kind==='foul'){const f=R.foul;h=`<h3>Se adelantó</h3><p class="foulx">${esc(f.name)} (${NAMES[f.team]}) tocó <b>${sec(f.before)}</b> antes del ¡YA!</p><p class="verdict">Le toca a ${NAMES[R.win]}</p>`}
  else if(R.kind==='ok'){const L=R.list.slice(0,8),b=L[0],o=R.list.find(p=>p.team!==b.team);
    h=`<h3>🏇 Foto finish</h3>`+raceHTML(L,H.av,TCOL)+
      `<p class="verdict">${o?`¡${esc(b.name)} le ganó a ${NAMES[o.team]} por ${sec(o.rt-b.rt)}!`:`¡${esc(b.name)} fue el más rápido!`}</p>`+
      (R.rec?(R.rec.nuevo?`<span class="rec">¡Nuevo récord! ${sec(R.rec.rt)}</span>`:`<span class="rc">Récord: ${sec(R.rec.rt)} (${esc(R.rec.name)})</span>`):'')}
  else h=`<h3>Nadie tocó</h3><p class="verdict">Toquen “Otra vez” para repetir.</p>`;
  box.innerHTML=h;box.hidden=false;if(first&&!RM()){box.animate([{opacity:0,transform:'translateY(20px) scale(.95)'},{opacity:1,transform:'none'}],{duration:420,delay:R.kind==='foul'?900:300,fill:'backwards',easing:'cubic-bezier(.3,1.4,.5,1)'})}
  /* carrera de caballitos: arranca cuando aparece la tarjeta; si alguien tocó tarde, sigue donde iba */
  if(R.kind==='ok'){const L=R.list.slice(0,8),tok=++H.raceTok;if(first)H.raceAt=performance.now()+(RM()?0:300);const v=$('.verdict',box),snd=()=>sf(R.rec&&R.rec.nuevo?'rec':'fin',.7);
    if(first&&!RM())v.style.opacity=0;
    const go=()=>{if(tok!==H.raceTok)return;const rr=raceRun(box,L,!RM(),snd,Math.max(0,performance.now()-H.raceAt));if(first&&!rr.first)snd();
      if(first&&rr.first)later(rr.first+150,()=>{v.style.opacity='';v.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.3,1.5,.5,1)'})});else v.style.opacity=''};
    const w=H.raceAt-performance.now();if(w>0)later(w,go);else go()}}
function backToLobby(){if(H.phase==='arm'||H.phase==='go')bcast({t:'cancel'},1);clearHT();H.phase='lobby';showArena(false);$('#go').disabled=false;$('#go').textContent='¡Probar botones!';drawTeams()}
/* escoger animalito de cada equipo */
let SHEET=0;
function openSheet(t){if(t==='me'){myAvSheet();return}SHEET=t;{const ao=$('#avorg');if(ao)ao.hidden=true}const s=$('#avsheet');s.style.setProperty('--tc',TCOL[t]);$('#avtitle').textContent='Animalito de '+NAMES[t];
  $('#avg').innerHTML=avList(H.av).map(a=>`<button type="button" data-av="${a.id}" aria-pressed="${H.av[t]===a.id}" class="${H.av[1-t]===a.id?'taken':''}${a.secret?' av-sec':''}" ${H.av[1-t]===a.id?'disabled':''}><i>${avSVG(a.id)}</i>${a.n}</button>`).join('');s.hidden=false}
/* truco secreto: tocar 5 veces el título de la hoja */
$('#avtitle').addEventListener('click',()=>avSecretTap($('#avtitle'),()=>{openSheet(SHEET);sf('rec',.8);toast('🥚 ¡Encontraste los íconos secretos!');$$('#avg .av-sec').forEach((b,k)=>{b.classList.add('av-new');later(k*140,()=>spk(b,14,['#ffd23f','#fff','#ff5c9a']))})}));
/* tu animalito (jugador) */
function myAvSheet(){SHEET='me';const s=$('#avsheet');s.style.setProperty('--tc',TCOL[P.team>=0?P.team:0]);$('#avtitle').textContent='Tu animalito';
  $('#avg').innerHTML=avList([P.av]).map(a=>`<button type="button" data-av="${a.id}" aria-pressed="${P.av===a.id}" class="${a.secret?'av-sec':''}"><i>${avSVG(a.id)}</i>${a.n}</button>`).join('');avOrgDraw();s.hidden=false}
/* de dónde sale el animalito que traes */
function avOrgDraw(){let e=$('#avorg');if(!e){e=document.createElement('p');e.id='avorg';e.className='prof-org';$('#avg').after(e)}const a=AVM[P.av];e.hidden=SHEET!=='me'||!a;if(!a)return;
  e.textContent=a.lg&&LGM[a.lg]?`🏅 Animalito del logro «${LGM[a.lg].n}» (${RAR[lgR(a.lg)].n}): ${LGM[a.lg].d}`:shopIt('av',P.av)?cosOrigin('av',P.av):a.secret?'🤫 Animalito secreto: lo encontraste tocando 5 veces el título de esta hoja':'🐾 Gratis para todos'}
function myAvSet(id){if(!AVM[id])return;P.av=id;LS.set('bt-myav',id);try{avOrgDraw()}catch(e){}if(id==='potra')try{helStep(1)}catch(e){}try{psSaved(PF,id)}catch(e){}drawMe();preAnimals([id]);if(MODE==='play')meSend();animal(id,.7);if(!$('#prof').hidden)profDraw()}
$('#myavb').addEventListener('click',()=>{ac();loadSounds();myAvSheet()});
$('#me').addEventListener('click',()=>{if(MODE!=='play'||['arm','go','wait'].includes(P.phase)||!$('#ask').hidden)return;ac();loadSounds();profOpen()});
$('#avg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(SHEET==='me'){myAvSet(b.dataset.av);myAvSheet();return}H.av[SHEET]=b.dataset.av;LS.set('bt-av',H.av);openSheet(SHEET);drawTeams();bcastState()});
$('#avclose').addEventListener('click',()=>{$('#avsheet').hidden=true});
$('#avsheet').addEventListener('click',e=>{if(e.target.id==='avsheet')$('#avsheet').hidden=true});
$('#teams').addEventListener('click',e=>{const b=e.target.closest('.tav');if(b)openSheet(+b.dataset.t)});
$('#rule').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;H.foul=b.dataset.r==='foul';LS.set('bt-foul',H.foul);drawRule();bcastState()});
$('#go').addEventListener('click',hostGo);
$('#lobbyb').addEventListener('click',backToLobby);
$('#hback').addEventListener('click',hostStop);

/* ===================== JUGADOR ===================== */
const P={net:null,code:'',bi:-1,name:LS.get('bt-name',''),uid:LS.get('bt-uid',null)||rid(),team:-1,st:null,phase:'idle',r:0,T:[],yaAt:0,lock:0,q:0,foul:true,
  lastHost:0,helloT:0,probeT:0,rt:0,resT:0,lateUntil:0,found:false};
LS.set('bt-uid',P.uid);
const ptp=k=>NS+P.code+'/'+k;
function playStart(code,name,bi){MODE='play';P.code=code;P.name=name;P.st=null;P.found=false;LS.set('bt-name',name);const sv=LS.get('bt-team',null);P.team=sv&&sv.code===code?sv.team:-1;P.spec=!!(sv&&sv.code===code&&sv.spec);
  show('play');wake();drawMe();setStat('#pstat','Conectando…','');$('#pick').hidden=true;$('#pad').hidden=false;P.phase='idle';padState('idle','Conectando con la pantalla grande…',`Partida ${code}`);
  if(P.net)P.net.close();dropP();
  /* si el link trae el servidor, se usa ese; si no, se prueban uno por uno hasta encontrar la pantalla grande */
  P.bi=bi>=0?bi:0;P.fixed=bi>=0;
  P.net=Net({id:'p'+P.uid.slice(0,8),bi:P.bi,rotate:!P.fixed,subs:[ptp('a'),ptp('p/'+P.uid),ptp('up')],onMsg:playMsg,
    onUp:bi=>{P.bi=bi;P.upAt=performance.now();setStat('#pstat','Buscando la pantalla grande…','');hello();clearTimeout(P.probeT);if(!P.fixed)P.probeT=later(4500,probe)},
    onDown:()=>{setStat('#pstat','Sin internet, reintentando…','bad')}});
  clearInterval(P.helloT);P.helloT=setInterval(()=>{if(!P.net||!P.net.up)return;
    if(!P.found||performance.now()-P.lastHost>7000){if(P.found)setStat('#pstat','Se perdió la pantalla grande…','bad');hello();
      /* la pantalla grande pudo cambiarse de servidor: después de un rato se busca en los demás */
      if(P.fixed&&BROKERS.length>1&&performance.now()-(P.found?P.lastHost:P.upAt||performance.now())>16000){P.fixed=false;P.found=false;clearTimeout(P.probeT);P.probeT=later(300,probe)}}},2500)}
/* no está la pantalla grande en este servidor: probar el siguiente */
function probe(){if(P.found||MODE!=='play'||!P.net)return;const nb=(P.bi+1)%BROKERS.length;if(BROKERS.length>1){P.net.switchTo(nb)}
  padState('idle',`Buscando la partida ${P.code}…`,'Revisen que la pantalla grande esté abierta y que el código sea el mismo.');
  clearTimeout(P.probeT);P.probeT=later(5000,probe)}
function hello(){if(P.net)P.net.pub(ptp('h'),{t:'hello',u:P.uid,name:P.name,team:P.team,av:myAvF(),spec:P.spec?1:0,eq:PF.eq,md:mdSend(),dp:dpSend(),seen:SEEN.slice(-400),x:xSend()},1)}
function xSend(){try{return window.__btX?window.__btX():undefined}catch(e){return undefined}}
function psend(m,q){if(dcLive()){try{P.dc.send(JSON.stringify(m));return}catch(e){}}if(P.net)P.net.pub(ptp('h'),{...m,u:P.uid},q||0)}
/* siempre por el servidor (para mandar la foto cuando la conexión directa no contestó) */
function psendNet(m,q){if(P.net)P.net.pub(ptp('h'),{...m,u:P.uid},q||0);else psend(m,q)}
function dropP(){try{P.pc&&P.pc.close()}catch(e){}P.pc=null;P.dc=null}
setInterval(()=>{if(MODE==='play'&&dcOpen(P.dc)&&performance.now()-(P.dcAt||0)>10000){dropP();later(1500,()=>{if(MODE==='play'&&P.found&&!P.pc)playRTC()})}},3000);
async function playRTC(){if(!RTC_OK||P.pc||MODE!=='play')return;const pc=new RTCPeerConnection({iceServers:ICE});P.pc=pc;const dc=pc.createDataChannel('b',{ordered:true});
  dc.onopen=()=>{if(P.pc!==pc)return;P.dc=dc;P.dcAt=performance.now();P.rtcN=0;setStat('#pstat','Conectado directo','ok');later(800,async()=>{const k=await pathType(pc);if(P.dc===dc)setStat('#pstat',k==='relevo'?'Conectado por relevo':k==='casa'?'Conectado directo (Wi-Fi)':'Conectado directo','ok')})};dc.onclose=()=>{if(P.dc===dc){P.dc=null;setStat('#pstat','Conectado','ok');later(4000,()=>{if(P.pc===pc){dropP();playRTC()}})}};
  dc.onmessage=ev=>{if(P.dc===dc)P.dcAt=performance.now();let x;try{x=JSON.parse(ev.data)}catch(e){return}if(x&&typeof x==='object')playMsg('dc',x)};
  try{await pc.setLocalDescription(await pc.createOffer());await gathered(pc,2500);if(P.pc!==pc)return;psend({t:'rtc-offer',sdp:pc.localDescription.sdp},1)}catch(e){dropP();return}
  /* si en 12 s no se abrió, sigue por el servidor y lo vuelve a intentar más tarde: 15, 30, 45 y 60 s y luego cada 90 s
     (v91: antes, tras 4 intentos ya no volvía a probar en toda la partida; al cambiar de app se gastaban solos). Le avisa a
     la pantalla qué caminos encontró este celular para que salga en el registro de red de la sala. */
  later(12000,()=>{if(P.pc===pc&&!dcOpen(dc)){psend({t:'rtc-fail',c:rtcTypes(pc.localDescription&&pc.localDescription.sdp),s:pc.iceConnectionState||''});dropP();P.rtcN=(P.rtcN||0)+1;rtcRetry(15000*Math.min(P.rtcN,4)+(P.rtcN>4?30000:0))}})}
function rtcRetry(ms){clearTimeout(P.rtcT);P.rtcT=later(ms,()=>{if(MODE==='play'&&P.found&&!P.pc&&!dcOpen(P.dc)){if(document.hidden)rtcRetry(5000);else playRTC()}})}
/* al regresar a la app o volver el internet, se intenta de nuevo luego luego */
['visibilitychange','online'].forEach(ev=>(ev==='online'?window:document).addEventListener(ev,()=>{if(!document.hidden&&MODE==='play'&&P.found&&!P.pc&&!dcOpen(P.dc))rtcRetry(1500)}));
/* tu propio animalito (cada jugador escoge el suyo; se guarda en este celular) */
P.av=(a=>(a=avFix(a),AVM[a]?(LS.set('bt-myav',a),a):(()=>{const L=AVS3.filter(x=>!x.secret&&!x.lg&&!x.shop);const r=L[Math.floor(Math.random()*L.length)].id;LS.set('bt-myav',r);return r})()))(LS.get('bt-myav',''));
const myAv=()=>P.av;
function drawMe(){const t=P.team,v=$('#v-play');v.classList.toggle('t1',t===1);
  {const me=$('#me'),h=`<i class="me-av${auraCls(PF.eq.a)+msCls(PF.eq)}">${avSVG(myAvF())}</i>`+`<span><span class="me-n">${esc(P.name)}</span><small><span class="me-tm">${t>=0?NAMES[t]:P.spec?'👀 Viendo':'Sin equipo'}</span>${PF.eq.t?`<span class="me-ti">&nbsp;· <b class="${titCls(PF.eq.t)}">${titH(PF.eq.t,lgTitle(PF.eq.t),1)}</b></span>`:''}</small></span>`;
   if(me.__mh!==h||!me.firstChild){me.__mh=h;me.innerHTML=h}}
  $('#pav').innerHTML=avSVG(myAvF());$('#myavi').innerHTML=avSVG(myAvF());coinDraw();
  $('#chteam').hidden=!P.found}
function playMsg(topic,m){
  if(topic.endsWith('/up')){if(m.t==='up'&&!P.found)hello();return}
  P.lastHost=performance.now();
  if(m.t==='ping'){psend({t:'pong',ts:m.ts,pt:performance.now()});return}
  if(m.t==='off'){if(isFinite(+m.off))P.hoff=+m.off;return}
  if(m.t&&m.t.startsWith('adm-')){admMsg(m);return}
  if(m.t==='ev'){const f=$('#gvf');if(VERok&&f.contentWindow)try{f.contentWindow.postMessage({t:'ev',e:m,_d:isFinite(P.hoff)?performance.timeOrigin-P.hoff:null},'*')}catch(e){}return}
  if(m.t==='who'){hello();return}
  if(m.t==='x'){if(window.__btXm)try{window.__btXm(m)}catch(e){}return}
  if(m.t==='rtc-answer'){if(P.pc&&typeof m.sdp==='string'&&P.pc.signalingState==='have-local-offer')P.pc.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>dropP());return}
  if(m.t==='state'){const firstFound=!P.found,prevT=P.team;P.found=true;setNames(m.names);if(m.info&&m.info.text)P.info=m.info;if(Array.isArray(m.av))preAnimals(m.av);clearTimeout(P.probeT);P.st=m;P.foul=!!m.foul;if(m.team===0||m.team===1){P.team=m.team;P.spec=false;$('#v-play').classList.remove('spec')}else if(m.team===-1)P.team=-1;
    if(!dcOpen(P.dc))setStat('#pstat','Conectado por servidor','ok');drawMe();admHello();admUI();if(firstFound)later(300,playRTC);
    if(P.phase==='idle'||P.phase==='res'){if(P.team<0){if(P.spec)showSpec();else showPick()}else if(P.picking&&prevT<0&&!firstFound){showPad();toast('La pantalla del juego te puso en '+NAMES[P.team]+'.')}else if(P.picking)drawPick();else if(firstFound)showPad();else gvShow()}else drawPick();return}
  if(m.t==='info'){P.info={text:m.text,sub:m.sub||''};if(P.found&&P.phase==='idle'&&!$('#pad').hidden){$$('#plamps i').forEach(l=>{l.className='';l.style.removeProperty('--wc')});padState('idle',P.info.text,P.info.sub)}return}
  if(!P.found)return;
  if(m.t==='view'){gvDraw(m);wphView(m);return}
  if(m.t==='wspin'){wphSpin(m);return}
  if(m.t==='warn'){warnMe(+m.team);return}
  if(m.t==='fin'){finMe(m);return}
  if(m.t==='cmdno'){toast(m.why||'Ahorita no se puede');vib([40,40,40]);return}
  if(m.t==='cmdok'){vib(30);return}
  if(m.t==='cmdwait'){toast('🤫 Silenciando…');return}
  if(m.t==='hint'){if(m.a===AK.id){const h=$('#askhint');h.textContent=m.text;h.hidden=false;if(!RM())h.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.6},{transform:'none'}],{duration:420})}return}
  if(m.t==='askpause'){askPause(m.a);return}
  if(m.t==='askresume'){askResume(m.a,+m.sec,+m.end);return}
  if(m.t==='chat'){if(m.on)chatOpen(m);else chatClose(m);return}
  if(m.t==='pe'){onPe(m);return}
  if(m.t==='enc'){encShow(m);return}
  if(ENCID!=null&&/^(arm|ask|wspin|view|fl|ev|chat|cancel|res|fin)$/.test(m.t)){const d=$('#encb');if(d)d.hidden=true;ENCID=null}
  if(m.t==='arb'){if(m.adm)arbShow(m);return}
  if(m.t==='arbx'){if(ARBID===m.id){ARBID='';$('#arbm')&&($('#arbm').hidden=true)}return}
  if(m.t==='phk'){phxGot(m.pk);return}
  if(m.t==='wphoto'){phGot(m.img,m.by);return}
  if(m.t==='wph'){phIn(m);return}
  if(m.t==='long'){longDraw(m);return}
  if(m.t==='wphok'){if(PHW){clearTimeout(PHW.t);PHW=null}$('#finphnote').textContent='¡Ya sale en la pantalla grande!';return}
  if(m.t==='wphno'){if(PHW){clearTimeout(PHW.t);PHW=null}$('#finphnote').textContent=m.r==='fin'?'La pantalla grande ya no está en el final de la partida, pero aquí la puedes guardar.':'No se pudo abrir en la pantalla grande (¿entraste con el QR de esta partida?).';return}
  if(m.t==='fl'){flpMsg(m);return}
  if(m.t==='chatm'){chatAdd(m);return}
  if(m.t==='chtyp'){if(m.id===CH.id&&m.uid!==P.uid)CH.ty[m.uid]={name:String(m.name||''),at:performance.now()};return}
  if(m.t==='chclaim'){if(m.id===CH.id){CH.claim={u:m.uid,name:String(m.name||'')};chatClaimDraw();if(m.uid===P.uid)vib([30,30,60])}return}
  if(m.t==='chatclk'){if(m.id===CH.id){chatClk(m.end||null,+m.sec||0);$('#chatok').hidden=CH.kind==='robo'&&!CH.end;if(!$('#chat').classList.contains('min'))chatOpenSub();if(CH.end){vib([60,40,60]);sf('cmd',.8);chatMin(false)}}return}
  if(m.t==='ren'){const v=nmCheck(m.n);if(!v[0])nmClaim(v[1]).then(r=>{if(r){toast(`El anfitrión te quiso poner «${v[1]}», pero ese nombre ya es de alguien más.`);meSend();return}nmSet(v[1],1);toast(`El anfitrión te cambió el nombre a «${v[1]}»`)});return}
  if(m.t==='kick'){playStop();toast('La pantalla del juego te sacó de la sala.');return}
  if(m.t==='ask'){showAsk(m);return}if(m.t==='asked'||m.t==='judged'||m.t==='close'||m.t==='lock'){askMsg(m);return}
  if(m.t==='arm'){hideAsk();arm(m)}else if(m.t==='res')onRes(m);else if(m.t==='cancel'){clearPT();P.phase='idle';hideRes();showPad();padState('idle','Esperen la siguiente ronda','')}}
function drawPick(){const st=P.st;$('#pteams').innerHTML=st?[0,1].map(t=>`<button type="button" data-t="${t}" style="--tc:${TCOL[t]}" aria-pressed="${P.team===t}"><i>${avSVG(st.av[t])}</i><b>${NAMES[t]}</b><small>${st.counts[t]} ${st.counts[t]===1?'jugador':'jugadores'}</small></button>`).join(''):'<p>Conectando…</p>'}
function showPick(){P.picking=true;$('#v-play').classList.remove('spec');rxShow();drawPick();$('#pick').hidden=false;$('#pad').hidden=true;gvShow();tutFirst()}
/* tutorial con imágenes: sale solo la primera vez que alguien nuevo (sin partidas) llega a escoger equipo */
function tutFirst(){try{if(localStorage.getItem('bt-tuto'))return;localStorage.setItem('bt-tuto','1');if(((PF.c||{}).games|0)>0)return;setTimeout(()=>{if(!$('#pick').hidden&&$('#tut').hidden)tutOpen()},700)}catch(e){}}
function showPad(){P.picking=false;rxShow();$('#pick').hidden=true;$('#pad').hidden=false;drawMe();gvShow();if(P.phase==='idle'){if(P.info)padState('idle',P.info.text,P.info.sub);else padState('idle','Esperen la siguiente ronda','Cuando la pantalla grande empiece, aquí sale el semáforo')}}
function padState(cls,msg,sub){$('#pad').className='pad '+cls;$('#v-play').dataset.pad=cls;$('#pmsg').textContent=msg;if(sub!=null)$('#psub').textContent=sub}
function plamp(k,c){const l=$$('#plamps i')[k];l.className=c;if(!RM())l.animate([{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:220})}
function clearPT(){P.T.forEach(clearTimeout);P.T=[];clearTimeout(P.q);P.q=0}
function arm(m){clearPT();hideRes();const now0=performance.now(),base=typeof m.at==='number'&&m.at-now0>m.d*.3&&m.at-now0<m.d+3000?m.at-m.d-now0:0;
  P.r=m.r;P.rt=0;P.lateUntil=0;P.foul=!!m.foul;P.phase='wait';P.lock=0;P.yaAt=now0+base+m.d;
  if(P.team<0){if(P.spec)showSpec();else showPick();return}showPad();
  /* cara a cara: pasan dos al botón y los demás miran */
  if(typeof m.watch==='string'){P.phase='watch';$$('#plamps i').forEach(l=>{l.className='';l.style.removeProperty('--wc')});padState('watch','🥊 Cara a cara',m.watch?`Pasan al botón: ${m.watch}. Tú mira la pantalla.`:'Esta vez pasan otros: mira la pantalla.');return}$$('#plamps i').forEach(l=>{l.className='';l.style.removeProperty('--wc')});
  padState('wait','Prepárense…',P.foul?'Si tocas antes del ¡YA!, tu equipo pierde el turno':'Esperen la luz verde');
  m.lights.forEach((ms,k)=>P.T.push(later(Math.max(0,base+ms),()=>{if(P.phase==='wait'){plamp(k,'r');sf('lr',.35)}})));
  P.T.push(later(Math.max(0,base+m.d),()=>{if(P.phase!=='wait')return;P.phase='go';P.yaAt=performance.now();$$('#plamps i').forEach(l=>l.className='g');padState('go','¡YA!','¡Toca el botón!');sf('ya',.7);vib(70);
    /* el tiempo cuenta desde que el ¡YA! de verdad sale en la pantalla (no desde que se mandó a dibujar) */
    requestAnimationFrame(ts=>{if(P.phase==='go')P.yaAt=Math.max(P.yaAt,ts)})}))}
/* menos de 0.1 s después del ¡YA! nadie reacciona: eso es adivinar */
const MIN_RT=80;
function press(ts,pt){const pn=performance.now(),now=ts>0&&ts<=pn&&pn-ts<300?ts:pn,dome=$('#dome');
  if(P.phase==='watch'){vib(20);if(!RM())shake(dome);$('#psub').textContent='Esta vez no te toca: es cara a cara';return}
  /* si el dedo tocó justo antes del ¡YA! (aunque el celular lo procese después), cuenta como antes */
  if(P.phase==='go'&&now<P.yaAt-5){P.phase='wait';if(!P.foul){P.phase='go';P.lock=now+400;animal(myAv(),.7);vib(25);shake(dome);$('#psub').textContent='¡Muy pronto! Espera tantito y vuelve a tocar';return}}
  if(P.phase==='go'&&!P.foul&&(P.lock>now||now-P.yaAt<MIN_RT)){if(P.lock<=now){P.lock=now+400;animal(myAv(),.7)}vib(25);shake(dome);$('#psub').textContent='¡Muy pronto! Espera tantito y vuelve a tocar';return}
  if(P.phase==='go'){
    P.phase='sent';P.rt=now-P.yaAt+bzComp(pt);psend({t:'press',r:P.r,rt:P.rt},1);tick();vib(30);padState('sent','¡Listo!',`Tu tiempo: ${sec(P.rt)}`);$('#pcapt').textContent=sec(P.rt);spk(dome,22,['#fff','#fff3c4',getComputedStyle($('#v-play')).getPropertyValue('--tc')]);return}
  if(P.phase==='wait'){
    if(P.foul){P.phase='early';psend({t:'early',r:P.r,before:Math.max(0,P.yaAt-now)},1);animal(myAv(),1);vib([60,40,60]);padState('early','¡Te adelantaste!',`Tocaste ${sec(Math.max(0,P.yaAt-now))} antes del ¡YA! · esperen el resultado`);shake(dome);return}
    if(P.lock>now)return;P.lock=now+400;animal(myAv(),.7);vib(25);shake(dome);$('#psub').textContent='¡Todavía no! Espera la luz verde';return}
  if(P.phase==='res'&&now<P.lateUntil){P.lateUntil=0;P.rt=now-P.yaAt+bzComp(pt);psend({t:'press',r:P.r,rt:P.rt},1);tick();vib(30);const ps=$$('#pres p');if(ps.length)ps[ps.length-1].textContent=`Tu tiempo: ${sec(P.rt)}`;return}
  if(P.phase==='idle'){tick();if(!RM())dome.animate([{transform:'scale(1)'},{transform:'scale(.95)'},{transform:'scale(1)'}],{duration:180})}}
function onRes(m){try{pfRes(m)}catch(e){}if(m.r!==P.r){if(P.phase!=='idle')return;P.r=m.r}clearPT();const me=P.team,first=P.phase!=='res';if(P.phase==='go')P.lateUntil=performance.now()+1500;P.phase='res';let cls,big,txt,sub='',av=me>=0&&P.st?P.st.av[me]:null;
  if(m.kind==='foul'){const f=m.foul;if(f.team===me){cls='foul';big='¡Se adelantaron!';txt=(f.uid===P.uid?'Te adelantaste ':`${f.name} se adelantó `)+sec(f.before)+'. Le toca al otro equipo.'}
    else{cls='win';big='¡Les toca!';txt=`${f.name} (${NAMES[f.team]}) se adelantó ${sec(f.before)}.`}}
  else if(m.kind==='none'){cls='lose';big='Nadie tocó';txt='Otra vez será.'}
  else{const L=m.list,pos=L.findIndex(x=>x.uid===P.uid),won=m.win===me;cls=won?'win':'lose';big=won?'¡Ganaron!':'¡Uy, casi!';if(!won&&P.st)av=P.st.av[m.win];
    txt=won?(pos===0?`¡Fuiste el más rápido! ${sec(L[0].rt)}`:`${L[0].name} tocó primero: ${sec(L[0].rt)}`):`Ganó ${NAMES[m.win]}: ${L[0].name} en ${sec(L[0].rt)}`;
    if(pos>0)sub=`Tu tiempo: ${sec(L[pos].rt)} · lugar ${pos+1} de ${L.length}`;else if(pos<0)sub=P.rt?`Tu tiempo: ${sec(P.rt)}`:'No alcanzaste a tocar';}
  showRes(cls,big,txt,sub,av);let hold=4500;
  /* la carrera de caballitos también en tu celular (tu caballito va marcado) */
  if(m.kind==='ok'&&Array.isArray(m.list)&&m.list.length&&P.st){const r=$('#pres'),L=m.list.slice(0,6);r.classList.add('hasrace');r.insertAdjacentHTML('beforeend',raceHTML(L,P.st.av,TCOL,P.uid));
    if(first||!isFinite(P.raceAt))P.raceAt=performance.now()+250;const tok=P.raceTok=(P.raceTok||0)+1,el=performance.now()-P.raceAt,cel=()=>{}/* v75: sin celebración del botón (ahora son entradas en la sala) */,go=()=>{if(tok===P.raceTok){const rr=raceRun(r,L,!RM(),cel,Math.max(0,performance.now()-P.raceAt));if(!rr.first)cel()}};
    if(el<0)later(-el,go);else go();hold=Math.max(hold,P.raceAt-performance.now()+Math.min(2800,1000+(L[L.length-1].rt-L[0].rt)*4)+1800)}
  if(first){if(cls==='win')sf('bz'+me,.85);else if(cls==='foul'&&m.foul.uid!==P.uid)animal(myAv(),.8);vib(cls==='win'?[40,40,80]:60)}
  clearTimeout(P.resT);P.resT=later(hold,()=>{hideRes();if(P.phase==='res'){P.phase='idle';showPad()}})}
function showRes(cls,big,txt,sub,av){const r=$('#pres');r.className='pres '+cls;r.innerHTML=(av?avSVG(av):'')+`<b>${esc(big)}</b><p>${esc(txt)}</p>`+(sub?`<p>${esc(sub)}</p>`:'');r.hidden=false;if(!RM()){pop($('.l3-svg',r),600);r.animate([{opacity:0},{opacity:1}],{duration:250})}}
function hideRes(){clearTimeout(P.resT);$('#pres').hidden=true}
function onDome(e){const d=$('#dome');if(MODE!=='play'||$('#pad').hidden)return false;const r=d.getBoundingClientRect();if(!r.width)return false;return Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))<=r.width/2}
document.addEventListener('pointerdown',e=>{if(MODE!=='play'||!$('#ask').hidden||e.target.closest('button,input,a,.pbar'))return;if(!onDome(e))return;e.preventDefault();const p=$('#pad');if(P.phase==='go'||P.phase==='idle')p.classList.add('press');press(e.timeStamp,e.pointerType)},{passive:false});
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>$('#pad').classList.remove('press')));
$('#pteams').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ac();loadSounds();P.team=+b.dataset.t;P.spec=false;$('#v-play').classList.remove('spec');LS.set('bt-team',{code:P.code,team:P.team});psend({t:'team',team:P.team},1);tick();showPad()});
$('#gvch').addEventListener('click',e=>$('#chteam').click());
$('#chteam').addEventListener('click',e=>{e.stopPropagation();if(P.phase==='wait'||P.phase==='go'||P.phase==='sent'||P.phase==='early'){toast('Espera a que termine la ronda para cambiarte.');return}
  if(!P.found){toast('Primero se tiene que conectar con la pantalla grande.');return}showPick()});
addEventListener('pagehide',()=>{if(MODE==='play')psend({t:'bye'},0)});

/* nombres de los equipos que pone la pantalla del juego */
function setNames(n){if(!Array.isArray(n)||n.length!==2)return;let ch=false;[0,1].forEach(t=>{const v=String(n[t]||'').slice(0,14);if(v&&NAMES[t]!==v){NAMES[t]=v;ch=true}});
  if(!ch)return;[0,1].forEach(t=>$('#gvt'+t+' b').textContent=NAMES[t]);drawMe();if(P.picking)drawPick()}
/* salir de la partida (por ejemplo si la pantalla del juego te saca) */
function playStop(){$('#rxbar').hidden=true;clearInterval(P.helloT);clearTimeout(P.probeT);clearPT();hideAsk();hideRes();if(P.net){const n=P.net;P.net=null;later(200,()=>{try{n.close()}catch(e){}})}dropP();
  MODE='';P.found=false;GV=null;gvShow();LS.set('bt-team',null);location.hash='';show('home')}

/* ===================== EL JUEGO EN EL CELULAR (modo celulares) ===================== */
let GV=null;
function boing(){if(!AC)return;try{const t=AC.currentTime+.02,s=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();s.type='sine';s.frequency.setValueAtTime(380,t);s.frequency.exponentialRampToValueAtTime(90,t+.55);
  l.frequency.value=12;lg.gain.value=11;l.connect(lg);lg.connect(s.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.62);s.connect(g);g.connect(OUT);s.start(t);l.start(t);s.stop(t+.7);l.stop(t+.7)}catch(e){}}
/* vista propia del celular (sin la copia de la tele en un iframe: más ligera y no se congela); bt-gvn=0 regresa a la de antes */
let GVN=LS.get('bt-gvn',1)!==0;
const gvOn=()=>!!(GV&&GV.on&&P.found&&(P.team>=0||P.spec)&&!P.picking);
function gvShow(){const on=gvOn();$('#gv').hidden=!on;$('#v-play').classList.toggle('gvon',on);
  $('#v-play').classList.toggle('gvn',GVN);document.body.classList.toggle('gvn-on',on&&GVN);if(on&&!GVN){const f=$('#gvf');if(!f.dataset.on){f.dataset.on=1;VW.at=performance.now();f.src='ver.html';FILES2.forEach(loadOne)}}if(on&&GVN&&!VW.snd){VW.snd=1;FILES2.forEach(loadOne)}drawCmdBar()}
let VERok=false;
/* _d convierte la hora de la pantalla del juego a hora real (así el juego en vivo puede ir exactamente al mismo paso) */
function verSend(v){const f=$('#gvf');if(isFinite(P.hoff))v._d=performance.timeOrigin-P.hoff;if(VERok&&f.contentWindow)try{f.contentWindow.postMessage({t:'view',v},'*');if(!VW.pend&&!document.hidden)VW.pend=performance.now()}catch(e){}}
/* v94: vigilante del juego en vivo (lo pidió el dueño: «a veces se traba en una imagen»). La vista (ver.html) contesta ver-ok a cada
   mensaje; si en 6 s no contestó lo que se le mandó (se congeló) o truena 3 veces en 15 s, se recarga sola sin salir de la sala
   (como mucho una vez cada 20 s; por errores, una vez cada 2 min: lo demás de la vista se sigue actualizando igual) y la tele lo anota en el registro de red de la sala. Y si el botón de este celular se quedó
   esperando mientras la tele ya está en otra cosa (se perdió el aviso), se acomoda solo. */
const VW={pend:0,errs:[],rl:-1e9,erl:-1e9,at:0,stk:0,n:0};
function verReload(why,m){const f=$('#gvf'),now=performance.now();if(!f||!f.dataset.on||now-VW.rl<20000)return false;VW.rl=now;VW.n++;VW.pend=0;VW.errs=[];VERok=false;VW.at=now;
  try{psend({t:'vlog',k:why,m:String(m||'').slice(0,100),n:VW.n})}catch(e){}f.src='about:blank';later(60,()=>{f.src='ver.html'});return true}
document.addEventListener('visibilitychange',()=>{VW.pend=0});
setInterval(()=>{if(MODE!=='play')return;const now=performance.now(),f=$('#gvf');
  if(gvOn()&&!document.hidden&&f&&f.dataset.on){if(VERok&&VW.pend&&now-VW.pend>6000)verReload('frozen');else if(!VERok&&VW.at&&now-VW.at>15000){VW.at=now;verReload('noload')}}
  const stuck=(P.phase==='wait'||P.phase==='go'||P.phase==='sent'||P.phase==='early')&&GV&&['play','steal','done','end'].includes(GV.ph);
  if(stuck){if(!VW.stk)VW.stk=now;else if(now-VW.stk>6000){VW.stk=0;clearPT();P.phase='idle';hideRes();showPad();try{psend({t:'vlog',k:'pad'})}catch(e){}}}else VW.stk=0},2000);
/* Perfil → «El juego en tu celular»: vista propia (ligera) o la copia de la tele */
function gvnDraw(){$('#gvnb').setAttribute('aria-pressed',String(GVN));$('#gvtb').setAttribute('aria-pressed',String(!GVN))}
function gvnSet(on){GVN=!!on;LS.set('bt-gvn',GVN?1:0);gvnDraw();const f=$('#gvf');if(GVN&&f.dataset.on){delete f.dataset.on;VERok=false;VW.pend=0;VW.at=0;f.src='about:blank'}gvShow();if(GV)gvDraw(GV);toast(GVN?'📱 Listo: vista del celular':'📺 Listo: se verá como en la tele')}
$('#gvnb').addEventListener('click',()=>gvnSet(true));$('#gvtb').addEventListener('click',()=>gvnSet(false));gvnDraw();
/* sonidos que pide la pantalla del juego en vivo */
function sfR(n,vol,rate){if(!AC||!BUF[n])return;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[n];s.playbackRate.value=rate||1;g.gain.value=vol==null?.85:vol;s.connect(g);g.connect(OUT);s.start()}catch(e){}}
addEventListener('message',e=>{const f=$('#gvf');if(!f||e.source!==f.contentWindow)return;const d=e.data||{};
  if(d.t==='ver-listo'){VERok=true;VW.pend=0;VW.at=0;if(GV)verSend(GV);return}
  if(d.t==='ver-ok'){VW.pend=0;return}
  if(d.t==='ver-err'){const now=performance.now();VW.errs=VW.errs.filter(x=>now-x<15000);VW.errs.push(now);if(VW.errs.length>=3&&now-VW.erl>120000&&verReload('err',d.m))VW.erl=now;return}
  if(d.t==='snd'&&gvOn()&&typeof d.n==='string'){if(d.n==='boing')boing();else{if(!BUF[d.n])loadOne(d.n);sfR(d.n,+d.vol||.85,+d.rate||1)}}});
/* v97 (lo pidió el dueño: «igual que en la tele»): letras de aeropuerto en la vista propia. Cada letra va en su cuadrito y, al
   salir, da vueltas antes de quedarse (pregunta y respuestas destapadas). En modo ligero o «menos movimiento» salen quietas. */
const GABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',GDIG='0123456789';let gvFlT=0;
const gvLite=()=>RM()||document.documentElement.classList.contains('lite');
function gvCells(t,bl){return String(t).toUpperCase().split(/\s+/).filter(Boolean).map(w=>`<span class="l2-w">${[...w].map(c=>`<span class="l2-c${bl?' bl':''}"><i>${bl?'':esc(c)}</i></span>`).join('')}</span>`).join(' ')}
/* destapa las letras de una caja con sus cuadritos en blanco; t0 = cuándo empieza, ws = espera entre palabras */
function gvFlip(box,t,t0,ws,snd,fin){const W=String(t).toUpperCase().split(/\s+/).filter(Boolean),L=[],tok=box._fk=(box._fk||0)+1;
  [...box.querySelectorAll('.l2-w')].forEach((w,wi)=>{const ch=[...(W[wi]||'')];[...w.querySelectorAll('.l2-c')].forEach((c,k)=>{const f=ch[k]||'',pool=/[0-9]/.test(f)?GDIG:/[A-ZÁÉÍÓÚÜÑ]/.test(f)?GABC:'';
    L.push({c,e:c.firstChild,f,pool,n:pool?3+Math.floor(Math.random()*3):0,st:t0+wi*ws+k*38,s:-1})})});
  if(snd&&!BUF.flap)loadOne('flap');const T0=performance.now();
  const tick=()=>{if(box._fk!==tok)return;const now=performance.now()-T0;let left=0,fl=0;
    for(const o of L){if(o.ok)continue;left++;if(now<o.st)continue;const s=Math.min(o.n,Math.floor((now-o.st)/55));if(s===o.s)continue;o.s=s;
      if(s>=o.n){o.e.textContent=o.f;o.c.classList.remove('bl');o.ok=1}else o.e.textContent=o.pool[Math.floor(Math.random()*o.pool.length)];
      fl++;if(o.e.animate)o.e.animate([{transform:'scaleY(1)'},{transform:'scaleY(.06)',offset:.45},{transform:'scaleY(1)'}],{duration:54})}
    if(fl&&snd&&!document.hidden){const n=performance.now();if(n-gvFlT>40){gvFlT=n;sfR('flap',.22,.9+Math.random()*.25)}}
    if(left)setTimeout(tick,28);else if(fin)fin()};
  tick()}
/* la pregunta: con letras de aeropuerto (como la tele); lo que no es pregunta («Esperando la pregunta…») sale normal */
function gvQ(v,anim){const p=$('#gvq'),q=v.q||'';if(p._q===q&&(q||p._w===v.ph))return;p._q=q;p._w=v.ph;
  if(!q){p._fk=(p._fk||0)+1;p.classList.remove('gv-fq');p.removeAttribute('aria-label');p.textContent=v.ph==='wheel'?'Están girando la ruleta…':'Esperando la pregunta…';return}
  const n=q.length;p.classList.add('gv-fq');p.classList.toggle('long',n>34&&n<=60);p.classList.toggle('xlong',n>60);p.setAttribute('aria-label',q);
  if(!anim||gvLite()||document.hidden){p._fk=(p._fk||0)+1;p.innerHTML=gvCells(q);if(anim)sf('flap2',.5);return}
  p.innerHTML=gvCells(q,1);gvFlip(p,q,700,280,1,()=>sf('flap2',.5))}
/* tamaño de letra de una respuesta del tablero según lo larga que es (el tablero puede estar escondido: no se puede medir) */
function gvAfs(a){const t=String(a).toUpperCase(),n=t.length,lw=Math.max(1,...t.split(/\s+/).map(w=>w.length)),W=Math.min(innerWidth,560)-112;
  let fs=Math.min(18,(W/n-2)/.9,(W/lw-2)/.9);if(fs<12.5)fs=Math.min(15,(W*2/n-2)/.9,(W/lw-2)/.9);return Math.max(10,Math.floor(fs*10)/10)}
function gvDraw(v){const old=GV;GV=v;gvShow();verSend(v);drawCmdBar();if(!$('#chat').hidden){chatRev();chatLive()}$('#v-play').classList.toggle('ingame',!!v.ph);if(!$('#ask').hidden)drawAskRev();if(!v.on)return;const snd=GVN&&!document.hidden&&!!old;
  [0,1].forEach(t=>{const se=$('#gvs'+t),sv=String(v.sc[t]);if(se.textContent!==sv)se.textContent=sv;if(P.st){const ae=$('#gva'+t),ak=P.st.av[t];if(ae._a!==ak){ae._a=ak;ae.innerHTML=avSVG(ak)}}
    const turn=v.ph==='steal'?1-v.ctl:v.ctl;$('#gvt'+t).classList.toggle('on',(v.ph==='play'||v.ph==='steal')&&turn===t);
    if(old&&old.sc[t]<v.sc[t]){sf('pts',.8);if(!RM())$('#gvt'+t).animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.3,1.6,.5,1)'})}});
  $('#gvb').textContent=v.bank||0;$('#gvm').textContent=(v.oro?'🥇 Pregunta de oro · ':'')+(v.m>1?'×'+v.m+' al final':'');$('#v-play').classList.toggle('oro',!!v.oro);$('#gvr').textContent='Ronda '+v.rn+(v.rr?' de '+v.rr:'');
  gvQ(v,snd);
  const n=v.n||0,rev=new Map((v.rev||[]).map(r=>[r[0],r])),b=$('#gvboard');
  if(b.children.length!==n||!old||old.q!==v.q)b.innerHTML=Array.from({length:n},(_,i)=>`<li data-i="${i}"><span class="gv-n">${i+1}</span><span class="gv-a"></span><b class="gv-p"></b></li>`).join('');
  [...b.children].forEach((li,i)=>{const r=rev.get(i),was=li.classList.contains('on');if(r&&!was){li.classList.add('on');const ga=$('.gv-a',li),an=snd&&!gvLite();
      ga.style.setProperty('--fs',gvAfs(r[1])+'px');ga.setAttribute('aria-label',r[1]);ga.innerHTML=gvCells(r[1],an);$('.gv-p',li).textContent=r[2];
      if(snd){sf(i===0?'top1':'ok1',.85);vib(40);if(an){li.animate([{transform:'rotateX(90deg)'},{transform:'rotateX(-12deg)',offset:.7},{transform:'none'}],{duration:520,easing:'ease-out'});gvFlip(ga,r[1],240,90,0)}}}
    else if(!r&&was){li.classList.remove('on');const ga=$('.gv-a',li);ga._fk=(ga._fk||0)+1;ga.textContent='';ga.removeAttribute('aria-label');$('.gv-p',li).textContent=''}});
  const x=v.x||0;$$('#gvx i').forEach((e,k)=>e.classList.toggle('on',k<x));
  if(snd&&old&&(v.x||0)>(old.x||0)){boing();vib([60,40,60]);if(!RM())shake($('#gvx'))}
  if(snd&&old&&old.say&&old.say.cls!=='miss'&&old.say.cls!=='time'&&v.say&&(v.say.cls==='miss'||v.say.cls==='time'))vib(50);
  const tn=v.ph==='end'?(v.sc[0]===v.sc[1]?'¡Empate!':`🏆 ¡Ganaron ${losN(v.sc[0]>v.sc[1]?0:1)}!`):v.ph==='steal'?`¡Roban ${losN(1-v.ctl)}!`:v.ph==='play'&&v.ctl>=0?`Contestan ${losN(v.ctl)}`:v.ph==='buzz'?'¡Botones!':v.ph==='done'?'Ronda terminada':v.ph==='q'?'Ahí viene la pregunta…':'';
  $('#gvturn').textContent=tn;
  const ck=v.ck||{left:15,run:false};$('#gvckn').textContent=ck.left;$('#gvck').classList.toggle('run',!!ck.run);$('#gvck').classList.toggle('hot',!!ck.run&&ck.left<=5);
  const sy=v.say,e=$('#gvsay');if(sy){e.hidden=false;e.className='gv-say '+sy.cls;
    e.textContent=sy.cls==='typing'?`${sy.who} está escribiendo…`:sy.cls==='hit'?`✓ ${sy.who}: “${sy.txt}” ¡Sí está!`:sy.cls==='miss'?`✕ ${sy.who}: “${sy.txt}” no está`:sy.cls==='dup'?`${sy.who}: “${sy.txt}” ya salió`:sy.cls==='time'?`¡Se le acabó el tiempo a ${sy.who}!`:`${sy.who} contestó: “${sy.txt}”`}else e.hidden=true;
  if(GVN)gvNat(v,old)}
/* lo que la vista propia agrega: de cuánto es la ronda, quién contesta (con sus cuadritos mientras escribe) y el aviso de robo */
function gvNat(v,old){const m=v.m||1;$('#gvr').textContent='Ronda '+v.rn+(v.rr?' de '+v.rr:'')+(m>1?' · Vale ×'+m:' · Vale ×1');$('#gvm').textContent=v.oro?'🥇 Pregunta de oro':'';
  const s=v.say,w=$('#gvwho');w.hidden=!s||!s.who;if(s&&s.who){w.className='gv-who '+s.cls;const ak=(s.av||'')+'|'+s.au;if(w._a!==ak){w._a=ak;$('#gvwav').className=auraCls(s.au==null?-1:s.au);$('#gvwav').innerHTML=avSVG(AVM[s.av]?s.av:'ajolote')}
    $('#gvwn').textContent=s.who;const t=$('#gvwt');let hh='';
    if(s.cls==='typing'){const bl=String(s.w||'').split(/[ ,]/).filter(Boolean).slice(0,6).map(n=>'<span>'+'<i></i>'.repeat(Math.max(1,Math.min(12,n|0)))+'</span>').join('');hh=bl?'<em>está escribiendo</em><span class="gv-bl">'+bl+'</span>':'<em>va a contestar…</em>'}
    else{const r={hit:'✅ ¡Sí está!',miss:'❌ No está en el tablero',dup:'🔁 Esa ya había salido',time:'⏰ Se le acabó el tiempo',said:'⏳ A ver…'}[s.cls]||'';hh=(s.txt?'<q>'+esc(String(s.txt))+'</q>':'')+'<em>'+r+'</em>'}
    if(t._h!==hh){t._h=hh;t.innerHTML=hh}}
  const bn=$('#gvbn'),st=v.ph==='steal';bn.hidden=!st;if(st)bn.textContent=`🕵️ ¡Roban ${losN(1-v.ctl)}! Una sola oportunidad`;
  if(st&&old&&old.ph!=='steal'&&!RM())bn.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.6},{transform:'none'}],{duration:450,easing:'ease-out'});
  const pz=v.pz||'';if(pz&&v.rn===1&&v.ph&&v.ph!=='end'&&!$('#gvr').textContent.includes('🎁'))$('#gvr').textContent+=' · 🎁 '+pz;
  /* pistas en el tablero (la primera letra) */
  const hm=new Map(v.hints||[]);[...$('#gvboard').children].forEach((li,i)=>{let e=$('.gv-hn',li);const L=!li.classList.contains('on')&&hm.get(i);if(L){if(!e){e=document.createElement('em');e.className='gv-hn';li.appendChild(e)}e.textContent=L+'…'}else if(e)e.remove()});
  /* la junta del otro equipo (o la de robo) */
  const jt=$('#gvjt'),hu=v.hud,ch=v.chat,jx=hu?hu.title+(hu.left!=null?' · '+Math.ceil(hu.left)+' s':''):ch?`💬 Junta de ${losN(ch.t)} · ${ch.left} s`:'';jt.hidden=!jx;if(jt.textContent!==jx)jt.textContent=jx;
  gvFl(v.fl||null,old&&old.fl);
  if(!old)return;const nm=t=>NAMES[t]||'';
  /* avisos grandes, como la cinta de la tele */
  if(st&&old.ph!=='steal')gvCin('¡ROBO!',`${losN(1-v.ctl,1)} tienen una sola oportunidad`,1-v.ctl);
  const wn=v.warn==null?-1:v.warn;if(wn>=0&&old.warn!==wn)gvCin(`¡PREPÁRENSE, ${nm(wn).toUpperCase()}!`,'Una ✕ más y pueden robar los puntos',wn);
  if(v.aw&&(!old.aw||old.aw.id!==v.aw.id)){const w=v.aw;if(w.pts>0){gvCin(`¡+${w.pts} para ${nm(w.t)}!`,w.why||'',w.t)}else if(w.why)gvCin(w.why,'',w.t)}
  if(v.cev&&(!old.cev||old.cev.id!==v.cev.id)){const e=v.cev;gvCin(e.k==='p'?'💡 ¡PISTA!':e.k==='s'?'🤫 ¡SILENCIO!':'💬 ¡JUNTA DE EQUIPO!',e.k==='p'?`${losN(e.t,1)} usaron su pista: ${e.extra||''}`:e.k==='s'?`${losN(e.t,1)} silenciaron a ${e.extra||''}`:`${losN(e.t,1)} se ponen de acuerdo`,e.t);if(GVN&&!document.hidden)sf('cmd',.7)}
  if(v.oro&&!old.oro)gvCin('🥇 ¡PREGUNTA DE ORO!',v.m>1?'Esta ronda vale ×'+v.m:'',-1);
  if(v.ph==='end'&&old.ph!=='end'){const[a,b]=v.sc,w=a===b?-1:a>b?0:1;gvCin(w<0?'¡EMPATE!':`¡GANARON ${losN(w).toUpperCase()}!`,`${nm(0)} ${a} · ${nm(1)} ${b}`,w)}}
/* aviso grande que sale y se va (en el celular, el mismo que la cinta de la tele) */
const GVC={T:0};
function gvCin(big,sub,t){const c=$('#gvcin');$('#gvcinb').textContent=big;$('#gvcins').textContent=sub||'';c.style.setProperty('--c',t>=0?TCOL[t]:'#ff2d8a');c.hidden=false;clearTimeout(GVC.T);GVC.T=setTimeout(()=>{c.hidden=true},2400);
  if(!RM())c.animate([{transform:'translate(-50%,-50%) scale(.5)',opacity:0},{transform:'translate(-50%,-50%) scale(1.06)',opacity:1,offset:.6},{transform:'translate(-50%,-50%)',opacity:1}],{duration:420,easing:'ease-out'})}
/* Ronda Relámpago en la vista propia: quién contesta, cuánto lleva cada quien y, al final, las respuestas con sus puntos */
function gvFl(f,of){const p=$('#gvfl'),on=!!(f&&f.ph);p.hidden=!on;$('#v-play').classList.toggle('gvfl',on);if(!on){p._h='';return}
  const tn=f.tn||NAMES,ps=f.ps||[[],[]],tot=Math.max(1,f.tot||1);let h=`<div class="gfl-h"><b>⚡ Ronda Relámpago</b>${f.left!=null?`<span class="gfl-ck">${f.left}</span>`:''}</div>`;
  const pn=(t,b)=>esc(String((ps[t]&&ps[t][b]&&ps[t][b].n)||'¿?'));
  if(f.ph==='pick')h+=`<p class="gfl-s">Cada equipo escoge a 2 que contestan (uno y luego el otro).</p>`+[0,1].map(t=>`<div class="gfl-t" style="--c:${TCOL[t]}"><b>${esc(String(tn[t]||''))}</b><span>${(ps[t]||[]).map((x,b)=>esc(String(x.n||''))).filter(Boolean).join(' y ')||'Escogiendo…'}</span></div>`).join('');
  else if(f.ph==='b1'||f.ph==='b2'){const b=f.bat||0;h+=`<p class="gfl-s">${b?'Segundo turno':'Primer turno'}: 5 preguntas lo más rápido posible</p>`+[0,1].map(t=>{const q=(f.qst&&f.qst[t]&&f.qst[t][b])||[];
      return`<div class="gfl-t" style="--c:${TCOL[t]}"><b>${esc(String(tn[t]||''))}</b><span>✍️ ${pn(t,b)}${f.pp&&f.pp[t]&&f.pp[t][b]?' · ⏭ ¡PASO!':''}</span><i class="gfl-d">${[0,1,2,3,4].map(k=>`<i class="${q[k]===1?'ok':q[k]===2?'pz':''}"></i>`).join('')}</i></div>`}).join('')}
  else if(f.ph==='rev'){const qs=f.qs||[],cells=f.cells||[],sum=f.sum||[0,0];
    h+=`<div class="gfl-sum">${[0,1].map(t=>`<span style="--c:${TCOL[t]}">${esc(String(tn[t]||''))} <b>${sum[t]||0}</b></span>`).join('')}${f.dbl?'<em>×2</em>':''}</div><ol class="gfl-q">`+qs.map((q,k)=>{const cs=cells.filter(c=>c.k===k);
      return`<li><p>${esc(String(q))}</p>${cs.map(c=>`<div class="gfl-c" style="--c:${TCOL[c.t]}"><span>${pn(c.t,c.b)}</span><q>${c.txt?esc(String(c.txt)):c.pz?'(pasó)':'—'}</q><b class="${c.pts>0?'ok':''}">${c.dup?'repetida':c.pts>0?c.pts:'✕'}</b></div>`).join('')||'<small>…</small>'}</li>`}).join('')+'</ol>'}
  if(p._h!==h){p._h=h;p.innerHTML=h;const ol=$('.gfl-q',p);if(ol&&ol.lastElementChild)try{const l=[...ol.children].filter(li=>$('.gfl-c',li)).pop();if(l)l.scrollIntoView({block:'nearest'})}catch(e){}}}

/* ===================== COMODINES ===================== */
const CMDS=[{k:'p',i:'💡',n:'Pista'},{k:'s',i:'🤫',n:'Silencio'},{k:'c',i:'💬',n:'Junta'}];
function cmdBtns(keys){const c=GV&&GV.cmd,t=P.team;if(!c||t<0)return'';return CMDS.filter(x=>keys.includes(x.k)).map(x=>{const j=CMDS.indexOf(x),u=c.u[t][j],can=c.can[t][j];
  return ctkHTML(x.k,{used:u,can,tag:'button',sub:u?'Usado':can?'¡Ahora!':'',attrs:`type="button" data-k="${x.k}" aria-label="Comodín ${x.n}${u?' (ya lo usaron)':can?' (lo puedes usar ahora)':''}"`})}).join('')}
function setHTML(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function drawCmdBar(){const b=$('#cmdbar'),show=!!(GV&&GV.cmd&&P.found&&P.team>=0&&!P.picking);b.hidden=!show;$('#v-play').classList.toggle('nocb',!show);setHTML(b,show?'<span class="cmdl">Comodines</span>'+cmdBtns(['p','s','c']):'');
  setHTML($('#askcmd'),show?cmdBtns(['p','c']):'');cmdFit(b);cmdFit($('#askcmd'))}
/* v97 (el dueño: «Silencio» quedaba tapado por «Junta»): si un nombre no cabe en su comodín (celular angosto o letra grande
   del celular), los de esa barra van con el dibujo arriba y el nombre abajo; si aun así no cabe, con letra más chica */
function cmdFit(b){if(!b||b.hidden||!b.offsetWidth)return;const K=()=>innerWidth+'|'+b._h+'|'+b.offsetWidth+'|'+[...b.querySelectorAll('.ctk-t')].map(t=>t.scrollWidth).join(',');if(b._fit===K())return;
  const over=()=>[...b.querySelectorAll('.ctk')].some(c=>{const t=c.querySelector('.ctk-t');if(!t)return false;const r=document.createRange();r.selectNodeContents(t);const a=r.getBoundingClientRect(),q=c.getBoundingClientRect();return a.width>0&&(a.right>q.right-2||a.left<q.left+1)});
  b.classList.remove('snug','tight','tiny');for(const c of ['snug','tight','tiny']){if(!over())break;b.classList.add(c)}b._fit=K()}
addEventListener('resize',()=>{cmdFit($('#cmdbar'));cmdFit($('#askcmd'))});
try{document.fonts&&document.fonts.ready.then(()=>{cmdFit($('#cmdbar'));cmdFit($('#askcmd'))})}catch(e){}
function cmdTap(e){const b=e.target.closest('.ctk');if(!b)return;ac();loadSounds();if(b.classList.contains('used')){toast('Ese comodín ya lo usaron en esta partida');return}
  psend({t:'cmd',k:b.dataset.k,pt:performance.now()},1);tick();if(!RM())b.animate([{transform:'scale(1)'},{transform:'scale(.88)'},{transform:'scale(1)'}],{duration:220})}
$('#cmdbar').addEventListener('click',cmdTap);$('#askcmd').addEventListener('click',cmdTap);
/* en el recuadro para contestar: las que ya salieron en el tablero (para no repetir) */
function drawAskRev(){const b=$('#askrev'),r=GV&&Array.isArray(GV.rev)?GV.rev.slice().sort((x,y)=>x[0]-y[0]):[];b.hidden=!r.length;
  const h=r.length?'<small>Ya salieron:</small>'+r.map(([i,t])=>`<span>${i+1}. ${esc(String(t))}</span>`).join(''):'';if(b._h!==h){b._h=h;b.innerHTML=h}}
/* el reloj del recuadro se pausa durante la junta */
function askPause(a){if(a!==AK.id||AK.paused)return;AK.paused=true;AK.rest=Math.max(0,AK.end-performance.now());clearInterval(AK.T);$('#ask').classList.add('paused');$('#asksec').textContent='⏸'}
function askResume(a,sec,end){if(a!==AK.id)return;AK.paused=false;$('#ask').classList.remove('paused');AK.end=isFinite(end)&&isFinite(P.hoff)?end-P.hoff:performance.now()+(sec>0?sec*1000:AK.rest||0);clearInterval(AK.T);AK.T=setInterval(akTick,100);akTick()}
/* junta de equipo: chat solo para tu equipo */
const CH={id:0,end:0,tot:0,T:0,kind:'',claim:null,ty:{},openAt:0,lastTy:0,last:''};
function chatOpen(m){const same=m.again&&CH.id===m.id&&!$('#chat').hidden;CH.id=m.id;CH.kind=m.kind==='robo'?'robo':'junta';CH.openAt=performance.now();CH.ty={};if(!same){CH.claim=null;$('#chatm').innerHTML=''}
  chatClk(m.end||null,+m.sec||0);$('#chatq').textContent=GV&&GV.q?GV.q:'';
  const robo=CH.kind==='robo',s=$('#chat');$('#chatt').textContent=robo?'🕵️ Junta para robar':'💬 Junta de equipo';
  $('#chatsub').textContent=robo?`${m.other?m.other.charAt(0).toUpperCase()+m.other.slice(1):'El otro equipo'} siguen contestando. Si fallan una vez más, les toca robar.`:'El reloj está en pausa: pónganse de acuerdo.';
  $('#chatclaim').hidden=!robo||!!m.all;chatClaimDraw();$('#chatok').hidden=robo&&!CH.end;$('#chatok').textContent=robo?'¡Listos! Ya sabemos':'¡Ya sabemos! Seguir jugando';
  s.classList.toggle('robo',robo);s.classList.remove('min');$('#chatmin').setAttribute('aria-expanded','true');s.style.setProperty('--tc',TCOL[P.team>=0?P.team:0]);
  if(s.hidden){s.hidden=false;if(!RM())s.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1)'});vib([40,30,40]);sf('cmd',.7)}
  chatRev();CH.lv='';chatLive();clearInterval(CH.T);CH.T=setInterval(chatTick,200);chatTick();
  if(!robo&&!same)chatAdd({from:'',text:m.who?`${m.who} pidió la junta. ¡Pónganse de acuerdo!`:'¡Pónganse de acuerdo!',sys:1})}
/* reloj de la junta (end en hora de la pantalla grande) */
function chatClk(end,sec){CH.end=end&&isFinite(P.hoff)?end-P.hoff:sec>0?performance.now()+sec*1000:0;CH.tot=sec>0?sec*1000:0}
function chatTick(){const now=performance.now();ringSet($('#chatring'),CH.end?Math.max(0,CH.end-now)/1000:null,CH.tot/1000);
  const ty=Object.entries(CH.ty).filter(([u,x])=>now-x.at<2600).map(([u,x])=>x.name),tx=ty.length?(ty.length===1?`${ty[0]} está escribiendo…`:ty.length===2?`${ty[0]} y ${ty[1]} están escribiendo…`:'Varios están escribiendo…'):'';
  const el=$('#chatty');if(el.textContent!==tx)el.textContent=tx;$('#chat').classList.toggle('typing',!!tx);
  /* por si se perdió el aviso de que se acabó (la vista de la pantalla ya no la tiene) */
  if(CH.kind==='robo'&&GV&&now-CH.openAt>3500&&(!GV.hud||GV.hud.id!==CH.id))chatClose({id:CH.id,quiet:1})}
/* junta para robar: lo que contesta el otro equipo, en vivo (quién contesta, cuadritos mientras escribe, qué dijo, si estaba y sus ✕) */
function chatLive(){const b=$('#chatlive');if(!b)return;const v=GV,on=CH.kind==='robo'&&!!v&&v.ph==='play';b.hidden=!on;if(!on)return;
  const x=Math.min(3,v.x||0),s=v.say,xs=[0,1,2].map(k=>`<i class="${k<x?'on':''}">✕</i>`).join('');let l='',k='';
  if(s&&s.who){const w=esc(String(s.who));k=s.cls+'|'+(s.txt||'');
    if(s.cls==='typing'){const bl=String(s.w||'').split(' ').filter(Boolean).slice(0,6).map(n=>'<span>'+'<i></i>'.repeat(Math.max(1,Math.min(12,n|0)))+'</span>').join('');
      l=`✍️ <b>${w}</b> ${bl?'está escribiendo':'va a contestar'}${bl?`<span class="cl-bl">${bl}</span>`:'…'}`}
    else{const r={hit:'✅ ¡Sí está!',miss:'❌ No está',dup:'🔁 Esa ya había salido',time:'⏰ Se les acabó el tiempo',said:'⏳ A ver…'}[s.cls]||'';
      l=`🗣️ <b>${w}</b>${s.txt?` dijo «${esc(String(s.txt))}»`:''} <span class="cl-r ${esc(s.cls)}">${r}</span>`}}
  else l=`Esperando a que ${esc(losN(v.ctl))} contesten…`;
  const h=`<div class="cl-x" role="img" aria-label="${x} de 3 taches">${xs}</div><p class="cl-say">${l}</p>`;if(b._h!==h){b._h=h;b.innerHTML=h}
  if(k!==CH.lv){const was=CH.lv;CH.lv=k;if(was&&s&&(s.cls==='hit'||s.cls==='miss'||s.cls==='dup'||s.cls==='time')){vib(s.cls==='hit'?30:[40,30,40]);if(!RM())b.animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:320})}}}
/* lo que ya salió en el tablero, para no repetir */
function chatRev(){const b=$('#chatrev');if(!b)return;const r=GV&&Array.isArray(GV.rev)?GV.rev.slice().sort((x,y)=>x[0]-y[0]):[];b.hidden=!r.length;const h=r.length?'Ya salieron: '+r.map(([i,t])=>esc(String(t))).join(' · '):'';if(b._h!==h){b._h=h;b.innerHTML=h}}
function chatClose(m){if(m.id&&m.id!==CH.id)return;clearInterval(CH.T);const s=$('#chat');if(s.hidden)return;try{$('#chati').blur()}catch(e){}s.hidden=true;
  if(!m.quiet)toast(m.why?m.why:CH.kind==='robo'?'¡Se acabó la junta: a robar!':'Se acabó la junta: ¡sigue el reloj!');vib(40)}
function chatPop(){if(!AC||MUTED)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(980,t+.09);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+.18)}catch(e){}}
function chatAdd(m){if(m.id&&m.id!==CH.id)return;const box=$('#chatm'),d=document.createElement('div'),me=m.uid===P.uid;
  if(m.sys){d.className='sys';d.textContent=m.text}
  else{d.className='bub'+(me?' me':'')+(typeof m.bu==='string'&&/^bu_[a-z]+$/.test(m.bu)?' bu-'+m.bu.slice(3)+((m.bu==='bu_creador'||m.bu==='bu_kaiju'||m.bu==='bu_holo')&&!RM()?' tic':''):'');d.innerHTML=(me?'':`<i class="${auraCls(m.au==null?-1:m.au)}">${avSVG(AVM[m.av]?m.av:'ajolote')}</i>`)+`<p>${me?'':`<b>${esc(m.from)}</b>`}${esc(m.text)}</p>`;if(m.uid)delete CH.ty[m.uid];
    CH.last=(me?'Tú':m.from)+': '+m.text;if($('#chat').classList.contains('min'))$('#chatsub').textContent=CH.last}
  /* la burbuja «Tiempo borrado» (set B del creador) llega con su efecto en lugar de la entrada de siempre (ATB.bu en logros.js) */
  const atb=!m.sys&&m.bu==='bu_creadorb'&&!RM()&&typeof ATB!=='undefined';
  box.appendChild(d);box.scrollTop=box.scrollHeight;if(atb)try{ATB.bu(d.querySelector('p'))}catch(e){}else if(!RM()&&!m.sys)d.animate([{opacity:0,transform:'translateY(10px) scale(.92)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.3,1.4,.5,1)'});
  if(!m.sys&&!me){vib(15);chatPop()}}
function chatClaimDraw(){const b=$('#chatclaim'),mine=CH.claim&&CH.claim.u===P.uid;b.classList.toggle('on',!!mine);b.setAttribute('aria-pressed',String(!!mine));
  b.textContent=mine?'✋ Tú la vas a decir':CH.claim?`✋ Mejor yo la digo (ahorita: ${CH.claim.name})`:'✋ Yo la digo'}
$('#chatf').addEventListener('submit',e=>{e.preventDefault();const i=$('#chati'),t=i.value.trim();if(!t)return;psend({t:'say',text:t},1);pfAdd('msgs');if(/helios/.test(t.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'')))helStep(3);i.value='';i.focus()});
$('#chati').addEventListener('input',()=>{const now=performance.now();if(now-CH.lastTy>1500&&$('#chati').value.trim()){CH.lastTy=now;psend({t:'chtyp'})}});
$('#chatqk').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;psend({t:'say',text:b.dataset.q},1);pfAdd('msgs');tick();if(!RM())b.animate([{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:200})});
$('#chatclaim').addEventListener('click',()=>{if(CH.claim&&CH.claim.u===P.uid)return;psend({t:'claim'},1);tick()});
$('#chatok').addEventListener('click',()=>psend({t:'chatok'},1));
/* hacerlo chiquito para ver el tablero, y volverlo a abrir */
function chatMin(on){const s=$('#chat');s.classList.toggle('min',on);$('#chatmin').setAttribute('aria-expanded',String(!on));$('#chatmin').setAttribute('aria-label',on?'Abrir el chat':'Hacer chiquito el chat');
  if(on){try{$('#chati').blur()}catch(e){}$('#chatsub').textContent=CH.last||'Toca aquí para seguir platicando'}else chatOpenSub()}
function chatOpenSub(){$('#chatsub').textContent=CH.kind==='robo'?(CH.end?'¡Les toca robar! Decidan quién la dice.':'El otro equipo sigue contestando. Si fallan una vez más, les toca robar.'):'El reloj está en pausa: pónganse de acuerdo.'}
$('#chatmin').addEventListener('click',()=>chatMin(!$('#chat').classList.contains('min')));
$('#chatsub').addEventListener('click',()=>{if($('#chat').classList.contains('min'))chatMin(false)});
$('#chatt').addEventListener('click',()=>{if($('#chat').classList.contains('min'))chatMin(false)});

/* final: tus medallas y el premio */
let FINT=0;
function finMe(m){if(!P.found||(P.team<0&&!P.spec))return;FPH=m;phxStart();clearTimeout(FINT);loadOne('med');loadOne('medf');
  /* en modo celulares primero se ve la ceremonia completa en la pantalla del juego */
  const wait=gvOn()?2700+(+m.n||0)*1300+3500:2600;
  FINT=later(wait,()=>{const won=m.w===P.team,tie=m.w<0,mine=Array.isArray(m.mine)?m.mine:[];
    $('#finphav').innerHTML=avSVG(myAvF());$('#finpht').textContent=tie?'¡Empate!':won?'🏆 ¡GANARON!':'¡Buen juego!';
    $('#finphs').textContent=`${NAMES[0]} ${m.sc[0]} · ${NAMES[1]} ${m.sc[1]}`;coinFin();$('#finphpz').hidden=!(won&&m.prize);$('#finphpzt').textContent=m.prize||'';
    $('#finphmt').textContent=mine.length?(mine.length===1?'Tu medalla':'Tus medallas'):'Esta vez no te tocó medalla. ¡A la próxima!';
    $('#finphm').innerHTML=mine.map(x=>`<div class="finph-med" style="--mc:${esc(x.c||'#ffc42e')}"><span class="dk">${esc(x.ic)}</span><div><b>${esc(x.t)}${x.team?' <small>(tu equipo)</small>':''}</b><small>${esc(x.d)}</small></div></div>`).join('');
    $('#finphph').hidden=!(won||tie||(AD&&AD.ok));$('#finphpic').hidden=true;$('#finphcam').hidden=false;$('#finphnote').textContent='';
    const s=$('#finph');s.className='finph'+(won?' won':tie?' tie':'');s.hidden=false;
    if(!RM()){s.animate([{opacity:0},{opacity:1}],{duration:300});$$('.finph-med',s).forEach((e,k)=>e.animate([{opacity:0,transform:'translateX(40px) scale(.9)'},{opacity:1,transform:'none'}],{duration:480,delay:500+k*450,fill:'backwards',easing:'cubic-bezier(.2,.9,.3,1)'}))}
    vib(won?[60,40,60,40,200]:[60]);if(!gvOn()||!$('#gvf').offsetParent){sf(mine.length?'med':'medf',.22);if(won)later(500,()=>sf('medf',.22))}
    $$('.finph-med',s).forEach((e,k)=>later(600+k*450,()=>spk($('.dk',e),14,['#fff','#fff3c4','#ffc42e'])))})}
$('#finphok').addEventListener('click',()=>{$('#finph').hidden=true});

/* dos errores: aviso para que el otro equipo se prepare a robar */
let WARNT=0;
function warnMe(t){if(!P.found||P.team<0)return;const mine=P.team===t;vib(mine?[90,60,90,60,160]:[60,40,60]);
  if(gvOn()&&$('#gvf').offsetParent)return; /* en modo celulares ya lo muestra la pantalla del juego */
  const b=$('#warnb');b.className='warnb '+(mine?'mine':'other');$('#warnbt').textContent=mine?'¡Prepárense para robar!':'¡Cuidado! Ya llevan 2 ✕';
  $('#warnbs').textContent=mine?'Vayan pensando la respuesta: una ✕ más y les toca':'Una ✕ más y el otro equipo puede robar';b.hidden=false;
  if(!RM())b.animate([{transform:'translateY(-140%) rotate(-4deg)'},{transform:'translateY(6%) rotate(1deg)',offset:.7},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)'});
  clearTimeout(WARNT);WARNT=later(3600,()=>{if(RM()){b.hidden=true;return}b.animate([{opacity:1},{opacity:0,transform:'translateY(-30%)'}],{duration:300}).onfinish=()=>{b.hidden=true}})}

/* ===================== LA RULETA EN EL CELULAR ===================== */
/* mismo cálculo que la pantalla del juego: todos ven caer el mismo número */
const WSEG=[1,2,1,3,2,1,4,2],WPA=['#ff2d8a','#1fd1c1','#7a2c8e','#ff8a1a','#ff5aa8','#13a89a','#ffc42e','#a23cc4'],WH_H=1/240;
function wTraj(th0,om0,fr){const P=[th0];let th=th0,om=om0,peg=Math.floor(th0/45);
  for(let k=0;k<240*40;k++){const a=Math.abs(om),na=Math.max(0,a-(60+.5*a)*fr*WH_H);om=Math.sign(om)*na;th+=om*WH_H;const pg=Math.floor(th/45);if(pg!==peg){peg=pg;om*=.994}P.push(th);if(na<5)break}
  return P}
const WP={th:0,P:null,t0:0,spin:false,id:0,drag:false,smp:[],aPrev:0,res:0,raf:0,me:false,on:false,peg:0,flickAt:0,hideT:0,drawn:0};
function wphFace(){const c=$('#wphc'),s=c.clientWidth;if(!s||WP.drawn===s)return;WP.drawn=s;const dpr=Math.min(3,devicePixelRatio||1);c.width=c.height=Math.round(s*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  const r=s/2,n=WSEG.length,a=2*Math.PI/n;
  for(let i=0;i<n;i++){const a0=-Math.PI/2+i*a,m=WSEG[i];x.beginPath();x.moveTo(r,r);x.arc(r,r,r,a0,a0+a);x.closePath();x.fillStyle=m===4?'#ffc42e':WPA[i];x.fill();
    const sh=x.createRadialGradient(r,r,r*.2,r,r,r);sh.addColorStop(0,'rgba(0,0,0,.3)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(.92,'rgba(255,255,255,.2)');sh.addColorStop(1,'rgba(255,255,255,.05)');x.fillStyle=sh;x.fill();
    x.strokeStyle='#fff';x.lineWidth=Math.max(3,s/95);x.stroke();
    x.save();x.translate(r,r);x.rotate(a0+a/2);x.textAlign='center';x.textBaseline='middle';const fs=Math.round(r*(m===4?.27:.22));x.font=`${fs}px "Lilita One",Rubik,sans-serif`;
    x.restore();
    const px=r+Math.cos(a0)*r*.94,py=r+Math.sin(a0)*r*.94,pr=Math.max(3,s/62);x.fillStyle='#ffc42e';x.beginPath();x.arc(px,py,pr,0,7);x.fill()}
  const hg=x.createRadialGradient(r*.94,r*.9,r*.02,r,r,r*.21);hg.addColorStop(0,'#fff6c8');hg.addColorStop(.55,'#ffc42e');hg.addColorStop(1,'#a86a00');x.fillStyle=hg;x.beginPath();x.arc(r,r,r*.21,0,7);x.fill();
  x.fillStyle='#2a0f3a';x.beginPath();x.arc(r,r,r*.155,0,7);x.fill();wphLabs(c,r)}
/* números derechos también en la ruleta del celular */
function wphLabs(c,r){let L=$('#wphl');if(!L){L=document.createElement('div');L.id='wphl';L.className='wlabs';L.innerHTML=WSEG.map((m,i)=>`<i class="wlab${m===4?' x4':''}" style="--a:${i*45+22.5}deg"><b>×${m}</b></i>`).join('')+'<i class="wlab wc"><b>100</b></i>';c.after(L)}L.style.setProperty('--wr',r+'px');wphRot()}
function wphRot(){$('#wphc').style.transform=`rotate(${WP.th}deg)`;const L=$('#wphl');if(L){L.style.transform=`rotate(${WP.th}deg)`;L.style.setProperty('--wth',(-WP.th)+'deg')}}
function wphAt(t){const P=WP.P;if(!P)return{th:WP.th,done:true};const e=Math.max(0,(t-WP.t0)/1000)/WH_H,i=Math.floor(e);if(i>=P.length-1)return{th:P[P.length-1],done:true};return{th:P[i]+(P[i+1]-P[i])*(e-i),done:false}}
function wphLoop(t){WP.raf=0;if(!WP.spin)return;const s=wphAt(t);WP.th=s.th;wphRot();const pg=Math.floor(WP.th/45);if(pg!==WP.peg){WP.peg=pg;if(WP.on)sf('peg',.45);else if(WP.me)vib(4)}
  if(s.done){WP.spin=false;if(WP.P===WP.pred){WP.P=WP.pred=null;return}wphLanded();return}WP.raf=requestAnimationFrame(wphLoop)}
function wphGo(){if(!WP.raf)WP.raf=requestAnimationFrame(wphLoop)}
function wphLanded(){const ang=((-WP.th%360)+360)%360,m=WSEG[Math.floor(ang/45)];WP.res=m;wphRes(m,true)}
function wphRes(m,fresh){const r=$('#wphr');r.textContent=m===1?'×1: puntos normales':m===2?'¡×2! Esta ronda vale DOBLE':m===3?'¡×3! Esta ronda vale TRIPLE':'¡¡×4!! ¡CUÁDRUPLE!';r.className='wph-r on x'+m;
  $('#wphh').hidden=true;if(fresh){if(WP.on)sf('wx'+m,.85);vib(m>=3?[30,60,30]:30);if(!RM())r.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.12)',offset:.6},{opacity:1,transform:'none'}],{duration:480,easing:'cubic-bezier(.3,1.5,.5,1)'})}}
/* lo que manda la pantalla del juego */
function wphView(v){const s=$('#wph'),show=v.ph==='wheel'&&P.found&&P.team>=0&&(v.on||v.wsp===P.uid);WP.on=!!v.on;
  if(!show){if(!s.hidden&&!WP.hideT)WP.hideT=later(v.ph==='wheel'?0:1300,()=>{WP.hideT=0;s.hidden=true;WP.spin=false;WP.P=null});return}
  clearTimeout(WP.hideT);WP.hideT=0;WP.me=v.wsp===P.uid;
  if(s.hidden){s.hidden=false;WP.res=0;WP.drawn=0;WP.P=null;WP.spin=false;$('#wphr').className='wph-r';$('#wphr').textContent='';if(v.wth!=null)WP.th=v.wth;requestAnimationFrame(()=>{wphFace();wphRot()});
    if(!RM())s.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.3,1.4,.5,1)'});if(WP.me){vib([30,40,30]);sf('went',.5)}}
  $('#wpht').textContent=WP.me?'¡Te toca girar la ruleta!':v.wspn?`Gira la ruleta: ${v.wspn}`:'¡Ruleta!';
  $('#wphs').textContent=WP.me?(WP.spin||WP.res?'¡Allá va!':'Pon el dedo en la ruleta y aviéntala fuerte'):'Multiplica los puntos de esta ronda';
  $('#wphh').hidden=!WP.me||WP.spin||!!WP.res||WP.drag;
  if(!WP.spin&&!WP.drag&&v.wth!=null&&!WP.res){WP.th=v.wth;wphRot()}
  if(v.wres&&!WP.res&&!WP.spin){WP.res=v.wres;wphRes(v.wres,false)}}
function wphSpin(m){WP.id=m.id;if(!m.om){WP.spin=false;WP.P=null;WP.th=m.th0;wphRot();return}
  WP.P=wTraj(m.th0,m.om,m.fr);WP.t0=WP.flickAt&&performance.now()-WP.flickAt<2000?WP.flickAt:performance.now();WP.flickAt=0;WP.pred=null;WP.spin=true;WP.res=0;$('#wphr').className='wph-r';$('#wphr').textContent='';$('#wphh').hidden=true;
  if(!$('#wph').hidden&&WP.on&&!WP.me)sf('thr',.6);wphGo();if(!$('#wph').hidden)wphFx(m.lv)}
/* fuerza del aventón (débil · ¡qué fuerza! · ¡súper giro! · ¡rompiste la ruleta!) */
function wphFx(lv){if(lv==null||lv===1)return;const k=WLV[lv];if(!k)return;const el=$('#wphfx'),w=$('#wphw'),snd=WP.on||WP.me;
  el.textContent=k.n;el.className='wph-fx '+k.k;w.classList.remove('fire','fast');void w.offsetWidth;if(lv>=2)w.classList.add(lv>=3?'fire':'fast');
  vib(lv===0?20:lv===2?[40,30,60]:lv===3?[40,30,40,30,120]:[60,40,60,40,200,60,300]);
  if(!RM()){if(lv===0)el.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-3deg)',offset:.3},{opacity:1,transform:'translate(-50%,-46%) scale(.96) rotate(4deg)',offset:.7},{opacity:0,transform:'translate(-50%,-20%) scale(.9) rotate(8deg)'}],{duration:2000,easing:'ease-in-out',fill:'forwards'});
    else el.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.2) rotate(-25deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.2) rotate(6deg)',offset:.55},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-4deg)',offset:.8},{opacity:0,transform:'translate(-50%,-70%) scale(1.1) rotate(-4deg)'}],{duration:lv===4?3000:2100,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
    if(lv>=2&&lv<4)shake(w)}
  if(snd){if(lv===0)sfR('grow',.45,.62);else{sfR('grow',.6,lv===2?1.05:1.25);if(lv>=3)later(120,()=>sf('top1',.55))}}
  if(lv===4)wBreakFx(w,$('#wphc'),{shake:()=>shake(w),snd:()=>{if(snd&&AC&&!MUTED)crashSnd(AC,OUT)},sparks:()=>spk(w,40,['#ffd23f','#fff','#ff5c9a'])});
  later(lv===4?3200:2600,()=>w.classList.remove('fire','fast'))}
/* aventarla con el dedo (solo a quien le toca) */
function wphAng(e){const r=$('#wphc').getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI}
$('#wphw').addEventListener('pointerdown',e=>{if(!WP.me||WP.spin||WP.res)return;e.preventDefault();try{$('#wphw').setPointerCapture(e.pointerId)}catch(_){}ac();loadSounds();
  WP.drag=true;WP.aPrev=wphAng(e);WP.smp=[{t:performance.now(),th:WP.th}];$('#wphh').hidden=true;$('#wphr').textContent=''});
$('#wphw').addEventListener('pointermove',e=>{if(!WP.drag)return;const a=wphAng(e);let d=a-WP.aPrev;if(d>180)d-=360;if(d<-180)d+=360;WP.aPrev=a;WP.th+=d;wphRot();const n=performance.now();WP.smp.push({t:n,th:WP.th});while(WP.smp.length>2&&n-WP.smp[0].t>110)WP.smp.shift();
  const pg=Math.floor(WP.th/45);if(pg!==WP.peg){WP.peg=pg;vib(4)}});
const wphUp=()=>{if(!WP.drag)return;WP.drag=false;const s=WP.smp,a=s[0],b=s[s.length-1],dt=Math.max(60,b.t-a.t)/1000,om=(b.th-a.th)/dt;
  if(Math.abs(om)<260||performance.now()-b.t>160){const r=$('#wphr');r.className='wph-r on';r.textContent='¡Más fuerte! ¡Aviéntala!';shake(r);$('#wphh').hidden=false;return}
  psend({t:'wthrow',om},1);sf('thr',.7);vib(20);WP.flickAt=performance.now();
  /* mientras llega la respuesta, la ruleta ya va girando */
  const om2=Math.sign(om)*wLvOm(wLevel(Math.abs(om)),Math.abs(om));WP.pred=wTraj(WP.th,om2,1);WP.P=WP.pred;WP.t0=WP.flickAt;WP.spin=true;$('#wphs').textContent='¡Allá va!';wphGo()};
$('#wphw').addEventListener('pointerup',wphUp);$('#wphw').addEventListener('pointercancel',wphUp);
addEventListener('resize',()=>{if(!$('#wph').hidden){WP.drawn=0;wphFace()}});

/* ===================== CONTESTAR ESCRIBIENDO ===================== */
const AK={a:0,id:0,end:0,sec:0,sent:false,T:0,last:'',tw:0};
const akWords=s=>s.toUpperCase().trim().split(/\s+/).filter(Boolean);
/* lo que van escribiendo sale con letritas de aeropuerto */
function akPrev(){const w=akWords($('#aski').value),box=$('#askprev'),old=AK.last;AK.last=w.join(' ');
  if(!w.length){box.innerHTML='<span class="ask-ph">Aquí sale tu respuesta</span>';return}
  box.innerHTML=w.map(x=>`<span class="pw">${[...x].map(c=>`<span class="pc">${esc(c)}</span>`).join('')}</span>`).join('');
  if(!RM()&&AK.last.length>old.length&&AK.last.startsWith(old)){const cs=$$('.pc',box),c=cs[cs.length-1];if(c)c.animate([{transform:'scaleY(.05)'},{transform:'scaleY(1.08)',offset:.6},{transform:'scaleY(1)'}],{duration:180,easing:'ease-out'})}}
function akTick(){const left=Math.max(0,AK.end-performance.now()),s=Math.ceil(left/1000);$('#askbar').style.transform=`scaleX(${(left/(AK.sec*1000)).toFixed(4)})`;
  if(String(s)!==$('#asksec').textContent){$('#asksec').textContent=s;const hot=s<=5&&!AK.sent;$('#ask').classList.toggle('hot',hot);if(hot&&s>0){vib(18);if(!RM())$('#asksec').animate([{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:300})}}
  if(left<=0)clearInterval(AK.T)}
function showAsk(m){drawAskRev();{const h=$('#askhint');h.hidden=!m.hint;if(m.hint)h.textContent=m.hint}clearTimeout(AK.hT);const s=$('#ask'),again=AK.id===m.a,wasDone=!s.hidden&&s.classList.contains('done');AK.id=m.a;AK.sent=false;AK.mine=false;AK.sec=Math.max(2,+m.sec||15);AK.end=isFinite(+m.end)&&isFinite(P.hoff)&&Math.abs(+m.end-P.hoff-performance.now()-AK.sec*1000)<3000?+m.end-P.hoff:performance.now()+AK.sec*1000;AK.last='';
  hideRes();s.className='ask'+(m.steal?' steal':'');$('#askres').hidden=true;$('#askf').hidden=false;
  $('#askav').innerHTML=avSVG(myAv());$('#askt').textContent=m.steal?'¡A robar!':m.again?'¡Intenta con otra!':m.all?'¡Les toca contestar!':'¡Te toca contestar!';
  $('#asks').textContent=m.steal?(m.all?'Una sola oportunidad: el primero que escriba contesta por el equipo':'Una sola oportunidad: pónganse de acuerdo y tú la escribes'):m.all?'El primero que empiece a escribir contesta por el equipo':'¿Qué dijeron las 100 personas?';
  $('#askq').textContent=m.q||'';const i=$('#aski');if(!again)i.value='';i.disabled=false;akPrev();
  clearInterval(AK.T);AK.T=setInterval(akTick,100);akTick();
  if(s.hidden){s.hidden=false;if(!RM())s.animate([{transform:'translateY(100%)'},{transform:'translateY(-2%)',offset:.75},{transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.9,.3,1)'});pop($('#askav .l3-svg'),600);vib([30,40,30]);sf('went',.5)}
  else if(wasDone&&!RM()){s.animate([{opacity:.4,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.3,1.4,.5,1)'});vib([30,40,30])}
  later(60,()=>{try{i.focus({preventScroll:true})}catch(e){}cmdFit($('#askcmd'))})}
function hideAsk(){clearInterval(AK.T);clearTimeout(AK.hT);const s=$('#ask');if(s.hidden)return;try{$('#aski').blur()}catch(e){}s.hidden=true}
function akSend(){if(AK.sent||$('#ask').hidden)return;const t=$('#aski').value.replace(/\s+/g,' ').trim().slice(0,40);
  if(!t){shake($('#aski'));vib(40);$('#aski').focus();return}
  AK.sent=true;AK.mine=true;psend({t:'answer',a:AK.id,text:t,pt:performance.now()},1);tick();vib(30);$('#aski').disabled=true;try{$('#aski').blur()}catch(e){}
  akRes('sent','¡Enviado!','Miren la pantalla grande…')}
function akRes(cls,big,sub,extra){const r=$('#askres');$('#ask').classList.remove('hot');$('#ask').classList.add('done',cls);$('#askf').hidden=true;
  r.innerHTML=avSVG(myAv())+`<b>${esc(big)}</b>`+(extra?`<p class="ask-ans">${esc(extra)}</p>`:'')+(sub?`<p>${esc(sub)}</p>`:'')+(cls==='sent'?'<span class="ask-spin"></span>':'');r.hidden=false;
  if(!RM())$('b',r).animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'})}
function askMsg(m){if(m.a!==AK.id||$('#ask').hidden)return;const s=$('#ask');s.classList.remove('sent','hit','miss','dup','time','other');
  if(m.t==='asked'){clearInterval(AK.T);AK.txt=m.text;if(!AK.sent){AK.sent=true;$('#aski').disabled=true;try{$('#aski').blur()}catch(e){}}akRes('sent',AK.mine?'¡Enviado!':`${m.by} contestó`,'Miren la pantalla grande…','“'+m.text+'”');return}
  if(m.t==='close'){clearInterval(AK.T);if(m.why)toast(m.why);hideAsk();return}
  /* otro del equipo ya está escribiendo: a este se le bloquea */
  if(m.t==='lock'){if(AK.mine)return;AK.sent=true;$('#aski').disabled=true;try{$('#aski').blur()}catch(e){}akRes('sent',`${m.by} está escribiendo`,'Contesta por el equipo. Si sabes la respuesta, ¡díctasela!');return}
  clearInterval(AK.T);clearTimeout(AK.hT);
  if(m.res==='hit'){akRes('hit','¡SÍ ESTÁ!',`${m.pts} ${m.pts===1?'persona lo dijo':'personas lo dijeron'}`,m.ans);vib([40,40,90]);later(200,()=>spk($('#askres b'),30,['#fff','#fff3c4','#35e08a',getComputedStyle(s).getPropertyValue('--tc')]));AK.hT=later(3000,hideAsk)}
  else if(m.res==='dup'){akRes('dup','¡Esa ya salió!','Repetir cuenta como error ✕',m.ans);vib(60)}
  else if(m.res==='time'){akRes('time','¡Se acabó el tiempo!','Ni modo, cuenta como error');vib([60,40,60]);shake($('#askres b'));AK.hT=later(2800,hideAsk)}
  else{akRes('miss','No está en el tablero','Si sí contaba, la pantalla todavía la puede destapar',AK.txt?'“'+AK.txt+'”':'');vib([60,40,60]);shake($('#askres b'));AK.hT=later(3400,hideAsk)}}
$('#aski').addEventListener('input',()=>{akPrev();const now=performance.now();clearTimeout(AK.tw);const go=()=>{AK.tl=performance.now();psend({t:'typing',a:AK.id,w:akWords($('#aski').value).map(x=>x.length).slice(0,8)})};
  if(now-(AK.tl||0)>150)go();else AK.tw=later(160,go)});
$('#askf').addEventListener('submit',e=>{e.preventDefault();akSend()});
$('#ask').addEventListener('pointerdown',e=>{if(!AK.sent&&!e.target.closest('form,button'))later(0,()=>$('#aski').focus())});

/* ===================== INICIO ===================== */
/* partida guardada en este aparato: se puede continuar */
function savedGame(){try{const g=JSON.parse(localStorage.getItem('j-game')||'null'),c=JSON.parse(localStorage.getItem('j-cfg')||'{}')||{};
  if(!g||g.ended||!Array.isArray(g.sc))return null;let rd=null;try{rd=JSON.parse(localStorage.getItem('j-round')||'null')}catch(e){}
  if(!(g.ri>0||g.sc[0]+g.sc[1]>0||g.fin>=0||rd&&rd.ri===g.ri))return null;return{g,c}}catch(e){return null}}
function drawSaved(){const s=savedGame();$('#contcard').hidden=!s;$('#modesnote').hidden=!s;$('#createbtn').classList.toggle('star',!s);
  /* con partida guardada no se borra sola: al entrar pregunta si continuar o empezar de nuevo */
  $$('#modes a[href*="modo="]').forEach(a=>{const q=new URLSearchParams(a.getAttribute('href').split('?')[1]||'');if(s)q.delete('nueva');else q.set('nueva','1');a.setAttribute('href','juego.html?'+q)});if(!s)return;
  const g=s.g,c=s.c,nm=Array.isArray(c.names)&&c.names.length===2?c.names:['Turquesas','Dorados'],r=c.rounds==null?5:c.rounds,n=g.fin===g.ri?g.ri+2:g.ri+1;
  $('#contsm').textContent=(r>0&&n>r?'Ya terminaron todas las rondas':`Van en la ronda ${n}${r>0?' de '+r:''}`)+` · ${nm[0]} ${g.sc[0]} · ${nm[1]} ${g.sc[1]}`}
drawSaved();addEventListener('pageshow',drawSaved);
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>{ac();loadSounds();const g=b.dataset.go;if(g==='host'){hostStart();return}
  if(g==='create'){const m=$('#modes'),was=HTAB==='inicio'&&!m.hidden;homeTab('inicio');m.hidden=was;if(!m.hidden){m.scrollIntoView({behavior:'smooth',block:'nearest'});if(!RM())m.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260})}return}
  homeTab('jugar');($('#code').value&&!PF.nm?$('#pname'):$('#code')).focus()}));
$('#code').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);codeDraw()});
let LINKBI=-1;
$('#joinf').addEventListener('submit',async e=>{e.preventDefault();const code=$('#code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==4){$('#joinerr').textContent='El código tiene 4 letras o números.';return}
  if(!PF.nm){const v=nmCheck($('#pname').value);if(v[0]){$('#joinerr').textContent=v[0];$('#pname').focus();return}
    const r=await nmClaim(v[1]);if(r){$('#joinerr').textContent=r;$('#pname').focus();return}nmSet(v[1],1)}const name=PF.nm;$('#joinerr').textContent='';
  /* ¿este mismo aparato es la pantalla de esa partida? (cambiarse de app la congela) */
  const al=LS.get('j-alive',null);if(!SAMEOK&&al&&al.code===code&&Date.now()-al.ts<432e5){$('#samehost').hidden=false;$('#samehost').scrollIntoView({block:'nearest'});return}
  ac();loadSounds();playStart(code,name,LINKBI)});
let SAMEOK=false;$('#sameyes').addEventListener('click',()=>{SAMEOK=true;$('#samehost').hidden=true;$('#joinf').requestSubmit()});
/* instalar la app: si el navegador lo permite, sale su ventana; si no, los pasos para Android y iPhone */
const STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let DEF=null;$('#install').hidden=STANDALONE;addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEF=e;$('#install').hidden=false});
$('#install').addEventListener('click',async()=>{if(DEF){DEF.prompt();try{const r=await DEF.userChoice;if(r&&r.outcome==='accepted')$('#install').hidden=true}catch(e){}DEF=null;return}$('#instsh').hidden=false});
$('#instok').addEventListener('click',()=>$('#instsh').hidden=true);
/* modo ligero a mano: auto → sí → no */
function liteBtn(){$('#litev').textContent={auto:LITE.on?'Auto (activado)':'Auto',on:'Sí',off:'No'}[LITE.mode]}
addEventListener('litechange',liteBtn);$('#mutek').addEventListener('click',()=>{ac();muteSet(!MUTED);if(!MUTED){loadSounds();tick()}toast(MUTED?'🔇 Este celular quedó en silencio':'🔊 Sonido activado')});muteSet(MUTED);
$('#litebtn').addEventListener('click',()=>{liteMode({auto:'on',on:'off',off:'auto'}[LITE.mode]);liteBtn()});liteBtn();
/* ¿qué hay de nuevo? (una vez, después de cada actualización, solo a quien ya había jugado) */
/* cada renglón es texto, o {s:texto, ios:1} = solo en iPhone con la app instalada, {s, ios:0} = solo en los demás */
const newsIOS=()=>{try{return/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}catch(e){return false}};
function newsList(n){const app=newsIOS()&&STANDALONE,L=n.t.filter(x=>typeof x==='string'||x.ios==null||!!x.ios===app).map(x=>typeof x==='string'?x:x.s);
  /* con nube:1 se forzó la copia del perfil antes de enseñar el aviso: en iPhone con la app se dice cómo quedó */
  if(n.nube&&app&&newsShow.cp===2)L.push(newsShow.ok?'☁️ Antes de este aviso se guardó tu copia en la nube: ya está al día.':'⚠️ Ahorita no se pudo guardar tu copia en la nube (¿sin internet?). No quites la app hasta que en Perfil → «☁️ Copia en la nube» diga «✅ Guardada».');return L}
function newsShow(){if(typeof NEWS==='undefined'||!NEWS.length||typeof APPV==='undefined')return;const n=NEWS[0];if(n.v!==APPV||LS.get('news-seen','')===n.v)return;
  if(!LS.get('bt-name','')){LS.set('news-seen',n.v);return}
  /* antes de este aviso, guardar la copia del perfil en la nube (y esperar a que el servidor la confirme) */
  if(n.nube&&!newsShow.cp){newsShow.cp=1;nubeNow().then(ok=>{newsShow.ok=ok;newsShow.cp=2;newsShow()});return}if(newsShow.cp===1)return;
  if($('#v-home').hidden||!$('#modes').hidden||!$('#joinf').hidden){later(4000,newsShow);return}
  $('#newl').innerHTML=newsList(n).map(x=>`<li>${coinEsc(x)}</li>`).join('');$('#newsh').hidden=false}
$('#newok').addEventListener('click',()=>{$('#newsh').hidden=true;if(typeof NEWS!=='undefined'&&NEWS[0])LS.set('news-seen',NEWS[0].v)});
later(1800,newsShow);
if('serviceWorker' in navigator&&!LOCAL)navigator.serviceWorker.register('sw.js').catch(()=>{});
$('#pname').value='';
/* liga de la partida (#j=CÓDIGO-servidor-llave): la del QR de la tele, o la que lee el escáner */
function linkApply(h){const m=String(h||'').match(/^#j=([A-Za-z0-9]{4})(?:-(\d))?(?:-([a-z0-9]{12,24}))?$/);if(!m)return false;$('#hinicio').hidden=true;$('#hjugar').hidden=false;$('#joinf').hidden=false;HTAB='jugar';$('#code').value=m[1].toUpperCase();if(m[2]!=null)LINKBI=Math.min(+m[2],BROKERS.length-1);if(m[3])LS.set('bt-key',{code:m[1].toUpperCase(),k:m[3]});return true}
if(linkApply(location.hash))later(50,()=>$('#pname').focus());
/* ===================== SE ACTUALIZA SOLO =====================
   Cada rato revisa si hay versión nueva; si la hay, recarga en un momento tranquilo y vuelve a entrar a la misma sala. */
const UPD={new:false,T:0};
const updOn=()=>!LOCAL||LS.get('upd-test',false);
/* seguro: si ya se recargó por esa versión y sigue igual, no lo vuelve a intentar en 15 min (nunca se recarga sin parar) */
const updTried=v=>{try{const t=JSON.parse(sessionStorage.getItem('bt-upd-try')||'null');return!!t&&t.v===v&&Date.now()-t.at<9e5}catch(e){return false}};
async function updCheck(){if(UPD.new||!updOn()||typeof APPV==='undefined')return;try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();if(v&&v!==APPV&&!updTried(v)){UPD.new=v;updTry()}}catch(e){}}
function updSafe(){if(MODE==='host')return H.phase==='lobby';if(!$('#ask').hidden||!$('#chat').hidden||!$('#flp').hidden)return false;if(['arm','wait','go'].includes(P.phase))return false;if(WP.spin||WP.drag)return false;return true}
function updTry(){if(!UPD.new)return;clearTimeout(UPD.T);if(!updSafe()){UPD.T=later(3000,updTry);return}
  if(MODE==='play'&&P.code)try{sessionStorage.setItem('bt-auto',JSON.stringify({code:P.code,name:P.name,bi:P.bi,at:Date.now()}))}catch(e){}
  if(MODE!=='host')try{sessionStorage.setItem('bt-upd-try',JSON.stringify({v:UPD.new,at:Date.now()}))}catch(e){}
  if(MODE==='host'){toast('Hay versión nueva: se instala la próxima vez que abras el juego.');return}
  toast('Actualizando a la versión nueva…');later(900,()=>location.reload())}
setInterval(updCheck,90000);addEventListener('visibilitychange',()=>{if(!document.hidden)updCheck()});later(15000,updCheck);
/* después de actualizarse, vuelve a entrar solo a la misma sala */
{let a=null;try{a=JSON.parse(sessionStorage.getItem('bt-auto')||'null');sessionStorage.removeItem('bt-auto')}catch(e){}
  if(a&&a.code&&Date.now()-a.at<600000)later(250,()=>playStart(a.code,a.name||P.name||'Jugador',a.bi))}
/* ===================== MODO ANFITRIÓN (solo el celular que sabe el PIN) =====================
   Del PIN solo existe una versión cifrada. Tu celular lo pide una vez (teclado revuelto, sin marcar qué tecla tocas)
   y guarda una llave; con ella, cualquier pantalla del juego lo reconoce como anfitrión. */
const AD={k:LS.get('adm-k',''),ok:false,st:null,tab:'b',cover:false,conf:{},pin:'',fails:LS.get('adm-fails',0),until:LS.get('adm-until',0)};
async function sha256(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function admHello(){if(AD.k&&MODE==='play'&&P.found)psend({t:'adm-hi',k:AD.k,black:LS.get('adm-black',[])},1)}
function admUI(){$('#admk').hidden=MODE!=='play'||AD.ok;$('#admt').hidden=!(MODE==='play'&&AD.ok)}
/* PIN */
function pinOpen(){if(Date.now()<AD.until){toast(`Muchos intentos. Espera ${Math.ceil((AD.until-Date.now())/1000)} s`);return}AD.pin='';pinPad();pinDots();$('#pinmsg').textContent='Escribe tu PIN';$('#pin').hidden=false;encUnder()}
function pinPad(){const d=[...'0123456789'];for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
  $('#pinpad').innerHTML=d.slice(0,9).map(x=>`<button type="button" class="pin-k" data-d="${x}">${x}</button>`).join('')+`<span></span><button type="button" class="pin-k" data-d="${d[9]}">${d[9]}</button><button type="button" class="pin-k pin-del" data-d="del" aria-label="Borrar">⌫</button>`}
function pinDots(){$$('#pindots i').forEach((e,k)=>e.classList.toggle('on',k<AD.pin.length))}
$('#pinpad').addEventListener('pointerdown',e=>{const b=e.target.closest('.pin-k');if(!b)return;e.preventDefault();const d=b.dataset.d;
  if(d==='del')AD.pin=AD.pin.slice(0,-1);else if(AD.pin.length<4)AD.pin+=d;pinDots();if(AD.pin.length===4)pinTry()});
$('#pinx').addEventListener('click',()=>{AD.pin='';pinHide()});
$('#admk').addEventListener('click',pinOpen);
async function pinTry(){const pin=AD.pin;AD.pin='';pinDots();$('#pinmsg').textContent='Revisando…';const r=await admPost('anfitrion',{pin});
  if(r.e==='bloqueado'){AD.until=Date.now()+(r.s||60)*1000;LS.set('adm-until',AD.until);pinHide();toast(`Muchos intentos. Espera ${Math.ceil((r.s||60)/60)} min`);return}
  if(r.e==='red'||r.e==='sinclave'){$('#pinmsg').textContent=r.e==='red'?'Sin conexión con el servidor: intenta otra vez':'El PIN todavía no está listo';pinPad();return}
  const k=r.ok&&admKeyFmt(r.t)?r.t:'';
  if(!k){AD.fails++;LS.set('adm-fails',AD.fails);vib([60,40,60]);if(AD.fails>=3){AD.fails=0;LS.set('adm-fails',0);AD.until=Date.now()+60000;LS.set('adm-until',AD.until);pinHide();toast('PIN incorrecto. Espera un minuto');return}
    $('#pinmsg').textContent='PIN incorrecto';pinPad();return}
  AD.fails=0;LS.set('adm-fails',0);AD.k=k;LS.set('adm-k',k);pinHide();vib(40);toast('🔑 Listo: este celular es el anfitrión');admHello()}
/* mensajes de la pantalla */
function admMsg(m){if(m.t==='adm-ok'){AD.ok=true;admUI();return}if(m.t==='adm-no'){AD.k='';LS.set('adm-k','');AD.ok=false;admUI();toast('La pantalla no reconoció tu llave: vuelve a poner el PIN');return}
  if(m.t==='adm-st'){AD.st=m;if(Array.isArray(m.black))LS.set('adm-black',m.black);if(!$('#adm').hidden)admDraw()}}
const admSend=(c,o)=>{psend(Object.assign({t:'adm',c},o||{}),1);tick();vib(15)};
/* doble toque para lo delicado */
function admTwice(key,el,msg){const now=Date.now();if(AD.conf[key]&&now-AD.conf[key]<3500){AD.conf[key]=0;return true}AD.conf[key]=now;if(el){const t=el.textContent;el.textContent=msg||'¿Seguro? Toca otra vez';el.classList.add('warn');later(3500,()=>{if(el.isConnected){el.textContent=t;el.classList.remove('warn')}})}return false}
/* panel */
function admOpen(){admDraw();const a=$('#adm');a.hidden=false;encUnder();if(!RM())a.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'})}
function admClose(){$('#adm').hidden=true;AD.cover=false;encUnder()}
/* la pregunta de encuesta (abajo, encima de todo) no debe tapar el panel del anfitrión ni el teclado del PIN: mientras
   están abiertos se esconde y regresa al cerrarlos */
function pinHide(){$('#pin').hidden=true;encUnder()}
function encUnder(){const e=$('#encb');if(e)e.style.visibility=!$('#adm').hidden||!$('#pin').hidden?'hidden':''}
$('#admt').addEventListener('click',()=>{$('#adm').hidden?admOpen():admClose()});$('#admx').addEventListener('click',admClose);
$('.adm-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;AD.tab=b.dataset.tab;$$('.adm-tabs [data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));admDraw()});
const AB=(cmd,label,cls,extra)=>`<button type="button" class="adm-b ${cls||''}" data-c="${cmd}" ${extra||''}>${label}</button>`;
function admDraw(){const s=AD.st,b=$('#admbody');if(!s){b.innerHTML='<p class="adm-note">Conectando con la pantalla…</p>';return}let h='';
  const score=`<div class="adm-sc">${[0,1].map(t=>`<span style="--tc:${TCOL[t]}">${esc(s.names[t])} <b>${s.sc[t]}</b></span>`).join('')}</div>`;
  if(AD.tab==='b'){
    if(s.lob){h+=`<p class="adm-note">La pantalla está en la sala.</p>`;if(s.saved){if(s.cont)h+=AB('cont','▶ Continuar la partida','gd big');h+=AB('fresh','Empezar de nuevo','')}if(s.start)h+=AB('start','▶ '+esc(s.start),'gd big');h+=s.tor?`<p class="adm-note">🏆 Torneo: partida ${Math.min(s.tor.g+1,s.tor.n)} de ${s.tor.n}</p>`+AB('torx','Cancelar el torneo',''):`<p class="adm-note">🏆 Torneo (tabla, ceremonia y premios):</p>`+AB('tor3','3 partidas','')+AB('tor4','4 partidas','')+AB('tor5','5 partidas','')}
    else{h+=score;if(s.q)h+=`<p class="adm-q">${s.rn?`Ronda ${s.rn} · `:''}${esc(s.q)}</p>`;
      if(s.nc)h+=`<div class="adm-nc">${AB('nocontaba','↩ No contaba','x')}<small>${esc(s.nc)}</small></div>`;
      if(s.q&&['play','steal','done'].includes(s.ph))h+=AB('star','⭐ Marcar este momento (sale al final)','');
      if(s.wauto)h+=AB('wauto','🎡 Girar la ruleta por ellos','gd');
      if(s.fin)h+=AB('finagain','🎉 Otra partida','gd big')+AB('fincl','Cerrar la ceremonia','');
      h+=`<div class="adm-ctl">${s.ctl.map(c=>AB('ctl',esc(c.l),c.c==='x'?'x big':c.c==='gd'?'gd big':c.c==='gh'?'gh':'',`data-a="${esc(c.a)}"`)).join('')}</div>`;
      if(s.n&&['play','steal','done'].includes(s.ph))h+=`<p class="adm-lbl">${AD.cover?'Toca la ficha que quieres tapar':'Destapar una ficha'}</p><div class="adm-bd">${s.rev.map((r,i)=>`<button type="button" class="adm-t${r?' on':''}${AD.cover&&r?' cov':''}" data-c="${AD.cover?'cover':'tile'}" data-i="${i}" ${(AD.cover?!r:r)?'disabled':''}>${i+1}</button>`).join('')}</div>`}}
  else{
    h+=`<p class="adm-lbl">Correcciones</p><div class="adm-g">${AB('undox','Quitar la última ✕','',s.ux?'':'disabled')}${AB('cover1',AD.cover?'Cancelar tapar':'Tapar una ficha','',s.rev.some(Boolean)&&s.ph!=='done'?'':'disabled')}
      ${AB('redo','Repetir la ronda','',s.q?'':'disabled')}${AB('skipq','Cambiar la pregunta','',s.q?'':'disabled')}</div>${AB('blackq','👎 Quitar esta pregunta para siempre','x',s.q?'':'disabled')}
      <p class="adm-lbl">Puntos</p>${[0,1].map(t=>`<div class="adm-pt" style="--tc:${TCOL[t]}"><b>${esc(s.names[t])} · ${s.sc[t]}</b><span>${[-10,-5,5,10].map(d=>`<button type="button" class="adm-b" data-c="pts" data-t="${t}" data-d="${d}">${d>0?'+':''}${d}</button>`).join('')}</span></div>`).join('')}
      <p class="adm-lbl">Partida</p><div class="adm-g">${AB('sala','Ir a la sala','',s.lob?'disabled':'')}${AB('fresh','Reiniciar la partida','x')}</div>
      <label class="adm-sw"><input type="checkbox" id="admhide" ${s.hide?'checked':''}> Esconder los botones en la pantalla</label>
      <div class="adm-cf"><span>🐢 Modo ligero en la pantalla${s.liteOn&&s.lite==='auto'?' (se activó solo)':''}</span><div>${[['auto','Auto'],['on','Sí'],['off','No']].map(([v,l])=>`<button type="button" class="adm-b" data-c="lite" data-v="${v}" aria-pressed="${s.lite===v}">${l}</button>`).join('')}</div></div>
      <p class="adm-lbl">Ajustes</p>${admCfg(s.cfg)}
      <p class="adm-lbl">Premio</p><form class="adm-pz" id="admpz"><input id="admpzi" maxlength="40" value="${esc(s.cfg.prize)}" placeholder="Ej. escogen la película"><button class="adm-b gd">Guardar</button></form>
      <p class="adm-lbl">Equipos</p>${[0,1].map(t=>`<div class="adm-tm" style="--tc:${TCOL[t]}"><form class="adm-tn" data-t="${t}"><input value="${esc(s.names[t])}" maxlength="14" aria-label="Nombre del equipo"><button class="adm-b">✓</button></form>
        ${s.ps.filter(p=>p.t===t).map(p=>`<div class="adm-p"><span>${esc(p.n)}</span><button type="button" class="adm-b" data-c="move" data-u="${esc(p.u)}" aria-label="Cambiar de equipo">⇄</button><button type="button" class="adm-b" data-c="ren" data-u="${esc(p.u)}" data-n="${esc(p.n)}" aria-label="Cambiarle el nombre">✏️</button><button type="button" class="adm-b x" data-c="kick" data-u="${esc(p.u)}" aria-label="Sacar">✕</button></div>`).join('')||'<p class="adm-note">Nadie todavía.</p>'}</div>`).join('')}
      <p class="adm-lbl">Preguntas quitadas (${s.black.length})</p>${s.black.length?s.black.map(q=>`<div class="adm-p"><span>${esc(q)}</span><button type="button" class="adm-b" data-c="blkdel" data-q="${esc(q)}">Restaurar</button></div>`).join(''):'<p class="adm-note">Ninguna.</p>'}
      <p class="adm-lbl">Respuestas que no contaron (${(s.ncl||[]).length})</p>${(s.ncl||[]).length?(s.ncl||[]).map(x=>`<div class="adm-p"><span>${esc(x.t||'')}<small> · ${esc(x.q||'')}</small></span></div>`).join('')+AB('ncclr','Borrar la lista',''):'<p class="adm-note">Ninguna.</p>'}`}
  b.innerHTML=h}
function admCfg(c){const row=(k,lbl,opts,cur)=>`<div class="adm-cf"><span>${lbl}</span><div>${opts.map(([v,l])=>`<button type="button" class="adm-b" data-c="cfg" data-k="${k}" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div></div>`;
  return row('secs','Segundos',[['15','15'],['20','20'],['30','30']],c.secs)+row('rounds','Rondas',[['3','3'],['5','5'],['7','7'],['0','Sin límite']],c.rounds)+row('wheel','Ruleta',[['1','Sí'],['0','No']],c.wheel?1:0)+row('ans','Quién escribe',[['turnos','Por turnos'],['equipo','Cualquiera']],c.ans)}
$('#admbody').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;const c=b.dataset.c;
  if(c==='cover1'){AD.cover=!AD.cover;AD.tab='b';$$('.adm-tabs [data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tab==='b')));admDraw();return}
  if(c==='cover'){AD.cover=false;admSend('cover',{i:+b.dataset.i});admDraw();return}
  if(c==='tile'){admSend('tile',{i:+b.dataset.i});return}
  if(c==='ctl'){admSend('ctl',{a:b.dataset.a});return}
  if((c==='fresh'||c==='blackq'||c==='kick'||c==='ncclr')&&!admTwice(c+(b.dataset.u||''),b))return;
  if(c==='star'){admSend('star');toast('⭐ Guardado: sale en los momentos del final');return}
  if(c==='pts'){admSend('pts',{tm:+b.dataset.t,d:+b.dataset.d});return}
  if(c==='cfg'){admSend('cfg',{k:b.dataset.k,v:b.dataset.v});return}
  if(c==='lite'){admSend('lite',{v:b.dataset.v});return}
  if(c==='move'||c==='kick'){admSend(c,{u:b.dataset.u});return}
  if(c==='ren'){const v=prompt(`Nombre nuevo para ${b.dataset.n||'este jugador'}:`,b.dataset.n||'');if(v==null)return;const r=nmCheck(v);if(r[0]){toast(r[0]);return}admSend('ren',{u:b.dataset.u,v:r[1]});return}
  if(c==='blkdel'){admSend('blkdel',{q:b.dataset.q});return}
  admSend(c)});
$('#admbody').addEventListener('change',e=>{if(e.target.id==='admhide')admSend('hide',{v:e.target.checked})});
$('#admbody').addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(f.id==='admpz'){admSend('prize',{v:$('#admpzi').value});toast('Premio guardado');return}
  if(f.classList.contains('adm-tn')){admSend('tname',{tm:+f.dataset.t,v:$('input',f).value});toast('Nombre guardado')}});
admUI();
/* ===================== REACCIONES: emojis que salen en la pantalla grande ===================== */
$('#rxp').innerHTML=REACT.map((e,i)=>`<button type="button" data-e="${i}" aria-label="Mandar ${e}">${e}</button>`).join('');
let RXT=0,RXC=0;
function rxShow(){$('#rxbar').hidden=!(MODE==='play'&&!P.picking)}
function rxAuto(){clearTimeout(RXC);RXC=later(6000,()=>{$('#rxp').hidden=true;$('#rxk').setAttribute('aria-expanded','false')})}
$('#rxk').addEventListener('click',()=>{const o=$('#rxp').hidden;$('#rxp').hidden=!o;$('#rxk').setAttribute('aria-expanded',String(o));if(o)rxAuto()});
$('#rxp').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;const now=performance.now();if(now-RXT<500)return;RXT=now;const i=+b.dataset.e;
  psend({t:'react',e:i});reactFx({e:i,av:myAvF(),tm:P.team});vib(12);rxAuto();if(!RM())b.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:260})});
/* ===================== CÓMO SE JUEGA (20 s, opcional) ===================== */
const TUT=[['📲','Únete','Escanea el QR de la pantalla grande (o escribe el código que te pasen) y ponte tu nombre.','1'],
  ['🎨','Escoge tu equipo','Toca tu equipo. Si solo quieres ver, toca «👀 Solo quiero ver» y podrás votar y mandar reacciones.','2'],
  ['🚦','Gana el botón','Cuando la luz se ponga verde, ¡toca tu botón! El más rápido gana el turno para su equipo. Si tocas antes, lo pierden.','3'],
  ['✍️','Adivina qué dijeron','Escribe en tu celular lo que crees que dijeron las 100 personas. Si está en el tablero, se destapa y suma puntos.','4'],
  ['❌','Tres errores = robo','Con 3 ✕, el otro equipo se pone de acuerdo en secreto y tiene una sola oportunidad para robarse los puntos.'],
  ['🎟️','Comodines','Una vez por partida: 💡 Pista (una letra), 🤫 Silencio (calla al que escribe del otro equipo) y 💬 Junta (pausa para platicar).'],
  ['🎡','La ruleta','Multiplica los puntos de la ronda. ¡Aviéntala con fuerza! Pero no tanta… o la rompes.']];
const TU={i:0,T:0,t0:0,D:4000};
function tutGo(i){TU.i=Math.max(0,Math.min(TUT.length-1,i));const[ic,t,p,im]=TUT[TU.i];$('#tutic').textContent=ic;
  {const g=$('#tutimg');if(g){g.hidden=!im;if(im)g.src=`img/tuto/${im}.webp`;$('#tutic').classList.toggle('sm',!!im)}}$('#tutt').textContent=t;$('#tutp').textContent=p;$('#tutn').textContent=`${TU.i+1} de ${TUT.length}`;
  $('#tutprev').disabled=TU.i===0;$('#tutnext').textContent=TU.i===TUT.length-1?'✓':'▶';TU.t0=performance.now();
  if(!RM())$('.tut-card').animate([{opacity:.4,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)'});tick()}
function tutOpen(){$('#tut').hidden=false;tutGo(0);clearInterval(TU.T);TU.T=setInterval(()=>{const f=(performance.now()-TU.t0)/TU.D;$('#tutbar').style.transform=`scaleX(${((TU.i+Math.min(1,f))/TUT.length).toFixed(3)})`;
  if(f>=1){if(TU.i<TUT.length-1)tutGo(TU.i+1);else TU.t0=performance.now()+1e9}},100)}
function tutClose(){$('#tut').hidden=true;clearInterval(TU.T)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(b){ac();loadSounds();tutOpen()}});
$('#tutprev').addEventListener('click',()=>tutGo(TU.i-1));$('#tutnext').addEventListener('click',()=>{if(TU.i===TUT.length-1)tutClose();else tutGo(TU.i+1)});$('#tutx').addEventListener('click',tutClose);
/* ===================== ESPECTADORES: ver sin jugar (y mandar reacciones) ===================== */
function showSpec(){P.picking=false;$('#pick').hidden=true;$('#pad').hidden=false;$('#v-play').classList.add('spec');drawMe();gvShow();rxShow();
  padState('idle','👀 Estás viendo',GV&&GV.on?'El juego se ve aquí arriba. Manda reacciones con 😀. Si quieres jugar, toca tu nombre → Cambiar de equipo.':'Mira la pantalla grande y manda reacciones con 😀. Si quieres jugar, escoge equipo con “Cambiar de equipo”.')}
$('#pspec').addEventListener('click',()=>{ac();loadSounds();P.spec=true;P.team=-1;LS.set('bt-team',{code:P.code,team:-1,spec:1});psend({t:'team',team:-1,spec:1},1);tick();showSpec()});
/* ===================== FOTO DE LOS GANADORES (opcional): se enmarca aquí; a la pantalla grande solo se manda por conexión directa ===================== */
let FPH=null;
function phLoad(file){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=e=>{URL.revokeObjectURL(u);ko(e)};im.src=u})}
function phScaled(im,max,q){const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
async function phFrame(im,m){try{await document.fonts.load('60px "Lilita One"')}catch(e){}const W=900,H=1140,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),tc=m.w>=0?TCOL[m.w]:'#ff2e88';
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#232c86');g.addColorStop(1,'#0b0f3a');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<40;i++){x.fillStyle=['#ffc42e','#ff2e88','#3fe0cc','#fff'][i%4];x.globalAlpha=.55;x.beginPath();x.arc(Math.random()*W,Math.random()*H,3+Math.random()*5,0,7);x.fill()}x.globalAlpha=1;
  const P0=60,S=W-2*P0;x.fillStyle='#ffc42e';x.fillRect(P0-14,P0-14,S+28,S+28);x.fillStyle=tc;x.fillRect(P0-6,P0-6,S+12,S+12);
  const r=Math.max(S/im.naturalWidth,S/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;x.save();x.beginPath();x.rect(P0,P0,S,S);x.clip();x.drawImage(im,P0+(S-w)/2,P0+(S-h)/2,w,h);x.restore();
  x.textAlign='center';x.fillStyle='#fff';x.font='64px "Lilita One",Rubik,sans-serif';const ln=n=>/^(los|las|el|la)\s/i.test(n)?n:'los '+n;x.fillText(m.w<0?'¡Empate!':`🏆 ¡Ganaron ${m.w===0||m.w===1?ln(NAMES[m.w]):''}!`,W/2,P0+S+96);
  x.font='bold 34px Rubik,sans-serif';x.fillStyle='#ffd76a';x.fillText(`${NAMES[0]} ${m.sc[0]} · ${NAMES[1]} ${m.sc[1]}`,W/2,P0+S+150);
  x.font='bold 26px Rubik,sans-serif';x.fillStyle='#b9c1f5';x.fillText('100 Familiares Dijeron · '+new Date().toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'}),W/2,H-34);
  return c.toDataURL('image/jpeg',.9)}
/* sin conexión directa: la foto va cifrada con la clave del QR, en pedazos, por el servidor (el servidor solo ve letras revueltas) */
/* clave propia con la pantalla (ECDH), para mandar y recibir la foto aunque hayas entrado escribiendo el código */
let PHX=null;async function phxStart(){try{if(PHX)return;const kp=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);PHX={kp,key:null};psend({t:'phk',pk:nubeB64(new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey)))},1)}catch(e){}}
async function phxGot(pk){try{if(!PHX||typeof pk!=='string'||pk.length>200)return;const pub=await crypto.subtle.importKey('raw',nubeU8(pk),{name:'ECDH',namedCurve:'P-256'},false,[]);PHX.key=await crypto.subtle.deriveKey({name:'ECDH',public:pub},PHX.kp.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}catch(e){}}
/* la foto de los ganadores que llega de la pantalla */
const PHIN={};function phGot(img,by){if(typeof img!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img)||img.length>450000)return;$('#finphgimg').src=img;$('#finphgby').textContent=`📸 Foto de ${String(by||'los ganadores').slice(0,14)}`;$('#finphgot').hidden=false;if($('#finph').hidden)$('#finph').hidden=false;sf('rec',.6)}
async function phIn(m){const id=String(m.id||''),n=m.n|0,i=m.i|0;if(!id||n<1||n>80||i<0||i>=n||typeof m.d!=='string'||m.d.length>20000||!PHX||!PHX.key)return;const b=PHIN[id]||(PHIN[id]={n,iv:String(m.iv||''),parts:[],got:0});if(b.parts[i]==null){b.parts[i]=m.d;b.got++}if(b.got<b.n)return;delete PHIN[id];
  try{phGot(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:nubeU8(b.iv)},PHX.key,nubeU8(b.parts.join('')))),m.by)}catch(e){}}
async function phRelay(img){const kk=LS.get('bt-key',null);if(PHX&&PHX.key)return phRelayX(img);if(!kk||kk.code!==P.code||!kk.k){$('#finphnote').textContent='Para mandarla a la pantalla grande, entra escaneando el QR (ahí viene la clave para mandarla cifrada). Aquí sí la puedes guardar.';return}
  $('#finphnote').textContent='Mandando a la pantalla grande…';
  try{const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('100f-foto:'+kk.k)),key=await crypto.subtle.importKey('raw',h,'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(img)));let bin='';for(let i=0;i<ct.length;i+=8192)bin+=String.fromCharCode.apply(null,ct.subarray(i,i+8192));
    const b64=btoa(bin),CH=12000,n=Math.ceil(b64.length/CH),id=Date.now().toString(36),iv64=btoa(String.fromCharCode.apply(null,iv));
    for(let i=0;i<n;i++){psendNet({t:'wph',id,i,n,iv:iv64,d:b64.slice(i*CH,(i+1)*CH)},1);await new Promise(r=>setTimeout(r,60))}
    later(15000,()=>{if($('#finphnote').textContent==='Mandando a la pantalla grande…')$('#finphnote').textContent='No llegó a la pantalla grande. Aquí sí la puedes guardar.'})}
  catch(e){$('#finphnote').textContent='No se pudo mandar a la pantalla grande, pero aquí la puedes guardar.'}}
async function phRelayX(img){$('#finphnote').textContent='Mandando a la pantalla grande…';try{const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},PHX.key,new TextEncoder().encode(img))),b=nubeB64(ct),iv64=nubeB64(iv),CH=12000,n=Math.ceil(b.length/CH),id=Date.now().toString(36);
    for(let i=0;i<n;i++){psendNet({t:'wph',e:'x',id,i,n,iv:iv64,d:b.slice(i*CH,(i+1)*CH)},1);await new Promise(r=>setTimeout(r,60))}
    later(15000,()=>{if($('#finphnote').textContent==='Mandando a la pantalla grande…')$('#finphnote').textContent='No llegó a la pantalla grande. Aquí sí la puedes guardar.'})}catch(e){$('#finphnote').textContent='No se pudo mandar a la pantalla grande, pero aquí la puedes guardar.'}}
/* animaciones largas en la tele (presentación y final): el anfitrión las salta; los demás votan y se salta si TODOS votan */
let LGV={on:0,k:'',mine:false};
function longDraw(m){let b=$('#lgsk');if(!b){b=document.createElement('button');b.type='button';b.id='lgsk';b.className='lgsk';b.hidden=true;document.body.appendChild(b);
    b.addEventListener('click',()=>{if(!LGV.on)return;tick();if(AD&&AD.ok){admSend('skip');return}if(LGV.mine)return;LGV.mine=true;psend({t:'skipv'},1);longDraw(Object.assign({},LGV.m,{v:(LGV.m.v||0)+1}))})}
  if(!m.on){LGV={on:0,k:'',mine:false};b.hidden=true;return}if(LGV.k!==m.k||!LGV.on)LGV.mine=false;LGV.on=1;LGV.k=m.k;LGV.m=m;b.hidden=false;
  const host=AD&&AD.ok,n=+m.n||0,v=+m.v||0;b.disabled=!host&&LGV.mine;
  b.innerHTML=host?'⏭️ Saltar <small>(anfitrión)</small>':LGV.mine?`⏳ Esperando a los demás <small>${v} de ${n}</small>`:`⏭️ Saltar${v?` <small>${v} de ${n} quieren</small>`:''}`}
/* mandar la foto: por la conexión directa si está viva, esperando que la pantalla diga que le llegó; si en 4 s no
   contesta (al abrir la cámara el celular se sale un momento del juego y la conexión directa puede quedar muerta
   aunque parezca abierta) o si la foto es muy grande para un solo mensaje, va por el servidor */
let PHW=null;
function phSend(img){clearTimeout(PHW&&PHW.t);PHW=null;
  if(dcLive()&&img.length<200000){try{P.dc.send(JSON.stringify({t:'wphoto',img}));$('#finphnote').textContent='Mandando a la pantalla grande…';
    PHW={img,t:later(4000,()=>{if(PHW&&PHW.img===img){PHW=null;phRelay(img)}})};return}catch(er){}}
  phRelay(img)}
$('#finphcam').addEventListener('click',()=>$('#finphf').click());$('#finphre').addEventListener('click',()=>$('#finphf').click());
$('#finphf').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||!FPH)return;
  try{const im=await phLoad(f);const fr=await phFrame(im,FPH);$('#finphimg').src=fr;$('#finphpic').hidden=false;$('#finphcam').hidden=true;
    const small=phScaled(im,640,.72);
    phSend(small);
    if(!RM())$('#finphpic').animate([{opacity:0,transform:'rotate(-6deg) scale(.8)'},{opacity:1,transform:'rotate(-2deg) scale(1)'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'forwards'});sf('rec',.7)}
  catch(er){toast('No se pudo abrir esa foto.')}});
$('#finphsave').addEventListener('click',async()=>{const u=$('#finphimg').src;if(!u)return;
  try{if(navigator.canShare){const b=await (await fetch(u)).blob(),file=new File([b],'100-familiares-ganadores.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'100 Familiares Dijeron'});return}}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=u;a.download='100-familiares-ganadores.jpg';document.body.appendChild(a);a.click();a.remove()});
/* ===================== MI PERFIL: contadores, logros y premios (todo se guarda en este celular; no hay cuentas) ===================== */
const PF=(p=>{p=p&&typeof p==='object'?p:{};p.c=p.c&&typeof p.c==='object'?p.c:{};p.ach=p.ach&&typeof p.ach==='object'?p.ach:{};p.eq=eqClean(p.eq);p.coin=Number.isFinite(p.coin)&&p.coin>0?Math.floor(p.coin):0;p.own=p.own&&typeof p.own==='object'?p.own:{};p.tp=p.tp&&typeof p.tp==='object'?p.tp:{};p.cre=p.cre?1:0;p.col=p.col&&typeof p.col==='object'?p.col:{};p.comp=p.comp&&typeof p.comp==='object'?p.comp:{};p.achr=p.achr&&typeof p.achr==='object'?p.achr:{};p.achc=p.achc&&typeof p.achc==='object'?p.achc:{};p.nm=typeof p.nm==='string'&&!nmCheck(p.nm)[0]?p.nm:'';try{if(tpFix(p))LS.set('bt-prof',p)}catch(e){}return p})(LS.get('bt-prof',null));
/* tu nombre es uno solo y se queda (cambiarlo cuesta fichas) */
const NMPRICE=300;P.name=PF.nm;
function nmSet(n,free){PF.nm=n;P.name=n;LS.set('bt-name',n);pfSave();later(2500,nubeAuto);if(MODE==='play')meSend();nmDraw();if(!$('#prof').hidden)profDraw()}
function nmDraw(){const f=!!PF.nm;$('#nmfix').hidden=!f;$('#pname').hidden=f;$('#pnamel').hidden=f;if(f){$('#nmfixn').textContent=PF.nm;try{$('#nmav').innerHTML=avSVG(myAvF())}catch(e){}}}
nmDraw();
let SEEN=(a=>Array.isArray(a)?a.filter(x=>typeof x==='string').slice(-500):[])(LS.get('bt-seen',[]));
const PEN=new Set(),UNQ=[];let UNON=false;
function pfSave(){LS.set('bt-prof',PF);try{psSaved(PF,P.av)}catch(e){}}
function pfAdd(k,v){PF.c[k]=(PF.c[k]||0)+(v==null?1:v);pfCheck()}
function pfCheck(){const nu=[];LOGROS.forEach(l=>{if(PF.ach[l.id])return;const v=lgVal(PF,l);if(v>=l.goal){PF.ach[l.id]=Date.now();PF.achr[l.id]=lgR(l.id);nu.push(Object.assign({},l,{r:lgR(l.id)}))}});pfSave();if(nu.length)coinAdd(nu.reduce((a,l)=>a+COIN.ach[l.r],0));
  if(nu.length){nu.sort((a,b)=>a.r-b.r).forEach(l=>UNQ.push(l));unlNext();if(!$('#prof').hidden)profDraw()}
  if(window.__diaChk)try{window.__diaChk()}catch(e){}}
/* lo que tengo desbloqueado para ponerme */
const pfRmax=()=>Math.max(-1,...Object.keys(PF.ach).filter(k=>LGM[k]).map(k=>lgKept(PF,k)));
const pfHasR=r=>Object.keys(PF.ach).some(k=>LGM[k]&&lgKept(PF,k)===r);
/* si un logro bajó de rareza: fichas de compensación y te quedas con lo que te dio */
function pfRar(){const r=rarComp(PF);pfSave();if(!(r.coin>0))return;coinAdd(r.coin);
  r.L.forEach(x=>UNQ.push({id:'rar',r:x.from,ic:'🎁',lab:'¡Compensación!',n:x.l.n,d:lgR(x.l.id)===x.l.r?`Reacomodamos las rarezas: ahora es ${RAR[x.to].n} (antes era ${RAR[x.from].n}). Te quedas con todo lo que te dio.`:`Este logro ya lo tiene mucha gente, así que bajó de ${RAR[x.from].n} a ${RAR[x.to].n}. Te quedas con todo lo que te dio.`,x:`+${x.n} <i class=coin></i> de compensación`}));unlNext()}
function meSend(){psend({t:'me',av:myAvF(),eq:PF.eq,n:PF.nm||undefined,md:mdSend(),dp:dpSend(),x:xSend()},1)}
/* con quién se une tu hilo de luz en la sala (Dupla imbatible / Seis siete; lgDp en logros.js) */
function dpSend(){try{return lgDp(PF)}catch(e){return undefined}}
/* v76: los 2 datos de «Mi tarjeta» con su valor, para la presentación de equipos en la tele */
function mdSend(){try{return mdCard(PF,own).map(x=>({k:x.k,v:x.v}))}catch(e){return undefined}}
/* avisos de la pantalla grande sobre lo que hiciste */
function onPe(m){const key=P.code+':'+m.n;if(m.n!=null){if(PEN.has(key))return;PEN.add(key);if(PEN.size>400)PEN.delete(PEN.values().next().value)}const v=m.v||{};
  switch(m.e){
    case 'q':if(typeof m.id==='string'&&!SEEN.includes(m.id)){SEEN.push(m.id);if(SEEN.length>500)SEEN=SEEN.slice(-500);LS.set('bt-seen',SEEN)}return;
    case 'hit':PF.c.hits=(PF.c.hits||0)+1;if(v.i===0)PF.c.ones=(PF.c.ones||0)+1;if(v.steal)PF.c.steals=(PF.c.steals||0)+1;coinAdd(COIN.hit+(v.i===0?COIN.one:0)+(v.steal?COIN.steal:0));if(v.hive)PF.c.hive=(PF.c.hive||0)+1;pfCheck();return;
    case 'gend':PF.c.games=(PF.c.games||0)+1;lgGame(PF,v);if(v.won){PF.c.wins=(PF.c.wins||0)+1;PF.c.streak=(PF.c.streak||0)+1;PF.c.streakMax=Math.max(PF.c.streakMax||0,PF.c.streak);
        if(v.diff>=300)PF.c.win300=(PF.c.win300||0)+1;if(v.perfect)PF.c.perfect=(PF.c.perfect||0)+1;if(v.comeback)PF.c.comeback=(PF.c.comeback||0)+1;if(v.edge)PF.c.edge=(PF.c.edge||0)+1}
      else if(!v.tie)PF.c.streak=0;later(4000,()=>rarSync(1));
      {const d=shopDay(),k=v.rd==null||v.rd>=3?1:.5;coinAdd(k*(COIN.game+(v.won?COIN.win:v.tie?COIN.tie:0))+(PF.day!==d?COIN.day:0)+(v.won&&PF.c.streak>=3?COIN.streak:0));PF.day=d}pfCheck();if(window.__diaGend)try{window.__diaGend(v)}catch(e){}return;
    case 'fm':if(v.solo>0)coinAdd(Math.min(COIN.flMax,Math.round(v.solo/10)));if(v.solo>=150)PF.c.fm150=(PF.c.fm150||0)+1;if(v.team>=200)PF.c.fm200=(PF.c.fm200||0)+1;if(v.all1)PF.c.mente=(PF.c.mente||0)+1;if(v.almas)PF.c.almas=(PF.c.almas||0)+1;pfCheck();if(window.__diaFm)try{window.__diaFm(v)}catch(e){}return;
    case 'temp':tpPrize(v);return;
    case 'comp':compGet(v);return;
    default:if(lgCount(PF,m.e,v))pfCheck();else if(['steal3','clean','sup','brk','brk4','cmd3'].includes(m.e))pfAdd(m.e)}}
/* botones: lo cuenta el propio celular con el resultado que le llega */
const RSD=new Set();
function pfRes(m){const k=P.code+':'+m.r;if(RSD.has(k))return;
  if(m.kind==='foul'&&m.foul){RSD.add(k);if(m.foul.uid===P.uid)pfAdd('fouls');return}
  if(m.kind!=='ok'||!Array.isArray(m.list))return;const me=m.list.find(x=>x.uid===P.uid);if(!me)return;RSD.add(k);
  if(PF.best==null||me.rt<PF.best)PF.best=me.rt;if(m.list[0].uid===P.uid){PF.c.bz=(PF.c.bz||0)+1;coinAdd(COIN.bz);if(me.rt<180)PF.c.rayo=(PF.c.rayo||0)+1;if(me.rt<140)PF.c.luz=(PF.c.luz||0)+1;if(lgPhoto(m.list,P.uid))PF.c.photo=(PF.c.photo||0)+1;if(String(P.av).split('~')[0]==='potra'&&(PF.c.helios||0)===1){if(!PF.helg||PF.helg.c!==P.code)PF.helg={c:P.code,n:0};if(++PF.helg.n>=3)helStep(2)}}
  if(me.rt===333)PF.c.t333=(PF.c.t333||0)+1;if(m.list.some(x=>x.uid!==P.uid&&x.team!==me.team&&x.rt===me.rt))PF.c.twin=(PF.c.twin||0)+1;pfCheck()}
/* ===== animación al desbloquear (solo en tu celular; mientras más raro, más espectacular) ===== */
const UNIC=['🏅','🎖️','💎','🔮','👑','🌈','🗝️'];
/* los comunes y poco comunes salen arriba aunque estés contestando; los demás esperan un momento tranquilo */
function unlNext(){if(UNON||!UNQ.length)return;if(['arm','wait','go'].includes(P.phase)||(WP&&(WP.spin||WP.drag))){later(1500,unlNext);return}
  /* si estás contestando o en una junta, los chiquitos pasan primero (no se quedan atorados detrás de uno grande) */
  const calm=$('#ask').hidden&&$('#chat').hidden&&$('#flp').hidden,i=calm?0:UNQ.findIndex(l=>l.r<2);if(i<0){later(1500,unlNext);return}UNON=true;unlShow(UNQ.splice(i,1)[0])}
function unlShow(l){const r=l.r,R0=RAR[r],box=$('#unl'),card=$('#unlcard');box.className='unl r'+r;box.style.setProperty('--rc',R0.c);
  $('#unlr').textContent=l.lab||(l.x?'¡Temporada!':'')||`${r===6?'¡Logro secreto!':'Logro desbloqueado'} · ${R0.n}`;$('#unlic').textContent=l.ic||UNIC[r];coinTx($('#unld'),l.d);
  const first=!l.x&&Object.keys(PF.ach).filter(k=>LGM[k]&&lgKept(PF,k)===r).length===1,extra=[`Título nuevo: «${l.n}»`];if(first)extra.push(`Aura ${R0.n.toLowerCase()}`);
  const hz=HORSES.find(h=>h.r===r),wr=WRITES.find(w=>w.r===r);if(first&&hz)extra.push(hz.n);if(first&&wr)extra.push(wr.n);if(r>=4&&LGAU[l.id])extra.push(`Aura, letras y burbuja propias ${LGAU[l.id].e}`);if(l.pr)extra.push(l.pr.replace(/^./,c=>c.toUpperCase()));if(l.hi)extra.push('📜 Tiene historia: búscala en tus logros');extra.push(`+${COIN.ach[r]} <i class=coin></i>`);coinTx($('#unlt'),'🎁 '+(l.x||extra.join(' · ')));
  /* (el nombre que se va escribiendo de la tarjeta de antes se corta: si no, se encimaba con el de la nueva) */
  const nm=$('#unln');clearInterval(nm._tk);box._hd=0;box.hidden=false;const rm=RM(),dur=[2800,3200,3800,4800,6000,7000,7200][r];
  if(r>=5&&!rm){nm.textContent='';const s=r===6?'!¿#%&$@*?':'',T0=performance.now(),L=l.n.length;
    const tk=nm._tk=setInterval(()=>{const k=Math.min(L,Math.floor((performance.now()-T0)/(r===6?55:85)));nm.textContent=l.n.slice(0,k)+(r===6&&k<L?Array.from({length:Math.min(3,L-k)},()=>s[Math.floor(Math.random()*s.length)]).join(''):'');if(k>=L)clearInterval(tk)},40)}
  else nm.textContent=l.n;
  if(!rm){card.animate(r<=1?[{opacity:0,transform:'translateY(-60px)'},{opacity:1,transform:'none'}]:r===2?[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.06)',offset:.7},{opacity:1,transform:'none'}]:
      r===6?[{opacity:0,transform:'scale(1.4)',filter:'blur(8px)'},{opacity:1,transform:'scale(.96)',filter:'none',offset:.6},{opacity:1,transform:'none'}]:[{opacity:0,transform:'scale(.2) rotate(-20deg)'},{opacity:1,transform:'scale(1.12) rotate(4deg)',offset:.65},{opacity:1,transform:'none'}],{duration:r<=1?380:r<4?560:800,easing:'cubic-bezier(.3,1.4,.5,1)'});
    later(r>=3?350:150,()=>spk(card,[10,16,24,40,60,70,30][r],r===6?['#ff2b4d','#fff','#7a0018']:r===5?['#ff5ce1','#ffd23f','#3fe0cc','#8b5cf6','#fff']:[R0.c,'#fff','#ffd76a']));
    if(r>=4)later(900,()=>spk(card,40,r===6?['#ff2b4d','#fff']:['#ffd23f','#fff','#ff8a00']));if(r===6){shake(card);later(700,()=>shake(card))}}
  vib([[30],[30,30,30],[40,40,80],[60,40,60,40,120],[80,50,80,50,200,60,300],[100,60,100,60,100,60,400],[200,80,60,80,60,80,500]][r]);
  if(r<=1)sf('rec',.6);else if(r<=3)sf('medf',.75);else{sf('medf',.85);later(300,()=>sf('top1',.6))}if(r===6&&AC&&!MUTED)later(150,()=>crashSnd(AC,OUT));
  clearTimeout(box._t);box._t=later(dur,unlHide)}
/* (dic 2026) dos toques seguidos ya no cierran también la tarjeta que sigue: solo cuenta el primero (box._hd) */
function unlHide(){const box=$('#unl');if(box.hidden||box._hd)return;box._hd=1;clearTimeout(box._t);const fin=()=>{box._hd=0;box.hidden=true;UNON=false;later(400,unlNext)};if(RM())fin();else box.animate([{opacity:1},{opacity:0}],{duration:240}).onfinish=fin}
$('#unl').addEventListener('click',unlHide);
/* ===== hoja "Mi perfil" ===== */
function profOpen(tab){profDraw();ptabSet(tab==='v'||tab==='l'?tab:'p');$('#prof').hidden=false;if(!RM())$('.prof-in').animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1)'})}
let VCAT='',VLK=false,VOWN={},VNEW={},LGF='near';
/* redibujar sin rehacer (dic 2026, v88): solo se cambia lo que cambió, así el vestidor no brinca ni se reinician las
   animaciones de lo que sigue igual. Lo que meten otros archivos (la maestría #msbox, «Mi tarjeta» y «Poder», con
   data-ext) se queda en su lugar. */
const MFOR=n=>n.nodeType===1&&(n.id==='msbox'||n.hasAttribute('data-ext'));
function morph(el,html){if(!el)return;const t=document.createElement('template');t.innerHTML=html;mkids(el,t.content)}
function mkids(a,b){const A=[...a.childNodes].filter(n=>!MFOR(n)),B=[...b.childNodes];let i=0;
  for(;i<B.length;i++){const n=B[i],o=A[i];
    if(!o){a.appendChild(n);continue}
    if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){a.replaceChild(n,o);continue}
    if(o.nodeType!==1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;continue}
    if(o.namespaceURI==='http://www.w3.org/2000/svg'){if(o.outerHTML!==n.outerHTML)a.replaceChild(n,o);continue}
    for(const at of [...o.attributes])if(!n.hasAttribute(at.name))o.removeAttribute(at.name);
    for(const at of [...n.attributes])if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value);
    mkids(o,n)}
  for(;i<A.length;i++)A[i].remove()}
function profDraw(){try{nubeDraw()}catch(e){}{const cp=$('#crep');if(cp&&cp.hidden===!!PF.cre){cp.hidden=!PF.cre;if(PF.cre)creRes()}}const c=PF.c,got=Object.keys(PF.ach).filter(k=>LGM[k]),rm=pfRmax();
  morph($('#profav'),avSVG(myAvF()));$('#profav').className='prof-av'+auraCls(PF.eq.a)+msCls(PF.eq);$('#proft').textContent=PF.nm||'Tú';coinTx($('#nmchg'),PF.nm?`✏️ Cambiar mi nombre · ${NMPRICE} <i class=coin></i>`:'✏️ Ponerme nombre (gratis)');titSet($('#proftt'),PF.eq.t,PF.eq.t?'«'+lgTitle(PF.eq.t)+'»':'Sin título',0);$('#proftt').className=PF.eq.t?titCls(PF.eq.t).trim():'';
  const st=[['🎮','Partidas',c.games||0],['🏆','Ganadas',c.wins||0],['🔔','Botones ganados',c.bz||0],['🎯','Atinadas',c.hits||0],['⭐','La #1',c.ones||0],['🕵️','Robos',c.steals||0],['⚡','Mejor tiempo',PF.best!=null?(PF.best/1000).toFixed(2)+' s':'—'],['🔥','Racha',(c.streak||0)+' (máx. '+(c.streakMax||0)+')']];
  $('#profst').innerHTML=st.map(([i,n,v])=>`<div><span>${i}</span><b>${esc(String(v))}</b><small>${n}</small></div>`).join('');
  const OWN={},CUR={},LK={},txt=h=>String(h).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  /* v88: cada cosa trae su 👁 «Vista previa» (vest2.js) para verla en acción sin ponérsela */
  const eye=(g,v,lab,why)=>`<button type="button" class="pc-eye" data-eye="${g}" data-ev="${esc(String(v))}"${why?` data-elk="${esc(why)}"`:''} aria-label="Vista previa: ${esc(txt(lab))}">👁</button>`;
  const chip=(g,v,lab,on,col)=>{const nb=v===''||v===-1||v==='-1';if(!nb)(OWN[g]=OWN[g]||[]).push(String(v));if(on)CUR[g]=lab;const b=`<button type="button" class="prof-chip${on?' on':''}${VNEW[g]&&VNEW[g].includes(String(v))?' nw':''}" data-g="${g}" data-v="${esc(String(v))}" aria-pressed="${on}"${col?` style="--rc:${col}"`:''}>${lab}</button>`;
    return nb?b:`<span class="pcw">${b}${eye(g,v,lab)}</span>`};
  const mine=k=>SHOP.filter(x=>x.k===k&&own(k,x.id)).sort((a,b)=>b.r-a.r),sc=x=>RAR[x.r].c,camp=Object.values(PF.tp).includes(1);
  const tit=chip('t','','Ninguno',!PF.eq.t)+(PF.cre?chip('t','tp_creador','🕰️ Atemporal',PF.eq.t==='tp_creador','#ffd23f')+chip('t','tp_creadorb','🕰️ Tiempo borrado',PF.eq.t==='tp_creadorb','#ff6b86'):'')+(camp?chip('t','tp_campeon','👑 Campeón de temporada',PF.eq.t==='tp_campeon','#ffd23f'):'')+(Array.isArray(PF.tor)&&PF.tor.some(x=>x.p===1)?chip('t','tp_torneo','🏆 Campeón del torneo',PF.eq.t==='tp_torneo','#ffd23f'):'')+((window.__rkTop&&window.__rkTop()>=4)?chip('t','tp_diamante','💎 Diamante',PF.eq.t==='tp_diamante','#8fb8ff'):'')+((window.__rkTop&&window.__rkTop()>=5)?chip('t','tp_67','🔥 6-7',PF.eq.t==='tp_67','#ff2d8a'):'')+(PF.c.sx6>0?chip('t','tp_six','6️⃣ Six',PF.eq.t==='tp_six','#ff2d8a'):'')+(PF.c.sx7>0?chip('t','tp_seven','7️⃣ Seven',PF.eq.t==='tp_seven','#1fd1c1'):'')+mine('ti').map(x=>chip('t',x.id,'🛒 '+esc(x.n),PF.eq.t===x.id,sc(x))).join('')+got.sort((a,b)=>lgKept(PF,b)-lgKept(PF,a)).map(k=>chip('t',k,esc(LGM[k].n),PF.eq.t===k,RAR[lgKept(PF,k)].c)).join('');
  const lgc=(g,pre)=>got.filter(k=>lgKept(PF,k)>=4&&LGAU[k]).sort((a,b)=>lgKept(PF,b)-lgKept(PF,a)).map(k=>chip(g,pre+k,`${LGAU[k].e} ${esc(LGM[k].n)}`,PF.eq[g]===pre+k,RAR[lgKept(PF,k)].c)).join('');
  const aur=chip('a',-1,'Ninguna',PF.eq.a===-1)+got.filter(k=>lgKept(PF,k)>=4&&LGAU[k]).sort((a,b)=>lgKept(PF,b)-lgKept(PF,a)).map(k=>chip('a','lg_'+k,`<i class="prof-dot${auraCls('lg_'+k)}"></i>${LGAU[k].e} ${esc(LGM[k].n)}`,PF.eq.a==='lg_'+k,RAR[lgKept(PF,k)].c)).join('')+(PF.cre?chip('a','cr',`<i class="prof-dot${auraCls('cr')}"></i>🕰️ Atemporal`,PF.eq.a==='cr','#ffd23f')+chip('a','crb',`<i class="prof-dot${auraCls('crb')}"></i>🕰️ Tiempo borrado`,PF.eq.a==='crb','#ff6b86'):'')+mine('au').map(x=>chip('a',x.id,`<i class="prof-dot${auraCls(x.id)}"></i>${esc(x.n.replace(/^Aura (de )?/,'').replace(/^./,c=>c.toUpperCase()))}`,PF.eq.a===x.id,sc(x))).join('')+RAR.map((R0,i)=>pfHasR(i)?chip('a',i,`<i class="prof-dot${auraCls(i)}"></i>${R0.n}`,PF.eq.a===i,R0.c):'').join('');
  const hor=(PF.cre?chip('h','creador','🕰️ Atemporal',PF.eq.h==='creador','#ffd23f'):'')+HORSES.map(h=>(h.lg?PF.ach[h.lg]:h.r<0||pfHasR(h.r))?chip('h',h.id,h.n,PF.eq.h===h.id,h.r>=0?RAR[h.r].c:''):'').join('')+mine('hz').map(x=>chip('h',x.id,esc(x.n),PF.eq.h===x.id,sc(x))).join('');
  const wri=(PF.cre?chip('w','creador','🕰️ Atemporal',PF.eq.w==='creador','#ffd23f')+chip('w','creadorb','🕰️ Tiempo borrado',PF.eq.w==='creadorb','#ff6b86'):'')+WRITES.map(w=>w.r<0||pfHasR(w.r)?chip('w',w.id,w.n,PF.eq.w===w.id,w.r>=0?RAR[w.r].c:''):'').join('')+lgc('w','lg')+mine('wr').map(x=>chip('w',x.id,esc(x.n),PF.eq.w===x.id,sc(x))).join('');
  const org=g=>{const t=cosOrigin(g,PF.eq[g],PF);return t?`<p class="prof-org">${esc(t)}</p>`:''};
  const pv=(k,id)=>{try{const s=k==='sk'?avJoin(P.av,id):k==='ac'?avJoin(P.av,'',id):k==='fo'?avJoin(P.av,'','',id):'';return s?`<i class="pv">${avSVG(s)}</i>`:''}catch(e){return''}};
  /* lo que te falta sale con candado y dice de dónde sale (tocarlo lo explica) */
  const lk=(g,lab,why,prev,id)=>{const b=`<button type="button" class="prof-chip lk vc-lr" data-lk="${esc(why||'')}"${id!=null?` data-pg="${g}" data-pv="${esc(String(id))}"`:''}>${prev||''}<span><b>🔒 ${lab}</b><small>${esc(why||'Todavía no lo tienes')}</small></span></button>`;
    (LK[g]=LK[g]||[]).push({w:String(why||''),h:id!=null?`<span class="pcw lkw">${b}${eye(g,id,lab,why||'Todavía no lo tienes')}</span>`:b});return''};
  const nmx=x=>esc(x.n.replace(/^(Piel|Fondo|Burbuja|Celebración:?|Entrada:?|Aura) (de )?/i,'').replace(/^./,c=>c.toUpperCase()));
  const lockShop=(k,g,T)=>SHOP.filter(x=>x.k===k&&!own(k,x.id)&&(!x.ns||x.tp||x.lg||psLive(x))).sort((a,b)=>a.r-b.r).map(x=>lk(g,(k==='au'?`<i class="prof-dot${auraCls(x.id)}"></i>`:'')+nmx(x),cosOrigin(g,x.id,PF),T?pv(k,x.id):'',x.id)).join('');
  const tpNote=k=>{const L=SHOP.filter(x=>x.k===k&&x.tp&&!own(k,x.id));return L.map(x=>`<p class="prof-org lkn">🔒 ${esc(x.n)}: ${esc(tpTxt(x.k+':'+x.id))}.</p>`).join('')};
  const lkG=L=>[['🏅','🏅 De logros'],['🎟️','🎟️ Del pase de este mes (no se venden)'],['🛒','🛒 De la tienda (cambia cada día)'],['👑','👑 De temporada y especiales'],['','🎁 Otros']].map(([e,h])=>{const I=L.filter(x=>e?x.w.startsWith(e):!/^(🏅|🛒|👑|🎟)/.test(x.w));return I.length?`<h5>${h}</h5>`+I.map(x=>x.h).join(''):''}).join('');
  const box=(cat,lab,T,inner,after)=>{const L=LK[cat]||[],n=(OWN[cat]||[]).length,o=VLK&&VCAT===cat;
    return `<div data-cat="${cat}"${VCAT===cat?'':' hidden'}><div class="vc-hd"><button type="button" class="vc-bk" data-vback aria-label="Volver a lo que traes puesto">‹</button><h4>${lab}</h4><span>Tienes ${n} de ${n+L.length}</span></div><small>Lo que tienes</small><div class="prof-chips${T?' tiles':''}">${inner}</div>${after||''}`+
      (L.length?`<button type="button" class="vc-more${o?' open':''}" data-vmore aria-expanded="${o}">🔒 ${o?'Ocultar':'Ver'} ${L.length} por conseguir ${o?'▴':'▾'}</button><div class="vc-lk"${o?'':' hidden'}>${lkG(L)}</div>`:'')+'</div>'};
  const grp=(k,g,lab,none,ex,more)=>{more=more||'';const L=mine(k),E=(PF.cre&&ex?(Array.isArray(ex[0])?ex:[ex]).map(x=>chip(g,x[0],x[1],PF.eq[g]===x[0],x[2]||'#ffd23f')).join(''):'')+more,T=/^(sk|ac|fo)$/.test(k);
    return box(g,lab,T,chip(g,'',pv(k,'')+none,!PF.eq[g])+E+L.map(x=>chip(g,x.id,pv(k,x.id)+nmx(x),PF.eq[g]===x.id,sc(x))).join('')+lockShop(k,g,T),org(g)+tpNote(k))};
  /* animalitos: los que puedes usar y, con candado, los de la tienda y los de logros (los secretos siguen escondidos) */
  const avOk=a=>a.lg?!!PF.ach[a.lg]:a.shop?own('av',a.id):true,avs=AVS3.filter(a=>!a.secret||avSecretOn()||P.av===a.id||(a.lg&&PF.ach[a.lg]));
  const avWhy=a=>a.lg&&LGM[a.lg]?`🏅 Animalito del logro «${LGM[a.lg].n}» (${RAR[lgR(a.lg)].n}): ${LGM[a.lg].d}`:cosOrigin('av',a.id,PF);
  const ani=avs.filter(avOk).map(a=>chip('av',a.id,`<i class="pv">${avSVG(a.id)}</i>${esc(a.n)}`,P.av===a.id)).join('')+avs.filter(a=>!avOk(a)).map(a=>lk('av',esc(a.n),avWhy(a),`<i class="pv">${avSVG(a.id)}</i>`,a.id)).join('');
  const orgAv=(a=>{const t=a&&(a.lg||a.shop)?avWhy(a):'';return t?`<p class="prof-org">${esc(t)}</p>`:''})(AVM[P.av]);
  const titLk=(camp?'':lk('t','👑 Campeón de temporada',cosOrigin('t','tp_campeon',PF),'','tp_campeon'))+SHOP.filter(x=>x.k==='ti'&&!own('ti',x.id)&&(!x.ns||psLive(x))).sort((a,b)=>a.r-b.r).map(x=>lk('t',(x.pm?'🎟️ ':'🛒 ')+esc(x.n),cosOrigin('t',x.id,PF),'',x.id)).join('');
  const aurLk=lockShop('au','a',false)+RAR.map((R0,i)=>pfHasR(i)?'':lk('a',`<i class="prof-dot${auraCls(i)}"></i>${R0.n}`,cosOrigin('a',i,PF),'',i)).join('');
  const horLk=HORSES.map(h=>(h.lg?PF.ach[h.lg]:h.r<0||pfHasR(h.r))?'':lk('h',esc(h.n),cosOrigin('h',h.id,PF),'',h.id)).join('')+lockShop('hz','h',false);
  const wriLk=WRITES.map(w=>w.r<0||pfHasR(w.r)?'':lk('w',esc(w.n),cosOrigin('w',w.id,PF),'',w.id)).join('')+lockShop('wr','w',false);
  morph($('#profeq'),box('av','Animalito',1,ani,orgAv)+
    box('t','Título',0,tit+titLk,org('t')+'<em>🏅 Cada logro que sacas te da su título</em>')+
    box('a','Aura',0,aur+aurLk,org('a')+tpNote('au')+'<em>🏅 Los logros legendarios o mejores traen su propia aura</em>')+
    grp('sk','sk','Piel de tu animalito','Normal')+grp('ac','ac','Accesorio','Ninguno')+grp('fo','fo','Fondo','Normal',[['fo_creador','🕰️ Ciudad detenida'],['fo_creadorb','🕰️ Tiempo borrado','#ff6b86']])+
    box('h','Caballo de carrera',0,hor+horLk,org('h'))+
    box('w','Letras de tus respuestas',0,wri+wriLk,(PF.eq.w?`<div class="prof-wrp">${wrPrev(PF.eq.w)}</div>`:'')+org('w')+tpNote('wr'))+
    grp('bu','bu','Burbuja del chat','Normal',[['bu_creador','🕰️ Atemporal'],['bu_creadorb','🕰️ Tiempo borrado','#ff6b86']],lgc('bu','bu_lg'))+grp('ce','ce','Entrada en la sala de espera','Ninguna',[['ce_creador','🕰️ Atemporal'],['ce_creadorb','🕰️ Tiempo borrado','#ff6b86']]));
  VOWN=OWN;vSlots(OWN,CUR);mdDraw();pwDraw();lgDraw();profExtra();
  /* la maestría del aura se acomoda en el mismo momento (antes llegaba después y el menú brincaba) */
  try{const E=window.__evo;if(E){E.sync(0);E.box()}}catch(e){}try{window.__fgBox&&window.__fgBox()}catch(e){}}
/* ===================== VESTIDOR (v75): «Lo que traes puesto» en casillas; al tocar una se abre solo esa categoría =====================
   El número rosa de cada casilla cuenta lo que tienes y todavía no has visto ahí (se guarda en este aparato: bt-vseen). */
const VNM={av:'Animalito',t:'Título',a:'Aura',sk:'Piel',ac:'Accesorio',fo:'Fondo',h:'Caballo',w:'Letras',bu:'Burbuja',ce:'Entrada'};
function vSeen(OWN){let s=LS.get('bt-vseen',null);if(!s||typeof s!=='object'){s={};Object.keys(OWN).forEach(g=>s[g]=OWN[g].slice());LS.set('bt-vseen',s)}return s}
function vSlots(OWN,CUR){const sl=$('#vslots');if(!sl)return;const seen=vSeen(OWN),av=P.av,eq=PF.eq;let any=0;
  const one=(s,c)=>{try{return `<i class="vsl-av${c||''}">${avSVG(s)}</i>`}catch(e){return''}};
  const IC={av:one(av),t:`<span class="vsl-tt${eq.t?titCls(eq.t):''}">${eq.t?esc(lgTitle(eq.t)):'—'}</span>`,a:`<i class="prof-dot${auraCls(eq.a)}"></i>`,
    sk:one(avJoin(av,eq.sk)),ac:one(avJoin(av,'',eq.ac)),fo:one(avJoin(av,'','',eq.fo)),h:(()=>{try{return `<i class="vsl-hz">${horseSVG(0,eq.h||'',1)}</i>`}catch(e){return'🐴'}})(),
    w:`<span class="vsl-wr">Aa</span>`,bu:eq.bu?`<span class="vsl-bu shop-bu bu-${esc(String(eq.bu).replace(/^bu_/,''))}"><p>…</p></span>`:'<span class="vsl-bu"><p>…</p></span>',ce:'<span class="vsl-e">✨</span>'};
  const card=mdCard(PF,own);
  sl.innerHTML=`<p class="vsl-lab">Lo que traes puesto <b>Toca una para cambiarla</b></p><div class="vsl-g">`+Object.keys(VNM).map(g=>{const nw=(OWN[g]||[]).filter(v=>!(seen[g]||[]).includes(v)).length;if(nw)any=1;
    return `<button type="button" class="vsl" data-vcat="${g}">${nw?`<span class="vsl-nw">+${nw}</span>`:''}<i class="vsl-ic">${IC[g]}</i><b>${VNM[g]}</b><small>${esc(txtOf(CUR[g])||'—')}</small></button>`}).join('')+
    `<button type="button" class="vsl wide" data-vcat="md"><i class="vsl-ic">🪪</i><span><b>Mi tarjeta</b><small>${esc(card.map(x=>x.e+' '+x.v).join(' · '))}</small></span></button>`+
    (()=>{const pw=PF.eq.pw||{},n=PWM.filter(m=>pw[m.k]).length,nw=PWR.filter(x=>own('pw',x.id)&&!(seen.pw||[]).includes(x.id)).length;if(nw)any=1;
      return `<button type="button" class="vsl wide" data-vcat="pw">${nw?`<span class="vsl-nw">+${nw}</span>`:''}<i class="vsl-ic">⚡</i><span><b>Poder</b><small>${n?esc(PWM.filter(m=>pw[m.k]).map(m=>PWRM[pw[m.k]].e+' '+m.n).join(' · ')):'Efectos en la tele para momentos raros'}</small></span></button>`})()+`</div>`+(any?'<p class="vsl-tip">💡 El número rosa dice cuántas cosas nuevas tienes en esa casilla.</p>':'');
  sl.hidden=!!VCAT}
const txtOf=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function vOpen(g){VCAT=g;VLK=false;if(g==='pw'){const s=LS.get('bt-vseen',{})||{};s.pw=PWR.filter(x=>own('pw',x.id)).map(x=>x.id);LS.set('bt-vseen',s)}if(g&&VOWN[g]){const s=LS.get('bt-vseen',{})||{};VNEW[g]=VOWN[g].filter(v=>!(s[g]||[]).includes(v));s[g]=VOWN[g].slice();LS.set('bt-vseen',s)}profDraw();
  const pi=$('#prof .prof-in');if(pi)pi.scrollTop=0}
/* ===================== MI TARJETA (v75): 2 datos para la presentación de los equipos =====================
   Gratis, por logro o de tienda (se compran aquí mismo con dos toques). Un tercer dato cambia al más viejo. */
function mdDraw(){const eqv=$('#profeq');if(!eqv)return;let d=$('#profeq [data-cat=md]');if(!d){d=document.createElement('div');d.dataset.cat='md';d.setAttribute('data-ext','');eqv.appendChild(d)}
  d.hidden=VCAT!=='md';const card=mdCard(PF,own),ks=card.map(x=>x.k);
  d.innerHTML=`<div class="vc-hd"><button type="button" class="vc-bk" data-vback aria-label="Volver a lo que traes puesto">‹</button><h4>Mi tarjeta</h4><span>Escoge 2 datos</span></div><p class="md-s">Así sales en la presentación de los equipos</p>
    <div class="md-card"><div><i class="md-av${auraCls(PF.eq.a)+msCls(PF.eq)}">${avSVG(myAvF())}</i><b>${esc(PF.nm||P.name||'Tú')}</b><small class="${PF.eq.t?titCls(PF.eq.t).trim():''}">${PF.eq.t?titH(PF.eq.t,'«'+lgTitle(PF.eq.t)+'»',1):''}</small>
    <div class="md-ds">${card.map(x=>`<div><b>${esc(x.v)}</b><small>${x.e} ${esc(x.n)}</small></div>`).join('')}</div></div></div>
    <div class="md-ops">${[['Gratis para todos',0],['Por logro',1],['De la tienda (los más difíciles)',2]].map(([h,g])=>`<small class="md-og">${h}</small>`+MDAT.filter(x=>x.g===g).map(x=>{const ok=mdOk(PF,x,own),on=ok&&ks.includes(x.k);let v='';try{v=x.v(PF)}catch(e){}
      return `<button type="button" class="md-op${on?' on':''}${ok?'':' lock'}" data-md="${x.k}" aria-pressed="${on}"><span class="e">${x.e}</span><span class="t">${esc(x.n)}${ok?'':`<small>${x.g===1?'🔒 Logro «'+esc(LGM[x.lg].n)+'»':`<i class="md-buy"><i class=coin></i> ${x.p}</i>`}</small>`}</span>${ok?`<em>${esc(String(v))}</em>`:''}</button>`}).join('')).join('')}</div>`}
/* ===================== PODER (dic 2026): un efecto por momento (PWM/PWR en tienda.js) =====================
   Lo que tienes se escoge (o «Ninguno»); lo que te falta sale con candado y dice de dónde sale. */
function pwDraw(){const eqv=$('#profeq');if(!eqv)return;let d=$('#profeq [data-cat=pw]');if(!d){d=document.createElement('div');d.dataset.cat='pw';d.setAttribute('data-ext','');eqv.appendChild(d)}
  d.hidden=VCAT!=='pw';if(d.hidden){d.innerHTML='';return}const pw=PF.eq.pw||{},col=x=>RAR[x.r]?RAR[x.r].c:'',why=x=>x.cre?'🕰️ Set «Atemporal»: solo para el creador del juego':tpWhere('pw:'+x.id)?tpTxt('pw:'+x.id):(typeof setTxt==='function'&&setTxt('pw:'+x.id))||'🎁 Todavía no se puede conseguir';
  d.innerHTML=`<div class="vc-hd"><button type="button" class="vc-bk" data-vback aria-label="Volver a lo que traes puesto">‹</button><h4>Poder</h4><span>Uno por momento</span></div>
    <p class="md-s">Efectos en la tele para momentos raros de la partida. Puedes combinar poderes de distintos sets. Salen como mucho 2 por partida y, si se juntan, sale el más raro.</p>`+
    PWM.map(m=>{const L=PWR.filter(x=>x.m===m.k&&(!x.cre||PF.cre)),mine=L.filter(x=>own('pw',x.id)),lk=L.filter(x=>!own('pw',x.id)),cur=pw[m.k]&&PWRM[pw[m.k]];
      return `<section class="pw-m"><h5>${m.e} ${esc(m.n)}</h5><small class="pw-d">${esc(m.d)}</small><div class="md-ops">`+
        `<button type="button" class="md-op pw-op${cur?'':' on'}" data-pw="${m.k}" data-pv="" aria-pressed="${!cur}"><span class="e">∅</span><span class="t">Ninguno</span></button>`+
        mine.map(x=>{const on=!!cur&&cur.id===x.id;return `<span class="pcw"><button type="button" class="md-op pw-op${on?' on':''}" data-pw="${m.k}" data-pv="${x.id}" aria-pressed="${on}" style="--rc:${col(x)}"><span class="e">${x.e}</span><span class="t">${esc(x.n)}<small>${esc(RAR[x.r].n)}</small></span></button><button type="button" class="pc-eye" data-eye="pw" data-ev="${x.id}" aria-label="Vista previa: ${esc(x.n)}">👁</button></span>`}).join('')+
        lk.map(x=>`<span class="pcw"><button type="button" class="md-op lock pw-lk" data-pwlk="${esc(why(x))}" data-pwid="${x.id}"><span class="e">🔒</span><span class="t">${esc(x.n)}<small>${esc(why(x))}</small></span></button><button type="button" class="pc-eye" data-eye="pw" data-ev="${x.id}" data-elk="${esc(why(x))}" aria-label="Vista previa: ${esc(x.n)}">👁</button></span>`).join('')+`</div>`+
        (cur?`<p class="prof-org">${cur.e} ${esc(cur.n)}: ${esc(cur.d)}. ${esc(why(cur))}.</p>`:'')+(L.length?'':`<p class="pw-none">Todavía no hay poderes para este momento: saldrán con los próximos sets.</p>`)+`</section>`}).join('')}
function pwTap(b){const m=b.dataset.pw,v=b.dataset.pv||'';if(!PWMM[m])return;if(v&&(!PWRM[v]||!own('pw',v)))return;PF.eq.pw=Object.assign({},PF.eq.pw||{});if(v)PF.eq.pw[m]=v;else delete PF.eq.pw[m];
  PF.eq=eqClean(PF.eq);pfSave();profDraw();tick();if(MODE==='play')meSend()}
function mdTap(b){const x=MDM[b.dataset.md];if(!x)return;
  if(!mdOk(PF,x,own)){if(x.g===1){const l=LGM[x.lg];toast(`🔒 Se abre con el logro «${l.n}»: ${l.d}`);vib(20);return}
    if((PF.coin||0)<x.p){toast(`Te faltan ${x.p-(PF.coin||0)} <i class=coin></i> para «${x.n}»`);vib(20);return}
    if(b.dataset.cf!=='1'){b.dataset.cf='1';const t=b.querySelector('.md-buy');if(t)coinTx(t,`¿Comprar por ${x.p} <i class=coin></i>? Toca otra vez`);return}
    PF.coin-=x.p;PF.own['td:'+x.k]=1;try{coinDraw()}catch(e){}sf('rec',.8);vib([30,30,60])}
  const cur=mdCard(PF,own).map(y=>y.k);if(!cur.includes(x.k)){PF.eq.md=cur.concat(x.k).slice(-2).join(',');PF.eq=eqClean(PF.eq);tick()}
  pfSave();profDraw();try{drawMe()}catch(e){}if(MODE==='play')meSend()}
/* ===================== LOGROS COMPACTOS (v75) =====================
   Arriba los que tienes cerca de lograr; abajo por rareza (se abren al tocar). Al tocar un logro sale qué da. */
function lgDraw(){const box=$('#proflg');if(!box)return;const got=Object.keys(PF.ach).filter(k=>LGM[k]);
  const pc=LOGROS.length?Math.round(got.length/LOGROS.length*100):0,rr=lgRarest(PF);
  $('#profn').textContent=got.length;$('#lgring').style.setProperty('--p',pc+'%');$('#lgsumt').textContent=`${got.length} de ${LOGROS.length} logros`;
  $('#lgsums').textContent=`Te faltan ${LOGROS.length-got.length}`+(rr?` · el más raro: ${UNIC[lgKept(PF,rr)]} ${LGM[rr].n}`:'');
  $$('#lgf [data-lf]').forEach(x=>x.classList.toggle('on',x.dataset.lf===LGF));box.dataset.f=LGF;
  const row=l=>{const i=lgR(l.id),ok=!!PF.ach[l.id],sec=i===6&&!ok,v=lgVal(PF,l),kr=ok?lgKept(PF,l.id):i,pg=!ok&&!sec&&l.goal>1;
    return `<div class="prof-lg${ok?' ok':''}${sec?' sec':''}" data-lg="${l.id}" style="--rc:${RAR[kr].c}"><span class="prof-li">${ok?UNIC[kr]:sec?'❔':'🔒'}</span><div><b>${sec?'???':esc(l.n)}<small class="lgc-r">${RAR[i].n}</small></b>`+
      (pg?`<i class="prof-pg"><i style="width:${Math.min(100,Math.round(v/l.goal*100))}%"></i></i>`:'')+
      `<small>${sec?'Es secreto: descúbrelo jugando':esc(l.d)}${pg?` · ${Math.min(v,l.goal)} de ${l.goal}`:''}</small>${ok&&l.hi?`<small class="prof-hi">📜 ${esc(l.hi)}</small>`:''}${l.pasos?lgPasos(l,ok?l.pasos.length:Math.min(l.pasos.length,v)):''}`+
      `<div class="lgc-x">${ok&&kr>i?`<small class="prof-kept">⭐ Lo sacaste cuando era ${RAR[kr].n}: te quedas con lo de esa rareza</small>`:''}${sec?'':`<small class="prof-gv">🎁 ${coinEsc(lgGives(l,kr))}</small>`}</div></div></div>`};
  const near=LOGROS.filter(l=>!PF.ach[l.id]&&lgR(l.id)<6&&l.goal>1).map(l=>[l,lgVal(PF,l)/l.goal]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
  if(near.length<4)LOGROS.filter(l=>!PF.ach[l.id]&&lgR(l.id)<6&&!near.includes(l)).sort((a,b)=>lgR(a.id)-lgR(b.id)).slice(0,4-near.length).forEach(l=>near.push(l));
  const grp=(i,f,open)=>{const L=LOGROS.filter(l=>lgR(l.id)===i&&f(l));if(!L.length)return'';const n=LOGROS.filter(l=>lgR(l.id)===i&&PF.ach[l.id]).length,t=LOGROS.filter(l=>lgR(l.id)===i).length;
    return `<details class="prof-rg" style="--rc:${RAR[i].c}"${open?' open':''}><summary><h4>${RAR[i].n} <span class="prof-rgn">${n} de ${t}</span></h4></summary>${L.map(row).join('')}</details>`};
  const cre=PF.cre?'<div class="prof-rg prof-cre" style="--rc:#ffd23f"><h4>Creador</h4><div class="prof-lg ok"><span class="prof-li">🕰️</span><div><b class="tit-atm">Atemporal</b><small>Hiciste este juego (con ayuda de Claude). Su set es único.</small></div></div></div>':'';
  box.innerHTML=LGF==='near'?`<p class="vsl-lab">Cerca de lograrlos <b>Toca uno para ver qué da</b></p><div class="lgc-near">${near.map(row).join('')||'<p class="prof-org">¡Ya tienes todos!</p>'}</div><p class="vsl-lab">Por rareza</p>`+cre+RAR.map((R0,i)=>grp(i,()=>true,false)).join('')
    :LGF==='no'?RAR.map((R0,i)=>grp(i,l=>!PF.ach[l.id],true)).join('')||'<p class="prof-org">¡Ya tienes todos! 🎉</p>'
    :LGF==='ok'?cre+(RAR.map((R0,i)=>grp(i,l=>!!PF.ach[l.id],true)).join('')||'<p class="prof-org">Todavía no tienes logros: ¡a jugar!</p>')
    :`<p class="prof-org">Los secretos no dicen qué hay que hacer. Cuando sacas uno, aquí sale su historia.</p>`+grp(6,()=>true,true)}
$('#ptab-v').addEventListener('click',e=>{const s=e.target.closest('[data-vcat]');if(s){ac();vOpen(s.dataset.vcat);return}
  if(e.target.closest('[data-vback]')){ac();vOpen('');return}
  if(e.target.closest('[data-vmore]')){ac();VLK=!VLK;profDraw();return}
  const m=e.target.closest('[data-md]');if(m){ac();mdTap(m);return}
  const pw=e.target.closest('[data-pw]');if(pw){ac();pwTap(pw);return}
  const pl=e.target.closest('[data-pwlk]');if(pl&&pl.dataset.pwid&&window.__vtry){window.__vtry('pw',pl.dataset.pwid,pl.dataset.pwlk);return}if(pl){toast(pl.dataset.pwlk||'Todavía no lo tienes');vib(20)}});
$('#proflg').addEventListener('click',e=>{if(e.target.closest('summary'))return;const r=e.target.closest('.prof-lg[data-lg]');if(r){r.classList.toggle('op');tick()}});
/* pasos de un acertijo: ✔ los hechos, la pista del que sigue y los demás escondidos */
function lgPasos(l,n){return `<ol class="prof-pasos">${l.pasos.map((x,i)=>i<n?`<li class="ok">✔ ${esc(x.n)}</li>`:i===n?`<li class="go"><b>Paso ${i+1}: ${esc(x.n)}</b><small>💡 ${esc(x.p)}</small></li>`:`<li class="no">Paso ${i+1}: ???</li>`).join('')}</ol>`}
/* acertijo del sol (logro «Daitaku Helios»): los 3 pasos van en orden */
function helStep(n){if((PF.c.helios||0)!==n-1)return;PF.c.helios=n;if(n<3)toast(`☀️ Acertijo del sol: ¡paso ${n} de 3! La pista que sigue está en tus logros.`);pfCheck()}
window.avLgOk=id=>!!PF.ach[id];
/* lo que te da un logro (para que cada cosa diga de dónde sale) */
function lgGives(l,r){const g=['título «'+l.n+'»'];if(l.pr)g.push(l.pr);if(r>=4&&LGAU[l.id])g.push('aura, letras y burbuja propias '+LGAU[l.id].e);g.push('aura '+RAR[r].n.toLowerCase()+' (con tu primer logro '+RAR[r].n.toLowerCase()+')');const hz=HORSES.find(h=>h.r===r),wr=WRITES.find(w=>w.r===r);if(hz)g.push(hz.n.toLowerCase());if(wr)g.push(wr.n.toLowerCase());return 'Da: '+g.join(' · ')+' · +'+COIN.ach[r]+' <i class=coin></i>'}
$('#profeq').addEventListener('click',e=>{const wp=e.target.closest('.prof-wrp');if(wp&&!RM()){wrIn(wp,PF.eq.w);return}const b=e.target.closest('.prof-chip');if(!b)return;if(b.classList.contains('lk')){if(b.dataset.pg&&window.__vtry){window.__vtry(b.dataset.pg,b.dataset.pv,b.dataset.lk);return}toast(b.dataset.lk||'Todavía no lo tienes');vib(20);if(!RM())b.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:240});return}const g=b.dataset.g,v=b.dataset.v;if(g==='av'){myAvSet(v);tick();return}if(g==='a')PF.eq.a=/^-?\d+$/.test(v)?+v:v;else PF.eq[g]=v;PF.eq=eqClean(PF.eq);pfSave();profDraw();if(g==='w'&&PF.eq.w&&!RM())wrIn($('#profeq .prof-wrp'),PF.eq.w);tick();try{drawMe()}catch(er){}if(MODE==='play')meSend()});
$('#profav').addEventListener('click',()=>{ac();loadSounds();myAvSheet()});
$('#profx').addEventListener('click',()=>{$('#prof').hidden=true});
document.addEventListener('click',e=>{const pb=e.target.closest('[data-prof]');if(pb){ac();loadSounds();$('#shop').hidden=true;profOpen(pb.dataset.prof);if(pb.dataset.vol!=null){pvolUI();later(60,()=>{const c=$('#volcard');if(c)c.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'})})}}if(e.target.closest('[data-shop]')){ac();loadSounds();shopOpen()}});
window.__pf={PF,get SEEN(){return SEEN},pfCheck,onPe,pfRes};
/* ===================== TARJETA DE RESULTADOS PARA COMPARTIR (se arma en el celular) ===================== */
function wrapTx(x,t,max){const w=String(t).split(' '),L=[];let c='';w.forEach(p=>{const n=c?c+' '+p:p;if(x.measureText(n).width>max&&c){L.push(c);c=p}else c=n});if(c)L.push(c);return L}
async function resCard(m){try{await document.fonts.load('60px "Lilita One"')}catch(e){}const N=Array.isArray(m.names)?m.names:NAMES,meds=(m.meds||[]).slice(0,6),mo=(m.mo||[]).slice(0,4);
  const W=1080,c=document.createElement('canvas'),x=c.getContext('2d');x.font='30px Rubik,sans-serif';
  const moL=mo.map(o=>wrapTx(x,o.d,W-240).slice(0,2));const H=640+(meds.length?70+meds.length*92:0)+(mo.length?70+moL.reduce((s,l)=>s+64+l.length*38,0):0)+90;c.width=W;c.height=H;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#232c86');g.addColorStop(1,'#0b0f3a');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.textAlign='center';x.fillStyle='#ffc42e';x.font='88px "Lilita One",Rubik,sans-serif';x.fillText('100',W/2,130);x.fillStyle='#fff';x.font='54px "Lilita One",Rubik,sans-serif';x.fillText('Familiares dijeron',W/2,192);
  const ln=n=>/^(los|las|el|la)\s/i.test(n)?n:'los '+n,tc=m.w>=0?TCOL[m.w]:'#ff2e88';x.fillStyle=tc;x.font='76px "Lilita One",Rubik,sans-serif';x.fillText(m.w<0?'¡Empate!':`🏆 ¡Ganaron ${ln(N[m.w])}!`,W/2,320);
  [0,1].forEach(t=>{const cx=t?W*.72:W*.28;x.fillStyle='rgba(0,0,0,.3)';x.fillRect(cx-200,360,400,150);x.fillStyle=TCOL[t];x.font='bold 34px Rubik,sans-serif';x.fillText(N[t],cx,410);x.fillStyle='#fff';x.font='74px "Lilita One",Rubik,sans-serif';x.fillText(String(m.sc[t]),cx,488)});
  let y=560;if(m.prize&&m.w>=0){x.fillStyle='#ffd76a';x.font='bold 32px Rubik,sans-serif';x.fillText('🎁 Se llevan: '+m.prize,W/2,y);y+=20}
  x.textAlign='left';if(meds.length){y+=60;x.fillStyle='#ffd76a';x.font='44px "Lilita One",Rubik,sans-serif';x.fillText('Medallas',80,y);y+=20;
    meds.forEach(md=>{x.fillStyle='rgba(255,255,255,.07)';x.fillRect(80,y,W-160,78);x.fillStyle='#fff';x.font='44px sans-serif';x.fillText(md.ic,100,y+56);x.fillStyle='#fff';x.font='bold 32px Rubik,sans-serif';x.fillText(md.t,170,y+36);x.fillStyle='#b9c1f5';x.font='26px Rubik,sans-serif';x.fillText(md.d,170,y+68);y+=92})}
  if(mo.length){y+=50;x.fillStyle='#ffd76a';x.font='44px "Lilita One",Rubik,sans-serif';x.fillText('Momentos de la partida',80,y);y+=20;
    mo.forEach((o,k)=>{x.font='44px sans-serif';x.fillStyle='#fff';x.fillText(o.ic,90,y+52);x.font='bold 32px Rubik,sans-serif';x.fillText(o.t,160,y+42);x.fillStyle='#dfe4ff';x.font='30px Rubik,sans-serif';moL[k].forEach((l,i)=>x.fillText(l,160,y+82+i*38));y+=64+moL[k].length*38})}
  x.textAlign='center';x.fillStyle='#8f97d6';x.font='26px Rubik,sans-serif';x.fillText(new Date().toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'}),W/2,H-40);
  return c.toDataURL('image/png')}
async function shareImg(u,name){try{if(navigator.canShare){const b=await (await fetch(u)).blob(),f=new File([b],name,{type:b.type});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'100 Familiares Dijeron'});return}}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove()}
$('#finphshare').addEventListener('click',async()=>{if(!FPH)return;const b=$('#finphshare');b.disabled=true;try{await shareImg(await resCard(FPH),'100-familiares-resultados.png')}catch(e){toast('No se pudo armar la tarjeta.')}b.disabled=false});
window.__res=()=>FPH?resCard(FPH):null;
/* ===================== RONDA RELÁMPAGO en tu celular (en secreto) ===================== */
const FLP={id:null,st:'',end:0,tot:0,qs:[],i:0,T:0,sent:false,ord:[],pz:{}};
/* «Paso» (dic 2026): decir «paso» (botón o escribiéndolo) manda la pregunta al final; si alcanza el tiempo, vuelve a salir */
const FLPASO=/^(yo\s*)?pa+s+o+[!.¡\s]*$|^pass[!.\s]*$/i;
const flpIsPaso=t=>FLPASO.test(String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim());
function flpShow(on){const s=$('#flp');if(on&&s.hidden){s.hidden=false;if(!RM())s.animate([{opacity:0},{opacity:1}],{duration:250})}else if(!on)s.hidden=true}
function flpTick(){const left=FLP.end?Math.max(0,(FLP.end-performance.now())/1000):null;ringSet($('#flpr'),left,FLP.tot);if(FLP.st==='ask'&&left!=null&&left<=0&&!FLP.sent)flpFinish()}
function flpMsg(m){const pv={st:FLP.st,id:FLP.id,b:FLP.b};if(m.st==='off'){if(m.id===FLP.id||!FLP.id){FLP.st='';FLP.id=null;clearInterval(FLP.T);flpShow(false)}return}
  if(m.id!==FLP.id){FLP.id=m.id;FLP.sent=false}FLP.st=m.st;FLP.end=m.end&&isFinite(P.hoff)?m.end-P.hoff:m.sec?performance.now()+m.sec*1000:0;FLP.tot=m.sec||FLP.tot||15;
  clearInterval(FLP.T);FLP.T=setInterval(flpTick,200);flpTick();const b=$('#flpb');$('#flpq').hidden=true;$('#flpf').hidden=true;$('#flpme').hidden=true;
  if(m.st==='pick'){$('#flpt').textContent='⚡ ¡Ronda Relámpago!';$('#flps').textContent=`Dos de tu equipo contestan 5 preguntas rápidas en secreto. Los puntos valen doble.`;
    const who=(m.who||[]).filter(Boolean);b.innerHTML=who.length?`Van a jugar: <b>${who.map(esc).join('</b> y <b>')}</b>`:'Todavía nadie se apunta.';
    $('#flpme').hidden=false;$('#flpme').disabled=!!m.me||who.length>=(m.max||2);$('#flpme').textContent=m.me?'✋ ¡Estás dentro!':who.length>=(m.max||2)?'Ya está lleno':'✋ ¡Yo juego!';
    if(!m.who){vib([40,30,40]);sf('cmd',.8)}flpShow(true);return}
  if(m.st==='rev'){FLP.st='rev';FLP.end=0;flpShow(false);if(!GV||!GV.on)toast('⚡ ¡Miren la pantalla: se destapan las respuestas!');return}
  if(m.st==='wait'){$('#flpt').textContent='⚡ Ronda Relámpago';$('#flps').textContent=m.txt||'';b.textContent=m.sub||'';flpShow(true);return}
  if(m.st==='ask'){const g=Array.isArray(m.got)?m.got:[],b2=m.b|0;
    /* si la tele lo vuelve a mandar (se reconectó) en la misma tanda, se sigue donde iba, sin las que ya contestó */
    if(pv.st==='ask'&&pv.id===m.id&&pv.b===b2&&!FLP.sent&&FLP.qs.length)FLP.ord=FLP.ord.filter(k=>!g[k]);
    else{FLP.qs=Array.isArray(m.qs)?m.qs.slice(0,5):[];FLP.ord=FLP.qs.map((q,k)=>k).filter(k=>!g[k]);FLP.pz={}}FLP.b=b2;FLP.i=0;FLP.sent=false;$('#flpt').textContent=m.b?'⚡ ¡Tu turno! (segunda tanda)':'⚡ ¡Tu turno!';
    $('#flps').textContent=m.b?'Si repites lo que dijo tu compañero, vale 0.':'Contesta rápido: lo primero que se te ocurra.';b.textContent='';vib([60,40,60]);sf('cmd',.9);flpShow(true);flpAsk();return}}
function flpAsk(){if(!FLP.ord.length){flpFinish();return}FLP.i=FLP.ord[0];$('#flpq').hidden=false;$('#flpf').hidden=false;
  const left=FLP.ord.length,pz=FLP.pz[FLP.i]||0;$('#flpn').textContent=`Pregunta ${FLP.i+1} de ${FLP.qs.length}`+(left<FLP.qs.length?` · te faltan ${left}`:'');$('#flpqt').textContent=FLP.qs[FLP.i];
  const ag=$('#flpag');ag.hidden=!pz;$('#flpq').classList.toggle('again',!!pz);
  const i=$('#flpi');i.value='';try{i.focus({preventScroll:true})}catch(e){}if(!RM())$('#flpq').animate([{opacity:0,transform:'translateX(30px)'},{opacity:1,transform:'none'}],{duration:220})}
/* contestar: se manda y sale de la fila. «Paso» (o «paso» escrito, o vacío): avisa a la tele y la pregunta se va al final */
function flpNext(pass){const t=pass?'':$('#flpi').value.trim(),k=FLP.i;if(pass||!t||flpIsPaso(t)){flpPass();return}
  psend({t:'fla',i:k,txt:t},1);tick();FLP.ord=FLP.ord.filter(x=>x!==k);flpAsk()}
function flpPass(){const k=FLP.i;psend({t:'flp',i:k},1);tick();FLP.pz[k]=(FLP.pz[k]||0)+1;FLP.ord=FLP.ord.filter(x=>x!==k).concat([k]);
  if(!RM())$('#flpq').animate([{transform:'none',opacity:1},{transform:'translateX(-40px)',opacity:0}],{duration:160});
  const pb=$('#flpskip');pb.classList.remove('pop');void pb.offsetWidth;pb.classList.add('pop');flpAsk()}
function flpFinish(){if(FLP.sent)return;FLP.sent=true;psend({t:'fld'},1);try{$('#flpi').blur()}catch(e){}$('#flpq').hidden=true;$('#flpf').hidden=true;$('#flpt').textContent='¡Listo!';$('#flps').textContent='Ya contestaste. La pantalla va a destapar sus respuestas…';$('#flpb').textContent='';vib(40)}
$('#flpf').addEventListener('submit',e=>{e.preventDefault();flpNext(false)});
$('#flpskip').addEventListener('click',()=>flpNext(true));
$('#flpme').addEventListener('click',()=>{psend({t:'flme'},1);tick();$('#flpme').disabled=true});
/* tocar la etiqueta de conexión: qué significa */
const STAT_I={'Conectado directo (Wi-Fi)':'📶 Directo por Wi-Fi: tu celular y la pantalla se hablan sin pasar por internet.','Conectado directo':'📶 Directo: tu celular habla directo con la pantalla (aunque estén lejos, como en otra ciudad).',
  'Conectado por relevo':'🌐 Por relevo: van por un servidor de paso, cifrado de punta a punta.','Conectado por servidor':'🌐 Por servidor: los mensajes pasan por un servidor de internet. El juego va igual de parejo. Pasa cuando el módem no deja que los aparatos se hablen directo; la foto de los ganadores se manda cifrada.'};
$('#pstat').addEventListener('click',()=>{const t=STAT_I[$('#pstat').title];if(t)toast(t)});
/* ===================== FICHAS fichas Y LA TIENDITA (todo se guarda en este celular) ===================== */
/* cuánto da cada cosa: una partida normal deja como 55–70 fichas */
function myAvF(){return avJoin(P.av,PF.eq.sk,PF.eq.ac,foFx(PF.eq))}
window.avOwn=id=>own('av',id);
const own=(k,id)=>!!PF.own[k+':'+id]||(x=>!!x&&!!x.lg&&!!PF.ach[x.lg])(shopGet(k,id))||(k==='pw'&&!!PF.cre&&!!PWRM[id]&&!!PWRM[id].cre);
let COINQ=0,COINT=0;
function coinDraw(){$$('[data-coins]').forEach(b=>b.textContent=String(PF.coin||0))}
function coinAdd(n){n=Math.round(n);if(!(n>0))return;PF.coin=(PF.coin||0)+n;if(!PF.ge||PF.ge.code!==P.code)PF.ge={code:P.code,n:0};PF.ge.n+=n;pfSave();coinDraw();
  COINQ+=n;clearTimeout(COINT);COINT=later(450,coinPop);if(!$('#finph').hidden)coinFin()}
/* "+5 fichas" que sube junto a tus fichas */
function coinPop(){const n=COINQ;COINQ=0;if(!n||!document.body)return;const vis=[...$$('.coinb')].find(b=>b.offsetParent);const d=document.createElement('i');d.className='coin-pop';coinTx(d,`+${n} <i class=coin></i>`);
  const r=vis?vis.getBoundingClientRect():{left:innerWidth/2,top:60,width:0,height:0};d.style.left=Math.min(innerWidth-50,r.left+r.width/2)+'px';d.style.top=(r.top+r.height)+'px';document.body.appendChild(d);
  if(vis&&!RM())vis.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:380});
  if(RM()){later(1400,()=>d.remove());return}d.animate([{opacity:0,transform:'translate(-50%,0) scale(.7)'},{opacity:1,transform:'translate(-50%,6px) scale(1.05)',offset:.2},{opacity:1,transform:'translate(-50%,10px)',offset:.75},{opacity:0,transform:'translate(-50%,-14px)'}],{duration:1500,easing:'ease-out'}).onfinish=()=>d.remove()}
function coinFin(){const e=$('#finphco');if(!e)return;const g=PF.ge&&PF.ge.code===P.code?PF.ge.n:0;e.hidden=!g;e.innerHTML=g?`<i class=coin></i> <b>+${g}</b> monedas en esta partida · tienes <b>${PF.coin||0}</b> <button type="button" class="lnk" data-shop="1">🛒 ir a la tiendita</button>`:''}
/* premio de temporada (lo manda la pantalla grande; se cobra una sola vez por mes) */
function tpPrize(v){if(!v||typeof v.m!=='string'||!/^\d{4}-\d{2}$/.test(v.m)||!(v.pl>=1&&v.pl<=3)||PF.tp[v.m])return;PF.tp[v.m]=v.pl;tpSetGive(PF,v.pl,v.m);const TS=tpSetOf(v.m);coinAdd(COIN.tp[v.pl-1]);pfSave();const mn=String(v.mn||v.m).slice(0,20);
  if(v.pl===1){UNQ.push({id:'tp',r:5,ic:'👑',n:'Campeón de temporada',d:`Quedaste en 1er lugar de la temporada de ${mn} (${+v.pts||0} puntos)`,x:`Título «Campeón de temporada» · set completo «${TS.n}» · +${COIN.tp[0]} <i class=coin></i>`});unlNext()}
  else toast(`${v.pl===2?'🥈':'🥉'} Quedaste ${v.pl}° en la temporada de ${mn}: tu premio del set «${TS.n}» y +${COIN.tp[v.pl-1]} monedas`);pfCheck();if(!$('#prof').hidden)profDraw()}
/* compensación por reiniciar las tablas (cada una se cobra una sola vez) */
function compGet(v){if(!v||typeof v.id!=='string'||!(v.c>0)||PF.comp[v.id])return;PF.comp[v.id]=1;const c=Math.min(2000,Math.floor(v.c));coinAdd(c);PF.own['ti:ti_veterano']=1;pfSave();
  UNQ.push({id:'comp',r:4,ic:'🎖️',lab:'Compensación',n:'Reiniciamos las tablas',d:String(v.d||'Por lo que ya llevabas jugado antes del reinicio'),x:`+${c} <i class=coin></i> · Título «Veterano»`});unlNext();if(!$('#prof').hidden)profDraw()}
/* lo que ya habías jugado en este celular antes de los nombres únicos también se compensa */
later(2500,()=>{const g=+PF.c.games||0;if(g>0&&!PF.comp.r1)compGet({id:'r1',c:Math.min(600,100+g*10),d:`Ya llevabas ${g} partida${g===1?'':'s'}: gracias por jugar desde el principio`})});
/* colecciones */
function colCheck(){COLS.forEach(c=>{if(PF.col[c.id]||!c.it.every(k=>PF.own[k]))return;PF.col[c.id]=1;coinAdd(c.c);pfSave();UNQ.push({id:'col',r:4,ic:c.ic,lab:'¡Colección completa!',n:c.n,d:'Juntaste todas las piezas',x:`+${c.c} <i class=coin></i>`});unlNext()})}
function colDraw(){const nm=k=>{const[g,id]=k.split(':'),x=shopGet(g,id);return x?x.n:id};
  const stk=(k,i)=>{const[g,id]=k.split(':'),x=shopGet(g,id),own=!!PF.own[k];return `<i class="stk${own?' own':''}" style="--r:${[-4,3,-2,4][i%4]}deg" title="${esc(nm(k))}">${own&&x?`<span class="stk-pv">${shopPrev(x)}</span>`:'<b>?</b>'}<small>${esc(nm(k).replace(/^(Piel|Fondo|Aura|Burbuja|Celebración:?|Entrada:?) (de )?/i,'').replace(/^./,c=>c.toUpperCase()))}</small></i>`};
  $('#shopcol').innerHTML=COLS.map(c=>{const n=c.it.filter(k=>PF.own[k]).length,done=!!PF.col[c.id],miss=c.it.filter(k=>!PF.own[k]).map(nm);
    return `<li class="alb${done?' done':''}"><b class="alb-h">${c.ic} ${esc(c.n)} <small>${done?'✔ completa':`${n} de ${c.it.length}`}</small></b><span class="alb-st">${c.it.map(stk).join('')}</span><p class="alb-p">${done?`¡Álbum completo! Ya te dieron <i class=coin></i> ${c.c}`:`Te falta: ${esc(miss.join(', '))} · Complétalo y ganas <b><i class=coin></i> ${c.c}</b>`}</p></li>`}).join('')}
/* bono de bienvenida: lo que ya habías jugado antes de que existiera la tiendita también cuenta */
if(!PF.wel){PF.wel=1;const b=Object.keys(PF.ach).filter(k=>LGM[k]).reduce((a,k)=>a+COIN.ach[LGM[k].r],0)+Math.min(40,PF.c.games||0)*10;if(b>0){PF.coin=(PF.coin||0)+b;later(1800,()=>toast(`🎁 ¡Ya hay tiendita! Te regalamos ${b} monedas por lo que ya habías jugado`))}pfSave()}
/* ===== la tiendita ===== */
let SHOPT=0,SHOPD='',SHOPS=null;
/* muestra de unas letras (la tienda y el vestidor) */
function wrPrev(id){return `<span class="wrp w-${id}"><b>${'¡Tamales!'.split('').map(c=>`<i class="l2-c">${esc(c)}</i>`).join('')}</b></span>`}
function shopPrev(it){const id=it.id,base=P.av;switch(it.k){
  case 'av':return avSVG(id);case 'sk':return avSVG(avJoin(base,id));case 'ac':return avSVG(avJoin(base,'',id));case 'fo':return avSVG(avJoin(base,'','',id));
  case 'au':return `<i class="shop-au${auraCls(id)}">${avSVG(base)}</i>`;
  case 'ti':return `<b class="shop-ti${titCls(id)}">«${esc(it.n)}»</b>`;
  case 'wr':return wrPrev(id);
  case 'hz':return `<span class="shop-hz">${horseSVG(0,id)}</span>`;
  case 'bu':return `<span class="shop-bu bu-${id.slice(3)}"><p>¡Vamos, equipo!</p></span>`;
  case 'ce':return `<span class="shop-ce">${CEIC[id]||'🎉'}<small>Toca para verla</small></span>`}return ''}
function shopLeft(){const d=new Date(),m=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d,h=Math.floor(m/36e5),mi=Math.floor(m%36e5/6e4);return h?`${h} h ${mi} min`:`${Math.max(1,mi)} min`}
function shopOpen(){shopDraw();const s=$('#shop');s.hidden=false;if(!RM())$('.prof-in',s).animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1)'});
  clearInterval(SHOPT);SHOPT=setInterval(()=>{if(s.hidden){clearInterval(SHOPT);return}if(shopDay()!==SHOPD)shopDraw();else $('#shopcd').textContent='Cambia en '+shopLeft()},20000)}
function shopDraw(){SHOPD=shopDay();SHOPS=shopToday(SHOPD,P.uid);coinDraw();colDraw();$('#shopcd').textContent='Cambia en '+shopLeft();
  const card=(o,i)=>{const it=o.it,R0=RAR[it.r],mine=own(it.k,it.id),on=mine&&shopOn(it);
    return `<div class="shop-c r${it.r}${o.star?' star vit':''}${mine?' own':''}" style="--rc:${R0.c}">${o.star?`<i class="vit-beam" aria-hidden="true"></i><em class="shop-st">⭐ Vitrina de hoy · −15 %</em><i class="vit-ped" aria-hidden="true"></i>`:''}`+
      `<button type="button" class="shop-pv" data-pv="${i}" aria-label="Ver ${esc(it.n)}">${shopPrev(it)}</button><small class="shop-r">${R0.n} · ${SHOPK[it.k]}</small><b class="shop-n">${esc(it.n)}</b>${(c=>c?`<small class="shop-col">🧩 Pieza de «${esc(c.n)}» ${c.ic}</small>`:'')(COLS.find(c=>c.it.includes(it.k+':'+it.id)))}`+
      `<button type="button" class="shop-b${mine?(on?' on':' wear'):(PF.coin||0)<o.p?' poor':''}" data-buy="${i}">${mine?(on?'✔ Lo traes puesto':'✨ Ponértelo'):`<i class=coin></i> ${o.p}${o.star?` <s>${it.p}</s>`:''}`}</button></div>`};
  const L=SHOPS.map((o,i)=>[o,i]),V=L.filter(x=>x[0].star),E=L.filter(x=>!x[0].star),sh=[];for(let k=0;k<E.length;k+=3)sh.push(`<div class="shop-shelf">${E.slice(k,k+3).map(x=>card(...x)).join('')}</div>`);
  $('#shopg').innerHTML=V.map(x=>card(...x)).join('')+(E.length?`<h4 class="shop-sh">En los estantes</h4>`:'')+sh.join('');
  $('#shopern').innerHTML=[['🎮','Terminar una partida',`${COIN.game} (la mitad si fue de 1 o 2 rondas)`],['🏆','Ganarla',`+${COIN.win} (empate +${COIN.tie})`],['☀️','La primera partida del día',`+${COIN.day}`],['🔥','Ganar 3 o más seguidas',`+${COIN.streak}`],
    ['🎯','Cada respuesta que atinas',`${COIN.hit} (la #1: +${COIN.one} · en robo: +${COIN.steal})`],['🔔','Ganar el botón',COIN.bz],['⚡','Ronda Relámpago','1 por cada 10 puntos tuyos (hasta '+COIN.flMax+')'],
    ['🏅','Cada logro',`de ${COIN.ach[0]} a ${COIN.ach[6]} según lo raro`],['📅','Temporada del mes',`🥇 ${COIN.tp[0]} · 🥈 ${COIN.tp[1]} · 🥉 ${COIN.tp[2]}`]].map(([i,a,b])=>`<li><span>${i}</span>${a}<b>${b}</b></li>`).join('');
  const tot=SHOPW.reduce((a,b)=>a+b,0);$('#shopodds').innerHTML='<p>Cada lugar de la tienda sale así (el destacado siempre es raro o mejor y sale con descuento):</p><ul>'+SHOPW.map((w,r)=>`<li style="--rc:${RAR[r].c}"><b>${RAR[r].n}</b><span>${String(Math.round(w/tot*1000)/10).replace('.',',')} %</span><small><i class=coin></i> ${PRICE[r]}</small></li>`).join('')+'</ul>'}
/* ¿ya lo traigo puesto? */
const SHG={sk:'sk',ac:'ac',fo:'fo',au:'a',ti:'t',wr:'w',hz:'h',bu:'bu',ce:'ce'};
const shopOn=it=>it.k==='av'?P.av===it.id:PF.eq[SHG[it.k]]===it.id;
function shopWear(it){if(it.k==='av'){myAvSet(it.id);return}PF.eq[SHG[it.k]]=it.id;PF.eq=eqClean(PF.eq);pfSave();try{drawMe()}catch(e){}if(MODE==='play')meSend();if(!$('#prof').hidden)profDraw()}
$('#shopg').addEventListener('click',e=>{const pv=e.target.closest('[data-pv]'),b=e.target.closest('[data-buy]');
  if(pv){const o=SHOPS&&SHOPS[+pv.dataset.pv];if(o&&o.it.k==='ce')ENT.fx(o.it.id,pv,{prev:1});else if(o&&o.it.k==='wr'&&!RM()&&wrIn(pv.querySelector('.wrp'),o.it.id));else if(!RM())pv.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:300});return}
  if(!b||!SHOPS)return;const o=SHOPS[+b.dataset.buy];if(!o)return;const it=o.it;
  if(own(it.k,it.id)){if(!shopOn(it)){shopWear(it);sf('rec',.6);toast('¡Listo! Ya lo traes puesto');shopDraw()}return}
  if((PF.coin||0)<o.p){toast(`Te faltan ${o.p-(PF.coin||0)} monedas. ¡Sigue jugando!`);if(!RM())b.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});vib(30);return}
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.classList.add('sure');b.textContent=`¿Comprar por ${o.p}? Toca otra vez`;clearTimeout(b._t);b._t=later(3500,()=>{if(b.isConnected){b.dataset.sure='';b.classList.remove('sure');shopDraw()}});return}
  if(shopDay()!==SHOPD){toast('La tiendita acaba de cambiar.');shopDraw();return}
  PF.coin-=o.p;PF.own[it.k+':'+it.id]=1;pfSave();coinDraw();sf(it.r>=3?'medf':'rec',.8);vib([30,30,60]);shopDraw();colCheck();
  const card=(x=>x&&x.closest('.shop-c'))($(`#shopg [data-buy="${SHOPS.indexOf(o)}"]`));if(card&&!RM()){card.animate([{transform:'scale(.9)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.3,1.5,.5,1)'});spk(card,[14,18,24,34,48,60][it.r],[RAR[it.r].c,'#fff','#ffd76a'])}
  toast(`¡${it.n} ya es tuyo! Toca «Ponértelo» para usarlo`)});
$('#shopx').addEventListener('click',()=>{$('#shop').hidden=true});
/* ===================== COPIA DEL PERFIL: pasarlo a otro celular ===================== */
const BKK='100familiares-perfil';
const bkX=u=>u.map((b,i)=>b^BKK.charCodeAt(i%BKK.length)^(i*31&255));
const b64e=u=>{let s='';for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode.apply(null,u.subarray(i,i+4096));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const bkSum=t=>{let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return(h%1679616).toString(36).padStart(4,'0')};
async function zip(u,dir){const S=dir?CompressionStream:DecompressionStream;return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S('deflate'))).arrayBuffer())}
async function bkMake(){const d={v:1,n:P.name||LS.get('bt-name','')||'',av:P.av,u:P.uid,p:{nm:PF.nm,col:PF.col,comp:PF.comp,c:PF.c,ach:PF.ach,eq:PF.eq,best:PF.best,coin:PF.coin||0,own:PF.own,tp:PF.tp,achr:PF.achr,achc:PF.achc,day:PF.day||'',wel:1,cre:PF.cre||0}};
  let u=new TextEncoder().encode(JSON.stringify(d)),z='0';if(typeof CompressionStream==='function'){try{u=await zip(u,1);z='1'}catch(e){}}
  const body=b64e(bkX(u));return 'F'+z+body+'.'+bkSum(body)}
async function bkRead(code){code=String(code||'').replace(/\s+/g,'');const m=code.match(/(?:#perfil=)?(F[01])([A-Za-z0-9_-]{20,})\.([0-9a-z]{4})$/);if(!m)throw new Error('formato');if(bkSum(m[2])!==m[3])throw new Error('suma');
  let u=bkX(b64d(m[2]));if(m[1]==='F1'){if(typeof DecompressionStream!=='function')throw new Error('viejo');u=await zip(u,0)}
  const d=JSON.parse(new TextDecoder().decode(u));if(!d||d.v!==1||!d.p||typeof d.p!=='object')throw new Error('datos');return d}
async function bkOpen(inp){const s=$('#bk');$('#bko').hidden=!!inp;$('#bki').hidden=!inp;$('#bkc').hidden=true;$('#bkerr').textContent='';s.hidden=false;
  if(inp)return;$('#bkqr').innerHTML='<p class="shop-s">Armando tu código…</p>';
  try{const c=await bkMake();BKC=c;const url=location.origin+location.pathname+'#perfil='+c;try{const q=qrcode(0,'L');q.addData(url);q.make();$('#bkqr').innerHTML=q.createSvgTag({cellSize:4,margin:3,scalable:true,alt:'Código QR con tu perfil'})}
    catch(e){$('#bkqr').innerHTML='<p class="shop-s">Tu perfil es muy grande para el cuadro; usa «Copiar código» o «Compartir».</p>'}}catch(e){$('#bkqr').innerHTML='<p class="err">No se pudo armar el código.</p>'}}
let BKC='',BKD=null;
$('#bkout1').addEventListener('click',()=>bkOpen(false));$('#bkin1').addEventListener('click',()=>{bkOpen(true);later(200,()=>$('#bkta').focus())});
$('#bkx').addEventListener('click',()=>{$('#bk').hidden=true});$('#bkno').addEventListener('click',()=>{$('#bk').hidden=true;BKD=null});
$('#bkcopy').addEventListener('click',async()=>{if(!BKC)return;try{await navigator.clipboard.writeText(BKC);toast('¡Código copiado! Pégalo en el otro celular')}catch(e){$('#bkta').value=BKC;bkOpen(true);$('#bkta').select();toast('Cópialo de aquí')}});
$('#bkshare').addEventListener('click',async()=>{if(!BKC)return;const url=location.origin+location.pathname+'#perfil='+BKC;try{if(navigator.share){await navigator.share({title:'Mi perfil de 100 Familiares',text:'Ábrelo en el otro celular para pasar mi perfil:',url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast('¡Enlace copiado!')}catch(e){toast('No se pudo compartir; usa «Copiar código».')}});
async function bkCheck(code){$('#bkerr').textContent='';try{const d=await bkRead(code);BKD=d;const p=d.p,na=Object.keys(p.ach||{}).filter(k=>LGM[k]).length,no=Object.keys(p.own||{}).length,ma=Object.keys(PF.ach).filter(k=>LGM[k]).length;
    $('#bko').hidden=true;$('#bki').hidden=true;$('#bkc').hidden=false;$('#bk').hidden=false;
    $('#bkct').innerHTML=`Este código trae el perfil de <b>${esc(String(d.n||'alguien').slice(0,14))}</b>: <i class=coin></i> <b>${+p.coin||0}</b> monedas, <b>${na}</b> logros y <b>${no}</b> cosas de la tiendita.<br><br>Va a <b>reemplazar</b> lo que tiene este celular ahorita (<i class=coin></i> ${PF.coin||0}, ${ma} logros).`}
  catch(e){bkOpen(true);$('#bkerr').textContent=e&&e.message==='viejo'?'Este celular es muy viejito para abrir ese código. Prueba actualizando el navegador.':'Ese código no está completo o tiene un error. Cópialo otra vez completito.'}}
$('#bkgo').addEventListener('click',()=>bkCheck($('#bkta').value));
$('#bkyes').addEventListener('click',()=>{const d=BKD;if(!d)return;if(MODE==='play'){toast('Hazlo cuando no estés en una partida.');return}
  const p=d.p;LS.set('bt-prof',{nm:typeof p.nm==='string'?p.nm:'',col:p.col||{},comp:p.comp||{},c:p.c||{},ach:p.ach||{},eq:p.eq||{},best:p.best==null?null:p.best,coin:+p.coin||0,own:p.own||{},tp:p.tp||{},achr:p.achr||{},achc:p.achc||{},day:p.day||'',wel:1,cre:p.cre?1:0});
  if(d.n)LS.set('bt-name',String(d.n).slice(0,14));if(typeof d.av==='string'&&AVM[d.av])LS.set('bt-myav',d.av);if(typeof d.u==='string'&&d.u.length<=40)LS.set('bt-uid',d.u);
  toast('¡Listo! Tu perfil ya está en este celular');later(900,()=>{location.hash='';location.reload()})});
/* abrir con el cuadro escaneado (…#perfil=CÓDIGO) */
{const h=location.hash;if(/^#perfil=F[01]/.test(h)){const c=decodeURIComponent(h.slice(8));try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}later(600,()=>{$('#bkta').value=c;bkCheck(c)})}}
coinDraw();
/* ===================== EL CREADOR: toca tu nombre 5 veces en Mi perfil y pon el código del creador ===================== */
{let n=0,t=0;$('#proft').addEventListener('click',()=>{if(PF.cre)return;clearTimeout(t);t=later(1500,()=>n=0);if(++n<5)return;n=0;
  if($('#crebox'))return;const d=document.createElement('div');d.id='crebox';d.className='cre-box';
  if(Date.now()<(LS.get('cre-until',0)||0)){toast('Espera un minuto para volver a intentar.');return}
  d.innerHTML='<b>🔐 Código del creador</b><input id="crepin" type="password" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Código"><button type="button" class="ghost sm" id="creok">OK</button>';
  $('#prof .prof-h').after(d);$('#crepin').focus();
  /* código propio del creador (no es el PIN de anfitrión); da igual mayúsculas o espacios. Lo revisa el servidor propio, con límite de intentos */
  const go=async()=>{const v=$('#crepin').value;if(!v.trim())return;$('#creok').disabled=true;const r=await admPost('creador',{c:v});
    if(r.e==='red'||r.e==='sinclave'){toast(r.e==='red'?'Sin conexión con el servidor: intenta otra vez.':'Todavía no está listo.');$('#creok').disabled=false;return}
    if(r.e==='bloqueado'){LS.set('cre-until',Date.now()+(r.s||60)*1000);toast('Muchos intentos. Espera un rato.');d.remove();return}
    if(!r.ok){const f=(LS.get('cre-fails',0)||0)+1;LS.set('cre-fails',f);if(f>=3){LS.set('cre-fails',0);LS.set('cre-until',Date.now()+60000);toast('Código incorrecto. Espera un minuto.')}else toast('Ese no es.');d.remove();return}LS.set('cre-fails',0);
    d.remove();if(admKeyFmt(r.t))LS.set('cre-t',r.t);PF.cre=1;Object.assign(PF.eq,{t:'tp_creador',a:'cr',w:'creador',h:'creador',fo:'fo_creador',bu:'bu_creador',ce:'ce_creador'});PF.eq.pw=Object.assign({},PF.eq.pw||{},{pf:'atm_pf',rm:'atm_rm',br:'atm_br'});PF.eq=eqClean(PF.eq);pfSave();profDraw();try{drawMe()}catch(e){}if(MODE==='play')meSend();
    LS.set('cre-b1',1);UNQ.push({id:'cre',r:6,ic:'🕰️',lab:'¡Solo para el creador!',n:'Set «Atemporal»',d:'Hiciste este juego (con ayuda de Claude)',x:'«Mundo detenido» (ya puesto) y «Tiempo borrado» (escógelo pieza por pieza en el vestidor): títulos, auras, letras, caballo, fondos, burbujas, entradas y 7 poderes'});unlNext();later(400,()=>celebFx('ce_creador',$('#profav')))};
  $('#creok').addEventListener('click',go);$('#crepin').addEventListener('keydown',e=>{if(e.key==='Enter')go()})})}
window.__shop={PF,coinAdd,shopDraw,bkMake,bkRead,COIN};
/* ===================== cambiar tu nombre desde el perfil ===================== */
$('#nmchg').addEventListener('click',()=>{$('#nmform').hidden=false;$('#nmchg').hidden=true;$('#nmin').value='';coinTx($('#nmerr'),PF.nm?`Cuesta ${NMPRICE} <i class=coin></i> · tienes ${PF.coin||0}`:'La primera vez es gratis');$('#nmin').focus()});
$('#nmcan').addEventListener('click',()=>{$('#nmform').hidden=true;$('#nmchg').hidden=false});
$('#nmform').addEventListener('submit',async e=>{e.preventDefault();const v=nmCheck($('#nmin').value);if(v[0]){$('#nmerr').textContent=v[0];return}
  if(v[1]===PF.nm){$('#nmerr').textContent='Ya te llamas así.';return}const pay=PF.nm?NMPRICE:0;
  if((PF.coin||0)<pay){$('#nmerr').textContent=`Te faltan ${pay-(PF.coin||0)} monedas.`;return}
  const b=$('#nmok');if(pay&&b.dataset.sure!=='1'){b.dataset.sure='1';coinTx(b,`¿Pagar ${pay} <i class=coin></i>? Toca otra vez`);later(3500,()=>{b.dataset.sure='';b.textContent='Cambiar'});return}b.dataset.sure='';b.textContent='Cambiar';
  b.disabled=true;const er=await nmClaim(v[1]);b.disabled=false;if(er){$('#nmerr').textContent=er;return}
  if(pay){PF.coin-=pay;coinDraw()}nmSet(v[1]);$('#nmform').hidden=true;$('#nmchg').hidden=false;sf('rec',.7);toast(`¡Listo! Ahora te llamas «${v[1]}»`)});

/* ===================== el mismo perfil en varios aparatos (nube.js) ===================== */
let RESCT=0;/* cuándo fue el último rescate: lo que llegue de la nube en esos 2 min no cobra misiones ni pase (__diaRebase) */
const PSHOOK={get:()=>PF,av:()=>P.av,put:(p,av)=>{try{tpFix(PF)}catch(e){}LS.set('bt-prof',PF);av=avFix(av);if(av&&AVM[av]&&av!==P.av){P.av=av;LS.set('bt-myav',av)}},
  changed:()=>{if(Date.now()-RESCT<12e4)try{window.__diaRebase&&window.__diaRebase()}catch(e){}P.name=PF.nm;try{const a=LS.get('bt-acct',null);if(a&&a.k)ACC.k=a.k;P.uid=LS.get('bt-uid',P.uid)}catch(e){}coinDraw();nmDraw();try{drawMe()}catch(e){}if(!$('#prof').hidden)profDraw();if(MODE==='play')meSend()}};
psStart(PSHOOK);
function psBox(html){const b=$('#psbox');b.hidden=false;b.innerHTML=html}
$('#psmk').addEventListener('click',()=>{if(!PSY){psNew(nubeCode(),PF,P.av,true);psStart(PSHOOK)}const n=Object.keys(PSY.oth||{}).length;
  psBox(`<p class="ps-code">${esc(PSY.m)}</p><small>Escríbelo en el otro aparato: en su perfil → «Tengo el código del otro». ${n?`Ya está junto con ${n} aparato${n===1?'':'s'} más.`:'Todavía no está junto con ningún otro aparato.'}</small>`)});
$('#psin').addEventListener('click',()=>{psBox(`<form id="psf" autocomplete="off"><input id="psi" placeholder="palabra-palabra-palabra-palabra-12" spellcheck="false"><button class="ghost sm" type="submit">Juntar</button></form><small>Lo que tienes en este aparato se suma con lo del otro.</small><p class="err" id="pserr"></p>`);
  $('#psf').addEventListener('submit',e=>{e.preventDefault();const c=nubeNorm($('#psi').value);if(!nubeValid(c)){$('#pserr').textContent='Son 4 palabras y un número, como aparecen en el otro aparato.';return}
    if(PSY&&PSY.m===c){$('#pserr').textContent='Ya están juntos.';return}psLink(c);sf('rec',.7);psBox('<p>✔ ¡Listo! En unos segundos se junta con lo del otro aparato.</p>')})});
/* ===================== árbitro: ¿cuenta o no cuenta? ===================== */
let ARBID='';function arbShow(m){if(typeof m.id!=='string')return;let d=$('#arbm');if(!d){d=document.createElement('div');d.id='arbm';d.className='arbm';d.setAttribute('role','dialog');document.body.appendChild(d);
    d.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||!ARBID)return;psend({t:'arbv',id:ARBID,v:b.dataset.v==='1'?1:0},1);ARBID='';d.hidden=true;vib(20);toast(b.dataset.v==='1'?'✅ Dijiste que sí cuenta':'❌ Dijiste que no cuenta')})}
  ARBID=m.id;d.innerHTML=`<div class="arbm-in"><b>🧑‍⚖️ ¿Cuenta?</b><p>«${esc(String(m.txt||''))}» como <em>«${esc(String(m.ans||''))}»</em></p><small>Eres el admin: tú decides. El juego espera a que digas.</small><div><button type="button" class="big" data-v="1">✅ Sí cuenta</button><button type="button" class="ghost" data-v="0">❌ No cuenta</button></div></div>`;
  d.hidden=false;sf('peg',.5);vib([40,30,40])}
/* ===================== CUENTA: nombre único, PIN y entrar desde otro aparato (servidor propio) ===================== */
/* en las pruebas (127.0.0.1) solo se usa el servidor de prueba, nunca el de verdad (si no, apartaban nombres como «Ana» de a de veras) */
const CFAPI=LOCAL?(CFLOCAL?'http://127.0.0.1:8787':''):CFURL?CFURL.replace(/^wss:/,'https:').replace(/\/mq$/,''):'';
const ACC=(a=>{a=a&&typeof a==='object'?a:{};if(typeof a.k!=='string'||a.k.length<20)a.k=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(36)).join('').slice(0,32);return a})(LS.get('bt-acct',null));LS.set('bt-acct',ACC);
async function accPost(a,b){if(!CFAPI)return{e:'off'};try{const r=await fetch(CFAPI+'/cuenta/'+a,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({uid:P.uid,k:ACC.k},b||{}))});return await r.json()}catch(e){return{e:'red'}}}
/* apartar un nombre: regresa el error para mostrar, o '' si se puede usar (sin servidor o sin internet, se deja) */
async function nmClaim(n){const r=await accPost('nombre',{n});if(r.e==='ocupado')return'Ese nombre ya lo tiene alguien más. Escoge otro.';if(r.ok){ACC.nm=r.n;LS.set('bt-acct',ACC)}return''}
/* los nombres que ya estaban de antes se apartan solos; si alguien lo apartó primero, toca escoger otro */
later(3000,async()=>{if(!PF.nm||ACC.nm===PF.nm)return;const e=await nmClaim(PF.nm);if(e){PF.nm='';P.name='';pfSave();nmDraw();toast('Tu nombre ya lo había apartado alguien más: escoge otro cuando entres.')}});
const devName=()=>{const u=navigator.userAgent;return(/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iPhone':/Windows/.test(u)?'Compu Windows':/Mac/.test(u)?'Mac':'Aparato')+' · '+(/Edg\//.test(u)?'Edge':/Chrome/.test(u)?'Chrome':/Firefox/.test(u)?'Firefox':/Safari/.test(u)?'Safari':'navegador')};
function accBox(h){const b=$('#accbox');b.hidden=false;b.innerHTML=h}
$('#accpin').addEventListener('click',()=>{if(!CFAPI){toast('Esto se activa cuando el servidor propio esté listo.');return}
  accBox(`<form id="accpf" autocomplete="off"><input id="accpi" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="PIN de 4 a 6 números"><button class="ghost sm" type="submit">Guardar PIN</button></form><small>Con tu nombre y este PIN entras a tu cuenta desde otro aparato (y aquí lo apruebas).</small><p class="err" id="accerr"></p>`);
  $('#accpf').addEventListener('submit',async e=>{e.preventDefault();const pin=$('#accpi').value.trim();if(!/^\d{4,6}$/.test(pin)){$('#accerr').textContent='Son de 4 a 6 números.';return}
    if(!PF.nm){$('#accerr').textContent='Primero ponte nombre.';return}if(!PSY){psNew(nubeCode(),PF,P.av,true);psStart(PSHOOK)}
    const r=await accPost('pin',{pin,m:PSY.m});if(!r.ok){$('#accerr').textContent=r.e==='red'?'Sin internet, intenta otra vez.':'No se pudo guardar.';return}ACC.pin=1;LS.set('bt-acct',ACC);accBox('<p>✔ PIN guardado. Para entrar desde otro aparato: «Entrar a mi cuenta» con tu nombre y PIN, y aquí te va a preguntar si lo dejas.</p>');sf('rec',.6)})});
$('#accin').addEventListener('click',()=>{if(!CFAPI){toast('Esto se activa cuando el servidor propio esté listo.');return}
  accBox(`<form id="accif" autocomplete="off"><input id="accin1" maxlength="14" placeholder="Tu nombre"><input id="accin2" inputmode="numeric" maxlength="6" placeholder="Tu PIN"><button class="ghost sm" type="submit">Entrar</button></form><small>Lo que hay en este aparato se junta con tu cuenta.</small><p class="err" id="accerr"></p>`);
  $('#accif').addEventListener('submit',async e=>{e.preventDefault();const r=await accPost('entrar',{n:$('#accin1').value,pin:$('#accin2').value.trim(),d:devName()});
    if(!r.ok){$('#accerr').textContent=r.e==='nadie'?'No hay ninguna cuenta con ese nombre.':r.e==='sinpin'?'Esa cuenta no tiene PIN todavía.':r.e==='pinmal'?`PIN incorrecto (te quedan ${r.q} intentos).`:r.e==='bloqueado'?`Muchos intentos: espera ${Math.ceil(r.s/60)} min.`:'Sin internet, intenta otra vez.';return}
    accBox('<p>📲 Ahora abre el juego en tu otro aparato y <b>aprueba la entrada</b>. Aquí espero…</p>');const t0=Date.now();
    const poll=async()=>{if(Date.now()-t0>10*60000){accBox('<p>Se acabó el tiempo. Vuelve a intentarlo.</p>');return}try{const q=await (await fetch(CFAPI+'/cuenta/estado?r='+encodeURIComponent(r.r))).json();
        if(q.espera){later(3000,poll);return}if(!q.ok){accBox('<p>No te dejaron entrar.</p>');return}
        LS.set('bt-uid',q.uid);P.uid=q.uid;if(q.k){ACC.k=q.k}ACC.pin=1;LS.set('bt-acct',ACC);psLink(q.m);accBox('<p>✔ ¡Listo! Ya estás en tu cuenta; en unos segundos se junta todo.</p>');sf('rec',.7)}catch(e){later(4000,poll)}};poll()})});
/* tus otros aparatos preguntan si alguien quiere entrar */
let ACCQ='';async function accWatch(){if(!CFAPI||!ACC.pin||document.visibilityState!=='visible')return;const r=await accPost('pendientes');if(!r.q||!r.q.length||ACCQ===r.q[0].r)return;const q=r.q[0];ACCQ=q.r;
  let d=$('#accq');if(!d){d=document.createElement('div');d.id='accq';d.className='arbm';document.body.appendChild(d)}
  d.innerHTML=`<div class="arbm-in"><b>📲 ¿Dejas entrar a este aparato?</b><p>${esc(q.d)} quiere entrar a tu cuenta.</p><small>Si no fuiste tú, toca «No».</small><div><button type="button" class="big" data-ay="1">✅ Sí, soy yo</button><button type="button" class="ghost" data-ay="0">❌ No</button></div></div>`;d.hidden=false;vib([60,40,60]);sf('peg',.6);
  d.onclick=async e=>{const b=e.target.closest('[data-ay]');if(!b)return;d.hidden=true;await accPost('aprobar',{r:q.r,si:b.dataset.ay==='1'});toast(b.dataset.ay==='1'?'Listo, ya puede entrar.':'No lo dejaste entrar.')}}
window.__acc={nmClaim,nmSet,accWatch,ACC};setInterval(accWatch,20000);later(4000,accWatch);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')accWatch()});
/* ===================== encuesta mientras esperas en la sala ===================== */
let ENCID=null;function encShow(m){if(typeof m.q!=='string'||!Number.isInteger(m.id))return;let d=$('#encb');if(!d){d=document.createElement('form');d.id='encb';d.className='encb';d.autocomplete='off';document.body.appendChild(d);
    d.addEventListener('submit',e=>{e.preventDefault();const a=$('#enci').value.trim();if(a.length<2){$('#enci').focus();return}psend({t:'encr',id:ENCID,a:a.slice(0,30)},1);d.hidden=true;ENCID=null;toast('¡Gracias! Tu respuesta es secreta.');sf('rec',.5)});
    d.addEventListener('click',e=>{if(e.target.closest('[data-es]')){psend({t:'encr',id:ENCID,skip:1},1);d.hidden=true;ENCID=null}})}
  ENCID=m.id;d.innerHTML=`<b>📋 Encuesta rápida <small>(nadie ve quién contestó qué)</small></b><p>${esc(m.q)}</p><div><input id="enci" maxlength="30" placeholder="Lo primero que se te ocurra" enterkeyhint="send"><button type="submit" class="ghost sm">Mandar</button></div><button type="button" class="encx" data-es="1">Saltar</button>`;d.hidden=false;encUnder();sf('pa',.4)}
/* ===================== CONTEO DE LOGROS: el servidor cuenta cuántos jugadores tienen cada logro (solo números) =====================
   Con eso, lo que sale fácil baja de rareza solo (logros.js) y a quien ya lo tenía se le compensa. En las pruebas no se manda nada al servidor de verdad. */
const RARAPI=CFAPI;
let RART=0;
async function rarSync(force){if(!RARAPI||(!force&&Date.now()-RART<10*60000))return;RART=Date.now();
  try{let pid='';if(PSY&&PSY.m)pid=(await sha256('100f-censo|'+PSY.m)).slice(0,20);
    const r=await fetch(RARAPI+'/cuenta/censo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({uid:P.uid,k:ACC.k,pid},rarCensus(PF)))});
    const d=await r.json();if(d&&d.c&&rarSet(d)){pfRar();if(!$('#prof').hidden)profDraw()}}catch(e){}}
/* con el perfil en varios aparatos se espera a que se junte (para no cobrar la compensación dos veces) */
later(PSY?12000:1500,()=>{try{pfRar()}catch(e){}});later(PSY?13000:6000,()=>rarSync(1));
window.__rar={rarSync,pfRar,get RADJ(){return RADJ}};
/* ===================== COPIA EN LA NUBE PARA TODOS (cifrada) =====================
   Cada perfil con nombre se guarda solo en la nube, cifrado con un código que solo conocen sus aparatos. El servidor
   guarda ese código en la cuenta para devolverlo si se aprueba un rescate (o al entrar con nombre + PIN). */
async function nubeAuto(){if(!CFAPI||!PF.nm)return;try{if(!PSY){psNew(nubeCode(),PF,P.av,true);await psStart(PSHOOK)}
  if(PSY&&PSY.m&&LS.get('bt-nubeok','')!==PSY.m){const r=await accPost('nube',{m:PSY.m});if(r.ok)LS.set('bt-nubeok',PSY.m)}}catch(e){}}
later(9000,nubeAuto);
/* ===== copia en la nube del perfil (v90): cuándo se guardó de verdad y «Guardar ahora» =====
   bt-nubeat = cuándo un servidor confirmó que tiene lo último (nube.js); bt-nubeok = el servidor de cuentas sabe dónde está la copia
   (sin eso, «Recuperar mi perfil» no la encuentra). */
const nubeHace=t=>{const m=Math.round((Date.now()-t)/60000);return m<2?'hace un momento':m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} día${m<2880?'':'s'}`};
function nubeDraw(){const e=$('#nubest');if(!e)return;const t=+LS.get('bt-nubeat',0)||0,ok=!!(PSY&&PSY.m&&LS.get('bt-nubeok','')===PSY.m);
  e.textContent=!PF.nm?'Ponte un nombre para que tu perfil tenga copia en la nube.':nubeNow.busy?'⏳ Guardando tu copia…':t&&ok?`✅ Guardada ${nubeHace(t)}. Si algún día se te borra el juego, con «🛟 Recuperar mi perfil» vuelve todo.`:'⚠️ Todavía no está guardada. Toca «Guardar ahora» (necesitas internet).';
  const b=$('#nubego');if(b)b.disabled=!!nubeNow.busy||!PF.nm}
async function nubeNow(){if(!PF.nm||!CFAPI)return false;if(nubeNow.busy)return nubeNow.busy;
  nubeNow.busy=(async()=>{let ok=false;try{await nubeAuto();for(let i=0;i<20&&!(typeof NUBE!=='undefined'&&NUBE.sp.perfil);i++)await new Promise(r=>later(250,r));
    const srv=!!(PSY&&PSY.m&&LS.get('bt-nubeok','')===PSY.m);ok=(await psForce(15000))&&srv}catch(e){}return ok})();
  nubeDraw();const ok=await nubeNow.busy;nubeNow.busy=null;nubeDraw();return ok}
$('#nubego').addEventListener('click',async()=>{const ok=await nubeNow();toast(ok?'☁️ Tu copia en la nube quedó guardada':'⚠️ No se pudo guardar ahorita: revisa tu internet y vuelve a intentar')});
/* que el navegador no borre los datos del juego (donde se pueda, sobre todo con la app instalada) */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()}).catch(()=>{})}catch(e){}
/* ===================== RESCATE: perdí mi perfil y el creador me lo devuelve ===================== */
$('#rescb').addEventListener('click',()=>{if(!CFAPI){toast('Esto necesita el servidor del juego.');return}const b=$('#rescbox');b.hidden=false;
  b.innerHTML=`<form id="rescf" autocomplete="off"><input id="rescn" maxlength="14" placeholder="Tu nombre de antes"><button class="ghost sm" type="submit">Pedir rescate</button></form><small>El creador del juego lo tiene que aprobar desde su celular: díselo en persona.</small><p class="err" id="rescerr"></p>`;
  $('#rescf').addEventListener('submit',async e=>{e.preventDefault();const n=$('#rescn').value.trim();if(n.length<2){$('#rescerr').textContent='Escribe tu nombre de antes.';return}
    const r=await accPost('rescate',{n,d:devName()});
    if(!r.ok){$('#rescerr').textContent=r.e==='nadie'?'No hay nadie con ese nombre.':r.e==='mismo'?'Ese nombre ya es tuyo en este aparato: no hay otro perfil guardado con ese nombre para traer.':r.e==='red'?'Sin internet, intenta otra vez.':'No se pudo pedir.';return}
    LS.set('bt-resc',{r:r.r,t:Date.now()});rescWait(r.r)})});
function rescWait(r){const b=$('#rescbox');b.hidden=false;b.innerHTML='<p>🛟 Listo. Ahora pídele al creador que apruebe tu rescate desde su celular; aquí te llega solo (puedes dejar el juego abierto).</p>';
  if(rescWait.on===r)return;rescWait.on=r;
  const poll=async()=>{let q;try{q=await (await fetch(CFAPI+'/cuenta/rescate-estado?r='+encodeURIComponent(r))).json()}catch(e){later(5000,poll);return}
    if(q.espera){later(4000,poll);return}rescWait.on=null;LS.set('bt-resc',null);
    if(!q.ok){b.innerHTML='<p>Ese rescate ya no está (se venció o no lo aprobaron). Puedes pedirlo otra vez.</p>';return}
    rescApply(q);b.innerHTML='<p>✔ ¡Recuperaste tu perfil!</p>'};poll()}
function rescApply(q){LS.set('bt-uid',q.uid);P.uid=q.uid;ACC.k=q.k;ACC.nm=q.n;LS.set('bt-acct',ACC);LS.set('bt-nubeok','');LS.set('bt-akt',Date.now());/* esta llave es la buena (la cuenta la cambió al aprobar) */
  /* sin copia en la nube: vuelven los logros y las partidas que sabe el conteo (con copia, vuelve todo de la nube) */
  if(!q.m){(Array.isArray(q.a)?q.a:[]).forEach(id=>{if(LGM[id]&&!PF.ach[id])PF.ach[id]=Date.now()});if(q.g>0){PF.c.games=Math.max(PF.c.games||0,q.g|0);PF.comp.r1=1/* esa compensación vieja ya se la habían dado */}}
  PF.nm=q.n;P.name=q.n;LS.set('bt-name',q.n);RESCT=Date.now();try{window.__diaRebase&&window.__diaRebase()}catch(e){}pfSave();nmDraw();if(q.f>0)coinAdd(q.f);
  if(q.m)try{psLink(q.m)}catch(e){}
  later(1500,()=>{try{pfRar()}catch(e){}pfCheck();nubeAuto();regalos()});
  UNQ.push({id:'resc',r:4,ic:'🛟',lab:'¡Rescate!',n:'Recuperaste tu perfil',d:q.m?'Se trajo todo lo que tenías guardado en la nube.':'Se trajeron tus logros y tus partidas.',x:q.f>0?`+${q.f} <i class=coin></i> que te devolvió el creador`:'¡Bienvenido de vuelta!'});unlNext();
  if(!$('#prof').hidden)profDraw()}
later(4000,()=>{const x=LS.get('bt-resc',null);if(x&&x.r&&Date.now()-x.t<864e5)rescWait(x.r)});
/* ===================== PANEL DEL CREADOR: rescates y fichas de vuelta ===================== */
async function creRes(){const box=$('#crepl');if(!box||!PF.cre)return;const t=LS.get('cre-t','');
  if(!admKeyFmt(t)){box.innerHTML=`<form id="cretf" autocomplete="off"><input id="cretc" type="password" maxlength="40" placeholder="Código del creador" autocomplete="off"><button class="ghost sm" type="submit">Ver rescates</button></form><small>Pon tu código una vez en este aparato.</small>`;
    $('#cretf').addEventListener('submit',async e=>{e.preventDefault();const r=await admPost('creador',{c:$('#cretc').value});if(r.ok&&admKeyFmt(r.t)){LS.set('cre-t',r.t);creRes()}else toast(r.e==='bloqueado'?'Muchos intentos: espera un rato.':r.e==='red'?'Sin conexión con el servidor.':'Ese no es.')});return}
  const r=await admPost('rescates',{t});if(r.e==='auth'){LS.set('cre-t','');creRes();return}if(!r.q){box.innerHTML='<p>Sin conexión con el servidor.</p>';return}
  box.innerHTML=r.q.length?r.q.map(x=>`<div class="cre-r" data-r="${esc(x.r)}"><b>🛟 ${esc(x.n)}</b><small>${esc(x.d)} · hace ${Math.max(1,Math.round((Date.now()-x.t)/60000))} min · ${x.nube?'☁️ tiene copia en la nube: vuelve todo':`sin copia en la nube: vuelven ${x.logros} logros y ${x.partidas} partidas (las monedas y compras no se guardaban)`}</small><label>Monedas para devolverle <input type="number" min="0" max="5000" step="10" value="0" class="cre-f" inputmode="numeric"></label><div><button type="button" class="ghost sm" data-ok="1">✅ Aprobar</button><button type="button" class="ghost sm" data-ok="0">❌ Rechazar</button></div></div>`).join(''):'<p>No hay rescates pendientes.</p>'}
document.addEventListener('click',async e=>{const b=e.target.closest('.cre-r [data-ok]');if(!b)return;const d=b.closest('.cre-r');
  if(b.dataset.sure!=='1'){$$('[data-ok]',d).forEach(x=>{x.dataset.sure='';x.classList.remove('sure')});b.dataset.sure='1';b.classList.add('sure');b.textContent=b.dataset.ok==='1'?'¿Seguro? Toca otra vez':'¿Rechazar? Toca otra vez';return}
  const si=b.dataset.ok==='1',f=Math.max(0,Math.min(5000,Math.floor(+$('.cre-f',d).value||0)));b.disabled=true;
  const r=await admPost('rescate-ok',{t:LS.get('cre-t',''),r:d.dataset.r,si:si?1:0,f});
  toast(r.ok?(si?`✅ Aprobado${f?` con ${f} <i class=coin></i>`:''}: en unos segundos le llega a su celular`:'Rescate rechazado'):'No se pudo, intenta otra vez');creRes()});
setInterval(()=>{if(PF.cre&&!$('#prof').hidden&&!$('#crep').hidden&&!document.activeElement.closest('#crepl'))creRes()},15000);
/* (dic 2026) los poderes de «Mundo detenido» (set «Atemporal»): al creador se le ponen solos una vez, en las casillas que tenga vacías */
try{if(!PF.cre&&PF.eq.pw)Object.keys(PF.eq.pw).forEach(k=>{const x=PWRM[PF.eq.pw[k]];if(x&&x.cre)delete PF.eq.pw[k]})}catch(e){}
try{if(PF.cre&&!LS.get('cre-pw1',0)){LS.set('cre-pw1',1);PF.eq.pw=Object.assign({pf:'atm_pf',rm:'atm_rm',br:'atm_br'},PF.eq.pw||{});PF.eq=eqClean(PF.eq);pfSave()}}catch(e){}
/* (dic 2026) «Tiempo borrado» (la B del set «Atemporal»): al creador que ya lo tenía no se le cambia nada de lo puesto; solo se le avisa una vez */
try{if(PF.cre&&!LS.get('cre-b1',0)){LS.set('cre-b1',1);later(2500,()=>{UNQ.push({id:'creb',r:6,ic:'🕰️',lab:'¡Nuevo! «Tiempo borrado»',n:'«Tiempo borrado»',d:'La otra cara de tu set «Atemporal»',x:'Aura, letras, título, burbuja, fondo, entrada y 4 poderes. En el vestidor escoges de cada pieza «Mundo detenido» o «Tiempo borrado»'});unlNext()})}}catch(e){}
/* ===================== AVISOS: modo incógnito y iPhone =====================
   En incógnito todo se borra al cerrar la pestaña; en iPhone, Safari borra lo de las páginas que no abres en unos días.
   Lo seguro es instalar la app (agregar el juego a la pantalla de inicio). */
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const esApp=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
async function esIncognito(){try{
  /* Safari (y Firefox) en privado no dejan usar este almacén */
  if(navigator.storage&&navigator.storage.getDirectory){try{await navigator.storage.getDirectory()}catch(e){if(/unknown transient|security|insecure|private/i.test(String(e&&e.message||e)))return true}}
  /* Chrome en incógnito da muy poquito espacio */
  if(/Chrome|CriOS|Edg/.test(navigator.userAgent)&&navigator.storage&&navigator.storage.estimate){const q=(await navigator.storage.estimate()).quota||0,lim=(performance.memory&&performance.memory.jsHeapSizeLimit)||1073741824;if(q>0&&q<lim*2)return true}
  if(!window.indexedDB)return true}catch(e){}return false}
const comoInstalar=()=>isIOS?'En Safari toca Compartir ⬆️ y luego «Agregar a inicio».':'En Chrome toca el menú ⋮ y luego «Instalar app» (o «Agregar a la pantalla principal»).';
function aviso(k,html){if($('#aviso'))return;const d=document.createElement('div');d.id='aviso';d.className='aviso aviso-'+k;d.setAttribute('role','status');
  d.innerHTML=`<p>${html}</p><small>${esc(comoInstalar())}</small><button type="button" class="ghost sm" id="avisox">Ya entendí</button>`;document.body.appendChild(d);
  $('#avisox').addEventListener('click',()=>{d.remove();if(k==='ios')LS.set('aviso-ios',Date.now())})}
async function avisos(){if(esApp())return;if(LOCAL&&!LS.get('aviso-prueba',false))return;
  if(await esIncognito()){aviso('inc','🕶️ <b>Estás en modo incógnito:</b> al cerrar la pestaña se borran tus monedas, logros y compras. Instala la app (o ábrelo en una pestaña normal) para no perder nada.');return}
  if(isIOS&&Date.now()-(LS.get('aviso-ios',0)||0)>3*864e5)aviso('ios','📲 <b>En iPhone, Safari borra los datos de las páginas que no abres en unos días.</b> Agrega el juego a tu pantalla de inicio para no perder tus cosas.')}
later(2500,avisos);
/* ===================== REGALOS DE FICHAS DEL CREADOR: se cobran al abrir el juego y cada rato ===================== */
async function regalos(){if(!CFAPI)return;const r=await accPost('regalos',{lg:1});if(!r||!Array.isArray(r.g)||!r.g.length)return;regGive(r.g)}
function regGive(G){PF.reg=PF.reg&&typeof PF.reg==='object'?PF.reg:{};let n=0;const lg=[],sets=[];
  G.forEach(x=>{if(!x||typeof x.id!=='string'||PF.reg[x.id])return;PF.reg[x.id]=1;if(x.f>0)n+=Math.min(5000,Math.floor(x.f));
    /* logros que te da el creador (por ejemplo, los de un perfil que se perdió): sin fichas, como si ya los tuvieras;
       y los sets de regalo (dic 2026): llegan como «set<id>» y dan todas sus piezas (SETG en tienda.js) */
    (Array.isArray(x.a)?x.a:[]).forEach(id=>{const m=/^set([a-z0-9]+)$/.exec(id);if(m&&typeof giftSet==='function'&&giftSet(m[1])){const got=setGive(PF,m[1]);if(got.length)sets.push([m[1],got,typeof x.m==='string'?x.m.slice(0,160):'']);return}
      if(LGM[id]&&!PF.ach[id]){PF.ach[id]=Date.now();PF.achr=PF.achr||{};PF.achr[id]=lgR(id);lg.push(id)}})});
  /* los sets llegan en una caja de regalo con el mensaje del creador (gbShow, abajo) */
  sets.forEach(([k,got,msg])=>{PF.eq=eqClean(PF.eq);pfSave();gbQ.push({k,got,m:msg});try{meSend()}catch(e){}if(!$('#prof').hidden)profDraw()});if(sets.length)later(0,gbNext);
  if(lg.length){pfSave();UNQ.push({id:'reglg',r:Math.max(...lg.map(lgR)),ic:'🏅',lab:'¡Regalo!',n:lg.length===1?'Un logro del creador':`${lg.length} logros del creador`,d:lg.map(id=>'«'+LGM[id].n+'»').join(', '),x:'Ya son tuyos, con todo lo que dan'});unlNext();if(!$('#prof').hidden)profDraw()}
  if(n>0){coinAdd(n);UNQ.push({id:'reg',r:4,ic:'🎁',lab:'¡Regalo!',n:'Regalo del creador',d:'El creador del juego te mandó monedas.',x:`+${n} <i class=coin></i>`});unlNext()}else pfSave()}
later(7000,regalos);setInterval(regalos,5*60000);
/* la lista de sets se arma sola (giftSets en tienda.js: los de regalo y los de temporada) */
{const sel=$('#csets');if(sel&&typeof giftSets==='function')sel.innerHTML=giftSets().map(x=>`<option value="${x.k}">${x.e} ${esc(x.n)}${x.tp?' · temporada '+x.tp:''}</option>`).join('')}
$('#csetf').addEventListener('submit',async e=>{e.preventDefault();const t=LS.get('cre-t',''),n=$('#csetn').value.trim(),k=$('#csets').value,b=$('#csetb'),S=typeof giftSet==='function'&&giftSet(k),msg=($('#csetm')?$('#csetm').value:'').replace(/\s+/g,' ').trim().slice(0,160);
  if(!admKeyFmt(t)){toast('Primero pon tu código del creador arriba.');return}if(n.length<2||!S){toast('Escribe el nombre del jugador.');return}
  if(b.dataset.sure!==n+'|'+k){b.dataset.sure=n+'|'+k;b.classList.add('sure');b.textContent=`¿Regalar «${S.n}» a ${n}? Toca otra vez`;return}
  b.disabled=true;const r=await admPost('darlogros',msg?{t,n,a:['set'+k],m:msg}:{t,n,a:['set'+k]});b.disabled=false;b.dataset.sure='';b.classList.remove('sure');b.textContent='Regalar';
  if(r.ok){toast(`🎁 Listo: el set «${S.n}» para ${r.n}. Le llega en su caja de regalo la próxima vez que abra el juego.`);$('#csetn').value='';if($('#csetm'))$('#csetm').value=''}
  else toast(r.e==='nadie'?'No hay nadie con ese nombre.':r.e==='auth'?'Tu código del creador ya no sirve: vuelve a ponerlo.':'No se pudo regalar. Revisa tu internet.')});
$('#cregf').addEventListener('submit',async e=>{e.preventDefault();const t=LS.get('cre-t',''),n=$('#cregn').value.trim(),f=Math.floor(+$('#cregc').value||0),b=$('#cregb');
  if(!admKeyFmt(t)){toast('Primero pon tu código del creador arriba.');return}if(n.length<2||!(f>=1&&f<=5000)){toast('Escribe el nombre y de 1 a 5000 monedas.');return}
  if(b.dataset.sure!==n+'|'+f){b.dataset.sure=n+'|'+f;b.classList.add('sure');coinTx(b,`¿Regalar ${f} <i class=coin></i> a ${n}? Toca otra vez`);return}
  b.disabled=true;const r=await admPost('regalo',{t,n,f});b.disabled=false;b.dataset.sure='';b.classList.remove('sure');b.textContent='Regalar';
  if(r.ok){toast(`🎁 Listo: ${f} <i class=coin></i> para ${r.n}. Le llegan la próxima vez que abra el juego.`);$('#cregn').value='';$('#cregc').value=''}
  else toast(r.e==='nadie'?'No hay nadie con ese nombre.':r.e==='auth'?'Tu llave de creador ya no sirve: vuelve a poner tu código.':r.e==='red'?'Sin conexión con el servidor.':'No se pudo.')});
/* ===== panel del creador: dar logros a mano (dos toques para confirmar) ===== */
function crelDraw(sel){const b=$('#crell');if(!b)return;sel=sel||[];
  b.innerHTML=RAR.map((R0,i)=>{const L=LOGROS.filter(l=>lgR(l.id)===i);return L.length?`<div class="cre-lgr" style="--rc:${R0.c}"><small>${R0.n}</small>${L.map(l=>`<label><input type="checkbox" value="${l.id}"${sel.includes(l.id)?' checked':''}> ${esc(l.n)}</label>`).join('')}</div>`:''}).join('')}
$('#crelv').addEventListener('click',async()=>{const t=LS.get('cre-t',''),n=$('#creln').value.trim();if(!admKeyFmt(t)){toast('Primero pon tu código del creador arriba.');return}if(n.length<2){toast('Escribe el nombre del jugador.');return}
  const r=await admPost('jugador',{t,n});const i=$('#crelinfo');
  if(r.e){i.textContent=r.e==='nadie'?'No hay nadie con ese nombre.':r.e==='auth'?'Tu llave de creador ya no sirve: vuelve a poner tu código.':'Sin conexión con el servidor.';return}
  const L=(r.logros||[]).filter(id=>LGM[id]);
  coinTx(i,`${r.n}: ${L.length?`en el servidor tiene ${L.length} logro${L.length===1?'':'s'} (${L.map(id=>LGM[id].n).join(', ')})`:'en el servidor no tiene logros guardados'} · ${r.partidas||0} partidas · copia en la nube: ${r.nube?'sí':'no'}${r.pendiente&&(r.pendiente.fichas||r.pendiente.logros)?` · le falta cobrar: ${r.pendiente.fichas} <i class=coin></i> y ${r.pendiente.logros} logros`:''}. Se marcaron los que tiene: puedes dárselos a otro nombre (su cuenta de ahora).`);
  crelDraw(L)});
$('#crelb').addEventListener('click',async()=>{const t=LS.get('cre-t',''),n=$('#creln').value.trim(),a=$$('#crell input:checked').map(x=>x.value),b=$('#crelb');
  if(!admKeyFmt(t)){toast('Primero pon tu código del creador arriba.');return}if(n.length<2||!a.length){toast('Escribe el jugador y marca al menos un logro.');return}
  const k=n+'|'+a.join(',');if(b.dataset.sure!==k){b.dataset.sure=k;b.classList.add('sure');b.textContent=`¿Dar ${a.length} logro${a.length===1?'':'s'} a ${n}? Toca otra vez`;return}
  b.disabled=true;const r=await admPost('darlogros',{t,n,a});b.disabled=false;b.dataset.sure='';b.classList.remove('sure');b.textContent='Dar logros';
  if(r.ok){toast(`🏅 Listo: ${r.a} logro${r.a===1?'':'s'} para ${r.n}. Le llegan la próxima vez que abra el juego.`);crelDraw([])}
  else toast(r.e==='nadie'?'No hay nadie con ese nombre.':r.e==='auth'?'Tu llave de creador ya no sirve: vuelve a poner tu código.':r.e==='red'?'Sin conexión con el servidor.':'No se pudo.')});
{const d0=creRes;creRes=async function(){const r=await d0.apply(this,arguments);if(!$('#crell').childElementCount)crelDraw([]);return r}}
window.__home={homeTab,hiDraw,navSync};
/* ===================== PERFIL CON PESTAÑAS (rediseño): Mi perfil · Vestidor · Logros ===================== */
var PTAB='p';
function ptabSet(t){if(t!==PTAB||t==='v'){VCAT='';VLK=false;if(t==='v'&&!$('#prof').hidden)try{profDraw()}catch(e){}}PTAB=t;['p','v','l'].forEach(k=>{$('#ptab-'+k).hidden=k!==t});$$('#prof [role=tab][data-ptab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.ptab===t)));const pi=$('#prof .prof-in');if(pi)pi.scrollTop=0}
$('#prof').addEventListener('click',e=>{const b=e.target.closest('[data-ptab]');if(b){ac();ptabSet(b.dataset.ptab);return}
  const f=e.target.closest('[data-lf]');if(f){ac();LGF=f.dataset.lf||'near';lgDraw()}});
$('#vsav').addEventListener('click',()=>{ac();loadSounds();myAvSheet()});
/* lo nuevo del perfil: tarjeta de Mi perfil, probador del vestidor y resumen de logros */
function profExtra(){try{
  const av=$('#profav');av.className='prof-av'+auraCls(PF.eq.a)+msCls(PF.eq);
  const vs=$('#vsav');morph(vs,avSVG(myAvF()));vs.className='vs-av'+auraCls(PF.eq.a)+msCls(PF.eq);$('#vsnm').textContent=PF.nm||'Tú';
  const tt=$('#vstt');titSet(tt,PF.eq.t,PF.eq.t?lgTitle(PF.eq.t):'Sin título',0);tt.className=PF.eq.t?titCls(PF.eq.t).trim():'';titFit(tt,tt.parentElement.clientWidth);
  const bu=PF.eq.bu;$('#vsbu').innerHTML=bu?`<span class="shop-bu bu-${esc(String(bu).replace(/^bu_/,''))}"><p>¡Ya me la sé!</p></span>`:'<span class="vs-bub">¡Ya me la sé!</span>';
  const got=Object.keys(PF.ach).filter(k=>LGM[k]).length,pc=LOGROS.length?Math.round(got/LOGROS.length*100):0;
  $('#plgbar').style.width=pc+'%';$('#plgn').textContent=`${got} de ${LOGROS.length} ›`;
}catch(e){}}
/* ===================== INICIO NUEVO (rediseño): pestañas, barra de abajo, saludo y escáner del QR ===================== */
var HTAB=HTAB||'inicio';
function homeTab(t){HTAB=t;$('#hinicio').hidden=t!=='inicio';$('#hjugar').hidden=t!=='jugar';$('#joinf').hidden=t!=='jugar';if(t==='jugar')$('#modes').hidden=true;
  $('#prof').hidden=true;$('#shop').hidden=true;{const d=$('#dia');if(d)d.hidden=true}navSync();scrollTo(0,0);if(t==='inicio'){hiDraw();bulbsFit()}else codeDraw()}
/* dic 2026: «Retos» (#dia, diario.js) va en medio de la barra; se marca mientras su página está abierta */
function navSync(){const d=$('#dia'),t=!$('#shop').hidden?'tienda':d&&!d.hidden?'retos':!$('#prof').hidden?'perfil':HTAB;$$('#tabbar [data-htab]').forEach(b=>{const on=b.dataset.htab===t;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
$('#tabbar').addEventListener('click',e=>{const b=e.target.closest('[data-htab]');if(!b)return;ac();const t=b.dataset.htab;
  if(t==='inicio'||t==='jugar'){homeTab(t);if(!RM())$('#h'+t).animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220})}
  else if(t==='tienda')$('#prof').hidden=true;
  else if(t==='retos'){$('#prof').hidden=true;$('#shop').hidden=true}});
{const mo=new MutationObserver(()=>{navSync();if($('#prof').hidden&&$('#shop').hidden&&HTAB==='inicio')hiDraw();if(!$('#nmfix').hidden)nmDraw()});['#prof','#shop','#avsheet','#dia'].forEach(k=>{const e=$(k);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden']})})}
/* saludo, logros, vitrina del día y novedades en el inicio */
function hiDraw(){try{const av=$('#hiav');av.innerHTML=avSVG(myAvF());av.className='hi-av'+auraCls(PF.eq.a)+msCls(PF.eq);
  $('#hihi').textContent=PF.nm?`¡Hola, ${PF.nm}!`:'¡Hola!';const t=$('#hitt');titSet(t,PF.eq.t,PF.eq.t?lgTitle(PF.eq.t):PF.nm?'Toca tu animalito para ver tu perfil':'Te pones nombre al entrar a jugar',1);t.className=PF.eq.t?titCls(PF.eq.t).trim():'';
  $('#hilgn').textContent=`${Object.keys(PF.ach).filter(k=>LGM[k]).length} de ${LOGROS.length}`;
  const S=shopToday(shopDay(),P.uid),o=S.find(x=>x.star)||S.slice().sort((a,b)=>b.it.r-a.it.r)[0];if(o){$('#hivitn').textContent=o.it.n;coinTx($('#hivits'),`${RAR[o.it.r].n} · <i class=coin></i> ${o.p}`)}
  const n=typeof NEWS!=='undefined'&&NEWS[0];$('#hinews').hidden=!n;if(n)coinTx($('#hinewst'),newsList(n)[0]||'');coinDraw()}catch(e){}}
$('#hinews').addEventListener('click',()=>{if(typeof NEWS==='undefined'||!NEWS[0])return;$('#newl').innerHTML=newsList(NEWS[0]).map(x=>`<li>${coinEsc(x)}</li>`).join('');$('#newsh').hidden=false});
/* foquitos de la tarjeta «Crear partida» (se ajustan al tamaño) */
function bulbsFit(){const b=$('#createbtn'),s=b&&$('.bulbs',b),r=s&&s.querySelector('rect');if(!r||!b.offsetWidth)return;s.setAttribute('width',b.offsetWidth);s.setAttribute('height',b.offsetHeight);r.setAttribute('width',Math.max(0,b.offsetWidth-14));r.setAttribute('height',Math.max(0,b.offsetHeight-14))}
addEventListener('resize',()=>later(80,bulbsFit));
/* el código en 4 cuadros grandes */
function codeDraw(){const v=$('#code').value,f=document.activeElement===$('#code');$$('#hjugar .cb i').forEach((x,i)=>{x.textContent=v[i]||'';x.classList.toggle('cur',f&&i===Math.min(v.length,3))})}
['focus','blur'].forEach(k=>$('#code').addEventListener(k,codeDraw));
$('#nmavb').addEventListener('click',()=>{ac();loadSounds();myAvSheet()});
/* escáner del QR: con la cámara si el celular sabe leer códigos; si no, se explica cómo */
const SCAN={on:false,st:null,t:0};
function scanClose(){SCAN.on=false;clearTimeout(SCAN.t);try{SCAN.st.getTracks().forEach(t=>t.stop())}catch(e){}SCAN.st=null;$('#scan').hidden=true}
async function scanOpen(){const BD=window.BarcodeDetector,no=()=>{toast('📷 Abre la cámara de tu celular y apunta al cuadro de la tele: se abre solito. O escribe el código aquí abajo.');later(400,()=>$('#code').focus())};
  if(!BD||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){no();return}
  let det;try{const f=BD.getSupportedFormats?await BD.getSupportedFormats():['qr_code'];if(!f.includes('qr_code'))throw 0;det=new BD({formats:['qr_code']})}catch(e){no();return}
  try{SCAN.st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})}catch(e){toast('No se pudo usar la cámara. Escribe el código aquí abajo.');return}
  const v=$('#scanv');v.srcObject=SCAN.st;$('#scan').hidden=false;$('#scant').textContent='Apunta al cuadro de la tele';try{await v.play()}catch(e){}SCAN.on=true;
  const loop=async()=>{if(!SCAN.on)return;try{const r=await det.detect(v);for(const x of r){const u=String(x.rawValue||''),i=u.indexOf('#j=');if(i>=0&&linkApply(u.slice(i))){scanClose();vib(40);codeDraw();if(PF.nm)$('#joinf').requestSubmit();else $('#pname').focus();return}}if(r.length)$('#scant').textContent='Ese código no es de una partida'}catch(e){}if(SCAN.on)SCAN.t=setTimeout(loop,250)};loop()}
$('#scanb').addEventListener('click',()=>{ac();scanOpen()});$('#scanx').addEventListener('click',scanClose);
if(!$('#v-home').hidden)document.body.dataset.v='home';
navSync();codeDraw();if(HTAB==='inicio')later(0,()=>{hiDraw();bulbsFit()});
window.__resc={nubeAuto,creRes,esIncognito,regalos,get PSY(){return PSY}};
/* ===================== CAJA DE REGALO (dic 2026, lo pidió el dueño) =====================
   Los sets que regala el creador llegan en una caja: se mueve, al tocarla se abre, salen las piezas y su mensaje, y trae
   «🎬 Ver el set» (la vitrina del set, abajo) y «✨ Ponérmelo todo». Si llegan varios, salen uno tras otro. Dibujo
   provisional (CSS); en modo ligero sin animaciones. */
const gbQ=[];let gbOn=false;
/* espera a que no haya aviso de logro ni ronda en juego (ni esté escribiendo en la partida) */
function gbBusy(){const u=$('#unl');if(u&&!u.hidden)return true;if(document.body.dataset.v!=='play')return false;if(P.phase&&P.phase!=='idle')return true;const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))}
function gbNext(){if(gbOn||!gbQ.length)return;if(gbBusy()){later(1200,gbNext);return}gbOn=true;gbShow(gbQ.shift())}
function gbLite(){return document.documentElement.classList.contains('lite')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function gbShow(o){const S=typeof giftSet==='function'&&giftSet(o.k);if(!S){gbOn=false;gbNext();return}const L=S.items.map(giftPiece),lite=gbLite();
  const d=document.createElement('section');d.id='gbox';d.className='gbox'+(lite?' gb-lite':'');d.setAttribute('role','dialog');d.setAttribute('aria-label','Regalo: set '+S.n);
  d.innerHTML=`<div class="gb-bg"></div><div class="gb-in"><p class="gb-t">🎁 ¡Tienes un regalo!</p>
    <button type="button" class="gb-box" aria-label="Abrir el regalo"><i class="gb-glow"></i><i class="gb-body"></i><i class="gb-lid"></i><i class="gb-rib"></i></button><p class="gb-s">Tócalo para abrirlo</p>
    <div class="gb-open" hidden><b class="gb-e">${esc(S.e)}</b><small class="gb-k">El creador te regaló</small><h3>Set «${esc(S.n)}»</h3>
      ${o.m?`<blockquote class="gb-msg"><small>💌 Su mensaje</small>${esc(o.m)}</blockquote>`:''}
      <ul class="gb-list">${L.map((x,i)=>`<li style="--i:${i}"><i>${x.ic}</i><span><small>${esc(x.cat)}</small>${esc(x.n)}</span></li>`).join('')}</ul>
      <div class="gb-btns">${S.vit?'<button type="button" class="big" data-gb="vit">🎬 Ver el set</button>':''}<button type="button" class="big ghost" data-gb="wear">✨ Ponérmelo todo</button><button type="button" class="ghost sm" data-gb="x">Cerrar</button></div></div></div>`;
  document.body.appendChild(d);
  const open=()=>{if(d.classList.contains('op'))return;d.classList.add('op');d.querySelector('.gb-s').hidden=true;
    later(lite?0:700,()=>{if(!d.isConnected)return;d.querySelector('.gb-box').hidden=true;d.querySelector('.gb-t').hidden=true;d.querySelector('.gb-open').hidden=false})};
  d.querySelector('.gb-box').addEventListener('click',open);
  d.addEventListener('click',e=>{const b=e.target.closest('[data-gb]');if(!b)return;const k=b.dataset.gb;
    if(k==='x'){d.remove();gbOn=false;later(300,gbNext)}
    else if(k==='wear'){gbWear(S.items);b.textContent='✅ ¡Ya lo traes puesto!';b.disabled=true}
    else if(k==='vit')vitOpen(S.vit)})}
/* «Ponérmelo todo»: cada pieza en su casilla (los poderes en la suya; el animalito, si viene, también) */
const GBEQ={wr:'w',bu:'bu',fo:'fo',sk:'sk',ac:'ac',ce:'ce',ti:'t',hz:'h',au:'a'};
function gbWear(items){PF.eq=PF.eq&&typeof PF.eq==='object'?PF.eq:{};let av='';
  items.forEach(key=>{if(!PF.own||!PF.own[key])return;const i=key.indexOf(':'),k=key.slice(0,i),id=key.slice(i+1);
    if(GBEQ[k])PF.eq[GBEQ[k]]=id;else if(k==='pw'){const x=PWRM[id];if(x){PF.eq.pw=PF.eq.pw&&typeof PF.eq.pw==='object'?PF.eq.pw:{};PF.eq.pw[x.m]=id}}else if(k==='av')av=id});
  PF.eq=eqClean(PF.eq);pfSave();if(av)try{myAvSet(av)}catch(e){}try{drawMe()}catch(e){}try{meSend()}catch(e){}if(!$('#prof').hidden)profDraw()}
/* ===== VITRINA DEL SET en el celular: la de la tele (j_vit.js) en una ventanita, sin sala ni conexión (vitsolo=1). Con el
   celular derecho se ve acostada (gíralo); ✕ la cierra ===== */
function vitOpen(id){let d=$('#gvit');if(d)d.remove();d=document.createElement('section');d.id='gvit';d.className='gvit';d.setAttribute('role','dialog');d.setAttribute('aria-label','Vitrina del set');
  d.innerHTML=`<iframe title="Vitrina del set" src="juego.html?vit=${encodeURIComponent(id)}&vitsolo=1"></iframe><button type="button" class="gv-x" aria-label="Cerrar la vitrina">✕</button><p class="gv-h">📱↻ Gira tu celular</p>`;
  document.body.appendChild(d);const fit=()=>d.classList.toggle('rot',innerHeight>innerWidth*1.1);fit();addEventListener('resize',fit);
  const onm=e=>{if(e.origin===location.origin&&e.data&&e.data.vit==='close')bye()},bye=()=>{removeEventListener('resize',fit);removeEventListener('message',onm);d.remove()};
  addEventListener('message',onm);d.querySelector('.gv-x').addEventListener('click',bye)}
/* ===================== VOLVER AL INICIO (v92, lo pidió el dueño: «al acabar una partida no hay forma de regresar al Inicio») =====================
   «🏠 Volver al inicio» en el final del celular, en el botón y en el juego en el celular cuando ya terminó la partida (P.over), y
   «🏠 Inicio» al escoger equipo. No se sale de la sala: la conexión sigue y en el inicio sale «Sigues en la sala ABCD» para
   volver (o «Salir de la sala»). Si la pantalla grande empieza otra partida, el celular regresa solo al juego. */
function roomRow(){const r=$('#hiroom');if(!r)return;const on=MODE==='play'&&!!P.code;r.hidden=!on;if(on)$('#hiroomc').textContent=P.code}
function overSync(){const on=!!P.over&&MODE==='play';['#phome','#gvhome'].forEach(k=>{const b=$(k);if(b)b.hidden=!on})}
function goHome(){['#finph','#tut','#prof','#shop','#dia'].forEach(k=>{const e=$(k);if(e)e.hidden=true});show('home');homeTab('inicio');roomRow()}
function goGame(){if(MODE!=='play')return;show('play');drawMe();roomRow()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-home]');if(!b)return;ac();goHome()});
$('#hiroomb').addEventListener('click',()=>{ac();goGame()});
$('#hiroomx').addEventListener('click',()=>{playStop();roomRow();toast('Saliste de la sala.')});
{const ps0=playStop;playStop=function(){P.over=false;const r=ps0.apply(this,arguments);roomRow();overSync();return r}}
{const pg0=playStart;playStart=function(){P.over=false;const r=pg0.apply(this,arguments);try{roomRow();overSync()}catch(e){}return r}}
{const pm0=playMsg;playMsg=function(topic,m){try{if(m&&MODE==='play'){if(m.t==='fin'){P.over=true;overSync()}
    else if(/^(arm|ask|wspin|fl|pres)$/.test(m.t)||(m.t==='chat'&&m.on)){if(P.over){P.over=false;overSync()}if($('#v-play').hidden&&P.found){goGame();toast('🎮 ¡La partida sigue! Te regresé al juego.')}}}}catch(e){}return pm0.apply(this,arguments)}}
window.__bt={H,P,WP,UPD,updCheck,AD,gvDraw,gvQ,cmdFit,meSend,regGive,gbNext,gbWear,vitOpen,hello,PF,LS,pfSave,pfCheck,coinAdd,coinDraw,toast,accPost,own,colCheck,profOpen,shopOpen,profDraw,UNQ,unlNext,psend,myAvF,shopPrev,wrPrev,myAvSet,drawMe,RM,get VOWN(){return VOWN},get VCAT(){return VCAT}};
}
