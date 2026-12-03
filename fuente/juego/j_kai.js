/* ===================== KAIJU «LAVA» EN LA TELE (entrega 3, set de noviembre) =====================
   Reglas del dueño para los kaijus (dic 2026): en la tele nunca el kaiju completo caminando, y solo una parte asomando
   COMO SOMBRA: una silueta oscura que sale de la oscuridad, con las orillas difuminadas entre humo y niebla, que se mueve
   lento y con peso; solo brillan los ojos y los cristales. Antes del aliento los cristales se cargan uno por uno, de la
   cola a la cabeza, mientras la boca brilla cada vez más y se le junta luz. El aliento es lo más épico del juego: un rayo
   grueso (más del 15 % del alto de la pantalla) en capas (centro blanco, amarillo, naranja y rojo), que ondula como lava
   viva, con gotas de magma, humo y ondas de calor; al pegar, explosión con salpicadura y una luz naranja en toda la
   pantalla; temblor fuerte con desenfoque mientras dura y brasas que caen después. Pisotones pesados: tiembla toda la
   pantalla, cae polvo de arriba y se abren grietas anchas de lava que se van apagando. Sonidos propios (zumbido que sube,
   rugido y disparo), moderados y callados con el modo silencio.
   - Entrada (ENT.X.kaiju, 4 s): sala oscura, tres pisotones; con cada uno la sombra sale más de la niebla (primero solo
     los ojos); carga, ruge y el aliento pega en el lugar vacío; al irse el humo ahí aparece el jugador (ENT a los .86).
   - Robo grande (TPFX.lava.steal): sale la sombra por la orilla de su equipo, carga, ruge y el aliento barre el tablero;
     las fichas se ponen al rojo, quedan quemadas un momento y los puntos vuelan a su marcador.
   - Ganar sin que les roben (TPFX.lava.win): dos pisotones, rugido y lluvia de brasas (sin el kaiju).
   La sombra (kHead) es un esqueleto chiquito: cuello, cabeza y quijada (img/kaiju/lava_h_*.webp, de fuente/kaiju/asoma.py)
   y los cristales solos (lava_h_*_c.webp, de fuente/kaiju/cristales.py). Los efectos van en un canvas de toda la pantalla
   (kFx) que corre con kNow (así «Atemporal» los congela). En modo ligero (teles viejas): sin temblor, desenfoque ni
   partículas: la sombra quieta con los ojos y cristales prendidos, un rayo sencillo y un destello. */
var KAI={lava:{src:'img/kaiju/lava',
  /* la cabeza que asoma, en coordenadas del dibujo (svg): box = recuadro de las imágenes (a k×), piv = donde gira la
     cabeza sobre el cuello, hin = bisagra de la quijada, nb = base del cuello (ahí se mece todo), fd = donde el cuello se
     empieza a perder en la oscuridad (y), U/Lw = orilla de arriba y de abajo de la boca, eyes = ojos, cr = cristales en
     el orden en que se encienden (de la cola a la cabeza): [pieza (0 cuello, 1 cabeza), x0, y0, x1, y1] */
  hd:{k:1.5,box:[239.3,3.3,592.7,542.7],piv:[623.7,305.3],hin:[604,262],nb:[470,546],fd:[370,546],
    U:[[600,258],[630,266],[660,270],[690,268],[712,266],[726,266]],Lw:[[604,266],[630,282],[660,292],[690,292],[712,290],[728,284]],
    eyes:[[639,209],[710,213]],
    cr:[[0,259,155,383,340],[0,383,155,439,340],[0,439,155,483,340],[0,483,155,536,340],[0,671,309,734,406],[1,544,110,573,135],[1,613,58,701,195]],
    /* puntos de la orilla de la sombra donde se arremolina la niebla: [x, y, pieza] */
    fog:[[270,210,0],[330,175,0],[420,178,0],[505,215,0],[300,470,0],[400,480,0],[500,470,0],[600,480,0],[700,460,0],[760,420,0],[560,530,0],[420,535,0],[680,525,0],[610,70,1],[720,90,1],[800,150,1],[820,250,1]]},
  /* sonidos propios del dueño (si un día los manda): nombre → archivo (p. ej. charge:'sounds/kaiju/carga.mp3');
     mientras no haya, se hacen con el sintetizador de la tele */
  snd:{}}};
function kaiPre(k){const K=KAI[k];if(!K.ld){K.img={};K.ld=Promise.all(['neck','jaw','top','neck_c','top_c'].map(s=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>r(i);i.src=K.src+'_h_'+s+'.webp';K.img[s]=i})))}return K.ld}
setTimeout(()=>{try{kaiPre('lava')}catch(e){}},2500);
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
  sizzle:t=>noise(t,1,.045,'highpass',5200,.6,{wet:.2})};
