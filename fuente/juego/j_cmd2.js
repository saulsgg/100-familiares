/* ===================== COMODINES NUEVOS (plan grande, dic 2026; demo SIN publicar) =====================
   Opción en Ajustes («🃏 Comodines nuevos», apagada de entrada). Al empezar la partida a cada equipo le salen 3 de los 10
   al azar y escoge 2 (desde sus celulares o tocándolos aquí); cada uno se usa una vez por partida. Los 3 de siempre
   (pista, silencio, junta) siguen igual. Lo que hace cada uno está en C2 (d). Notas:
   - Pasar al compañero: el siguiente de la fila contesta con 5 s más.  - Cambio de pregunta: el turno se queda con ellos.
   - Reloj rápido: le quita 5 s a la siguiente respuesta del otro equipo (aunque sea en otra ronda).
   - Espejo: regresa un reloj rápido que les pusieron o rompe el candado del otro equipo.
   - Doble respuesta: solo cuenta con respuestas escritas (si la pantalla marca ✕ a mano, es ✕).
   El estado va en G.st.c2 (se guarda con la partida); lo de cada ronda en R.c2x. */
const C2=[
  {k:'pa',e:'🤝',n:'Pasar al compañero',d:'Quien está contestando le pasa el turno a alguien de su equipo, con 5 segundos más.'},
  {k:'cq',e:'🔄',n:'Cambio de pregunta',d:'Cambian la pregunta antes de que se destape alguna respuesta; el turno se queda con ustedes.'},
  {k:'rd',e:'💰',n:'Robo doble',d:'Si les toca robar y les sale, el robo vale el doble. Solo en rondas ×1.'},
  {k:'m5',e:'⏱️',n:'+5 segundos',d:'En la Ronda Relámpago: 5 segundos más para quien contesta por su equipo.'},
  {k:'ca',e:'🔒',n:'Candado',d:'Si les roban esta ronda, el otro equipo solo se lleva la mitad. Antes de la 2.ª ✕.'},
  {k:'tt',e:'✋',n:'Tomar el turno',d:'Aunque pierdan el botón, contestan ustedes. Si pierden la ronda, el otro equipo se lleva 50 % más. No en la Relámpago.'},
  {k:'rr',e:'⏩',n:'Reloj rápido',d:'El otro equipo tiene 5 segundos menos en su siguiente respuesta.'},
  {k:'es',e:'🪞',n:'Espejo',d:'Devuelve el comodín que les usaron en contra: el reloj rápido se regresa y el candado se rompe.'},
  {k:'se',e:'🛟',n:'Seguro',d:'Si les roban la ronda, se quedan con el 20 % de los puntos (sin multiplicar, máx. 40).'},
  {k:'dr',e:'✌️',n:'Doble respuesta',d:'Si su siguiente respuesta no está en el tablero, tienen otra oportunidad sin ✕.'},
  /* los dos del modo público (no se reparten: con el modo público prendido los tienen los dos equipos) */
  {k:'sn',e:'👉',n:'Señalar',d:'Escogen a alguien del público y les sopla una respuesta (el reloj se pausa).',pub:1},
  {k:'cp',e:'🙋',n:'Comodín del público',d:'Todo el público escribe lo que cree y les sale lo más repetido (el reloj se pausa).',pub:1}];
const C2M={};C2.forEach(c=>C2M[c.k]=c);
if(CFG.c2==null)CFG.c2=0;if(CFG.pub==null)CFG.pub=0;
try{drawCfg()}catch(e){}
const c2On=()=>!!CFG.c2||!!(G.st&&G.st.clas),pubOn=()=>!!CFG.pub,c2S=()=>G.st&&G.st.c2||null;
const c2N=S=>S.n==null?2:S.n,c2X=(S,t)=>S.x&&S.x[t]||[];
const c2Fl=()=>typeof FL!=='undefined'&&FL&&(FL.ph==='b1'||FL.ph==='b2');
function c2Deal(){let L=C2.filter(c=>!c.pub).map(c=>c.k);if(CFG.flash===0)L=L.filter(k=>k!=='m5');
  const d=[0,1].map(()=>{const a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,3)});
  const n=c2On()?2:0,x=pubOn()?['sn','cp']:[];G.st.c2={d:n?d:[[],[]],n,x:[x.slice(),x.slice()],p:[[],[]],u:[{},{}],rr:[0,0]};saveG()}
