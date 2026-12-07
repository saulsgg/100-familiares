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
  /* la paleta de los ecos como en el poder de verdad (dic 2026, el dueño mandó la imagen): u=0 el más nuevo (junto al original)
     rosa-morado → morado → azul → u=1 el más viejo, cian claro */
  const SVC=[[300,88,60],[274,86,64],[240,90,66],[208,92,66],[188,90,76]];
  const SV=(u,a,dl)=>{u=Math.max(0,Math.min(1,u));const f=u*(SVC.length-1),i=Math.min(SVC.length-2,Math.floor(f)),t=f-i,A=SVC[i],B=SVC[i+1];
    const h=Math.round(A[0]+(B[0]-A[0])*t),s=Math.round(A[1]+(B[1]-A[1])*t),l=Math.min(96,Math.round(A[2]+(B[2]-A[2])*t)+(dl||0));return a==null?`hsl(${h},${s}%,${l}%)`:`hsla(${h},${s}%,${l}%,${a})`};
  /* el letrero de los puntos llega «corriendo» y deja 7 ecos de sí mismo (copias con solo su contorno, cada una un poco más
     atrasada y de otro color) */
  const ribEcho=r=>{if(!r||fxLite())return;const ban=r.parentElement;if(!ban)return;ban.classList.add('pp-ban');const E=[];
    ['e1','e2','e3','e4','e5','e6','e7'].forEach(k=>{const c=r.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));c.classList.add('rib-pe',k);c.setAttribute('aria-hidden','true');ban.insertBefore(c,r);E.push(c)});
    setTimeout(()=>{E.forEach(c=>c.remove());ban.classList.remove('pp-ban')},2600)};
  /* ===== LOS ECOS (v8, dic 2026; el dueño: «se ve extraño el eco») =====
     Antes cada eco era una copia de la fila o de la ficha con sus letras, medio transparente y muy pegada a la anterior: se
     amontonaban como un mazo de cartas y las letras se revolvían. Ahora (mismo modelo: el original llega dejando sus ecos y,
     ya que llegó, sus ecos se le juntan):
     - cada eco es una SILUETA lisa del color de su edad (rosa-morado junto al original → morado → azul → cian claro el más
       lejano), con su orilla clara y un brillito arriba; el más nuevo encima: se leen como franjas de colores, como en el poder;
     - van a la MISMA distancia entre sí (antes se amontonaban cuando el original frenaba);
     - v9 (el dueño: «parece que absorbe los ecos; tienen que regresar juntos, como contraerse»): cuando el original llega, la
       fila de ecos SE CONTRAE: todos se mueven a la vez hacia él conservando su orden, cada vez más pegaditos, y se van
       escondiendo detrás de él uno por uno (el más cercano primero); mientras se recogen regresan al rosa-morado. Sin destellos
       de «tragar»: el original solo brilla parejo mientras se recogen.
     Los cuadros los arma ppGhosts (tienda.js, lo comparten la tele y el celular); aquí además: F capa, r rectángulo de inicio, rad
     esquinas y an(e,K). Regresa [{e,p,tm}] (tm: cuándo se junta). */
  const invE=(f,p)=>{let a=0,b=1;for(let k=0;k<24;k++){const m=(a+b)/2;if(f(m)<p)a=m;else b=m}return(a+b)/2};
  const ghosts=o=>ppGhosts(o).map(g=>{const{F,r,rad}=o,e=document.createElement('i');e.className='kai-p';
    e.style.cssText+=`left:${r.left.toFixed(1)}px;top:${r.top.toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${r.height.toFixed(1)}px;border-radius:${rad};transform-origin:50% 50%;opacity:0`;F.appendChild(e);o.an(e,g.K);return{e,p:g.p,tm:g.tm}});
  const ez7=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),2.6);
  /* el color de fondo que de verdad se ve (su fondo encima de los de sus papás): la copia que corre lo lleva lleno, así los ecos
     de abajo no se le transparentan */
  const opq=el=>{const L=[];let e=el;while(e&&e.nodeType===1){const m=/rgba?\(([^)]+)\)/.exec(getComputedStyle(e).backgroundColor||'');
      if(m){const v=m[1].split(',').map(parseFloat),a=v.length>3?v[3]:1;if(a>0)L.push([v[0],v[1],v[2],a]);if(a>=.99)break}e=e.parentElement}
    let C=[14,10,26];for(let i=L.length-1;i>=0;i--){const[r,g,b,a]=L[i];C=[C[0]*(1-a)+r*a,C[1]*(1-a)+g*a,C[2]*(1-a)+b*a]}return `rgb(${C.map(Math.round).join(',')})`};
  const radOf=(el,k)=>((parseFloat(getComputedStyle(el).borderTopLeftRadius)||6)*(k||1)).toFixed(1)+'px';

  /* ===== ROBO GRANDE «Robo en cámara lenta» (v8) =====
     1) se activa: todo va lento y se pone verde.
     2) cada ficha robada se despega (una copia verde) y viaja en línea recta, de su tamaño, hasta quedar encima del marcador de
        quien robó, dejando sus ecos (siluetas de colores) en el camino; en el tablero queda apagadita.
     3) ya adentro del marcador brilla y su fila de ecos se contrae: todos a la vez, cada vez más pegaditos, y se esconden
        detrás de ella uno por uno.
     4) el tiempo regresa de golpe: la ficha se mete al marcador encogiéndose y salen los puntos con su estela. */
  /* o.bd/o.sc/o.tiles/o.gm: para la vitrina del set (j_vit.js), que trae su propio tablerito; o.vit: sin los puntos que vuelan
     ni el letrero del juego; o.onBack: se llama cuando el tiempo regresa */
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,bd=o.bd||$('#board'),sc=o.sc||$('#ts'+t)||$('#tm'+t),GM=()=>o.gm||GM0();
    const tiles=o.tiles?o.tiles.slice(0,6):R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null).filter(e=>e&&e.offsetWidth>0).slice(0,6):[];
    if(o.lite||!bd||!sc){const F=fxLay('pw-papu'),v=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.08),rgba(4,40,22,.45) 75%)');
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1600});if(!o.vit)fxHoldCinta(0,'fx-papu');if(o.onBack)setTimeout(o.onBack,1100);
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(4) hue-rotate(70deg) brightness(1.2)',offset:.25},{filter:'sepia(1) saturate(4) hue-rotate(70deg) brightness(1.2)',offset:.6},{filter:'none'}],{duration:1600,fill:'none'}));
      setTimeout(()=>{fxDone(F);res()},1700);return}
    const F=fxLay('pw-papu'),br=fxRect(bd),bc=[br.left+br.width/2,br.top+br.height/2],S=fxRect(sc),sx=S.left+S.width/2,sy=S.top+S.height/2;
    /* tiempos: T0 se activa; cada ficha sale GAP después de la anterior; TR lo que tarda en llegar; HOLD lo que espera ya adentro
       del marcador; CT lo que dura la contracción de su fila de ecos */
    const T0=420,GAP=330,TR=1200,HOLD=120,CT=640;
    /* la copia lleva su estilo calculado ya puesto (fuera de #board pierde sus reglas: las palabras se juntaban) */
    const inl=(a,b)=>{const cs=getComputedStyle(a);let t='';for(let i=0;i<cs.length;i++){const p=cs[i];if(/^(transition|animation)/.test(p))continue;t+=p+':'+cs.getPropertyValue(p)+';'}
      b.style.cssText=t+'transition:none;animation:none';for(let i=0;i<a.children.length&&i<b.children.length;i++)inl(a.children[i],b.children[i])};
    /* si la ficha se ve más grande o más chica que su tamaño de verdad (la vitrina con zoom, una pantalla escalada), la copia va
       en una cajita de su tamaño en pantalla y adentro escalada, para que sus letras no se descuadren */
    const twin=(el,r,base,par)=>{let c;if(base)c=base.cloneNode(true);else{c=el.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(z=>z.removeAttribute('id'));inl(el,c);
        const w0=el.offsetWidth||r.width,k=w0?r.width/w0:1;if(Math.abs(k-1)>.01){const h0=el.offsetHeight||r.height,wr=document.createElement('div');
          c.style.position='absolute';c.style.left='0';c.style.top='0';c.style.width=w0+'px';c.style.height=h0+'px';c.style.margin='0';c.style.transformOrigin='0 0';c.style.transform=`scale(${k.toFixed(4)})`;wr.appendChild(c);c=wr}}
      c.style.position='absolute';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.width=r.width+'px';c.style.height=r.height+'px';c.style.margin='0';c.style.transformOrigin='50% 50%';c.style.pointerEvents='none';c.style.filter='';c.style.boxShadow='';c.style.opacity='';
      (par||F).appendChild(c);return c};
    /* primero se calcula el recorrido de cada ficha para saber cuándo regresa el tiempo: llega al CENTRO del marcador, ya
       chiquita para caber adentro */
    const P=tiles.map((el,i)=>{const r=fxRect(el),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=sx-cx,dy=sy-cy,dist=Math.hypot(dx,dy)||1;
      const sF=Math.max(.16,Math.min(.85,S.width*.7/(r.width||1),S.height*.78/(r.height||1)));
      const t0=T0+220+i*GAP;return{el,r,cx,cy,dx,dy,dist,sF,t0,A:t0+TR,Z:t0+TR+HOLD+CT}});
    const LAST=P.reduce((m,p)=>Math.max(m,p.Z),T0+900),TB=LAST+240,END=TB+800,fu=x=>Math.max(0,Math.min(.999,x/END));
    /* 1) se activa: el tiempo va lento */
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.05),rgba(4,40,22,.4) 72%,rgba(2,24,12,.62))');
    kA(tint,[{opacity:0},{opacity:1,offset:fu(260)},{opacity:1,offset:fu(TB)},{opacity:0,offset:fu(TB+380)},{opacity:0}],{duration:END,easing:'linear'});
    GM().forEach(g=>kA(g,[{filter:'none'},{filter:GF,offset:fu(260)},{filter:GF,offset:fu(TB)},{filter:'none',offset:fu(TB+300)},{filter:'none'}],{duration:END,easing:'linear',fill:'none'}));
    ring(F,bc[0],bc[1],'#3dff8a',0,700);scan(F,60,520);hud(F,[fu(260),fu(TB),fu(TB+300),END],null);
    function Tm0(ms,f){setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms)}
    const GL='sepia(1) saturate(4) hue-rotate(72deg) brightness(1.3) drop-shadow(0 0 10px #3dff8a)',DIM='grayscale(1) brightness(.45)';
    /* dos capas: abajo todos los ecos y encima todas las fichas (así el rastro de una ficha no tapa a la que ya llegó) */
    const LE=kP(F,''),LL=kP(F,'');
    P.forEach(p=>{const{el,r,dx,dy,dist,sF,t0}=p;
      /* en línea recta: q=0 la ficha y q=1 el centro del marcador; viaja de su tamaño (v9: si se encogía al llegar, su fila de
         ecos parecía que se la tragaba el marcador): ahí se le contrae su fila de ecos y ya cuando el tiempo regresa se mete al
         marcador encogiéndose */
      const at=q=>`translate(${(dx*q).toFixed(1)}px,${(dy*q).toFixed(1)}px)`;
      /* la ficha del tablero: brilla en verde al activarse; cuando se despega se queda apagadita y al regresar el tiempo vuelve */
      kA(el,[{filter:'none',opacity:1},{filter:GL,opacity:1,offset:fu(t0-160)},{filter:GL,opacity:1,offset:fu(t0)},{filter:DIM,opacity:.55,offset:fu(t0+120)},{filter:DIM,opacity:.55,offset:fu(TB)},{filter:'none',opacity:1,offset:fu(TB+200)},{filter:'none',opacity:1}],{duration:END,easing:'linear',fill:'none'});
      const base=twin(el,r);base.remove();
      /* 2) el rastro: sus ecos lisos a la misma distancia; 3) ya adentro, la fila de ecos se contrae */
      const E=ghosts({F:LE,D:END,t0,TR,ez:ez7,hold:HOLD,CT,len:dist,step:Math.max(12,Math.min(44,r.height*1.05)),r,rad:radOf(el,el.offsetWidth?r.width/el.offsetWidth:1),pos:at,FAR:.55,a1:.38,
        an:(e,K)=>kA(e,K,{duration:END,easing:'linear',fill:'both'})});
      /* la ficha (una copia en verde) encima de sus ecos: sale rápido, frena suave dentro del marcador, ahí brilla cada vez más
         (parejo) mientras su fila de ecos se recoge, da un solo pulso cuando se escondió el último y cuando el tiempo regresa se
         funde en el marcador */
      const g=twin(el,r,base,LL);g.style.filter=GL;g.style.opacity='0';
      const K=[{transform:at(0),opacity:0,offset:0},{transform:at(0),opacity:0,offset:fu(t0-1)}];
      for(let k=0;k<=40;k++){const s2=k/40,v=Math.pow(1-s2,1.6);K.push({transform:at(ez7(s2)),opacity:1,filter:`${GL} brightness(${(1+.6*v).toFixed(2)})`,offset:fu(t0+TR*s2)})}
      const tC=t0+TR+HOLD,tZ=E.reduce((m,q)=>Math.max(m,q.tm),tC+CT*.6);
      K.push({transform:at(1),opacity:1,filter:`${GL} brightness(1.1)`,offset:fu(tC)},{transform:at(1),opacity:1,filter:`${GL} brightness(1.55)`,offset:fu(tZ)},
        {transform:at(1)+' scale(1.08)',opacity:1,filter:`${GL} brightness(1.9)`,offset:fu(tZ+60)},{transform:at(1),opacity:1,filter:`${GL} brightness(1.3)`,offset:fu(tZ+170)});
      K.sort((a,b)=>a.offset-b.offset);
      K.push({transform:at(1),opacity:1,filter:GL,offset:fu(TB)},{transform:at(1)+' scale(.08)',opacity:0,filter:`${GL} brightness(2.2)`,offset:fu(TB+240)},{transform:at(1)+' scale(.08)',opacity:0,offset:1});
      K.forEach(k=>{if(!k.filter)k.filter=GL});
      kA(g,K,{duration:END,easing:'linear',fill:'both'});
      /* un destellito en la ficha cuando se despega, y en el marcador cuando entra */
      Tm0(t0,()=>ring(F,p.cx,p.cy,SV(.2),0,420,Math.max(r.width,r.height)*1.4));
      Tm0(p.A,()=>{kA(sc,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.12)',filter:'drop-shadow(0 0 14px #3dff8a) brightness(1.35)',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:480,fill:'none'});
        ring(F,sx,sy,SV(0),0,520,Math.max(S.width,S.height)*2.2)})});
    /* 4) el tiempo regresa de golpe: aro lima, destello y un jalón de color en el juego */
    Tm0(TB,()=>{ring(F,bc[0],bc[1],'#a8ff3e',0,600);ring(F,sx,sy,'#a8ff3e',0,600,Math.max(S.width,S.height)*4);const fl=kP(F,'width:100%;height:100%;background:rgba(214,255,226,.35)');kA(fl,[{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:420});
      kA(sc,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.3)',filter:'drop-shadow(0 0 18px #a8ff3e) brightness(1.5)',offset:.3},{transform:'scale(1)',filter:'none'}],{duration:560,delay:120,fill:'none'});
      GM().forEach(g=>kA(g,[{transform:'translateX(0)'},{transform:'translateX(-8px)',offset:.2},{transform:'translateX(6px)',offset:.45},{transform:'translateX(-2px)',offset:.7},{transform:'translateX(0)'}],{duration:320,fill:'none'}))});
    /* los puntos: salen cuando el tiempo regresó, con su estela de ecos de colores */
    if(o.onBack)Tm0(TB+200,o.onBack);
    if(!o.vit)fxHoldFly(TB,el=>{if(!el)return;el.classList.add('fx-papu');let n2=0;const iv=setInterval(()=>{if(!el.isConnected||n2++>22||!F.isConnected){clearInterval(iv);return}
      const r=el.getBoundingClientRect(),c=SV((n2%10)/10),e=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:999px;border:2px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
      kA(e,[{opacity:.8},{opacity:0}],{duration:460})},35)});
    if(!o.vit)fxHoldCinta(TB,'fx-papu',ribEcho);
    setTimeout(()=>{fxDone(F);res()},END+300)})}

  /* ===== ENTRADA «Modo Papupistan» (mítica, 3.6 s; v8 dic 2026) =====
     la sala se pone en cámara lenta (verde, rayita que barre, corchetes de mira); su fila entra desde la izquierda, rápido al
     principio y frenando suave, dejando sus ecos (siluetas lisas de colores, a la misma distancia, rosa-morado junto a ella → cian
     claro el más lejano). Al llegar se queda brillando y su fila de ecos se contrae (todos a la vez, cada vez más pegaditos, y se
     esconden detrás de ella uno por uno); el tiempo regresa de golpe (aro lima) con una doble imagen de colores. */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a},M=x=>Math.max(0,Math.min(.999,x));
    try{o.reveal&&o.reveal()}catch(e){}
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    const t0=ms*.06,TR=ms*.4,HOLD=ms*.03,CT=ms*.16,tL=t0+TR,TB=tL+HOLD+CT+ms*.03,B1=TB/ms;
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(61,255,138,.04),rgba(4,40,22,.38) 72%,rgba(2,24,12,.55))');
    reg(kA(tint,[{opacity:0},{opacity:1,offset:M(.06)},{opacity:1,offset:M(B1)},{opacity:0,offset:M(B1+.12)},{opacity:0}],{duration:ms,easing:'linear'}));
    /* su fila: brilla desde que llega, más fuerte cada vez que se le junta un eco, y se calma cuando el tiempo regresa */
    reg(kA(el,[{boxShadow:'0 0 0 0 rgba(61,255,138,0)'},{boxShadow:'0 0 0 0 rgba(61,255,138,0)',offset:M(tL/ms-.01)},{boxShadow:`0 0 0 2px ${SV(0,null,12)},0 0 18px 2px ${SV(0,.7)}`,offset:M(tL/ms+.02)},{boxShadow:`0 0 0 3px ${SV(.5,null,14)},0 0 24px 4px ${SV(.5,.7)}`,offset:M(B1-.01)},{boxShadow:'0 0 0 3px #a8ff3e,0 0 26px 4px rgba(61,255,138,.8)',offset:M(B1+.02)},{boxShadow:'0 0 0 2px rgba(61,255,138,.5),0 0 12px 2px rgba(61,255,138,.35)',offset:M(B1+.12)},{boxShadow:'0 0 0 0 rgba(61,255,138,0)'}],{duration:ms,easing:'linear',fill:'none'}));
    if(lite)return;
    const R0=fxRect(el);scan(F,0,ms*.14,reg);hud(F,[M(.06),M(B1),M(B1+.1),ms],reg);
    ring(F,R0.left+R0.width/2,R0.top+R0.height/2,'#3dff8a',0,ms*.22,0,reg);
    /* el camino: desde la izquierda hasta su lugar (p de 0 a 1 ya con su frenado); va ladeada mientras va rápido */
    const Dx=Math.min(R0.left+R0.width+30,Math.max(360,R0.width*1.9)),X=p=>-Dx*(1-p),SK=p=>-12*Math.pow(1-invE(ez7,p),1.6);
    let base=null;try{base=fxClone(el,R0)}catch(e){}
    const k0=base&&base.__k||1,sc=k0!==1?` scale(${k0.toFixed(4)})`:'';
    /* el recorrido de la fila: sale de la izquierda (ladeada por la velocidad, con brillo) y frena suave en su lugar */
    const K=[{transform:`translateX(${-Dx}px) skewX(-12deg)`+sc,opacity:0},{transform:`translateX(${-Dx}px) skewX(-12deg)`+sc,opacity:0,offset:M(t0/ms-.001)}];
    for(let k=0;k<=40;k++){const s2=k/40,v=Math.pow(1-s2,1.6);K.push({transform:`translateX(${X(ez7(s2)).toFixed(1)}px) skewX(${(-12*v).toFixed(2)}deg)`+sc,filter:`brightness(${(1+.7*v).toFixed(2)})`,opacity:1,offset:M((t0+TR*s2)/ms)})}
    /* la fila de verdad se queda en su lugar sin verse mientras corre su copia (que va ENCIMA de sus ecos); cuando el tiempo
       regresa aparece ella con un jaloncito */
    const SET=[{transform:'none',opacity:0},{transform:'none',opacity:0,offset:M(B1-.001)},{transform:'translateX(4px)',filter:'brightness(1.4)',opacity:1,offset:M(B1+.02)},{transform:'none',filter:'brightness(1)',opacity:1,offset:M(B1+.05)},{transform:'none',opacity:1}];
    if(!base){K.forEach(k=>{k.transform=k.transform.replace(sc,'')});K.push(...SET.slice(1).map(k=>Object.assign({},k,{opacity:1})));reg(kA(el,K,{duration:ms,easing:'linear',fill:'none'}))}
    if(base){reg(kA(el,SET,{duration:ms,easing:'linear',fill:'none'}));
      /* dos capas: los ecos abajo y la copia que corre encima */
      const LE=kP(F,''),LL=kP(F,'');
      const E=ghosts({F:LE,D:ms,t0,TR,ez:ez7,hold:HOLD,CT,len:Dx,step:Math.max(14,Math.min(64,R0.width*.1)),r:R0,rad:radOf(el,k0),FAR:.6,
        pos:p=>`translateX(${X(p).toFixed(1)}px) skewX(${SK(p).toFixed(2)}deg)`,an:(g,K2)=>reg(kA(g,K2,{duration:ms,easing:'linear',fill:'both'}))});
      /* la copia que corre, con su fondo lleno (que no se le transparenten los ecos): llega, brilla parejo mientras su fila de ecos
         se recoge y al regresar el tiempo se vuelve la fila de verdad */
      const ld=base.cloneNode(true);ld.style.backgroundColor=opq(el);ld.style.opacity='0';LL.appendChild(ld);
      const tZ=E.reduce((m,q)=>Math.max(m,q.tm),tL+HOLD+CT*.6);
      K.push({transform:'translateX(0px)'+sc,filter:'brightness(1.05)',opacity:1,offset:M((tL+HOLD)/ms)},{transform:'translateX(0px)'+sc,filter:'brightness(1.35)',opacity:1,offset:M(tZ/ms)});
      K.sort((x,y)=>(x.offset||0)-(y.offset||0));
      K.push({transform:'translateX(0px)'+sc,filter:'brightness(1.2)',opacity:1,offset:M(B1)},{transform:'translateX(0px)'+sc,opacity:0,offset:M(B1+.005)},{transform:'translateX(0px)'+sc,opacity:0});
      reg(kA(ld,K,{duration:ms,easing:'linear',fill:'both'}));
      /* al regresar el tiempo: doble imagen de colores (rosa y aguamarina) que se le junta */
      [['-14px','hue-rotate(-95deg)'],['14px','hue-rotate(60deg)']].forEach(([d,h])=>{const g=base.cloneNode(true);g.style.transform=`translateX(${d})`+sc;g.style.filter=`sepia(1) saturate(6) ${h} brightness(1.3)`;g.style.mixBlendMode='screen';g.style.opacity='0';LL.appendChild(g);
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
/* ===================== «MUNDO DETENIDO» (set «Atemporal», solo del creador; aprobado al 100 % en dic 2026) =====================
   Motor ATM (logros.js). Regla del dueño: mientras el tiempo está detenido NO se ve pasar nada; cuando el tiempo regresa, lo
   nuevo YA ESTÁ. Poderes: pf tablero perfecto, rm remontada y br rompe ruletas (este sale justo al romperse: brNow, lo llama
   j_pow.js en lugar de la rotura de siempre). o.bd/o.sc/o.all/o.last/o.rv/o.old/o.onBack: para la vitrina (j_vit.js). */
FXP.atm=(()=>{const GL=ATM.G,GW=ATM.GW,f2=n=>(+n).toFixed(2),GOLDF='grayscale(1) sepia(1) saturate(3.4) hue-rotate(-8deg) brightness(1.22) contrast(1.05)';
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  /* detiene el tiempo desde (x,y) dentro de la capa F; si se corta (saltar el final, otra ronda) todo regresa a la normalidad */
  const halt=(F,x,y,o)=>{const S=ATM.stop(x,y,Object.assign({F},o||{})),un=fxUndo(()=>S.kill());return{S,un}};
  const fin=(F,res,un,ms)=>setTimeout(()=>{try{un()}catch(e){}fxDone(F);res()},ms);
  const rad=el=>{try{return getComputedStyle(el).borderRadius||'12px'}catch(e){return'12px'}};
  /* ---- TABLERO PERFECTO «Todo en un instante»: el tiempo se detiene; al regresar, TODO el tablero ya es de oro (se apaga ficha
     por ficha con un brillo) y un marco de oro lo rodea. ~2.9 s ---- */
  function pf(o){return new Promise(res=>{const lite=!!o.lite,bd=o.bd||$('#board');if(!bd){res();return}
    const all=(o.all||(typeof R!=='undefined'&&R?R.rev.slice(0,R.n).map((v,i)=>tile(i)):[])).filter(e=>e&&e.offsetWidth>0);
    const F=fxLay('atm'),[bx,by,br]=ctr(bd),[lx,ly]=o.last?ctr(o.last):[bx,by],T0=lite?150:300,HOLD=lite?600:520,BK=lite?150:300;
    const{S,un}=halt(F,lx,ly,{ms:T0,lite});fin(F,res,un,T0+HOLD+BK+1900);
    setTimeout(()=>S.back(BK,()=>{try{o.onBack&&o.onBack()}catch(e){}
      if(lite){all.forEach(t=>kA(t,[{boxShadow:`0 0 0 3px ${GL},0 0 18px ${GL}`},{boxShadow:'0 0 0 0 rgba(255,211,106,0)'}],{duration:1200,fill:'none'}));return}
      all.forEach((t,i)=>{const r=fxRect(t),rr=rad(t),g=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${rr};backdrop-filter:${GOLDF};-webkit-backdrop-filter:${GOLDF};box-shadow:0 0 0 2px ${GW},0 0 16px rgba(255,211,106,.6)`),
          d=520+((i%4)*2+(i>=4?1:0))*80;kA(g,[{opacity:1},{opacity:1,offset:d/1500},{opacity:0}],{duration:1500,fill:'forwards'});setTimeout(()=>{if(F.isConnected)ATM.glint(F,r,parseFloat(rr)||12,0,300)},d-140)});
      kA(bd,[{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:600,fill:'none'});
      ATM.ring(F,lx,ly,GL,280,620,0,2);ATM.ring(F,bx,by,GL,br.width*1.05,900,100,2);
      const fr=kP(F,`left:${f2(br.left-10)}px;top:${f2(br.top-10)}px;width:${f2(br.width+20)}px;height:${f2(br.height+20)}px;border-radius:18px;box-shadow:0 0 0 3px ${GL},0 0 30px ${GL}`);
      kA(fr,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.6},{opacity:0}],{duration:1800,fill:'forwards'})}),T0+HOLD)})}
  /* ---- REMONTADA «Nadie lo vio venir»: el tiempo se detiene desde tu equipo; al regresar ya van ganando: lo que iban perdiendo
     se queda en gris y se cae, tu marcador brilla de oro, corona sobre tu equipo y el otro equipo se apaga sin saber qué pasó. ~2.9 s ---- */
  function rm(o){return new Promise(res=>{const lite=!!o.lite,t=o.t===1?1:0,sc=o.sc&&o.sc.nodeType?o.sc:$('#ts'+t),tm=o.sc&&o.sc.nodeType?(o.sc.closest&&o.sc.closest('.vt-tm'))||o.sc:$('#tm'+t)||sc,
      rv=o.rv||$('#tm'+(1-t)),rs=o.rs||$('#ts'+(1-t));if(!sc||!tm){res();return}
    const F=fxLay('atm'),[sx,sy,tr]=ctr(tm),T0=lite?150:300,HOLD=lite?600:560,BK=lite?150:300;
    const{S,un}=halt(F,sx,sy,{ms:T0,lite});fin(F,res,un,T0+HOLD+BK+1900);
    let dfx=o.old;if(dfx==null)try{dfx=((typeof G!=='undefined'&&G&&G.st&&G.st.dfx)||[])[t]}catch(e){}
    setTimeout(()=>S.back(BK,()=>{try{o.onBack&&o.onBack()}catch(e){}
      kA(sc,[{transform:'scale(1.5)',filter:`drop-shadow(0 0 16px ${GL}) brightness(1.5)`},{transform:'scale(1)',filter:'drop-shadow(0 0 0 rgba(255,211,106,0)) brightness(1)'}],{duration:720,easing:'cubic-bezier(.2,.7,.3,1)',fill:'none'});
      if(rv)kA(rv,[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)',offset:.15},{opacity:.55,filter:'grayscale(.8)',offset:.8},{opacity:1,filter:'grayscale(0)'}],{duration:2000,fill:'none'});
      if(rs)kA(rs,[{opacity:1},{opacity:.3},{opacity:1},{opacity:.35},{opacity:1}],{duration:560,easing:'steps(1,end)',fill:'none'});
      if(lite){kA(tm,[{boxShadow:`0 0 0 3px ${GL},0 0 20px ${GL}`},{boxShadow:'0 0 0 0 rgba(255,211,106,0)'}],{duration:1300,fill:'none'});return}
      const pr=fxRect(sc);
      if(dfx){const old=kP(F,`left:${f2(pr.left+pr.width/2)}px;top:${f2(pr.top+pr.height/2)}px;font:900 ${Math.round(Math.max(22,pr.height*.8))}px/1 Rubik,sans-serif;color:#cfc6b0;filter:grayscale(1);text-shadow:0 2px 0 #3a3226;white-space:nowrap`,typeof dfx==='number'?'−'+dfx:String(dfx));
        kA(old,[{opacity:.95,transform:'translate(-50%,-50%) translateY(0) rotate(0deg)'},{opacity:0,transform:'translate(-50%,-50%) translateY(56px) rotate(-14deg)'}],{duration:800,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'})}
      const av=tm.querySelector('.tav,.l2-ava,.j-pav')||tm,ar=fxRect(av),cw=kP(F,`left:${f2(ar.left+ar.width/2)}px;top:${f2(ar.top+4)}px;font-size:${Math.round(Math.max(26,Math.min(44,ar.height*.7)))}px;line-height:1;filter:drop-shadow(0 0 10px ${GL})`,'👑');
      kA(cw,[{opacity:0,transform:'translate(-50%,-100%) scale(1.7)'},{opacity:1,transform:'translate(-50%,-100%) scale(1)',offset:.15},{opacity:1,transform:'translate(-50%,-100%) scale(1)',offset:.85},{opacity:0,transform:'translate(-50%,-100%) scale(1)'}],{duration:1900,fill:'forwards'});
      const rim=kP(F,`left:${f2(tr.left)}px;top:${f2(tr.top)}px;width:${f2(tr.width)}px;height:${f2(tr.height)}px;border-radius:${rad(tm)};box-shadow:0 0 0 3px ${GL},0 0 26px ${GL}`);kA(rim,[{opacity:1},{opacity:1,offset:.55},{opacity:0}],{duration:1600,fill:'forwards'});
      ATM.glint(F,tr,parseFloat(rad(tm))||16,0,440);ATM.ring(F,sx,sy,GL,tr.width*1.3,720,0,2);ATM.ring(F,sx,sy,GW,tr.width*.9,560,90,1.5)}),T0+HOLD)})}
  /* ---- ROMPE RULETAS «Nadie la vio romperse»: justo al romperse, el tiempo se detiene con la ruleta a toda velocidad (se queda
     quieta y gris); al regresar ya está ROTA: sus 8 rebanadas ya van volando separadas y caen, con polvo de oro y aros; luego se
     vuelve a armar. La ruleta de verdad sigue girando escondida (no cambia el resultado). ~2.9 s ---- */
  /* foto de la ruleta (con lo que traen sus canvas) */
  const snap=(el,r)=>{const c=fxClone(el,r),a=el.querySelectorAll('canvas'),b=c.querySelectorAll('canvas');
    for(let i=0;i<a.length&&i<b.length;i++){try{b[i].width=a[i].width;b[i].height=a[i].height;b[i].getContext('2d').drawImage(a[i],0,0)}catch(e){}}return c};
  const dup=el=>{const c=el.cloneNode(true),a=el.querySelectorAll('canvas'),b=c.querySelectorAll('canvas');for(let i=0;i<a.length&&i<b.length;i++){try{b[i].width=a[i].width;b[i].height=a[i].height;b[i].getContext('2d').drawImage(a[i],0,0)}catch(e){}}return c};
  const angOf=el=>{try{const m=/matrix\(([^,]+),([^,]+)/.exec(getComputedStyle(el).transform);return m?Math.atan2(+m[2],+m[1])*180/Math.PI:0}catch(e){return 0}};
  function brNow(o){return new Promise(res=>{const lite=!!o.lite,wh=o.wheel||$('#wsw');if(!wh||!wh.offsetWidth){res();return}
    const sp=o.spin||wh.querySelector('#wspin,.vt-wsp')||wh,F=fxLay('atm'),[cx,cy,wr]=ctr(wh),T0=lite?150:300,HOLD=lite?600:520,BK=lite?150:300,n=o.n||8;
    const shot=snap(wh,wr),th=angOf(sp);F.appendChild(shot);wh.style.visibility='hidden';
    const back=()=>{wh.style.visibility=''};const{S,un}=halt(F,cx,cy,{ms:T0,lite});const un2=fxUndo(back);
    if(!lite)F.insertBefore(shot,F.firstChild);
    setTimeout(()=>{try{un2()}catch(e){}try{un()}catch(e){}fxDone(F);res()},T0+HOLD+BK+2100);
    setTimeout(()=>S.back(BK,()=>{try{o.onBack&&o.onBack()}catch(e){}try{o.fx&&o.fx.shake&&o.fx.shake(18)}catch(e){}
      const rest=()=>{if(!wh.isConnected)return;back();kA(wh,[{transform:'scale(.3) rotate(-45deg)',opacity:0},{transform:'scale(1.12) rotate(6deg)',opacity:1,offset:.7},{transform:'scale(1) rotate(0deg)',opacity:1}],{duration:780,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'none'});
        kA(wh,[{filter:`brightness(1.8) drop-shadow(0 0 16px ${GL})`},{filter:'brightness(1) drop-shadow(0 0 0 rgba(255,211,106,0))'}],{duration:900,fill:'none'})};
      if(lite){shot.remove();kA(wh,[{filter:`brightness(1.6) drop-shadow(0 0 12px ${GL})`},{filter:'none'}],{duration:800,fill:'none'});back();return}
      /* las rebanadas (cada una es la foto recortada a su gajo) ya van volando */
      const W=wr.width,P=(a,k)=>`${f2(50+Math.cos(a)*k)}% ${f2(50+Math.sin(a)*k)}%`;
      for(let i=0;i<n;i++){const a0=(-90+i*360/n+th)*Math.PI/180,a1=a0+2*Math.PI/n,am=(a0+a1)/2,pts=['50% 50%'];for(let j=0;j<=6;j++)pts.push(P(a0+(a1-a0)*j/6,74));
        const c=dup(shot);c.style.clipPath=c.style.webkitClipPath=`polygon(${pts.join(',')})`;F.appendChild(c);
        const d0=kR(.1,.18)*W,d1=d0+kR(.38,.6)*W,fall=kR(.4,.75)*W,ro=kR(-160,160),k=c.__k||1,hw=f2(wr.width/k/2),hh=f2(wr.height/k/2),
          T=(x,y,r)=>`translate(${f2(x)}px,${f2(y)}px) scale(${f2(k)}) translate(${hw}px,${hh}px) rotate(${f2(r)}deg) translate(-${hw}px,-${hh}px)`;
        c.style.transformOrigin='0 0';
        kA(c,[{transform:T(Math.cos(am)*d0,Math.sin(am)*d0,ro*.1),opacity:1},{transform:T(Math.cos(am)*(d0+d1)*.55,Math.sin(am)*(d0+d1)*.55+fall*.25,ro*.55),opacity:1,offset:.4},
          {transform:T(Math.cos(am)*d1,Math.sin(am)*d1+fall,ro),opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'})}
      shot.remove();
      for(let i=0;i<40;i++){const a=kR(0,6.28),d=kR(.1,.65)*W,s=kR(3,7),e=kP(F,`left:${f2(cx)}px;top:${f2(cy)}px;width:${f2(s)}px;height:${f2(s)}px;border-radius:50%;background:${i%3?GL:GW};box-shadow:0 0 6px ${GL}`);
        kA(e,[{transform:`translate(${f2(Math.cos(a)*W*.08)}px,${f2(Math.sin(a)*W*.08)}px)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*d)}px,${f2(Math.sin(a)*d+kR(.15,.4)*W)}px)`,opacity:0}],{duration:kR(800,1400),easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'})}
      ATM.ring(F,cx,cy,GL,W*1.3,700,0,3);ATM.ring(F,cx,cy,GW,W*.8,520,80,2);
      setTimeout(rest,1500)}),T0+HOLD)})}
  /* si por algo no salió al romperse, cuando la ruleta ya se detuvo: un brillo de oro (no se vuelve a romper) */
  function br(o){const wh=$('#wsw');if(wh)kA(wh,[{filter:`brightness(1.7) drop-shadow(0 0 18px ${GL})`},{filter:'brightness(1) drop-shadow(0 0 0 rgba(255,211,106,0))'}],{duration:900,fill:'none'});return new Promise(r=>setTimeout(r,900))}
  return{pf,rm,br,brNow}})();
/* ===================== «TIEMPO BORRADO» (set «Atemporal» B del creador; aprobado en la 7.ª ronda, dic 2026) =====================
   Entrada y poderes con el motor ATB (logros.js), copiados de la propuesta aprobada (fuente/rediseno/vitrina/prop_atm7.js).
   - En la vitrina (o.vit con o.B = el tablerito, o.wh = la ruleta) va EXACTO como en la propuesta: el tablero se copia y flota a
     color sobre el vacío; al romperse la dimensión, la copia con el resultado queda encima de los pedazos.
   - En el juego, sobre lo de verdad: el VACÍO va DETRÁS del juego (capa .atb-bk, debajo de #game; el marco del tablero se vuelve
     transparente mientras dura) y lo de verdad sigue a color encima; lo que brinca (fotogramas con su estela roja, el corte, las
     grietas) va en la capa de enfrente. Al romperse, los pedazos caen por detrás y el juego YA quedó: los puntos ya están en el
     marcador (el que vuela se detiene y llega de golpe), la última ficha ya está destapada, la ruleta ya está rota.
   - Ligero, tele vieja o sin backdrop-filter: un destello carmesí y ya pasó (sin esperas). */
FXP.atmb=(()=>{const A=ATB,{CR,CRL,kA,kP,kC,f2,later,fxRect,ctr,pad,rel,ring,chroma,ghost,frm,addSh,voidL,cutOpen,vision,vcrack,resTop,flash,glow,shards,boardVoid,unaware,tf,vis,svgNS}=A;
  const lit=o=>!!(o&&o.lite)||A.lite();
  const rivalsHuh=e=>{if(e)kA(e,[{opacity:1},{opacity:.3},{opacity:1},{opacity:.35},{opacity:1}],{duration:560,easing:'steps(1,end)',fill:'none'})};
  const kR=A.kR,PI=Math.PI;
  /* ---------- en el juego ---------- */
  /* el rectángulo de lo de verdad (marcadores, pregunta y tablero), sin salirse de la pantalla */
  const gRect=()=>{let L=1e9,T=1e9,Rr=-1e9,B=-1e9;['#tm0','#tm1','.l2-bank','#qp','#marq'].forEach(s=>{const e=$(s);if(!e)return;const r=fxRect(e);if(!r.width)return;L=Math.min(L,r.left);T=Math.min(T,r.top);Rr=Math.max(Rr,r.right);B=Math.max(B,r.bottom)});
    if(L>Rr)return{left:0,top:0,width:innerWidth,height:innerHeight};L=Math.max(2,L-14);T=Math.max(2,T-14);Rr=Math.min(innerWidth-2,Rr+14);B=Math.min(innerHeight-2,B+14);return{left:L,top:T,width:Rr-L,height:B-T}};
  /* estilos de un rato que regresan como estaban */
  const sty=L=>{const S=[];L.forEach(([e,k,v])=>{if(!e)return;S.push([e,k,e.style[k]]);e.style[k]=v});return()=>S.reverse().forEach(([e,k,v])=>{e.style[k]=v})};
  const shOf=(e,s)=>{let b='none';try{b=getComputedStyle(e).boxShadow}catch(x){}return(b&&b!=='none'?b+',':'')+s};
  /* mientras el tiempo está borrado: el marco del tablero transparente (entre las fichas se ve el vacío) y luz carmesí en la orilla
     de los marcadores y las fichas (como la copia del tablero de la propuesta) */
  const inVoid=T=>{const mq=$('#marq'),bd=$('#board'),L=[[mq,'background','transparent'],[mq,'boxShadow','none'],[bd,'background','transparent'],[bd,'boxShadow','none']];
    ['#tm0','#tm1'].forEach(s=>{const e=$(s);if(e)L.push([e,'boxShadow',shOf(e,'0 0 24px rgba(227,23,63,.55)')])});
    (T||[]).forEach(t=>{if(t)L.push([t,'boxShadow',shOf(t,'0 0 18px rgba(227,23,63,.6)')])});return sty(L)};
  /* el número de un marcador (sin la cuenta de rollEl) y regresarlo al de verdad */
  const setN=(e,v)=>{if(!e)return;e._rt=(e._rt||0)+1;e.textContent=v};
  const resetN=e=>{if(e&&e.dataset.v!=null){e._rt=(e._rt||0)+1;e.textContent=e.dataset.v}};
  /* los puntos que vuelan al marcador (fxHoldFly) llegan de golpe: ya pasó */
  const land=t=>el=>{try{el&&el.getAnimations().forEach(a=>a.finish())}catch(e){}setTimeout(()=>resetN($('#ts'+t)),70)};
  const tagA=(a)=>{if(a)a.id='atb';return a};
  const unTag=e=>{try{e&&e.getAnimations().forEach(a=>{if(a.id==='atb')a.cancel()})}catch(x){}};

  /* ---- ROBO GRANDE «Tiempo borrado»: primero ves el futuro (tu marcador ya con los puntos); el espacio se desgarra y el juego
     flota a color sobre el vacío con el tiempo corriendo; los puntos de las fichas brincan hacia tu marcador en 3 fotogramas
     sueltos dejando su estela roja (y el otro equipo sigue en lo suyo sin darse cuenta); la dimensión se cuartea y se rompe:
     YA PASÓ. ~4 s ---- */
  function stV(o,res){const B=o.B,F=fxLay('atb'),T=B.tiles,pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt),em=t=>t.querySelector('em');
    const dim=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='hidden';kA(t,[{opacity:.42,filter:'grayscale(.7)'},{opacity:.42,filter:'grayscale(.7)'}],{duration:3000,fill:'forwards'})});
    const undim=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='';t.getAnimations().forEach(a=>a.cancel())});
    if(lit(o)){flash(F,fxRect(B.gm),'18px',620);later(F,260,()=>{B.onBack&&B.onBack();glow(tm,900)});later(F,1100,()=>{fxDone(F);res()});return}
    const VS=900,TO=VS+460,DT=190,CK=TO+3*DT+200,TC=CK+250,END=TC+1600;later(F,END,()=>{fxDone(F);res()});
    const p0=pt.textContent;B.onBack&&B.onBack();const p1=pt.textContent;dim(T);const rs=resTop(F,B.gm);pt.textContent=p0;undim(T);
    const V=boardVoid(F,B.gm,sx,sy,{tm:'.vt-tm',tile:'.vt-tile'}),ems=[].slice.call(V.g.querySelectorAll('.vt-tile.on em')),tms=[].slice.call(V.g.querySelectorAll('.vt-tm'));
    vision(F,tm,VS,{pt:'.vt-pt',n:p1});later(F,VS,()=>V.go());
    const ER=T.map(t=>fxRect(em(t)));let prev=[];
    [.28,.62,.9].forEach((u,k)=>later(F,TO+k*DT,()=>{if(!V.w)return;const G2=V.G;if(!k)ems.forEach(e=>{e.style.visibility='hidden'});
      prev.forEach(g=>ghost(g,DT*2.4));unaware(V,tms[0],k);
      prev=T.map((t,i)=>{const r=rel(ER[i],G2),tx=sx-G2.left-r.width/2,ty=sy-G2.top-r.height/2,s=1-u*.25;
        const g=frm(V.w,em(t),{left:r.left+(tx-r.left)*u,top:r.top+(ty-r.top)*u,width:r.width,height:r.height},`scale(${f2(s)})`);g.style.visibility='visible';addSh(g,'0 0 16px rgba(255,182,39,.7)');chroma(g,DT*.8);return g})}));
    later(F,TO+2*DT+50,()=>{B.onBack&&B.onBack();dim(T)});later(F,CK,()=>V.crack(sx,sy));
    later(F,TC,()=>{rs.show();V.brk(1.05,rs.c);const P2=rs.tw(pt);rivalsHuh(rs.tw(B.pt[0]));chroma(P2,620,1);
      kA(P2,[{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:560,fill:'none'});ring(F,sx,sy,CRL,240,600,80,2);rs.end()})}
  function stG(o,res){const t=o.t===1?1:0,pt=$('#ts'+t),tm=$('#tm'+t),pt0=$('#ts'+(1-t)),tm0=$('#tm'+(1-t)),F=fxLay('atb');if(!pt||!tm){fxDone(F);res();return}
    const T=(typeof R!=='undefined'&&R&&R.rev?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null):[]).filter(e=>e&&e.offsetWidth),EM=T.map(t=>t.querySelector('.ap'));
    if(lit(o)){fxHoldFly(220,land(t));fxHoldCinta(480,'');flash(F,gRect(),'18px',620);later(F,260,()=>{glow(tm,900);chroma(pt,520,1)});later(F,1100,()=>{fxDone(F);res()});return}
    const VS=900,TO=VS+460,DT=190,CK=TO+3*DT+200,TC=CK+250,END=TC+1600,[sx,sy]=ctr(pt),GR=gRect(),rad='18px',BK=fxLay('atb atb-bk');
    fxHoldFly(TC,land(t));fxHoldCinta(TC+300,'');
    let un1=null,vc=null,open=0;const und=fxUndo(()=>{try{un1&&un1()}catch(e){}un1=null;EM.forEach(e=>{if(e)e.style.visibility=''});T.forEach(unTag);if(tm0)tm0.style.transform='';fxDone(BK)});
    later(F,END,()=>{und();fxDone(F);res()});
    let fut=o.pts||0;try{fut+=G.sc[t]}catch(e){}
    vision(F,tm,VS,{pt:'.l2-ts',n:String(fut)});
    const w=voidL(BK,GR,rad,{cx:sx-GR.left,cy:sy-GR.top,ms:3800});w.style.opacity='.01';
    later(F,VS,()=>{un1=inVoid(T);cutOpen(F,w,GR,rad,sx,sy,-10,()=>{open=1})});
    let ER=[],prev=[];
    [.28,.62,.9].forEach((u,k)=>later(F,TO+k*DT,()=>{if(!open)return;
      if(!k){ER=EM.map(e=>e?fxRect(e):null);EM.forEach(e=>{if(e)e.style.visibility='hidden'})}
      prev.forEach(g=>ghost(g,DT*2.4));
      /* el otro equipo sigue en lo suyo sin darse cuenta: su marcador brinca y deja su estela */
      if(tm0){const g=A.fxClone(tm0,fxRect(tm0));g.style.transform='none';F.appendChild(g);ghost(g,420);tm0.style.transform=['translate(-10px,-6px)','translate(8px,-2px)','none'][k]}
      prev=EM.map((e,i)=>{const r=ER[i];if(!e||!r||!r.width)return null;const tx=sx-r.width/2,ty=sy-r.height/2,s=1-u*.25;
        const g=vis(e,()=>frm(F,e,{left:r.left+(tx-r.left)*u,top:r.top+(ty-r.top)*u,width:r.width,height:r.height},`scale(${f2(s)})`));addSh(g,'0 0 16px rgba(255,182,39,.7)');chroma(g,DT*.8);return g}).filter(Boolean)}));
    later(F,CK,()=>{vc=vcrack(F,w,GR,sx,sy,{n:6,pf:BK,ncv:1})});
    later(F,TC,()=>{try{un1&&un1()}catch(e){}un1=null;vc&&vc.go(1.05);
      /* ya pasó: las fichas sin sus puntos (se los llevó tu marcador) y el otro equipo ni cuenta se dio */
      T.forEach(t=>tagA(kA(t,[{opacity:.42,filter:'grayscale(.7)'},{opacity:.42,filter:'grayscale(.7)',offset:.75},{opacity:1,filter:'grayscale(0)'}],{duration:END-TC,fill:'forwards'})));
      later(F,END-TC-380,()=>EM.forEach(e=>{if(e)e.style.visibility=''}));
      rivalsHuh(pt0);ring(F,sx,sy,CRL,240,600,80,2);
      later(F,80,()=>{chroma(pt,620,1);kA(pt,[{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:560,fill:'none'})})})}
  function st(o){return new Promise(res=>{try{if(o.vit){if(o.B)stV(o,res);else res();return}stG(o,res)}catch(e){console.warn('atmb st',e);res()}})}

  /* ---- REMONTADA «Las rondas que nadie vio»: ibas perdiendo; el espacio se desgarra y el juego flota en el vacío; las rondas pasan
     de un brinco (3 fotogramas sueltos, cada uno otra ronda) y el tiempo corre cada vez más rápido; tu marcador sube a saltos
     dejando la estela del número de antes; la dimensión se rompe: YA VAN GANANDO, con corona. ~3.6 s ---- */
  const RD=[['2.ª RONDA','75',[['Playa',34],['Montaña',22],['Pueblo',15],['Ciudad',11]]],['3.ª RONDA','110',[['Tacos',31],['Pozole',24],['Tamales',17],['Mole',12]]],['4.ª RONDA','140',[['Futbol',36],['Box',21],['Beisbol',15],['Lucha',10]]]];
  const pill=(F,x,y,fs)=>kP(F,`left:${f2(x)}px;top:${f2(y)}px;transform:translate(-50%,-50%);padding:${f2(fs*.45)}px ${f2(fs*.8)}px;border-radius:999px;background:rgba(26,11,36,.92);box-shadow:0 0 0 2px ${CRL},0 0 18px ${CR};font:900 ${f2(fs)}px/1 Rubik,sans-serif;color:#fff;letter-spacing:.05em;white-space:nowrap;opacity:0`,'');
  function rmV(o,res){const B=o.B,F=fxLay('atb'),pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt);
    const fin=()=>{B.tiles.forEach((t,i)=>{const a=RD[2][2][i];if(a){t.querySelector('b').textContent=a[0];t.querySelector('em').textContent=a[1]}});pt.textContent='165'};
    if(lit(o)){flash(F,fxRect(B.gm),'18px',620);later(F,260,()=>{fin();glow(tm,900)});later(F,1100,()=>{fxDone(F);res()});return}
    const GO=240,TO=GO+460,DT=260,CK=TO+3*DT+120,TC=CK+250,END=TC+1700;later(F,END,()=>{fxDone(F);res()});
    const sv=B.tiles.map(t=>[t.querySelector('b'),t.querySelector('em')].map(e=>e&&e.textContent)),p0=pt.textContent;fin();const rs=resTop(F,B.gm);
    B.tiles.forEach((t,i)=>{const b=t.querySelector('b'),e=t.querySelector('em');if(b)b.textContent=sv[i][0];if(e)e.textContent=sv[i][1]});pt.textContent=p0;
    const V=boardVoid(F,B.gm,sx,sy,{tm:'.vt-tm',tile:'.vt-tile',ms:4000});later(F,GO,()=>V.go());
    const t0=fxRect(B.tm[0]),t1=fxRect(B.tm[1]),G2=V.G,lab=pill(V.el,(t0.right+t1.left)/2-G2.left,t0.top+t0.height/2-G2.top,22);
    const my=V.g.querySelectorAll('.vt-pt')[1],on=[].slice.call(V.g.querySelectorAll('.vt-tile.on')),bd=V.g.querySelector('.vt-bd');
    RD.forEach(([nm,sc,AA],k)=>later(F,TO+k*DT,()=>{if(!V.w)return;if(V.el.__sm)V.el.__sm.set(1.6+k*1.5,180);
      const mr=rel(fxRect(my),G2);ghost(frm(V.w,my,mr,''),DT*2.2);
      if(k){const lr=rel(fxRect(lab),G2),gl=A.fxClone(lab,lr);V.w.appendChild(gl);ghost(gl,DT*2)}
      my.textContent=sc;chroma(my,DT*.8,1);lab.textContent=nm;lab.style.opacity='1';chroma(lab,DT*.7);
      on.forEach((t,i)=>{if(!AA[i])return;t.querySelector('b').textContent=AA[i][0];t.querySelector('em').textContent=AA[i][1]});chroma(bd,DT*.6)}));
    later(F,TO+2*DT+60,fin);later(F,CK,()=>V.crack(sx,sy,6));
    later(F,TC,()=>{rs.show();const GK=[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)'}];kA(B.tm[0],GK,{duration:420,fill:'forwards'});kA(rs.tw(B.tm[0]),GK,{duration:420,fill:'forwards'});
      V.brk(1.1,rs.c);const P2=rs.tw(pt);chroma(P2,620,1);kA(P2,[{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:620,fill:'none'});rs.end();
      const av=tm.querySelector('.tav')||tm,ar=fxRect(av),cw=kP(F,`left:${f2(ar.left+ar.width/2)}px;top:${f2(ar.top+4)}px;font-size:40px;line-height:1;transform:translate(-50%,-100%)`,'👑');chroma(cw,600,1);
      rivalsHuh(rs.tw(B.pt[0]));ring(F,sx,sy,CRL,fxRect(tm).width*1.2,620,80,2)})}
  /* en el juego: las rondas de verdad (los marcadores al empezar cada ronda, G.st.atbS) desde la que iban más abajo */
  function rmFrames(t,sc){let H=[];try{H=(G.st&&G.st.atbS||[]).filter(s=>Array.isArray(s)&&s.length>=3)}catch(e){}
    let i0=-1,dm=0;H.forEach((s,i)=>{const d=s[2-t]-s[1+t];if(d>dm){dm=d;i0=i}});
    const fin=sc[t]||0,low=i0>=0?H[i0][1+t]:Math.max(0,Math.round(fin*.3));
    let fr=i0>=0?H.slice(i0+1).map(s=>({v:s[1+t],n:s[0]-1})).filter(f=>f.n>0&&f.v>low&&f.v<fin):[];
    if(fr.length>3){const L=fr.length;fr=[0,1,2].map(k=>fr[Math.round((k+1)*L/3)-1])}
    while(fr.length<3){const k=fr.length,a=k?fr[k-1].v:low;fr.push({v:Math.round(a+(fin-a)/(4-k)),n:0})}
    return{low,fr}}
  function rmG(o,res){const t=o.t===1?1:0,pt=$('#ts'+t),tm=$('#tm'+t),pt0=$('#ts'+(1-t)),tm0=$('#tm'+(1-t)),F=fxLay('atb');if(!pt||!tm){fxDone(F);res();return}
    let sc=o.sc&&o.sc.length?o.sc:null;if(!sc)try{sc=G.sc.slice()}catch(e){sc=[0,0]}
    if(lit(o)){flash(F,gRect(),'18px',620);later(F,260,()=>{glow(tm,900);chroma(pt,520,1)});later(F,1100,()=>{fxDone(F);res()});return}
    const GO=240,TO=GO+460,DT=260,CK=TO+3*DT+120,TC=CK+250,END=TC+1700,[sx,sy]=ctr(pt),GR=gRect(),rad='18px',BK=fxLay('atb atb-bk'),{low,fr}=rmFrames(t,sc);
    const T=[].slice.call(document.querySelectorAll('#board .tile')).filter(e=>e.offsetWidth),bd=$('#board');
    let un1=null,vc=null,open=0;const und=fxUndo(()=>{try{un1&&un1()}catch(e){}un1=null;resetN(pt);resetN(pt0);unTag(tm0);fxDone(BK)});
    later(F,END,()=>{und();fxDone(F);res()});
    setN(pt,low);
    const w=voidL(BK,GR,rad,{cx:sx-GR.left,cy:sy-GR.top,ms:4000});w.style.opacity='.01';
    later(F,GO,()=>{un1=inVoid(T);cutOpen(F,w,GR,rad,sx,sy,-10,()=>{open=1})});
    const a0=fxRect(tm0||tm),a1=fxRect(tm),L0=t?a0:a1,L1=t?a1:a0,lab=pill(F,(L0.right+L1.left)/2,L0.top+L0.height/2,kC(a1.height*.34,16,34));
    fr.forEach((f,k)=>later(F,TO+k*DT,()=>{if(!open)return;if(w.__sm)w.__sm.set(1.6+k*1.5,180);
      ghost(frm(F,pt,fxRect(pt),''),DT*2.2);
      if(k&&lab.style.opacity==='1'){const gl=A.fxClone(lab,fxRect(lab));F.appendChild(gl);ghost(gl,DT*2)}
      setN(pt,f.v);chroma(pt,DT*.8,1);if(f.n){lab.textContent=`${f.n}.ª RONDA`;lab.style.opacity='1';chroma(lab,DT*.7)}else lab.style.opacity='0';
      if(bd)chroma(bd,DT*.6)}));
    later(F,CK,()=>{vc=vcrack(F,w,GR,sx,sy,{n:6,pf:BK,ncv:1})});
    later(F,TC,()=>{try{un1&&un1()}catch(e){}un1=null;lab.remove();vc&&vc.go(1.1);resetN(pt);
      if(tm0)tagA(kA(tm0,[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)'}],{duration:420,fill:'forwards'}));
      chroma(pt,620,1);kA(pt,[{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:620,fill:'none'});
      const av=tm.querySelector('.l2-ava')||tm,ar=fxRect(av),cw=kP(F,`left:${f2(ar.left+ar.width/2)}px;top:${f2(ar.top+4)}px;font-size:${Math.round(kC(ar.height*.7,26,48))}px;line-height:1;transform:translate(-50%,-100%)`,'👑');chroma(cw,600,1);
      rivalsHuh(pt0);ring(F,sx,sy,CRL,fxRect(tm).width*1.2,620,80,2)})}
  function rm(o){return new Promise(res=>{try{if(o.vit){if(o.B)rmV(o,res);else res();return}rmG(o,res)}catch(e){console.warn('atmb rm',e);res()}})}

  /* ---- TABLERO PERFECTO «Ya estaba destapado»: les falta la última; el espacio se desgarra y el tablero flota en el vacío; ahí la
     última se voltea en 3 fotogramas sueltos a color (dejan su estela roja); la dimensión se rompe: YA ESTÁ destapada y todo
     brilla. ~3.5 s. En el juego sale JUSTO al destaparla (pfNow, j_pow.js): esa ficha no se ve voltear, se voltea en el tiempo
     borrado ---- */
  function pfV(o,res){const B=o.B,F=fxLay('atb'),all=B.all,last=all[7],bd=B.bd,[lx,ly]=ctr(last);
    const fin=()=>{last.className='vt-tile on';last.innerHTML='<i>8</i><b>Iguana</b><em>3</em>'};
    if(lit(o)){flash(F,pad(fxRect(bd),10),'18px',620);later(F,240,()=>{fin();all.forEach(t=>glow(t,900))});later(F,1100,()=>{fxDone(F);res()});return}
    const GO=240,TO=GO+440,DT=170,CK=TO+3*DT+160,TC=CK+250,END=TC+1900;later(F,END,()=>{fxDone(F);res()});
    const c0=last.className,h0=last.innerHTML;fin();const rs=resTop(F,B.gm);last.className=c0;last.innerHTML=h0;
    const V=boardVoid(F,B.gm,lx,ly,{tm:'.vt-tm',tile:'.vt-tile',ms:3400,deg:-14}),VT=[].slice.call(V.g.querySelectorAll('.vt-tile'));later(F,GO,()=>V.go());
    let prev=null;
    [['none','scaleY(.5)'],['up','scaleY(.3)'],['up','scaleY(.82)']].forEach(([k,tr],i)=>later(F,TO+i*DT,()=>{if(!V.w)return;if(!i&&VT[7])VT[7].style.visibility='hidden';ghost(prev,DT*2.4);
      const lr=rel(fxRect(last),V.G),g=frm(V.w,k==='up'?all[6]:last,lr,tr);if(k==='up')[['i','8'],['b','Iguana'],['em','3']].forEach(([s,v])=>{const e=g.querySelector(s);if(e)e.textContent=v});
      addSh(g,'0 0 20px rgba(227,23,63,.7)');chroma(g,DT*.8,1);prev=g}));
    later(F,TO+2*DT+50,fin);later(F,CK,()=>V.crack(lx,ly));
    later(F,TC,()=>{rs.show();V.brk(1,rs.c);chroma(rs.tw(last),600,1);rs.end(1700);
      all.forEach((t,i)=>{const d=120+((i%4)*2+(i>3?1:0))*70;later(F,d,()=>{const t2=d<1700?rs.tw(t):t;chroma(t2,420);kA(t2,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:700,fill:'none'})})});
      const br=fxRect(bd),fr=kP(F,`left:${f2(br.left-10)}px;top:${f2(br.top-10)}px;width:${f2(br.width+20)}px;height:${f2(br.height+20)}px;border-radius:18px;box-shadow:0 0 0 3px ${CRL},0 0 30px ${CR}`);
      kA(fr,[{opacity:0},{opacity:0,offset:.1},{opacity:1,offset:.22},{opacity:1,offset:.62},{opacity:0}],{duration:1800,fill:'forwards'});ring(F,lx,ly,CRL,280,620,80,2)})}
  function pfG(o,res){const bd=$('#board');let i=o.i;if(i==null)try{i=R.lastRev}catch(e){}
    const last=o.tile||(i!=null&&i>=0?tile(i):null),F=fxLay('atb');if(!bd||!last){fxDone(F);res();return}
    const all=[].slice.call(bd.querySelectorAll('.tile')).filter(e=>e.offsetWidth),inn=last.querySelector('.in'),[lx,ly]=ctr(last),rows=Math.max(1,Math.ceil(all.length/2));
    /* el award llega 1.4 s después de destapar la última (j_core.js): sus puntos y su letrero salen cuando ya pasó */
    const AW=o.now?1400:0;
    if(lit(o)){flash(F,pad(fxRect(bd),10),'18px',620);later(F,240,()=>all.forEach(t=>glow(t,900)));later(F,1000,()=>{fxDone(F);res()});return}
    const GO=240,TO=GO+440,DT=170,CK=TO+3*DT+160,TC=CK+250,END=TC+1900,GR=gRect(),rad='18px',BK=fxLay('atb atb-bk');
    fxHoldFly(Math.max(0,TC+250-AW),null);fxHoldCinta(Math.max(0,TC+450-AW),'');
    /* la última se queda tapada (no se ve voltear) */
    const shut=()=>{try{last.getAnimations().forEach(a=>a.cancel());inn&&inn.getAnimations().forEach(a=>a.cancel())}catch(e){}if(inn){inn.style.transition='none';inn.style.transform='none'}};
    const open1=()=>{last.style.visibility='';if(inn){inn.style.transform='';void inn.offsetWidth;setTimeout(()=>{if(inn.style.transform==='')inn.style.transition=''},80)}};
    shut();
    /* su respuesta ya escrita (sin las letras que giran: eso pasó en el tiempo borrado) */
    if(o.now&&typeof R!=='undefined'&&R&&R.q&&R.q.a&&R.q.a[i])setTimeout(()=>{try{const a=R.q.a[i],fw=last.querySelector('.l2-flw'),ap=last.querySelector('.ap');if(fw){fw.innerHTML=cellsHTML(a[0]);flwFit(fw,a[0])}if(ap)ap.innerHTML=cellsHTML(String(a[1]))}catch(e){}},430);
    let un1=null,vc=null,open=0;const und=fxUndo(()=>{try{un1&&un1()}catch(e){}un1=null;open1();fxDone(BK)});
    later(F,END,()=>{und();fxDone(F);res()});
    const w=voidL(BK,GR,rad,{cx:lx-GR.left,cy:ly-GR.top,ms:3400});w.style.opacity='.01';
    later(F,GO,()=>{un1=inVoid(all);cutOpen(F,w,GR,rad,lx,ly,-14,()=>{open=1})});
    let prev=null;
    [['none','scaleY(.5)'],['up','scaleY(.3)'],['up','scaleY(.82)']].forEach(([k,tr],j)=>later(F,TO+j*DT,()=>{if(!open)return;ghost(prev,DT*2.4);
      const lr=fxRect(last),g=vis(last,()=>A.fxClone(last,lr)),gi=g.querySelector('.in');if(gi)gi.style.transform=k==='up'?'rotateX(-180deg)':'none';
      if(!j)last.style.visibility='hidden';tf(g,lr,tr);F.appendChild(g);addSh(g,'0 0 20px rgba(227,23,63,.7)');chroma(g,DT*.8,1);prev=g}));
    later(F,CK,()=>{vc=vcrack(F,w,GR,lx,ly,{n:6,pf:BK,ncv:1})});
    later(F,TC,()=>{try{un1&&un1()}catch(e){}un1=null;vc&&vc.go(1);open1();chroma(last,600,1);
      all.forEach((t,j)=>{const d=120+((j%rows)*2+(j>=rows?1:0))*70;later(F,d,()=>{chroma(t,420);kA(t,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:700,fill:'none'})})});
      const br=fxRect(bd),fr=kP(F,`left:${f2(br.left-10)}px;top:${f2(br.top-10)}px;width:${f2(br.width+20)}px;height:${f2(br.height+20)}px;border-radius:18px;box-shadow:0 0 0 3px ${CRL},0 0 30px ${CR}`);
      kA(fr,[{opacity:0},{opacity:0,offset:.1},{opacity:1,offset:.22},{opacity:1,offset:.62},{opacity:0}],{duration:1800,fill:'forwards'});ring(F,lx,ly,CRL,280,620,80,2)})}
  function pf(o){return new Promise(res=>{try{if(o.vit){if(o.B)pfV(o,res);else res();return}pfG(o,res)}catch(e){console.warn('atmb pf',e);res()}})}
  function pfNow(o){return pf(Object.assign({},o,{now:1}))}

  /* ---- ROMPE RULETAS «Ya estaba rota»: la ruleta gira a toda velocidad; el espacio se desgarra y a su alrededor queda un hueco
     redondo del vacío: la ruleta queda a color, quieta, y en 3 fotogramas sueltos (cada uno más adelante en su giro) se agrieta y
     se separa en pedazos, dejando su estela roja; la dimensión se rompe: la ruleta YA ESTÁ ROTA y sus pedazos ya van volando.
     ~3.5 s. En el juego sale JUSTO al romperse (brNow); la ruleta de verdad sigue girando escondida y al final se vuelve a armar ---- */
  const WC=['#ff2d8a','#5a1f86','#1fd1c1','#ffb627'],WLB=['×1','×2','×1','×3','×1','×2','×1','×4'];
  const whHTML=()=>{const Rw=170,P=a=>`${f2(Math.cos(a*PI/180)*Rw)} ${f2(Math.sin(a*PI/180)*Rw)}`;let s='';
    for(let i=0;i<8;i++){const a0=i*45-112.5,a1=a0+45,am=a0+22.5,lx=Math.cos(am*PI/180)*112,ly=Math.sin(am*PI/180)*112;
      s+=`<svg class="atb-sl" data-a="${am}" viewBox="-190 -190 380 380" style="position:absolute;left:0;top:0;width:380px;height:380px;overflow:visible"><path d="M0 0 L${P(a0)} A${Rw} ${Rw} 0 0 1 ${P(a1)} Z" fill="${WC[i%4]}" stroke="#fff5f8" stroke-width="4" stroke-linejoin="round"/>`+
        `<text x="${f2(lx)}" y="${f2(ly)}" transform="rotate(${f2(am+90)} ${f2(lx)} ${f2(ly)})" text-anchor="middle" dominant-baseline="central" font-family="Rubik,sans-serif" font-weight="900" font-size="34" fill="#fff">${WLB[i]}</text></svg>`}
    return `<div class="atb-wh" style="position:relative;width:380px;height:380px;margin:-90px 0 -40px;transform:scale(.78)"><div class="atb-rim" style="position:absolute;left:-16px;top:-16px;width:412px;height:412px;border-radius:50%;background:#3a1650;box-shadow:0 0 0 5px #ffb627,0 0 34px rgba(255,45,138,.55)"></div>`+
      `<div class="atb-wr" style="position:absolute;left:0;top:0;width:380px;height:380px;animation:vtSpin .55s linear infinite">${s}</div>`+
      `<div class="atb-hub" style="position:absolute;left:160px;top:160px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffb627 60%,#c47a00);box-shadow:0 0 0 4px #fff5f8"></div>`+
      `<div class="atb-ptr" style="position:absolute;left:170px;top:-40px;width:40px;height:48px;background:#fff5f8;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 3px 0 rgba(0,0,0,.4))"></div></div>`};
  /* grietas por las orillas de los gajos (a0 = el ángulo del primer gajo) */
  const cracks=(sz,a0)=>{let s='';for(let i=0;i<8;i++){const a=(i*45+a0)*PI/180;let d='M0 0';for(let k=1;k<=5;k++){const rr=k*34,j=(k%2?1:-1)*kR(.04,.1);d+=` L${f2(Math.cos(a+j)*rr)} ${f2(Math.sin(a+j)*rr)}`}s+=`<path d="${d}"/>`}
    return svgNS(sz,sz,'-190 -190 380 380',`<g fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px ${CR}) drop-shadow(0 0 2px #fff)">${s}</g>`,'position:absolute;left:0;top:0;overflow:visible')};
  const angOf=el=>{try{const m=/matrix\(([^,]+),([^,]+)/.exec(getComputedStyle(el).transform);return m?Math.atan2(+m[2],+m[1])*180/PI:0}catch(e){return 0}};
  function brV(o,res){const wh=o.wh,F=fxLay('atb'),rim=wh.querySelector('.atb-rim'),Rr=fxRect(rim),[cx,cy]=ctr(wh);
    if(lit(o)){flash(F,pad(Rr,Rr.width*.1),'50%',620);later(F,240,()=>{chroma(wh,520,1)});later(F,1000,()=>{fxDone(F);res()});return}
    const VR=pad(Rr,Rr.width*.24),GO=260,TO=GO+400,DT=180,CK=TO+3*DT+140,TC=CK+250,END=TC+1900;
    later(F,END,()=>{fxDone(F);res()});
    const w=voidL(F,VR,'50%',{sc:.8,ms:2600});w.style.opacity='.01';const wr0=rel(fxRect(wh),VR);
    const base=angOf(wh.querySelector('.atb-wr'));
    const mk=(d,rot,cr,jt)=>{const g=A.fxClone(wh,wr0);g.querySelector('.atb-wr').style.transform=`rotate(${f2(base+rot)}deg)`;if(cr)g.querySelector('.atb-wr').insertAdjacentHTML('beforeend',cracks(380,-112.5));
      if(d)[].forEach.call(g.querySelectorAll('.atb-sl'),sl=>{const a=(+sl.dataset.a)*PI/180;sl.style.transform=`translate(${f2(Math.cos(a)*d)}px,${f2(Math.sin(a)*d)}px) rotate(${f2(jt?kR(-14,14):0)}deg)`});
      addSh(g.querySelector('.atb-rim'),'0 0 46px rgba(227,23,63,.65)');g.style.opacity='0';w.appendChild(g);return g};
    const g0=mk(0,0,0),FR=[mk(0,34,1),mk(24,70,0,1),mk(64,108,0,1)];g0.style.opacity='1';
    later(F,GO,()=>cutOpen(F,w,VR,'50%',cx,cy,-28));
    let prev=g0;FR.forEach((g,k)=>later(F,TO+k*DT,()=>{if(prev===g0){g0.remove()}else ghost(prev,DT*2.4);g.style.opacity='1';chroma(g,DT*.8,1);prev=g}));
    const rs=resTop(F,wh);let vc=null;later(F,CK,()=>{vc=vcrack(F,w,VR,cx,cy,{n:5})});
    later(F,TC,()=>{rs.show();vc&&vc.go(1.15,rs.c);const B2=e=>[e,rs.tw(e)];rs.end(1900);const wr=wh.querySelector('.atb-wr'),ang=(base+130)*PI/180;
      B2(wr).forEach(e=>{e.style.animation='none';e.style.transform=`rotate(${f2(base+130)}deg)`});chroma(B2(wr).pop(),500,1);
      [].forEach.call(wh.querySelectorAll('.atb-sl'),sl0=>{const a=(+sl0.dataset.a)*PI/180,d0=64,d1=d0+kR(140,240),fall=kR(160,300),gx=fall*Math.sin(ang),gy=fall*Math.cos(ang),ro=kR(-160,160);
        B2(sl0).forEach(sl=>kA(sl,[{transform:`translate(${f2(Math.cos(a)*d0)}px,${f2(Math.sin(a)*d0)}px) rotate(${f2(ro*.15)}deg)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*(d0+d1)*.55+gx*.25)}px,${f2(Math.sin(a)*(d0+d1)*.55+gy*.25)}px) rotate(${f2(ro*.6)}deg)`,opacity:1,offset:.4},
          {transform:`translate(${f2(Math.cos(a)*d1+gx)}px,${f2(Math.sin(a)*d1+gy)}px) rotate(${f2(ro)}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'}))});
      const hub=wh.querySelector('.atb-hub'),ptr=wh.querySelector('.atb-ptr');
      B2(hub).forEach(e=>kA(e,[{transform:'translate(0,0)'},{transform:'translate(0,220px) rotate(200deg)',opacity:0}],{duration:1300,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}));
      B2(ptr).forEach(e=>kA(e,[{transform:'translate(0,0)'},{transform:'translate(60px,260px) rotate(120deg)',opacity:0}],{duration:1400,delay:120,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}));
      B2(rim).forEach(e=>kA(e,[{filter:'brightness(1.8)',opacity:1},{filter:'brightness(1)',opacity:.35}],{duration:700,fill:'forwards'}));
      shards(F,Rr,16,{s:1.3});ring(F,cx,cy,CRL,Rr.width*1.25,700,0,3);ring(F,cx,cy,A.CRW,Rr.width*.8,520,80,2)})}
  /* en el juego: la ruleta es un canvas que gira (#wspin); se toma su foto UNA vez (sin el desenfoque de la velocidad) y los gajos
     son esa foto recortada (8 gajos, el primero arriba, como la de verdad), con su orilla blanca como en la propuesta. Cada fotograma
     va pintado en UN canvas (con 8 capas recortadas del tamaño de la ruleta se trababa) y cada gajo que vuela, en uno chiquito */
  function brG(o,res){const wh=o.wheel||$('#wsw');if(!wh||!wh.offsetWidth){res();return}
    const sp=wh.querySelector('#wspin')||wh,cv=sp.querySelector('#wcv')||sp.querySelector('canvas'),rim=$('#wrim'),ptr=$('#ptr'),F=fxLay('atb'),WR=fxRect(wh),[cx,cy]=ctr(wh),Rr=rim&&rim.offsetWidth?fxRect(rim):pad(WR,WR.width*.08);
    if(lit(o)){flash(F,pad(Rr,Rr.width*.1),'50%',620);later(F,240,()=>{chroma(wh,520,1)});later(F,1000,()=>{fxDone(F);res()});return}
    const VR=pad(Rr,Rr.width*.24),GO=260,TO=GO+400,DT=180,CK=TO+3*DT+140,TC=CK+250,END=TC+1900;
    const k=wh.offsetWidth?WR.width/wh.offsetWidth:1,S=(sp.offsetWidth||wh.offsetWidth)*k,WB={left:cx-S/2,top:cy-S/2,width:S,height:S},th=angOf(sp);
    /* la foto de la ruleta (sus colores y números), sin girar */
    let ph=null;try{if(cv&&cv.width){ph=document.createElement('canvas');ph.width=cv.width;ph.height=cv.height;ph.getContext('2d').drawImage(cv,0,0)}}catch(e){ph=null}
    const DPR=Math.min(2,window.devicePixelRatio||1),RG=S/2;
    /* pinta el gajo i (en las medidas de la ruleta, el centro en 0,0 y sin girar) */
    const wedge=(x,i)=>{const a0=(-90+i*45)*PI/180,a1=a0+PI/4;x.beginPath();x.moveTo(0,0);x.arc(0,0,RG,a0,a1);x.closePath();
      x.save();x.clip();if(ph)x.drawImage(ph,-RG,-RG,S,S);else{x.fillStyle=WC[i%4];x.fill()}x.restore();
      x.lineWidth=4*k;x.lineJoin='round';x.strokeStyle='#fff5f8';x.stroke()};
    const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*DPR));c.height=Math.max(1,Math.round(h*DPR));c.style.cssText=`position:absolute;width:${f2(w)}px;height:${f2(h)}px;display:block`;const x=c.getContext('2d');x.scale(DPR,DPR);return[c,x]};
    /* el recuadro de un gajo alrededor del centro (para su canvas chiquito) */
    const box=i=>{const a0=-90+i*45,P=[[0,0]];for(let a=a0;a<=a0+45.01;a+=7.5)P.push([Math.cos(a*PI/180)*RG,Math.sin(a*PI/180)*RG]);const m=4*k+2;
      const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);return{x:Math.min(...xs)-m,y:Math.min(...ys)-m,w:Math.max(...xs)-Math.min(...xs)+2*m,h:Math.max(...ys)-Math.min(...ys)+2*m}};
    let unh=null;const und=fxUndo(()=>{if(unh){unh();unh=null}unTag(rim)});
    const rest=()=>{und();if(!wh.isConnected)return;kA(wh,[{transform:'scale(.3) rotate(-45deg)',opacity:0},{transform:'scale(1.12) rotate(6deg)',opacity:1,offset:.7},{transform:'scale(1) rotate(0deg)',opacity:1}],{duration:780,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'none'});chroma(wh,700,1)};
    later(F,END,()=>{rest();fxDone(F);res()});
    /* la ruleta del juego es más grande que la de la propuesta: su lluvia de estrellas va en un lienzo de a lo más ~520 px (estirado) */
    const w=voidL(F,VR,'50%',{sc:.8,ms:2600,sq:Math.min(1,520/Math.max(VR.width,VR.height))});w.style.opacity='.01';const wb=rel(WB,VR);
    /* un fotograma: los 8 gajos en un canvas (separados d y un poco chuecos con jt), girados con la ruleta */
    const mk=(d,rot,cr,jt)=>{const g=kP(w,`left:0;top:0;width:${f2(VR.width)}px;height:${f2(VR.height)}px;opacity:0`);
      if(rim&&rim.offsetWidth){const rc=A.fxClone(rim,rel(Rr,VR));A.cpCv(rim,rc);addSh(rc,'0 0 46px rgba(227,23,63,.65)');rc.style.borderRadius='50%';g.appendChild(rc)}
      const M=(d+40)*k,[c,x]=cvs(S+2*M,S+2*M);c.style.left=f2(wb.left-M)+'px';c.style.top=f2(wb.top-M)+'px';g.appendChild(c);
      x.translate(S/2+M,S/2+M);x.rotate((th+rot)*PI/180);
      for(let i=0;i<8;i++){const am=(-90+i*45+22.5)*PI/180;x.save();x.translate(Math.cos(am)*d*k,Math.sin(am)*d*k);if(jt)x.rotate(kR(-14,14)*PI/180);wedge(x,i);x.restore()}
      const wr=kP(g,`left:${f2(wb.left)}px;top:${f2(wb.top)}px;width:${f2(S)}px;height:${f2(S)}px;transform:rotate(${f2(th+rot)}deg);transform-origin:50% 50%`);
      if(cr)wr.insertAdjacentHTML('beforeend',cracks(f2(S),-90));
      if(ptr){const pc=vis(ptr,()=>A.fxClone(ptr,rel(fxRect(ptr),VR)));g.appendChild(pc)}
      return g};
    const g0=mk(0,0,0),FR=[mk(0,34,1),mk(24,70,0,1),mk(64,108,0,1)];g0.style.opacity='1';
    later(F,GO,()=>cutOpen(F,w,VR,'50%',cx,cy,-28,()=>{if(!unh)unh=sty([[wh,'visibility','hidden'],[ptr,'visibility','hidden']])}));
    let prev=g0;FR.forEach((g,j)=>later(F,TO+j*DT,()=>{if(prev===g0){g0.remove()}else ghost(prev,DT*2.4);g.style.opacity='1';chroma(g,DT*.8,1);prev=g}));
    let vc=null;later(F,CK,()=>{vc=vcrack(F,w,VR,cx,cy,{n:5})});
    later(F,TC,()=>{/* ya está rota: sus gajos ya van volando (encima de los pedazos del vacío), la flecha se cae y el aro se apaga */
      const top=kP(F,`left:${f2(WB.left)}px;top:${f2(WB.top)}px;width:${f2(S)}px;height:${f2(S)}px;transform:rotate(${f2(th+130)}deg);transform-origin:50% 50%`);
      vc&&vc.go(1.15,top);const ang=(th+130)*PI/180;chroma(top,500,1);
      for(let i=0;i<8;i++){const a=(-90+i*45+22.5)*PI/180,d0=64*k,d1=d0+kR(140,240)*k,fall=kR(160,300)*k,gx=fall*Math.sin(ang),gy=fall*Math.cos(ang),ro=kR(-160,160),bx=box(i),[sl,x]=cvs(bx.w,bx.h);
        sl.style.left=f2(RG+bx.x)+'px';sl.style.top=f2(RG+bx.y)+'px';sl.style.transformOrigin=`${f2(-bx.x)}px ${f2(-bx.y)}px`;x.translate(-bx.x,-bx.y);wedge(x,i);top.appendChild(sl);
        kA(sl,[{transform:`translate(${f2(Math.cos(a)*d0)}px,${f2(Math.sin(a)*d0)}px) rotate(${f2(ro*.15)}deg)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*(d0+d1)*.55+gx*.25)}px,${f2(Math.sin(a)*(d0+d1)*.55+gy*.25)}px) rotate(${f2(ro*.6)}deg)`,opacity:1,offset:.4},
          {transform:`translate(${f2(Math.cos(a)*d1+gx)}px,${f2(Math.sin(a)*d1+gy)}px) rotate(${f2(ro)}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'})}
      if(ptr){const pc=vis(ptr,()=>A.fxClone(ptr,fxRect(ptr)));F.appendChild(pc);kA(pc,[{transform:pc.style.transform||'none'},{transform:`translate(${f2(60*k)}px,${f2(260*k)}px) rotate(120deg)`,opacity:0}],{duration:1400,delay:120,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'})}
      if(rim)tagA(kA(rim,[{filter:'brightness(1.8)',opacity:1},{filter:'brightness(1)',opacity:.35}],{duration:700,fill:'forwards'}));
      shards(F,Rr,16,{s:1.3});ring(F,cx,cy,CRL,Rr.width*1.25,700,0,3);ring(F,cx,cy,A.CRW,Rr.width*.8,520,80,2)})}
  function brNow(o){return new Promise(res=>{try{brG(o,res)}catch(e){console.warn('atmb br',e);res()}})}
  /* si no salió al romperse (la ruleta ya se detuvo): un destello carmesí (no se vuelve a romper). En la vitrina: la de la propuesta */
  function br(o){if(o&&o.vit&&o.wh)return new Promise(res=>{try{brV(o,res)}catch(e){res()}});
    const wh=$('#wsw'),F=fxLay('atb');if(wh){const r=fxRect(wh);flash(F,pad(r,r.width*.06),'50%',620);later(F,200,()=>chroma(wh,520,1))}return new Promise(r=>setTimeout(()=>{fxDone(F);r()},900))}

  /* ---- ENTRADA «Tiempo borrado» (ATB.ent; la corta y la de muestra: ATB.entS). Va con el reloj de las entradas (F.__ck), así
     «Mundo detenido» también la congela ---- */
  function ent(F,el,ms,o,lite){o=o||{};F.__ck=1;const room=(el.closest&&el.closest('.j-team'))||o.room||el.parentElement;
    if(o.prev||ms<2500)return A.entS(el,{reveal:o.reveal,lite,ck:1});return A.ent(F,el,room,{reveal:o.reveal,lite})}
  /* las rondas de la partida (para la remontada): el marcador al empezar cada una */
  {const s7=startRound;startRound=function(){const r=s7.apply(this,arguments);try{if(G.st&&!G.sd){const a=Array.isArray(G.st.atbS)?G.st.atbS:(G.st.atbS=[]);a.push([+(($('#rn')||{}).textContent)||a.length+1,G.sc[0],G.sc[1]]);if(a.length>40)a.splice(0,a.length-40)}}catch(e){}return r}}
  return{ce:'ce_creadorb',entMs:A.ENTMS,ent,st,rm,pf,pfNow,br,brNow,whHTML}})();
Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
