/* ===================== COMODINES: 💡 pista · 🤫 silencio · 💬 junta de equipo (cada equipo, 1 vez por partida) ===================== */
const CMDS=[{k:'p',i:'💡',n:'Pista'},{k:'s',i:'🤫',n:'Silencio'},{k:'c',i:'💬',n:'Junta'}],CHAT_S=30,SIL_WAIT=350;
if(!Array.isArray(G.cmd)||G.cmd.length!==2)G.cmd=[{},{}];
let CEV=null,CEVN=0;
const ansTeam=()=>!R?-1:R.phase==='steal'?1-R.ctl:R.phase==='play'?R.ctl:-1;
/* la hora de esta pantalla en la que pasó algo en un celular (con su reloj sincronizado) */
/* hora del celular → hora de esta pantalla; no puede ser más vieja de lo que tarda la red (para que nadie haga trampa) */
function hostT(pl,pt){const now=performance.now();if(!(pl&&!pl.local&&pl.off!=null&&typeof pt==='number'&&isFinite(pt)))return now;return Math.min(now,Math.max(now-nhRtt(pl)-250,pt+pl.off))}
const SKIPW=new Set('el la los las un una unos unas de del al a y en con su sus'.split(' '));
function firstHidden(){if(!R)return -1;for(let i=0;i<R.n;i++)if(!R.rev[i]&&!(R.hints&&R.hints[i]))return i;return -1}
function hintLetter(i){const w=R.q.a[i][0].split(/\s+/).filter(Boolean),m=w.find(x=>!SKIPW.has(x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')))||w[0]||'?';return m.charAt(0).toUpperCase()}
/* ¿se puede usar? '' = sí; si no, el motivo */
function cmdWhy(t,k){if(t!==0&&t!==1)return 'Primero escoge equipo';if(G.cmd[t][k])return 'Ya lo usaron en esta partida';
  if(!R||(R.phase!=='play'&&R.phase!=='steal'))return 'Solo se usa cuando un equipo está contestando';if(R.chat)return 'Esperen a que termine la junta';if(R.silP)return 'Hay un silencio en camino';
  const at=ansTeam();
  if(k==='p'){if(t!==at)return 'La pista es para el equipo que está contestando';return firstHidden()<0?'Ya no quedan respuestas tapadas':''}
  if(k==='s'){if(t===at)return 'El silencio se usa contra el otro equipo';if(!ASK||!ASK.open)return 'Ahorita nadie está escribiendo';if(!ASK.writer)return 'Todavía nadie empezó a escribir';
    return teamPhones(at).some(p=>p.uid!==ASK.writer)?'':'Solo sirve si el otro equipo tiene 2 o más jugadores'}
  if(k==='c'){if(t!==at)return 'La junta es para el equipo que está contestando';if(teamPhones(t).length<2)return 'Necesitan 2 o más jugadores con celular';return ASK&&ASK.open?'':'Úsenla mientras les toca escribir'}
  return 'Comodín desconocido'}
function cmdState(){return{u:[0,1].map(t=>CMDS.map(c=>G.cmd[t][c.k]?1:0)),can:[0,1].map(t=>CMDS.map(c=>cmdWhy(t,c.k)?0:1))}}
/* tarjetas debajo de cada equipo */
function drawCmds(){const st=cmdState();$$('.l2-cmds').forEach(box=>{const t=+box.dataset.t;
  box.innerHTML=CMDS.map((c,j)=>ctkHTML(c.k,{used:st.u[t][j],can:st.can[t][j],tag:'button',attrs:`type="button" data-t="${t}" data-k="${c.k}" aria-label="Comodín ${c.n} de ${esc(NAMES[t])}${st.u[t][j]?' (usado)':''}"`})).join('')})}
let CMDK='';setInterval(()=>{const k=JSON.stringify(cmdState());if(k!==CMDK){CMDK=k;drawCmds()}},300);
function cmdEvent(t,k,name,extra){CEV={id:++CEVN,t,k,name:name||'',extra:extra||''};const c=CMDS.find(x=>x.k===k);sfr('cmd',.9);
  const card=$(`.l2-cmds[data-t="${t}"] [data-k="${k}"]`);if(card&&!RM())card.animate([{transform:'scale(1)'},{transform:'scale(1.35) rotate(-8deg)',offset:.4},{transform:'scale(1)'}],{duration:600,easing:'cubic-bezier(.3,1.5,.5,1)'});
  const big=k==='p'?'💡 ¡PISTA!':k==='s'?'🤫 ¡SILENCIO!':'💬 ¡JUNTA DE EQUIPO!';
  const sub=k==='p'?`${losN(t,1)} usaron su pista: ${extra}`:k==='s'?`${losN(t,1)} silenciaron a ${extra}`:`${losN(t,1)} se ponen de acuerdo ${CHAT_S} segundos`;
  cinta(big,sub,k==='s'?'c-pink':t?'c-gold':'c-teal')}
/* usar un comodín (desde un celular o tocando la tarjeta en esta pantalla) */
function useCmd(t,k,pl,pt){const why=cmdWhy(t,k);const tell=(m)=>{if(pl&&!pl.local)nhTo(pl,m,1)};
  if(why){if(pl&&!pl.local)tell({t:'cmdno',k,why});else toast(why);return}
  const who=pl?pl.name:'';
  if(k==='p'){G.cmd[t][k]=1;saveG();const i=firstHidden(),L=hintLetter(i);R.hints=R.hints||{};R.hints[i]=L;hintOn(i,L);cmdEvent(t,k,who,`una respuesta empieza con “${L}”`);
    if(ASK)ASK.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'hint',a:ASK.id,text:`💡 Una respuesta empieza con “${L}”`},1)});tell({t:'cmdok',k});return}
  if(k==='s'){/* se espera un instante por si la respuesta ya venía en camino: si contestaron antes, el silencio no cuenta */
    R.silP={t,pl,at:hostT(pl,pt),a:ASK.id,target:ASK.writer};later(SIL_WAIT,()=>silApply(R&&R.silP));tell({t:'cmdwait',k});return}
  if(k==='c'){G.cmd[t][k]=1;saveG();chatStart(t,who);tell({t:'cmdok',k});return}}
