/* ===================== CLASIFICATORIA (plan grande, dic 2026; publicada en la v86) =====================
   Opción en Ajustes («🏆 Clasificatoria», apagada de entrada; el modo normal se queda tranquilo). Se fija al empezar la
   partida (G.st.clas) y trae los comodines nuevos prendidos. Al final, a cada jugador con celular se le manda lo que ganó o
   perdió de rango ({t:'x',k:'clas'}): el celular (clas.js) lleva sus puntos de rango (RP), las 5 de colocación, la
   protección al subir y la animación. Cuenta desde 3 rondas y con al menos un jugador con rango en cada equipo.
   Quien juega desde esta pantalla con su perfil (el «me» con puid) también lleva rango (v87, lo pidió el dueño): se le guarda
   en su perfil de este aparato (bt-prof, rkGame de logros.js). Su botón ya lleva la penalización de mouse y teclado
   (BZ_TACTIL en cfmq.js), así que no se le quita nada más.
   Puntos de rango: ganar +20 · empate +5 · perder −12, más lo que hizo cada quien (cada atinada +2 hasta 10, la #1 +3
   hasta 9, robo +6, MVP +6, SVP +3; al perder solo la mitad, y nunca se pierden más de 12 ni menos de 2). Tope +40.
   Puntos de temporada (la tabla «Clasificatoria» del mes, por grupo): jugar 2 · ganar 10 · empate 5 · cada atinada 1 ·
   la #1 +2 · robo +5 · MVP +5, máximo 30 por partida; para salir en la tabla hacen falta 3 partidas del mes. Desde diciembre
   de 2026 esa es la tabla de la temporada y de ella sale el podio (CLMIN, CLSP y tpNew en j_temp.js). */
const clasOn=()=>!!CFG.clas,clasG=()=>!!(G.st&&G.st.clas);
/* al empezar la partida se fija si es clasificatoria (cambiar Ajustes a media partida no cuenta) */
{const s0=startRound;startRound=function(){try{if(G.st&&G.st.clas==null&&(G.ri|0)===0&&!G.sd)G.st.clas=clasOn()?1:0}catch(e){}const r=s0.apply(this,arguments);try{clDraw()}catch(e){}return r}}
function clDraw(){let c=$('#clchip');if(!c){c=document.createElement('span');c.id='clchip';c.className='ev-chip cl-chip';const m=$('#mult');if(m)m.before(c);else return}
  c.hidden=!clasG();c.textContent=c.hidden?'':'🏆 Clasificatoria'}
/* lo que gana cada quien (también lo usa la prueba) */
function clasCalc(s,res,mvp,svp){s=s||{};const h=s.hits|0,o=s.ones|0,st=(s.steals|0)>0,why=[];
  const base=res>0?20:res===0?5:-12;why.push(res>0?['Ganaron',20]:res===0?['Empate',5]:['Perdieron',-12]);
  let ind=0;const add=(t,v)=>{if(v){ind+=v;why.push([t,v])}};
  add(h===1?'1 atinada':h+' atinadas',Math.min(10,h*2));add(o===1?'La #1':'La #1 ('+o+' veces)',Math.min(9,o*3));add('Robo',st?6:0);add('MVP',mvp?6:0);add('SVP',svp?3:0);
  let cp;if(res>0)cp=Math.min(40,base+ind);else if(res===0)cp=Math.min(20,base+ind);else{cp=Math.max(-12,Math.min(-2,base+Math.floor(ind/2)));if(ind)why.push(['(al perder cuenta la mitad)',0])}
  const sp=Math.min(CLSP,2+(res>0?10:res===0?5:0)+h+o*2+(st?5:0)+(mvp?5:0));
  return{cp,sp,why:why.map(([t,v])=>v?`${t} ${v>0?'+':'−'}${Math.abs(v)}`:t)}}
