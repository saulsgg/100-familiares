/* ===================== SALA: la pantalla del juego abre la partida y los celulares son los botones ===================== */
const NH={net:null,code:'',bi:0,P:new Map(),mem:{},av:['ajolote','jaguar'],foul:true,r:0,phase:'idle',presses:[],res:null,first:0,early:null,armAt:0,d:0,lat:0,T:[],dT:0,pingT:0,resAt:0,info:null,
  on:{players(){},status(){},press(){},result(){},late(){},msg(){},hello(){},local(){},wthrow(){},cmdmsg(){}}};
const NHtp=k=>NS+NH.code+'/'+k;
function nhCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
/* qué efectos lleva esta pantalla (dic 2026): sale en el registro de red de la sala (tocar el estado de conexión), así se puede
   ver si una tele va con efectos completos o en modo ligero, y por qué (ver errbox.js y liteWatch en avatars.js) */
function scrMode(){const c=document.documentElement.classList,i=window.__tvInf||{},man=typeof LITE!=='undefined'&&LITE.mode==='on';
  return 'Esta pantalla: '+(i.tv?'tele':'compu o celular')+(i.v?' (Chromium '+i.v+')':'')+' · '+(c.contains('tvlow')?'modo ligero (tele o navegador viejo)':
    c.contains('lite')?'modo ligero'+(man?' (puesto a mano)':' (iba lenta)'):'efectos completos')}
addEventListener('litechange',()=>{if(NH.net)NH.net.note(scrMode())});
function nhOpen(){const code=LSN.get('bt-code',null)||nhCode();NH.code=code;NH.on.status('Buscando el servidor más rápido…','');
  fastestBroker().then(bi=>{NH.net=Net({id:'h'+code,bi,rotate:true,subs:[NHtp('h')],onMsg:nhMsg,
    onUp:b=>{NH.bi=b;LSN.set('bt-code',code);LSN.set('bt-bi',b);NH.on.status('Listos para jugadores','ok');nhUp();NH.on.players()},
    onDown:w=>NH.on.status(w==='fail'?'Buscando servidor…':'Reconectando…','bad')});NH.net.note(scrMode())});
  clearInterval(NH.pingT);NH.pingT=setInterval(nhPing,2000)}
/* aviso guardado en el servidor: "aquí hay pantalla grande" */
function nhUp(){if(NH.net)NH.net.pub(NHtp('up'),{t:'up',at:Date.now()},1,true);nhState()}
/* el QR lleva a la app de botones (index), con el código y el servidor */
/* clave secreta de la sala: solo viaja dentro del QR/enlace (nunca por el servidor); sirve para cifrar la foto de los ganadores */
/* la llave de la pantalla (va en el QR): desde dic 2026 en «bt-hkey». Antes iba en «bt-key», que el celular también usa (ahí
   guarda {code,k} de la pantalla a la que se unió): si los dos se abrían en el mismo navegador, uno le borraba la llave al
   otro. Se pasa la de antes si era de la pantalla; en la vitrina sola (vitsolo, la que abre el celular) no se guarda nada. */
const NHKEY=(()=>{const ok=k=>typeof k==='string'&&/^[a-z0-9]{12,24}$/.test(k),solo=/[?&]vitsolo=1/.test(location.search);let k=LSN.get('bt-hkey',null);if(ok(k))return k;
  k=LSN.get('bt-key',null);if(!ok(k)){const a=new Uint8Array(12);crypto.getRandomValues(a);k=[...a].map(x=>(x%36).toString(36)).join('')}if(!solo)LSN.set('bt-hkey',k);return k})();
