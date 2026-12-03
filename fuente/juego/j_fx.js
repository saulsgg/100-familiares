/* ===================== MOTOR DE EFECTOS DE LA TELE (dic 2026) =====================
   Regla del dueño (dic 2026): NADA de modelos animados en pantalla (ni el kaiju, ni su cabeza, ni su sombra; el modelo
   solo va en su icono). Todo es puro efecto que le pasa DE VERDAD al tablero y a las tarjetas (la ficha misma se
   calienta, se deforma y gotea…), no rayas dibujadas encima.
   Aquí va lo que comparten todos los paquetes de efectos (FXP en j_fxp.js): un canvas de toda la pantalla con
   partículas (kFx), la luz que ilumina la pantalla, el temblor (kQuake), los sonidos (KSND/kSnd), el rayo en capas
   (kBeam), la explosión (kBoom), brasas (kEmbers), ondas (kRing), filtros SVG para deformar elementos de verdad (fxFilt),
   la estela de los puntos que vuelan (fxHoldFly) y las capas de los poderes (fxLay/fxStop).
   El reloj sale de kNow(): en una entrada usa el de ENT, así «Atemporal» lo puede congelar. */
const kR=(a,b)=>a+Math.random()*(b-a),kC=(v,a,b)=>v<a?a:v>b?b:v;
function kP(par,css,html,cls){const e=document.createElement('i');e.className='kai-p'+(cls?' '+cls:'');if(css)e.style.cssText+=css;if(html)e.innerHTML=html;par.appendChild(e);return e}
/* en una entrada, las animaciones se registran con el reloj de ENT (así «Atemporal» las puede pausar) */
const kInEnt=e=>{try{return!!(window.ENT&&ENT.reg&&e&&e.closest&&e.closest('.kai-ent'))}catch(x){return false}};
/* con varios cuadros, la curva va en cada tramo (si un cuadro trae la suya, se respeta) */
function kA(e,k,o){if(!e||!e.animate)return null;o=Object.assign({fill:'forwards',easing:'ease-out'},o);if(k.length>2){const ez=o.easing;o.easing='linear';k=k.map(f=>f.easing?f:Object.assign({easing:ez},f))}
  try{const a=e.animate(k,o);if(kInEnt(e))ENT.reg(a);return a}catch(x){return null}}
/* temblor de toda la pantalla: los mismos saltos para todo (sh); a los de fl además desenfoque (bl px) y luz naranja (lit).
   Con luz (el rayo) se sostiene mientras dura; si no (pisotón), se va apagando */
function kQuake(sh,amp,dur,bl,lit,fl){sh=sh.filter(Boolean);fl=(fl||[]).filter(Boolean);const n=Math.max(4,Math.round(dur/42)),K=[],KF=[],hf=!!(bl||lit),sus=!!lit,rg=sh.some(kInEnt);
  for(let i=0;i<=n;i++){const u=i/n,ev=i===0||i===n?0:sus?Math.min(1,u/.08,(1-u)/.25):Math.pow(1-u,1.5),tf=`translate(${(kR(-1,1)*amp*ev).toFixed(1)}px,${(kR(-1,1)*amp*ev*.8).toFixed(1)}px)`;
    K.push({transform:tf});KF.push({transform:tf,filter:`blur(${((bl||0)*ev).toFixed(2)}px) brightness(${(1+.3*(lit||0)*ev).toFixed(3)}) saturate(${(1+.5*(lit||0)*ev).toFixed(3)}) sepia(${(.3*(lit||0)*ev).toFixed(3)})`})}
  sh.forEach(e=>{if(!e.animate)return;try{const a=e.animate(fl.indexOf(e)>=0&&hf?KF:K,{duration:dur,easing:'linear'});if(rg&&window.ENT&&ENT.reg)ENT.reg(a)}catch(x){}})}


