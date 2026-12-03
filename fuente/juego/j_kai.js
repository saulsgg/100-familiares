/* ===================== KAIJU «LAVA» EN LA TELE (entrega 3, set de noviembre) =====================
   Regla del dueño (dic 2026): en la tele nunca el kaiju completo caminando (se ve artificial). Sus momentos van con
   efectos y solo una parte asomando, como en las películas de monstruos:
   - Entrada (ENT.X.kaiju, pantalla completa): la sala se oscurece, tres pisotones con temblor y polvo, por la orilla de
     abajo asoma la silueta de los cuernos con los ojos naranjas, los cristales se encienden y un aliento de lava barre
     desde fuera de la pantalla hasta el lugar vacío; al irse el humo, ahí aparece el jugador (ENT a los .86 del tiempo).
   - Robo grande (TPFX.lava.steal, lo más trabajado del set): asoma la cabeza de lado por la orilla de su equipo, ruge,
     se encienden los cristales, abre la boca y el aliento barre el tablero; las fichas se queman y los puntos vuelan a
     su marcador. No tapa toda la pantalla.
   - Ganar sin que les roben (TPFX.lava.win): pisotón, temblor, rugido y lluvia de brasas (sin el kaiju).
   La cabeza que asoma (kHead) es un esqueleto chiquito: cuello, cabeza y quijada (img/kaiju/lava_h_*.webp, recortados
   del calcado con fuente/kaiju/asoma.py), dibujados en un canvas: respira, sube y baja la cabeza, abre la quijada (se ve
   la boca por dentro) y se le encienden los cristales; también sale en silueta con los ojos prendidos.
   En modo ligero (teles viejas): sin temblor ni partículas; la cabeza quieta, un destello y se va. */
var KAI={lava:{src:'img/kaiju/lava',
  /* la cabeza que asoma, en coordenadas del dibujo (svg): box = recuadro de las imágenes (a k×), piv = donde gira la
     cabeza sobre el cuello, hin = bisagra de la quijada, U/Lw = orilla de arriba y de abajo de la boca (para pintarla
     por dentro al abrir), eyes = ojos, glow0 = de donde empiezan a encenderse los cristales */
  hd:{k:1.5,box:[239.3,3.3,592.7,542.7],piv:[623.7,305.3],hin:[604,262],
    U:[[600,258],[630,266],[660,270],[690,268],[712,266],[726,266]],Lw:[[604,266],[630,282],[660,292],[690,292],[712,290],[728,284]],
    eyes:[[639,209],[710,213]],glow0:[250,560]}}};
function kaiPre(k){const K=KAI[k];if(!K.ld){K.img={};K.ld=Promise.all(['neck','jaw','top','neck_g','jaw_g','top_g'].map(s=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>r(i);i.src=K.src+'_h_'+s+'.webp';K.img[s]=i})))}return K.ld}
setTimeout(()=>{try{kaiPre('lava')}catch(e){}},2500);
const kR=(a,b)=>a+Math.random()*(b-a);
function kP(par,css,html,cls){const e=document.createElement('i');e.className='kai-p'+(cls?' '+cls:'');if(css)e.style.cssText+=css;if(html)e.innerHTML=html;par.appendChild(e);return e}
/* con varios cuadros, la curva va en cada tramo (si un cuadro trae la suya, se respeta) */
function kA(e,k,o){if(!e||!e.animate)return null;o=Object.assign({fill:'forwards',easing:'ease-out'},o);if(k.length>2){const ez=o.easing;o.easing='linear';k=k.map(f=>f.easing?f:Object.assign({easing:ez},f))}
  /* en una entrada, se registra con el reloj de ENT (así «Atemporal» la puede pausar) */
  try{const a=e.animate(k,o);try{if(window.ENT&&ENT.reg&&e.closest&&e.closest('.kai-ent'))ENT.reg(a)}catch(x){}return a}catch(x){return null}}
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
/* ===== la cabeza que asoma: un canvas con su esqueleto chiquito (cuello, cabeza y quijada) =====
   kHead(par,hh,flip,lite): hh = alto en la pantalla del recuadro del dibujo (box). Devuelve {el (lo que se mueve por la
   pantalla), cv (el canvas), w, h, st (la pose), to(p,ms,ez,dl) (cambia la pose poco a poco), set(p) (de golpe),
   rel(p) (dónde queda un punto del dibujo dentro de el, con la pose quieta), at(p,quijada) (dónde queda en la pantalla con
   la pose de ahorita) y mouth() (la boca, de donde sale el aliento)}.
   La pose: hd = cabeza arriba (+) o abajo (−), jw = boca abierta (0..1), br = respiración, chg = cuánto se han encendido
   los cristales (0..1, desde glow0 hacia la cabeza), gl = qué tanto brillan, sil = silueta (0..1), eye = ojos prendidos.
   El tiempo sale de kNow (el reloj de las entradas si se puede pausar: así «Atemporal» lo congela). */
