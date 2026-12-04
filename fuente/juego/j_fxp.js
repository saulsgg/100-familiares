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
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1700});kSnd('ignite',0,.7);fxHoldCinta(0,'fx-fire fx-lava');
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
    let chip=null,lp=null,landed=0;fxHoldFly(1350,el=>{chip=el;if(el)el.classList.add('fx-fire');kSnd('whoosh',0,.8)});fxHoldCinta(3600,'fx-fire fx-lava');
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

  /* ===== ENTRADA (ce_kaiju) — dic 2026, 4.ª idea del dueño: el BORDE NORMAL de la fila (el que tienen todos) se
     transforma en el marco de roca: se calienta, se pone al rojo y se vuelve roca con grietas de magma y cristalitos en
     las esquinas; luego se enfría y vuelve a ser el borde de siempre. Para que sea parte de la fila y no algo pegado
     encima, la capa va DENTRO de la fila y DEBAJO de su contenido (.fx-lvb, z-index -1 con isolation en la fila; domMorph
     no la toca porque lleva data-fxk), con su mismo tamaño, forma y esquinas, y la sigue sola si la fila cambia.
     F = la capa de ENT (las brasas y su reloj: se congela con «Atemporal»). ===== */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),z=ms/3600,NS='http://www.w3.org/2000/svg',t0e=kNow();
    let rad=12,bw=0;try{const cs=getComputedStyle(el);rad=parseFloat(cs.borderTopLeftRadius)||12;bw=parseFloat(cs.borderTopWidth)||0}catch(e){}
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},shk=[o.room].filter(Boolean);
    try{o.reveal&&o.reveal()}catch(e){}
    /* la capa dentro de la fila */
    const lb=document.createElement('i');lb.className='fx-lvb';lb.setAttribute('data-fxk','');lb.setAttribute('aria-hidden','true');if(bw)lb.style.cssText=`left:${-bw}px;top:${-bw}px;right:${-bw}px;bottom:${-bw}px`;
    el.setAttribute('data-fxlv','');el.insertBefore(lb,el.firstChild);
    let done=false;const clean=()=>{if(done)return;done=true;lb.remove();el.removeAttribute('data-fxlv')};
    const chk=setInterval(()=>{if(!F.isConnected||!el.isConnected){clean();clearInterval(chk)}},250);Tm(ms-20,()=>{clean();clearInterval(chk)});
    /* el reloj de la entrada (lo que pausa «Atemporal» y revisa tatm) */
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    /* el resplandor de adentro: la fila se calienta (debajo del contenido) */
    reg(kA(lb,[{boxShadow:'inset 0 0 0 0 rgba(255,60,10,0)'},{boxShadow:'inset 0 0 0 2px rgba(150,30,8,.9),inset 0 0 10px rgba(255,60,10,.35)',offset:.08},{boxShadow:'inset 0 0 0 3px rgba(255,110,30,1),inset 0 0 22px rgba(255,90,20,.6)',offset:.2},
      {boxShadow:'inset 0 0 0 2px rgba(120,30,10,.8),inset 0 0 16px rgba(255,90,20,.35)',offset:.36},{boxShadow:'inset 0 0 0 2px rgba(120,30,10,.8),inset 0 0 16px rgba(255,90,20,.35)',offset:.8},{boxShadow:'inset 0 0 0 0 rgba(255,60,10,0)'}],{duration:ms,fill:'forwards',easing:'linear'}));
    if(lite){reg(kA(lb,[{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0)'},{boxShadow:'inset 0 0 0 4px #3a2219,inset 0 0 12px 4px rgba(255,120,30,.75)',offset:.25},{boxShadow:'inset 0 0 0 4px #3a2219,inset 0 0 12px 4px rgba(255,120,30,.75)',offset:.75},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0)'}],{duration:ms,fill:'forwards'}));return}
    let w=0,h=0,T=8,L=1,pt=null,AN=[];
    function build(){AN.forEach(a=>{try{a.cancel()}catch(e){}});AN=[];[].slice.call(lb.querySelectorAll('svg')).forEach(x=>x.remove());w=lb.clientWidth;h=lb.clientHeight;if(!w||!h)return;
      const ra=a=>{if(a){AN.push(a);reg(a)}return a},q=Math.min(rad+bw,h/2);T=Math.max(6,Math.min(12,h*.19));
      const sv=document.createElementNS(NS,'svg');sv.setAttribute('width',w);sv.setAttribute('height',h);sv.setAttribute('viewBox',`0 0 ${w} ${h}`);lb.appendChild(sv);
      const mk=(tag,at,par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);(par||sv).appendChild(e);return e};
      const fid='fxlb'+Math.random().toString(36).slice(2,7),fl=mk('filter',{id:fid,x:'-30%',y:'-60%',width:'160%',height:'220%'},mk('defs',{}));mk('feGaussianBlur',{stdDeviation:T*.4},fl);
      /* el contorno de la fila, empezando abajo al centro (normal positiva = hacia afuera) */
      const cp=`M${w/2} ${h} L${q} ${h} A${q} ${q} 0 0 1 0 ${h-q} L0 ${q} A${q} ${q} 0 0 1 ${q} 0 L${w-q} 0 A${q} ${q} 0 0 1 ${w} ${q} L${w} ${h-q} A${q} ${q} 0 0 1 ${w-q} ${h} Z`;
      const cpath=mk('path',{d:cp,fill:'none',stroke:'none'});L=cpath.getTotalLength();
      pt=(s,off)=>{s=((s%1)+1)%1;const a=cpath.getPointAtLength(s*L),b=cpath.getPointAtLength(((s+.002)%1)*L),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=dy/d,ny=-dx/d;return[a.x+nx*(off||0),a.y+ny*(off||0),nx,ny]};
      const P2=v=>v[0].toFixed(1)+','+v[1].toFixed(1),dd=s=>Math.min(s,1-s)*2,M=x=>Math.max(0,Math.min(.999,x/ms));
      /* 1) el borde se calienta: una franja en la orilla que pasa de rojo oscuro a naranja (luego es el magma de las rendijas) */
      const bed=mk('path',{d:cp,fill:'none',stroke:'#7a1a08','stroke-width':0});
      const px=v=>v.toFixed(1)+'px';
      ra(kA(bed,[{stroke:'#5a1206',strokeWidth:'0px',opacity:0},{stroke:'#a52a0c',strokeWidth:px(T*.9),opacity:1,offset:M(260*z)},{stroke:'#ff7a1a',strokeWidth:px(T*2.2),opacity:1,offset:M(700*z)},
        {stroke:'#e2540f',strokeWidth:px(T*2.1),opacity:1,offset:M(1300*z)},{stroke:'#c2410c',strokeWidth:px(T*2.1),opacity:.95,offset:.78},{stroke:'#6a1606',strokeWidth:px(T*1.4),opacity:0}],{duration:ms,fill:'forwards',easing:'linear'}));
      /* 2) se vuelve roca: piedras facetadas (la orilla de afuera es la de la fila) que se enfrían de naranja a roca, de abajo
         al centro hacia arriba por los dos lados; entre ellas queda una rendija con magma */
      const N=Math.max(14,Math.round(L/(T*2.6)));
      for(let k=0;k<N;k++){const s0=(k+.07)/N,s1=(k+.93)/N,sm=(s0+s1)/2,A=pt(s0,1),B=pt(s1,1),C=pt(s1-.08/N,-T*kR(.72,.9)),D=pt(sm+kR(-.15,.15)/N,-T*kR(.95,1.18)),E2=pt(s0+.08/N,-T*kR(.72,.9));
        const d0=(560+dd(sm)*480)*z,g=mk('g',{opacity:0}),c=['#3e2a22','#4a3027','#36231c','#523629'][k%4];
        const pf=mk('polygon',{points:[A,B,C,D,E2].map(P2).join(' '),fill:c,stroke:'#170906','stroke-width':1.1,'stroke-linejoin':'round'},g);
        mk('polyline',{points:[pt(s0+.12/N,-1.2),pt(s1-.12/N,-1.2)].map(P2).join(' '),fill:'none',stroke:'#7a5444','stroke-width':1.3,'stroke-linecap':'round',opacity:.8},g);   /* filo de luz */
        mk('polyline',{points:[E2,D,C].map(P2).join(' '),fill:'none',stroke:'#1f0c08','stroke-width':1.6,'stroke-linejoin':'round',opacity:.7},g);   /* sombra de adentro */
        ra(kA(g,[{opacity:0},{opacity:0,offset:M(d0)},{opacity:1,offset:M(d0+150*z)},{opacity:1,offset:M(2850*z+dd(sm)*200*z)},{opacity:0,offset:M(3350*z+dd(sm)*200*z)},{opacity:0}],{duration:ms,fill:'forwards',easing:'linear'}));
        ra(kA(pf,[{fill:'#ffb040'},{fill:'#ffb040',offset:M(d0)},{fill:'#d9480f',offset:M(d0+170*z)},{fill:'#7a2410',offset:M(d0+380*z)},{fill:c,offset:M(d0+700*z)},{fill:c}],{duration:ms,fill:'forwards',easing:'linear'}))}
      /* 3) grietas de magma por en medio de las piedras, que se encienden de abajo hacia arriba (con brillo solo hacia adentro) */
      const zig=(a,b)=>{let d='';const n=Math.round(N*1.7*Math.abs(b-a));for(let i=0;i<=n;i++){const v=pt(a+(b-a)*i/n,-T*.5+(i%2?1:-1)*T*.2*kR(.5,1));d+=(i?'L':'M')+v[0].toFixed(1)+' '+v[1].toFixed(1)}return d};
      const draw=(e,c0,c1)=>{ra(kA(e,[{strokeDashoffset:1},{strokeDashoffset:1,offset:M(1150*z)},{strokeDashoffset:0,offset:M(1950*z)},{strokeDashoffset:0}],{duration:ms,fill:'forwards',easing:'ease-in-out'}));
        ra(kA(e,[{stroke:c0,opacity:1},{stroke:c0,opacity:1,offset:M(2650*z)},{stroke:c1,opacity:.6,offset:M(3100*z)},{stroke:c1,opacity:0,offset:M(3400*z)},{stroke:c1,opacity:0}],{duration:ms,fill:'forwards',easing:'linear'}))};
      [[0,.5],[1,.5]].forEach(([a,b])=>{const d=zig(a,b),da={fill:'none','stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':'1 1','stroke-dashoffset':1};
        draw(mk('path',Object.assign({d,stroke:'#ff6a10','stroke-width':T*.95,filter:`url(#${fid})`,opacity:.9},da)),'#ff6a10','#5a1206');
        draw(mk('path',Object.assign({d,stroke:'#ff8a1a','stroke-width':T*.36},da)),'#ff8a1a','#6a1808');
        draw(mk('path',Object.assign({d,stroke:'#fff1b0','stroke-width':T*.13},da)),'#fff1b0','#7a2010')});
      /* 4) cristalitos de ámbar en las 4 esquinas (metidos en la roca, apuntando hacia adentro) que se prenden uno por uno */
      const o2=q*(1-Math.SQRT1_2)+T*.15;
      [[0,1],[0,0],[1,0],[1,1]].forEach(([sx,sy],k)=>{const cx=sx?w-o2:o2,cy=sy?h-o2:o2,an=Math.atan2(sy?-1:1,sx?-1:1)*180/Math.PI+90,H2=Math.min(T*1.55,h*.3),W2=H2*.4;
        const cg=mk('g',{transform:`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${an.toFixed(1)})`}),gl=mk('circle',{cx:0,cy:-H2*.35,r:H2*.9,fill:'#ffb040',filter:`url(#${fid})`,opacity:0},cg),inr=mk('g',{},cg);
        mk('polygon',{points:`0,${-H2} ${W2},${-H2*.5} ${W2*.8},${H2*.3} ${-W2*.8},${H2*.3} ${-W2},${-H2*.5}`,fill:'#ff8a1a',stroke:'#4a1204','stroke-width':1.1,'stroke-linejoin':'round'},inr);
        mk('polygon',{points:`0,${-H2} ${-W2},${-H2*.5} ${-W2*.8},${H2*.3} 0,${H2*.3}`,fill:'#ffd23f'},inr);
        mk('polygon',{points:`0,${-H2} ${-W2*.4},${-H2*.45} ${-W2*.3},${H2*.05} ${-W2},${-H2*.5}`,fill:'#fffbd0'},inr);
        const t0=(1350+k*170)*z;
        ra(kA(inr,[{transform:'scale(0)',opacity:0},{transform:'scale(0)',opacity:0,offset:M(t0)},{transform:'scale(1.2)',opacity:1,offset:M(t0+170*z)},{transform:'scale(1)',opacity:1,offset:M(t0+330*z)},
          {transform:'scale(1)',opacity:1,offset:M(2800*z)},{transform:'scale(.4)',opacity:0,offset:M(3250*z)},{transform:'scale(0)',opacity:0}],{duration:ms,fill:'forwards'}));
        const g1=t0+100*z,g2=t0+260*z,g3=t0+600*z,g4=Math.max(g3+60*z,2750*z),g5=Math.max(g4+60*z,3200*z);
        ra(kA(gl,[{opacity:0},{opacity:0,offset:M(g1)},{opacity:.85,offset:M(g2)},{opacity:.4,offset:M(g3)},{opacity:.6,offset:M(g4)},{opacity:0,offset:M(g5)},{opacity:0}],{duration:ms,fill:'forwards',easing:'linear'}))});
      const el1=kNow()-t0e;AN.forEach(a=>{try{a.currentTime=el1}catch(e){}})}
    build();
    /* brasas cortitas que salen de las grietas (se quedan en la fila o apenas en la orilla); si la fila cambia de tamaño,
       el marco se vuelve a armar a su medida en el mismo momento */
    const E=kFx(F);
    E.d((x,t,dt)=>{const a=(t-t0e)/z;if(a>ms/z||done)return false;
      if(lb.clientWidth&&(Math.abs(lb.clientWidth-w)>1.5||Math.abs(lb.clientHeight-h)>1.5))build();
      if(dt>0&&pt&&a>1300&&a<2800){const R=fxRect(lb);
        for(let n=Math.floor(dt*(8+L*.01)+Math.random());n>0;n--){const v=pt(Math.random(),-T*kR(.35,.65)),top=v[1]<T*2;
          E.p({x:R.left+v[0],y:R.top+v[1],vx:kR(-8,8),vy:top?-kR(3,10):-kR(12,30),g:-5,life:top?kR(220,420):kR(420,750),s:kR(1.1,2.2),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ffa040'})}}
      return true});
    kQuake(shk,1.5,380*z);Tm(620*z,()=>kQuake(shk,2,320))}

  return{ce:'ce_kaiju',entMs:3600,st,mv,cl,ent}})();

/* las entradas con marco de cada paquete (ENT.X en tienda.js) */
Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
