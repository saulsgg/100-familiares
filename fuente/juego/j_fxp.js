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

  /* ===== ENTRADA (ce_kaiju): la tarjeta aparece en un marco de roca con grietas de magma que se encienden, cristales de
     ámbar y brasas; temblor ligero. Al final el marco se apaga y se desmorona, y el jugador queda en su lugar. F = la capa
     de ENT (con su reloj: se congela con «Atemporal»). ===== */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),r=fxRect(el),W=innerWidth,H=innerHeight,z=ms/3600,cx=r.left+r.width/2,cy=r.top+r.height/2;
    let rad=14;try{rad=parseFloat(getComputedStyle(el).borderRadius)||14}catch(e){}rad=Math.min(rad,r.height/2);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a};
    /* la sala se oscurece un poco alrededor (primera capa: su animación es la que se ve si se congela) */
    const veil=kP(F,`width:${W}px;height:${H}px;background:radial-gradient(${Math.round(r.width*.9)}px ${Math.round(r.height*1.9)}px at ${cx|0}px ${cy|0}px,rgba(60,14,4,.15),rgba(12,3,8,.55) 75%)`);
    kA(veil,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.78},{opacity:0}],{duration:ms,easing:'linear'});
    const show=()=>{try{o.reveal&&o.reveal()}catch(e){}reg(kA(el,[{opacity:0,transform:'scale(.9)',filter:'brightness(2.4) sepia(.7)'},{opacity:1,transform:'scale(1.04)',filter:'brightness(1.5) sepia(.35)',offset:.45},{opacity:1,transform:'none',filter:'none'}],{duration:650*z+150,fill:'none'}))};
    const shk=[o.room,F].filter(Boolean);
    if(lite){const m=Math.max(8,r.height*.18),b=kP(F,`left:${r.left-m}px;top:${r.top-m}px;width:${r.width+2*m}px;height:${r.height+2*m}px;border-radius:${rad+m}px;border:${m}px solid #4a2a20;box-shadow:0 0 18px 4px #ff7a1a,inset 0 0 12px #ff9a3a`);
      kA(b,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{opacity:0}],{duration:ms});Tm(ms*.3,show);kSnd('rock',0,.6);return}
    const E=kFx(F),t0=kNow(),m=Math.max(18,Math.min(38,r.height*.5)),R0={x:r.left,y:r.top,w:r.width,h:r.height,rad};
    /* punto del contorno (s de 0 a 1, empezando arriba a la izquierda) a la distancia off hacia afuera, con su normal */
    function pt(s,off){const rd=R0.rad+off,x0=R0.x-off,y0=R0.y-off,w=R0.w+2*off,h=R0.h+2*off,a=Math.max(0,w-2*rd),b=Math.max(0,h-2*rd),q=Math.PI*rd/2,L=2*a+2*b+4*q;let d=(((s%1)+1)%1)*L;
      const S=[[a,0],[q,1],[b,2],[q,3],[a,4],[q,5],[b,6],[q,7]];for(const[l,k]of S){if(d<=l||k===7){const u=l?Math.min(1,d/l):0,an=[0,-Math.PI/2+u*Math.PI/2,0,u*Math.PI/2,0,Math.PI/2+u*Math.PI/2,0,Math.PI+u*Math.PI/2][k];
          if(k===0)return[x0+rd+a*u,y0,0,-1];if(k===2)return[x0+w,y0+rd+b*u,1,0];if(k===4)return[x0+w-rd-a*u,y0+h,0,1];if(k===6)return[x0,y0+h-rd-b*u,-1,0];
          const c=[[0,0],[x0+w-rd,y0+rd],0,[x0+w-rd,y0+h-rd],0,[x0+rd,y0+h-rd],0,[x0+rd,y0+rd]][k];return[c[0]+Math.cos(an)*rd,c[1]+Math.sin(an)*rd,Math.cos(an),Math.sin(an)]}d-=l}}
    const per=2*(r.width+r.height),a2=Math.max(0,r.width-2*rad),b2=Math.max(0,r.height-2*rad),
      sb=(a2*1.5+b2+Math.PI*rad*2)/(a2*2+b2*2+Math.PI*rad*2),dist=s=>{const d=Math.abs((((s-sb)%1)+1)%1);return Math.min(d,1-d)};   /* sb = abajo a la mitad */
    /* las piedras: pedazos facetados (pocas puntas, orilla de afuera irregular), separados por rendijas donde brilla el magma */
    const K=Math.max(12,Math.round(per/(m*1.9))),CH=[];
    for(let i=0;i<K;i++){const a=(i+kR(-.18,.18))/K,b=(i+1+kR(-.18,.18))/K,n=3+(Math.random()<.5?1:0),O=[],I=[];
      for(let j=0;j<=n;j++){const s=a+(b-a)*j/n,ed=j===0||j===n;O.push(pt(s,m*(ed?kR(.62,.8):kR(.82,1.12))));I.push(pt(s,kR(-2.5,0)))}
      let mx=0,my=0;O.concat(I).forEach(p=>{mx+=p[0];my+=p[1]});mx/=O.length+I.length;my/=O.length+I.length;
      const sh=.86,S=p=>[mx+(p[0]-mx)*sh,my+(p[1]-my)*sh],fa=Math.floor(kR(1,n)),c=['#4a3028','#3c261f','#533830','#35211b'][i%4];
      CH.push({O:O.map(S),I:I.map(S),c,mx,my,d:dist((a+b)/2),fa,dir:i%2?1:-1})}
    /* grieta de magma en zigzag por en medio de las piedras, con ramitas hacia afuera */
    const NC=Math.max(40,Math.round(per/9)),CR=[];for(let i=0;i<=NC;i++){const s=i/NC;CR.push([s,pt(s,m*kR(.32,.58))])}
    const BR=[];CH.forEach((c,i)=>{if(i%2)return;const s=(i+.5)/K,p0=pt(s,m*.45),p1=pt(s+kR(-.008,.008),m*kR(.85,1.05)),p2=pt(s+kR(-.01,.01),m*.15);BR.push({s,P:[p0,[(p0[0]+p1[0])/2+kR(-3,3),(p0[1]+p1[1])/2+kR(-3,3)],p1]});BR.push({s,P:[p0,p2]})});
    /* cristales de ámbar (3 tonos) en la orilla de afuera */
    const NY=Math.max(5,Math.min(10,Math.round(per/130))),CY=[];for(let i=0;i<NY;i++){const s=(i+.5)/NY+kR(-.03,.03),p=pt(s,m*.85),an=Math.atan2(p[3],p[2]),sh=[];
      for(let k=0;k<3;k++)sh.push({a:an+(k?kR(.25,.55)*(k===1?1:-1):kR(-.12,.12)),l:m*(k?kR(.7,.95):kR(1.15,1.45)),w:m*(k?kR(.2,.27):kR(.27,.34))});CY.push({s,x:p[0],y:p[1],sh,d:dist(s),on:0})}
    CY.sort((A,B)=>A.d-B.d);
    const tShow=1250*z,tOut=ms*.8,lightT=s=>(180+dist(s)*2*950)*z;
    const path=(x,P,close)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));if(close)x.closePath()};
    E.lc=[cx,cy];
    E.d((x,t,dt)=>{const a=t-t0;if(a>ms)return false;const fo=1-kC((a-tOut)/(ms-tOut),0,1),dn=1-fo;x.globalAlpha=1;x.lineJoin='round';x.lineCap='round';
      const mg=kC((a-180*z)/(700*z),0,1)*fo,pu=.85+.15*Math.sin(a*.012);
      /* las piedras: salen de abajo hacia arriba por el contorno (crecen desde la tarjeta) y al final se caen */
      CH.forEach((c,i)=>{const ap=kC((a-c.d*2*650*z)/(240*z),0,1);if(ap<=0)return;const ez=1+2.4*Math.pow(ap-1,3)+1.4*Math.pow(ap-1,2),k=.35+.65*ez,dy=dn*dn*(50+30*(i%3)),rot=dn*dn*.25*c.dir;
        const T=p=>{const X=(p[0]-c.mx)*k,Y=(p[1]-c.my)*k,cs=Math.cos(rot),sn=Math.sin(rot);return[c.mx+X*cs-Y*sn,c.my+X*sn+Y*cs+dy]},O=c.O.map(T),I=c.I.map(T),P=O.concat(I.slice().reverse());
        x.globalCompositeOperation='source-over';x.globalAlpha=Math.min(1,ap*2)*fo;
        /* sombra abajo, cuerpo, cara de arriba más clara y la orilla de afuera iluminada por el magma */
        x.fillStyle='rgba(8,2,2,.55)';path(x,P.map(p=>[p[0]+2,p[1]+3]),1);x.fill();
        x.fillStyle=c.c;path(x,P,1);x.fill();
        const f=c.fa,Q=[O[f-1]||O[0],O[f],O[f+1]||O[O.length-1],I[Math.min(I.length-1,f)]];x.fillStyle='rgba(120,88,72,.38)';path(x,Q,1);x.fill();
        x.strokeStyle='rgba(20,8,6,.9)';x.lineWidth=1.6;path(x,P,1);x.stroke();
        x.strokeStyle=`rgba(255,${150+60*mg|0},80,${(.25+.5*mg*pu).toFixed(2)})`;x.lineWidth=1.4;path(x,O);x.stroke()});
      /* la grieta de magma: se enciende desde abajo hacia los dos lados y late; luego se enfría (rojo oscuro) */
      const cool=kC((a-tOut*.92)/(ms*.25),0,1);
      [[6,`rgba(255,${100-60*cool|0},20,${(.38*(1-cool)).toFixed(2)})`,'lighter'],[2.4,cool<.5?'#ffa63a':'#c8400e','source-over'],[1,'#fff6d0','lighter']].forEach((Z,zi)=>{if(zi===2&&cool>.6)return;
        x.globalCompositeOperation=Z[2];x.strokeStyle=Z[1];x.lineWidth=Z[0]*(m/24);x.beginPath();let on=false;
        CR.forEach(([s,p])=>{const lv=kC((a-lightT(s))/(200*z),0,1)*fo*pu;if(lv>.05){x.globalAlpha=Math.min(1,lv);if(on)x.lineTo(p[0],p[1]);else{x.moveTo(p[0],p[1]);on=true}}else if(on){x.stroke();x.beginPath();on=false}});if(on)x.stroke();
        BR.forEach(b=>{const lv=kC((a-lightT(b.s)-120*z)/(220*z),0,1)*fo*pu;if(lv<=.05)return;x.globalAlpha=Math.min(1,lv);path(x,b.P);x.stroke()})});
      /* cristales: se prenden uno por uno (con su campanita) y brillan; al final se apagan */
      CY.forEach((c,i)=>{const ti=(900+i*110)*z;if(!c.on&&a>=ti){c.on=1;kSnd('ting',0,i);for(let k=0;k<12;k++)spark(E,c.x,c.y,260);E.p({x:c.x,y:c.y,life:420,s:m*.5,s1:m*1.9,a:.9,spr:'glow'})}
        const L=(c.on?Math.min(1,(a-ti)/(200*z)):0)*fo*(.82+.18*Math.sin(a*.02+i)),ap=kC((a-c.d*2*650*z-150*z)/(240*z),0,1)*fo;if(ap<=0)return;
        if(L>0){x.globalCompositeOperation='lighter';x.globalAlpha=L*.85;const gi=kSpr('glow'),rr=m*1.6;x.drawImage(gi,c.x-rr,c.y-rr,rr*2,rr*2)}
        c.sh.forEach(q=>{const ca=Math.cos(q.a),sa=Math.sin(q.a),l=q.l*(.4+.6*ap),tip=[c.x+ca*l,c.y+sa*l],m0=[c.x+ca*l*.62,c.y+sa*l*.62],Lf=[m0[0]-sa*q.w,m0[1]+ca*q.w],Rt=[m0[0]+sa*q.w,m0[1]-ca*q.w],b0=[c.x-sa*q.w*.7,c.y+ca*q.w*.7],b1=[c.x+sa*q.w*.7,c.y-ca*q.w*.7];
          x.globalCompositeOperation='source-over';x.globalAlpha=ap;const on=L>.05;
          x.fillStyle=on?'#c75a0a':'#5a3416';path(x,[b0,Lf,tip,[c.x,c.y]],1);x.fill();
          x.fillStyle=on?'#ffb12a':'#7a4a1e';path(x,[b1,Rt,tip,[c.x,c.y]],1);x.fill();
          if(on){x.globalAlpha=ap*L;x.fillStyle='#fff3c2';path(x,[[c.x,c.y],tip,[(Rt[0]+m0[0])/2,(Rt[1]+m0[1])/2]],1);x.fill()}
          x.globalAlpha=ap;x.strokeStyle=on?'#6a2c04':'#22120a';x.lineWidth=1.5;path(x,[b0,Lf,tip,Rt,b1]);x.stroke()})});
      /* brasas que salen de las grietas */
      if(dt>0&&mg>.3&&a<tOut){for(let n=Math.floor(dt*(40+per*.025)+Math.random());n>0;n--){const s=Math.random();if(a<lightT(s))continue;const p=pt(s,m*kR(.25,.7));
        E.p({x:p[0],y:p[1],vx:p[2]*kR(10,45)+kR(-15,15),vy:p[3]*kR(10,45)-kR(40,120),g:-25,life:kR(800,1600),s:kR(1.8,3.6),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ff9a30'})}}
      /* polvo y piedritas al desmoronarse */
      if(dt>0&&dn>0&&dn<.8)for(let n=Math.floor(dt*40+Math.random());n>0;n--){const p=pt(Math.random(),m*kR(.2,.9));E.p({x:p[0],y:p[1],vx:kR(-25,25),vy:kR(20,80),g:420,life:kR(500,900),s:kR(1.5,3.2),a:.85,spr:'speck',op:'source-over'})}
      E.bl=Math.max(E.bl,.22*mg);return true});
    /* temblor ligero y sonidos: las piedras salen, crujen, se prende el magma */
    kSnd('rock',0,.9);kQuake(shk,4,700*z);Tm(330*z,()=>kSnd('rock',0,.45));Tm(560*z,()=>kSnd('crackle',0,2.2*z));
    Tm(tShow,()=>{show();kSnd('ignite',0,.55);E.flash(cx,cy,.6,600);kQuake(shk,6,420);for(let k=0;k<30;k++)spark(E,kR(r.left,r.right),kR(r.top,r.bottom),360)});
    Tm(tOut,()=>kSnd('rock',0,.5))}

  return{ce:'ce_kaiju',entMs:3600,st,mv,cl,ent}})();

/* las entradas con marco de cada paquete (ENT.X en tienda.js) */
Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
