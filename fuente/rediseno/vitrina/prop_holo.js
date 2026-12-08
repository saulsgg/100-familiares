/* SEGUNDA DEMO del set «Holograma» (premio del podio de diciembre 2026). No es parte del juego: se carga encima de juego.html
   para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py holo2 fuente/rediseno/vitrina/prop_holo.js).
   Historia: el dueño aprobó la lista de piezas (8 dic 2026) y vio la 1.ª demo rápida de 3 piezas (entrada «Proyección», letras
   «Impresión holográfica» y robo grande «Copia pirata»): le gustaron las ideas pero se veían «muy verdes, como de borrador».
   Pidió para esta 2.ª demo, con la medida de las auras secretas y el set de Lava:
   · más capas y profundidad: brillo suave alrededor de las líneas de luz, partículas finas, rayas de escaneo y el fondo un poco
     desenfocado (que se sienta proyectado y no dibujado encima);
   · movimiento fino: todo arranca y frena suave; el parpadeo de mala señal natural, no como un error;
   · un remate claro en cada momento (la tarjeta armada, cada letra impresa, la copia que llega al marcador);
   · sonido propio de cada pieza (libre de derechos): sounds/holo_*.mp3, del paquete «SFX Kit» de Wyzowl (CC0 1.0, copia en
     npm @fastmotion/sfx), subidos de volumen para que suenen parejo con los de Lava;
   · en modo ligero y teles viejas puede quedar simple.
   Cómo se arma: el holograma es una COPIA de la cosa de verdad (fxClone) teñida de azul con un `mix-blend-mode:color` (guarda
   la luz y la sombra de lo de abajo), con sus rayas de escaneo, una banda de luz que pasa, brillo alrededor y una orilla roja
   y otra cian de 1.5 px (como la imagen de un proyector). Detrás, el fondo se oscurece y se desenfoca (`backdrop-filter`).
   Encima, un lienzo con todo lo que es luz (`lighter`): drones, conos, la línea que imprime, polvito y los destellos.
   Los tiempos van con el reloj de la página (la cámara lenta de la vitrina los frena todos juntos). Los sonidos se anotan en
   window.__vsnd para que grabar.py los meta al video (el video de la vitrina se graba sin sonido). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,kFx,kNow,kSnd,fxLay,fxDone,fxRect,fxClone}=K;
  const C='#2f8cff',CL='#9fd4ff',CW='#e6f6ff',Y='#ffe14d';
  /* ===== sonidos ===== */
  ['llegan','enciende','escaneo','escaneo2','junta','destello','chispa','golpe','imprime','sinsenal','falla','sale','llega'].forEach(n=>{FXSND['holo:'+n]='sounds/holo_'+n+'.mp3'});
  try{if(typeof ac==='function')ac();if(window.fxSndLoad)fxSndLoad()}catch(e){}
  let RATE=1;window.__vsnd=window.__vsnd||[];
  const SND=(n,ms,a)=>setTimeout(()=>{window.__vsnd.push({n:'holo:'+n,t:Date.now(),a:a||1,r:RATE});kSnd('holo:'+n,0,a||1)},Math.max(0,ms||0));
  /* ===== curvas ===== */
  const E3o=u=>1-Math.pow(1-u,3),E3i=u=>u*u*u,E3io=u=>u<.5?4*u*u*u:1-Math.pow(2-2*u,3)/2,E5o=u=>1-Math.pow(1-u,5),CL01=u=>u<0?0:u>1?1:u;
  const CB={o:'cubic-bezier(.22,1,.36,1)',io:'cubic-bezier(.65,0,.35,1)',i:'cubic-bezier(.55,0,1,.45)',bk:'cubic-bezier(.34,1.56,.64,1)'};
  /* ===== dibujitos de luz (azul, amarillo, blanco) ===== */
  const SPR={};
  const spr=n=>{if(SPR[n])return SPR[n];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    ({b:[[0,'#fff'],[.12,'rgba(214,238,255,.95)'],[.32,'rgba(120,190,255,.55)'],[.62,'rgba(47,140,255,.16)'],[1,'rgba(30,100,255,0)']],
      y:[[0,'#fffef2'],[.12,'rgba(255,244,180,.95)'],[.32,'rgba(255,225,77,.55)'],[.62,'rgba(255,190,40,.14)'],[1,'rgba(255,170,0,0)']],
      w:[[0,'rgba(255,255,255,1)'],[.25,'rgba(230,246,255,.55)'],[1,'rgba(200,230,255,0)']]})[n].forEach(s=>g.addColorStop(s[0],s[1]));
    x.fillStyle=g;x.fillRect(0,0,64,64);return SPR[n]=c};
  const COL={b:[47,140,255],y:[255,225,77],w:[230,246,255],l:[159,212,255]};
  const rgba=(c,a)=>`rgba(${COL[c].join(',')},${a})`;
  /* rectángulo redondeado */
  const rrp=(x,l,t,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));x.beginPath();x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath()};
  /* trazo de luz con brillo suave alrededor: 3 capas anchas y tenues + el centro casi blanco */
  const glow=(x,draw,w,a,c)=>{x.globalCompositeOperation='lighter';x.lineCap='round';x.lineJoin='round';
    [[w*7,.06],[w*3.4,.16],[w*1.7,.42]].forEach(([lw,al])=>{x.globalAlpha=a*al;x.strokeStyle=rgba(c||'b',1);x.lineWidth=lw;draw();x.stroke()});
    x.globalAlpha=a;x.strokeStyle=c==='y'?'#fff8d6':'#eef8ff';x.lineWidth=Math.max(1,w*.55);draw();x.stroke()};
  const sprAt=(x,n,px,py,s,a)=>{if(a<=.004)return;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.drawImage(spr(n),px-s,py-s,s*2,s*2)};
  /* estrellita de 4 picos (destellos) */
  const star=(x,px,py,s,a,c)=>{if(a<=.004)return;sprAt(x,c,px,py,s*1.6,a*.8);x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.strokeStyle=c==='y'?'#fff6c8':'#e8f6ff';x.lineCap='round';
    x.lineWidth=Math.max(.8,s*.22);x.beginPath();x.moveTo(px-s*3,py);x.lineTo(px+s*3,py);x.moveTo(px,py-s*3);x.lineTo(px,py+s*3);x.stroke()};

  /* ===== el lienzo de luz: kFx (reloj de la página) + partículas propias en azul y amarillo =====
     E.q(p): partícula {x,y,vx,vy,g,dr,life,s→s1,a,c:'b'|'y'|'w',tw (titila),st (estrellita),fi (aparece)} */
  function eng(F){const E=kFx(F),P=[];
    E.q=q=>{if(P.length<900)P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,age:0,life:800,s:2,s1:null,a:1,c:'b',tw:0,st:0,fi:.12,ph:kR(0,6)},q))};
    E.at=f=>{const t0=kNow();E.d((x,t,dt)=>f(x,t-t0,dt))};
    E.d((x,t,dt)=>{let j=0;for(let i=0;i<P.length;i++){const p=P[i];p.age+=dt*1000;if(p.age>=p.life)continue;P[j++]=p;const u=p.age/p.life;
      p.vy+=p.g*dt;if(p.dr){const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy*=k}p.x+=p.vx*dt;p.y+=p.vy*dt;
      const s=p.s1==null?p.s:p.s+(p.s1-p.s)*u;let a=p.a*Math.pow(1-u,1.3);if(u<p.fi)a*=u/p.fi;if(p.tw)a*=.5+.5*Math.sin(p.age*p.tw+p.ph);
      if(p.st)star(x,p.x,p.y,s,a,p.c);else sprAt(x,p.c,p.x,p.y,s*2.6,a)}P.length=j;return true});
    return E}
  /* chispas que salen disparadas (remates) */
  const burst=(E,cx,cy,n,o)=>{o=o||{};for(let i=0;i<n;i++){const an=kR(0,6.283),v=kR(o.v0||90,o.v1||280),c=Math.random()<(o.yy==null?.45:o.yy)?'y':'b';
    E.q({x:cx+Math.cos(an)*(o.rx||0)*kR(.6,1),y:cy+Math.sin(an)*(o.ry||0)*kR(.6,1),vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8,dr:kR(2.2,3.4),life:kR(500,1100),s:kR(1.1,2.4),c,st:i%4===0?1:0,tw:i%3?.03:0})}};
  /* polvito que flota en la luz */
  const motes=(E,r,n,ms)=>{for(let i=0;i<n;i++)E.q({x:kR(r.left,r.right),y:kR(r.top,r.bottom),vx:kR(-6,6),vy:kR(-16,-4),life:kR(ms*.5,ms),s:kR(.5,1.1),a:kR(.25,.6),c:Math.random()<.15?'y':'b',tw:kR(.004,.012),fi:.3})};

  /* ===== fondo oscuro y desenfocado (solo el área de la escena) ===== */
  const dim=(F,r,o)=>{const bf=`blur(${o.bl||2.5}px) brightness(.52) saturate(.7)`;
    const e=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${o.rad||18}px;backdrop-filter:${bf};-webkit-backdrop-filter:${bf};background:radial-gradient(ellipse at 50% 35%,rgba(20,70,170,.16),rgba(0,6,26,.42) 80%)`);
    kA(e,[{opacity:0},{opacity:1,offset:o.i},{opacity:1,offset:o.o},{opacity:0}],{duration:o.ms,easing:CB.io,fill:'both'});return e};

  /* ===== el holograma: copia teñida de azul, con rayas, banda de luz, brillo alrededor y orillas de color =====
     El tinte es un filtro SVG que pasa la luz de cada punto a un azul (lo oscuro, azul marino; lo claro, casi blanco) y deja
     lo transparente transparente (con mix-blend se pintaba de azul todo el cuadro de las tarjetas que no tienen fondo). */
  const tint=()=>{if(document.getElementById('hlTint'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.style.cssText='position:absolute;width:0;height:0';
    s.innerHTML='<filter id="hlTint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".202 .679 .069 0 -.15  .191 .644 .065 0 .05  .149 .501 .051 0 .4  0 0 0 1 0"/></filter>';document.body.appendChild(s)};
  function holo(F,el,o){tint();o=o||{};const r=fxRect(el),cs=getComputedStyle(el),k=r.width/(el.offsetWidth||r.width||1),rad=(parseFloat(cs.borderTopLeftRadius)||0)*k;
    const w=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;isolation:isolate;opacity:0;will-change:opacity,clip-path,transform;
      filter:drop-shadow(1.5px 0 0 rgba(255,80,150,.32)) drop-shadow(-1.5px 0 0 rgba(80,235,255,.42)) drop-shadow(0 0 3px rgba(140,200,255,.85)) drop-shadow(0 0 12px rgba(47,140,255,.5))`);
    if(o.before)F.insertBefore(w,o.before);
    const inn=kP(w,'left:0;top:0;width:100%;height:100%');
    kP(inn,`left:0;top:0;width:100%;height:100%;border-radius:${rad}px;background:linear-gradient(180deg,rgba(90,170,255,.12),rgba(47,140,255,.04))`);
    const c=fxClone(el,r);c.style.left='0';c.style.top='0';c.style.filter='url(#hlTint)';inn.appendChild(c);
    const sl=kP(inn,`left:0;top:0;width:100%;height:100%;border-radius:${rad}px;overflow:hidden;mix-blend-mode:screen`);
    const ln=kP(sl,`left:0;top:-8px;width:100%;height:calc(100% + 16px);background:repeating-linear-gradient(0deg,rgba(170,220,255,.2) 0 1px,transparent 1px 4px)`);
    kA(ln,[{transform:'translateY(0)'},{transform:'translateY(4px)'}],{duration:260,iterations:Infinity,easing:'linear'});
    const bh=Math.max(14,r.height*.35),bd=kP(sl,`left:0;top:0;width:100%;height:${bh}px;background:linear-gradient(180deg,transparent,rgba(200,235,255,.34),transparent)`);
    kA(bd,[{transform:`translateY(${-bh}px)`},{transform:`translateY(${r.height}px)`}],{duration:o.band||1300,iterations:Infinity,easing:CB.io});
    return{w,inn,r,rad}}
  /* parpadeo de mala señal que se siente natural: un temblor suave de la luz (suma de ondas) que se va calmando, y unas
     cuantas caídas cortitas (40-60 ms) donde la imagen se corre 2-3 px de lado; al final, firme */
  const flick=(H,ms,o)=>{o=o||{};const n=Math.max(8,Math.round(ms/28)),ph=[kR(0,9),kR(0,9),kR(0,9)],K=[],J=[],a0=o.a0==null?.42:o.a0,dips=o.dips||[];
    for(let i=0;i<=n;i++){const u=i/n,t=u*ms,amp=a0*Math.pow(1-u,1.6);
      const z=.55*Math.sin(t*.019+ph[0])+.3*Math.sin(t*.051+ph[1])+.15*Math.sin(t*.13+ph[2]);
      let op=(o.base||.92)*(1-amp*(.5+.5*z)),jx=0;for(const d of dips)if(Math.abs(t-d)<24){op*=.38;jx=(i%2?1:-1)*kR(1.8,3.2)}
      if(i===n)op=o.base||.92;K.push({opacity:+op.toFixed(3),offset:u});J.push({transform:`translateX(${jx.toFixed(1)}px)`,offset:u})}
    kA(H.w,K,{duration:ms,delay:o.d||0,easing:'linear',fill:'both'});kA(H.inn,J,{duration:ms,delay:o.d||0,easing:'steps(1,end)',fill:'none'})};
  /* la cosa de verdad, a color, ENCIMA del fondo oscuro y desenfocado (lo de verdad queda debajo hasta que el fondo se va) */
  const real=(F,el,before,par,ox,oy)=>{const r=fxRect(el),w=kP(par||F,`left:${r.left-(ox||0)}px;top:${r.top-(oy||0)}px;width:${r.width}px;height:${r.height}px;transform-origin:50% 50%`),c=fxClone(el,r);
    c.style.left='0';c.style.top='0';w.appendChild(c);if(before&&!par)F.insertBefore(w,before);return w};
  /* la cosa de verdad brilla al quedar (remate) */
  const pop=(el,k,ms)=>{kA(el,[{transform:'scale(1)',filter:'brightness(1)'},{transform:`scale(${k})`,filter:'brightness(1.9) saturate(1.2)',offset:.22},{transform:'scale(1)',filter:'brightness(1)'}],{duration:ms||560,easing:CB.o,fill:'none'})};
  /* remate de luz sobre un rectángulo: destello, aro amarillo y aro azul que se abren, raya de luz de lado a lado y chispas */
  function rem(E,r,o){o=o||{};const cx=r.left+r.width/2,cy=r.top+r.height/2,big=Math.max(r.width,r.height),rad=o.rad||10;
    E.at((x,t)=>{if(t>1100)return false;const u1=CL01(t/520),u2=CL01((t-70)/760),u3=CL01(t/420);
      sprAt(x,'w',cx,cy,big*(.26+.2*E5o(u1)),(1-E3o(u1))*.72);sprAt(x,'b',cx,cy,big*(.5+.35*E5o(u1)),(1-u1)*.5);
      if(t<220){x.globalCompositeOperation='lighter';x.globalAlpha=.42*(1-t/220);x.fillStyle='#eaf6ff';rrp(x,r.left,r.top,r.width,r.height,rad);x.fill()}
      if(u1<1){const d=(o.ring||34)*E5o(u1);glow(x,()=>rrp(x,r.left-d,r.top-d,r.width+d*2,r.height+d*2,rad+d),2.2*(1-u1)+.6,(1-u1)*.95,'y')}
      if(t>70&&u2<1){const d=(o.ring2||64)*E5o(u2);glow(x,()=>rrp(x,r.left-d,r.top-d,r.width+d*2,r.height+d*2,rad+d),1.6*(1-u2)+.4,(1-u2)*.7,'b')}
      if(u3<1){const L=r.width*(.6+1.1*E5o(u3))/2,a=(1-u3)*.9;glow(x,()=>{x.beginPath();x.moveTo(cx-L,cy);x.lineTo(cx+L,cy)},1.6,a,'b');sprAt(x,'w',cx,cy,big*.25,a*.7)}
      return true});
    burst(E,cx,cy,o.n||26,{rx:r.width/2,ry:r.height/2,v0:60,v1:260})}

  /* ===== un dron: cuerpo oscuro con orilla de luz, aspas que giran, foquito amarillo y su lente azul ===== */
  const drawDrone=(x,px,py,t,lens,blink,sc)=>{x.save();x.translate(px,py);x.scale(sc||1.3,sc||1.3);px=0;py=0;sprAt(x,'b',px,py,30,.45+.15*Math.sin(t*.006));
    x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#08142c';x.beginPath();x.ellipse(px,py,13,5.5,0,0,6.283);x.fill();
    glow(x,()=>{x.beginPath();x.ellipse(px,py,13,5.5,0,0,6.283)},1.2,.9,'b');
    const sp=Math.abs(Math.sin(t*.09));glow(x,()=>{x.beginPath();x.ellipse(px-9,py-6,7*sp+1,1.6,0,0,6.283);x.moveTo(px+9+7*sp+1,py-6);x.ellipse(px+9,py-6,7*sp+1,1.6,0,0,6.283)},.8,.55,'l');
    sprAt(x,'y',px,py-.5,9+blink*8,.95);x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle='#fffbe6';x.beginPath();x.arc(px,py-.5,1.8,0,6.283);x.fill();
    if(lens>0){sprAt(x,'b',px,py+6,8+10*lens,lens);sprAt(x,'w',px,py+6,3+3*lens,lens)}x.restore()};
  /* camino de un dron: puntos {t,x,y}; entre uno y otro arranca y frena suave; flota tantito cuando está quieto */
  const path=(W,ph)=>t=>{if(t<=W[0].t)return[W[0].x,W[0].y];for(let i=1;i<W.length;i++){const a=W[i-1],b=W[i];if(t<=b.t){const u=(b.e||E3io)((t-a.t)/(b.t-a.t||1));
      const cx=b.cx==null?null:b.cx,cy=b.cy==null?null:b.cy;let px,py;if(cx!=null){const v=1-u;px=v*v*a.x+2*v*u*cx+u*u*b.x;py=v*v*a.y+2*v*u*cy+u*u*b.y}else{px=a.x+(b.x-a.x)*u;py=a.y+(b.y-a.y)*u}
      return[px,py+2.5*Math.sin(t*.0042+ph)]}}const z=W[W.length-1];return[z.x,z.y+2.5*Math.sin(t*.0042+ph)]};

  /* ============ ENTRADA «Proyección» ============
     La sala se oscurece y se desenfoca; tres drones llegan en curva y frenan sobre tu lugar; prenden su lente y proyectan
     conos de luz con polvito; se dibuja el contorno de tu tarjeta con su rejilla y una línea de luz la imprime de arriba
     abajo en azul (con su parpadeo que se va calmando); un barrido amarillo la fija y ¡destello! (aros, raya de luz y
     chispas): queda tu tarjeta de verdad, a color. Los drones se van. */
  function ent(li,room){return new Promise(res=>{const F=fxLay('pw-holo'),r=fxRect(li),R=fxRect(room),END=3900,PS=1150,PE=2250,HIT=2800;
    setTimeout(()=>{fxDone(F);res()},END);
    dim(F,{left:R.left-8,top:R.top-8,width:R.width+16,height:R.height+16},{ms:END,i:.09,o:.83,rad:22});
    const H=holo(F,li,{band:1100}),E=eng(F);
    /* el holograma se imprime de arriba abajo (misma curva que la línea de luz) y parpadea hasta que se fija */
    kA(H.w,[{clipPath:'inset(-30px -30px 100% -30px)'},{clipPath:'inset(-30px -30px -30px -30px)'}],{duration:PE-PS,delay:PS,easing:CB.io,fill:'both'});
    flick(H,HIT-PS,{d:PS,a0:.5,dips:[330,610,690,980]});
    setTimeout(()=>{kA(H.w,[{opacity:.92,transform:'scale(1)'},{opacity:0,transform:'scale(1.03)'}],{duration:180,easing:CB.o,fill:'forwards'})},HIT);
    /* polvito en la sala */
    motes(E,R,46,END);
    /* los tres drones */
    const xs=[r.left+r.width*.17,r.left+r.width*.5,r.left+r.width*.83],hy=Math.max(R.top+18,r.top-86);
    const D=xs.map((x,i)=>{const sx=R.right+70+i*36,sy=R.top-50-i*18,ex=i===1?x:x+(i?160:-160),ph=kR(0,6);
      return{f:path([{t:0,x:sx,y:sy},{t:880+i*110,x,y:hy+(i===1?-8:0),cx:(sx+x)/2+40,cy:sy+120,e:E3o},{t:HIT+160+i*60,x,y:hy+(i===1?-8:0)},{t:END-260,x:ex,y:R.top-90,e:E3i,cx:x,cy:hy-70}],ph)}});
    E.at((x,t)=>{if(t>END)return false;const lens=CL01((t-720)/260)*(t<HIT?1:Math.max(0,1-(t-HIT)/160)),blink=t>HIT&&t<HIT+300?1-(t-HIT)/300:0;
      /* conos de luz: del lente a su tercio de la tarjeta, abriéndose hacia abajo */
      const cOn=CL01((t-900)/240)*(t<HIT?1:Math.max(0,1-(t-HIT)/90));
      if(cOn>0)D.forEach((d,i)=>{const[px,py]=d.f(t),a=cOn*(.82+.18*Math.sin(t*.011+i*2)),l0=r.left+r.width*i/3-10,l1=r.left+r.width*(i+1)/3+10,ty=r.top-4,by=r.bottom+6;
        const g=x.createLinearGradient(0,py,0,by);g.addColorStop(0,`rgba(190,228,255,${.34*a})`);g.addColorStop(.6,`rgba(90,165,255,${.1*a})`);g.addColorStop(1,`rgba(47,140,255,${.02*a})`);
        x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(px-2,py+6);x.lineTo(px+2,py+6);x.lineTo(l1+8,by);x.lineTo(l0-8,by);x.closePath();x.fill();
        glow(x,()=>{x.beginPath();x.moveTo(px,py+6);x.lineTo(l0-8,by);x.moveTo(px,py+6);x.lineTo(l1+8,by)},.7,.22*a,'b')});
      /* el contorno de la tarjeta que se dibuja y su rejilla */
      const oU=CL01((t-950)/380),oA=t<HIT?1:Math.max(0,1-(t-HIT)/200);
      if(oU>0&&oA>0){const per=2*(r.width+r.height);x.save();x.setLineDash([per*E3io(oU),per]);glow(x,()=>rrp(x,r.left,r.top,r.width,r.height,H.rad),1.1,.85*oA,'b');x.restore();
        const gA=.16*CL01((t-1050)/300)*Math.max(0,1-(t-PE)/400);if(gA>0){x.save();rrp(x,r.left,r.top,r.width,r.height,H.rad);x.clip();x.globalCompositeOperation='lighter';x.globalAlpha=gA;x.strokeStyle=CL;x.lineWidth=1;x.beginPath();
          for(let gx=r.left+12;gx<r.right;gx+=14){x.moveTo(gx,r.top);x.lineTo(gx,r.bottom)}for(let gy=r.top+10;gy<r.bottom;gy+=14){x.moveTo(r.left,gy);x.lineTo(r.right,gy)}x.stroke();x.restore()}}
      /* la línea que imprime, con chispitas */
      if(t>=PS&&t<=PE+120){const u=E3io(CL01((t-PS)/(PE-PS))),y=r.top+r.height*u,a=t>PE?1-(t-PE)/120:1;
        glow(x,()=>{x.beginPath();x.moveTo(r.left-16,y);x.lineTo(r.right+16,y)},1.8,a,'b');sprAt(x,'w',r.left-4,y,14,a*.8);sprAt(x,'w',r.right+4,y,14,a*.8);
        if(Math.random()<.9)E.q({x:kR(r.left,r.right),y,vx:kR(-30,30),vy:kR(-70,-20),dr:2,life:kR(260,520),s:kR(.6,1.3),c:Math.random()<.2?'y':'w'})}
      /* el barrido amarillo que la fija */
      if(t>2380&&t<HIT){const u=E3io((t-2380)/(HIT-2380)),bx=r.left-60+(r.width+120)*u;x.save();rrp(x,r.left,r.top,r.width,r.height,H.rad);x.clip();
        const g=x.createLinearGradient(bx-60,0,bx+60,0);g.addColorStop(0,'rgba(255,225,77,0)');g.addColorStop(.5,'rgba(255,240,170,.75)');g.addColorStop(1,'rgba(255,225,77,0)');
        x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(bx-40,r.top);x.lineTo(bx+80,r.top);x.lineTo(bx+40,r.bottom);x.lineTo(bx-80,r.bottom);x.closePath();x.fill();x.restore()}
      D.forEach((d,i)=>{const[px,py]=d.f(t);drawDrone(x,px,py,t+i*300,lens,blink);if(t>HIT+160&&t<END-200&&Math.random()<.5)E.q({x:px,y:py,vx:kR(-10,10),vy:kR(-5,15),dr:1.5,life:380,s:.9,a:.6,c:'b'})});
      return true});
    /* ¡remate! */
    setTimeout(()=>{li.style.opacity='1';const rc=real(F,li,E.c);pop(rc,1.045,620);rem(E,r,{rad:H.rad,ring:30,ring2:70,n:30})},HIT);
    SND('llegan',120,.8);SND('enciende',720,.7);SND('escaneo',PS-40,.55);SND('falla',PS+330,.35);SND('falla',PS+690,.3);SND('junta',HIT-950,.7);
    SND('destello',HIT,1);SND('golpe',HIT,.55);SND('sale',HIT+300,.4)})}

  /* ============ LETRAS «Impresión holográfica» ============
     Debajo de la palabra se prende una línea de luz (el proyector). Cada letra sube de esa línea: una columna de luz y una
     cabeza que la imprime de abajo arriba en azul con chispitas; parpadea tantito, da su destello chiquito y queda de su
     color. Ya todas: barrido amarillo por la palabra y ¡destello! con raya de luz, chispas y la palabra que brinca. */
  function wr(box){const cs=[...box.querySelectorAll('.l2-c')].filter(c=>c.textContent.trim()),N=cs.length;if(!N)return 0;
    const F=fxLay('pw-holo'),RS=cs.map(fxRect),L=Math.min(...RS.map(r=>r.left)),T=Math.min(...RS.map(r=>r.top)),Rr=Math.max(...RS.map(r=>r.right)),B=Math.max(...RS.map(r=>r.bottom));
    const W0={left:L,top:T,right:Rr,bottom:B,width:Rr-L,height:B-T},STEP=70,PR=280,LK=PR+200,S0=200,LAST=S0+(N-1)*STEP+LK,SW=LAST+60,REM=SW+340,END=REM+950,EY=B+7;
    dim(F,{left:L-30,top:T-24,width:W0.width+60,height:W0.height+52},{ms:END,i:.1,o:.8,rad:16,bl:2});
    const HS=cs.map(c=>holo(F,c,{band:700})),E=eng(F),WC=kP(F,`left:${L}px;top:${T}px;width:${W0.width}px;height:${W0.height}px;transform-origin:50% 50%`);F.insertBefore(WC,E.c);
    cs.forEach(c=>{c.style.opacity='0'});
    HS.forEach((H,i)=>{const d=S0+i*STEP;
      kA(H.w,[{clipPath:'inset(100% -20px -20px -20px)'},{clipPath:'inset(-20px -20px -20px -20px)'}],{duration:PR,delay:d,easing:CB.io,fill:'both'});
      flick(H,LK,{d,a0:.35,dips:i%3===1?[PR*.6]:[]});
      setTimeout(()=>{cs[i].style.opacity='';const rc=real(F,cs[i],null,WC,L,T);kA(rc,[{filter:'brightness(2.2) saturate(.6)',transform:'scale(1.12)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:320,easing:CB.o,fill:'none'});
        kA(H.w,[{opacity:.92},{opacity:0}],{duration:160,easing:CB.o,fill:'forwards'})},d+LK)});
    motes(E,{left:L-20,top:T-20,right:Rr+20,bottom:B+10},Math.round(N*3),END);
    E.at((x,t)=>{if(t>END)return false;
      /* la línea del proyector debajo de la palabra */
      const eU=E3o(CL01(t/240)),eA=t<REM?1:Math.max(0,1-(t-REM)/420);
      if(eA>0)glow(x,()=>{x.beginPath();x.moveTo(L-14,EY);x.lineTo(L-14+(W0.width+28)*eU,EY)},1.3,.8*eA,'b');
      RS.forEach((r,i)=>{const d=S0+i*STEP,u=(t-d)/PR;if(u<0)return;const cx=r.left+r.width/2;
        if(u<=1.15){const p=E3io(CL01(u)),y=r.bottom-r.height*p,a=u>1?1-(u-1)/.15:1;
          /* la columna de luz del proyector a la cabeza */
          const g=x.createLinearGradient(0,EY,0,y);g.addColorStop(0,`rgba(120,190,255,${.32*a})`);g.addColorStop(1,`rgba(200,235,255,${.12*a})`);
          x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.fillRect(r.left+2,y,r.width-4,EY-y);
          glow(x,()=>{x.beginPath();x.moveTo(r.left-3,y);x.lineTo(r.right+3,y)},1.2,a,'b');sprAt(x,'w',cx,EY,10,a*.8);
          if(u<1&&Math.random()<.7)E.q({x:kR(r.left,r.right),y,vx:kR(-40,40),vy:kR(-50,-10),dr:2.5,life:kR(200,380),s:kR(.5,1),c:'w'})}
        /* el destello chiquito al imprimirse cada letra */
        const lu=(t-d-LK)/320;if(lu>=0&&lu<1){sprAt(x,'w',cx,r.top+r.height*.45,r.height*(.5+.4*E5o(lu)),(1-lu)*.8);star(x,cx+r.width*.32,r.top+3,1.6*(1-lu)+.4,(1-lu),'y')}});
      /* barrido amarillo por la palabra */
      if(t>SW&&t<REM+80){const u=E3io(CL01((t-SW)/(REM-SW))),bx=L-40+(W0.width+80)*u,a=Math.min(1,(REM+80-t)/120);x.save();x.beginPath();RS.forEach(r=>{x.rect(r.left,r.top,r.width,r.height)});x.clip();
        const g=x.createLinearGradient(bx-34,0,bx+34,0);g.addColorStop(0,'rgba(255,225,77,0)');g.addColorStop(.5,`rgba(255,242,180,${.62*a})`);g.addColorStop(1,'rgba(255,225,77,0)');
        x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(bx-20,T);x.lineTo(bx+48,T);x.lineTo(bx+20,B);x.lineTo(bx-48,B);x.closePath();x.fill();x.restore()}
      return true});
    setTimeout(()=>{rem(E,W0,{rad:8,ring:18,ring2:40,n:22});pop(WC,1.06,520)},REM);
    SND('imprime',Math.max(0,REM-700),.85);SND('chispa',REM,1);SND('golpe',REM,.4);
    setTimeout(()=>{cs.forEach(c=>{c.style.opacity=''});fxDone(F)},END+100);return END}

  /* ============ ROBO GRANDE «Copia pirata» ============
     El tablero se oscurece y se desenfoca. De tu marcador salen dos drones que se turnan las fichas robadas: cada una la
     escanean (cono de luz, rejilla y una barra que baja y sube), sale su copia de holograma y la de verdad se queda «sin
     señal» (gris con estática). La copia se levanta, vuela en curva a tu marcador dejando su estela y, al llegar, suma sus
     puntos con un golpecito de luz. Con la última: ¡destello grande en tu marcador! y las de verdad recuperan la señal. */
  function st(B){return new Promise(res=>{const F=fxLay('pw-holo'),T=B.tiles,N=T.length,GAP=560,S0=650,SC=520,FLY=820;
    const mr=fxRect(B.tm[1]),M=[mr.left+mr.width/2,mr.top+mr.height/2],bdR=fxRect(B.bd),LA=S0+(N-1)*GAP+SC+200+FLY,REM=LA+60,END=REM+1700;
    setTimeout(()=>{fxDone(F);res()},END);
    dim(F,{left:bdR.left-12,top:bdR.top-12,width:bdR.width+24,height:bdR.height+24},{ms:END,i:.08,o:.82,rad:20});
    const E=eng(F),RT=T.map(fxRect);
    motes(E,bdR,40,END);
    /* los dos drones: salen de tu marcador, van de ficha en ficha y al final se van */
    const D=[0,1].map(k=>{const W=[{t:0,x:M[0],y:M[1]},{t:260,x:M[0]+(k?40:-40),y:mr.top-50,e:E3o}];
      T.forEach((el,i)=>{if(i%2!==k)return;const r=RT[i],d0=S0+i*GAP,hx=r.left+r.width/2,hy=r.top-30;W.push({t:d0-40,x:hx,y:hy,cx:(W[W.length-1].x+hx)/2,cy:Math.min(W[W.length-1].y,hy)-60});W.push({t:d0+SC,x:hx,y:hy})});
      const z=W[W.length-1];W.push({t:REM+120,x:z.x,y:z.y});W.push({t:REM+700,x:z.x+(k?120:-120),y:bdR.top-140,e:E3i});return{f:path(W,k*2),k}});
    let pts=+B.pt[1].textContent||0;
    T.forEach((el,i)=>{const r=RT[i],d0=S0+i*GAP,v=+((el.querySelector('em')||{}).textContent||0);
      /* sale la copia, la de verdad «sin señal» */
      setTimeout(()=>{const H=holo(F,el,{before:E.c,band:600});H.w.animate([{opacity:0},{opacity:.95}],{duration:140,easing:CB.o,fill:'forwards'});
        kA(el,[{filter:'none'},{filter:'grayscale(1) brightness(.42) contrast(1.25)',offset:.04},{filter:'grayscale(1) brightness(.42) contrast(1.25)',offset:.9},{filter:'grayscale(.3) brightness(1.4)',offset:.95},{filter:'grayscale(1) brightness(.5)',offset:.97},{filter:'none'}],{duration:REM+420-(d0+SC),easing:'linear',fill:'none'});
        const ch=kP(F,`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;transform:translate(-50%,-50%);padding:2px 8px;border-radius:4px;border:1px solid rgba(255,225,77,.7);background:rgba(6,14,32,.82);color:${Y};font:800 12px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.1em;white-space:nowrap;box-shadow:0 0 10px rgba(255,200,40,.35)`,'SIN SEÑAL');
        kA(ch,[{opacity:0},{opacity:1,offset:.08},{opacity:.3,offset:.1},{opacity:1,offset:.13},{opacity:1,offset:.9},{opacity:0}],{duration:REM+300-(d0+SC),easing:'linear',fill:'both'});
        /* se levanta y vuela en curva a tu marcador, encogiéndose */
        const cx=r.left+r.width/2,cy=r.top+r.height/2,qx=(cx+M[0])/2,qy=Math.min(cy,M[1])-34-i*8,Kf=[],n=26;
        for(let j=0;j<=n;j++){const u=j/n;let px=0,py=-10,s=1.05;if(u>.2){const w=E3io((u-.2)/.8),v2=1-w;px=v2*v2*cx+2*v2*w*qx+w*w*M[0]-cx;py=v2*v2*cy+2*v2*w*qy+w*w*M[1]-cy-10*v2;s=1.05-.75*w}else{const w=E3o(u/.2);py=-10*w;s=1+.05*w}
          Kf.push({transform:`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${s.toFixed(3)})`,offset:u})}
        kA(H.w,Kf,{duration:FLY+200,easing:'linear',fill:'forwards'});
        /* su estela: polvito y una raya de luz detrás */
        let lx=null,ly=null;E.at((x,t)=>{if(!H.w.isConnected||t>FLY+260)return false;const q=H.w.getBoundingClientRect(),hx=q.left+q.width/2,hy=q.top+q.height/2;
          if(lx!=null&&t>200){glow(x,()=>{x.beginPath();x.moveTo(lx,ly);x.lineTo(hx,hy)},q.height*.18+.6,.5,'b');for(let k=0;k<2;k++)E.q({x:hx+kR(-q.width/3,q.width/3),y:hy+kR(-q.height/3,q.height/3),vx:kR(-15,15),vy:kR(-15,15),dr:2,life:kR(300,600),s:kR(.6,1.4),c:k?'b':'y'})}
          lx=hx;ly=hy;return true});
        /* llega: suma sus puntos con un golpecito de luz */
        setTimeout(()=>{H.w.animate([{opacity:.95},{opacity:0}],{duration:90,fill:'forwards'});const a=pts;pts+=v;VIT.roll(B.pt[1],a,pts,null,280);
          kA(B.tm[1],[{boxShadow:'0 0 0 0 rgba(255,225,77,0)'},{boxShadow:'0 0 0 3px rgba(255,225,77,.9),0 0 22px rgba(255,225,77,.7)',offset:.25},{boxShadow:'0 0 0 0 rgba(255,225,77,0)'}],{duration:460,easing:CB.o,fill:'none'});
          E.at((x,t)=>{if(t>420)return false;const u=t/420;glow(x,()=>{x.beginPath();x.arc(M[0],M[1],12+46*E5o(u),0,6.283)},1.5*(1-u)+.4,(1-u)*.85,'y');sprAt(x,'w',M[0],M[1],40*(1-u)+10,(1-u)*.7);return true});
          burst(E,M[0],M[1],7,{v0:50,v1:160,yy:.7});SND('llega',0,.9)},FLY+200)},d0+SC);
      SND('escaneo2',d0,i?.4:.55);SND('sinsenal',d0+SC,i?.32:.6);SND('sale',d0+SC+200,.45)});
    /* lo que es luz: drones, conos que escanean, rejilla, barra y estática de las que quedaron sin señal */
    E.at((x,t)=>{if(t>END)return false;
      T.forEach((el,i)=>{const r=RT[i],d0=S0+i*GAP,u=(t-d0)/SC,d=D[i%2];if(u>=-.1&&u<=1.1){const[px,py]=d.f(t),a=Math.min(CL01((u+.1)/.25),CL01((1.1-u)/.2));
          const g=x.createLinearGradient(0,py,0,r.bottom);g.addColorStop(0,`rgba(190,228,255,${.32*a})`);g.addColorStop(1,`rgba(47,140,255,${.06*a})`);x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;
          x.beginPath();x.moveTo(px-2,py+6);x.lineTo(px+2,py+6);x.lineTo(r.right+6,r.bottom);x.lineTo(r.left-6,r.bottom);x.closePath();x.fill();
          const per=2*(r.width+r.height);x.save();x.setLineDash([per*E3o(CL01(u*2.2)),per]);glow(x,()=>rrp(x,r.left,r.top,r.width,r.height,8),1,.8*a,'b');x.restore();
          x.save();rrp(x,r.left,r.top,r.width,r.height,8);x.clip();x.globalAlpha=.18*a;x.strokeStyle=CL;x.lineWidth=1;x.beginPath();for(let gx=r.left+10;gx<r.right;gx+=12){x.moveTo(gx,r.top);x.lineTo(gx,r.bottom)}for(let gy=r.top+8;gy<r.bottom;gy+=12){x.moveTo(r.left,gy);x.lineTo(r.right,gy)}x.stroke();x.restore();
          if(u>0&&u<1){const p=u<.5?E3io(u*2):1-E3io((u-.5)*2),y=r.top+r.height*p;glow(x,()=>{x.beginPath();x.moveTo(r.left-8,y);x.lineTo(r.right+8,y)},1.5,a,'b');sprAt(x,'w',r.left-2,y,9,a*.7);sprAt(x,'w',r.right+2,y,9,a*.7)}}
        /* estática encima de la de verdad mientras no tiene señal */
        const s0=d0+SC,sa=t<s0?0:Math.min(1,(t-s0)/120)*Math.max(0,1-(t-REM-150)/300);
        if(sa>0){x.save();rrp(x,r.left,r.top,r.width,r.height,8);x.clip();x.globalCompositeOperation='source-over';
          for(let k=0;k<26;k++){const yy=r.top+Math.random()*r.height,ww=kR(2,r.width*.18);x.globalAlpha=sa*kR(.04,.12);x.fillStyle=Math.random()<.5?'#b9d4f5':'#0d1a30';x.fillRect(r.left+Math.random()*r.width-ww/2,yy,ww,1)}
          const by=r.top+((t*.05)%(r.height+30))-15,g=x.createLinearGradient(0,by-8,0,by+8);g.addColorStop(0,'rgba(200,225,255,0)');g.addColorStop(.5,`rgba(200,225,255,${.1*sa})`);g.addColorStop(1,'rgba(200,225,255,0)');
          x.globalAlpha=1;x.fillStyle=g;x.fillRect(r.left,by-8,r.width,16);x.restore()}});
      D.forEach(d=>{const[px,py]=d.f(t),busy=T.some((el,i)=>i%2===d.k&&t>S0+i*GAP-60&&t<S0+i*GAP+SC+60);drawDrone(x,px,py,t+d.k*400,busy?1:.25,t>REM&&t<REM+300?1-(t-REM)/300:0)});
      return true});
    /* ¡remate en tu marcador! */
    setTimeout(()=>{rem(E,mr,{rad:12,ring:30,ring2:80,n:34});pop(B.tm[1],1.1,640);
      const cp=kP(F,`left:${M[0]}px;top:${mr.bottom+24}px;transform:translate(-50%,-50%);padding:5px 12px;border-radius:6px;background:rgba(5,16,40,.85);border:1.5px solid ${CL};color:${CW};font:800 15px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;white-space:nowrap;box-shadow:0 0 12px rgba(47,140,255,.7),inset 0 0 10px rgba(47,140,255,.35)`);
      const txt='> COPIA PIRATA ✔';let k=0;const ty=()=>{if(!cp.isConnected)return;cp.textContent=txt.slice(0,++k)+(k<txt.length?'▌':'');if(k<txt.length)setTimeout(ty,26)};ty();
      kA(cp,[{opacity:0,transform:'translate(-50%,-50%) scaleY(.2)'},{opacity:1,transform:'translate(-50%,-50%) scaleY(1)',offset:.1},{opacity:1,transform:'translate(-50%,-50%) scaleY(1)',offset:.85},{opacity:0,transform:'translate(-50%,-50%) scaleY(.2)'}],{duration:1550,easing:CB.o,fill:'both'})},REM);
    SND('llegan',60,.6);SND('destello',REM,1);SND('golpe',REM,.6);SND('falla',REM+250,.3)})}

  /* ===== versión ligera (teles viejas, modo ligero): sin lienzo ni desenfoque, solo tinte azul y un brillo ===== */
  const LT='sepia(1) saturate(4) hue-rotate(178deg) brightness(1.15)';
  const entL=li=>new Promise(res=>{li.style.opacity='';kA(li,[{opacity:0,filter:LT},{opacity:.9,filter:LT,offset:.5},{opacity:1,filter:LT,offset:.75,easing:'steps(1,end)'},{opacity:1,filter:'none'}],{duration:1100,easing:'ease-out',fill:'none'});setTimeout(res,1200)});
  const wrL=box=>{const cs=[...box.querySelectorAll('.l2-c')];cs.forEach((c,i)=>kA(c,[{opacity:0},{opacity:1}],{duration:200,delay:i*50,fill:'backwards'}));return cs.length*50+400};
  const stL=B=>new Promise(res=>{B.tiles.forEach(el=>kA(el,[{boxShadow:'0 0 0 0 rgba(47,140,255,0)'},{boxShadow:'0 0 0 3px rgba(47,140,255,.9)',offset:.4},{boxShadow:'0 0 0 0 rgba(47,140,255,0)'}],{duration:700}));
    setTimeout(()=>{VIT.roll(B.pt[1],40,125,B.tm[1],600);setTimeout(res,800)},700)});

  /* ===== las escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms),CH=w=>cellsHTML(w);
  const slow=async(api,r)=>{RATE=r;await api.slowOn(r)},fast=api=>{api.slowOff();RATE=1};
  const sWr=(f,fl)=>async(st,api)=>{const g=api.LITE()?fl:f,go=async()=>{const sc=await api.scene(`<div class="vt-wr wrp"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr');return sc.querySelector('.j-saytx')};
    let box=await go();await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=CH(w);const ms=g(box);await W8(ms+600)}
    if(st.slow&&!api.LITE()){box.innerHTML=CH(' ');await api.zoom(box,1.2);await slow(api,st.slow);box.innerHTML=CH('Tortuga');const ms=f(box);await W8(ms+300);fast(api);await api.unzoom()}};
  const sEnt=(f,fl)=>async(st,api)=>{const g=api.LITE()?fl:f,go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await g(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await slow(api,st.slow);await f(li,room);fast(api);await W8(400);await api.unzoom()}};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.gm.style.transform='translateY(-34px)';B.pt[0].textContent='120';B.pt[1].textContent='40';return B};
  const sPw=(run,fl)=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await (api.LITE()?fl:run)(B);await W8(900);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.08);await slow(api,st.slow);await run(B);fast(api);await W8(400);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slw)=>({k:'x',tag,cat,n,d,fn,slow:slw});
  VIT.SETS.holo2={n:'Holograma · 2.ª demo',e:'📡',c:C,c2:Y,bg:'#020816',bg2:'#0a2250',
    steps:[S('1','Entrada','Proyección','La sala se oscurece y llegan tres drones: proyectan tu tarjeta con conos de luz, una línea la imprime en holograma y un barrido amarillo la fija con un destello',sEnt(ent,entL),.42),
      S('2','Letras','Impresión holográfica','Una línea de luz debajo de la palabra imprime cada letra de abajo arriba; cada una da su destello y al final la palabra brilla completa',sWr(wr,wrL),.45),
      S('3','Robo grande','Copia pirata','Dos drones escanean las fichas robadas, sus copias de holograma vuelan a tu marcador sumando puntos y las de verdad se quedan «sin señal» hasta el destello final',sPw(st,stL),.45)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Holograma · el set completo</b>
      <ul class="vt-list" style="grid-template-columns:repeat(3,1fr);text-align:left;margin-top:30px"><li><small>Entrada</small>Proyección</li><li><small>Letras</small>Impresión holográfica</li><li><small>Robo grande</small>Copia pirata</li>
      <li><small>Aura</small>Proyector</li><li><small>Título</small>Usuario Desconocido</li><li><small>Burbuja</small>Ventana flotante</li>
      <li><small>Fondo</small>Distrito Holograma</li><li><small>Caballo</small>Corcel de luz</li><li><small>MVP</small>Espectacular</li></ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='📡 Holograma · 2.ª demo';c.querySelector('span').textContent='Estas 3 ya pulidas y con sonido; con tu visto bueno sigo con las demás piezas';c.hidden=false;await W8(5000)}};
})();