const kNow=()=>{try{if(window.ENT&&ENT.now)return ENT.now()}catch(e){}return performance.now()};
const kEz=(e,u)=>e==='in'?u*u:e==='out'?1-(1-u)*(1-u):e==='lin'?u:u<.5?2*u*u:1-2*(1-u)*(1-u);
function kHead(par,hh,flip,lite){const K=KAI.lava,D=K.hd,B=D.box,S=hh/B[3],RD=Math.PI/180,
    /* el canvas deja lugar alrededor para cuando sube la cabeza o abre la boca */
    X0=B[0]-10,Y0=B[1]-70,CW=B[2]+90,CH=B[3]+100,w=CW*S,h=CH*S,dpr=Math.min(window.devicePixelRatio||1,1.5);
  const wr=document.createElement('div');wr.className='kai-hw';wr.style.width=w+'px';wr.style.height=h+'px';
  const c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.width=w+'px';c.style.height=h+'px';if(flip)c.style.transform='scaleX(-1)';
  wr.appendChild(c);par.appendChild(wr);
  const x=c.getContext('2d'),st={hd:0,jw:0,br:1,chg:0,gl:0,sil:0,eye:0},t0=kNow();let tw=[];
  const o={el:wr,cv:c,w,h,st,S};
  o.to=(p,ms,ez,dl)=>{const t=kNow()+(dl||0);for(const k in p)tw.push({k,a:null,b:p[k],t,d:Math.max(1,ms),ez:ez||'io'});return o};
  o.set=p=>{Object.assign(st,p);o.draw();return o};
  const rot=(p,c0,a)=>{const s=Math.sin(a),k=Math.cos(a),dx=p[0]-c0[0],dy=p[1]-c0[1];return[c0[0]+dx*k-dy*s,c0[1]+dx*s+dy*k]};
  /* la cabeza gira sobre el cuello y la quijada sobre su bisagra */
  const pose=()=>{const b=Math.sin((kNow()-t0)/1000*2*Math.PI/2.4)*st.br;return{b,ah:(-st.hd*13+b*.8)*RD,aj:st.jw*15*RD}};
  const P=(p,jaw,q)=>{q=q||pose();let r=p;if(jaw)r=rot(r,D.hin,q.aj);return rot(r,D.piv,q.ah)};
  const fit=q=>{const u=(q[0]-X0)/CW,v=(q[1]-Y0)/CH;return[(flip?1-u:u)*w,v*h]};
  o.rel=p=>fit(p);
  o.at=(p,jaw)=>{const r=wr.getBoundingClientRect(),q=fit(P(p,jaw));return[r.left+q[0],r.top+q[1]]};
  o.mouth=()=>{const a=o.at(D.U[D.U.length-1]),b=o.at(D.Lw[D.Lw.length-1],1);return[(a[0]+b[0])/2+(flip?-1:1)*S*8,(a[1]+b[1])/2]};
  const img=n=>{const i=K.img&&K.img[n];if(i&&i.complete&&i.naturalWidth)x.drawImage(i,B[0],B[1],B[2],B[3])};
  const head=(q,fn)=>{x.save();x.translate(D.piv[0],D.piv[1]);x.rotate(q.ah);x.translate(-D.piv[0],-D.piv[1]);fn();x.restore()};
  const jaw=(q,fn)=>{x.save();x.translate(D.hin[0],D.hin[1]);x.rotate(q.aj);x.translate(-D.hin[0],-D.hin[1]);fn();x.restore()};
  o.draw=()=>{const t=kNow();
    tw=tw.filter(z=>{if(t<z.t)return true;if(z.a===null)z.a=st[z.k];const u=Math.min(1,(t-z.t)/z.d);st[z.k]=z.a+(z.b-z.a)*kEz(z.ez,u);return u<1});
    const q=pose(),s=dpr*S;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,c.width,c.height);
    x.setTransform(s,0,0,s,-X0*s,-Y0*s);
    /* el cuello respira (se infla un poquito desde abajo) */
    const nb=[D.piv[0]-120,B[1]+B[3]];x.save();x.translate(nb[0],nb[1]);x.scale(1+q.b*.006,1+q.b*.012);x.translate(-nb[0],-nb[1]);img('neck');x.restore();
    head(q,()=>{
      /* la boca por dentro (se ve al abrir la quijada); con los cristales encendidos le sale luz de la garganta */
      if(st.jw>.01){const L=D.Lw.map(p=>rot(p,D.hin,q.aj));x.beginPath();D.U.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));
        for(let i=L.length-1;i>=0;i--)x.lineTo(L[i][0],L[i][1]);x.closePath();x.fillStyle='#2a0a14';x.fill();
        if(st.gl>.02){const g=x.createRadialGradient(D.hin[0]+30,D.hin[1]+16,4,D.hin[0]+40,D.hin[1]+16,120);g.addColorStop(0,`rgba(255,240,180,${st.gl})`);
          g.addColorStop(.35,`rgba(255,140,30,${st.gl*.9})`);g.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=g;x.fill()}}
      jaw(q,()=>img('jaw'));img('top')});
    /* silueta: todo se oscurece (la luz de atrás la da quien la usa) */
    if(st.sil>.01){x.globalCompositeOperation='source-atop';x.globalAlpha=Math.min(1,st.sil);x.fillStyle='#07030c';x.fillRect(X0,Y0,CW,CH);x.globalAlpha=1}
    /* los cristales se encienden desde glow0 (la espalda) hacia la cabeza */
    if(st.gl>.01&&st.chg>.01){x.globalCompositeOperation='screen';x.globalAlpha=Math.min(1,st.gl);x.save();x.beginPath();x.arc(D.glow0[0],D.glow0[1],st.chg*620,0,7);x.clip();
      img('neck_g');head(q,()=>{jaw(q,()=>img('jaw_g'));img('top_g')});if(st.sil>.5){img('neck_g');head(q,()=>img('top_g'))}x.restore()}
    /* los ojos */
    if(st.eye>.01){x.globalCompositeOperation='lighter';x.globalAlpha=1;D.eyes.forEach((e,i)=>{const p=P(e,0,q),r=i?26:32,g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
      g.addColorStop(0,`rgba(255,248,210,${st.eye})`);g.addColorStop(.16,`rgba(255,180,50,${st.eye})`);g.addColorStop(.5,`rgba(255,110,10,${st.eye*.45})`);g.addColorStop(1,'rgba(255,80,0,0)');
      x.fillStyle=g;x.fillRect(p[0]-r,p[1]-r,r*2,r*2)})}
    x.globalCompositeOperation='source-over';x.globalAlpha=1};
  const loop=()=>{if(!wr.isConnected)return;try{o.draw()}catch(e){}requestAnimationFrame(loop)};
  kaiPre('lava').then(()=>{if(wr.isConnected)o.draw()});o.draw();if(!lite)requestAnimationFrame(loop);
  return o}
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