const KBUF={};
function kSnd(n,d,a){try{if(S.mute||!ac())return;const t=AC.currentTime+.02+(d||0)/1000,u=KAI.lava.snd[n];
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

/* ===== la sombra que asoma: cuello, cabeza y quijada en silueta, con los ojos y los cristales prendidos =====
   kHead(par,hh,flip,lite): hh = alto en la pantalla del recuadro del dibujo (box). Tres canvas encimados: la silueta
   (a media resolución y desenfocada: orillas suaves), el brillo borroso y lo que brilla nítido (cristales, ojos y boca).
   Devuelve {el, w, h, S, st (la pose), to(p,ms,ez,dl) (cambia la pose poco a poco), set(p) (de golpe), rel(p) (dónde queda
   un punto del dibujo dentro de el, en reposo), at(p,lv) (en la pantalla con la pose de ahorita; lv 0 cuello, 1 cabeza,
   2 quijada), mouth() (de donde sale el aliento) y onCr(i,x,y,sz) (si se pone: cuando se enciende cada cristal)}.
   La pose: hd = cabeza arriba (+) o abajo (−), jw = boca abierta (0..1), br = respiración, nk = el cuello se mece (°),
   rx/ry = cuánto se mueve todo (px), sc = tamaño (se acerca), vis = qué tanto se ve la silueta, bl = qué tan borrosa
   (sale de la niebla), chg = carga de los cristales (0..1, uno por uno), cg = brillo de los cristales sin cargar,
   mg = brillo de la boca, eye = ojos prendidos. El tiempo sale de kNow. */
function kHead(par,hh,flip,lite){const K=KAI.lava,D=K.hd,B=D.box,S=hh/B[3],RD=Math.PI/180,
    X0=B[0]-40,Y0=B[1]-110,CW=B[2]+150,CH=B[3]+130,w=CW*S,h=CH*S,dpr=Math.min(window.devicePixelRatio||1,1.5);
  const wr=document.createElement('div');wr.className='kai-hw';wr.style.width=w+'px';wr.style.height=h+'px';
  const fw=document.createElement('div');fw.className='kai-hf';if(flip)fw.style.transform='scaleX(-1)';wr.appendChild(fw);
  const cv=(q,cl)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*q));c.height=Math.max(1,Math.round(h*q));c.style.width=w+'px';c.style.height=h+'px';if(cl)c.className=cl;fw.appendChild(c);return c};
  const sc=cv(lite?1:.5,'kai-sil'),bc=lite?null:cv(.25,'kai-blm'),gc=cv(dpr),sx=sc.getContext('2d'),gx=gc.getContext('2d'),bx=bc&&bc.getContext('2d');
  par.appendChild(wr);
  const st={hd:0,jw:0,br:1,nk:0,sw:1,rx:0,ry:0,sc:1,vis:1,bl:0,chg:0,cg:.18,mg:0,eye:0},t0=kNow(),lit=[];let tw=[],blN=-1,vN=-1;
  const o={el:wr,w,h,st,S};
  o.to=(p,ms,ez,dl)=>{const t=kNow()+(dl||0);for(const k in p)tw.push({k,a:null,b:p[k],t,d:Math.max(1,ms),ez:ez||'io'});return o};
  o.set=p=>{tw=tw.filter(z=>!(z.k in p));Object.assign(st,p);o.draw();return o};
  const rot=(p,c0,a)=>{const s=Math.sin(a),k=Math.cos(a),dx=p[0]-c0[0],dy=p[1]-c0[1];return[c0[0]+dx*k-dy*s,c0[1]+dx*s+dy*k]};
  /* la cabeza gira sobre el cuello, la quijada sobre su bisagra y todo se mece sobre la base del cuello */
  const pose=()=>{const tt=(kNow()-t0)/1000,b=Math.sin(tt*2*Math.PI/2.6)*st.br,sw=Math.sin(tt*2*Math.PI/3.7+1)*st.sw;
    return{b,ah:(-st.hd*13+b*.9)*RD,aj:(st.jw*16+Math.max(0,b)*.6*st.jw)*RD,an:(st.nk+sw*.7+b*.4)*RD}};
  const T=(p,lv,q)=>{let r=p;if(lv>1)r=rot(r,D.hin,q.aj);if(lv>0)r=rot(r,D.piv,q.ah);return rot(r,D.nb,q.an)};
  const fit=q=>{const u=(q[0]-X0)/CW,v=(q[1]-Y0)/CH;return[(flip?1-u:u)*w,v*h]};
  const org=fit(D.nb);wr.style.transformOrigin=org[0]+'px '+org[1]+'px';
  o.rel=p=>fit(p);
  o.at=(p,lv)=>{const f=fit(T(p,lv==null?1:lv,pose())),L=parseFloat(wr.style.left)||0,Tp=parseFloat(wr.style.top)||0;return[L+st.rx+org[0]+(f[0]-org[0])*st.sc,Tp+st.ry+org[1]+(f[1]-org[1])*st.sc]};
  o.mouth=()=>{const a=o.at(D.U[D.U.length-1],1),b=o.at(D.Lw[D.Lw.length-1],2);return[(a[0]+b[0])/2+(flip?-1:1)*S*st.sc*10,(a[1]+b[1])/2]};
  const img=(c,n)=>{const i=K.img&&K.img[n];if(i&&i.complete&&i.naturalWidth)c.drawImage(i,B[0],B[1],B[2],B[3])};
  const tr=(c,p,a,fn)=>{c.save();c.translate(p[0],p[1]);c.rotate(a);c.translate(-p[0],-p[1]);fn();c.restore()};
  const mpath=(c,q)=>{const L=D.Lw.map(p=>rot(p,D.hin,q.aj));c.beginPath();D.U.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=L.length-1;i>=0;i--)c.lineTo(L[i][0],L[i][1]);c.closePath();return L};
  const gi=kSpr('glow');
  o.draw=()=>{const t=kNow();
    tw=tw.filter(z=>{if(t<z.t)return true;if(z.a===null)z.a=st[z.k];const u=Math.min(1,(t-z.t)/z.d);st[z.k]=z.a+(z.b-z.a)*kEz(z.ez,u);return u<1});
    const q=pose();wr.style.transform=`translate(${st.rx.toFixed(1)}px,${st.ry.toFixed(1)}px) scale(${st.sc.toFixed(4)})`;
    /* 1) la silueta: las piezas en negro (con la boca por dentro), el cuello se pierde en la oscuridad */
    let s=sc.width/w*S;sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='source-over';sx.globalAlpha=1;sx.clearRect(0,0,sc.width,sc.height);
    sx.setTransform(s,0,0,s,-X0*s,-Y0*s);
    tr(sx,D.nb,q.an,()=>{img(sx,'neck');tr(sx,D.piv,q.ah,()=>{if(st.jw>.01){mpath(sx,q);sx.fillStyle='#000';sx.fill()}tr(sx,D.hin,q.aj,()=>img(sx,'jaw'));img(sx,'top')})});
    sx.globalCompositeOperation='source-in';let g=sx.createLinearGradient(0,B[1],0,B[1]+B[3]);g.addColorStop(0,'#1e1129');g.addColorStop(.5,'#100718');g.addColorStop(1,'#050208');sx.fillStyle=g;sx.fillRect(X0,Y0,CW,CH);
    sx.globalCompositeOperation='destination-out';g=sx.createLinearGradient(0,D.fd[0],0,D.fd[1]);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');sx.fillStyle=g;sx.fillRect(X0,D.fd[0],CW,Y0+CH-D.fd[0]);
    const v=kC(st.vis,0,1);if(Math.abs(v-vN)>.004){vN=v;sc.style.opacity=v.toFixed(3)}
    if(!lite){const b=Math.round((hh*.005+st.bl*hh*.03)*4)/4;if(b!==blN){blN=b;sc.style.filter=`blur(${b}px)`}}
    /* 2) lo que brilla: cristales (uno por uno con su destello), ojos y la boca */
    s=dpr*S;gx.setTransform(1,0,0,1,0,0);gx.globalCompositeOperation='source-over';gx.globalAlpha=1;gx.clearRect(0,0,gc.width,gc.height);gx.setTransform(s,0,0,s,-X0*s,-Y0*s);
    gx.globalCompositeOperation='lighter';const n=D.cr.length;
    D.cr.forEach((r,i)=>{const cv2=st.chg*(n+.6)-i,on=kC(cv2/.3,0,1),f=cv2>.3?kC(1-(cv2-.3)/1.2,0,1):0,a=Math.max(st.cg*(.75+.25*Math.sin(t*.004+i*1.3)),on),cx=(r[1]+r[3])/2,cy=(r[2]+r[4])/2;
      if(cv2>.3&&!lit[i]){lit[i]=1;if(o.onCr)try{const p=o.at([cx,cy],r[0]);o.onCr(i,p[0],p[1],Math.max(r[3]-r[1],r[4]-r[2])*S*st.sc)}catch(e){}}else if(cv2<=0)lit[i]=0;
      if(a<.01)return;const dr=()=>{gx.save();gx.beginPath();gx.rect(r[1]-6,r[2]-6,r[3]-r[1]+12,r[4]-r[2]+12);gx.clip();gx.globalAlpha=Math.min(1,a);img(gx,r[0]?'top_c':'neck_c');if(f>.02){gx.globalAlpha=f;img(gx,r[0]?'top_c':'neck_c')}gx.restore();
        if(f>.02){const R=Math.max(r[3]-r[1],r[4]-r[2])*(.5+f*.8);gx.globalAlpha=f*.9;gx.drawImage(gi,cx-R,cy-R,R*2,R*2)}};
      tr(gx,D.nb,q.an,()=>{if(r[0])tr(gx,D.piv,q.ah,dr);else dr()})});
    tr(gx,D.nb,q.an,()=>tr(gx,D.piv,q.ah,()=>{
      if(st.mg>.01&&st.jw>.02){const L=mpath(gx,q),cx=D.hin[0]+40,cy=(D.U[2][1]+L[2][1])/2,m=Math.min(1,st.mg),g2=gx.createRadialGradient(cx,cy,2,cx,cy,150);
        g2.addColorStop(0,`rgba(255,250,222,${m})`);g2.addColorStop(.35,`rgba(255,170,50,${.85*m})`);g2.addColorStop(.8,`rgba(200,50,10,${.35*m})`);g2.addColorStop(1,`rgba(120,20,5,${.15*m})`);gx.globalAlpha=1;gx.fillStyle=g2;gx.fill()}
      if(st.mg>.01){const m=Math.min(1.3,st.mg),cx=D.U[D.U.length-1][0],cy=D.U[D.U.length-1][1]+14,R=36+110*m*(.92+.08*Math.sin(t*.03));gx.globalAlpha=Math.min(1,m);gx.drawImage(gi,cx-R,cy-R,R*2,R*2)}
      if(st.eye>.01){const ef=Math.min(1,st.eye*(.9+.1*Math.sin(t*.011)));D.eyes.forEach((e,i)=>{const r=i?24:28,g3=gx.createRadialGradient(e[0],e[1],0,e[0],e[1],r);
        g3.addColorStop(0,`rgba(255,248,210,${ef})`);g3.addColorStop(.16,`rgba(255,180,50,${ef})`);g3.addColorStop(.5,`rgba(255,110,10,${ef*.45})`);g3.addColorStop(1,'rgba(255,80,0,0)');gx.globalAlpha=1;gx.fillStyle=g3;gx.fillRect(e[0]-r,e[1]-r,r*2,r*2)})}}));
    gx.globalCompositeOperation='source-over';gx.globalAlpha=1;
    if(bx){bx.globalCompositeOperation='source-over';bx.clearRect(0,0,bc.width,bc.height);bx.drawImage(gc,0,0,bc.width,bc.height)}};
  const loop=()=>{if(!wr.isConnected)return;try{o.draw()}catch(e){}requestAnimationFrame(loop)};
  kaiPre('lava').then(()=>{if(wr.isConnected)o.draw()});o.draw();if(!lite)requestAnimationFrame(loop);
  return o}