/* ===== sonidos (hechos con el sintetizador de la tele; si el dueño manda archivos, se usan esos) ===== */
let KCU=null;const kCurve=()=>{if(!KCU){KCU=new Float32Array(512);for(let i=0;i<512;i++)KCU[i]=Math.tanh(2.6*(i/511*2-1))}return KCU};
const KSND={
  /* pisotón pesado (p = fuerza): golpe grave, retumbo y piedritas */
  stomp:(t,p)=>{p=p||1;osc(t,58,1.1,'sine',.42*p,{to:22,tt:.9,wet:.4});osc(t,112,.22,'triangle',.14*p,{to:40,wet:.2});noise(t,.55,.2*p,'lowpass',230,.9,{wet:.4});noise(t,.05,.06*p,'bandpass',1100,1);
    for(let i=0;i<7;i++)noise(t+.08+Math.random()*.6,.03,.025*p,'highpass',2500+Math.random()*3000,1);noise(t+.1,1.3,.06*p,'lowpass',140,.6,{wet:.5})},
  /* zumbido eléctrico que va subiendo mientras se cargan los cristales (d = segundos) */
  hum:(t,d)=>{d=d||.9;try{const g=AC.createGain(),f=AC.createBiquadFilter(),am=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain(),V=[l];
      [[55,'sawtooth',0],[55.6,'square',0],[110.3,'sawtooth',-6]].forEach(z=>{const s=AC.createOscillator();s.type=z[1];s.detune.value=z[2];s.frequency.setValueAtTime(z[0],t);s.frequency.exponentialRampToValueAtTime(z[0]*4.2,t+d);s.connect(am);V.push(s)});
      am.gain.value=.55;l.type='square';l.frequency.setValueAtTime(11,t);l.frequency.linearRampToValueAtTime(44,t+d);lg.gain.value=.45;l.connect(lg);lg.connect(am.gain);
      f.type='bandpass';f.Q.value=1.8;f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(2600,t+d);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+d*.25);g.gain.exponentialRampToValueAtTime(.11,t+d);g.gain.exponentialRampToValueAtTime(.0001,t+d+.15);
      am.connect(f);f.connect(g);out(g,.3);V.forEach(s=>{s.start(t);s.stop(t+d+.2)})}catch(e){}
    for(let i=0;i<16;i++){const u=Math.pow(Math.random(),.55);noise(t+u*d,.02,.025+.05*u,'highpass',2500+4000*u,1.2)}
    osc(t,38,d,'sine',.1,{to:64,a:d*.7,wet:.2})},
  /* cada cristal que se enciende (i = cuál: va subiendo de tono) */
  ting:(t,i)=>{const f=480*Math.pow(1.12,i||0);osc(t,f,.4,'triangle',.04,{wet:.6});osc(t,f*2.01,.18,'sine',.018,{wet:.6});noise(t,.05,.025,'highpass',7000,1)},
  /* rugido grave (gruñido con varias voces ásperas, nada de chillido) */
  roar:t=>{const D=1.55;[68,84,101,136].forEach((f0,i)=>{try{const s=AC.createOscillator(),w=AC.createWaveShaper(),f1=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();
      s.type='sawtooth';s.frequency.setValueAtTime(f0*.8,t);s.frequency.linearRampToValueAtTime(f0*1.15,t+.35);s.frequency.linearRampToValueAtTime(f0,t+.9);s.frequency.exponentialRampToValueAtTime(f0*.62,t+D);
      l.frequency.value=17+i*5;lg.gain.value=f0*.06;l.connect(lg);lg.connect(s.frequency);w.curve=kCurve();
      f1.type='bandpass';f1.Q.value=2.2;f1.frequency.setValueAtTime(380+i*160,t);f1.frequency.linearRampToValueAtTime(900+i*220,t+.35);f1.frequency.exponentialRampToValueAtTime(300+i*90,t+D);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.22);g.gain.setValueAtTime(.075,t+.95);g.gain.exponentialRampToValueAtTime(.0001,t+D);
      s.connect(w);w.connect(f1);f1.connect(g);out(g,.5);s.start(t);l.start(t);s.stop(t+D+.05);l.stop(t+D+.05)}catch(e){}});
    noise(t,D*.9,.1,'bandpass',420,.8,{wet:.5});osc(t,44,D,'sine',.18,{to:30,a:.2,wet:.4})},
  /* el disparo del aliento: golpe de aire y fuego que ruge y aletea mientras dura (d = segundos) */
  blast:(t,d)=>{d=d||.9;noise(t,.35,.24,'lowpass',5000,.6,{wet:.3});
    try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();s.buffer=NZ;s.loop=true;
      f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(900,t);l.type='sawtooth';l.frequency.value=7;lg.gain.value=320;l.connect(lg);lg.connect(f.frequency);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.06);g.gain.setValueAtTime(.18,t+d*.85);g.gain.exponentialRampToValueAtTime(.0001,t+d+.4);
      s.connect(f);f.connect(g);out(g,.4);s.start(t,Math.random()*.5);l.start(t);s.stop(t+d+.45);l.stop(t+d+.45)}catch(e){}
    noise(t,d+.3,.1,'lowpass',260,.8,{wet:.4});osc(t,36,d+.3,'sine',.2,{to:28,vib:5,wet:.3});
    for(let i=0;i<18;i++)noise(t+Math.random()*d,.02,.04,'highpass',3500,1)},
  /* la explosión donde pega */
  explo:t=>{try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;f.type='lowpass';f.Q.value=.7;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(180,t+1);env(g,t,.28,.006,1.1);s.connect(f);f.connect(g);out(g,.5);s.start(t,Math.random()*.5);s.stop(t+1.2)}catch(e){}
    osc(t,48,1.1,'sine',.38,{to:20,wet:.5});for(let i=0;i<10;i++)noise(t+.05+Math.random()*.8,.025,.04,'highpass',3000,1)},
  sizzle:t=>noise(t,1,.045,'highpass',5200,.6,{wet:.2}),
  /* fuego que prende de golpe (fuerte): golpe de aire, rugido de llamas y crujido */
  ignite:(t,p)=>{p=p||1;noise(t,.5,.3*p,'lowpass',4200,.5,{wet:.3});osc(t,52,.9,'sine',.34*p,{to:24,wet:.45});
    try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(1600,t+.25);f.frequency.exponentialRampToValueAtTime(500,t+1.4);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.26*p,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);s.connect(f);f.connect(g);out(g,.4);s.start(t,Math.random()*.5);s.stop(t+1.6)}catch(e){}
    for(let i=0;i<14;i++)noise(t+.05+Math.random()*1.1,.02,.05*p,'highpass',2800+Math.random()*3000,1)},
  /* llamas que crepitan (d = segundos) */
  crackle:(t,d)=>{d=d||1.5;noise(t,d,.06,'bandpass',700,.5,{wet:.3});for(let i=0;i<Math.round(d*26);i++)noise(t+Math.random()*d,.012+Math.random()*.02,.03+Math.random()*.05,'highpass',1800+Math.random()*5000,1)},
  /* algo que vuela con fuego (los puntos) */
  whoosh:(t,d)=>{d=d||.7;try{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2400,t+d*.7);f.frequency.exponentialRampToValueAtTime(900,t+d);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);out(g,.3);s.start(t,Math.random()*.5);s.stop(t+d+.05)}catch(e){}},
  /* roca que truena y se raja (la entrada) */
  rock:(t,p)=>{p=p||1;osc(t,70,.5,'sine',.22*p,{to:34,wet:.4});noise(t,.35,.12*p,'lowpass',600,.8,{wet:.3});for(let i=0;i<6;i++)noise(t+Math.random()*.25,.025,.07*p,'bandpass',900+Math.random()*1800,1.5)}};
