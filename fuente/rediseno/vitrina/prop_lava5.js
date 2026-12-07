/* PROPUESTAS para el set «Kaiju volcán» (Lava), dic 2026, 5.ª ronda. No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py lava5 fuente/rediseno/vitrina/prop_lava5.js).
   Lo que dijo el dueño de la 4.ª ronda: el rayo ya está perfecto, solo las chispitas se ven muy reales (que no se vean tan reales);
   letras sin anillos y que salgan de izquierda a derecha, en el sentido del rayo, como si salieran de él; entrada sin anillos y que,
   mientras el rayo se termina de ir, vaya forjando el borde de la tarjeta (ahorita la tarjeta aparece de la nada); aura = «Magma
   vivo» sin anillos; MVP = B «Corona de magma»; el robo: el rayo no se veía como el aprobado, poca interacción con las fichas, no se
   derretían tanto como las primeras versiones (letras muy derretidas, como lava), y el fondo que quedaba después del rayo era feo:
   «todo tiene que ser como lava, así muy derretido».
   El rayo (beam4) es el aprobado de la 4.ª ronda; solo cambian sus chispas por gotitas de lava de caricatura (blob). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kC,kP,kA,kNow,kSpr,kFx,kSnd,kMix,fxLay,fxDone,fxRect,fxClone,fxFilt}=K;
  const css=document.createElement('style');document.head.appendChild(css);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const sm=u=>{u=kC(u,0,1);return u*u*(3-2*u)},eo=u=>1-Math.pow(1-kC(u,0,1),3),ei=u=>Math.pow(kC(u,0,1),2),ezio=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const ptsOf=t=>{const m=(t.querySelector('em')||t).textContent.match(/(\d+)\s*$/);return m?+m[1]:0};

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
  /* copias del rayo de la textura que se pueden leer por pedazos (dos vueltas seguidas) y volteadas */
  const dbl=c=>CV(c.width*2,c.height,x=>{x.drawImage(c,0,0);x.drawImage(c,c.width,0)});
  const flipV=c=>CV(c.width,c.height,(x,w,h)=>{x.translate(0,h);x.scale(1,-1);x.drawImage(c,0,0)});
  const TB2=dbl(TXB),TB2f=dbl(flipV(TXB)),TD2=dbl(TXD),TD2f=dbl(flipV(TXD));
  /* la lava que se enfría (rojo oscuro) mientras el rayo se apaga */
  /* GOTITAS DE LAVA DE CARICATURA (5.ª ronda: «las chispitas se ven muy reales»): en vez de chispas con su rayita, bolitas de lava
     con contorno rojo oscuro, centro claro y un brillito (como los animalitos); se estiran con la velocidad, no dejan raya y se
     encogen al apagarse. Van en su propia lista (dibujadas encima del rayo). */
  const LVD=CV(64,64,(x,w)=>{const r=w/2;x.fillStyle='#7a1604';x.beginPath();x.arc(r,r,r-1,0,7);x.fill();
    const g=x.createRadialGradient(r*.82,r*.78,0,r,r,r-6);g.addColorStop(0,'#fffbe0');g.addColorStop(.32,'#ffd23f');g.addColorStop(.72,'#ff8a1a');g.addColorStop(1,'#e2480f');
    x.fillStyle=g;x.beginPath();x.arc(r,r,r-6.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(r*.7,r*.64,r*.2,r*.12,-.7,0,7);x.fill()});
  const BLB=new WeakMap();
  /* ojo: lo que se registra con E.d mientras se dibuja un cuadro se pierde (E.D se vuelve a armar con filter); por eso las gotitas
     se registran justo después del cuadro (ED) */
  const ED=(E,f)=>{Promise.resolve().then(()=>E.d(f))};
  function blob(E,q){let L=BLB.get(E);if(!L){L=[];BLB.set(E,L);const gi=kSpr('glow');let last=kNow();
      ED(E,(x,t)=>{const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;let j=0;
        for(let i=0;i<L.length;i++){const p=L[i];p.age+=dt*1000;if(p.age>=p.life)continue;L[j++]=p;const u=p.age/p.life;
          if(p.hm){const T=p.hm(),e=u*u,nx=p.x0+(T[0]-p.x0)*e,ny=p.y0+(T[1]-p.y0)*e;if(dt>0){p.vx=(nx-p.x)/dt;p.vy=(ny-p.y)/dt}p.x=nx;p.y=ny}
          else{p.vy+=p.g*dt;if(p.dr){const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy*=k}p.x+=p.vx*dt;p.y+=p.vy*dt}
          const s=p.s*(p.hm?1-.45*u:Math.max(0,1-Math.pow(u,2.2))),a=p.a*Math.min(1,u*10);if(s<.5)continue;
          x.globalCompositeOperation='lighter';x.globalAlpha=.3*a;x.drawImage(gi,p.x-s*2.4,p.y-s*2.4,s*4.8,s*4.8);
          const sp=Math.hypot(p.vx,p.vy),k=Math.min(.9,sp/900);x.globalCompositeOperation='source-over';x.globalAlpha=a;
          x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(p.vy,p.vx));x.scale(1+k,1/(1+k*.5));x.drawImage(LVD,-s,-s,s*2,s*2);x.restore()}
        L.length=j;return true})}
    if(L.length>420)return null;const p=Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,age:0,life:800,s:4,a:1},q);if(p.hm){p.x0=p.x;p.y0=p.y}L.push(p);return p}
  /* burbuja de lava de caricatura que crece y revienta */
  const bubble=(x,bx,by,rr,a)=>{x.globalCompositeOperation='source-over';x.globalAlpha=a;const g=x.createRadialGradient(bx-rr*.3,by-rr*.3,0,bx,by,rr);g.addColorStop(0,'#fffbe6');g.addColorStop(.6,'#ffc23a');g.addColorStop(1,'#e2540f');
    x.fillStyle=g;x.beginPath();x.arc(bx,by,rr,0,7);x.fill();x.strokeStyle='rgba(122,22,4,.85)';x.lineWidth=Math.max(1,rr*.16);x.stroke();
    x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(bx-rr*.35,by-rr*.38,rr*.22,rr*.13,-.6,0,7);x.fill()};
  const pop=(E,bx,by,rr)=>{for(let k=0;k<3;k++)blob(E,{x:bx,y:by,vx:kR(-70,70),vy:-kR(90,200),g:900,life:kR(380,600),s:kR(1.6,2.6)*Math.max(1,rr/6)});E.p({x:bx,y:by,life:300,s:rr*2.2,s1:rr*3.4,a:.75,spr:'glow'})};
  const PBD=prof([[0,'rgba(255,92,22,.78)'],[.4,'rgba(204,42,6,.52)'],[.75,'rgba(122,14,0,.2)'],[1,'rgba(80,6,0,0)']]);

  /* beam4(E,o): EL RAYO NUEVO. Lo que pidió el dueño de la 3.ª ronda:
     - la punta ya no es un rectángulo que avanza: se adelgaza y se desvanece suave, con lenguas de fuego que lamen hacia adelante y
       una bola de luz que va al frente;
     - la orilla ya no es perfecta: ondula, la línea del centro serpentea y por los lados se desprenden lenguas de fuego y humo;
     - al apagarse NO se encoge: se queda donde estaba, pierde primero su centro blanco, se adelgaza, se rompe en manchas que se van
       apagando (como el aliento de los monstruos del cine) y se deshace en brasas y humo que suben.
     o.org(ms) de dónde sale · o.tip(u,ms) a dónde llega · o.d cuánto dura · o.A medio grueso · o.grow cuánto tarda en llegar ·
     o.fade cuánto tarda en apagarse (al final; o.fadeAt para escoger cuándo empieza) · o.S0(ms,L) cambia dónde empieza (con su
     orilla difuminada) · o.Ak(ms) multiplica lo grueso · o.al(ms) la opacidad · o.hit(x,y) cuando la punta llega · o.end() ·
     o.flat sin la boca angosta · o.noMouth/o.noSplash/o.noTip */
  function beam4(E,o){const t0=kNow(),ph=kR(0,99),ph2=kR(0,99),gi=kSpr('glow'),ht=kSpr('hot'),D=o.d,GR=o.grow||220,FD=Math.min(o.fade||850,D*.7),FA=o.fadeAt!=null?o.fadeAt:D-FD,PU=[];
    let hit=0,lp=0,fl=1,last=t0;
    E.d((x,t,dt)=>{const ms=t-t0;if(ms>=D){try{o.end&&o.end()}catch(e){}return false}
      const M=o.org(ms),G=o.tip(ms/D,ms),dx=G[0]-M[0],dy=G[1]-M[1],L0=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),ux=dx/L0,uy=dy/L0;
      const g=eo(ms/GR),fo=kC((ms-FA)/FD,0,1),f1=sm(fo),ts=ms/1000,al=o.al?o.al(ms):1;
      if(dt>0)fl+=(kR(.88,1.12)-fl)*.5;
      const A=o.A*fl*Math.min(1,.3+ms/90)*(o.Ak?o.Ak(ms):1)*(1-.3*f1),L=L0*g,Le=L+A*.9,S0=o.S0?Math.min(L,Math.max(0,o.S0(ms,L))):0,TP=A*(o.tipK||3.2),FE=A*3.2,BT=A*2.6;
      const nz=s=>.55*Math.sin(s*.019-ts*11+ph)+.3*Math.sin(s*.041+ts*17+ph2)+.15*Math.sin(s*.079-ts*29+ph*1.7);
      const nz2=s=>.6*Math.sin(s*.0075+ph2-ts*1.3)+.4*Math.sin(s*.0193+ph+ts*2.1);
      const tk=s=>kC((Le-s)/TP,0,1),mk=s=>o.flat?1:Math.min(1,.45+.55*s/(Math.min(L0,900)*.14+1));
      const bk=s=>o.S0&&S0>0?Math.pow(kC((s-S0)/BT,0,1),.7):1;
      const W=s=>{const k=tk(s);return A*mk(s)*Math.pow(k,.6)*bk(s)*(1+.1*nz(s)*(1+1.8*(1-k)))};
      const nT=s=>.6*Math.sin(s*.019-ts*13+ph)+.4*Math.sin(s*.043+ts*19+ph2),nB=s=>.6*Math.sin(s*.017+ts*12+ph2*1.3)+.4*Math.sin(s*.047-ts*21+ph);
      const YO=s=>{const k=tk(s);return A*.12*Math.sin(s*.011-ts*7+ph)*(.5+.5*(1-k))+A*.07*nz(s*1.7+40)*(1-k)};
      const AL=s=>{let a=sm(Math.min(1,tk(s)*1.25));if(S0>0||o.S0)a*=sm((s-S0)/FE);
        if(fo>0){const u=s/Le,fr=sm(kC((u-(fo*1.05-.55))/.55,0,1)),pt=kC(1-f1*1.5+.6*nz2(s)*f1,0,1);a*=fr*pt}return a*al};
      E.bl=Math.max(E.bl,(1-f1)*.7*al);E.lc=[M[0]+ux*L,M[1]+uy*L];
      const wx=(s,y)=>[M[0]+ux*s-uy*y,M[1]+uy*s+ux*y];
      x.save();x.translate(M[0],M[1]);x.rotate(an);
      /* rebanadas finas (unos 6 px) para que la orilla que ondula se vea lisa y no en escalones */
      if(Le-S0>1&&al>0){const N=Math.round(kC((Le-S0)/6,40,220)),st=(Le-S0)/N,SL=[];for(let i=0;i<N;i++){const s=S0+i*st+st/2;SL.push([S0+i*st,W(s),AL(s),YO(s),.15*nT(s),.15*nB(s)])}
        /* las capas que se suman van pegadas sin encimarse (si se enciman se ven rayitas); las que tapan se enciman tantito */
        const seg=(img,k,a0,op,ek)=>{if(a0<=0)return;x.globalCompositeOperation=op||'lighter';const ov=op&&op!=='lighter'?st+.6:st;ek=ek||1;for(const[s,w,a,yo,eT,eB] of SL){if(a<=.01||w<.3)continue;x.globalAlpha=Math.min(1,a*a0);const w1=w*k*(1+eT*ek),w2=w*k*(1+eB*ek);x.drawImage(img,s,yo-w1,ov,w1+w2)}};
        const tex=(img,v,h,a0,op)=>{if(a0<=0)return;x.globalCompositeOperation=op;const ov=op!=='lighter'?st+.6:st;const tw=h*4,off=((ts*v)%tw+tw)%tw,sw=st/tw*512;
          for(const[s,w,a,yo,eT,eB] of SL){if(a<=.01||w<.3)continue;const u=((((s-off)%tw)+tw)%tw)/tw*512,hh=h*w/A/2;x.globalAlpha=Math.min(1,a*a0);x.drawImage(img,u,0,sw,128,s,yo-hh*(1+eT),ov,hh*(2+eT+eB))}};
        seg(PA,3.1,Math.pow(1-fo,1.2),0,2.2);seg(PB,1.25,1-.5*f1);if(fo>0)seg(PBD,1.45,.9*Math.sin(Math.PI*Math.min(1,fo*1.15)));
        tex(TD2,900,A*2.5,.8*(1-.5*f1),'source-over');tex(TD2f,1300,A*2.2,.5*(1-.5*f1),'source-over');tex(TB2,2300,A*2.3,.85*(1-f1),'lighter');tex(TB2f,1450,A*1.9,.55*(1-f1),'lighter');
        seg(PC,.4,Math.pow(1-fo,2.5));
        /* espiral de energía (dos hebras; la de enfrente brilla más), siguiendo lo angosto de la punta */
        if(f1<.95){x.globalCompositeOperation='lighter';x.lineCap='round';
          for(const p of[0,Math.PI]){let px=null,py=null;for(let i=0;i<=72;i++){const s=S0+(Le-S0)*i/72,aa=s*(.013+.004*Math.sin(s*.004+p))-ts*22+p,w=W(s),y=YO(s)+w*(.72+.12*Math.sin(s*.009-ts*5))*Math.sin(aa),dp=Math.cos(aa),q=AL(s)*(1-f1);
            if(px!=null&&q>.02){const k=(dp+1)/2;x.strokeStyle=dp>0?'#ffe6b0':'#ff8a2a';x.globalAlpha=(.025+.07*k)*q;x.lineWidth=Math.max(.5,w*(.2+.16*k));x.beginPath();x.moveTo(px,py);x.lineTo(s,y);x.stroke();
              x.globalAlpha=(.03+.13*k)*q;x.lineWidth=Math.max(.6,w*(.025+.025*k));x.stroke()}px=s;py=y}}}
        /* pulsos que corren de la boca a la punta */
        if(t-lp>105&&fo<.02){lp=t;PU.push({p:S0})}
        for(let i=PU.length-1;i>=0;i--){const q=PU[i];q.p+=3600*Math.max(0,(t-last)/1000);if(q.p>Le){PU.splice(i,1);continue}if(q.p<S0)continue;const a=AL(q.p)*(1-f1);if(a<.03)continue;
          const r=W(q.p)*1.3;x.save();x.translate(q.p,YO(q.p));x.scale(.3,1);x.globalAlpha=.5*a;x.drawImage(gi,-r,-r,2*r,2*r);x.restore()}
        /* la punta: bola de luz al frente y lenguas de fuego que lamen hacia adelante (cambian cada cuadro) */
        const ta=(1-f1)*al;if(ta>.02&&!o.noTip){x.globalCompositeOperation='lighter';const ty=YO(L);
          for(let j=0;j<5;j++){const aa=kR(-.6,.6),ln=A*kR(1,2.5),wd=A*kR(.26,.55);x.save();x.translate(L-A*.4,ty);x.rotate(aa);x.globalAlpha=kR(.22,.5)*ta;x.drawImage(ht,0,-wd,ln*2,wd*2);x.restore()}
          const r=A*(g<1?2.2:1.8)*(1+.15*Math.sin(ts*33));x.globalAlpha=.8*ta;x.drawImage(gi,L-r,ty-r,2*r,2*r)}}
      x.restore();last=t;
      x.globalCompositeOperation='lighter';const tx=M[0]+ux*L,ty=M[1]+uy*L;
      /* fogonazo de la boca (se apaga primero al terminar) */
      if(!o.noMouth&&S0<2){const ma=al*Math.max(0,1-fo*2.5);if(ma>0){let r=A*(2.3+.3*Math.sin(ts*40));x.globalAlpha=.95*ma;x.drawImage(gi,M[0]-r,M[1]-r,2*r,2*r);
        x.save();x.translate(M[0],M[1]);x.rotate(an+Math.PI/2);x.scale(1,.07);r=A*5.5;x.globalAlpha=.55*ma;x.drawImage(gi,-r,-r,2*r,2*r);x.restore()}}
      if(Le-S0>1&&dt>0&&al>.2){
        /* lenguas de fuego que se desprenden de las orillas y se quedan atrás (rompen la orilla perfecta) */
        for(let n=Math.floor(dt*(80+L*.06)*(1-f1)+Math.random());n>0;n--){const s=kR(S0,L),a=AL(s);if(a<.3)continue;const sd=Math.random()<.5?1:-1,w=W(s),q=wx(s,YO(s)+sd*w*kR(.75,1.15));
          E.p({x:q[0],y:q[1],vx:-ux*kR(40,220)-uy*sd*kR(30,120),vy:-uy*kR(40,220)+ux*sd*kR(30,120)-kR(0,40),life:kR(180,380),s:w*kR(.4,.75),s1:w*.12,a:.5*a,spr:'hot'})}
        if(Math.random()<dt*7*(1-f1)){const s=kR(S0,L),sd=Math.random()<.5?1:-1,w=W(s),q=wx(s,YO(s)+sd*w);if(AL(s)>.3)E.p({x:q[0],y:q[1],vx:-uy*sd*kR(10,40),vy:ux*sd*kR(10,40)-kR(20,50),life:kR(900,1400),s:w*.7,s1:w*1.9,a:.28,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.1})}
        /* gotitas de lava (de caricatura; antes eran chispas «de verdad» con rayita) */
        if(al>.3)for(let n=Math.floor(dt*20*(1-f1)+Math.random());n>0;n--){const s=kR(S0,L),sd=Math.random()<.5?1:-1,w=W(s)*.85,sp=kR(60,200),q=wx(s,YO(s)+w*sd);if(AL(s)<.3)continue;
          blob(E,{x:q[0],y:q[1],vx:-uy*sd*sp+ux*kR(40,220),vy:ux*sd*sp+uy*kR(40,220)-kR(30,110),g:700,dr:.4,life:kR(560,950),s:kR(4.5,8)})}
        /* AL APAGARSE: se deshace en manchas de luz, brasas y humo que suben (no se encoge) */
        if(fo>0&&fo<1)for(let n=Math.floor(dt*(150+L*.12)*(1-fo*.5)+Math.random());n>0;n--){const s=kR(S0,Le*.97),k=tk(s),w=W(s),sd=kR(-1,1),q=wx(s,YO(s)+sd*w*.85);if(k<.2)continue;
          E.p({x:q[0],y:q[1],vx:-uy*sd*kR(20,80)+kR(-20,20),vy:ux*sd*kR(20,80)-kR(20,70),life:kR(450,900),s:w*kR(.5,.95),s1:w*.15,a:.55*(1-fo*.5)*al,spr:'hot'});
          if(Math.random()<.16)E.p({x:q[0],y:q[1],vx:kR(-15,15),vy:-kR(25,60),life:kR(1100,1700),s:w*.9,s1:w*2.6,a:.3*al,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.2});
          if(Math.random()<.07)blob(E,{x:q[0],y:q[1],vx:kR(-30,30),vy:kR(-60,10),g:520,dr:.4,life:kR(650,1050),s:kR(3.5,6)})}}
      if(L0*g>=L0-.5&&!hit){hit=1;try{o.hit&&o.hit(tx,ty)}catch(e){}}
      /* donde pega: salpica lava hacia atrás */
      if(hit&&!o.noSplash&&f1<.6&&al>.3)for(let n=Math.floor(dt*(o.splash||24)*(1-f1)+Math.random());n>0;n--){const a=Math.atan2(-uy,-ux)+kR(-1.5,1.5),sp=kR(160,480);
        blob(E,{x:tx+kR(-.3,.3)*A,y:ty+kR(-.3,.3)*A,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(80,220),g:1200,dr:.3,life:kR(560,950),s:kR(5,9)})}
      return true});return{t0}}
  /* el estallido (todo luz y gotitas): destello, onda de choque, gotitas de lava y humo con luz */
  function boom3(E,px,py,sz,big){kSnd('lava:explosion',0,big?1.2:.8);E.flash(px,py,big?1.2:.8,big?1100:800);const t0=kNow(),gi=kSpr('glow');
    E.d((x,t)=>{const u=(t-t0)/(big?800:600);if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(1-u);let r=sz*(1+2.4*Math.sqrt(u));x.drawImage(gi,px-r,py-r,r*2,r*2);
      x.globalAlpha=(1-u)*.85;x.strokeStyle='#ffe2a8';x.lineWidth=Math.max(1,sz*.18*(1-u));r=sz*(.4+3.6*eo(u));x.beginPath();x.ellipse(px,py,r,r*.6,0,0,7);x.stroke();return true});
    for(let i=0;i<(big?26:16);i++){const a=kR(0,Math.PI*2),sp=kR(150,600)*(i%3?1:.6);blob(E,{x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(100,260),g:1100,dr:.4,life:kR(750,1250),s:kR(5.5,10)})}
    for(let i=0;i<(big?12:6);i++){const a=kR(0,Math.PI*2),d=sz*kR(.2,.9),r=sz*kR(.45,.75);E.p({x:px+Math.cos(a)*d,y:py+Math.sin(a)*d*.6,vx:Math.cos(a)*kR(30,90),vy:-kR(40,120),life:kR(1500,2400),s:r,s1:r*2.6,a:.55,fi:.1,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.3})}}
  const boom3s=(E,px,py,sz)=>{const t0=kNow(),gi=kSpr('glow');ED(E,(x,t)=>{const u=(t-t0)/500;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(1-u);const r=sz*(1+2*Math.sqrt(u));x.drawImage(gi,px-r,py-r*1.4,r*2,r*2);return true})};
  /* la carga: luz que se junta en un punto, con gotitas de luz que llegan desde afuera */
  function charge(E,pt,ms,R0){const t0=kNow(),gi=kSpr('glow');E.d((x,t,dt)=>{const u=(t-t0)/ms;if(u>=1)return false;const q=pt(),r=R0*(.3+1.2*u*u)*(1+.1*Math.sin(t*.06));
      x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,.2+u);x.drawImage(gi,q[0]-r,q[1]-r,r*2,r*2);
      for(let n=Math.floor(dt*26*(.3+u)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),d=R0*kR(2.4,4.2);blob(E,{x:q[0]+Math.cos(a)*d,y:q[1]+Math.sin(a)*d,life:kR(320,480),s:kR(3,5),hm:()=>q})}
      return true})}
  /* gotas de lava que se escurren de una orilla */
  const drip=(E,x,y,s)=>blob(E,{x,y,vx:kR(-8,8),vy:kR(10,60),g:kR(500,900),dr:.2,life:kR(650,1050),s:s||kR(4,6.5)});
  const steam=(E,x,y,k)=>{const r=kR(10,18)*(k||1);E.p({x,y,vx:kR(-14,14),vy:-kR(40,90),life:kR(1100,1700),s:r,s1:r*2.4,a:.35,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:.9})};
  const rrp=(x,X,Y,w,h,r)=>{r=Math.min(r,h/2,w/2);x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+w-r,Y);x.arcTo(X+w,Y,X+w,Y+r,r);x.lineTo(X+w,Y+h-r);x.arcTo(X+w,Y+h,X+w-r,Y+h,r);x.lineTo(X+r,Y+h);x.arcTo(X,Y+h,X,Y+h-r,r);x.lineTo(X,Y+r);x.arcTo(X,Y,X+r,Y,r);x.closePath()};

  /* ================= LETRAS: «Salen del rayo» ================= */
  /* sin anillos (5.ª ronda): la luz se junta donde va a entrar el rayo, el rayo baja de afuera de la pantalla y su punta barre la
     palabra de izquierda a derecha; cada letra va SALIENDO justo por donde pasa la punta (se destapa de izquierda a derecha, al
     rojo blanco) y se enfría escurriendo gotitas. Al final el rayo se deshace en brasas y humo. ~2.5 s */
  function wrB(box){const C=cells(box),Lt=C.map(c=>c.querySelector('i')),F=fxLay('pl5'),E=kFx(F),R=fxRect(box),W=E.W,H=E.H,n=C.length;
    const rc=Lt.map(l=>fxRect(l)),CH=600,GR=150,SW=Math.max(620,n*95),FD=700,END=CH+GR+SW+FD+900;
    Lt.forEach(l=>{l.style.clipPath='inset(-50% 100% -50% -50%)'});later(F,END,()=>{fxDone(F);Lt.forEach(l=>{l.style.clipPath=''})});
    const cy=R.top+R.height/2,org=[R.left-W*.22,R.top-H*.85],x0=R.left-R.height*.5,x1=R.right+R.height*.35,ux=ms=>kC((ms-GR)/SW,0,1);
    /* por dónde entra el rayo a la pantalla: ahí se junta la luz antes */
    const k=(0-org[1])/(cy-org[1]),ep=[Math.max(8,org[0]+(x0-org[0])*k),8];
    kSnd('lava:carga',0,.7);charge(E,()=>ep,CH,R.height*.5);
    let tb=0;later(F,CH,()=>{tb=kNow();kSnd('lava:aliento',0,1);beam4(E,{org:()=>org,tip:(u,ms)=>[x0+(x1-x0)*ux(ms),cy],d:GR+SW+FD,fade:FD,A:R.height*.36,grow:GR})});
    const heat=i=>{const c=C[i],l=Lt[i],r=fxRect(c),ccx=r.left+r.width/2;
      kA(l,[{color:'#fff',textShadow:'0 0 4px #fff,0 0 12px #ffe2a0,0 0 24px #ff8a1a',transform:'translateX(-4px) scaleX(1.12)'},
        {color:'#fff1b0',textShadow:'0 0 3px #fff,0 0 10px #ffb347,0 0 22px #ff6a1a',transform:'none',offset:.3},
        {color:'#ffb050',textShadow:'0 0 6px #ff8a1a,0 0 16px #e2540f',offset:.68},{}],{duration:1500,fill:'none'});
      kA(c,[{boxShadow:'inset 0 0 0 2px #fff3c4,0 0 22px rgba(255,160,60,.9)',filter:'brightness(1.8)'},{boxShadow:'inset 0 0 0 1px rgba(255,120,40,.6),0 0 10px rgba(226,84,15,.5)',filter:'brightness(1.15)',offset:.4},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),0 0 0 rgba(0,0,0,0)',filter:'none'}],{duration:1400,fill:'none'});
      for(let k=0;k<7;k++){const a=kR(-Math.PI*.95,-Math.PI*.05),sp=kR(90,260);blob(E,{x:ccx+kR(-.3,.3)*r.width,y:r.top+r.height*.6,vx:Math.cos(a)*sp+60,vy:Math.sin(a)*sp,g:1000,dr:.4,life:kR(520,820),s:kR(2.4,4)})}
      for(let k=0;k<3;k++)later(F,kR(150,700),()=>drip(E,ccx+kR(-.25,.25)*r.width,r.bottom-2));
      later(F,800,()=>steam(E,ccx,r.top,.7))};
    const on=Lt.map(()=>0);
    E.d(()=>{if(!tb)return true;const ms=kNow()-tb,tx=x0+(x1-x0)*ux(ms);let all=1;
      Lt.forEach((l,i)=>{const r=rc[i],rv=tx-r.left;if(rv<r.width)all=0;if(rv<=0)return;
        l.style.clipPath=rv>=r.width?'inset(-50% -50% -50% -50%)':`inset(-50% ${(r.width-rv).toFixed(1)}px -50% -50%)`;if(!on[i]){on[i]=1;heat(i)}});
      return !all});
    return END-600}

  /* ================= ENTRADA: «Nace del rayo» (sin anillos, y forja el borde) ================= */
  /* la sala se oscurece y la luz se carga en la orilla; el rayo cruza la sala a la altura de tu fila y luego se recoge: su cola
     corre hacia la punta hasta el inicio de tu fila y SIGUE sobre tu fila: por donde se va yendo deja el borde de tu tarjeta forjado
     al rojo vivo (arriba y abajo, con dos puntos de luz que lo van soldando y gotitas que caen) y detrás del rastro va saliendo tu
     tarjeta, que se enfría. ~3.6 s */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pl5'),[cx,cy,R]=ctr(li),rr=fxRect(room),ox=-60,CH=950,GR=230,HO=480,CO=300,FG=950,TAIL=170,
      TB=GR+HO,TF=TB+CO,TE=TF+FG,BD=TE+TAIL,END=CH+BD+1800;later(F,END,()=>{fxDone(F);li.style.clipPath='';res()});setTimeout(()=>{li.style.clipPath='';res()},END+80);
    const dk=kP(F,`left:${rr.left-60}px;top:${rr.top-60}px;width:${rr.width+120}px;height:${rr.height+120}px;background:radial-gradient(closest-side,rgba(10,3,2,.62),rgba(10,3,2,.5) 70%,rgba(10,3,2,0));`);
    kA(dk,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.62},{opacity:0}],{duration:END});
    const E=kFx(F),gi=kSpr('glow'),A0=R.height*.62,A1=R.height*.5,sx=R.left-ox,ex=R.right+R.height*.05-ox,rad=parseFloat(getComputedStyle(li).borderTopLeftRadius)||12;
    kSnd('lava:carga',0,1);charge(E,()=>[6,cy],CH,R.height*.8);
    /* la cola del rayo (desde su origen): se recoge hasta tu fila y luego la recorre */
    const S0=ms=>ms<TB?0:ms<TF?sx*sm((ms-TB)/CO):ms<TE?sx+(ex-sx)*sm((ms-TF)/FG):ex;
    const front=ms=>Math.min(R.right,ox+S0(ms)+A1*1.1);
    let tb=0;
    later(F,CH,()=>{tb=kNow();kSnd('lava:aliento',0,1.1);
      beam4(E,{org:()=>[ox,cy],tip:()=>[R.right+R.height*.05,cy],d:BD,fadeAt:TE-60,fade:TAIL+60,A:A0,grow:GR,flat:1,noSplash:1,noMouth:1,
        S0:ms=>S0(ms),Ak:ms=>1-(1-A1/A0)*sm((ms-TB)/CO),hit:(x,y)=>boom3(E,x,y,R.height*.7,0)})});
    /* EL BORDE QUE SE FORJA: se dibuja hasta donde ya pasó la cola; cada pedazo empieza al rojo blanco y se va enfriando */
    const HC=[[0,[255,250,226]],[140,[255,214,110]],[380,[255,140,40]],[800,[226,70,14]],[1300,[170,36,8]]],
      hc=ag=>{if(ag<=0)return HC[0][1];for(let i=1;i<HC.length;i++)if(ag<HC[i][0]){const u=(ag-HC[i-1][0])/(HC[i][0]-HC[i-1][0]);return HC[i-1][1].map((v,j)=>v+(HC[i][1][j]-v)*u)}return HC[HC.length-1][1]},
      rgba=(c,a)=>`rgba(${c.map(Math.round).join(',')},${a})`,HI=[];
    E.d((x,t,dt)=>{if(!tb)return true;const ms=t-tb;if(ms<TF)return true;const fx=ms<TE?front(ms):R.right+40;if(ms<TE+80)HI.push([t,fx]);
      const pass=X=>{for(const h of HI)if(h[1]>=X)return h[0];return t},fa=1-sm(kC((ms-TE-650)/900,0,1));if(fa<=0)return false;
      x.save();x.beginPath();x.rect(R.left-40,R.top-40,fx-R.left+40,R.height+80);x.clip();
      const g=x.createLinearGradient(R.left-10,0,R.right+10,0),gf=x.createLinearGradient(R.left-10,0,R.right+10,0);
      for(let k=0;k<=16;k++){const X=R.left-10+(R.width+20)*k/16,ag=X<=fx?t-pass(X):0,c=hc(ag);g.addColorStop(k/16,rgba(c,1));gf.addColorStop(k/16,rgba(c,.5*Math.max(0,1-ag/850)))}
      x.globalCompositeOperation='lighter';rrp(x,R.left,R.top,R.width,R.height,rad);
      x.globalAlpha=fa;x.fillStyle=gf;x.fill();
      x.globalAlpha=.3*fa;x.strokeStyle='#ff6a14';x.lineWidth=18;x.stroke();
      x.globalAlpha=.9*fa;x.strokeStyle=g;x.lineWidth=7;x.stroke();
      x.globalAlpha=fa;x.lineWidth=2.6;x.stroke();x.restore();
      /* los dos puntos que van soldando (arriba y abajo) y gotitas que caen del borde recién hecho */
      if(ms<TE){const s=R.height*.5*(1+.12*Math.sin(t*.05));x.globalCompositeOperation='lighter';x.globalAlpha=.95;for(const Y of[R.top,R.bottom])x.drawImage(gi,fx-s,Y-s,s*2,s*2);
        if(dt>0){if(Math.random()<dt*20)blob(E,{x:fx+kR(-6,6),y:R.bottom,vx:kR(-40,40),vy:kR(0,60),g:900,dr:.2,life:kR(600,900),s:kR(2.6,4.2)});
          if(Math.random()<dt*14)blob(E,{x:fx,y:R.top,vx:kR(-60,60),vy:-kR(80,200),g:900,dr:.3,life:kR(500,800),s:kR(2,3.4)});
          if(Math.random()<dt*4)steam(E,fx-kR(10,40),R.top,.6)}}
      return true});
    /* tu tarjeta sale detrás del rastro, al rojo blanco, y se enfría */
    later(F,CH+TF,()=>{li.style.opacity='';li.style.clipPath=`inset(-40px ${R.width+40}px -40px -40px)`;
      kA(li,[{filter:'brightness(3.2) saturate(0)'},{filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-18deg)',offset:.35},{filter:'brightness(1.25) sepia(.55) saturate(2.2) hue-rotate(-15deg)',offset:.72},{filter:'none'}],{duration:FG+1400,fill:'none'});
      E.d(()=>{const ms=kNow()-tb,sp=ms<TE?front(ms)-R.height*.35:R.right+60,ri=Math.max(0,R.right-sp);li.style.clipPath=ri>0?`inset(-40px ${ri.toFixed(1)}px -40px -40px)`:'';return ri>0})});
    /* el rayo se acaba al final de tu fila: un soplido de luz y la tarjeta escurre gotitas y echa vapor mientras se enfría */
    later(F,CH+TE,()=>{boom3s(E,R.right,cy,R.height*.7);E.flash(R.right,cy,.5,600);
      const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1500;if(u>=1)return false;if(Math.random()<dt*24*(1-u))drip(E,kR(R.left+8,R.right-8),R.bottom-2);if(Math.random()<dt*8*(1-u))steam(E,kR(R.left,R.right),R.top+4,.8);return true})})})}

  /* ================= AURA «Magma vivo» (la que escogiste, sin anillos) ================= */
  const lay=(back,front)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${L(front)}</div>`};
  const rot=(dur,rev,from)=>`<animateTransform attributeName="transform" type="rotate" from="${from||0} 100 100" to="${(from||0)+(rev?-360:360)} 100 100" dur="${dur}s" repeatCount="indefinite"/>`;
  function auraA(){const T=4;let em='';
    for(let i=0;i<9;i++){const a=(-150+i*15+(i%2)*6)*Math.PI/180,x=100+Math.cos(a)*112,y=100+Math.sin(a)*112,d=(i*.37)%1.6;
      em+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${1.4+(i%3)*.6}" fill="#ffd27a"><animateTransform attributeName="transform" type="translate" values="0 0;${(i%2?6:-6)} -46" dur="${1.6+(i%3)*.3}s" begin="-${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;.8;0" keyTimes="0;.15;.6;1" dur="${1.6+(i%3)*.3}s" begin="-${d}s" repeatCount="indefinite"/></circle>`}
    const back=`<defs><radialGradient id="l5a-h"><stop offset=".66" stop-color="#ff5a0a" stop-opacity="0"/><stop offset=".78" stop-color="#ff6a14" stop-opacity=".45"/><stop offset=".9" stop-color="#c2410c" stop-opacity=".16"/><stop offset="1" stop-color="#8a1a04" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="146" fill="url(#l5a-h)"><animate attributeName="opacity" values=".75;1;.75" dur="2.2s" repeatCount="indefinite"/></circle>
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

  /* ================= ROBO GRANDE: «Fundición» ================= */
  /* 5.ª ronda (el dueño: el rayo no se veía como el aprobado, poca interacción con las fichas, no se derretían tanto como las
     primeras versiones y el fondo que quedaba después del rayo —la costra oscura— estaba feo; «todo tiene que ser como lava, muy
     derretido»):
     - la luz se junta en el logo de su equipo y sale EL MISMO RAYO aprobado (igual de grueso, con su boca y su punta);
     - (6.ª ronda) el rayo pasa UNA SOLA VEZ: barre de arriba abajo y le pega a todas las fichas robadas que cruza; donde toca, la ficha se pone al rojo blanco y
       por ahí empieza a volverse LAVA QUE CORRE (naranja con vetas claras) que se extiende a toda la ficha; la ficha entera (sus
       letras incluidas) se DERRITE MUCHÍSIMO y cuelga como cera, le salen burbujas que revientan y gotea gotitas que caen a un
       charco de lava debajo de la columna (con burbujas y ondas);
     - cuando el rayo se va, las letras se vuelven a juntar como LETRAS DE LAVA (con su contorno) sobre la ficha de lava, el
       número de su marcador se funde y se vuelve a forjar con el total nuevo, y al final todo se enfría con vapor y la ficha
       regresa a la normal (sin costra oscura). Sin temblores y sin puntos que vuelan. ~8 s */
  /* la lava de la ficha fundida: espesa, con manchas suaves (claras y rojizas) que corren despacio, no vetas (parecían madera) */
  const blobT=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){const cx=kR(0,w),cy=kR(0,h),r=kR(r0,r1),c=cols[i%cols.length],a=kR(a0,a1);
      for(const o of[-w,0,w]){const g=x.createRadialGradient(cx+o,cy,0,cx+o,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.55,`rgba(${c},${a*.6})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.beginPath();x.arc(cx+o,cy,r,0,7);x.fill()}}};
  const MOA=CV(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ff9a26');g.addColorStop(.55,'#ff7a14');g.addColorStop(1,'#e8520c');x.fillStyle=g;x.fillRect(0,0,w,h);
      blobT(x,w,h,26,['214,52,6','196,40,4'],16,40,.35,.6);blobT(x,w,h,34,['255,206,90','255,230,150'],12,34,.45,.75);blobT(x,w,h,12,['255,248,214'],6,14,.5,.8)}),
    MOB=CV(256,128,(x,w,h)=>{blobT(x,w,h,14,['255,244,200','255,214,110'],10,26,.25,.5)});
  css.textContent+=`.pl5-mo{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;opacity:0;
      background:url(${MOB.toDataURL()}) 0 0/200px 100%,url(${MOA.toDataURL('image/jpeg',.88)}) 0 0/240px 100%;box-shadow:inset 0 0 0 2px #fff0b0,inset 0 0 16px 4px rgba(255,236,170,.65);animation:pl5Mo 3.2s linear infinite}
    @keyframes pl5Mo{to{background-position:200px 0,-240px 0}}
    .pl5-lv{color:transparent!important;text-shadow:none!important;background:linear-gradient(100deg,#ffb020,#fff3c0 14%,#ffd060 28%,#ff9a1a 42%,#fff0b0 56%,#ffc23a 70%,#ffe9a0 84%,#ffb020) 0 0/300% 100%;
      -webkit-background-clip:text;background-clip:text;-webkit-text-stroke:2px #4a0e02;animation:pl5Lf 1.4s linear infinite}
    @keyframes pl5Lf{to{background-position:-300% 0}}
    .pl5-nv{color:transparent!important;text-shadow:none!important;background:linear-gradient(100deg,#ff5a0a,#ffb020 16%,#fff3c0 26%,#ff9a1a 40%,#e8400a 54%,#ffcf50 68%,#fff0b0 76%,#ff6a10 90%,#ff5a0a) 0 0/300% 100%;
      -webkit-background-clip:text;background-clip:text;-webkit-text-stroke:2px #3a0c04;animation:pl5Lf 1.6s linear infinite}`;
  /* mapa para escurrir (como cera): goteros de distinto largo. El mapa es un poco MÁS GRANDE que la región del filtro: si se queda
     corto, fuera de él el desplazamiento jala la ficha y sale una raya brillante en la orilla */
  let MID=0;
  function dripMap(w,h,k){const W=Math.max(8,Math.round(w)),ox=Math.round(W*.12)+8,WT=W+2*ox,H=Math.max(8,Math.round(h*k))+8,c=document.createElement('canvas');c.width=WT;c.height=H;
    const x=c.getContext('2d'),im=x.createImageData(WT,H),D=im.data,ph=[kR(0,6),kR(0,6),kR(0,6)],sp=[],dl=new Float32Array(W);
    for(let i=0;i<Math.round(W/30)+2;i++)sp.push([kR(.03,.97)*W,kR(2.5,6)+W*.005,kR(.6,1)]);
    for(let i=0;i<W;i++){const u=i/W;let v=.22+.1*Math.sin(u*9+ph[0])+.07*Math.sin(u*23+ph[1]);sp.forEach(s=>{const d=(i-s[0])/s[1];v=Math.max(v,s[2]*Math.exp(-d*d))});dl[i]=kC(v,0,1)}
    for(let y=0;y<H;y++){const yy=(y/h-.1)/.9,s=yy<=0?0:yy>=1?1:sm(yy);
      for(let j=0;j<WT;j++){const i=j-ox,o=(y*WT+j)*4,in_=i>=0&&i<W;D[o]=in_?128+Math.round(4*Math.sin(i*.05+y*.08+ph[2])*s):128;D[o+1]=in_?Math.round(128-127*dl[i]*s):128;D[o+2]=128;D[o+3]=255}}
    x.putImageData(im,0,0);return{url:c.toDataURL(),sp,dl,ox,WT,H}}
  function melter(el,k){const w=el.offsetWidth,h=el.offsetHeight,M=dripMap(w,h,k),id='pl5m'+(++MID)+'x'+(Date.now()%1e5).toString(36),
      f=fxFilt(id,`<filter x="-12%" y="0%" width="124%" height="${k*100}%" color-interpolation-filters="sRGB"><feImage href="${M.url}" xlink:href="${M.url}" x="${-M.ox}" y="0" width="${M.WT}" height="${M.H}" preserveAspectRatio="none" result="m"/>`+
        `<feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`),dp=f.querySelector('feDisplacementMap');
    let v=0;return{w,h,M,get v(){return v},set(x,mul){v=x;dp.setAttribute('scale',(h*(mul||1.6)*x).toFixed(1))},url:`url(#${id})`,kill(){f.remove()}}}
  const drips=(E,el,m,dt,k)=>{if(m.v<.25||dt<=0)return;const r=fxRect(el),kk=r.width/m.w;m.M.sp.forEach(s=>{if(Math.random()>dt*1.4*m.v*(k||1))return;const dr=m.h*1.6*m.v*.5*m.M.dl[Math.min(m.w-1,Math.max(0,s[0]|0))]*kk;
    drip(E,r.left+s[0]*kk,r.top+r.height*.85+dr)})};
  /* «El marcador se forja» (sin anillos): el número de su marcador se calienta desde el logo, se funde escurriendo y, cuando ya es un
     charco, se vuelve a juntar con el TOTAL NUEVO como número de lava; luego se enfría */
  function forge(E,F,pt,tm,fin){const[px,py,pr]=ctr(pt);const m=melter(pt,2.2),t0=kNow();let sw=0;kSnd('lava:explosion',0,.6);E.flash(px,py,.6,700);boom3s(E,px,py,pr.height*.9);
    pt.style.filter=`${m.url} drop-shadow(0 0 4px #fff) drop-shadow(0 0 16px #ffb347)`;pt.style.color='#fff';
    if(tm)kA(tm,[{boxShadow:'inset 0 0 0 3px var(--tc)'},{boxShadow:'inset 0 0 0 3px #ffb347,0 0 26px rgba(255,120,30,.75)',offset:.3},{boxShadow:'inset 0 0 0 3px #ff8a1a,0 0 14px rgba(255,110,20,.45)',offset:.8},{boxShadow:'inset 0 0 0 3px var(--tc)'}],{duration:2600,fill:'none'});
    later(F,150,()=>{pt.classList.add('pl5-nv');pt.style.color='';pt.style.filter=`${m.url} drop-shadow(0 0 8px #ff8a1a) drop-shadow(0 0 18px rgba(226,84,15,.85))`});
    E.d((x,t,dt)=>{const a=t-t0;if(!pt.isConnected)return false;
      if(a<650)m.set(ei(a/650));else if(a<1250){if(!sw){sw=1;pt.textContent=fin;boom3s(E,px,py+pr.height*.3,pr.height*.8);for(let k=0;k<12;k++){const an=kR(-Math.PI,0),sp=kR(100,300);blob(E,{x:px+kR(-.4,.4)*pr.width,y:py+pr.height*.3,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,g:1100,dr:.4,life:kR(500,800),s:kR(2.4,4.2)})}}
        m.set(1-sm((a-650)/600))}
      else if(a<2300){m.set(0);if(!pt.__c){pt.__c=1;kA(pt,[{transform:'scale(1.25)'},{transform:'none'}],{duration:420,fill:'none'})}}
      else{pt.classList.remove('pl5-nv');pt.style.filter='';delete pt.__c;m.kill();kA(pt,[{color:'#ffd27a',textShadow:'0 0 18px #ff8a1a'},{color:'#fff'}],{duration:800,fill:'none'});steam(E,px,py-pr.height*.4,.8);return false}
      drips(E,pt,m,dt,1.6);if(a>1200&&a<2300&&Math.random()<dt*3)steam(E,kR(pr.left,pr.right),pr.top,.6);return true});
    return 2300}
  function stB(B){return new Promise(res=>{const F=fxLay('pl5'),E=kFx(F),gi=kSpr('glow'),tm=B.tm[1],lg=tm.querySelector('.tav')||tm,pt=B.pt[1],[lx,ly,lr]=ctr(lg);
    const T=B.tiles.slice().sort((a,b)=>fxRect(a).left-fxRect(b).left||fxRect(a).top-fxRect(b).top),n=T.length;if(!n){fxDone(F);res();return}
    const TR=T.map(t=>fxRect(t)),th=TR[0].height,fin=(+pt.textContent||0)+T.reduce((s,t)=>s+ptsOf(t),0),t00=kNow();
    const CH=900,GR=240,SW=650+n*170,FD=800,BD=GR+SW+FD,RF=CH+GR+SW+1700,FO=RF+350,CL=FO+2100,END=CL+1600;
    /* el camino de la punta (lo pidió el dueño: «que no vaya ficha por ficha; que pase una vez y le dé a las que estén»): UN solo
       barrido de arriba abajo por la orilla de las fichas más lejanas al logo; el CUERPO del rayo cruza cada ficha completa al pasar
       y prende todas las que toca, también las de la otra columna si están en su camino */
    const XL=Math.min(...TR.map(r=>r.left)),XR=Math.max(...TR.map(r=>r.right)),YT=Math.min(...TR.map(r=>r.top)),YB=Math.max(...TR.map(r=>r.bottom)),
      far=Math.abs(XL-lx)>Math.abs(XR-lx)?XL+th*.3:XR-th*.3,P0=[far,YT+th*.1],P1=[far,YB+th*.4];
    const tipAt=ms=>{const u=ms<GR?0:kC((ms-GR)/SW,0,1),e=u*.45+sm(u)*.55;return[P0[0],P0[1]+(P1[1]-P0[1])*e]};
    /* por dónde cruza el cuerpo del rayo cada ficha en este cuadro */
    const cross=(tip,r,hw)=>{let a=1e9,b=-1e9;for(let k=0;k<=56;k++){const f=.25+.75*k/56,px=lx+(tip[0]-lx)*f,py=ly+(tip[1]-ly)*f;
      if(px>=r.left-4&&px<=r.right+4&&py>=r.top-hw&&py<=r.bottom+hw){a=Math.min(a,px);b=Math.max(b,px)}}return a<=b?[kC(a,r.left,r.right),kC(b,r.left,r.right)]:null};
    /* cada ficha: su capa de lava que corre, su filtro que la escurre y su lugar en la columna */
    const sid=(Date.now()%1e6).toString(36);
    const Z=T.map((t,i)=>{const w=t.offsetWidth,h=t.offsetHeight,K=2.4,M=dripMap(w,h,K),id='pl5t'+sid+i;
      const f=fxFilt(id,`<filter x="-12%" y="0%" width="124%" height="${K*100}%" color-interpolation-filters="sRGB"><feImage href="${M.url}" xlink:href="${M.url}" x="${-M.ox}" y="0" width="${M.WT}" height="${M.H}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`);
      const mo=document.createElement('div');mo.className='pl5-mo';t.insertBefore(mo,t.firstChild);[...t.children].forEach(c=>{if(c!==mo){c.style.position='relative';c.style.zIndex='1'}});
      return{t,w,h,M,f,id,dp:f.querySelector('feDisplacementMap'),mo,b:t.querySelector('b'),em:t.querySelector('em'),ii:t.querySelector('i'),r:TR[i],hit:0,x0:1e9,x1:-1e9,m:0,bub:[]}});
    /* la ficha de arriba gotea encima de la de abajo */
    Z.slice().sort((a,b)=>a.r.top-b.r.top).forEach((z,i)=>{z.t.style.zIndex=String(40-i)});
    /* un charco por columna, debajo de la ficha de más abajo */
    const COL=[];Z.forEach(z=>{const cx=z.r.left+z.r.width/2;let c=COL.find(q=>Math.abs(q.cx-cx)<30);if(!c){c={cx,Z:[],fill:0,bub:[],rip:[],drops:[]};COL.push(c)}c.Z.push(z);z.c=c});
    COL.forEach(c=>{const lo=c.Z.reduce((a,z)=>z.r.bottom>a.r.bottom?z:a);c.py=lo.r.bottom+th*.36;c.w=lo.r.width});
    const undo=()=>Z.forEach(z=>{z.t.style.filter='';z.t.style.zIndex='';z.mo.remove();z.f.remove();[...z.t.children].forEach(c=>{c.style.position='';c.style.zIndex=''});
      z.b&&z.b.classList.remove('pl5-lv');if(z.b){z.b.style.color='';z.b.style.textShadow=''}if(z.em)z.em.style.filter='';if(z.ii)z.ii.style.background=''});
    later(F,END,()=>{undo();fxDone(F);res()});
    /* 1) la carga en el logo de su equipo */
    kSnd('lava:carga',0,1);charge(E,()=>[lx,ly],CH,lr.width*.45);
    kA(lg,[{filter:'none'},{filter:'brightness(1.5) sepia(.6) saturate(2.2) drop-shadow(0 0 8px #ff8a1a)',offset:.7},{filter:'brightness(2.4) saturate(.4) drop-shadow(0 0 16px #ffd27a)'}],{duration:CH,fill:'forwards'});
    later(F,CH-300,()=>kSnd('lava:rugido',0,.85));
    /* 2) el mismo rayo sale del logo y su punta raspa las fichas */
    let tb=0;later(F,CH,()=>{tb=kNow();kSnd('lava:aliento',0,1.2);beam4(E,{org:()=>[lx,ly],tip:(u,ms)=>tipAt(ms),d:BD,fadeAt:GR+SW+60,fade:FD,A:th*.72,grow:GR,splash:55})});
    later(F,CH+BD,()=>kA(lg,[{filter:'brightness(2.4) saturate(.4) drop-shadow(0 0 16px #ffd27a)'},{filter:'brightness(1.3) drop-shadow(0 0 8px #ff8a1a)',offset:.4},{filter:'none'}],{duration:2600,fill:'forwards'}));
    const touch=(z,tx)=>{z.hit=kNow();z.x0=z.x1=tx;kSnd('lava:explosion',0,.32);boom3s(E,tx,z.r.top+z.r.height/2,th*.9);
      z.t.style.filter=`url(#${z.id}) drop-shadow(0 0 6px rgba(255,210,120,.95)) drop-shadow(0 0 20px rgba(255,100,20,.85))`;
      if(z.b){z.b.style.color='#fff';z.b.style.textShadow='0 0 6px #fff,0 0 14px #ffd27a';later(F,260,()=>{z.b.style.color='';z.b.style.textShadow='';z.b.classList.add('pl5-lv')})}
      if(z.em)z.em.style.filter='brightness(1.3) sepia(.6) saturate(2.4) hue-rotate(-12deg) drop-shadow(0 0 8px #ff8a1a)';if(z.ii)z.ii.style.background='rgba(110,18,0,.55)'};
    /* 3) se juntan como letras de lava; 4) el marcador se forja; 5) todo se enfría */
    later(F,FO,()=>forge(E,F,pt,tm,fin));
    later(F,CL,()=>Z.forEach(z=>{if(z.b){z.b.classList.remove('pl5-lv');kA(z.b,[{color:'#ffd27a',textShadow:'0 0 12px #ff8a1a'},{color:'#fff',textShadow:'0 2px 0 rgba(0,0,0,.25)'}],{duration:1000,fill:'none'})}
      if(z.em){z.em.style.filter='';kA(z.em,[{filter:'brightness(1.3) sepia(.6) saturate(2.4) hue-rotate(-12deg)'},{filter:'none'}],{duration:900,fill:'none'})}if(z.ii)z.ii.style.background='';
      for(let k=0;k<4;k++)later(F,k*180,()=>steam(E,kR(z.r.left,z.r.right),z.r.top,.8))}));
    E.d((x,t,dt)=>{const A=t-t00,ms=tb?t-tb:-1,tip=ms>=0?tipAt(ms):null,on=ms>=GR*.85&&ms<GR+SW+40,cl=sm(kC((A-CL)/1000,0,1)),rf=sm(kC((A-RF)/1000,0,1));
      Z.forEach((z,i)=>{const r=z.r;
        const cx_=on&&tip?cross(tip,r,th*.32):null;
        if(cx_){const mx=(cx_[0]+cx_[1])/2,my=r.top+r.height/2;if(!z.hit)touch(z,mx);z.x0=Math.min(z.x0,cx_[0]);z.x1=Math.max(z.x1,cx_[1]);
          /* por donde pasa el rayo: al rojo blanco, con llamitas que suben */
          const s=th*1.05,wd=Math.max(s*2,cx_[1]-cx_[0]+s);x.globalCompositeOperation='lighter';x.globalAlpha=.85;x.drawImage(gi,mx-wd/2,my-s*.65,wd,s*1.3);
          if(dt>0)for(let k=Math.floor(dt*44+Math.random());k>0;k--)E.p({x:kR(cx_[0],cx_[1])+kR(-th*.3,th*.3),y:r.top+kR(0,r.height*.4),vx:kR(-30,30),vy:-kR(80,200),g:-40,dr:.8,life:kR(300,560),s:kR(8,15),s1:kR(2,4),a:.8,spr:'hot'})}
        if(!z.hit)return;const a=t-z.hit;
        /* cuánto se derrite: muchísimo; luego se vuelve a juntar (como letras de lava) y al final se enfría */
        z.m=ezio(kC(a/1000,0,1))*(1-.72*rf)*(1-cl)+.05*Math.sin(t*.004+i)*rf*(1-cl);z.dp.setAttribute('scale',(z.h*2*Math.max(0,z.m)).toFixed(1));
        /* la lava se extiende desde donde pegó la punta */
        const sp=r.width*1.2*eo(kC(a/850,0,1)),L0=Math.max(0,z.x0-r.left-sp),R0=Math.max(0,r.right-z.x1-sp);
        z.mo.style.clipPath=`inset(-2px ${R0.toFixed(0)}px -2px ${L0.toFixed(0)}px round 12px)`;z.mo.style.opacity=(Math.min(1,a/160)*(1-cl)).toFixed(3);
        if(cl>=1&&z.t.style.filter){z.t.style.filter='';kA(z.t,[{boxShadow:'0 0 0 3px rgba(255,190,100,.9),0 0 30px 8px rgba(255,110,20,.7)'},{}],{duration:900,fill:'none'})}
        else if(cl>0&&cl<1)z.t.style.filter=`url(#${z.id}) drop-shadow(0 0 ${(6*(1-cl)).toFixed(1)}px rgba(255,210,120,.95)) drop-shadow(0 0 ${(20*(1-cl)).toFixed(1)}px rgba(255,100,20,.85))`;
        if(dt<=0)return;
        /* gotas que se sueltan de las puntas que cuelgan y caen al charco */
        if(z.m>.3)z.M.sp.forEach(s=>{if(Math.random()>dt*1.7*z.m)return;const kk=r.width/z.w,dr=z.h*2*z.m*.5*z.M.dl[Math.min(z.w-1,Math.max(0,s[0]|0))]*kk;
          z.c.drops.push({x:r.left+s[0]*kk,y:r.bottom+dr-4,vy:kR(20,80),s:kR(3.2,5.2)})});
        /* burbujas que crecen y revientan sobre la ficha de lava */
        if(z.m>.15&&cl<.5&&Math.random()<dt*5)z.bub.push({x:kR(r.left+12,r.right-12),y:kR(r.top+r.height*.3,r.bottom-6),r:kR(4,8),t,l:kR(420,800)});
        z.bub=z.bub.filter(b=>{const u=(t-b.t)/b.l;if(u>=1){pop(E,b.x,b.y,b.r);return false}bubble(x,b.x,b.y,b.r*Math.sqrt(u),.95);return true});
        if(z.m>.2&&Math.random()<dt*2.5)steam(E,kR(r.left,r.right),r.top,.55)});
      /* EL CHARCO de cada columna (gotas que caen, burbujas y ondas); al final se enfría y se hunde con vapor */
      COL.forEach(c=>{const fe=Math.min(1,c.fill),cool=sm(kC((A-CL)/1100,0,1)),pa=1-sm(kC((A-CL-500)/900,0,1)),rx=c.w*.5*(.25+.8*fe),ry=Math.max(7,th*.22)*(.55+.55*fe)*(1-.35*cool);c.g=[rx,ry];
        if(fe>.02&&pa>0){x.save();x.translate(c.cx,c.py);x.scale(1,ry/rx);x.globalCompositeOperation='lighter';x.globalAlpha=.45*fe*pa*(1-cool);x.drawImage(gi,-rx*1.6,-rx*1.6,rx*3.2,rx*3.2);
          x.globalCompositeOperation='source-over';x.globalAlpha=pa*Math.min(1,fe*3);const g=x.createRadialGradient(0,0,0,0,0,rx);
          g.addColorStop(0,kMix([255,246,200],[200,60,14],cool));g.addColorStop(.4,kMix([255,190,60],[170,40,10],cool));g.addColorStop(.78,kMix([255,110,20],[120,22,6],cool));g.addColorStop(1,kMix([196,44,8],[80,12,4],cool));
          x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();x.lineWidth=2.4*rx/ry;x.strokeStyle=`rgba(110,18,2,${.85*pa})`;x.stroke();
          x.fillStyle=`rgba(255,255,255,${.5*pa*(1-cool)})`;x.beginPath();x.ellipse(-rx*.35,-rx*.42,rx*.22,rx*.1,-.2,0,7);x.fill();x.restore();
          if(dt>0&&cool<.5&&Math.random()<dt*6*fe)c.bub.push({u:kR(-.7,.7),v:kR(-.35,.35),r:kR(3,7),t,l:kR(450,850)});
          c.bub=c.bub.filter(b=>{const u=(t-b.t)/b.l,bx=c.cx+b.u*rx,by=c.py+b.v*ry;if(u>=1){pop(E,bx,by,b.r);return false}bubble(x,bx,by,b.r*Math.sqrt(u),pa);return true});
          c.rip=c.rip.filter(w=>{const u=(t-w.t)/420;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*.8*pa;x.strokeStyle='#ffe08a';x.lineWidth=1.8;const rr=w.s*(1+3*u);x.beginPath();x.ellipse(w.x,c.py,rr,rr*ry/rx,0,0,7);x.stroke();return true});
          if(dt>0&&Math.random()<dt*(cool>0?9:2.5)*fe*pa)steam(E,c.cx+kR(-.6,.6)*rx,c.py,.9)}
        /* las gotas que caen (gotitas de caricatura que se estiran) */
        c.drops=c.drops.filter(d=>{d.vy+=1500*dt;d.y+=d.vy*dt;const yl=c.py-ry*.2;
          if(d.y>=yl){c.fill=Math.min(1.2,c.fill+.035);c.rip.push({x:d.x,s:d.s*1.4,t});for(let k=0;k<3;k++)blob(E,{x:d.x,y:yl,vx:kR(-70,70),vy:-kR(90,220),g:1200,life:kR(300,500),s:kR(1.8,2.8)});return false}
          const k=Math.min(.9,d.vy/900);x.globalCompositeOperation='lighter';x.globalAlpha=.3;x.drawImage(gi,d.x-d.s*2.4,d.y-d.s*2.4,d.s*4.8,d.s*4.8);
          x.globalCompositeOperation='source-over';x.globalAlpha=1;x.save();x.translate(d.x,d.y);x.rotate(Math.PI/2);x.scale(1+k,1/(1+k*.5));x.drawImage(LVD,-d.s,-d.s,d.s*2,d.s*2);x.restore();return true})});
      return A<END})})}

  /* ================= MVP B «Corona de magma» (la que escogiste; con las gotitas nuevas) ================= */
  function mvB(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl5 fx-top'),[cx,cy,r]=ctr(av),W=innerWidth,H=innerHeight,END=5000;later(F,END,()=>{fxDone(F);res()});
    const dk=kP(F,`width:100%;height:100%;background:radial-gradient(circle at ${cx}px ${cy}px,rgba(8,2,1,0) ${r.width*.6}px,rgba(8,2,1,.7) ${r.width*2.4}px)`);kA(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.82},{opacity:0}],{duration:END});
    const E=kFx(F),cp=fxClone(av,r);F.appendChild(cp);const E2=kFx(F),gi=kSpr('glow'),ht=kSpr('hot'),t00=kNow(),COL=2500,CD=320;
    kSnd('lava:carga',0,1);
    const ell=(x,X,Y,rx,ry,a0,a1,a,k)=>{x.beginPath();x.ellipse(X,Y,rx,ry,0,a0,a1);x.globalAlpha=.14*a;x.strokeStyle='#ff5a0a';x.lineWidth=26*k;x.stroke();x.globalAlpha=.4*a;x.strokeStyle='#ff6a14';x.lineWidth=13*k;x.stroke();
      x.globalAlpha=.85*a;x.strokeStyle='#ffcf7a';x.lineWidth=3.5*k;x.stroke()};
    for(let i=0;i<3;i++){const t0=t00+i*330,yi=cy+(i-1)*r.height*.34,rxi=r.width*(.6+.06*(i===1?1:0)),dir=i%2?-1:1;
      const draw=(x,t,front)=>{const ms=t-t0;if(ms<0)return true;const u=ms/520;let X=cx,Y,rx,ry,a,k=1,spin=0;
        if(u<1){const e=ei(u);Y=H+60+(yi-H-60)*e;rx=W*.42+(rxi-W*.42)*e;ry=rx*.22;a=Math.min(1,u*4)}
        else if(t-t00<COL){const v=kC((t-t00-1200)/(COL-1200),0,1);Y=yi;rx=rxi*(1+.03*Math.sin(t*.01+i));ry=rx*.22;a=.75+.25*v+.1*Math.sin(t*.03+i*2);k=1+.4*v;spin=1}
        else{const c=kC((t-t00-COL)/CD,0,1),e=ei(c);if(c>=1)return false;Y=yi+(cy-yi)*e;rx=rxi+(r.width*.22-rxi)*e;ry=rx*(.22+.5*e);a=1;k=1.4}
        x.globalCompositeOperation='lighter';if(front)ell(x,X,Y,rx,ry,0,Math.PI,a,k);else ell(x,X,Y,rx,ry,Math.PI,Math.PI*2,a,k);
        if(spin){const v=kC((t-t00-1200)/(COL-1200),0,1),th=dir*((t-t0)*.004+(t-t00)*(t-t00)*.0000018*(1+3*v));
          for(let j=0;j<6;j++){const tt=th-dir*j*.09,sn=Math.sin(tt);if((sn>=0)!==!!front)continue;const px=X+rx*Math.cos(tt),py=Y+ry*sn,s=(14-j*2)*(1+.4*v);x.globalCompositeOperation='lighter';x.globalAlpha=(1-j/6)*.9;x.drawImage(gi,px-s,py-s,s*2,s*2)}
          if(front&&Math.random()<.22)blob(E2,{x:X+rx*Math.cos(th),y:Y+ry*Math.sin(th),vx:kR(-60,60),vy:kR(-120,20),g:600,life:kR(420,700),s:kR(1.8,3)})}
        return true};
      E.d((x,t)=>draw(x,t,0));E2.d((x,t)=>draw(x,t,1))}
    later(F,1200,()=>kSnd('lava:rugido',0,.9));
    for(let i=0;i<3;i++)later(F,i*330+520,()=>kA(cp,[{filter:'brightness(1.8) drop-shadow(0 0 20px #ffb347)'},{filter:'brightness(1.15) drop-shadow(0 0 8px #ff8a1a)'}],{duration:280,fill:'forwards'}));
    later(F,COL+CD,()=>{kSnd('lava:explosion',0,1.1);E2.flash(cx,cy,1,900);
      kA(cp,[{filter:'brightness(3.2) saturate(0) drop-shadow(0 0 40px #fff0c0)'},{filter:'brightness(1.5) sepia(.3) drop-shadow(0 0 16px #ffcf7a) drop-shadow(0 0 34px #ff7a14)',offset:.3},{filter:'brightness(1.1) drop-shadow(0 0 10px #ff8a1a)'}],{duration:1500,fill:'forwards'});
      const fy=cy+r.height*.55,t0=kNow();
      for(let k=0;k<2;k++)E.d((x,t)=>{const u=(t-t0-k*180)/800;if(u<0)return true;if(u>=1)return false;const e=eo(u),rx=r.width*.5+(W*.7-r.width*.5)*e;x.globalCompositeOperation='lighter';
        ell(x,cx,fy,rx,rx*.14,0,Math.PI*2,(1-u)*(1-u),1.3-.6*e);return true});
      for(let k=0;k<40;k++){const a=-Math.PI/2+kR(-.9,.9),sp=kR(220,650);blob(E2,{x:cx+kR(-.2,.2)*r.width,y:cy-r.height*.3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1200,dr:.3,life:kR(900,1400),s:kR(2.6,5.2)})}
      const c0=kNow(),cyC=cy-r.height*.6,rxC=r.width*.3;E2.d((x,t,dt)=>{const u=(t-c0)/2000;if(u>=1)return false;const a=Math.min(1,u*5)*(1-sm(kC((u-.6)/.4,0,1)));x.globalCompositeOperation='lighter';
        for(let j=0;j<7;j++){const th=j/7*Math.PI*2+(t-c0)*.0012,px=cx+rxC*Math.cos(th),py=cyC+rxC*.18*Math.sin(th),h=r.height*(.16+.05*Math.sin(t*.02+j*1.7)),w=h*.42;
          x.globalAlpha=a*(Math.sin(th)>0?1:.55);x.drawImage(ht,px-w,py-h*1.5,w*2,h*2);x.globalAlpha=a*.7;x.drawImage(gi,px-w*.6,py-h*.6,w*1.2,w*1.2)}
        if(Math.random()<dt*10*a)E2.p({x:cx+kR(-rxC,rxC),y:cyC,vx:kR(-20,20),vy:-kR(50,120),life:kR(600,1000),s:kR(2.4,3.6),a:.9,spr:'glow'});return true})})})}

  /* ===== escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  const sRay=async(st,api)=>{const go=async()=>{await api.scene(`<div style="position:absolute;inset:0"></div>`,'vs-ray');await W8(300);const F=fxLay('pl5'),E=kFx(F),W=E.W,H=E.H;
      kSnd('lava:carga',0,1);charge(E,()=>[8,H*.32],900,H*.09);await W8(900);kSnd('lava:aliento',0,1.2);
      beam4(E,{org:()=>[-40,H*.32],tip:(u,ms)=>[W*(.6+.1*sm(ms/2300)),H*.66],d:2900,fade:1000,A:H*.085,grow:300,hit:(x,y)=>boom3(E,x,y,H*.12,1)});
      await W8(4600);fxDone(F)};
    await go();if(st.slow&&!api.LITE()){await api.slowOn(st.slow);await go();api.slowOff()}};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr wrp w-kaiju"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.2);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.gm.style.transform='translateY(-34px)';B.pt[0].textContent='120';B.pt[1].textContent='40';return B};
  const sPw=run=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await run(B);await W8(800);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.08);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const mvDown=sc=>{const m=sc.querySelector('.vt-mvc');if(m)m.style.transform='translateY(50px)'};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');mvDown(sc);await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(700);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');mvDown(sc);await W8(400);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(400)}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.lava5={n:'Kaiju volcán · 5.ª ronda',e:'🌋',c:'#ff8a1a',c2:'#ffd27a',bg:'#120604',bg2:'#3a1206',
    steps:[S('★','El rayo','Aliento atómico','El que aprobaste; las chispitas ahora son gotitas de lava de caricatura: redondas, con contorno y brillito, se estiran al volar y no dejan rayita',sRay,.4),
      S('★','Letras','Salen del rayo','Sin anillos: el rayo barre la palabra y cada letra va saliendo de izquierda a derecha justo por donde pasa la punta, al rojo blanco, y se enfría',sWr(wrB),.45),
      S('★','Entrada','Nace del rayo','Sin anillos: el rayo cruza y se recoge; mientras termina de irse sobre tu fila va forjando el borde de tu tarjeta al rojo vivo, y tu tarjeta sale detrás del rastro',sEnt(entB),.4),
      S('★','Robo grande','Fundición','El mismo rayo sale de tu logo y de un solo barrido le pega a todas las fichas robadas: se vuelven lava, se derriten muchísimo y gotean a un charco; tu marcador se funde con el total nuevo',sPw(stB),.45),
      S('★','MVP','Corona de magma','La que escogiste, con las gotitas nuevas',sMv(mvB),0)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Kaiju volcán · todo junto</b>
      <ul class="vt-list" style="grid-template-columns:repeat(3,1fr);text-align:left;margin-top:30px"><li><small>Aura</small>Magma vivo<br>(sin anillos)</li><li><small>Burbuja</small>Borde de lava</li><li><small>MVP</small>Corona de magma</li>
      <li><small>Letras</small>Salen del rayo</li><li><small>Entrada</small>Nace del rayo</li><li><small>Robo grande</small>Fundición</li></ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🌋 Kaiju volcán · 5.ª ronda';c.querySelector('span').textContent='Si ya te late todo, lo meto al juego como el set final';c.hidden=false;await W8(5500)}};
})();
