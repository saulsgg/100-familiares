/* ===================== KAIJU «LAVA» EN LA TELE (entrega 3, set de noviembre) =====================
   El dibujo es el vector calcado de la imagen de Gemini, en el estilo de los animalitos (fuente/kaiju/: lava.svg y sus
   scripts), pasado a imágenes (img/kaiju/): lava.webp (el cuerpo), lava_glow.webp (solo lo que brilla: cristales,
   grietas, ojos y boca), lava_bloom.webp (ese brillo borroso, en chiquito), lava_rim.webp (luz de borde para cuando cae
   un rayo) y lava_head.webp (la cabeza, para el aura y la burbuja). KAI.lava = puntos clave en proporción de la imagen.
   - Entrada (ENT.X.kaiju, pantalla completa): tormenta con rayos; entra caminando con dos pisotones que hacen temblar la
     sala, ruge, los cristales se encienden de la cola a la cabeza, lanza el aliento de lava sobre el lugar vacío y, al
     irse el humo, ahí aparece la tarjeta (eso lo hace ENT a los .86 del tiempo).
   - Robo grande (TPFX.lava.steal): se asoma por la esquina de su equipo, quema el tablero con el aliento y los puntos
     vuelan a su marcador. No tapa toda la pantalla.
   - Ganar sin que les roben (TPFX.lava.win): sale, pisotón con rugido y se va.
   En modo ligero (teles viejas): sin caminar, sin partículas ni temblor (aparece, un destello y se va). */
var KAI={lava:{src:'img/kaiju/lava',w:902,h:1100,mouth:[0.7825,0.2520],tail:[0.0122,0.4540],feet:[[0.3119,0.9773],[0.8169,0.9463]],bl:[265,315,80]}};
function kaiPre(k){const K=KAI[k];if(!K.ld)K.ld=Promise.all(['','_glow','_bloom','_rim'].map(s=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>r(i);i.src=K.src+s+'.webp'})));return K.ld}
setTimeout(()=>{try{kaiPre('lava')}catch(e){}},2500);
const kR=(a,b)=>a+Math.random()*(b-a);
function kP(par,css,html,cls){const e=document.createElement('i');e.className='kai-p'+(cls?' '+cls:'');if(css)e.style.cssText+=css;if(html)e.innerHTML=html;par.appendChild(e);return e}
/* con varios cuadros, la curva va en cada tramo (si un cuadro trae la suya, se respeta) */
function kA(e,k,o){if(!e||!e.animate)return null;o=Object.assign({fill:'forwards',easing:'ease-out'},o);if(k.length>2){const ez=o.easing;o.easing='linear';k=k.map(f=>f.easing?f:Object.assign({easing:ez},f))}try{return e.animate(k,o)}catch(x){return null}}
function kShake(els,amp,dur){els.forEach(e=>{if(e&&e.animate)try{e.animate([{transform:'none'},{transform:`translate(${-amp}px,${amp*.7}px)`},{transform:`translate(${amp*.85}px,${-amp*.6}px)`},{transform:`translate(${-amp*.55}px,${amp*.45}px)`},{transform:`translate(${amp*.3}px,${-amp*.25}px)`},{transform:'none'}],{duration:dur})}catch(x){}})}
/* sonidos (hechos con el sintetizador de la tele, sin archivos) */
const KSND={
  stomp:t=>{osc(t,62,.55,'sine',.5,{to:28,tt:.5,wet:.35});noise(t,.42,.2,'lowpass',260,.8,{wet:.3});noise(t,.05,.07,'bandpass',900,1)},
  boom:t=>{osc(t,52,.9,'sine',.42,{to:24,tt:.8,wet:.5});noise(t,.8,.18,'lowpass',480,.7,{wet:.5})},
  roar:t=>{[0,1,2].forEach(i=>{try{const s=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();
      s.type='sawtooth';s.frequency.setValueAtTime(92+i*13,t);s.frequency.linearRampToValueAtTime(128+i*9,t+.32);s.frequency.exponentialRampToValueAtTime(52+i*6,t+1.3);s.detune.value=[0,8,-11][i];
      l.frequency.value=21+i*4;lg.gain.value=10;l.connect(lg);lg.connect(s.frequency);
      fl.type='lowpass';fl.Q.value=3;fl.frequency.setValueAtTime(420,t);fl.frequency.linearRampToValueAtTime(1500,t+.3);fl.frequency.exponentialRampToValueAtTime(340,t+1.35);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+.18);g.gain.setValueAtTime(.11,t+.85);g.gain.exponentialRampToValueAtTime(.0001,t+1.45);
      s.connect(fl);fl.connect(g);out(g,.45);s.start(t);l.start(t);s.stop(t+1.5);l.stop(t+1.5)}catch(e){}});
    noise(t,1.25,.11,'bandpass',650,.9,{wet:.4})},
  charge:t=>osc(t,70,.55,'sawtooth',.05,{to:360,tt:.55,lp:1400,wet:.3}),
  breath:t=>{try{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;fl.type='bandpass';fl.Q.value=.8;fl.frequency.setValueAtTime(450,t);fl.frequency.exponentialRampToValueAtTime(2300,t+.22);fl.frequency.exponentialRampToValueAtTime(800,t+.9);env(g,t,.28,.07,.85);s.connect(fl);fl.connect(g);out(g,.35);s.start(t,Math.random()*.5);s.stop(t+1.1)}catch(e){}osc(t,46,.9,'sine',.26,{to:34,wet:.3})},
  thunder:t=>{noise(t,.07,.16,'highpass',2600,.7,{wet:.3});noise(t+.04,1.5,.17,'lowpass',320,.6,{wet:.6});osc(t+.04,40,1.1,'sine',.15,{to:27,wet:.4})},
  sizzle:t=>noise(t,1,.05,'highpass',5200,.6,{wet:.2})};