/* quien juega desde esta pantalla con su perfil */
const clMe=p=>!!(p&&p.local&&p.uid==='me'&&p.puid&&meProf()),clU=p=>p.local?p.puid:p.uid;
function clasEnd(){const[a,b]=G.sc,w=a===b?-1:a>b?0:1,L=nhPlayers().filter(p=>(p.team===0||p.team===1)&&(!p.local||clMe(p)));
  if((G.ri|0)+1<CLMIN){toast(`🏆 Clasificatoria: no cuenta (hacen falta ${CLMIN} rondas)`);return}
  if(![0,1].every(t=>L.some(p=>p.team===t))){toast('🏆 Clasificatoria: no cuenta (hace falta alguien con su celular o con su perfil en cada equipo)');return}
  let pod=[];try{pod=finData().pod||[]}catch(e){}const mvp=pod[0]&&pod[0].uid,svp=pod[1]&&pod[1].uid;
  const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),RS=G.st.clasR={id,p:{}};
  const gid=GR.cur,mk=mesKey(),mm=gid?(GD[gid].own.m[mk]||(GD[gid].own.m[mk]={})):null;
  L.forEach(p=>{const res=w<0?0:w===p.team?1:-1,x=clasCalc(G.st.p[p.uid],res,p.uid===mvp,p.uid===svp);RS.p[p.uid]=Object.assign({w:res,mvp:p.uid===mvp?1:0},x);
    if(mm){const u=clU(p),r=mm[u]||(mm[u]=[0,0,0,0,0,0]);while(r.length<6)r.push(0);r[4]+=x.sp;r[5]++}});
  saveG();if(gid){grSave(gid,1);grView()}clasSend(L);toast('🏆 Clasificatoria: ya les llegaron sus puntos de rango');
  /* «Seis siete»: en el mismo equipo, uno atinó exactamente 6 y otro exactamente 7 (a los dos les llega, con su número) */
  try{[0,1].forEach(t=>{const T=nhPlayers().filter(p=>p.team===t),h=p=>(G.st.p[p.uid]&&G.st.p[p.uid].hits)|0,six=T.filter(p=>h(p)===6),sev=T.filter(p=>h(p)===7);
    if(six.length&&sev.length)six.concat(sev).forEach(p=>{const o=h(p)===6?sev:six;pe(p,'sxs',{n:h(p),pu:o.map(clU).filter(x=>x&&x!==clU(p))})})})}catch(e){}}
function clasSend(L){const RS=G.st.clasR;if(!RS)return;L.forEach(p=>{const x=RS.p[p.uid];if(!x)return;if(p.local)clasMeGot(RS.id+'-me',x);else nhTo(p,{t:'x',k:'clas',id:RS.id+'-'+p.uid,cp:x.cp,sp:x.sp,w:x.w,mvp:x.mvp|0,why:x.why},1)})}
/* el rango de quien juega desde esta pantalla: se guarda en su perfil y se le avisa aquí */
function clasMeRoll(p){const mk=mesKey();p.rk=rkNorm(p.rk,mk);if(p.rk.s===mk)return false;const o=rkRoll(p.rk,mk);
  if(o){meCoin(p,o.c);later(2200,()=>toast(`${RKT[o.b.t].e} Clasificatoria de ${mesN(o.s)}: te quedas con la insignia de ${rkName(o.b)}${o.c?` · +${o.c} <i class=coin></i>`:''}`))}return true}
function clasMeGot(id,x){if(!meProf())return;const p=meLoad();clasMeRoll(p);const r=p.rk;if(r.ids.includes(id)){meDone(p);return}r.ids.push(id);
  const o=rkGame(r,x.cp,{w:x.w,mvp:x.mvp}),a=o.a,nm=ME&&ME.name||'tú',dd=`${o.d>=0?'+':'−'}${Math.abs(o.d)} RP`;meCheck(p);meDone(p);
  const t=o.done?`🎯 ${nm}: ¡ya tienes rango! ${RKT[a.t].e} ${rkName(a)} (${dd})`:o.plc?`🎯 ${nm}: colocación ${o.pl}/${RKPL} (${dd})`
    :o.up?`⬆️ ${nm}: ¡subiste a ${rkName(a)}! (${dd})`:o.dn?`⬇️ ${nm}: bajaste a ${rkName(a)} (${dd})`:`${RKT[a.t].e} ${nm}: ${rkName(a)} (${dd})${o.prot?' · 🛡️ te salvó la protección':''}`;
  later(1800,()=>toast(t));if(o.dia)later(4200,()=>toast('💎 ¡Desbloqueaste el título «Diamante»!'));if(o.s67)later(4200,()=>toast('🔥 ¡Desbloqueaste el título «6-7»!'))}
/* cambio de mes al abrir (solo se guarda si de veras cambió de mes) */
{try{const p=meProf()&&meLoad();if(p&&p.rk&&typeof p.rk==='object'&&clasMeRoll(p))meDone(p)}catch(e){}}
{const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{if(clasG()&&!G.st.clasD){G.st.clasD=1;saveG();const st=G.st;later(2600,()=>{if(G.st===st)clasEnd()})}}catch(e){}return r}}
/* si un celular se reconecta en el final, se le vuelve a mandar (el celular no lo cuenta dos veces) */
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);try{if(p&&!p.local&&G.st&&G.st.clasR&&G.st.clasR.p[p.uid])later(800,()=>clasSend([p]))}catch(e){}}}

