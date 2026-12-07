/* PROPUESTAS para el set «Kaiju volcán» (Lava), dic 2026, 4.ª ronda. No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py lava4 fuente/rediseno/vitrina/prop_lava4.js).
   Lo que dijo el dueño de la 3.ª ronda: la punta del rayo se veía recortada, «como un rectángulo que va avanzando»: que no se vea
   cortada (difuminada, como un rayo de verdad); al apagarse el rayo se contraía y se veía feo: que se vaya desapareciendo, como el
   aliento de los monstruos del cine (todo se veía muy cuadrado y perfecto); la entrada le encantó pero con el mismo problema de la
   punta y la orilla; aura = A, burbuja = A; el MVP no le gustó por el rayo, pero los anillos de la carga «están increíbles»: meterlos
   en más piezas; el robo: que dispare un rayo desde el logo y que se fundan las letras y queden como lava (como antes); NADA de
   temblores y NADA de puntos que vuelan al marcador (proponer otra cosa).
   beam4 es el rayo nuevo (punta con lenguas de fuego que se desvanece, orilla que ondula y suelta fuego, y al apagarse se deshace en
   manchas, brasas y humo, sin encogerse) y rings() son los anillos de la carga. */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kC,kP,kA,kNow,kSpr,kFx,kEmbers,kSnd,fxLay,fxDone,fxRect,fxClone,fxFilt}=K;
  const css=document.createElement('style');document.head.appendChild(css);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const sm=u=>{u=kC(u,0,1);return u*u*(3-2*u)},eo=u=>1-Math.pow(1-kC(u,0,1),3),ei=u=>Math.pow(kC(u,0,1),2);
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
        /* chispas de lava */
        if(al>.3)for(let n=Math.floor(dt*110*(1-f1)+Math.random());n>0;n--){const s=kR(S0,L),sd=Math.random()<.5?1:-1,w=W(s)*.85,sp=kR(120,380),q=wx(s,YO(s)+w*sd);if(AL(s)<.3)continue;
          E.p({x:q[0],y:q[1],vx:-uy*sd*sp+ux*kR(80,420),vy:ux*sd*sp+uy*kR(80,420)-kR(20,120),g:900,dr:.6,life:kR(380,780),s:kR(2,4.6),tr:.022,col:'#ffc266',spr:'spark'})}
        /* AL APAGARSE: se deshace en manchas de luz, brasas y humo que suben (no se encoge) */
        if(fo>0&&fo<1)for(let n=Math.floor(dt*(150+L*.12)*(1-fo*.5)+Math.random());n>0;n--){const s=kR(S0,Le*.97),k=tk(s),w=W(s),sd=kR(-1,1),q=wx(s,YO(s)+sd*w*.85);if(k<.2)continue;
          E.p({x:q[0],y:q[1],vx:-uy*sd*kR(20,80)+kR(-20,20),vy:ux*sd*kR(20,80)-kR(20,70),life:kR(450,900),s:w*kR(.5,.95),s1:w*.15,a:.55*(1-fo*.5)*al,spr:'hot'});
          if(Math.random()<.16)E.p({x:q[0],y:q[1],vx:kR(-15,15),vy:-kR(25,60),life:kR(1100,1700),s:w*.9,s1:w*2.6,a:.3*al,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.2});
          if(Math.random()<.25)E.p({x:q[0],y:q[1],vx:kR(-40,40),vy:-kR(30,110),g:-40,dr:.5,life:kR(700,1300),s:kR(1.6,3),tr:.03,col:'#ffc266',spr:'spark'})}}
      if(L0*g>=L0-.5&&!hit){hit=1;try{o.hit&&o.hit(tx,ty)}catch(e){}}
      /* donde pega: salpica lava hacia atrás */
      if(hit&&!o.noSplash&&f1<.6&&al>.3)for(let n=Math.floor(dt*110*(1-f1)+Math.random());n>0;n--){const a=Math.atan2(-uy,-ux)+kR(-1.5,1.5),sp=kR(250,720);
        E.p({x:tx+kR(-.3,.3)*A,y:ty+kR(-.3,.3)*A,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(100,300),g:1500,dr:.3,life:kR(450,850),s:kR(3,7),tr:.02,col:'#ffb040',spr:'spark'})}
      return true});return{t0}}

  /* LOS ANILLOS DE LA CARGA (le encantaron al dueño en el MVP de la 3.ª ronda: «están increíbles»; ahora van en más piezas).
     Anillos de luz que suben y se cierran sobre un punto: o.pt() el punto, o.n cuántos, o.gap cada cuánto, o.dur cuánto tarda cada uno,
     o.dy de qué tan abajo salen, o.r0 → o.r1 su ancho, o.tilt qué tan acostados, o.lw grueso de la línea, o.hit(i) al llegar */
  function rings(E,o){const t00=kNow(),n=o.n||3,gap=o.gap||330,du=o.dur||520,tl=o.tilt||.22,lw=o.lw||1;
    for(let i=0;i<n;i++){const t0=t00+i*gap;E.d((x,t)=>{const u=(t-t0)/du;if(u<0)return true;if(u>=1){try{o.hit&&o.hit(i)}catch(e){}return false}
      const q=o.pt(),e=ei(u),y=q[1]+(o.dy||0)*(1-e),rx=o.r0+(o.r1-o.r0)*e,ry=rx*tl,a=Math.min(1,u*4)*(o.a||1);
      x.globalCompositeOperation='lighter';x.beginPath();x.ellipse(q[0],y,rx,ry,0,0,7);
      x.globalAlpha=.14*a;x.strokeStyle='#ff5a0a';x.lineWidth=28*lw;x.stroke();
      x.globalAlpha=.4*a;x.strokeStyle='#ff6a14';x.lineWidth=14*lw;x.stroke();
      x.globalAlpha=.85*a;x.strokeStyle='#ffcf7a';x.lineWidth=(3+5*(1-e))*lw;x.stroke();return true})}}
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

  /* los anillos en el aura (variante «+ anillos»): cada 4 s tres anillos de luz suben desde abajo, acostados, y justo antes de que
     el anillo de magma se encienda se levantan y se le juntan. La mitad de abajo pasa por enfrente del animalito y la de arriba por
     detrás (recorte que sube con el anillo) */
  function ringsSVG(T){let b='',f='';const kt='0;.55;.8;.86;.9;1',ks='keyTimes="0;.55;.8;.86;.9;1" calcMode="spline" keySplines="0 0 1 1;.55 0 .9 .6;.3 0 .7 1;0 0 1 1;0 0 1 1"';
    for(let j=0;j<3;j++){const land=.1-(2-j)*.07,bg=(-(.85-land)*T).toFixed(2),R=`dur="${T}s" begin="${bg}s" repeatCount="indefinite"`;
      const A=`<animate attributeName="cy" values="250;250;100;100;100;250" ${ks} ${R}/><animate attributeName="rx" values="150;150;112;112;112;150" ${ks} ${R}/><animate attributeName="ry" values="30;30;24;112;112;30" ${ks} ${R}/>`,
        O=k=>`<animate attributeName="opacity" values="0;0;${k};${k*.9};0;0" keyTimes="${kt}" ${R}/>`;
      b+=`<ellipse cx="100" cy="250" rx="150" ry="30" fill="none" stroke="#ff6a14" stroke-width="13" opacity="0">${A}${O(.4)}</ellipse><ellipse cx="100" cy="250" rx="150" ry="30" fill="none" stroke="#ffcf7a" stroke-width="3.5" opacity="0">${A}${O(.9)}</ellipse>`;
      f+=`<clipPath id="l4r-c${j}"><rect x="-80" y="250" width="360" height="260"><animate attributeName="y" values="250;250;100;100;100;250" ${ks} ${R}/></rect></clipPath>
        <g clip-path="url(#l4r-c${j})"><ellipse cx="100" cy="250" rx="150" ry="30" fill="none" stroke="#ff6a14" stroke-width="13" opacity="0">${A}${O(.4)}</ellipse><ellipse cx="100" cy="250" rx="150" ry="30" fill="none" stroke="#ffcf7a" stroke-width="3.5" opacity="0">${A}${O(.9)}</ellipse></g>`}
    return[b,f]}

  /* ================= LETRAS: «Forjadas por el rayo» (con los anillos de la carga) ================= */
  /* tres anillos de luz suben y se cierran sobre la palabra vacía (la carga); luego el rayo baja de afuera de la pantalla y su punta
     recorre la palabra: cada letra se llena de lava al rojo blanco de abajo hacia arriba cuando la punta pasa por ella y se enfría.
     Al final el rayo se deshace en brasas y humo (ya no se encoge). Sin temblor. ~3 s */
  function wrA(box){const C=cells(box),Lt=C.map(c=>c.querySelector('i')),F=fxLay('pl4'),E=kFx(F),R=fxRect(box),W=E.W,H=E.H,n=C.length;
    Lt.forEach(l=>{l.style.opacity='0'});const CH=900,GR=150,SW=Math.max(620,n*95),FD=700,END=CH+GR+SW+FD+900;later(F,END,()=>{fxDone(F);Lt.forEach(l=>{l.style.opacity=''})});
    const cx=R.left+R.width/2,cy=R.top+R.height/2,r1=R.width*.56,org=[R.left-W*.22,R.top-H*.85],x0=R.left-R.height*.5,x1=R.right+R.height*.35,ux=ms=>kC((ms-GR)/SW,0,1);
    kSnd('lava:carga',0,.7);
    /* los anillos miden la palabra (no la caja, que es más ancha) */
    const b0=fxRect(C[0]),b1=fxRect(C[n-1]),bw=b1.right-b0.left,bh=b0.height,wx0=(b0.left+b1.right)/2,wy0=b0.top+bh/2,wr1=bw*.62;
    rings(E,{pt:()=>[wx0,wy0],n:3,gap:230,dur:440,dy:bh*2.2,r0:bw*1.25,r1:wr1,tilt:kC(bh*1.05/wr1,.18,.5),lw:.8,
      hit:()=>kA(box,[{filter:'brightness(1.6) drop-shadow(0 0 12px #ff8a1a)'},{filter:'none'}],{duration:320,fill:'none'})});
    later(F,CH,()=>{kSnd('lava:aliento',0,1);beam4(E,{org:()=>org,tip:(u,ms)=>[x0+(x1-x0)*ux(ms),cy],d:GR+SW+FD,fade:FD,A:R.height*.36,grow:GR})});
    C.forEach((c,i)=>{const r=fxRect(c),ccx=r.left+r.width/2,tF=CH+GR+SW*((ccx-x0)/(x1-x0)),l=Lt[i];
      later(F,tF,()=>{l.style.opacity='';
        kA(l,[{color:'#fff',textShadow:'0 0 4px #fff,0 0 12px #ffe2a0,0 0 24px #ff8a1a',clipPath:'inset(100% -20% -20% -20%)',transform:'translateY(2px) scale(1.18)'},
          {color:'#fff',textShadow:'0 0 4px #fff,0 0 12px #ffe2a0,0 0 24px #ff8a1a',clipPath:'inset(0% -20% -20% -20%)',transform:'scale(1.14)',offset:.14},
          {color:'#fff1b0',textShadow:'0 0 3px #fff,0 0 10px #ffb347,0 0 22px #ff6a1a',clipPath:'inset(-20% -20% -20% -20%)',transform:'scale(1)',offset:.34},
          {color:'#ffb050',textShadow:'0 0 6px #ff8a1a,0 0 16px #e2540f',clipPath:'inset(-20% -20% -20% -20%)',transform:'scale(1)',offset:.68},
          {clipPath:'inset(-20% -20% -20% -20%)',transform:'scale(1)'}],{duration:1500,fill:'none'});
        kA(c,[{boxShadow:'inset 0 0 0 2px #fff3c4,0 0 22px rgba(255,160,60,.9)',filter:'brightness(1.8)'},{boxShadow:'inset 0 0 0 1px rgba(255,120,40,.6),0 0 10px rgba(226,84,15,.5)',filter:'brightness(1.15)',offset:.4},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),0 0 0 rgba(0,0,0,0)',filter:'none'}],{duration:1400,fill:'none'});
        for(let k=0;k<16;k++){const a=kR(-Math.PI,0),sp=kR(140,420);E.p({x:ccx+kR(-.3,.3)*r.width,y:r.top+r.height*.6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1300,dr:.4,life:kR(420,760),s:kR(2,4),tr:.022,col:'#ffc266',spr:'spark'})}
        for(let k=0;k<3;k++)later(F,kR(150,700),()=>drip(E,ccx+kR(-.25,.25)*r.width,r.bottom-2));
        later(F,800,()=>steam(E,ccx,r.top,.7))})});
    return END-600}

  /* ================= ENTRADA: «Nace del rayo» (pulida) ================= */
  /* la sala se oscurece; tres anillos de luz suben y se cierran sobre tu lugar vacío mientras afuera se carga la luz; el rayo cruza la
     sala a la altura de tu fila (la punta ya no es un rectángulo: lenguas de fuego y luz al frente; la orilla ondula y suelta fuego);
     luego se recoge hasta el inicio de tu fila (con la orilla de atrás difuminada) y lo que queda se deshace en brasas mientras tu
     fila aparece al rojo blanco y se enfría escurriendo gotas. Sin temblor. ~3.4 s */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pl4'),[cx,cy,R]=ctr(li),rr=fxRect(room),END=3600;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+80);
    const dk=kP(F,`left:${rr.left-60}px;top:${rr.top-60}px;width:${rr.width+120}px;height:${rr.height+120}px;background:radial-gradient(closest-side,rgba(10,3,2,.62),rgba(10,3,2,.5) 70%,rgba(10,3,2,0));`);
    kA(dk,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.6},{opacity:0}],{duration:END});
    const E=kFx(F),ox=-60,CH=950,GR=230,HO=520,CO=320,FD=480,HAND=CH+GR+HO+CO,A0=R.height*.62,A1=R.height*.5,r1=R.width*.56;
    kSnd('lava:carga',0,1);charge(E,()=>[6,cy],CH,R.height*.8);
    rings(E,{pt:()=>[cx,cy],n:3,gap:250,dur:460,dy:R.height*2.4,r0:rr.width*.8,r1,tilt:kC(R.height*.95/r1,.15,.45),lw:.8});
    const sx=R.left-ox,TB=GR+HO;
    later(F,CH,()=>{kSnd('lava:aliento',0,1.1);
      beam4(E,{org:()=>[ox,cy],tip:()=>[R.right+R.height*.05,cy],d:GR+HO+CO+FD,fadeAt:GR+HO+CO,fade:FD,A:A0,grow:GR,flat:1,noSplash:1,noMouth:1,
        S0:(ms,L)=>sx*sm((ms-TB)/CO),Ak:ms=>1-(1-A1/A0)*sm((ms-TB)/CO),hit:(x,y)=>boom3(E,x,y,R.height*.7,0)})});
    later(F,HAND,()=>{li.style.opacity='';
      kA(li,[{filter:'brightness(3.2) saturate(0)',boxShadow:'0 0 34px 8px rgba(255,200,110,.95),inset 0 0 0 3px #fff7da'},
        {filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-18deg)',boxShadow:'0 0 26px 5px rgba(255,130,40,.85),inset 0 0 0 3px #ffb347',offset:.28},
        {filter:'brightness(1.25) sepia(.55) saturate(2.2) hue-rotate(-15deg)',boxShadow:'0 0 16px 2px rgba(226,84,15,.6),inset 0 0 0 2px #e2540f',offset:.6},
        {filter:'none',boxShadow:'0 0 0 0 rgba(0,0,0,0),inset 0 0 0 0 rgba(0,0,0,0)'}],{duration:1600,fill:'none'});
      const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1500;if(u>=1)return false;if(Math.random()<dt*26*(1-u))drip(E,kR(R.left+8,R.right-8),R.bottom-2);if(Math.random()<dt*9*(1-u))steam(E,kR(R.left,R.right),R.top+4,.8);return true})})})}

  /* ================= MVP ================= */
  /* A «Rugido al cielo» (con el rayo nuevo): los tres anillos suben hasta tu tarjeta, ruge y el aliento sale de tu icono hacia el cielo
     (se mece un poco, ya no barre de lado a lado); se apaga deshaciéndose en brasas y humo y cae una lluvia suave de lava. Sin temblor */
  function mvA(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl4 fx-top'),[cx,cy,r]=ctr(av),W=innerWidth,H=innerHeight,END=5200;later(F,END,()=>{fxDone(F);res()});
    const dk=kP(F,`width:100%;height:100%;background:radial-gradient(circle at ${cx}px ${cy}px,rgba(8,2,1,0) ${r.width*.55}px,rgba(8,2,1,.72) ${r.width*2.4}px)`);kA(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.8},{opacity:0}],{duration:END});
    const E=kFx(F),cp=fxClone(av,r);F.appendChild(cp);const EB=kFx(F),gi=kSpr('glow');
    kSnd('lava:carga',0,1);
    rings(E,{pt:()=>[cx,cy],n:3,gap:330,dur:520,dy:H+60-cy,r0:W*.42,r1:r.width*.55,hit:()=>kA(cp,[{filter:'brightness(1.9) drop-shadow(0 0 22px #ffb347)'},{filter:'brightness(1.2) drop-shadow(0 0 10px #ff8a1a)'}],{duration:260,fill:'forwards'})});
    later(F,1050,()=>{kSnd('lava:rugido',0,1.1);kA(cp,[{filter:'brightness(1.2) drop-shadow(0 0 10px #ff8a1a)'},{filter:'brightness(3) saturate(0) drop-shadow(0 0 34px #fff0c0)'}],{duration:260,fill:'forwards'});charge(EB,()=>[cx,cy-r.height*.42],320,r.width*.3)});
    const BD=2500,FD=1000;
    later(F,1370,()=>{kSnd('lava:aliento',0,1.3);
      beam4(EB,{org:()=>[cx,cy-r.height*.42],tip:(u,ms)=>[cx-W*.34+W*.1*Math.sin(ms*.0021),-H*.32],d:BD,fade:FD,A:H*.088,grow:240,noSplash:1});
      /* donde el rayo cruza la orilla de arriba: luz que lo sigue y lava que cae */
      const t0=kNow(),O=[cx,cy-r.height*.42];EB.d((x,t,dt)=>{const ms=t-t0,u=ms/BD;if(u>=1)return false;const tx=cx-W*.34+W*.1*Math.sin(ms*.0021),f=O[1]/(O[1]+H*.32),ix=O[0]+(tx-O[0])*f,
          a=Math.min(1,ms/300)*(1-sm(kC((ms-(BD-FD))/FD,0,1))),s=H*.26*a*(1+.1*Math.sin(t*.05));
        x.globalCompositeOperation='lighter';x.globalAlpha=.8;x.drawImage(gi,ix-s,-s*.6,s*2,s*1.4);
        for(let n=Math.floor(dt*45*a+Math.random());n>0;n--)E.p({x:ix+kR(-W*.04,W*.04),y:kR(0,20),vx:kR(-300,300),vy:kR(40,220),g:700,dr:.3,life:kR(700,1200),s:kR(2.5,5),tr:.03,col:'#ffb34a',spr:'spark'});return true})});
    later(F,1370+BD-FD,()=>{const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1700;if(u>=1)return false;for(let n=Math.floor(dt*40*(1-u)+Math.random());n>0;n--)E.p({x:kR(0,W),y:kR(-30,-5),vx:kR(-30,30),vy:kR(160,380),g:600,life:kR(1300,2000),s:kR(2.2,4.4),tr:.035,col:'#ff9a2a',spr:'spark'});return true});
      kA(cp,[{filter:'brightness(3) saturate(0) drop-shadow(0 0 34px #fff0c0)'},{filter:'brightness(1.35) drop-shadow(0 0 10px #ffcf7a) drop-shadow(0 0 26px #ff7a14)',offset:.35},{filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'}],{duration:1800,fill:'forwards'})})})}

  /* B «Corona de magma» (sin rayo: puros anillos): los tres anillos suben, pero ya no se apagan: se quedan girando alrededor de tu
     tarjeta a tres alturas (la mitad de atrás pasa por detrás de ti), cada vez más rápido y más brillantes; de golpe se cierran
     sobre ti, tu tarjeta se pone al rojo blanco, salen dos ondas de lava por el piso y un chorro de chispas, y te queda encima una
     corona de flamitas de lava que se apaga */
  function mvB(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl4 fx-top'),[cx,cy,r]=ctr(av),W=innerWidth,H=innerHeight,END=5000;later(F,END,()=>{fxDone(F);res()});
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
        if(spin){/* chispa de luz que le da la vuelta (cada vez más rápido) */const v=kC((t-t00-1200)/(COL-1200),0,1),th=dir*((t-t0)*.004+(t-t00)*(t-t00)*.0000018*(1+3*v));
          for(let j=0;j<6;j++){const tt=th-dir*j*.09,sn=Math.sin(tt);if((sn>=0)!==!!front)continue;const px=X+rx*Math.cos(tt),py=Y+ry*sn,s=(14-j*2)*(1+.4*v);x.globalAlpha=(1-j/6)*.9;x.drawImage(gi,px-s,py-s,s*2,s*2)}
          if(front&&Math.random()<.35)E2.p({x:X+rx*Math.cos(th),y:Y+ry*Math.sin(th),vx:kR(-60,60),vy:kR(-120,20),g:500,life:kR(300,600),s:kR(1.6,3),tr:.03,col:'#ffd38a',spr:'spark'})}
        return true};
      E.d((x,t)=>draw(x,t,0));E2.d((x,t)=>draw(x,t,1))}
    later(F,1200,()=>kSnd('lava:rugido',0,.9));
    for(let i=0;i<3;i++)later(F,i*330+520,()=>kA(cp,[{filter:'brightness(1.8) drop-shadow(0 0 20px #ffb347)'},{filter:'brightness(1.15) drop-shadow(0 0 8px #ff8a1a)'}],{duration:280,fill:'forwards'}));
    later(F,COL+CD,()=>{kSnd('lava:explosion',0,1.1);E2.flash(cx,cy,1,900);
      kA(cp,[{filter:'brightness(3.2) saturate(0) drop-shadow(0 0 40px #fff0c0)'},{filter:'brightness(1.5) sepia(.3) drop-shadow(0 0 16px #ffcf7a) drop-shadow(0 0 34px #ff7a14)',offset:.3},{filter:'brightness(1.1) drop-shadow(0 0 10px #ff8a1a)'}],{duration:1500,fill:'forwards'});
      const fy=cy+r.height*.55,t0=kNow();
      for(let k=0;k<2;k++)E.d((x,t)=>{const u=(t-t0-k*180)/800;if(u<0)return true;if(u>=1)return false;const e=eo(u),rx=r.width*.5+(W*.7-r.width*.5)*e;x.globalCompositeOperation='lighter';
        ell(x,cx,fy,rx,rx*.14,0,Math.PI*2,(1-u)*(1-u),1.3-.6*e);return true});
      for(let k=0;k<70;k++){const a=-Math.PI/2+kR(-.9,.9),sp=kR(300,900);E2.p({x:cx+kR(-.2,.2)*r.width,y:cy-r.height*.3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1400,dr:.3,life:kR(800,1400),s:kR(2.2,5),tr:.025,col:'#ffc266',spr:'spark'})}
      /* la corona de flamitas de lava */
      const c0=kNow(),cyC=cy-r.height*.6,rxC=r.width*.3;E2.d((x,t,dt)=>{const u=(t-c0)/2000;if(u>=1)return false;const a=Math.min(1,u*5)*(1-sm(kC((u-.6)/.4,0,1)));x.globalCompositeOperation='lighter';
        for(let j=0;j<7;j++){const th=j/7*Math.PI*2+(t-c0)*.0012,px=cx+rxC*Math.cos(th),py=cyC+rxC*.18*Math.sin(th),h=r.height*(.16+.05*Math.sin(t*.02+j*1.7)),w=h*.42;
          x.globalAlpha=a*(Math.sin(th)>0?1:.55);x.drawImage(ht,px-w,py-h*1.5,w*2,h*2);x.globalAlpha=a*.7;x.drawImage(gi,px-w*.6,py-h*.6,w*1.2,w*1.2)}
        if(Math.random()<dt*14*a)E2.p({x:cx+kR(-rxC,rxC),y:cyC,vx:kR(-20,20),vy:-kR(60,160),g:-30,life:kR(500,900),s:kR(1.5,2.8),tr:.03,col:'#ffd38a',spr:'spark'});return true})})})}
  /* ================= AURA ================= */
  const lay=(back,front)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${L(front)}</div>`};
  const rot=(dur,rev,from)=>`<animateTransform attributeName="transform" type="rotate" from="${from||0} 100 100" to="${(from||0)+(rev?-360:360)} 100 100" dur="${dur}s" repeatCount="indefinite"/>`;
  /* A «Magma vivo»: un anillo de lava de verdad: costra oscura con lava que corre por dentro en varias capas a distinto paso (así se
     ve que fluye), placas de costra que se van y vuelven, resplandor de calor afuera y brasas que suben; cada 4 s el anillo se
     enciende y una ola de luz le da la vuelta */
  function auraA(rg){const T=4;let em='';const RS=rg?ringsSVG(T):['',''];
    for(let i=0;i<9;i++){const a=(-150+i*15+(i%2)*6)*Math.PI/180,x=100+Math.cos(a)*112,y=100+Math.sin(a)*112,d=(i*.37)%1.6;
      em+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${1.4+(i%3)*.6}" fill="#ffd27a"><animateTransform attributeName="transform" type="translate" values="0 0;${(i%2?6:-6)} -46" dur="${1.6+(i%3)*.3}s" begin="-${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;.8;0" keyTimes="0;.15;.6;1" dur="${1.6+(i%3)*.3}s" begin="-${d}s" repeatCount="indefinite"/></circle>`}
    const back=`<defs><radialGradient id="l4a-h"><stop offset=".66" stop-color="#ff5a0a" stop-opacity="0"/><stop offset=".78" stop-color="#ff6a14" stop-opacity=".45"/><stop offset=".9" stop-color="#c2410c" stop-opacity=".16"/><stop offset="1" stop-color="#8a1a04" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="146" fill="url(#l4a-h)"><animate attributeName="opacity" values=".75;1;.75" dur="2.2s" repeatCount="indefinite"/></circle>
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
    return lay(back+RS[0],front+RS[1])}
  /* ================= BURBUJA ================= */
  css.textContent+=`.pl4-buA p{border:4px solid transparent!important;background:linear-gradient(180deg,#341006,#1a0603) padding-box,url(img/kaiju/lava_tex.webp) 0 0/120px border-box!important;color:#ffeccc!important;
      box-shadow:0 0 14px rgba(255,110,20,.5),inset 0 -8px 12px rgba(255,90,10,.18);animation:pl4Lv 6s linear infinite}.pl4-buA p b{color:#ffb347!important}
    @keyframes pl4Lv{to{background-position:0 0,120px 0}}`;
  /* A: el mensaje llega al rojo blanco y se enfría (escurre gotas y echa vapor); el borde es lava que corre */
  function buA(p){const F=fxLay('pl4'),E=kFx(F),r=fxRect(p);later(F,2000,()=>fxDone(F));
    kA(p,[{filter:'brightness(2.6) sepia(1) saturate(4) hue-rotate(-12deg)',transform:'scale(1.06)'},{filter:'brightness(1.5) sepia(.6) saturate(2.5) hue-rotate(-15deg)',transform:'scale(1)',offset:.35},{filter:'none',transform:'none'}],{duration:1100,fill:'none'});
    for(let k=0;k<6;k++)later(F,k*120+60,()=>drip(E,kR(r.left+10,r.right-10),r.bottom-2,kR(2.2,3.4)));for(let k=0;k<4;k++)later(F,300+k*140,()=>steam(E,kR(r.left,r.right),r.top+4,.6))}
  /* ================= ROBO GRANDE: «Letras fundidas» ================= */
  /* lo que pidió el dueño: que el rayo salga del logo (el animalito de su equipo en el marcador) y que las letras de las fichas
     robadas se fundan y queden como lava (como le gustaba antes), sin temblor y sin puntos que vuelan al marcador. En lugar de los
     puntos que vuelan (propuesta; si no le gusta se quita): «El marcador se forja»: el número de su marcador se funde y se vuelve a
     forjar ya con el total nuevo. */
  css.textContent+=`.pl4-lv{color:transparent!important;text-shadow:none!important;background:linear-gradient(100deg,#ff5a0a,#ffb020 16%,#fff3c0 26%,#ff9a1a 40%,#e8400a 54%,#ffcf50 68%,#fff0b0 76%,#ff6a10 90%,#ff5a0a) 0 0/300% 100%;
      -webkit-background-clip:text;background-clip:text;-webkit-text-stroke:1.5px #3a0c04;animation:pl4Lf 1.6s linear infinite}
    @keyframes pl4Lf{to{background-position:-300% 0}}
    .vit .vt-pt.pl4-lv{-webkit-text-stroke:2px #3a0c04}
    .pl4-cr{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;opacity:0;
      background:linear-gradient(rgba(22,6,3,.74),rgba(22,6,3,.74)),radial-gradient(120% 140% at 50% 120%,rgba(255,120,30,.5),rgba(255,80,10,0) 60%),url(img/kaiju/lava_tex.webp) 0 0/120px;box-shadow:inset 0 0 0 2px #ffb347,inset 0 0 18px 4px rgba(255,110,20,.55);animation:pl4Cr 7s linear infinite}
    @keyframes pl4Cr{to{background-position:0 0,0 0,120px 40px}}`;
  /* el filtro que escurre (como cera): mapa de desplazamiento con goteros de distinto largo (igual que el robo del juego) */
  let MID=0;
  function dripMap(w,h,k){const W=Math.max(8,Math.round(w)),ox=Math.round(W*.12),WT=W+2*ox,H=Math.max(8,Math.round(h*k)),c=document.createElement('canvas');c.width=WT;c.height=H;
    const x=c.getContext('2d'),im=x.createImageData(WT,H),D=im.data,ph=[kR(0,6),kR(0,6),kR(0,6)],sp=[],dl=new Float32Array(W);
    for(let i=0;i<Math.round(W/26)+2;i++)sp.push([kR(.03,.97)*W,kR(2,5)+W*.006,kR(.6,1)]);
    for(let i=0;i<W;i++){const u=i/W;let v=.2+.1*Math.sin(u*9+ph[0])+.07*Math.sin(u*23+ph[1]);sp.forEach(s=>{const d=(i-s[0])/s[1];v=Math.max(v,s[2]*Math.exp(-d*d))});dl[i]=kC(v,0,1)}
    for(let y=0;y<H;y++){const yy=(y/h-.12)/.88,s=yy<=0?0:yy>=1?1:sm(yy);
      for(let j=0;j<WT;j++){const i=j-ox,o=(y*WT+j)*4,in_=i>=0&&i<W;D[o]=in_?128+Math.round(10*Math.sin(i*.11+y*.17+ph[2])*s):128;D[o+1]=in_?Math.round(128-127*dl[i]*s):128;D[o+2]=128;D[o+3]=255}}
    x.putImageData(im,0,0);return{url:c.toDataURL(),sp,dl,ox,WT}}
  function melter(el,k){const w=el.offsetWidth,h=el.offsetHeight,M=dripMap(w,h,k),id='pl4m'+(++MID)+'x'+(Date.now()%1e5).toString(36),
      f=fxFilt(id,`<filter x="-12%" y="-40%" width="124%" height="${140+k*100}%" color-interpolation-filters="sRGB"><feImage href="${M.url}" xlink:href="${M.url}" x="${-M.ox}" y="0" width="${M.WT}" height="${h*k}" preserveAspectRatio="none" result="m"/>`+
        `<feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`),dp=f.querySelector('feDisplacementMap');
    let v=0;return{w,h,M,get v(){return v},set(x){v=x;dp.setAttribute('scale',(h*1.6*x).toFixed(1))},url:`url(#${id})`,kill(){f.remove()}}}
  /* gotas que se sueltan de los goteros de lo que se está fundiendo */
  const drips=(E,el,m,dt,k)=>{if(m.v<.25||dt<=0)return;const r=fxRect(el),kk=r.width/m.w;m.M.sp.forEach(s=>{if(Math.random()>dt*1.4*m.v*(k||1))return;const dr=m.h*1.6*m.v*.5*m.M.dl[Math.min(m.w-1,Math.max(0,s[0]|0))]*kk;
    E.p({x:r.left+s[0]*kk,y:r.top+r.height*.85+dr,vx:kR(-6,6),vy:kR(20,80),g:kR(700,1000),dr:.2,life:kR(500,800),s:kR(2.2,3.6),tr:.035,col:'#ff9a2a',spr:'spark'})})};
  /* una ficha: la punta del rayo la alcanza, su palabra se pone al rojo blanco, se funde y escurre, y se vuelve a juntar como letras
     de LAVA (lava que corre por dentro, costra oscura en la orilla y brillo); la ficha se vuelve roca de lava con su orilla al rojo.
     Devuelve con qué se enfría al final */
  function meltTile(E,F,t){const b=t.querySelector('b'),em=t.querySelector('em'),[tx,ty,tr]=ctr(b||t),cr=document.createElement('div');cr.className='pl4-cr';t.insertBefore(cr,t.firstChild);
    [...t.children].forEach(c=>{if(c!==cr){c.style.position='relative';c.style.zIndex='1'}});
    const m=melter(b,2.2),t0=kNow();kSnd('lava:explosion',0,.45);boom3s(E,tx,ty,tr.height*.9);
    for(let k=0;k<18;k++){const a=kR(-Math.PI,0),sp=kR(140,420);E.p({x:tx+kR(-.4,.4)*tr.width,y:ty,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1300,dr:.4,life:kR(420,760),s:kR(2,4),tr:.022,col:'#ffc266',spr:'spark'})}
    b.style.filter=`${m.url} drop-shadow(0 0 3px #fff) drop-shadow(0 0 10px #ffb347)`;b.style.color='#fff';b.style.textShadow='0 0 6px #fff,0 0 14px #ffd27a';
    kA(cr,[{opacity:0},{opacity:1}],{duration:700,fill:'forwards'});if(em)kA(em,[{filter:'none'},{filter:'brightness(1.3) drop-shadow(0 0 8px #ff8a1a)'}],{duration:500,fill:'forwards'});
    later(F,180,()=>{b.style.color='';b.style.textShadow='';b.classList.add('pl4-lv');b.style.filter=`${m.url} drop-shadow(0 0 2px #ffd27a) drop-shadow(0 0 8px #ff8a1a) drop-shadow(0 0 16px rgba(226,84,15,.8))`});
    let live=1;E.d((x,t,dt)=>{if(!live||!b.isConnected)return false;const a=t-t0;
      /* se funde (0.2–0.9 s), se vuelve a juntar como letras de lava (0.9–1.6 s) y se queda escurriendo poquito */
      m.set(a<200?0:a<900?ei((a-200)/700):a<1600?1-.8*sm((a-900)/700):.2+.04*Math.sin(a*.004));drips(E,b,m,dt);
      if(Math.random()<dt*2.2)steam(E,kR(tr.left,tr.right),tr.top,.55);return true});
    return()=>{live=0;kA(cr,[{opacity:1},{opacity:0}],{duration:900,fill:'forwards'});
      const t1=kNow(),v0=m.v;E.d((x,t)=>{const u=(t-t1)/700;if(u>=1){m.set(0);return false}m.set(v0*(1-sm(u)));return true});
      later(F,700,()=>{b.classList.remove('pl4-lv');b.style.filter='';m.kill();kA(b,[{color:'#ffd27a',textShadow:'0 0 10px #ff8a1a'},{color:'#fff',textShadow:'0 2px 0 rgba(0,0,0,.25)'}],{duration:700,fill:'none'});
        if(em)kA(em,[{filter:'brightness(1.3) drop-shadow(0 0 8px #ff8a1a)'},{filter:'none'}],{duration:600,fill:'forwards'})});
      for(let k=0;k<3;k++)later(F,k*160,()=>steam(E,kR(tr.left,tr.right),tr.top,.7));
      later(F,1000,()=>{cr.remove();[...t.children].forEach(c=>{c.style.position='';c.style.zIndex=''})})}}
  /* «El marcador se forja»: dos anillos suben al número de tu marcador, se pone al rojo blanco, se funde escurriendo, y cuando ya es
     un charco se vuelve a juntar con el TOTAL NUEVO, como número de lava; luego se enfría */
  function forge(E,F,pt,tm,fin){const[px,py,pr]=ctr(pt),RG=2,GP=240,DU=420,HT=GP*(RG-1)+DU;
    rings(E,{pt:()=>[px,py],n:RG,gap:GP,dur:DU,dy:pr.height*2.2,r0:pr.width*2.2,r1:pr.width*.75,tilt:.3,lw:.7,hit:()=>kA(pt,[{filter:'brightness(1.8) drop-shadow(0 0 14px #ffb347)'},{filter:'brightness(1.2)'}],{duration:260,fill:'none'})});
    later(F,HT,()=>{const m=melter(pt,2.2),t0=kNow();let sw=0;kSnd('lava:explosion',0,.6);E.flash(px,py,.6,700);
      pt.style.filter=`${m.url} drop-shadow(0 0 4px #fff) drop-shadow(0 0 16px #ffb347)`;pt.style.color='#fff';
      if(tm)kA(tm,[{boxShadow:'inset 0 0 0 3px var(--tc)'},{boxShadow:'inset 0 0 0 3px #ffb347,0 0 26px rgba(255,120,30,.75)',offset:.3},{boxShadow:'inset 0 0 0 3px #ff8a1a,0 0 14px rgba(255,110,20,.45)',offset:.8},{boxShadow:'inset 0 0 0 3px var(--tc)'}],{duration:2600,fill:'none'});
      later(F,150,()=>{pt.classList.add('pl4-lv');pt.style.color='';pt.style.filter=`${m.url} drop-shadow(0 0 8px #ff8a1a) drop-shadow(0 0 18px rgba(226,84,15,.85))`});
      E.d((x,t,dt)=>{const a=t-t0;if(!pt.isConnected)return false;
        if(a<650)m.set(ei(a/650));else if(a<1250){if(!sw){sw=1;pt.textContent=fin;boom3s(E,px,py+pr.height*.3,pr.height*.8);for(let k=0;k<22;k++){const an=kR(-Math.PI,0),sp=kR(140,380);E.p({x:px+kR(-.4,.4)*pr.width,y:py+pr.height*.3,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,g:1200,dr:.4,life:kR(400,700),s:kR(2,4),tr:.022,col:'#ffc266',spr:'spark'})}}
          m.set(1-sm((a-650)/600))}
        else if(a<2300){m.set(0);if(!pt.__c){pt.__c=1;kA(pt,[{transform:'scale(1.25)'},{transform:'none'}],{duration:420,fill:'none'})}}
        else{pt.classList.remove('pl4-lv');pt.style.filter='';delete pt.__c;m.kill();kA(pt,[{color:'#ffd27a',textShadow:'0 0 18px #ff8a1a'},{color:'#fff'}],{duration:800,fill:'none'});steam(E,px,py-pr.height*.4,.8);return false}
        drips(E,pt,m,dt,1.6);if(a>1200&&a<2300&&Math.random()<dt*3)steam(E,kR(pr.left,pr.right),pr.top,.6);return true})});
    return HT+2300}
  function stA(B){return new Promise(res=>{const F=fxLay('pl4'),E=kFx(F),W=E.W,H=E.H,T=B.tiles,tm=B.tm[1],lg=tm.querySelector('.tav')||tm,pt=B.pt[1],[lx,ly,lr]=ctr(lg),n=T.length;
    const C=T.map(t=>ctr(t.querySelector('b')||t)),fin=(+pt.textContent||0)+T.reduce((s,t)=>s+ptsOf(t),0),RG=1000,GR=220,SW=Math.max(1,n-1)*330,FD=700,FA=GR+SW+250;
    /* 1) la carga: tres anillos suben y se cierran sobre el logo de tu equipo */
    kSnd('lava:carga',0,1);
    rings(E,{pt:()=>[lx,ly],n:3,gap:280,dur:480,dy:H*.3,r0:Math.min(W-lx-8,lx-8,lr.width*3.4),r1:lr.width*.66,tilt:.3,lw:.8,
      hit:()=>kA(lg,[{filter:'brightness(2.4) drop-shadow(0 0 14px #ffb347)'},{filter:'brightness(1.4) drop-shadow(0 0 8px #ff8a1a)'}],{duration:260,fill:'forwards'})});
    later(F,RG-250,()=>{kSnd('lava:rugido',0,.8);charge(E,()=>[lx,ly],250,lr.width*.4)});
    /* 2) el rayo sale del logo y su punta recorre las fichas robadas */
    later(F,RG,()=>{kSnd('lava:aliento',0,1.1);
      beam4(E,{org:()=>[lx,ly],tip:(u,ms)=>{if(n<2)return[C[0][0],C[0][1]];const k=kC((ms-GR)/SW,0,1)*(n-1),i=Math.min(n-2,Math.floor(k)),f=k-i;return[C[i][0]+(C[i+1][0]-C[i][0])*f,C[i][1]+(C[i+1][1]-C[i][1])*f]},
        d:FA+FD,fadeAt:FA,fade:FD,A:H*.04,grow:GR})});
    /* 3) cada ficha: sus letras se funden y quedan de lava */
    const cool=[];T.forEach((t,i)=>{later(F,RG+GR+(n>1?SW*i/(n-1):0),()=>cool.push(meltTile(E,F,t)))});
    /* 4) el marcador se forja con el total nuevo */
    const tF=RG+FA+150;later(F,tF,()=>{const ms=forge(E,F,pt,tm,fin);
      later(F,ms-700,()=>{cool.forEach(f=>{try{f()}catch(e){}});kA(lg,[{filter:'brightness(1.4) drop-shadow(0 0 8px #ff8a1a)'},{filter:'none'}],{duration:800,fill:'forwards'})});
      later(F,ms+1000,()=>{fxDone(F);res()})})})}
  /* ===== escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  /* el rayo solo, para lucirlo: cruza el escenario y pega en el piso; luego se deshace en brasas y humo */
  const sRay=async(st,api)=>{const go=async()=>{const sc=await api.scene(`<div style="position:absolute;inset:0"></div>`,'vs-ray');await W8(300);const F=fxLay('pl4'),E=kFx(F),W=E.W,H=E.H;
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
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||6400)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Quién se robó todo?',0],[api.PL,'¡Ese robo quemó!',1],[api.PL,'Agárrense que viene la lava 🌋',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});
      if(me){await W8(340);f(d.querySelector('p'))}await W8(1900)}await W8(1000)};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent='40';return B};
  const sPw=run=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await run(B);await W8(800);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.08);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const mvDown=sc=>{const m=sc.querySelector('.vt-mvc');if(m)m.style.transform='translateY(110px)'};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');mvDown(sc);await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(700);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');mvDown(sc);await W8(400);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(400)}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.lava4={n:'Kaiju volcán · 4.ª ronda',e:'🌋',c:'#ff8a1a',c2:'#ffd27a',bg:'#120604',bg2:'#3a1206',
    steps:[S('★','El rayo','Aliento atómico (pulido)','La punta ya no es un rectángulo: se desvanece con lenguas de fuego; la orilla ondula; al apagarse se deshace en brasas y humo',sRay,.4),
      S('★','Letras','Forjadas por el rayo','Los anillos de la carga se cierran sobre la palabra; la punta del rayo recorre las letras y cada una se llena de lava',sWr(wrA),.45),
      S('★','Entrada','Nace del rayo (pulida)','Los anillos marcan tu lugar; el rayo cruza la sala, se recoge hasta tu fila y se deshace mientras tu fila aparece al rojo',sEnt(entA),.45),
      S('★','Aura','Magma vivo (la que escogiste)','Tal cual la escogiste',sAura(()=>auraA())),
      Object.assign(S('+','Aura','Magma vivo + anillos','Igual, y cada 4 s tres anillos de luz suben y se le juntan justo antes de que se encienda',sAura(()=>auraA(1))),{ms:9200}),
      S('★','Burbuja','Borde de lava (la que escogiste)','Tal cual la escogiste',sBu('pl4-buA',buA)),
      S('A','MVP','Rugido al cielo','Los tres anillos suben a tu tarjeta, ruges y el aliento sale de tu icono al cielo; se deshace en brasas y cae lluvia de lava',sMv(mvA),.45),
      S('B','MVP','Corona de magma','Sin rayo: los anillos se quedan girando a tu alrededor, se cierran sobre ti, ondas de lava por el piso y una corona de flamitas',sMv(mvB),.45),
      S('★','Robo grande','Letras fundidas','Anillos sobre el logo de tu equipo, el rayo sale de él y las letras de las fichas robadas se funden y quedan de lava; tu marcador se forja con el total nuevo',sPw(stA),.45)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Rayo nuevo en todo · sin temblores · sin puntos que vuelan</b>
      <ul class="vt-list" style="grid-template-columns:repeat(3,1fr);text-align:left;margin-top:30px"><li><small>Aura</small>★ Magma vivo<br>+ con anillos</li><li><small>MVP</small>A · Rugido al cielo<br>B · Corona de magma</li><li><small>Robo grande</small>Letras fundidas<br>+ «El marcador se forja»</li></ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🌋 Kaiju volcán · 4.ª ronda';c.querySelector('span').textContent='Escoge en el aura y el MVP; dime si el marcador que se forja se queda';c.hidden=false;await W8(5500)}};
})();