/* esperas de un momento: si es una entrada y ENT trae su reloj, se congelan con «Atemporal» */
function kTm(F){return (ms,f)=>{const g=()=>{if(F.isConnected)try{f()}catch(e){}};try{if(window.ENT&&ENT.tset&&F.classList.contains('kai-ent'))return ENT.tset(g,ms)}catch(e){}return setTimeout(g,ms)}}
/* grieta de lava en el piso (al pisar) */
function kCrack(fr,x,y,sz){const br=(x0,y0,a,n,l)=>{let px=x0,py=y0,d=`M${x0.toFixed(0)} ${y0.toFixed(0)}`;for(let i=0;i<n;i++){a+=kR(-.5,.5);px+=Math.cos(a)*l*kR(.7,1.2);py+=Math.sin(a)*l*kR(.7,1.2)*.42;d+=`L${px.toFixed(0)} ${py.toFixed(0)}`}return d};
  let d='';[-2.95,-2.55,-1.75,-1.35,-.55,-.18].forEach(a=>d+=br(x+kR(-.05,.05)*sz,y,a,5,sz*kR(.13,.2)));
  const e=kP(fr,'',`<svg width="${innerWidth}" height="${innerHeight}" style="overflow:visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="rgba(255,90,10,.45)" stroke-width="16"/><path d="${d}" stroke="#ff8a1a" stroke-width="6"/><path d="${d}" stroke="#fff0b0" stroke-width="2.2"/></g></svg>`);
  kA(e,[{opacity:0},{opacity:1,offset:.06},{opacity:.85,offset:.5},{opacity:0}],{duration:1900})}
