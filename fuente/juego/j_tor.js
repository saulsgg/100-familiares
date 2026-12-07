/* ===================== TORNEO (plan grande, dic 2026; demo SIN publicar) =====================
   Lo empieza el anfitrión (panel 🎛 del celular con su llave, o el botón de la sala): 3, 4 o 5 partidas. Puntos de cada
   jugador: ganar 3 · empate 1 · MVP +2 · SVP +1 (desempata: ganadas y luego atinadas). Tabla en vivo en la sala y chip en
   el marcador. Al terminar la última: ceremonia con podio y a cada celular le llega su lugar (1.º: título «Campeón del
   torneo» y 500 fichas; 2.º 250; 3.º 120; todos lo guardan en su historial). Se guarda en j-tor (sobrevive a recargas). */
const TOR=(t=>t&&typeof t==='object'&&t.on?t:{on:0})(LSx.get('j-tor',null));
const torSave=()=>LSx.set('j-tor',TOR);
const torU=p=>p.local?p.puid:p.uid;
function torRank(){return Object.entries(TOR.p||{}).map(([u,x])=>Object.assign({u},x)).sort((a,b)=>b.p-a.p||b.w-a.w||b.h-a.h)}
function torStart(n){n=Math.max(3,Math.min(5,n|0));Object.keys(TOR).forEach(k=>delete TOR[k]);Object.assign(TOR,{on:1,n,g:0,p:{},ts:Date.now(),id:Date.now().toString(36)});torSave();torDraw();toast(`🏆 ¡Empieza el torneo! ${n} partidas`);try{play(SY.pick)}catch(e){}}
function torStop(){TOR.on=0;torSave();torDraw();toast('Se canceló el torneo')}
function torDraw(){let t=$('#tortab');const lb=$('#lobby .j-tbtns');if(!t&&lb){t=document.createElement('div');t.id='tortab';t.className='j-tor';lb.appendChild(t)}
  let c=$('#torchip');if(!c){c=document.createElement('span');c.id='torchip';c.className='ev-chip tor-chip';const ec=$('#evchip');if(ec)ec.after(c)}
  if(c){c.hidden=!TOR.on;c.textContent=TOR.on?`🏆 Torneo · partida ${Math.min(TOR.g+1,TOR.n)} de ${TOR.n}`:''}
  if(!t)return;t.classList.toggle('on',!!TOR.on);if(!TOR.on){t.innerHTML=`<div class="j-torb"><span>🏆 Torneo de</span>${[3,4,5].map(n=>`<button type="button" class="l2-b" data-tor="${n}" aria-label="Torneo de ${n} partidas">${n}</button>`).join('')}<span>partidas</span></div>`;return}
  const L=torRank().slice(0,8);t.innerHTML=`<div class="j-torh"><b>🏆 Torneo · partida ${Math.min(TOR.g+1,TOR.n)} de ${TOR.n}</b><button type="button" class="l2-b" data-tor="x">Cancelar</button></div>`+
    (L.length?`<ol class="j-torl">${L.map((x,i)=>`<li><em>${i+1}</em><i>${avSVG(x.av||AV[0])}</i><b>${esc(x.n)}</b><small>${x.w} ganada${x.w===1?"":"s"}</small><strong>${x.p}</strong></li>`).join('')}</ol>`:'<p class="j-tor0">La tabla sale después de la primera partida.</p>')}
document.addEventListener('click',e=>{const b=e.target.closest('#tortab [data-tor]');if(!b)return;const v=b.dataset.tor;if(v==='x'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='¿Seguro? Toca otra vez';return}torStop()}else torStart(+v)});
/* al terminar cada partida se suman los puntos */
function torGame(){if(!TOR.on)return;const[a,b]=G.sc,w=a===b?-1:a>b?0:1,S=G.st.p||{};let d=null;try{d=(typeof SHW!=='undefined'&&SHW.fin&&SHW.fin.d)||finData()}catch(e){}
  const mv=d&&d.pod?d.pod.find(x=>x.r==='MVP'):null,sv=d&&d.pod?d.pod.find(x=>x.r==='SVP'):null;
  nhPlayers().forEach(p=>{if(!(p.team===0||p.team===1))return;const u=torU(p);if(!u)return;const x=TOR.p[u]||(TOR.p[u]={n:'',av:'',p:0,w:0,h:0,g:0});
    x.n=String(p.name||'Jugador').slice(0,14);x.av=pAv(p)||x.av;x.g++;if(w<0)x.p+=1;else if(w===p.team){x.p+=3;x.w++}if(mv&&mv.uid===p.uid)x.p+=2;if(sv&&sv.uid===p.uid)x.p+=1;x.h+=(S[p.uid]&&S[p.uid].hits)||0});
  TOR.g++;torSave();torDraw();if(TOR.g>=TOR.n){TOR.end=1;torSave();torWait()}}
{const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{if(!G.st.tor){G.st.tor=1;saveG();torGame()}}catch(e){}return r}}
/* ceremonia: cuando ya se ve el resumen del final */
function torWait(){const f=$('#fin');if(!f)return;const go=()=>{if(!f.hidden&&TOR.end){mo.disconnect();setTimeout(torCer,600)}};const mo=new MutationObserver(go);mo.observe(f,{attributes:true,attributeFilter:['hidden']});go()}
function torCer(){if(!TOR.end)return;const L=torRank(),top=L.slice(0,3),d=new Date().toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'});
  let o=$('#torc');if(!o){o=document.createElement('div');o.id='torc';o.className='j-torc';o.setAttribute('role','dialog');document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target.closest('[data-torx]'))o.hidden=true})}
  const ord=[1,0,2].filter(i=>top[i]);o.innerHTML=`<div class="j-torci"><h2>🏆 ¡CAMPEÓN DEL TORNEO!</h2><p>${esc(d)} · ${TOR.n} partidas</p><div class="j-torp">${ord.map(i=>`<div class="j-torpp p${i+1}"><i>${avSVG(top[i].av||AV[0])}</i><b>${esc(top[i].n)}</b><small>${top[i].p} puntos</small><span>${['🥇','🥈','🥉'][i]}</span></div>`).join('')}</div>
    <button type="button" class="l2-b l2-gd big" data-torx>¡Bravo!</button></div>`;o.hidden=false;
  try{play(SY.jingle)}catch(e){}try{if(!fxLite())spk($('.j-torpp.p1',o),40,['#ffd23f','#ff2d8a','#1fd1c1','#fff'])}catch(e){}
  /* premios a cada celular */
  const PZ=[500,250,120];L.forEach((x,i)=>{const p=nhPlayers().find(q=>torU(q)===x.u);if(p&&!p.local)try{nhTo(p,{t:'x',k:'tor',p:i+1,n:L.length,g:TOR.n,d:Date.now(),c:PZ[i]||40,id:TOR.id},1)}catch(e){}});
  TOR.on=0;TOR.end=0;TOR.last={top:top.map(x=>({n:x.n,p:x.p})),ts:Date.now()};torSave();torDraw()}
/* el anfitrión lo maneja desde su celular */
{const f0=admCmd;admCmd=function(m,pl){const c=String(m&&m.c||'');if(/^tor[345x]$/.test(c)){if(c==='torx')torStop();else torStart(+c.slice(3));return}return f0.apply(this,arguments)}}
{const f0=admState;admState=function(){const s=f0.apply(this,arguments);try{s.tor=TOR.on?{g:TOR.g,n:TOR.n}:0}catch(e){}return s}}
setTimeout(torDraw,0);
window.__j.tor={TOR,torStart,torStop,torGame,torCer,torRank};
