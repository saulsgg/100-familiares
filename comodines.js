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
window.__c2={get st(){return ST},draw};
})();