/* ¿se puede usar? '' = sí; si no, el motivo */
function c2Why(t,k){const S=c2S();if(!S)return 'Los comodines nuevos están apagados';if(t!==0&&t!==1)return 'Primero escoge equipo';
  if(!S.p[t].includes(k)&&!c2X(S,t).includes(k))return S.p[t].length<c2N(S)?'Primero escojan sus 2 comodines':'Ese comodín no lo escogieron';if(S.u[t][k])return 'Ya lo usaron en esta partida';
  if(k==='m5')return c2Fl()?(FL.pl&&FL.pl[t]?'':'Esperen a que empiece la tanda'):'Solo sirve durante la Ronda Relámpago';
  if(c2Fl())return 'En la Ronda Relámpago solo sirve el de +5 segundos';
  if(!R||R.sd)return R&&R.sd?'No se usan en el desempate':'Esperen a que empiece la ronda';
  const at=ansTeam(),ph=R.phase,nrev=R.rev.slice(0,R.n).filter(Boolean).length,X=R.c2x||{};
  if(R.chat)return 'Esperen a que termine la junta';
  switch(k){
    case 'pa':if(ph!=='play'||t!==at)return 'Solo cuando a su equipo le toca contestar';if(CFG.ans==='equipo')return 'Con «cualquiera del equipo» no hace falta';
      if(!ASK||!ASK.open||ASK.uids.length!==1)return 'Úsenlo mientras alguien de su equipo está contestando';return teamPhones(t).length<2?'Necesitan 2 o más jugadores con celular':'';
    case 'cq':if(ph!=='play'||t!==R.ctl)return 'Solo el equipo que tiene el turno';return nrev?'Solo antes de que se destape alguna respuesta':'';
    case 'rd':if(t===R.ctl)return 'Es para el equipo que va a robar';if(!((ph==='play'&&R.x>=2)||ph==='steal'))return 'Úsenlo cuando estén por robar (desde la 2.ª ✕)';
      if((R.m||1)!==1)return 'Solo en rondas ×1';if(X.rd===t)return 'Ya lo pusieron';return ph==='steal'&&ASK&&!ASK.open?'Ya contestaron':'';
    case 'ca':if(ph!=='play'||t!==R.ctl)return 'Solo el equipo que tiene el turno';if(R.x>=2)return 'Solo antes de la 2.ª ✕';return X.ca===t?'Ya lo pusieron':'';
    case 'tt':if(ph!=='play'||t===R.ctl)return 'Es para el equipo que perdió el botón';return nrev||R.x||X.tt!=null?'Solo justo después del botón, antes de que contesten':'';
    case 'rr':if(!['q','buzz','play','steal'].includes(ph))return 'Úsenlo durante una ronda';return S.rr[1-t]?'El otro equipo ya trae un reloj rápido':'';
    case 'es':return S.rr[t]||X.ca===1-t?'':'Ahorita no les han usado nada en contra';
    case 'se':if(ph!=='play'||t!==R.ctl)return 'Solo el equipo que tiene el turno';if(R.x>=3)return 'Ya es tarde';return X.se===t?'Ya lo pusieron':'';
    case 'dr':if(!(ph==='play'||ph==='steal')||t!==at)return 'Solo cuando a su equipo le toca contestar';return X.dr===t?'Ya lo pusieron':'';
    case 'sn':case 'cp':if(!(ph==='play'||ph==='steal')||t!==at)return 'Solo cuando a su equipo le toca contestar';if(!ASK||!ASK.open)return 'Úsenlo mientras están contestando';
      if(R.ph)return 'El público ya está ayudando';return pubSpecs().length?'':'No hay nadie en el público'}
  return 'Comodín desconocido'}
function c2Fx(t,k,sub){const c=C2M[k];try{sfr('cmd',.9)}catch(e){}cinta(`${c.e} ¡${c.n.toUpperCase()}!`,sub||'',t?'c-gold':'c-teal');
  const b=$(`.l2-c2[data-t="${t}"] [data-c="${k}"]`);if(b&&!RM())b.animate([{transform:'scale(1)'},{transform:'scale(1.3) rotate(-6deg)',offset:.4},{transform:'scale(1)'}],{duration:600,easing:'cubic-bezier(.3,1.5,.5,1)'});
  const m={t:'x',k:'c2ev',e:c.e,n:c.n,sub:sub||'',tm:t};NH.P.forEach(p=>{if(!p.local)nhTo(p,m,1)});C2LOG.push({t,k,sub})}