/* ===== los efectos (en el motor kFx) ===== */
/* niebla y humo arremolinados en la orilla de la sombra (que no se vean orillas duras) */
function kFog(E,h,ms,o){o=o||{};const t0=kNow(),FP=KAI.lava.hd.fog;
  const one=age=>{const z=FP[(Math.random()*FP.length)|0],p=h.at([z[0]+kR(-30,30),z[1]+kR(-20,20)],z[2]),r=h.S*h.st.sc*kR(70,120);
    E.p({x:p[0],y:p[1],vx:kR(-26,26)+(o.vx||0),vy:kR(-22,-5),age:age||0,life:kR(2000,3000),s:r,s1:r*kR(1.7,2.3),a:o.a||.6,fi:.3,spr:'fog',op:'source-over',rt:kR(0,6),rs:kR(-.0004,.0004),lit:o.lit||0})};
  for(let i=0;i<(o.pre||0);i++)one(kR(0,1600));
  E.d((x,t,dt)=>{if(t-t0>ms)return false;for(let n=Math.floor(dt*(o.n||14)+Math.random());n>0;n--)one();return true})}
/* banco de niebla pegado al piso (de x0 a x1) */
function kFogBank(E,x0,x1,n,a){for(let i=0;i<n;i++){const r=kR(70,130)*E.H/720;E.p({x:kR(x0,x1),y:E.H-kR(-20,60),vx:kR(-18,18),vy:kR(-8,0),age:kR(0,1800),life:kR(2600,3800),s:r,s1:r*1.8,a:a||.65,fi:.25,spr:'fog',op:'source-over',rt:kR(0,6)})}}
/* polvo que cae de arriba (el techo se sacude) */
function kDustTop(E,n){for(let i=0;i<n;i++)E.p({x:kR(0,E.W),y:kR(-30,0),vx:kR(-15,15),vy:kR(0,90),g:kR(260,420),dr:.6,life:kR(1400,2300),s:kR(1.4,3.4),a:.9,spr:'speck',op:'source-over'});
  for(let i=0;i<Math.round(n/9);i++){const r=kR(50,110);E.p({x:kR(0,E.W),y:kR(-40,10),vx:kR(-10,10),vy:kR(25,60),life:kR(1800,2600),s:r,s1:r*1.7,a:.45,fi:.15,spr:'dust',op:'source-over',rt:kR(0,6)})}}