/* lluvia de brasas desde arriba */
function kRain(fr,W,H,dl,ms,n){for(let i=0;i<n;i++){const big=i%5===0,s=big?kR(7,11):kR(3,6),x=kR(-.05,1.05)*W,sw=kR(-60,60),d=kR(1300,2100);
  const e=kP(fr,`width:${s}px;height:${s*(big?1.6:1)}px;border-radius:50%;background:radial-gradient(circle,#fff6c8,${['#ffcf5a','#ff9a2a','#ff6a1a'][i%3]} 45%,rgba(255,70,10,.2));box-shadow:0 0 ${big?14:8}px #ff7a1a`);
  kA(e,[{transform:`translate(${x}px,-20px)`,opacity:0},{transform:`translate(${x+sw*.3}px,${H*.2}px)`,opacity:1,offset:.15},{transform:`translate(${x+sw}px,${H*.7}px)`,opacity:1,offset:.7},{transform:`translate(${x+sw*1.2}px,${H+20}px)`,opacity:.4}],
    {duration:d,delay:dl+kR(0,Math.max(0,ms-d*.6)),fill:'both',easing:'ease-in'})}}

/* ===== la entrada (pantalla completa). F = la capa que da ENT (la quita al terminar) ===== */
function kaiEnt(F,el,ms,o,lite){const W=innerWidth,H=innerHeight,c=el.getBoundingClientRect(),tx=c.left+c.width/2,ty=c.top+c.height/2,sh=ms<2600,room=o.room;
  F.classList.add('kai-ent');const T=kTm(F),at=f=>ms*f;kaiPre('lava');
  /* la sala se oscurece, con un hueco de luz donde va la tarjeta (para que se vea el lugar vacío) */
  const rx=Math.max(c.width*.85,200),ry=Math.max(c.height*1.7,120);
  const sky=kP(F,`width:${W}px;height:${H}px;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(110,26,8,.35)),radial-gradient(${rx}px ${ry}px at ${tx}px ${ty}px,rgba(12,5,16,.3),rgba(12,5,16,.5) 45%,rgba(7,3,11,.94) 100%)`);
  kA(sky,[{opacity:0},{opacity:1,offset:.05},{opacity:1,offset:.88},{opacity:0}],{duration:ms});
  const bk=kP(F,`width:${W}px;height:${H}px`),mid=kP(F,`width:${W}px;height:${H}px`),fr=kP(F,`width:${W}px;height:${H}px`);
  /* la cabeza en silueta, en la esquina de abajo contraria a la tarjeta, viendo hacia ella: primero solo los cuernos y los
     ojos; con cada pisotón se acerca (sube un poco) */
  const flip=tx<W/2,dir=flip?-1:1,hh=Math.min(H*.95,W*.6),h=kHead(mid,hh,flip,lite),D=KAI.lava.hd,
    yv=v=>(v-(D.box[1]-70))/(D.box[3]+100)*h.h,dy=v=>yv(270)-yv(v),left=flip?W-h.w*.7:-h.w*.3;
  h.el.style.left=left+'px';h.el.style.top=(H-yv(270))+'px';h.set({sil:1,eye:0,br:.5,hd:.1});
  const hx=left+h.w*(flip?.36:.64);
  /* luz caliente detrás (para que se lea la silueta) */
  const bl=kP(bk,`width:${hh*1.5}px;height:${hh*1.1}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,110,40,.55),rgba(160,40,20,.28) 50%,rgba(80,10,10,0))`);
  const sk=[F,room],Y=(v,f,e)=>({transform:`translateY(${dy(v)}px)`,offset:f,easing:e||'ease-out'});
  if(lite){
    kA(h.el,[Y(0,0),Y(0,.1),Y(235,.2),Y(235,.6),Y(0,.75),Y(0,1)],{duration:ms});h.set({eye:1});
    kA(bl,[{transform:`translate(${hx-hh*.75}px,${H-hh*.45}px)`,opacity:0},{opacity:.8,offset:.2},{opacity:.8,offset:.6},{transform:`translate(${hx-hh*.75}px,${H-hh*.45}px)`,opacity:0}],{duration:ms});
    T(at(.15),()=>kSnd('stomp'));
    T(at(.42),()=>{const m=h.mouth();kBeam(fr,m[0],H+10,[[tx,ty]],at(.18),H,true)});
    const g=kP(fr,`left:${c.left-40}px;top:${c.top-40}px;width:${c.width+80}px;height:${c.height+80}px;border-radius:40px;background:radial-gradient(closest-side,#ff8a1a,transparent)`);
    kA(g,[{opacity:0},{opacity:0,offset:.5},{opacity:.9,offset:.62},{opacity:.8,offset:.86},{opacity:0}],{duration:ms});return}
  if(!lite)for(let i=0;i<4;i++){const cw=W*kR(.4,.7),ch=H*kR(.18,.3),cx=kR(-.2,.8)*W,e=kP(bk,`width:${cw}px;height:${ch}px;border-radius:50%;background:radial-gradient(closest-side,rgba(48,36,60,.9),rgba(30,20,40,0))`);
    kA(e,[{transform:`translate(${cx}px,${kR(-.12,.05)*H}px)`,opacity:0},{transform:`translate(${cx+W*.03}px,${kR(-.12,.05)*H}px)`,opacity:1,offset:.15},{transform:`translate(${cx+W*.08}px,${kR(-.12,.05)*H}px)`,opacity:1,offset:.85},{transform:`translate(${cx+W*.1}px,0px)`,opacity:0}],{duration:ms,easing:'linear'})}
  kAmb(fr,W,H,ms,sh?12:26);
  /* pisotones: cuándo, cuánto sube la cabeza y qué tan fuerte tiembla */
  const ST=sh?[[.05,200,7]]:[[.06,70,4],[.2,160,7],[.34,235,10]],tb=sh?at(.26):at(.56),db=sh?at(.26):at(.18),te=sh?.62:.76;
  const kf=[Y(0,0)];ST.forEach(([f,v],i)=>{kf.push(Y(i?ST[i-1][1]:0,f),Y(v,f+.035))});
  kf.push(Y(ST[ST.length-1][1],tb/ms-.05,'ease-in-out'),Y(270,tb/ms),Y(270,te),Y(-20,te+.1,'ease-in'),Y(-20,1));kA(h.el,kf,{duration:ms});
  kA(bl,[{transform:`translate(${hx-hh*.75}px,${H-hh*.45}px) scale(.6)`,opacity:0},{opacity:0,offset:ST[0][0]},{transform:`translate(${hx-hh*.75}px,${H-hh*.45}px) scale(1)`,opacity:1,offset:ST[ST.length-1][0]+.05},
    {opacity:1,offset:te},{transform:`translate(${hx-hh*.75}px,${H-hh*.45}px) scale(.8)`,opacity:0}],{duration:ms});
  ST.forEach(([f,v,a],i)=>T(at(f),()=>{kSnd('stomp');if(i===ST.length-1)kSnd('boom');kShake(sk,a,420);
    for(let j=0;j<4;j++)kDust(fr,hx+kR(-.4,.4)*hh,H-4,hh*(.07+i*.025));
    if(i===ST.length-1)h.to({eye:1},220,'out');else if(i===1){h.to({eye:.55},90,'out');h.to({eye:0},260,'in',200)}}));
  T(at(.03),()=>kBolt(bk,W,H,flip?kR(W*.55,W*.85):kR(W*.15,W*.45),null));
  /* los cristales se encienden de la espalda a la cabeza; levanta la cabeza y abre la boca */
  const tc=sh?at(.12):at(.42);T(tc,()=>{kSnd('charge');h.to({chg:1,gl:1},tb-tc,'in');h.to({hd:.45,jw:.35},tb-tc,'io')});
  if(!sh)T(at(.44),()=>kBolt(bk,W,H,flip?kR(W*.08,W*.35):kR(W*.65,W*.92),null));
  /* el aliento sale desde fuera de la pantalla y barre hasta el lugar vacío */
  T(tb,()=>{h.to({hd:-.05,jw:1,sil:.82},140,'out');const m=h.mouth(),mx=m[0],my=Math.max(m[1],H+6),
      P=[[tx-dir*W*.05,ty-H*.3],[tx-dir*W*.025,ty-H*.15],[tx,ty]];
    kBeam(fr,mx,my,P,db,H,false)});
  T(tb+db*.78,()=>kImpact(fr,tx,ty,Math.max(c.height,70)*.9,ms,sk,[Math.max(c.width,120),Math.max(c.height,60),at(.86)-tb-db*.78+at(.1)]));
  T(tb+db,()=>h.to({gl:0,chg:0,jw:0,hd:0,eye:.6},at(.1)));
  /* la luz en su lugar, como las demás entradas (y ahí aparece) */
  const g=kP(fr,`left:${c.left-40}px;top:${c.top-40}px;width:${c.width+80}px;height:${c.height+80}px;border-radius:40px;background:radial-gradient(closest-side,#ff8a1a,transparent)`);
  kA(g,[{opacity:0},{opacity:0,offset:.74},{opacity:.85,offset:.86},{opacity:0}],{duration:ms})}