/* ===== el rango que manda cada celular (p.x.rk) ===== */
const clRk=p=>p&&p.local?(clMe(p)?rkPub(rkNorm(meLoad().rk,mesKey())):null):rkSafe(p&&p.x&&p.x.rk);
const rkSafe=r=>{if(!r||typeof r!=='object')return null;const t=r.t|0;if(!(t>=0&&t<RKT.length))return null;return{t,d:Math.max(0,Math.min(3,r.d|0)),pl:Math.max(0,Math.min(RKPL,r.pl|0)),rp:Math.max(0,+r.rp||0)}};
/* en la sala: tabla de rangos de los que están (solo con la clasificatoria prendida) */
function clLobby(){const lt=$('#lteams');if(!lt)return;let d=$('#clastab');
  if(!clasOn()){if(d)d.hidden=true;return}
  if(!d){d=document.createElement('div');d.id='clastab';d.className='cl-tab';lt.after(d)}
  const L=nhPlayers().filter(p=>!p.local||clMe(p)).map(p=>({n:p.name,r:clRk(p)})).sort((a,b)=>(b.r?b.r.pl?-1:b.r.rp:-2)-(a.r?a.r.pl?-1:a.r.rp:-2));
  const h=`<b>🏆 Clasificatoria</b><small>Esta partida cuenta para tu rango (con comodines)</small>`+(L.length?'<ol>'+L.map(x=>`<li><span>${esc(x.n||'Jugador')}</span>${x.r?rkBadge(x.r,1):'<em>sin rango todavía</em>'}</li>`).join('')+'</ol>':'');
  if(d._h!==h){d._h=h;d.innerHTML=h}d.hidden=false}
{const d0=drawLobby;drawLobby=function(){const r=d0.apply(this,arguments);try{clLobby()}catch(e){}return r}}
/* en la presentación: su rango en la tarjeta */
{const pp=presP;presP=function(p){const o=pp.apply(this,arguments);try{if(clasOn()){const r=clRk(p);if(r)o.rk=r}}catch(e){}return o}}
{const pc=presCard;presCard=function(p,c){let h=pc.apply(this,arguments);try{if(p.rk)h=h.replace('<span class="sh-tt">',rkBadge(p.rk,1)+'<span class="sh-tt">')}catch(e){}return h}}
/* en el salón de la fama: la tabla del mes de la clasificatoria (desde 3 partidas) */
function clasHTML(){if(!GV)return '';const cur=GV.M[TEMP.m]||{},nm=u=>GV.NM[u]||['Jugador',''];
  const L=Object.entries(cur).filter(([u,a])=>(+a[5]||0)>0).map(([u,a])=>({u,n:nm(u)[0],av:nm(u)[1],sp:+a[4]||0,g:+a[5]||0})).sort((a,b)=>(b.g>=CLMIN)-(a.g>=CLMIN)||b.sp-a.sp||b.g-a.g);
  if(!L.length)return '';
  return `<h3>🏆 Clasificatoria de ${esc(mesN(TEMP.m))}</h3><p class="j-qc">Jugar <b>2</b> · Ganar <b>10</b> · Empate <b>5</b> · Cada atinada <b>1</b> · La #1 <b>+2</b> · Robo <b>+5</b> · MVP <b>+5</b> (máximo ${CLSP} por partida). Para entrar a la tabla: <b>${CLMIN} partidas</b>.</p>`+
    '<ol class="j-fl j-tp">'+L.slice(0,10).map((x,k)=>{const ok=x.g>=CLMIN;return `<li${ok&&k===0?' class="top"':''}${ok?'':' style="opacity:.55"'}><i class="j-tpav">${avSVG(AVM[x.av]?x.av:AV[0])}</i><b>${ok?(['🥇','🥈','🥉'][k]||(k+1)+'°'):'·'} ${esc(x.n)}</b><span>${x.sp} pts</span><small>${x.g} partida${x.g===1?'':'s'}${ok?'':` · le falta${CLMIN-x.g===1?'':'n'} ${CLMIN-x.g}`}</small></li>`}).join('')+'</ol>'}
{const fd=fameDraw;fameDraw=function(){fd.apply(this,arguments);try{const f=$('#fame'),h=tpNew(TEMP.m)?'':clasHTML();if(!f||!h)return;const at=[...f.querySelectorAll('h3')].find(x=>x.textContent.indexOf('Tabla de siempre')>=0);
  if(at)at.insertAdjacentHTML('beforebegin',h);else f.insertAdjacentHTML('afterbegin',h)}catch(e){}}}
/* Ajustes */
document.addEventListener('click',e=>{if(e.target.closest('.j-cfg[data-k="clas"] [data-v]'))later(0,()=>{try{clLobby()}catch(x){}})});
window.__j.clas={clasCalc,clasEnd,clasHTML,clasMeGot,clRk,get R(){return G.st&&G.st.clasR},on:clasOn,g:clasG};