/* silencio: a quien estaba escribiendo se le cierra el recuadro y sigue su compañero */
function silApply(S){if(!S||!R||R.silP!==S)return;R.silP=null;
  if(!ASK||ASK.id!==S.a||!ASK.open){if(S.pl&&!S.pl.local)nhTo(S.pl,{t:'cmdno',k:'s',why:'Muy tarde: ya habían contestado. Tu silencio no se gastó.'},1);else toast('Muy tarde: ya habían contestado. El silencio no se gastó.');return}
  G.cmd[S.t].s=1;saveG();const A=ASK,tp=NH.P.get(S.target),name=tp?tp.name:'quien contestaba';ASK=null;
  A.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'close',a:A.id,why:u===S.target?'🤫 ¡Te silenciaron! Le toca a otro de tu equipo':`🤫 Silenciaron a ${name}`},1)});
  ckPause();ckReset();hideSay();R.silenced=S.target;if(R.phase==='steal')R.thief=null;else R.ai++;
  cmdEvent(S.t,'s',S.pl?S.pl.name:'',name);if(S.pl&&!S.pl.local)nhTo(S.pl,{t:'cmdok',k:'s'},1);
  T(2700,()=>{turnStart();R&&(R.silenced=null)})}
/* una respuesta que llega mientras hay un silencio en camino: cuenta solo si se mandó antes */
function silCheck(pl,m){const S=R&&R.silP;if(!S||!ASK||ASK.id!==S.a)return true;const at=hostT(pl,m.pt);
  if(at<=S.at){R.silP=null;if(S.pl&&!S.pl.local)nhTo(S.pl,{t:'cmdno',k:'s',why:'Muy tarde: ya habían contestado. Tu silencio no se gastó.'},1);return true}
  return false}
