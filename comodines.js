/* ===================== COMODINES NUEVOS EN EL CELULAR (plan grande, dic 2026; demo SIN publicar) =====================
   La tele manda {t:'x',k:'c2'} con los comodines del equipo: si todavía no escogen, los 3 que les salieron (se tocan 2);
   luego los 2 escogidos, con cuál se puede usar ahorita. Al tocar uno se manda {t:'x',k:'c2',a:'pick'|'use',c}. La tele
   contesta con c2r (si no se pudo, por qué) y avisa a todos con c2ev. También salen en el recuadro para contestar.
   Usa window.__bt (app.js). */
(()=>{const B=window.__bt;if(!B)return;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HX=window.__btXh=window.__btXh||{};
let ST=null;
HX.c2=m=>{ST=m&&m.on&&Array.isArray(m.L)?m:null;draw()};
HX.c2r=m=>{if(!m)return;if(m.ok){try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}}else B.toast(m.why||'Ahorita no se puede')};
HX.c2ev=m=>{if(m&&m.e)B.toast(`${m.e} ${m.n}${m.sub?': '+m.sub:''}`)};
function chip(c,pick){pick=pick&&!c.pub;return `<button type="button" class="c2c${c.pub?' pub':''}${c.u?' used':''}${c.s&&pick?' sel':''}${c.c?' can':''}" data-c2="${esc(c.k)}" aria-label="${esc((pick?'Escoger ':'Usar ')+c.n)}"><i>${c.e}</i><b>${esc(c.n)}</b>${pick?`<small>${esc(c.d)}</small>`:`<small>${c.u?'Usado':c.c?'¡Ahora!':esc(c.d)}</small>`}</button>`}
function draw(){const cb=$('#cmdbar'),ac=$('#askcmd');let bar=$('#c2bar'),ab=$('#askc2');
  if(!bar&&cb){bar=document.createElement('div');bar.id='c2bar';bar.className='c2bar';bar.setAttribute('aria-label','Comodines nuevos');cb.after(bar)}
  if(!ab&&ac){ab=document.createElement('div');ab.id='askc2';ab.className='c2bar c2ask';ac.after(ab)}
  if(!bar)return;if(!ST){bar.hidden=true;if(ab)ab.hidden=true;return}
  const pick=!!ST.pick,h=`<span class="c2l">${pick?'🃏 Escojan 2 comodines':'🃏 Sus comodines'}${ST.rr?' · <em>⏩ les pusieron reloj rápido</em>':''}</span>`+ST.L.map(c=>chip(c,pick)).join('');
  if(bar._h!==h){bar._h=h;bar.innerHTML=h}bar.hidden=false;
  if(ab){const L=ST.L.filter(c=>c.c&&(!pick||c.pub)),ah=L.map(c=>chip(c,false)).join('');if(ab._h!==ah){ab._h=ah;ab.innerHTML=ah}ab.hidden=!L.length}}
document.addEventListener('click',e=>{const b=e.target.closest('.c2bar [data-c2]');if(!b||!ST)return;
  if(b.classList.contains('used')){B.toast('Ese comodín ya lo usaron en esta partida');return}
  const c=ST.L.find(x=>x.k===b.dataset.c2)||{},pk=ST.pick&&!c.pub;
  if(pk&&b.classList.contains('sel'))return;
  /* 👉 Señalar: primero se escoge a quién del público */
  if(!pk&&c.k==='sn'&&c.c&&Array.isArray(ST.sp)&&ST.sp.length>1){snPick();return}
  B.psend({t:'x',k:'c2',a:pk?'pick':'use',c:b.dataset.c2,pt:performance.now()},1);
  if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)&&b.animate)b.animate([{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:220})});
function snPick(){let d=$('#c2sn');if(!d){d=document.createElement('div');d.id='c2sn';d.className='c2sn';d.setAttribute('role','dialog');document.body.appendChild(d)}
  d.innerHTML=`<div class="c2sn-c"><b>👉 ¿A quién del público le preguntan?</b>${ST.sp.map(p=>`<button type="button" data-snu="${esc(p.u)}">${esc(p.n)}</button>`).join('')}<button type="button" class="ghost" data-snu="">Cancelar</button></div>`;d.hidden=false}
