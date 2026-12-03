/* ===================== ENTRADAS Y MOMENTOS DE LOS KAIJUS (muestra de la entrega 3) =====================
   Entradas de pantalla completa en la sala (~3.6–3.8 s): Lava, Dragón del trueno, Mecakaiju y Titán simio.
   Momentos en el tablero (solo quien trae puesto el set del 1er lugar; no tapan toda la pantalla): robo grande y ganar
   sin que les roben, de Lava y del Mecakaiju. Modo ligero: versión sencilla. Sonidos hechos con WebAudio. */
const KF=(()=>{
const $=s=>document.querySelector(s),R=(a,b)=>a+Math.random()*(b-a);
const mk=(h,html,css,cls)=>{const e=document.createElement('div');e.className='pt'+(cls?' '+cls:'');if(html)e.innerHTML=html;if(css)e.style.cssText+=css;h.appendChild(e);return e};
const an=(e,k,o)=>e.animate(k,Object.assign({fill:'both',easing:'ease-out'},o));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SV=(vb,body,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" overflow="visible" style="display:block">${body}</svg>`;
const rel=el=>{const a=el.getBoundingClientRect(),b=$('#tv').getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}};
const shake=(els,amp,ms)=>els.filter(Boolean).forEach(el=>an(el,[{transform:'none'},{transform:`translate(${-amp}px,${amp*.7}px)`},{transform:`translate(${amp*.85}px,${-amp*.6}px)`},{transform:`translate(${-amp*.5}px,${amp*.4}px)`},{transform:`translate(${amp*.3}px,${-amp*.2}px)`},{transform:'none'}],{duration:ms||420,fill:'none',easing:'linear'}));
const flash=(el,c,ms)=>an(el,[{boxShadow:`0 0 0 0 ${c}`},{boxShadow:`0 0 0 4px ${c},0 0 34px ${c}`,offset:.25},{boxShadow:'0 0 0 0 transparent'}],{duration:ms||700,fill:'none'});
const bgL=(F,bg,ms)=>{const e=mk(F,'',`left:0;top:0;width:1280px;height:720px;background:${bg}`);an(e,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:ms});return e};
/* un personaje con dos dibujos (normal / rugiendo) que se cambian */
function duo(F,a,b,W,H,css){const e=mk(F,`<div class="ka">${a}</div><div class="kb" style="position:absolute;left:0;top:0;opacity:0">${b}</div>`,`width:${W}px;height:${H}px;${css||''}`);
 e.roar=on=>{e.querySelector('.ka').style.opacity=on?0:1;e.querySelector('.kb').style.opacity=on?1:0};return e}
/* polvo, anillos, chispas */
function dust(F,x,y,n,c){for(let i=0;i<n;i++){const s=R(18,42),e=mk(F,'',`width:${s}px;height:${s}px;border-radius:50%;background:${c||'rgba(210,190,180,.75)'}`),dx=R(-120,120);
 an(e,[{transform:`translate(${x-s/2}px,${y-s/2}px) scale(.4)`,opacity:.9},{transform:`translate(${x-s/2+dx}px,${y-s/2-R(10,50)}px) scale(1.6)`,opacity:0}],{duration:R(600,900),easing:'cubic-bezier(.2,.7,.3,1)'})}}
function rings(F,x,y,n,c,size,ms,gap){for(let i=0;i<n;i++){const e=mk(F,'',`width:${size}px;height:${size}px;margin:${-size/2}px 0 0 ${-size/2}px;border-radius:50%;border:5px solid ${c}`);
 an(e,[{transform:`translate(${x}px,${y}px) scale(.15)`,opacity:.95},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:0}],{duration:ms||600,delay:i*(gap||140),easing:'ease-out'})}}