/* pista en la ficha */
function hintTxt(){const h=R&&R.hints&&Object.values(R.hints)[0];return h?`💡 Una respuesta empieza con “${h}”`:''}
function hintOn(i,L){const tl=$(`#board .tile[data-i="${i}"]`);if(!tl||$('.l2-hint',tl))return;const h=document.createElement('span');h.className='l2-hint';h.textContent=L+'…';$('.front',tl).appendChild(h);
  stage('aim',{el:tl});later(1400,stIdle);if(!RM())h.animate([{transform:'translateY(-50%) scale(.3)',opacity:0},{transform:'translateY(-50%) scale(1.25)',opacity:1,offset:.6},{transform:'translateY(-50%) scale(1)',opacity:1}],{duration:500,delay:250,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'});later(250,()=>pop(tl,'💡 ¡Pista!','l2-gd'))}
/* junta de equipo: el reloj se pausa, chat solo para ese equipo, luego sigue donde se quedó */
function ckResume(){if(CK.run||CK.left<=0)return;CK.run=true;$('#clk').classList.remove('paused');ckDraw('run');
  CK.nx=performance.now()+1000;CK.id=setInterval(()=>{CK.nx=performance.now()+1000;CK.left--;hand(CK.tot-CK.left);
    if(CK.left>0){if(CK.left<=5){last5(CK.left);if(!RM())$('#hotv').animate([{opacity:0},{opacity:.3+(5-CK.left)*.17},{opacity:0}],{duration:850,easing:'ease-out'})}else sfr(CK.left%2?'tic':'tac',.55)}
    else{ckTimeout();return}ckDraw('run',true)},1000)}
function teamTo(t,m){NH.P.forEach(p=>{if(p.team===t&&!p.local)nhTo(p,m,1)})}
function chatStart(t,who){const id=Date.now();R.chat={t,id,end:performance.now()+CHAT_S*1000,msgs:[],typ:{}};ckPause();$('#clk').classList.add('paused');
  if(ASK)ASK.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'askpause',a:ASK.id},1)});
  teamTo(t,{t:'chat',on:1,id,sec:CHAT_S,who,kind:'junta',all:CFG.ans==='equipo'});nhInfo(`💬 ${losN(t,1)} están en junta`,'El reloj está en pausa');
  cmdEvent(t,'c',who);jchatShow();R.chatT=setInterval(()=>{if(!R||!R.chat||R.chat.id!==id)return;const lf=Math.max(0,(R.chat.end-performance.now())/1000);ringSet($('#jchr'),lf,CHAT_S);talkAvs($('#jchav'),talkPs(R.chat.t),talkTy(R.chat),null);if(lf<=0)chatEnd(true)},250)}
function chatEnd(resume){if(!R||!R.chat)return;const C=R.chat;R.chat=null;clearInterval(R.chatT);teamTo(C.t,{t:'chat',on:0,id:C.id});$('#jchat').hidden=true;$('#clk').classList.remove('paused');
  if(resume&&ASK&&ASK.open){ckResume();const end=CK.nx+(CK.left-1)*1000;ASK.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'askresume',a:ASK.id,sec:CK.left,end},1)});toast('Se acabó la junta: ¡sigue el reloj!');nhInfo(`Contesta${ASK.uids.length>1?'n '+losN(ASK.t):' '+ASK.name}`,scoreLine())}}
function chatMsg(pl,text){if(!R||!R.chat||pl.team!==R.chat.t)return;text=String(text||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,80);if(!text)return;
  const m={t:'chatm',id:R.chat.id,from:pl.name,uid:pl.uid,av:pAv(pl),au:pAu(pl),bu:pl.eq?pl.eq.bu:'',text};R.chat.msgs.push(m);delete R.chat.typ[pl.uid];teamTo(R.chat.t,m);jchatDraw()}
/* en esta pantalla: si quien juega aquí es de ese equipo, ve y escribe en la junta; si no, solo ve que están platicando */
function jchatShow(){const C=R.chat,me=NH.P.get('me'),mine=me&&me.team===C.t;$('#jchat').hidden=false;$('#jchat').style.setProperty('--tc',TCOL[C.t]);
  $('#jchn').textContent=`💬 Junta de ${losN(C.t)}`;$('#jchf').hidden=!mine;$('#jchm').hidden=!mine;$('#jchx').hidden=mine;jchatDraw()}