document.addEventListener('click',e=>{const b=e.target.closest('#c2sn [data-snu]');if(!b)return;const d=$('#c2sn');d.hidden=true;if(!b.dataset.snu)return;
  B.psend({t:'x',k:'c2',a:'use',c:'sn',to:b.dataset.snu,pt:performance.now()},1)});
/* v91: elección de comodines antes de la presentación (j_c2v.js en la tele): cada quien vota 2 de los 3 de su equipo en 15 s;
   los que votaron todos se quedan y lo demás lo decide una ruleta en la tele. Llega {t:'x',k:'c2v',on,st,tn,L,left,mine,nv,nt,pk}. */
let VT=null,VSel=[],VEnd=0,VIv=0;
HX.c2v=m=>{if(!m||!m.on){VT=null;VSel=[];clearInterval(VIv);VIv=0;const d=$('#c2v');if(d)d.hidden=true;return}
  const nuevo=!VT;VT=m;VEnd=performance.now()+(+m.left||0);if(nuevo||!VSel.length)VSel=(m.mine||[]).slice();vDraw();
  if(!VIv)VIv=setInterval(vTick,250);vTick()};
function vTick(){const d=$('#c2v');if(!VT||!d){clearInterval(VIv);VIv=0;return}const left=Math.max(0,VEnd-performance.now()),n=d.querySelector('.c2v-n'),b=d.querySelector('.c2v-bar i');
  if(n)n.textContent=Math.ceil(left/1000);if(b)b.style.width=(VT.st==='res'?0:Math.min(100,left/150))+'%'}
function vDraw(){let d=$('#c2v');if(!d){d=document.createElement('div');d.id='c2v';d.className='c2v';d.setAttribute('role','dialog');d.setAttribute('aria-label','Escoge 2 comodines');document.body.appendChild(d)}
  const m=VT,res=m.st==='res',pk=res&&Array.isArray(m.pk)?m.pk:null;
  const cards=m.L.map(c=>{const on=pk?pk.includes(c.k):VSel.includes(c.k);return `<button type="button" class="c2v-c${on?' sel':''}${pk&&!on?' out':''}" data-c2v="${esc(c.k)}"${res?' disabled':''}><i>${c.e}</i><span><b>${esc(c.n)}</b><small>${esc(c.d)}</small></span></button>`}).join('');
  let st;if(pk)st=`<em>¡Se quedan!</em>${pk.map(k=>{const c=m.L.find(x=>x.k===k)||{};return (c.e||'')+' '+esc(c.n||k)}).join(' y ')}`;
  else if(res)st='<em>¡Votación cerrada!</em>La ruleta está decidiendo…';
  else if(VSel.length>=2)st=`<em>¡Listo, votaste!</em>Esperando a tu equipo… (${m.nv||0} de ${m.nt||1})`;
  else st=`Toca ${2-VSel.length===2?'2 comodines':'1 más'}`;
  const h=`<div class="c2v-in"><h3>🃏 Escoge 2 comodines</h3><p>${esc(m.tn||'Tu equipo')} · tu equipo vota junto.${res?'':' Faltan <b class="c2v-n">15</b> s'}</p><div class="c2v-cs">${cards}</div><div class="c2v-bar"><i></i></div><div class="c2v-st">${st}</div></div>`;
  if(d._h!==h){d._h=h;d.innerHTML=h}d.hidden=false}
document.addEventListener('click',e=>{const b=e.target.closest('#c2v [data-c2v]');if(!b||!VT||VT.st==='res')return;const k=b.dataset.c2v,i=VSel.indexOf(k);
  if(i>=0)VSel.splice(i,1);else{VSel.push(k);if(VSel.length>2)VSel.shift()}
  B.psend({t:'x',k:'c2',a:'vote',c:VSel.slice(),pt:performance.now()},1);try{navigator.vibrate&&navigator.vibrate(20)}catch(e){}vDraw();vTick()});
window.__c2={get st(){return ST},draw,get vt(){return VT},get vsel(){return VSel}};
})();