/* grieta ancha de lava en el piso (de x,y para arriba): se abre de golpe, brilla y se va apagando */
const kMix=(a,b,u)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*kC(u,0,1))).join(',')})`;
function kCrack(E,px,py,sz){const BR=[],t0=kNow(),life=2900;
  const br=(x0,y0,a,w,n,dep)=>{const pts=[[x0,y0,w]];let cx=x0,cy=y0;for(let i=0;i<n;i++){a+=kR(-.4,.4);const l=sz*kR(.05,.09);cx+=Math.cos(a)*l;cy+=Math.sin(a)*l*.28;w*=kR(.7,.84);pts.push([cx,cy,w]);
      if(dep<2&&Math.random()<.28)br(cx,cy,a+kR(.6,1)*(Math.random()<.5?-1:1),w*.8,Math.max(2,n-i-2),dep+1)}BR.push(pts)};
  for(let i=0;i<5;i++)br(px+kR(-.04,.04)*sz,py,-Math.PI*(.04+.92*(i+kR(.2,.8))/5),sz*kR(.045,.065),(kR(4,7))|0,1);
  E.d((x,t)=>{const a=t-t0;if(a>=life)return false;const gr=Math.min(1,a/170),T=Math.max(0,1-a/(life*.8)),al=Math.min(1,(life-a)/500),
      col=T>.6?kMix([255,250,215],[255,170,50],(1-T)/.4):T>.3?kMix([255,170,50],[214,48,10],(.6-T)/.3):kMix([214,48,10],[38,13,10],(.3-T)/.3);
    x.lineCap='round';x.lineJoin='round';
    [[5,'rgba(20,8,6,.92)','source-over',1],[0,col,'source-over',1],[0,`rgba(255,110,20,${(.38*T).toFixed(3)})`,'lighter',2.6],[0,`rgba(255,250,210,${(T*T).toFixed(3)})`,'lighter',.32]].forEach(z=>{
      x.globalCompositeOperation=z[2];x.globalAlpha=al;x.strokeStyle=z[1];
      BR.forEach(pts=>{const m=Math.max(1,Math.round((pts.length-1)*gr));for(let i=0;i<m&&i<pts.length-1;i++){const p=pts[i],q2=pts[i+1];x.lineWidth=(p[2]+q2[2])/2*z[3]+z[0];x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q2[0],q2[1]);x.stroke()}})});
    return true})}
/* un pisotón: temblor de toda la pantalla, polvo de arriba y del piso, grieta de lava (pow = fuerza) */
function kStomp(E,px,py,sz,pow,sh,fl){kSnd('stomp',0,pow);kQuake(sh,8+12*pow,520+320*pow,pow>.9?1.4:0,0,fl);E.flash(px,py,.22*pow,520);kDustTop(E,Math.round(45+60*pow));
  for(let i=0;i<12;i++){const a=i%2?kR(-.35,0):kR(-Math.PI,-Math.PI+.35),r=sz*kR(.1,.16);E.p({x:px+kR(-.3,.3)*sz,y:py-kR(0,20),vx:Math.cos(a)*kR(80,260),vy:Math.sin(a)*kR(30,90)-10,dr:1.6,life:kR(1100,1700),s:r,s1:r*2.4,a:.6,fi:.1,spr:'dust',op:'source-over',rt:kR(0,6)})}
  if(pow>=.6)kCrack(E,px,py,sz*(.8+.5*pow))}
/* luz que se junta en la boca mientras carga */
function kGlints(E,h,d){const t0=kNow(),R=h.S*h.st.sc*240;E.d((x,t,dt)=>{const u=(t-t0)/d;if(u>=1)return false;
  for(let n=Math.floor(dt*(30+160*u*u)+Math.random());n>0;n--){const m=h.mouth(),a=kR(0,Math.PI*2),r=R*kR(.45,1.1),x0=m[0]+Math.cos(a)*r,y0=m[1]+Math.sin(a)*r;
    E.p({x0,y0,x:x0,y:y0,hm:()=>h.mouth(),sw:kR(-.45,.45)*r,life:kR(420,700),s:kR(2.5,5.5),a:1,fi:.2,fo:.3,tr:.04,col:'#ffe2a0',spr:'spark'})}
  return true})}
/* cada cristal que se enciende: chispitas y su campanita */
const kCrFx=E=>(i,px,py,sz)=>{kSnd('ting',0,i);for(let k=0;k<10;k++){const a=kR(0,Math.PI*2),sp=kR(80,260);E.p({x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dr:3,life:kR(300,600),s:kR(2,4),tr:.03,col:'#fff0b0',spr:'spark'})}
  E.p({x:px,y:py,life:380,s:sz*.5,s1:sz*1.4,a:.9,spr:'glow'})};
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
/* grietas que brillan en una ficha quemada (svg chiquito) */
function kCrk(w,h){let d='';for(let i=0;i<4;i++){let x=kR(.1,.9)*w,y=kR(.15,.85)*h;d+=`M${x|0} ${y|0}`;for(let j=0;j<4;j++){x=kC(x+kR(-.18,.18)*w,0,w);y=kC(y+kR(-.45,.45)*h,0,h);d+=`L${x|0} ${y|0}`}}
  return`<svg width="${w|0}" height="${h|0}" style="position:absolute;left:0;top:0"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="rgba(255,100,20,.5)" stroke-width="6"/><path d="${d}" stroke="#ffc060" stroke-width="1.8"/></g></svg>`}
/* versión ligera del aliento (teles viejas): una barra con degradado, sin partículas */
function kBeamLite(fr,mx,my,tx,ty,ms,H){const L=Math.hypot(tx-mx,ty-my),A=Math.atan2(ty-my,tx-mx)*180/Math.PI,bh=H*.16;
  const b=kP(fr,`left:${mx}px;top:${my-bh/2}px;width:${L}px;height:${bh}px;transform-origin:0 50%`,'<b class="kai-bm0"></b><b class="kai-bm1"></b>','kai-bm');
  kA(b,[{transform:`rotate(${A}deg) scaleX(0)`},{transform:`rotate(${A}deg) scaleX(1)`,offset:.15},{transform:`rotate(${A}deg) scaleX(1)`,offset:.82},{transform:`rotate(${A}deg) scaleX(1) scaleY(0)`}],{duration:ms,easing:'linear'});
  const r=bh,f=kP(fr,`left:${tx-r}px;top:${ty-r}px;width:${r*2}px;height:${r*2}px;border-radius:50%;background:radial-gradient(circle,#fff,#ffe08a 22%,rgba(255,120,30,.7) 45%,rgba(255,80,0,0) 70%)`);
  kA(f,[{opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.2},{opacity:.8,offset:.8},{opacity:0}],{duration:ms})}
