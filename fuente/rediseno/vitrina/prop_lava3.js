/* PROPUESTAS para el set «Kaiju volcán» (Lava), dic 2026, 3.ª ronda. No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py lava3 fuente/rediseno/vitrina/prop_lava3.js).
   Lo que dijo el dueño de la 2.ª ronda: casi nada le gustó («estilo muy antiguo»). El rayo se veía «entre dibujo y 3D»: hay que
   quedarse con un estilo y que sea muy épico, como el aliento atómico de los monstruos gigantes del cine, pero de lava. Las letras:
   que se forjen o se moldeen con lava MIENTRAS pasa el rayo (no que el rayo tape y luego aparezcan). La entrada: que la fila salga
   DEL rayo (no que aparezca de la nada). Y aura, burbuja, MVP y robo nuevos, con buena calidad.
   El rayo nuevo (beam3) es todo de LUZ: capas con orillas suaves que se suman (resplandor, cuerpo, centro blanco), lava que corre
   por dentro (vetas claras y oscuras que avanzan), una espiral de energía alrededor, pulsos que viajan de la boca a la punta, el
   fogonazo de la boca y chispas de lava. Nada de rellenos planos con orilla dura. */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kC,kP,kA,kQuake,kNow,kSpr,kFx,kEmbers,kSnd,fxLay,fxDone,fxRect,fxClone}=K;
  const css=document.createElement('style');document.head.appendChild(css);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const sm=u=>{u=kC(u,0,1);return u*u*(3-2*u)},eo=u=>1-Math.pow(1-kC(u,0,1),3),ei=u=>Math.pow(kC(u,0,1),2);
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);

  /* ================= EL RAYO ATÓMICO DE LAVA ================= */
  const CV=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
  /* perfil de una capa a lo ancho del rayo (d = distancia al centro, de 0 a 1) */
  const prof=st=>CV(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);st.forEach(([d,c])=>{g.addColorStop(.5-d/2,c);g.addColorStop(.5+d/2,c)});x.fillStyle=g;x.fillRect(0,0,w,h)});
  const PA=prof([[0,'rgba(255,110,30,.42)'],[.3,'rgba(255,70,12,.22)'],[.65,'rgba(225,35,0,.07)'],[1,'rgba(200,20,0,0)']]);
  const PB=prof([[0,'rgba(255,138,40,1)'],[.35,'rgba(250,96,18,.92)'],[.64,'rgba(214,46,4,.58)'],[.86,'rgba(150,18,0,.18)'],[1,'rgba(120,8,0,0)']]);
  const PC=prof([[0,'rgba(255,255,250,1)'],[.25,'rgba(255,246,200,.92)'],[.55,'rgba(255,196,96,.42)'],[1,'rgba(255,150,40,0)']]);
  /* vetas de lava que corren por dentro (se repiten a lo largo sin costuras): claras (se suman) y oscuras (costra) */
  const gau=()=>{let s=0;for(let i=0;i<4;i++)s+=Math.random();return(s-2)/2};
  const streak=(x,cx,cy,len,th,col,a)=>{x.save();x.translate(cx,cy);x.scale(len/th,1);const g=x.createRadialGradient(0,0,0,0,0,th);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.beginPath();x.arc(0,0,th,0,7);x.fill();x.restore()};
  const vfade=(x,w,h,st)=>{x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,0,0,h);st.forEach(([o,a])=>g.addColorStop(o,`rgba(0,0,0,${a})`));x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'};
  const TXB=CV(512,128,(x,w,h)=>{x.globalCompositeOperation='lighter';const C=['255,214,130','255,172,72','255,244,210','255,136,40'];
    for(let i=0;i<190;i++){const y=h/2+gau()*h*.36,len=kR(40,240),th=kR(2,8)*(1-Math.min(.8,Math.abs(y-h/2)/(h/2)))+1.4,xx=kR(0,w),a=kR(.08,.3),c=C[i%4];for(const o of[-w,0,w])streak(x,xx+o,y,len,th,c,a)}
    vfade(x,w,h,[[0,0],[.22,.55],[.5,1],[.78,.55],[1,0]])});
  const TXD=CV(512,128,(x,w,h)=>{const C=['70,10,0','104,18,2','48,6,0'];
    for(let i=0;i<120;i++){const sd=Math.random()<.5?-1:1,y=h/2+sd*kR(.16,.44)*h,len=kR(50,220),th=kR(2.5,7),xx=kR(0,w),a=kR(.25,.6),c=C[i%3];for(const o of[-w,0,w])streak(x,xx+o,y,len,th,c,a)}
    vfade(x,w,h,[[0,0],[.12,.8],[.4,.5],[.5,0],[.6,.5],[.88,.8],[1,0]])});
  /* beam3(E,o): o.org(ms) = de dónde sale; o.tip(u,ms) = a dónde llega; o.d = cuánto dura; o.A = medio grueso; o.grow = cuánto tarda
     en llegar la punta; o.tail = cuánto tarda en irse (la cola se suelta de la boca y corre hacia la punta); o.S0(ms,L) cambia dónde
     empieza; o.Ak(ms) multiplica lo grueso; o.al(ms) la opacidad; o.hit(x,y) cuando la punta llega; o.end() al terminar */
  function beam3(E,o){const t0=kNow(),ph=kR(0,99),gi=kSpr('glow'),N=30,PU=[],D=o.d,GR=o.grow||200,TL=o.tail||260;let hit=0,lp=0,fl=1,last=t0;
    E.d((x,t,dt)=>{const ms=t-t0;if(ms>=D){try{o.end&&o.end()}catch(e){}return false}
      const M=o.org(ms),G=o.tip(ms/D,ms),dx=G[0]-M[0],dy=G[1]-M[1],L0=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),ux=dx/L0,uy=dy/L0;
      const g=eo(ms/GR),L=L0*g,tu=kC((ms-(D-TL))/TL,0,1),S0=o.S0?Math.min(L,o.S0(ms,L)):L*ei(tu),ts=ms/1000,al=o.al?o.al(ms):1;
      if(dt>0)fl+=(kR(.9,1.1)-fl)*.5;
      const A=o.A*fl*(1-.5*tu)*Math.min(1,.3+ms/90)*(o.Ak?o.Ak(ms):1);E.bl=Math.max(E.bl,(1-tu)*.85*al);E.lc=[M[0]+ux*L,M[1]+uy*L];
      const W=s=>{const tp=(o.flat?1:Math.min(1,.45+.55*s/(Math.min(L0,900)*.14+1)))*(o.flat?1:Math.sqrt(kC((L-s)/(A*1.1),0,1)));return A*tp*(1+.07*Math.sin(s*.013-ts*9+ph)+.05*Math.sin(s*.037+ts*14+ph*2))};
      x.save();x.translate(M[0],M[1]);x.rotate(an);
      if(L-S0>1&&al>0){const seg=(img,k,a,op)=>{x.globalCompositeOperation=op||'lighter';x.globalAlpha=a*al;const st=(L-S0)/N;for(let i=0;i<N;i++){const s=S0+i*st,w=W(s+st/2)*k;x.drawImage(img,s,-w,st+1,2*w)}};
        seg(PA,2.9,1);seg(PB,1.25,1);
        x.save();x.beginPath();x.rect(S0,-A*1.7,L-S0,A*3.4);x.clip();
        const tex=(img,v,h,a,op,fy)=>{x.globalCompositeOperation=op;x.globalAlpha=a*al;const tw=h*4,off=((ts*v)%tw+tw)%tw;for(let xx=off-tw;xx<L;xx+=tw){if(xx+tw<S0)continue;
          if(fy){x.save();x.scale(1,-1);x.drawImage(img,xx,-h/2,tw,h);x.restore()}else x.drawImage(img,xx,-h/2,tw,h)}};
        tex(TXD,900,A*2.5,.8,'source-over');tex(TXD,1300,A*2.2,.5,'source-over',1);tex(TXB,2300,A*2.3,.85,'lighter');tex(TXB,1450,A*1.9,.55,'lighter',1);
        x.restore();
        seg(PC,.4,1);
        /* espiral de energía (dos hebras; la de enfrente brilla más) */
        x.globalCompositeOperation='lighter';x.lineCap='round';
        for(const p of[0,Math.PI]){let px=null,py=null;for(let i=0;i<=72;i++){const s=S0+(L-S0)*i/72,a=s*(.013+.004*Math.sin(s*.004+p))-ts*22+p,y=W(s)*(.72+.12*Math.sin(s*.009-ts*5))*Math.sin(a),dp=Math.cos(a);
          if(px!=null){const k=(dp+1)/2;x.strokeStyle=dp>0?'#ffe6b0':'#ff8a2a';x.globalAlpha=(.025+.07*k)*al;x.lineWidth=A*(.2+.16*k);x.beginPath();x.moveTo(px,py);x.lineTo(s,y);x.stroke();
            x.globalAlpha=(.03+.13*k)*al;x.lineWidth=Math.max(1,A*(.025+.025*k));x.stroke()}px=s;py=y}}
        /* pulsos que corren de la boca a la punta */
        if(t-lp>105&&tu<.4){lp=t;PU.push({p:S0})}
        for(let i=PU.length-1;i>=0;i--){const q=PU[i];q.p+=3600*Math.max(0,(t-last)/1000);if(q.p>L){PU.splice(i,1);continue}if(q.p<S0)continue;
          const r=W(q.p)*1.3;x.save();x.translate(q.p,0);x.scale(.3,1);x.globalAlpha=.5*al;x.drawImage(gi,-r,-r,2*r,2*r);x.restore()}}
      x.restore();last=t;
      /* fogonazo de la boca (con su destello a lo ancho) y luz en la punta */
      x.globalCompositeOperation='lighter';const tx=M[0]+ux*L,ty=M[1]+uy*L;
      if(!o.noMouth&&S0<2){let r=A*(2.3+.3*Math.sin(ts*40));x.globalAlpha=.95*al;x.drawImage(gi,M[0]-r,M[1]-r,2*r,2*r);
        x.save();x.translate(M[0],M[1]);x.rotate(an+Math.PI/2);x.scale(1,.07);r=A*5.5;x.globalAlpha=.55*al;x.drawImage(gi,-r,-r,2*r,2*r);x.restore()}
      if(L-S0>1){const r=A*(g<1?1.7:2.4)*(1+.12*Math.sin(ts*33));x.globalAlpha=.9*al;x.drawImage(gi,tx-r,ty-r,2*r,2*r)}
      /* chispas de lava que se desprenden de la orilla */
      if(L-S0>1&&al>.3)for(let n=Math.floor(dt*130*(1-tu)+Math.random());n>0;n--){const s=kR(S0,L),sd=Math.random()<.5?1:-1,w=W(s)*.85,sp=kR(120,380);
        E.p({x:M[0]+ux*s-uy*w*sd,y:M[1]+uy*s+ux*w*sd,vx:-uy*sd*sp+ux*kR(80,420),vy:ux*sd*sp+uy*kR(80,420)-kR(20,120),g:900,dr:.6,life:kR(380,780),s:kR(2,4.6),tr:.022,col:'#ffc266',spr:'spark'})}
      if(g>=1&&!hit){hit=1;try{o.hit&&o.hit(tx,ty)}catch(e){}}
      /* donde pega: salpica lava hacia atrás */
      if(g>=1&&!o.noSplash&&tu<.7&&al>.3)for(let n=Math.floor(dt*110+Math.random());n>0;n--){const a=Math.atan2(-uy,-ux)+kR(-1.5,1.5),sp=kR(250,720);
        E.p({x:tx+kR(-.3,.3)*A,y:ty+kR(-.3,.3)*A,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(100,300),g:1500,dr:.3,life:kR(450,850),s:kR(3,7),tr:.02,col:'#ffb040',spr:'spark'})}
      return true});return{t0}}
  /* el estallido (mismo estilo: todo luz): destello, onda de choque, gotas de lava encendidas y humo con luz */
  function boom3(E,px,py,sz,big){kSnd('lava:explosion',0,big?1.2:.8);E.flash(px,py,big?1.2:.8,big?1100:800);const t0=kNow(),gi=kSpr('glow');
    E.d((x,t)=>{const u=(t-t0)/(big?800:600);if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(1-u);let r=sz*(1+2.4*Math.sqrt(u));x.drawImage(gi,px-r,py-r,r*2,r*2);
      x.globalAlpha=(1-u)*.85;x.strokeStyle='#ffe2a8';x.lineWidth=Math.max(1,sz*.18*(1-u));r=sz*(.4+3.6*eo(u));x.beginPath();x.ellipse(px,py,r,r*.6,0,0,7);x.stroke();return true});
    for(let i=0;i<(big?90:50);i++){const a=kR(0,Math.PI*2),sp=kR(250,1000)*(i%3?1:.55);E.p({x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(100,300),g:1300,dr:.4,life:kR(600,1200),s:kR(2.5,5.5),tr:.022,col:'#ffb34a',spr:'spark'})}
    for(let i=0;i<(big?12:6);i++){const a=kR(0,Math.PI*2),d=sz*kR(.2,.9),r=sz*kR(.45,.75);E.p({x:px+Math.cos(a)*d,y:py+Math.sin(a)*d*.6,vx:Math.cos(a)*kR(30,90),vy:-kR(40,120),life:kR(1500,2400),s:r,s1:r*2.6,a:.55,fi:.1,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.3})}}
  const boom3s=(E,px,py,sz)=>{const t0=kNow(),gi=kSpr('glow');E.d((x,t)=>{const u=(t-t0)/500;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(1-u);const r=sz*(1+2*Math.sqrt(u));x.drawImage(gi,px-r,py-r*1.4,r*2,r*2);return true})};
  /* la carga: luz que se junta en un punto, con chispas que llegan desde afuera */
  function charge(E,pt,ms,R0){const t0=kNow(),gi=kSpr('glow');E.d((x,t,dt)=>{const u=(t-t0)/ms;if(u>=1)return false;const q=pt(),r=R0*(.3+1.2*u*u)*(1+.1*Math.sin(t*.06));
      x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,.2+u);x.drawImage(gi,q[0]-r,q[1]-r,r*2,r*2);
      for(let n=Math.floor(dt*90*(.3+u)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),d=R0*kR(2.4,4.2);const p=E.p({x:q[0]+Math.cos(a)*d,y:q[1]+Math.sin(a)*d,life:kR(260,420),s:kR(1.8,3.4),tr:.03,col:'#ffd38a',spr:'spark'});if(p){p.x0=p.x;p.y0=p.y;p.hm=()=>q}}
      return true})}
  /* gotas de lava encendidas que se escurren de una orilla */
  const drip=(E,x,y,s)=>E.p({x,y,vx:kR(-8,8),vy:kR(10,60),g:kR(500,900),dr:.2,life:kR(600,1000),s:s||kR(2.4,4.2),tr:.035,col:'#ff9a2a',spr:'spark'});
  const steam=(E,x,y,k)=>{const r=kR(10,18)*(k||1);E.p({x,y,vx:kR(-14,14),vy:-kR(40,90),life:kR(1100,1700),s:r,s1:r*2.4,a:.35,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:.9})};

  /* ================= LETRAS: «Forjadas por el rayo» ================= */
  /* el rayo baja de afuera de la pantalla y su punta recorre la palabra como soplete: cada letra se llena de lava al rojo blanco
     de abajo hacia arriba en el instante en que la punta pasa por ella (salpica y escurre gotas) y luego se enfría hasta quedar
     como letra de lava. ~2.2 s */
  function wrA(box){const C=cells(box),L=C.map(c=>c.querySelector('i')),F=fxLay('pl3'),E=kFx(F),R=fxRect(box),W=E.W,H=E.H,n=C.length;
    L.forEach(l=>{l.style.opacity='0'});const CH=360,GR=140,SW=Math.max(620,n*95),END=CH+GR+SW+1500;later(F,END,()=>{fxDone(F);L.forEach(l=>{l.style.opacity=''})});
    const org=[R.left-W*.22,R.top-H*.85],x0=R.left-R.height*.5,x1=R.right+R.height*.35,y=R.top+R.height*.5,ux=(ms)=>kC((ms-GR)/SW,0,1);
    kSnd('lava:carga',0,.7);E.flash(0,0,.5,700);
    later(F,CH,()=>{kSnd('lava:aliento',0,1);kQuake([box.closest('.vt-wr')||box],3,SW+300,0,.6);
      beam3(E,{org:()=>org,tip:(u,ms)=>[x0+(x1-x0)*ux(ms),y],d:GR+SW+260,A:R.height*.36,grow:GR,tail:240})});
    C.forEach((c,i)=>{const r=fxRect(c),cx=r.left+r.width/2,tF=CH+GR+SW*((cx-x0)/(x1-x0)),l=L[i];
      later(F,tF,()=>{l.style.opacity='';
        kA(l,[{color:'#fff',textShadow:'0 0 4px #fff,0 0 12px #ffe2a0,0 0 24px #ff8a1a',clipPath:'inset(100% -20% -20% -20%)',transform:'translateY(2px) scale(1.18)'},
          {color:'#fff',textShadow:'0 0 4px #fff,0 0 12px #ffe2a0,0 0 24px #ff8a1a',clipPath:'inset(0% -20% -20% -20%)',transform:'scale(1.14)',offset:.14},
          {color:'#fff1b0',textShadow:'0 0 3px #fff,0 0 10px #ffb347,0 0 22px #ff6a1a',clipPath:'inset(-20% -20% -20% -20%)',transform:'scale(1)',offset:.34},
          {color:'#ffb050',textShadow:'0 0 6px #ff8a1a,0 0 16px #e2540f',clipPath:'inset(-20% -20% -20% -20%)',transform:'scale(1)',offset:.68},
          {clipPath:'inset(-20% -20% -20% -20%)',transform:'scale(1)'}],{duration:1500,fill:'none'});
        kA(c,[{boxShadow:'inset 0 0 0 2px #fff3c4,0 0 22px rgba(255,160,60,.9)',filter:'brightness(1.8)'},{boxShadow:'inset 0 0 0 1px rgba(255,120,40,.6),0 0 10px rgba(226,84,15,.5)',filter:'brightness(1.15)',offset:.4},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),0 0 0 rgba(0,0,0,0)',filter:'none'}],{duration:1400,fill:'none'});
        for(let k=0;k<16;k++){const a=kR(-Math.PI,0),sp=kR(140,420);E.p({x:cx+kR(-.3,.3)*r.width,y:r.top+r.height*.6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1300,dr:.4,life:kR(420,760),s:kR(2,4),tr:.022,col:'#ffc266',spr:'spark'})}
        for(let k=0;k<3;k++)later(F,kR(150,700),()=>drip(E,cx+kR(-.25,.25)*r.width,r.bottom-2));
        later(F,800,()=>steam(E,cx,r.top,.7))})});
    return END-600}

  /* ================= ENTRADA: «Nace del rayo» ================= */
  /* la sala se oscurece; afuera de la pantalla se carga la luz; el rayo cruza la sala justo a la altura de tu fila y se detiene
     donde termina; luego la cola se recoge hasta el inicio de tu fila: lo que queda del rayo tiene su tamaño, se hace tu fila al
     rojo blanco y se enfría escurriendo gotas y echando vapor. ~3 s */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pl3'),[cx,cy,R]=ctr(li),rr=fxRect(room),W=innerWidth,END=3300;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+80);
    const dk=kP(F,`left:${rr.left-60}px;top:${rr.top-60}px;width:${rr.width+120}px;height:${rr.height+120}px;background:radial-gradient(closest-side,rgba(10,3,2,.62),rgba(10,3,2,.5) 70%,rgba(10,3,2,0));`);
    kA(dk,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.6},{opacity:0}],{duration:END});
    const E=kFx(F),ox=-60,CH=650,GR=230,HO=520,CO=300,HAND=CH+GR+HO+CO,A0=R.height*.62,A1=R.height*.5;
    kSnd('lava:carga',0,1);charge(E,()=>[6,cy],CH,R.height*.8);kQuake([room],2,CH);
    const sx=R.left-ox,TB=GR+HO;
    later(F,CH,()=>{kSnd('lava:aliento',0,1.1);kQuake([room],7,HO+GR,1,.8);
      beam3(E,{org:()=>[ox,cy],tip:()=>[R.right+R.height*.15,cy],d:GR+HO+CO+380,A:A0,grow:GR,flat:1,noSplash:1,
        S0:(ms,L)=>sx*sm((ms-TB)/CO),Ak:ms=>1-(1-A1/A0)*sm((ms-TB)/CO),al:ms=>1-sm((ms-TB-CO)/380),
        hit:(x,y)=>{boom3(E,x,y,R.height*.7,0)}})});
    later(F,HAND,()=>{li.style.opacity='';
      kA(li,[{filter:'brightness(3.2) saturate(0)',boxShadow:'0 0 34px 8px rgba(255,200,110,.95),inset 0 0 0 3px #fff7da'},
        {filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-18deg)',boxShadow:'0 0 26px 5px rgba(255,130,40,.85),inset 0 0 0 3px #ffb347',offset:.28},
        {filter:'brightness(1.25) sepia(.55) saturate(2.2) hue-rotate(-15deg)',boxShadow:'0 0 16px 2px rgba(226,84,15,.6),inset 0 0 0 2px #e2540f',offset:.6},
        {filter:'none',boxShadow:'0 0 0 0 rgba(0,0,0,0),inset 0 0 0 0 rgba(0,0,0,0)'}],{duration:1600,fill:'none'});
      const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1500;if(u>=1)return false;if(Math.random()<dt*26*(1-u))drip(E,kR(R.left+8,R.right-8),R.bottom-2);if(Math.random()<dt*9*(1-u))steam(E,kR(R.left,R.right),R.top+4,.8);return true})})})}

  /* ================= AURA ================= */
  const lay=(back,front)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${L(front)}</div>`};
  const rot=(dur,rev,from)=>`<animateTransform attributeName="transform" type="rotate" from="${from||0} 100 100" to="${(from||0)+(rev?-360:360)} 100 100" dur="${dur}s" repeatCount="indefinite"/>`;
  /* A «Magma vivo»: un anillo de lava de verdad: costra oscura con lava que corre por dentro en varias capas a distinto paso (así se
     ve que fluye), placas de costra que se van y vuelven, resplandor de calor afuera y brasas que suben; cada 4 s el anillo se
     enciende y una ola de luz le da la vuelta */
  function auraA(){const T=4;let em='';
    for(let i=0;i<9;i++){const a=(-150+i*15+(i%2)*6)*Math.PI/180,x=100+Math.cos(a)*112,y=100+Math.sin(a)*112,d=(i*.37)%1.6;
      em+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${1.4+(i%3)*.6}" fill="#ffd27a"><animateTransform attributeName="transform" type="translate" values="0 0;${(i%2?6:-6)} -46" dur="${1.6+(i%3)*.3}s" begin="-${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;.8;0" keyTimes="0;.15;.6;1" dur="${1.6+(i%3)*.3}s" begin="-${d}s" repeatCount="indefinite"/></circle>`}
    const back=`<defs><radialGradient id="l3a-h"><stop offset=".66" stop-color="#ff5a0a" stop-opacity="0"/><stop offset=".78" stop-color="#ff6a14" stop-opacity=".45"/><stop offset=".9" stop-color="#c2410c" stop-opacity=".16"/><stop offset="1" stop-color="#8a1a04" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="146" fill="url(#l3a-h)"><animate attributeName="opacity" values=".75;1;.75" dur="2.2s" repeatCount="indefinite"/></circle>
      <circle cx="100" cy="100" r="112" fill="none" stroke="#3a0a02" stroke-width="22"/>
      <circle cx="100" cy="100" r="112" fill="none" stroke="#a8240a" stroke-width="18"/>
      <g>${rot(9)}<circle cx="100" cy="100" r="112" fill="none" stroke="#ff6a14" stroke-width="13" stroke-dasharray="46 10 22 16 30 12" stroke-linecap="round"/></g>
      <g>${rot(6.5,1,40)}<circle cx="100" cy="100" r="112" fill="none" stroke="#ffb347" stroke-width="7" stroke-dasharray="20 34 9 26 14 40" stroke-linecap="round"/></g>
      <g>${rot(4,0,80)}<circle cx="100" cy="100" r="112" fill="none" stroke="#fff0c0" stroke-width="2.4" stroke-dasharray="10 50 4 36 7 60" stroke-linecap="round"/></g>
      <g>${rot(16,0,15)}<circle cx="100" cy="100" r="112" fill="none" stroke="#260602" stroke-width="15" stroke-dasharray="26 38 14 52 20 46" stroke-linecap="butt" opacity=".82"/></g>`;
    const front=`<circle cx="100" cy="100" r="112" fill="none" stroke="#fff3c4" stroke-width="8" stroke-dasharray="70 634" stroke-linecap="round" opacity="0">
        <animate attributeName="stroke-dashoffset" values="0;-704" dur="${T}s" repeatCount="indefinite" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .2 1"/>
        <animate attributeName="opacity" values="0;0;.95;.95;0" keyTimes="0;.08;.15;.7;.85" dur="${T}s" repeatCount="indefinite"/></circle>
      <circle cx="100" cy="100" r="112" fill="none" stroke="#ff8a1a" stroke-width="24" opacity="0"><animate attributeName="opacity" values="0;0;.35;0;0" keyTimes="0;.1;.2;.5;1" dur="${T}s" repeatCount="indefinite"/></circle>${em}`;
    return lay(back,front)}
  /* B «Órbita atómica»: una chispa del aliento atómico le da vueltas al animalito: cabeza blanca y cola de lava que se enfría
     (de blanco a amarillo, naranja y rojo); deja un aro tibio. Cada 5 s se acelera, brilla más y echa chispas */
  function auraB(){let tr='';const N=22;
    for(let i=N;i>=0;i--){const u=i/N,a=-u*150*Math.PI/180,x=100+Math.cos(a)*114,y=100+Math.sin(a)*114,r=(9-6.5*u)*(1-.2*u),c=u<.1?'#fffbea':u<.3?'#ffe08a':u<.55?'#ff9a2a':u<.8?'#e2540f':'#a8240a';
      tr+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${c}" opacity="${f2(1-u*.85)}"/>`}
    const KT='0;.62;.7;1',RV='0 100 100;223 100 100;403 100 100;720 100 100';
    const back=`<defs><radialGradient id="l3b-g"><stop offset="0" stop-color="#fff" /><stop offset=".25" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#ff8a1a" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a0a" stop-opacity="0"/></radialGradient>
        <radialGradient id="l3b-h"><stop offset=".7" stop-color="#ff5a0a" stop-opacity="0"/><stop offset=".8" stop-color="#ff6a14" stop-opacity=".3"/><stop offset="1" stop-color="#8a1a04" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="140" fill="url(#l3b-h)"/>
      <circle cx="100" cy="100" r="114" fill="none" stroke="#7a1404" stroke-width="6" opacity=".8"/><circle cx="100" cy="100" r="114" fill="none" stroke="#ff7a1a" stroke-width="2" opacity=".55"/>`;
    const comet=(k,op)=>`<g opacity="${op}"><animateTransform attributeName="transform" type="rotate" values="${RV.split(';').map(v=>{const p=v.split(' ');return(+p[0]+k)+' 100 100'}).join(';')}" keyTimes="${KT}" dur="5s" repeatCount="indefinite"/>
      <g style="mix-blend-mode:screen">${tr}<circle cx="214" cy="100" r="26" fill="url(#l3b-g)"><animate attributeName="r" values="22;22;38;22;22" keyTimes="0;.6;.66;.74;1" dur="5s" repeatCount="indefinite"/></circle><circle cx="214" cy="100" r="5" fill="#fff"/></g></g>`;
    let sp='';for(let i=0;i<10;i++){const a=i*36*Math.PI/180;sp+=`<line x1="214" y1="100" x2="${f2(214+Math.cos(a)*22)}" y2="${f2(100+Math.sin(a)*22)}" stroke="#ffd27a" stroke-width="2" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.64;.66;.75;1" dur="5s" repeatCount="indefinite"/></line>`}
    const front=comet(0,1).replace('</g></g>',`${sp}</g></g>`)+comet(180,.45);
    return lay(back,front)}

  /* ================= BURBUJA ================= */
  css.textContent+=`.pl3-buA p{border:4px solid transparent!important;background:linear-gradient(180deg,#341006,#1a0603) padding-box,url(img/kaiju/lava_tex.webp) 0 0/120px border-box!important;color:#ffeccc!important;
      box-shadow:0 0 14px rgba(255,110,20,.5),inset 0 -8px 12px rgba(255,90,10,.18);animation:pl3Lv 6s linear infinite}.pl3-buA p b{color:#ffb347!important}
    @keyframes pl3Lv{to{background-position:0 0,120px 0}}
    .pl3-buB p{background:linear-gradient(180deg,#2a0c06,#160503)!important;border:2px solid #d64a10;color:#ffeccc!important;box-shadow:0 0 10px rgba(226,84,15,.45),inset 0 0 0 1px rgba(255,180,90,.25)}.pl3-buB p b{color:#ffb347!important}`;
  /* A: el mensaje llega al rojo blanco y se enfría (escurre gotas y echa vapor); el borde es lava que corre */
  function buA(p){const F=fxLay('pl3'),E=kFx(F),r=fxRect(p);later(F,2000,()=>fxDone(F));
    kA(p,[{filter:'brightness(2.6) sepia(1) saturate(4) hue-rotate(-12deg)',transform:'scale(1.06)'},{filter:'brightness(1.5) sepia(.6) saturate(2.5) hue-rotate(-15deg)',transform:'scale(1)',offset:.35},{filter:'none',transform:'none'}],{duration:1100,fill:'none'});
    for(let k=0;k<6;k++)later(F,k*120+60,()=>drip(E,kR(r.left+10,r.right-10),r.bottom-2,kR(2.2,3.4)));for(let k=0;k<4;k++)later(F,300+k*140,()=>steam(E,kR(r.left,r.right),r.top+4,.6))}
  /* B: la punta del rayo, chiquita como soplete, le da la vuelta al globo y lo suelda: deja el borde al rojo vivo, que se enfría */
  function buB(p){const F=fxLay('pl3'),E=kFx(F),r=fxRect(p),gi=kSpr('glow'),rad=Math.min(14,r.height/2),D=520,TR=[];later(F,1900,()=>fxDone(F));
    const pts=[];const add=(x,y)=>pts.push([x,y]);const L=r.left,T=r.top,R=r.right,B=r.bottom;
    for(let i=0;i<=20;i++)add(L+rad+(R-L-2*rad)*i/20,T);for(let i=1;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI/2;add(R-rad+Math.cos(a)*rad,T+rad+Math.sin(a)*rad)}
    for(let i=1;i<=8;i++)add(R,T+rad+(B-T-2*rad)*i/8);for(let i=1;i<=6;i++){const a=i/6*Math.PI/2;add(R-rad+Math.cos(a)*rad,B-rad+Math.sin(a)*rad)}
    for(let i=1;i<=20;i++)add(R-rad-(R-L-2*rad)*i/20,B);for(let i=1;i<=6;i++){const a=Math.PI/2+i/6*Math.PI/2;add(L+rad+Math.cos(a)*rad,B-rad+Math.sin(a)*rad)}
    for(let i=1;i<=8;i++)add(L,B-rad-(B-T-2*rad)*i/8);for(let i=1;i<=6;i++){const a=Math.PI+i/6*Math.PI/2;add(L+rad+Math.cos(a)*rad,T+rad+Math.sin(a)*rad)}
    p.style.borderColor='transparent';const t0=kNow();kSnd('lava:aliento',0,.3);
    E.d((x,t,dt)=>{const ms=t-t0,u=kC(ms/D,0,1),n=Math.floor(u*(pts.length-1));while(TR.length<=n)TR.push(t);
      x.globalCompositeOperation='lighter';
      for(let i=0;i<TR.length;i++){const a=(t-TR[i])/900;if(a>=1)continue;const q=pts[i],s=4+6*(1-a);x.globalAlpha=(1-a)*.9;x.drawImage(gi,q[0]-s,q[1]-s,s*2,s*2)}
      if(u<1){const q=pts[n],s=16+4*Math.sin(ms*.08);x.globalAlpha=1;x.drawImage(gi,q[0]-s,q[1]-s,s*2,s*2);
        for(let k=Math.floor(dt*90+Math.random());k>0;k--)E.p({x:q[0],y:q[1],vx:kR(-160,160),vy:kR(-220,60),g:900,life:kR(250,500),s:kR(1.5,3),tr:.02,col:'#ffd38a',spr:'spark'})}
      if(ms>D+900){p.style.borderColor='';return false}
      if(ms>D&&!p.__w){p.__w=1;p.style.borderColor='';kA(p,[{borderColor:'#fff3c4',boxShadow:'0 0 16px rgba(255,170,70,.9)'},{borderColor:'#ff8a1a',boxShadow:'0 0 12px rgba(255,110,20,.7)',offset:.35},{}],{duration:900,fill:'none'})}
      return true})}

  /* ================= MVP ================= */
  /* A «Rugido al cielo»: todo se oscurece y tres anillos de luz suben desde abajo hasta tu tarjeta (la carga, como los picos de la
     espalda que se encienden); tu tarjeta se pone al rojo blanco, ruge y suelta el aliento atómico hacia el cielo y lo barre de un
     lado a otro (la orilla de arriba estalla por donde pasa); luego cae una lluvia de lava y tu tarjeta se queda brillando */
  function mvA(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl3 fx-top'),[cx,cy,r]=ctr(av),W=innerWidth,H=innerHeight,END=4800;later(F,END,()=>{fxDone(F);res()});
    const sc=el.closest('.vs-mv')||el.parentNode;
    const dk=kP(F,`width:100%;height:100%;background:radial-gradient(circle at ${cx}px ${cy}px,rgba(8,2,1,0) ${r.width*.55}px,rgba(8,2,1,.72) ${r.width*2.4}px)`);kA(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.78},{opacity:0}],{duration:END});
    const E=kFx(F),cp=fxClone(av,r);F.appendChild(cp);const gi=kSpr('glow');
    kSnd('lava:carga',0,1);
    for(let i=0;i<3;i++){const t0=kNow()+i*330;E.d((x,t)=>{const u=(t-t0)/520;if(u<0)return true;if(u>=1){kA(cp,[{filter:'brightness(1.9) drop-shadow(0 0 22px #ffb347)'},{filter:'brightness(1.2) drop-shadow(0 0 10px #ff8a1a)'}],{duration:260,fill:'forwards'});return false}
      const e=ei(u),y=H+60+(cy-H-60)*e,rx=W*.42+(r.width*.55-W*.42)*e,ry=rx*.22;x.globalCompositeOperation='lighter';x.globalAlpha=.85*Math.min(1,u*4);x.strokeStyle='#ffcf7a';x.lineWidth=3+5*(1-e);
      x.beginPath();x.ellipse(cx,y,rx,ry,0,0,7);x.stroke();x.globalAlpha=.4;x.lineWidth=14;x.strokeStyle='#ff6a14';x.stroke();return true})}
    later(F,1050,()=>{kSnd('lava:rugido',0,1.1);kQuake([sc],6,420);kA(cp,[{filter:'brightness(1.2) drop-shadow(0 0 10px #ff8a1a)'},{filter:'brightness(3) saturate(0) drop-shadow(0 0 34px #fff0c0)'}],{duration:260,fill:'forwards'});charge(E,()=>[cx,cy-r.height*.42],300,r.width*.3)});
    later(F,1350,()=>{kSnd('lava:aliento',0,1.3);kQuake([sc],15,2000,1.8,1);
      beam3(E,{org:()=>[cx,cy-r.height*.4],tip:(u,ms)=>{const k=sm(kC((ms-200)/1700,0,1));return[cx+W*(-.75+1.5*k),-H*.32]},d:2100,A:H*.092,grow:220,tail:420,noSplash:1});
      /* donde el rayo cruza la orilla de arriba: luz y estallidos que lo siguen */
      const t0=kNow(),O=[cx,cy-r.height*.4];let lx=-1e4;E.d((x,t,dt)=>{const ms=t-t0,u=ms/2100;if(u>=1)return false;const k=sm(kC((ms-200)/1700,0,1)),tx=cx+W*(-.75+1.5*k),f=O[1]/(O[1]+H*.32),ix=O[0]+(tx-O[0])*f,a=Math.min(1,u*6)*(1-sm((u-.8)/.2)),s=H*.3*a*(1+.1*Math.sin(t*.05));
        x.globalCompositeOperation='lighter';x.globalAlpha=.85;x.drawImage(gi,ix-s,-s*.6,s*2,s*1.4);
        if(Math.abs(ix-lx)>W*.12&&ix>0&&ix<W&&a>.5){lx=ix;boom3(E,ix,4,H*.07,0)}
        for(let n=Math.floor(dt*60*a+Math.random());n>0;n--)E.p({x:ix+kR(-W*.04,W*.04),y:kR(0,20),vx:kR(-420,420),vy:kR(40,260),g:700,dr:.3,life:kR(700,1200),s:kR(2.5,5),tr:.03,col:'#ffb34a',spr:'spark'});return true})});
    later(F,3100,()=>{const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1500;if(u>=1)return false;for(let n=Math.floor(dt*55*(1-u)+Math.random());n>0;n--)E.p({x:kR(0,W),y:kR(-30,-5),vx:kR(-30,30),vy:kR(180,420),g:700,life:kR(1300,2000),s:kR(2.2,4.6),tr:.035,col:'#ff9a2a',spr:'spark'});return true});
      kA(cp,[{filter:'brightness(3) saturate(0) drop-shadow(0 0 34px #fff0c0)'},{filter:'brightness(1.35) drop-shadow(0 0 10px #ffcf7a) drop-shadow(0 0 26px #ff7a14)',offset:.35},{filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'}],{duration:1500,fill:'forwards'})})})}
  /* B «Círculo de fuego»: el aliento baja de afuera de la pantalla y su punta le da una vuelta completa a tu tarjeta por el piso:
     va dejando un anillo de lava al rojo blanco que se enfría; al cerrarse, el anillo estalla en llamas y te queda alrededor */
  function mvB(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl3 fx-top'),[cx,cy,r]=ctr(av),W=innerWidth,H=innerHeight,END=4700;later(F,END,()=>{fxDone(F);res()});
    const sc=el.closest('.vs-mv')||el.parentNode;
    const dk=kP(F,`width:100%;height:100%;background:radial-gradient(circle at ${cx}px ${cy}px,rgba(8,2,1,0) ${r.width*.6}px,rgba(8,2,1,.66) ${r.width*2.4}px)`);kA(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.8},{opacity:0}],{duration:END});
    const E=kFx(F),gi=kSpr('glow'),hot=kSpr('hot'),ex=cx,ey=cy+r.height*.5,rx=r.width*1.05,ry=r.height*.3,TR=[];
    /* el anillo que deja (va debajo de la tarjeta: la copia va encima del canvas) */
    E.d((x,t)=>{x.globalCompositeOperation='lighter';for(const q of TR){const a=(t-q.t)/3200;if(a>=1)continue;const h=Math.max(0,1-a*1.8),s=r.width*(.17+.05*Math.sin(q.t*.01+t*.006));
        x.globalAlpha=Math.min(1,(1-a)*1.6)*.8;x.drawImage(hot,q.x-s*1.7,q.y-s*.75,s*3.4,s*1.5);if(h>0){x.globalAlpha=h;x.drawImage(gi,q.x-s*1.1,q.y-s*.55,s*2.2,s*1.1)}}return true});
    const cp=fxClone(av,r);F.appendChild(cp);
    kSnd('lava:carga',0,.9);E.flash(W,0,.5,800);
    const CH=600,GR=200,SW=1500,a0=Math.PI*.92;
    later(F,CH,()=>{kSnd('lava:aliento',0,1.2);kQuake([sc],10,SW+400,1.2,1);
      const pos=ms=>{const u=kC((ms-GR)/SW,0,1),a=a0+Math.PI*2*(.15*sm(u)+.85*u)*1.02;return[ex+rx*Math.cos(a),ey+ry*Math.sin(a)]};
      let lt=0;beam3(E,{org:()=>[W*1.04,-H*.12],tip:(u,ms)=>{const q=pos(ms);if(ms>=GR&&ms-lt>14){lt=ms;TR.push({x:q[0],y:q[1],t:kNow()});
          if(Math.random()<.5)E.p({x:q[0],y:q[1],vx:kR(-40,40),vy:-kR(80,200),g:-30,life:kR(380,700),s:kR(6,11),s1:2,a:.9,spr:'glow'})}return q},d:GR+SW+260,A:H*.06,grow:GR,tail:240,
        hit:(x,y)=>boom3(E,x,y,r.width*.3,0)})});
    later(F,CH+GR+SW+120,()=>{kSnd('lava:explosion',0,1);E.flash(ex,ey,1,900);kQuake([sc],12,600,1,1);
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2,px=ex+rx*Math.cos(a),py=ey+ry*Math.sin(a);boom3s(E,px,py,r.width*.16);for(let k=0;k<8;k++)E.p({x:px,y:py,vx:kR(-90,90),vy:-kR(240,560),g:900,life:kR(500,900),s:kR(2.5,5),tr:.025,col:'#ffc266',spr:'spark'})}
      const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1700;if(u>=1)return false;for(let n=Math.floor(dt*150*(1-u*.7)+Math.random());n>0;n--){const a=kR(0,Math.PI*2);E.p({x:ex+rx*Math.cos(a),y:ey+ry*Math.sin(a),vx:kR(-20,20),vy:-kR(80,230),g:-60,life:kR(450,900),s:kR(9,17),s1:2,a:.9,spr:'glow'})}return true});
      kA(cp,[{filter:'brightness(1.8) drop-shadow(0 0 26px #ffb347)'},{filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'}],{duration:1600,fill:'forwards'})})})}

  /* ================= ROBO GRANDE ================= */
  const ptsOf=t=>{const m=(t.querySelector('em')||t).textContent.match(/(\d+)\s*$/);return m?+m[1]:0};
  const char=(t,d)=>kA(t,[{filter:'brightness(3) saturate(0)',boxShadow:'0 0 26px rgba(255,200,110,.95)'},{filter:'brightness(1.6) sepia(1) saturate(4) hue-rotate(-15deg)',boxShadow:'0 0 18px rgba(255,120,30,.8)',offset:.15},
      {filter:'brightness(.35) sepia(1) hue-rotate(-20deg)',boxShadow:'inset 0 0 0 2px rgba(255,110,20,.75),0 0 8px rgba(226,84,15,.5)',offset:.4},{filter:'brightness(.35) sepia(1) hue-rotate(-20deg)',boxShadow:'inset 0 0 0 1px rgba(255,110,20,.3)',offset:.75},{filter:'none',boxShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:d,fill:'none'});
  /* A «Fundición»: el aliento entra por el lado de tu equipo y su punta recorre las fichas robadas: cada una se pone al rojo blanco
     y de ella sale una bola de lava con sus puntos que vuela en arco a tu marcador (el número sube con cada una); las fichas quedan
     quemadas un momento */
  function stA(B){return new Promise(res=>{const F=fxLay('pl3'),E=kFx(F),W=E.W,H=E.H,T=B.tiles,pt=B.pt[1],[sx,sy]=ctr(pt),gi=kSpr('glow'),n=T.length,CH=450,GR=180,SW=n*300,END=CH+GR+SW+1900;later(F,END,()=>{fxDone(F);res()});
    const C=T.map(t=>ctr(t)),org=[W*1.07,H*.5];let sum=+pt.textContent||0;
    kSnd('lava:carga',0,.9);charge(E,()=>[W-6,H*.5],CH,H*.06);
    later(F,CH,()=>{kSnd('lava:aliento',0,1.1);kQuake([B.gm],7,SW+300,.8,1);
      beam3(E,{org:()=>org,tip:(u,ms)=>{const k=kC((ms-GR)/SW,0,1)*(n-1),i=Math.min(n-2,Math.floor(k)),f=k-i;if(n<2)return[C[0][0],C[0][1]];return[C[i][0]+(C[i+1][0]-C[i][0])*f,C[i][1]+(C[i+1][1]-C[i][1])*f]},d:GR+SW+300,A:H*.05,grow:GR,tail:260})});
    T.forEach((t,i)=>{const[tx,ty,tr]=C[i],tH=CH+GR+(n>1?SW*i/(n-1):0),v=ptsOf(t);
      later(F,tH,()=>{char(t,END-tH);kSnd('lava:explosion',0,.5);
        for(let k=0;k<14;k++)E.p({x:tx+kR(-.4,.4)*tr.width,y:ty,vx:kR(-260,260),vy:-kR(100,380),g:1300,life:kR(400,700),s:kR(2,4),tr:.02,col:'#ffc266',spr:'spark'});
        const t0=kNow()+160,D=760,mx=(tx+sx)/2,my=Math.min(ty,sy)-H*.22,s0=Math.max(10,tr.height*.42);
        E.d((x,t,dt)=>{const u=(t-t0)/D;if(u<0)return true;if(u>=1){sum+=v;pt.textContent=sum;kA(pt,[{transform:'scale(1.35)',filter:'brightness(1.8) drop-shadow(0 0 12px #ff8a1a)'},{transform:'none',filter:'none'}],{duration:420,fill:'none'});E.flash(sx,sy,.45,400);
            for(let k=0;k<12;k++)E.p({x:sx,y:sy,vx:kR(-220,220),vy:-kR(60,300),g:1100,life:kR(350,650),s:kR(2,4),tr:.02,col:'#ffc266',spr:'spark'});return false}
          const e=u*u*(3-2*u),q=1-e,px=q*q*tx+2*q*e*mx+e*e*sx,py=q*q*ty+2*q*e*my+e*e*sy,s=s0*(1-.35*e);
          x.globalCompositeOperation='lighter';x.globalAlpha=1;x.drawImage(gi,px-s*1.8,py-s*1.8,s*3.6,s*3.6);
          for(let k=Math.floor(dt*120+Math.random());k>0;k--)E.p({x:px+kR(-3,3),y:py+kR(-3,3),vx:kR(-30,30),vy:kR(-30,30),life:kR(260,480),s:s*kR(.4,.7),s1:1,a:.8,spr:'glow'});return true})})});
    later(F,CH+GR+SW+1100,()=>{E.flash(sx,sy,.8,700);kQuake([B.gm],8,400)})})}
  /* B «Río de lava»: TU MARCADOR suelta el aliento contra las fichas robadas (las recorre de arriba abajo y revientan); al
     apagarse, la lava de las fichas regresa como un río de gotas encendidas hasta tu marcador */
  function stB(B){return new Promise(res=>{const F=fxLay('pl3'),E=kFx(F),W=E.W,H=E.H,T=B.tiles,pt=B.pt[1],[sx,sy,sr]=ctr(pt),n=T.length,CH=500,GR=180,SW=n*260,RV=1100,END=CH+GR+SW+RV+1500;later(F,END,()=>{fxDone(F);res()});
    const C=T.map(t=>ctr(t)),fin=(+pt.textContent||0)+T.reduce((s,t)=>s+ptsOf(t),0);
    kSnd('lava:carga',0,1);charge(E,()=>[sx,sy],CH,sr.height*.7);kA(pt,[{filter:'none'},{filter:'brightness(2.2) drop-shadow(0 0 16px #ffb347)'}],{duration:CH,fill:'forwards'});
    later(F,CH,()=>{kSnd('lava:rugido',0,.9);kSnd('lava:aliento',80,1.1);kQuake([B.gm],8,SW+300,1,1);
      beam3(E,{org:()=>[sx,sy+sr.height*.3],tip:(u,ms)=>{const k=kC((ms-GR)/SW,0,1)*(n-1),i=Math.min(Math.max(0,n-2),Math.floor(k)),f=n>1?k-i:0;return n<2?[C[0][0],C[0][1]]:[C[i][0]+(C[i+1][0]-C[i][0])*f,C[i][1]+(C[i+1][1]-C[i][1])*f]},d:GR+SW+260,A:H*.055,grow:GR,tail:240})});
    T.forEach((t,i)=>{const[tx,ty,tr]=C[i],tH=CH+GR+(n>1?SW*i/(n-1):0);later(F,tH,()=>{char(t,END-tH);boom3(E,tx,ty,tr.height*.55,0)})});
    later(F,CH+GR+SW+300,()=>{kA(pt,[{filter:'brightness(2.2) drop-shadow(0 0 16px #ffb347)'},{filter:'brightness(1.2) drop-shadow(0 0 6px #ff8a1a)'}],{duration:300,fill:'forwards'});
      const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/RV;if(u>=1)return false;for(let n2=Math.floor(dt*170*(1-u*.6)+Math.random());n2>0;n2--){const q=C[Math.floor(Math.random()*n)],p=E.p({x:q[0]+kR(-.35,.35)*q[2].width,y:q[1]+kR(-.3,.3)*q[2].height,life:kR(520,780),s:kR(4,9),s1:kR(2,4),a:.95,spr:'glow'});
          if(p){p.x0=p.x;p.y0=p.y;p.sw=kR(-60,60);p.hm=()=>[sx,sy]}}return true});
      later(F,RV+250,()=>{pt.textContent=fin;E.flash(sx,sy,1,800);kQuake([B.gm],10,500,.8,1);kA(pt,[{transform:'scale(1.45)',filter:'brightness(2.4) drop-shadow(0 0 18px #ffb347)'},{transform:'none',filter:'none'}],{duration:700,fill:'forwards'});
        for(let k=0;k<30;k++)E.p({x:sx,y:sy,vx:kR(-320,320),vy:-kR(80,420),g:1100,life:kR(450,800),s:kR(2,4.5),tr:.022,col:'#ffc266',spr:'spark'})})})})}

  /* ===== escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  /* el rayo solo, para lucirlo: cruza el escenario y pega en el piso */
  const sRay=async(st,api)=>{const go=async()=>{const sc=await api.scene(`<div style="position:absolute;inset:0"></div>`,'vs-ray');await W8(300);const F=fxLay('pl3'),E=kFx(F),W=E.W,H=E.H;
      kSnd('lava:carga',0,1);charge(E,()=>[8,H*.32],900,H*.09);await W8(900);kSnd('lava:aliento',0,1.2);kQuake([sc],9,2100,1.4,1);
      beam3(E,{org:()=>[-40,H*.32],tip:(u,ms)=>[W*(.68+.1*sm(ms/2200)),H*.84],d:2400,A:H*.085,grow:260,tail:320,hit:(x,y)=>boom3(E,x,y,H*.12,1),end:()=>kEmbers(E,120,0,1600)});
      await W8(3800);fxDone(F)};
    await go();if(st.slow&&!api.LITE()){await api.slowOn(st.slow);await go();api.slowOff()}};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr wrp w-kaiju"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.2);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||6400)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Quién se robó todo?',0],[api.PL,'¡Ese robo quemó!',1],[api.PL,'Agárrense que viene la lava 🌋',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});
      if(me){await W8(340);f(d.querySelector('p'))}await W8(1900)}await W8(1000)};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent='40';return B};
  const sPw=run=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await run(B);await W8(800);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.08);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(700);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(400);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(400)}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.lava3={n:'Kaiju volcán · 3.ª ronda',e:'🌋',c:'#ff8a1a',c2:'#ffd27a',bg:'#120604',bg2:'#3a1206',
    steps:[S('★','El rayo','Aliento atómico de lava','El rayo nuevo, todo de luz: centro blanco, lava que corre por dentro, espiral de energía y pulsos',sRay,.4),
      S('★','Letras','Forjadas por el rayo','La punta del rayo recorre la palabra y cada letra se llena de lava al pasar; luego se enfría',sWr(wrA),.45),
      S('★','Entrada','Nace del rayo','El rayo cruza la sala a la altura de tu fila; se recoge hasta tu lugar y lo que queda del rayo se hace tu fila',sEnt(entA),.45),
      S('A','Aura','Magma vivo','Anillo de lava de verdad: costra oscura y lava que corre por dentro, calor y brasas; a ratos una ola de luz le da la vuelta',sAura(auraA)),
      S('B','Aura','Órbita atómica','Una chispa del aliento le da vueltas a tu animalito dejando su cola de lava; a ratos se acelera y echa chispas',sAura(auraB)),
      S('A','Burbuja','Borde de lava','El borde es lava que corre; cada mensaje llega al rojo vivo y se enfría escurriendo gotas',sBu('pl3-buA',buA)),
      S('B','Burbuja','Soldada por el rayo','La punta del rayo le da la vuelta a tu mensaje como soplete y le deja el borde al rojo vivo',sBu('pl3-buB',buB)),
      S('A','MVP','Rugido al cielo','Tres anillos de luz suben hasta tu tarjeta, ruge y barre el cielo con el aliento; cae lluvia de lava',sMv(mvA),.45),
      S('B','MVP','Círculo de fuego','El aliento baja y su punta le da la vuelta a tu tarjeta por el piso: queda un anillo de lava que estalla en llamas',sMv(mvB),.45),
      S('A','Robo grande','Fundición','El aliento recorre las fichas robadas: de cada una sale una bola de lava con sus puntos que vuela a tu marcador',sPw(stA),.45),
      S('B','Robo grande','Río de lava','Tu marcador suelta el aliento contra las fichas robadas y la lava regresa como un río hasta tu marcador',sPw(stB),.45)],
    end:async(Sx,api)=>{const P=[['Aura',3],['Burbuja',5],['MVP',7],['Robo grande',9]];
      await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:36px">El rayo, las letras y la entrada nuevos · escoge A o B en lo demás</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:30px">${P.map(([m,i])=>`<li><small>${m}</small>A · ${Sx.steps[i].n}<br>B · ${Sx.steps[i+1].n}</li>`).join('')}</ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🌋 Kaiju volcán · 3.ª ronda';c.querySelector('span').textContent='Todo con el aliento atómico de lava nuevo';c.hidden=false;await W8(5500)}};
})();
