/* ===================== CLASIFICATORIA EN EL CELULAR (plan grande, dic 2026; demo SIN publicar) =====================
   PF.rk = {s: temporada 'AAAA-MM', rp: puntos de rango, pl: partidas de colocación jugadas (0 a 5), pr: protecciones que
   quedan, best: lo más alto de la temporada, top: el rango más alto de siempre (da los títulos), n: partidas de la
   temporada, ids: las que ya se contaron, past: {temporada:{t,d}} insignias}. Se junta entre aparatos como `mi` (nube.js: gana
   el aparato que lo cambió al último).
   - Las 5 de colocación cuentan doble lo que ganas y la mitad lo que pierdes; mientras, el rango no se ve («Colocación 2/5»).
   - Al subir de rango (Plata, Oro…) quedan 2 protecciones: si pierdes, no bajas del rango nuevo.
   - Cada mes: insignia con lo más alto que llegaste y fichas; los puntos se quedan a la mitad (sin volver a colocarte).
   - Títulos: «Diamante» al llegar a Diamante y «6-7» (animado) al llegar a 6-7. Se quedan para siempre.
   La tele manda {t:'x',k:'clas',id,cp,sp,w,why}. Usa window.__bt (app.js) y RKT/rkOf/rkBadge (logros.js). */
