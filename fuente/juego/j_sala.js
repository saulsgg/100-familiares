/* ===================== SALA: equipos y ajustes ===================== */
/* el inicio manda el modo: pantalla grande o cada quien en su celular */
{const mq=new URLSearchParams(location.search).get('modo');if(mq==='celulares'||mq==='pantalla'){CEL=mq==='celulares';LSx.set('j-cel',CEL)}}
const KIND3={casa:'directo por Wi-Fi',internet:'directo por internet',relevo:'por relevo'};
function pLi(p){const st=p.local?'<small class="good">en esta pantalla</small>':`<small class="${p.ping==null?'':p.ping<120?'good':p.ping<300?'mid':'slow'}">${p.ping==null?'conectando…':(dcOpen(p.dc)?(KIND3[p.kind]||'directo'):'por servidor')+' · '+p.ping+' ms'}</small>`;
  const ti=pTit(p),ec=typeof entCls==='function'?entCls(p):'';return `<li data-uid="${esc(p.uid)}"${ec?` class="${ec}"`:''}><span class="j-pav${auraCls(pAu(p))}${msCls(p.eq)}">${avSVG(pAv(p))}</span><span class="j-pn"><span>${window.__tempChamp&&window.__tempChamp(p.uid)?'<b class="j-crown" title="Campeón de la temporada pasada">👑</b> ':''}${esc(p.name)}${ti?` <em class="j-ptit${titCls(p.eq.t)}">${titH(p.eq.t,'«'+ti+'»',1)}</em>`:''}</span>${st}</span><button type="button" class="j-pb" data-mv="${esc(p.uid)}" data-to="${1-p.team}" aria-label="Pasar a ${esc(NAMES[1-p.team])}" title="Pasar al otro equipo">⇄</button>${p.local?'':`<button type="button" class="j-pb" data-ren="${esc(p.uid)}" aria-label="Cambiarle el nombre a ${esc(p.name)}" title="Cambiarle el nombre">✏️</button>`}<button type="button" class="j-pb x" data-kick="${esc(p.uid)}" aria-label="Sacar a ${esc(p.name)} de la sala" title="Sacar de la sala">✕</button></li>`}