const KBUF={};
/* archivos de sonido que mande el dueño (nombre → url); si hay uno, se usa en vez del sintetizado */
var FXSND={};
function kSnd(n,d,a){try{if(S.mute||!ac())return;const t=AC.currentTime+.02+(d||0)/1000,u=FXSND[n];
  if(u){const b=KBUF[n];if(b&&b.duration){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=.5;s.connect(g);out(g,.2);s.start(t);return}
    if(!b){KBUF[n]=1;fetch(u).then(r=>r.arrayBuffer()).then(x=>new Promise((ok,no)=>AC.decodeAudioData(x,ok,no))).then(x=>{KBUF[n]=x}).catch(()=>{})}}
  KSND[n](t,a)}catch(e){}}

/* ===== reloj y curvas ===== */
const kNow=()=>{try{if(window.ENT&&ENT.now)return ENT.now()}catch(e){}return performance.now()};
/* hv = movimiento pesado: arranca lento, se pasa tantito y se asienta */
const kEz=(e,u)=>{if(e==='hv'){u=u*u*(3-2*u);const v=u-1;return 1+2.2*v*v*v+1.2*v*v}return e==='in'?u*u:e==='out'?1-(1-u)*(1-u):e==='lin'?u:u<.5?2*u*u:1-2*(1-u)*(1-u)};
/* esperas de un momento: si es una entrada y ENT trae su reloj, se congelan con «Atemporal» */
function kTm(F){return (ms,f)=>{const g=()=>{if(F.isConnected)try{f()}catch(e){}};try{if(window.ENT&&ENT.tset&&F.classList.contains('kai-ent'))return ENT.tset(g,ms)}catch(e){}return setTimeout(g,ms)}}

