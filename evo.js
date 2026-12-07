/* ===================== COSMÉTICOS QUE EVOLUCIONAN EN EL CELULAR (plan grande, dic 2026; demo SIN publicar) =====================
   1) MAESTRÍA de las auras legendarias o más (las de rareza, las de logros y las de la tienda): 3 niveles.
      Se gana jugando con el aura puesta (al terminar cada partida de 2 rondas o más): jugar +3, ganar +4, cada atinada +1
      (hasta 5) y el «reto de su tema» +4 cada vez (hasta 16): el aura de un logro, lo de ese logro; la legendaria de
      rareza, ganar botones; la mítica, atinar la #1; la secreta, robos; las de la tienda, atinar respuestas.
      Nivel 2 (60 de maestría): se le agrega una capa de luz. Nivel 3 (180): luz más fuerte y se escoge el color de energía.
      Se puede enseñar un nivel más bajo. PF.ms = {aura: puntos}; PF.msp = {l, c} (lo que quieres enseñar) y PF.eq.ms es lo
      que se enseña de verdad con el aura que traes (eso lo ve la tele).
   2) RACHA EN LA PARTIDA: la tele manda {t:'x',k:'rx',s} (0 a 3) y aquí se enciende tu aura en 3 pasos con su medidor.
   Usa window.__bt (app.js) y lo de logros.js (RAR, LGM, LGAU, lgVal, lgKept, MSCOL, msCls). */
