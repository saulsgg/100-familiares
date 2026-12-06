/* ===================== PAQUETES DE EFECTOS POR SET (dic 2026) =====================
   Cada set de temporada define aquí, EN UN SOLO LUGAR, sus efectos: FXP[fx] (fx = el de su set en TPSETS, tienda.js) con
   - sus poderes, uno por momento (ver PWM en tienda.js y j_pow.js): st robo grande, mv MVP, cl ganar sin que les roben,
     pf tablero perfecto, rm remontada, br rompe ruletas, pn por una nariz. Cada uno recibe o = {p, t, lite, id, …} y regresa una promesa (cuando termina).
   - su entrada con marco temático (ent) para la entrada «ce_…» que diga ce (ENT.X en tienda.js; dura entMs).
   Todos usan el motor de j_fx.js. Un set nuevo (hielo, rayo…) solo agrega su objeto: FXP.hielo={ce:'ce_x',ent(…){…},st(o){…}}.
   Reglas del dueño: nada de modelos en pantalla (el kaiju solo en su icono); todo le pasa de verdad al tablero y a las
   tarjetas; teles viejas y modo ligero: versión simple. */

/* ===================== LAVA (set «Kaiju volcán», 1.er lugar de noviembre 2026): fuego y lava ===================== */
/* sus sonidos (dic 2026, los escogió el dueño entre 2 opciones de cada uno; todos CC0, autores en sounds/LEEME_sonidos.txt):
   carga (sube 1.6 s), rugido, aliento (llamarada), pisotón (golpe grave) y explosión de fuego */