/* ===== dibujitos que se usan muchas veces (se hacen una sola vez) ===== */
const KSP={};
function kSpr(n){if(KSP[n])return KSP[n];const S=n==='smoke'||n==='fog'||n==='dust'?128:64,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),r=S/2;
  const rg=(cx,cy,rr,st)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,rr);st.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.beginPath();x.arc(cx,cy,rr,0,7);x.fill()};
  if(n==='glow')rg(r,r,r,[[0,'#fffef4'],[.14,'rgba(255,236,170,.95)'],[.32,'rgba(255,160,50,.6)'],[.62,'rgba(255,80,10,.18)'],[1,'rgba(255,50,0,0)']]);
  else if(n==='hot')rg(r,r,r,[[0,'rgba(255,170,80,.9)'],[.45,'rgba(255,90,20,.4)'],[1,'rgba(255,50,0,0)']]);
  else if(n==='spark')rg(r,r,r,[[0,'#fff'],[.25,'rgba(255,232,160,.9)'],[.6,'rgba(255,150,40,.3)'],[1,'rgba(255,100,0,0)']]);
  else if(n==='speck')rg(r,r,r,[[0,'rgba(178,158,142,1)'],[.5,'rgba(150,130,118,.85)'],[1,'rgba(120,100,90,0)']]);
  else{/* humo, niebla y polvo: varias bolitas suaves encimadas */const col=n==='fog'?'50,38,62':n==='dust'?'132,112,100':'56,46,58';
    for(let i=0;i<9;i++){const a=i*.7,d=i?r*kR(.12,.42):0,rr=r*(i?kR(.3,.5):.55);rg(r+Math.cos(a)*d,r+Math.sin(a)*d,rr,[[0,`rgba(${col},${i?.32:.5})`],[1,`rgba(${col},0)`]])}}
  return KSP[n]=c}

/* ===== motor de efectos: un canvas de toda la pantalla con partículas y dibujos que cambian con el tiempo =====
   E.p(q) = una partícula {x,y,vx,vy,g (gravedad),dr (frenado),life,s→s1 (tamaño),a (opacidad),fi (aparece),fo (se va),
   spr (dibujito),op (cómo se pinta),tr (estela),col,rt/rs (giro),lit (luz naranja de abajo),fl (parpadea),hm (va hacia un
   punto que se mueve)}; E.d(f) = algo que se dibuja cada cuadro hasta que f devuelve false; E.flash = luz naranja. */
function kFx(par,below){const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,1.25),c=document.createElement('canvas');
  c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.className='kai-p';c.style.width=W+'px';c.style.height=H+'px';par.appendChild(c);
  /* la luz naranja que ilumina toda la pantalla: va debajo de la sombra (que se siga viendo oscura) y del rayo */
  const R=Math.max(W,H)*1.2,lt=kP(par,`width:${R*2}px;height:${R*2}px;margin:${-R}px 0 0 ${-R}px;border-radius:50%;opacity:0;background:radial-gradient(closest-side,rgba(255,150,60,.42),rgba(255,100,30,.2) 28%,rgba(190,50,10,.1) 80%,rgba(190,50,10,.05))`,"","kai-lt");
  par.insertBefore(lt,below&&below.parentNode===par?below:c);let lo=-1,lx='';
  const x=c.getContext('2d'),E={c,x,W,H,P:[],D:[],FL:[],bl:0,L:0,lc:[W/2,H/2]};let last=kNow();
  E.p=q=>{if(E.P.length>760)return null;const p=Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,age:0,life:1000,s:6,s1:null,a:1,fi:0,fo:1,spr:'glow',op:'lighter'},q);E.P.push(p);return p};
  E.d=f=>{E.D.push(f)};
  E.flash=(px,py,v,ms)=>{E.FL.push({v,ms,t:kNow()});E.lc=[px,py]};
  const step=()=>{if(!c.isConnected)return;const t=kNow(),dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
    x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);
    let L=E.bl;E.FL=E.FL.filter(f=>{const u=(t-f.t)/f.ms;if(u>=1)return false;if(u>=0)L+=f.v*(1-u)*(1-u);return true});E.L=L=Math.min(1,L);
    const lv=Math.round(L*100)/100,lp=`translate(${Math.round(E.lc[0])}px,${Math.round(E.lc[1])}px)`;if(lv!==lo){lo=lv;lt.style.opacity=lv}if(lp!==lx){lx=lp;lt.style.transform=lp}
    E.bl=0;E.D=E.D.filter(f=>{try{return f(x,t,dt)!==false}catch(e){return false}});
    const P=E.P;let j=0;
    for(let i=0;i<P.length;i++){const p=P[i];p.age+=dt*1000;if(p.age>=p.life)continue;P[j++]=p;const u=p.age/p.life;
      if(p.hm){const T=p.hm(),e=u*u,dx=T[0]-p.x0,dy=T[1]-p.y0,l=Math.hypot(dx,dy)||1,sw=(p.sw||0)*Math.sin(Math.PI*u),nx2=p.x0+dx*e-dy/l*sw,ny2=p.y0+dy*e+dx/l*sw;
        if(dt>0){p.vx=(nx2-p.x)/dt;p.vy=(ny2-p.y)/dt}p.x=nx2;p.y=ny2}
      else{p.vy+=p.g*dt;if(p.dr){const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy*=k}p.x+=p.vx*dt;p.y+=p.vy*dt}
      const s=p.s1==null?p.s:p.s+(p.s1-p.s)*u;let al=p.a*Math.pow(1-u,p.fo);if(p.fi&&u<p.fi)al*=u/p.fi;if(p.fl)al*=.6+.4*Math.sin(p.age*.025+(p.ph||0));if(al<.004)continue;
      x.globalCompositeOperation=p.op;x.globalAlpha=Math.min(1,al);
      if(p.tr){x.strokeStyle=p.col;x.lineWidth=s*.75;x.lineCap='round';x.beginPath();x.moveTo(p.x-p.vx*p.tr,p.y-p.vy*p.tr);x.lineTo(p.x,p.y);x.stroke()}
      if(p.spr){const im=kSpr(p.spr);if(p.rt!=null){x.save();x.translate(p.x,p.y);x.rotate(p.rt+p.age*(p.rs||0));x.drawImage(im,-s,-s,s*2,s*2);x.restore()}else x.drawImage(im,p.x-s,p.y-s,s*2,s*2)}
      if(p.lit){x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,al*p.lit*(1-u));x.drawImage(kSpr('hot'),p.x-s*.8,p.y-s*.4,s*1.6,s*1.6)}}
    P.length=j;requestAnimationFrame(step)};
  requestAnimationFrame(step);return E}

