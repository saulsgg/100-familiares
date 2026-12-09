/* ===================== MOTOR DE EFECTOS DE LA TELE (dic 2026) =====================
   Regla del dueño (dic 2026): NADA de modelos animados en pantalla (ni el kaiju, ni su cabeza, ni su sombra; el modelo
   solo va en su icono). Todo es puro efecto que le pasa DE VERDAD al tablero y a las tarjetas (la ficha misma se
   calienta, se deforma y gotea…), no rayas dibujadas encima.
   Aquí va lo que comparten todos los paquetes de efectos (FXP en j_fxp.js): un canvas de toda la pantalla con
   partículas (kFx), la luz que ilumina la pantalla, el temblor (kQuake), los sonidos (kSnd: solo archivos del dueño en FXSND), el rayo en capas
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


/* ===== sonidos: SOLO archivos de verdad (dic 2026: los hechos con código se quitaron porque sonaban mal).
   Cada paquete pondría los suyos con su nombre propio, p. ej. FXSND['lava:rugido']='sounds/lava_rugido.mp3' (en j_fxp.js),
   así dos sets en la misma partida no se pisan. Un nombre sin archivo va callado.
   Dic 2026 (v99): el dueño quitó los sonidos de TODOS los sets («no me gustaron»): hoy FXSND va vacío y todo va callado.
   Se bajan y preparan con fxSndLoad() junto con los demás sonidos de la tele (loadSounds en new.js), para que suenen
   desde la primera vez (antes se bajaban al pedirlos y la primera vez iba callado). ===== */
const KBUF={};
var FXSND={};
function kLoad(n){const u=FXSND[n];if(!u||KBUF[n]||!AC)return;KBUF[n]=1;
  fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(x=>new Promise((ok,no)=>AC.decodeAudioData(x,ok,no))).then(x=>{KBUF[n]=x}).catch(()=>{delete KBUF[n]})}
function fxSndLoad(){try{if(!AC)return;for(const n in FXSND)kLoad(n)}catch(e){}}
window.fxSndLoad=fxSndLoad;
/* en la vitrina (videos de los sets) cada sonido se anota en window.__vsnd para que grabar.py los meta al video: el video se graba sin
   sonido. r = la velocidad de la cámara lenta en ese momento (en cámara lenta suenan más graves) */
function kSndLog(n,d,a){try{if(!FXSND[n]||!document.body||!document.body.classList.contains('vit-on'))return;const L=window.__vsnd=window.__vsnd||[];if(L.length>3000)return;
  const ts=window.__j&&__j.vit&&__j.vit.TS;L.push({n,t:Date.now()+(d||0),a:a>0?a:1,r:ts?ts.rate():1})}catch(e){}}
function kSnd(n,d,a){kSndLog(n,d,a);try{const u=FXSND[n];if(!u||S.mute||!ac())return;const t=AC.currentTime+.02+(d||0)/1000,b=KBUF[n];
  if(b&&b.duration){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=.5*(a>0?Math.min(1.5,a):1);s.connect(g);out(g,.2);s.start(t);KSN.push(n);if(KSN.length>40)KSN.shift();return}
  kLoad(n)}catch(e){}}
