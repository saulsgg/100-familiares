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
function chip(c,pick){return `<button type="button" class="c2c${c.u?' used':''}${c.s&&pick?' sel':''}${c.c?' can':''}" data-c2="${esc(c.k)}" aria-label="${esc((pick?'Escoger ':'Usar ')+c.n)}"><i>${c.e}</i><b>${esc(c.n)}</b>${pick?`<small>${esc(c.d)}</small>`:`<small>${c.u?'Usado':c.c?'¡Ahora!':esc(c.d)}</small>`}</button>`}
function draw(){const cb=$('#cmdbar'),ac=$('#askcmd');let bar=$('#c2bar'),ab=$('#askc2');
  if(!bar&&cb){bar=document.createElement('div');bar.id='c2bar';bar.className='c2bar';bar.setAttribute('aria-label','Comodines nuevos');cb.after(bar)}
  if(!ab&&ac){ab=document.createElement('div');ab.id='askc2';ab.className='c2bar c2ask';ac.after(ab)}
  if(!bar)return;if(!ST){bar.hidden=true;if(ab)ab.hidden=true;return}
  const pick=!!ST.pick,h=`<span class="c2l">${pick?'🃏 Escojan 2 comodines':'🃏 Sus comodines'}${ST.rr?' · <em>⏩ les pusieron reloj rápido</em>':''}</span>`+ST.L.map(c=>chip(c,pick)).join('');
  if(bar._h!==h){bar._h=h;bar.innerHTML=h}bar.hidden=false;
  if(ab){const L=pick?[]:ST.L.filter(c=>c.c),ah=L.map(c=>chip(c,false)).join('');if(ab._h!==ah){ab._h=ah;ab.innerHTML=ah}ab.hidden=!L.length}}
document.addEventListener('click',e=>{const b=e.target.closest('.c2bar [data-c2]');if(!b||!ST)return;
  if(b.classList.contains('used')){B.toast('Ese comodín ya lo usaron en esta partida');return}
  if(ST.pick&&b.classList.contains('sel'))return;
  B.psend({t:'x',k:'c2',a:ST.pick?'pick':'use',c:b.dataset.c2,pt:performance.now()},1);
  if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)&&b.animate)b.animate([{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:220})});
window.__c2={get st(){return ST},draw};
})();