/* ===== efectos que usan los paquetes ===== */
/* polvo que cae de arriba (el techo se sacude) */
function kDustTop(E,n){for(let i=0;i<n;i++)E.p({x:kR(0,E.W),y:kR(-30,0),vx:kR(-15,15),vy:kR(0,90),g:kR(260,420),dr:.6,life:kR(1400,2300),s:kR(1.4,3.4),a:.9,spr:'speck',op:'source-over'});
  for(let i=0;i<Math.round(n/9);i++){const r=kR(50,110);E.p({x:kR(0,E.W),y:kR(-40,10),vx:kR(-10,10),vy:kR(25,60),life:kR(1800,2600),s:r,s1:r*1.7,a:.45,fi:.15,spr:'dust',op:'source-over',rt:kR(0,6)})}}
const kMix=(a,b,u)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*kC(u,0,1))).join(',')})`;
/* ondas del rugido */
function kRing(E,px,py,sz,n){const t0=kNow();for(let i=0;i<n;i++)E.d((x,t)=>{const u=(t-t0-i*170)/700;if(u<0)return true;if(u>=1)return false;const r=sz*(.15+2.2*(1-(1-u)*(1-u)));
  x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*.75;x.strokeStyle='#ffb070';x.lineWidth=Math.max(1.5,sz*.06*(1-u));x.beginPath();x.arc(px,py,r,0,7);x.stroke();return true})}
/* brasas que caen (n en ms, empezando en dl) */
function kEmbers(E,n,dl,ms){const t0=kNow();let k=0;E.d((x,t)=>{const a=t-t0-dl;if(a<0)return true;if(a>ms)return false;const want=Math.round(n*a/ms);
  for(;k<want;k++){const big=k%6===0;E.p({x:kR(-.05,1.05)*E.W,y:kR(-30,-5),vx:kR(-40,40),vy:kR(60,150),g:kR(15,50),life:kR(1700,2800),s:big?kR(4,6.5):kR(2,3.8),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:big?.05:0,col:'#ff9a30'})}
  return true})}
/* la explosión donde pega: destello, onda, salpicadura de lava, chispas y humo */
function kBoom(E,px,py,sz){kSnd('explo');E.flash(px,py,1.1,950);const t0=kNow(),gi=kSpr('glow');
  E.d((x,t)=>{const u=(t-t0)/650;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=1-u;let r=sz*(1.2+2.2*Math.sqrt(u));x.drawImage(gi,px-r,py-r,r*2,r*2);
    x.globalAlpha=(1-u)*.9;x.strokeStyle='#ffd08a';x.lineWidth=Math.max(1,sz*.22*(1-u));r=sz*(.3+3.4*(1-(1-u)*(1-u)));x.beginPath();x.ellipse(px,py,r,r*.62,0,0,7);x.stroke();return true});
  for(let i=0;i<70;i++){const a=kR(-Math.PI*.98,-Math.PI*.02),sp=kR(250,950)*(i%4?1:.5);E.p({x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1500,dr:.3,life:kR(700,1300),s:kR(5,13),tr:.018,col:'#ff9a2a'})}
  for(let i=0;i<40;i++){const a=kR(0,Math.PI*2),sp=kR(400,1100);E.p({x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dr:3,life:kR(300,650),s:kR(2,4),tr:.025,col:'#fff2c0',spr:'spark'})}
  for(let i=0;i<14;i++){const a=kR(0,Math.PI*2),d=sz*kR(.2,1),r=sz*kR(.5,.8);E.p({x:px+Math.cos(a)*d,y:py+Math.sin(a)*d*.6,vx:Math.cos(a)*kR(30,90),vy:-kR(30,110),life:kR(1700,2700),s:r,s1:r*3,a:.78,fi:.08,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.2})}}
/* EL ALIENTO DE LAVA. org() = de dónde sale (la boca: se mueve con la cabeza), tg(u) = a dónde pega (u de 0 a 1 en el
   tiempo), d = cuánto dura, W0 = medio grueso; o.hit(x,y) cuando la punta llega, o.end() al terminar.
   Capas de afuera para adentro: brillo rojo, rojo, naranja, amarillo y centro blanco; cada orilla ondula por su lado,
   parpadea, le corren costras oscuras y bolas de luz como lava viva; suelta gotas de magma, humo y ondas de calor. */
const KLY=[[1.75,'rgba(255,40,0,.16)',1],[1.32,'rgba(255,70,10,.26)',1],[1,'#9e1606',0],[.84,'#d63a0a',0],[.66,'#ff6a12',0],[.48,'#ffa22a',0],[.31,'#ffd860',0],[.16,'#fffbe6',0]];
function kBeam(E,org,tg,d,W0,o){o=o||{};const t0=kNow(),ph=kR(0,9),gi=kSpr('glow');let fl=1,hit=0;
  E.d((x,t,dt)=>{const ms=t-t0,u=ms/d;if(u>=1){try{o.end&&o.end()}catch(e){}return false}
    const M=org(),G=tg(u),dx=G[0]-M[0],dy=G[1]-M[1],L0=Math.hypot(dx,dy)||1,ux=dx/L0,uy=dy/L0,nx=-uy,ny=ux,gr=Math.min(1,ms/170),L=L0*(1-(1-gr)*(1-gr)),
      ev=Math.max(0,Math.min(1,.3+ms/110,(d-ms)/240)),ts=ms/1000,N=30,an=Math.atan2(uy,ux);
    if(dt>0)fl+=(kR(.86,1.12)-fl)*.45;const A=W0*ev*fl;E.bl=Math.max(E.bl,ev*fl);
    const C=[],Wp=[];for(let i=0;i<=N;i++){const s=i/N,wb=W0*.16*Math.sin(s*7-ts*8+ph)*s;C.push([M[0]+ux*L*s+nx*wb,M[1]+uy*L*s+ny*wb]);Wp.push(.42+.58*Math.min(1,s/.2)+.1*Math.max(0,(s-.85)/.15))}
    const tx=C[N][0],ty=C[N][1];E.lc=[tx,ty];
    KLY.forEach((z,li)=>{const k=z[0];x.globalCompositeOperation=z[2]?'lighter':'source-over';x.globalAlpha=1;x.fillStyle=z[1];x.beginPath();
      for(let i=0;i<=N;i++){const s=i/N,ww=A*k*Wp[i]*(1+.12*Math.sin(s*L*.02-ts*11+li*1.7+ph)+.07*Math.sin(s*L*.047+ts*17+li)),px=C[i][0]+nx*ww,py=C[i][1]+ny*ww;i?x.lineTo(px,py):x.moveTo(px,py)}
      for(let i=N;i>=0;i--){const s=i/N,ww=A*k*Wp[i]*(1+.12*Math.sin(s*L*.02+ts*10+li*2.3+ph+1)+.07*Math.sin(s*L*.043-ts*15+li));x.lineTo(C[i][0]-nx*ww,C[i][1]-ny*ww)}
      x.closePath();x.fill();if(!z[2]){x.beginPath();x.arc(tx,ty,A*k*Wp[N]*.98,0,7);x.fill()}
      /* costras oscuras que corren por la orilla roja */
      if(li===3){x.fillStyle='rgba(84,8,0,.5)';for(let j=0;j<10;j++){const s=(j/10+ts*1.3+ph)%1,i=Math.min(N,Math.round(s*N)),sd=j%2?1:-1,ww=A*Wp[i]*.91*sd;
        x.beginPath();x.ellipse(C[i][0]+nx*ww,C[i][1]+ny*ww,A*.5,Math.max(1,A*.07),an,0,7);x.fill()}}});
    /* bolas de luz que corren por el centro, fogonazo en la boca y luz en la punta */
    x.globalCompositeOperation='lighter';for(let j=0;j<12;j++){const s=(j/12+ts*2.4+ph*.1)%1,i=Math.round(s*N),r=A*(.45+.25*Math.sin(j*1.7+ts*9));x.globalAlpha=.5;x.drawImage(gi,C[i][0]-r,C[i][1]-r,r*2,r*2)}
    let r=A*2.3;x.globalAlpha=.9;x.drawImage(gi,M[0]-r,M[1]-r,r*2,r*2);r=A*(2.6+.4*Math.sin(ts*30));x.drawImage(gi,tx-r,ty-r,r*2,r*2);
    /* ondas de calor a los lados */
    x.globalCompositeOperation='source-over';x.strokeStyle='rgba(255,205,160,.12)';x.lineWidth=2.5;
    [1.9,2.6,-1.9,-2.6].forEach((k,qq)=>{x.beginPath();for(let i=2;i<=N;i++){const s=i/N,oo=A*k*Wp[i]+Math.sign(k)*(Math.sin(s*L*.06-ts*16+qq*2)*A*.12+(ts*70+qq*13)%(A*.5)),px=C[i][0]+nx*oo,py=C[i][1]+ny*oo;i>2?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()});
    if(ev<=0)return true;
    /* gotas de magma que saltan por los lados */
    for(let n=Math.floor(dt*95*ev+Math.random());n>0;n--){const s=kR(.12,1),i=Math.round(s*N),sd=Math.random()<.5?1:-1,ww=A*Wp[i]*.9,sp=kR(140,420);
      E.p({x:C[i][0]+nx*ww*sd,y:C[i][1]+ny*ww*sd,vx:nx*sd*sp+ux*kR(60,260),vy:ny*sd*sp+uy*kR(60,260)-kR(60,200),g:1250,dr:.4,life:kR(650,1100),s:kR(5,11),tr:.016,col:'#ff9a2a'})}
    /* humo que sube */
    for(let n=Math.floor(dt*22*ev+Math.random()*.7);n>0;n--){const s=kR(.1,1),i=Math.round(s*N),sd=Math.random()<.5?1:-1,ww=A*Wp[i]*kR(.4,1.1);
      E.p({x:C[i][0]+nx*ww*sd,y:C[i][1]+ny*ww*sd,vx:kR(-25,25),vy:kR(-90,-40),life:kR(1300,2000),s:A*kR(.6,.9),s1:A*kR(1.7,2.4),a:.5,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),rs:kR(-.001,.001),lit:.7})}
    /* donde pega: salpicadura de lava, chispas y humo */
    if(gr>=1){if(!hit){hit=1;try{o.hit&&o.hit(tx,ty)}catch(e){}}
      for(let n=Math.floor(dt*130*ev+Math.random());n>0;n--){const a=Math.atan2(-uy,-ux)+kR(-1.4,1.4),sp=kR(250,700);E.p({x:tx+kR(-.3,.3)*A,y:ty+kR(-.3,.3)*A,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(150,350),g:1500,dr:.3,life:kR(500,900),s:kR(4.5,10),tr:.016,col:'#ffa030'})}
      for(let n=Math.floor(dt*14*ev+Math.random()*.6);n>0;n--)E.p({x:tx+kR(-.6,.6)*A,y:ty+kR(-.4,.2)*A,vx:kR(-40,40),vy:kR(-120,-60),life:kR(1500,2200),s:A*.8,s1:A*2.6,a:.55,fi:.12,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1})}
    return true})}
/* versión ligera del aliento (teles viejas): una barra con degradado, sin partículas */
function kBeamLite(fr,mx,my,tx,ty,ms,H){const L=Math.hypot(tx-mx,ty-my),A=Math.atan2(ty-my,tx-mx)*180/Math.PI,bh=H*.16;
  const b=kP(fr,`left:${mx}px;top:${my-bh/2}px;width:${L}px;height:${bh}px;transform-origin:0 50%`,'<b class="kai-bm0"></b><b class="kai-bm1"></b>','kai-bm');
  kA(b,[{transform:`rotate(${A}deg) scaleX(0)`},{transform:`rotate(${A}deg) scaleX(1)`,offset:.15},{transform:`rotate(${A}deg) scaleX(1)`,offset:.82},{transform:`rotate(${A}deg) scaleX(1) scaleY(0)`}],{duration:ms,easing:'linear'});
  const r=bh,f=kP(fr,`left:${tx-r}px;top:${ty-r}px;width:${r*2}px;height:${r*2}px;border-radius:50%;background:radial-gradient(circle,#fff,#ffe08a 22%,rgba(255,120,30,.7) 45%,rgba(255,80,0,0) 70%)`);
  kA(f,[{opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.2},{opacity:.8,offset:.8},{opacity:0}],{duration:ms})}

