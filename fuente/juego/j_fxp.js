/* ===================== PAQUETES DE EFECTOS POR SET (dic 2026) =====================
   Cada set de temporada define aquí, EN UN SOLO LUGAR, sus efectos: FXP[fx] (fx = el de su set en TPSETS, tienda.js) con
   - sus poderes, uno por momento (ver PWM en tienda.js y j_pow.js): st robo grande, mv MVP, cl ganar sin que les roben,
     pf tablero perfecto, rm remontada, br rompe ruletas, pn por una nariz. Cada uno recibe o = {p, t, lite, id, …} y regresa una promesa (cuando termina).
   - su entrada con marco temático (ent) para la entrada «ce_…» que diga ce (ENT.X en tienda.js; dura entMs).
   Todos usan el motor de j_fx.js. Un set nuevo (hielo, rayo…) solo agrega su objeto: FXP.hielo={ce:'ce_x',ent(…){…},st(o){…}}.
   Reglas del dueño: nada de modelos en pantalla (el kaiju solo en su icono); todo le pasa de verdad al tablero y a las
   tarjetas; teles viejas y modo ligero: versión simple. */

/* ===================== LAVA (set «Kaiju volcán», 1.er lugar de noviembre 2026): fuego y lava ===================== */
/* SIN SONIDOS (dic 2026, v99: el dueño quitó los sonidos de todos los sets: «no me gustaron»). Los kSnd('lava:…') de abajo
   se quedan, pero como ya no hay archivo en FXSND van callados. */