const C2LOG=[];
function c2Tell(pl,m){if(pl&&!pl.local)nhTo(pl,Object.assign({t:'x',k:'c2r'},m),1)}
function c2Pick(t,k,pl){const S=c2S();if(!S||!(t===0||t===1)||S.p[t].length>=c2N(S)||!S.d[t].includes(k)||S.p[t].includes(k))return;S.p[t].push(k);saveG();try{play(SY.pick)}catch(e){}
  if(S.p[t].length===c2N(S))toast(`🃏 ${losN(t,1)} escogieron ${S.p[t].map(x=>C2M[x].e+' '+C2M[x].n).join(' y ')}`);c2Tell(pl,{ok:1,pick:1});c2Draw();c2Sync()}
/* el siguiente de la fila contesta, con 5 s más */
function c2Pass(t){const A=ASK;ASK=null;A.uids.forEach(u=>{const p=NH.P.get(u);if(p)nhTo(p,{t:'close',a:A.id,why:'🤝 Le pasaron el turno a alguien de tu equipo'},1)});
  ckPause();ckReset();hideSay();clearGrace();R.ai++;R.c2dt=(R.c2dt||0)+5;T(1900,turnStart)}
/* otra pregunta, mismo turno */
function c2NewQ(){if(!R)return;if(ASK)closeAsk('🔄 Cambiaron la pregunta');clearGrace();ckPause();ckReset();hideSay();
  const q=nextQ();R.q=q;R.n=Math.min(q.a.length,Math.max(4,7-(G.ri%4)));R.rev=[];R.bank=0;R.x=0;R.xs=0;R.hints=null;
  drawBoard();drawX();bankShow();qShowNow();$('#qp').classList.add('lit');try{viewTick()}catch(e){}T(1600,turnStart)}
function c2Use(t,k,pl,o){const why=c2Why(t,k);if(why){if(pl&&!pl.local)c2Tell(pl,{ok:0,why});else toast(why);return false}
  const S=c2S(),X=R?(R.c2x||(R.c2x={})):{},who=pl&&pl.name?pl.name:losN(t,1);S.u[t][k]=1;saveG();
  if(k==='pa'){c2Fx(t,k,`${who} le pasa el turno a alguien de su equipo (+5 s)`);c2Pass(t)}
  else if(k==='cq'){c2Fx(t,k,`${losN(t,1)} cambian la pregunta y se quedan con el turno`);if(ASK)closeAsk('🔄 Cambian la pregunta');ckPause();T(1400,c2NewQ)}
  else if(k==='rd'){X.rd=t;c2Fx(t,k,'Si les sale el robo, vale el doble')}
  else if(k==='ca'){X.ca=t;c2Fx(t,k,`Si les roban, ${losN(1-t)} solo se llevan la mitad`)}
  else if(k==='tt'){X.tt=t;if(ASK)closeAsk('✋ El otro equipo tomó el turno');clearGrace();hideSay();ckPause();ckReset();R.ctl=t;setTurn(t);R.order=orderFor(t,null);R.ai=0;
    c2Fx(t,k,`¡Contestan ${losN(t)}! Si pierden la ronda, ${losN(1-t)} se llevan 50 % más`);nhInfo(`Contestan ${losN(t)}`,scoreLine());T(1900,turnStart)}
  else if(k==='rr'){S.rr[1-t]=1;saveG();c2Fx(t,k,`${losN(1-t,1)} tendrán 5 segundos menos en su siguiente respuesta`)}
  else if(k==='es'){if(S.rr[t]){S.rr[t]=0;S.rr[1-t]=1;saveG();c2Fx(t,k,`¡El reloj rápido se les regresa a ${losN(1-t)}!`)}else{X.ca=-1;c2Fx(t,k,`¡Se rompió el candado de ${losN(1-t)}!`)}}
  else if(k==='se'){X.se=t;c2Fx(t,k,'Si les roban, se quedan con el 20 % (máx. 40)')}
  else if(k==='dr'){X.dr=t;c2Fx(t,k,'Si su respuesta no está, tienen otra oportunidad sin ✕')}
  else if(k==='sn'||k==='cp'){c2Fx(t,k,k==='sn'?`${losN(t,1)} le piden ayuda a alguien del público`:`${losN(t,1)} le preguntan al público`);pubHelp(t,k,o&&o.to,who)}
  else if(k==='m5'){const b=FL.bat;FL.end+=5000;clearTimeout(FL.T);FL.T=T(Math.max(0,FL.end-performance.now())+1600,()=>flBatchEnd(b));const u=FL.pl[t][b],p=NH.P.get(u);
    if(p&&!p.local)flSend(p,{st:'ask',b,qs:FL.qs.map(q=>q.q),got:[0,1,2,3,4].map(i=>FL.got[t][b][i]?1:0),end:FL.end,sec:Math.max(1,Math.round((FL.end-performance.now())/1000))});
    c2Fx(t,k,`${losN(t,1)} tienen 5 segundos más`)}
  c2Tell(pl,{ok:1});c2Draw();c2Sync();return true}