/* ===== capas de los poderes (encima de todo; fxStop las quita, p. ej. al saltar el final o empezar otra ronda) ===== */
let FXL=[];
function fxLay(cls){const d=document.createElement('div');d.className='kai-l'+(cls?' '+cls:'');d.setAttribute('aria-hidden','true');document.body.appendChild(d);FXL.push(d);return d}
function fxDone(d){try{d.remove()}catch(e){}FXL=FXL.filter(x=>x!==d)}
function fxStop(){FXL.forEach(d=>{try{d.remove()}catch(e){}});FXL=[];FXF.forEach(f=>{try{f()}catch(e){}});FXF=[]}
/* cosas que hay que regresar a la normalidad si se corta (filtros puestos en fichas, etc.) */
let FXF=[];const fxUndo=f=>{FXF.push(f);return()=>{FXF=FXF.filter(x=>x!==f);try{f()}catch(e){}}};
/* ===== filtros SVG para deformar elementos de verdad (la ficha misma) =====
   fxFilt(id,html) pone (o cambia) un <filter> en un svg escondido y regresa el elemento para animar sus atributos. */
function fxFilt(id,html){let s=document.getElementById('fxdefs');if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='fxdefs';s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;left:0;top:0;width:0;height:0;overflow:hidden';s.innerHTML='<defs></defs>';document.body.appendChild(s)}
  let f=document.getElementById(id);if(f)f.remove();const t=document.createElementNS('http://www.w3.org/2000/svg','svg');t.innerHTML=html;f=t.querySelector('filter');f.id=id;s.firstChild.appendChild(f);return f}