function jchatDraw(){if(!R||!R.chat)return;$('#jchm').innerHTML=R.chat.msgs.map(m=>`<p class="${m.uid==='me'?'me':''}"><b>${esc(m.from)}:</b> ${esc(m.text)}</p>`).join('');const b=$('#jchm');b.scrollTop=b.scrollHeight}
$('#jchf').addEventListener('submit',e=>{e.preventDefault();const me=NH.P.get('me'),i=$('#jchi');if(me&&i.value.trim()){chatMsg(me,i.value);i.value=''}});
$('#jchok').addEventListener('click',()=>chatEnd(true));
/* mensajes de los celulares */
NH.on.cmdmsg=(pl,m)=>{if(m.t==='cmd'){useCmd(pl.team,String(m.k),pl,m.pt);return}if(!R)return;
  const J=R.chat&&pl.team===R.chat.t?R.chat:null,Hd=R.hud&&pl.team===R.hud.t?R.hud:null;
  if(m.t==='say'){if(J)chatMsg(pl,m.text);else if(Hd)hudMsg(pl,m.text)}
  else if(m.t==='chtyp'){const C=J||Hd;if(C){C.typ[pl.uid]=performance.now();NH.P.forEach(p=>{if(p.team===C.t&&!p.local&&p.uid!==pl.uid)nhTo(p,{t:'chtyp',id:C.id,uid:pl.uid,name:pl.name})})}}
  else if(m.t==='claim'){if(Hd)hudClaim(pl)}
  else if(m.t==='chatok'){if(J)chatEnd(true);else if(Hd&&R.hudGo)R.hudGo()}};
/* tarjetas: quien dirige puede usarlas por un equipo */
$$('.l2-cmds').forEach(b=>b.addEventListener('click',e=>{const c=e.target.closest('.ctk');if(!c)return;ac();loadSounds();useCmd(+c.dataset.t,c.dataset.k,null)}));
drawCmds();

/* ===================== JUNTA PARA ROBAR: a las 2 ✕, el otro equipo se pone de acuerdo en sus celulares (como en el programa) =====================
   · el equipo que contesta sigue jugando; en la pantalla solo se ve que están platicando (nunca los mensajes)
   · si llega la 3.ª ✕, el robo espera a que la junta lleve al menos 15 s
   · "✋ Yo la digo": quien lo toca es el que escribe la respuesta del robo */
const HUD_MIN=15;
function talkPs(t){return teamPhones(t).map(p=>({u:p.uid,av:pAv(p),n:p.name,a:pAu(p)}))}
function talkTy(C){const now=performance.now();return Object.keys(C.typ||{}).filter(u=>now-C.typ[u]<2600)}
function hudStart(){if(!R||R.phase!=='play'||R.hud)return false;const t=1-R.ctl;if(teamPhones(t).length<2)return false;
  const id=Date.now();R.hud={t,id,start:performance.now(),msgs:[],typ:{},claim:null,end:0,tot:0};
  teamTo(t,{t:'chat',on:1,id,kind:'robo',sec:0,other:losN(R.ctl),all:CFG.ans==='equipo'});
  hudSys('🕵️ Estos mensajes solo los ven ustedes: en la pantalla grande no salen.');hudTick();return true}
function hudSys(text){const H=R&&R.hud;if(!H)return;const m={t:'chatm',id:H.id,sys:1,text};H.msgs.push(m);teamTo(H.t,m)}
function hudMsg(pl,text){const H=R.hud;text=String(text||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,80);if(!text)return;
  const m={t:'chatm',id:H.id,from:pl.name,uid:pl.uid,av:pAv(pl),au:pAu(pl),bu:pl.eq?pl.eq.bu:'',text};H.msgs.push(m);delete H.typ[pl.uid];teamTo(H.t,m);
  const b=$('#jhud');if(b&&!b.hidden&&!RM())b.animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:260})}