function kSnd(n,d){try{if(S.mute||!ac())return;KSND[n](AC.currentTime+.02+(d||0)/1000)}catch(e){}}
/* el kaiju: capas (resplandor, cuerpo, brillo que late, brillo de carga, luz de borde). pt(p,x,y) = punto de la imagen
   en la pantalla con el kaiju en (x,y) */
function kaiMk(par,k,h,flip){const K=KAI[k],s=h/K.h,w=K.w*s,B=K.bl,d=document.createElement('div');d.className='kai-k';d.style.width=w+'px';d.style.height=h+'px';
  const bl=`left:${-B[2]*s}px;top:${-B[2]*s}px;width:${B[0]*4*s}px;height:${B[1]*4*s}px`;
  d.innerHTML=`<div class="kai-m"><div class="kai-f${flip?' kai-flip':''}"><img class="kai-bl" style="${bl}" src="${K.src}_bloom.webp" alt=""><img class="kai-b" src="${K.src}.webp" alt=""><img class="kai-g" src="${K.src}_glow.webp" alt=""><img class="kai-g2" src="${K.src}_glow.webp" alt=""><img class="kai-bl2" style="${bl}" src="${K.src}_bloom.webp" alt=""><img class="kai-r" src="${K.src}_rim.webp" alt=""></div></div>`;
  par.appendChild(d);const q=c=>d.querySelector('.'+c);
  return{el:d,m:q('kai-m'),bl:q('kai-bl'),g:q('kai-g'),g2:q('kai-g2'),bl2:q('kai-bl2'),r:q('kai-r'),w,h,s,flip,K,dir:flip?-1:1,
    pt:(p,x,y)=>[x+(flip?1-p[0]:p[0])*w,y+p[1]*h]}}
/* los cristales se encienden de la cola a la cabeza */
function kaiCharge(k,ms){const K=k.K,tl=K.tail,B=K.bl,c1=`${(tl[0]*100).toFixed(1)}% ${(tl[1]*100).toFixed(1)}%`,
    c2=`${((tl[0]*K.w+B[2])/(B[0]*4)*100).toFixed(1)}% ${((tl[1]*K.h+B[2])/(B[1]*4)*100).toFixed(1)}%`;
  kA(k.g2,[{opacity:1,clipPath:`circle(0% at ${c1})`},{opacity:1,clipPath:`circle(135% at ${c1})`}],{duration:ms,easing:'ease-in'});
  kA(k.bl2,[{opacity:.9,clipPath:`circle(0% at ${c2})`},{opacity:.9,clipPath:`circle(120% at ${c2})`}],{duration:ms,easing:'ease-in'});kSnd('charge')}
function kaiGlowOff(k,ms){[k.g2,k.bl2].forEach(e=>kA(e,[{opacity:e===k.g2?1:.9},{opacity:0}],{duration:ms}))}
/* rayo en el cielo (detrás del kaiju) y su luz en la orilla del kaiju */
function kBolt(bk,W,H,x,k){let y=-10,cx=x;const p=[[cx,y]];while(y<H*.48){y+=kR(H*.04,H*.09);cx+=kR(-W*.03,W*.03);p.push([cx,y])}
  const j=Math.floor(p.length/2),b=[p[j]];let bx=p[j][0],by=p[j][1];const bd=Math.random()<.5?-1:1;for(let i=0;i<3;i++){by+=kR(H*.03,H*.06);bx+=bd*kR(W*.01,W*.04);b.push([bx,by])}
  const D=L=>'M'+L.map(q=>q[0].toFixed(0)+' '+q[1].toFixed(0)).join('L'),d=D(p),db=D(b);
  const e=kP(bk,'',`<svg width="${W}" height="${H}"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="rgba(150,175,255,.4)" stroke-width="16"/><path d="${db}" stroke="rgba(150,175,255,.3)" stroke-width="8"/><path d="${d}" stroke="#fff" stroke-width="3.5"/><path d="${db}" stroke="#eef2ff" stroke-width="1.8"/></g></svg>`);
  kA(e,[{opacity:0},{opacity:1,offset:.05},{opacity:.15,offset:.25},{opacity:1,offset:.35},{opacity:0}],{duration:460});
  const f=kP(bk,`width:${W}px;height:${H}px;background:rgba(190,205,255,.28)`);kA(f,[{opacity:0},{opacity:1,offset:.05},{opacity:.1,offset:.3},{opacity:.7,offset:.38},{opacity:0}],{duration:460});
  if(k)kA(k.r,[{opacity:0},{opacity:1,offset:.06},{opacity:.25,offset:.3},{opacity:.9,offset:.38},{opacity:0}],{duration:560,fill:'none'});
  kSnd('thunder',90)}
