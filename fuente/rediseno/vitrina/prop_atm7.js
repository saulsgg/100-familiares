/* PROPUESTA para el set «Atemporal», variante B «Tiempo borrado» (dic 2026, 7.ª ronda). No es parte del juego: se carga encima de
   juego.html para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py atm7 fuente/rediseno/vitrina/prop_atm7.js).
   El dueño probó la idea azul de los cortes y el vidrio («solo tiene un ataque») y se quedó con esta: «ve mejorándolo mucho más».
   Sobre la 6.ª ronda (el vacío es el FONDO y las cosas siguen a color; lo que se mueve brinca en fotogramas sueltos con estela roja):
   - el tiempo borrado se abre con un DESGARRE de orillas dentadas que brillan (rip), ya no con una franja recta;
   - adentro EL TIEMPO CORRE: estrellas que pasan como rayas desde donde se abrió (stream; en la remontada cada vez más rápido);
   - los demás SIGUEN EN LO SUYO sin darse cuenta (brincan y dejan su estela): los de la sala, el marcador del otro equipo;
   - al regresar el tiempo LA DIMENSIÓN SE ROMPE: le corren grietas carmesí y cae en pedazos, y debajo ya pasó (vcrack);
   - la entrada también empieza VIENDO EL FUTURO (como el robo). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kC,kP,kA,fxLay,fxDone,fxRect,fxClone}=K;
  const CR='#e3173f',CRL='#ff6b86',CRW='#ffd6de',MG='#c2185b',PU='#7a1fa2',GD='#ffb627',TQ='#8fe9df';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const pad=(r,p,q)=>({left:r.left-p,top:r.top-(q==null?p:q),width:r.width+p*2,height:r.height+(q==null?p:q)*2});
  const rel=(r,R)=>({left:r.left-R.left,top:r.top-R.top,width:r.width,height:r.height});
  const px=v=>typeof v==='number'?v+'px':v;
  const ring=(F,x,y,c,s,dur,d,w)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:${w||2}px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    kA(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||500,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});return e};
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const W8=ms=>VIT.wait(ms);
  const radOf=(el,d)=>{const v=getComputedStyle(el).borderRadius;return v&&v!=='0px'?v:(d||'12px')};
  /* destello de colores separados (rojo/cian) al aparecer de golpe */
  const chroma=(el,ms,big)=>{const d=big?5:3;kA(el,[{filter:`drop-shadow(${d}px 0 0 rgba(255,40,80,.95)) drop-shadow(-${d*2}px 0 0 rgba(120,220,255,.7)) drop-shadow(0 0 12px ${CR})`},{filter:'drop-shadow(0 0 0 rgba(255,40,80,0)) drop-shadow(0 0 0 rgba(120,220,255,0)) drop-shadow(0 0 0 rgba(227,23,63,0))'}],{duration:ms||420,easing:'ease-out',fill:'none'})};
  /* ========================================================================================================================
     LA DIMENSIÓN ROJA (5.ª ronda: «más detalle»). Texturas hechas una vez con ruido que se repite sin costuras: nebulosa carmesí
     con vetas rosas y zonas moradas, y dos capas de estrellas. dimEl() = un pedazo de esa dimensión (se mueve despacio, cada capa a
     su paso). wire() = cómo se ven las cosas en el tiempo borrado: solo sus contornos de luz (filtro que saca las orillas).
     ======================================================================================================================== */
  const RND=(s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646})(91371);
  const vno=P=>{const g=new Float32Array(P*P).map(()=>RND());return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,X0=((xi%P)+P)%P,Y0=((yi%P)+P)%P,X1=(X0+1)%P,Y1=(Y0+1)%P,
    a=g[Y0*P+X0],b=g[Y0*P+X1],c=g[Y1*P+X0],d=g[Y1*P+X1],sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}};
  const fbm=(N,P0,oc)=>{const L=[...Array(oc)].map((_,o)=>vno(P0<<o));return(x,y)=>{let s=0,a=1,t=0;for(let o=0;o<oc;o++){const P=P0<<o;s+=a*L[o](x/N*P,y/N*P);t+=a;a*=.52}return s/t}};
  const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const TEX=(()=>{const N=320,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),D=im.data;
    const n1=fbm(N,4,5),n2=fbm(N,2,4),n3=fbm(N,5,4),n4=fbm(N,3,3);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=n1(i,j),h=n2(i,j),r=1-Math.abs(2*n3(i,j)-1),f=Math.pow(r,13),w=n4(i,j);
      const d=ss(.36,.72,a),hi=ss(.58,.82,a),pu=ss(.4,.66,h);
      let R=14+(150-14)*d,G=0+(8)*d,B=8+(40-8)*d;R+=(-60)*pu*d;G+=(10)*pu*d;B+=(110)*pu*d;
      R+=(215-R)*hi*.6;G+=(30-G)*hi*.6;B+=(95-B)*hi*.6;const k=f*(.3+d*.7)*(.5+w*.7);R+=(255-R)*k*.8;G+=(150-G)*k*.7;B+=(185-B)*k*.75;
      const o=(j*N+i)*4;D[o]=R;D[o+1]=G;D[o+2]=B;D[o+3]=255}
    x.putImageData(im,0,0);const neb=cv.toDataURL('image/webp',.9);
    const star=(n,sz,big)=>{const c=document.createElement('canvas');c.width=c.height=sz;const y=c.getContext('2d');
      const dot=(X,Y,s,col,gl)=>{for(const ox of[-sz,0,sz])for(const oy of[-sz,0,sz]){const px=X+ox,py=Y+oy;if(px<-20||py<-20||px>sz+20||py>sz+20)continue;
        const g=y.createRadialGradient(px,py,0,px,py,s*gl);g.addColorStop(0,col);g.addColorStop(.25,col.replace(/[\d.]+\)$/,'.45)'));g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));y.fillStyle=g;y.beginPath();y.arc(px,py,s*gl,0,7);y.fill();
        y.fillStyle='rgba(255,255,255,.95)';y.beginPath();y.arc(px,py,s*.5,0,7);y.fill();
        if(big&&s>1.5){y.strokeStyle='rgba(255,230,236,.75)';y.lineWidth=.8;y.beginPath();y.moveTo(px-s*4,py);y.lineTo(px+s*4,py);y.moveTo(px,py-s*4);y.lineTo(px,py+s*4);y.stroke()}}};
      for(let k=0;k<n;k++){const s=big?.7+RND()*1.6:.5+RND()*.9;dot(RND()*sz,RND()*sz,s,RND()<.35?'rgba(255,107,134,.9)':'rgba(255,214,222,.9)',big?4:3)}return c.toDataURL()};
    return{neb,s1:star(70,256,0),s2:star(14,256,1)}})();
  /* un pedazo de la dimensión roja; sc = escala de las texturas (1 = pantalla, menos en cosas chicas) */
  /* la nebulosa va QUIETA (así lo que va encima no se vuelve a dibujar en cada cuadro, que es lo que trababa) y las estrellas grandes
     se mueven en su propia capa ENCIMA (starL), que la tarjeta de video mueve sola */
  const dimEl=(par,css,sc)=>{sc=sc||1;const a=Math.round(300*sc),b=Math.round(180*sc);
    return kP(par,`background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 45%,rgba(10,0,8,.55)),url(${TEX.s1}) ${kR(0,180)|0}px ${kR(0,180)|0}px/${b}px,url(${TEX.neb}) ${kR(0,300)|0}px ${kR(0,300)|0}px/${a}px;background-color:#16000a;`+(css||''))};
  const starL=(par,sc,ms)=>{sc=sc||1;const c=Math.round(260*sc),e=kP(par,`left:-25%;top:-25%;width:150%;height:150%;background:url(${TEX.s2}) ${kR(0,260)|0}px ${kR(0,260)|0}px/${c}px,url(${TEX.s1}) 0 0/${Math.round(240*sc)}px`);
    kA(e,[{transform:'translate(0,0)'},{transform:`translate(${f2(-36*sc*(ms||3000)/3000)}px,${f2(14*sc*(ms||3000)/3000)}px)`}],{duration:ms||3000,easing:'linear',fill:'forwards'});par.__st=e;return e};
  /* el filtro de contornos (las cosas en el tiempo borrado son solo líneas de luz) */
  (()=>{if(document.getElementById('a6w'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.style.cssText='position:absolute;width:0;height:0';
    s.innerHTML=`<filter id="a6w" x="-6%" y="-10%" width="112%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".21 .385 .105 .3 0 .21 .385 .105 .3 0 .21 .385 .105 .3 0 0 0 0 0 1" result="L"/>
      <feGaussianBlur in="L" stdDeviation=".6" result="Lb"/><feConvolveMatrix in="Lb" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="E"/>
      <feColorMatrix in="E" type="matrix" values="0 0 0 0 1 0 0 0 0 .92 0 0 0 0 .95 3.2 0 0 0 0" result="W"/><feGaussianBlur in="W" stdDeviation="2.2" result="Bl"/>
      <feColorMatrix in="Bl" type="matrix" values="0 0 0 0 1 0 0 0 0 .12 0 0 0 0 .3 0 0 0 1.8 0" result="G"/><feMerge><feMergeNode in="G"/><feMergeNode in="W"/><feMergeNode in="W"/></feMerge></filter>`;document.body.appendChild(s)})();
  const wire=(par,el,r,t)=>{r=r||fxRect(el);const g=fxClone(el,r);g.style.filter='url(#a6w)';if(t){if(!g.__k||Math.abs(g.__k-1)<.001)g.style.transformOrigin='50% 50%';g.style.transform=(g.style.transform&&g.style.transform!=='none'?g.style.transform+' ':'')+t}if(par.__st&&par.__st.parentNode===par)par.insertBefore(g,par.__st);else par.appendChild(g);return g};
  /* ===== entrar y salir del tiempo borrado (sin rayos) ===== */
  /* EL CORTE: una línea de luz con las puntas afiladas (blanca con brillo carmesí) que se dibuja de un jalón y luego se adelgaza */
  const corte=(F,x1,y1,x2,y2,o)=>{o=o||{};const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),w=o.w||4,h=Math.ceil(w*3+8),ms=o.ms||90;
    const lens=(ww,fill,op)=>`<path d="M0 ${h} Q${f2(L*.5)} ${f2(h-ww)} ${f2(L)} ${h} Q${f2(L*.5)} ${f2(h+ww)} 0 ${h}Z" fill="${fill}" opacity="${op}"/>`;
    const e=kP(F,`left:${f2(x1)}px;top:${f2(y1-h)}px;width:${f2(L)}px;height:${h*2}px;transform-origin:0 50%;transform:rotate(${f2(a)}rad);filter:drop-shadow(0 0 ${f2(w*1.6)}px ${CR}) drop-shadow(0 0 2px #fff)`,
      svgNS(f2(L),h*2,`0 0 ${f2(L)} ${h*2}`,lens(w*2.4,CRL,.5)+lens(w,'#fff',1),'display:block;overflow:visible;transform-origin:50% 50%'));
    kA(e,[{clipPath:'inset(-60% 100% -60% 0)'},{clipPath:'inset(-60% 0% -60% 0)'}],{duration:ms,easing:'linear',fill:'forwards'});
    kA(e.firstChild,[{transform:'scaleY(1)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.2},{transform:'scaleY(.12)',opacity:.85,offset:.6},{transform:'scaleY(.03)',opacity:0}],{duration:o.hold||380,delay:ms,easing:'ease-in',fill:'both'});
    const t=kP(F,`left:${f2(x1-16)}px;top:${f2(y1-16)}px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle,#fff 0 16%,rgba(255,107,134,.85) 38%,rgba(227,23,63,0) 70%)`);
    kA(t,[{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${f2(x2-x1)}px,${f2(y2-y1)}px) scale(1.3)`,opacity:1,offset:ms/(ms+110)},{transform:`translate(${f2(x2-x1)}px,${f2(y2-y1)}px) scale(.2)`,opacity:0}],{duration:ms+110,easing:'linear',fill:'forwards'});
    return e};
  /* el parpadeo que invierte los colores (un instante) */
  const inv=(F,r,rad,ms)=>{const f='invert(1) hue-rotate(180deg) saturate(1.5)',e=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${px(rad||0)};backdrop-filter:${f};-webkit-backdrop-filter:${f}`);later(F,ms||70,()=>e.remove());return e};
  /* una ventana a la dimensión roja con la forma de r (sus esquinas); lo de adentro va en coordenadas de la ventana */
  const win=(F,r,rad,o)=>{o=o||{};const w=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(r.width)}px;height:${f2(r.height)}px;border-radius:${px(rad||0)};overflow:hidden;box-shadow:0 0 0 1.5px rgba(255,107,134,.85),0 0 16px rgba(227,23,63,.7)`);
    dimEl(w,'left:0;top:0;width:100%;height:100%',o.sc||1);starL(w,o.sc||1,o.ms||3000);return w};
  /* al regresar: pedazos de la dimensión roja que se desprenden de las orillas y se van */
  const shards=(F,r,n,o)=>{o=o||{};const cx=r.left+r.width/2,cy=r.top+r.height/2,sz=o.s||1;
    for(let i=0;i<n;i++){const sd=i%4;let X,Y;if(sd<2){X=r.left+kR(.05,.95)*r.width;Y=sd?r.top:r.top+r.height}else{X=sd>2?r.left:r.left+r.width;Y=r.top+kR(.1,.9)*r.height}
      const s=kR(12,28)*sz,a=Math.atan2(Y-cy,X-cx)+kR(-.5,.5),go=kR(36,96)*sz,tri=`${kR(0,40)|0}% 0,100% ${kR(20,60)|0}%,${kR(20,70)|0}% 100%,0 ${kR(30,80)|0}%`;
      const e=kP(F,`left:${f2(X-s/2)}px;top:${f2(Y-s/2)}px;width:${f2(s)}px;height:${f2(s)}px;background:linear-gradient(${kR(0,360)|0}deg,rgba(255,214,222,0) 55%,rgba(255,214,222,.9)),url(${TEX.neb}) ${kR(0,300)|0}px ${kR(0,300)|0}px/150px;clip-path:polygon(${tri})`);
      kA(e,[{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1},{transform:`translate(${f2(Math.cos(a)*go)}px,${f2(Math.sin(a)*go+kR(8,36)*sz)}px) rotate(${kR(-200,200)|0}deg) scale(.35)`,opacity:0}],{duration:kR(380,640),easing:'cubic-bezier(.15,.7,.4,1)',fill:'forwards'})}};
  /* se abre desde un punto (círculo que crece) */
  const openAt=(w,cx,cy,R,ms)=>kA(w,[{clipPath:`circle(0px at ${f2(cx)}px ${f2(cy)}px)`},{clipPath:`circle(${f2(R)}px at ${f2(cx)}px ${f2(cy)}px)`}],{duration:ms||240,easing:'cubic-bezier(.3,.6,.4,1)',fill:'forwards'});
  css.textContent+=`.pa6-tiB{display:inline-block;background:radial-gradient(circle,#fff 0 1px,rgba(255,255,255,0) 1.6px) 0 0/23px 19px,radial-gradient(circle,${CRW} 0 1px,rgba(255,214,222,0) 1.6px) 7px 9px/31px 27px,
        repeating-linear-gradient(100deg,${PU} 0,${MG} 60px,${CR} 95px,${CRL} 120px,${MG} 150px,${PU} 200px);
      -webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-stroke:1px rgba(255,214,222,.55);
      animation:pa6TiB 4s linear infinite,pa6TiBs 4s steps(1,end) infinite}
    @keyframes pa6TiB{0%{background-position:0 0,7px 9px,0 0}100%{background-position:-46px 38px,-55px 63px,-200px 0}}
    @keyframes pa6TiBs{0%,66%{opacity:1;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}67%,70%{opacity:0;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}
      71%{opacity:1;transform:translateX(16px);filter:drop-shadow(-16px 0 0 rgba(255,107,134,.5)) drop-shadow(5px 0 0 rgba(120,220,255,.6))}75%{opacity:1;transform:translateX(16px);filter:drop-shadow(-8px 0 0 rgba(255,107,134,.25)) drop-shadow(0 0 12px ${CR})}
      78%,100%{opacity:1;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}}`;
  const fondoB=()=>{const T=5,J=.62,q=f2,N=8;
    const mv=(dx,dy,jx,jy)=>{const v=[],kt=[];for(let k=0;k<N;k++){const bx=k*(dx+jx),by=k*(dy+jy);v.push(`${q(bx)} ${q(by)}`,`${q(bx+dx*J)} ${q(by+dy*J)}`,`${q(bx+dx*J+jx)} ${q(by+dy*J+jy)}`);kt.push(q(k/N),q((k+J)/N),q((k+J)/N))}
      v.push(`${q(N*(dx+jx))} ${q(N*(dy+jy))}`);kt.push(1);return`<animateTransform attributeName="patternTransform" type="translate" values="${v.join(';')}" keyTimes="${kt.join(';')}" dur="${N*T}s" repeatCount="indefinite"/>`};
    let st='';
    for(let i=0;i<18;i++){const a=i*2.39996,d0=4+(i*7)%18,d1=d0+74,x0=60+Math.cos(a)*d0,y0=60+Math.sin(a)*d0,x1=60+Math.cos(a)*d1,y1=60+Math.sin(a)*d1,r=.45+(i%3)*.35,c=i%4?CRW:'#fff',b=q(-((i*1.37)%T));
      const A=(at,v)=>`<animate attributeName="${at}" values="${v}" dur="${T}s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".55 0 1 1"/>`;
      st+=`<circle r="${r}" fill="${c}">${A('cx',`${q(x0)};${q(x1)}`)}${A('cy',`${q(y0)};${q(y1)}`)}<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.85;1" dur="${T}s" begin="${b}s" repeatCount="indefinite"/></circle>`}
    const x1=-6,y1=92,x2=126,y2=26,LL=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,j0=J-.02;
    const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
    return [`<pattern id="fg-a5n" patternUnits="userSpaceOnUse" width="120" height="120"><image href="${TEX.neb}" width="120" height="120" preserveAspectRatio="none"/>${mv(-10,0,-5,0)}</pattern>`+
        `<pattern id="fg-a5s1" patternUnits="userSpaceOnUse" width="80" height="80"><image href="${TEX.s1}" width="80" height="80"/>${mv(-12,6,-8,4)}</pattern>`+
        `<pattern id="fg-a5s2" patternUnits="userSpaceOnUse" width="120" height="120"><image href="${TEX.s2}" width="120" height="120"/>${mv(-9,9,-6,6)}</pattern>`+
        `<radialGradient id="fg-a5v" cx=".5" cy=".5" r=".62"><stop offset=".55" stop-color="#0a0006" stop-opacity="0"/><stop offset="1" stop-color="#0a0006" stop-opacity=".7"/></radialGradient>`,'url(#fg-a5n)',
      `<rect width="120" height="120" fill="url(#fg-a5s1)"/><rect width="120" height="120" fill="url(#fg-a5s2)"/>${st}<rect width="120" height="120" fill="url(#fg-a5v)"/>`+
      `<g transform="translate(${x1} ${y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(J+.03)};${q(J+.07)};1`,T)}<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .1;1 .1" keyTimes="0;${q(j0)};${J};${q(J+.06)};1" dur="${T}s" repeatCount="indefinite"/>${lens(4.5,CR,.4)}${lens(2.6,CRL,.6)}${lens(1.1,'#fff',1)}</g></g>`+
      `<rect width="120" height="120" fill="${CRL}" opacity="0">${AN('opacity','0;0;.4;0;0',`0;${J};${J};${q(J+.05)};1`,T)}</rect>`]};
  const WC=['#ff2d8a','#5a1f86','#1fd1c1','#ffb627'],WLB=['×1','×2','×1','×3','×1','×2','×1','×4'];
  css.textContent+='@keyframes pa6spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}';
  const wheelHTML=()=>{const R=170,P=a=>`${f2(Math.cos(a*Math.PI/180)*R)} ${f2(Math.sin(a*Math.PI/180)*R)}`;let s='';
    for(let i=0;i<8;i++){const a0=i*45-112.5,a1=a0+45,am=a0+22.5,lx=Math.cos(am*Math.PI/180)*112,ly=Math.sin(am*Math.PI/180)*112;
      s+=`<svg class="pa6-sl" data-a="${am}" viewBox="-190 -190 380 380" style="position:absolute;left:0;top:0;width:380px;height:380px;overflow:visible"><path d="M0 0 L${P(a0)} A${R} ${R} 0 0 1 ${P(a1)} Z" fill="${WC[i%4]}" stroke="#fff5f8" stroke-width="4" stroke-linejoin="round"/>`+
        `<text x="${f2(lx)}" y="${f2(ly)}" transform="rotate(${f2(am+90)} ${f2(lx)} ${f2(ly)})" text-anchor="middle" dominant-baseline="central" font-family="Rubik,sans-serif" font-weight="900" font-size="34" fill="#fff">${WLB[i]}</text></svg>`}
    return `<div class="pa6-wh" style="position:relative;width:380px;height:380px;margin:-90px 0 -40px;transform:scale(.78)"><div class="pa6-rim" style="position:absolute;left:-16px;top:-16px;width:412px;height:412px;border-radius:50%;background:#3a1650;box-shadow:0 0 0 5px #ffb627,0 0 34px rgba(255,45,138,.55)"></div>`+
      `<div class="pa6-wr" style="position:absolute;left:0;top:0;width:380px;height:380px;animation:pa6spin .55s linear infinite">${s}</div>`+
      `<div class="pa6-hub" style="position:absolute;left:160px;top:160px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffb627 60%,#c47a00);box-shadow:0 0 0 4px #fff5f8"></div>`+
      `<div class="pa6-ptr" style="position:absolute;left:170px;top:-40px;width:40px;height:48px;background:#fff5f8;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 3px 0 rgba(0,0,0,.4))"></div></div>`};
  const cracks=()=>{let s='';for(let i=0;i<8;i++){const a=(i*45-112.5)*Math.PI/180;let d='M0 0';for(let k=1;k<=5;k++){const rr=k*34,j=(k%2?1:-1)*kR(.04,.1);d+=` L${f2(Math.cos(a+j)*rr)} ${f2(Math.sin(a+j)*rr)}`}s+=`<path d="${d}"/>`}
    return svgNS(380,380,'-190 -190 380 380',`<g fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px ${CR}) drop-shadow(0 0 2px #fff)">${s}</g>`,'position:absolute;left:0;top:0;overflow:visible')};
  /* ========================================================================================================================
     6.ª RONDA: EL VACÍO ES EL FONDO. Ya no llena las cosas ni las vuelve contornos: queda DETRÁS de ellas (nebulosa grande que se
     mueve despacio, dos capas de estrellas que se abren desde donde empezó el corte, brillo carmesí y orillas oscuras) y todo lo de
     encima sigue con sus COLORES DE VERDAD, con una luz carmesí en la orilla. El tiempo borrado se ve en lo que se mueve: brinca en
     fotogramas sueltos (sin pasar por en medio) y cada fotograma deja una estela roja que se apaga.
     ======================================================================================================================== */
  const addSh=(e,s)=>{const b=e.style.boxShadow;e.style.boxShadow=(b&&b!=='none'?b+',':'')+s};
  /* transformar una copia alrededor de su centro (las copias llevan su escala con el origen arriba a la izquierda) */
  const tf=(g,r,t)=>{const k=g.__k||1,cx=r.width/2,cy=r.height/2;g.style.transformOrigin='0 0';g.style.transform=`translate(${f2(cx)}px,${f2(cy)}px) ${t||''} translate(${f2(-cx)}px,${f2(-cy)}px) scale(${k.toFixed(4)})`;return g};
  /* un fotograma a color (copia en su lugar, movida con t) */
  const frm=(par,el,r,t)=>{const g=fxClone(el,r);tf(g,r,t);par.appendChild(g);return g};
  /* lo que queda de un fotograma cuando brinca al siguiente: su estela roja que se apaga */
  const GF='grayscale(1) brightness(.66) sepia(1) saturate(7) hue-rotate(-52deg)';
  const ghost=(g,ms)=>{if(!g||!g.isConnected)return;g.getAnimations&&g.getAnimations().forEach(a=>a.cancel());g.style.filter=GF;
    kA(g,[{opacity:.72},{opacity:0}],{duration:ms||320,easing:'ease-out',fill:'forwards'});setTimeout(()=>{try{g.remove()}catch(e){}},(ms||320)+60)};
  /* EL VACÍO de fondo, en el rectángulo r (con sus esquinas); (cx,cy) = de dónde se abre (ahí brilla más y de ahí salen las estrellas) */
  const voidL=(F,r,rad,o)=>{o=o||{};const W=r.width,H=r.height,cx=o.cx==null?W/2:o.cx,cy=o.cy==null?H/2:o.cy,ms=o.ms||3000,sc=o.sc||1;
    const w=kP(F,`left:${f2(r.left)}px;top:${f2(r.top)}px;width:${f2(W)}px;height:${f2(H)}px;border-radius:${px(rad||0)};overflow:hidden;`+
      `background:radial-gradient(ellipse at ${f2(cx)}px ${f2(cy)}px,#5c0a2c 0%,#2c0214 38%,#0c0007 100%);box-shadow:0 0 0 1.5px rgba(255,107,134,.85),0 0 26px rgba(227,23,63,.65)`);
    const a=Math.round(440*sc),n=kP(w,`left:-20%;top:-20%;width:140%;height:140%;opacity:.88;background:url(${TEX.neb}) ${kR(0,a)|0}px ${kR(0,a)|0}px/${a}px`);
    kA(n,[{transform:'translate(0,0) scale(1)'},{transform:`translate(${f2(-34*sc)}px,${f2(12*sc)}px) scale(1.07)`}],{duration:ms,easing:'linear',fill:'forwards'});
    kP(w,`left:0;top:0;width:100%;height:100%;background:radial-gradient(circle at ${f2(cx)}px ${f2(cy)}px,rgba(255,120,150,.3),rgba(227,23,63,.1) 26%,rgba(0,0,0,0) 52%)`);
    const st=(img,sz,k)=>{const e=kP(w,`left:-25%;top:-25%;width:150%;height:150%;background:url(${img}) ${kR(0,sz)|0}px ${kR(0,sz)|0}px/${sz}px;transform-origin:${f2(cx+W*.25)}px ${f2(cy+H*.25)}px`);
      kA(e,[{transform:'scale(1)'},{transform:`scale(${k})`}],{duration:ms,easing:'linear',fill:'forwards'});return e};
    st(TEX.s1,Math.round(230*sc),1.1);st(TEX.s2,Math.round(320*sc),1.28);if(o.stream!==0)w.__sm=stream(w,W,H,cx,cy,{sp:o.sp||1});
    kP(w,`left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 52%,rgba(8,0,4,.72));box-shadow:inset 0 0 44px rgba(227,23,63,.5)`);
    w.__vn=w.children.length;return w};
  /* el vacío se abre a lo largo del corte (una franja que se ensancha) */
  const openCut=(w,W,H,x1,y1,x2,y2,ms)=>{const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,D=Math.hypot(W,H)*2,ax=x1-ux*D,ay=y1-uy*D,bx=x2+ux*D,by=y2+uy*D,
    P=h=>`polygon(${f2(ax+nx*h)}px ${f2(ay+ny*h)}px,${f2(bx+nx*h)}px ${f2(by+ny*h)}px,${f2(bx-nx*h)}px ${f2(by-ny*h)}px,${f2(ax-nx*h)}px ${f2(ay-ny*h)}px)`;
    return kA(w,[{clipPath:P(0)},{clipPath:P(Math.hypot(W,H))}],{duration:ms||280,easing:'cubic-bezier(.3,.6,.4,1)',fill:'forwards'})};
  /* un corte de orilla a orilla de G que pasa por (x,y) */
  const thru=(G,x,y,deg)=>{const t=Math.tan(deg*Math.PI/180),X1=G.left-40,X2=G.left+G.width+40;return[X1,y+(X1-x)*t,X2,y+(X2-x)*t]};
  /* abrir el tiempo borrado en G: el corte, el parpadeo en negativo y el vacío que se abre por el corte */
  const cutOpen=(F,w,G,rad,x,y,deg,done)=>{const[a1,b1,a2,b2]=thru(G,x,y,deg);corte(F,a1,b1,a2,b2,{ms:110,w:4,hold:440});
    later(F,95,()=>{inv(F,G,rad,70);later(F,25,()=>{w.style.opacity='';rip(F,w,G,a1-G.left,b1-G.top,a2-G.left,b2-G.top,360);done&&done()})})};
  /* el futuro: una ventanita del vacío encima de algo, con ESE algo a color como va a quedar, que parpadea */
  const vision=(F,el,ms,o)=>{o=o||{};const r=fxRect(el),P=14,R2=pad(r,P),w=voidL(F,R2,'20px',{sc:.55,ms:ms||900}),c=fxClone(el,{left:P,top:P,width:r.width,height:r.height});
    c.style.background='rgba(26,11,36,.82)';addSh(c,'0 0 18px rgba(227,23,63,.6)');w.appendChild(c);
    if(o.pt){const e=c.querySelector('.vt-pt');if(e)e.textContent=o.n}
    if(o.crown){const ar=rel(fxRect(o.crown),R2);kP(w,`left:${f2(ar.left+ar.width/2)}px;top:${f2(ar.top+6)}px;transform:translate(-50%,-100%);font-size:30px;line-height:1`,'👑')}
    const fr=kP(F,`left:${f2(R2.left)}px;top:${f2(R2.top)}px;width:${f2(R2.width)}px;height:${f2(R2.height)}px`);
    [[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>kP(fr,`left:${a?'auto':'-7px'};right:${a?'-7px':'auto'};top:${b?'auto':'-7px'};bottom:${b?'-7px':'auto'};width:22px;height:22px;border:0 solid #fff;border-top-width:${b?0:4}px;border-bottom-width:${b?4:0}px;border-left-width:${a?0:4}px;border-right-width:${a?4:0}px;filter:drop-shadow(0 0 4px ${CR})`));
    const FK=[{opacity:0},{opacity:1,offset:.06},{opacity:.4,offset:.3},{opacity:1,offset:.4},{opacity:.55,offset:.64},{opacity:1,offset:.78},{opacity:0}];
    [w,fr].forEach(e=>kA(e,FK,{duration:ms||800,easing:'steps(1,end)',fill:'forwards'}));return w};

  /* ================= AURA ================= */
  const lay=(back,front,mix)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${(mix||[]).map(([m,c])=>L(c,'mix-blend-mode:'+m)).join('')}${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  const arcP=(r,a0,a1)=>{const P=a=>`${f2(100+Math.cos(a*Math.PI/180)*r)} ${f2(100+Math.sin(a*Math.PI/180)*r)}`;return`M${P(a0)} A${r} ${r} 0 0 1 ${P(a1)}`};
  /* «Vacío carmesí» con MARCO NUEVO (la 5.ª ronda tenía un aro sencillo): un anillo hecho de la dimensión roja (nebulosa y estrellas)
     entre dos aros finos, con un halo carmesí; por fuera un aro cortado en tramos que gira al revés; adentro los 3 arcos con su estela
     (dos copias que se van apagando detrás); y 4 pedacitos que orbitan con su estela. TODO lo que se mueve BRINCA hacia adelante justo
     cuando pasa el corte (se borró ese pedazo de tiempo). El corte y el negativo carmesí de adentro se quedan como en la 5.ª ronda. */
  function auraB(){const T=4.6,J=.4,E=.7,q=f2,x1=6,y1=170,x2=194,y2=30,LL=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,j0=J-.022;
    /* giro con brinco: n vueltas de T reparten 360°; en cada una brinca s grados en E */
    const sk=(n,s,dir)=>{const tot=360/n,v=tot-s,V=[],KT=[];let a=0;for(let i=0;i<n;i++){V.push(a);KT.push(i/n);a+=v*E;V.push(a);KT.push((i+E)/n);a+=s;V.push(a);KT.push((i+E)/n);a+=v*(1-E)}V.push(a);KT.push(1);
      return`<animateTransform attributeName="transform" type="rotate" values="${V.map(v=>`${q(v*dir)} 100 100`).join(';')}" keyTimes="${KT.map(x=>q(x)).join(';')}" dur="${q(T*n)}s" repeatCount="indefinite"/>`};
    let arcs='',frg='',sh='';
    for(let k=0;k<3;k++){const a=k*120;
      arcs+=`<path d="${arcP(114,a-24,a+28)}" fill="none" stroke="${CR}" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>`+
        `<path d="${arcP(114,a-12,a+40)}" fill="none" stroke="${CR}" stroke-opacity=".36" stroke-width="5.5" stroke-linecap="round"/>`+
        `<path d="${arcP(114,a,a+52)}" fill="none" stroke="${CR}" stroke-width="6.5" stroke-linecap="round"/><path d="${arcP(114,a+6,a+46)}" fill="none" stroke="${CRW}" stroke-width="1.8" stroke-linecap="round"/>`}
    for(let k=0;k<4;k++){const a=k*90+45,P=(d,s,o)=>{const t=(a-d)*Math.PI/180,x=100+Math.cos(t)*147,y=100+Math.sin(t)*147;return`<polygon points="0,${-s} ${q(s*.75)},${q(s*.55)} ${q(-s*.7)},${q(s*.6)}" transform="translate(${q(x)} ${q(y)}) rotate(${q(a-d+30)})" fill="url(#a6-sh)" stroke="${CRW}" stroke-width=".7" opacity="${o}"/>`};
      frg+=P(16,6,.18)+P(8,6.5,.4)+P(0,7,1)}
    for(let k=0;k<10;k++){const a=(k*36+(k%2)*14)*Math.PI/180,x=100+Math.cos(a)*84,y=100+Math.sin(a)*84,dx=Math.cos(a)*(46+(k%3)*14),dy=Math.sin(a)*(46+(k%3)*14),s=9+(k%3)*4;
      sh+=`<polygon points="0,${-s} ${q(s*.8)},${q(s*.5)} ${q(-s*.6)},${q(s*.7)}" fill="url(#a6-sh)" stroke="${CRW}" stroke-width=".8" opacity="0"><animateTransform attributeName="transform" type="translate" values="${q(x)} ${q(y)};${q(x)} ${q(y)};${q(x+dx)} ${q(y+dy)};${q(x+dx)} ${q(y+dy)}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;${120+k*20};${120+k*20}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/>${AN('opacity','0;0;1;0;0',`0;${E};${q(E+.004)};${q(E+.1)};1`,T)}</polygon>`}
    const defs=`<defs><linearGradient id="a6-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CRW}"/><stop offset=".35" stop-color="${CRL}"/><stop offset=".7" stop-color="${MG}"/><stop offset="1" stop-color="#2a0638"/></linearGradient>`+
      `<radialGradient id="a6-halo" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="150"><stop offset=".6" stop-color="${CR}" stop-opacity="0"/><stop offset=".72" stop-color="${CR}" stop-opacity=".5"/><stop offset=".82" stop-color="${MG}" stop-opacity=".28"/><stop offset=".98" stop-color="${PU}" stop-opacity="0"/></radialGradient>`+
      `<radialGradient id="a6-mg" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="132"><stop offset=".74" stop-color="#000"/><stop offset=".79" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`+
      `<mask id="a6-m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280"><circle cx="100" cy="100" r="132" fill="url(#a6-mg)"/></mask></defs>`;
    const back=defs+`<circle cx="100" cy="100" r="150" fill="url(#a6-halo)"/>`+
      `<g mask="url(#a6-m)"><g>${sk(4,26,-1)}<image href="${TEX.neb}" x="-60" y="-60" width="320" height="320" preserveAspectRatio="none" opacity=".95"/></g><g>${sk(2,40,1)}<image href="${TEX.s2}" x="-20" y="-20" width="240" height="240"/><image href="${TEX.s1}" x="-20" y="-20" width="240" height="240"/></g></g>`+
      `<circle cx="100" cy="100" r="101" fill="none" stroke="${CR}" stroke-opacity=".25" stroke-width="8"/><circle cx="100" cy="100" r="101" fill="none" stroke="${CRL}" stroke-width="1.6"/>`+
      `<circle cx="100" cy="100" r="128" fill="none" stroke="${CRL}" stroke-opacity=".85" stroke-width="1.3"/>`+
      `<g>${sk(2,50,-1)}<circle cx="100" cy="100" r="137" fill="none" stroke="${CRW}" stroke-opacity=".78" stroke-width="3" stroke-dasharray="34 8 6 8 58 10 4 10 20 8"/></g>`+
      `<circle cx="100" cy="100" r="142" fill="none" stroke="${PU}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 7"/>`+
      `<g>${sk(1,100,1)}${arcs}</g><g>${sk(2,70,1)}${frg}</g>`;
    /* la abertura del corte (como en la 5.ª ronda) */
    /* 7.ª ronda: la abertura es un DESGARRE de orillas dentadas (como en las piezas grandes): sus orillas brillan y se separan */
    const JN=14,jt=[],jb=[];for(let i=0;i<=JN;i++){jt.push(kR(-.25,1)*(i%2?7:3.5));jb.push(kR(-.25,1)*(i%2?3.5:7))}
    const jx=i=>-24+(LL+48)*i/JN,HK=[0,0,4,24,175,175,0,0],HT=`0;${q(J)};${q(J+.018)};${q(J+.05)};${q(J+.1)};${E};${E};1`,KK=[0,0,1,1,1,1,0,0];
    const jp=(h,k)=>{const P=[`-300,${q(-h)}`];for(let i=0;i<=JN;i++)P.push(`${q(jx(i))},${q(-h-jt[i]*k)}`);P.push(`${q(LL+300)},${q(-h)}`,`${q(LL+300)},${q(h)}`);
      for(let i=JN;i>=0;i--)P.push(`${q(jx(i))},${q(h+jb[i]*k)}`);P.push(`-300,${q(h)}`);return P.join(' ')};
    const op=id=>`<clipPath id="${id}"><polygon points="${jp(0,0)}" transform="translate(${x1} ${y1}) rotate(${q(ang)})">${AN('points',HK.map((h,i)=>jp(h,KK[i])).join(';'),HT,T)}</polygon></clipPath>`;
    const rimP=s=>{let d='';for(let i=0;i<=JN;i++)d+=(i?'L':'M')+q(jx(i))+' '+q(s>0?-jt[i]:jb[i]);return d};
    const rims=`<defs><clipPath id="a7rc"><circle cx="100" cy="100" r="110"/></clipPath></defs><g clip-path="url(#a7rc)"><g transform="translate(${x1} ${y1}) rotate(${q(ang)})">`+
      [1,-1].map(s=>`<g opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(J)};${q(J+.01)};${q(J+.05)};${q(J+.1)};1`,T)}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 ${q(-s*4)};0 ${q(-s*24)};0 ${q(-s*92)};0 ${q(-s*92)}" keyTimes="0;${q(J)};${q(J+.018)};${q(J+.05)};${q(J+.1)};1" dur="${T}s" repeatCount="indefinite"/>`+
        `<path d="${rimP(s)}" fill="none" stroke="${CR}" stroke-width="6" stroke-opacity=".55" stroke-linejoin="bevel"/><path d="${rimP(s)}" fill="none" stroke="${CRL}" stroke-width="2.6" stroke-linejoin="bevel"/><path d="${rimP(s)}" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="bevel"/></g>`).join('')+`</g></g>`;
    /* adentro EL TIEMPO CORRE: rayas de estrellas que salen del centro */
    let stk='';for(let i=0;i<20;i++){const a=kR(0,360),d=kR(.55,1.15),b=q(-kR(0,d)),L0=kR(12,26),c=RND()<.3?CRW:'#ffdbe3';
      stk+=`<g transform="rotate(${q(a)} 100 100)"><line x1="100" y1="100" x2="${q(100+L0)}" y2="100" stroke="${c}" stroke-width="${q(kR(1.3,2.6))}" stroke-linecap="round" opacity="0">`+
        `<animateTransform attributeName="transform" type="translate" values="2 0;110 0" dur="${q(d)}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.95;.95;0" keyTimes="0;.2;.7;1" dur="${q(d)}s" begin="${b}s" repeatCount="indefinite"/></line></g>`}
    const negW=`<defs>${op('a6bw')}</defs><g clip-path="url(#a6bw)"><circle cx="100" cy="100" r="104" fill="#fff"/></g>`,negC=`<defs>${op('a6bc')}</defs><g clip-path="url(#a6bc)"><circle cx="100" cy="100" r="104" fill="${CR}"/></g>`;
    const neb=`<defs>${op('a6bt')}<clipPath id="a6bk"><circle cx="100" cy="100" r="104"/></clipPath></defs><g clip-path="url(#a6bk)"><g clip-path="url(#a6bt)"><g opacity=".85">`+
      `<image href="${TEX.neb}" x="-20" y="-20" width="240" height="240" preserveAspectRatio="none"><animateTransform attributeName="transform" type="translate" values="0 0;-18 9" dur="${T}s" repeatCount="indefinite"/></image>`+
      `<image href="${TEX.s1}" x="0" y="0" width="200" height="200"><animateTransform attributeName="transform" type="scale" values="1;1;1.14;1.14" keyTimes="0;${J};${E};1" dur="${T}s" repeatCount="indefinite" additive="sum"/></image>`+
      `<image href="${TEX.s2}" x="0" y="0" width="200" height="200"/>${stk}</g></g></g>`;
    const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
    const slash=`<g transform="translate(${x1} ${y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(J+.05)};${q(J+.1)};1`,T)}`+
      `<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .08;1 .08" keyTimes="0;${q(j0)};${J};${q(J+.09)};1" dur="${T}s" repeatCount="indefinite"/>${lens(9,CR,.35)}${lens(5,CRL,.6)}${lens(2.4,'#fff',1)}</g>`+
      `<circle r="7" fill="#fff" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${q(LL)} 0;${q(LL)} 0" keyTimes="0;${q(j0)};${J};1" dur="${T}s" repeatCount="indefinite"/>${AN('r','0;0;7;0;0',`0;${q(j0)};${q(J-.004)};${q(J+.02)};1`,T)}</circle></g>`;
    const front=slash+rims+sh+`<circle cx="100" cy="100" r="104" fill="#fff" opacity="0">${AN('opacity','0;0;.55;0;0',`0;${E};${E};${q(E+.03)};1`,T)}</circle>`+
      `<circle cx="100" cy="100" r="128" fill="none" stroke="${CRW}" stroke-width="2.5" opacity="0">${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.05)};1`,T)}</circle>`+
      `<circle cx="100" cy="100" r="112" fill="none" stroke="${CRL}" stroke-width="2" opacity="0">${AN('r','112;112;112;156;156',`0;${E};${E};${q(E+.07)};1`,T)}${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.07)};1`,T)}</circle>`;
    return lay(back,front,[['difference',negW],['color',negC],['screen',neb]])}

  /* ================= LETRAS (dos ideas nuevas, sin vacío dentro de las letras) ================= */
  /* A «Fotogramas saltados»: un corte cruza la palabra y nunca la vemos llegar: solo 3 fotogramas sueltos de ella a color (cada
     uno más cerca de su lugar, en línea recta), cada uno deja su estela roja; de golpe ya están (destello de colores). ~1 s */
  function wrA(box){const C=cells(box),F=fxLay('pa6'),L=C.map(c=>c.querySelector('i')),LR=L.map(l=>fxRect(l)),R=fxRect(box),DX=[-96,-44,-12],SL=120,T0=SL+20,DT=110,TC=T0+3*DT,END=TC+700;later(F,END,()=>fxDone(F));
    L.forEach(l=>{l.style.opacity='0'});
    corte(F,R.left-50,R.top+R.height*.72,R.right+50,R.top+R.height*.3,{ms:SL,w:3.4,hold:380});
    let prev=[];
    DX.forEach((dx,k)=>later(F,T0+k*DT,()=>{prev.forEach(g=>ghost(g,DT*2.6));prev=L.map((l,i)=>{const g=frm(F,l,LR[i],`translateX(${dx}px)`);g.style.filter=`drop-shadow(0 0 6px ${CR})`;return g})}));
    later(F,TC,()=>{prev.forEach(g=>ghost(g,DT*2.6));C.forEach(c=>inv(F,fxRect(c),radOf(c,'8px'),40));L.forEach(l=>{l.style.opacity='';chroma(l,460)});
      C.forEach(c=>kA(c,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:520,fill:'none'}))});
    return END}
  /* B «El corte»: un corte cruza la palabra y las letras ya están, pero partidas: la mitad de arriba va ADELANTADA y la de abajo
     ATRASADA (dos momentos distintos); brincan dos veces (dejan su estela roja) y de golpe se juntan. ~1.1 s */
  function wrB(box){const C=cells(box),F=fxLay('pa6'),L=C.map(c=>c.querySelector('i')),R=fxRect(box),SL=150,J1=SL+190,J2=J1+160,END=J2+700;later(F,END,()=>fxDone(F));
    L.forEach(l=>{l.style.opacity='0'});
    const x1=R.left-60,x2=R.right+60,ya=R.top+R.height*.8,yb=R.top+R.height*.2,yAt=x=>ya+(yb-ya)*(x-x1)/(x2-x1);
    corte(F,x1,ya,x2,yb,{ms:SL,w:3.8,hold:620});
    const half=(l,r,top,dx)=>{const g=fxClone(l,r),s=g.__k||1,yl=(yAt(r.left)-r.top)/s,yr=(yAt(r.right)-r.top)/s;
      g.style.clipPath=top?`polygon(0 -60%,100% -60%,100% ${f2(yr)}px,0 ${f2(yl)}px)`:`polygon(0 ${f2(yl)}px,100% ${f2(yr)}px,100% 160%,0 160%)`;
      tf(g,r,`translateX(${dx}px)`);g.style.filter=`drop-shadow(0 0 5px ${CR})`;F.appendChild(g);return g};
    const P=[],LR=L.map(l=>fxRect(l)),OF=[[34,-44],[13,-18]];
    L.forEach((l,i)=>{const r=LR[i],t=SL*kC((r.left+r.width/2-x1)/(x2-x1),0,1);later(F,t,()=>{P[i]=[half(l,r,1,OF[0][0]),half(l,r,0,OF[0][1])]})});
    later(F,J1,()=>P.forEach((pp,i)=>{if(!pp)return;pp.forEach(g=>ghost(g,300));P[i]=[half(L[i],LR[i],1,OF[1][0]),half(L[i],LR[i],0,OF[1][1])]}));
    later(F,J2,()=>{P.forEach(pp=>pp&&pp.forEach(g=>ghost(g,300)));C.forEach(c=>inv(F,fxRect(c),radOf(c,'8px'),40));L.forEach(l=>{l.style.opacity='';chroma(l,480)});
      C.forEach(c=>kA(c,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:520,fill:'none'}))});
    return END}

  /* ================= BURBUJA (la misma; los fotogramas ya van derechos: solo de lado, sin girar ni cambiar de tamaño) ================= */
  css.textContent+=`.pa6-buB p{background:linear-gradient(160deg,rgba(58,10,38,.84),rgba(22,3,16,.9) 60%,rgba(42,6,56,.86)),url(${TEX.neb}) 0 0/260px!important;
      border:2px solid ${CR};color:#ffe6ea!important;box-shadow:0 0 12px rgba(227,23,63,.5),inset 0 0 14px rgba(122,31,162,.45)}.pa6-buB p b{color:${CRL}!important}`;
  function buB(p){const F=fxLay('pa6'),r=fxRect(p),rad=radOf(p,'16px'),TC=470,END=1100;later(F,END,()=>fxDone(F));p.style.opacity='0';
    inv(F,r,rad,60);let w=null;later(F,40,()=>{w=win(F,r,rad,{sc:.6,ms:1000});openAt(w,24,r.height/2,Math.hypot(r.width,r.height),140)});
    [-38,-17,-4].forEach((dx,k)=>later(F,110+k*115,()=>{if(!w)return;const g=wire(w,p,{left:0,top:0,width:r.width,height:r.height},`translateX(${dx}px)`);
      later(F,90,()=>{g.style.opacity='.3'});later(F,210,()=>g.remove())}));
    later(F,TC,()=>{if(w)w.remove();inv(F,r,rad,40);p.style.opacity='';chroma(p,460);shards(F,r,6,{s:.6});
      kA(p,[{boxShadow:`0 0 0 2px ${CRL},0 0 22px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:560,fill:'none'})})}

  /* ========================================================================================================================
     7.ª RONDA. Tres cosas nuevas para las piezas grandes:
     1) EL DESGARRE (rip): el tiempo borrado ya no se abre en una franja recta: el espacio se rasga con orillas dentadas que brillan.
     2) EL TIEMPO QUE CORRE (stream): adentro del vacío las estrellas pasan como rayas desde donde se abrió (el tiempo se va volando).
     3) LA DIMENSIÓN SE ROMPE (vcrack): al regresar el tiempo, al vacío (con todo lo que había adentro) le corren grietas carmesí y se
        rompe en pedazos que caen; debajo ya pasó (así termina en el anime). Lo que se rompe es la dimensión roja, no el mundo.
     ======================================================================================================================== */
  const splitP=(P,a,b,c)=>{const L=[],R=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=a*p[0]+b*p[1]+c,dq=a*q[0]+b*q[1]+c;
    if(dp>=0)L.push(p);if(dp<=0)R.push(p);if((dp>0&&dq<0)||(dp<0&&dq>0)){const t=dp/(dp-dq),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];L.push(x);R.push(x)}}return[L,R]};
  const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
  const cent=P=>{let x=0,y=0,A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=a[0]*b[1]-b[0]*a[1];A+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c}
    if(Math.abs(A)<1e-6){P.forEach(p=>{x+=p[0];y+=p[1]});return[x/P.length,y/P.length]}return[x/(3*A),y/(3*A)]};
  const polysOf=(W,H,L)=>{let P=[[[0,0],[W,0],[W,H],[0,H]]];L.forEach(([x,y,an])=>{const x2=x+Math.cos(an),y2=y+Math.sin(an),a=y2-y,b=x-x2,c=-(a*x+b*y),N=[];
    P.forEach(p=>{const[l,r]=splitP(p,a,b,c);if(l.length>2&&area(l)>6)N.push(l);if(r.length>2&&area(r)>6)N.push(r)});P=N});return P};
  const span=(R,x,y,a,m)=>{m=m==null?30:m;const c=Math.cos(a),s=Math.sin(a),X0=R.left-m,X1=R.left+R.width+m,Y0=R.top-m,Y1=R.top+R.height+m;let t0=-1e9,t1=1e9;
    if(Math.abs(c)>1e-6){let a1=(X0-x)/c,a2=(X1-x)/c;if(a1>a2)[a1,a2]=[a2,a1];t0=Math.max(t0,a1);t1=Math.min(t1,a2)}
    if(Math.abs(s)>1e-6){let b1=(Y0-y)/s,b2=(Y1-y)/s;if(b1>b2)[b1,b2]=[b2,b1];t0=Math.max(t0,b1);t1=Math.min(t1,b2)}
    return[x+c*t0,y+s*t0,x+c*t1,y+s*t1]};
  /* 1) EL DESGARRE: w se abre a lo largo de la línea (x1,y1)-(x2,y2) con orillas dentadas; las orillas brillan y se separan */
  const rip=(F,w,G,x1,y1,x2,y2,ms)=>{const W=G.width,H=G.height,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,N=18,D=Math.hypot(W,H),J=15;
    const A=[x1-ux*D*.3,y1-uy*D*.3],LL=L+D*.6,jt=[],jb=[];for(let i=0;i<=N;i++){jt.push(kR(-1,1)*J*(i%2?1:.4));jb.push(kR(-1,1)*J*(i%2?.4:1))}
    const at=i=>[A[0]+ux*LL*i/N,A[1]+uy*LL*i/N];
    const P=(h,k)=>{const T=[],Bt=[];for(let i=0;i<=N;i++){const[px,py]=at(i),o=h+jt[i]*k;T.push(`${f2(px+nx*o)}px ${f2(py+ny*o)}px`)}
      for(let i=N;i>=0;i--){const[px,py]=at(i),o=h+jb[i]*k;Bt.push(`${f2(px-nx*o)}px ${f2(py-ny*o)}px`)}return`polygon(${T.concat(Bt).join(',')})`};
    const OF=[0,.16,.45,1],HH=[0,8,74,D],KK=[0,1,1,1],OP=[0,1,.85,0],EZ='cubic-bezier(.3,.6,.4,1)';
    kA(w,OF.map((o,i)=>({clipPath:P(HH[i],KK[i]),offset:o})),{duration:ms,easing:EZ,fill:'forwards'});
    const pl=s=>{let d='';for(let i=0;i<=N;i++){const[px,py]=at(i),o=s>0?jt[i]:jb[i];d+=(i?'L':'M')+f2(px+s*nx*o)+' '+f2(py+s*ny*o)}return d};
    [1,-1].forEach(s=>{const e=kP(F,`left:${f2(G.left)}px;top:${f2(G.top)}px;width:${f2(W)}px;height:${f2(H)}px;overflow:hidden;border-radius:${w.style.borderRadius||0}`,
        svgNS(f2(W),f2(H),`0 0 ${f2(W)} ${f2(H)}`,`<path d="${pl(s)}" fill="none" stroke="${CR}" stroke-width="9" stroke-opacity=".5" stroke-linejoin="bevel"/><path d="${pl(s)}" fill="none" stroke="${CRL}" stroke-width="4" stroke-linejoin="bevel"/><path d="${pl(s)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="bevel"/>`,'display:block;overflow:visible'));
      kA(e.firstChild,OF.map((o,i)=>({transform:`translate(${f2(s*nx*HH[i])}px,${f2(s*ny*HH[i])}px)`,opacity:OP[i],offset:o})),{duration:ms,easing:EZ,fill:'forwards'});later(F,ms+30,()=>e.remove())})};
  /* 2) EL TIEMPO QUE CORRE: estrellas que pasan como rayas desde (cx,cy); set(v,ms) cambia la velocidad */
  const stream=(par,W,H,cx,cy,o)=>{o=o||{};const c=document.createElement('canvas');c.width=Math.max(2,Math.round(W));c.height=Math.max(2,Math.round(H));c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';par.appendChild(c);
    const x=c.getContext('2d'),M=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+20,N=Math.round(kC(W*H/4200,24,170)),P=[];
    const mk=f=>({a:kR(0,6.2832),r:f?kR(6,M):kR(2,26),v:kR(.5,1.35),w:kR(.6,1.9),c:RND()<.3?'255,107,134':'255,222,230'});
    for(let i=0;i<N;i++)P.push(mk(1));let sp=o.sp||1,last=performance.now(),run=1;
    const f=()=>{if(!run||!c.isConnected)return;const t=performance.now(),dt=Math.min(48,t-last);last=t;x.clearRect(0,0,c.width,c.height);x.lineCap='round';
      for(const p of P){const v=p.v*sp*(.22+p.r/M)*dt*.36;p.r+=v;const tl=Math.min(6+v*10,140),r1=Math.max(0,p.r-tl),ca=Math.cos(p.a),sa=Math.sin(p.a),al=Math.min(1,p.r/90)*Math.max(0,1-Math.max(0,p.r-M*.82)/(M*.18));
        x.strokeStyle=`rgba(${p.c},${(al*.85).toFixed(3)})`;x.lineWidth=p.w;x.beginPath();x.moveTo(cx+ca*r1,cy+sa*r1);x.lineTo(cx+ca*p.r,cy+sa*p.r);x.stroke();if(p.r>M)Object.assign(p,mk(0))}
      requestAnimationFrame(f)};requestAnimationFrame(f);
    return{c,set(s,ms){const s0=sp,t0=performance.now();if(!ms){sp=s;return}const g=()=>{const u=Math.min(1,(performance.now()-t0)/ms);sp=s0+(s-s0)*u;if(u<1&&run)requestAnimationFrame(g)};g()},stop(){run=0}}};
  /* 3) LA DIMENSIÓN SE ROMPE. bake = una copia de w tal como se ve en ese instante (animaciones y lienzos incluidos) */
  const bake=(s,d)=>{try{if(s.getAnimations&&s.getAnimations().length){const cs=getComputedStyle(s);d.style.transform=cs.transform;d.style.opacity=cs.opacity;const cp=cs.clipPath;if(cp&&cp!=='none')d.style.clipPath=cp}}catch(e){}
    if(s.tagName==='CANVAS'){try{d.width=s.width;d.height=s.height;d.getContext('2d').drawImage(s,0,0)}catch(e){}}
    for(let i=0;i<s.children.length&&i<d.children.length;i++)bake(s.children[i],d.children[i])};
  const cpCv=(a,b)=>{const A=a.querySelectorAll('canvas'),B=b.querySelectorAll('canvas');B.forEach((c,i)=>{if(A[i])try{c.width=A[i].width;c.height=A[i].height;c.getContext('2d').drawImage(A[i],0,0)}catch(e){}})};
  /* LO QUE YA PASÓ: una copia de lo de verdad (ya con el resultado), armada antes (mientras el tiempo está borrado, casi invisible) y que
     al romperse queda ENCIMA de los pedazos: la dimensión cae por detrás y las cosas siguen ahí. tw(e) = la copia de e (para sus brillos) */
  const twin=(e,root,cl)=>{const path=[];let x=e;while(x&&x!==root){const p=x.parentElement;if(!p)return e;path.unshift([...p.children].indexOf(x));x=p}let y=cl;for(const i of path)y=y&&y.children[i];return y||e};
  const resTop=(F,el)=>{const c=fxClone(el,fxRect(el));c.style.opacity='.01';F.appendChild(c);return{c,show(){c.style.opacity='1'},end(ms){later(F,ms||1450,()=>c.remove())},tw:e=>twin(e,el,c)}};
  /* las grietas corren desde (ox,oy) (≈200 ms); go() rompe: los pedazos (copias congeladas del vacío) caen y se apagan */
  const vcrack=(F,w,G,ox,oy,o)=>{o=o||{};const W=G.width,H=G.height,lx=ox-G.left,ly=oy-G.top,n=o.n||5,L=[],R0={left:0,top:0,width:W,height:H};
    for(let i=0;i<n;i++){const a=(i/n)*Math.PI+kR(-.22,.22),j=i?1:0;L.push([lx+kR(-.2,.2)*W*j,ly+kR(-.2,.2)*H*j,a])}
    if(w.__sm)w.__sm.set(.15,200);
    const crk=kP(F,`left:${f2(G.left)}px;top:${f2(G.top)}px;width:${f2(W)}px;height:${f2(H)}px;overflow:hidden;border-radius:${w.style.borderRadius||0};filter:drop-shadow(0 0 5px ${CR}) drop-shadow(0 0 2px #fff)`,svgNS(f2(W),f2(H),`0 0 ${f2(W)} ${f2(H)}`,'','display:block'));
    const sv=crk.firstChild;L.forEach(([x,y,a],i)=>{const sp=span(R0,x,y,a,6);[[sp[0],sp[1]],[sp[2],sp[3]]].forEach(([ex,ey])=>{const len=Math.hypot(ex-x,ey-y);
      [[CRL,4.5,.6],['#fff',1.7,1]].forEach(([c,sw,op])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${f2(x)} ${f2(y)}L${f2(ex)} ${f2(ey)}`);
        p.setAttribute('fill','none');p.setAttribute('stroke',c);p.setAttribute('stroke-width',sw);p.setAttribute('stroke-opacity',op);p.style.strokeDasharray=f2(len);p.style.strokeDashoffset=f2(len);sv.appendChild(p);
        kA(p,[{strokeDashoffset:f2(len)},{strokeDashoffset:'0'}],{duration:170,delay:i*28,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'})})})});
    const fl=kP(F,`left:${f2(ox-60)}px;top:${f2(oy-60)}px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#fff 0 12%,rgba(255,107,134,.8) 34%,rgba(227,23,63,0) 70%)`);
    kA(fl,[{transform:'scale(.2)',opacity:1},{transform:'scale(1.2)',opacity:0}],{duration:320,fill:'forwards'});
    return{go(k,top){k=k||1;const m=w.cloneNode(false),nv=w.__vn||w.children.length;for(let i=0;i<nv&&i<w.children.length;i++)m.appendChild(w.children[i].cloneNode(true));bake(w,m);m.style.left='0px';m.style.top='0px';m.style.opacity='1';m.style.clipPath=w.style.borderRadius&&w.style.borderRadius!=='0'&&w.style.borderRadius!=='0px'?`inset(0 round ${w.style.borderRadius})`:'none';
      const BR=w.style.borderRadius||'0',RX=BR.endsWith('%')?parseFloat(BR)*W/100:(parseFloat(BR)||0),RY=BR.endsWith('%')?parseFloat(BR)*H/100:RX;const wrap=kP(F,`left:${f2(G.left)}px;top:${f2(G.top)}px;width:${f2(W)}px;height:${f2(H)}px`),P=polysOf(W,H,L);if(top&&top.parentNode===F)F.insertBefore(wrap,top);
      const pcs=P.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(([x,y])=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});
        x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;const bw=Math.ceil(x1)-x0+1,bh=Math.ceil(y1)-y0+1,pts=p.map(([x,y])=>[f2(x-x0),f2(y-y0)]);
        const d=document.createElement('div');d.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${bw}px;height:${bh}px;clip-path:polygon(${pts.map(([a,b])=>a+'px '+b+'px').join(',')})`;
        const cc=m.cloneNode(true);cpCv(m,cc);cc.style.left=-x0+'px';cc.style.top=-y0+'px';d.appendChild(cc);
        const ed=document.createElement('i');ed.style.cssText=`position:absolute;display:block;left:0;top:0;width:${bw}px;height:${bh}px`+(RX>0?`;clip-path:inset(${-y0}px ${x0+bw-W}px ${y0+bh-H}px ${-x0}px round ${f2(RX)}px / ${f2(RY)}px)`:'');const pp=pts.map(q=>q.join(' ')).join(' ');
        ed.innerHTML=svgNS(bw,bh,`0 0 ${bw} ${bh}`,`<polygon points="${pp}" fill="none" stroke="${CR}" stroke-opacity=".8" stroke-width="9" stroke-linejoin="round"/><polygon points="${pp}" fill="none" stroke="${CRW}" stroke-width="3" stroke-linejoin="round"/>`,'display:block');d.appendChild(ed);
        const[cx,cy]=cent(p);d.style.transformOrigin=`${f2(cx-x0)}px ${f2(cy-y0)}px`;wrap.appendChild(d);return{d,cx,cy}});
      w.remove();kA(crk,[{opacity:1},{opacity:0}],{duration:120,fill:'forwards'});later(F,140,()=>crk.remove());
      const MD=Math.max(...pcs.map(q=>Math.hypot(q.cx-lx,q.cy-ly)))||1,T0=a=>`perspective(900px) translate(${f2(a[0])}px,${f2(a[1])}px) rotateX(${f2(a[2]||0)}deg) rotateY(${f2(a[3]||0)}deg) rotate(${f2(a[4]||0)}deg)`;
      pcs.forEach(q=>{const dx=q.cx-lx,dy=q.cy-ly,l=Math.hypot(dx,dy)||1,u=l/MD,out=(kR(40,90)+u*kR(110,230))*k,ux=dx/l,uy=dy/l,fall=kR(220,460)*k,rz=kR(-40,40),rx=kR(-75,75),ry=kR(-75,75);
        kA(q.d,[{transform:T0([0,0]),opacity:1},{transform:T0([ux*5,uy*5]),opacity:1,offset:.08},{transform:T0([ux*out*.45,uy*out*.45+fall*.06,rx*.4,ry*.4,rz*.4]),opacity:1,offset:.36},
          {transform:T0([ux*out,uy*out+fall,rx,ry,rz]),opacity:0}],{duration:kR(1000,1350),delay:u*90,easing:'cubic-bezier(.25,.55,.55,1)',fill:'forwards'})});
      return wrap}}};

  /* ================= ENTRADA ================= */
  /* primero VES EL FUTURO: tu fila ya en su lugar, en una ventanita del vacío que parpadea. Luego el espacio se desgarra: el fondo de
     la sala es el vacío y el tiempo corre (rayas); los demás siguen en lo suyo sin darse cuenta (brincan y dejan su estela) y tú llegas
     en 3 fotogramas sueltos. Al regresar el tiempo la dimensión se cuartea y se rompe en pedazos: ya estás en tu lugar. ~2.6 s */
  const ROWBG='rgba(46,24,60,.94)';
  function entB(li,room){return new Promise(res=>{const F=fxLay('pa6'),r=fxRect(li),R=fxRect(room),rad=radOf(room,'18px'),[x,y]=ctr(li),VS=680,GO=VS+60,TO=GO+460,DT=180,CK=TO+3*DT+160,TC=CK+240,END=TC+1500;
    later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+60);
    li.style.opacity='';const rs=resTop(F,room);li.style.opacity='0';
    vision(F,li,VS);
    const w=voidL(F,R,rad,{cx:x-R.left,cy:y-R.top,ms:3600});w.style.opacity='.01';
    const rc=fxClone(room,{left:0,top:0,width:R.width,height:R.height});rc.style.background='transparent';const oth=[];
    rc.querySelectorAll('li').forEach(e=>{const me=e.style.opacity==='0';e.style.background=ROWBG;addSh(e,'0 0 18px rgba(227,23,63,.55)');if(!me)oth.push(e)});w.appendChild(rc);
    later(F,GO,()=>cutOpen(F,w,R,rad,x,y,-8));
    const rr=rel(r,R);let prev=null;const MV=[-12,-5,0];
    [-250,-104,-20].forEach((dx,k)=>later(F,TO+k*DT,()=>{ghost(prev,DT*2.4);const c=frm(w,li,rr,`translateX(${dx}px)`);c.style.background=ROWBG;addSh(c,'0 0 22px rgba(227,23,63,.65)');chroma(c,DT*.8,1);prev=c;
      oth.forEach((e,i)=>{const a=e.querySelector('.j-pav');if(!a)return;const g=a.cloneNode(true),ar=rel(fxRect(a),R);Object.assign(g.style,{position:'absolute',left:ar.left+'px',top:ar.top+'px',margin:'0'});w.appendChild(g);ghost(g,DT*2.2);
        a.style.transform=`translateY(${MV[(k+i)%3]}px)`})}));
    let vc=null;later(F,TO+2*DT+50,()=>{li.style.opacity=''});later(F,CK,()=>{vc=vcrack(F,w,R,x,y,{n:5})});
    later(F,TC,()=>{rs.show();vc&&vc.go(.9,rs.c);const L2=rs.tw(li);chroma(L2,620,1);
      kA(L2,[{boxShadow:`0 0 0 2px ${CRL},0 0 26px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:900,fill:'none'});ring(F,x,y,CRL,r.width*1.1,620,60,2);rs.end()})})}

  /* ================= PODERES ================= */
  const em=t=>t.querySelector('em');
  const dimTiles=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='hidden';kA(t,[{opacity:.42,filter:'grayscale(.7)'},{opacity:.42,filter:'grayscale(.7)'}],{duration:3000,fill:'forwards'})});
  const undim=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='';t.getAnimations().forEach(a=>a.cancel())});
  const rivalsHuh=B=>{kA(B.pt[0],[{opacity:1},{opacity:.3},{opacity:1},{opacity:.35},{opacity:1}],{duration:560,easing:'steps(1,end)',fill:'none'})};
  /* el tablero en el tiempo borrado: su fondo se vuelve el vacío y todo lo de encima flota A COLOR (copia armada antes, casi
     invisible, porque copiar el tablero tarda; go() la enseña con el desgarre; crack() corre las grietas; brk() la rompe) */
  const boardVoid=(F,B,x,y,ms,deg)=>{const gm=B.gm,G=fxRect(gm),rad=radOf(gm,'18px'),o={G,rad,w:null};
    const w=voidL(F,G,rad,{cx:x-G.left,cy:y-G.top,ms:ms||3800});w.style.opacity='.01';
    const g=fxClone(gm,{left:0,top:0,width:G.width,height:G.height});g.style.background='transparent';g.style.boxShadow='none';
    g.querySelectorAll('.vt-tm').forEach(t=>{t.style.background='rgba(26,11,36,.9)';addSh(t,'0 0 24px rgba(227,23,63,.55)')});
    g.querySelectorAll('.vt-tile').forEach(t=>addSh(t,'0 0 18px rgba(227,23,63,.6)'));
    w.appendChild(g);Object.assign(o,{el:w,g,ems:[...g.querySelectorAll('.vt-tile.on em')],pts:[...g.querySelectorAll('.vt-pt')],tiles:[...g.querySelectorAll('.vt-tile')],tms:[...g.querySelectorAll('.vt-tm')]});
    o.go=()=>cutOpen(F,w,G,rad,x,y,deg==null?-10:deg,()=>{o.w=w});o.crack=(cx,cy,n)=>{o.vc=vcrack(F,w,G,cx,cy,{n:n||6})};o.brk=(k,top)=>{if(o.vc)o.vc.go(k,top)};return o};
  /* el otro equipo sigue en lo suyo sin darse cuenta: su marcador brinca y deja su estela */
  const unaware=(V,k)=>{const t=V.tms[0];if(!t||!V.w)return;const g=t.cloneNode(true),tr=rel(fxRect(t),V.G);Object.assign(g.style,{position:'absolute',left:tr.left+'px',top:tr.top+'px',width:t.offsetWidth+'px',height:t.offsetHeight+'px',margin:'0'});
    V.w.appendChild(g);ghost(g,420);t.style.transform=[`translate(-10px,-6px)`,`translate(8px,-2px)`,'none'][k]||'none'};
  /* ROBO GRANDE «Tiempo borrado»: primero ves el futuro (tu marcador ya con 125); el espacio se desgarra y el tablero flota a color
     sobre el vacío con el tiempo corriendo; los puntos brincan hacia tu marcador en 3 fotogramas sueltos dejando su estela roja (y el
     otro equipo sigue en lo suyo sin darse cuenta); la dimensión se cuartea y se rompe: YA PASÓ. ~3.4 s */
  function stB(B){return new Promise(res=>{const F=fxLay('pa6'),T=B.tiles,pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt),VS=900,TO=VS+460,DT=190,CK=TO+3*DT+200,TC=CK+250,END=TC+1600;later(F,END,()=>{fxDone(F);res()});
    const p0=pt.textContent;B.onBack&&B.onBack();dimTiles(T);const rs=resTop(F,B.gm);pt.textContent=p0;undim(T);
    const V=boardVoid(F,B,sx,sy);vision(F,tm,VS,{pt,n:'125'});later(F,VS,()=>V.go());
    const ER=T.map(t=>fxRect(em(t)));let prev=[];
    [.28,.62,.9].forEach((u,k)=>later(F,TO+k*DT,()=>{if(!V.w)return;const G=V.G;if(!k)V.ems.forEach(e=>{e.style.visibility='hidden'});
      prev.forEach(g=>ghost(g,DT*2.4));unaware(V,k);
      prev=T.map((t,i)=>{const r=rel(ER[i],G),tx=sx-G.left-r.width/2,ty=sy-G.top-r.height/2,s=1-u*.25;
        const g=frm(V.w,em(t),{left:r.left+(tx-r.left)*u,top:r.top+(ty-r.top)*u,width:r.width,height:r.height},`scale(${f2(s)})`);g.style.visibility='visible';addSh(g,'0 0 16px rgba(255,182,39,.7)');chroma(g,DT*.8);return g})}));
    later(F,TO+2*DT+50,()=>{B.onBack&&B.onBack();dimTiles(T)});later(F,CK,()=>V.crack(sx,sy));
    later(F,TC,()=>{rs.show();V.brk(1.05,rs.c);const P2=rs.tw(pt);rivalsHuh({pt:[rs.tw(B.pt[0])]});chroma(P2,620,1);
      kA(P2,[{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:560,fill:'none'});ring(F,sx,sy,CRL,240,600,80,2);rs.end()})})}

  /* REMONTADA «Las rondas que nadie vio»: vas perdiendo 40 a 120. El espacio se desgarra y el tablero flota en el vacío; las rondas
     pasan de un brinco (3 fotogramas sueltos, cada uno otra ronda) y el tiempo corre cada vez más rápido (las rayas se alargan); tu
     marcador sube a saltos dejando la estela del número de antes; la dimensión se rompe: YA VAS GANANDO 165 a 120, con corona. ~3.2 s */
  const RD=[['2.ª RONDA','75',[['Playa',34],['Montaña',22],['Pueblo',15],['Ciudad',11]]],['3.ª RONDA','110',[['Tacos',31],['Pozole',24],['Tamales',17],['Mole',12]]],['4.ª RONDA','140',[['Futbol',36],['Box',21],['Beisbol',15],['Lucha',10]]]];
  function rmB(B){return new Promise(res=>{const F=fxLay('pa6'),pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt),GO=240,TO=GO+460,DT=260,CK=TO+3*DT+120,TC=CK+250,END=TC+1700;later(F,END,()=>{fxDone(F);res()});
    const fin=()=>{B.tiles.forEach((t,i)=>{const A=RD[2][2][i];if(A){t.querySelector('b').textContent=A[0];t.querySelector('em').textContent=A[1]}});pt.textContent='165'};
    const sv=B.tiles.map(t=>[t.querySelector('b'),t.querySelector('em')].map(e=>e&&e.textContent)),p0=pt.textContent;fin();const rs=resTop(F,B.gm);
    B.tiles.forEach((t,i)=>{const b=t.querySelector('b'),e=t.querySelector('em');if(b)b.textContent=sv[i][0];if(e)e.textContent=sv[i][1]});pt.textContent=p0;
    const V=boardVoid(F,B,sx,sy,4000);later(F,GO,()=>V.go());
    const t0=fxRect(B.tm[0]),t1=fxRect(B.tm[1]),G=V.G,lab=kP(V.el,`left:${f2((t0.right+t1.left)/2-G.left)}px;top:${f2(t0.top+t0.height/2-G.top)}px;transform:translate(-50%,-50%);padding:10px 18px;border-radius:999px;background:rgba(26,11,36,.92);box-shadow:0 0 0 2px ${CRL},0 0 18px ${CR};font:900 22px/1 Rubik,sans-serif;color:#fff;letter-spacing:.05em;white-space:nowrap;opacity:0`,'');
    const my=V.pts[1],on=[...V.g.querySelectorAll('.vt-tile.on')],bd=V.g.querySelector('.vt-bd');
    RD.forEach(([nm,sc,A],k)=>later(F,TO+k*DT,()=>{if(!V.w)return;if(V.el.__sm)V.el.__sm.set(1.6+k*1.5,180);
      const mr=rel(fxRect(my),G);ghost(frm(V.w,my,mr,''),DT*2.2);
      if(k){const lr=rel(fxRect(lab),G),gl=fxClone(lab,lr);V.w.appendChild(gl);ghost(gl,DT*2)}
      my.textContent=sc;chroma(my,DT*.8,1);lab.textContent=nm;lab.style.opacity='1';chroma(lab,DT*.7);
      on.forEach((t,i)=>{t.querySelector('b').textContent=A[i][0];t.querySelector('em').textContent=A[i][1]});chroma(bd,DT*.6)}));
    later(F,TO+2*DT+60,fin);
    later(F,CK,()=>V.crack(sx,sy,6));
    later(F,TC,()=>{rs.show();const GK=[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)'}];kA(B.tm[0],GK,{duration:420,fill:'forwards'});kA(rs.tw(B.tm[0]),GK,{duration:420,fill:'forwards'});
      V.brk(1.1,rs.c);const P2=rs.tw(pt);chroma(P2,620,1);kA(P2,[{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:620,fill:'none'});rs.end();
      const av=tm.querySelector('.tav'),ar=fxRect(av),cw=kP(F,`left:${ar.left+ar.width/2}px;top:${ar.top+4}px;font-size:40px;line-height:1;transform:translate(-50%,-100%)`,'👑');chroma(cw,600,1);
      rivalsHuh({pt:[rs.tw(B.pt[0])]});ring(F,sx,sy,CRL,fxRect(tm).width*1.2,620,80,2)})})}

  /* TABLERO PERFECTO «Ya estaba destapado»: les falta la última; el espacio se desgarra y el tablero flota en el vacío; ahí la última
     se voltea en 3 fotogramas sueltos a color (dejan su estela roja); la dimensión se rompe: YA ESTÁ destapada y todo brilla. ~3 s */
  const PF7=[['Perro',30],['Gato',22],['Pájaro',14],['Pez',10],['Hámster',8],['Conejo',6],['Tortuga',5]];
  function pfB(B){return new Promise(res=>{const F=fxLay('pa6'),all=B.all,last=all[7],bd=B.bd,[lx,ly]=ctr(last),GO=240,TO=GO+440,DT=170,CK=TO+3*DT+160,TC=CK+250,END=TC+1900;later(F,END,()=>{fxDone(F);res()});
    const fin=()=>{last.className='vt-tile on';last.innerHTML='<i>8</i><b>Iguana</b><em>3</em>'},c0=last.className,h0=last.innerHTML;fin();const rs=resTop(F,B.gm);last.className=c0;last.innerHTML=h0;
    const V=boardVoid(F,B,lx,ly,3400,-14);later(F,GO,()=>V.go());
    let prev=null;
    [['none','scaleY(.5)'],['up','scaleY(.3)'],['up','scaleY(.82)']].forEach(([k,t],i)=>later(F,TO+i*DT,()=>{if(!V.w)return;if(!i)V.tiles[7].style.visibility='hidden';ghost(prev,DT*2.4);
      const lr=rel(fxRect(last),V.G),g=frm(V.w,k==='up'?all[6]:last,lr,t);if(k==='up')[['i','8'],['b','Iguana'],['em','3']].forEach(([s,v])=>{const e=g.querySelector(s);if(e)e.textContent=v});
      addSh(g,'0 0 20px rgba(227,23,63,.7)');chroma(g,DT*.8,1);prev=g}));
    later(F,TO+2*DT+50,fin);later(F,CK,()=>V.crack(lx,ly));
    later(F,TC,()=>{rs.show();V.brk(1,rs.c);chroma(rs.tw(last),600,1);rs.end(1700);
      all.forEach((t,i)=>{const d=120+((i%4)*2+(i>3?1:0))*70;later(F,d,()=>{const t2=d<1700?rs.tw(t):t;chroma(t2,420);kA(t2,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:700,fill:'none'})})});
      const br=fxRect(bd),fr=kP(F,`left:${br.left-10}px;top:${br.top-10}px;width:${br.width+20}px;height:${br.height+20}px;border-radius:18px;box-shadow:0 0 0 3px ${CRL},0 0 30px ${CR}`);
      kA(fr,[{opacity:0},{opacity:0,offset:.1},{opacity:1,offset:.22},{opacity:1,offset:.62},{opacity:0}],{duration:1800,fill:'forwards'});ring(F,lx,ly,CRL,280,620,80,2)})})}

  /* ROMPE RULETAS «Ya estaba rota»: la ruleta gira a toda velocidad; el espacio se desgarra y a su alrededor queda un hueco redondo del vacío: la
     ruleta queda a color, quieta, y en 3 fotogramas sueltos (cada uno más adelante en su giro) se agrieta y se separa en pedazos,
     dejando su estela roja; la dimensión se rompe: la ruleta YA ESTÁ ROTA y sus pedazos ya van volando. ~3 s */
  function brB(wh){return new Promise(res=>{const F=fxLay('pa6'),rim=wh.querySelector('.pa6-rim'),Rr=fxRect(rim),[cx,cy]=ctr(wh),VR=pad(Rr,Rr.width*.24),GO=260,TO=GO+400,DT=180,CK=TO+3*DT+140,TC=CK+250,END=TC+1900;
    later(F,END,()=>{fxDone(F);res()});
    const w=voidL(F,VR,'50%',{sc:.8,ms:2600});w.style.opacity='.01';const wr0=rel(fxRect(wh),VR);
    const m=getComputedStyle(wh.querySelector('.pa6-wr')).transform,mm=/matrix\(([^,]+),([^,]+)/.exec(m),base=mm?Math.atan2(+mm[2],+mm[1])*180/Math.PI:0;
    const mk=(d,rot,cr,jt)=>{const g=fxClone(wh,wr0);g.querySelector('.pa6-wr').style.transform=`rotate(${f2(base+rot)}deg)`;if(cr)g.querySelector('.pa6-wr').insertAdjacentHTML('beforeend',cracks());
      if(d)g.querySelectorAll('.pa6-sl').forEach(sl=>{const a=(+sl.dataset.a)*Math.PI/180;sl.style.transform=`translate(${f2(Math.cos(a)*d)}px,${f2(Math.sin(a)*d)}px) rotate(${f2(jt?kR(-14,14):0)}deg)`});
      addSh(g.querySelector('.pa6-rim'),'0 0 46px rgba(227,23,63,.65)');g.style.opacity='0';w.appendChild(g);return g};
    const g0=mk(0,0,0),FR=[mk(0,34,1),mk(24,70,0,1),mk(64,108,0,1)];g0.style.opacity='1';
    later(F,GO,()=>cutOpen(F,w,VR,'50%',cx,cy,-28));
    let prev=g0;FR.forEach((g,k)=>later(F,TO+k*DT,()=>{if(prev===g0){g0.remove()}else ghost(prev,DT*2.4);g.style.opacity='1';chroma(g,DT*.8,1);prev=g}));
    const rs=resTop(F,wh);let vc=null;later(F,CK,()=>{vc=vcrack(F,w,VR,cx,cy,{n:5})});
    later(F,TC,()=>{rs&&rs.show();vc&&vc.go(1.15,rs&&rs.c);const B2=e=>rs?[e,rs.tw(e)]:[e];rs&&rs.end(1900);const wr=wh.querySelector('.pa6-wr'),ang=(base+130)*Math.PI/180;
      B2(wr).forEach(e=>{e.style.animation='none';e.style.transform=`rotate(${f2(base+130)}deg)`});chroma(B2(wr).pop(),500,1);
      [...wh.querySelectorAll('.pa6-sl')].forEach(sl=>{const a=(+sl.dataset.a)*Math.PI/180,d0=64,d1=d0+kR(140,240),fall=kR(160,300),gx=fall*Math.sin(ang),gy=fall*Math.cos(ang),ro=kR(-160,160);
        B2(sl).forEach(sl=>kA(sl,[{transform:`translate(${f2(Math.cos(a)*d0)}px,${f2(Math.sin(a)*d0)}px) rotate(${f2(ro*.15)}deg)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*(d0+d1)*.55+gx*.25)}px,${f2(Math.sin(a)*(d0+d1)*.55+gy*.25)}px) rotate(${f2(ro*.6)}deg)`,opacity:1,offset:.4},
          {transform:`translate(${f2(Math.cos(a)*d1+gx)}px,${f2(Math.sin(a)*d1+gy)}px) rotate(${f2(ro)}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'}))});
      const hub=wh.querySelector('.pa6-hub'),ptr=wh.querySelector('.pa6-ptr');
      B2(hub).forEach(hub=>kA(hub,[{transform:'translate(0,0)'},{transform:'translate(0,220px) rotate(200deg)',opacity:0}],{duration:1300,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}));
      B2(ptr).forEach(ptr=>kA(ptr,[{transform:'translate(0,0)'},{transform:'translate(60px,260px) rotate(120deg)',opacity:0}],{duration:1400,delay:120,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}));
      B2(rim).forEach(rim=>kA(rim,[{filter:'brightness(1.8)',opacity:1},{filter:'brightness(1)',opacity:.35}],{duration:700,fill:'forwards'}));
      shards(F,Rr,16,{s:1.3});ring(F,cx,cy,CRL,Rr.width*1.25,700,0,3);ring(F,cx,cy,CRW,Rr.width*.8,520,80,2)})})}

  /* ===== las escenas en la vitrina ===== */
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||9600)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.25);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sTi=cls=>async(st,api)=>{await api.scene(`<div class="vt-ti"><span class="j-pav vt-mid">${avSVG(api.PL.av)}</span><b class="vt-nm">${api.PL.n}</b><em class="j-ptit ${cls}" style="margin-top:14px;font-size:50px;font-style:normal;font-weight:900">«Atemporal»</em></div>`,'vs-ti');await W8(5000)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Cómo le hiciste?',0],[api.PL,'Ni lo viste venir',1],[api.PL,'Para ti ese momento no existió 😎',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);
      if(me){d.style.opacity='1';await W8(60);f(d.querySelector('p'))}else d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});await W8(1700)}
    if(st.slow&&!api.LITE()){const d=document.createElement('div');d.className='vt-msg me';d.innerHTML=`<span class="j-pav">${avSVG(api.PL.av)}</span><span class="${cls}"><p><b>${api.PL.n}</b>Otra vez, más lento</p></span>`;
      await api.slowOn(st.slow);ch.appendChild(d);await W8(60);f(d.querySelector('p'));await W8(1300);api.slowOff()}await W8(900)};
  const sFo=(id,f)=>async(st,api)=>{await api.scene(`<div class="vt-fo"><span class="j-pav vt-big">${api.fond(id,f())}</span></div>`,'vs-fo');await W8(10600)};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala .j-team')||sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const BRD=async(st,api,A)=>{await api.scene(api.boardHTML(A),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent=A?'140':'40';B.onBack=()=>{B.pt[1].textContent='125'};return B};
  const sPw=(run,A)=>async(st,api)=>{let B=await BRD(st,api,A);await W8(800);await run(B);await W8(900);
    if(st.slow&&!api.LITE()){B=await BRD(st,api,A);await W8(400);await api.zoom(B.gm,1.1);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const sBr=run=>async(st,api)=>{const go=async()=>{const sc=await api.scene(wheelHTML(),'vs-pw');return sc.querySelector('.pa6-wh')};let wh=await go();await W8(1100);await run(wh);await W8(700);
    if(st.slow&&!api.LITE()){wh=await go();await W8(700);await api.zoom(wh,1.12);await api.slowOn(st.slow);await run(wh);api.slowOff();await W8(400);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.atm7={n:'Atemporal B · Tiempo borrado · 7.ª ronda',e:'🕰️',c:CR,c2:CRL,bg:'#0d0610',bg2:'#2a0a1c',
    steps:[S('★','Aura','Vacío carmesí','El marco de la dimensión roja; el espacio se desgarra con orillas dentadas, adentro el tiempo corre y todo brinca adelante',sAura(auraB)),
      S('A','Letras','Fotogramas saltados','Sin vacío: nunca la ves llegar, solo 3 fotogramas sueltos a color con su estela roja, y de golpe ya está',sWr(wrA),.5),
      S('B','Letras','El corte','Un corte parte la palabra: arriba va adelantada y abajo atrasada; brincan dos veces y de golpe se juntan',sWr(wrB),.5),
      S('★','Título','Vacío carmesí','(se queda igual)',sTi('pa6-tiB')),
      S('★','Burbuja','Tiempo borrado','La misma; sus fotogramas ya van derechos, alineados de lado',sBu('pa6-buB',buB),.5),
      S('★','Fondo','Dimensión carmesí','(se queda igual)',sFo('fo_atm6b',fondoB)),
      S('★','Entrada','Tiempo borrado','Ves el futuro; el espacio se desgarra y el tiempo corre; los demás siguen sin darse cuenta y tú llegas a saltos; la dimensión se rompe y ya estás',sEnt(entB),.5),
      S('★','Robo grande','Tiempo borrado','Ves el futuro; el tablero flota sobre el vacío, los puntos brincan a tu marcador y la dimensión se rompe: ya son tuyos',sPw(stB),.5),
      S('★','Remontada','Las rondas que nadie vio','Las rondas pasan de un brinco y el tiempo corre cada vez más rápido; la dimensión se rompe y ya vas ganando',sPw(rmB),.5),
      S('★','Tablero perfecto','Ya estaba destapado','En el vacío la última se voltea a saltos; la dimensión se rompe y ya está destapada',sPw(pfB,PF7),.5),
      S('★','Rompe ruletas','Ya estaba rota','Un hueco del vacío alrededor de la ruleta: se agrieta y se separa a saltos; la dimensión se rompe y ya está rota',sBr(brB),.5)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Atemporal B · «Tiempo borrado» (7.ª ronda)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:26px">${Sx.steps.map(s=>`<li><small>${s.cat}${s.tag!=='★'?' '+s.tag:''}</small>${s.n}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">Letras: escoge A o B · Título, burbuja y fondo como en la 6.ª · Caballo: el «Galope congelado» de la A</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🕰️ Atemporal B · 7.ª ronda';c.querySelector('span').textContent='Con tu visto bueno lo meto al juego y tienes los dos sets';c.hidden=false;await W8(6000)}};
})();