if(window.ENT&&ENT.X)ENT.X.kaiju=kaiEnt;

/* ===== momentos en el tablero (sus propias capas) ===== */
function kLay(){const d=document.createElement('div');d.className='kai-l';d.setAttribute('aria-hidden','true');document.body.appendChild(d);return d}
/* robo grande (lo más trabajado): asoma la cabeza de lado por la orilla de su equipo, ruge, se le encienden los cristales,
   abre la boca y el aliento barre el tablero; las fichas se queman y los puntos vuelan a su marcador */
function kaiSteal(o){return new Promise(res=>{const W=innerWidth,H=innerHeight,lite=!!o.lite,t=o.t===1?1:0,bd=$('#board'),sc=$('#ts'+t);
  if(!bd){res();return}const br=bd.getBoundingClientRect(),F=kLay(),T=kTm(F);kaiPre('lava');
  const flip=t===1,dir=flip?-1:1,END=lite?1900:3700;setTimeout(()=>{F.remove();res()},END);
  const vg=kP(F,`width:${W}px;height:${H}px;background:radial-gradient(70% 95% at ${flip?100:0}% 100%,rgba(40,8,4,.7),rgba(40,8,4,0) 70%)`);
  kA(vg,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.8},{opacity:0}],{duration:END});
  /* la cabeza: la boca a la orilla del tablero, un poco arriba de la mitad; el cuello se va por la esquina de abajo */
  const hh=Math.min(H*.78,W*.5),h=kHead(F,hh,flip,lite),mo=h.rel([728,280]),
    mx=flip?Math.min(br.right-br.width*.04,W*.74):Math.max(br.left+br.width*.04,W*.26),my=br.top+br.height*.34,
    left=mx-mo[0],top=Math.max(my-mo[1],H-h.h*.97);
  h.el.style.left=left+'px';h.el.style.top=top+'px';
  const fr=kP(F,`width:${W}px;height:${H}px`),tiles=[...bd.querySelectorAll('.tile')].filter(e=>e.offsetWidth>0),
    OUT=`translate(${-dir*h.w*.5}px,${h.h*.45}px)`;
  if(lite){h.set({eye:1,jw:.7,hd:.1,gl:.8,chg:1});
    kA(h.el,[{transform:OUT,opacity:0},{transform:'none',opacity:1,offset:.2},{transform:'none',opacity:1,offset:.75},{transform:OUT,opacity:0}],{duration:END});
    T(500,()=>{const g=kP(fr,`left:${br.left}px;top:${br.top}px;width:${br.width}px;height:${br.height}px;border-radius:18px;background:rgba(255,110,30,.35);box-shadow:0 0 40px rgba(255,110,30,.6)`);kA(g,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:900})});
    T(150,()=>kSnd('roar'));return}
  h.set({hd:.15,eye:.7,br:1});kSnd('stomp');
  kA(h.el,[{transform:OUT},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1.04)',fill:'both'});
  /* ruge: echa la cabeza para atrás y abre la boca */
  T(640,()=>{h.to({hd:.85,jw:.9,eye:1},280,'out');kSnd('roar');kShake([F,bd],4,800)});
  T(760,()=>{const m=h.mouth();kRings(fr,m[0],m[1],hh*.22,3)});
  /* los cristales se encienden de la espalda a la cabeza (le sale luz de la garganta) */
  T(1300,()=>{h.to({hd:.1,jw:.25},320);h.to({chg:1,gl:1},560,'in');kSnd('charge')});
  /* apunta al tablero, abre todo y lo barre de su lado al otro */
  const tb=1900,db=1000;
  T(tb-120,()=>h.to({hd:-.5,jw:1},150,'out'));
  const n0=[flip?br.right-br.width*.1:br.left+br.width*.1,br.top+br.height*.28],n1=[flip?br.left+br.width*.1:br.right-br.width*.1,br.top+br.height*.74],P=[];
  for(let i=0;i<6;i++){const u=i/5;P.push([n0[0]+(n1[0]-n0[0])*u,n0[1]+(n1[1]-n0[1])*u])}
  T(tb,()=>{const m=h.mouth();kBeam(fr,m[0],m[1],P,db,H,false);kSnd('sizzle',300);h.to({hd:-.62},db*.8,'io')});
  T(tb+db,()=>{h.to({gl:0,chg:0},500);h.to({jw:.12,hd:.05},380)});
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
      kA(e,[{transform:`translate(${fx}px,${fy}px) scale(.4)`,opacity:0},{transform:`translate(${fx}px,${fy-10}px) scale(1)`,opacity:1,offset:.12},{transform:`translate(${mx2}px,${my2}px) scale(1)`,opacity:1,offset:.55,easing:'ease-in'},{transform:`translate(${sx}px,${sy}px) scale(.5)`,opacity:.9}],{duration:kR(700,950),delay:tb+650+i*45,fill:'both'})}
    T(tb+1450,()=>{const g=kP(fr,`width:${sr.width*2}px;height:${sr.height*2.4}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,170,60,.9),rgba(255,90,20,0))`);kA(g,[{transform:`translate(${sx-sr.width}px,${sy-sr.height*1.2}px) scale(.4)`,opacity:1},{transform:`translate(${sx-sr.width}px,${sy-sr.height*1.2}px) scale(1.3)`,opacity:0}],{duration:600})})}
  /* se va por donde vino */
  T(3050,()=>kA(h.el,[{transform:'none'},{transform:OUT}],{duration:600,easing:'ease-in'}))})}