/* polvo en los pies (al pisar) */
function kDust(fr,x,y,sz,col){for(let i=0;i<7;i++){const s=sz*kR(.5,1.1),e=kP(fr,`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,${col||'rgba(92,70,80,.85)'},rgba(60,44,52,0) 68%)`),dx=kR(-1,1)*sz*1.6;
    kA(e,[{transform:`translate(${x-s/2}px,${y-s/2}px) scale(.3)`,opacity:.9},{transform:`translate(${x-s/2+dx}px,${y-s/2-kR(.1,.6)*sz}px) scale(1.5)`,opacity:0}],{duration:kR(700,1100),easing:'cubic-bezier(.1,.7,.3,1)'})}
  const r=kP(fr,`width:${sz*3}px;height:${sz*.7}px;border-radius:50%;border:3px solid rgba(255,170,90,.55)`);
  kA(r,[{transform:`translate(${x-sz*1.5}px,${y-sz*.35}px) scale(.2)`,opacity:1},{transform:`translate(${x-sz*1.5}px,${y-sz*.35}px) scale(1.6)`,opacity:0}],{duration:650})}
/* ondas del rugido desde la boca */
function kRings(fr,x,y,sz,n){for(let i=0;i<(n||3);i++){const e=kP(fr,`width:${sz}px;height:${sz}px;border-radius:50%;border:${Math.max(2,sz*.04)}px solid rgba(255,190,120,.7);box-shadow:0 0 12px rgba(255,120,40,.5)`);
  kA(e,[{transform:`translate(${x-sz/2}px,${y-sz/2}px) scale(.15)`,opacity:.9},{transform:`translate(${x-sz/2}px,${y-sz/2}px) scale(2.4)`,opacity:0}],{duration:700,delay:i*190,fill:'both'})}}
/* el rugido: echa la cabeza para atrás y brilla todo */
function kRoar(k,fr,x,y,ms,shk){const[mx,my]=k.pt(k.K.mouth,x,y);kSnd('roar');
  kA(k.m,[{transform:'none'},{transform:`rotate(${-k.dir*2.4}deg) scale(1.025)`,offset:.22},{transform:`rotate(${-k.dir*1.8}deg) scale(1.02)`,offset:.8},{transform:'none'}],{duration:ms,fill:'none'});
  kA(k.g,[{opacity:.35},{opacity:1,offset:.25},{opacity:.85,offset:.8},{opacity:.4}],{duration:ms,fill:'none'});
  kA(k.bl,[{opacity:.5},{opacity:1,offset:.25},{opacity:.9,offset:.8},{opacity:.5}],{duration:ms,fill:'none'});
  kRings(fr,mx,my,k.h*.16,3);if(shk)kShake(shk,3,ms*.8)}
/* brasas que suben y ceniza que cae */
function kAmb(fr,W,H,ms,n){for(let i=0;i<n;i++){const up=i%3>0,s=up?kR(3,6):kR(2,4),x=kR(0,W),e=kP(fr,`width:${s}px;height:${s}px;border-radius:50%;background:${up?['#ffd27a','#ff8a1a','#ff5a1a'][i%3]:'#8a7f90'};${up?'box-shadow:0 0 8px #ff7a1a':''}`);
  kA(e,up?[{transform:`translate(${x}px,${H+10}px)`,opacity:0},{transform:`translate(${x+kR(-30,30)}px,${H*.6}px)`,opacity:1,offset:.3},{transform:`translate(${x+kR(-80,80)}px,${kR(H*.05,H*.4)}px)`,opacity:0}]
    :[{transform:`translate(${x}px,-10px)`,opacity:0},{transform:`translate(${x+kR(-20,40)}px,${H*.3}px)`,opacity:.7,offset:.4},{transform:`translate(${x+kR(-40,80)}px,${H*kR(.6,.95)}px)`,opacity:0}],
    {duration:kR(ms*.45,ms*.9),delay:kR(0,ms*.4),fill:'both',easing:'linear'})}}
