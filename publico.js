/* ===================== MODO PÚBLICO EN EL CELULAR (plan grande, dic 2026; demo SIN publicar) =====================
   Para quien entra a «Solo ver» cuando la tele tiene prendido el modo público: en cada ronda vota qué equipo se la lleva
   (+10 fichas si le atina) y, cuando un equipo pide ayuda (👉 Señalar o 🙋 Comodín del público), escribe lo que cree.
   La tele manda {t:'x',k:'pub',st} y el celular contesta {t:'x',k:'pub',a:'vote'|'help'}. Usa window.__bt (app.js). */
(()=>{const B=window.__bt;if(!B)return;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HX=window.__btXh=window.__btXh||{};
let V=null,H=null,HT=0;
function card(){let c=$('#pubc');const v=$('#v-play');if(!v)return null;if(!c){c=document.createElement('section');c.id='pubc';c.className='pubc';const pb=$('#v-play .pbar');pb?pb.after(c):v.prepend(c)}return c}
function drawV(){const c=card();if(!c)return;if(!V){c.hidden=true;return}c.hidden=false;
  c.innerHTML=`<b>👀 ¿Quién se lleva esta ronda?</b><small>${V.open?'Si le atinas te ganas 10 <i class=coin></i>':'🔒 Ya no se puede cambiar'}</small><div class="pub-v">${[0,1].map(t=>`<button type="button" data-pv="${t}" class="${V.v===t?'on':''}"${V.open?'':' disabled'}>${esc(V.tn[t]||'')}</button>`).join('')}</div>`}
HX.pub=m=>{if(!m)return;
  if(m.st==='vote'){V={id:m.id,tn:Array.isArray(m.tn)?m.tn:['',''],open:1,v:-1};drawV();try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}return}
  if(m.st==='voted'){if(V&&V.id===m.id){V.v=m.v;drawV()}return}
  if(m.st==='vclose'){if(V&&V.id===m.id){V.open=0;drawV()}return}
  if(m.st==='res'){if(V&&V.id===m.id){V=null;drawV()}if(m.win&&m.c>0){B.coinAdd(m.c);B.toast(`🎉 ¡Le atinaste! Ganó ${m.tn}: +${m.c} <i class=coin></i>`)}else B.toast(`Esta vez no: ganó ${m.tn}`);return}
  if(m.st==='help'){H={id:m.id,end:performance.now()+(m.sec||12)*1000};helpShow(m);return}
  if(m.st==='hend'){if(H&&H.id===m.id)helpHide();return}};
document.addEventListener('click',e=>{const b=e.target.closest('#pubc [data-pv]');if(!b||!V||!V.open)return;B.psend({t:'x',k:'pub',a:'vote',id:V.id,v:+b.dataset.pv},1)});
function helpShow(m){let d=$('#pubh');if(!d){d=document.createElement('div');d.id='pubh';d.className='pubh';d.setAttribute('role','dialog');document.body.appendChild(d)}
  d.innerHTML=`<form class="pubh-c" autocomplete="off"><b>${m.kind==='sn'?`👉 ¡Te señalaron! ${esc(m.tn)} te piden ayuda`:`🙋 ${esc(m.tn)} le preguntan al público`}</b><p>${esc(m.q||'')}</p><input id="pubhi" maxlength="40" placeholder="¿Qué dijo la gente?" aria-label="Tu respuesta"><button type="submit">Mandar</button><small id="pubhs"></small></form>`;
  d.hidden=false;try{navigator.vibrate&&navigator.vibrate([40,30,40])}catch(e){}const i=$('#pubhi');if(i)try{i.focus()}catch(e){}
  clearInterval(HT);HT=setInterval(()=>{if(!H){clearInterval(HT);return}const s=Math.max(0,Math.ceil((H.end-performance.now())/1000));const x=$('#pubhs');if(x)x.textContent=`Te quedan ${s} s`;if(s<=0)helpHide()},250)}
function helpHide(){H=null;clearInterval(HT);const d=$('#pubh');if(d)d.hidden=true}
document.addEventListener('submit',e=>{if(!e.target.closest('#pubh'))return;e.preventDefault();const i=$('#pubhi');if(!H||!i||!i.value.trim())return;
  B.psend({t:'x',k:'pub',a:'help',id:H.id,txt:i.value.trim()},1);B.toast('¡Listo! Ya les llegó tu ayuda');helpHide()});
window.__pub={get v(){return V},get h(){return H}};
})();