/* ganar sin que les roben: pisotón, temblor, rugido y lluvia de brasas (sin el kaiju) */
function kaiWin(o){return new Promise(res=>{const W=innerWidth,H=innerHeight,lite=!!o.lite,F=kLay(),T=kTm(F),END=lite?1500:3400;setTimeout(()=>{F.remove();res()},END);
  const sky=kP(F,`width:${W}px;height:${H}px;background:linear-gradient(180deg,rgba(7,3,11,.6),rgba(16,6,20,.35) 55%,rgba(120,26,8,.6))`);
  kA(sky,[{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.82},{opacity:0}],{duration:END});
  const fr=kP(F,`width:${W}px;height:${H}px`),fl=c=>{const f=kP(fr,`width:${W}px;height:${H}px;background:${c}`);kA(f,[{opacity:1},{opacity:0}],{duration:450})};
  if(lite){T(150,()=>{kSnd('stomp');kSnd('boom');fl('rgba(255,110,30,.35)')});T(550,()=>kSnd('roar'));return}
  const shk=[F,$('#marq'),$('.l2-score'),$('#board')].filter(Boolean);
  /* el pisotón: temblor fuerte, polvo en todo el piso, una grieta de lava y una onda */
  T(220,()=>{kSnd('stomp');kSnd('boom');kShake(shk,14,620);fl('rgba(255,120,40,.3)');
    for(let i=0;i<8;i++)kDust(fr,W*(.04+i*.13)+kR(-30,30),H-4,H*kR(.1,.15));kCrack(fr,W/2,H+4,Math.min(W*.5,H*.9));
    const r=kP(fr,`width:${W*.9}px;height:${H*.12}px;border-radius:50%;border:4px solid rgba(255,160,80,.6);box-shadow:0 0 20px rgba(255,110,30,.5)`);
    kA(r,[{transform:`translate(${W*.05}px,${H*.9}px) scale(.1)`,opacity:1},{transform:`translate(${W*.05}px,${H*.9}px) scale(1.3)`,opacity:0}],{duration:800})});
  /* el rugido: ondas grandes desde abajo y todo vibra */
  T(700,()=>{kSnd('roar');kShake(shk,4,1300);kRings(fr,W/2,H*1.04,H*.55,4);
    const v=kP(fr,`width:${W}px;height:${H}px;box-shadow:inset 0 0 ${H*.25}px rgba(255,60,10,.65)`);kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:.7,offset:.6},{opacity:0}],{duration:1400})});
  /* lluvia de brasas */
  kRain(fr,W,H,900,END-1100,64)})}
TPFX.lava={steal:kaiSteal,win:kaiWin};
window.__j.kai={K:KAI,pre:kaiPre,ent:kaiEnt,steal:kaiSteal,win:kaiWin,head:kHead};