/* carga: los cristales se encienden uno por uno de la cola a la cabeza, la boca brilla cada vez más y se le junta luz */
function kCharge(E,h,d){kSnd('hum',0,d/1000);h.to({chg:1},d,'lin');h.to({mg:.85},d,'in');h.to({hd:.4,jw:.5},d,'io');if(E)kGlints(E,h,d)}
/* rugido: echa la cabeza para atrás y abre toda la boca */
function kRoar(E,h,sh,Tm){kSnd('roar');h.to({hd:.75,jw:.95,mg:1},320,'out');kQuake(sh,5,700);Tm(120,()=>{const m=h.mouth();kRing(E,m[0],m[1],h.S*150,3)})}

/* ===== la entrada (pantalla completa). F = la capa que da ENT (la quita al terminar) ===== */
function kaiEnt(F,el,ms,o,lite){const W=innerWidth,H=innerHeight,c=el.getBoundingClientRect(),tx=c.left+c.width/2,ty=c.top+c.height/2,sh=ms<2600;
  F.classList.add('kai-ent');const Tm=kTm(F),at=f=>ms*f;kaiPre('lava');
  const lob=document.getElementById('lobby'),SK=[F,lob],FL=[lob];
  /* la sala se oscurece, con un hueco de luz donde va la tarjeta (más grande que la pantalla: el temblor no enseña orillas) */
  const rx=Math.max(c.width*.85,200),ry=Math.max(c.height*1.7,120);
  const sky=kP(F,`left:-60px;top:-60px;width:${W+120}px;height:${H+120}px;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(90,20,6,.3)),radial-gradient(${rx}px ${ry}px at ${tx+60}px ${ty+60}px,rgba(12,5,16,.25),rgba(12,5,16,.55) 45%,rgba(6,2,9,.95) 100%)`);
  kA(sky,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.9},{opacity:0}],{duration:ms});
  const bk=kP(F,`width:${W}px;height:${H}px`);
  /* la sombra, en la esquina de abajo contraria a la tarjeta, viendo hacia ella */
  const flip=tx<W/2,dir=flip?-1:1,hh=Math.min(H*.8,W*.5),h=kHead(F,hh,flip,lite),e0=h.rel([300,0])[0],mo=h.rel([728,276]),
    left=flip?W-e0:-e0,top=H*.66-mo[1];
  h.el.style.left=left+'px';h.el.style.top=top+'px';
  const hc=[left+h.rel([560,280])[0],top+h.rel([560,280])[1]];
  /* luz caliente detrás (para que se lea la silueta) */
  const bl=kP(bk,`left:${hc[0]-hh*.8}px;top:${hc[1]-hh*.6}px;width:${hh*1.6}px;height:${hh*1.3}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,110,40,.5),rgba(160,40,20,.25) 50%,rgba(80,10,10,0))`);
  if(lite){h.set({vis:1,eye:1,chg:1,cg:1,mg:1,jw:.7,hd:.2});
    kA(h.el,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.78},{opacity:0}],{duration:ms});kA(bl,[{opacity:0},{opacity:.8,offset:.15},{opacity:.8,offset:.78},{opacity:0}],{duration:ms});
    Tm(at(.08),()=>kSnd('stomp',0,.8));
    Tm(at(.32),()=>{kSnd('blast',0,.5);const m=h.mouth();kBeamLite(F,m[0],m[1],tx,ty,at(.4),H)});
    const g=kP(F,`left:${c.left-40}px;top:${c.top-40}px;width:${c.width+80}px;height:${c.height+80}px;border-radius:40px;background:radial-gradient(closest-side,#ff8a1a,transparent)`);
    kA(g,[{opacity:0},{opacity:0,offset:.45},{opacity:.9,offset:.6},{opacity:.8,offset:.86},{opacity:0}],{duration:ms});return}
  const E=kFx(F,h.el);kA(E.c,[{opacity:1},{opacity:1,offset:.9},{opacity:0}],{duration:ms});h.onCr=kCrFx(E);
  const fx=left+h.rel([300,0])[0],fx1=left+h.rel([820,0])[0],bx0=Math.min(fx,fx1),bx1=Math.max(fx,fx1),sx=(bx0+bx1)/2;
  kFogBank(E,bx0-40,bx1+40,sh?14:22,.7);
  const W0=H*.09,boom=()=>(px,py)=>kBoom(E,px,py,Math.max(c.height,70)*.95),
    tg=u=>{const e=1-Math.pow(1-Math.min(1,u*1.7),2);return[tx-dir*W*.05*(1-e),ty-H*.07*(1-e)]};
  if(sh){/* la corta (cuando hay fila): un pisotón, carga rápida y el aliento */
    h.set({vis:0,bl:.8,ry:H*.25,sc:.95,hd:-.2,cg:0});kFog(E,h,ms,{n:12,pre:8,a:.55,lit:.25});
    kStomp(E,sx,H+6,hh,.85,SK,[]);h.to({vis:1,bl:0,ry:0,sc:1,hd:.05,cg:.18},460,'hv');h.to({eye:1},200,'out',120);kA(bl,[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.85},{opacity:0}],{duration:ms});
    Tm(380,()=>kCharge(E,h,330));
    Tm(730,()=>{kSnd('roar');kSnd('blast',0,.5);h.to({hd:-.12,jw:1,mg:1},130,'out');kQuake(SK,12,600,2,1,FL);kBeam(E,()=>h.mouth(),tg,500,W0,{hit:boom()})});
    Tm(1230,()=>{h.to({mg:0,chg:0,jw:.1,hd:0},220);h.to({vis:0,bl:1,ry:H*.3,eye:0},260,'in',60)});return}
  /* 1) tres pisotones que se acercan; con cada uno la sombra sale más de la niebla (primero solo los ojos) */
  h.set({vis:0,bl:1,ry:H*.42,sc:.94,nk:-2,hd:-.25,eye:0,cg:0,br:.6});kFog(E,h,at(.9),{n:16,pre:10,a:.55,lit:.2});
  kA(bl,[{opacity:0},{opacity:0,offset:.05},{opacity:.55,offset:.16},{opacity:1,offset:.3},{opacity:1,offset:.82},{opacity:0,offset:.96}],{duration:ms});
  const z=ms/4000,Z=v=>v*z;
  Tm(Z(120),()=>{kStomp(E,sx-dir*hh*.25,H+6,hh,.55,SK,[]);h.to({eye:1},90,'out',90);h.to({eye:.35},120,'in',230);h.to({eye:1},160,'out',380);h.to({vis:.3,bl:.75,ry:H*.3},700,'hv')});
  Tm(Z(560),()=>{kStomp(E,sx,H+6,hh,.8,SK,[]);h.to({vis:.75,bl:.4,ry:H*.15,sc:.97,nk:-1,hd:-.1,cg:.12},650,'hv')});
  Tm(Z(1000),()=>{kStomp(E,sx+dir*hh*.15,H+6,hh*1.1,1.05,SK,FL);h.to({vis:1,bl:0,ry:0,sc:1,nk:0,hd:.05,cg:.18,br:1},760,'hv')});
  /* 2) carga, 3) ruge, 4) el aliento pega en el lugar vacío */
  Tm(Z(1250),()=>kCharge(E,h,Z(900)));
  Tm(Z(2150),()=>kRoar(E,h,SK,Tm));
  Tm(Z(2450),()=>{const d=Z(850);h.to({hd:-.12,jw:1,nk:1.5},170,'out');kSnd('blast',0,d/1000);kQuake(SK,15,d+150,2.2,1,FL);kBeam(E,()=>h.mouth(),tg,d,W0,{hit:boom()})});
  /* 5) se vuelve a hundir en la oscuridad, caen brasas y del humo sale el jugador (ENT a los .86) */
  Tm(Z(3300),()=>{h.to({mg:0,chg:0,jw:.15,hd:0,nk:0},450);h.to({vis:0,bl:1,ry:H*.4,sc:.95,eye:0},650,'in',200);kEmbers(E,40,0,700);kSnd('sizzle')});
  const g=kP(F,`left:${c.left-40}px;top:${c.top-40}px;width:${c.width+80}px;height:${c.height+80}px;border-radius:40px;background:radial-gradient(closest-side,#ff8a1a,transparent)`);
  kA(g,[{opacity:0},{opacity:0,offset:.64},{opacity:.85,offset:.7},{opacity:.6,offset:.86},{opacity:0}],{duration:ms})}