/* los últimos que sonaron (para las pruebas) */
const KSN=[];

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
  else if(n==='rglow')rg(r,r,r,[[0,'#fff2f3'],[.14,'rgba(255,170,178,.95)'],[.32,'rgba(255,40,62,.6)'],[.62,'rgba(200,0,30,.18)'],[1,'rgba(160,0,20,0)']]);   /* rojos: Caprini */
  else if(n==='rspark')rg(r,r,r,[[0,'#fff'],[.25,'rgba(255,196,200,.92)'],[.6,'rgba(255,40,62,.36)'],[1,'rgba(200,0,20,0)']]);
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
function kBoom(E,px,py,sz,sn){kSnd(sn||'explo');E.flash(px,py,1.1,950);const t0=kNow(),gi=kSpr('glow');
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
/* fxHoldCinta(ms,cls): el siguiente letrero («¡+80 para…!», cinta en new.js) espera ms y sale con las clases cls (p. ej. 'fx-fire fx-lava') */
let FXHC=null;{const c0=cinta;cinta=function(){const h=FXHC,a=arguments;if(!h)return c0.apply(this,a);FXHC=null;
  setTimeout(()=>{c0.apply(window,a);const r=$('#rib');if(h.cls&&r)h.cls.split(' ').forEach(c=>{if(c)r.classList.add(c)});try{h.on&&h.on(r)}catch(e){}},h.ms)}}
/* on(rib): algo más que hacer con el letrero en cuanto sale (p. ej. sus ecos en «Papupistan») */
function fxHoldCinta(ms,cls,on){FXHC={ms:ms||0,cls:cls||'',on:on||null}}
/* para las pruebas y los videos: el letrero de adentro (el de window es el de antes de envolverlo) */
window.__cinta=function(){return cinta.apply(this,arguments)};
/* estela que sigue a un elemento mientras se mueve (f(E,x,y,vx,vy,dt) suelta las partículas) */
function fxTrail(E,el,f){let lx=null,ly=null;E.d((x,t,dt)=>{if(!el||!el.isConnected)return false;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  if(lx!=null&&dt>0)f(E,cx,cy,(cx-lx)/dt,(cy-ly)/dt,dt);lx=cx;ly=cy;return true})}
/* el rectángulo de un elemento en la pantalla */
/* copia de un elemento con su estilo calculado ya puesto (fuera de su lugar pierde las reglas de su contenedor); con r, encima
   de donde está (si la página está escalada, la copia lleva la misma escala: transform-origin arriba a la izquierda) */
/* nsv: no copiar el estilo de lo de adentro de los dibujos SVG (los animalitos tienen cientos de piezas: en una tele lenta la copia
   tardaba más de 1 s; lo de adentro se dibuja con sus atributos) */
/* nsv===2 (copia rápida, dic 2026): solo las propiedades que cambian cómo se ve (FXQ) en vez de las ~500 que trae el estilo calculado;
   leerlas todas era lo que atoraba medio segundo el arranque del robo de Holograma en una tele lenta (cada ficha del tablero trae
   sus cuadritos de letras) */
const FXQ=('display position top right bottom left width height min-width min-height max-width max-height box-sizing margin-top margin-right '+
  'margin-bottom margin-left padding-top padding-right padding-bottom padding-left overflow-x overflow-y z-index vertical-align float flex-direction '+
  'flex-wrap flex-grow flex-shrink flex-basis order align-items align-self align-content justify-content justify-items justify-self row-gap column-gap '+
  'grid-template-columns grid-template-rows grid-auto-flow grid-auto-columns grid-auto-rows grid-column-start grid-column-end grid-row-start grid-row-end '+
  'border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style '+
  'border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-right-radius '+
  'border-bottom-left-radius background-color background-image background-size background-position-x background-position-y background-repeat '+
  'background-clip -webkit-background-clip background-origin background-blend-mode box-shadow outline-width outline-style outline-color outline-offset '+
  'opacity visibility transform transform-origin transform-style backface-visibility perspective perspective-origin filter mix-blend-mode isolation '+
  'clip-path -webkit-mask-image -webkit-mask-size -webkit-mask-position -webkit-mask-repeat color font-family font-size font-weight font-style '+
  'font-stretch font-variant-numeric font-variant-caps font-feature-settings line-height letter-spacing word-spacing text-align text-transform '+
  'text-decoration-line text-decoration-color text-shadow text-indent text-overflow white-space word-break overflow-wrap -webkit-text-stroke-width '+
  '-webkit-text-stroke-color -webkit-text-fill-color -webkit-line-clamp -webkit-box-orient direction writing-mode fill stroke stroke-width '+
  'object-fit object-position image-rendering list-style-type').split(' ');
function fxInl(a,b,nsv){const cs=getComputedStyle(a);let t='';
  if(nsv===2){for(let i=0;i<FXQ.length;i++){const v=cs.getPropertyValue(FXQ[i]);if(v)t+=FXQ[i]+':'+v+';'}}
  else for(let i=0;i<cs.length;i++){const p=cs[i];if(/^(transition|animation)/.test(p))continue;t+=p+':'+cs.getPropertyValue(p)+';'}
  b.style.cssText=t+'transition:none;animation:none';if(nsv&&a.tagName.toLowerCase()==='svg')return;for(let i=0;i<a.children.length&&i<b.children.length;i++)fxInl(a.children[i],b.children[i],nsv)}
function fxClone(el,r,nsv){const c=el.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));fxInl(el,c,nsv);
  if(r){const w=el.offsetWidth||r.width,h=el.offsetHeight||r.height,k=w?r.width/w:1;c.style.position='absolute';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.width=w+'px';c.style.height=h+'px';
    c.style.margin='0';c.style.pointerEvents='none';c.style.opacity='1';c.style.filter='none';c.style.transformOrigin='0 0';c.style.transform=k!==1?`scale(${k.toFixed(4)})`:'none';c.__k=k}return c}
const fxRect=el=>{try{return el.getBoundingClientRect()}catch(e){return{left:0,top:0,width:0,height:0,right:0,bottom:0}}};
/* ¿modo ligero? */
const fxLite=()=>{const c=document.documentElement.classList;return c.contains('lite')||c.contains('tvlow')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
/* para las propuestas que se graban en la vitrina (fuente/rediseno/vitrina/prop_*.js), que van fuera del juego */
window.__j.fxk={kR,kC,kP,kA,kQuake,kNow,kSpr,kFx,kRing,kEmbers,kBoom,kBeam,kBeamLite,kDustTop,kMix,kSnd,kTm,fxLay,fxDone,fxFilt,fxClone,fxRect,fxLite};
window.__j.efx={cinta:function(){return cinta.apply(window,arguments)},holdC:fxHoldCinta,snd:kSnd,sndLoad:fxSndLoad,sndBuf:KBUF,sndLog:KSN,fx:kFx,beam:kBeam,quake:kQuake,lay:fxLay,stop:fxStop,files:FXSND,fly:(t,pts)=>flyChip($('#bv'),$('#ts'+t),'+'+pts,t?'gold':'teal',800,()=>{})};