function sparks(F,x,y,n,cols,sp,ms){for(let i=0;i<n;i++){const c=cols[i%cols.length],s=R(4,9),e=mk(F,'',`width:${s}px;height:${s}px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}`),a=R(0,Math.PI*2),d=R(sp*.4,sp);
 an(e,[{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+R(10,40)}px)`,opacity:0}],{duration:R(ms*.6,ms),easing:'cubic-bezier(.1,.7,.3,1)'})}}
/* fuego artificial: rayitas que salen del centro */
function burst(F,x,y,c,L){for(let i=0;i<18;i++){const a=i*20+R(-5,5),e=mk(F,'',`left:${x}px;top:${y-2}px;width:${L}px;height:4px;border-radius:2px;transform-origin:0 50%;background:linear-gradient(90deg,${c}00,${c} 60%,#fff)`);
 an(e,[{transform:`rotate(${a}deg) translateX(0) scaleX(.1)`,opacity:1},{transform:`rotate(${a}deg) translateX(${L*.35}px) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${a}deg) translateX(${L*.9}px) scaleX(.2)`,opacity:0}],{duration:900,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'})}}
/* rayo en zigzag entre dos puntos (svg en toda la pantalla) */
function bolt(F,x0,y0,x1,y1,c,w,ms,delay,fork){const n=9,P=[[x0,y0]];for(let i=1;i<n;i++){const t=i/n;P.push([x0+(x1-x0)*t+R(-26,26),y0+(y1-y0)*t+R(-26,26)])}P.push([x1,y1]);
 let d='M'+P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L');if(fork){const m=P[5];d+=`M${m[0]} ${m[1]}L${m[0]+R(40,90)} ${m[1]+R(20,70)}M${P[3][0]} ${P[3][1]}L${P[3][0]-R(30,70)} ${P[3][1]+R(20,60)}`}
 const e=mk(F,`<svg width="1280" height="720" style="display:block;overflow:visible"><path d="${d}" stroke="${c}" stroke-width="${w*2.6}" fill="none" opacity=".35" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`,'left:0;top:0;width:1280px;height:720px;filter:drop-shadow(0 0 8px '+c+')');
 an(e,[{opacity:0},{opacity:1,offset:.08},{opacity:.25,offset:.25},{opacity:1,offset:.4},{opacity:0}],{duration:ms||420,delay:delay||0,easing:'linear'});return e}
/* ===================== SONIDOS (WebAudio) ===================== */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC};
function nz(c,d){const b=c.createBuffer(1,Math.max(1,c.sampleRate*d|0),c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;return s}
function env(c,g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
const SND={
 stomp(v=.6){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(38,t+.3);env(c,g,t,.01,v,.4);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.45);
  const n=nz(c,.25),f=c.createBiquadFilter(),g2=c.createGain();f.type='lowpass';f.frequency.value=400;env(c,g2,t,.005,v*.5,.25);n.connect(f).connect(g2).connect(c.destination);n.start(t)},
 roar(v=.45,d=1.1,hi){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';o2.type='square';
  const b=hi?160:72;o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*1.5,t+d*.3);o.frequency.linearRampToValueAtTime(b*.8,t+d);o2.frequency.setValueAtTime(b*.51,t);
  f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1400,t+d*.3);f.frequency.linearRampToValueAtTime(300,t+d);env(c,g,t,.08,v,d);
  const n=nz(c,d),gn=c.createGain();env(c,gn,t,.05,v*.6,d);n.connect(f);o.connect(f);o2.connect(f);f.connect(g).connect(c.destination);o.start(t);o2.start(t);n.start(t);o.stop(t+d);o2.stop(t+d)},
 fire(v=.35,d=.8){const c=ac();if(!c)return;const t=c.currentTime,n=nz(c,d),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.setValueAtTime(600,t);f.frequency.linearRampToValueAtTime(1800,t+d);f.Q.value=.6;env(c,g,t,.06,v,d);n.connect(f).connect(g).connect(c.destination);n.start(t)},
 thunder(v=.5){const c=ac();if(!c)return;const t=c.currentTime,n=nz(c,1.2),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.setValueAtTime(3000,t);f.frequency.exponentialRampToValueAtTime(200,t+1);env(c,g,t,.005,v,1.2);n.connect(f).connect(g).connect(c.destination);n.start(t)},
 laser(v=.25,d=.5){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(1600,t);o.frequency.exponentialRampToValueAtTime(500,t+d);env(c,g,t,.01,v,d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)},
 beep(v=.18){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=1320;env(c,g,t,.005,v,.09);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.1)},
 thrust(v=.35,d=1){const c=ac();if(!c)return;const t=c.currentTime,n=nz(c,d),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.value=900;env(c,g,t,.1,v,d);n.connect(f).connect(g).connect(c.destination);n.start(t)},
 boom(v=.5){SND.stomp(v);SND.thunder(v*.5)},
 punch(v=.5){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(55,t+.15);env(c,g,t,.004,v,.2);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.22)},
 screech(v=.16){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain(),f=c.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(1400,t);o.frequency.linearRampToValueAtTime(2100,t+.18);o.frequency.linearRampToValueAtTime(1100,t+.6);
  l.frequency.value=28;lg.gain.value=60;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=2600;env(c,g,t,.04,v,.65);o.connect(f).connect(g).connect(c.destination);o.start(t);l.start(t);o.stop(t+.7);l.stop(t+.7)},
 shimmer(v=.12){const c=ac();if(!c)return;const t=c.currentTime;[1760,2349,2637,3136].forEach((fq,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fq;env(c,g,t+i*.07,.01,v,.5);o.connect(g).connect(c.destination);o.start(t+i*.07);o.stop(t+i*.07+.55)})}};
const LITE=()=>document.documentElement.classList.contains('lite');
/* ===================== ENTRADAS (pantalla completa, en fila; ~3.6–3.8 s) ===================== */
/* LAVA: entra caminando con dos pisotones (tiembla la sala), ruge, echa su aliento de lava sobre el lugar vacío y al
   irse, del humo aparece la tarjeta del jugador */
async function lavaEnt(card,o){o=o||{};const F=$('#full'),RM=$('#shake'),D=3800,c=rel(card),tx=c.x+c.w*.5,ty=c.y+c.h*.5;F.innerHTML='';
 bgL(F,'radial-gradient(1000px 460px at 72% 118%,rgba(255,90,31,.62),rgba(122,20,8,.5) 45%,rgba(26,5,5,.72) 85%)',D);
 const H=430,W=H*240/254,k=H/254,Y=720-H+12;
 if(LITE()){const lv=mk(F,SV('0 0 240 254',KJ.lava.full('lla',{roar:1}),W,H),`width:${W}px;height:${H}px`);an(lv,[{transform:`translate(840px,${Y}px)`,opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:`translate(840px,${Y}px)`,opacity:0}],{duration:1600});
  await wait(900);card.classList.remove('hide');flash(card,'#ff8a1a',600);await wait(700);F.innerHTML='';return}
 const lv=duo(F,SV('0 0 240 254',KJ.lava.full('ela'),W,H),SV('0 0 240 254',KJ.lava.full('elb',{roar:1}),W,H),W,H);
 const X1=860;const walk=[[1320,0],[1190,-28,.2],[1090,0,.38],[1090,0,.5],[970,-28,.7],[X1,0,.88],[X1,0,1]];
 an(lv,walk.map(([x,dy,off])=>Object.assign({transform:`translate(${x}px,${Y+dy}px)`},off!=null?{offset:off}:{})),{duration:1050,easing:'linear',fill:'forwards'});
 [390,930].forEach((t,i)=>setTimeout(()=>{SND.stomp(.7);shake([RM,F],9-i*1,440);dust(F,(i?X1:1090)+W*.38,712,9);dust(F,(i?X1:1090)+W*.62,712,7)},t));
 const mx=X1+120*k,my=Y+124*k;
 setTimeout(()=>{lv.roar(1);SND.roar(.5,1.1);rings(F,mx,my,3,'rgba(255,240,220,.9)',320,700,160);shake([RM],4,700);
  an(lv.querySelector('.kb'),[{transform:'rotate(0)'},{transform:'rotate(-3deg)',offset:.2},{transform:'rotate(-3deg)',offset:.85},{transform:'rotate(0)'}],{duration:620,fill:'none'})},1150);
 /* aliento de lava: una franja de fuego de la boca al lugar */
 setTimeout(()=>{SND.fire(.4,.9);const dx=tx-mx,dy=ty-my,L=Math.hypot(dx,dy),A=Math.atan2(dy,dx)*180/Math.PI;
  const br=mk(F,'',`left:${mx}px;top:${my-26}px;width:${L}px;height:52px;transform-origin:0 50%;border-radius:40% 60% 60% 40%;
   background:linear-gradient(90deg,#fffbe0 0%,#ffd23f 12%,#ff8a1a 45%,#ff3d10 80%,rgba(255,61,16,.4));filter:blur(3px);box-shadow:0 0 30px #ff6a1a`);
  an(br,[{transform:`rotate(${A}deg) scaleX(0) scaleY(.4)`,opacity:1},{transform:`rotate(${A}deg) scaleX(1) scaleY(1)`,opacity:1,offset:.35},{transform:`rotate(${A}deg) scaleX(1) scaleY(1.15)`,opacity:1,offset:.55},{transform:`rotate(${A}deg) scaleX(1) scaleY(1)`,opacity:1,offset:.8},{transform:`rotate(${A}deg) scaleX(1) scaleY(.3)`,opacity:0}],{duration:850,easing:'linear'});
  for(let i=0;i<24;i++){const s=R(8,18),e=mk(F,'',`width:${s}px;height:${s}px;border-radius:50%;background:${['#fff1a8','#ffd23f','#ff8a1a'][i%3]};box-shadow:0 0 10px #ff6a1a`);
   an(e,[{transform:`translate(${mx}px,${my}px)`,opacity:1},{transform:`translate(${tx+R(-60,60)}px,${ty+R(-30,30)}px)`,opacity:.9,offset:.8},{transform:`translate(${tx+R(-90,90)}px,${ty-R(20,60)}px)`,opacity:0}],{duration:R(450,700),delay:R(0,420),easing:'ease-in'})}
  const gl=mk(F,'',`left:${tx-170}px;top:${ty-90}px;width:340px;height:180px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,240,180,.95),rgba(255,120,20,.7) 45%,rgba(255,60,10,0))`);
  an(gl,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.4},{opacity:.8,transform:'scale(1.1)',offset:.7},{opacity:0,transform:'scale(1.2)'}],{duration:1100,delay:250})},1700);
 /* humo y aparece la tarjeta */
 setTimeout(()=>{for(let i=0;i<16;i++){const s=R(60,130),e=mk(F,'',`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(closest-side,rgba(90,80,90,.95),rgba(60,50,60,.7) 60%,rgba(60,50,60,0))`);
   const x=tx+R(-c.w*.5,c.w*.5)-s/2,y=ty+R(-30,30)-s/2;an(e,[{transform:`translate(${x}px,${y}px) scale(.3)`,opacity:0},{transform:`translate(${x}px,${y-10}px) scale(1)`,opacity:1,offset:.3},{transform:`translate(${x+R(-30,30)}px,${y-R(50,110)}px) scale(1.5)`,opacity:0}],{duration:R(1100,1500),delay:R(0,200)})}},2350);
 setTimeout(()=>{card.classList.remove('hide');flash(card,'#ff8a1a',900);sparks(F,tx,ty,16,['#ffd23f','#ff8a1a'],120,800)},2950);
 /* se va */
 setTimeout(()=>{lv.roar(0);an(lv,[{transform:`translate(${X1}px,${Y}px) scaleX(1)`},{transform:`translate(${X1+10}px,${Y-24}px) scaleX(-1)`,offset:.25},{transform:`translate(${X1+170}px,${Y}px) scaleX(-1)`,offset:.55},{transform:`translate(1330px,${Y-20}px) scaleX(-1)`}],{duration:900,easing:'linear',fill:'forwards'})},2650);
 await wait(D);F.innerHTML=''}