function drawLobby(){$('#lobcode').textContent=NH.code||'····';drawSala();
  if(NH.net&&NH.net.up){const u=nhURL();$('#qrlink').textContent=u.replace(/^https?:\/\//,'');if($('#qr').dataset.u!==u){try{const q=qrcode(0,'M');q.addData(u);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:8,margin:2,scalable:true,alt:'Código QR para unirse'});$('#qr').dataset.u=u}catch(e){}}}
  const L=nhPlayers(),ae=document.activeElement;
  if(!(ae&&ae.classList&&ae.classList.contains('j-tname'))){
    domMorph($('#lteams'),[0,1].map(t=>{const ps=L.filter(p=>p.team===t);return `<div class="j-team" style="--tc:${TCOL[t]}"><header><button type="button" class="tav" data-t="${t}" aria-label="Cambiar el animalito de ${esc(NAMES[t])}">${avSVG(AV[t])}</button><div class="j-tnw"><input class="j-tname" data-t="${t}" value="${esc(NAMES[t])}" maxlength="14" aria-label="Nombre del equipo ${t+1}" spellcheck="false"><small>${ps.length} ${ps.length===1?'jugador':'jugadores'} · toca el nombre para cambiarlo</small></div></header><ul class="j-pl">${ps.length?ps.map(pLi).join(''):'<li class="empty">Aún nadie. Escaneen el QR.</li>'}</ul></div>`}).join('')+
      (L.some(p=>p.team<0&&p.spec)?`<div class="j-wait j-specs"><b>👀 Solo viendo:</b>${L.filter(p=>p.team<0&&p.spec).map(p=>`<span class="j-chip">${esc(p.name)}<button type="button" data-mv="${esc(p.uid)}" data-to="0">${esc(NAMES[0])}</button><button type="button" data-mv="${esc(p.uid)}" data-to="1">${esc(NAMES[1])}</button></span>`).join('')}</div>`:'')+
      (L.some(p=>p.team<0&&!p.spec)?`<div class="j-wait"><b>Escogiendo equipo:</b>${L.filter(p=>p.team<0&&!p.spec).map(p=>`<span class="j-chip">${esc(p.name)}<button type="button" data-mv="${esc(p.uid)}" data-to="0">${esc(NAMES[0])}</button><button type="button" data-mv="${esc(p.uid)}" data-to="1">${esc(NAMES[1])}</button></span>`).join('')}</div>`:''));$$('#lteams .j-ptit.tit-x').forEach(x=>titFit(x))}
  const a=L.filter(p=>p.team===0).length,b=L.filter(p=>p.team===1).length;$('#shuffle').hidden=L.length<2;
  $('#lobhint').textContent=CEL?'Cada quien ve la pregunta, el tablero y el marcador en su celular. Esta pantalla dirige el juego: no la cierren ni cambien de app mientras juegan.'
    :Math.abs(a-b)>1?'Los equipos están disparejos: usen 🔀 Revolver equipos o ⇄ para pasar a alguien.':'La pantalla grande muestra el juego y cada celular es un botón. Sin celulares también se puede: los botones salen en esta pantalla.';
  $('#mebox').classList.toggle('want',CEL&&!(ME&&ME.name));$('#mehint').hidden=!(CEL&&matchMedia('(pointer:coarse)').matches&&!(ME&&ME.name));
  drawSaved();drawOpts();drawCfg();$$('#rule button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.r==='foul')===FOUL)));if(typeof entScan==='function')setTimeout(entScan,0)}
/* v75: la sala se actualiza sin rehacer las tarjetas que no cambian (así no parpadea con cada ping ni se cortan las entradas).
   Las tarjetas de jugador se reconocen por data-uid aunque cambien de lugar. */
function domMorph(el,html){const t=document.createElement('template');t.innerHTML=html;mKids(el,t.content)}
/* (dic 2026) lo que ponen los efectos dentro de una fila (hijos con data-fxk y atributos data-fx…, p. ej. la entrada de
   Lava en j_fxp.js) no se toca al redibujar */
function mKeep(n){return n.nodeType===1&&n.hasAttribute('data-fxk')}
function mKids(a,b){const nw=[].slice.call(b.childNodes),key=n=>n.nodeType===1?n.getAttribute('data-uid'):null,K={},hk=[].some.call(a.childNodes,mKeep),
    kids=()=>hk?[].filter.call(a.childNodes,n=>!mKeep(n)):a.childNodes;
  [].forEach.call(a.childNodes,n=>{const k=key(n);if(k)K[k]=n});
  nw.forEach((n,i)=>{let c=kids()[i]||null;const k=key(n);
    if(k&&K[k]&&K[k]!==c){a.insertBefore(K[k],c);c=K[k]}
    if(c&&c.nodeType===n.nodeType&&c.nodeName===n.nodeName&&key(c)===k){if(n.nodeType===1)mEl(c,n);else if(c.nodeValue!==n.nodeValue)c.nodeValue=n.nodeValue}
    else a.insertBefore(n,c)});
  let r=kids();while(r.length>nw.length){r[r.length-1].remove();r=kids()}}
function mEl(a,b){[].slice.call(a.attributes).forEach(x=>{if(!b.hasAttribute(x.name)&&x.name.indexOf('data-fx')!==0)a.removeAttribute(x.name)});
  [].forEach.call(b.attributes,x=>{if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value)});
  if(a.tagName==='INPUT'&&a!==document.activeElement&&a.value!==(b.getAttribute('value')||''))a.value=b.getAttribute('value')||'';
  mKids(a,b)}
/* mover, sacar y revolver jugadores */
function setTeam(uid,t,quiet){if(uid==='me'){if(ME){ME.team=t;LSx.set('j-me',ME);meSync()}}else{const p=NH.P.get(uid);if(!p)return;p.team=t;NH.mem[uid]=t}
  if(!quiet){nhState();NH.on.players();play(SY.pick)}}
function kick(uid){if(uid==='me'){ME=null;LSx.set('j-me',null);meSync();drawLobby();return}const p=NH.P.get(uid);if(!p)return;
  nhTo(p,{t:'kick'},1);later(400,()=>nhDrop(p));NH.P.delete(uid);delete NH.mem[uid];NH.on.players();nhState();toast(`${p.name} salió de la sala.`)}
function shuffleTeams(){const L=nhPlayers().filter(p=>!p.spec);if(L.length<2)return;for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  const s=Math.random()<.5?0:1;L.forEach((p,i)=>setTeam(p.uid,(i+s)%2,true));nhState();NH.on.players();sfr('peg',.7);toast('¡Equipos revueltos!');
  if(!RM())$$('#lteams .j-team').forEach((e,i)=>e.animate([{transform:'rotate(0)'},{transform:`rotate(${i?3:-3}deg) scale(1.03)`},{transform:'none'}],{duration:420,easing:'ease-out'}))}
let KICK={uid:'',at:0};
$('#lteams').addEventListener('click',e=>{const mv=e.target.closest('[data-mv]');if(mv){setTeam(mv.dataset.mv,+mv.dataset.to);return}
  const rn=e.target.closest('[data-ren]');if(rn){const p=NH.P.get(rn.dataset.ren);if(!p)return;const v=prompt(`Nombre nuevo para ${p.name}:`,p.name);if(v!=null)renP(p.uid,v);return}
  const k=e.target.closest('[data-kick]');if(k){const u=k.dataset.kick,now=Date.now();if(KICK.uid===u&&now-KICK.at<4000){KICK.uid='';kick(u)}else{KICK={uid:u,at:now};toast('Toca ✕ otra vez para sacarlo de la sala.')}}});
$('#lteams').addEventListener('input',e=>{const i=e.target.closest('.j-tname');if(!i)return;const t=+i.dataset.t,v=i.value.trim().slice(0,14);NAMES[t]=v||['Turquesas','Dorados'][t];CFG.names[t]=NAMES[t];saveCfg();applyNames()});
$('#lteams').addEventListener('change',e=>{if(e.target.closest('.j-tname')){nhState();later(50,drawLobby)}});
$('#lteams').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.j-tname'))e.target.blur()});
$('#shuffle').addEventListener('click',shuffleTeams);
/* nombres de los equipos en toda la pantalla */
function applyNames(){$$('.l2-tn').forEach((e,t)=>e.textContent=NAMES[t]);$$('#mebox [data-t="0"],#mebox [data-t="1"]').forEach(b=>b.textContent=NAMES[+b.dataset.t])}
/* ajustes */
function cfgVal(k){return k==='wheel'?(CFG.wheel?'1':'0'):String(CFG[k])}
function drawCfg(){$$('.j-cfg').forEach(r=>{const k=r.dataset.k;$$('button',r).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===cfgVal(k))))})}
function applySecs(){if(CK.run)return;CK.tot=CFG.secs;ckBuild();$('#cbulbs').style.setProperty('--n',CK.tot);ckReset();$('#clk').setAttribute('aria-label',`Iniciar el reloj de ${CK.tot} segundos`)}
$('#tab-aj').addEventListener('click',e=>{const b=e.target.closest('.j-cfg button');if(!b)return;const k=b.closest('.j-cfg').dataset.k,v=b.dataset.v;
  CFG[k]=k==='wheel'?v==='1':k==='ans'?v:+v;saveCfg();if(k==='secs')applySecs();if(k==='rounds'){rnLabel();if(R&&R.phase==='done')ctl('done')}drawCfg();play(SY.pick)});