function hudClaim(pl){const H=R.hud;if(CFG.ans==='equipo'||H.claim===pl.uid)return;H.claim=pl.uid;R.thief=pl.uid;teamTo(H.t,{t:'chclaim',id:H.id,uid:pl.uid,name:pl.name});hudSys(`✋ ${pl.name} la va a decir`)}
function hudEnd(why){const H=R&&R.hud;if(!H)return;R.hud=null;R.hudGo=null;teamTo(H.t,{t:'chat',on:0,id:H.id,kind:'robo',why:why||''});hudPanel(null)}
function hudState(int){const H=R&&R.hud;if(!H)return null;const now=performance.now(),left=H.end?Math.max(0,(H.end-now)/1000):null;
  return{t:H.t,id:H.id,title:H.end?`🕵️ ${losN(H.t,1)} deciden quién roba`:`🕵️ ${losN(H.t,1)} se ponen de acuerdo`,left:left==null?null:int?Math.ceil(left):left,tot:H.tot||HUD_MIN,n:H.msgs.filter(m=>!m.sys).length,ps:talkPs(H.t),ty:talkTy(H),cl:H.claim}}
function hudTick(){hudPanel(hudState(false))}
setInterval(()=>{if(R&&R.hud)hudTick();else hudPanel(null)},250);
/* la 3.ª ✕: ¿cuánto falta para que la junta cumpla sus 15 s? */
function hudStealWait(){const H=R&&R.hud;if(!H)return 2600;const w=Math.max(2600,HUD_MIN*1000-(performance.now()-H.start));
  if(w>2900){H.end=performance.now()+w;H.tot=w/1000;teamTo(H.t,{t:'chatclk',id:H.id,end:H.end,sec:w/1000});hudSys('¡Les toca robar! Tienen unos segundos más para decidir.')}else hudSys('¡Les toca robar!');
  return w}
/* si un jugador se reconecta a media junta, que la vea con todo lo que ya se dijo */
{const _h=NH.on.hello;NH.on.hello=p=>{_h&&_h(p);if(!R)return;
  const C=R.chat&&p.team===R.chat.t?R.chat:R.hud&&p.team===R.hud.t?R.hud:null;if(!C||p.local)return;
  const robo=C===R.hud,left=robo?(C.end?Math.max(0,C.end-performance.now())/1000:0):Math.max(0,C.end-performance.now())/1000;
  later(400,()=>{nhTo(p,{t:'chat',on:1,id:C.id,kind:robo?'robo':'junta',sec:left,end:robo&&C.end?C.end:null,other:robo?losN(R.ctl):'',all:CFG.ans==='equipo',again:1},1);C.msgs.slice(-25).forEach(m=>nhTo(p,m,1));if(robo&&C.claim){const cp=NH.P.get(C.claim);nhTo(p,{t:'chclaim',id:C.id,uid:C.claim,name:cp?cp.name:''},1)}})}}

/* ===================== REACCIONES: cada quien manda emojis desde su celular (sin texto) ===================== */
const RXL={};
NH.on.react=(pl,m)=>{const i=m.e|0;if(!(i>=0&&i<REACT.length))return;const now=performance.now(),L=RXL[pl.uid]=(RXL[pl.uid]||[]).filter(t=>now-t<3000);if(L.length>=4)return;L.push(now);
  const e={t:'ev',k:'react',e:i,av:pAv(pl),tm:pl.team,at:now,bu:(pl.eq&&pl.eq.bu)||undefined};reactFx(e);NH.P.forEach(p=>{if(!p.local&&p.uid!==pl.uid)nhTo(p,e)});
  /* combo: 3 o más distintos con el mismo emoji en 2.5 s (una vez cada 6 s por emoji) */
  const C=RXCB[i]=(RXCB[i]||{L:[],t:-1e9});C.L=C.L.filter(x=>now-x.t<2500&&x.u!==pl.uid);C.L.push({u:pl.uid,t:now});
  if(C.L.length>=3&&now-C.t>6000){C.t=now;const n=C.L.length,c={t:'ev',k:'react',e:i,cb:n,at:now};C.L=[];later(250,()=>{reactFx(c);NH.P.forEach(p=>{if(!p.local)nhTo(p,c)})})}};
const RXCB={};