const nhURL=()=>location.origin+location.pathname.replace(/[^/]*$/,'')+'#j='+NH.code+'-'+NH.bi+'-'+NHKEY;
const nhPlayers=()=>[...NH.P.values()];
const nhCount=t=>nhPlayers().filter(p=>p.team===t).length;
const nhReady=()=>!!NH.net&&NH.net.up&&nhPlayers().some(p=>p.team>=0&&!p.local);
function nhTo(p,m,q){if(p.local){NH.on.local(m);return}if(p.dc&&dcOpen(p.dc)){try{p.dc.send(JSON.stringify(m));return}catch(e){}}if(NH.net)NH.net.pub(NHtp('p/'+p.uid),m,q||0)}
function nhBcast(m,q){NH.P.forEach(p=>nhTo(p,m,q))}
function nhStateMsg(p){return{t:'state',names:NAMES,av:NH.av,foul:NH.foul,counts:[nhCount(0),nhCount(1)],team:p.team,info:NH.info}}
function nhState(){NH.P.forEach(p=>nhTo(p,nhStateMsg(p)))}
function nhInfo(text,sub){NH.info={text,sub:sub||''};nhBcast({t:'info',...NH.info})}
function nhDrop(p){try{p.pc&&p.pc.close()}catch(e){}p.pc=null;p.dc=null}
async function nhRTC(p,m){if(!RTC_OK||typeof m.sdp!=='string')return;nhDrop(p);const pc=new RTCPeerConnection({iceServers:ICE});p.pc=pc;
  p.rtcC=rtcTypes(m.sdp);
  pc.ondatachannel=e=>{const dc=e.channel;dc.onopen=()=>{if(p.pc!==pc)return;p.dc=dc;p.rtts=[];p.ping=null;NH.on.players();later(800,async()=>{p.kind=await pathType(pc);NH.on.players();if(NH.net&&p.kind)NH.net.note(`${p.name}: ${KIND[p.kind]||'directo'}`)})};
    dc.onclose=()=>{if(p.dc===dc){p.dc=null;p.rtts=[];NH.on.players()}};
    dc.onmessage=ev=>{let x;try{x=JSON.parse(ev.data)}catch(er){return}if(x&&typeof x==='object'){x.u=p.uid;nhMsg('dc',x)}}};
  try{await pc.setRemoteDescription({type:'offer',sdp:m.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc,2500);
    if(p.pc===pc&&NH.net)NH.net.pub(NHtp('p/'+p.uid),{t:'rtc-answer',sdp:pc.localDescription.sdp},1)}catch(e){nhDrop(p)}}
function nhMsg(topic,m){const uid=String(m.u||'').slice(0,40);if(!uid)return;
  if(m.t==='hello'){const old=NH.P.get(uid),tm=old?old.team:NH.mem[uid]!=null?NH.mem[uid]:(m.team===0||m.team===1?m.team:-1);
    const p={uid,name:String(m.name||'Jugador').slice(0,14),team:tm,spec:tm<0&&!!m.spec,av:AVM[m.av]?String(m.av):old?old.av:null,eq:eqClean(m.eq||(old&&old.eq)),md:mdcClean(m.md)||(old?old.md:null),dp:dpClean(m.dp)||(old?old.dp:null),x:m.x&&typeof m.x==='object'&&!Array.isArray(m.x)?m.x:(old?old.x:null),seen:Array.isArray(m.seen)?new Set(m.seen.filter(x=>typeof x==='string').slice(-500)):old?old.seen:null,ping:old?old.ping:null,rtts:old?old.rtts:[],last:performance.now(),pc:old?old.pc:null,dc:old?old.dc:null,kind:old?old.kind:''};
    NH.P.set(uid,p);NH.mem[uid]=tm;nhTo(p,nhStateMsg(p),1);NH.on.players(!old);if(NH.res&&NH.phase==='res')nhTo(p,{t:'res',r:NH.r,...NH.res});NH.on.hello(p);return}
  const pl=NH.P.get(uid);if(!pl){nhTo({uid},{t:'who'});return}
  pl.last=performance.now();
  if(m.t==='team'&&(m.team===0||m.team===1||m.team===-1)){pl.team=m.team;pl.spec=m.team===-1&&!!m.spec;NH.mem[uid]=m.team;NH.on.players();nhState();return}
  if(m.t==='pong'){const v=performance.now()-(+m.ts||0);if(v>=0&&v<20000){pl.rtts=(pl.rtts||[]).concat(v).slice(-6);pl.ping=Math.round(Math.min(...pl.rtts));
    /* diferencia entre el reloj del celular y el de esta pantalla (con la medida de menos retraso) */
    if(typeof m.pt==='number'&&isFinite(m.pt)){pl.offs=(pl.offs||[]).concat([[v,(+m.ts)+v/2-m.pt]]).slice(-8);let b=pl.offs[0];pl.offs.forEach(o=>{if(o[0]<b[0])b=o});pl.off=b[1];
      /* el celular necesita saber la diferencia para ir al mismo paso que esta pantalla */
      if(pl.offSent==null||Math.abs(pl.offSent-pl.off)>2){pl.offSent=pl.off;nhTo(pl,{t:'off',off:Math.round(pl.off*10)/10},1)}}}NH.on.players();return}
  if(m.t==='me'){if(AVM[m.av])pl.av=String(m.av);if(typeof m.n==='string'){const v=nmCheck(m.n);if(!v[0])pl.name=v[1]}if(m.eq)pl.eq=eqClean(m.eq);if(m.md)pl.md=mdcClean(m.md)||pl.md;if(m.dp)pl.dp=dpClean(m.dp)||pl.dp;if(m.x&&typeof m.x==='object'&&!Array.isArray(m.x))pl.x=m.x;NH.on.players();return}
  if(m.t==='x'){if(NH.on.x)NH.on.x(pl,m);return}
  if(m.t==='bye'){nhDrop(pl);NH.P.delete(uid);NH.on.players();nhState();return}
  if(m.t==='rtc-offer'){nhRTC(pl,m);return}
  /* v91: el celular no logró la conexión directa: queda en el registro de red qué caminos encontró cada lado */
  if(m.t==='vlog'){if(NH.net){const k=String(m.k||'');NH.net.note(`${pl.name}: ${k==='pad'?'su botón se quedó esperando y se acomodó solo':'el juego en vivo de su celular se recargó solo'+(k==='frozen'?' (se había congelado)':k==='err'?' (falló: '+String(m.m||'').slice(0,80)+')':k==='noload'?' (no cargaba)':'')}`)}return}
  if(m.t==='rtc-fail'){if(NH.net)NH.net.note(`${pl.name}: sin conexión directa, va por servidor (celular: ${String(m.c||'?').slice(0,40)}; esta pantalla: ${String(pl.pc&&pl.pc.localDescription?rtcTypes(pl.pc.localDescription.sdp):'?')}${m.s?'; '+String(m.s).slice(0,12):''})`);return}
  if(m.t==='typing'||m.t==='answer'){NH.on.msg(pl,m);return}
  if(m.t==='wthrow'){NH.on.wthrow(pl,m);return}
  if(m.t==='wphoto'){if(topic==='dc'&&NH.on.wphoto){const r=NH.on.wphoto(pl,m);nhTo(pl,r==='ok'?{t:'wphok'}:{t:'wphno',r},1)}return}
  if(m.t==='wph'){if(NH.on.wph)NH.on.wph(pl,m);return}
  if(m.t==='phk'||m.t==='arbv'||m.t==='encr'||m.t==='skipv'){if(NH.on[m.t])NH.on[m.t](pl,m);return}
  if(m.t==='flme'||m.t==='fla'||m.t==='flp'||m.t==='fld'){if(NH.on.fl)NH.on.fl(pl,m);return}
  if(m.t==='react'){if(NH.on.react)NH.on.react(pl,m);return}
  if(m.t==='cmd'||m.t==='say'||m.t==='chatok'||m.t==='chtyp'||m.t==='claim'){NH.on.cmdmsg(pl,m);return}
  if(m.t==='adm'||m.t==='adm-hi'){if(NH.on.adm)NH.on.adm(pl,m);return}
  if(m.t==='early')nhEarly(pl,m);else if(m.t==='press')nhPress(pl,m)}
function nhPing(){if(!NH.net||!NH.net.up)return;const now=performance.now();let gone=false;
  NH.P.forEach((p,k)=>{if(!p.local&&now-(p.last||now)>9000){nhDrop(p);NH.P.delete(k);gone=true}});if(gone){NH.on.players();nhState()}
  nhBcast({t:'ping',ts:now});
  const best=nhPlayers().filter(p=>p.rtts&&p.rtts.length).map(p=>Math.min(...p.rtts)).sort((a,b)=>a-b);/* la tele espera al celular más lento: así nadie ve el ¡YA! en la tele antes que en su propio celular */
  NH.lat=best.length?Math.min(300,best[best.length-1]/2):0;
  if(NH.phase==='idle'&&Math.random()<.2)nhUp()}
function nhClear(){NH.T.forEach(clearTimeout);NH.T=[];clearTimeout(NH.dT)}
/* ¡YA! en los celulares: regresa el retraso a usar en la tele para que vaya pareja */
/* el ¡YA! sale al mismo tiempo en esta pantalla y en todos los celulares: cada uno lo pone a la hora de su propio reloj */
const NH_LEAD=150;
function nhArm(lights,d){nhClear();NH.r++;NH.phase='arm';NH.presses=[];NH.res=null;NH.first=0;NH.early=null;NH.armAt=performance.now();NH.d=d;
  let slow=0;const ya=NH.armAt+d+NH_LEAD;
  NH.P.forEach(p=>{if(p.local)return;const m={t:'arm',r:NH.r,lights,d,foul:NH.foul};if(NH.only&&!NH.only.has(p.uid))m.watch=NH.onlyTxt||'';if(p.off!=null)m.at=ya-p.off;else slow=Math.max(slow,nhRtt(p)/2);nhTo(p,m,1)});
  NH.lead=Math.round(Math.max(NH_LEAD,Math.min(300,slow)));return NH.lead}
function nhGo(){if(NH.phase!=='arm')return;NH.phase='go';NH.T.push(later(7000,()=>{if(NH.phase==='go')nhFinish('none')}))}
function nhCancel(){if(NH.phase==='arm'||NH.phase==='go')nhBcast({t:'cancel'},1);nhClear();NH.phase='idle'}
function nhEarly(pl,m){if(NH.only&&!NH.only.has(pl.uid))return;if(m.r!==NH.r||!NH.foul||pl.team<0||(NH.phase!=='arm'&&NH.phase!=='go'))return;NH.early={uid:pl.uid,name:pl.name,team:pl.team,before:Math.max(0,Math.min(15000,+m.before||0))};nhFinish('foul')}
const nhSorted=()=>NH.presses.slice().sort((a,b)=>a.rt-b.rt);
/* esperar solo a los que pueden tocar (en cara a cara, nada más los dos) */
const nhRtt=p=>{if(p.local)return 2*NH.lat+20;const r=(p.rtts||[]).slice().sort((a,b)=>a-b);return r.length?r[Math.floor(r.length/2)]:800};
function nhPress(pl,m){const rt=+m.rt;if(NH.only&&!NH.only.has(pl.uid))return;if(m.r!==NH.r||pl.team<0||!(rt>=0&&rt<15000)||NH.presses.some(p=>p.uid===pl.uid))return;
  NH.presses.push({uid:pl.uid,name:pl.name,team:pl.team,av:pl.av||null,hz:pl.eq?pl.eq.h:'',au:pl.eq?pl.eq.a:-1,ce:pl.eq?pl.eq.ce:'',rt:Math.round(rt)});NH.on.press(pl);
  if(NH.phase==='arm'||NH.phase==='go'){if(!NH.first)NH.first=performance.now();nhDecideSoon()}
  else if(NH.phase==='res'&&NH.res&&NH.res.kind==='ok'&&performance.now()-NH.resAt<2200){NH.res.list=nhSorted();const b=NH.res.list[0],chg=b.team!==NH.res.win;if(chg)NH.res.win=b.team;nhBcast({t:'res',r:NH.r,...NH.res},1);NH.on.late(NH.res,chg)}}
/* se decide en cuanto ya no puede llegar un toque más rápido que el mejor */
function nhDecideSoon(){clearTimeout(NH.dT);const best=Math.min(...NH.presses.map(p=>p.rt)),now=performance.now();
  const wait=nhPlayers().filter(p=>p.team>=0&&(!NH.only||NH.only.has(p.uid))&&!NH.presses.some(x=>x.uid===p.uid)).map(p=>NH.armAt+NH.d+(NH.lead||0)+best+nhRtt(p)*.8+80);
  const at=Math.min(NH.first+1200,Math.max(now+30,...wait));NH.dT=later(Math.max(0,at-now),()=>nhFinish('ok'))}
function nhFinish(kind){if(NH.phase==='res'||NH.phase==='idle')return;nhClear();NH.phase='res';NH.resAt=performance.now();
  if(kind==='foul'){const f=NH.early;NH.res={kind:'foul',win:1-f.team,foul:f,list:[]}}
  else{const L=nhSorted();NH.res=L.length?{kind:'ok',win:L[0].team,list:L}:{kind:'none',win:-1,list:[]}}
  if(NH.res.kind==='ok'){const rec=LSN.get('bt-rec',null),b=NH.res.list[0];if(!rec||b.rt<rec.rt){NH.res.rec={rt:b.rt,name:b.name,nuevo:true};LSN.set('bt-rec',{rt:b.rt,name:b.name})}else NH.res.rec={rt:rec.rt,name:rec.name,nuevo:false}}
  nhBcast({t:'res',r:NH.r,...NH.res},1);NH.on.result(NH.res)}
function nhSetAv(av){NH.av=av.slice();nhState()}
function nhSetFoul(f){NH.foul=!!f;nhState()}