/* al empezar la partida se reparten */
{const s0=startRound;startRound=function(skip){const r=s0.apply(this,arguments);try{if((c2On()||pubOn())&&!c2S()&&!G.sd)c2Deal();c2Draw();c2Sync()}catch(e){}return r}}
/* el reloj: +5 s (pasar al compañero) o −5 s (reloj rápido) */
{const h0=hand;hand=function(g,i){return h0(Math.max(0,g),i)}}
{const c0=ckStart;ckStart=function(){const r=c0.apply(this,arguments);try{if(R&&(R.phase==='play'||R.phase==='steal')){const t=ansTeam(),S=c2S();let d=R.c2dt||0;R.c2dt=0;
    if(S&&S.rr&&S.rr[t]){S.rr[t]=0;saveG();d-=5;later(300,()=>pop($('#clk'),'⏩ −5 s','l2-x'));toast(`⏩ Reloj rápido: ${losN(t,1)} tienen 5 segundos menos`)}
    else if(d>0)later(300,()=>pop($('#clk'),'+'+d+' s','l2-gd'));
    if(d){CK.left=Math.max(3,CK.left+d);hand(CK.tot-CK.left,true);ckDraw('run')}}}catch(e){}return r}}
/* los puntos: robo doble, candado, tomar el turno y seguro */
{const a0=award;award=function(t,why,aid){let ins=0,ctl=-1;const msg=[];try{if(R&&R.phase!=='done'&&R.c2x){const X=R.c2x,stl=R.phase==='steal'&&t===1-R.ctl,base=R.bank;ctl=R.ctl;
    if(stl&&X.rd===t&&(R.m||1)===1){R.m=2;msg.push('💰 ¡Robo doble!')}
    if(stl&&X.ca===R.ctl){R.bank=Math.round(R.bank/2);msg.push('🔒 Candado: solo la mitad')}
    if(t!==R.ctl&&X.tt===R.ctl){R.bank=Math.round(R.bank*1.5);msg.push('✋ Tomaron el turno y perdieron: 50 % más')}
    if(stl&&X.se===R.ctl&&base>0)ins=Math.min(40,Math.round(base*.2))}}catch(e){}
  const r=a0.apply(this,arguments);
  try{if(msg.length)later(2600,()=>cinta(msg.join(' · '),'','c-pink'));
    if(ins>0&&ctl>=0){later(msg.length?5100:2600,()=>{G.sc[ctl]+=ins;saveG();scoreShow();pop($('#tm'+ctl),`🛟 +${ins}`,'l2-gd');cinta(`🛟 ¡SEGURO! +${ins}`,`${losN(ctl,1)} se quedan con el 20 %`,ctl?'c-gold':'c-teal')})}}catch(e){}
  return r}}
