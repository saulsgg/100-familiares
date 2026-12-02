/* ===================== FINAL: GANADOR, PREMIO Y MEDALLAS (igual en la pantalla grande y en cada celular) ===================== */
const CROWN='<svg class="j-crown" viewBox="0 0 100 70" aria-hidden="true"><path d="M8 60 14 16l22 22L50 6l14 32 22-22 6 44z" fill="#ffc42e" stroke="#fff3c4" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="14" r="6" fill="#ff2e88"/><circle cx="50" cy="6" r="6" fill="#14b8a6"/><circle cx="86" cy="14" r="6" fill="#8b5cf6"/><rect x="8" y="58" width="84" height="10" rx="4" fill="#e0a200"/></svg>';
let FINRUN=0;
var FINPICF=null;function finShow(f){const run=++FINRUN,box=$('#fin'),w=f.w,[a,b]=f.sc;box.hidden=false;if(f!==FINPICF){$('#finpic').hidden=true;$('#finpicimg').removeAttribute('src')}box.classList.toggle('tie',w<0);box.style.setProperty('--tc',w>=0?TCOL[w]:'#ff2e88');
  $('#fincr').innerHTML=w>=0?CROWN:'';$('#finav').innerHTML=w>=0?avSVG(AV[w]):`${avSVG(AV[0])}${avSVG(AV[1])}`;
  $('#finw').textContent=w<0?'¡Empate!':`¡Ganaron ${losN(w)}!`;$('#finsc').textContent=`${NAMES[0]} ${a} · ${NAMES[1]} ${b}`;
  const pz=$('#finpz');pz.hidden=!(f.prize&&w>=0);$('#finpzt').textContent=f.prize||'';
  const list=$('#meds');list.innerHTML='';$('#finmt').hidden=!f.meds.length;
  if(!RM()){$('.j-fin-in',box).animate([{opacity:0,transform:'scale(.85) translateY(30px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.2,.9,.3,1.1)'});
    $('#finav').animate([{transform:'scale(0) rotate(-30deg)'},{transform:'scale(1.25) rotate(8deg)',offset:.6},{transform:'none'}],{duration:800,delay:200,fill:'backwards',easing:'cubic-bezier(.3,1.5,.5,1)'})}
  sfr('medf',.22);
  if(f.prize&&w>=0)later(900,()=>{if(run!==FINRUN)return;if(!RM())pz.animate([{opacity:0,transform:'scale(.4) rotate(-6deg)'},{opacity:1,transform:'scale(1.12) rotate(2deg)',offset:.6},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.3,1.5,.5,1)'});sparks(pz,18,true);sfr('pts',.7)});
  $('#finmo').hidden=true;$('#mos').innerHTML='';const mo=Array.isArray(f.mo)?f.mo:[];
  if(mo.length)later(1500+f.meds.length*1300+500,()=>{if(run!==FINRUN)return;$('#finmo').hidden=false;mo.forEach((x,k)=>later(k*700,()=>{if(run!==FINRUN)return;const el=document.createElement('div');el.className='j-mo';
    el.innerHTML=`<span>${x.ic}</span><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div>`;$('#mos').appendChild(el);sfr('pts',.5);el.scrollIntoView({block:'nearest',behavior:RM()?'auto':'smooth'});
    if(!RM())el.animate([{opacity:0,transform:'translateY(20px) scale(.95)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'})}))});
  f.meds.forEach((m,k)=>later(1500+k*1300,()=>{if(run!==FINRUN)return;const el=document.createElement('div');el.className='l2-med on';
    el.innerHTML=`<div class="l2-md" style="--mc:${m.c}"><i class="rb"></i><span class="dk">${m.ic}</span></div><div class="l2-mt"><b>${esc(m.t)}</b><small>${esc(m.d)}</small></div><span class="j-mav">${m.av&&AVM[m.av]?avSVG(m.av):m.tm>=0?avSVG(AV[m.tm]):''}</span>`;
    list.appendChild(el);sfr('med',.22);el.style.opacity=1;el.scrollIntoView({block:'nearest',behavior:RM()?'auto':'smooth'});
    if(!RM()){el.animate([{opacity:0,transform:'translateX(60px) scale(.9)'},{opacity:1,transform:'translateX(-6px) scale(1.02)',offset:.6},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)'});
      $('.dk',el).animate([{transform:'translateY(-40px) rotateY(900deg) scale(.6)'},{transform:'translateY(4px) rotateY(60deg) scale(1.1)',offset:.75},{transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.3,1)'})}
    later(700,()=>sparks($('.dk',el),12,true))}));
  /* animación larga: el anfitrión (o todos los jugadores) la pueden saltar; al terminar sola ya no hay nada que saltar */
  const endT=Math.max(1700+f.meds.length*1300,mo.length?2000+f.meds.length*1300+mo.length*700:0)+400;
  if(typeof longStart==='function'){longStart('fin',()=>finSkip(f));later(endT,()=>{if(run===FINRUN)longEnd()})}
  later(1700+f.meds.length*1300,()=>{if(run!==FINRUN)return;sfr('medf',.26);confetti();stage('win',{ms:5000});if(!RM())$('#finav').animate([{transform:'rotate(0)'},{transform:'rotate(360deg) scale(1.15)'},{transform:'none'}],{duration:900,easing:'cubic-bezier(.3,1.4,.5,1)'})})}
function finHide(){FINRUN++;$('#fin').hidden=true;if(typeof longEnd==='function')longEnd()}
/* saltar el final: se cancela lo que faltaba y aparecen de una vez todas las medallas y los momentos */
function finSkip(f){FINRUN++;const list=$('#meds');list.innerHTML='';
  f.meds.forEach(m=>{const el=document.createElement('div');el.className='l2-med on';el.style.opacity=1;
    el.innerHTML=`<div class="l2-md" style="--mc:${m.c}"><i class="rb"></i><span class="dk">${m.ic}</span></div><div class="l2-mt"><b>${esc(m.t)}</b><small>${esc(m.d)}</small></div><span class="j-mav">${m.av&&AVM[m.av]?avSVG(m.av):m.tm>=0?avSVG(AV[m.tm]):''}</span>`;list.appendChild(el)});
  const mo=Array.isArray(f.mo)?f.mo:[];$('#mos').innerHTML='';$('#finmo').hidden=!mo.length;
  mo.forEach(x=>{const el=document.createElement('div');el.className='j-mo';el.innerHTML=`<span>${x.ic}</span><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div>`;$('#mos').appendChild(el)});
  sfr('medf',.2)}