kaiEnt.ms=4000;
if(window.ENT&&ENT.X)ENT.X.kaiju=kaiEnt;

/* ===== momentos en el tablero (sus propias capas) ===== */
function kLay(){const d=document.createElement('div');d.className='kai-l';d.setAttribute('aria-hidden','true');document.body.appendChild(d);return d}
/* robo grande (lo más trabajado): la sombra sale por la orilla de su equipo, carga, ruge y el aliento barre el tablero;
   las fichas se ponen al rojo, quedan quemadas un momento y los puntos vuelan a su marcador */
function kaiSteal(o){return new Promise(res=>{const W=innerWidth,H=innerHeight,lite=!!o.lite,t=o.t===1?1:0,bd=$('#board'),sc=$('#ts'+t);
  if(!bd){res();return}const br=bd.getBoundingClientRect(),F=kLay(),Tm=kTm(F);kaiPre('lava');
  const flip=t===1,dir=flip?-1:1,END=lite?1900:4600;setTimeout(()=>{F.remove();res()},END);
  const gm=$('#game'),bg=$('#bgstage'),SK=[F,gm,bg],FL=[gm,bg];
  /* lo que se ve del tablero */
  const vt=Math.max(br.top,0),vb=Math.min(br.bottom,H),vh=Math.max(40,vb-vt),tiles=[...bd.querySelectorAll('.tile')].filter(e=>{const r=e.getBoundingClientRect();return e.offsetWidth>0&&r.bottom>0&&r.top<H});
  const vg=kP(F,`left:-40px;top:-40px;width:${W+80}px;height:${H+80}px;background:radial-gradient(75% 100% at ${flip?100:0}% 100%,rgba(16,4,10,.88),rgba(30,6,10,.55) 45%,rgba(30,6,10,0) 75%)`);
  kA(vg,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.82},{opacity:0}],{duration:END});
  /* la sombra: la boca a la orilla del tablero; el cuello se va por la esquina de abajo */
  const hh=Math.min(H*.8,W*.52),h=kHead(F,hh,flip,lite),mo=h.rel([728,276]),
    mx=flip?Math.min(br.right-br.width*.02,W*.8):Math.max(br.left+br.width*.02,W*.2),my=kC(vt+vh*.42,H*.35,H*.85);
  h.el.style.left=(mx-mo[0])+'px';h.el.style.top=Math.max(my-mo[1],H-h.h*.98)+'px';
  if(lite){h.set({vis:1,eye:1,jw:.7,hd:.1,cg:1,chg:1,mg:1});
    kA(h.el,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{opacity:0}],{duration:END});
    Tm(500,()=>{const g=kP(F,`left:${br.left}px;top:${vt}px;width:${br.width}px;height:${vh}px;border-radius:18px;background:rgba(255,110,30,.35);box-shadow:0 0 40px rgba(255,110,30,.6)`);kA(g,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:900});kSnd('blast',0,.5)});
    Tm(150,()=>kSnd('roar'));return}
  const E=kFx(F,h.el);kA(E.c,[{opacity:1},{opacity:1,offset:.9},{opacity:0}],{duration:END});h.onCr=kCrFx(E);
  const ex=flip?W:0;kFogBank(E,flip?W*.45:-40,flip?W+40:W*.55,18,.7);
  /* 1) pisotón y la sombra sale de la oscuridad (pesada, con niebla) */
  h.set({vis:0,bl:1,ry:H*.4,sc:.94,nk:-2,hd:-.2,eye:0,cg:0,br:.6});kFog(E,h,3800,{n:15,pre:8,a:.55,lit:.15});
  Tm(80,()=>kStomp(E,ex+dir*W*.22,H+6,hh,.8,SK,[]));
  Tm(150,()=>h.to({vis:1,bl:0,ry:0,sc:1,nk:0,hd:.1,cg:.18,br:1},950,'hv'));
  Tm(420,()=>{h.to({eye:1},90,'out');h.to({eye:.4},110,'in',160);h.to({eye:1},150,'out',300)});
  /* 2) carga, 3) ruge */
  Tm(1000,()=>kCharge(E,h,900));
  Tm(1900,()=>kRoar(E,h,SK,Tm));
  /* 4) el aliento barre el tablero de su lado al otro */
  const tb=2200,db=1100,n0=[flip?br.right-br.width*.2:br.left+br.width*.2,vt+vh*.3],n1=[flip?br.left+br.width*.08:br.right-br.width*.08,vt+vh*.78],
    tg=u=>[n0[0]+(n1[0]-n0[0])*u,n0[1]+(n1[1]-n0[1])*u];
  Tm(tb,()=>{h.to({hd:-.35,jw:1},160,'out');h.to({hd:-.6},db*.85,'io',160);kSnd('blast',0,db/1000);kSnd('sizzle',400);kQuake(SK,13,db+150,2,1,FL);
    kBeam(E,()=>h.mouth(),tg,db,H*.09,{hit:(px,py)=>kBoom(E,px,py,Math.min(vh,br.width)*.18)})});
  Tm(tb+db,()=>{h.to({mg:0,chg:0,jw:.12,hd:.05},450);kEmbers(E,45,0,900)});
  /* las fichas se ponen al rojo y quedan quemadas un momento (y se les quita solo) */
  tiles.forEach(e=>{const r=e.getBoundingClientRect(),cx=r.left+r.width/2,u=kC((cx-n0[0])/((n1[0]-n0[0])||1),0,1);
    Tm(tb+Math.max(170,u*db),()=>{
      try{e.animate([{filter:'none'},{filter:'brightness(1.7) sepia(1) saturate(4) hue-rotate(-28deg)',offset:.08},{filter:'brightness(1.4) sepia(1) saturate(3.5) hue-rotate(-30deg)',offset:.32},{filter:'brightness(.34) sepia(.7) saturate(1.3)',offset:.55},{filter:'brightness(.34) sepia(.7) saturate(1.3)',offset:.8},{filter:'none'}],{duration:2400,easing:'ease-out'})}catch(x){}
      const s=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:12px;background:radial-gradient(ellipse at 50% 60%,rgba(255,250,210,.75),rgba(255,140,30,.55) 40%,rgba(200,30,0,.35) 75%,rgba(200,30,0,0));box-shadow:0 0 22px 6px rgba(255,90,20,.7),inset 0 0 14px rgba(255,220,140,.9)`);
      kA(s,[{opacity:0},{opacity:1,offset:.05},{opacity:.85,offset:.3},{opacity:0,offset:.55},{opacity:0}],{duration:2400});
      const ch=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 55%,rgba(18,6,4,.62),rgba(36,10,4,.5) 60%,rgba(36,10,4,.2));box-shadow:inset 0 0 12px rgba(255,90,20,.6)`,kCrk(r.width,r.height));
      kA(ch,[{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.5},{opacity:.9,offset:.8},{opacity:0}],{duration:2400});
      for(let i=0;i<3;i++){const rr=r.height*kR(.6,.9);E.p({x:r.left+r.width*kR(.15,.85),y:r.top+r.height*.3,vx:kR(-15,15),vy:kR(-70,-35),age:-i*140,life:kR(1300,1900),s:rr,s1:rr*2.2,a:.55,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:.8})}})});
  /* los puntos vuelan a su marcador como brasas */
  if(sc){const sr=sc.getBoundingClientRect(),sx=sr.left+sr.width/2,sy=sr.top+sr.height/2;
    Tm(tb+650,()=>{for(let i=0;i<22;i++){const tl=tiles.length?tiles[i%tiles.length].getBoundingClientRect():{left:br.left,top:vt,width:br.width,height:vh},x0=tl.left+tl.width*kR(.2,.8),y0=tl.top+tl.height*kR(.3,.7);
      E.p({x0,y0,x:x0,y:y0,hm:()=>[sx,sy],sw:kR(-160,160),age:-i*40,life:kR(800,1050),s:kR(5,9),a:1,fi:.1,fo:.2,tr:.05,col:'#ffb040',spr:'glow'})}});
    Tm(tb+1700,()=>{E.flash(sx,sy,.35,600);kRing(E,sx,sy,sr.height*.6,2);E.p({x:sx,y:sy,life:600,s:sr.height*.6,s1:sr.height*1.6,a:1,spr:'glow'})})}
  /* 5) se vuelve a hundir en la oscuridad */
  Tm(3500,()=>h.to({vis:0,bl:1,ry:H*.35,sc:.95,eye:0},850,'in'))})}