/* foto de los ganadores: llega solo por conexión directa y se queda en la memoria (no se guarda) */
NH.on.wphoto=(pl,m)=>{const img=String(m.img||'');if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img)||img.length>450000)return 'mal';if(!R||R.phase!=='end'||!R.fin)return 'fin';
  /* v92: si está corriendo el final nuevo, sale en su esquina (finPicStage); si no, en el cierre. En los dos se queda para el cierre. */
  FINPICF=R.fin;const box=$('#finpic');$('#finpicimg').src=img;$('#finpicby').textContent=`📸 Foto de ${pl.name}`;box.hidden=false;try{finPicSync()}catch(e){}
  let inSh=false;try{inSh=finPicStage(img,pl.name);if(!inSh&&$('#fin').hidden){finShow(R.fin);inSh=finPicStage(img,pl.name)}}catch(e){if($('#fin').hidden)finShow(R.fin)}
  if(!inSh){if(!RM())box.animate([{opacity:0,transform:'rotate(-14deg) scale(.4)'},{opacity:1,transform:'rotate(-4deg) scale(1.06)',offset:.7},{opacity:1,transform:'rotate(-2deg) scale(1)'}],{duration:700,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'forwards'});sparks(box,30,true)}
  sfr('pts',.7);wphOut(pl,img).catch(()=>{});return 'ok'};

/* foto por el servidor cuando no hay conexión directa: llega en pedazos y cifrada con la clave del QR (el servidor no la puede ver) */
const WPH={};
async function wphKey(){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('100f-foto:'+NHKEY));return crypto.subtle.importKey('raw',h,'AES-GCM',false,['decrypt'])}
/* clave propia con cada celular (ECDH): así la foto viaja cifrada aunque hayan entrado escribiendo el código */
let PHK=null,PHKPUB='';(async()=>{try{PHK=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);PHKPUB=nubeB64(new Uint8Array(await crypto.subtle.exportKey('raw',PHK.publicKey)))}catch(e){}})();
NH.on.phk=async(pl,m)=>{try{if(!PHK||typeof m.pk!=='string'||m.pk.length>200)return;const pub=await crypto.subtle.importKey('raw',nubeU8(m.pk),{name:'ECDH',namedCurve:'P-256'},false,[]);
  pl.phk=await crypto.subtle.deriveKey({name:'ECDH',public:pub},PHK.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);nhTo(pl,{t:'phk',pk:PHKPUB},1)}catch(e){}};
/* la foto también les llega a todos los celulares */
async function wphOut(from,img){for(const p of NH.P.values()){if(p.local||p.uid===from.uid)continue;
    if(p.dc&&dcOpen(p.dc)){try{p.dc.send(JSON.stringify({t:'wphoto',img,by:from.name}));continue}catch(e){}}
    if(!p.phk)continue;const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},p.phk,new TextEncoder().encode(img))),b=nubeB64(ct),iv64=nubeB64(iv),id=Date.now().toString(36),CH=12000,n=Math.ceil(b.length/CH);
    for(let i=0;i<n;i++){nhTo(p,{t:'wph',id,i,n,iv:iv64,by:from.name,d:b.slice(i*CH,(i+1)*CH)},1);await new Promise(r=>setTimeout(r,50))}}}
NH.on.wph=async(pl,m)=>{const id=String(m.id||''),n=m.n|0,i=m.i|0;if(!id||n<1||n>80||i<0||i>=n||typeof m.d!=='string'||m.d.length>20000)return;
  const k=pl.uid+':'+id,b=WPH[k]||(WPH[k]={n,iv:String(m.iv||''),parts:[],got:0,at:Date.now()});if(b.parts[i]==null){b.parts[i]=m.d;b.got++}
  Object.keys(WPH).forEach(x=>{if(Date.now()-WPH[x].at>120000)delete WPH[x]});if(b.got<b.n)return;delete WPH[k];
  try{const raw=Uint8Array.from(atob(b.parts.join('')),c=>c.charCodeAt(0)),iv=Uint8Array.from(atob(b.iv),c=>c.charCodeAt(0));
    const img=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},m.e==='x'&&pl.phk?pl.phk:await wphKey(),raw));const r=NH.on.wphoto(pl,{t:'wphoto',img});wphTell(pl,r==='ok'?{t:'wphok'}:{t:'wphno',r})}
  catch(e){wphTell(pl,{t:'wphno'})}};
/* si la foto llegó por el servidor, la respuesta también va por el servidor (la conexión directa pudo quedar muerta) */
function wphTell(pl,m){if(NH.net){try{NH.net.pub(NHtp('p/'+pl.uid),m,1);return}catch(e){}}nhTo(pl,m,1)}