FXP.lava=(()=>{
  /* EL SET APROBADO (5.ª ronda, dic 2026: «excelente, ya quedó el kaiju»; la propuesta está en fuente/rediseno/vitrina/prop_lava5.js).
     Todo sale del mismo RAYO ATÓMICO DE LAVA (beam): las letras salen de él, la entrada nace de él y el robo grande es su barrido.
     Las chispas son gotitas de lava de caricatura (blob: bolitas con contorno, centro claro y brillito). Sin temblores ni puntos que
     vuelan al marcador (lo pidió el dueño). Teles viejas y modo ligero: versión sencilla de cada uno. */
  const GM=()=>[$('#game'),$('#bgstage')].filter(Boolean);
  const sm=u=>{u=kC(u,0,1);return u*u*(3-2*u)},eo=u=>1-Math.pow(1-kC(u,0,1),3),ei=u=>Math.pow(kC(u,0,1),2),ezio=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const CV=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){}},ms);

  /* ---------- texturas del rayo y de las gotitas (se hacen la primera vez que se usan, no al abrir la tele) ---------- */
  let TX=null;
  function tex(){if(TX)return TX;
    /* perfil de una capa a lo ancho del rayo (d = distancia al centro, de 0 a 1) */
    const prof=st=>CV(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);st.forEach(([d,c])=>{g.addColorStop(.5-d/2,c);g.addColorStop(.5+d/2,c)});x.fillStyle=g;x.fillRect(0,0,w,h)});
    const PA=prof([[0,'rgba(255,110,30,.42)'],[.3,'rgba(255,70,12,.22)'],[.65,'rgba(225,35,0,.07)'],[1,'rgba(200,20,0,0)']]);
    const PB=prof([[0,'rgba(255,138,40,1)'],[.35,'rgba(250,96,18,.92)'],[.64,'rgba(214,46,4,.58)'],[.86,'rgba(150,18,0,.18)'],[1,'rgba(120,8,0,0)']]);
    const PC=prof([[0,'rgba(255,255,250,1)'],[.25,'rgba(255,246,200,.92)'],[.55,'rgba(255,196,96,.42)'],[1,'rgba(255,150,40,0)']]);
    /* la lava que se enfría (rojo oscuro) mientras el rayo se apaga */
    const PBD=prof([[0,'rgba(255,92,22,.78)'],[.4,'rgba(204,42,6,.52)'],[.75,'rgba(122,14,0,.2)'],[1,'rgba(80,6,0,0)']]);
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
    /* copias que se pueden leer por pedazos (dos vueltas seguidas) y volteadas */
    const dbl=c=>CV(c.width*2,c.height,x=>{x.drawImage(c,0,0);x.drawImage(c,c.width,0)});
    const flipV=c=>CV(c.width,c.height,(x,w,h)=>{x.translate(0,h);x.scale(1,-1);x.drawImage(c,0,0)});
    /* la gotita de lava de caricatura: contorno rojo oscuro, centro claro y un brillito (como los animalitos) */
    const LVD=CV(64,64,(x,w)=>{const r=w/2;x.fillStyle='#7a1604';x.beginPath();x.arc(r,r,r-1,0,7);x.fill();
      const g=x.createRadialGradient(r*.82,r*.78,0,r,r,r-6);g.addColorStop(0,'#fffbe0');g.addColorStop(.32,'#ffd23f');g.addColorStop(.72,'#ff8a1a');g.addColorStop(1,'#e2480f');
      x.fillStyle=g;x.beginPath();x.arc(r,r,r-6.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(r*.7,r*.64,r*.2,r*.12,-.7,0,7);x.fill()});
    return TX={PA,PB,PC,PBD,TB2:dbl(TXB),TB2f:dbl(flipV(TXB)),TD2:dbl(TXD),TD2f:dbl(flipV(TXD)),LVD}}

  /* ---------- GOTITAS DE LAVA DE CARICATURA: se estiran con la velocidad, no dejan raya y se encogen al apagarse ----------
     Van en su propia lista por motor (dibujadas encima del rayo). Ojo: lo que se registra con E.d mientras se dibuja un cuadro se
     pierde (el motor rearma su lista con filter); por eso la lista se registra justo después del cuadro (ED). */
  const BLB=new WeakMap();
  const ED=(E,f)=>{Promise.resolve().then(()=>E.d(f))};
  function blob(E,q){let L=BLB.get(E);if(!L){L=[];BLB.set(E,L);const gi=kSpr('glow'),LVD=tex().LVD;let last=kNow();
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

  /* ---------- EL RAYO ATÓMICO DE LAVA (el aprobado): todo de luz, en rebanadas finas; la punta se adelgaza con lenguas de fuego y
     una bola de luz al frente; las orillas ondulan cada una a su paso y el centro serpentea; al apagarse no se encoge: pierde su
     centro blanco, se adelgaza, se rompe en manchas y se deshace en brasas y humo.
     o.org(ms) de dónde sale · o.tip(u,ms) a dónde llega · o.d cuánto dura · o.A medio grueso · o.grow cuánto tarda en llegar ·
     o.fade cuánto tarda en apagarse (al final; o.fadeAt para escoger cuándo empieza) · o.S0(ms,L) cambia dónde empieza (su cola) ·
     o.Ak(ms) multiplica lo grueso · o.al(ms) la opacidad · o.hit(x,y) cuando la punta llega · o.end() · o.flat sin la boca angosta ·
     o.noMouth/o.noSplash/o.noTip · o.splash cuánto salpica ---------- */
  function beam(E,o){const X=tex(),t0=kNow(),ph=kR(0,99),ph2=kR(0,99),gi=kSpr('glow'),ht=kSpr('hot'),D=o.d,GR=o.grow||220,FD=Math.min(o.fade||850,D*.7),FA=o.fadeAt!=null?o.fadeAt:D-FD,PU=[];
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
        const txr=(img,v,h,a0,op)=>{if(a0<=0)return;x.globalCompositeOperation=op;const ov=op!=='lighter'?st+.6:st;const tw=h*4,off=((ts*v)%tw+tw)%tw,sw=st/tw*512;
          for(const[s,w,a,yo,eT,eB] of SL){if(a<=.01||w<.3)continue;const u=((((s-off)%tw)+tw)%tw)/tw*512,hh=h*w/A/2;x.globalAlpha=Math.min(1,a*a0);x.drawImage(img,u,0,sw,128,s,yo-hh*(1+eT),ov,hh*(2+eT+eB))}};
        seg(X.PA,3.1,Math.pow(1-fo,1.2),0,2.2);seg(X.PB,1.25,1-.5*f1);if(fo>0)seg(X.PBD,1.45,.9*Math.sin(Math.PI*Math.min(1,fo*1.15)));
        txr(X.TD2,900,A*2.5,.8*(1-.5*f1),'source-over');txr(X.TD2f,1300,A*2.2,.5*(1-.5*f1),'source-over');txr(X.TB2,2300,A*2.3,.85*(1-f1),'lighter');txr(X.TB2f,1450,A*1.9,.55*(1-f1),'lighter');
        seg(X.PC,.4,Math.pow(1-fo,2.5));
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
        /* gotitas de lava de caricatura */
        if(al>.3)for(let n=Math.floor(dt*20*(1-f1)+Math.random());n>0;n--){const s=kR(S0,L),sd=Math.random()<.5?1:-1,w=W(s)*.85,sp=kR(60,200),q=wx(s,YO(s)+w*sd);if(AL(s)<.3)continue;
          blob(E,{x:q[0],y:q[1],vx:-uy*sd*sp+ux*kR(40,220),vy:ux*sd*sp+uy*kR(40,220)-kR(30,110),g:700,dr:.4,life:kR(560,950),s:kR(4.5,8)})}
        /* al apagarse: se deshace en manchas de luz, brasas y humo que suben (no se encoge) */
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
  function boom(E,px,py,sz,big){kSnd('lava:explosion',0,big?1.2:.8);E.flash(px,py,big?1.2:.8,big?1100:800);const t0=kNow(),gi=kSpr('glow');
    E.d((x,t)=>{const u=(t-t0)/(big?800:600);if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(1-u);let r=sz*(1+2.4*Math.sqrt(u));x.drawImage(gi,px-r,py-r,r*2,r*2);
      x.globalAlpha=(1-u)*.85;x.strokeStyle='#ffe2a8';x.lineWidth=Math.max(1,sz*.18*(1-u));r=sz*(.4+3.6*eo(u));x.beginPath();x.ellipse(px,py,r,r*.6,0,0,7);x.stroke();return true});
    for(let i=0;i<(big?26:16);i++){const a=kR(0,Math.PI*2),sp=kR(150,600)*(i%3?1:.6);blob(E,{x:px,y:py,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-kR(100,260),g:1100,dr:.4,life:kR(750,1250),s:kR(5.5,10)})}
    for(let i=0;i<(big?12:6);i++){const a=kR(0,Math.PI*2),d=sz*kR(.2,.9),r=sz*kR(.45,.75);E.p({x:px+Math.cos(a)*d,y:py+Math.sin(a)*d*.6,vx:Math.cos(a)*kR(30,90),vy:-kR(40,120),life:kR(1500,2400),s:r,s1:r*2.6,a:.55,fi:.1,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1.3})}}
  const booms=(E,px,py,sz)=>{const t0=kNow(),gi=kSpr('glow');ED(E,(x,t)=>{const u=(t-t0)/500;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(1-u);const r=sz*(1+2*Math.sqrt(u));x.drawImage(gi,px-r,py-r*1.4,r*2,r*2);return true})};
  /* la carga: luz que se junta en un punto, con gotitas de luz que llegan desde afuera */
  function charge(E,pt,ms,R0){const t0=kNow(),gi=kSpr('glow');E.d((x,t,dt)=>{const u=(t-t0)/ms;if(u>=1)return false;const q=pt(),r=R0*(.3+1.2*u*u)*(1+.1*Math.sin(t*.06));
      x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,.2+u);x.drawImage(gi,q[0]-r,q[1]-r,r*2,r*2);
      for(let n=Math.floor(dt*26*(.3+u)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),d=R0*kR(2.4,4.2);blob(E,{x:q[0]+Math.cos(a)*d,y:q[1]+Math.sin(a)*d,life:kR(320,480),s:kR(3,5),hm:()=>q})}
      return true})}
  /* gotas de lava que se escurren de una orilla, y vapor */
  const drip=(E,x,y,s)=>blob(E,{x,y,vx:kR(-8,8),vy:kR(10,60),g:kR(500,900),dr:.2,life:kR(650,1050),s:s||kR(4,6.5)});
  const steam=(E,x,y,k)=>{const r=kR(10,18)*(k||1);E.p({x,y,vx:kR(-14,14),vy:-kR(40,90),life:kR(1100,1700),s:r,s1:r*2.4,a:.35,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6),lit:.9})};
  const rrp=(x,X,Y,w,h,r)=>{r=Math.min(r,h/2,w/2);x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+w-r,Y);x.arcTo(X+w,Y,X+w,Y+r,r);x.lineTo(X+w,Y+h-r);x.arcTo(X+w,Y+h,X+w-r,Y+h,r);x.lineTo(X+r,Y+h);x.arcTo(X,Y+h,X,Y+h-r,r);x.lineTo(X,Y+r);x.arcTo(X,Y,X+r,Y,r);x.closePath()};

  /* ===== LETRAS «Salen del rayo» (WRIN.kaiju en logros.js las pide aquí; en el celular y en modo ligero van sencillas): la luz se
     junta donde va a entrar el rayo, el rayo baja de afuera de la pantalla y su punta barre la palabra de izquierda a derecha; cada
     letra va SALIENDO justo por donde pasa la punta (se destapa al rojo blanco) y se enfría escurriendo gotitas. ~2.4 s ===== */
  function wr(box,snd){if(!box)return 0;const C=[].slice.call(box.querySelectorAll('.l2-c')).filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());if(!C.length)return 0;
    if(box.__lvw)try{box.__lvw()}catch(e){}
    const Lt=C.map(c=>c.querySelector('i')),F=fxLay('pw-lava'),E=kFx(F),R=fxRect(box),W=E.W,H=E.H,n=C.length;
    const rc=Lt.map(l=>fxRect(l)),CH=600,GR=150,SW=Math.max(620,n*95),FD=700,END=CH+GR+SW+FD+900;
    /* cada letra regresa a su color de siempre al enfriarse */
    const cs=getComputedStyle(Lt[0]),C0=cs.color,TS0=cs.textShadow&&cs.textShadow!=='none'?cs.textShadow:'0 0 0 rgba(0,0,0,0)';
    const fin=()=>{Lt.forEach(l=>{l.style.clipPath=''});fxDone(F);if(box.__lvw===fin)delete box.__lvw};box.__lvw=fin;
    Lt.forEach(l=>{l.style.clipPath='inset(-50% 100% -50% -50%)'});setTimeout(fin,END);
    const cy=R.top+R.height/2,org=[R.left-W*.22,R.top-H*.85],x0=R.left-R.height*.5,x1=R.right+R.height*.35,ux=ms=>kC((ms-GR)/SW,0,1);
    /* por dónde entra el rayo a la pantalla: ahí se junta la luz antes */
    const k=(0-org[1])/(cy-org[1]),ep=[Math.max(8,org[0]+(x0-org[0])*k),8];
    kSnd('lava:carga',0,.7);charge(E,()=>ep,CH,R.height*.5);
    let tb=0;later(F,CH,()=>{tb=kNow();kSnd('lava:aliento',0,1);beam(E,{org:()=>org,tip:(u,ms)=>[x0+(x1-x0)*ux(ms),cy],d:GR+SW+FD,fade:FD,A:R.height*.36,grow:GR})});
    const heat=i=>{const c=C[i],l=Lt[i],r=fxRect(c),ccx=r.left+r.width/2;if(snd)try{snd()}catch(e){}
      kA(l,[{color:'#fff',textShadow:'0 0 4px #fff,0 0 12px #ffe2a0,0 0 24px #ff8a1a',transform:'translateX(-4px) scaleX(1.12)'},
        {color:'#fff1b0',textShadow:'0 0 3px #fff,0 0 10px #ffb347,0 0 22px #ff6a1a',transform:'translateX(0px) scaleX(1)',offset:.3},
        {color:'#ffb050',textShadow:'0 0 6px #ff8a1a,0 0 16px #e2540f,0 0 0 rgba(0,0,0,0)',transform:'translateX(0px) scaleX(1)',offset:.68},{color:C0,textShadow:TS0,transform:'translateX(0px) scaleX(1)'}],{duration:1500,fill:'none'});
      kA(c,[{boxShadow:'inset 0 0 0 2px #fff3c4,0 0 22px rgba(255,160,60,.9)',filter:'brightness(1.8)'},{boxShadow:'inset 0 0 0 1px rgba(255,120,40,.6),0 0 10px rgba(226,84,15,.5)',filter:'brightness(1.15)',offset:.4},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),0 0 0 rgba(0,0,0,0)',filter:'brightness(1)'}],{duration:1400,fill:'none'});
      for(let k=0;k<7;k++){const a=kR(-Math.PI*.95,-Math.PI*.05),sp=kR(90,260);blob(E,{x:ccx+kR(-.3,.3)*r.width,y:r.top+r.height*.6,vx:Math.cos(a)*sp+60,vy:Math.sin(a)*sp,g:1000,dr:.4,life:kR(520,820),s:kR(2.4,4)})}
      for(let k=0;k<3;k++)later(F,kR(150,700),()=>drip(E,ccx+kR(-.25,.25)*r.width,r.bottom-2));
      later(F,800,()=>steam(E,ccx,r.top,.7))};
    const on=Lt.map(()=>0);
    E.d(()=>{if(!tb)return true;const ms=kNow()-tb,tx=x0+(x1-x0)*ux(ms);let all=1;
      Lt.forEach((l,i)=>{const r=rc[i],rv=tx-r.left;if(rv<r.width)all=0;if(rv<=0)return;
        l.style.clipPath=rv>=r.width?'inset(-50% -50% -50% -50%)':`inset(-50% ${(r.width-rv).toFixed(1)}px -50% -50%)`;if(!on[i]){on[i]=1;heat(i)}});
      return !all});
    return END-600}

  /* ---------- la lava de la ficha fundida y las letras de lava (estilos que se ponen la primera vez) ---------- */
  let CSSD=0;
  function lcss(){if(CSSD)return;CSSD=1;
    /* espesa, con manchas suaves (claras y rojizas) que corren despacio, no vetas (parecían madera) */
    const blobT=(x,w,h,n,cols,r0,r1,a0,a1)=>{for(let i=0;i<n;i++){const cx=kR(0,w),cy=kR(0,h),r=kR(r0,r1),c=cols[i%cols.length],a=kR(a0,a1);
        for(const o of[-w,0,w]){const g=x.createRadialGradient(cx+o,cy,0,cx+o,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.55,`rgba(${c},${a*.6})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.beginPath();x.arc(cx+o,cy,r,0,7);x.fill()}}};
    const MOA=CV(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ff9a26');g.addColorStop(.55,'#ff7a14');g.addColorStop(1,'#e8520c');x.fillStyle=g;x.fillRect(0,0,w,h);
        blobT(x,w,h,26,['214,52,6','196,40,4'],16,40,.35,.6);blobT(x,w,h,34,['255,206,90','255,230,150'],12,34,.45,.75);blobT(x,w,h,12,['255,248,214'],6,14,.5,.8)}),
      MOB=CV(256,128,(x,w,h)=>{blobT(x,w,h,14,['255,244,200','255,214,110'],10,26,.25,.5)});
    const s=document.createElement('style');s.textContent=`.fx-lmo{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;opacity:0;z-index:0;
      background:url(${MOB.toDataURL()}) 0 0/200px 100%,url(${MOA.toDataURL('image/jpeg',.88)}) 0 0/240px 100%;box-shadow:inset 0 0 0 2px #fff0b0,inset 0 0 16px 4px rgba(255,236,170,.65);animation:fxLmo 3.2s linear infinite}
    @keyframes fxLmo{to{background-position:200px 0,-240px 0}}
    .fx-llv{color:transparent!important;text-shadow:none!important;background:linear-gradient(100deg,#ffb020,#fff3c0 14%,#ffd060 28%,#ff9a1a 42%,#fff0b0 56%,#ffc23a 70%,#ffe9a0 84%,#ffb020) 0 0/300% 100%;
      -webkit-background-clip:text;background-clip:text;-webkit-text-stroke:2px #4a0e02;animation:fxLlf 1.4s linear infinite}
    #board .fx-llv{-webkit-text-stroke-width:1.6px}
    @keyframes fxLlf{to{background-position:-300% 0}}
    .fx-lnv{color:transparent!important;text-shadow:none!important;background:linear-gradient(100deg,#ff5a0a,#ffb020 16%,#fff3c0 26%,#ff9a1a 40%,#e8400a 54%,#ffcf50 68%,#fff0b0 76%,#ff6a10 90%,#ff5a0a) 0 0/300% 100%;
      -webkit-background-clip:text;background-clip:text;-webkit-text-stroke:2px #3a0c04;animation:fxLlf 1.6s linear infinite}
    #board .tile.fx-lft .back .l2-flw .l2-c{background:none!important;box-shadow:none!important}
    #board .tile.fx-lft .back .l2-flw .l2-c::after{display:none}`;
    document.head.appendChild(s)}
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
  /* el filtro que escurre un elemento (la región mide lo mismo que su mapa: si no, sale una copia fantasma) */
  function melter(el,k,pre){const w=el.offsetWidth||1,h=el.offsetHeight||1,M=dripMap(w,h,k),id=(pre||'fxlm')+(++MID)+'x'+(Date.now()%1e5).toString(36),
      f=fxFilt(id,`<filter x="-12%" y="0%" width="124%" height="${k*100}%" color-interpolation-filters="sRGB"><feImage href="${M.url}" xlink:href="${M.url}" x="${-M.ox}" y="0" width="${M.WT}" height="${M.H}" preserveAspectRatio="none" result="m"/>`+
        `<feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`),dp=f.querySelector('feDisplacementMap');
    let v=0;return{w,h,M,f,id,dp,get v(){return v},set(x,mul){v=x;dp.setAttribute('scale',(h*(mul||1.6)*x).toFixed(1))},url:`url(#${id})`,kill(){f.remove()}}}
  const drips=(E,el,m,dt,k)=>{if(m.v<.25||dt<=0)return;const r=fxRect(el),kk=r.width/m.w;m.M.sp.forEach(s=>{if(Math.random()>dt*1.4*m.v*(k||1))return;const dr=m.h*1.6*m.v*.5*m.M.dl[Math.min(m.w-1,Math.max(0,s[0]|0))]*kk;
    drip(E,r.left+s[0]*kk,r.top+r.height*.85+dr)})};
  /* «El marcador se forja»: el número de su marcador se calienta, se funde escurriendo y, cuando ya es un charco, se vuelve a juntar
     con el TOTAL NUEVO como número de lava (swap pone el total: en la vitrina; en el juego lo pone la ficha de puntos que llega
     escondida justo a tiempo); luego se enfría */
  function forge(E,F,pt,tm,swap){const[px,py,pr]=ctr(pt);const m=melter(pt,2.2,'fxlf'),t0=kNow();let sw=0,pop=0,dead=0;kSnd('lava:explosion',0,.6);E.flash(px,py,.6,700);booms(E,px,py,pr.height*.9);
    const off=()=>{if(dead)return;dead=1;pt.classList.remove('fx-lnv');pt.style.filter='';pt.style.color='';m.kill()};const un=fxUndo(off);
    pt.style.filter=`${m.url} drop-shadow(0 0 4px #fff) drop-shadow(0 0 16px #ffb347)`;pt.style.color='#fff';
    if(tm)kA(tm,[{filter:'drop-shadow(0 0 0 rgba(255,120,30,0))'},{filter:'drop-shadow(0 0 16px rgba(255,120,30,.85))',offset:.3},{filter:'drop-shadow(0 0 8px rgba(255,110,20,.45))',offset:.8},{filter:'drop-shadow(0 0 0 rgba(255,120,30,0))'}],{duration:2600,fill:'none'});
    later(F,150,()=>{if(dead)return;pt.classList.add('fx-lnv');pt.style.color='';pt.style.filter=`${m.url} drop-shadow(0 0 8px #ff8a1a) drop-shadow(0 0 18px rgba(226,84,15,.85))`});
    E.d((x,t,dt)=>{const a=t-t0;if(!pt.isConnected||dead){un();return false}
      if(a<650)m.set(ei(a/650));else if(a<1250){if(!sw){sw=1;try{swap&&swap()}catch(e){}booms(E,px,py+pr.height*.3,pr.height*.8);for(let k=0;k<12;k++){const an=kR(-Math.PI,0),sp=kR(100,300);blob(E,{x:px+kR(-.4,.4)*pr.width,y:py+pr.height*.3,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,g:1100,dr:.4,life:kR(500,800),s:kR(2.4,4.2)})}}
        m.set(1-sm((a-650)/600))}
      else if(a<2300){m.set(0);if(!pop){pop=1;kA(pt,[{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:420,fill:'none'})}}
      else{un();kA(pt,[{color:'#ffd27a',textShadow:'0 0 18px #ff8a1a'},{color:'#ffffff',textShadow:'0 0 0 rgba(255,138,26,0)'}],{duration:800,fill:'none'});steam(E,px,py-pr.height*.4,.8);return false}
      drips(E,pt,m,dt,1.6);if(a>1200&&a<2300&&Math.random()<dt*3)steam(E,kR(pr.left,pr.right),pr.top,.6);return true});
    return 2300}

  /* ===== PODER «ROBO GRANDE»: «Fundición» (5.ª ronda, aprobada) =====
     la luz se junta en el logo de su equipo y sale EL MISMO RAYO aprobado, que pasa UNA SOLA VEZ: barre de arriba abajo por la orilla de
     las fichas más lejanas al logo y le pega a todas las que cruza su cuerpo. Donde toca, la ficha se pone al rojo blanco y por ahí
     empieza a volverse LAVA QUE CORRE, que se extiende a toda la ficha; la ficha entera (sus letras incluidas) se DERRITE muchísimo y
     cuelga como cera, le salen burbujas que revientan y gotea a un charco de lava debajo de su columna. Cuando el rayo se va, las letras
     quedan como LETRAS DE LAVA, el número de su marcador se funde y se vuelve a forjar con el total nuevo y al final todo se enfría con
     vapor (sin costra oscura). Sin temblores y sin puntos que vuelan (la ficha de los puntos viaja escondida y llega justo cuando el
     número se forja). ~8 s. Ligero: solo calor y un brillo. */
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,vit=!!o.vit,bd=o.bd||$('#board'),pt=o.sc||$('#ts'+t),tm=pt&&pt.closest&&pt.closest('.vt-tm')||$('#tm'+t),
      lg=o.el||(vit&&tm?tm.querySelector('.tav'):$('#av'+t))||tm;
    const tiles=(o.tiles?o.tiles.slice(0,8):typeof R!=='undefined'&&R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null):[]).filter(e=>e&&e.offsetWidth>0);
    let backed=0;const back=()=>{if(backed)return;backed=1;try{o.onBack&&o.onBack()}catch(e){}};
    if(o.lite||!bd||!pt||!lg||!tiles.length){const F=fxLay('pw-lava'),v=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 55%,rgba(255,150,60,.35),rgba(255,70,10,.2) 55%,rgba(120,20,0,.05))');
      kA(v,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1700});kSnd('lava:explosion',0,.8);if(!vit)fxHoldCinta(0,'fx-fire fx-lava');
      tiles.forEach(e=>kA(e,[{filter:'none'},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.25},{filter:'sepia(1) saturate(5) hue-rotate(-25deg) brightness(1.3)',offset:.6},{filter:'none'}],{duration:1700,fill:'none'}));
      setTimeout(back,900);setTimeout(()=>{fxDone(F);res()},1800);return}
    lcss();
    const F=fxLay('pw-lava'),E=kFx(F),gi=kSpr('glow'),LVD=tex().LVD,[lx,ly,lr]=ctr(lg);
    const T=tiles.slice().sort((a,b)=>fxRect(a).left-fxRect(b).left||fxRect(a).top-fxRect(b).top),n=T.length;
    const TR=T.map(e=>fxRect(e)),th=TR[0].height,t00=kNow();
    const CH=900,GR=240,FD=800;
    const XL=Math.min.apply(null,TR.map(r=>r.left)),XR=Math.max.apply(null,TR.map(r=>r.right)),YT=Math.min.apply(null,TR.map(r=>r.top)),YB=Math.max.apply(null,TR.map(r=>r.bottom));
    /* por dónde cruza el cuerpo del rayo cada ficha en este cuadro */
    const cross=(tip,r,hw)=>{let a=1e9,b=-1e9;for(let k=0;k<=56;k++){const f=.25+.75*k/56,px=lx+(tip[0]-lx)*f,py=ly+(tip[1]-ly)*f;
      if(px>=r.left-4&&px<=r.right+4&&py>=r.top-hw&&py<=r.bottom+hw){a=Math.min(a,px);b=Math.max(b,px)}}return a<=b?[kC(a,r.left,r.right),kC(b,r.left,r.right)]:null};
    /* el camino de la punta: UN solo barrido de arriba abajo por la orilla de las fichas más lejanas al logo. En la tele el logo queda
       arriba de la pregunta y el rayo que baja por esa orilla no alcanza la otra columna: entonces la punta sigue por abajo hacia el
       lado del logo (el mismo barrido, sin soltarse) hasta que el cuerpo del rayo haya cruzado todas las fichas */
    const nearL=Math.abs(XL-lx)<=Math.abs(XR-lx),far=nearL?XR-th*.3:XL+th*.3,P0=[far,YT+th*.1],P1=[far,YB+th*.4],PT=[P0,P1],got=TR.map(()=>0),
      hitAt=p=>TR.forEach((r,i)=>{if(!got[i]&&cross(p,r,th*.32))got[i]=1});
    for(let k=0;k<=40;k++)hitAt([far,P0[1]+(P1[1]-P0[1])*k/40]);
    if(got.some(v=>!v)){const end=nearL?XL:XR,stp=(end-far)/60;let x2=far,k=0;while(k<60&&got.some(v=>!v)){k++;x2=far+stp*k;hitAt([x2,P1[1]])}
      PT.push([far+stp*Math.min(60,k+3),P1[1]])}
    const SL=PT.slice(1).map((p,i)=>Math.hypot(p[0]-PT[i][0],p[1]-PT[i][1])),LT=SL.reduce((a,b)=>a+b,0)||1,
      SW0=Math.min(1900,650+n*170),SW=Math.round(Math.min(3400,SW0*(1+.6*(LT-SL[0])/Math.max(1,SL[0])))),BD=GR+SW+FD,RF=CH+GR+SW+1700,FO=RF+350,CL=FO+2100,END=CL+1600;
    const tipAt=ms=>{const u=ms<GR?0:kC((ms-GR)/SW,0,1);let d=(u*.45+sm(u)*.55)*LT;for(let i=0;i<SL.length;i++){if(d<=SL[i]||i===SL.length-1){const f=SL[i]?kC(d/SL[i],0,1):1;
      return[PT[i][0]+(PT[i+1][0]-PT[i][0])*f,PT[i][1]+(PT[i+1][1]-PT[i][1])*f]}d-=SL[i]}return PT[PT.length-1]};
    /* en el juego: la ficha de los puntos sale escondida y llega cuando el número se forja; el letrero sale cuando ya está el total */
    if(!vit){fxHoldFly(FO-150,ch=>{if(ch)ch.style.visibility='hidden'});fxHoldCinta(FO+800,'fx-fire fx-lava')}
    /* cada ficha: su capa de lava que corre (en su cara de atrás), su filtro que la escurre y su lugar en la columna */
    const Z=T.map((el,i)=>{const fc=vit?el:(el.querySelector('.face.back')||el),m=melter(el,2.4,'fxlt');
      const mo=document.createElement('div');mo.className='fx-lmo';fc.insertBefore(mo,fc.firstChild);
      const kids=[].slice.call(fc.children).filter(c=>c!==mo).map(c=>{const st=getComputedStyle(c).position==='static';if(st)c.style.position='relative';c.style.zIndex='1';return[c,st]});
      const tx=vit?[el.querySelector('b')].filter(Boolean):[].slice.call(el.querySelectorAll('.l2-flw .l2-c i'));
      el.style.transition='none';
      return{el,m,mo,kids,tx,em:vit?el.querySelector('em'):el.querySelector('.ap'),ii:vit?el.querySelector('i'):null,r:TR[i],hit:0,x0:1e9,x1:-1e9,mv:0,bub:[]}});
    /* la ficha de arriba gotea encima de la de abajo */
    Z.slice().sort((a,b)=>a.r.top-b.r.top).forEach((z,i)=>{z.el.style.zIndex=String(40-i)});
    /* un charco por columna, debajo de la ficha de más abajo */
    const COL=[];Z.forEach(z=>{const cx=z.r.left+z.r.width/2;let c=COL.filter(q=>Math.abs(q.cx-cx)<30)[0];if(!c){c={cx,Z:[],fill:0,bub:[],rip:[],drops:[]};COL.push(c)}c.Z.push(z);z.c=c});
    COL.forEach(c=>{const lo=c.Z.reduce((a,z)=>z.r.bottom>a.r.bottom?z:a);c.py=lo.r.bottom+th*.36;c.w=lo.r.width});
    const LA=[];let gone=0;
    const undo=()=>{if(gone)return;gone=1;LA.forEach(a=>{try{a&&a.cancel()}catch(e){}});
      Z.forEach(z=>{z.el.style.filter='';z.el.style.zIndex='';z.el.style.transition='';z.el.classList.remove('fx-lft');z.mo.remove();z.m.kill();z.kids.forEach(k=>{if(k[1])k[0].style.position='';k[0].style.zIndex=''});
        z.tx.forEach(b=>{b.classList.remove('fx-llv');b.style.color='';b.style.textShadow=''});if(z.em)z.em.style.filter='';if(z.ii)z.ii.style.background=''})};
    const un=fxUndo(undo);
    setTimeout(()=>{un();fxDone(F);back();res()},END);
    /* 1) la carga en el logo de su equipo */
    kSnd('lava:carga',0,1);charge(E,()=>[lx,ly],CH,lr.width*.45);
    LA.push(kA(lg,[{filter:'brightness(1) sepia(0) saturate(1) drop-shadow(0 0 0 rgba(255,138,26,0))'},{filter:'brightness(1.5) sepia(.6) saturate(2.2) drop-shadow(0 0 8px #ff8a1a)',offset:.7},{filter:'brightness(2.4) sepia(0) saturate(.4) drop-shadow(0 0 16px #ffd27a)'}],{duration:CH,fill:'forwards'}));
    later(F,CH-300,()=>kSnd('lava:rugido',0,.85));
    /* 2) el mismo rayo sale del logo y pasa una sola vez */
    let tb=0;later(F,CH,()=>{tb=kNow();kSnd('lava:aliento',0,1.2);beam(E,{org:()=>[lx,ly],tip:(u,ms)=>tipAt(ms),d:BD,fadeAt:GR+SW+60,fade:FD,A:th*.72,grow:GR,splash:55})});
    later(F,CH+BD,()=>{LA.forEach(a=>{try{a&&a.cancel()}catch(e){}});LA.push(kA(lg,[{filter:'brightness(2.4) sepia(0) saturate(.4) drop-shadow(0 0 16px #ffd27a)'},{filter:'brightness(1.3) sepia(0) saturate(1) drop-shadow(0 0 8px #ff8a1a)',offset:.4},{filter:'brightness(1) sepia(0) saturate(1) drop-shadow(0 0 0 rgba(255,138,26,0))'}],{duration:2600,fill:'none'}))});
    const touch=(z,tx)=>{z.hit=kNow();z.x0=z.x1=tx;kSnd('lava:explosion',0,.32);booms(E,tx,z.r.top+z.r.height/2,th*.9);
      z.el.style.filter=`${z.m.url} drop-shadow(0 0 6px rgba(255,210,120,.95)) drop-shadow(0 0 20px rgba(255,100,20,.85))`;if(!vit)z.el.classList.add('fx-lft');
      z.tx.forEach(b=>{b.style.color='#fff';b.style.textShadow='0 0 6px #fff,0 0 14px #ffd27a'});later(F,260,()=>z.tx.forEach(b=>{b.style.color='';b.style.textShadow='';b.classList.add('fx-llv')}));
      if(z.em)z.em.style.filter='brightness(1.3) sepia(.6) saturate(2.4) hue-rotate(-12deg) drop-shadow(0 0 8px #ff8a1a)';if(z.ii)z.ii.style.background='rgba(110,18,0,.55)'};
    /* 3) se juntan como letras de lava; 4) el marcador se forja; 5) todo se enfría */
    later(F,FO,()=>forge(E,F,pt,tm,vit?back:null));
    later(F,CL,()=>Z.forEach(z=>{z.tx.forEach(b=>{b.classList.remove('fx-llv');kA(b,[{color:'#ffd27a',textShadow:'0 0 12px #ff8a1a'},{color:'#ffffff',textShadow:'0 0 0 rgba(255,138,26,0)'}],{duration:1000,fill:'none'})});
      if(z.em){z.em.style.filter='';kA(z.em,[{filter:'brightness(1.3) sepia(.6) saturate(2.4) hue-rotate(-12deg)'},{filter:'brightness(1) sepia(0) saturate(1) hue-rotate(0deg)'}],{duration:900,fill:'none'})}if(z.ii)z.ii.style.background='';
      for(let k=0;k<4;k++)later(F,k*180,()=>steam(E,kR(z.r.left,z.r.right),z.r.top,.8))}));
    E.d((x,t,dt)=>{const A=t-t00;if(gone)return false;const ms=tb?t-tb:-1,tip=ms>=0?tipAt(ms):null,on=ms>=GR*.85&&ms<GR+SW+40,cl=sm(kC((A-CL)/1000,0,1)),rf=sm(kC((A-RF)/1000,0,1));
      Z.forEach((z,i)=>{const r=z.r;
        const cx_=on&&tip?cross(tip,r,th*.32):null;
        if(cx_){const mx=(cx_[0]+cx_[1])/2,my=r.top+r.height/2;if(!z.hit)touch(z,mx);z.x0=Math.min(z.x0,cx_[0]);z.x1=Math.max(z.x1,cx_[1]);
          /* por donde pasa el rayo: al rojo blanco, con llamitas que suben */
          const s=th*1.05,wd=Math.max(s*2,cx_[1]-cx_[0]+s);x.globalCompositeOperation='lighter';x.globalAlpha=.85;x.drawImage(gi,mx-wd/2,my-s*.65,wd,s*1.3);
          if(dt>0)for(let k=Math.floor(dt*44+Math.random());k>0;k--)E.p({x:kR(cx_[0],cx_[1])+kR(-th*.3,th*.3),y:r.top+kR(0,r.height*.4),vx:kR(-30,30),vy:-kR(80,200),g:-40,dr:.8,life:kR(300,560),s:kR(8,15),s1:kR(2,4),a:.8,spr:'hot'})}
        if(!z.hit)return;const a=t-z.hit;
        /* cuánto se derrite: muchísimo; luego se vuelve a juntar (como letras de lava) y al final se enfría */
        z.mv=ezio(kC(a/1000,0,1))*(1-.72*rf)*(1-cl)+.05*Math.sin(t*.004+i)*rf*(1-cl);z.m.dp.setAttribute('scale',(z.m.h*2*Math.max(0,z.mv)).toFixed(1));
        /* la lava se extiende desde donde pegó la punta */
        const k=(z.mo.offsetWidth||r.width)/r.width,sp=r.width*1.2*eo(kC(a/850,0,1)),L0=Math.max(0,z.x0-r.left-sp)*k,R0=Math.max(0,r.right-z.x1-sp)*k;
        z.mo.style.clipPath=`inset(-2px ${R0.toFixed(0)}px -2px ${L0.toFixed(0)}px round 12px)`;z.mo.style.opacity=(Math.min(1,a/160)*(1-cl)).toFixed(3);
        if(cl>=1&&z.el.style.filter){z.el.style.filter='';z.el.classList.remove('fx-lft');kA(z.el,[{boxShadow:'0 0 0 3px rgba(255,190,100,.9),0 0 30px 8px rgba(255,110,20,.7)'},{boxShadow:'0 0 0 0 rgba(255,190,100,0),0 0 0 0 rgba(255,110,20,0)'}],{duration:900,fill:'none'})}
        else if(cl>0&&cl<1)z.el.style.filter=`${z.m.url} drop-shadow(0 0 ${(6*(1-cl)).toFixed(1)}px rgba(255,210,120,.95)) drop-shadow(0 0 ${(20*(1-cl)).toFixed(1)}px rgba(255,100,20,.85))`;
        if(dt<=0)return;
        /* gotas que se sueltan de las puntas que cuelgan y caen al charco */
        if(z.mv>.3)z.m.M.sp.forEach(s=>{if(Math.random()>dt*1.7*z.mv)return;const kk=r.width/z.m.w,dr=z.m.h*2*z.mv*.5*z.m.M.dl[Math.min(z.m.w-1,Math.max(0,s[0]|0))]*kk;
          z.c.drops.push({x:r.left+s[0]*kk,y:r.bottom+dr-4,vy:kR(20,80),s:kR(3.2,5.2)})});
        /* burbujas que crecen y revientan sobre la ficha de lava */
        if(z.mv>.15&&cl<.5&&Math.random()<dt*5)z.bub.push({x:kR(r.left+12,r.right-12),y:kR(r.top+r.height*.3,r.bottom-6),r:kR(4,8),t,l:kR(420,800)});
        z.bub=z.bub.filter(b=>{const u=(t-b.t)/b.l;if(u>=1){pop(E,b.x,b.y,b.r);return false}bubble(x,b.x,b.y,b.r*Math.sqrt(u),.95);return true});
        if(z.mv>.2&&Math.random()<dt*2.5)steam(E,kR(r.left,r.right),r.top,.55)});
      /* EL CHARCO de cada columna (gotas que caen, burbujas y ondas); al final se enfría y se hunde con vapor */
      COL.forEach(c=>{const fe=Math.min(1,c.fill),cool=sm(kC((A-CL)/1100,0,1)),pa=1-sm(kC((A-CL-500)/900,0,1)),rx=c.w*.5*(.25+.8*fe),ry=Math.max(7,th*.22)*(.55+.55*fe)*(1-.35*cool);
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

  /* ===== PODER «MVP»: «Corona de magma» (la que escogió el dueño, sin rayo) =====
     la sala se oscurece alrededor de su tarjeta; tres anillos de lava suben desde abajo, la rodean girando (los pedazos de enfrente
     pasan por delante de su animalito y los de atrás por detrás) y se aceleran; luego se cierran sobre ella, estalla (destello, dos ondas
     de lava por el piso y gotitas de lava) y le queda una corona de flamitas que gira; su tarjeta se queda brillando. ~5 s.
     Ligero: solo su tarjeta se calienta y brilla, con un pulso naranja. */
  function mv(o){return new Promise(res=>{const lite=!!o.lite,pl=o.el,av=pl&&(pl.querySelector('.sh-av')||pl);if(!av){res();return}
    const W=innerWidth,H=innerHeight,[cx,cy,r]=ctr(av),glow=()=>{av.classList.add('fx-mvl')};
    if(lite){const F=fxLay('pw-lava fx-top');setTimeout(()=>{fxDone(F);res()},1800);kA(av,[{filter:'none'},{filter:'brightness(1.5) sepia(.6) saturate(2.2)',offset:.7},{filter:'brightness(2.4) sepia(.8) saturate(3)'}],{duration:700,fill:'none'});kSnd('lava:rugido',0,1);
      setTimeout(()=>{if(!F.isConnected)return;glow();kSnd('lava:explosion',0,.8);const q=r.width*1.6,f=kP(F,`left:${cx-q}px;top:${cy-q}px;width:${q*2}px;height:${q*2}px;border-radius:50%;background:radial-gradient(circle,rgba(255,224,138,.9),rgba(255,120,30,.55) 40%,rgba(255,80,0,0) 70%)`);
        kA(f,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.25)'}],{duration:900})},650);return}
    const F=fxLay('pw-lava fx-top'),END=5000;setTimeout(()=>{fxDone(F);res()},END);
    const dk=kP(F,`width:100%;height:100%;background:radial-gradient(circle at ${cx|0}px ${cy|0}px,rgba(8,2,1,0) ${r.width*.6|0}px,rgba(8,2,1,.7) ${r.width*2.4|0}px)`);kA(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.82},{opacity:0}],{duration:END});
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
    later(F,COL+CD,()=>{kSnd('lava:explosion',0,1.1);E2.flash(cx,cy,1,900);glow();
      kA(cp,[{filter:'brightness(3.2) saturate(0) drop-shadow(0 0 40px #fff0c0) drop-shadow(0 0 0 rgba(255,122,20,0))'},{filter:'brightness(1.5) saturate(.3) drop-shadow(0 0 16px #ffcf7a) drop-shadow(0 0 34px #ff7a14)',offset:.3},{filter:'brightness(1.1) saturate(1) drop-shadow(0 0 10px #ff8a1a) drop-shadow(0 0 0 rgba(255,122,20,0))'}],{duration:1500,fill:'forwards'});
      const fy=cy+r.height*.55,t0=kNow();
      for(let k=0;k<2;k++)E.d((x,t)=>{const u=(t-t0-k*180)/800;if(u<0)return true;if(u>=1)return false;const e=eo(u),rx=r.width*.5+(W*.7-r.width*.5)*e;x.globalCompositeOperation='lighter';
        ell(x,cx,fy,rx,rx*.14,0,Math.PI*2,(1-u)*(1-u),1.3-.6*e);return true});
      for(let k=0;k<40;k++){const a=-Math.PI/2+kR(-.9,.9),sp=kR(220,650);blob(E2,{x:cx+kR(-.2,.2)*r.width,y:cy-r.height*.3,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:1200,dr:.3,life:kR(900,1400),s:kR(2.6,5.2)})}
      const c0=kNow(),cyC=cy-r.height*.6,rxC=r.width*.3;E2.d((x,t,dt)=>{const u=(t-c0)/2000;if(u>=1)return false;const a=Math.min(1,u*5)*(1-sm(kC((u-.6)/.4,0,1)));x.globalCompositeOperation='lighter';
        for(let j=0;j<7;j++){const th=j/7*Math.PI*2+(t-c0)*.0012,px=cx+rxC*Math.cos(th),py=cyC+rxC*.18*Math.sin(th),h=r.height*(.16+.05*Math.sin(t*.02+j*1.7)),w=h*.42;
          x.globalAlpha=a*(Math.sin(th)>0?1:.55);x.drawImage(ht,px-w,py-h*1.5,w*2,h*2);x.globalAlpha=a*.7;x.drawImage(gi,px-w*.6,py-h*.6,w*1.2,w*1.2)}
        if(dt>0&&Math.random()<dt*10*a)E2.p({x:cx+kR(-rxC,rxC),y:cyC,vx:kR(-20,20),vy:-kR(50,120),life:kR(600,1000),s:kR(2.4,3.6),a:.9,spr:'glow'});return true})})})}

  /* ===== PODER «GANAR SIN QUE LES ROBEN»: lluvia de brasas, destello y temblor corto (se queda como estaba) ===== */
  function cl(o){return new Promise(res=>{const lite=!!o.lite,F=fxLay('pw-lava'),END=lite?1500:3000;setTimeout(()=>{fxDone(F);res()},END);
    const fl=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 35%,rgba(255,245,210,.85),rgba(255,160,60,.5) 35%,rgba(200,60,10,.15) 70%,rgba(120,20,0,0))');
    kA(fl,[{opacity:0},{opacity:1,offset:.08},{opacity:0,offset:.45},{opacity:0}],{duration:END});kSnd('lava:pisoton',0,lite?.8:1.1);
    if(lite)return;const E=kFx(F),W=E.W,H=E.H;kSnd('lava:explosion',80,.55);E.flash(W/2,H*.35,.9,800);kQuake([F].concat(GM()),10,520,1.1,0,GM());
    const t0=kNow();let k=0;E.d((x,t)=>{const a=t-t0;if(a>2100)return false;const want=Math.round(300*a/2100);
      for(;k<want;k++){const big=k%5===0;E.p({x:kR(-.05,1.05)*W,y:kR(-40,-5),vx:kR(-50,50),vy:kR(220,420),g:kR(80,160),dr:.2,life:kR(1700,2500),s:big?kR(7,12):kR(3,5.5),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:big?.06:.04,col:'#ff9a30',lit:big?.8:0})}
      return true})})}

  /* ===== ENTRADA LIGERA (teles y modo ligero; dic 2026: en la tele la de antes era solo un brillito en el renglón y no se veía) =====
     lo mismo que la grande pero solo con piezas que se mueven con transform y opacity (lo más barato para las teles viejas): la sala se
     oscurece, el rayo cruza la sala a la altura de tu fila (un golpe de luz donde pega), se recoge hacia tu lugar y detrás de él sale tu
     tarjeta con el borde al rojo vivo, que se enfría. Sin partículas ni filtros. Todo con el reloj de las entradas (ENT.reg / kTm). */
  function entLite(F,el,ms,o,lb,LI,reg){const Tm=kTm(F),R=fxRect(el),rm=o.room?fxRect(o.room):{left:0,top:0,width:innerWidth,height:innerHeight},
      cy=R.top+R.height/2,BH=Math.max(16,R.height*.7),x0=Math.min(0,rm.left)-20,L=Math.max(40,R.right+BH*.3-x0),M=v=>kC(v,0,1);
    /* tiempos (fracción de ms): carga → disparo → sostiene → se recoge sobre tu fila → se enfría */
    const T1=.12,T2=.24,T3=.5,T4=.68;
    try{o.reveal&&o.reveal()}catch(e){}
    const dk=kP(F,`left:${rm.left-40}px;top:${rm.top-40}px;width:${rm.width+80}px;height:${rm.height+80}px;background:rgba(14,4,2,.55)`);
    kA(dk,[{opacity:0},{opacity:1,offset:T1},{opacity:1,offset:T4},{opacity:0}],{duration:ms,easing:'linear'});
    /* la carga en la orilla izquierda */
    const cg=kP(F,`left:${x0-BH}px;top:${cy-BH*1.5}px;width:${BH*3}px;height:${BH*3}px;border-radius:50%;background:radial-gradient(circle,rgba(255,250,220,1),rgba(255,170,60,.8) 30%,rgba(255,80,10,.35) 55%,rgba(255,60,0,0) 70%)`);
    kA(cg,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1)',offset:T1},{opacity:.9,transform:'scale(.8)',offset:T2},{opacity:0,transform:'scale(.4)',offset:T3},{opacity:0,transform:'scale(.4)'}],{duration:ms,easing:'linear'});
    /* el rayo: una barra con el degradado de la lava (centro blanco, amarillo, naranja y orillas rojas) y su resplandor */
    const wrap=kP(F,`left:${x0}px;top:${cy-BH/2}px;width:${L}px;height:${BH}px;transform-origin:0 50%`),
      bm=kP(wrap,`left:0;top:0;width:100%;height:100%;border-radius:${BH/2}px;transform-origin:100% 50%;`+
        `background:linear-gradient(to bottom,rgba(150,20,0,0),#c2280a 12%,#ff6a14 28%,#ffc23a 40%,#fffbe6 50%,#ffc23a 60%,#ff6a14 72%,#c2280a 88%,rgba(150,20,0,0));`+
        `box-shadow:0 0 ${BH*.6}px ${BH*.25}px rgba(255,100,20,.55)`);
    kA(wrap,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(0)',opacity:1,offset:T1},{transform:'scaleX(1)',opacity:1,offset:T2},{transform:'scaleX(1)',opacity:1}],{duration:ms,easing:'linear'});
    /* sostiene (late un poco de grueso) y se recoge: la cola corre hacia tu fila y luego sobre ella */
    const kIn=R.width/L,KB=[{transform:'scaleX(1) scaleY(1)',opacity:1},{transform:'scaleX(1) scaleY(1)',offset:T2}];
    for(let i=1;i<=4;i++)KB.push({transform:`scaleX(1) scaleY(${i%2?1.18:.9})`,offset:T2+(T3-T2)*i/5});
    KB.push({transform:'scaleX(1) scaleY(1)',opacity:1,offset:T3},{transform:`scaleX(${kIn.toFixed(4)}) scaleY(.9)`,opacity:1,offset:T3+(T4-T3)*.45},
      {transform:'scaleX(.02) scaleY(.6)',opacity:1,offset:T4},{transform:'scaleX(0) scaleY(.4)',opacity:0,offset:M(T4+.04)},{transform:'scaleX(0) scaleY(.4)',opacity:0});
    kA(bm,KB,{duration:ms,easing:'ease-in-out'});
    /* el golpe de luz donde pega el rayo (la orilla derecha de tu fila) y el soplido al final */
    const hs=BH*3.2,hit=kP(F,`left:${R.right-hs/2}px;top:${cy-hs/2}px;width:${hs}px;height:${hs}px;border-radius:50%;background:radial-gradient(circle,rgba(255,252,230,1),rgba(255,190,80,.85) 25%,rgba(255,90,20,.4) 50%,rgba(255,60,0,0) 70%)`);
    kA(hit,[{opacity:0,transform:'scale(.2)'},{opacity:0,transform:'scale(.2)',offset:T2-.02},{opacity:1,transform:'scale(1.15)',offset:T2+.03},{opacity:.8,transform:'scale(.85)',offset:T3},
      {opacity:.9,transform:'scale(1)',offset:T4},{opacity:1,transform:'scale(1.4)',offset:M(T4+.05)},{opacity:0,transform:'scale(1.8)',offset:M(T4+.2)},{opacity:0}],{duration:ms,easing:'linear'});
    /* tu tarjeta: escondida hasta que la cola del rayo pasa sobre ella, sale encendida y se enfría */
    LI.push(reg(el.animate([{opacity:0},{opacity:0,offset:T3+(T4-T3)*.4},{opacity:1,offset:T4},{opacity:1}],{duration:ms,fill:'none',easing:'linear'})));
    /* el borde forjado al rojo vivo: anillo con resplandor (por fuera, en la capa) que se apaga con opacity */
    const rg=kP(F,`left:${R.left}px;top:${R.top}px;width:${R.width}px;height:${R.height}px;box-sizing:border-box;border-radius:${getComputedStyle(el).borderTopLeftRadius||'12px'};`+
      `border:${Math.max(3,Math.round(R.height*.07))}px solid #ffb43a;box-shadow:0 0 ${BH*.5}px ${BH*.15}px rgba(255,110,20,.85),inset 0 0 ${BH*.45}px rgba(255,120,30,.75)`);
    kA(rg,[{opacity:0},{opacity:0,offset:T3+(T4-T3)*.35},{opacity:1,offset:T4},{opacity:.85,offset:M(T4+.12)},{opacity:0}],{duration:ms,easing:'linear'});
    /* el calor de adentro (lo que ya tenía la de antes) mientras se enfría */
    reg(kA(lb,[{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),inset 0 0 0 0 rgba(0,0,0,0)'},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),inset 0 0 0 0 rgba(0,0,0,0)',offset:T4},
      {boxShadow:'inset 0 0 0 4px #d9480f,inset 0 0 14px 4px rgba(255,120,30,.75)',offset:M(T4+.06)},{boxShadow:'inset 0 0 0 0 rgba(0,0,0,0),inset 0 0 0 0 rgba(0,0,0,0)'}],{duration:ms,fill:'forwards'}));
    kSnd('lava:carga',0,.8);Tm(ms*T1,()=>kSnd('lava:aliento',0,1));Tm(ms*T4,()=>kSnd('lava:pisoton',0,.85))}

  /* ===== ENTRADA (ce_kaiju): «Nace del rayo» (5.ª ronda, aprobada) =====
     la sala se oscurece y la luz se carga en la orilla; el rayo cruza la sala a la altura de tu fila y luego se recoge: su cola corre
     hacia la punta hasta el inicio de tu fila y SIGUE sobre ella; por donde se va yendo deja el borde de tu tarjeta forjado al rojo vivo
     (arriba y abajo, con dos puntos de luz que lo van soldando y gotitas que caen) y detrás del rastro va saliendo tu tarjeta, al rojo
     blanco, que se enfría. Todo con el reloj de las entradas (se congela con «Atemporal»): las esperas con kTm, el dibujo con kNow y lo
     que se le pone a la fila (que no está dentro de la capa) con ENT.reg. A la fila solo se le ponen animaciones (no estilos: la sala
     los borra al redibujar) y la capa .fx-lvb (data-fxk: la sala no la toca) con el calor de adentro. Ligero: un brillo de lava por
     dentro del borde. */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),z=ms/4900;
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a};
    /* el reloj de la entrada (lo que pausa «Atemporal» y revisa tatm): el primer hijo de la capa */
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    let rad=12,bw=0;try{const cs=getComputedStyle(el);rad=parseFloat(cs.borderTopLeftRadius)||12;bw=parseFloat(cs.borderTopWidth)||0}catch(e){}
    /* la capa dentro de la fila (debajo de su contenido): el calor que le queda adentro */
    const lb=document.createElement('i');lb.className='fx-lvb';lb.setAttribute('data-fxk','');lb.setAttribute('aria-hidden','true');if(bw)lb.style.cssText=`left:${-bw}px;top:${-bw}px;right:${-bw}px;bottom:${-bw}px`;
    el.setAttribute('data-fxlv','');el.insertBefore(lb,el.firstChild);
    let done=false;const LI=[],clean=()=>{if(done)return;done=true;lb.remove();el.removeAttribute('data-fxlv');LI.forEach(a=>{try{a&&a.cancel()}catch(e){}})};
    const chk=setInterval(()=>{if(!F.isConnected||!el.isConnected){clean();clearInterval(chk)}},250);Tm(ms-20,()=>{clean();clearInterval(chk)});
    if(lite){entLite(F,el,ms,o,lb,LI,reg);return}
    const R=fxRect(el),rm=o.room?fxRect(o.room):{left:0,top:0,width:innerWidth,height:innerHeight},cy=R.top+R.height/2,ox=-60,
      CH=950*z,GR=230*z,HO=480*z,CO=300*z,FG=950*z,TAIL=170*z,TB=GR+HO,TF=TB+CO,TE=TF+FG,BD=TE+TAIL,
      A0=R.height*.62,A1=R.height*.5,sx=R.left-ox,ex=R.right+R.height*.05-ox,M=v=>kC(v/ms,0,1);
    /* la cola del rayo (desde su origen): se recoge hasta tu fila y luego la recorre */
    const S0=m=>m<TB?0:m<TF?sx*sm((m-TB)/CO):m<TE?sx+(ex-sx)*sm((m-TF)/FG):ex;
    const front=m=>Math.min(R.right,ox+S0(m)+A1*1.1);
    /* tu tarjeta sale detrás del rastro (animaciones, no estilos: la sala borra los estilos de la fila al redibujarla) */
    const w0=el.offsetWidth||R.width,k=R.width/w0,ins=v=>`inset(-40px ${v.toFixed(1)}px -40px -40px)`,K=[{opacity:0,clipPath:ins(w0+40)},{opacity:0,clipPath:ins(w0+40),offset:M(CH+TF)}];
    for(let j=0;j<=20;j++){const m=TF+FG*j/20,ri=Math.max(0,R.right-(front(m)-R.height*.35))/k;K.push({opacity:1,clipPath:ins(ri),offset:M(CH+m+(j?0:1))})}
    K.push({opacity:1,clipPath:ins(-40),offset:M(CH+TE+80*z)},{opacity:1,clipPath:ins(-40)});
    LI.push(reg(el.animate(K,{duration:ms,fill:'none',easing:'linear'})));
    LI.push(reg(el.animate([{filter:'brightness(3.2) sepia(0) saturate(0) hue-rotate(0deg)'},{filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-18deg)',offset:.35},
      {filter:'brightness(1.25) sepia(.55) saturate(2.2) hue-rotate(-15deg)',offset:.72},{filter:'brightness(1) sepia(0) saturate(1) hue-rotate(0deg)'}],{duration:FG+1400*z,delay:CH+TF,fill:'none',easing:'linear'})));
    /* el calor que le queda por dentro mientras se enfría */
    reg(kA(lb,[{boxShadow:'inset 0 0 0 0 rgba(255,110,30,0),inset 0 0 0 0 rgba(255,90,20,0)'},{boxShadow:'inset 0 0 0 0 rgba(255,110,30,0),inset 0 0 0 0 rgba(255,90,20,0)',offset:M(CH+TF)},
      {boxShadow:'inset 0 0 0 3px rgba(255,150,50,.95),inset 0 0 22px 4px rgba(255,90,20,.6)',offset:M(CH+TE)},{boxShadow:'inset 0 0 0 0 rgba(255,110,30,0),inset 0 0 0 0 rgba(255,90,20,0)',offset:M(CH+TE+1600*z)},
      {boxShadow:'inset 0 0 0 0 rgba(255,110,30,0),inset 0 0 0 0 rgba(255,90,20,0)'}],{duration:ms,fill:'forwards',easing:'linear'}));
    try{o.reveal&&o.reveal()}catch(e){}
    /* la sala se oscurece */
    const dk=kP(F,`left:${rm.left-60}px;top:${rm.top-60}px;width:${rm.width+120}px;height:${rm.height+120}px;background:radial-gradient(closest-side,rgba(10,3,2,.62),rgba(10,3,2,.5) 70%,rgba(10,3,2,0));`);
    kA(dk,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.62},{opacity:0}],{duration:ms});
    const E=kFx(F),gi=kSpr('glow');
    kSnd('lava:carga',0,1);charge(E,()=>[6,cy],CH,R.height*.8);
    let tb=0;
    Tm(CH,()=>{tb=kNow();kSnd('lava:aliento',0,1.1);
      beam(E,{org:()=>[ox,cy],tip:()=>[R.right+R.height*.05,cy],d:BD,fadeAt:TE-60*z,fade:TAIL+60*z,A:A0,grow:GR,flat:1,noSplash:1,noMouth:1,
        S0:m=>S0(m),Ak:m=>1-(1-A1/A0)*sm((m-TB)/CO),hit:(x,y)=>boom(E,x,y,R.height*.7,0)})});
    /* EL BORDE QUE SE FORJA: se dibuja hasta donde ya pasó la cola; cada pedazo empieza al rojo blanco y se va enfriando */
    const HC=[[0,[255,250,226]],[140*z,[255,214,110]],[380*z,[255,140,40]],[800*z,[226,70,14]],[1300*z,[170,36,8]]],
      hc=ag=>{if(ag<=0)return HC[0][1];for(let i=1;i<HC.length;i++)if(ag<HC[i][0]){const u=(ag-HC[i-1][0])/(HC[i][0]-HC[i-1][0]);return HC[i-1][1].map((v,j)=>v+(HC[i][1][j]-v)*u)}return HC[HC.length-1][1]},
      rgba=(c,a)=>`rgba(${c.map(Math.round).join(',')},${a})`,HI=[];
    E.d((x,t,dt)=>{if(done)return false;if(!tb)return true;const m=t-tb;if(m<TF)return true;const fx=m<TE?front(m):R.right+40;if(m<TE+80)HI.push([t,fx]);
      const pass=X=>{for(const h of HI)if(h[1]>=X)return h[0];return t},fa=1-sm(kC((m-TE-650*z)/(900*z),0,1));if(fa<=0)return false;
      x.save();x.beginPath();x.rect(R.left-40,R.top-40,fx-R.left+40,R.height+80);x.clip();
      const g=x.createLinearGradient(R.left-10,0,R.right+10,0),gf=x.createLinearGradient(R.left-10,0,R.right+10,0);
      for(let q=0;q<=16;q++){const X=R.left-10+(R.width+20)*q/16,ag=X<=fx?t-pass(X):0,c=hc(ag);g.addColorStop(q/16,rgba(c,1));gf.addColorStop(q/16,rgba(c,.5*Math.max(0,1-ag/(850*z))))}
      x.globalCompositeOperation='lighter';rrp(x,R.left,R.top,R.width,R.height,rad);
      x.globalAlpha=fa;x.fillStyle=gf;x.fill();
      x.globalAlpha=.3*fa;x.strokeStyle='#ff6a14';x.lineWidth=18;x.stroke();
      x.globalAlpha=.9*fa;x.strokeStyle=g;x.lineWidth=7;x.stroke();
      x.globalAlpha=fa;x.lineWidth=2.6;x.stroke();x.restore();
      /* los dos puntos que van soldando (arriba y abajo) y gotitas que caen del borde recién hecho */
      if(m<TE){const s=R.height*.5*(1+.12*Math.sin(t*.05));x.globalCompositeOperation='lighter';x.globalAlpha=.95;for(const Y of[R.top,R.bottom])x.drawImage(gi,fx-s,Y-s,s*2,s*2);
        if(dt>0){if(Math.random()<dt*20)blob(E,{x:fx+kR(-6,6),y:R.bottom,vx:kR(-40,40),vy:kR(0,60),g:900,dr:.2,life:kR(600,900),s:kR(2.6,4.2)});
          if(Math.random()<dt*14)blob(E,{x:fx,y:R.top,vx:kR(-60,60),vy:-kR(80,200),g:900,dr:.3,life:kR(500,800),s:kR(2,3.4)});
          if(Math.random()<dt*4)steam(E,fx-kR(10,40),R.top,.6)}}
      return true});
    /* el rayo se acaba al final de tu fila: un soplido de luz y la tarjeta escurre gotitas y echa vapor mientras se enfría */
    Tm(CH+TE,()=>{booms(E,R.right,cy,R.height*.7);E.flash(R.right,cy,.5,600);
      const t0=kNow(),DL=Math.min(1500,ms-CH-TE-100);E.d((x,t,dt)=>{const u=(t-t0)/DL;if(u>=1||done)return false;if(Math.random()<dt*24*(1-u))drip(E,kR(R.left+8,R.right-8),R.bottom-2);if(Math.random()<dt*8*(1-u))steam(E,kR(R.left,R.right),R.top+4,.8);return true})})}

  /* ===== BURBUJA «Borde de lava» (bu_kaiju): el borde es lava que corre (CSS en cmd.css: .bu-kaiju). Al mandar un mensaje (.tic) el
     globo se pone al rojo blanco y se enfría; en la tele y la vitrina además escurre gotitas y echa vapor (esto) ===== */
  function bu(p){if(!p||fxLite())return;const F=fxLay('pw-lava'),E=kFx(F),r=fxRect(p);setTimeout(()=>fxDone(F),1900);
    for(let i=0;i<6;i++)later(F,120+i*110,()=>drip(E,kR(r.left+12,r.right-12),r.bottom-2,kR(3,5)));
    for(let i=0;i<4;i++)later(F,400+i*160,()=>steam(E,kR(r.left+10,r.right-10),r.top+4,.55))}

  window.__lavaWr=wr;
  return{ce:'ce_kaiju',entMs:4900,entLms:3200,st,mv,cl,ent,wr,bu,buId:'bu_kaiju'}})();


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
/* ===================== SET «HOLOGRAMA» (premio del podio de diciembre 2026; aprobado con la 2.ª demo, dic 2026) =====================
   Una ciudad de noche donde todo es luz proyectada: drones, conos de luz, rejillas y anuncios flotantes, en azul eléctrico y
   amarillo neón. El holograma es una COPIA de la cosa de verdad (fxClone) teñida de azul con el filtro SVG #hlTint (respeta lo
   transparente), con rayas de escaneo, una banda de luz que pasa, brillo alrededor y una orilla roja y otra cian de 1.5 px. Detrás,
   el fondo se oscurece y se desenfoca (backdrop-filter) y lo de verdad que ya quedó va ENCIMA como copia a color (real). Encima,
   un lienzo con lo que es luz (lighter): drones, conos, la línea que imprime, polvito y los remates (destello, aros y chispas).
   El parpadeo de mala señal es una suma de ondas que se va calmando, con 2 a 4 caídas cortitas donde la imagen se corre de lado.
   Sonidos: sounds/holo_*.mp3 (CC0, ver sounds/LEEME_sonidos.txt). Ligero/tele vieja: versiones con puras piezas que se mueven con
   transform y opacity (entLite, wrL, stL, mvL), que se siguen viendo desde el sillón.
   Piezas: entrada «Proyección» (ent), letras «Impresión holográfica» (wr → window.__holoWr, WRIN.hologr en logros.js), robo grande
   «Copia pirata» (st), MVP «Espectacular» (mv) y la burbuja «Ventana flotante» al mandar (bu). */
FXP.holo=(()=>{
  const C='#2f8cff',CL='#9fd4ff',CW='#e6f6ff',Y='#ffe14d';
  /* sin sonidos (v99: el dueño quitó los de todos los sets): los SND('holo:…') de abajo van callados (no hay archivo en FXSND) */
  /* curvas */
  const E3o=u=>1-Math.pow(1-u,3),E3i=u=>u*u*u,E3io=u=>u<.5?4*u*u*u:1-Math.pow(2-2*u,3)/2,E5o=u=>1-Math.pow(1-u,5),CL01=u=>u<0?0:u>1?1:u;
  const CB={o:'cubic-bezier(.22,1,.36,1)',io:'cubic-bezier(.65,0,.35,1)',i:'cubic-bezier(.55,0,1,.45)',bk:'cubic-bezier(.34,1.56,.64,1)'};
  /* sonidos con el reloj del momento (en una entrada, el de ENT: «Atemporal» los congela) */
  const SNDF=Tm=>(n,ms,a)=>Tm(Math.max(0,ms||0),()=>kSnd('holo:'+n,0,a||1));
  /* ===== dibujitos de luz (azul, amarillo, blanco) ===== */
  const SPR={};
  const spr=n=>{if(SPR[n])return SPR[n];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    ({b:[[0,'#fff'],[.12,'rgba(214,238,255,.95)'],[.32,'rgba(120,190,255,.55)'],[.62,'rgba(47,140,255,.16)'],[1,'rgba(30,100,255,0)']],
      y:[[0,'#fffef2'],[.12,'rgba(255,244,180,.95)'],[.32,'rgba(255,225,77,.55)'],[.62,'rgba(255,190,40,.14)'],[1,'rgba(255,170,0,0)']],
      w:[[0,'rgba(255,255,255,1)'],[.25,'rgba(230,246,255,.55)'],[1,'rgba(200,230,255,0)']]})[n].forEach(s=>g.addColorStop(s[0],s[1]));
    x.fillStyle=g;x.fillRect(0,0,64,64);return SPR[n]=c};
  const COL={b:[47,140,255],y:[255,225,77],w:[230,246,255],l:[159,212,255]};
  const rgba=(c,a)=>`rgba(${COL[c].join(',')},${a})`;
  const rrp=(x,l,t,w,h,r)=>{r=Math.max(0,Math.min(r,w/2,h/2));x.beginPath();x.moveTo(l+r,t);x.arcTo(l+w,t,l+w,t+h,r);x.arcTo(l+w,t+h,l,t+h,r);x.arcTo(l,t+h,l,t,r);x.arcTo(l,t,l+w,t,r);x.closePath()};
  /* trazo de luz con brillo suave alrededor: 3 capas anchas y tenues + el centro casi blanco */
  const glow=(x,draw,w,a,c)=>{x.globalCompositeOperation='lighter';x.lineCap='round';x.lineJoin='round';
    [[w*7,.06],[w*3.4,.16],[w*1.7,.42]].forEach(([lw,al])=>{x.globalAlpha=a*al;x.strokeStyle=rgba(c||'b',1);x.lineWidth=lw;draw();x.stroke()});
    x.globalAlpha=a;x.strokeStyle=c==='y'?'#fff8d6':'#eef8ff';x.lineWidth=Math.max(1,w*.55);draw();x.stroke()};
  const sprAt=(x,n,px,py,s,a)=>{if(a<=.004)return;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.drawImage(spr(n),px-s,py-s,s*2,s*2)};
  const star=(x,px,py,s,a,c)=>{if(a<=.004)return;sprAt(x,c,px,py,s*1.6,a*.8);x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.strokeStyle=c==='y'?'#fff6c8':'#e8f6ff';x.lineCap='round';
    x.lineWidth=Math.max(.8,s*.22);x.beginPath();x.moveTo(px-s*3,py);x.lineTo(px+s*3,py);x.moveTo(px,py-s*3);x.lineTo(px,py+s*3);x.stroke()};
  /* ===== el lienzo de luz: kFx + partículas propias en azul y amarillo =====
     E.q(p): partícula {x,y,vx,vy,g,dr,life,s→s1,a,c:'b'|'y'|'w',tw (titila),st (estrellita),sq (cuadrito de luz),fi (aparece)}; E.at(f(x,t,dt)): t desde ahora */
  function eng(F){const E=kFx(F),P=[];
    E.q=q=>{if(P.length<900)P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,dr:0,age:0,life:800,s:2,s1:null,a:1,c:'b',tw:0,st:0,fi:.12,ph:kR(0,6)},q))};
    E.at=f=>{const t0=kNow();E.d((x,t,dt)=>f(x,t-t0,dt))};
    E.d((x,t,dt)=>{let j=0;for(let i=0;i<P.length;i++){const p=P[i];p.age+=dt*1000;if(p.age>=p.life)continue;P[j++]=p;const u=p.age/p.life;
      p.vy+=p.g*dt;if(p.dr){const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy*=k}p.x+=p.vx*dt;p.y+=p.vy*dt;
      const s=p.s1==null?p.s:p.s+(p.s1-p.s)*u;let a=p.hd?p.a*Math.min(1,(1-u)/.18):p.a*Math.pow(1-u,1.3);if(u<p.fi)a*=u/p.fi;if(p.tw)a*=.5+.5*Math.sin(p.age*p.tw+p.ph);
      if(p.st)star(x,p.x,p.y,s,a,p.c);else if(p.sq){x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.fillStyle=p.c==='y'?'#ffe680':'#8fd0ff';x.fillRect(p.x-s,p.y-s,s*2,s*2);if(s>1.4)sprAt(x,p.c,p.x,p.y,s*2.2,a*.35)}else sprAt(x,p.c,p.x,p.y,s*2.6,a)}P.length=j;return true});
    return E}
  const burst=(E,cx,cy,n,o)=>{o=o||{};for(let i=0;i<n;i++){const an=kR(0,6.283),v=kR(o.v0||90,o.v1||280),c=Math.random()<(o.yy==null?.45:o.yy)?'y':'b';
    E.q({x:cx+Math.cos(an)*(o.rx||0)*kR(.6,1),y:cy+Math.sin(an)*(o.ry||0)*kR(.6,1),vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8,dr:kR(2.2,3.4),life:kR(500,1100),s:kR(1.1,2.4),c,st:i%4===0?1:0,tw:i%3?.03:0})}};
  const motes=(E,r,n,ms)=>{for(let i=0;i<n;i++)E.q({x:kR(r.left,r.right),y:kR(r.top,r.bottom),vx:kR(-6,6),vy:kR(-16,-4),life:kR(ms*.5,ms),s:kR(.5,1.1),a:kR(.25,.6),c:Math.random()<.15?'y':'b',tw:kR(.004,.012),fi:.3})};
  /* ===== fondo oscuro y desenfocado (solo el área de la escena) ===== */
  const dim=(F,r,o)=>{const bf=`blur(${o.bl||2.5}px) brightness(.52) saturate(.7)`;
    const e=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${o.rad||18}px;backdrop-filter:${bf};-webkit-backdrop-filter:${bf};background:radial-gradient(ellipse at 50% 35%,rgba(20,70,170,.16),rgba(0,6,26,.42) 80%)`);
    kA(e,[{opacity:0},{opacity:1,offset:o.i},{opacity:1,offset:o.o},{opacity:0}],{duration:o.ms,easing:CB.io,fill:'both'});return e};
  /* ===== el holograma: copia teñida de azul, con rayas, banda de luz, brillo alrededor y orillas de color ===== */
  const tint=()=>{if(document.getElementById('hlTint'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0';
    s.innerHTML='<filter id="hlTint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".202 .679 .069 0 -.15  .191 .644 .065 0 .05  .149 .501 .051 0 .4  0 0 0 1 0"/></filter>';document.body.appendChild(s);const st=document.createElement('style');st.textContent='.hl-frz,.hl-frz *,.hl-frz *::before,.hl-frz *::after{animation:none!important;transition:none!important}';document.head.appendChild(st)};
  function holo(F,el,o){tint();o=o||{};const r=o.r||fxRect(el),cs=getComputedStyle(el),k=r.width/(el.offsetWidth||r.width||1),rad=o.rad!=null?o.rad:(parseFloat(cs.borderTopLeftRadius)||0)*k;
    /* (dic 2026, para que no se trabe en la tele) el brillo (4 sombras de luz) va en una capa QUIETA (g): se dibuja una sola vez y luego
       solo se mueve; antes iba sobre todo el holograma y, como las rayitas se mueven debajo, se volvía a calcular en cada cuadro.
       Por lo mismo, la copia va congelada (sin sus animaciones). */
    const w=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;isolation:isolate;opacity:0;will-change:opacity,transform;transform-origin:50% 50%`);
    if(o.before)F.insertBefore(w,o.before);
    const inn=kP(w,'left:0;top:0;width:100%;height:100%'),g=kP(inn,`left:0;top:0;width:100%;height:100%;
      filter:drop-shadow(1.5px 0 0 rgba(255,80,150,.32)) drop-shadow(-1.5px 0 0 rgba(80,235,255,.42)) drop-shadow(0 0 3px rgba(140,200,255,.85)) drop-shadow(0 0 12px rgba(47,140,255,.5))`);
    if(!o.nobg)kP(g,`left:0;top:0;width:100%;height:100%;border-radius:${rad}px;background:linear-gradient(180deg,rgba(90,170,255,.12),rgba(47,140,255,.04))`);
    const c=o.cl?o.cl.cloneNode(true):fxClone(el,r,1);c.style.left='0';c.style.top='0';c.style.filter='url(#hlTint)';c.classList.add('hl-frz');g.appendChild(c);
    try{(c.tagName==='svg'?[c]:[]).concat([].slice.call(c.querySelectorAll('svg'))).forEach(v=>{try{v.pauseAnimations()}catch(e){}})}catch(e){}
    const sl=kP(inn,`left:0;top:0;width:100%;height:100%;border-radius:${rad}px;overflow:hidden`);
    const ln=kP(sl,`left:0;top:-8px;width:100%;height:calc(100% + 16px);background:repeating-linear-gradient(0deg,rgba(170,220,255,.2) 0 1px,transparent 1px 4px)`);
    kA(ln,[{transform:'translateY(0)'},{transform:'translateY(4px)'}],{duration:260,iterations:Infinity,easing:'linear'});
    const bh=Math.max(14,r.height*.35),bd=kP(sl,`left:0;top:0;width:100%;height:${bh}px;background:linear-gradient(180deg,transparent,rgba(200,235,255,.34),transparent)`);
    kA(bd,[{transform:`translateY(${-bh}px)`},{transform:`translateY(${r.height}px)`}],{duration:o.band||1300,iterations:Infinity,easing:CB.io});
    return{w,inn,r,rad}}
  /* parpadeo de mala señal natural: un temblor suave de la luz que se va calmando y unas caídas cortitas con un brinquito de lado */
  const flick=(H,ms,o)=>{o=o||{};const n=Math.max(8,Math.round(ms/28)),ph=[kR(0,9),kR(0,9),kR(0,9)],K=[],J=[],a0=o.a0==null?.42:o.a0,dips=o.dips||[];
    for(let i=0;i<=n;i++){const u=i/n,t=u*ms,amp=a0*Math.pow(1-u,1.6);
      const z=.55*Math.sin(t*.019+ph[0])+.3*Math.sin(t*.051+ph[1])+.15*Math.sin(t*.13+ph[2]);
      let op=(o.base||.92)*(1-amp*(.5+.5*z)),jx=0;for(const d of dips)if(Math.abs(t-d)<24){op*=.38;jx=(i%2?1:-1)*kR(1.8,3.2)}
      if(i===n)op=o.base||.92;K.push({opacity:+op.toFixed(3),offset:u});J.push({transform:`translateX(${jx.toFixed(1)}px)`,offset:u})}
    kA(H.w,K,{duration:ms,delay:o.d||0,easing:'linear',fill:'both'});kA(H.inn,J,{duration:ms,delay:o.d||0,easing:'steps(1,end)',fill:'none'})};
  /* la cosa de verdad, a color, ENCIMA del fondo oscuro (lo de verdad queda debajo hasta que el fondo se va) */
  const real=(F,el,before,par,ox,oy)=>{const r=fxRect(el),w=kP(par||F,`left:${r.left-(ox||0)}px;top:${r.top-(oy||0)}px;width:${r.width}px;height:${r.height}px;transform-origin:50% 50%`),c=fxClone(el,r,1);
    c.style.left='0';c.style.top='0';w.appendChild(c);if(before&&!par)F.insertBefore(w,before);return w};
  const pop=(el,k,ms)=>{kA(el,[{transform:'scale(1)',filter:'brightness(1)'},{transform:`scale(${k})`,filter:'brightness(1.9) saturate(1.2)',offset:.22},{transform:'scale(1)',filter:'brightness(1)'}],{duration:ms||560,easing:CB.o,fill:'none'})};
  /* remate de luz sobre un rectángulo: destello, aro amarillo y aro azul que se abren, raya de luz de lado a lado y chispas */
  function rem(E,r,o){o=o||{};const cx=r.left+r.width/2,cy=r.top+r.height/2,big=Math.max(r.width,r.height),rad=o.rad||10,sz=o.big||1;
    E.at((x,t)=>{if(t>1100)return false;const u1=CL01(t/520),u2=CL01((t-70)/760),u3=CL01(t/420);
      sprAt(x,'w',cx,cy,big*(.26+.2*E5o(u1))*sz,(1-E3o(u1))*.72);sprAt(x,'b',cx,cy,big*(.5+.35*E5o(u1))*sz,(1-u1)*.5);
      if(t<220&&!o.nofill){x.globalCompositeOperation='lighter';x.globalAlpha=.42*(1-t/220);x.fillStyle='#eaf6ff';rrp(x,r.left,r.top,r.width,r.height,rad);x.fill()}
      if(u1<1){const d=(o.ring||34)*E5o(u1);glow(x,()=>rrp(x,r.left-d,r.top-d,r.width+d*2,r.height+d*2,rad+d),2.2*(1-u1)+.6,(1-u1)*.95,'y')}
      if(t>70&&u2<1){const d=(o.ring2||64)*E5o(u2);glow(x,()=>rrp(x,r.left-d,r.top-d,r.width+d*2,r.height+d*2,rad+d),1.6*(1-u2)+.4,(1-u2)*.7,'b')}
      if(u3<1){const L=r.width*(.6+1.1*E5o(u3))/2,a=(1-u3)*.9;glow(x,()=>{x.beginPath();x.moveTo(cx-L,cy);x.lineTo(cx+L,cy)},1.6,a,'b');sprAt(x,'w',cx,cy,big*.25,a*.7)}
      return true});
    burst(E,cx,cy,o.n||26,{rx:r.width/2,ry:r.height/2,v0:60,v1:260})}
  /* ===== un dron: cuerpo oscuro con orilla de luz, aspas que giran, foquito amarillo y su lente azul ===== */
  const drawDrone=(x,px,py,t,lens,blink,sc)=>{x.save();x.translate(px,py);x.scale(sc||1.3,sc||1.3);sprAt(x,'b',0,0,30,.45+.15*Math.sin(t*.006));
    x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#08142c';x.beginPath();x.ellipse(0,0,13,5.5,0,0,6.283);x.fill();
    glow(x,()=>{x.beginPath();x.ellipse(0,0,13,5.5,0,0,6.283)},1.2,.9,'b');
    const sp=Math.abs(Math.sin(t*.09));glow(x,()=>{x.beginPath();x.ellipse(-9,-6,7*sp+1,1.6,0,0,6.283);x.moveTo(9+7*sp+1,-6);x.ellipse(9,-6,7*sp+1,1.6,0,0,6.283)},.8,.55,'l');
    sprAt(x,'y',0,-.5,9+blink*8,.95);x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle='#fffbe6';x.beginPath();x.arc(0,-.5,1.8,0,6.283);x.fill();
    if(lens>0){sprAt(x,'b',0,6,8+10*lens,lens);sprAt(x,'w',0,6,3+3*lens,lens)}x.restore()};
  /* camino de un dron: puntos {t,x,y,(cx,cy curva),e}; arranca y frena suave; flota tantito */
  const path=(W,ph)=>t=>{if(t<=W[0].t)return[W[0].x,W[0].y];for(let i=1;i<W.length;i++){const a=W[i-1],b=W[i];if(t<=b.t){const u=(b.e||E3io)((t-a.t)/(b.t-a.t||1));
      let px,py;if(b.cx!=null){const v=1-u;px=v*v*a.x+2*v*u*b.cx+u*u*b.x;py=v*v*a.y+2*v*u*b.cy+u*u*b.y}else{px=a.x+(b.x-a.x)*u;py=a.y+(b.y-a.y)*u}
      return[px,py+2.5*Math.sin(t*.0042+ph)]}}const z=W[W.length-1];return[z.x,z.y+2.5*Math.sin(t*.0042+ph)]};
  /* cono de luz de un lente (px,py) a un tramo [l0,l1] a la altura by */
  const cone=(x,px,py,l0,l1,by,a)=>{const g=x.createLinearGradient(0,py,0,by);g.addColorStop(0,`rgba(190,228,255,${.34*a})`);g.addColorStop(.6,`rgba(90,165,255,${.1*a})`);g.addColorStop(1,`rgba(47,140,255,${.02*a})`);
    x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(px-2,py+6);x.lineTo(px+2,py+6);x.lineTo(l1,by);x.lineTo(l0,by);x.closePath();x.fill();
    glow(x,()=>{x.beginPath();x.moveTo(px,py+6);x.lineTo(l0,by);x.moveTo(px,py+6);x.lineTo(l1,by)},.7,.22*a,'b')};
  const grid=(x,r,rad,a,st)=>{if(a<=0)return;x.save();rrp(x,r.left,r.top,r.width,r.height,rad);x.clip();x.globalCompositeOperation='lighter';x.globalAlpha=a;x.strokeStyle=CL;x.lineWidth=1;x.beginPath();
    for(let gx=r.left+st;gx<r.right;gx+=st){x.moveTo(gx,r.top);x.lineTo(gx,r.bottom)}for(let gy=r.top+st*.75;gy<r.bottom;gy+=st){x.moveTo(r.left,gy);x.lineTo(r.right,gy)}x.stroke();x.restore()};
  /* barrido amarillo inclinado, recortado a una forma */
  const sweep=(x,clip,bx,T,B,a,w)=>{w=w||60;x.save();clip();x.clip();const g=x.createLinearGradient(bx-w,0,bx+w,0);g.addColorStop(0,'rgba(255,225,77,0)');g.addColorStop(.5,`rgba(255,240,170,${.75*a})`);g.addColorStop(1,'rgba(255,225,77,0)');
    x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(bx-w*.66,T);x.lineTo(bx+w*1.33,T);x.lineTo(bx+w*.66,B);x.lineTo(bx-w*1.33,B);x.closePath();x.fill();x.restore()};
  const ROOM=o=>o.room?fxRect(o.room):{left:0,top:0,width:innerWidth,height:innerHeight,right:innerWidth,bottom:innerHeight};

  /* la mira amarilla (la misma de tu aura «Proyector»): 4 esquinas que llegan de afuera y se cierran sobre la tarjeta, una luz que le
     da la vuelta a su orilla y un parpadeo de «fijado» */
  function lockOn(E,r,rad){const cx=r.left+r.width/2,cy=r.top+r.height/2,hw=r.width/2,hh=r.height/2,Lr=Math.max(10,Math.min(24,r.height*.32)),per=2*(r.width+r.height);
    E.at((x,t)=>{if(t>1000)return false;const u=E5o(CL01(t/300)),d=4+30*(1-u),a=(t<330?CL01(t/80):t<360?.25:t<400?1:t<430?.35:1)*(t>760?Math.max(0,1-(t-760)/240):1);
      if(a>0)glow(x,()=>{x.beginPath();[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const qx=cx+sx*(hw+d),qy=cy+sy*(hh+d);x.moveTo(qx,qy-sy*Lr);x.lineTo(qx,qy);x.lineTo(qx-sx*Lr,qy)})},2,a,'y');
      if(t<420){const v=E3io(t/420);x.save();x.setLineDash([per*.14,per]);x.lineDashOffset=-per*v;glow(x,()=>rrp(x,r.left-2,r.top-2,r.width+4,r.height+4,rad+2),1.6,1-CL01((t-300)/120),'b');x.restore()}
      if(t>330&&t<560){const v=(t-330)/230;sprAt(x,'w',cx,cy,Math.max(r.width,r.height)*.35,(1-v)*.35)}
      return true})}
  /* ============ ENTRADA «Proyección» (ce_holo) ============
     La sala se oscurece y se desenfoca; tres drones llegan en curva y frenan sobre tu lugar; prenden su lente y proyectan conos de
     luz con polvito; se dibuja el contorno de tu tarjeta con su rejilla y una línea de luz la imprime de arriba abajo en azul (con su
     parpadeo que se va calmando); un barrido amarillo la fija y queda tu tarjeta de verdad, a color. Su final propio (dic 2026; antes
     era el mismo destello con marco amarillo que las letras y el robo): la mira amarilla de tu aura se cierra sobre tu tarjeta con un
     parpadeo y los drones recogen su luz: la tarjeta suelta cuadritos de luz que suben a los drones, y se van con ellos. Todo con el reloj de las entradas (se congela con «Atemporal»); a la fila solo se le ponen
     animaciones (la sala borra los estilos al redibujar). */
  function ent(F,el,ms,o,lite){F.classList.add('kai-ent');const Tm=kTm(F),SND=SNDF(Tm);
    const reg=a=>{try{if(a&&window.ENT&&ENT.reg)ENT.reg(a)}catch(e){}return a};
    reg(kA(kP(F,'width:1px;height:1px;opacity:0'),[{opacity:0},{opacity:0}],{duration:ms,easing:'linear'}));
    const LI=[];let done=false;const clean=()=>{if(done)return;done=true;LI.forEach(a=>{try{a&&a.cancel()}catch(e){}})};
    const chk=setInterval(()=>{if(!F.isConnected||!el.isConnected){clean();clearInterval(chk)}},250);Tm(ms-20,()=>{clean();clearInterval(chk)});
    try{o.reveal&&o.reveal()}catch(e){}
    if(lite){entLite(F,el,ms,o,LI,reg,Tm,SND);return}
    const z=ms/3900,END=ms,PS=1150*z,PE=2250*z,HIT=2800*z,r=fxRect(el),R=ROOM(o);
    /* tu fila: escondida hasta el destello */
    LI.push(reg(el.animate([{opacity:0},{opacity:0,offset:HIT/ms},{opacity:1,offset:Math.min(1,HIT/ms+.002)},{opacity:1}],{duration:ms,fill:'none',easing:'linear'})));
    dim(F,{left:R.left-8,top:R.top-8,width:R.width+16,height:R.height+16},{ms:END,i:.09,o:.83,rad:22});
    const H=holo(F,el,{band:1100,r}),E=eng(F);
    kA(H.w,[{clipPath:'inset(-30px -30px 100% -30px)'},{clipPath:'inset(-30px -30px -30px -30px)'}],{duration:PE-PS,delay:PS,easing:CB.io,fill:'both'});
    flick(H,HIT-PS,{d:PS,a0:.5,dips:[330,610,690,980].map(v=>v*z)});
    Tm(HIT,()=>kA(H.w,[{opacity:.92,transform:'scale(1)'},{opacity:0,transform:'scale(1.03)'}],{duration:180,easing:CB.o,fill:'forwards'}));
    motes(E,R,46,END);
    const xs=[r.left+r.width*.17,r.left+r.width*.5,r.left+r.width*.83],hy=Math.max(R.top+18,r.top-86);
    const D=xs.map((x,i)=>{const sx=R.right+70+i*36,sy=R.top-50-i*18,ex=i===1?x:x+(i?160:-160),ph=kR(0,6);
      return{f:path([{t:0,x:sx,y:sy},{t:(880+i*110)*z,x,y:hy+(i===1?-8:0),cx:(sx+x)/2+40,cy:sy+120,e:E3o},{t:HIT+(160+i*60)*z,x,y:hy+(i===1?-8:0)},{t:END-260*z,x:ex,y:R.top-90,e:E3i,cx:x,cy:hy-70}],ph)}});
    E.at((x,t)=>{if(t>END)return false;const lens=CL01((t-720*z)/(260*z))*(t<HIT+650*z?1:Math.max(0,1-(t-HIT-650*z)/220)),blink=t>HIT&&t<HIT+300?1-(t-HIT)/300:0;
      const cOn=CL01((t-900*z)/240)*(t<HIT?1:Math.max(0,1-(t-HIT)/90));
      if(cOn>0)D.forEach((d,i)=>{const[px,py]=d.f(t),a=cOn*(.82+.18*Math.sin(t*.011+i*2));cone(x,px,py,r.left+r.width*i/3-18,r.left+r.width*(i+1)/3+18,r.bottom+6,a)});
      const oU=CL01((t-950*z)/(380*z)),oA=t<HIT?1:Math.max(0,1-(t-HIT)/200);
      if(oU>0&&oA>0){const per=2*(r.width+r.height);x.save();x.setLineDash([per*E3io(oU),per]);glow(x,()=>rrp(x,r.left,r.top,r.width,r.height,H.rad),1.1,.85*oA,'b');x.restore();
        grid(x,r,H.rad,.16*CL01((t-1050*z)/300)*Math.max(0,1-(t-PE)/400),14)}
      if(t>=PS&&t<=PE+120){const u=E3io(CL01((t-PS)/(PE-PS))),y=r.top+r.height*u,a=t>PE?1-(t-PE)/120:1;
        glow(x,()=>{x.beginPath();x.moveTo(r.left-16,y);x.lineTo(r.right+16,y)},1.8,a,'b');sprAt(x,'w',r.left-4,y,14,a*.8);sprAt(x,'w',r.right+4,y,14,a*.8);
        if(Math.random()<.9)E.q({x:kR(r.left,r.right),y,vx:kR(-30,30),vy:kR(-70,-20),dr:2,life:kR(260,520),s:kR(.6,1.3),c:Math.random()<.2?'y':'w'})}
      const SW0=HIT-420*z;if(t>SW0&&t<HIT){const u=E3io((t-SW0)/(HIT-SW0));sweep(x,()=>rrp(x,r.left,r.top,r.width,r.height,H.rad),r.left-60+(r.width+120)*u,r.top,r.bottom,1)}
      D.forEach((d,i)=>{const[px,py]=d.f(t);drawDrone(x,px,py,t+i*300,lens,blink);if(t>HIT+160&&t<END-200&&Math.random()<.5)E.q({x:px,y:py,vx:kR(-10,10),vy:kR(-5,15),dr:1.5,life:380,s:.9,a:.6,c:'b'})});
      return true});
    /* ¡el final! la mira amarilla se cierra sobre tu tarjeta y su luz sube a los drones en cuadritos, renglón por renglón */
    Tm(HIT,()=>{const rc=real(F,el,E.c);pop(rc,1.035,560);lockOn(E,r,H.rad);
      const cell=Math.max(9,Math.min(16,r.height/4.5)),nx=Math.max(4,Math.round(r.width/cell)),ny=Math.max(2,Math.round(r.height/cell));
      for(let j=0;j<ny;j++){const tj=HIT+(120+j*60)*z;Tm(tj-HIT,()=>{for(let i=0;i<nx;i++){if(Math.random()<.22)continue;const px=r.left+(i+kR(.2,.8))*r.width/nx,py=r.top+(j+kR(.2,.8))*r.height/ny,
        k=Math.min(2,Math.floor((px-r.left)/r.width*3)),fl=kR(.42,.62),[dx,dy]=D[k].f(tj+fl*1000);
        E.q({x:px,y:py,vx:(dx-px)/fl,vy:(dy+6-py)/fl,life:fl*1000,s:kR(2.6,3.8),s1:1,a:1,fi:.08,hd:1,c:Math.random()<.18?'y':'b',sq:1})}})}});
    SND('llegan',120*z,.8);SND('enciende',720*z,.7);SND('escaneo',PS-40,.55);SND('falla',PS+330*z,.35);SND('falla',PS+690*z,.3);SND('junta',HIT-950,.7);
    SND('destello',HIT,1);SND('golpe',HIT,.55);SND('sale',HIT+300,.4)}
  /* versión ligera (tele y modo ligero): lo mismo con puras piezas que se mueven con transform y opacity */
  function entLite(F,el,ms,o,LI,reg,Tm,SND){const r=fxRect(el),R=ROOM(o),M=v=>CL01(v),T1=.1,TA=.3,PS=.38,PE=.66,HT=.8,rad=(parseFloat(getComputedStyle(el).borderTopLeftRadius)||12)*(r.width/(el.offsetWidth||r.width||1));
    const dk=kP(F,`left:${R.left-20}px;top:${R.top-20}px;width:${R.width+40}px;height:${R.height+40}px;border-radius:24px;background:rgba(2,8,24,.66)`);
    kA(dk,[{opacity:0},{opacity:1,offset:T1},{opacity:1,offset:.86},{opacity:0}],{duration:ms,easing:'linear'});
    /* los 3 drones: un puntito de luz amarillo con su halo azul */
    const xs=[.17,.5,.83].map(f=>r.left+r.width*f),hy=Math.max(R.top+14,r.top-70);
    xs.forEach((x,i)=>{const d=kP(F,`left:${x-22}px;top:${hy-22}px;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle,#fffbe6 0 9%,${Y} 16%,rgba(47,140,255,.55) 30%,rgba(47,140,255,0) 70%)`),sx=R.right+60+i*40-x,sy=R.top-60-hy;
      kA(d,[{transform:`translate(${sx}px,${sy}px)`,opacity:0},{transform:`translate(${sx}px,${sy}px)`,opacity:1,offset:.04},{transform:'translate(0,0)',opacity:1,offset:TA-.04+i*.02},{transform:'translate(0,0)',opacity:1,offset:.84},{transform:`translate(${(i-1)*120}px,${R.top-80-hy}px)`,opacity:0}],{duration:ms,easing:'ease-in-out'})});
    /* los conos de luz */
    xs.forEach((x,i)=>{const l0=r.left+r.width*i/3-14,l1=r.left+r.width*(i+1)/3+14,top=hy+6,h=r.bottom-top,L=Math.min(x,l0)-2,Wd=Math.max(x,l1)-L+4;
      const c=kP(F,`left:${L}px;top:${top}px;width:${Wd}px;height:${h}px;background:linear-gradient(180deg,rgba(190,228,255,.42),rgba(47,140,255,.08));clip-path:polygon(${x-L-2}px 0,${x-L+2}px 0,${l1-L}px 100%,${l0-L}px 100%)`);
      kA(c,[{opacity:0},{opacity:0,offset:TA},{opacity:.9,offset:TA+.05},{opacity:.9,offset:HT},{opacity:0,offset:M(HT+.04)},{opacity:0}],{duration:ms,easing:'linear'})});
    /* el holograma (azul, con rayas) que se imprime de arriba abajo y tu fila debajo, que se imprime igual */
    const ins=v=>`inset(0 0 ${v}% 0)`;
    const hb=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad}px;box-sizing:border-box;border:2px solid ${CL};background:repeating-linear-gradient(0deg,rgba(200,235,255,.22) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(60,150,255,.5),rgba(30,90,220,.38));box-shadow:0 0 18px rgba(47,140,255,.85)`);
    kA(hb,[{opacity:0,clipPath:ins(100)},{opacity:0,clipPath:ins(100),offset:PS},{opacity:.95,clipPath:ins(100),offset:PS+.005},{opacity:.85,clipPath:ins(0),offset:PE},{opacity:.4,clipPath:ins(0),offset:PE+.03},{opacity:.9,clipPath:ins(0),offset:PE+.05},{opacity:.85,clipPath:ins(0),offset:HT},{opacity:0,clipPath:ins(0),offset:M(HT+.05)},{opacity:0,clipPath:ins(0)}],{duration:ms,easing:'linear'});
    LI.push(reg(el.animate([{opacity:0,clipPath:ins(100)},{opacity:0,clipPath:ins(100),offset:PS},{opacity:1,clipPath:ins(100),offset:PS+.005},{opacity:1,clipPath:ins(0),offset:PE},{opacity:1,clipPath:ins(0)}],{duration:ms,fill:'none',easing:'linear'})));
    /* la línea que imprime */
    const ln=kP(F,`left:${r.left-14}px;top:${r.top-2}px;width:${r.width+28}px;height:4px;border-radius:2px;background:linear-gradient(90deg,rgba(159,212,255,0),#eef8ff 12%,#eef8ff 88%,rgba(159,212,255,0));box-shadow:0 0 12px 3px rgba(47,140,255,.9)`);
    kA(ln,[{opacity:0,transform:'translateY(0)'},{opacity:0,transform:'translateY(0)',offset:PS},{opacity:1,transform:'translateY(0)',offset:PS+.01},{opacity:1,transform:`translateY(${r.height}px)`,offset:PE},{opacity:0,transform:`translateY(${r.height}px)`,offset:M(PE+.03)},{opacity:0,transform:`translateY(${r.height}px)`}],{duration:ms,easing:'ease-in-out'});
    /* el barrido amarillo que la fija */
    const sw=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad}px;overflow:hidden`),bw=Math.max(40,r.width*.22),
      bnd=kP(sw,`left:0;top:-20%;width:${bw}px;height:140%;background:linear-gradient(90deg,rgba(255,225,77,0),rgba(255,240,170,.85),rgba(255,225,77,0))`);
    kA(bnd,[{transform:`translateX(${-bw*1.4}px) skewX(-24deg)`,opacity:0},{transform:`translateX(${-bw*1.4}px) skewX(-24deg)`,opacity:0,offset:HT-.1},{transform:`translateX(${-bw}px) skewX(-24deg)`,opacity:1,offset:HT-.095},{transform:`translateX(${r.width+bw*.4}px) skewX(-24deg)`,opacity:1,offset:HT},{transform:`translateX(${r.width+bw*.4}px) skewX(-24deg)`,opacity:0}],{duration:ms,easing:'linear'});
    /* el final propio: la mira amarilla se cierra sobre tu tarjeta con un parpadeo y su luz sube en cuadritos a los drones */
    const Lr=Math.max(10,Math.min(24,r.height*.32));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const g=kP(F,`left:${sx<0?r.left-4:r.right+4-Lr}px;top:${sy<0?r.top-4:r.bottom+4-Lr}px;width:${Lr}px;height:${Lr}px;box-sizing:border-box;border-${sy<0?'top':'bottom'}:3px solid ${Y};border-${sx<0?'left':'right'}:3px solid ${Y};filter:drop-shadow(0 0 4px ${Y})`);
      kA(g,[{opacity:0,transform:`translate(${sx*30}px,${sy*30}px)`},{opacity:0,transform:`translate(${sx*30}px,${sy*30}px)`,offset:HT},{opacity:1,transform:`translate(${sx*30}px,${sy*30}px)`,offset:M(HT+.01)},{opacity:1,transform:'translate(0,0)',offset:M(HT+.08)},{opacity:.25,offset:M(HT+.09)},{opacity:1,offset:M(HT+.105)},{opacity:.3,offset:M(HT+.115)},{opacity:1,offset:M(HT+.13)},{opacity:1,transform:'translate(0,0)',offset:M(HT+.2)},{opacity:0,transform:'translate(0,0)',offset:M(HT+.27)},{opacity:0,transform:'translate(0,0)'}],{duration:ms,easing:'linear'})});
    for(let k=0;k<12;k++){const px=r.left+r.width*kR(.08,.92),py=r.top+r.height*kR(.15,.85),tx=xs[Math.min(2,Math.floor((px-r.left)/r.width*3))]-px,ty=hy+6-py,t0=HT+.03+k*.006,sq=kR(5,8),
        q=kP(F,`left:${px-sq/2}px;top:${py-sq/2}px;width:${sq}px;height:${sq}px;background:${k%5?'#bfe4ff':'#ffe680'};box-shadow:0 0 6px ${k%5?C:Y}`);
      kA(q,[{opacity:0,transform:'translate(0,0) scale(1)'},{opacity:0,transform:'translate(0,0) scale(1)',offset:t0},{opacity:1,transform:'translate(0,0) scale(1)',offset:M(t0+.005)},{opacity:.9,transform:`translate(${tx}px,${ty}px) scale(.4)`,offset:M(t0+.13)},{opacity:0,transform:`translate(${tx}px,${ty}px) scale(.4)`,offset:M(t0+.14)},{opacity:0,transform:`translate(${tx}px,${ty}px) scale(.4)`}],{duration:ms,easing:'linear'})}
    SND('llegan',ms*.03,.8);SND('enciende',ms*TA,.7);SND('escaneo',ms*PS,.55);SND('falla',ms*(PE+.03),.35);SND('junta',ms*HT-950,.7);SND('destello',ms*HT,1);SND('golpe',ms*HT,.55);SND('sale',ms*(HT+.06),.4)}

  /* ============ LETRAS «Impresión holográfica» (WRIN.hologr → wrHoloIn en logros.js) ============
     Debajo de la palabra se prende una línea de luz (el proyector). Cada letra sube de esa línea: una columna de luz y una cabeza
     que la imprime de abajo arriba en azul con chispitas; parpadea tantito, da su destello chiquito y queda de su color. Ya todas:
     barrido amarillo por la palabra y su final propio (dic 2026; antes era el mismo destello con marco amarillo que la entrada): la
     palabra da un brinquito de señal letra por letra (con los colores separados un instante), a cada letra le salta un cuadrito de luz
     y la línea del proyector se pone amarilla y se recoge al centro. Devuelve lo que dura. */
  function wr(box){if(!box)return 0;const old=box.__hlw;if(old)try{old()}catch(e){}
    const cs=[].slice.call(box.querySelectorAll('.l2-c')).filter(c=>(c.textContent||'').trim()),N=cs.length;if(!N)return 0;
    const F=fxLay('pw-holo'),Tm=kTm(F),SND=SNDF(Tm),RS=cs.map(fxRect),L=Math.min.apply(null,RS.map(r=>r.left)),T=Math.min.apply(null,RS.map(r=>r.top)),Rr=Math.max.apply(null,RS.map(r=>r.right)),B=Math.max.apply(null,RS.map(r=>r.bottom));
    if(!(Rr>L))return(fxDone(F),0);
    const W0={left:L,top:T,right:Rr,bottom:B,width:Rr-L,height:B-T},STEP=Math.min(70,900/Math.max(1,N-1)),PR=280,LK=PR+200,S0=200,LAST=S0+(N-1)*STEP+LK,SW=LAST+60,REM=SW+340,END=REM+950,EY=B+7;
    let fin=false;const done=()=>{if(fin)return;fin=true;cs.forEach(c=>{c.style.opacity=''});fxDone(F);if(box.__hlw===done)box.__hlw=null};box.__hlw=done;
    dim(F,{left:L-30,top:T-24,width:W0.width+60,height:W0.height+52},{ms:END,i:.1,o:.8,rad:16,bl:2});
    const HS=cs.map((c,i)=>holo(F,c,{band:700,r:RS[i]})),E=eng(F),RC=[],WC=kP(F,`left:${L}px;top:${T}px;width:${W0.width}px;height:${W0.height}px;transform-origin:50% 50%`);F.insertBefore(WC,E.c);
    cs.forEach(c=>{c.style.opacity='0'});
    HS.forEach((H,i)=>{const d=S0+i*STEP;
      kA(H.w,[{clipPath:'inset(100% -20px -20px -20px)'},{clipPath:'inset(-20px -20px -20px -20px)'}],{duration:PR,delay:d,easing:CB.io,fill:'both'});
      flick(H,LK,{d,a0:.35,dips:i%3===1?[PR*.6]:[]});
      Tm(d+LK,()=>{const rc=real(F,cs[i],null,WC,L,T);RC[i]=rc;rc.firstChild.style.opacity='1';kA(rc,[{filter:'brightness(2.2) saturate(.6)',transform:'scale(1.12)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:320,easing:CB.o,fill:'none'});
        kA(H.w,[{opacity:.92},{opacity:0}],{duration:160,easing:CB.o,fill:'forwards'})})});
    motes(E,{left:L-20,top:T-20,right:Rr+20,bottom:B+10},Math.round(N*3),END);
    E.at((x,t)=>{if(t>END)return false;
      const eU=E3o(CL01(t/240));
      if(t<REM)glow(x,()=>{x.beginPath();x.moveTo(L-14,EY);x.lineTo(L-14+(W0.width+28)*eU,EY)},1.3,.8,'b');
      else if(t<REM+620){const cxw=L+W0.width/2,hl=(W0.width/2+14)*(1-E3i(CL01((t-REM-120)/420))),a=t<REM+500?1:1-(t-REM-500)/120;
        glow(x,()=>{x.beginPath();x.moveTo(cxw-hl,EY);x.lineTo(cxw+hl,EY)},1.6,a,'y');sprAt(x,'y',cxw-hl,EY,10,a*.8);sprAt(x,'y',cxw+hl,EY,10,a*.8);if(hl<8)sprAt(x,'w',cxw,EY,16,a)}
      RS.forEach((r,i)=>{const d=S0+i*STEP,u=(t-d)/PR;if(u<0)return;const cx=r.left+r.width/2;
        if(u<=1.15){const p=E3io(CL01(u)),y=r.bottom-r.height*p,a=u>1?1-(u-1)/.15:1;
          const g=x.createLinearGradient(0,EY,0,y);g.addColorStop(0,`rgba(120,190,255,${.32*a})`);g.addColorStop(1,`rgba(200,235,255,${.12*a})`);
          x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.fillRect(r.left+2,y,r.width-4,EY-y);
          glow(x,()=>{x.beginPath();x.moveTo(r.left-3,y);x.lineTo(r.right+3,y)},1.2,a,'b');sprAt(x,'w',cx,EY,10,a*.8);
          if(u<1&&Math.random()<.7)E.q({x:kR(r.left,r.right),y,vx:kR(-40,40),vy:kR(-50,-10),dr:2.5,life:kR(200,380),s:kR(.5,1),c:'w'})}
        const lu=(t-d-LK)/320;if(lu>=0&&lu<1){sprAt(x,'w',cx,r.top+r.height*.45,r.height*(.5+.4*E5o(lu)),(1-lu)*.8);star(x,cx+r.width*.32,r.top+3,1.6*(1-lu)+.4,(1-lu),'y')}});
      if(t>SW&&t<REM+80){const u=E3io(CL01((t-SW)/(REM-SW))),a=Math.min(1,(REM+80-t)/120);sweep(x,()=>{x.beginPath();RS.forEach(r=>{x.rect(r.left,r.top,r.width,r.height)})},L-40+(W0.width+80)*u,T,B,a*.83,34)}
      return true});
    /* ¡el final! brinquito de señal letra por letra con su cuadrito de luz (la línea de abajo se recoge en E.at) */
    Tm(REM,()=>{const hp=-Math.max(3,W0.height*.12);RC.forEach((rc,i)=>{if(!rc)return;
      kA(rc,[{transform:'translateY(0)',filter:'brightness(1)'},{transform:`translateY(${hp}px)`,filter:'brightness(1.5) drop-shadow(2px 0 0 rgba(255,80,150,.75)) drop-shadow(-2px 0 0 rgba(80,235,255,.85))',offset:.35},{transform:'translateY(0)',filter:'brightness(1)'}],{duration:300,delay:i*38,easing:CB.o,fill:'none'});
      Tm(i*38+80,()=>{const r=RS[i];for(let k=0;k<3;k++)E.q({x:r.left+r.width*kR(.25,.75),y:r.top-2,vx:kR(-30,30),vy:kR(-150,-70),dr:2.2,life:kR(380,620),s:kR(1.3,2.2),c:k?'b':'y',sq:1})})})});
    SND('imprime',Math.max(0,REM-700),.85);SND('chispa',REM,1);SND('golpe',REM,.4);
    setTimeout(done,END+100);return END}
  window.__holoWr=wr;

  /* ============ ROBO GRANDE «Copia pirata» (holo_st; 2.ª versión, dic 2026) ============
     Línea de tiempo (como en GSAP, pero con Tm): «llegan» los dos drones grandes desde tu marcador → por cada ficha robada (cada vez
     un poco más seguido) «escaneo» (cono, contorno, rejilla y una barra que baja y sube) → «corte»: la ficha se desarma en rebanadas
     que se corren de lado con los colores separados, como tele sin señal → su copia de holograma «se despega» (se levanta y se ladea)
     y debajo queda la de verdad «SIN SEÑAL» con estática que rueda → la copia vuela a tu marcador dejando cuadritos de luz y al
     llegar llena un pedazo del aro de tu marcador → «remate»: cuando llega la última, el aro se cierra con una onda amarilla, una
     línea de luz vuelve a imprimir tu marcador y salen cuadritos de luz; las fichas recuperan la señal (el dueño pidió quitar el
     sello «100% ORIGINAL» de la demo, 9 dic 2026). En el juego los puntos de verdad llegan en el remate (la ficha de los puntos
     vuela escondida) y el letrero sale después (.rib.fx-holo). La versión ligera (stL) cuenta lo mismo con piezas que solo se mueven con transform y opacity. */
  /* tiempos de la línea (los dos lo usan): entre una ficha y otra cada vez un poco menos (no parejo, para que no se sienta de máquina) */
  const stT=N=>{const S0=700,SC=560,GL=420,FLY=900,D0=[];let a=S0;for(let i=0;i<N;i++){D0.push(a);a+=Math.max(380,Math.round(600*Math.pow(.9,i)))}
    const LA=D0[N-1]+SC+GL+FLY,REM=LA+80;return{S0,SC,GL,FLY,D0,LA,REM,REC:REM+380,END:REM+1650}};
  /* estática de tele sin señal: ruido con semilla, hecho una sola vez (4 cuadros de 128×48 en azul grisáceo con rayitas y
     renglones que se embarran de lado, como la señal que no agarra) */
  let NZ=null,NZU='';
  const noiseF=()=>{if(NZ)return NZ;let s=0x2f8c;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    NZ=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=128;c.height=48;const x=c.getContext('2d'),d=x.createImageData(128,48),D=d.data;
      for(let y=0;y<48;y++){const row=.45+.55*rnd(),ln=y%2?.62:1,sm=rnd()<.14?.86:.3;let v=rnd();
        for(let i=0;i<128;i++){v=v*sm+rnd()*(1-sm);const g=Math.min(255,v*row*ln*290),p=(y*128+i)*4;D[p]=g*.58;D[p+1]=g*.78;D[p+2]=Math.min(255,g*1.02+24);D[p+3]=255}}
      x.putImageData(d,0,0);return c});return NZ};
  const noiseURL=()=>{if(!NZU)try{NZU=noiseF()[0].toDataURL()}catch(e){}return NZU};
  /* la estática se prepara cuando la tele no está haciendo nada (al arrancar el robo costaba un pedacito del atorón) */
  try{(window.requestIdleCallback||(f=>setTimeout(f,6000)))(()=>{try{noiseURL()}catch(e){}},{timeout:9000})}catch(e){}
  /* la copia: de la ficha (lo de arriba de r) a tu marcador; primero se despega (se levanta y se ladea) y luego vuela en curva y se achica */
  const flyK=(r,M,mr,i,n)=>{const cx=r.left+r.width/2,cy=r.top+r.height/2,qx=(cx+M[0])/2,qy=Math.max(20,Math.min(cy,M[1])-50-i*10),K=[],sE=Math.max(.16,Math.min(.4,mr.height*.8/(r.height||1)));n=n||30;
    for(let j=0;j<=n;j++){const u=j/n;let px=0,py=0,s=1,ro=0;
      if(u<=.19){const w=E3o(u/.19);py=-18*w;s=1+.07*w;ro=-2.5*w}
      else{const w=E3io((u-.19)/.81),v=1-w;px=v*v*cx+2*v*w*qx+w*w*M[0]-cx;py=v*v*cy+2*v*w*qy+w*w*M[1]-cy-18*v;s=1.07-(1.07-sE)*w;ro=-2.5*v+3*Math.sin(w*Math.PI)*(i%2?-1:1)}
      K.push({transform:`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${ro.toFixed(2)}deg) scale(${s.toFixed(3)})`,offset:u})}
    return K};
  /* la ficha en rebanadas (copias a color), lista y escondida: lo caro se arma al principio, no cuando se ve */
  const slices=(F,el,r,before,n,cs,cl)=>{const w=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;opacity:0`),c0=cl?cl.cloneNode(true):fxClone(el,r,1),S=[];c0.style.left='0';c0.style.top='0';
    if(before)F.insertBefore(w,before);
    for(let k=0;k<n;k++){const s=kP(w,`left:0;top:0;width:100%;height:100%;clip-path:inset(${(k/n*100).toFixed(2)}% -40px ${(100-(k+1)/n*100).toFixed(2)}% -40px)${cs?';filter:drop-shadow(3px 0 0 rgba(255,70,140,.8)) drop-shadow(-3px 0 0 rgba(70,230,255,.85))':''}`);
      s.appendChild(k?c0.cloneNode(true):c0);S.push(s)}
    return{w,S}};
  const sliceGo=(S,r,GL)=>{S.w.style.opacity='1';S.S.forEach((s,k)=>{const K=[];for(let j=0;j<=8;j++){const a=j===0||j===8?0:kR(-1,1)*(6+r.width*.035)*(1-j/11);K.push({transform:`translateX(${a.toFixed(1)}px)`,offset:j/8,easing:'steps(1,end)'})}
      kA(s,K,{duration:GL*.6,easing:'linear',fill:'none'});
      kA(s,[{opacity:1,transform:'scaleX(1)'},{opacity:1,transform:'scaleX(1)',offset:.5},{opacity:0,transform:`scaleX(${kR(1.15,1.5).toFixed(2)})`}],{duration:GL*.5+160,delay:k*24,easing:CB.i,fill:'forwards'})})};
  /* «SIN SEÑAL», que se lea desde el sillón: franja oscura a lo ancho de la ficha con letras amarillas */
  const noSig=(F,r,ms)=>{const h=Math.max(22,Math.min(42,r.height*.58)),fs=Math.max(13,Math.min(30,r.height*.42))|0;
    const lb=kP(F,`left:${r.left}px;top:${r.top+r.height/2-h/2}px;width:${r.width}px;height:${h}px;display:flex;align-items:center;justify-content:center;background:rgba(4,10,26,.84);box-sizing:border-box;border-top:1.5px solid rgba(255,225,77,.8);border-bottom:1.5px solid rgba(255,225,77,.8);color:${Y};font:800 ${fs}px/1 ui-monospace,Menlo,monospace;letter-spacing:.16em;white-space:nowrap;text-shadow:0 0 8px rgba(255,200,40,.75)`,'SIN SEÑAL');
    kA(lb,[{opacity:0,transform:'scaleY(.1)'},{opacity:1,transform:'scaleY(1)',offset:Math.min(.2,120/ms)},{opacity:.3,offset:Math.min(.24,170/ms)},{opacity:1,offset:Math.min(.28,220/ms)},{opacity:1,offset:.9},{opacity:0,transform:'scaleY(.1)'}],{duration:ms,easing:'linear',fill:'both'});return lb};
  function st(o){return new Promise(res=>{const t=o.t===1?1:0,vit=!!o.vit,bd=o.bd||$('#board'),pt=o.sc||$('#ts'+t),tm=pt&&pt.closest&&pt.closest('.vt-tm')||$('#tm'+t);
    const tiles=(o.tiles?o.tiles.slice(0,6):typeof R!=='undefined'&&R&&bd?R.rev.slice(0,R.n).map((v,i)=>v?tile(i):null):[]).filter(e=>e&&e.offsetWidth>0).slice(0,6);
    if(o.lite||!bd||!tm||!tiles.length){stL(o,t,vit,bd,tm,pt,tiles,res);return}
    const F=fxLay('pw-holo'),Tm=kTm(F),SND=SNDF(Tm),N=tiles.length,T=stT(N),END=T.END;
    const mr=fxRect(tm),M=[mr.left+mr.width/2,mr.top+mr.height/2],bdR=fxRect(bd);
    setTimeout(()=>{fxDone(F);res()},END);
    if(!vit){fxHoldFly(Math.max(0,T.REM-760),ch=>{if(ch)ch.style.visibility='hidden'});fxHoldCinta(T.REM+1100,'fx-holo')}
    dim(F,{left:bdR.left-12,top:bdR.top-12,width:bdR.width+24,height:bdR.height+24},{ms:END,i:.07,o:.84,rad:20});
    const E=eng(F),RT=tiles.map(fxRect),val=el=>{const e=vit?el.querySelector('em'):el.querySelector('.ap');return parseInt((e&&e.textContent)||'0',10)||0};
    motes(E,bdR,40,END);
    /* lo caro se arma ya, escondido: la copia de holograma y la ficha en rebanadas de cada una */
    const CLN=tiles.map((el,i)=>fxClone(el,RT[i],2)),HS=tiles.map((el,i)=>holo(F,el,{before:E.c,band:600,r:RT[i],cl:CLN[i]})),SL=tiles.map((el,i)=>slices(F,el,RT[i],E.c,6,1,CLN[i]));
    /* los dos drones (más grandes que antes, para que se vean desde el sillón): salen de tu marcador y se turnan las fichas */
    const D=[0,1].map(k=>{const W=[{t:0,x:M[0],y:M[1]},{t:300,x:M[0]+(k?50:-50),y:mr.top-60,e:E3o}];
      tiles.forEach((el,i)=>{if(i%2!==k)return;const r=RT[i],d0=T.D0[i],hx=r.left+r.width/2,hy=r.top-38;W.push({t:d0-60,x:hx,y:hy,cx:(W[W.length-1].x+hx)/2,cy:Math.min(W[W.length-1].y,hy)-70});W.push({t:d0+T.SC+T.GL*.4,x:hx,y:hy})});
      const z=W[W.length-1];W.push({t:T.REM+120,x:z.x,y:z.y});W.push({t:T.REM+760,x:z.x+(k?140:-140),y:Math.max(-70,bdR.top-160),e:E3i});return{f:path(W,k*2),k}});
    let pts=vit&&pt?(parseInt(pt.textContent,10)||0):0,got=0,pv=0,pf=-9999;
    const roll=(a,b)=>{const t0=performance.now(),f=()=>{const u=Math.min(1,(performance.now()-t0)/300);pt.textContent=Math.round(a+(b-a)*u);if(u<1&&pt.isConnected)requestAnimationFrame(f)};f()};
    tiles.forEach((el,i)=>{const r=RT[i],d0=T.D0[i],c0=d0+T.SC,P=c0+T.GL*.5,A=c0+T.GL+T.FLY,v=val(el),H=HS[i];
      /* el corte: la ficha se desarma; debajo la de verdad ya está sin señal */
      Tm(c0,()=>{sliceGo(SL[i],r,T.GL);
        kA(el,[{filter:'grayscale(1) brightness(.4) contrast(1.25)'},{filter:'grayscale(1) brightness(.4) contrast(1.25)',offset:.86},{filter:'grayscale(.2) brightness(1.8)',offset:.9},{filter:'grayscale(1) brightness(.5)',offset:.93},{filter:'brightness(1.3)',offset:.96},{filter:'none'}],{duration:T.REC+420-c0,easing:'linear',fill:'none'})});
      Tm(c0+T.GL*.55,()=>noSig(F,r,T.REC+80-(c0+T.GL*.55)));
      /* la copia se despega y vuela */
      Tm(P,()=>{F.appendChild(H.w);kA(H.w,[{opacity:0},{opacity:.96}],{duration:120,easing:CB.o,fill:'forwards'});const DUR=A-P;kA(H.w,flyK(r,M,mr,i),{duration:DUR,easing:'linear',fill:'forwards'});
        let lx=null,ly=null;E.at((x,tt)=>{if(!H.w.isConnected||tt>DUR+30)return false;const q=H.w.getBoundingClientRect(),hx=q.left+q.width/2,hy=q.top+q.height/2;
          if(lx!=null&&tt>DUR*.19){glow(x,()=>{x.beginPath();x.moveTo(lx,ly);x.lineTo(hx,hy)},q.height*.2+.6,.5,'b');for(let k=0;k<3;k++)E.q({x:hx+kR(-q.width/2.3,q.width/2.3),y:hy+kR(-q.height/2.3,q.height/2.3),vx:kR(-24,24),vy:kR(-24,24),dr:2,life:kR(380,720),s:kR(1.3,2.8),c:k?'b':'y',sq:1})}
          lx=hx;ly=hy;return true})});
      /* llega: se mete a tu marcador, llena su pedazo del aro y suma */
      Tm(A,()=>{kA(H.w,[{opacity:.96},{opacity:0}],{duration:110,fill:'forwards'});got++;pf=kNow();
        if(vit&&pt){const a=pts;pts+=v;roll(a,pts)}
        else if(v>0){const pl=kP(F,`left:${M[0]}px;top:${mr.top-4}px;color:${Y};font:900 ${Math.max(18,mr.height*.46)|0}px/1 Rubik,sans-serif;text-shadow:0 0 8px rgba(255,225,77,.9),0 0 18px rgba(47,140,255,.8);white-space:nowrap`,'+'+v);
          kA(pl,[{opacity:0,transform:'translate(-50%,0) scale(.6)'},{opacity:1,transform:'translate(-50%,-20px) scale(1.1)',offset:.25},{opacity:1,transform:'translate(-50%,-32px) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-42px) scale(1)'}],{duration:900,easing:CB.o})}
        kA(tm,[{transform:'scale(1)'},{transform:'scale(1.05)',offset:.3},{transform:'scale(1)'}],{duration:340,easing:CB.o,fill:'none'});
        for(let k=0;k<9;k++){const an=kR(0,6.283),vv=kR(60,180);E.q({x:M[0],y:M[1],vx:Math.cos(an)*vv,vy:Math.sin(an)*vv*.7,dr:2.6,life:kR(300,600),s:kR(1.2,2.4),c:k%3?'b':'y',sq:1})}
        SND('llega',0,.9)});
      SND('escaneo2',d0,i?.4:.55);SND('sinsenal',c0,i?.32:.6);SND('sale',P,.45)});
    /* el aro de tu marcador: se va llenando con cada copia (amarillo) y al final se cierra */
    const ring=(x,tt,dt)=>{if(tt<T.D0[0]-200||tt>T.REM+120)return;const a=Math.min(1,(tt-T.D0[0]+200)/300),d=9,L=mr.left-d,Tp=mr.top-d,Wd=mr.width+d*2,Hd=mr.height+d*2,rad=18,per=2*(Wd+Hd);
      pv+=((got/N)-pv)*Math.min(1,dt*7);const fl=Math.max(0,1-(kNow()-pf)/320);
      glow(x,()=>rrp(x,L,Tp,Wd,Hd,rad),.9,.32*a,'b');
      if(pv>.003){x.save();x.setLineDash([per*pv,per]);glow(x,()=>rrp(x,L,Tp,Wd,Hd,rad),1.6+1.4*fl,.85*a+.15*fl,'y');x.restore()}};
    E.at((x,tt,dt)=>{if(tt>END)return false;
      tiles.forEach((el,i)=>{const r=RT[i],d0=T.D0[i],u=(tt-d0)/T.SC,d=D[i%2];if(u>=-.1&&u<=1.1){const[px,py]=d.f(tt),a=Math.min(CL01((u+.1)/.25),CL01((1.1-u)/.2));
          cone(x,px,py,r.left-6,r.right+6,r.bottom,a);
          const per=2*(r.width+r.height);x.save();x.setLineDash([per*E3o(CL01(u*2.2)),per]);glow(x,()=>rrp(x,r.left,r.top,r.width,r.height,8),1.2,.85*a,'b');x.restore();
          grid(x,r,8,.2*a,12);
          if(u>0&&u<1){const p=u<.5?E3io(u*2):1-E3io((u-.5)*2),y=r.top+r.height*p;glow(x,()=>{x.beginPath();x.moveTo(r.left-10,y);x.lineTo(r.right+10,y)},1.9,a,'b');sprAt(x,'w',r.left-2,y,12,a*.8);sprAt(x,'w',r.right+2,y,12,a*.8)}}
        /* sin señal: estática que rueda (vertical) y renglones que se rompen; al regresar la señal, una barrita de luz la re-sintoniza */
        const s0=d0+T.SC+T.GL*.5,sa=tt<s0?0:Math.min(1,(tt-s0)/140)*(tt<T.REC?1:Math.max(0,1-(tt-T.REC)/260));
        if(sa>0){const fr=noiseF()[((tt/60)|0)%4],oy=(tt*.06)%r.height;x.save();rrp(x,r.left,r.top,r.width,r.height,10);x.clip();x.globalCompositeOperation='source-over';x.globalAlpha=sa*.55;
          x.drawImage(fr,r.left,r.top-oy,r.width,r.height);x.drawImage(fr,r.left,r.top-oy+r.height,r.width,r.height);
          if(Math.random()<.35){const yy=r.top+Math.random()*r.height,hh=kR(2,6),sh=kR(-r.width*.12,r.width*.12);x.globalAlpha=sa*.5;x.drawImage(fr,0,(Math.random()*40)|0,128,4,r.left+sh,yy,r.width,hh)}
          const by=r.top+((tt*.05)%(r.height+30))-15,g=x.createLinearGradient(0,by-8,0,by+8);g.addColorStop(0,'rgba(200,225,255,0)');g.addColorStop(.5,`rgba(200,225,255,${.16*sa})`);g.addColorStop(1,'rgba(200,225,255,0)');
          x.globalAlpha=1;x.fillStyle=g;x.fillRect(r.left,by-8,r.width,16);x.restore()}
        if(tt>T.REC&&tt<T.REC+320){const u2=E3io((tt-T.REC)/320),y=r.top+r.height*u2,a2=1-CL01((tt-T.REC-240)/80);glow(x,()=>{x.beginPath();x.moveTo(r.left,y);x.lineTo(r.right,y)},1.4,a2,'b')}});
      ring(x,tt,dt||.016);
      D.forEach(d=>{const[px,py]=d.f(tt),busy=tiles.some((el,i)=>i%2===d.k&&tt>T.D0[i]-60&&tt<T.D0[i]+T.SC+60);drawDrone(x,px,py,tt+d.k*400,busy?1:.3,0,2.1)});
      return true});
    /* ¡el remate! el aro se cierra con una onda amarilla, una línea de luz vuelve a imprimir tu marcador y salen cuadritos de luz */
    Tm(T.REM,()=>{pop(tm,1.08,600);
      E.at((x,tt)=>{if(tt>520)return false;const u=E3io(CL01(tt/420)),y=mr.top-6+(mr.height+12)*u,a=1-CL01((tt-420)/100);
        glow(x,()=>{x.beginPath();x.moveTo(mr.left-14,y);x.lineTo(mr.right+14,y)},2,a,'y');sprAt(x,'w',mr.left-10,y,16,a*.8);sprAt(x,'w',mr.right+10,y,16,a*.8);return true});
      E.at((x,tt)=>{if(tt>760)return false;const u=tt/760,d=9+64*E5o(u);glow(x,()=>rrp(x,mr.left-d,mr.top-d,mr.width+d*2,mr.height+d*2,18+d),2.2*(1-u)+.4,(1-u)*.95,'y');
        if(tt<180){x.globalCompositeOperation='lighter';x.globalAlpha=.4*(1-tt/180);x.fillStyle='#fff6c8';rrp(x,mr.left-9,mr.top-9,mr.width+18,mr.height+18,18);x.fill()}return true});
      for(let k=0;k<30;k++){const an=kR(0,6.283),vv=kR(90,330);E.q({x:M[0],y:M[1],vx:Math.cos(an)*vv,vy:Math.sin(an)*vv*.8,dr:2.6,life:kR(500,1000),s:kR(1.4,3.2),c:k%3?'b':'y',sq:k%2,st:k%2?0:1})}
      });
    SND('llegan',60,.6);SND('destello',T.REM,1);SND('golpe',T.REM,.6)})}
  /* robo ligero (teles viejas y modo ligero): la misma historia con piezas que solo se mueven con transform y opacity (sin lienzo
     ni filtros): drones, cono y barra del escaneo, la ficha que brinca en rebanadas, su copia azul que se despega y vuela dejando
     cuadritos, la de verdad «SIN SEÑAL» con estática (una imagen que brinca) y el mismo remate al final */
  function stL(o,t,vit,bd,tm,pt,tiles,res){const F=fxLay('pw-holo'),SND=SNDF(kTm(F)),ok=!!(tm&&tiles.length),T=stT(Math.max(1,tiles.length)),END=ok?T.END:1800;setTimeout(()=>{fxDone(F);res()},END);
    if(!vit){fxHoldCinta(ok?T.REM+1100:400,'fx-holo');if(ok)fxHoldFly(Math.max(0,T.REM-760),ch=>{if(ch)ch.style.visibility='hidden'})}
    if(!ok){tiles.forEach((el,i)=>kA(el,[{opacity:1},{opacity:.4,offset:.3},{opacity:1}],{duration:1200,delay:i*90,fill:'none'}));return}
    const mr=fxRect(tm),M=[mr.left+mr.width/2,mr.top+mr.height/2],RT=tiles.map(fxRect),N=tiles.length,val=el=>{const e=vit?el.querySelector('em'):el.querySelector('.ap');return parseInt((e&&e.textContent)||'0',10)||0};
    if(bd){const b=fxRect(bd),dk=kP(F,`left:${b.left-12}px;top:${b.top-12}px;width:${b.width+24}px;height:${b.height+24}px;border-radius:20px;background:rgba(0,8,30,.5)`);kA(dk,[{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.84},{opacity:0}],{duration:END,easing:'linear'})}
    /* lo que va a salir, armado desde ahora y escondido */
    const CP=[],SL=[],mkCP=(i,cl)=>{const r=RT[i],w=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;opacity:0;transform-origin:50% 50%`),c=cl.cloneNode(true);c.style.left='0';c.style.top='0';w.appendChild(c);
      kP(w,`left:0;top:0;width:100%;height:100%;box-sizing:border-box;border-radius:10px;border:2px solid ${CL};background:repeating-linear-gradient(0deg,rgba(200,235,255,.22) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(60,150,255,.76),rgba(25,80,210,.72));box-shadow:0 0 14px rgba(47,140,255,.95)`);return w};
    const NU=noiseURL();
    const drone=()=>{const d=kP(F,'left:0;top:0;width:58px;height:22px;margin:-11px 0 0 -29px;border-radius:50%;background:#08142c;box-shadow:0 0 0 2px #2f8cff,0 0 16px rgba(47,140,255,.9)');kP(d,`left:24px;top:6px;width:10px;height:10px;border-radius:50%;background:${Y};box-shadow:0 0 10px ${Y}`);return d};
    [0,1].forEach(k=>{const W=[{t:0,x:M[0],y:M[1]},{t:300,x:M[0]+(k?50:-50),y:mr.top-60,e:E3o}];
      tiles.forEach((el,i)=>{if(i%2!==k)return;const r=RT[i],d0=T.D0[i],hx=r.left+r.width/2,hy=r.top-34;W.push({t:d0-60,x:hx,y:hy,cx:(W[W.length-1].x+hx)/2,cy:Math.min(W[W.length-1].y,hy)-70});W.push({t:d0+T.SC+T.GL*.4,x:hx,y:hy})});
      const z=W[W.length-1];W.push({t:T.REM+120,x:z.x,y:z.y});W.push({t:T.REM+760,x:z.x+(k?140:-140),y:-80,e:E3i});const f=path(W,k*2),K=[];
      for(let tt=0;tt<=END;tt+=80){const[px,py]=f(tt);K.push({transform:`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`,offset:Math.min(1,tt/END)})}K[K.length-1].offset=1;kA(drone(),K,{duration:END,easing:'linear',fill:'both'})});
    /* (dic 2026) cada ficha se arma en su propio momento y no todas al arrancar: armar las 4 juntas (copias y ~60 animaciones) atoraba
       el arranque en una tele lenta. z = cuánto se atrasó ese momento; kAz y Tz corren sus tiempos para que todo pase cuando debe */
    const T0=performance.now(),CPL=kP(F,'left:0;top:0;width:100%;height:100%;z-index:2');
    tiles.forEach((el,i)=>setTimeout(()=>{if(!F.isConnected)return;const z=performance.now()-T0,kAz=(e,K,q)=>kA(e,K,Object.assign({},q,{delay:(q.delay||0)-z})),Tz=(f,ms)=>setTimeout(f,Math.max(0,ms-z));
      const cl=fxClone(el,RT[i],2);CP[i]=mkCP(i,cl);CPL.appendChild(CP[i]);SL[i]=slices(F,el,RT[i],null,3,0,cl);
      const r=RT[i],d0=T.D0[i],c0=d0+T.SC,P=c0+T.GL*.5,A=c0+T.GL+T.FLY,v=val(el),hx=r.left+r.width/2,hy=r.top-28;
      /* escaneo: cono, contorno y barra */
      const cn=kP(F,`left:${r.left-6}px;top:${hy}px;width:${r.width+12}px;height:${r.bottom-hy}px;clip-path:polygon(${(r.width/2+4)}px 0,${(r.width/2+8)}px 0,100% 100%,0 100%);background:linear-gradient(180deg,rgba(190,228,255,.42),rgba(47,140,255,.08))`);
      kAz(cn,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:T.SC+120,delay:d0-60,easing:'linear',fill:'both'});
      const ol=kP(F,`left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px;box-sizing:border-box;border-radius:11px;border:2px solid ${CL};box-shadow:0 0 12px rgba(47,140,255,.85),inset 0 0 10px rgba(47,140,255,.5)`);
      kAz(ol,[{opacity:0},{opacity:1,offset:.15},{opacity:.6,offset:.5},{opacity:1,offset:.8},{opacity:0}],{duration:T.SC+180,delay:d0,easing:'linear',fill:'both'});
      const sb=kP(F,`left:${r.left-10}px;top:${r.top}px;width:${r.width+20}px;height:4px;margin-top:-2px;border-radius:2px;background:${CW};box-shadow:0 0 10px ${C},0 0 3px #fff`);
      kAz(sb,[{opacity:0,transform:'translateY(0)'},{opacity:1,transform:'translateY(0)',offset:.08},{opacity:1,transform:`translateY(${r.height}px)`,offset:.5},{opacity:1,transform:'translateY(0)',offset:.92},{opacity:0,transform:'translateY(0)'}],{duration:T.SC,delay:d0,easing:'ease-in-out',fill:'both'});
      /* el corte y la ficha sin señal (estática que brinca + letrero) */
      Tz(()=>{if(!F.isConnected)return;sliceGo(SL[i],r,T.GL);kA(el,[{opacity:1},{opacity:.35,offset:.04},{opacity:.35,offset:.9},{opacity:1}],{duration:T.REC+300-c0,easing:'linear',fill:'none'})},c0);
      if(NU){const ns=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:10px;overflow:hidden`),im=kP(ns,`left:0;top:0;width:200%;height:200%;background:url(${NU}) 0 0/${(r.width*.5)|0}px ${r.height|0}px;opacity:.6`),K=[];
        for(let j=0;j<=24;j++)K.push({transform:`translate(${(-kR(0,r.width*.5)).toFixed(0)}px,${(-kR(0,r.height)).toFixed(0)}px)`,offset:j/24,easing:'steps(1,end)'});
        kA(im,K,{duration:1440,iterations:Infinity,easing:'linear'});
        kAz(ns,[{opacity:0},{opacity:0,offset:(P-0)/T.REC},{opacity:1,offset:(P+120)/T.REC},{opacity:1}],{duration:T.REC,easing:'linear',fill:'forwards'});Tz(()=>kA(ns,[{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}),T.REC)}
      Tz(()=>{if(F.isConnected)noSig(F,r,T.REC+80-(c0+T.GL*.55)).style.zIndex=3},c0+T.GL*.55);
      /* la copia se despega y vuela; detrás, cuadritos de luz que la siguen */
      const K=flyK(r,M,mr,i,24),DUR=A-P;
      kAz(CP[i],[{opacity:0},{opacity:0,offset:.001},{opacity:1,offset:Math.min(.12,110/DUR)},{opacity:1,offset:.97},{opacity:0}],{duration:DUR,delay:P,easing:'linear',fill:'both'});
      kAz(CP[i],K,{duration:DUR,delay:P,easing:'linear',fill:'both'});
      for(let k=1;k<=4;k++){const q=kP(F,`left:${hx-5}px;top:${r.top+r.height/2-5}px;width:10px;height:10px;background:${k%2?CL:Y};box-shadow:0 0 8px ${k%2?C:Y}`),Kq=K.map(f=>({transform:f.transform.replace(/ rotate\([^)]*\) scale\([^)]*\)/,''),offset:f.offset}));
        kAz(q,[{opacity:0},{opacity:0,offset:.2},{opacity:.9,offset:.26},{opacity:.6,offset:.9},{opacity:0}],{duration:DUR,delay:P+k*55,easing:'linear',fill:'both'});kAz(q,Kq,{duration:DUR,delay:P+k*55,easing:'linear',fill:'both'})}
      Tz(()=>{if(!F.isConnected)return;
        if(vit&&pt){const a=parseInt(pt.textContent,10)||0;pt.textContent=a+v}
        else if(v>0){const pl=kP(F,`z-index:3;left:${M[0]}px;top:${mr.top-4}px;color:${Y};font:900 ${Math.max(18,mr.height*.46)|0}px/1 Rubik,sans-serif;text-shadow:0 0 8px rgba(255,225,77,.9);white-space:nowrap`,'+'+v);
          kA(pl,[{opacity:0,transform:'translate(-50%,0) scale(.6)'},{opacity:1,transform:'translate(-50%,-20px) scale(1.1)',offset:.25},{opacity:1,transform:'translate(-50%,-32px) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-42px) scale(1)'}],{duration:900,easing:CB.o})}
        kA(tm,[{transform:'scale(1)'},{transform:'scale(1.05)',offset:.3},{transform:'scale(1)'}],{duration:340,easing:CB.o,fill:'none'});SND('llega',0,.8)},A)},i?16+i*60:0));
    /* el aro del marcador (se prende con la primera copia y al final se abre en una onda) y la línea que reimprime el marcador */
    const rg=kP(F,`z-index:3;left:${mr.left-9}px;top:${mr.top-9}px;width:${mr.width+18}px;height:${mr.height+18}px;box-sizing:border-box;border-radius:20px;border:3px solid ${Y};box-shadow:0 0 14px rgba(255,225,77,.8)`);
    kA(rg,[{opacity:0,transform:'scale(1)'},{opacity:0,transform:'scale(1)',offset:(T.D0[0]+T.SC+T.GL+T.FLY)/END},{opacity:.6,transform:'scale(1)',offset:(T.D0[0]+T.SC+T.GL+T.FLY+80)/END},{opacity:.6,transform:'scale(1)',offset:T.REM/END},{opacity:1,transform:'scale(1.06)',offset:(T.REM+80)/END},{opacity:0,transform:'scale(1.5)',offset:Math.min(1,(T.REM+700)/END)},{opacity:0,transform:'scale(1.5)'}],{duration:END,easing:'linear',fill:'both'});
    const pl2=kP(F,`z-index:3;left:${mr.left-14}px;top:${mr.top-6}px;width:${mr.width+28}px;height:4px;border-radius:2px;background:#fff6c8;box-shadow:0 0 10px ${Y},0 0 22px rgba(255,190,40,.8)`);
    kA(pl2,[{opacity:0,transform:'translateY(0)'},{opacity:0,transform:'translateY(0)',offset:T.REM/END},{opacity:1,transform:'translateY(0)',offset:(T.REM+40)/END},{opacity:1,transform:`translateY(${mr.height+12}px)`,offset:(T.REM+420)/END},{opacity:0,transform:`translateY(${mr.height+12}px)`,offset:(T.REM+520)/END},{opacity:0,transform:`translateY(${mr.height+12}px)`}],{duration:END,easing:'linear',fill:'both'});
    setTimeout(()=>{if(!F.isConnected)return;kA(tm,[{transform:'scale(1)'},{transform:'scale(1.08)',offset:.3},{transform:'scale(1)'}],{duration:600,easing:CB.o,fill:'none'})},T.REM);
    SND('escaneo2',T.D0[0],.55);SND('destello',T.REM,.8)}
  /* ============ MVP «Espectacular» (holo_mv; 2.ª versión, dic 2026) ============
     Línea de tiempo: todo se oscurece → «llegan» cuatro drones grandes a las esquinas de un espectacular en el cielo, ancho y arriba,
     y lo dibujan con láser → «imprime»: una línea de luz lo llena de arriba abajo → «proyección»: detrás de tu tarjeta un proyector
     levanta tu animalito en GRANDE, de holograma (sale de abajo hacia arriba y se asoma por arriba y a los lados de tu tarjeta; ya no
     va a un lado) → «letrero»: arriba se prende en neón, letra por letra, «★ ESTRELLA DE LA NOCHE ★» (sin repetir «MVP» ni tu nombre,
     que ya trae tu tarjeta) → a los lados, dos aplausómetros que suben → dos reflectores barren el cielo → «ovación» (el final propio):
     los aplausómetros llegan al tope, los reflectores se juntan sobre ti y estallan flashes de cámara como en un estreno → «se guarda»:
     el espectacular se dobla en una raya de luz que se mete en tu tarjeta, que se queda brillando (.fx-hlmv).
     La versión ligera (mvL) hace lo mismo con piezas que solo se mueven con transform y opacity. */
  const HEAD='★ ESTRELLA DE LA NOCHE ★';
  /* acomodo (los dos lo usan): el espectacular en el cielo, el holograma gigante detrás de tu tarjeta y los dos tableros de los lados */
  const mvLay=(W,Hh,r)=>{const cx=r.left+r.width/2,cy=r.top+r.height/2,BW=Math.min(W*.92,Math.max(r.width*4.2,W*.7)),left=Math.max(W*.04,Math.min(W*.96-BW,cx-BW/2)),top=Math.max(8,Hh*.03),
      bottom=Math.max(top+Hh*.3,Math.min(Hh*.74,cy+r.height*.32)),B={left,top,width:BW,height:bottom-top,right:left+BW,bottom};
    const HB=Math.max(40,Math.min(76,Hh*.085)),hy=cy-r.height*.2,k=Math.max(1.5,Math.min(2.4,(hy-(top+HB*.5))/(r.height/2))),hr=r.height/2*k;
    const pn=[{l:B.left+20,r:cx-hr-16},{l:cx+hr+16,r:B.right-20}].filter(p=>p.r-p.l>=56);
    return{B,HB,k,hy,hr,cx,cy,pn,fs:Math.min(HB*.7,BW*.92/(HEAD.length*.64)),rad:16}};
  /* del animalito (avBox de avatars.js) deja solo el dibujo: sin la placa redonda, el fondo, los adornos ni el recorte al círculo */
  const artOnly=w=>{const s=w&&w.querySelector('svg');if(!s)return;[...s.children].forEach(c=>{const n=c.tagName.toLowerCase();if(n!=='defs'&&!(n==='g'&&/scale\(\.6\)/.test(c.getAttribute('transform')||'')))c.style.display='none'});
    const g=s.querySelector('g[clip-path]');if(g){g.removeAttribute('clip-path');const k=[...g.children];k.forEach((c,i)=>{if(i<k.length-1)c.style.display='none'})}};
  function mv(o){return new Promise(res=>{const pl=o.el,av=pl&&(pl.querySelector('.sh-av,.vt-big')||pl);if(!av){res();return}
    const W=innerWidth,Hh=innerHeight,r=fxRect(av),card=(pl.closest&&pl.closest('.vt-mvc'))||pl,glw=()=>{av.classList.add('fx-hlmv')},L=mvLay(W,Hh,r),B=L.B,cx=L.cx,cy=L.cy,rad=L.rad;
    if(o.lite){mvL(o,card,av,r,L,res,glw);return}
    const F=fxLay('pw-holo fx-top'),Tm=kTm(F),SND=SNDF(Tm),END=6450;setTimeout(()=>{fxDone(F);res()},END);
    const PS=1450,PE=2450,HS=1650,LT=2350,MT=2500,SPOT=2700,REM=4300,FOLD=5300;
    /* todo se oscurece (menos tu tarjeta, que va encima) */
    const dk=kP(F,`width:100%;height:100%;background:radial-gradient(ellipse at ${cx|0}px ${cy|0}px,rgba(2,8,24,.35),rgba(2,8,24,.84) 70%)`);
    kA(dk,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.86},{opacity:0}],{duration:END,easing:CB.io});
    /* el espectacular: azul con rejilla y rayas; se imprime de arriba abajo y al final se dobla en una raya */
    const bb=kP(F,`left:${B.left}px;top:${B.top}px;width:${B.width}px;height:${B.height}px;border-radius:${rad}px;overflow:hidden;transform-origin:${(cx-B.left)|0}px 50%;
      background:repeating-linear-gradient(0deg,rgba(170,220,255,.11) 0 1px,transparent 1px 4px),linear-gradient(90deg,rgba(159,212,255,.09) 1px,transparent 1px) 0 0/32px 32px,linear-gradient(0deg,rgba(159,212,255,.09) 1px,transparent 1px) 0 0/32px 32px,
      radial-gradient(ellipse at 50% 30%,rgba(60,150,255,.32),rgba(18,60,170,.26) 60%,rgba(8,24,80,.44));box-shadow:inset 0 0 50px rgba(47,140,255,.45)`);
    const bnd=kP(bb,`left:0;top:0;width:100%;height:30%;background:linear-gradient(180deg,transparent,rgba(200,235,255,.2),transparent)`);
    kA(bnd,[{transform:'translateY(-100%)'},{transform:'translateY(333%)'}],{duration:1700,iterations:Infinity,easing:CB.io});
    const fold=(el,d)=>[{opacity:1,transform:'scale(1)',offset:FOLD/END},{opacity:1,transform:'scale(1,.012)',offset:(FOLD+320+(d||0))/END,easing:CB.i},{opacity:1,transform:'scale(0,.012)',offset:(FOLD+620+(d||0))/END,easing:CB.i},{opacity:0,transform:'scale(0,.012)'}];
    kA(bb,[{opacity:0,clipPath:'inset(0 0 100% 0)',transform:'scale(1)'},{opacity:0,clipPath:'inset(0 0 100% 0)',offset:PS/END},{opacity:1,clipPath:'inset(0 0 100% 0)',offset:PS/END+.002},{opacity:1,clipPath:'inset(0 0 0% 0)',offset:PE/END,easing:CB.io}].concat(fold(bb).map(f=>Object.assign({clipPath:'inset(0 0 0% 0)'},f))),{duration:END,easing:'linear',fill:'both'});
    const E=eng(F);
    /* tu animalito en grande, de holograma, DETRÁS de tu tarjeta: lo levanta un proyector, de abajo hacia arriba */
    const H=holo(F,av,{band:900,r,nobg:1,rad:r.width/2});artOnly(H.inn);
    H.w.style.transform=`translate(0px,${(L.hy-cy).toFixed(1)}px) scale(${L.k.toFixed(3)})`;
    kA(H.w,[{clipPath:'inset(100% -12% -12% -12%)'},{clipPath:'inset(-12% -12% -12% -12%)'}],{duration:1100,delay:HS,easing:CB.io,fill:'both'});
    flick(H,FOLD-HS,{d:HS,a0:.38,base:.74,dips:[320,900,2100,2900]});
    Tm(FOLD,()=>kA(H.w,[{opacity:.74},{opacity:0}],{duration:300,fill:'forwards'}));
    /* el letrero de neón, arriba: se prende letra por letra con su parpadeo */
    const tx=kP(F,`left:${B.left}px;top:${B.top+6}px;width:${B.width}px;height:${L.HB}px;display:flex;align-items:center;justify-content:center;text-align:center;transform-origin:${(cx-B.left)|0}px ${(B.height/2-6)|0}px;
      font:900 ${L.fs|0}px/1 Rubik,sans-serif;letter-spacing:.08em;color:#fff8d6;text-shadow:0 0 6px ${Y},0 0 16px ${Y},0 0 34px rgba(255,190,40,.8);white-space:nowrap`);
    [...HEAD].forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch===' '?' ':ch;s.style.cssText='display:inline-block;opacity:0';tx.appendChild(s);
      const d=LT+i*(42-i*.6);kA(s,[{opacity:0,filter:'brightness(2.4)'},{opacity:1,offset:.3},{opacity:.25,offset:.42},{opacity:1,offset:.56},{opacity:.6,offset:.66},{opacity:1,filter:'brightness(1)'}],{duration:440,delay:d,easing:'linear',fill:'both'})});
    kA(tx,fold(tx,-40),{duration:END,easing:'linear',fill:'both'});
    /* tu tarjeta de verdad, encima de todo lo del espectacular; encima de ella solo los drones y los flashes */
    const E2=eng(F),cp=real(F,card,E2.c);
    motes(E,B,50,END);
    /* los cuatro drones: de las esquinas de la pantalla a las esquinas del espectacular */
    const CO=[[B.left,B.top],[B.right,B.top],[B.right,B.bottom],[B.left,B.bottom]],FR=[[-80,-80],[W+80,-80],[W+80,Hh+80],[-80,Hh+80]];
    const D=CO.map((c,i)=>({f:path([{t:0,x:FR[i][0],y:FR[i][1]},{t:150+i*90,x:FR[i][0],y:FR[i][1]},{t:1050+i*80,x:c[0],y:c[1],cx:(FR[i][0]+c[0])/2+(i%2?-90:90),cy:(FR[i][1]+c[1])/2,e:E3o},{t:FOLD+250,x:c[0],y:c[1]},{t:END-150,x:FR[(i+2)%4][0]*.2+c[0]*.8,y:-90,e:E3i}],i)}));
    const per=2*(B.width+B.height),fo=t=>t<FOLD?1:Math.max(0,1-(t-FOLD)/300);
    /* aplausómetro: qué tan alto va (sube despacio, en la ovación llega al tope y luego baja) */
    const lvl=t=>t<MT?0:t<REM-500?.18+.42*E3io(CL01((t-MT)/(REM-500-MT))):t<REM?.6+.4*E3o(CL01((t-REM+500)/450)):t<REM+700?1:Math.max(.2,1-(t-REM-700)/600);
    E.at((x,t)=>{if(t>END)return false;const f=fo(t);
      /* el marco: cada lado lo dibuja un láser de su dron al siguiente */
      if(t>1100&&f>0){const u=E3io(CL01((t-1100)/500));x.save();x.setLineDash([per*u,per]);glow(x,()=>rrp(x,B.left,B.top,B.width,B.height,rad),1.8,.95*f,'b');x.restore();
        if(t<1750)D.forEach((d,i)=>{const[px,py]=d.f(t),[qx,qy]=D[(i+1)%4].f(t),a=Math.sin(Math.PI*CL01((t-1100)/650));glow(x,()=>{x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy)},1,.6*a,'l')})}
      /* la línea que imprime el espectacular */
      if(t>=PS&&t<=PE+140){const u=E3io(CL01((t-PS)/(PE-PS))),y=B.top+B.height*u,a=t>PE?1-(t-PE)/140:1;
        glow(x,()=>{x.beginPath();x.moveTo(B.left-20,y);x.lineTo(B.right+20,y)},2.4,a,'b');sprAt(x,'w',B.left-6,y,20,a*.85);sprAt(x,'w',B.right+6,y,20,a*.85);
        for(let k=0;k<2;k++)if(Math.random()<.9)E.q({x:kR(B.left,B.right),y,vx:kR(-40,40),vy:kR(-80,-20),dr:2,life:kR(300,600),s:kR(.7,1.5),c:Math.random()<.25?'y':'w'})}
      /* el proyector: un cono de luz que sale de detrás de tu tarjeta hacia arriba */
      if(t>HS-200&&f>0){const a=CL01((t-HS+200)/400)*f*(.75+.25*Math.sin(t*.011)),by=cy+r.height*.42,ty=L.hy-L.hr*1.02,g=x.createLinearGradient(0,by,0,ty);
        g.addColorStop(0,`rgba(190,228,255,${.38*a})`);g.addColorStop(.6,`rgba(90,165,255,${.12*a})`);g.addColorStop(1,'rgba(47,140,255,0)');
        x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(cx-r.width*.18,by);x.lineTo(cx+r.width*.18,by);x.lineTo(cx+L.hr*1.15,ty);x.lineTo(cx-L.hr*1.15,ty);x.closePath();x.fill()}
      /* los aplausómetros de los lados: barras de foquitos (azules, con la punta amarilla cuando va alto) */
      if(t>MT-100&&f>0){const lv=lvl(t),bot=B.bottom-18,mh=(B.bottom-18)-(B.top+L.HB+26);
        L.pn.forEach((p,pi)=>{const n=7,pw=p.r-p.l,bw=pw/(n*1.55),gp=(pw-bw*n)/(n-1),sg=Math.max(6,Math.min(10,mh/22)),ns=Math.floor(mh/sg);
          for(let i=0;i<n;i++){const bx=p.l+i*(bw+gp),z=.62+.38*(.5+.5*Math.sin(t*.012*(1+i*.21)+i*1.7+pi*2.3)),hgt=Math.round(ns*Math.min(1,lv*z*(lv>.98?1/z:1)));
            x.globalCompositeOperation='lighter';for(let s=0;s<hgt;s++){const top=s>=ns-3;x.globalAlpha=f*(top?.95:.55+.35*(s/ns));x.fillStyle=top?'#ffe680':s>ns*.6?'#bfe4ff':'#5aa8ff';x.fillRect(bx,bot-(s+1)*sg+1.5,bw,sg-2.5)}
            if(hgt>0)sprAt(x,hgt>=ns-3?'y':'b',bx+bw/2,bot-hgt*sg,bw*1.1,f*.55)}
          if(t>REM-100&&t<REM+900)for(let k=0;k<2;k++)if(Math.random()<.35)E.q({x:kR(p.l,p.r),y:B.top+L.HB+kR(20,60),vx:kR(-30,30),vy:kR(-60,-10),dr:1.8,life:kR(400,800),s:kR(1.6,3),c:'y',st:1})})}
      /* los foquitos del marco que corren (amarillo) */
      if(t>SPOT-300&&f>0){const on=CL01((t-SPOT+300)/300)*f,n=Math.round(per/28),sp=t>REM&&t<REM+800?55:110;for(let i=0;i<n;i++){const s=i/n*per;let px,py;
          if(s<B.width){px=B.left+s;py=B.top}else if(s<B.width+B.height){px=B.right;py=B.top+s-B.width}else if(s<2*B.width+B.height){px=B.right-(s-B.width-B.height);py=B.bottom}else{px=B.left;py=B.bottom-(s-2*B.width-B.height)}
          const lit=((i+Math.floor(t/sp))%3)===0;sprAt(x,lit?'y':'b',px,py,lit?10:5,on*(lit?.95:.35))}}
      /* dos reflectores que barren el cielo desde abajo; en la ovación se juntan sobre ti */
      if(t>SPOT&&t<FOLD+200){const a=Math.min(CL01((t-SPOT)/300),CL01((FOLD+200-t)/300)),cv=t<REM-450?0:t<REM?E3io((t-REM+450)/450):t<REM+700?1:1-E3io(CL01((t-REM-700)/500));
        [[B.left+B.width*.1,-1],[B.right-B.width*.1,1]].forEach(([bx,sg],i)=>{const by=Hh+10,sw=-Math.PI/2+sg*(.42*Math.sin((t-SPOT)*.0019+i*1.7)-.1),to=Math.atan2(cy-by,cx-bx),ang=sw+(to-sw)*cv,Lb=Hh*1.2,w=.06+.02*cv;
          const g=x.createLinearGradient(bx,by,bx+Math.cos(ang)*Lb,by+Math.sin(ang)*Lb);g.addColorStop(0,`rgba(255,248,210,${(.46+.2*cv)*a})`);g.addColorStop(.55,`rgba(255,232,130,${(.14+.08*cv)*a})`);g.addColorStop(1,'rgba(255,225,77,0)');
          x.globalCompositeOperation='lighter';x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(bx,by);x.lineTo(bx+Math.cos(ang-w)*Lb,by+Math.sin(ang-w)*Lb);x.lineTo(bx+Math.cos(ang+w)*Lb,by+Math.sin(ang+w)*Lb);x.closePath();x.fill();sprAt(x,'y',bx,by-6,46,.7*a)})}
      /* se guarda: la raya de luz que se va encogiendo hacia tu tarjeta */
      if(t>FOLD+200&&t<FOLD+900){const u=CL01((t-FOLD-200)/600),hw=B.width/2*(1-E3i(CL01((t-FOLD-320)/300))),yy=B.top+B.height/2+(cy-(B.top+B.height/2))*E3io(CL01((t-FOLD-500)/400)),a=1-CL01((u-.8)/.2);
        glow(x,()=>{x.beginPath();x.moveTo(cx-hw,yy);x.lineTo(cx+hw,yy)},2.4,a,'b');sprAt(x,'w',cx,yy,40+60*(1-u),a*.8)}
      return true});
    /* drones y flashes de cámara (encima de tu tarjeta) */
    const FL=[];for(let i=0;i<24;i++){const side=i%2?1:-1,fx=cx+side*kR(r.width*.75,W*.48),fy=kR(B.bottom-30,Hh*.96);FL.push({t:REM+kR(-80,1050)*Math.pow(i/24,.7),x:Math.max(10,Math.min(W-10,fx)),y:fy,s:kR(10,22)})}
    E2.at((x,t)=>{if(t>END)return false;const lens=CL01((t-1000)/260)*(t<FOLD?1:Math.max(0,1-(t-FOLD)/200));D.forEach((d,i)=>{const[px,py]=d.f(t);drawDrone(x,px,py,t+i*250,lens,t>REM&&t<REM+300?1-(t-REM)/300:0,2)});
      FL.forEach(q=>{const u=(t-q.t)/170;if(u<0||u>1)return;star(x,q.x,q.y,q.s*(1-u*.4),1-u,u<.35?'w':'y');sprAt(x,'w',q.x,q.y,q.s*4,(1-u)*.5)});return true});
    /* ¡la ovación! (el final propio: sin el destello de siempre) */
    Tm(REM,()=>{pop(cp,1.06,700);burst(E2,cx,cy-r.height*.2,26,{rx:r.width*.45,ry:r.height*.35,v0:80,v1:260,yy:.75});
      E2.at((x,t)=>{if(t>900)return false;const u=t/900;sprAt(x,'y',cx,cy,r.width*(.6+.5*E5o(u)),(1-u)*.5);glow(x,()=>{x.beginPath();x.arc(cx,cy,r.width*.55+r.width*.5*E5o(u),0,6.283)},1.6*(1-u)+.4,(1-u)*.8,'y');return true})});
    Tm(FOLD+880,()=>{glw();burst(E2,cx,cy,22,{rx:r.width*.3,ry:r.height*.3,v0:60,v1:220,yy:.6});kA(cp,[{filter:'brightness(2.2) drop-shadow(0 0 18px #9fd4ff)'},{filter:'brightness(1) drop-shadow(0 0 0 rgba(47,140,255,0))'}],{duration:500,fill:'forwards'})});
    SND('llegan',150,.9);SND('enciende',1000,.8);SND('escaneo',PS-40,.7);SND('imprime',LT-100,.8);SND('destello',REM,1.1);SND('sale',FOLD+150,.6);SND('chispa',FOLD+880,.8)})}
  /* MVP ligero (teles viejas y modo ligero): la misma historia con piezas que solo se mueven con transform y opacity: el marco que
     se dibuja por lados, el espectacular, el holograma gigante detrás de tu tarjeta (copia con un velo azul de rayitas), el neón letra
     por letra, aplausómetros, reflectores que giran, los flashes de la ovación y se dobla en tu tarjeta */
  function mvL(o,card,av,r,L,res,glw){const F=fxLay('pw-holo fx-top'),SND=SNDF(kTm(F)),END=5600,B=L.B,cx=L.cx,cy=L.cy,W=innerWidth,Hh=innerHeight,FOLD=4500,REM=3500;setTimeout(()=>{fxDone(F);res()},END);
    const ok=(el,K,o2)=>kA(el,K,Object.assign({duration:END,easing:'linear',fill:'both'},o2||{}));
    const dk=kP(F,'width:100%;height:100%;background:rgba(2,8,24,.7)');ok(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.86},{opacity:0}]);
    /* todo lo del espectacular va en un grupo que al final se dobla */
    const g=kP(F,`left:${B.left}px;top:${B.top}px;width:${B.width}px;height:${B.height}px;transform-origin:${(cx-B.left)|0}px 50%`);
    ok(g,[{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(1)',offset:FOLD/END},{opacity:1,transform:'scale(1,.02)',offset:(FOLD+300)/END},{opacity:1,transform:'scale(0,.02)',offset:(FOLD+560)/END},{opacity:0,transform:'scale(0,.02)'}]);
    const bg=kP(g,`left:0;top:0;width:100%;height:100%;border-radius:${L.rad}px;background:repeating-linear-gradient(0deg,rgba(200,235,255,.12) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(50,130,255,.42),rgba(14,50,150,.5));box-shadow:inset 0 0 40px rgba(47,140,255,.5)`);
    ok(bg,[{opacity:0},{opacity:0,offset:800/END},{opacity:1,offset:1300/END},{opacity:1}]);
    /* el marco se dibuja: arriba → derecha → abajo → izquierda */
    const bar=(css,K,d)=>{const b=kP(g,`${css};background:${CW};box-shadow:0 0 10px ${C},0 0 3px #fff`);kA(b,K,{duration:220,delay:d,easing:CB.io,fill:'both'})};
    bar('left:0;top:-2px;width:100%;height:4px;transform-origin:0 50%',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],300);
    bar('right:-2px;top:0;width:4px;height:100%;transform-origin:50% 0',[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],520);
    bar('left:0;bottom:-2px;width:100%;height:4px;transform-origin:100% 50%',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],740);
    bar('left:-2px;top:0;width:4px;height:100%;transform-origin:50% 100%',[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],960);
    /* reflectores: dos conos que giran desde abajo y en la ovación apuntan a ti */
    [[B.left+B.width*.1,-1],[B.right-B.width*.1,1]].forEach(([bx,sg])=>{const Lb=Hh*1.15,wd=Lb*.16,rf=kP(F,`left:${bx-wd/2}px;top:${Hh+10-Lb}px;width:${wd}px;height:${Lb}px;transform-origin:50% 100%;clip-path:polygon(0 0,100% 0,52% 100%,48% 100%);background:linear-gradient(0deg,rgba(255,240,170,.62),rgba(255,226,110,.2) 55%,rgba(255,225,77,0))`);
      const to=(Math.atan2(cy-(Hh+10),cx-bx)+Math.PI/2)*180/Math.PI,a0=sg*-14,a1=sg*22;F.insertBefore(rf,g);
      ok(rf,[{opacity:0,transform:`rotate(${a0}deg)`},{opacity:0,transform:`rotate(${a0}deg)`,offset:1500/END},{opacity:1,transform:`rotate(${a1}deg)`,offset:2300/END},{opacity:1,transform:`rotate(${a0}deg)`,offset:3000/END},{opacity:1,transform:`rotate(${to}deg)`,offset:REM/END},{opacity:1,transform:`rotate(${to}deg)`,offset:(REM+600)/END},{opacity:0,transform:`rotate(${a1}deg)`,offset:FOLD/END},{opacity:0,transform:`rotate(${a1}deg)`}],{easing:'ease-in-out'})});
    /* el letrero de neón */
    const tx=kP(g,`left:0;top:6px;width:100%;height:${L.HB}px;display:flex;align-items:center;justify-content:center;font:900 ${L.fs|0}px/1 Rubik,sans-serif;letter-spacing:.08em;color:#fff8d6;text-shadow:0 0 8px ${Y},0 0 22px rgba(255,190,40,.85);white-space:nowrap`);
    [...HEAD].forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch===' '?' ':ch;s.style.cssText='display:inline-block;opacity:0';tx.appendChild(s);
      kA(s,[{opacity:0},{opacity:1,offset:.3},{opacity:.25,offset:.45},{opacity:1}],{duration:380,delay:1500+i*40,easing:'linear',fill:'both'})});
    /* aplausómetros: barras que suben y en la ovación llegan al tope */
    L.pn.forEach(p=>{const n=6,pw=p.r-p.l,bw=pw/(n*1.6),gp=(pw-bw*n)/(n-1),mh=(B.bottom-18)-(B.top+L.HB+26);
      for(let i=0;i<n;i++){const b=kP(g,`left:${p.l-B.left+i*(bw+gp)}px;top:${B.bottom-18-mh-B.top}px;width:${bw}px;height:${mh}px;transform-origin:50% 100%;background:repeating-linear-gradient(0deg,#5aa8ff 0 6px,transparent 6px 9px);box-shadow:0 -3px 0 ${Y}`),h1=.25+.2*Math.random(),h2=.45+.3*Math.random();
        ok(b,[{transform:'scaleY(0)'},{transform:'scaleY(0)',offset:1800/END},{transform:`scaleY(${h1.toFixed(2)})`,offset:2200/END},{transform:`scaleY(${h2.toFixed(2)})`,offset:2700/END},{transform:`scaleY(${h1.toFixed(2)})`,offset:3000/END},{transform:'scaleY(1)',offset:REM/END},{transform:'scaleY(.9)',offset:(REM+300)/END},{transform:'scaleY(1)',offset:(REM+600)/END},{transform:'scaleY(.3)',offset:FOLD/END},{transform:'scaleY(.3)'}],{easing:'ease-in-out'})}});
    /* el holograma gigante detrás de tu tarjeta (copia con velo azul de rayitas) */
    const hw=r.width*L.k,hh=r.height*L.k,ho=kP(F,`left:${cx-hw/2}px;top:${L.hy-hh/2}px;width:${hw}px;height:${hh}px;border-radius:50%;overflow:hidden;transform-origin:50% 100%;filter:drop-shadow(0 0 10px rgba(47,140,255,.8))`),hc=fxClone(av,r,1);
    hc.style.left='0';hc.style.top='0';hc.style.transform=`scale(${L.k.toFixed(3)})`;hc.style.transformOrigin='0 0';hc.style.filter='grayscale(1) brightness(1.15) sepia(1) hue-rotate(178deg) saturate(3.2)';artOnly(hc);ho.appendChild(hc);
    kP(ho,`left:0;top:0;width:100%;height:100%;background:repeating-linear-gradient(0deg,rgba(200,235,255,.22) 0 2px,transparent 2px 6px)`);
    ok(ho,[{opacity:0,transform:'translateY(30px) scaleY(.2)'},{opacity:0,transform:'translateY(30px) scaleY(.2)',offset:1500/END},{opacity:.7,transform:'translateY(0) scaleY(1)',offset:2300/END},{opacity:.45,offset:2400/END},{opacity:.7,offset:2480/END},{opacity:.7,transform:'translateY(0) scaleY(1)',offset:FOLD/END},{opacity:0,transform:'translateY(0) scaleY(1)',offset:(FOLD+300)/END},{opacity:0}]);
    /* tu tarjeta encima */
    const cp=real(F,card);
    /* los flashes de cámara de la ovación */
    for(let i=0;i<14;i++){const side=i%2?1:-1,x=Math.max(10,Math.min(W-10,cx+side*kR(r.width*.75,W*.46))),y=kR(B.bottom-30,Hh*.95),s=kR(16,30),q=kP(F,`left:${x-s}px;top:${y-s}px;width:${s*2}px;height:${s*2}px;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.85) 18%,rgba(200,230,255,.25) 45%,rgba(200,230,255,0) 70%)`),d=REM+Math.pow(i/14,.7)*900;
      kA(q,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.2},{opacity:0,transform:'scale(.7)'}],{duration:200,delay:d,easing:'linear',fill:'both'})}
    setTimeout(()=>{if(F.isConnected)kA(cp,[{transform:'scale(1)'},{transform:'scale(1.06)',offset:.3},{transform:'scale(1)'}],{duration:620,easing:CB.o})},REM);
    setTimeout(glw,FOLD+560);SND('enciende',0,.8);SND('destello',REM,1);SND('sale',FOLD,.5)}

  /* ===== BURBUJA «Ventana flotante» (bu_holo; el dibujo es CSS en cmd.css, .bu-holo). Al mandar, en la tele y la vitrina además
     una línea de luz la imprime de abajo arriba con chispitas y un destellito al quedar ===== */
  function bu(p){if(!p||fxLite())return;const F=fxLay('pw-holo'),E=eng(F),r=fxRect(p),D=420;setTimeout(()=>fxDone(F),1400);
    E.at((x,t)=>{if(t>D+500)return false;const u=E3io(CL01(t/D)),y=r.bottom-r.height*u,a=t>D?Math.max(0,1-(t-D)/160):1;
      if(a>0){glow(x,()=>{x.beginPath();x.moveTo(r.left-8,y);x.lineTo(r.right+8,y)},1.4,a,'b');sprAt(x,'w',r.left-2,y,10,a*.8);sprAt(x,'w',r.right+2,y,10,a*.8);if(Math.random()<.8)E.q({x:kR(r.left,r.right),y,vx:kR(-30,30),vy:kR(-50,-10),dr:2.4,life:kR(240,420),s:kR(.6,1.2),c:Math.random()<.25?'y':'w'})}
      if(t>D&&t<D+300){const v=(t-D)/300;star(x,r.right-6,r.top+4,2.2*(1-v)+.5,1-v,'y')}return true});
    kSnd('holo:imprime',0,.5)}

  return{ce:'ce_holo',entMs:3900,entLms:3200,st,mv,ent,wr,bu,buId:'bu_holo'}})();

Object.keys(FXP).forEach(k=>{const P=FXP[k];if(!P||!P.ent||!P.ce||!window.ENT||!ENT.X)return;const f=(F,el,ms,o,lite)=>P.ent(F,el,ms,o||{},lite);f.ms=P.entMs||3600;f.lms=P.entLms||0;ENT.X[P.ce.replace(/^ce_/,'')]=f});
window.__j.fxp=FXP;