/* ganar sin que les roben: dos pisotones pesados, rugido y lluvia de brasas (sin el kaiju) */
function kaiWin(o){return new Promise(res=>{const W=innerWidth,H=innerHeight,lite=!!o.lite,F=kLay(),Tm=kTm(F),END=lite?1500:3600;setTimeout(()=>{F.remove();res()},END);
  const sky=kP(F,`left:-40px;top:-40px;width:${W+80}px;height:${H+80}px;background:linear-gradient(180deg,rgba(7,3,11,.55),rgba(16,6,20,.3) 55%,rgba(120,26,8,.55))`);
  kA(sky,[{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.82},{opacity:0}],{duration:END});
  if(lite){const f=kP(F,`width:${W}px;height:${H}px;background:rgba(255,110,30,.35)`);kA(f,[{opacity:0},{opacity:0,offset:.1},{opacity:1,offset:.15},{opacity:0,offset:.5},{opacity:0}],{duration:END});
    Tm(150,()=>kSnd('stomp',0,1));Tm(550,()=>kSnd('roar'));return}
  const E=kFx(F),gm=$('#game'),bg=$('#bgstage'),SK=[F,gm,bg],FL=[gm,bg];kA(E.c,[{opacity:1},{opacity:1,offset:.88},{opacity:0}],{duration:END});
  Tm(150,()=>kStomp(E,W*.3,H+6,H*.9,.85,SK,[]));
  Tm(700,()=>kStomp(E,W*.66,H+6,H*1.05,1.15,SK,FL));
  Tm(1250,()=>{kSnd('roar');kQuake(SK,5,1300);kRing(E,W/2,H*1.02,H*.5,4);E.flash(W/2,H,.6,1400);
    const v=kP(F,`width:${W}px;height:${H}px;box-shadow:inset 0 0 ${H*.25}px rgba(255,60,10,.65)`);kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:.7,offset:.6},{opacity:0}],{duration:1400})});
  kEmbers(E,80,1300,1900)})}
TPFX.lava={steal:kaiSteal,win:kaiWin};
window.__j.kai={K:KAI,pre:kaiPre,ent:kaiEnt,steal:kaiSteal,win:kaiWin,head:kHead,fx:kFx,snd:KSND};