/* el aliento de lava de (x0,y0) a (x1,y1). P = lista de [x,y] a donde apunta en el tiempo (para barrer). */
function kBeam(fr,mx,my,P,ms,H,lite){const L=P.map(p=>Math.hypot(p[0]-mx,p[1]-my)),A=P.map(p=>Math.atan2(p[1]-my,p[0]-mx)*180/Math.PI),M=Math.max.apply(null,L)+20,bh=Math.max(30,H*.085);
  const b=kP(fr,`left:${mx}px;top:${my-bh/2}px;width:${M}px;height:${bh}px;transform-origin:0 50%`,'<b class="kai-bm0"></b><b class="kai-bm1"></b>'+(lite?'':'<b class="kai-bm2"></b>'),'kai-bm');
  const f=[{transform:`rotate(${A[0]}deg) scaleX(0) scaleY(.4)`,opacity:1},{transform:`rotate(${A[0]}deg) scaleX(${L[0]/M}) scaleY(1)`,opacity:1,offset:.16}];
  const n=P.length;for(let i=1;i<n;i++)f.push({transform:`rotate(${A[i]}deg) scaleX(${L[i]/M}) scaleY(${i%2?1.15:.92})`,offset:.16+.66*i/(n-1)});
  if(n===1){f.push({transform:`rotate(${A[0]}deg) scaleX(${L[0]/M}) scaleY(1.15)`,offset:.4},{transform:`rotate(${A[0]}deg) scaleX(${L[0]/M}) scaleY(.92)`,offset:.6},{transform:`rotate(${A[0]}deg) scaleX(${L[0]/M}) scaleY(1.08)`,offset:.82})}
  f.push({transform:`rotate(${A[n-1]}deg) scaleX(${L[n-1]/M}) scaleY(0)`,opacity:.3});kA(b,f,{duration:ms,easing:'linear'});
  /* fogonazo en la boca */
  const r=H*.07,fl=kP(fr,`width:${r*2}px;height:${r*2}px;border-radius:50%;background:radial-gradient(circle,#fff,#ffe08a 22%,rgba(255,120,30,.7) 45%,rgba(255,80,0,0) 70%)`);
  kA(fl,[{transform:`translate(${mx-r}px,${my-r}px) scale(.3)`,opacity:0},{transform:`translate(${mx-r}px,${my-r}px) scale(1.2)`,opacity:1,offset:.12},{transform:`translate(${mx-r}px,${my-r}px) scale(.9)`,opacity:.9,offset:.5},{transform:`translate(${mx-r}px,${my-r}px) scale(1.1)`,opacity:.9,offset:.8},{transform:`translate(${mx-r}px,${my-r}px) scale(.4)`,opacity:0}],{duration:ms});
  if(lite)return;kSnd('breath');
  /* chispas que saltan del rayo */
  for(let i=0;i<26;i++){const t=kR(.15,1),j=Math.min(n-1,Math.floor(kR(0,n))),q=P[j],x=mx+(q[0]-mx)*t,y=my+(q[1]-my)*t,s=kR(3,7),a=Math.atan2(q[1]-my,q[0]-mx)+(Math.random()<.5?1:-1)*Math.PI/2,d=kR(20,90);
    const e=kP(fr,`width:${s}px;height:${s}px;border-radius:50%;background:${['#fff1b8','#ffcf5a','#ff8a1a'][i%3]};box-shadow:0 0 8px #ff8a1a`);
    kA(e,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+kR(20,70)}px) scale(.3)`,opacity:0}],{duration:kR(380,700),delay:ms*kR(.12,.75),fill:'both',easing:'cubic-bezier(.2,.7,.4,1)'})}}
/* donde pega: destello, onda expansiva, salpicadura de lava y humo que tapa el lugar */
function kImpact(fr,x,y,sz,ms,shk,smoke){kSnd('boom');if(shk)kShake(shk,7,420);
  const f=kP(fr,`width:${sz*2}px;height:${sz*2}px;border-radius:50%;background:radial-gradient(circle,#fff,#ffe9a8 20%,rgba(255,120,30,.8) 45%,rgba(255,60,0,0) 70%)`);
  kA(f,[{transform:`translate(${x-sz}px,${y-sz}px) scale(.2)`,opacity:1},{transform:`translate(${x-sz}px,${y-sz}px) scale(1.25)`,opacity:.9,offset:.35},{transform:`translate(${x-sz}px,${y-sz}px) scale(1.4)`,opacity:0}],{duration:520});
  const r=kP(fr,`width:${sz*2}px;height:${sz*2}px;border-radius:50%;border:5px solid rgba(255,200,120,.9);box-shadow:0 0 18px rgba(255,120,40,.8),inset 0 0 18px rgba(255,120,40,.6)`);
  kA(r,[{transform:`translate(${x-sz}px,${y-sz}px) scale(.1)`,opacity:1},{transform:`translate(${x-sz}px,${y-sz}px) scale(2.2)`,opacity:0}],{duration:720,easing:'cubic-bezier(.1,.8,.3,1)'});
  for(let i=0;i<14;i++){const a=kR(0,Math.PI*2),d=sz*kR(.6,1.5),s=kR(5,11),e=kP(fr,`width:${s}px;height:${s}px;border-radius:50%;background:${['#ffe07a','#ff9a2a','#ff5a12'][i%3]};box-shadow:0 0 10px #ff7a1a`);
    kA(e,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d*.6-sz*.4}px)`,opacity:1,offset:.45},{transform:`translate(${x+Math.cos(a)*d*1.2}px,${y+Math.sin(a)*d*.6+sz*.5}px) scale(.4)`,opacity:0}],{duration:kR(600,900),easing:'cubic-bezier(.2,.6,.6,1)'})}
  if(!smoke)return;const[w,h,dur]=smoke;
  for(let i=0;i<13;i++){const s=Math.max(h*1.7,110)*kR(.7,1.15),px=x+kR(-.55,.55)*w,py=y+kR(-.45,.45)*h,e=kP(fr,`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,rgba(74,60,76,.95),rgba(56,44,60,.8) 38%,rgba(40,30,44,0) 70%)`);
    kA(e,[{transform:`translate(${px-s/2}px,${py-s/2}px) scale(.3)`,opacity:0},{transform:`translate(${px-s/2}px,${py-s/2-10}px) scale(1)`,opacity:.95,offset:.2},{transform:`translate(${px-s/2+kR(-20,20)}px,${py-s/2-40}px) scale(1.25)`,opacity:.9,offset:.62},{transform:`translate(${px-s/2+kR(-40,40)}px,${py-s/2-kR(70,120)}px) scale(1.5)`,opacity:0}],{duration:dur*kR(.92,1.05),delay:kR(0,90),fill:'both'})}
  const g=kP(fr,`width:${w*1.3}px;height:${h*1.6}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,110,30,.75),rgba(255,60,0,0))`);
  kA(g,[{transform:`translate(${x-w*.65}px,${y-h*.8}px)`,opacity:1},{transform:`translate(${x-w*.65}px,${y-h*.8}px)`,opacity:.6,offset:.5},{transform:`translate(${x-w*.65}px,${y-h*.8}px)`,opacity:0}],{duration:dur*.8})}

/* ===== la entrada (pantalla completa). F = la capa que da ENT (la quita al terminar) ===== */
function kaiEnt(F,el,ms,o,lite){const K=KAI.lava,W=innerWidth,H=innerHeight,c=el.getBoundingClientRect(),tx=c.left+c.width/2,ty=c.top+c.height/2,sh=ms<2600,
    T=(t,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},t),room=o.room;kaiPre('lava');F.classList.add('kai-ent');
  /* tormenta: oscuro, con un hueco de luz donde va la tarjeta (para que se vea el lugar vacío) */
  const rx=Math.max(c.width*.85,200),ry=Math.max(c.height*1.7,120);
  const sky=kP(F,`width:${W}px;height:${H}px;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(110,26,8,.35)),radial-gradient(${rx}px ${ry}px at ${tx}px ${ty}px,rgba(12,5,16,.3),rgba(12,5,16,.45) 45%,rgba(7,3,11,.92) 100%)`);
  kA(sky,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.88},{opacity:0}],{duration:ms});
  const bk=kP(F,`width:${W}px;height:${H}px`),mid=kP(F,`width:${W}px;height:${H}px`),fr=kP(F,`width:${W}px;height:${H}px`);
  if(!lite)for(let i=0;i<4;i++){const cw=W*kR(.4,.7),ch=H*kR(.18,.3),cx=kR(-.2,.8)*W,e=kP(bk,`width:${cw}px;height:${ch}px;border-radius:50%;background:radial-gradient(closest-side,rgba(48,36,60,.9),rgba(30,20,40,0))`);
    kA(e,[{transform:`translate(${cx}px,${kR(-.12,.05)*H}px)`,opacity:0},{transform:`translate(${cx+W*.03}px,${kR(-.12,.05)*H}px)`,opacity:1,offset:.15},{transform:`translate(${cx+W*.08}px,${kR(-.12,.05)*H}px)`,opacity:1,offset:.85},{transform:`translate(${cx+W*.1}px,0px)`,opacity:0}],{duration:ms,easing:'linear'})}
  /* el kaiju en el lado contrario a la tarjeta, viendo hacia ella, con los pies casi en la orilla de abajo */
  const kh=Math.min(H*.94,W*.6/(K.w/K.h)),flip=tx<W/2,k=kaiMk(mid,'lava',kh,flip),kw=k.w,dir=k.dir,x=flip?W-kw*.97:-kw*.03,y=H-kh*.985;
  const fog=kP(fr,`width:${W}px;height:${H*.24}px;background:linear-gradient(180deg,rgba(26,12,24,0),rgba(26,12,24,.7) 55%,rgba(16,6,14,.9))`);
  kA(fog,[{transform:`translate(0,${H*.76}px)`,opacity:0},{transform:`translate(0,${H*.76}px)`,opacity:1,offset:.1},{transform:`translate(0,${H*.76}px)`,opacity:1,offset:.85},{transform:`translate(0,${H*.76}px)`,opacity:0}],{duration:ms});
  const shk=[F,room],at=f=>ms*f;
  if(lite){
    kA(k.el,[{transform:`translate(${x}px,${y}px)`,opacity:0},{transform:`translate(${x}px,${y}px)`,opacity:1,offset:.15},{transform:`translate(${x}px,${y}px)`,opacity:1,offset:.7},{transform:`translate(${x}px,${y}px)`,opacity:0,offset:.85},{transform:`translate(${x}px,${y}px)`,opacity:0}],{duration:ms});
    T(at(.2),()=>{const f=kP(bk,`width:${W}px;height:${H}px;background:rgba(190,205,255,.25)`);kA(f,[{opacity:1},{opacity:0}],{duration:300})});
    T(at(.42),()=>{const[mx,my]=k.pt(K.mouth,x,y);kBeam(fr,mx,my,[[tx,ty]],at(.18),H,true)});
    const g=kP(fr,`left:${c.left-40}px;top:${c.top-40}px;width:${c.width+80}px;height:${c.height+80}px;border-radius:40px;background:radial-gradient(closest-side,#ff8a1a,transparent)`);
    kA(g,[{opacity:0},{opacity:0,offset:.5},{opacity:.9,offset:.62},{opacity:.8,offset:.86},{opacity:0}],{duration:ms});return}
  kAmb(fr,W,H,ms,sh?14:30);
  T(at(.02),()=>kBolt(bk,W,H,flip?kR(W*.1,W*.4):kR(W*.6,W*.9),k));
  let tw;  /* cuándo termina de llegar */
  if(!sh){
    /* entra caminando: dos pasos, dos pisotones */
    const x0=x-dir*kw*.62,xm=x-dir*kw*.3,t0=at(.05),dw=at(.28);
    kA(k.el,[{transform:`translate(${x0}px,${y}px)`,opacity:0,easing:'ease-out'},{transform:`translate(${(x0+xm)/2}px,${y-kh*.035}px)`,opacity:.85,offset:.25,easing:'ease-in'},{transform:`translate(${xm}px,${y}px)`,opacity:1,offset:.5,easing:'ease-out'},
      {transform:`translate(${(xm+x)/2}px,${y-kh*.035}px)`,offset:.75,easing:'ease-in'},{transform:`translate(${x}px,${y}px)`}],{duration:dw,delay:t0,fill:'both'});
    kA(k.m,[{transform:`rotate(${dir*1.5}deg)`},{transform:`rotate(${-dir*1}deg)`,offset:.5},{transform:`rotate(${dir*1.2}deg)`,offset:.75},{transform:'none'}],{duration:dw,delay:t0,fill:'both',easing:'ease-in-out'});
    [[t0+dw*.5,0,xm],[t0+dw,1,x]].forEach(([t,f,xx])=>T(t,()=>{kSnd('stomp');kShake(shk,9,420);const p=k.pt(K.feet[f],xx,y);kDust(fr,p[0],Math.min(p[1],H-6),kh*.12);
      if(f)kDust(fr,k.pt(K.feet[0],xx,y)[0],H-6,kh*.08)}));
    tw=t0+dw;T(at(.4),()=>kBolt(bk,W,H,flip?kR(W*.05,W*.35):kR(W*.65,W*.95),k));
    T(at(.35),()=>kRoar(k,fr,x,y,at(.15),shk))}
  else{
    kA(k.el,[{transform:`translate(${x}px,${y+kh*.25}px)`,opacity:0},{transform:`translate(${x}px,${y}px)`,opacity:1}],{duration:at(.12),fill:'both'});
    T(at(.12),()=>{kSnd('stomp');kShake(shk,7,380);const p=k.pt(K.feet[1],x,y);kDust(fr,p[0],H-6,kh*.1)});tw=at(.12)}
  /* carga: los cristales se encienden de la cola a la cabeza */
  const tc=sh?at(.16):at(.47),dc=sh?at(.14):at(.13);T(tc,()=>kaiCharge(k,dc));
  /* el aliento sobre el lugar vacío */
  const tb=tc+dc,db=sh?at(.2):at(.17);
  T(tb,()=>{const[mx,my]=k.pt(K.mouth,x,y);kA(k.m,[{transform:'none'},{transform:`translate(${-dir*kw*.012}px,0) rotate(${-dir*1.2}deg)`,offset:.15},{transform:'none'}],{duration:db,fill:'none'});kBeam(fr,mx,my,[[tx,ty]],db,H,false)});
  T(tb+db*.16,()=>kImpact(fr,tx,ty,Math.max(c.height,70)*.9,ms,shk,[Math.max(c.width,120),Math.max(c.height,60),at(.86)-tb-db*.16+at(.1)]));
  T(tb+db,()=>kaiGlowOff(k,at(.12)));
  /* se va entre el humo */
  T(tb+db,()=>kA(k.el,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x-dir*kw*.14}px,${y+kh*.02}px)`,opacity:0}],{duration:Math.max(200,at(.92)-tb-db),easing:'ease-in'}));
  /* la luz en su lugar, como las demás entradas (y ahí aparece) */
  const g=kP(fr,`left:${c.left-40}px;top:${c.top-40}px;width:${c.width+80}px;height:${c.height+80}px;border-radius:40px;background:radial-gradient(closest-side,#ff8a1a,transparent)`);
  kA(g,[{opacity:0},{opacity:0,offset:.74},{opacity:.85,offset:.86},{opacity:0}],{duration:ms})}