['carga','rugido','aliento','pisoton','explosion'].forEach(n=>{FXSND['lava:'+n]='sounds/lava_'+n+'.mp3'});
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
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1700});kSnd('lava:explosion',0,.8);fxHoldCinta(0,'fx-fire fx-lava');
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.25},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.6},{filter:'none'}],{duration:1700,fill:'none'}));
      setTimeout(()=>{fxDone(F);res()},1800);return}
    const F=fxLay('pw-lava'),E=kFx(F),END=4500,t0=kNow(),br=fxRect(bd),bc=[br.left+br.width/2,br.top+br.height/2],sid=(Date.now()%1e6).toString(36);
    kSnd('lava:explosion',0,1.1);kSnd('lava:aliento',300,.75);
    E.flash(bc[0],bc[1],.95,700);setTimeout(()=>{if(F.isConnected)kQuake([F].concat(GM()),14,1050,1.7,.85,GM())},220);
    /* cada ficha: su filtro (derretir + al rojo + brillo) y sus grietas */
    const T=tiles.map((el,i)=>{const w=el.offsetWidth,h=el.offsetHeight,K=2.1,M=meltMap(w,h,K),f=meltFilt('fxm'+sid+i,w,h,M,K),ov=cracks(w,h);el.appendChild(ov);el.style.filter=`url(#fxm${sid}${i})`;el.style.zIndex='6';
      return{el,w,h,f,M,ov,dp:f.querySelector('feDisplacementMap'),ca:f.querySelector('[result=a]'),cb:f.querySelector('[result=b]'),co:f.querySelector('feComposite:not([result])'),P:[...ov.querySelectorAll('path')],dt:kR(0,140)}});
    const undo=fxUndo(()=>T.forEach(z=>{z.el.style.filter='';z.el.style.zIndex='';z.ov.remove();z.f.remove()}));
    /* los puntos: esperan a que la ficha ya esté ardiendo y vuelan con estela de fuego */
    let chip=null,lp=null,landed=0;fxHoldFly(1350,el=>{chip=el;if(el)el.classList.add('fx-fire')});fxHoldCinta(3600,'fx-fire fx-lava');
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
        else if(!landed){landed=1;const r=fxRect(sc||tm),cx=r.left+r.width/2,cy=r.top+r.height/2;E.flash(cx,cy,.7,600);kSnd('lava:pisoton',0,.9);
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
    if(lite){heat(700);kSnd('lava:rugido',0,1);setTimeout(()=>{if(!F.isConnected)return;glow();kSnd('lava:explosion',0,.8);const r=T0[2]*1.6,f=kP(F,`left:${T0[0]-r}px;top:${T0[1]-r}px;width:${r*2}px;height:${r*2}px;border-radius:50%;background:radial-gradient(circle,rgba(255,224,138,.9),rgba(255,120,30,.55) 40%,rgba(255,80,0,0) 70%)`);
      kA(f,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.25)'}],{duration:900})},650);return}
    const E=kFx(F),t0=kNow(),vg=kP(F,`width:${W}px;height:${H}px;background:radial-gradient(circle at ${T0[0]|0}px ${T0[1]|0}px,rgba(8,2,10,0) ${T0[2]*.75|0}px,rgba(8,2,10,.45) ${T0[2]*1.6|0}px,rgba(8,2,10,.66) ${W*.55|0}px)`);F.insertBefore(vg,F.firstChild);
    kA(vg,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.62},{opacity:0}],{duration:END});
    /* carga: su icono se calienta, brillo que crece en él y partículas que se le juntan */
    kSnd('lava:carga',0,1.1);heat(1350);
    E.d((x,t,dt)=>{const u=(t-t0)/1350;if(u>=1)return false;const q=tgt(),r=q[2]*(.5+.9*u*u)*(1+.08*Math.sin(t*.05)),gi=kSpr('glow');x.globalCompositeOperation='lighter';x.globalAlpha=.45+.5*u;x.drawImage(gi,q[0]-r,q[1]-r,r*2,r*2);x.globalAlpha=.3*u;x.drawImage(gi,q[0]-r*2.2,q[1]-r*2.2,r*4.4,r*4.4);
      E.bl=Math.max(E.bl,.3*u);E.lc=[q[0],q[1]];
      for(let n=Math.floor(dt*(40+200*u*u)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),rr=q[2]*kR(1.2,3),x0=q[0]+Math.cos(a)*rr,y0=q[1]+Math.sin(a)*rr;
        E.p({x0,y0,x:x0,y:y0,hm:()=>{const z=tgt();return[z[0],z[1]]},sw:kR(-.4,.4)*rr,life:kR(420,720),s:kR(2.5,5.5),a:1,fi:.2,fo:.3,tr:.04,col:'#ffe2a0',spr:'spark'})}return true});
    const Tm=(ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);
    Tm(1050,()=>{kSnd('lava:rugido',0,1.1);kQuake(shk,5,520);kA(pl,[{transform:'none'},{transform:'translateY(6px) scale(1.04,.96)',offset:.5},{transform:'none'}],{duration:300,fill:'none'})});
    Tm(1350,()=>{kSnd('lava:aliento',0,1.3);kQuake(shk,17,1300,2.3,1,shk);glow();
      kBoom(E,T0[0],T0[1],T0[2]*.45,'lava:explosion');
      kBeam(E,()=>{const q=tgt();return[q[0],q[1]-q[2]*.15]},()=>TG,1500,H*.09,{end:()=>{kEmbers(E,120,0,1900);E.flash(T0[0],T0[1],.5,900)}})});
    /* brasas que suben de su tarjeta mientras brilla */
    Tm(1700,()=>E.d((x,t,dt)=>{if(t-t0>END-300)return false;const q=tgt();for(let n=Math.floor(dt*26+Math.random());n>0;n--)E.p({x:q[0]+kR(-.5,.5)*q[2],y:q[1]+kR(-.3,.5)*q[2],vx:kR(-20,20),vy:-kR(40,110),g:-20,life:kR(800,1500),s:kR(2,4),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ff9a30'});return true}))})}

  /* ===== PODER «GANAR SIN QUE LES ROBEN»: lluvia de brasas, destello y temblor corto ===== */
  function cl(o){return new Promise(res=>{const lite=!!o.lite,F=fxLay('pw-lava'),END=lite?1500:3000;setTimeout(()=>{fxDone(F);res()},END);
    const fl=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 35%,rgba(255,245,210,.85),rgba(255,160,60,.5) 35%,rgba(200,60,10,.15) 70%,rgba(120,20,0,0))');
    kA(fl,[{opacity:0},{opacity:1,offset:.08},{opacity:0,offset:.45},{opacity:0}],{duration:END});kSnd('lava:pisoton',0,lite?.8:1.1);
    if(lite)return;const E=kFx(F),W=E.W,H=E.H;kSnd('lava:explosion',80,.55);E.flash(W/2,H*.35,.9,800);kQuake([F].concat(GM()),10,520,1.1,0,GM());
    const t0=kNow();let k=0;E.d((x,t)=>{const a=t-t0;if(a>2100)return false;const want=Math.round(300*a/2100);
      for(;k<want;k++){const big=k%5===0;E.p({x:kR(-.05,1.05)*W,y:kR(-40,-5),vx:kR(-50,50),vy:kR(220,420),g:kR(80,160),dr:.2,life:kR(1700,2500),s:big?kR(7,12):kR(3,5.5),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:big?.06:.04,col:'#ff9a30',lit:big?.8:0})}
      return true})})}

  /* ===== ENTRADA (ce_kaiju) — dic 2026, 4.ª idea del dueño: el BORDE NORMAL de la fila (el que tienen todos) se
     transforma en lava: se calienta, da un destello y corre como lava viva (opción A, sin cristales); luego se enfría y
     vuelve a ser el borde de siempre. Para que sea parte de la fila y no algo pegado
     encima, la capa va DENTRO de la fila y DEBAJO de su contenido (.fx-lvb, z-index -1 con isolation en la fila; domMorph
     no la toca porque lleva data-fxk), con su mismo tamaño, forma y esquinas, y la sigue sola si la fila cambia.
     F = la capa de ENT (las brasas y su reloj: se congela con «Atemporal»). ===== */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),z=ms/3600,t0e=kNow();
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
    /* el pisotón suena cuando el borde da su destello y se vuelve lava (también en ligero) */
    Tm(780*z,()=>kSnd('lava:pisoton',0,.85));
    /* el resplandor de adentro: la fila se calienta (debajo del contenido) */
    reg(kA(lb,[{boxShadow:'inset 0 0 0 0 rgba(255,60,10,0)'},{boxShadow:'inset 0 0 0 2px rgba(150,30,8,.9),inset 0 0 10px rgba(255,60,10,.35)',offset:.08},{boxShadow:'inset 0 0 0 3px rgba(255,110,30,1),inset 0 0 22px rgba(255,90,20,.6)',offset:.2},
      {boxShadow:'inset 0 0 0 2px rgba(120,30,10,.8),inset 0 0 16px rgba(255,90,20,.35)',offset:.36},{boxShadow:'inset 0 0 0 2px rgba(120,30,10,.8),inset 0 0 16px rgba(255,90,20,.35)',offset:.8},{boxShadow:'inset 0 0 0 0 rgba(255,60,10,0)'}],{duration:ms,fill:'forwards',easing:'linear'}));
    if(lite){reg(kA(lb,[{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0)'},{boxShadow:'inset 0 0 0 4px #d9480f,inset 0 0 12px 4px rgba(255,120,30,.75)',offset:.25},{boxShadow:'inset 0 0 0 4px #d9480f,inset 0 0 12px 4px rgba(255,120,30,.75)',offset:.75},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0)'}],{duration:ms,fill:'forwards'}));return}
    /* opción A «Lava viva» (la escogió el dueño, sin cristales): el borde de la fila se vuelve lava que corre. Un aro con la
       textura de lava (recortado al borde con una máscara, así sigue la forma y las esquinas de la fila aunque cambie de
       tamaño), que se calienta de rojo oscuro, da un destello, corre como lava viva, se enfría y se va */
    const M=x=>Math.max(0,Math.min(.999,x/ms)),hh=lb.clientHeight||60,T=Math.max(5,Math.min(8,hh*.14)),px=v=>v.toFixed(1)+'px';
    const ring=document.createElement('i');ring.className='fx-lvr';lb.appendChild(ring);
    const glow=document.createElement('i');glow.className='fx-lvg';lb.appendChild(glow);
    const AN=[reg(kA(ring,[{opacity:0,padding:'1px',filter:'brightness(.35) saturate(.6)'},{opacity:0,padding:'1px',filter:'brightness(.35) saturate(.6)',offset:M(220*z)},
        {opacity:1,padding:px(T*.6),filter:'brightness(.55) saturate(.8)',offset:M(520*z)},{opacity:1,padding:px(T*1.45),filter:'brightness(2.3) saturate(1.1)',offset:M(820*z)},
        {opacity:1,padding:px(T),filter:'brightness(1.35) saturate(1)',offset:M(1250*z)},{opacity:1,padding:px(T),filter:'brightness(1.5) saturate(1)',offset:M(1900*z)},
        {opacity:1,padding:px(T),filter:'brightness(1.3) saturate(1)',offset:M(2550*z)},{opacity:1,padding:px(T*.8),filter:'brightness(.6) saturate(.55)',offset:M(3050*z)},
        {opacity:0,padding:'1px',filter:'brightness(.4) saturate(.4)'}],{duration:ms,fill:'forwards',easing:'linear'})),
      /* la lava corre por el borde */
      reg(kA(ring,[{backgroundPosition:'0px 0px'},{backgroundPosition:px(-256*ms/6000)+' 0px'}],{duration:ms,fill:'forwards',easing:'linear'})),
      /* el resplandor de la lava hacia adentro de la fila */
      reg(kA(glow,[{opacity:0},{opacity:0,offset:M(520*z)},{opacity:1,offset:M(820*z)},{opacity:.75,offset:M(1250*z)},{opacity:.85,offset:M(2550*z)},{opacity:0,offset:M(3150*z)},{opacity:0}],{duration:ms,fill:'forwards',easing:'linear'}))];
    glow.style.boxShadow=`inset 0 0 0 ${px(T)} rgba(20,6,3,0),inset 0 0 ${px(T*2.2)} ${px(T*.4)} rgba(255,110,20,.6)`;
    const ccl=()=>AN.forEach(a=>{try{a&&a.cancel()}catch(e){}});
    Tm(ms-30,ccl);
    /* un punto de la orilla de la fila (s de 0 a 1 alrededor; off = hacia adentro), con sus esquinas redondas */
    const edge=(R,s,off)=>{const w=R.width,h=R.height,q=Math.min(rad+bw,h/2,w/2),sw=w-2*q,sh=h-2*q,ar=Math.PI*q/2,Lt=2*sw+2*sh+4*ar;let d=s*Lt;
      const seg=[[sw,t=>[q+t,0,0,1]],[ar,t=>{const a=-Math.PI/2+t/q;return[w-q+q*Math.cos(a),q+q*Math.sin(a),-Math.cos(a),-Math.sin(a)]}],[sh,t=>[w,q+t,-1,0]],
        [ar,t=>{const a=t/q;return[w-q+q*Math.cos(a),h-q+q*Math.sin(a),-Math.cos(a),-Math.sin(a)]}],[sw,t=>[w-q-t,h,0,-1]],[ar,t=>{const a=Math.PI/2+t/q;return[q+q*Math.cos(a),h-q+q*Math.sin(a),-Math.cos(a),-Math.sin(a)]}],
        [sh,t=>[0,h-q-t,1,0]],[ar,t=>{const a=Math.PI+t/q;return[q+q*Math.cos(a),q+q*Math.sin(a),-Math.cos(a),-Math.sin(a)]}]];
      for(let i=0;i<seg.length;i++){const l=seg[i][0];if(d<=l||i===seg.length-1){const v=seg[i][1](Math.min(d,l));return[R.left+v[0]+v[2]*off,R.top+v[1]+v[3]*off,v[1]<h/2]}d-=l}};
    /* brasas cortitas que saltan de la lava (se quedan en la fila o apenas en la orilla) */
    const E=kFx(F);
    E.d((x,t,dt)=>{const a=(t-t0e)/z;if(a>ms/z||done)return false;
      if(dt>0&&a>800&&a<2700){const R=fxRect(lb);if(!R.width)return true;const n0=dt*(8+(R.width+R.height)*.02);
        for(let n=Math.floor(n0+Math.random());n>0;n--){const v=edge(R,Math.random(),T*kR(.3,.7)),top=v[2];
          E.p({x:v[0],y:v[1],vx:kR(-8,8),vy:top?-kR(3,10):-kR(12,30),g:-5,life:top?kR(220,420):kR(420,750),s:kR(1.1,2.2),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ffa040'})}}
      return true});
    kQuake(shk,1.5,380*z);Tm(620*z,()=>kQuake(shk,2,320))}

  return{ce:'ce_kaiju',entMs:3600,st,mv,cl,ent}})();


/* ===================== ENTRADA «ARCOÍRIS» (mítica; demo dic 2026) =====================
   El borde normal de la fila se vuelve de cristal, se llena de luz como prisma, una ola de colores corre por el borde,
   salen destellos y estrellitas en las esquinas, la sala se pinta de colores un instante y arriba queda un arco de luz.
   Va dentro de la fila y debajo de su contenido (como la de Lava), con su misma forma. En ligero: solo el borde de colores. */
FXP.arcoiris=(()=>{const RB=['#ff3b5c','#ff9a2e','#ffe14d','#3ee07a','#2fb6ff','#9a5cff'];
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),t0=kNow();
    let bw=0;try{bw=parseFloat(getComputedStyle(el).borderTopWidth)||0}catch(e){}
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},M=x=>Math.max(0,Math.min(.999,x));
    try{o.reveal&&o.reveal()}catch(e){}
    const lb=document.createElement('i');lb.className='fx-lvb fx-arb';lb.setAttribute('data-fxk','');lb.setAttribute('aria-hidden','true');if(bw)lb.style.cssText=`left:${-bw}px;top:${-bw}px;right:${-bw}px;bottom:${-bw}px`;
    el.setAttribute('data-fxlv','');el.insertBefore(lb,el.firstChild);
    let done=false;const clean=()=>{if(done)return;done=true;lb.remove();el.removeAttribute('data-fxlv')};
    const chk=setInterval(()=>{if(!F.isConnected||!el.isConnected){clean();clearInterval(chk)}},250);Tm(ms-20,()=>{clean();clearInterval(chk)});
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    const hh=lb.clientHeight||60,T=Math.max(4,Math.min(7,hh*.11)),px=v=>v.toFixed(1)+'px';
    /* el aro de colores (recortado al borde) con un degradado de colores que gira por dentro */
    const ring=document.createElement('i');ring.className='fx-arr';ring.style.padding=px(T);lb.appendChild(ring);
    const sp=document.createElement('i');sp.className='fx-ars';ring.appendChild(sp);
    if(lite){reg(kA(ring,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:ms,easing:'linear'}));return}
    /* 1) cristal: un filo blanco y transparente que aparece primero */
    const gl=document.createElement('i');gl.className='fx-arg';gl.style.padding=px(T);lb.appendChild(gl);
    reg(kA(gl,[{opacity:0},{opacity:1,offset:M(.1)},{opacity:.85,offset:M(.3)},{opacity:.35,offset:M(.5)},{opacity:.35,offset:M(.85)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* 2) se llena de luz: una franja brillante cruza la fila en diagonal */
    const sw=document.createElement('i');sw.className='fx-arw';lb.appendChild(sw);
    reg(kA(sw,[{transform:'translateX(-120%) skewX(-20deg)',opacity:0},{transform:'translateX(-120%) skewX(-20deg)',opacity:1,offset:M(.06)},{transform:'translateX(260%) skewX(-20deg)',opacity:1,offset:M(.36)},{transform:'translateX(260%) skewX(-20deg)',opacity:0}],{duration:ms,easing:'linear'}));
    /* 3) la ola de colores: el aro se enciende detrás del cristal y los colores corren alrededor */
    reg(kA(ring,[{opacity:0,filter:'brightness(1.8) saturate(.4)'},{opacity:0,filter:'brightness(1.8) saturate(.4)',offset:M(.18)},{opacity:1,filter:'brightness(1.6) saturate(1)',offset:M(.32)},
      {opacity:1,filter:'brightness(1.15) saturate(1.1)',offset:M(.6)},{opacity:.9,filter:'brightness(1.1) saturate(1)',offset:M(.82)},{opacity:0,filter:'brightness(1) saturate(1)'}],{duration:ms,easing:'linear'}));
    reg(kA(sp,[{transform:'rotate(0deg)'},{transform:'rotate(540deg)'}],{duration:ms,easing:'cubic-bezier(.3,.1,.4,1)'}));
    /* un brillo de colores hacia adentro de la fila */
    const gw=document.createElement('i');gw.className='fx-arh';lb.appendChild(gw);
    reg(kA(gw,[{opacity:0},{opacity:0,offset:M(.22)},{opacity:1,offset:M(.36)},{opacity:.55,offset:M(.7)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* 4) la sala se pinta de colores un instante (mítica: toma toda la sala) */
    const room=kP(F,'width:100%;height:100%;background:linear-gradient(115deg,rgba(255,59,92,.0),rgba(255,59,92,.16) 15%,rgba(255,154,46,.16) 30%,rgba(255,225,77,.15) 45%,rgba(62,224,122,.15) 60%,rgba(47,182,255,.16) 75%,rgba(154,92,255,.16) 90%,rgba(154,92,255,0));mix-blend-mode:screen');
    reg(kA(room,[{opacity:0,transform:'translateX(-30%)'},{opacity:0,transform:'translateX(-30%)',offset:M(.24)},{opacity:1,transform:'translateX(0%)',offset:M(.38)},{opacity:0,transform:'translateX(30%)',offset:M(.62)},{opacity:0,transform:'translateX(30%)'}],{duration:ms,easing:'linear'}));
    const R=fxRect(el);
    /* 5) estrellitas en las cuatro esquinas, una tras otra */
    const star=(x,y,d,s,c)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px`,`<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z" fill="#fff" stroke="${c}" stroke-width="1.2"/><circle r="2.2" fill="${c}"/></svg>`,'fx-arst');
      reg(kA(e,[{transform:'scale(0) rotate(-60deg)',opacity:0},{transform:'scale(0) rotate(-60deg)',opacity:0,offset:M(d)},{transform:'scale(1.25) rotate(0deg)',opacity:1,offset:M(d+.08)},{transform:'scale(.9) rotate(20deg)',opacity:1,offset:M(d+.2)},{transform:'scale(0) rotate(60deg)',opacity:0,offset:M(d+.32)},{transform:'scale(0)',opacity:0}],{duration:ms,easing:'linear'}))};
    const S=Math.max(18,Math.min(30,R.height*.5));
    [[R.left+3,R.top+3,.26,RB[0]],[R.right-3,R.top+3,.34,RB[2]],[R.right-3,R.bottom-3,.42,RB[4]],[R.left+3,R.bottom-3,.5,RB[5]]].forEach(q=>{star(q[0],q[1],q[2],S,q[3]);star(q[0]+(q[0]<R.left+R.width/2?14:-14),q[1]+(q[1]<R.top+R.height/2?-10:10),q[2]+.06,S*.55,q[3])});
    /* destellos de colores que salen del borde */
    const E=kFx(F),per=(R.width+R.height)*2;
    E.d((x,t,dt)=>{const a=(t-t0)/ms;if(a>1||done)return false;
      if(dt>0&&a>.24&&a<.75){const n0=dt*(10+per*.02);for(let n=Math.floor(n0+Math.random());n>0;n--){let s=Math.random()*per,px2,py2,vx=0,vy=0;
          if(s<R.width){px2=R.left+s;py2=R.top;vy=-1}else if(s<R.width+R.height){px2=R.right;py2=R.top+s-R.width;vx=1}else if(s<2*R.width+R.height){px2=R.right-(s-R.width-R.height);py2=R.bottom;vy=1}else{px2=R.left;py2=R.bottom-(s-2*R.width-R.height);vx=-1}
          E.p({x:px2,y:py2,vx:vx*kR(10,40)+kR(-8,8),vy:vy*kR(10,40)+kR(-8,8),g:0,dr:1.5,life:kR(300,650),s:kR(1,2),a:1,fl:1,ph:kR(0,6),spr:'spark',op:'lighter',col:RB[Math.floor(Math.random()*6)]})}}
      return true});
    /* 6) el arco de luz: se dibuja de orilla a orilla por dentro de la fila, detrás del nombre (no tapa nada) */
    const aw=lb.clientWidth||R.width,ah=lb.clientHeight||R.height,pd=T+2,top=Math.max(3,ah*.1);
    const arcs=RB.map((c,i)=>{const rx=aw/2-pd-i*3.6,ry=ah-top-i*3.6;return ry>4?`<path d="M${(aw/2-rx).toFixed(1)} ${(ah+1).toFixed(1)}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${(aw/2+rx).toFixed(1)} ${(ah+1).toFixed(1)}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`:''}).join('');
    const arc=document.createElement('i');arc.className='fx-arc';arc.innerHTML=`<svg width="${aw}" height="${ah}" viewBox="0 0 ${aw} ${ah}">${arcs}</svg>`;lb.appendChild(arc);
    [...arc.querySelectorAll('path')].forEach((p,i)=>reg(kA(p,[{strokeDashoffset:100},{strokeDashoffset:100,offset:M(.3+i*.025)},{strokeDashoffset:0,offset:M(.56+i*.025)},{strokeDashoffset:0}],{duration:ms,easing:'linear'})));
    reg(kA(arc,[{opacity:.8},{opacity:.8,offset:M(.78)},{opacity:0}],{duration:ms,easing:'linear'}))}
  return{ce:'ce_arcoiris',entMs:2200,ent}})();
/* ===================== PAPUPISTAN (set de diciembre 2026, cadena de misiones; v91) =====================
   El poder de cámara lenta con ecos verdes (inspirado en las historias cyberpunk; diseño propio, sin nombres ni logos de nadie):
   se ACTIVA (pulso verde, rayita que barre la pantalla, todo se desatura y se pone verdoso: el tiempo va lento), lo que se
   mueve deja ECOS (copias que se quedan donde pasó, del turquesa al lima, y se apagan) y al final el tiempo REGRESA de golpe
   (aro lima y un jalón de color). Sin sonidos todavía (se escogen después, como los de Lava). */
FXP.papu=(()=>{
  const GM=()=>[$('#game'),$('#bgstage')].filter(Boolean),PC=['#21ffcf','#2dffa8','#3dff8a','#7dff4a','#c6ff4e','#efff7a'],ez=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
  const E8=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const GF='saturate(.3) brightness(.85) sepia(.3) hue-rotate(65deg)';
  /* el aro que se abre desde un punto */
  const ring=(F,x,y,c,d,dur,big,reg)=>{const s=big||Math.max(innerWidth,innerHeight)*1.6,e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:3px solid ${c};box-shadow:0 0 30px ${c},inset 0 0 30px ${c};opacity:0`);
    const a=kA(e,[{transform:'scale(.03)',opacity:0},{transform:'scale(.05)',opacity:1,offset:.06},{transform:'scale(1)',opacity:0}],{duration:dur||650,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});if(reg)reg(a);return e};
  /* la rayita que barre toda la pantalla */
  const scan=(F,d,dur,reg)=>{const e=kP(F,'width:7px;height:100%;background:linear-gradient(90deg,rgba(61,255,138,0),#efffd8 45%,#3dff8a 60%,rgba(61,255,138,0));box-shadow:0 0 26px #3dff8a;opacity:0');
    const a=kA(e,[{transform:'translateX(-20px)',opacity:0},{transform:'translateX(0)',opacity:1,offset:.08},{transform:`translateX(${innerWidth}px)`,opacity:1,offset:.92},{transform:`translateX(${innerWidth+20}px)`,opacity:0}],{duration:dur||480,delay:d||0,easing:'cubic-bezier(.6,0,.4,1)',fill:'both'});if(reg)reg(a)};
  /* corchetes de mira en las esquinas */
  const hud=(F,T,reg)=>{const z=Math.max(26,Math.min(60,innerHeight*.07));[[0,0],[1,0],[0,1],[1,1]].forEach(([x,y])=>{const e=kP(F,`${x?'right':'left'}:${16}px;${y?'bottom':'top'}:16px;left:${x?'auto':'16px'};top:${y?'auto':'16px'};width:${z}px;height:${z}px;border-${x?'right':'left'}:4px solid #3dff8a;border-${y?'bottom':'top'}:4px solid #3dff8a;filter:drop-shadow(0 0 6px #3dff8a);opacity:0`);
    const a=kA(e,[{opacity:0,transform:`translate(${x?14:-14}px,${y?14:-14}px)`},{opacity:1,transform:'translate(0,0)',offset:T[0]},{opacity:1,transform:'translate(0,0)',offset:T[1]},{opacity:0,transform:`translate(${x?-4:4}px,${y?-4:4}px)`,offset:T[2]},{opacity:0}],{duration:T[3],easing:'ease-out'});if(reg)reg(a)})};
  /* rayitas de velocidad que cruzan la pantalla mientras el tiempo va lento */
  const streaks=(F,n,d0,d1,reg)=>{for(let k=0;k<n;k++){const y=kR(.06,.94)*innerHeight,w=kR(.12,.3)*innerWidth,e=kP(F,`top:${y}px;width:${w}px;height:${k%3?2:3}px;background:linear-gradient(90deg,rgba(61,255,138,0),rgba(168,255,62,.7),rgba(239,255,244,.9));opacity:0`);
    const a=kA(e,[{transform:`translateX(${-w}px)`,opacity:0},{transform:`translateX(${innerWidth*.2}px)`,opacity:.85,offset:.2},{transform:`translateX(${innerWidth+w*.2}px)`,opacity:0}],{duration:kR(700,1100),delay:kR(d0,d1),easing:'linear',fill:'both'});if(reg)reg(a)}};

  /* el letrero de los puntos llega «corriendo» y deja 3 ecos de sí mismo (copias con solo su contorno, un poco atrasadas) */
  const ribEcho=r=>{if(!r||fxLite())return;const ban=r.parentElement;if(!ban)return;ban.classList.add('pp-ban');const E=[];
    ['e1','e2','e3'].forEach(k=>{const c=r.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));c.classList.add('rib-pe',k);c.setAttribute('aria-hidden','true');ban.insertBefore(c,r);E.push(c)});
    setTimeout(()=>{E.forEach(c=>c.remove());ban.classList.remove('pp-ban')},2600)};
  /* ===== ROBO GRANDE «Robo en cámara lenta» =====
     se activa desde el tablero; de cada ficha robada sale una copia verde que viaja EN CÁMARA LENTA al marcador de quien robó,
     dejando sus ecos en el camino; al llegar el marcador brilla, el tiempo regresa de golpe y salen los puntos (con su estela). */
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,bd=$('#board'),sc=$('#ts'+t)||$('#tm'+t);
    const tiles=R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null).filter(e=>e&&e.offsetWidth>0).slice(0,8):[];
    if(o.lite||!bd||!sc){const F=fxLay('pw-papu'),v=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.08),rgba(4,40,22,.45) 75%)');
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1600});fxHoldCinta(0,'fx-papu');
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(4) hue-rotate(70deg) brightness(1.2)',offset:.25},{filter:'sepia(1) saturate(4) hue-rotate(70deg) brightness(1.2)',offset:.6},{filter:'none'}],{duration:1600,fill:'none'}));
      setTimeout(()=>{fxDone(F);res()},1700);return}
    const F=fxLay('pw-papu'),END=4200,br=fxRect(bd),bc=[br.left+br.width/2,br.top+br.height/2],S=fxRect(sc),sx=S.left+S.width/2,sy=S.top+S.height/2;
    /* 1) se activa: el tiempo va lento */
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.05),rgba(4,40,22,.4) 72%,rgba(2,24,12,.62))');
    kA(tint,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.8},{opacity:0,offset:.9},{opacity:0}],{duration:END,easing:'linear'});
    GM().forEach(g=>kA(g,[{filter:'none'},{filter:GF,offset:.06},{filter:GF,offset:.8},{filter:'none',offset:.88},{filter:'none'}],{duration:END,easing:'linear',fill:'none'}));
    ring(F,bc[0],bc[1],'#3dff8a',0,700);scan(F,60,520);hud(F,[.06,.8,.88,END],null);streaks(F,12,300,END*.7);
    /* 2) las fichas: de cada una sale su gemela (la ficha misma, en verde) que viaja EN CÁMARA LENTA al marcador de quien
       robó; mientras avanza va soltando ecos de colores (turquesa → lima) que se quedan donde pasó y se apagan, como en el
       poder. La ficha de verdad se apaga mientras sus puntos se van. */
    const D=1900,T0=480,HU=[108,92,76,60,44];let last=0;
    /* la copia lleva su estilo calculado ya puesto (fuera de #board pierde sus reglas: las palabras se juntaban) */
    const inl=(a,b)=>{const cs=getComputedStyle(a);let t='';for(let i=0;i<cs.length;i++){const p=cs[i];if(/^(transition|animation)/.test(p))continue;t+=p+':'+cs.getPropertyValue(p)+';'}
      b.style.cssText=t+'transition:none;animation:none';for(let i=0;i<a.children.length&&i<b.children.length;i++)inl(a.children[i],b.children[i])};
    const twin=(el,r,base)=>{let c;if(base)c=base.cloneNode(true);else{c=el.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));inl(el,c)}
      c.style.position='absolute';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.width=r.width+'px';c.style.height=r.height+'px';c.style.margin='0';c.style.transformOrigin='50% 50%';c.style.pointerEvents='none';c.style.filter='';c.style.boxShadow='';c.style.opacity='';
      F.appendChild(c);return c};
    tiles.forEach((el,i)=>{const r=fxRect(el),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=sx-cx,dy=sy-cy,d0=T0+i*130;
      kA(el,[{filter:'none'},{filter:'saturate(.15) brightness(.5)',offset:.12},{filter:'saturate(.15) brightness(.5)',offset:.88},{filter:'none'}],{duration:Math.max(800,END*.8-d0+250),delay:d0,fill:'none'});
      const at=u=>{const e=ez(u);return `translate(${(dx*e).toFixed(1)}px,${(dy*e-Math.sin(e*Math.PI)*r.height*1.4).toFixed(1)}px) rotate(${(-5*Math.sin(e*Math.PI)).toFixed(2)}deg) scale(${(1-.62*e).toFixed(3)})`};
      const g=twin(el,r);g.style.filter='sepia(1) saturate(5) hue-rotate(72deg) brightness(1.3)';g.style.boxShadow='0 0 22px rgba(61,255,138,.9)';
      /* al final se mete al marcador: se encoge y se apaga en un destello */
      kA(g,[{transform:at(0),opacity:0},{transform:at(.03),opacity:1,offset:.05},{transform:at(1),opacity:1,offset:.9},{transform:at(1)+' scale(.15)',opacity:0}],{duration:D+160,delay:d0,easing:'linear',fill:'both'});
      const N=12,arr=d0+D;for(let k=1;k<=N;k++){const u=k/(N+1),t1=d0+Math.round(u*D),e=twin(el,r,g);
        e.style.filter=`sepia(1) saturate(6) hue-rotate(${HU[k%HU.length]}deg) brightness(1.15)`;e.style.boxShadow=`0 0 10px ${PC[k%PC.length]}`;e.style.opacity='0';
        const op=.5-.18*u,life=Math.max(260,Math.min(820,arr-t1+180));
        kA(e,[{transform:at(u),opacity:0},{transform:at(u),opacity:op,offset:.05},{transform:at(u),opacity:op*.5,offset:.45},{transform:at(u),opacity:0}],{duration:life,delay:t1,easing:'linear',fill:'both'})}
      last=Math.max(last,arr)});
    /* 3) al llegar: el marcador brilla */
    setTimeout(()=>{if(!F.isConnected)return;kA(sc,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.25)',filter:'drop-shadow(0 0 16px #3dff8a) brightness(1.4)',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:600,fill:'none'});ring(F,sx,sy,'#a8ff3e',0,600,Math.max(S.width,S.height)*4)},last||T0+D);
    /* 4) el tiempo regresa de golpe: aro lima y un jalón de color en el juego */
    const TB=Math.round(END*.8);
    setTimeout(()=>{if(!F.isConnected)return;ring(F,bc[0],bc[1],'#a8ff3e',0,600);const fl=kP(F,'width:100%;height:100%;background:rgba(214,255,226,.35)');kA(fl,[{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:420});
      GM().forEach(g=>kA(g,[{transform:'translateX(0)'},{transform:'translateX(-8px)',offset:.2},{transform:'translateX(6px)',offset:.45},{transform:'translateX(-2px)',offset:.7},{transform:'translateX(0)'}],{duration:320,fill:'none'}))},TB);
    /* los puntos: salen cuando el tiempo regresó, con su estela de ecos */
    fxHoldFly(TB-200,el=>{if(!el)return;el.classList.add('fx-papu');let n=0;const iv=setInterval(()=>{if(!el.isConnected||n++>14||!F.isConnected){clearInterval(iv);return}
      const r=el.getBoundingClientRect(),c=PC[n%PC.length],e=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:999px;border:2px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
      kA(e,[{opacity:.75},{opacity:0}],{duration:520})},55)});
    fxHoldCinta(TB,'fx-papu',ribEcho);
    setTimeout(()=>{fxDone(F);res()},END+300)})}

  /* ===== ENTRADA «Modo Papupistan» (mítica, ~2.6 s): la sala se pone en cámara lenta (verde, rayita que barre, corchetes de
     mira) y la fila del jugador llega CORRIENDO desde la izquierda, dejando ecos de su borde y de su animalito (del turquesa al
     lima) donde va pasando; se clava, el tiempo regresa de golpe (aro lima) y los ecos se recogen hacia su lugar. */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},M=x=>Math.max(0,Math.min(.999,x));
    try{o.reveal&&o.reveal()}catch(e){}
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.04),rgba(4,40,22,.38) 72%,rgba(2,24,12,.55))');
    reg(kA(tint,[{opacity:0},{opacity:1,offset:M(.1)},{opacity:1,offset:M(.66)},{opacity:0,offset:M(.82)},{opacity:0}],{duration:ms,easing:'linear'}));
    reg(kA(el,[{boxShadow:'0 0 0 0 rgba(61,255,138,0)'},{boxShadow:'0 0 0 0 rgba(61,255,138,0)',offset:M(.6)},{boxShadow:'0 0 0 3px #a8ff3e,0 0 26px 4px rgba(61,255,138,.8)',offset:M(.66)},{boxShadow:'0 0 0 2px rgba(61,255,138,.6),0 0 12px 2px rgba(61,255,138,.4)',offset:M(.85)},{boxShadow:'0 0 0 0 rgba(61,255,138,0)'}],{duration:ms,easing:'linear',fill:'none'}));
    if(lite)return;
    const R0=fxRect(el);scan(F,ms*.02,ms*.16,reg);hud(F,[M(.1),M(.66),M(.78),ms],reg);streaks(F,8,ms*.12,ms*.5,reg);
    ring(F,R0.left+R0.width/2,R0.top+R0.height/2,'#3dff8a',0,ms*.24,0,reg);
    /* la fila corre desde la izquierda en cámara lenta */
    const Dx=Math.min(R0.left+R0.width*.85,Math.max(260,R0.width*1.4)),t0=.14,t1=.62,P=u=>-Dx*(1-ez(u));
    reg(kA(el,[{transform:`translateX(${-Dx}px) skewX(-12deg)`,opacity:0},{transform:`translateX(${-Dx}px) skewX(-12deg)`,opacity:0,offset:M(t0)},{transform:`translateX(${P(.08).toFixed(1)}px) skewX(-10deg)`,opacity:1,offset:M(t0+.03)},
      {transform:'translateX(-6px) skewX(-3deg)',opacity:1,offset:M(t1-.02)},{transform:'translateX(3px) skewX(2deg)',opacity:1,offset:M(t1+.02)},{transform:'translateX(0) skewX(0deg)',opacity:1,offset:M(t1+.06)},{transform:'none',opacity:1}],{duration:ms,easing:'linear',fill:'none'}));
    /* sus ecos: el borde de la fila y una copia de su animalito, que se quedan donde pasó */
    const av=el.querySelector('.j-pav')||el.querySelector('svg'),ar=av?fxRect(av):null,rad=getComputedStyle(el).borderRadius||'12px';
    const K=5;for(let k=0;k<K;k++){const u=(k+.4)/(K+.2),c=PC[k],x=P(u),tA=t0+.03+u*(t1-t0-.05);
      const g=kP(F,`left:${R0.left}px;top:${R0.top}px;width:${R0.width}px;height:${R0.height}px;border-radius:${rad};border:2px solid ${c};background:linear-gradient(90deg,rgba(61,255,138,.06),rgba(61,255,138,.2));box-shadow:0 0 14px ${c};opacity:0`);
      if(av&&ar){const cl=av.cloneNode(true);cl.removeAttribute('id');cl.style.cssText=`position:absolute;left:${ar.left-R0.left-2}px;top:${ar.top-R0.top-2}px;width:${ar.width}px;height:${ar.height}px;margin:0;filter:sepia(1) saturate(5) hue-rotate(${60+k*12}deg) brightness(1.15) drop-shadow(0 0 6px ${c});opacity:.85`;
        cl.querySelectorAll('svg').forEach(z=>{z.style.width='100%';z.style.height='100%'});if(cl.tagName.toLowerCase()==='svg'){cl.style.width=ar.width+'px';cl.style.height=ar.height+'px'}g.appendChild(cl)}
      reg(kA(g,[{transform:`translateX(${x.toFixed(1)}px) skewX(-8deg)`,opacity:0},{transform:`translateX(${x.toFixed(1)}px) skewX(-8deg)`,opacity:0,offset:M(tA)},{transform:`translateX(${x.toFixed(1)}px) skewX(-8deg)`,opacity:.78,offset:M(tA+.015)},
        {transform:`translateX(${x.toFixed(1)}px) skewX(-8deg)`,opacity:.3+k*.08,offset:M(.66)},{transform:'translateX(0) skewX(0deg)',opacity:0,offset:M(.76)},{opacity:0}],{duration:ms,easing:'linear'}))}
    /* el tiempo regresa de golpe */
    Tm(ms*.66,()=>{ring(F,R0.left+R0.width/2,R0.top+R0.height/2,'#a8ff3e',0,ms*.22,0,reg);const fl=kP(F,'width:100%;height:100%;background:rgba(214,255,226,.3)');reg(kA(fl,[{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:360}))})}
  return{ce:'ce_papu',entMs:2600,ent,st}})();