(()=>{const B=window.__bt;if(!B||typeof rkOf!=='function')return;const PF=B.PF;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HX=window.__btXh=window.__btXh||{};
const mkey=()=>{const d=new Date(),t=localStorage.getItem('ev-date');const x=t&&/^\d{4}-\d{2}-\d{2}$/.test(t)?new Date(t+'T12:00'):d;return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')};
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const mesN=k=>{const p=String(k).split('-');return MES[+p[1]-1]||k};
const PRZ=[40,80,120,200,300,500];
function rk(){let r=PF.rk;r=r&&typeof r==='object'?r:{};r.s=typeof r.s==='string'&&/^\d{4}-\d{2}$/.test(r.s)?r.s:mkey();r.rp=Math.max(0,Math.floor(+r.rp||0));r.pl=Math.max(0,Math.min(RKPL,r.pl|0));
  r.pr=Math.max(0,Math.min(2,r.pr|0));r.best=Math.max(r.rp,Math.floor(+r.best||0));r.top=r.top==null?-1:Math.max(-1,Math.min(5,r.top|0));r.n=Math.max(0,r.n|0);
  r.ids=Array.isArray(r.ids)?r.ids.filter(x=>typeof x==='string').slice(-30):[];r.past=r.past&&typeof r.past==='object'&&!Array.isArray(r.past)?r.past:{};PF.rk=r;return r}
/* cambio de mes: insignia y fichas por lo más alto que llegaste, y los puntos a la mitad */
function roll(){const r=rk(),m=mkey();if(r.s===m)return;
  if(r.n>0&&r.pl>=RKPL){const b=rkOf(r.best);r.past[r.s]={t:b.t,d:b.d};const c=PRZ[b.t]||0;
    try{B.UNQ.push({id:'rk',r:Math.min(5,b.t),ic:RKT[b.t].e,lab:'¡Fin de temporada!',n:`Clasificatoria de ${mesN(r.s)}: ${rkName(b)}`,d:'Te quedas con la insignia de lo más alto que llegaste. Los puntos de rango empiezan a la mitad.',x:c?`+${c} 🪙`:''});B.coinAdd(c);B.unlNext()}catch(e){}}
  r.s=m;r.rp=Math.floor(r.rp/2);r.best=r.rp;r.n=0;r.pr=0;B.pfSave()}
/* lo que la tele ve de tu rango (en la sala y en la presentación) */
const pub=()=>{const r=rk();if(!r.n&&!r.pl&&r.top<0)return null;const o=rkOf(r.rp);return{t:o.t,d:o.d,pl:r.pl<RKPL?r.pl:0,rp:r.pl<RKPL?0:r.rp}};
{const x0=window.__btX;window.__btX=()=>{const o=x0?x0():{};try{const p=pub();if(p)o.rk=p}catch(e){}return o}}
/* llega el resultado de una partida */
HX.clas=m=>{if(!m||typeof m.id!=='string')return;roll();const r=rk();if(r.ids.includes(m.id))return;r.ids.push(m.id);
  const b0=rkOf(r.rp),pl0=r.pl,plc=pl0<RKPL;let d=Math.max(-12,Math.min(40,m.cp|0)),prot=0;
  if(plc){d=d>0?d*2:Math.round(d/2);r.pl++}
  let rp=Math.max(0,r.rp+d);
  if(!plc&&d<0&&r.pr>0&&b0.t>0&&rp<rkTierFl(b0.t)){rp=rkTierFl(b0.t);r.pr--;prot=1}
  const a=rkOf(rp);if(!plc&&a.t>b0.t)r.pr=2;
  r.rp=rp;r.n++;r.best=Math.max(r.best,rp);if(r.pl>=RKPL){const t0=r.top;r.top=Math.max(r.top,a.t);if(r.top>=4&&t0<4)B.toast('💎 ¡Desbloqueaste el título «Diamante»!');if(r.top>=5&&t0<5)B.toast('🔥 ¡Desbloqueaste el título «6-7»!')}
  B.pfSave();try{B.meSend()}catch(e){}
  const up=r.pl>=RKPL&&!plc&&(a.t>b0.t||a.t===b0.t&&a.d<b0.d),dn=!plc&&(a.t<b0.t||a.t===b0.t&&a.d>b0.d),done=plc&&r.pl>=RKPL;
  setTimeout(()=>show({m,d,b0,a,plc,done,up,dn,prot,pl:r.pl}),1200);draw()};
/* la tarjeta del resultado (con la animación de ascenso) */
function show(o,n){{const u=$('#unl');if(u&&!u.hidden&&getComputedStyle(u).display!=='none'&&(n|0)<12){setTimeout(()=>show(o,(n|0)+1),1500);return}}let v=$('#rkres');if(!v){v=document.createElement('div');v.id='rkres';v.className='rkres';v.setAttribute('role','dialog');document.body.appendChild(v)}
  const lite=document.documentElement.classList.contains('lite')||document.body.classList.contains('lite')||(B.RM&&B.RM()),a=o.a,T=RKT[a.t];
  const head=o.done?'🎯 ¡Ya tienes rango!':o.plc?`🎯 Colocación ${o.pl}/${RKPL}`:o.up?(a.d===3||a.t===5?`⬆️ ¡Subiste a ${RKT[a.t].n}!`:`⬆️ ¡Subiste a ${rkName(a)}!`):o.dn?`⬇️ Bajaste a ${rkName(a)}`:'🏆 Clasificatoria';
  const pct=x=>a.nx?Math.max(0,Math.min(100,(x-a.fl)/(a.nx-a.fl)*100)):100,from=o.up||o.done?0:pct(o.b0.rp),to=pct(a.rp);
  v.className='rkres'+(o.up||o.done?' up':'')+(lite?' lite':'');v.style.setProperty('--rk',T.c);
  v.innerHTML=`<div class="rkres-c"><b class="rkres-h">${head}</b><div class="rkres-e"><i>${o.plc&&!o.done?'🎯':T.e}</i></div>${o.plc&&!o.done?`<p>Te faltan ${RKPL-o.pl} para saber tu rango</p>`:`<p class="rkres-n">${rkBadge({t:a.t,d:a.d})}</p>`}
    <strong class="rkres-d ${o.d>=0?'pos':'neg'}">${o.d>=0?'+':'−'}${Math.abs(o.d)} RP${o.plc?' <small>(colocación: cuenta doble al ganar)</small>':''}</strong>
    ${o.plc&&!o.done?'':`<div class="rkres-bar"><i style="width:${from}%"></i></div><small class="rkres-x">${a.nx?`${a.rp} / ${a.nx} RP para ${rkName(rkOf(a.nx))}`:`${a.rp} RP · ¡lo más alto!`}</small>`}
    ${o.prot?'<p class="rkres-p">🛡️ Te salvó la protección: no bajas de '+RKT[a.t].n+'</p>':''}
    <ul>${(Array.isArray(o.m.why)?o.m.why:[]).slice(0,8).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><button type="button" class="big" id="rkok">¡Va!</button></div>`;
  v.hidden=false;const bar=$('.rkres-bar i',v);if(bar)setTimeout(()=>{bar.style.width=to+'%'},lite?0:350);
  if(!lite&&(o.up||o.done)&&v.animate){const e=$('.rkres-e',v);e.animate([{transform:'scale(.2) rotate(-25deg)',opacity:0},{transform:'scale(1.35) rotate(8deg)',opacity:1,offset:.6},{transform:'scale(1) rotate(0)'}],{duration:900,easing:'cubic-bezier(.2,.9,.3,1.2)'});
    for(let i=0;i<18;i++){const s=document.createElement('span');s.className='rkres-s';s.textContent=['✦','★','✧'][i%3];v.firstChild.appendChild(s);const an=i/18*Math.PI*2,r=110+Math.random()*60;
      s.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(an)*r}px),calc(-50% + ${Math.sin(an)*r}px)) scale(1)`,opacity:0}],{duration:1100+Math.random()*500,delay:300,easing:'cubic-bezier(.2,.8,.4,1)',fill:'forwards'})}}
  try{navigator.vibrate&&navigator.vibrate(o.up||o.done?[60,40,120]:30)}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('#rkok')){const v=$('#rkres');if(v)v.hidden=true}});
/* en «Mi perfil»: tu rango, la barra, la colocación y las insignias */
function draw(){const pp=$('#ptab-p');if(!pp)return;const r=rk();let c=$('#rkcard');
  if(!r.n&&!r.pl&&r.top<0&&!Object.keys(r.past).length){if(c)c.hidden=true;return}
  if(!c){c=document.createElement('div');c.id='rkcard';c.className='pcard rkcard';const at=$('#ptab-p .plg');at?at.before(c):pp.prepend(c)}
  const a=rkOf(r.rp),plc=r.pl<RKPL,pct=a.nx?Math.round((a.rp-a.fl)/(a.nx-a.fl)*100):100,past=Object.keys(r.past).sort().reverse().slice(0,6);
  const h=`<b class="pcard-h">🏆 Clasificatoria · ${esc(mesN(r.s))}</b>`+(plc?`<p>${rkBadge({t:0,d:3,pl:Math.max(1,r.pl)})} Te faltan <b>${RKPL-r.pl}</b> partidas de colocación para saber tu rango (cuentan doble al ganar).</p>`
      :`<p class="rkc-n">${rkBadge({t:a.t,d:a.d})} <small>${r.n} partida${r.n===1?'':'s'} este mes${r.pr?` · 🛡️ ${r.pr} protección${r.pr===1?'':'es'}`:''}</small></p><div class="rkres-bar"><i style="width:${pct}%"></i></div><small class="rkres-x">${a.nx?`${a.rp} / ${a.nx} RP para ${rkName(rkOf(a.nx))}`:`${a.rp} RP · ¡lo más alto!`}</small>`)+
    (past.length?`<p class="rkc-past">Insignias: ${past.map(k=>`<span title="${esc(mesN(k))}">${rkBadge(r.past[k],1)} <small>${esc(mesN(k))}</small></span>`).join(' ')}</p>`:'')+
    '<small class="rkc-how">Se juega con «🏆 Clasificatoria» prendida en la pantalla grande. Desde Diamante te ganas un título.</small>';
  if(c._h!==h){c._h=h;c.innerHTML=h}c.hidden=false}
document.addEventListener('click',e=>{if(e.target.closest('[data-prof],[data-ptab],#tabbar,[data-nav]'))setTimeout(draw,60)});
/* para el vestidor (títulos) */
window.__rkTop=()=>rk().top;
roll();draw();
window.__rk={get r(){return rk()},draw,show,pub};
})();