if(window.ENT&&ENT.X)ENT.X.kaiju=kaiEnt;

/* ===== momentos en el tablero (sus propias capas) ===== */
function kLay(){const d=document.createElement('div');d.className='kai-l';d.setAttribute('aria-hidden','true');document.body.appendChild(d);return d}
/* robo grande: se asoma por la esquina de su equipo y quema el tablero; los puntos vuelan a su marcador */
function kaiSteal(o){return new Promise(res=>{const W=innerWidth,H=innerHeight,lite=!!o.lite,t=o.t===1?1:0,bd=$('#board'),sc=$('#ts'+t);
  if(!bd){res();return}const br=bd.getBoundingClientRect(),F=kLay(),T=(ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);kaiPre('lava');
  const K=KAI.lava,flip=t===1,kh=H*.9,k=kaiMk(F,'lava',kh,flip),kw=k.w,dir=k.dir,x=flip?W-kw*.82:-kw*.18,y=H-kh*.6,END=lite?1900:3100;
  setTimeout(()=>{F.remove();res()},END);
  const vg=kP(F,`width:${W}px;height:${H}px;background:radial-gradient(60% 85% at ${flip?100:0}% 100%,rgba(40,8,4,.65),rgba(40,8,4,0) 70%)`);
  kA(vg,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.8},{opacity:0}],{duration:END});k.el.parentNode.appendChild(k.el);
  const fr=kP(F,`width:${W}px;height:${H}px`),tiles=[...bd.querySelectorAll('.tile')].filter(e=>e.offsetWidth>0);
  if(lite){kA(k.el,[{transform:`translate(${x}px,${y}px)`,opacity:0},{transform:`translate(${x}px,${y}px)`,opacity:1,offset:.2},{transform:`translate(${x}px,${y}px)`,opacity:1,offset:.75},{transform:`translate(${x}px,${y}px)`,opacity:0}],{duration:END});
    T(500,()=>{const g=kP(fr,`left:${br.left}px;top:${br.top}px;width:${br.width}px;height:${br.height}px;border-radius:18px;background:rgba(255,110,30,.35);box-shadow:0 0 40px rgba(255,110,30,.6)`);kA(g,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:900})});return}
  kA(k.el,[{transform:`translate(${x+dir*-kw*.05}px,${y+kh*.45}px)`},{transform:`translate(${x}px,${y}px)`}],{duration:460,easing:'cubic-bezier(.2,.8,.3,1.05)',fill:'both'});kSnd('stomp');
  T(470,()=>kRoar(k,fr,x,y,480,[F]));T(900,()=>kaiCharge(k,180));
  /* barre el tablero de su lado al otro */
  const n0=[flip?br.right-br.width*.12:br.left+br.width*.12,br.top+br.height*.3],n1=[flip?br.left+br.width*.12:br.right-br.width*.12,br.top+br.height*.72],P=[];
  for(let i=0;i<6;i++){const u=i/5;P.push([n0[0]+(n1[0]-n0[0])*u,n0[1]+(n1[1]-n0[1])*u])}
  const tb=1080,db=900;T(tb,()=>{const[mx,my]=k.pt(K.mouth,x,y);kBeam(fr,mx,my,P,db,H,false);kSnd('sizzle',300)});T(tb+db,()=>kaiGlowOff(k,300));
  /* las fichas se queman un poco (y se les quita solo) */
  tiles.forEach(e=>{const r=e.getBoundingClientRect(),cx=r.left+r.width/2,u=Math.max(0,Math.min(1,(cx-n0[0])/((n1[0]-n0[0])||1)));
    T(tb+db*(.16+.66*u),()=>{const s=kP(fr,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:12px;background:radial-gradient(ellipse at 50% 60%,rgba(24,8,4,.82),rgba(70,22,6,.6) 45%,rgba(255,110,30,.35) 78%,rgba(255,110,30,0));box-shadow:inset 0 0 16px rgba(255,120,30,.9),0 0 14px rgba(255,90,20,.6)`);
      kA(s,[{opacity:0},{opacity:1,offset:.06},{opacity:.85,offset:.45},{opacity:0}],{duration:2300});kShake([e],3,300);
      for(let i=0;i<3;i++){const q=kR(.2,.8),e2=kP(fr,`width:${r.height}px;height:${r.height}px;border-radius:50%;background:radial-gradient(circle,rgba(80,66,80,.7),rgba(60,50,60,0) 70%)`),px=r.left+r.width*q-r.height/2,py=r.top-r.height*.1;
        kA(e2,[{transform:`translate(${px}px,${py}px) scale(.4)`,opacity:0},{transform:`translate(${px}px,${py-r.height*.4}px) scale(1)`,opacity:.8,offset:.3},{transform:`translate(${px+kR(-10,10)}px,${py-r.height*1.4}px) scale(1.4)`,opacity:0}],{duration:kR(900,1300),delay:i*120,fill:'both'})}})});
  /* los puntos vuelan a su marcador como brasas */
  if(sc){const sr=sc.getBoundingClientRect(),sx=sr.left+sr.width/2,sy=sr.top+sr.height/2;
    for(let i=0;i<18;i++){const tl=tiles.length?tiles[i%tiles.length].getBoundingClientRect():br,fx=tl.left+tl.width*kR(.2,.8),fy=tl.top+tl.height*kR(.3,.7),s=kR(6,11),mx2=(fx+sx)/2+kR(-60,60),my2=Math.min(fy,sy)-kR(60,160);
      const e=kP(fr,`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,#fff6c8,#ffb02a 45%,#ff5a12);box-shadow:0 0 12px #ff8a1a`);
      kA(e,[{transform:`translate(${fx}px,${fy}px) scale(.4)`,opacity:0},{transform:`translate(${fx}px,${fy-10}px) scale(1)`,opacity:1,offset:.12},{transform:`translate(${mx2}px,${my2}px) scale(1)`,opacity:1,offset:.55,easing:'ease-in'},{transform:`translate(${sx}px,${sy}px) scale(.5)`,opacity:.9}],{duration:kR(700,950),delay:1650+i*45,fill:'both'})}
    T(2450,()=>{const g=kP(fr,`width:${sr.width*2}px;height:${sr.height*2.4}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,170,60,.9),rgba(255,90,20,0))`);kA(g,[{transform:`translate(${sx-sr.width}px,${sy-sr.height*1.2}px) scale(.4)`,opacity:1},{transform:`translate(${sx-sr.width}px,${sy-sr.height*1.2}px) scale(1.3)`,opacity:0}],{duration:600})})}
  /* se hunde */
  T(2350,()=>kA(k.el,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x-dir*kw*.05}px,${y+kh*.5}px)`,opacity:0}],{duration:650,easing:'ease-in'}))})}
/* ganar sin que les roben: sale, pisotón con rugido, y se va */
function kaiWin(o){return new Promise(res=>{const W=innerWidth,H=innerHeight,lite=!!o.lite,t=o.t===1?1:0,F=kLay(),T=(ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);kaiPre('lava');
  const K=KAI.lava,flip=t===1,kh=H*.9,END=lite?1800:3300;setTimeout(()=>{F.remove();res()},END);
  const sky=kP(F,`width:${W}px;height:${H}px;background:linear-gradient(180deg,rgba(7,3,11,.86),rgba(16,6,20,.7) 60%,rgba(90,20,8,.6))`);
  kA(sky,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.8},{opacity:0}],{duration:END});
  const bk=kP(F,`width:${W}px;height:${H}px`),k=kaiMk(F,'lava',kh,flip),kw=k.w,dir=k.dir,x=W/2-kw/2+(flip?1:-1)*W*.12,y=H-kh*.985,fr=kP(F,`width:${W}px;height:${H}px`);
  if(lite){kA(k.el,[{transform:`translate(${x}px,${y}px)`,opacity:0},{transform:`translate(${x}px,${y}px)`,opacity:1,offset:.2},{transform:`translate(${x}px,${y}px)`,opacity:1,offset:.75},{transform:`translate(${x}px,${y}px)`,opacity:0}],{duration:END});
    T(450,()=>{const f=kP(bk,`width:${W}px;height:${H}px;background:rgba(190,205,255,.25)`);kA(f,[{opacity:1},{opacity:0}],{duration:300})});return}
  kAmb(fr,W,H,END,24);T(120,()=>kBolt(bk,W,H,flip?kR(W*.08,W*.3):kR(W*.7,W*.92),k));
  kA(k.el,[{transform:`translate(${x}px,${H}px)`},{transform:`translate(${x}px,${y}px)`}],{duration:650,delay:180,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'});
  /* toma impulso y pisa */
  kA(k.m,[{transform:'none'},{transform:`translateY(${-kh*.03}px) rotate(${-dir*1.5}deg)`,offset:.6,easing:'ease-in'},{transform:'scale(1.02,.975)',offset:.85},{transform:'none'}],{duration:500,delay:850,fill:'none'});
  const shk=[F,$('#marq'),$('.l2-score')];
  T(1270,()=>{kSnd('stomp');kSnd('boom');kShake(shk,12,520);K.feet.forEach(p=>{const q=k.pt(p,x,y);kDust(fr,q[0],Math.min(q[1],H-8),kh*.13)});
    const r=kP(fr,`width:${W*.9}px;height:${H*.12}px;border-radius:50%;border:4px solid rgba(255,160,80,.6);box-shadow:0 0 20px rgba(255,110,30,.5)`);kA(r,[{transform:`translate(${W*.05}px,${H*.9}px) scale(.1)`,opacity:1},{transform:`translate(${W*.05}px,${H*.9}px) scale(1.3)`,opacity:0}],{duration:800})});
  T(1420,()=>{kRoar(k,fr,x,y,1000,[F]);kaiCharge(k,450)});T(1700,()=>kBolt(bk,W,H,flip?kR(W*.7,W*.95):kR(W*.05,W*.3),k));T(2400,()=>kaiGlowOff(k,400));
  T(2500,()=>kA(k.el,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x}px,${y+kh*.12}px)`,opacity:0}],{duration:650,easing:'ease-in'}))})}
TPFX.lava={steal:kaiSteal,win:kaiWin};
window.__j.kai={K:KAI,pre:kaiPre,ent:kaiEnt,steal:kaiSteal,win:kaiWin};