/* las entradas con marco de cada paquete (ENT.X en tienda.js) */
/* ===================== CAPRINI (regalo, dic 2026; DEMO en rojo, esperando el visto bueno) =====================
   Puro efecto, sin personaje: una IA rebelde que controla los campos electromagnéticos. Todo en ROJO: rayos que recorren los
   bordes, el pulso EMP que apaga las luces un instante y todo «reinicia» con interferencia. Sin sonidos todavía. */
FXP.capri=(()=>{
  /* rayo quebrado de a→b; se vuelve a sortear cada ~65 ms para que chisporrotee */
  const zig=(x0,y0,x1,y1,j,n)=>{let P=[[x0,y0],[x1,y1]];for(let k=0;k<n;k++){const Q=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,o=(Math.random()-.5)*j*L;Q.push([(a[0]+b[0])/2-dy/L*o,(a[1]+b[1])/2+dx/L*o],b)}P=Q}return P};
  const bolt=(x,P,w,a)=>{if(!(a>0))return;x.save();x.globalCompositeOperation='lighter';x.lineJoin='round';x.lineCap='round';
    [[w*5,.13,'255,20,45'],[w*2.2,.5,'255,52,72'],[w*.8,1,'255,238,240']].forEach(([lw,al,c])=>{x.lineWidth=lw;x.strokeStyle=`rgba(${c},${Math.min(1,al*a).toFixed(3)})`;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()});x.restore()};
  /* un punto que da la vuelta al borde de un rectángulo (s de 0 a 1) y el tramo de borde entre s0 y s1, quebrado */
  const per=(R,s)=>{s=((s%1)+1)%1;const W=R.width,H=R.height;let d=s*2*(W+H);if(d<W)return[R.left+d,R.top];d-=W;if(d<H)return[R.right,R.top+d];d-=H;if(d<W)return[R.right-d,R.bottom];d-=W;return[R.left,R.bottom-d]};
  const edge=(R,s0,s1,j)=>{const n=10,P=[];for(let i=0;i<=n;i++){const p=per(R,s0+(s1-s0)*i/n);P.push(i&&i<n?[p[0]+(Math.random()-.5)*j,p[1]+(Math.random()-.5)*j]:p)}return P};
  const ring=(F,x,y,c,d,dur,big,reg)=>{const s=big||Math.max(innerWidth,innerHeight)*1.6,e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:3px solid ${c};box-shadow:0 0 34px ${c},inset 0 0 34px ${c};opacity:0`);
    const a=kA(e,[{transform:'scale(.03)',opacity:0},{transform:'scale(.05)',opacity:1,offset:.06},{transform:'scale(1)',opacity:0}],{duration:dur||650,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});if(reg)reg(a);return e};
  /* rayitas de interferencia que cruzan de lado a lado */
  const noise=(F,n,d0,d1,reg)=>{for(let k=0;k<n;k++){const y=kR(.04,.96)*innerHeight,e=kP(F,`top:${y}px;width:100%;height:${k%3?2:4}px;background:linear-gradient(90deg,rgba(255,40,60,0),rgba(255,60,80,.55) 20%,rgba(255,230,232,.7) 50%,rgba(255,60,80,.55) 80%,rgba(255,40,60,0));opacity:0`);
    const a=kA(e,[{opacity:0,transform:'translateX(0)'},{opacity:.9,transform:`translateX(${kR(-40,40)}px)`,offset:.3},{opacity:0,transform:`translateX(${kR(-80,80)}px)`}],{duration:kR(90,200),delay:kR(d0,d1),easing:'linear',fill:'both'});if(reg)reg(a)}};

  /* ===== ENTRADA «Apagón» (mítica, ~2.8 s): las luces de la sala parpadean y se apagan; en lo oscuro, rayos rojos recorren el
     borde de su lugar, cada vez más; la fila PRENDE con interferencia (cortes, doble imagen roja, rayitas), sale el pulso EMP y
     las luces regresan con su borde rojo chisporroteando. */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},M=x=>Math.max(0,Math.min(.999,x));
    try{o.reveal&&o.reveal()}catch(e){}
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    reg(kA(el,[{boxShadow:'0 0 0 0 rgba(255,40,60,0)'},{boxShadow:'0 0 0 0 rgba(255,40,60,0)',offset:M(.4)},{boxShadow:'0 0 0 3px #ff2a3a,0 0 28px 6px rgba(255,30,50,.85)',offset:M(.46)},{boxShadow:'0 0 0 2px rgba(255,42,58,.65),0 0 14px 2px rgba(255,30,50,.45)',offset:M(.85)},{boxShadow:'0 0 0 0 rgba(255,40,60,0)'}],{duration:ms,easing:'linear',fill:'none'}));
    if(lite){reg(kA(el,[{opacity:1},{opacity:.3,offset:.1},{opacity:1,offset:.18},{opacity:.4,offset:.26},{opacity:1,offset:.34},{opacity:1}],{duration:ms*.6,easing:'linear',fill:'none'}));return}
    const R0=fxRect(el),cx=R0.left+R0.width/2,cy=R0.top+R0.height/2,rad=getComputedStyle(el).borderRadius||'12px',room=el.closest('#lobby')||el.parentElement;
    /* 1) el apagón: las luces parpadean, se van y regresan */
    const dark=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(26,0,6,.62),rgba(6,0,2,.9) 70%)');
    reg(kA(dark,[{opacity:0},{opacity:.55,offset:M(.03)},{opacity:.08,offset:M(.055)},{opacity:.72,offset:M(.08)},{opacity:.2,offset:M(.1)},{opacity:1,offset:M(.13)},{opacity:1,offset:M(.56)},{opacity:.35,offset:M(.6)},{opacity:.85,offset:M(.62)},{opacity:0,offset:M(.74)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* 2) su fila: se apaga con las luces y prende con interferencia */
    const rk=x=>`brightness(${x}) sepia(1) saturate(5) hue-rotate(-38deg)`;
    reg(kA(el,[{opacity:1,filter:'none',transform:'none'},{opacity:0,filter:'none',transform:'none',offset:M(.13)},{opacity:0,filter:'none',transform:'none',offset:M(.38)},
      {opacity:1,filter:'brightness(2.4) saturate(0)',transform:'translateX(-12px) skewX(-8deg)',offset:M(.39)},{opacity:.15,filter:rk(1.6),transform:'translateX(9px) skewX(4deg)',offset:M(.41)},
      {opacity:1,filter:rk(1.5),transform:'translateX(-5px)',offset:M(.43)},{opacity:.45,filter:rk(1.3),transform:'translateX(4px) skewX(5deg)',offset:M(.45)},{opacity:1,filter:rk(1.25),transform:'translateX(-2px)',offset:M(.47)},
      {opacity:1,filter:'brightness(1.15) sepia(.5) saturate(2.4) hue-rotate(-38deg)',transform:'none',offset:M(.52)},{opacity:1,filter:'none',transform:'none',offset:M(.72)},{opacity:1,filter:'none',transform:'none'}],{duration:ms,easing:'linear',fill:'none'}));
    /* rayitas de pantalla vieja sobre la fila mientras prende */
    const scl=kP(F,`left:${R0.left}px;top:${R0.top}px;width:${R0.width}px;height:${R0.height}px;border-radius:${rad};background:repeating-linear-gradient(0deg,rgba(255,40,60,.26) 0 2px,rgba(0,0,0,0) 2px 5px);opacity:0`);
    reg(kA(scl,[{opacity:0},{opacity:0,offset:M(.38)},{opacity:1,offset:M(.4)},{opacity:.7,offset:M(.5)},{opacity:0,offset:M(.62)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* sus «cortes»: dos copias del cuadro en rojo y en blanco, desfasadas, que parpadean al prender */
    [['rgba(255,40,60,.5)',-1],['rgba(255,236,238,.35)',1]].forEach(([c,sg],i)=>{const g=kP(F,`left:${R0.left}px;top:${R0.top}px;width:${R0.width}px;height:${R0.height}px;border-radius:${rad};border:2px solid ${c};background:${c.replace(/[\d.]+\)$/,'.12)')};mix-blend-mode:screen;opacity:0`);
      reg(kA(g,[{opacity:0,transform:'none'},{opacity:0,offset:M(.385)},{opacity:1,transform:`translate(${sg*14}px,${-sg*3}px)`,offset:M(.4)},{opacity:.2,transform:`translate(${-sg*6}px,0)`,offset:M(.43)},{opacity:.8,transform:`translate(${sg*5}px,${sg*2}px)`,offset:M(.46)},{opacity:0,transform:'none',offset:M(.52)},{opacity:0}],{duration:ms,easing:'linear'}))});
    /* 3) rayos rojos que recorren el borde de su lugar en lo oscuro (cada vez más), chispas, y al prender saltan hacia afuera */
    const E=kFx(F),t0=kNow();let bt=-1e9,arcs=[];
    E.d((x,t,dt)=>{const u=(t-t0)/ms;if(u>=1)return false;
      const k=u<.13?0:u<.38?.25+.75*(u-.13)/.25:u<.5?1:u<.8?1-.8*(u-.5)/.3:u<.96?.2*(1-(u-.8)/.16):0;if(k<.02)return true;
      if(t-bt>65){bt=t;arcs=[];const nb=1+Math.round(k*4);for(let i=0;i<nb;i++){const s=(u*1.7+i/nb)%1,l=.05+.13*k;arcs.push([edge(R0,s,s+l,5+9*k),1.6+1.6*k,.6+.4*Math.random()])}
        if(u>.36&&Math.random()<k*.9){for(let m=0;m<1+(u<.5?2:0);m++){const p=per(R0,Math.random()),a=Math.atan2(p[1]-cy,p[0]-cx)+kR(-.7,.7),d=kR(40,120)*(.5+k);arcs.push([zig(p[0],p[1],p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,.4,4),1.5,.9])}}}
      arcs.forEach(b=>bolt(x,b[0],b[1],b[2]*k));
      for(let n=Math.floor(dt*70*k+Math.random()*k);n>0;n--){const p=per(R0,Math.random());E.p({x:p[0],y:p[1],vx:kR(-110,110),vy:kR(-150,40),g:320,dr:.6,life:kR(280,700),s:kR(1.4,2.8),a:1,spr:'rspark',tr:.025,col:'#ff5a68'})}
      return true});
    /* 4) prende: destello rojo-blanco en su lugar, el pulso EMP y la sala da un jalón */
    Tm(ms*.39,()=>{const f=kP(F,`left:${R0.left-30}px;top:${R0.top-30}px;width:${R0.width+60}px;height:${R0.height+60}px;border-radius:24px;background:radial-gradient(closest-side,rgba(255,238,240,.95),rgba(255,40,60,.55) 55%,rgba(255,0,30,0));mix-blend-mode:screen;opacity:0`);
      reg(kA(f,[{opacity:0},{opacity:1,offset:.12},{opacity:0}],{duration:520}));ring(F,cx,cy,'#ff2a3a',0,ms*.3,0,reg);ring(F,cx,cy,'#ff9aa3',90,ms*.24,0,reg);noise(F,7,0,ms*.12,reg);
      if(room)reg(kA(room,[{transform:'translateX(0)'},{transform:'translateX(-7px)',offset:.2},{transform:'translateX(5px)',offset:.45},{transform:'translateX(-2px)',offset:.7},{transform:'translateX(0)'}],{duration:300,fill:'none'}))});
    /* el primer parpadeo de las luces también trae su interferencia */
    noise(F,5,ms*.02,ms*.12,reg)}

  /* ===== PODER «MVP»: «Pulso EMP» — su tarjeta junta un campo rojo (líneas de fuerza que giran y se cierran, chispas que se
     le pegan), suelta rayos hacia las orillas de la pantalla y revienta el pulso: destello, la pantalla se APAGA un instante y
     «reinicia» con interferencia; su tarjeta se queda brillando en rojo con chispazos en el borde. */
  function mv(o){return new Promise(res=>{const lite=!!o.lite,pl=o.el,av=pl&&(pl.querySelector('.sh-av')||pl);if(!av){res();return}
    const W=innerWidth,H=innerHeight,tgt=()=>{const r=fxRect(av);return[r.left+r.width/2,r.top+r.height/2,r.width]},T0=tgt(),shk=[$('#shw')].filter(Boolean);
    const F=fxLay('pw-capri fx-top'),END=lite?1700:4600;setTimeout(()=>{fxDone(F);res()},END);
    const glow=()=>{av.classList.add('fx-mvr')},heat=ms=>kA(av,[{filter:'none'},{filter:'brightness(1.4) sepia(.7) saturate(3) hue-rotate(-38deg)',offset:.7},{filter:'brightness(2.2) sepia(.9) saturate(4) hue-rotate(-38deg)'}],{duration:ms,fill:'none'});
    if(lite){heat(700);setTimeout(()=>{if(!F.isConnected)return;glow();const r=T0[2]*1.6,f=kP(F,`left:${T0[0]-r}px;top:${T0[1]-r}px;width:${r*2}px;height:${r*2}px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,238,.9),rgba(255,40,60,.55) 40%,rgba(255,0,30,0) 70%)`);
      kA(f,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.25)'}],{duration:900})},650);return}
    const E=kFx(F),t0=kNow(),vg=kP(F,`width:${W}px;height:${H}px;background:radial-gradient(circle at ${T0[0]|0}px ${T0[1]|0}px,rgba(20,0,4,0) ${T0[2]*.75|0}px,rgba(20,0,4,.5) ${T0[2]*1.6|0}px,rgba(10,0,2,.72) ${W*.55|0}px)`);F.insertBefore(vg,F.firstChild);
    kA(vg,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.38},{opacity:.4,offset:.48},{opacity:0}],{duration:END});
    const Tm=(ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms),CH=1500;
    /* 1) se carga: líneas de fuerza (elipses que giran y se cierran sobre ella) y chispas rojas que se le pegan */
    heat(CH);
    E.d((x,t,dt)=>{const u=(t-t0)/CH;if(u>=1.08)return false;const q=tgt(),uu=Math.min(1,u),gi=kSpr('rglow');
      x.globalCompositeOperation='lighter';
      const rr=q[2]*(.55+.9*uu*uu)*(1+.06*Math.sin(t*.06));x.globalAlpha=.35+.55*uu;x.drawImage(gi,q[0]-rr,q[1]-rr,rr*2,rr*2);
      for(let i=0;i<4;i++){const ang=t*.0022*(i%2?-1:1)+i*Math.PI/4,sc=1-.55*uu,ax=q[2]*(2.6-.3*i)*sc+q[2]*.6,ay=ax*.32;
        x.save();x.translate(q[0],q[1]);x.rotate(ang);x.lineWidth=2+uu*1.5;x.strokeStyle=`rgba(255,${60+i*20},${70+i*15},${(.25+.5*uu).toFixed(3)})`;x.setLineDash([22,12,5,12]);x.lineDashOffset=-t*.12*(i%2?-1:1);
        x.beginPath();x.ellipse(0,0,ax,ay,0,0,Math.PI*2);x.stroke();x.restore()}
      x.setLineDash([]);
      for(let n=Math.floor(dt*(40+220*uu*uu)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),r2=q[2]*kR(1.3,3.2),x0=q[0]+Math.cos(a)*r2,y0=q[1]+Math.sin(a)*r2;
        E.p({x0,y0,x:x0,y:y0,hm:()=>{const z=tgt();return[z[0],z[1]]},sw:kR(-.5,.5)*r2,life:kR(380,680),s:kR(2,4.5),a:1,fi:.2,fo:.3,tr:.04,col:'#ff6a78',spr:'rspark'})}
      if(u>.55&&Math.random()<.35){const a=kR(0,6.28),d=q[2]*kR(.6,1.1);bolt(x,zig(q[0],q[1],q[0]+Math.cos(a)*d,q[1]+Math.sin(a)*d,.45,3),1.4,.8)}
      return true});
    /* 2) suelta rayos a las orillas de la pantalla */
    Tm(CH-250,()=>{const tb=kNow();let bt=-1e9,B=[];E.d((x,t)=>{const u=(t-tb)/650;if(u>=1)return false;const q=tgt();
      if(t-bt>55){bt=t;B=[];for(let i=0;i<7;i++){const a=i/7*6.28+kR(-.3,.3)+t*.0005,L=Math.hypot(W,H),ex=q[0]+Math.cos(a)*L,ey=q[1]+Math.sin(a)*L;B.push(zig(q[0],q[1],ex,ey,.32,6))}}
      B.forEach(P=>bolt(x,P,2.6,1-u*.5));return true});kQuake(shk,6,600)});
    /* 3) el PULSO EMP: destello, la pantalla se apaga un instante y reinicia con interferencia */
    Tm(CH+380,()=>{glow();
      const fl=kP(F,'width:100%;height:100%;background:radial-gradient(circle at '+(T0[0]|0)+'px '+(T0[1]|0)+'px,rgba(255,245,246,.95),rgba(255,40,60,.7) 40%,rgba(120,0,15,.6))');kA(fl,[{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:260});
      ring(F,T0[0],T0[1],'#ff2a3a',0,900);ring(F,T0[0],T0[1],'#ffb3ba',80,800);
      const bk=kP(F,'width:100%;height:100%;background:#050001');kA(bk,[{opacity:0},{opacity:0,offset:.18},{opacity:1,offset:.22},{opacity:1,offset:.55},{opacity:.4,offset:.62},{opacity:.9,offset:.66},{opacity:0}],{duration:620});
      const sl=kP(F,'width:100%;height:100%;background:repeating-linear-gradient(0deg,rgba(255,40,60,.16) 0 2px,rgba(0,0,0,0) 2px 6px);mix-blend-mode:screen');kA(sl,[{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.4},{opacity:.6,offset:.8},{opacity:0}],{duration:1300});
      noise(F,14,250,900);kQuake(shk,14,700,1.6);
      shk.forEach(g=>kA(g,[{filter:'none',transform:'translateX(0)'},{filter:'saturate(0) brightness(1.6)',transform:'translateX(-10px)',offset:.45},{filter:'saturate(2) hue-rotate(-20deg)',transform:'translateX(8px)',offset:.6},{filter:'none',transform:'translateX(0)'}],{duration:520,delay:330,fill:'none'}));
      for(let n=0;n<90;n++){const a=kR(0,6.28),v=kR(250,900);E.p({x:T0[0],y:T0[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:120,dr:1.6,life:kR(500,1300),s:kR(1.8,3.6),a:1,tr:.03,col:'#ff5a68',spr:'rspark'})}});
    /* 4) su tarjeta se queda con chispazos rojos en el borde */
    Tm(CH+900,()=>{const tb=kNow();let bt=-1e9,B=[];E.d((x,t,dt)=>{if(t-tb>END-CH-1100)return false;const r=fxRect(pl);
      if(t-bt>80){bt=t;B=[];if(Math.random()<.7){const s=Math.random();B.push(edge(r,s,s+kR(.05,.12),6))}}
      B.forEach(P=>bolt(x,P,1.6,.9));for(let n=Math.floor(dt*18+Math.random()*.5);n>0;n--){const p=per(r,Math.random());E.p({x:p[0],y:p[1],vx:kR(-60,60),vy:kR(-90,10),g:200,life:kR(300,600),s:kR(1.4,2.4),a:1,spr:'rspark'})}return true})})})}
  return{ce:'ce_capri',entMs:2800,ent,mv}})();
Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
