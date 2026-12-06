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

  /* pedazos de costra (para cuando la ficha se rompe): roca oscura con la orilla todavía al rojo */
  for(let k=0;k<3;k++)if(!KSP['flk'+k]){const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),n=5+k,P=[];
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+kR(-.3,.3),r=kR(11,20);P.push([24+Math.cos(a)*r,24+Math.sin(a)*r*kR(.6,1)])}
    x.beginPath();P.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();const g=x.createLinearGradient(0,4,0,44);g.addColorStop(0,'#5a2c1c');g.addColorStop(1,'#1c0b07');
    x.fillStyle=g;x.shadowColor='#ff6a00';x.shadowBlur=7;x.fill();x.shadowBlur=0;x.strokeStyle='#ff8a2a';x.lineWidth=2.2;x.stroke();
    x.strokeStyle='rgba(255,170,70,.8)';x.lineWidth=1.2;x.beginPath();x.moveTo(P[0][0]*.7+7,P[0][1]*.7+7);x.lineTo(24+kR(-4,4),24+kR(-4,4));x.lineTo(P[2][0]*.7+7,P[2][1]*.7+7);x.stroke();KSP['flk'+k]=c}

  /* ===== PODER «ROBO GRANDE»: las fichas robadas se incendian y se derriten; los puntos vuelan con fuego a su marcador =====
     (dic 2026, mejorado a pedido del dueño) Primero se calientan las orillas de la ficha y le salen grietas que brillan; luego
     toda se pone al rojo y se escurre como cera; sus gotas caen pesadas a un charco de lava que se forma debajo (con burbujas
     que revientan y ondas donde caen); la ficha se jala de regreso pero ya como costra quemada y el charco se enfría; las
     grietas se vuelven a prender, la costra tiembla y se rompe en pedazos que salen volando: debajo está la ficha de siempre. */
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,bd=o.bd||$('#board'),sc=o.sc||$('#ts'+t),tm=o.sc?(o.sc.closest&&o.sc.closest('.vt-tm'))||o.sc:$('#tm'+t),gm=()=>o.gm||GM();
    /* o.bd/o.sc/o.tiles/o.gm/o.vit/o.onBack: para la vitrina del set (j_vit.js), que trae su propio tablerito */
    const tiles=o.tiles?o.tiles.slice(0,6):R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null).filter(e=>e&&e.offsetWidth>0):[];
    if(o.lite||!bd){const F=fxLay('pw-lava'),v=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 55%,rgba(255,150,60,.35),rgba(255,70,10,.2) 55%,rgba(120,20,0,.05))');
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1700});kSnd('lava:explosion',0,.8);if(!o.vit)fxHoldCinta(0,'fx-fire fx-lava');
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.25},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.6},{filter:'none'}],{duration:1700,fill:'none'}));
      setTimeout(()=>{fxDone(F);res()},1800);return}
    const F=fxLay('pw-lava'),E=kFx(F),END=4600,SH=3650,t0=kNow(),br=fxRect(bd),bc=[br.left+br.width/2,br.top+br.height/2],sid=(Date.now()%1e6).toString(36);
    kSnd('lava:carga',0,.7);kSnd('lava:explosion',650,1.1);kSnd('lava:aliento',900,.75);
    later(650,()=>{E.flash(bc[0],bc[1],.95,700);kQuake([F].concat(gm()),14,1050,1.7,.85,gm())});
    /* cada ficha: su filtro (derretir + al rojo + brillo), sus grietas, su charco y sus gotas */
    const T=tiles.map((el,i)=>{const w=el.offsetWidth,h=el.offsetHeight,K=2.1,M=meltMap(w,h,K),f=meltFilt('fxm'+sid+i,w,h,M,K),ov=cracks(w,h);el.appendChild(ov);el.style.filter=`url(#fxm${sid}${i})`;el.style.zIndex='6';
      const bs0=getComputedStyle(el).boxShadow,bs=bs0&&bs0!=='none'?bs0+',':'',tf=getComputedStyle(el).transform,tf0=tf&&tf!=='none'?tf+' ':'';
      /* las orillas se calientan primero (de rojo oscuro a naranja) */
      const eg=kA(el,[{boxShadow:bs+'inset 0 0 0 0 rgba(120,20,4,0)'},{boxShadow:bs+'inset 0 0 0 3px rgba(122,20,4,.95),inset 0 0 14px 2px rgba(255,60,0,.5)',offset:.3},
        {boxShadow:bs+'inset 0 0 0 4px rgba(255,180,70,1),inset 0 0 26px 6px rgba(255,140,30,.85)',offset:.7},{boxShadow:bs+'inset 0 0 0 4px rgba(255,180,70,1),inset 0 0 26px 6px rgba(255,140,30,.85)'}],{duration:900,delay:kR(0,120)});
      return{el,w,h,f,M,ov,eg,bs0,tf0,dp:f.querySelector('feDisplacementMap'),ca:f.querySelector('[result=a]'),cb:f.querySelector('[result=b]'),co:f.querySelector('feComposite:not([result])'),P:[...ov.querySelectorAll('path')],dt:kR(0,140),sh:0}});
    /* UN CHARCO POR COLUMNA, debajo de la ficha de más abajo (las fichas van pegadas: la lava de todas escurre hasta ahí) */
    const COL=[];T.forEach(z=>{const r=fxRect(z.el),k=Math.round((r.left+r.width/2)/20);let c=COL.find(q=>Math.abs(q.k-k)<=1);
      if(!c){const pc=[];for(let j=0;j<7;j++){let a=kR(0,6.28),u=kR(0,.3),P=[[Math.cos(a)*u,Math.sin(a)*u]];for(let n=0;n<4;n++){a+=kR(-.8,.8);u=Math.min(.95,u+kR(.15,.3));P.push([Math.cos(a)*u,Math.sin(a)*u])}pc.push(P)}
        c={k,T:[],fill:0,drops:[],bub:[],rip:[],pc,sh:0};COL.push(c)}c.T.push(z);z.c=c});
    const undo=fxUndo(()=>T.forEach(z=>{z.el.style.filter='';z.el.style.zIndex='';try{z.eg&&z.eg.cancel()}catch(e){}z.ov.remove();z.f.remove()}));
    /* los puntos: esperan a que la ficha ya esté ardiendo y vuelan con estela de fuego */
    let chip=null,lp=null,landed=0;if(!o.vit){fxHoldFly(1500,el=>{chip=el;if(el)el.classList.add('fx-fire')});fxHoldCinta(SH,'fx-fire fx-lava')}
    const land=()=>{const r=fxRect(sc||tm),cx=r.left+r.width/2,cy=r.top+r.height/2;E.flash(cx,cy,.7,600);kSnd('lava:pisoton',0,.9);
      for(let k=0;k<36;k++)spark(E,cx,cy,520);for(let k=0;k<14;k++)flame(E,cx+kR(-30,30),cy,1.6,1.3);if(tm)kA(tm,[{boxShadow:'0 0 0 0 rgba(255,120,30,0)'},{boxShadow:'0 0 0 6px rgba(255,170,60,.9),0 0 60px 20px rgba(255,100,20,.7)',offset:.2},{boxShadow:'0 0 0 0 rgba(255,120,30,0)'}],{duration:1100,fill:'none'});
      kQuake(gm(),6,380)};
    function later(ms,f){setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms)}
    /* la costra se rompe: la ficha de siempre aparece debajo, con un brillo tibio que se apaga */
    const shatter=z=>{z.sh=1;try{z.eg&&z.eg.cancel()}catch(e){}z.el.style.filter='';z.ov.style.opacity='0';
      const r=fxRect(z.el),q=r.height/36,n=Math.min(46,Math.round(r.width*r.height/700)+10);
      for(let k=0;k<n;k++){const x=kR(r.left,r.right),y=kR(r.top,r.bottom),a=Math.atan2(y-(r.top+r.height/2),x-(r.left+r.width/2))+kR(-.5,.5),sp=kR(120,420);
        E.p({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6-kR(120,320),g:1500,dr:.4,life:kR(750,1200),s:kR(5,12)*q,a:1,fo:2.5,spr:'flk'+(k%3),op:'source-over',rt:kR(0,6),rs:kR(-.014,.014)})}
      for(let k=0;k<26;k++)spark(E,kR(r.left,r.right),kR(r.top,r.bottom),380);
      for(let k=0;k<6;k++)smoke(E,kR(r.left,r.right),r.top+r.height*.4,q,.38);
      E.flash(r.left+r.width/2,r.top+r.height/2,.45,500);
      kA(z.el,[{boxShadow:(z.bs0&&z.bs0!=='none'?z.bs0+',':'')+'0 0 0 3px rgba(255,200,110,.95),0 0 34px 10px rgba(255,120,30,.75)',filter:'brightness(1.35) sepia(.3)'},{boxShadow:z.bs0||'none',filter:'none'}],{duration:900,fill:'none',easing:'ease-out'});
      /* el charco también se rompe */
      const c=z.c;if(c&&!c.sh&&c.fill>.05&&c.g){c.sh=1;const[px,py,rx,ry]=c.g;
        for(let k=0;k<22;k++){const u=kR(-1,1);E.p({x:px+u*rx,y:py+kR(-1,1)*ry,vx:u*kR(40,200),vy:-kR(150,420),g:1500,dr:.4,life:kR(600,1000),s:kR(4,10)*q,a:1,fo:2.5,spr:'flk'+(k%3),op:'source-over',rt:kR(0,6),rs:kR(-.014,.014)})}}};
    let shk=0;
    E.d((x,tt,dt)=>{const a=tt-t0;if(a>END){undo();return false}
      if(o.vit&&!landed&&a>1650){landed=1;land();try{o.onBack&&o.onBack()}catch(e){}}
      const heat=sm(kC((a-250)/700,0,1))*(1-sm(kC((a-2400)/900,0,1))),chr=.85*sm(kC((a-2500)/600,0,1)),
        melt=ezio(kC((a-550)/1450,0,1))*(1-ezio(kC((a-2450)/1000,0,1))),crk=kC((a-150)/700,0,1),cool=kC((a-2400)/1000,0,1),rl=kC((a-3200)/450,0,1),
        fire=kC((a-200)/300,0,1)*(1-kC((a-2300)/700,0,1)),pcool=kC((a-2600)/900,0,1),pgone=kC((a-SH)/650,0,1);
      E.bl=Math.max(E.bl,.5*heat+.12*(1-pgone));E.lc=bc;
      /* la costra tiembla antes de romperse */
      if(!shk&&a>SH-380){shk=1;T.forEach(z=>{if(z.el.isConnected)kA(z.el,[0,1,2,3,4,5,6,7,8].map(k=>({transform:z.tf0+(k===8?'translate(0,0)':`translate(${kR(-2.5,2.5).toFixed(1)}px,${kR(-1.5,1.5).toFixed(1)}px)`)})),{duration:380,fill:'none',easing:'linear'})})}
      if(a>SH)T.forEach(z=>{if(!z.sh&&z.el.isConnected)shatter(z)});
      /* EL CHARCO de cada columna (con sus gotas que caen, burbujas y ondas) */
      COL.forEach(c=>{const zs=c.T.filter(z=>z.el.isConnected);if(!zs.length)return;let lo=null;zs.forEach(z=>{const r=fxRect(z.el);if(!lo||r.bottom>lo.bottom)lo=r});
        const r=lo,q=r.height/36,px=r.left+r.width/2,py=r.bottom+r.height*.42;if(dt>0&&melt>.2&&heat>.3)c.fill=Math.min(1.2,c.fill+dt*.16*melt*Math.min(3,zs.length));
        const fe=Math.min(1,c.fill),rx=r.width*.5*(.3+.85*fe),ry=Math.max(7,r.height*.27)*(.55+.55*fe),hot=1-pcool,pa=1-pgone;c.g=[px,py,rx,ry];
        if(fe>.02&&pa>0){x.save();x.translate(px,py);x.scale(1,ry/rx);
          x.globalCompositeOperation='lighter';x.globalAlpha=.5*hot*fe*pa;const gi=kSpr('glow');x.drawImage(gi,-rx*1.7,-rx*1.7,rx*3.4,rx*3.4);
          x.globalCompositeOperation='source-over';x.globalAlpha=pa*Math.min(1,fe*3);let g=x.createRadialGradient(0,0,0,0,0,rx);
          g.addColorStop(0,kMix([255,246,200],[70,30,20],pcool));g.addColorStop(.35,kMix([255,194,58],[52,22,15],pcool));g.addColorStop(.72,kMix([255,106,18],[36,15,10],pcool));g.addColorStop(1,kMix([184,36,10],[24,10,7],pcool));
          x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();
          /* costra con grietas que brillan cuando se enfría */
          if(pcool>0){x.globalCompositeOperation='lighter';x.globalAlpha=pa*Math.min(1,pcool*2)*(.55+.45*rl);x.strokeStyle=rl>.2?'#ffd27a':'#ff7a1a';x.lineWidth=2.2*rx/ry*.5;x.lineCap='round';
            c.pc.forEach(P=>{x.beginPath();P.forEach((p,k)=>k?x.lineTo(p[0]*rx,p[1]*rx):x.moveTo(p[0]*rx,p[1]*rx));x.stroke()})}
          x.restore();
          /* burbujas que crecen y revientan */
          if(dt>0&&hot>.4&&Math.random()<dt*6*fe)c.bub.push({u:kR(-.75,.75),v:kR(-.4,.4),r:kR(3,7)*q,t:a,l:kR(450,900)});
          c.bub=c.bub.filter(b=>{const u=(a-b.t)/b.l,bx=px+b.u*rx,by=py+b.v*ry;if(u>=1){for(let k=0;k<4;k++)E.p({x:bx,y:by,vx:kR(-60,60),vy:-kR(80,220),g:900,life:kR(250,450),s:kR(1.5,2.8),tr:.03,col:'#ffd27a',spr:'spark'});
              E.p({x:bx,y:by,life:300,s:b.r*2.2,s1:b.r*3.5,a:.8,spr:'glow'});return false}
            const rr=b.r*Math.sqrt(u);x.globalCompositeOperation='source-over';x.globalAlpha=pa*.95;const gb=x.createRadialGradient(bx-rr*.3,by-rr*.3,0,bx,by,rr);gb.addColorStop(0,'#fffbe6');gb.addColorStop(.6,'#ffc23a');gb.addColorStop(1,'#d9480f');
            x.fillStyle=gb;x.beginPath();x.arc(bx,by,rr,0,7);x.fill();x.strokeStyle='rgba(120,24,4,.7)';x.lineWidth=1;x.stroke();return true});
          /* ondas donde caen las gotas */
          c.rip=c.rip.filter(w=>{const u=(a-w.t)/420;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*.8*pa;x.strokeStyle='#ffe08a';x.lineWidth=1.6;
            const rr=w.s*(1+3*u);x.beginPath();x.ellipse(w.x,py+w.y,rr,rr*ry/rx,0,0,7);x.stroke();return true});
          if(dt>0&&hot>.5&&Math.random()<dt*3*fe)smoke(E,px+kR(-.6,.6)*rx,py,q,.3)}
        /* las gotas caen (por enfrente de las fichas de abajo) hasta el charco */
        c.drops=c.drops.filter(d=>{d.vy+=1700*dt;d.y+=d.vy*dt;const yl=py+kR(-.3,.3)*ry;
          if(d.y>=yl){c.fill=Math.min(1.2,c.fill+.03);c.rip.push({x:d.x,y:d.y-py,s:d.s*1.4,t:a});for(let k=0;k<4;k++)E.p({x:d.x,y:yl,vx:kR(-70,70),vy:-kR(90,240),g:1300,life:kR(250,480),s:kR(1.6,3),tr:.025,col:'#ffb040'});return false}
          const L=d.s*(1.2+d.vy/380);x.globalCompositeOperation='lighter';x.globalAlpha=1;const gd=x.createLinearGradient(d.x,d.y-L*2,d.x,d.y+d.s);gd.addColorStop(0,'rgba(255,90,10,0)');gd.addColorStop(.55,'#ff8a20');gd.addColorStop(1,'#fff0b0');
          x.fillStyle=gd;x.beginPath();x.ellipse(d.x,d.y-L*.6,d.s*.8,L,0,0,7);x.fill();x.beginPath();x.arc(d.x,d.y,d.s,0,7);x.fill();return true})});
      T.forEach(z=>{if(!z.el.isConnected)return;const r=fxRect(z.el),kk=r.width/z.w,q=r.height/36;
        if(!z.sh){const hh=Math.max(0,heat*(.92+.08*Math.sin(a*.03+z.dt)));
          z.dp.setAttribute('scale',(z.h*1.6*melt).toFixed(1));z.ca.setAttribute('k2',(1-hh).toFixed(3));z.ca.setAttribute('k3',hh.toFixed(3));
          z.cb.setAttribute('k2',(1-chr).toFixed(3));z.cb.setAttribute('k3',chr.toFixed(3));z.co.setAttribute('k3',(1.15*hh+.5*rl).toFixed(3));
          /* color de las grietas: blanco caliente → naranja → rojo apagado, y se vuelven a prender antes de romperse */
          const c0=cool<.5?[255,240-300*cool,170-300*cool]:[255-400*(cool-.5),90-140*(cool-.5),20-20*(cool-.5)],col=`rgb(${[0,1,2].map(k=>Math.round(c0[k]+([255,236,170][k]-c0[k])*rl)).join(',')})`;
          z.P.forEach((p,k)=>{p.setAttribute('stroke-dashoffset',(1-kC(crk*1.4-k*.06,0,1)).toFixed(3));if(k%2)p.style.stroke=col;else p.style.strokeWidth=(5+5*rl).toFixed(1)})}
        /* GOTAS pesadas que se sueltan de las puntas que cuelgan y caen al charco */
        if(!z.sh&&dt>0&&melt>.3&&a<2600)z.M.sp.forEach(s=>{if(Math.random()>dt*1.6*melt)return;const drop=z.h*1.6*melt*.5*z.M.dl[Math.min(z.w-1,Math.max(0,s[0]|0))]*kk;
          z.c.drops.push({x:r.left+s[0]*kk,y:r.bottom+drop-3,vy:kR(20,80),s:kR(3.2,5.2)*q})});
        if(z.sh||dt<=0)return;
        for(let n=Math.floor(dt*(34+r.width*.12)*fire+Math.random());n>0;n--)flame(E,kR(r.left+6,r.right-6),r.top+r.height*kR(.15,.6),q,1);
        for(let n=Math.floor(dt*7*(fire+.5*chr)+Math.random()*.6);n>0;n--)smoke(E,kR(r.left,r.right),r.top+r.height*.2,q,.42);
        if(Math.random()<dt*3*fire)spark(E,kR(r.left,r.right),r.top+r.height*.5,260);
        if(rl>0&&Math.random()<dt*14*rl)spark(E,kR(r.left,r.right),kR(r.top,r.bottom),160)});
      /* la estela de los puntos y cuando llegan a su marcador */
      if(chip){if(chip.isConnected){const r=fxRect(chip),cx=r.left+r.width/2,cy=r.top+r.height/2;if(lp&&dt>0){const vx=(cx-lp[0])/dt,vy=(cy-lp[1])/dt;
          for(let n=Math.floor(dt*120+Math.random());n>0;n--){const u=Math.random();E.p({x:cx-vx*dt*u+kR(-8,8),y:cy-vy*dt*u+kR(-8,8),vx:-vx*.08+kR(-30,30),vy:-vy*.08-kR(20,80),life:kR(300,600),s:kR(10,20),s1:3,a:.95,fl:1,spr:'flame'})}
          if(Math.random()<dt*20)spark(E,cx,cy,200)}lp=[cx,cy]}
        else if(!landed){landed=1;land()}}
      return true});
    later(SH,()=>kSnd('lava:pisoton',0,.6));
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
  const GM0=()=>[$('#game'),$('#bgstage')].filter(Boolean),PC=['#21ffcf','#2dffa8','#3dff8a','#7dff4a','#c6ff4e','#efff7a'],ez=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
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

  /* los colores de los ecos, como en el poder de verdad: van recorriendo el arcoíris del aguamarina al amarillo (u de 0 a 1) */
  const HUE=u=>Math.round(132-118*u),EC=u=>`hsl(${Math.round(168-112*u)},100%,${Math.round(58+12*u)}%)`;
  const GLW=u=>`sepia(1) saturate(5) hue-rotate(${HUE(u)}deg) brightness(1.18)`,ECa=(u,a)=>`hsla(${Math.round(168-112*u)},100%,${Math.round(58+12*u)}%,${a})`;
  /* un eco «de luz»: la copia se queda solo con su contorno de color, sus letras y sus dibujos teñidos (sin rellenos: así muchos
     ecos encimados se leen como fotogramas y no como un bloque) */
  const wire=(c,u)=>{const col=EC(u),hf=`sepia(1) saturate(4) hue-rotate(${HUE(u)}deg) brightness(1.15)`;
    [c,...c.querySelectorAll('*')].forEach(z=>{const s=z.style;if(!s)return;if(/url\(/.test(s.backgroundImage||'')&&z!==c){s.filter=hf;s.opacity='.55'}else{s.backgroundColor='transparent';s.backgroundImage='none'}
      s.boxShadow='none';s.textShadow=`0 0 8px ${col}`;s.color=col;s.webkitTextFillColor=col;s.borderColor=ECa(u,.5);s.outline='none'});
    if(c.tagName==='IMG'||c.tagName==='svg')c.style.filter=hf;
    c.style.background=ECa(u,.07);c.style.boxShadow=`0 0 0 2px ${col},0 0 16px ${ECa(u,.85)},inset 0 0 16px ${ECa(u,.45)}`;c.style.filter='none';return c};
  /* la paleta de los ecos como en el poder de verdad (dic 2026, el dueño mandó la imagen): u=0 el más nuevo (junto al original)
     rosa-morado → morado → azul → u=1 el más viejo, cian claro */
  const SVC=[[300,88,60],[274,86,64],[240,90,66],[208,92,66],[188,90,76]];
  const SV=(u,a,dl)=>{u=Math.max(0,Math.min(1,u));const f=u*(SVC.length-1),i=Math.min(SVC.length-2,Math.floor(f)),t=f-i,A=SVC[i],B=SVC[i+1];
    const h=Math.round(A[0]+(B[0]-A[0])*t),s=Math.round(A[1]+(B[1]-A[1])*t),l=Math.min(96,Math.round(A[2]+(B[2]-A[2])*t)+(dl||0));return a==null?`hsl(${h},${s}%,${l}%)`:`hsla(${h},${s}%,${l}%,${a})`};
  /* un eco «silueta»: la copia teñida de su color (relleno de color medio transparente, contorno claro, letras claras): muchos
     encimados se ven como la fila de fotogramas del poder */
  const sil=(c,u,fa)=>{const col=SV(u),lt=SV(u,null,24),h=Math.round(SVC[0][0]+(SVC[4][0]-SVC[0][0])*Math.max(0,Math.min(1,u))),hf=`sepia(1) saturate(5) hue-rotate(${h-38}deg) brightness(1.05)`;
    [c,...c.querySelectorAll('*')].forEach(z=>{const s=z.style;if(!s)return;if(/url\(/.test(s.backgroundImage||'')&&z!==c){s.filter=hf;s.opacity='.7'}else{s.backgroundColor='transparent';s.backgroundImage='none'}
      s.boxShadow='none';s.textShadow='none';s.color=lt;s.webkitTextFillColor=lt;s.borderColor=SV(u,.6,10);s.outline='none'});
    if(c.tagName==='IMG'||c.tagName==='svg')c.style.filter=hf;
    c.style.background=SV(u,fa==null?.42:fa);c.style.boxShadow=`0 0 0 2px ${lt},0 0 10px ${SV(u,.55)}`;c.style.filter='none';return c};
  /* el letrero de los puntos llega «corriendo» y deja 7 ecos de sí mismo (copias con solo su contorno, cada una un poco más
     atrasada y de otro color) */
  const ribEcho=r=>{if(!r||fxLite())return;const ban=r.parentElement;if(!ban)return;ban.classList.add('pp-ban');const E=[];
    ['e1','e2','e3','e4','e5','e6','e7'].forEach(k=>{const c=r.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));c.classList.add('rib-pe',k);c.setAttribute('aria-hidden','true');ban.insertBefore(c,r);E.push(c)});
    setTimeout(()=>{E.forEach(c=>c.remove());ban.classList.remove('pp-ban')},2600)};
  /* ===== EL RASTRO «SANDEVISTAN» (v7, dic 2026, lo pidió el dueño: «primero llega dejando sus ecos y ya que llega, sus ecos
     llegan después; fluido») — el mismo modelo de las letras (wrPapuIn), que le gustaron:
     el original hace su recorrido (arranca rápido y frena suave) y va soltando un eco cada EI ms que se queda CONGELADO donde
     pasó. El color de cada eco va por su edad, como en la imagen que mandó: rosa-morado el que va junto al original → morado →
     azul → cian claro el más lejano (se le pinta rosa-morado con sil(..,0) y se va corriendo el tono con hue-rotate). Cuando el
     original llega, el tiempo sigue lento y sus ecos TERMINAN EL RECORRIDO a la misma velocidad y se le juntan uno por uno (el
     más cercano primero, el más lejano al final). Cuadros clave cada 60-90 ms para que se vea fluido.
     o: {D duración total (todo va con offsets sobre D), t0 sale, TR tarda en llegar, CT lo que tarda el eco más lejano en
     alcanzarlo, EI, gap (mínimo avance entre ecos, en p), FAR (en p: desde qué distancia el eco ya es cian), pos(p) → transform,
     mkE() → eco nuevo (ya teñido y en su capa, opacity 0), an(el,cuadros), ez}. Regresa [{e,p,tm}] (tm: cuándo se junta). */
  const trail=o=>{const{D,t0,TR,CT,EI,gap,FAR,pos,mkE,an,ez}=o,tL=t0+TR,out=[];let lp=-1;
    const lead=t=>t<=t0?0:t>=tL?1:ez((t-t0)/TR);
    for(let t=t0+EI;t<tL-EI*.5;t+=EI){const p=lead(t);if(p-lp<gap)continue;lp=p;
      const tm=tL+Math.max(.04,1-p)*CT,e=mkE();out.push({e,p,tm});
      const pe=x=>x<tL?p:Math.min(1,p+(x-tL)/CT);
      const S=(x,ov)=>{const u=Math.min(1,Math.max(0,(lead(x)-pe(x))/FAR));return Object.assign({_t:x,transform:pos(pe(x)),opacity:+(.95-.5*u).toFixed(3),filter:`hue-rotate(${(-112*u).toFixed(1)}deg) brightness(${(1+.25*u).toFixed(3)})`},ov||{})};
      const L=[S(t,{opacity:0}),S(t+35,{opacity:1,filter:'hue-rotate(0deg) brightness(1.7)'})];
      for(let x=t+110;x<tL;x+=90)L.push(S(x));L.push(S(tL));
      for(let x=tL+60;x<tm-25;x+=60)L.push(S(x));
      L.push(S(tm-25,{opacity:1,filter:'hue-rotate(0deg) brightness(1.6)'}),S(tm,{opacity:0}));
      let pt=-1;const K=[];L.forEach(k=>{if(k._t<pt)return;pt=k._t;const f=Math.max(0,Math.min(1,k._t/D));delete k._t;k.offset=+f.toFixed(5);K.push(k)});
      K.unshift(Object.assign({},K[0],{offset:0,opacity:0}));K.push(Object.assign({},K[K.length-1],{offset:1,opacity:0}));
      an(e,K)}
    return out};
  const ez7=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),2.6);

  /* ===== ROBO GRANDE «Robo en cámara lenta» (v7) =====
     1) se activa: todo va lento y se pone verde.
     2) cada ficha robada se despega (una copia verde) y viaja en línea recta hasta el marcador de quien robó, dejando sus ecos
        congelados en el camino (rosa-morado junto a ella → cian claro el más lejano); en el tablero queda apagadita.
     3) llega y se queda brillando en la orilla del marcador; entonces sus ecos terminan el recorrido y se le juntan uno por uno.
     4) el tiempo regresa de golpe: la ficha se mete al marcador y salen los puntos con su estela. */
  /* o.bd/o.sc/o.tiles/o.gm: para la vitrina del set (j_vit.js), que trae su propio tablerito; o.vit: sin los puntos que vuelan
     ni el letrero del juego; o.onBack: se llama cuando el tiempo regresa */
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,bd=o.bd||$('#board'),sc=o.sc||$('#ts'+t)||$('#tm'+t),GM=()=>o.gm||GM0();
    const tiles=o.tiles?o.tiles.slice(0,6):R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null).filter(e=>e&&e.offsetWidth>0).slice(0,6):[];
    if(o.lite||!bd||!sc){const F=fxLay('pw-papu'),v=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.08),rgba(4,40,22,.45) 75%)');
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1600});if(!o.vit)fxHoldCinta(0,'fx-papu');if(o.onBack)setTimeout(o.onBack,1100);
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(4) hue-rotate(70deg) brightness(1.2)',offset:.25},{filter:'sepia(1) saturate(4) hue-rotate(70deg) brightness(1.2)',offset:.6},{filter:'none'}],{duration:1600,fill:'none'}));
      setTimeout(()=>{fxDone(F);res()},1700);return}
    const F=fxLay('pw-papu'),br=fxRect(bd),bc=[br.left+br.width/2,br.top+br.height/2],S=fxRect(sc),sx=S.left+S.width/2,sy=S.top+S.height/2;
    /* tiempos: T0 se activa; cada ficha sale GAP después de la anterior; TR lo que tarda en llegar; CT lo que tarda su eco más lejano en alcanzarla */
    const T0=420,GAP=200,TR=1500,CT=820,n=tiles.length;
    /* la copia lleva su estilo calculado ya puesto (fuera de #board pierde sus reglas: las palabras se juntaban) */
    const inl=(a,b)=>{const cs=getComputedStyle(a);let t='';for(let i=0;i<cs.length;i++){const p=cs[i];if(/^(transition|animation)/.test(p))continue;t+=p+':'+cs.getPropertyValue(p)+';'}
      b.style.cssText=t+'transition:none;animation:none';for(let i=0;i<a.children.length&&i<b.children.length;i++)inl(a.children[i],b.children[i])};
    /* si la ficha se ve más grande o más chica que su tamaño de verdad (la vitrina con zoom, una pantalla escalada), la copia va
       en una cajita de su tamaño en pantalla y adentro escalada, para que sus letras no se descuadren */
    const twin=(el,r,base)=>{let c;if(base)c=base.cloneNode(true);else{c=el.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));inl(el,c);
        const w0=el.offsetWidth||r.width,k=w0?r.width/w0:1;if(Math.abs(k-1)>.01){const h0=el.offsetHeight||r.height,wr=document.createElement('div');
          c.style.position='absolute';c.style.left='0';c.style.top='0';c.style.width=w0+'px';c.style.height=h0+'px';c.style.margin='0';c.style.transformOrigin='0 0';c.style.transform=`scale(${k.toFixed(4)})`;wr.appendChild(c);c=wr}}
      c.style.position='absolute';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.width=r.width+'px';c.style.height=r.height+'px';c.style.margin='0';c.style.transformOrigin='50% 50%';c.style.pointerEvents='none';c.style.filter='';c.style.boxShadow='';c.style.opacity='';
      F.appendChild(c);return c};
    /* primero se calcula el recorrido de cada ficha para saber cuándo regresa el tiempo */
    const P=tiles.map((el,i)=>{const r=fxRect(el),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=sx-cx,dy=sy-cy,dist=Math.hypot(dx,dy)||1;
      /* hasta dónde llega (a la orilla del marcador, sin meterse) y qué tan chica queda al final */
      const sF=Math.max(.32,Math.min(.7,(S.height*1.6)/(r.height||1))),U1=Math.max(.6,1-(Math.min(S.width,S.height)*.35+r.height*sF*.5)/dist);
      const t0=T0+i*GAP+220;return{el,r,cx,cy,dx,dy,dist,sF,U1,t0,A:t0+TR,Z:t0+TR+CT}});
    const LAST=P.reduce((m,p)=>Math.max(m,p.Z),T0+900),TB=LAST+140,END=TB+800,fu=x=>Math.max(0,Math.min(.999,x/END));
    /* 1) se activa: el tiempo va lento */
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.05),rgba(4,40,22,.4) 72%,rgba(2,24,12,.62))');
    kA(tint,[{opacity:0},{opacity:1,offset:fu(260)},{opacity:1,offset:fu(TB)},{opacity:0,offset:fu(TB+380)},{opacity:0}],{duration:END,easing:'linear'});
    GM().forEach(g=>kA(g,[{filter:'none'},{filter:GF,offset:fu(260)},{filter:GF,offset:fu(TB)},{filter:'none',offset:fu(TB+300)},{filter:'none'}],{duration:END,easing:'linear',fill:'none'}));
    ring(F,bc[0],bc[1],'#3dff8a',0,700);scan(F,60,520);hud(F,[fu(260),fu(TB),fu(TB+300),END],null);
    function Tm0(ms,f){setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms)}
    const GL='sepia(1) saturate(4) hue-rotate(72deg) brightness(1.3) drop-shadow(0 0 10px #3dff8a)',DIM='grayscale(1) brightness(.45)';
    P.forEach(p=>{const{el,r,dx,dy,dist,sF,U1,t0}=p;
      /* en línea recta: q=0 la ficha y q=1 la orilla del marcador (U1 del camino), cada vez más chica */
      const at=q=>`translate(${(dx*U1*q).toFixed(1)}px,${(dy*U1*q).toFixed(1)}px) scale(${(1-(1-sF)*q).toFixed(3)})`;
      /* la ficha del tablero: brilla en verde al activarse; cuando se despega se queda apagadita y al regresar el tiempo vuelve */
      kA(el,[{filter:'none',opacity:1},{filter:GL,opacity:1,offset:fu(t0-160)},{filter:GL,opacity:1,offset:fu(t0)},{filter:DIM,opacity:.55,offset:fu(t0+120)},{filter:DIM,opacity:.55,offset:fu(TB)},{filter:'none',opacity:1,offset:fu(TB+200)},{filter:'none',opacity:1}],{duration:END,easing:'linear',fill:'none'});
      const base=twin(el,r);base.remove();
      /* 2) el rastro: la ficha viaja y suelta sus ecos; 3) al llegar, los ecos terminan el recorrido y se le juntan */
      const E=trail({D:END,t0,TR,CT,EI:40,gap:Math.max(8,r.height*.22)/(dist*U1),FAR:.55,pos:at,ez:ez7,
        mkE:()=>{const e=twin(el,r,base);sil(e,0,.26);e.style.opacity='0';return e},an:(e,K)=>kA(e,K,{duration:END,easing:'linear',fill:'both'})});
      /* la ficha de verdad (una copia en verde) encima de sus ecos: sale, frena suave en la orilla del marcador, ahí brilla
         mientras le llegan sus ecos y cuando el tiempo regresa se mete al marcador */
      const g=twin(el,r,base);g.style.filter=GL;g.style.opacity='0';
      const K=[{transform:at(0),opacity:0,offset:0},{transform:at(0),opacity:0,offset:fu(t0-1)}];
      for(let k=0;k<=40;k++){const s2=k/40,v=Math.pow(1-s2,1.6);K.push({transform:at(ez7(s2)),opacity:1,filter:`${GL} brightness(${(1+.6*v).toFixed(2)})`,offset:fu(t0+TR*s2)})}
      E.forEach(q=>K.push({transform:at(1)+' scale(1.08)',opacity:1,filter:`${GL} brightness(1.7)`,offset:fu(q.tm)},{transform:at(1),opacity:1,filter:GL,offset:fu(q.tm+40)}));
      K.sort((a,b)=>a.offset-b.offset);
      K.push({transform:at(1),opacity:1,filter:GL,offset:fu(TB)},{transform:`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${(sF*.45).toFixed(3)})`,opacity:0,filter:`${GL} brightness(2)`,offset:fu(TB+260)},{transform:at(1),opacity:0,offset:1});
      kA(g,K,{duration:END,easing:'linear',fill:'both'});
      /* un destellito en la ficha cuando se despega, y en el marcador cuando llega */
      Tm0(t0,()=>ring(F,p.cx,p.cy,SV(.2),0,420,Math.max(r.width,r.height)*1.4));
      Tm0(p.A,()=>{kA(sc,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.18)',filter:'drop-shadow(0 0 14px #3dff8a) brightness(1.35)',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:480,fill:'none'});
        ring(F,sx,sy,SV(0),0,520,Math.max(S.width,S.height)*2.6)})});
    /* 4) el tiempo regresa de golpe: aro lima, destello y un jalón de color en el juego */
    Tm0(TB,()=>{ring(F,bc[0],bc[1],'#a8ff3e',0,600);ring(F,sx,sy,'#a8ff3e',0,600,Math.max(S.width,S.height)*4);const fl=kP(F,'width:100%;height:100%;background:rgba(214,255,226,.35)');kA(fl,[{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:420});
      kA(sc,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.3)',filter:'drop-shadow(0 0 18px #a8ff3e) brightness(1.5)',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:560,delay:200,fill:'none'});
      GM().forEach(g=>kA(g,[{transform:'translateX(0)'},{transform:'translateX(-8px)',offset:.2},{transform:'translateX(6px)',offset:.45},{transform:'translateX(-2px)',offset:.7},{transform:'translateX(0)'}],{duration:320,fill:'none'}))});
    /* los puntos: salen cuando el tiempo regresó, con su estela de ecos de colores */
    if(o.onBack)Tm0(TB+200,o.onBack);
    if(!o.vit)fxHoldFly(TB,el=>{if(!el)return;el.classList.add('fx-papu');let n2=0;const iv=setInterval(()=>{if(!el.isConnected||n2++>22||!F.isConnected){clearInterval(iv);return}
      const r=el.getBoundingClientRect(),c=SV((n2%10)/10),e=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:999px;border:2px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
      kA(e,[{opacity:.8},{opacity:0}],{duration:460})},35)});
    if(!o.vit)fxHoldCinta(TB,'fx-papu',ribEcho);
    setTimeout(()=>{fxDone(F);res()},END+300)})}

  /* ===== ENTRADA «Modo Papupistan» (mítica, 3.6 s; v7 dic 2026, lo pidió el dueño: primero llega su fila dejando sus ecos y,
     ya que llegó, sus ecos terminan el recorrido y se le juntan) =====
     la sala se pone en cámara lenta (verde, rayita que barre, corchetes de mira); su fila entra desde la izquierda, rápido al
     principio y frenando suave, soltando un eco cada 40 ms que se queda congelado donde pasó (rosa-morado junto a ella → cian
     claro el más lejano). Al llegar se queda brillando y sus ecos la alcanzan uno por uno; el tiempo regresa de golpe (aro lima)
     con una doble imagen de colores. */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},M=x=>Math.max(0,Math.min(.999,x));
    try{o.reveal&&o.reveal()}catch(e){}
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    const t0=ms*.06,TR=ms*.42,CT=ms*.2,tL=t0+TR,TB=tL+CT+ms*.02,B1=TB/ms;
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.04),rgba(4,40,22,.38) 72%,rgba(2,24,12,.55))');
    reg(kA(tint,[{opacity:0},{opacity:1,offset:M(.06)},{opacity:1,offset:M(B1)},{opacity:0,offset:M(B1+.12)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* su fila: brilla desde que llega, más fuerte cada vez que se le junta un eco, y se calma cuando el tiempo regresa */
    reg(kA(el,[{boxShadow:'0 0 0 0 rgba(61,255,138,0)'},{boxShadow:'0 0 0 0 rgba(61,255,138,0)',offset:M(tL/ms-.01)},{boxShadow:`0 0 0 2px ${SV(0,null,12)},0 0 18px 2px ${SV(0,.7)}`,offset:M(tL/ms+.02)},{boxShadow:`0 0 0 3px ${SV(.5,null,14)},0 0 24px 4px ${SV(.5,.7)}`,offset:M(B1-.01)},{boxShadow:'0 0 0 3px #a8ff3e,0 0 26px 4px rgba(61,255,138,.8)',offset:M(B1+.02)},{boxShadow:'0 0 0 2px rgba(61,255,138,.5),0 0 12px 2px rgba(61,255,138,.35)',offset:M(B1+.12)},{boxShadow:'0 0 0 0 rgba(61,255,138,0)'}],{duration:ms,easing:'linear',fill:'none'}));
    if(lite)return;
    const R0=fxRect(el);scan(F,0,ms*.14,reg);hud(F,[M(.06),M(B1),M(B1+.1),ms],reg);
    ring(F,R0.left+R0.width/2,R0.top+R0.height/2,'#3dff8a',0,ms*.22,0,reg);
    /* el camino: desde la izquierda hasta su lugar (p de 0 a 1 ya con su frenado) */
    const Dx=Math.min(R0.left+R0.width*.9,Math.max(320,R0.width*1.7)),X=p=>-Dx*(1-p);
    let base=null;try{base=fxClone(el,R0)}catch(e){}
    const k0=base&&base.__k||1,sc=k0!==1?` scale(${k0.toFixed(4)})`:'',pos=p=>`translateX(${X(p).toFixed(1)}px)`+sc;
    /* el recorrido de la fila: sale de la izquierda (ladeada por la velocidad, con brillo) y frena suave en su lugar */
    const K=[{transform:`translateX(${-Dx}px) skewX(-12deg)`+sc,opacity:0},{transform:`translateX(${-Dx}px) skewX(-12deg)`+sc,opacity:0,offset:M(t0/ms-.001)}];
    for(let k=0;k<=40;k++){const s2=k/40,v=Math.pow(1-s2,1.6);K.push({transform:`translateX(${X(ez7(s2)).toFixed(1)}px) skewX(${(-12*v).toFixed(2)}deg)`+sc,filter:`brightness(${(1+.7*v).toFixed(2)})`,opacity:1,offset:M((t0+TR*s2)/ms)})}
    /* la fila de verdad se queda en su lugar sin verse mientras corre su copia (que va ENCIMA de sus ecos); cuando el tiempo
       regresa aparece ella con un jaloncito */
    const SET=[{transform:'none',opacity:0},{transform:'none',opacity:0,offset:M(B1-.001)},{transform:'translateX(4px)',filter:'brightness(1.4)',opacity:1,offset:M(B1+.02)},{transform:'none',filter:'brightness(1)',opacity:1,offset:M(B1+.05)},{transform:'none',opacity:1}];
    if(!base){K.forEach(k=>{k.transform=k.transform.replace(sc,'')});K.push(...SET.slice(1).map(k=>Object.assign({},k,{opacity:1})));reg(kA(el,K,{duration:ms,easing:'linear',fill:'none'}))}
    if(base){reg(kA(el,SET,{duration:ms,easing:'linear',fill:'none'}));
      /* el rastro: sus ecos congelados en el camino y, ya que llegó, terminan el recorrido y se le juntan */
      const E=trail({D:ms,t0,TR,CT,EI:40,gap:Math.max(12,R0.width*.055)/Dx,FAR:.55,pos,ez:ez7,
        mkE:()=>{const g=base.cloneNode(true);sil(g,0,.1);g.style.opacity="0";F.appendChild(g);return g},
        an:(g,K2)=>reg(kA(g,K2,{duration:ms,easing:'linear',fill:'both'}))});
      /* la copia que corre, encima de sus ecos: llega, brilla cada vez que se le junta uno y al regresar el tiempo se vuelve la
         fila de verdad */
      const ld=base.cloneNode(true);ld.style.opacity='0';F.appendChild(ld);
      E.forEach(q=>K.push({transform:'translateX(0px)'+sc,filter:'brightness(1.45)',opacity:1,offset:M(q.tm/ms)},{transform:'translateX(0px)'+sc,filter:'brightness(1.05)',opacity:1,offset:M((q.tm+50)/ms)}));
      K.sort((x,y)=>(x.offset||0)-(y.offset||0));
      K.push({transform:'translateX(0px)'+sc,filter:'brightness(1.2)',opacity:1,offset:M(B1)},{transform:'translateX(0px)'+sc,opacity:0,offset:M(B1+.005)},{transform:'translateX(0px)'+sc,opacity:0});
      reg(kA(ld,K,{duration:ms,easing:'linear',fill:'both'}));
      /* cada eco que se le junta da un destellito en la orilla de su fila */
      E.forEach((q,i)=>{if(i%3)return;Tm(q.tm,()=>ring(F,R0.left+12,R0.top+R0.height/2,SV(Math.min(1,(1-q.p)*1.6)),0,ms*.08,R0.height*1.6,reg))});
      /* al regresar el tiempo: doble imagen de colores (rosa y aguamarina) que se le junta */
      [['-14px','hue-rotate(-95deg)'],['14px','hue-rotate(60deg)']].forEach(([d,h])=>{const g=base.cloneNode(true);g.style.transform=`translateX(${d})`+sc;g.style.filter=`sepia(1) saturate(6) ${h} brightness(1.3)`;g.style.mixBlendMode='screen';g.style.opacity='0';F.appendChild(g);
        reg(kA(g,[{opacity:0,transform:`translateX(${d})`+sc},{opacity:0,transform:`translateX(${d})`+sc,offset:M(B1)},{opacity:.8,transform:`translateX(${d})`+sc,offset:M(B1+.01)},{opacity:0,transform:'translateX(0px)'+sc,offset:M(B1+.09)},{opacity:0}],{duration:ms,easing:'linear'}))})}
    /* el tiempo regresa de golpe */
    Tm(TB,()=>{ring(F,R0.left+R0.width/2,R0.top+R0.height/2,'#a8ff3e',0,ms*.22,0,reg);const fl=kP(F,'width:100%;height:100%;background:rgba(214,255,226,.3)');reg(kA(fl,[{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:360}))})}
  return{ce:'ce_papu',entMs:3600,ent,st}})();
/* las entradas con marco de cada paquete (ENT.X en tienda.js) */
/* ===================== CAPRINI (regalo, dic 2026; rojo) =====================
   Puro efecto, sin personaje: una IA rebelde que controla los campos electromagnéticos. Todo en ROJO: rayos que recorren los
   bordes, el pulso EMP que apaga las luces un instante y todo «reinicia» con interferencia (cortes, doble imagen, rayitas de
   pantalla vieja). Sin sonidos todavía. */
FXP.capri=(()=>{
  /* rayo quebrado de a→b (con ramitas si br); se vuelve a sortear cada ~60 ms para que chisporrotee */
  const zig=(x0,y0,x1,y1,j,n)=>{let P=[[x0,y0],[x1,y1]];for(let k=0;k<n;k++){const Q=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,o=(Math.random()-.5)*j*L;Q.push([(a[0]+b[0])/2-dy/L*o,(a[1]+b[1])/2+dx/L*o],b)}P=Q}return P};
  const branch=(P,n,len)=>{const B=[];for(let k=0;k<n;k++){const i=1+Math.floor(Math.random()*(P.length-2)),p=P[i],q=P[i+1]||P[i],a=Math.atan2(q[1]-p[1],q[0]-p[0])+(Math.random()<.5?-1:1)*kR(.5,1.1),d=len*kR(.4,1);B.push(zig(p[0],p[1],p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,.5,3))}return B};
  const line=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]))};
  /* el rayo en 3 capas: brillo rojo ancho, rojo y centro casi blanco */
  const bolt=(x,P,w,a)=>{if(!(a>0))return;x.save();x.globalCompositeOperation='lighter';x.lineJoin='round';x.lineCap='round';
    [[w*6,.1,'255,20,45'],[w*2.6,.45,'255,46,66'],[w*1.1,.9,'255,150,160'],[w*.45,1,'255,246,247']].forEach(([lw,al,c])=>{x.lineWidth=lw;x.strokeStyle=`rgba(${c},${Math.min(1,al*a).toFixed(3)})`;line(x,P);x.stroke()});x.restore()};
  /* un punto que da la vuelta al borde de un rectángulo (s de 0 a 1) y el tramo de borde entre s0 y s1, quebrado */
  const per=(R,s)=>{s=((s%1)+1)%1;const W=R.width,H=R.height;let d=s*2*(W+H);if(d<W)return[R.left+d,R.top];d-=W;if(d<H)return[R.right,R.top+d];d-=H;if(d<W)return[R.right-d,R.bottom];d-=W;return[R.left,R.bottom-d]};
  const edge=(R,s0,s1,j)=>{const n=12,P=[];for(let i=0;i<=n;i++){const p=per(R,s0+(s1-s0)*i/n);P.push(i&&i<n?[p[0]+(Math.random()-.5)*j,p[1]+(Math.random()-.5)*j]:p)}return P};
  const ring=(F,x,y,c,d,dur,big,reg,w)=>{const s=big||Math.max(innerWidth,innerHeight)*1.6,e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:${w||3}px solid ${c};box-shadow:0 0 34px ${c},inset 0 0 34px ${c};opacity:0`);
    const a=kA(e,[{transform:'scale(.03)',opacity:0},{transform:'scale(.05)',opacity:1,offset:.06},{transform:'scale(1)',opacity:0}],{duration:dur||650,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});if(reg)reg(a);return e};
  /* onda llena (el golpe del pulso): disco de luz roja que se abre y se apaga */
  const wave=(F,x,y,s,d,dur,reg)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,40,60,0) 55%,rgba(255,60,80,.42) 82%,rgba(255,200,205,.65) 94%,rgba(255,40,60,0));opacity:0`);
    const a=kA(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.12)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||700,delay:d||0,easing:'cubic-bezier(.15,.75,.3,1)',fill:'both'});if(reg)reg(a)};
  /* rayitas de interferencia que cruzan de lado a lado */
  const noise=(F,n,d0,d1,reg,box)=>{const B=box||{left:0,top:0,width:innerWidth,height:innerHeight};for(let k=0;k<n;k++){const y=B.top+kR(.04,.96)*B.height,e=kP(F,`left:${B.left}px;top:${y}px;width:${B.width}px;height:${k%3?2:4}px;background:linear-gradient(90deg,rgba(255,40,60,0),rgba(255,60,80,.6) 20%,rgba(255,232,234,.75) 50%,rgba(255,60,80,.6) 80%,rgba(255,40,60,0));opacity:0`);
    const a=kA(e,[{opacity:0,transform:'translateX(0)'},{opacity:.95,transform:`translateX(${kR(-40,40)}px)`,offset:.3},{opacity:0,transform:`translateX(${kR(-80,80)}px)`}],{duration:kR(90,200),delay:kR(d0,d1),easing:'linear',fill:'both'});if(reg)reg(a)}};
  /* «cortes» de interferencia: copias de un elemento en franjas que se corren de lado (rojas y blancas), como pantalla que falla */
  const slices=(F,el,R,t0,t1,ms,reg,M,amp)=>{let base;try{base=fxClone(el,R)}catch(e){return}const k=base.__k||1,sc=k!==1?` scale(${k.toFixed(4)})`:'',A=amp||R.width*.06;
    const cut=[0];for(let y=0;y<5;y++)cut.push(Math.round(kR(.12,.24)*100*(y+1)));cut[cut.length-1]=100;cut.sort((a,b)=>a-b);
    for(let i=0;i<cut.length-1;i++){const a=cut[i],b=Math.min(100,cut[i+1]);if(b<=a)continue;const c=base.cloneNode(true);c.style.clipPath=c.style.webkitClipPath=`inset(${a}% -20% ${100-b}% -20%)`;
      c.style.filter=i%2?'sepia(1) saturate(6) hue-rotate(-38deg) brightness(1.35)':'brightness(1.9) saturate(0)';c.style.opacity='0';c.style.mixBlendMode='screen';F.appendChild(c);
      const dx=()=>kR(-A,A).toFixed(1),K=[{opacity:0,transform:'translateX(0px)'+sc}];const n=4+Math.floor(Math.random()*3);
      for(let s=0;s<=n;s++){const u=t0+(t1-t0)*s/n;K.push({opacity:s===n?0:kR(.55,.95),transform:`translateX(${s===n?0:dx()}px)`+sc,offset:M(u)})}K.push({opacity:0,transform:'translateX(0px)'+sc});
      reg(kA(c,K,{duration:ms,easing:'steps(1,end)'}))}};

  /* ===== ENTRADA «Apagón» (mítica, ~2.9 s): las luces de la sala parpadean y se apagan; en lo oscuro, rayos rojos recorren el
     borde de su lugar, cada vez más, y se le junta la carga; los rayos se cierran en el centro y la fila PRENDE con
     interferencia (cortes rojos y blancos que se corren de lado, doble imagen, una barra que la escanea), revienta el pulso EMP
     (onda y aros), la sala da un jalón, regresan las luces y le quedan chispazos en el borde. */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},M=x=>Math.max(0,Math.min(.999,x));
    try{o.reveal&&o.reveal()}catch(e){}
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    reg(kA(el,[{boxShadow:'0 0 0 0 rgba(255,40,60,0)'},{boxShadow:'0 0 0 0 rgba(255,40,60,0)',offset:M(.4)},{boxShadow:'0 0 0 3px #ff2a3a,0 0 30px 8px rgba(255,30,50,.9)',offset:M(.46)},{boxShadow:'0 0 0 2px rgba(255,42,58,.7),0 0 16px 3px rgba(255,30,50,.5)',offset:M(.82)},{boxShadow:'0 0 0 0 rgba(255,40,60,0)'}],{duration:ms,easing:'linear',fill:'none'}));
    if(lite){reg(kA(el,[{opacity:1},{opacity:.3,offset:.1},{opacity:1,offset:.18},{opacity:.4,offset:.26},{opacity:1,offset:.34},{opacity:1}],{duration:ms*.6,easing:'linear',fill:'none'}));return}
    const R0=fxRect(el),cx=R0.left+R0.width/2,cy=R0.top+R0.height/2,rad=getComputedStyle(el).borderRadius||'12px',room=o.room||el.parentElement,BIG=Math.max(R0.width,R0.height);
    /* los cortes se preparan antes de tocar la fila (con su estilo de ahorita) */
    slices(F,el,R0,.385,.5,ms,reg,M);
    /* 1) el apagón: las luces parpadean, se van y regresan (con un último parpadeo) */
    const dark=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(26,0,6,.62),rgba(6,0,2,.92) 70%)');F.insertBefore(dark,F.firstChild);
    reg(kA(dark,[{opacity:0},{opacity:.55,offset:M(.03)},{opacity:.08,offset:M(.055)},{opacity:.72,offset:M(.08)},{opacity:.2,offset:M(.1)},{opacity:1,offset:M(.13)},{opacity:1,offset:M(.56)},{opacity:.35,offset:M(.6)},{opacity:.85,offset:M(.62)},{opacity:0,offset:M(.74)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* la carga: luz roja que crece en su lugar mientras está apagado */
    const ch=kP(F,`left:${cx-BIG}px;top:${cy-BIG}px;width:${BIG*2}px;height:${BIG*2}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,220,224,.5),rgba(255,40,60,.32) 30%,rgba(255,20,45,0) 70%);opacity:0`);
    reg(kA(ch,[{opacity:0,transform:'scale(.3)'},{opacity:0,transform:'scale(.3)',offset:M(.16)},{opacity:.9,transform:'scale(.75)',offset:M(.37)},{opacity:.4,transform:'scale(1)',offset:M(.42)},{opacity:0,transform:'scale(1.1)',offset:M(.6)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* 2) su fila: se apaga con las luces y prende con interferencia */
    const rk=x=>`brightness(${x}) sepia(1) saturate(5) hue-rotate(-38deg)`;
    reg(kA(el,[{opacity:1,filter:'none',transform:'none'},{opacity:0,filter:'none',transform:'none',offset:M(.13)},{opacity:0,filter:'none',transform:'none',offset:M(.385)},
      {opacity:1,filter:'brightness(2.4) saturate(0)',transform:'translateX(-12px) skewX(-8deg)',offset:M(.395)},{opacity:.15,filter:rk(1.6),transform:'translateX(9px) skewX(4deg)',offset:M(.41)},
      {opacity:1,filter:rk(1.5),transform:'translateX(-5px)',offset:M(.43)},{opacity:.45,filter:rk(1.3),transform:'translateX(4px) skewX(5deg)',offset:M(.45)},{opacity:1,filter:rk(1.25),transform:'translateX(-2px)',offset:M(.47)},
      {opacity:1,filter:'brightness(1.15) sepia(.5) saturate(2.4) hue-rotate(-38deg)',transform:'none',offset:M(.52)},{opacity:1,filter:'none',transform:'none',offset:M(.72)},{opacity:1,filter:'none',transform:'none'}],{duration:ms,easing:'linear',fill:'none'}));
    /* rayitas de pantalla vieja y la barra que la escanea de arriba a abajo mientras prende */
    const scl=kP(F,`left:${R0.left}px;top:${R0.top}px;width:${R0.width}px;height:${R0.height}px;border-radius:${rad};background:repeating-linear-gradient(0deg,rgba(255,40,60,.28) 0 2px,rgba(0,0,0,0) 2px 5px);opacity:0`);
    reg(kA(scl,[{opacity:0},{opacity:0,offset:M(.385)},{opacity:1,offset:M(.4)},{opacity:.7,offset:M(.5)},{opacity:0,offset:M(.62)},{opacity:0}],{duration:ms,easing:'linear'}));
    const bar=kP(F,`left:${R0.left-6}px;top:${R0.top}px;width:${R0.width+12}px;height:${Math.max(6,R0.height*.14)}px;background:linear-gradient(180deg,rgba(255,40,60,0),rgba(255,236,238,.95) 50%,rgba(255,40,60,0));box-shadow:0 0 18px #ff2a3a;opacity:0`);
    reg(kA(bar,[{opacity:0,transform:'translateY(0)'},{opacity:0,transform:'translateY(0)',offset:M(.4)},{opacity:1,transform:'translateY(0)',offset:M(.41)},{opacity:1,transform:`translateY(${R0.height}px)`,offset:M(.5)},{opacity:0,transform:`translateY(${R0.height}px)`,offset:M(.52)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* 3) rayos rojos (con ramitas) que recorren el borde de su lugar en lo oscuro, cada vez más; justo antes de prender se cierran
       hacia el centro; al prender saltan hacia afuera; chispas que caen de la orilla todo el rato */
    const E=kFx(F),t0=kNow();let bt=-1e9,arcs=[];
    E.d((x,t,dt)=>{const u=(t-t0)/ms;if(u>=1)return false;
      const k=u<.13?0:u<.38?.25+.75*(u-.13)/.25:u<.5?1:u<.8?1-.8*(u-.5)/.3:u<.96?.2*(1-(u-.8)/.16):0;if(k<.02)return true;
      if(t-bt>60){bt=t;arcs=[];const nb=1+Math.round(k*5);for(let i=0;i<nb;i++){const s=(u*1.7+i/nb)%1,l=.05+.14*k,P=edge(R0,s,s+l,5+10*k);arcs.push([P,1.6+1.8*k,.6+.4*Math.random()]);if(k>.5)branch(P,1,R0.height*.6).forEach(B=>arcs.push([B,1,.7]))}
        if(u>.33&&u<.39){for(let m=0;m<3;m++){const p=per(R0,Math.random());arcs.push([zig(p[0],p[1],cx+kR(-8,8),cy+kR(-4,4),.35,4),2.2,1])}}
        if(u>.38&&Math.random()<k*.95){for(let m=0;m<1+(u<.52?3:0);m++){const p=per(R0,Math.random()),a=Math.atan2(p[1]-cy,p[0]-cx)+kR(-.7,.7),d=kR(50,150)*(.5+k),P=zig(p[0],p[1],p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,.42,4);arcs.push([P,1.8,.95]);branch(P,1,d*.5).forEach(B=>arcs.push([B,1,.7]))}}}
      arcs.forEach(b=>bolt(x,b[0],b[1],b[2]*k));
      for(let n=Math.floor(dt*80*k+Math.random()*k);n>0;n--){const p=per(R0,Math.random());E.p({x:p[0],y:p[1],vx:kR(-130,130),vy:kR(-170,40),g:340,dr:.6,life:kR(300,750),s:kR(1.4,3),a:1,spr:'rspark',tr:.025,col:'#ff5a68'})}
      return true});
    /* (dic 2026: se quitaron las «líneas de campo» que giraban alrededor; el dueño dijo que parecían un átomo) */
    /* 4) prende: destello rojo-blanco en su lugar, la onda y los aros del pulso EMP, rayitas en toda la sala y un jalón */
    Tm(ms*.385,()=>{const f=kP(F,`left:${R0.left-40}px;top:${R0.top-40}px;width:${R0.width+80}px;height:${R0.height+80}px;border-radius:28px;background:radial-gradient(closest-side,rgba(255,240,242,.98),rgba(255,40,60,.6) 55%,rgba(255,0,30,0));mix-blend-mode:screen;opacity:0`);
      reg(kA(f,[{opacity:0},{opacity:1,offset:.12},{opacity:0}],{duration:520}));wave(F,cx,cy,Math.max(innerWidth,innerHeight)*1.3,0,ms*.32,reg);ring(F,cx,cy,'#ff2a3a',0,ms*.3,0,reg,4);ring(F,cx,cy,'#ff9aa3',90,ms*.26,0,reg,2);noise(F,10,0,ms*.14,reg);
      for(let n=0;n<70;n++){const a=kR(0,6.28),v=kR(220,720),p=per(R0,Math.random());E.p({x:p[0],y:p[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:200,dr:1.8,life:kR(400,1000),s:kR(1.6,3.4),a:1,tr:.03,col:'#ff5a68',spr:'rspark'})}
      if(room)reg(kA(room,[{transform:'translateX(0)'},{transform:'translateX(-9px)',offset:.2},{transform:'translateX(6px)',offset:.45},{transform:'translateX(-2px)',offset:.7},{transform:'translateX(0)'}],{duration:320,fill:'none'}))});
    /* el primer parpadeo de las luces también trae su interferencia */
    noise(F,6,ms*.02,ms*.12,reg)}

  /* ===== PODER «ROBO GRANDE»: «Reinicio» (dic 2026; lo escogió el dueño de las propuestas: «el reinicio es god». Primero fue el
     poder de MVP; luego pidió que el apagón sea en el robo: «que el apagón no sea en el mvp, que sea en el robo», id capri_st).
     La IA rebelde «reinicia» la pantalla para robarse los puntos:
     1) las fichas robadas fallan (cortes rojos y blancos que se corren de lado, interferencia) y sale «> ROBO DETECTADO».
     2) la pantalla se APAGA como tele vieja: se cierra de arriba y de abajo hasta una raya de luz, la raya se encoge a un
        puntito que brilla y se apaga.
     3) en lo negro, una terminal roja escribe «> REINICIANDO SISTEMA», se llena la barra (con su porcentaje), «> TRANSFIRIENDO
        N PUNTOS…» y «> PUNTOS → <su equipo> ✔».
     4) la pantalla PRENDE: una raya de luz en medio que se abre, destello, interferencia y la pantalla brinca como tele vieja;
        los puntos salen volando a su marcador.
     5) una mira roja se cierra sobre su marcador, revienta una onda, su equipo se queda brillando en rojo con chispazos en el
        borde y «¡SISTEMA REINICIADO!». En modo ligero: las fichas se calientan, la pantalla parpadea y su equipo brilla. */
  function st(o){return new Promise(res=>{const lite=!!o.lite,t=o.t===1?1:0,bd=o.bd||$('#board'),sc=o.sc||$('#ts'+t)||$('#tm'+t);
    /* su marcador (la cajita del equipo que roba) y su animalito, que es lo que se queda brillando */
    const pl=(o.vit?sc&&sc.closest&&sc.closest('.vt-tm'):$('#tm'+t))||sc,av=pl&&(pl.querySelector('.l2-ava,.tav')||pl);
    const tiles=o.tiles?o.tiles.slice(0,6):(typeof R!=='undefined'&&R&&bd)?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null).filter(e=>e&&e.offsetWidth>0).slice(0,6):[];
    if(!pl||!av){if(o.onBack)setTimeout(o.onBack,300);res();return}
    const W=innerWidth,H=innerHeight,tgt=()=>{const r=fxRect(pl);return[r.left+r.width/2,r.top+r.height/2,r.width]};
    const stg=o.vit?[bd&&bd.closest&&bd.closest('.vt-cam')].filter(Boolean):(o.gm||[$('#game'),$('#bgstage')]).filter(e=>e&&e.offsetWidth>0);
    const tn=String(((pl.querySelector('.l2-tn')||pl.querySelector('b')||{}).textContent)||'').trim().toUpperCase().slice(0,18),pts=Math.round(+o.pts||0);
    /* los tiempos (el final depende de lo largo del nombre) */
    const OFF=520,TX=OFF+620,B0=TX+600,BD=650,LT2=pts?'> TRANSFIRIENDO '+pts+' PUNTOS…':'> TRANSFIRIENDO PUNTOS…',T2=B0+BD+40,LM='> PUNTOS → '+(tn||'TU EQUIPO')+' ✔',T3=T2+LT2.length*16+110,TON=T3+LM.length*24+320,AIM=TON+420;
    const F=fxLay('pw-capri'),END=lite?1800:AIM+1550;setTimeout(()=>{fxDone(F);av.classList.remove('fx-mvr');res()},END);
    /* en el juego: los puntos que vuelan y el letrero del robo esperan a que la pantalla prenda */
    if(!o.vit){fxHoldFly(lite?700:TON+260,null);fxHoldCinta(lite?900:AIM+700,'')}
    if(o.onBack)setTimeout(()=>{try{o.onBack()}catch(e){}},lite?900:AIM+420);
    const Tm=(ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);
    const glow=()=>{av.classList.add('fx-mvr')},rk=x=>`brightness(${x}) sepia(.8) saturate(3.5) hue-rotate(-38deg)`;
    if(lite){tiles.forEach(e=>kA(e,[{filter:'none'},{filter:rk(1.6),offset:.5},{filter:'none'}],{duration:900,fill:'none'}));
      const bk=kP(F,'width:100%;height:100%;background:#050001');kA(bk,[{opacity:0},{opacity:.85,offset:.3},{opacity:.85,offset:.6},{opacity:0}],{duration:700,delay:300,fill:'both'});Tm(900,glow);return}
    const E=kFx(F),fs=Math.round(Math.max(16,Math.min(34,H*.042))),MONO='ui-monospace,Menlo,Consolas,"Courier New",monospace';
    /* 1) las fichas robadas fallan y la IA lo detecta */
    tiles.forEach(e=>{const r=fxRect(e);try{slices(F,e,r,0,.95,560,a=>a,x=>Math.max(0,Math.min(.999,x)),r.width*.06)}catch(_){}
      kA(e,[{filter:'none'},{filter:rk(1.5),offset:.3},{filter:'none',offset:.45},{filter:rk(1.8),offset:.7},{filter:'none'}],{duration:560,easing:'steps(1,end)',fill:'none'})});
    noise(F,8,0,500);
    /* dónde va el letrero: en medio de las fichas robadas (o del tablero), para no tapar los marcadores */
    const tb=tiles.length?tiles.map(fxRect).reduce((m,r)=>({l:Math.min(m.l,r.left),r:Math.max(m.r,r.right),t:Math.min(m.t,r.top),b:Math.max(m.b,r.bottom)}),{l:1e9,r:-1e9,t:1e9,b:-1e9}):null,br0=bd?fxRect(bd):fxRect(pl);
    const tag=(x,y,txt,d,dur,big)=>{const e=kP(F,`left:${x}px;top:${y}px;transform:translate(-50%,-50%);padding:${big?'8px 18px':'5px 12px'};border-radius:8px;background:rgba(20,0,4,.88);border:2px solid #ff2a3a;color:#ffe6e9;font:800 ${big?fs*.8:fs*.62}px/1 ${MONO};letter-spacing:.08em;white-space:nowrap;box-shadow:0 0 16px #ff2a3a,inset 0 0 10px rgba(255,42,58,.35);opacity:0`,txt);
      kA(e,[{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.08},{opacity:.6,offset:.12},{opacity:1,offset:.16},{opacity:1,offset:.88},{opacity:0}],{duration:dur,delay:d,fill:'both'});return e};
    tag(tb?(tb.l+tb.r)/2:br0.left+br0.width/2,tb?(tb.t+tb.b)/2:br0.top+br0.height/2,'> ROBO DETECTADO',60,600,1);
    /* 2) se apaga como tele vieja: se cierra de arriba y de abajo hasta una raya; la raya se encoge a un puntito */
    stg.forEach(g=>kA(g,[{filter:'none',transform:'none'},{filter:'brightness(2.2) contrast(1.4)',transform:'scaleY(.55)',offset:.6},{filter:'brightness(3)',transform:'scaleY(.2)'}],{duration:200,delay:OFF,fill:'none'}));
    const half=(top,d,ms,open)=>{const e=kP(F,`left:0;${top?'top':'bottom'}:0;width:100%;height:50.5%;background:#050001;transform-origin:50% ${top?'0':'100%'}`);
      kA(e,open?[{transform:'scaleY(1)'},{transform:'scaleY(0)'}]:[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:ms,delay:d,easing:open?'cubic-bezier(.6,0,.3,1)':'cubic-bezier(.7,0,.9,.6)',fill:'both'});return e};
    const h1=half(1,OFF,190),h2=half(0,OFF,190);
    const bk=kP(F,'width:100%;height:100%;background:#050001;opacity:0');kA(bk,[{opacity:0},{opacity:1}],{duration:10,delay:OFF+200,fill:'both'});
    Tm(OFF+210,()=>{h1.remove();h2.remove()});
    const ln=kP(F,`left:0;top:${H/2-2}px;width:100%;height:4px;background:#fff0f2;box-shadow:0 0 16px #ff2a3a,0 0 40px #ff2a3a;opacity:0`);
    kA(ln,[{opacity:0,transform:'scaleX(1) scaleY(6)'},{opacity:1,transform:'scaleX(1) scaleY(1)',offset:.4},{opacity:1,transform:'scaleX(.004) scaleY(1)',offset:.85},{opacity:0,transform:'scaleX(.004) scaleY(1)'}],{duration:380,delay:OFF+80,easing:'cubic-bezier(.7,0,.3,1)',fill:'both'});
    const dot=kP(F,`left:${W/2-9}px;top:${H/2-9}px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,#fff,#ffd0d5 35%,rgba(255,42,58,.8) 60%,rgba(255,42,58,0));box-shadow:0 0 24px #ff2a3a;opacity:0`);
    kA(dot,[{opacity:0,transform:'scale(1)'},{opacity:1,transform:'scale(1.4)',offset:.15},{opacity:1,transform:'scale(1)',offset:.45},{opacity:0,transform:'scale(.2)'}],{duration:560,delay:OFF+400,easing:'ease-in',fill:'both'});
    /* 3) en lo negro: rayitas de pantalla vieja y la terminal que reinicia */
    const scl=kP(F,'width:100%;height:100%;background:repeating-linear-gradient(0deg,rgba(255,40,60,.07) 0 2px,rgba(0,0,0,0) 2px 5px),radial-gradient(ellipse at 50% 50%,rgba(255,40,60,.06),rgba(0,0,0,0) 70%);opacity:0');
    kA(scl,[{opacity:0},{opacity:1}],{duration:200,delay:OFF+600,fill:'both'});
    const tw=Math.min(W*.82,fs*24),tx=kP(F,`left:${W/2-tw/2}px;top:${H/2-fs*2.6}px;width:${tw}px;color:#ff5a68;font:800 ${fs}px/1.55 ${MONO};letter-spacing:.04em;text-shadow:0 0 10px rgba(255,42,58,.9);white-space:pre;opacity:0`);
    kA(tx,[{opacity:0},{opacity:1}],{duration:60,delay:TX,fill:'both'});
    const L1=document.createElement('div'),bar=document.createElement('div'),L2=document.createElement('div'),L3=document.createElement('div'),cur=document.createElement('span');
    bar.style.cssText=`margin:${fs*.35}px 0 ${fs*.5}px;display:flex;align-items:center`;
    bar.innerHTML=`<span style="flex:1;height:${fs*.7}px;border:2px solid #ff2a3a;border-radius:4px;position:relative;overflow:hidden;box-shadow:0 0 12px rgba(255,42,58,.6)"><b style="position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(90deg,#ff2a3a 0 ${fs*.55}px,#ff8a95 ${fs*.55}px ${fs*.62}px);box-shadow:0 0 14px #ff2a3a"></b></span><i style="width:${fs*3.2}px;text-align:right;font:800 ${fs*.8}px/1 ${MONO};color:#ffe6e9;font-style:normal">0%</i>`;
    cur.textContent='█';cur.style.cssText='animation:none';L3.style.color='#ffe6e9';L3.style.textShadow='0 0 12px #ff2a3a,0 0 2px #fff';
    tx.appendChild(L1);tx.appendChild(bar);tx.appendChild(L2);tx.appendChild(L3);
    let cOn=1;const blink=setInterval(()=>{if(!F.isConnected){clearInterval(blink);return}cOn^=1;cur.style.opacity=cOn?'1':'0'},260);
    const type=(el,txt,d,ms)=>{for(let i=0;i<=txt.length;i++)Tm(d+i*(ms||32),()=>{el.textContent=txt.slice(0,i);el.appendChild(cur)})};
    type(L1,'> REINICIANDO SISTEMA',TX+20,24);
    const bb=bar.querySelector('b'),bp=bar.querySelector('i');
    kA(bb,[{width:'0%'},{width:'100%'}],{duration:BD,delay:B0,easing:'steps(11,end)',fill:'both'});
    for(let k=0;k<=10;k++)Tm(B0+k*BD/10,()=>{bp.textContent=(k*10)+'%'});
    type(L2,LT2,T2,16);
    type(L3,LM,T3,24);
    Tm(T3+LM.length*24,()=>{cur.remove();kA(L3,[{filter:'brightness(1)'},{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:260,iterations:2})});
    /* 4) PRENDE: la raya de luz en medio que se abre de arriba a abajo, destello e interferencia, y la pantalla brinca */
    Tm(TON,()=>{clearInterval(blink);tx.remove();scl.remove();bk.remove();
      const t1=half(1,0,460,1),t2=half(0,0,460,1);Tm(480,()=>{t1.remove();t2.remove()});
      const l2=kP(F,`left:0;top:${H/2-2}px;width:100%;height:4px;background:#fff0f2;box-shadow:0 0 18px #ff2a3a,0 0 46px #ff2a3a;opacity:0`);
      kA(l2,[{opacity:0,transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1)',offset:.3},{opacity:1,transform:'scaleX(1) scaleY(3)',offset:.55},{opacity:0,transform:'scaleX(1) scaleY(40)'}],{duration:620,easing:'ease-out',fill:'both'});
      const fl=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(255,246,247,.85),rgba(255,40,60,.45) 45%,rgba(120,0,15,.2))');kA(fl,[{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.45},{opacity:0}],{duration:620});
      const sl=kP(F,'width:100%;height:100%;background:repeating-linear-gradient(0deg,rgba(255,40,60,.16) 0 2px,rgba(0,0,0,0) 2px 6px);mix-blend-mode:screen');kA(sl,[{opacity:0},{opacity:1,offset:.2},{opacity:.5,offset:.7},{opacity:0}],{duration:1300});
      noise(F,18,80,900);
      /* la imagen brinca como tele vieja (sube y baja de golpe, con doble imagen roja) */
      stg.forEach(g=>kA(g,[{transform:'translateY(0)',filter:'none'},{transform:`translateY(${-H*.06}px)`,filter:'drop-shadow(-8px 0 0 rgba(255,42,58,.8)) drop-shadow(8px 0 0 rgba(31,209,193,.5))',offset:.2},{transform:`translateY(${H*.03}px)`,offset:.35},
        {transform:'translateY(0)',filter:'drop-shadow(-4px 0 0 rgba(255,42,58,.6))',offset:.5},{transform:'translateX(-6px)',offset:.65},{transform:'translateX(4px)',offset:.8},{transform:'none',filter:'none'}],{duration:560,delay:200,easing:'steps(1,end)',fill:'none'}))});
    /* 5) la mira se cierra sobre su marcador, revienta una onda y su equipo se queda brillando en rojo */
    Tm(AIM,()=>{const q=tgt(),r=fxRect(pl),z=Math.max(14,Math.min(34,r.width*.14));
      [[0,0],[1,0],[0,1],[1,1]].forEach(([x,y])=>{const e=kP(F,`left:${x?r.right-z:r.left}px;top:${y?r.bottom-z:r.top}px;width:${z}px;height:${z}px;border-${x?'right':'left'}:4px solid #ff2a3a;border-${y?'bottom':'top'}:4px solid #ff2a3a;filter:drop-shadow(0 0 6px #ff2a3a);opacity:0`);
        const dx=(x?1:-1)*W*.22,dy=(y?1:-1)*H*.22;
        kA(e,[{opacity:0,transform:`translate(${dx}px,${dy}px)`},{opacity:1,transform:`translate(${dx*.5}px,${dy*.5}px)`,offset:.15},{opacity:1,transform:'translate(0,0)',offset:.3},{opacity:1,transform:`translate(${x?6:-6}px,${y?6:-6}px)`,offset:.36},{opacity:1,transform:'translate(0,0)',offset:.42},{opacity:.9,offset:.85},{opacity:0}],{duration:1450,easing:'cubic-bezier(.3,.8,.3,1)',fill:'both'})});
      Tm(450,()=>{glow();const q2=tgt();wave(F,q2[0],q2[1],Math.max(W,H)*1.8,0,900);ring(F,q2[0],q2[1],'#ff2a3a',0,850,0,0,4);ring(F,q2[0],q2[1],'#ffb3ba',100,760);
        kA(av,[{filter:'brightness(2.6) saturate(0)'},{filter:rk(1.5),offset:.4},{filter:'none'}],{duration:700,fill:'none'});
        kA(sc,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.25)',filter:'drop-shadow(0 0 14px #ff2a3a) brightness(1.5)',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:620,fill:'none'});
        for(let n=0;n<70;n++){const a=kR(0,6.28),v=kR(240,820);E.p({x:q2[0],y:q2[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:140,dr:1.7,life:kR(450,1100),s:kR(1.6,3.4),a:1,tr:.03,col:'#ff5a68',spr:'rspark'})}
        const r2=fxRect(pl),ty=r2.top>H*.3?r2.top-fs*1.2:r2.bottom+fs*1.3;tag(Math.max(fs*7,Math.min(W-fs*7,q2[0])),Math.max(fs,ty),'¡SISTEMA REINICIADO!',120,END-AIM-620,1)})});
    /* chispazos rojos (con ramitas) en el borde de su marcador hasta el final */
    Tm(AIM+500,()=>{const tb=kNow();let bt=-1e9,B=[];E.d((x,t,dt)=>{if(t-tb>END-AIM-600)return false;const r=fxRect(pl);
      if(t-bt>75){bt=t;B=[];if(Math.random()<.8){const s=Math.random(),P=edge(r,s,s+kR(.05,.12),7);B.push([P,1.7]);branch(P,1,30).forEach(b=>B.push([b,1]))}}
      B.forEach(P=>bolt(x,P[0],P[1],.95));for(let n=Math.floor(dt*20+Math.random()*.5);n>0;n--){const p=per(r,Math.random());E.p({x:p[0],y:p[1],vx:kR(-60,60),vy:kR(-90,10),g:200,life:kR(300,600),s:kR(1.4,2.4),a:1,spr:'rspark'})}return true})})})}
  return{ce:'ce_capri',entMs:2900,ent,st,h:{zig,branch,line,bolt,per,edge,ring,wave,noise,slices}}})();
Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