$$('.j-tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>{$$('.j-tabs [data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));$$('.j-tab').forEach(x=>x.hidden=x.id!=='tab-'+b.dataset.tab);if(b.dataset.tab==='fama')fameDraw();play(SY.pick)}));
/* partida guardada: continuar o empezar de nuevo */
function hasSaved(){return !G.ended&&(G.ri>0||G.sc[0]+G.sc[1]>0||G.fin>=0||!!rLoad())}
function allPlayed(){return CFG.rounds>0&&G.fin===G.ri&&G.ri+1>=CFG.rounds}
/* continuar o reiniciar: sale con partida guardada y también a media partida (Sala y equipos) */
function drawSaved(){const live=!!R&&R.phase!=='end',show=live||(!R&&hasSaved()),box=$('#saved');box.hidden=!show;$('#lobok').hidden=show&&!live;box.classList.toggle('j-inplay',live);$('#lobok').textContent=R?'Seguir jugando':'¡Listo, a jugar!';if(!show)return;
  const n=G.fin===G.ri?G.ri+2:G.ri+1,[a,b]=G.sc,w=a===b?-1:a>b?0:1;
  $('#savedh').textContent=live?'🎮 Partida en curso':'💾 Hay una partida guardada';$('#cont').textContent=live?'▶ Seguir jugando':'▶ Continuar';$('#fresh').textContent=live?'↺ Reiniciar partida':'Empezar de nuevo';
  $('#savedtx').textContent=live?`Ronda ${G.ri+1}${CFG.rounds?' de '+CFG.rounds:''} · ${NAMES[0]} ${a} · ${NAMES[1]} ${b}`:allPlayed()?`Ya se jugaron todas las rondas. ${w<0?'Quedaron empatados':'Ganaron '+losN(w)}: ${NAMES[0]} ${a} · ${NAMES[1]} ${b}`:`Van en la ronda ${n}${CFG.rounds?' de '+CFG.rounds:''} · ${NAMES[0]} ${a} · ${NAMES[1]} ${b}`;
  $('#cont').hidden=live||allPlayed();
  let at='';if(G.at){const d=new Date(G.at),hoy=new Date(),ay=new Date(Date.now()-864e5),h=d.toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'});
    at=d.toDateString()===hoy.toDateString()?'hoy a las '+h:d.toDateString()===ay.toDateString()?'ayer a las '+h:d.toLocaleDateString('es-MX',{day:'numeric',month:'long'})+' a las '+h}
  $('#savedat').textContent=at?'Guardada '+at:''}