(()=>{const B=window.__bt;if(!B||typeof msCls!=='function')return;const PF=B.PF;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HX=window.__btXh=window.__btXh||{};
const MSL=[0,60,180],GAIN={g:3,w:4,h:1,hm:5,th:4,thm:16};
/* la llave de maestría del aura (vacía si no es legendaria o más) */
function auKey(a){if(Number.isInteger(a))return a>=4&&a<RAR.length?'r'+a:'';if(typeof a!=='string'||!a)return '';
  if(a===CRE.a||a===CREB.a)return a;if(lgAu(a))return lgKept(PF,a.slice(3))>=4?a:'';const s=shopIt('au',a);return s&&s.r>=4?a:''}
function theme(k){if(k.slice(0,3)==='lg_'){const l=LGM[k.slice(3)];if(l)return{n:l.d,v:p=>+lgVal(p,l)||0}}
  if(k==='r4')return{n:'Gana el botón',v:p=>+(p.c||{}).bz||0};if(k==='r5')return{n:'Atina la respuesta #1',v:p=>+(p.c||{}).ones||0};
  if(k==='r6')return{n:'Haz robos',v:p=>+(p.c||{}).steals||0};return{n:'Atina respuestas',v:p=>+(p.c||{}).hits||0}}
const ms=()=>{PF.ms=PF.ms&&typeof PF.ms==='object'&&!Array.isArray(PF.ms)?PF.ms:{};return PF.ms};
const lvOf=x=>x>=MSL[2]?3:x>=MSL[1]?2:1;
const pref=()=>{PF.msp=msClean(PF.msp||{l:3,c:0});return PF.msp};
/* lo que se enseña con el aura que traes puesta */
function sync(send){const k=auKey(PF.eq.a),p=pref(),l=k?Math.min(p.l,lvOf(ms()[k]||0)):1,o={l,c:l>=3?p.c:0},old=JSON.stringify(PF.eq.ms||{});PF.eq.ms=o;
  if(JSON.stringify(o)!==old){B.pfSave();if(send)try{B.meSend()}catch(e){}}paint()}
/* el aura con su nivel en los lugares del celular donde se ve tu animalito */
/* (app.js ya les pone msCls a tus animalitos; aquí van los que ya estaban dibujados y la racha en #me) */
function paint(){const c=msCls(PF.eq).trim().split(/\s+/).filter(Boolean);
  ['#me .me-av','#profav','#vsav','#hiav','.md-av'].forEach(q=>{const e=$(q);if(!e)return;['aum2','aum3','aumc1','aumc2','aumc3','aumc4','rx1','rx2','rx3'].forEach(x=>e.classList.remove(x));c.forEach(x=>e.classList.add(x));if(q==='#me .me-av'&&RX)e.classList.add('rx'+RX)})}
/* base del reto de su tema: se toma al empezar la partida (o al terminar la anterior) */
let BASE=null;
function snap(){const k=auKey(PF.eq.a);BASE=k?{k,v:theme(k).v(PF),h:+(PF.c.hits||0),code:B.P.code||''}:null}
setInterval(()=>{try{if(['arm','wait','go'].includes(B.P.phase)&&(!BASE||BASE.code!==(B.P.code||'')||BASE.k!==auKey(PF.eq.a)))snap()}catch(e){}},2000);
/* al terminar la partida (lo llama app.js con el aviso «gend», por medio de diario.js) */
{const g0=window.__diaGend;window.__diaGend=v=>{try{if(g0)g0(v)}catch(e){}try{gend(v||{})}catch(e){}}}
let LAST=null;
function gend(v){RX=0;paint();const k=auKey(PF.eq.a);if(!k||(v.rd!=null&&v.rd<2)){snap();return}
  const M=ms(),x0=M[k]||0,l0=lvOf(x0),th=theme(k),tv=th.v(PF),dt=BASE&&BASE.k===k?Math.max(0,tv-BASE.v):0;
  const h=BASE&&BASE.k===k?Math.min(GAIN.hm,Math.max(0,(+PF.c.hits||0)-BASE.h)):0,add=GAIN.g+(v.won?GAIN.w:0)+h*GAIN.h+Math.min(GAIN.thm,dt*GAIN.th);
  M[k]=x0+add;const l1=lvOf(M[k]);LAST={k,add,dt,l0,l1};B.pfSave();snap();
  if(l1>l0){const p=pref();if(p.l<l1){p.l=l1;PF.msp=p}try{B.UNQ.push({id:'ms',r:4,ic:'✨',lab:'¡Tu aura evolucionó!',n:`Maestría nivel ${l1}`,d:l1>=3?'Ahora brilla más fuerte y puedes escoger su color de energía en el vestidor.':'Le salió una capa de luz. Sigue jugando con ella para el nivel 3.',x:''});B.unlNext()}catch(e){}}
  else B.toast(`✨ Maestría del aura: +${add}`);sync(1)}
/* ===== en el vestidor (categoría Aura): la barra de maestría, el nivel que enseñas y el color ===== */
function box(){const d=$('#profeq [data-cat="a"]');if(!d||d.hidden){return}const k=auKey(PF.eq.a);let b=$('#msbox',d);
  if(!k){if(b)b.remove();return}
  const x=ms()[k]||0,l=lvOf(x),p=pref(),nx=l<3?MSL[l]:null,pc=nx?Math.round((x-MSL[l-1])/(nx-MSL[l-1])*100):100,th=theme(k),cur=PF.eq.ms||{l:1,c:0};
  const h=`<b class="ms-h">✨ Maestría de tu aura · nivel ${l}</b><button type="button" class="ghost sm ms-pv" data-msprev>👁 Ver los 3 niveles</button><div class="rkres-bar ms-bar"><i style="width:${pc}%"></i></div><small>${nx?`${x} / ${nx} para el nivel ${l+1}`:`${x} · ¡nivel máximo!`}</small>
    <p class="ms-r">Se gana jugando con ella puesta: jugar +${GAIN.g} · ganar +${GAIN.w} · cada atinada +1 · <b>reto de su tema</b>: ${esc(th.n)} (+${GAIN.th} cada vez).</p>
    <div class="ms-ops"><span>Enseñar:</span>${[1,2,3].map(i=>`<button type="button" class="md-op ms-l${cur.l===i?' on':''}" data-msl="${i}"${i>l?' disabled':''}>${i>l?'🔒 ':''}Nivel ${i}</button>`).join('')}</div>
    ${l>=3?`<div class="ms-ops"><span>Energía:</span>${MSCOL.map((c,i)=>`<button type="button" class="md-op ms-c${(cur.c|0)===i?' on':''}" data-msc="${i}" style="--rc:${c.c}"><i style="background:${c.c}"></i>${esc(c.n)}</button>`).join('')}</div>`:`<small class="ms-n">En el nivel 3 escoges el color de su energía.</small>`}`;
  /* debajo de la lista (v88): así las auras no se mueven al cambiar de una con maestría a una sin ella */
  if(!b){b=document.createElement('div');b.id='msbox';b.className='pcard msbox';const ch=$('.prof-chips',d);ch?ch.after(b):d.append(b)}
  if(b._h!==h){b._h=h;b.innerHTML=h}}
document.addEventListener('click',e=>{const l=e.target.closest('#msbox [data-msl]');if(l&&!l.disabled){const p=pref();p.l=+l.dataset.msl;PF.msp=p;sync(1);box();return}
  const c=e.target.closest('#msbox [data-msc]');if(c){const p=pref();p.c=+c.dataset.msc;PF.msp=p;sync(1);box();return}
  if(e.target.closest('#profeq [data-g="a"],[data-vcat],[data-ptab],[data-prof],#tabbar'))setTimeout(()=>{sync(1);box()},80)});
{const eq=$('#profeq');if(eq&&window.MutationObserver)new MutationObserver(()=>{clearTimeout(box.t);box.t=setTimeout(()=>{box();paint()},30)}).observe(eq,{childList:true,subtree:false})}
/* ===== racha en la partida ===== */
let RX=0;
HX.rx=m=>{const s=Math.max(0,Math.min(3,(m&&m.s)|0));if(s>RX&&s>0){try{navigator.vibrate&&navigator.vibrate(s>=3?[40,30,60]:30)}catch(e){}B.toast(s>=3?'🔥🔥🔥 ¡Tu aura está al máximo!':`🔥 ¡Racha! Tu aura se enciende (${s}/3)`)}RX=s;paint();meter()};
function meter(){const me=$('#me');if(!me)return;let m=$('#rxm',me);if(!RX){if(m)m.remove();return}if(!m){m=document.createElement('span');m.id='rxm';m.className='rx-m';me.appendChild(m)}
  m.innerHTML=[1,2,3].map(i=>`<i class="${i<=RX?'on':''}">🔥</i>`).join('');m.setAttribute('aria-label',`Racha ${RX} de 3`)}
{const me=$('#me');if(me&&window.MutationObserver)new MutationObserver(()=>{clearTimeout(meter.t);meter.t=setTimeout(()=>{if(RX&&!$('#rxm'))meter();paint()},20)}).observe(me,{childList:true})}
sync(0);
window.__evo={get ms(){return ms()},auKey,lvOf,sync,box,get last(){return LAST},get rx(){return RX},theme:k=>theme(k).n,MSL};
})();
