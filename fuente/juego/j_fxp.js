/* ===================== PAQUETES DE EFECTOS POR SET (dic 2026) =====================
   Cada set de temporada define aquí, EN UN SOLO LUGAR, sus efectos: FXP[fx] (fx = el de su set en TPSETS, tienda.js) con
   - sus poderes, uno por momento (ver PWM en tienda.js y j_pow.js): st robo grande, mv MVP, cl ganar sin que les roben,
     pf tablero perfecto, rm remontada. Cada uno recibe o = {p, t, lite, id, …} y regresa una promesa (cuando termina).
   - su entrada con marco temático (ent) para la entrada «ce_…» que diga ce (ENT.X en tienda.js; dura entMs).
   Todos usan el motor de j_fx.js. Un set nuevo (hielo, rayo…) solo agrega su objeto: FXP.hielo={ce:'ce_x',ent(…){…},st(o){…}}.
   Reglas del dueño: nada de modelos en pantalla (el kaiju solo en su icono); todo le pasa de verdad al tablero y a las
   tarjetas; teles viejas y modo ligero: versión simple. */

/* ===================== LAVA (set «Kaiju volcán», 1.er lugar de noviembre 2026): fuego y lava ===================== */
FXP.lava=(()=>{
  const GM=()=>[$('#game'),$('#bgstage')].filter(Boolean),ezio=u=>u<.5?2*u*u:1-2*(1-u)*(1-u),sm=u=>u*u*(3-2*u);
  /* llama (gota de fuego) para las partículas */
  if(!KSP.flame){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,40);x.scale(.62,1.25);
    const g=x.createRadialGradient(0,0,0,0,0,24);g.addColorStop(0,'rgba(255,250,215,1)');g.addColorStop(.3,'rgba(255,200,80,.9)');g.addColorStop(.62,'rgba(255,100,20,.45)');g.addColorStop(1,'rgba(220,40,0,0)');
    x.fillStyle=g;x.beginPath();x.arc(0,0,24,0,7);x.fill();KSP.flame=c}
  const flame=(E,x,y,k,v)=>E.p({x:x+kR(-4,4)*k,y,vx:kR(-22,22)*k,vy:-kR(80,200)*k*(v||1),g:-40,dr:.8,life:kR(380,760),s:kR(9,17)*k,s1:kR(2,5)*k,a:.95,fl:1,ph:kR(0,6),spr:'flame',rt:kR(-.25,.25)});
  const smoke=(E,x,y,k,a)=>{const r=kR(16,26)*k;E.p({x,y,vx:kR(-14,14),vy:-kR(35,85),life:kR(1500,2400),s:r,s1:r*kR(2,2.8),a:a||.5,fi:.12,spr:'smoke',op:'source-over',rt:kR(0,6),rs:kR(-.0008,.0008),lit:.7})};
  const spark=(E,x,y,sp)=>{const a=kR(0,Math.PI*2),v=kR(.3,1)*(sp||300);E.p({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-kR(40,140),g:500,dr:1.5,life:kR(400,800),s:kR(1.6,3.2),tr:.03,col:'#ffd27a',spr:'spark'})};

  /* ---------- la ficha que se derrite (de verdad): un filtro SVG puesto en la ficha misma ----------
     mapa de desplazamiento: cada columna cuelga distinto (unos goteros más largos); arriba casi no se mueve y abajo se
     escurre hasta media ficha fuera de su lugar. El filtro además la pinta al rojo vivo (mapa de colores de fuego), la
     ennegrece al enfriarse y le da brillo alrededor. */
  function meltMap(w,h,k){const W=Math.max(8,Math.round(w)),ox=Math.round(W*.12),WT=W+2*ox,H=Math.max(8,Math.round(h*k)),c=document.createElement('canvas');c.width=WT;c.height=H;
    const x=c.getContext('2d'),im=x.createImageData(WT,H),D=im.data,ph=[kR(0,6),kR(0,6),kR(0,6)],sp=[],dl=new Float32Array(W);
    for(let i=0;i<Math.round(W/34)+2;i++)sp.push([kR(.03,.97)*W,kR(2.5,6)+W*.004,kR(.6,1)]);
    for(let i=0;i<W;i++){const u=i/W;let v=.2+.1*Math.sin(u*9+ph[0])+.07*Math.sin(u*23+ph[1]);sp.forEach(s=>{const d=(i-s[0])/s[1];v=Math.max(v,s[2]*Math.exp(-d*d))});dl[i]=kC(v,0,1)}
    for(let y=0;y<H;y++){const yy=(y/h-.12)/.88,s=yy<=0?0:yy>=1?1:sm(yy);
      for(let j=0;j<WT;j++){const i=j-ox,o=(y*WT+j)*4,in_=i>=0&&i<W;D[o]=in_?128+Math.round(10*Math.sin(i*.11+y*.17+ph[2])*s):128;D[o+1]=in_?Math.round(128-127*dl[i]*s):128;D[o+2]=128;D[o+3]=255}}
    x.putImageData(im,0,0);return{url:c.toDataURL(),sp,dl,ox,WT}}
  function meltFilt(id,w,h,M,k){const t=`<feFuncR type="table" tableValues="0.3 0.8 1 1 1"/><feFuncG type="table" tableValues="0.02 0.16 0.5 0.85 1"/><feFuncB type="table" tableValues="0 0.02 0.1 0.42 0.9"/>`,
      c=`<feFuncR type="table" tableValues="0.05 0.14 0.28"/><feFuncG type="table" tableValues="0.035 0.08 0.15"/><feFuncB type="table" tableValues="0.035 0.07 0.12"/>`;
    return fxFilt(id,`<filter x="-12%" y="-40%" width="124%" height="${140+k*100}%" color-interpolation-filters="sRGB">`+
      `<feImage href="${M.url}" xlink:href="${M.url}" x="${-M.ox}" y="0" width="${M.WT}" height="${h*k}" preserveAspectRatio="none" result="m"/>`+
      `<feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>`+
      `<feColorMatrix in="d" type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="l"/>`+
      `<feComponentTransfer in="l" result="fire">${t}</feComponentTransfer><feComponentTransfer in="l" result="char">${c}</feComponentTransfer>`+
      `<feComposite in="d" in2="fire" operator="arithmetic" k1="0" k2="1" k3="0" k4="0" result="a"/>`+
      `<feComposite in="a" in2="char" operator="arithmetic" k1="0" k2="1" k3="0" k4="0" result="b"/>`+
      `<feGaussianBlur in="fire" stdDeviation="${Math.max(4,h*.14).toFixed(1)}" result="g"/>`+
      `<feComposite in="b" in2="g" operator="arithmetic" k1="0" k2="1" k3="0" k4="0"/></filter>`)}
  /* grietas que brillan, dentro de la ficha (se derriten con ella) */
  function cracks(w,h){let d=[];const n=3+((w/140)|0);for(let i=0;i<n;i++){let x=kR(.06,.94)*w,y=Math.random()<.5?h:kR(.2,.8)*h,a=y>=h?-Math.PI/2+kR(-.6,.6):kR(0,6.28),p=`M${x|0} ${y|0}`;
      for(let j=0;j<5;j++){a+=kR(-.7,.7);const l=kR(.1,.2)*h+kR(4,10);x=kC(x+Math.cos(a)*l,0,w);y=kC(y+Math.sin(a)*l*.8,0,h);p+=`L${x|0} ${y|0}`}d.push(p)}
    const g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('class','fx-crk');g.setAttribute('viewBox',`0 0 ${w|0} ${h|0}`);g.setAttribute('preserveAspectRatio','none');
    g.innerHTML=d.map(p=>`<path d="${p}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" class="o"/><path d="${p}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" class="i"/>`).join('');return g}

  /* ===== PODER «ROBO GRANDE»: las fichas robadas se incendian y se derriten; los puntos vuelan con fuego a su marcador ===== */
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,bd=$('#board'),sc=$('#ts'+t),tm=$('#tm'+t);
    const tiles=R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null).filter(e=>e&&e.offsetWidth>0):[];
    if(o.lite||!bd){const F=fxLay('pw-lava'),v=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 55%,rgba(255,150,60,.35),rgba(255,70,10,.2) 55%,rgba(120,20,0,.05))');
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1700});kSnd('ignite',0,.7);fxHoldCinta(0,'fx-fire');
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.25},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.6},{filter:'none'}],{duration:1700,fill:'none'}));
      setTimeout(()=>{fxDone(F);res()},1800);return}
    const F=fxLay('pw-lava'),E=kFx(F),END=4500,t0=kNow(),br=fxRect(bd),bc=[br.left+br.width/2,br.top+br.height/2],sid=(Date.now()%1e6).toString(36);
    kSnd('ignite',0,1);kSnd('crackle',250,3.3);setTimeout(()=>kSnd('sizzle'),2500);
    E.flash(bc[0],bc[1],.95,700);setTimeout(()=>{if(F.isConnected)kQuake([F].concat(GM()),14,1050,1.7,.85,GM())},220);
    /* cada ficha: su filtro (derretir + al rojo + brillo) y sus grietas */
    const T=tiles.map((el,i)=>{const w=el.offsetWidth,h=el.offsetHeight,K=2.1,M=meltMap(w,h,K),f=meltFilt('fxm'+sid+i,w,h,M,K),ov=cracks(w,h);el.appendChild(ov);el.style.filter=`url(#fxm${sid}${i})`;el.style.zIndex='6';
      return{el,w,h,f,M,ov,dp:f.querySelector('feDisplacementMap'),ca:f.querySelector('[result=a]'),cb:f.querySelector('[result=b]'),co:f.querySelector('feComposite:not([result])'),P:[...ov.querySelectorAll('path')],dt:kR(0,140)}});
    const undo=fxUndo(()=>T.forEach(z=>{z.el.style.filter='';z.el.style.zIndex='';z.ov.remove();z.f.remove()}));
    /* los puntos: esperan a que la ficha ya esté ardiendo y vuelan con estela de fuego */
    let chip=null,lp=null,landed=0;fxHoldFly(1350,el=>{chip=el;if(el)el.classList.add('fx-fire');kSnd('whoosh',0,.8)});fxHoldCinta(3600,'fx-fire');
    E.d((x,tt,dt)=>{const a=tt-t0;if(a>END){undo();return false}
      const heat=sm(kC(a/650,0,1))*(1-sm(kC((a-2500)/1100,0,1))),chr=.8*sm(kC((a-2300)/500,0,1))*(1-sm(kC((a-3200)/1000,0,1))),
        melt=ezio(kC((a-450)/1500,0,1))*(1-ezio(kC((a-2350)/1150,0,1))),crk=kC((a-100)/600,0,1),cool=kC((a-2400)/1200,0,1),gone=kC((a-3500)/600,0,1),
        fire=kC(a/250,0,1)*(1-kC((a-2300)/700,0,1));
      E.bl=Math.max(E.bl,.5*heat+.12);E.lc=bc;
      T.forEach(z=>{if(!z.el.isConnected)return;const hh=Math.max(0,heat*(.92+.08*Math.sin(a*.03+z.dt)));
        z.dp.setAttribute('scale',(z.h*1.6*melt).toFixed(1));z.ca.setAttribute('k2',(1-hh).toFixed(3));z.ca.setAttribute('k3',hh.toFixed(3));
        z.cb.setAttribute('k2',(1-chr).toFixed(3));z.cb.setAttribute('k3',chr.toFixed(3));z.co.setAttribute('k3',(1.15*hh).toFixed(3));
        const col=cool<.5?`rgb(255,${Math.round(240-150*cool*2)},${Math.round(170-150*cool*2)})`:`rgb(${Math.round(255-200*(cool-.5)*2)},${Math.round(90-70*(cool-.5)*2)},${Math.round(20-10*(cool-.5)*2)})`;
        z.P.forEach((p,k)=>{p.setAttribute('stroke-dashoffset',(1-kC(crk*1.4-k*.06,0,1)).toFixed(3));if(k%2)p.style.stroke=col});z.ov.style.opacity=(1-gone).toFixed(3);
        if(dt<=0)return;const r=fxRect(z.el),kk=r.width/z.w,q=r.height/36;
        for(let n=Math.floor(dt*(34+r.width*.12)*fire+Math.random());n>0;n--)flame(E,kR(r.left+6,r.right-6),r.top+r.height*kR(.15,.6),q,1);
        for(let n=Math.floor(dt*7*(fire+.5*chr)+Math.random()*.6);n>0;n--)smoke(E,kR(r.left,r.right),r.top+r.height*.2,q,.42);
        if(Math.random()<dt*3*fire)spark(E,kR(r.left,r.right),r.top+r.height*.5,260);
        /* gotas que caen de las puntas que cuelgan */
        if(melt>.25&&a<2700&&Math.random()<dt*5*melt)z.M.sp.forEach(s=>{if(Math.random()>.35)return;const drop=z.h*1.6*melt*.5*z.M.dl[Math.min(z.w-1,Math.max(0,s[0]|0))]*kk;
          E.p({x:r.left+s[0]*kk,y:r.bottom+drop-2,vx:kR(-8,8),vy:kR(10,50),g:1100,life:kR(450,800),s:kR(2.8,4.6)*q,tr:.025,col:'#ff8a20',spr:'glow',a:1})})});
      /* la estela de los puntos y cuando llegan a su marcador */
      if(chip){if(chip.isConnected){const r=fxRect(chip),cx=r.left+r.width/2,cy=r.top+r.height/2;if(lp&&dt>0){const vx=(cx-lp[0])/dt,vy=(cy-lp[1])/dt;
          for(let n=Math.floor(dt*120+Math.random());n>0;n--){const u=Math.random();E.p({x:cx-vx*dt*u+kR(-8,8),y:cy-vy*dt*u+kR(-8,8),vx:-vx*.08+kR(-30,30),vy:-vy*.08-kR(20,80),life:kR(300,600),s:kR(10,20),s1:3,a:.95,fl:1,spr:'flame'})}
          if(Math.random()<dt*20)spark(E,cx,cy,200)}lp=[cx,cy]}
        else if(!landed){landed=1;const r=fxRect(sc||tm),cx=r.left+r.width/2,cy=r.top+r.height/2;E.flash(cx,cy,.7,600);kSnd('ignite',0,.55);
          for(let k=0;k<36;k++)spark(E,cx,cy,520);for(let k=0;k<14;k++)flame(E,cx+kR(-30,30),cy,1.6,1.3);if(tm)kA(tm,[{boxShadow:'0 0 0 0 rgba(255,120,30,0)'},{boxShadow:'0 0 0 6px rgba(255,170,60,.9),0 0 60px 20px rgba(255,100,20,.7)',offset:.2},{boxShadow:'0 0 0 0 rgba(255,120,30,0)'}],{duration:1100,fill:'none'});
          kQuake(GM(),6,380)}}
      return true});
    setTimeout(()=>{undo();fxDone(F);res()},END+80)})}

  /* ===== PODER «MVP»: aliento de lava súper épico que SALE del icono del MVP hacia arriba (dic 2026: antes entraba) =====
     Carga en su icono (se calienta, brillo que crece y partículas que se le juntan) → rugido → el aliento sale de su icono
     hacia arriba y se va por la orilla de arriba → explosión de salida, luz naranja, temblor, brasas que caen de arriba y
     su tarjeta se queda brillando. Ligero: solo su tarjeta se calienta y brilla, con un pulso naranja (sin rayo). */
  function mv(o){return new Promise(res=>{const lite=!!o.lite,pl=o.el,av=pl&&(pl.querySelector('.sh-av')||pl);if(!av){res();return}
    const W=innerWidth,H=innerHeight,tgt=()=>{const r=fxRect(av);return[r.left+r.width/2,r.top+r.height/2,r.width]},T0=tgt(),sd=T0[0]<W*.5?-1:1,shk=[$('#shw')].filter(Boolean);
    /* a dónde va: muy arriba, afuera de la pantalla, un poco hacia su lado */
    const TG=[T0[0]+sd*H*.32,-H*.35];
    const F=fxLay('pw-lava fx-top'),END=lite?1800:4700;setTimeout(()=>{fxDone(F);res()},END);
    const glow=()=>{av.classList.add('fx-mvl')},heat=(ms)=>kA(av,[{filter:'none'},{filter:'brightness(1.5) sepia(.6) saturate(2.2)',offset:.7},{filter:'brightness(2.4) sepia(.8) saturate(3)'}],{duration:ms,fill:'none'});
    if(lite){heat(700);setTimeout(()=>{if(!F.isConnected)return;glow();const r=T0[2]*1.6,f=kP(F,`left:${T0[0]-r}px;top:${T0[1]-r}px;width:${r*2}px;height:${r*2}px;border-radius:50%;background:radial-gradient(circle,rgba(255,224,138,.9),rgba(255,120,30,.55) 40%,rgba(255,80,0,0) 70%)`);
      kA(f,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.25)'}],{duration:900})},650);return}
    const E=kFx(F),t0=kNow(),vg=kP(F,`width:${W}px;height:${H}px;background:radial-gradient(circle at ${T0[0]|0}px ${T0[1]|0}px,rgba(8,2,10,0) ${T0[2]*.75|0}px,rgba(8,2,10,.45) ${T0[2]*1.6|0}px,rgba(8,2,10,.66) ${W*.55|0}px)`);F.insertBefore(vg,F.firstChild);
    kA(vg,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.62},{opacity:0}],{duration:END});
    /* carga: su icono se calienta, brillo que crece en él y partículas que se le juntan */
    kSnd('hum',0,1.25);heat(1350);
    E.d((x,t,dt)=>{const u=(t-t0)/1350;if(u>=1)return false;const q=tgt(),r=q[2]*(.5+.9*u*u)*(1+.08*Math.sin(t*.05)),gi=kSpr('glow');x.globalCompositeOperation='lighter';x.globalAlpha=.45+.5*u;x.drawImage(gi,q[0]-r,q[1]-r,r*2,r*2);x.globalAlpha=.3*u;x.drawImage(gi,q[0]-r*2.2,q[1]-r*2.2,r*4.4,r*4.4);
      E.bl=Math.max(E.bl,.3*u);E.lc=[q[0],q[1]];
      for(let n=Math.floor(dt*(40+200*u*u)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),rr=q[2]*kR(1.2,3),x0=q[0]+Math.cos(a)*rr,y0=q[1]+Math.sin(a)*rr;
        E.p({x0,y0,x:x0,y:y0,hm:()=>{const z=tgt();return[z[0],z[1]]},sw:kR(-.4,.4)*rr,life:kR(420,720),s:kR(2.5,5.5),a:1,fi:.2,fo:.3,tr:.04,col:'#ffe2a0',spr:'spark'})}return true});
    const Tm=(ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);
    Tm(1050,()=>{kSnd('roar');kQuake(shk,5,520);kA(pl,[{transform:'none'},{transform:'translateY(6px) scale(1.04,.96)',offset:.5},{transform:'none'}],{duration:300,fill:'none'})});
    Tm(1350,()=>{kSnd('blast',0,1.3);kQuake(shk,17,1300,2.3,1,shk);glow();
      kBoom(E,T0[0],T0[1],T0[2]*.45);
      kBeam(E,()=>{const q=tgt();return[q[0],q[1]-q[2]*.15]},()=>TG,1500,H*.09,{end:()=>{kEmbers(E,120,0,1900);E.flash(T0[0],T0[1],.5,900)}})});
    /* brasas que suben de su tarjeta mientras brilla */
    Tm(1700,()=>E.d((x,t,dt)=>{if(t-t0>END-300)return false;const q=tgt();for(let n=Math.floor(dt*26+Math.random());n>0;n--)E.p({x:q[0]+kR(-.5,.5)*q[2],y:q[1]+kR(-.3,.5)*q[2],vx:kR(-20,20),vy:-kR(40,110),g:-20,life:kR(800,1500),s:kR(2,4),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ff9a30'});return true}))})}

  /* ===== PODER «GANAR SIN QUE LES ROBEN»: lluvia de brasas, destello y temblor corto ===== */
  function cl(o){return new Promise(res=>{const lite=!!o.lite,F=fxLay('pw-lava'),END=lite?1500:3000;setTimeout(()=>{fxDone(F);res()},END);
    const fl=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 35%,rgba(255,245,210,.85),rgba(255,160,60,.5) 35%,rgba(200,60,10,.15) 70%,rgba(120,20,0,0))');
    kA(fl,[{opacity:0},{opacity:1,offset:.08},{opacity:0,offset:.45},{opacity:0}],{duration:END});kSnd('ignite',0,lite?.6:.85);
    if(lite)return;const E=kFx(F),W=E.W,H=E.H;kSnd('crackle',150,2.4);E.flash(W/2,H*.35,.9,800);kQuake([F].concat(GM()),10,520,1.1,0,GM());
    const t0=kNow();let k=0;E.d((x,t)=>{const a=t-t0;if(a>2100)return false;const want=Math.round(300*a/2100);
      for(;k<want;k++){const big=k%5===0;E.p({x:kR(-.05,1.05)*W,y:kR(-40,-5),vx:kR(-50,50),vy:kR(220,420),g:kR(80,160),dr:.2,life:kR(1700,2500),s:big?kR(7,12):kR(3,5.5),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:big?.06:.04,col:'#ff9a30',lit:big?.8:0})}
      return true})})}

  /* ===== ENTRADA (ce_kaiju) — dic 2026, 3.ª idea del dueño (DEMO RÁPIDA): el BORDE REAL de la fila cambia de estilo, con
     su mismo tamaño y forma y SIN salirse: todo va dentro de una caja recortada exactamente a la fila (mismo lugar, mismas
     esquinas redondas). El borde se pone de roca oscura (de abajo al centro hacia los lados), le corren grietas de magma
     que se encienden y brillan solo hacia adentro, le salen 4 cristalitos metidos en las esquinas y suelta brasas cortitas
     desde la orilla. Al final se enfría y queda el borde de siempre. F = la capa de ENT (se congela con «Atemporal»). ===== */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),r=fxRect(el),z=ms/3600,NS='http://www.w3.org/2000/svg';
    let rad=12,bw=2,bc='';try{const cs=getComputedStyle(el);rad=parseFloat(cs.borderTopLeftRadius)||12;bw=parseFloat(cs.borderTopWidth)||0;bc=cs.borderTopColor}catch(e){}rad=Math.min(rad,r.height/2);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},shk=[o.room].filter(Boolean);   /* tiembla la sala; la caja sigue a la fila sola */
    try{o.reveal&&o.reveal()}catch(e){}
    /* el borde mismo de la fila (si tiene) se oscurece a roca mientras dura */
    if(bw>0&&bc)reg(kA(el,[{borderColor:bc},{borderColor:'#2a1510',offset:.12},{borderColor:'#2a1510',offset:.8},{borderColor:bc}],{duration:ms,fill:'none'}));
    if(lite){reg(kA(el,[{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0)'},{boxShadow:'inset 0 0 0 4px #3a2219,inset 0 0 12px 4px rgba(255,120,30,.75)',offset:.25},{boxShadow:'inset 0 0 0 4px #3a2219,inset 0 0 12px 4px rgba(255,120,30,.75)',offset:.75},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0)'}],{duration:ms,fill:'none'}));return}
    /* la caja recortada a la fila: nada se sale. Sigue a la fila en cada cuadro (su texto puede cambiar y hacerla más
       alta): si cambia de tamaño, el borde se vuelve a armar a su medida y sigue en el mismo momento de la animación */
    const box=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad}px;overflow:hidden;-webkit-mask-image:-webkit-radial-gradient(white,black)`);
    reg(kA(box,[{opacity:0},{opacity:1,offset:.03},{opacity:1,offset:.96},{opacity:0}],{duration:ms,easing:'linear'}));   /* (también es la que «Atemporal» pausa y revisa tatm) */
    let w=r.width,h=r.height,T=0,L=1,pt=null,AN=[];const t0e=kNow();
    function build(){AN.forEach(a=>{try{a.cancel()}catch(e){}});AN=[];box.innerHTML='';const reg=a=>{if(a){AN.push(a);try{if(window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}}return a};
      T=Math.max(bw+3,Math.min(9,h*.13));const sv=document.createElementNS(NS,'svg');sv.setAttribute('width',w);sv.setAttribute('height',h);sv.setAttribute('viewBox',`0 0 ${w} ${h}`);
      sv.style.cssText='position:absolute;left:0;top:0;overflow:hidden';box.appendChild(sv);
      const mk=(tag,at,par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);(par||sv).appendChild(e);return e};
      const fid='fxlb'+Math.random().toString(36).slice(2,7),df=mk('defs',{}),fl=mk('filter',{id:fid,x:'-20%',y:'-50%',width:'140%',height:'200%'},df);mk('feGaussianBlur',{stdDeviation:T*.45},fl);
      /* el contorno de la fila, empezando abajo al centro; normal positiva = hacia afuera */
      const q=rad,cp=`M${w/2} ${h} L${q} ${h} A${q} ${q} 0 0 1 0 ${h-q} L0 ${q} A${q} ${q} 0 0 1 ${q} 0 L${w-q} 0 A${q} ${q} 0 0 1 ${w} ${q} L${w} ${h-q} A${q} ${q} 0 0 1 ${w-q} ${h} Z`;
      const cpath=mk('path',{d:cp,fill:'none',stroke:'none'});L=cpath.getTotalLength();
      pt=(s,off)=>{s=((s%1)+1)%1;const a=cpath.getPointAtLength(s*L),b=cpath.getPointAtLength(((s+.002)%1)*L),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=dy/d,ny=-dx/d;return[a.x+nx*(off||0),a.y+ny*(off||0),nx,ny]};
      const P2=v=>v[0].toFixed(1)+','+v[1].toFixed(1),dd=s=>Math.min(s,1-s)*2;   /* dd: 0 abajo al centro, 1 arriba al centro */
      const fade=(e,d0,on)=>reg(kA(e,[{opacity:0},{opacity:0,offset:d0/ms},{opacity:on||1,offset:Math.min(.99,(d0+200*z)/ms)},{opacity:on||1,offset:.78},{opacity:0}],{duration:ms,fill:'forwards'}));
      /* magma que se ve entre las piedras (cama) */
      const bed=mk('path',{d:cp,fill:'none',stroke:'#c2410c','stroke-width':T*2});fade(bed,350*z,.85);
      /* las piedras: pedazos facetados que cubren la orilla hacia adentro (la orilla de afuera es la de la fila) */
      const N=Math.max(16,Math.round(L/(T*2.3)));
      for(let k=0;k<N;k++){const s0=k/N,s1=(k+.9)/N,sm=(s0+s1)/2,A=pt(s0,1),B=pt(s1,1),C=pt(s1,-T*kR(.8,1)),D=pt(sm,-T*kR(.95,1.2)),E2=pt(s0,-T*kR(.8,1));
        const d0=(40+dd(sm)*560)*z,g=mk('g',{});
        mk('polygon',{points:[A,B,C,D,E2].map(P2).join(' '),fill:k%3?'#3a241c':'#4a2f25',stroke:'#140806','stroke-width':1,'stroke-linejoin':'round'},g);
        mk('polyline',{points:[pt(s0+.15/N,-1.5),pt(s1-.15/N,-1.5)].map(P2).join(' '),fill:'none',stroke:'#6e4b3c','stroke-width':1.2,'stroke-linecap':'round'},g);
        fade(g,d0)}
      /* las grietas de magma: zigzag por la mitad del borde, de abajo al centro hacia arriba por los dos lados */
      const zig=(a,b)=>{let d='';const n=Math.round(N*1.6*Math.abs(b-a));for(let i=0;i<=n;i++){const v=pt(a+(b-a)*i/n,-T*.5+(i%2?1:-1)*T*.18*kR(.5,1));d+=(i?'L':'M')+v[0].toFixed(1)+' '+v[1].toFixed(1)}return d};
      const draw=(e,c0,c1)=>{reg(kA(e,[{strokeDashoffset:1},{strokeDashoffset:1,offset:.13},{strokeDashoffset:0,offset:.45},{strokeDashoffset:0}],{duration:ms,fill:'forwards',easing:'ease-in-out'}));
        reg(kA(e,[{stroke:c0,opacity:1},{stroke:c0,opacity:1,offset:.7},{stroke:c1,opacity:.7,offset:.86},{stroke:c1,opacity:0}],{duration:ms,fill:'forwards'}))};
      [[0,.5],[1,.5]].forEach(([a,b])=>{const d=zig(a,b),da={fill:'none','stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':'1 1','stroke-dashoffset':1};
        draw(mk('path',Object.assign({d,stroke:'#ff6a10','stroke-width':T*1.1,filter:`url(#${fid})`,opacity:.9},da)),'#ff6a10','#5a1206');   /* brillo, solo adentro (la caja lo recorta) */
        draw(mk('path',Object.assign({d,stroke:'#ff7a1a','stroke-width':T*.42},da)),'#ff7a1a','#6a1808');
        draw(mk('path',Object.assign({d,stroke:'#fff1b0','stroke-width':T*.16},da)),'#fff1b0','#7a2010')});
      /* 4 cristalitos de ámbar metidos en las esquinas (salen del borde hacia adentro, chiquitos) */
      [[0,0],[1,0],[1,1],[0,1]].forEach(([sx,sy],k)=>{const cx=sx?w-q*.42:q*.42,cy=sy?h-q*.42:q*.42,an=Math.atan2(sy?-1:1,sx?-1:1)*180/Math.PI+90,H2=Math.min(T*1.7,q*.9),W2=H2*.38;
        const cg=mk('g',{transform:`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${an.toFixed(1)})`}),inr=mk('g',{},cg);
        mk('polygon',{points:`0,${-H2} ${W2},${-H2*.5} ${W2*.8},${H2*.25} ${-W2*.8},${H2*.25} ${-W2},${-H2*.5}`,fill:'#ff8a1a',stroke:'#4a1204','stroke-width':1,'stroke-linejoin':'round'},inr);
        mk('polygon',{points:`0,${-H2} ${-W2},${-H2*.5} ${-W2*.8},${H2*.25} 0,${H2*.25}`,fill:'#ffd23f'},inr);
        mk('polygon',{points:`0,${-H2} ${-W2*.4},${-H2*.45} ${-W2*.3},${H2*.05} ${-W2},${-H2*.5}`,fill:'#fffbd0'},inr);
        const t0=(1000+k*160)*z;reg(kA(inr,[{transform:'scale(0)',opacity:0},{transform:'scale(0)',opacity:0,offset:t0/ms},{transform:'scale(1.15)',opacity:1,offset:Math.min(.98,(t0+180*z)/ms)},{transform:'scale(1)',opacity:1,offset:Math.min(.985,(t0+340*z)/ms)},{transform:'scale(1)',opacity:1,offset:.78},{transform:'scale(.5)',opacity:0}],{duration:ms,fill:'forwards'}))});
      const el1=kNow()-t0e;AN.forEach(a=>{try{a.currentTime=el1}catch(e){}})}
    build();
    /* brasas: salen de la grieta y suben poquito (cortitas: se quedan en la fila o apenas en la orilla) */
    const E=kFx(F);
    E.d((x,t,dt)=>{const a=(t-t0e)/z;if(a>ms/z)return false;
      const R=fxRect(el);if(R.width>0){box.style.left=R.left+'px';box.style.top=R.top+'px';if(Math.abs(R.width-w)>1.5||Math.abs(R.height-h)>1.5){w=R.width;h=R.height;box.style.width=w+'px';box.style.height=h+'px';build()}}
      if(dt>0&&a>900&&a<2800){
      for(let n=Math.floor(dt*(10+L*.012)+Math.random());n>0;n--){const v=pt(Math.random(),-T*kR(.3,.7)),top=v[1]<T*2.2;
        E.p({x:R.left+v[0],y:R.top+v[1],vx:kR(-8,8),vy:top?-kR(4,12):-kR(14,36),g:-6,life:top?kR(250,450):kR(450,800),s:kR(1.2,2.4),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ffa040'})}}
      return true});
    kQuake(shk,2,420*z);Tm(650*z,()=>kQuake(shk,2.5,380))}

  return{ce:'ce_kaiju',entMs:3600,st,mv,cl,ent}})();

/* las entradas con marco de cada paquete (ENT.X en tienda.js) */
Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