let FRESH=0;
$('#cont').addEventListener('click',()=>$('#lobok').click());
$('#fresh').addEventListener('click',()=>{const now=Date.now(),b=$('#fresh');if(now-FRESH>4000){FRESH=now;const was=b.textContent;b.textContent='¿Seguro? Toca otra vez';b.classList.add('l3-x');later(4000,()=>{if(FRESH===now){b.textContent=was;b.classList.remove('l3-x')}});return}
  FRESH=0;b.classList.remove('l3-x');if(R){closeAll();R=null}finHide();resetG();[0,1].forEach(t=>{$('#ts'+t).dataset.v=0;$('#ts'+t).textContent=0});rnLabel();toast('Partida nueva: el marcador empieza en cero.');$('#lobok').click()});

/* rondas y final de la partida */
function rnLabel(){$('#rn').textContent=(G.ri+1)+(CFG.rounds?' de '+CFG.rounds:'')}
function lastRound(){return CFG.rounds>0&&G.ri+1>=CFG.rounds}
function showEnd(){if(!R)return;if(R.aw&&R.aw.pts>0&&!R.aw.added){R.aw.added=1;G.sc[R.aw.t]+=R.aw.pts;saveG();scoreShow()}if(R.phase!=='end'&&!R.sd&&!FL&&flOk()){flStart();return}if(G.sc[0]===G.sc[1]&&!R.sd&&R.phase!=='end'){sdStart();return}G.sd=0;R.phase='end';ctl('end');setTurn(-1);const[a,b]=G.sc,w=a===b?-1:a>b?0:1;
  cinta(w<0?'¡EMPATE!':`¡GANARON ${losN(w).toUpperCase()}!`,`${NAMES[0]} ${a} · ${NAMES[1]} ${b}`,w<0?'c-pink':w?'c-gold':'c-teal');
  later(300,()=>{sfr('top1',.9);confetti()});later(1400,()=>sfr('pts',.8));if(w>=0){bump($('#tm'+w),1.12);stage('team',{el:$('#tm'+w),c:TCOL[w]});later(2500,stIdle)}
  G.ended=true;saveG();finStart();nhInfo(w<0?'¡Empate!':`🏆 ¡Ganaron ${losN(w)}!`,scoreLine());note('¡Se acabó la partida! Toquen “Otra partida” para jugar de nuevo (el marcador empieza en cero).')}
applyNames();applySecs();rnLabel();drawCfg();

/* cambiarle el nombre a alguien (gratis, solo desde aquí o el celular del admin) */
function renP(u,n){const p=NH.P.get(u),v=nmCheck(n);if(!p||p.local)return;if(v[0]){toast(v[0]);return}p.name=v[1];nhTo(p,{t:'ren',n:v[1]},1);NH.on.players();nhState();toast(`Ahora se llama «${v[1]}».`)}

/* v91: la sala cabe en la pantalla sin tener que bajar (en la compu crecía con los botones nuevos). En pantallas
   acostadas, si la tarjeta de «Equipos» es más alta que la ventana, se achica un poco (mínimo 75 %) desde arriba; el
   espacio que sobra se quita con un margen negativo para que ya no haya barra. No toca la pestaña de Ajustes (es larga a
   propósito) ni los celulares. Se usa transform (no zoom) para que las entradas midan bien las tarjetas. */
function lobFit(){const L=$('#lobby'),I=L&&L.querySelector('.j-lin');if(!I)return;const eq=$('#tab-eq'),on=!L.hidden&&eq&&!eq.hidden&&innerWidth>innerHeight;
  let s=1;if(on){const h=I.offsetHeight,av=L.clientHeight-36;if(h>av)s=Math.max(.75,av/h)}
  if(s>.995){if(I.style.transform){I.style.transform='';I.style.marginBottom='';I.style.marginTop=''}lobFit.s=1;return}
  if(Math.abs((lobFit.s||1)-s)<.004)return;lobFit.s=s;I.style.transformOrigin='50% 0';I.style.transform=`scale(${s.toFixed(3)})`;I.style.marginBottom=(-(1-s)*I.offsetHeight).toFixed(1)+'px'}
{let t=0;const go=()=>{cancelAnimationFrame(t);t=requestAnimationFrame(lobFit)};addEventListener('resize',go);
  const L=$('#lobby');if(L){new MutationObserver(go).observe(L,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
    if(window.ResizeObserver){const I=L.querySelector('.j-lin');if(I)new ResizeObserver(go).observe(I)}}
  later(500,go);window.__j=window.__j||{};window.__j.lobFit=lobFit}