/* DRAGÓN DEL TRUENO: tormenta; suben las tres cabezas rugiendo una por una y las tres le echan su rayo al lugar */
function drNeck(p,roar){return SV('0 0 200 520',`<path d="M100 520 C96 400 112 300 100 120" stroke="${KJ.LV?'#7a4a06':'#000'}" stroke-width="58" fill="none" stroke-linecap="round"/><path d="M100 520 C96 400 112 300 100 120" stroke="#f2b51f" stroke-width="48" fill="none" stroke-linecap="round"/>
  <path d="M84 480 q16 10 32 0 M86 420 q16 10 32 0 M88 360 q16 10 32 0 M90 300 q16 10 32 0 M90 240 q16 10 32 0" stroke="#d4920e" stroke-width="4" fill="none"/>${KJ.dragon.head(p,100,90,2.6,0,{roar})}`,170,442)}
async function dragonEnt(card,o){const F=$('#full'),RM=$('#shake'),D=3600,c=rel(card),tx=c.x+c.w*.5,ty=c.y+c.h*.5;F.innerHTML='';
 bgL(F,'radial-gradient(900px 500px at 70% 110%,rgba(47,120,255,.35),rgba(10,16,60,.75) 60%,rgba(4,6,24,.85))',D);
 const fl=mk(F,'','left:0;top:0;width:1280px;height:720px;background:#dff8ff;opacity:0');
 const strike=t=>setTimeout(()=>{an(fl,[{opacity:0},{opacity:.55,offset:.1},{opacity:0,offset:.3},{opacity:.35,offset:.45},{opacity:0}],{duration:420,fill:'none'});SND.thunder(.45)},t);
 if(LITE()){strike(200);setTimeout(()=>{card.classList.remove('hide');flash(card,'#7ff3ff',600)},700);await wait(1500);F.innerHTML='';return}
 const S=[[740,250,300],[1060,250,800],[900,130,1300]].map(([x,y,t],i)=>{const h=duo(F,drNeck('dn'+i,0),drNeck('dr'+i,1),170,442);
  an(h,[{transform:`translate(${x-85}px,760px) rotate(${(i-1)*-8}deg)`},{transform:`translate(${x-85}px,${y-20}px) rotate(${(i-1)*-8}deg)`,offset:.8},{transform:`translate(${x-85}px,${y}px) rotate(${(i-1)*-8}deg)`}],{duration:520,delay:t-400,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'});
  setTimeout(()=>{h.roar(1);SND.roar(.35,.8,1);strike(0);bolt(F,x,y+40,x+R(-80,80),-20,'#2fb8ff',4,420,0,1)},t+150);return{h,x,y}});
 setTimeout(()=>{S.forEach((s,i)=>bolt(F,s.x,s.y+60,tx,ty,'#2fb8ff',5,700,i*60,1));strike(0);shake([RM,F],7,500)},2000);
 setTimeout(()=>{card.classList.remove('hide');flash(card,'#7ff3ff',900);sparks(F,tx,ty,22,['#bff6ff','#7ff3ff','#ffe07a'],150,700)},2150);
 setTimeout(()=>S.forEach((s,i)=>{s.h.roar(0);an(s.h,[{transform:`translate(${s.x-85}px,${s.y}px) rotate(${(i-1)*-8}deg)`},{transform:`translate(${s.x-85}px,780px) rotate(${(i-1)*-8}deg)`}],{duration:600,delay:i*80,easing:'ease-in',fill:'forwards'})}),2800);
 await wait(D);F.innerHTML=''}
/* MECAKAIJU: aterriza con sus propulsores, escanea la sala con un láser rojo y le imprime su tarjeta de arriba a abajo */
function flames(W,H){return SV('0 0 240 254',`<defs><linearGradient id="kfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#7ff3ff"/><stop offset=".7" stop-color="#2f6bff"/><stop offset="1" stop-color="#2f6bff" stop-opacity="0"/></linearGradient></defs>
  ${[96,144].map(x=>`<path d="M${x-16} 248 Q${x} 330 ${x+16} 248Z" fill="url(#kfl)"><animate attributeName="d" values="M${x-16} 248 Q${x} 330 ${x+16} 248Z;M${x-14} 248 Q${x} 300 ${x+14} 248Z;M${x-16} 248 Q${x} 330 ${x+16} 248Z" dur=".12s" repeatCount="indefinite"/></path>`).join('')}`,W,H)}
async function mecaEnt(card,o){const F=$('#full'),RM=$('#shake'),D=3800,c=rel(card),tx=c.x+c.w*.5,ty=c.y+c.h*.5;F.innerHTML='';
 bgL(F,'linear-gradient(rgba(8,12,28,.78),rgba(16,24,48,.7))',D);
 const grid=mk(F,`<svg width="1280" height="720"><g stroke="#ff2d3d" stroke-width="1" opacity=".18">${[...Array(17)].map((_,i)=>`<path d="M${i*80} 0V720"/>`).join('')}${[...Array(10)].map((_,i)=>`<path d="M0 ${i*80}H1280"/>`).join('')}</g></svg>`,'left:0;top:0');an(grid,[{opacity:0},{opacity:1,offset:.3},{opacity:1,offset:.85},{opacity:0}],{duration:D});
 const H=430,W=H*240/254,k=H/254,X=880,Y=720-H+10;
 if(LITE()){const m=mk(F,SV('0 0 240 254',KJ.meca.full('lme'),W,H),`width:${W}px;height:${H}px`);an(m,[{transform:`translate(${X}px,${Y}px)`,opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:`translate(${X}px,${Y}px)`,opacity:0}],{duration:1600});
  await wait(900);card.classList.remove('hide');flash(card,'#ff2d3d',600);await wait(700);F.innerHTML='';return}
 const m=duo(F,SV('0 0 240 254',KJ.meca.full('ema'),W,H),SV('0 0 240 254',KJ.meca.full('emb',{roar:1}),W,H),W,H);
 const fm=mk(m,flames(W,H),`left:0;top:0;width:${W}px;height:${H}px`);
 SND.thrust(.35,1);an(m,[{transform:`translate(${X}px,-480px)`},{transform:`translate(${X}px,${Y-30}px)`,offset:.75},{transform:`translate(${X}px,${Y}px)`}],{duration:950,easing:'cubic-bezier(.15,.7,.3,1)',fill:'forwards'});
 setTimeout(()=>{an(fm,[{opacity:1},{opacity:0}],{duration:250,fill:'forwards'});SND.boom(.6);shake([RM,F],9,480);dust(F,X+W*.4,712,10,'rgba(180,190,210,.8)');dust(F,X+W*.6,712,10,'rgba(180,190,210,.8)')},930);
 const ex=X+120*k,ey=Y+86*k;
 /* escaneo: plano rojo que barre la sala y se detiene en el lugar */
 setTimeout(()=>{m.roar(1);SND.roar(.3,.6,1);setTimeout(()=>m.roar(0),600);SND.laser(.2,.9);const sc=mk(F,'','left:0;top:0;width:6px;height:720px;background:#ff2d3d;box-shadow:0 0 18px #ff2d3d,0 0 4px #fff');
  const pl=mk(F,'','left:0;top:0;width:1280px;height:720px;background:linear-gradient(90deg,rgba(255,45,61,0),rgba(255,45,61,.18))');
  an(sc,[{transform:'translateX(860px)'},{transform:'translateX(40px)',offset:.55},{transform:`translateX(${tx}px)`,offset:.95},{transform:`translateX(${tx}px)`,opacity:0}],{duration:900,easing:'ease-in-out',fill:'forwards'});
  an(pl,[{clipPath:'inset(0 420px 0 860px)',opacity:1},{clipPath:'inset(0 420px 0 40px)',opacity:1,offset:.55},{clipPath:`inset(0 ${1280-ex}px 0 ${tx}px)`,opacity:.6,offset:.95},{opacity:0}],{duration:900,easing:'ease-in-out',fill:'forwards'})},1150);
 setTimeout(()=>{SND.beep();const rt=mk(F,`<svg width="120" height="120" viewBox="-60 -60 120 120"><g fill="none" stroke="#ff2d3d" stroke-width="4"><circle r="34"/><path d="M0 -54V-22M0 54V22M-54 0H-22M54 0H22"/></g></svg>`,`left:${tx-60}px;top:${ty-60}px`);
  an(rt,[{transform:'scale(2) rotate(45deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1,offset:.4},{opacity:1,offset:.6},{opacity:0,offset:.7},{opacity:1,offset:.8},{transform:'scale(1)',opacity:0}],{duration:900});setTimeout(SND.beep,300)},2000);
 /* imprime: rayo del visor al lugar y la tarjeta sale de arriba a abajo */
 setTimeout(()=>{SND.laser(.22,.7);const dx=tx-ex,dy=ty-ey,L=Math.hypot(dx,dy),A=Math.atan2(dy,dx)*180/Math.PI;
  const bm=mk(F,'',`left:${ex}px;top:${ey-3}px;width:${L}px;height:6px;transform-origin:0 50%;background:linear-gradient(90deg,#fff,#ff2d3d 20%,#ff2d3d);box-shadow:0 0 14px #ff2d3d`);
  an(bm,[{transform:`rotate(${A}deg) scaleX(0)`,opacity:1},{transform:`rotate(${A}deg) scaleX(1)`,opacity:1,offset:.15},{transform:`rotate(${A}deg) scaleX(1)`,opacity:1,offset:.85},{transform:`rotate(${A}deg) scaleX(1)`,opacity:0}],{duration:900,fill:'forwards'});
  card.classList.remove('hide');an(card,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:700,delay:120,easing:'linear',fill:'backwards'}).onfinish=()=>{card.style.clipPath=''};
  const pl=mk(F,'',`left:${c.x-6}px;top:${c.y}px;width:${c.w+12}px;height:4px;background:#ff2d3d;box-shadow:0 0 12px #ff2d3d,0 0 3px #fff`);
  an(pl,[{transform:'translateY(0)',opacity:1},{transform:`translateY(${c.h}px)`,opacity:1,offset:.95},{opacity:0}],{duration:700,delay:120,easing:'linear'})},2550);
 setTimeout(()=>flash(card,'#ff2d3d',700),3350);
 setTimeout(()=>{SND.thrust(.3,.8);an(fm,[{opacity:0},{opacity:1}],{duration:120,fill:'forwards'});an(m,[{transform:`translate(${X}px,${Y}px)`},{transform:`translate(${X}px,${Y+10}px)`,offset:.15},{transform:`translate(${X}px,-520px)`}],{duration:750,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'})},3000);
 await wait(D);F.innerHTML=''}
/* TITÁN SIMIO: cae de un salto, se golpea el pecho tres veces y azota su hacha de cristal: la grieta corre por el piso
   hasta el lugar y de ahí sale la tarjeta */
async function simioEnt(card,o){const F=$('#full'),RM=$('#shake'),D=3600,c=rel(card),tx=c.x+c.w*.5,ty=c.y+c.h*.5;F.innerHTML='';
 bgL(F,'radial-gradient(900px 500px at 70% 110%,rgba(255,182,39,.25),rgba(30,16,40,.75) 55%,rgba(12,6,18,.85))',D);
 const H=440,W=H*240/254,k=H/254,X=840,Y=720-H+10;
 if(LITE()){const s=mk(F,SV('0 0 240 254',KJ.simio.full('lsi'),W,H),`width:${W}px;height:${H}px`);an(s,[{transform:`translate(${X}px,${Y}px)`,opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{transform:`translate(${X}px,${Y}px)`,opacity:0}],{duration:1600});
  await wait(900);card.classList.remove('hide');flash(card,'#ffb627',600);await wait(700);F.innerHTML='';return}
 const s=duo(F,SV('0 0 240 254',KJ.simio.full('esa'),W,H),SV('0 0 240 254',KJ.simio.full('esb',{pound:1,roar:1}),W,H),W,H);
 an(s,[{transform:`translate(1300px,760px)`},{transform:`translate(1060px,${Y-160}px)`,offset:.5},{transform:`translate(${X}px,${Y}px)`}],{duration:520,easing:'linear',fill:'forwards'});
 setTimeout(()=>{SND.stomp(.8);shake([RM,F],10,480);dust(F,X+W*.4,712,10);dust(F,X+W*.6,712,10)},520);
 const cx=X+120*k,cy=Y+150*k;
 [760,1010,1260].forEach((t,i)=>{setTimeout(()=>{s.roar(1);SND.punch(.6);rings(F,cx,cy,1,'rgba(255,220,160,.85)',260,450);shake([RM],4,220)},t);setTimeout(()=>s.roar(0),t+150)});
 setTimeout(()=>{SND.roar(.4,.7)},1300);
 /* azota el hacha */
 setTimeout(()=>an(s,[{transform:`translate(${X}px,${Y}px) rotate(0)`},{transform:`translate(${X}px,${Y}px) rotate(5deg)`,offset:.5},{transform:`translate(${X}px,${Y}px) rotate(-12deg)`,offset:.75},{transform:`translate(${X}px,${Y}px) rotate(-10deg)`}],{duration:480,easing:'ease-in',fill:'forwards'}),1550);
 setTimeout(()=>{SND.boom(.7);shake([RM,F],12,520);const gx=X+30,gy=702;sparks(F,gx,gy,20,['#fffbd0','#ffd23f','#ff8a1a'],160,700);
  const pts=[[gx,gy]];for(let i=1;i<=7;i++){const t=i/7;pts.push([gx+(tx-gx)*t+R(-18,18),gy+(ty-gy)*t+R(-14,14)])}pts[7]=[tx,ty];const d='M'+pts.map(p=>p.map(v=>v.toFixed(0)).join(' ')).join('L');
  const ck=mk(F,`<svg width="1280" height="720" style="display:block"><path d="${d}" stroke="#ff8a1a" stroke-width="16" fill="none" opacity=".45" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/><path d="${d}" stroke="#fffbd0" stroke-width="5" fill="none" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`,'left:0;top:0;filter:drop-shadow(0 0 8px #ffb627)');
  ck.querySelectorAll('path').forEach(p=>an(p,[{strokeDashoffset:100},{strokeDashoffset:0}],{duration:420,easing:'ease-in',fill:'forwards'}));an(ck,[{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1500,fill:'forwards'})},1880);
 setTimeout(()=>{card.classList.remove('hide');flash(card,'#ffb627',900);SND.shimmer(.12);for(let i=0;i<10;i++){const e=mk(F,SV('-8 -20 16 24',`<path d="M-6 0 L-6 -10 L0 -18 L6 -10 L6 0Z" fill="#ffd23f" stroke="#b5560a" stroke-width="2"/>`,16,24),`left:${tx}px;top:${ty}px`),a=R(-Math.PI,0);
   an(e,[{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*R(60,150)}px,${Math.sin(a)*R(40,110)}px) rotate(${R(-200,200)}deg)`,opacity:0}],{duration:R(600,900)})}},2320);
 setTimeout(()=>an(s,[{transform:`translate(${X}px,${Y}px) rotate(-10deg)`},{transform:`translate(${X+120}px,${Y-140}px) rotate(0)`,offset:.5},{transform:`translate(1320px,${Y+40}px)`}],{duration:620,easing:'linear',fill:'forwards'}),2900);
 await wait(D);F.innerHTML=''}
/* ===================== MOMENTOS EN EL TABLERO (no tapan toda la pantalla) ===================== */
/* puntos que vuelan del banco al marcador del equipo */
function fly(F,from,to,txt,c,ms){const e=mk(F,txt,`font:400 46px 'Lilita One';color:${c};text-shadow:0 3px 0 #0008,0 0 18px ${c};white-space:nowrap`);
 an(e,[{transform:`translate(${from.x}px,${from.y}px) scale(.6)`,opacity:0},{transform:`translate(${from.x}px,${from.y-30}px) scale(1.2)`,opacity:1,offset:.25},{transform:`translate(${to.x}px,${to.y}px) scale(.7)`,opacity:1,offset:.9},{transform:`translate(${to.x}px,${to.y}px) scale(.5)`,opacity:0}],{duration:ms||900,easing:'cubic-bezier(.4,0,.3,1)'});return e}
function burn(tile,c){const b=tile.querySelector('.burn');b.style.background=`radial-gradient(120% 140% at 50% 50%,transparent 45%,rgba(30,8,4,.85) 92%),repeating-linear-gradient(100deg,transparent 0 22px,rgba(20,4,2,.35) 22px 26px),linear-gradient(90deg,${c||'rgba(255,90,20,.25)'},transparent)`;
 an(b,[{opacity:0},{opacity:1}],{duration:500,fill:'forwards'});an(tile,[{filter:'brightness(2.2) saturate(1.4)'},{filter:'brightness(1)'}],{duration:700,fill:'none'})}
function score(sb,add){const s=sb.querySelector('.sc'),v=+s.textContent,to=v+add,t0=performance.now();const st=n=>{const k=Math.min(1,(n-t0)/600);s.textContent=Math.round(v+(to-v)*k);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st);an(sb,[{transform:'scale(1)'},{transform:'scale(1.12)',offset:.3},{transform:'scale(1)'}],{duration:600,fill:'none'})}
/* LAVA, robo grande: sale por la esquina, les echa su aliento a las fichas (se queman un poco) y los puntos vuelan a su equipo */
async function lavaSteal(o){const F=$('#full'),tiles=[...document.querySelectorAll('.tile.on')],sb=$('.sb.t'+o.t),bank=$('.bank');F.innerHTML='';
 const H=380,W=H*240/254,k=H/254,X=-70,Y=720-H*.78;
 if(LITE()){tiles.forEach(t=>burn(t));const b=rel(bank),s=rel(sb);fly(F,{x:b.x+20,y:b.y},{x:s.x+(o.t?40:240),y:s.y+20},'+'+o.pts,'#ffb627',900);setTimeout(()=>score(sb,o.pts),850);await wait(1200);F.innerHTML='';return}
 const lv=duo(F,SV('0 0 240 254',KJ.lava.full('sla'),W,H),SV('0 0 240 254',KJ.lava.full('slb',{roar:1}),W,H),W,H);
 an(lv,[{transform:`translate(${X-260}px,${Y+200}px) rotate(20deg)`},{transform:`translate(${X}px,${Y}px) rotate(8deg)`}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1.1)',fill:'forwards'});
 SND.stomp(.5);const mx=X+120*k+18,my=Y+124*k-14;
 setTimeout(()=>{lv.roar(1);SND.roar(.45,.9);rings(F,mx,my,2,'rgba(255,240,220,.85)',220,500,120)},420);
 setTimeout(()=>{SND.fire(.45,1);const br=mk(F,'',`left:${mx}px;top:${my-34}px;width:1150px;height:68px;transform-origin:0 50%;border-radius:40% 60% 60% 40%;background:linear-gradient(90deg,#fffbe0,#ffd23f 10%,#ff8a1a 40%,#ff3d10 75%,rgba(255,61,16,0));filter:blur(4px)`);
  an(br,[{transform:'rotate(-48deg) scaleX(.1)',opacity:1},{transform:'rotate(-40deg) scaleX(1)',opacity:1,offset:.2},{transform:'rotate(-14deg) scaleX(1)',opacity:1,offset:.85},{transform:'rotate(-12deg) scaleX(1)',opacity:0}],{duration:900,easing:'linear',fill:'forwards'});
  tiles.forEach((t,i)=>{const r=rel(t),a=-Math.atan2(my-(r.y+r.h/2),r.x+r.w/2-mx)*180/Math.PI,tt=(Math.min(48,Math.max(12,-a))-12)/36;setTimeout(()=>{burn(t);sparks(F,r.x+r.w/2,r.y+r.h/2,8,['#ffd23f','#ff8a1a'],80,600)},180+(1-tt)*700)})},620);
 setTimeout(()=>{const b=rel(bank),s=rel(sb);fly(F,{x:b.x+20,y:b.y-10},{x:s.x+(o.t?40:240),y:s.y+20},'+'+o.pts,'#ffb627',950);setTimeout(()=>score(sb,o.pts),900);setTimeout(()=>flash(sb,'#ff8a1a',700),900)},1500);
 setTimeout(()=>{lv.roar(0);an(lv,[{transform:`translate(${X}px,${Y}px) rotate(8deg)`},{transform:`translate(${X-280}px,${Y+240}px) rotate(24deg)`}],{duration:450,easing:'ease-in',fill:'forwards'})},2250);
 await wait(2800);F.innerHTML=''}
/* LAVA, ganar sin que les roben: un pisotón con rugido, sencillo */
async function lavaWin(o){const F=$('#full'),RM=$('#shake'),D=2300;F.innerHTML='';const H=420,W=H*240/254,k=H/254,X=640-W/2,Y=720-H+30;
 if(LITE()){const l=mk(F,SV('0 0 240 254',KJ.lava.full('lwl',{roar:1}),W,H),`width:${W}px;height:${H}px`);an(l,[{transform:`translate(${X}px,${Y}px)`,opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.75},{transform:`translate(${X}px,${Y}px)`,opacity:0}],{duration:1400});await wait(1400);F.innerHTML='';return}
 const lv=duo(F,SV('0 0 240 254',KJ.lava.full('wla'),W,H),SV('0 0 240 254',KJ.lava.full('wlb',{roar:1}),W,H),W,H);
 an(lv,[{transform:`translate(${X}px,760px)`},{transform:`translate(${X}px,${Y-150}px)`,offset:.6},{transform:`translate(${X}px,${Y}px)`}],{duration:560,easing:'cubic-bezier(.3,.8,.6,1)',fill:'forwards'});
 setTimeout(()=>{SND.stomp(.8);shake([RM,F],12,520);dust(F,X+W*.4,712,12);dust(F,X+W*.6,712,12)},560);
 setTimeout(()=>{lv.roar(1);SND.roar(.5,1);rings(F,X+120*k,Y+124*k,3,'rgba(255,240,220,.9)',420,700,150);sparks(F,640,700,24,['#ffd23f','#ff8a1a','#fff1a8'],260,1000)},760);
 setTimeout(()=>{lv.roar(0);an(lv,[{transform:`translate(${X}px,${Y}px)`},{transform:`translate(${X}px,780px)`}],{duration:420,easing:'ease-in',fill:'forwards'})},1800);
 await wait(D);F.innerHTML=''}
/* MECAKAIJU, robo grande: se asoma por un lado, fija el blanco en las fichas y les manda misiles; los puntos vuelan a su equipo */
async function mecaSteal(o){const F=$('#full'),tiles=[...document.querySelectorAll('.tile.on')],sb=$('.sb.t'+o.t),bank=$('.bank');F.innerHTML='';
 const H=400,W=H*240/254,k=H/254,X=1280-W*.82,Y=720-H*.8;
 if(LITE()){tiles.forEach(t=>burn(t,'rgba(255,45,61,.25)'));const b=rel(bank),s=rel(sb);fly(F,{x:b.x+20,y:b.y},{x:s.x+(o.t?40:240),y:s.y+20},'+'+o.pts,'#ff5a6a',900);setTimeout(()=>score(sb,o.pts),850);await wait(1200);F.innerHTML='';return}
 const m=duo(F,SV('0 0 240 254',KJ.meca.full('sma'),W,H),SV('0 0 240 254',KJ.meca.full('smb',{roar:1}),W,H),W,H);
 an(m,[{transform:`translate(1300px,${Y+120}px) rotate(-14deg)`},{transform:`translate(${X}px,${Y}px) rotate(-8deg)`}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1.1)',fill:'forwards'});SND.thrust(.25,.5);
 /* fija el blanco */
 tiles.forEach((t,i)=>setTimeout(()=>{SND.beep();const r=rel(t);const rt=mk(F,`<svg width="90" height="90" viewBox="-45 -45 90 90"><g fill="none" stroke="#ff2d3d" stroke-width="4"><circle r="24"/><path d="M0 -40V-16M0 40V16M-40 0H-16M40 0H16"/></g></svg>`,`left:${r.x+r.w*.72-45}px;top:${r.y+r.h/2-45}px`);
  an(rt,[{transform:'scale(2) rotate(60deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1,offset:.3},{opacity:1,offset:.85},{opacity:0}],{duration:1000+(tiles.length-i)*90})},360+i*90));
 /* misiles desde los hombros, en curva */
 const sx=X+70*k,sy=Y+110*k;setTimeout(()=>{m.roar(1);SND.roar(.3,.5,1)},400);setTimeout(()=>m.roar(0),900);
 tiles.forEach((t,i)=>{const r=rel(t),ex=r.x+r.w*.72,ey=r.y+r.h/2,t0=760+i*110,ms=520;setTimeout(()=>{SND.laser(.12,.3);
   const mi=mk(F,SV('-14 -6 28 12',`<path d="M-12 -4 L8 -4 L14 0 L8 4 L-12 4Z" fill="#e6eefa" stroke="#24304a" stroke-width="2"/><path d="M-12 -4 L-16 -8 L-10 -4 M-12 4 L-16 8 L-10 4" stroke="#24304a" stroke-width="2"/><circle cx="-14" cy="0" r="4" fill="#ff8a1a"/>`,28,12),'left:-14px;top:-6px;filter:drop-shadow(0 0 4px #ff8a1a)');
   const mx=(sx+ex)/2,my=Math.min(sy,ey)-200-i*20,K=[];for(let j=0;j<=12;j++){const u=j/12,x=(1-u)*(1-u)*sx+2*(1-u)*u*mx+u*u*ex,y=(1-u)*(1-u)*sy+2*(1-u)*u*my+u*u*ey,dx=2*(1-u)*(mx-sx)+2*u*(ex-mx),dy=2*(1-u)*(my-sy)+2*u*(ey-my);K.push({transform:`translate(${x}px,${y}px) rotate(${Math.atan2(dy,dx)*180/Math.PI}deg)`})}
   an(mi,K,{duration:ms,easing:'ease-in',fill:'forwards'});
   setTimeout(()=>{mi.remove();SND.boom(.35);burn(t,'rgba(255,45,61,.22)');rings(F,ex,ey,2,'rgba(255,200,120,.95)',170,450,90);sparks(F,ex,ey,14,['#fff','#ffd23f','#ff2d3d'],110,600);shake([$('#shake')],4,260)},ms)},t0)});
 const tEnd=760+tiles.length*110+520;
 setTimeout(()=>{const b=rel(bank),s=rel(sb);fly(F,{x:b.x+20,y:b.y-10},{x:s.x+(o.t?40:240),y:s.y+20},'+'+o.pts,'#ff5a6a',950);setTimeout(()=>{score(sb,o.pts);flash(sb,'#ff2d3d',700)},900)},tEnd+100);
 setTimeout(()=>an(m,[{transform:`translate(${X}px,${Y}px) rotate(-8deg)`},{transform:`translate(1320px,${Y+140}px) rotate(-16deg)`}],{duration:450,easing:'ease-in',fill:'forwards'}),tEnd+800);
 await wait(tEnd+1300);F.innerHTML=''}
/* MECAKAIJU, ganar sin que les roben: sube con sus propulsores, carga el reactor y dispara al cielo: estalla en chispas */
async function mecaWin(o){const F=$('#full'),RM=$('#shake'),D=2600;F.innerHTML='';const H=420,W=H*240/254,k=H/254,X=640-W/2,Y=720-H+30;
 if(LITE()){const l=mk(F,SV('0 0 240 254',KJ.meca.full('lwm'),W,H),`width:${W}px;height:${H}px`);an(l,[{transform:`translate(${X}px,${Y}px)`,opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.75},{transform:`translate(${X}px,${Y}px)`,opacity:0}],{duration:1400});await wait(1400);F.innerHTML='';return}
 const m=duo(F,SV('0 0 240 254',KJ.meca.full('wma'),W,H),SV('0 0 240 254',KJ.meca.full('wmb',{roar:1}),W,H),W,H);const fm=mk(m,flames(W,H),`left:0;top:0;width:${W}px;height:${H}px`);
 SND.thrust(.35,.8);an(m,[{transform:`translate(${X}px,780px)`},{transform:`translate(${X}px,${Y}px)`}],{duration:650,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
 const rx=X+120*k,ry=Y+148*k;
 setTimeout(()=>{an(fm,[{opacity:1},{opacity:.2}],{duration:300,fill:'forwards'});const g=mk(F,'',`left:${rx-90}px;top:${ry-90}px;width:180px;height:180px;border-radius:50%;background:radial-gradient(closest-side,#fff,#ff8a7a 30%,rgba(255,45,61,.6) 55%,rgba(255,45,61,0))`);
  an(g,[{transform:'scale(.1)',opacity:0},{transform:'scale(1)',opacity:1,offset:.85},{transform:'scale(1.4)',opacity:0}],{duration:700});SND.laser(.18,.7)},650);
 setTimeout(()=>{m.roar(1);SND.boom(.5);shake([RM,F],8,420);const bm=mk(F,'',`left:${rx-14}px;top:0;width:28px;height:${ry}px;background:linear-gradient(#ff2d3d00,#ff2d3d 30%,#fff 48%,#ff2d3d 52%);box-shadow:0 0 30px #ff2d3d;transform-origin:50% 100%`);
  an(bm,[{transform:'scaleY(0)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.25},{transform:'scaleY(1) scaleX(.4)',opacity:0}],{duration:650,fill:'forwards'});
  setTimeout(()=>{[[rx,110],[rx-220,170],[rx+220,170]].forEach(([x,y],i)=>setTimeout(()=>{burst(F,x,y,['#ff2d3d','#ffd23f','#ff8a7a'][i],150+i%2*-30);sparks(F,x,y,30,['#fff','#ff2d3d','#ff8a7a','#ffd23f'],230,1300);rings(F,x,y,1,'rgba(255,255,255,.9)',220,500);SND.thunder(.25)},i*180))},220)},1350);
 setTimeout(()=>{m.roar(0);an(fm,[{opacity:.2},{opacity:1}],{duration:150,fill:'forwards'});an(m,[{transform:`translate(${X}px,${Y}px)`},{transform:`translate(${X}px,800px)`}],{duration:500,easing:'ease-in',fill:'forwards'})},2050);
 await wait(D);F.innerHTML=''}
const ENT={lava:lavaEnt,dragon:dragonEnt,meca:mecaEnt,simio:simioEnt};
return {ENT,SND,lavaSteal,lavaWin,mecaSteal,mecaWin,wait,mk,an};
})();
