/* núcleo de conexión compartido con la app de botones */
const LSN={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
/* servidores públicos de mensajes; si uno falla, se usa el siguiente */
const BROKERS=LOCAL?(CFLOCAL?['cf:ws://127.0.0.1:8787/mq']:['ws://127.0.0.1:8883/mqtt']):(CFURL?['cf:'+CFURL]:[]).concat(['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt']);
const NS='fam100dijeron/v1/';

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
  later(5500,()=>fin(LSN.get('bt-bi',0)))})}