/* doble respuesta: si no está, otra oportunidad sin ✕ */
{const j0=judge;judge=function(A,force){try{if(R&&ASK===A&&!force&&!A.arb&&!A.cara&&!R.sd&&R.c2x&&R.c2x.dr===A.t){const r=matchAns(A.text);
    if((r.kind==='miss'&&mNear(A.text)<0)||r.kind==='dup'){R.c2x.dr=-1;ASK=null;tellAsk(A,{res:r.kind,by:A.by,ans:r.kind==='dup'?R.q.a[r.i][0]:undefined});
      sayState(r.kind==='dup'?'dup':'miss',r.kind==='dup'?'¡ESA YA SALIÓ!':'NO ESTÁ EN EL TABLERO');c2Fx(A.t,'dr','¡Otra oportunidad sin ✕!');T(2200,()=>{hideSay();turnStart(true)});return}}}catch(e){}
  return j0.apply(this,arguments)}}
/* debajo de cada equipo */
function c2Draw(){const S=c2S();$$('.l2-cmds').forEach(box=>{const t=+box.dataset.t;let w=box.parentNode.querySelector('.l2-c2');
  if(!S){if(w)w.remove();return}
  if(!w){w=document.createElement('div');w.className='l2-c2';w.dataset.t=t;box.after(w)}
  const pick=S.p[t].length<c2N(S),L=(pick?S.d[t]:S.p[t]).concat(c2X(S,t));
  const h=(pick?'<small>🃏 Escojan 2:</small>':'')+L.map(k=>{const c=C2M[k],u=S.u[t][k],sel=S.p[t].includes(k),can=!pick&&!u&&!c2Why(t,k);
    return `<button type="button" class="c2k${u?' used':''}${sel&&pick?' sel':''}${can?' can':''}${C2M[k].pub?' pub':''}" data-t="${t}" data-c="${k}" title="${esc(c.n+': '+c.d)}" aria-label="${esc((pick?'Escoger ':'Usar ')+c.n)}"><i>${c.e}</i><span>${esc(c.n)}</span></button>`}).join('');
  if(w._h!==h){w._h=h;w.innerHTML=h}})}
document.addEventListener('click',e=>{const b=e.target.closest('.l2-c2 .c2k');if(!b)return;const t=+b.dataset.t,k=b.dataset.c,S=c2S();if(!S)return;ac();loadSounds();
  if(S.p[t].length<c2N(S)&&!C2M[k].pub)c2Pick(t,k,null);else c2Use(t,k,null)});
/* a los celulares de cada equipo (solo cuando cambia algo para ese celular) */
function c2Msg(t){const S=c2S();if(!S)return{t:'x',k:'c2',on:0};const pick=S.p[t].length<c2N(S);
  return{t:'x',k:'c2',on:1,pick:pick?1:0,L:(pick?S.d[t]:S.p[t]).concat(c2X(S,t)).map(k=>({k,e:C2M[k].e,n:C2M[k].n,d:C2M[k].d,pub:C2M[k].pub?1:0,u:S.u[t][k]?1:0,s:S.p[t].includes(k)?1:0,c:(!pick||C2M[k].pub)&&!S.u[t][k]&&!c2Why(t,k)?1:0})),rr:S.rr[t]?1:0,sp:c2X(S,t).length?pubSpecs().map(p=>({u:p.uid,n:p.name})):undefined}}
function c2Sync(){const M=[c2Msg(0),c2Msg(1)];NH.P.forEach(p=>{if(p.local||!(p.team===0||p.team===1))return;const m=M[p.team],k=JSON.stringify(m);if(p.c2k===k)return;p.c2k=k;nhTo(p,m,1)})}
setInterval(()=>{try{c2Draw();c2Sync()}catch(e){}},400);
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);if(p)p.c2k=null}}
/* lo que mandan los celulares por el canal «x» */
const XH={};{const x0=NH.on.x;NH.on.x=(pl,m)=>{const f=m&&XH[m.k];if(f){try{f(pl,m)}catch(e){}return}if(x0)x0(pl,m)}}
XH.c2=(pl,m)=>{const t=pl.team,k=String(m.c||'');if(!C2M[k]||!c2S())return;if(m.a==='pick')c2Pick(t,k,pl);else if(m.a==='use')c2Use(t,k,pl,{to:typeof m.to==='string'?m.to:''})};
{const n0=newGame;newGame=function(){const r=n0.apply(this,arguments);try{c2Draw();c2Sync()}catch(e){}return r}}
window.__j.c2={C2,c2S,c2Why,c2Use,c2Pick,c2Deal,LOG:C2LOG,XH,ts:{strike:()=>strike(),award:(t,w)=>award(t,w),ctl:m=>ctl(m)}};