/* ===== los puntos que vuelan al marcador: fxHoldFly(ms,on) hace que el siguiente flyChip (award, j_core.js) espere ms y
   avisa on(elemento) cuando sale, para ponerle su estela (ver fxTrail) ===== */
let FXHOLD=null;
{const fc=flyChip;flyChip=function(){const h=FXHOLD,a=arguments;if(!h)return fc.apply(this,a);FXHOLD=null;
  setTimeout(()=>{const n0=document.querySelectorAll('body > .fly').length;fc.apply(window,a);const L=document.querySelectorAll('body > .fly');try{h.on&&h.on(L.length>n0?L[L.length-1]:null)}catch(e){}},h.ms)}}
function fxHoldFly(ms,on){FXHOLD={ms,on}}
/* lo mismo con el letrero de los puntos («¡+80 para…!»): sale cuando ya terminó el efecto, para que no lo tape */
let FXHC=0;{const c0=cinta;cinta=function(){const h=FXHC,a=arguments;if(!h)return c0.apply(this,a);FXHC=0;setTimeout(()=>c0.apply(window,a),h)}}
function fxHoldCinta(ms){FXHC=ms}
/* estela que sigue a un elemento mientras se mueve (f(E,x,y,vx,vy,dt) suelta las partículas) */
function fxTrail(E,el,f){let lx=null,ly=null;E.d((x,t,dt)=>{if(!el||!el.isConnected)return false;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  if(lx!=null&&dt>0)f(E,cx,cy,(cx-lx)/dt,(cy-ly)/dt,dt);lx=cx;ly=cy;return true})}
/* el rectángulo de un elemento en la pantalla */
const fxRect=el=>{try{return el.getBoundingClientRect()}catch(e){return{left:0,top:0,width:0,height:0,right:0,bottom:0}}};
/* ¿modo ligero? */
const fxLite=()=>{const c=document.documentElement.classList;return c.contains('lite')||c.contains('tvlow')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
window.__j.efx={snd:KSND,fx:kFx,beam:kBeam,quake:kQuake,lay:fxLay,stop:fxStop,files:FXSND,fly:(t,pts)=>flyChip($('#bv'),$('#ts'+t),'+'+pts,t?'gold':'teal',800,()=>{})};
