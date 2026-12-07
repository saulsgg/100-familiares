/* PROPUESTA para el set «Atemporal», variante B «Tiempo borrado» (dic 2026, 5.ª ronda). No es parte del juego: se carga encima de
   juego.html para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py atm5 fuente/rediseno/vitrina/prop_atm5.js).
   La A «Mundo detenido» ya está en el juego; cuando el dueño apruebe esta, el creador tendrá los dos sets.
   Lo que dijo el dueño de la 4.ª ronda (B):
   - Aura: el corte que invierte los colores a rojo le encantó, pero el rayo se veía feo: un corte mucho mejor.
   - Letras: le gustó la idea, pero salía un vacío rectangular grande: el vacío del tamaño de las letras; mejor animación, otro
     corte y la dimensión roja con más detalle.
   - Título: se queda igual.  - Burbuja: sin puntitos ni el rayo; la animación del tiempo borrado, pero mejor.
   - Fondo: el vacío era muy simple (el efecto sí le gustó).  - Entrada: sin el rayito y con mejores efectos.
   - Robo grande: le gustó mucho; mejorarlo con todo lo de arriba.  - Remontada: cambiarla.  - Rompe ruletas: faltaba en la B.
   Lo nuevo: la DIMENSIÓN ROJA con detalle (nebulosa carmesí con vetas rosas y zonas moradas, dos capas de estrellas, todo
   moviéndose a distinto paso) y, adentro, las cosas solo como CONTORNOS DE LUZ (como en el tiempo borrado de cierta serie, sin
   nombres ni personajes); el vacío tiene la forma de lo que se borra (cada letra, el globo, tu fila, el tablero, la ruleta); se
   entra con un CORTE limpio o con un parpadeo que invierte los colores (sin rayos) y se sale de golpe: ya pasó. */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,fxLay,fxDone,fxRect,fxClone}=K;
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
  (()=>{if(document.getElementById('a5w'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.style.cssText='position:absolute;width:0;height:0';
    s.innerHTML=`<filter id="a5w" x="-6%" y="-10%" width="112%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".21 .385 .105 .3 0 .21 .385 .105 .3 0 .21 .385 .105 .3 0 0 0 0 0 1" result="L"/>
      <feGaussianBlur in="L" stdDeviation=".6" result="Lb"/><feConvolveMatrix in="Lb" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="E"/>
      <feColorMatrix in="E" type="matrix" values="0 0 0 0 1 0 0 0 0 .92 0 0 0 0 .95 3.2 0 0 0 0" result="W"/><feGaussianBlur in="W" stdDeviation="2.2" result="Bl"/>
      <feColorMatrix in="Bl" type="matrix" values="0 0 0 0 1 0 0 0 0 .12 0 0 0 0 .3 0 0 0 1.8 0" result="G"/><feMerge><feMergeNode in="G"/><feMergeNode in="W"/><feMergeNode in="W"/></feMerge></filter>`;document.body.appendChild(s)})();
  const wire=(par,el,r,t)=>{r=r||fxRect(el);const g=fxClone(el,r);g.style.filter='url(#a5w)';if(t){if(!g.__k||Math.abs(g.__k-1)<.001)g.style.transformOrigin='50% 50%';g.style.transform=(g.style.transform&&g.style.transform!=='none'?g.style.transform+' ':'')+t}if(par.__st&&par.__st.parentNode===par)par.insertBefore(g,par.__st);else par.appendChild(g);return g};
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
  /* el futuro: una ventanita de la dimensión roja que parpadea encima de algo, con su contorno y lo que va a pasar */
  const vision=(F,el,ms,o)=>{o=o||{};const r=fxRect(el),P=14,R2=pad(r,P),w=win(F,R2,'20px',{sc:.55,ms:ms||900}),c=wire(w,el,{left:P,top:P,width:r.width,height:r.height});
    if(o.pt){const pr=rel(fxRect(o.pt),R2);c.querySelectorAll('.vt-pt').forEach(e=>{e.style.visibility='hidden'});kP(w,`left:${f2(pr.left+pr.width/2)}px;top:${f2(pr.top+pr.height/2)}px;transform:translate(-50%,-50%);font:900 44px/1 Rubik,sans-serif;color:#fff;filter:drop-shadow(0 0 3px ${CRL}) drop-shadow(0 0 12px ${CR});white-space:nowrap`,o.n)}
    if(o.crown){const ar=rel(fxRect(o.crown),R2);kP(w,`left:${f2(ar.left+ar.width/2)}px;top:${f2(ar.top+6)}px;transform:translate(-50%,-100%);font-size:30px;line-height:1;filter:drop-shadow(0 0 6px ${CR})`,'👑')}
    const fr=kP(F,`left:${f2(R2.left)}px;top:${f2(R2.top)}px;width:${f2(R2.width)}px;height:${f2(R2.height)}px`);
    [[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>kP(fr,`left:${a?'auto':'-7px'};right:${a?'-7px':'auto'};top:${b?'auto':'-7px'};bottom:${b?'-7px':'auto'};width:22px;height:22px;border:0 solid #fff;border-top-width:${b?0:4}px;border-bottom-width:${b?4:0}px;border-left-width:${a?0:4}px;border-right-width:${a?4:0}px;filter:drop-shadow(0 0 4px ${CR})`));
    const FK=[{opacity:0},{opacity:1,offset:.06},{opacity:.4,offset:.3},{opacity:1,offset:.4},{opacity:.55,offset:.64},{opacity:1,offset:.78},{opacity:0}];
    [w,fr].forEach(e=>kA(e,FK,{duration:ms||800,easing:'steps(1,end)',fill:'forwards'}));return w};

  /* ================= AURA ================= */
  const lay=(back,front,mix)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${(mix||[]).map(([m,c])=>L(c,'mix-blend-mode:'+m)).join('')}${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  const arcP=(r,a0,a1)=>{const P=a=>`${f2(100+Math.cos(a*Math.PI/180)*r)} ${f2(100+Math.sin(a*Math.PI/180)*r)}`;return`M${P(a0)} A${r} ${r} 0 0 1 ${P(a1)}`};
  /* «Vacío carmesí»: el aro carmesí con sus arcos; cada 4.6 s UN CORTE limpio lo cruza en diagonal (se dibuja de un jalón, con las
     puntas afiladas) y por la abertura todo se invierte a rojo: tu animalito en negativo carmesí con la dimensión roja (nebulosa con
     vetas y estrellas) por encima; de golpe se cierra: ya pasó (los arcos ya brincaron, pedazos que se van y una onda) */
  function auraB(){const T=4.6,J=.4,E=.7,q=f2,x1=6,y1=170,x2=194,y2=30,LL=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,j0=J-.022;
    let arcs='',sh='';
    for(let k=0;k<3;k++){const a=k*120;arcs+=`<path d="${arcP(112,a,a+52)}" fill="none" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><path d="${arcP(112,a+6,a+46)}" fill="none" stroke="${CRW}" stroke-width="1.6" stroke-linecap="round"/>`}
    const back=`<circle cx="100" cy="100" r="114" fill="none" stroke="${CR}" stroke-opacity=".22" stroke-width="14"/><circle cx="100" cy="100" r="122" fill="none" stroke="${PU}" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 9"/>`+
      `<g>${arcs}<animateTransform attributeName="transform" type="rotate" values="0 100 100;150 100 100;250 100 100;360 100 100" keyTimes="0;${E};${E};1" dur="${T}s" repeatCount="indefinite"/></g>`;
    /* la abertura: una franja a lo largo del corte que se ensancha y, al regresar, desaparece de golpe */
    const op=id=>`<clipPath id="${id}"><rect x="-300" y="0" width="${q(LL+600)}" height="0" transform="translate(${x1} ${y1}) rotate(${q(ang)})">${AN('y','0;0;-160;-160;0;0',`0;${q(J)};${q(J+.06)};${E};${E};1`,T)}${AN('height','0;0;320;320;0;0',`0;${q(J)};${q(J+.06)};${E};${E};1`,T)}</rect></clipPath>`;
    const negW=`<defs>${op('a5bw')}</defs><g clip-path="url(#a5bw)"><circle cx="100" cy="100" r="104" fill="#fff"/></g>`,negC=`<defs>${op('a5bc')}</defs><g clip-path="url(#a5bc)"><circle cx="100" cy="100" r="104" fill="${CR}"/></g>`;
    const neb=`<defs>${op('a5bt')}<clipPath id="a5bk"><circle cx="100" cy="100" r="104"/></clipPath></defs><g clip-path="url(#a5bk)"><g clip-path="url(#a5bt)"><g opacity=".85">`+
      `<image href="${TEX.neb}" x="-20" y="-20" width="240" height="240" preserveAspectRatio="none"><animateTransform attributeName="transform" type="translate" values="0 0;-18 9" dur="${T}s" repeatCount="indefinite"/></image>`+
      `<image href="${TEX.s1}" x="0" y="0" width="200" height="200"><animateTransform attributeName="transform" type="scale" values="1;1;1.14;1.14" keyTimes="0;${J};${E};1" dur="${T}s" repeatCount="indefinite" additive="sum"/></image>`+
      `<image href="${TEX.s2}" x="0" y="0" width="200" height="200"/></g></g></g>`;
    for(let k=0;k<10;k++){const a=(k*36+(k%2)*14)*Math.PI/180,x=100+Math.cos(a)*84,y=100+Math.sin(a)*84,dx=Math.cos(a)*(46+(k%3)*14),dy=Math.sin(a)*(46+(k%3)*14),s=9+(k%3)*4;
      sh+=`<polygon points="0,${-s} ${q(s*.8)},${q(s*.5)} ${q(-s*.6)},${q(s*.7)}" fill="url(#a5b-sh)" stroke="${CRW}" stroke-width=".8" opacity="0"><animateTransform attributeName="transform" type="translate" values="${q(x)} ${q(y)};${q(x)} ${q(y)};${q(x+dx)} ${q(y+dy)};${q(x+dx)} ${q(y+dy)}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;${120+k*20};${120+k*20}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/>${AN('opacity','0;0;1;0;0',`0;${E};${q(E+.004)};${q(E+.1)};1`,T)}</polygon>`}
    /* el corte: dos lentes (brillo carmesí y centro blanco) que crecen desde una punta y luego se adelgazan */
    const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
    const slash=`<g transform="translate(${x1} ${y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(J+.05)};${q(J+.1)};1`,T)}`+
      `<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .08;1 .08" keyTimes="0;${q(j0)};${J};${q(J+.09)};1" dur="${T}s" repeatCount="indefinite"/>${lens(9,CR,.35)}${lens(5,CRL,.6)}${lens(2.4,'#fff',1)}</g>`+
      `<circle r="7" fill="#fff" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${q(LL)} 0;${q(LL)} 0" keyTimes="0;${q(j0)};${J};1" dur="${T}s" repeatCount="indefinite"/>${AN('r','0;0;7;0;0',`0;${q(j0)};${q(J-.004)};${q(J+.02)};1`,T)}</circle></g>`;
    const front=`<defs><linearGradient id="a5b-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CRW}"/><stop offset=".35" stop-color="${CRL}"/><stop offset=".7" stop-color="${MG}"/><stop offset="1" stop-color="#2a0638"/></linearGradient></defs>`+
      slash+sh+`<circle cx="100" cy="100" r="104" fill="#fff" opacity="0">${AN('opacity','0;0;.55;0;0',`0;${E};${E};${q(E+.03)};1`,T)}</circle>`+
      `<circle cx="100" cy="100" r="112" fill="none" stroke="${CRL}" stroke-width="2" opacity="0">${AN('r','112;112;112;150;150',`0;${E};${E};${q(E+.07)};1`,T)}${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.07)};1`,T)}</circle>`;
    return lay(back,front,[['difference',negW],['color',negC],['screen',neb]])}

  /* ================= LETRAS ================= */
  /* UN CORTE cruza la palabra; por donde pasa, CADA LETRA (del tamaño de su casilla) se abre a la dimensión roja y ahí solo se ve su
     contorno de luz, que brinca en 3 fotogramas sueltos (cada letra a su ritmo) dejando huellas; de golpe se cierra: las letras YA
     ESTÁN, con un destello de colores y pedacitos de la dimensión que se desprenden. ~1.2 s */
  function wrB(box){const C=cells(box),F=fxLay('pa5'),R=fxRect(box),L=C.map(c=>c.querySelector('i')),SL=130,TO=SL+100,DT=130,TC=TO+3*DT+60,END=TC+620;later(F,END,()=>fxDone(F));
    L.forEach(l=>{l.style.opacity='0'});
    const x1=R.left-60,x2=R.right+60,ya=R.top+R.height*.74,yb=R.top+R.height*.26,yAt=x=>ya+(yb-ya)*(x-x1)/(x2-x1);
    corte(F,x1,ya,x2,yb,{ms:SL,w:3.6,hold:420});
    const WW=[],jit=L.map(()=>kR(-35,35)),off=L.map(()=>[kR(-13,13),kR(-10,10),kR(-40,40),kR(.7,1.25)]);
    C.forEach((c,i)=>{const r=fxRect(c),rad=radOf(c,'8px'),t=SL*Math.max(0,Math.min(1,(r.left+r.width/2-x1)/(x2-x1)));
      later(F,t,()=>{inv(F,r,rad,45);const w=win(F,r,rad,{sc:.42,ms:1400}),Y1=yAt(r.left)-r.top,Y2=yAt(r.right)-r.top,H=r.height*1.3;WW[i]=w;
        kA(w,[{clipPath:`polygon(0 ${f2(Y1)}px,100% ${f2(Y2)}px,100% ${f2(Y2)}px,0 ${f2(Y1)}px)`},{clipPath:`polygon(0 ${f2(Y1-H)}px,100% ${f2(Y2-H)}px,100% ${f2(Y2+H)}px,0 ${f2(Y1+H)}px)`}],{duration:120,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'})})});
    L.forEach((l,i)=>{for(let k=0;k<3;k++)later(F,Math.max(SL,TO+k*DT+jit[i]*(k<2?1:.4)),()=>{const w=WW[i];if(!w)return;const u=[1,.5,.16][k],[ox,oy,ro,sk]=off[i];
      const g=wire(w,l,rel(fxRect(l),fxRect(C[i])),`translate(${f2(ox*u)}px,${f2(oy*u)}px) rotate(${f2(ro*u)}deg) scale(${f2(1+(sk-1)*u)})`);
      later(F,DT*.75,()=>{g.style.opacity='.3'});later(F,DT*1.8,()=>g.remove())})});
    later(F,TC,()=>{WW.forEach(w=>w&&w.remove());C.forEach((c,i)=>{const r=fxRect(c);inv(F,r,radOf(c,'8px'),40);shards(F,r,3,{s:.5})});
      L.forEach(l=>{l.style.opacity='';chroma(l,480)});C.forEach(c=>kA(c,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:520,fill:'none'}))});
    return END}

  /* ================= TÍTULO (se queda como en la 4.ª ronda) ================= */
  css.textContent+=`.pa5-tiB{display:inline-block;background:radial-gradient(circle,#fff 0 1px,rgba(255,255,255,0) 1.6px) 0 0/23px 19px,radial-gradient(circle,${CRW} 0 1px,rgba(255,214,222,0) 1.6px) 7px 9px/31px 27px,
        repeating-linear-gradient(100deg,${PU} 0,${MG} 60px,${CR} 95px,${CRL} 120px,${MG} 150px,${PU} 200px);
      -webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-stroke:1px rgba(255,214,222,.55);
      animation:pa5TiB 4s linear infinite,pa5TiBs 4s steps(1,end) infinite}
    @keyframes pa5TiB{0%{background-position:0 0,7px 9px,0 0}100%{background-position:-46px 38px,-55px 63px,-200px 0}}
    @keyframes pa5TiBs{0%,66%{opacity:1;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}67%,70%{opacity:0;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}
      71%{opacity:1;transform:translateX(16px);filter:drop-shadow(-16px 0 0 rgba(255,107,134,.5)) drop-shadow(5px 0 0 rgba(120,220,255,.6))}75%{opacity:1;transform:translateX(16px);filter:drop-shadow(-8px 0 0 rgba(255,107,134,.25)) drop-shadow(0 0 12px ${CR})}
      78%,100%{opacity:1;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}}`;

  /* ================= BURBUJA ================= */
  /* sin puntitos: el globo lleva la dimensión roja muy oscura por dentro (sus vetas apenas se ven) */
  css.textContent+=`.pa5-buB p{background:linear-gradient(160deg,rgba(58,10,38,.84),rgba(22,3,16,.9) 60%,rgba(42,6,56,.86)),url(${TEX.neb}) 0 0/260px!important;
      border:2px solid ${CR};color:#ffe6ea!important;box-shadow:0 0 12px rgba(227,23,63,.5),inset 0 0 14px rgba(122,31,162,.45)}.pa5-buB p b{color:${CRL}!important}`;
  /* al mandarla: su lugar parpadea en negativo y se vuelve una ventana a la dimensión roja con la forma del globo; adentro solo su
     contorno de luz, que brinca en 3 fotogramas (llegando y enderezándose); de golpe se cierra y el globo YA ESTÁ (~0.5 s) */
  function buB(p){const F=fxLay('pa5'),r=fxRect(p),rad=radOf(p,'16px'),TC=470,END=1100;later(F,END,()=>fxDone(F));p.style.opacity='0';
    inv(F,r,rad,60);let w=null;later(F,40,()=>{w=win(F,r,rad,{sc:.6,ms:1000});openAt(w,24,r.height/2,Math.hypot(r.width,r.height),140)});
    [[-34,-5,.92],[-13,2,.97],[-3,0,1]].forEach(([dx,ro,s],k)=>later(F,110+k*115,()=>{if(!w)return;const g=wire(w,p,{left:0,top:0,width:r.width,height:r.height},`translate(${dx}px,${k?0:4}px) rotate(${ro}deg) scale(${s})`);
      later(F,90,()=>{g.style.opacity='.3'});later(F,210,()=>g.remove())}));
    later(F,TC,()=>{if(w)w.remove();inv(F,r,rad,40);p.style.opacity='';chroma(p,460);shards(F,r,6,{s:.6});
      kA(p,[{boxShadow:`0 0 0 2px ${CRL},0 0 22px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:560,fill:'none'})})}

  /* ================= FONDO (formato de FOND: [defs, relleno, adentro]; 120×120) ================= */
  /* «Dimensión carmesí»: la nebulosa con vetas (textura que se repite) y dos capas de estrellas que se mueven a distinto paso, más
     estrellas que se alejan del centro; cada 5 s UN CORTE la cruza y TODO BRINCA hacia adelante (se borró un pedazo), con un destello */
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

  /* ================= ENTRADA ================= */
  /* sin rayo: la sala parpadea en negativo y, desde tu lugar, se vuelve la dimensión roja: todos los demás quedan como contornos de
     luz; solo TÚ vas a color, llegando en 3 fotogramas sueltos (cada uno deja su contorno); de golpe se cierra y ya estás en tu
     lugar (destello de colores, tu contorno se apaga un instante después y pedacitos que se desprenden). ~1.2 s */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pa5'),r=fxRect(li),R=fxRect(room),rad=radOf(room,'18px'),[x,y]=ctr(li),GO=240,TO=GO+320,DT=150,TC=TO+3*DT+40,END=TC+760;
    later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+60);
    const W0=win(F,R,rad,{ms:2400});W0.style.opacity='.01';wire(W0,room,{left:0,top:0,width:R.width,height:R.height});let w=null;
    later(F,GO,()=>{inv(F,R,rad,80);later(F,60,()=>{W0.style.opacity='';openAt(W0,x-R.left,y-R.top,Math.hypot(R.width,R.height),260);w=W0})});
    const rr=rel(r,R);
    [-250,-104,-20].forEach((dx,k)=>later(F,TO+k*DT,()=>{if(!w)return;const c=fxClone(li,rr);c.style.transform=`translateX(${dx}px)`;w.appendChild(c);chroma(c,DT*.8,1);
      later(F,DT*.92,()=>{c.remove();if(!w.isConnected)return;const g=wire(w,li,rr,`translateX(${dx}px)`);kA(g,[{opacity:.85},{opacity:0}],{duration:DT*1.8,fill:'forwards'})})}));
    later(F,TC,()=>{W0.remove();inv(F,R,rad,45);li.style.opacity='';chroma(li,560,1);shards(F,r,8,{s:.8});
      kA(li,[{boxShadow:`0 0 0 2px ${CRL},0 0 26px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:700,fill:'none'});
      const g=wire(F,li,r);kA(g,[{opacity:.9,transform:'translateX(-14px)'},{opacity:0,transform:'translateX(-2px)'}],{duration:420,fill:'forwards'})})})}

  /* ================= PODERES ================= */
  const em=t=>t.querySelector('em');
  const dimTiles=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='hidden';kA(t,[{opacity:.42,filter:'grayscale(.7)'},{opacity:.42,filter:'grayscale(.7)'}],{duration:3000,fill:'forwards'})});
  const rivalsHuh=B=>{kA(B.pt[0],[{opacity:1},{opacity:.3},{opacity:1},{opacity:.35},{opacity:1}],{duration:560,easing:'steps(1,end)',fill:'none'})};
  /* el tablero entra al tiempo borrado desde un punto: todo queda como contornos y solo tu equipo va a color */
  /* (se arma antes, casi invisible, porque copiar el tablero y dibujar sus contornos tarda; go() lo enseña) */
  const boardVoid=(F,B,x,y,ms)=>{const gm=B.gm,G=fxRect(gm),rad=radOf(gm,'18px'),tm=B.tm[1],w=win(F,G,rad,{ms:ms||3600}),o={G,rad,w:null};w.style.opacity='.01';
    o.wg=wire(w,gm,{left:0,top:0,width:G.width,height:G.height});const me=fxClone(tm,rel(fxRect(tm),G));me.style.filter=`drop-shadow(0 0 10px ${CR})`;w.appendChild(me);o.me=me;
    o.go=()=>{inv(F,G,rad,80);later(F,50,()=>{w.style.opacity='';openAt(w,x-G.left,y-G.top,Math.hypot(G.width,G.height)*1.05,260);o.w=w})};o.kill=()=>w.remove();return o};
  /* ROBO GRANDE «Tiempo borrado»: primero ves el futuro (una ventanita de la dimensión roja sobre tu equipo, ya con 125); el tablero
     entra al tiempo borrado desde tu marcador: todo es contorno y solo tu equipo va a color; los puntos de las fichas brincan hacia tu
     marcador en 3 fotogramas sueltos dejando su contorno; de golpe se cierra: YA PASÓ (los puntos son tuyos y las fichas apagadas). ~2.6 s */
  function stB(B){return new Promise(res=>{const F=fxLay('pa5'),T=B.tiles,pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt),VS=900,TO=VS+340,DT=170,TC=TO+3*DT+60,END=TC+1100;later(F,END,()=>{fxDone(F);res()});
    const V=boardVoid(F,B,sx,sy);vision(F,tm,VS,{pt,n:'125'});later(F,VS,()=>V.go());
    let EP=null;
    [.3,.64,.92].forEach((u,k)=>later(F,TO+k*DT,()=>{if(!V.w)return;const G=V.G,tx=sx-G.left,ty=sy-G.top;
      if(!EP){EP=T.map(t=>{const er=fxRect(em(t));return[er.left+er.width/2-G.left,er.top+er.height/2-G.top,em(t).textContent]});V.wg.querySelectorAll('.vt-tile.on em').forEach(e=>{e.style.visibility='hidden'})}
      EP.forEach(([ex,ey,v])=>{const e=kP(V.w,`left:${f2(ex+(tx-ex)*u)}px;top:${f2(ey+(ty-ey)*u)}px;transform:translate(-50%,-50%) scale(${f2(1-u*.3)});font:900 40px/1 Rubik,sans-serif;color:#fff;filter:drop-shadow(0 0 3px ${CRL}) drop-shadow(0 0 10px ${CR});white-space:nowrap`,v);
        later(F,DT*.85,()=>{e.style.color='transparent';e.style.webkitTextStroke=`1.5px ${CRW}`;e.style.opacity='.5'});later(F,DT*2.3,()=>e.remove())})}));
    later(F,TC,()=>{V.kill();inv(F,V.G,V.rad,45);B.onBack&&B.onBack();dimTiles(T);rivalsHuh(B);chroma(pt,560,1);
      kA(pt,[{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:520,fill:'none'});ring(F,sx,sy,CRL,240,560,0,2);shards(F,fxRect(tm),8,{s:.8})})})}

  /* REMONTADA (nueva) «La parte borrada»: vas perdiendo 40 a 120. El tablero entra al tiempo borrado y aparece la película de la
     partida (Inicio, 1.ª, 2.ª, 3.ª ronda —en las que ibas perdiendo— y el Final); un corte se lleva los cuadros en los que ibas
     perdiendo (se vuelven contorno y se deshacen), la película se junta (del Inicio directo al Final) y se mete a tu marcador; de golpe
     se cierra: YA VAS GANANDO 165 a 120, con corona. ~2.6 s */
  css.textContent+=`.pa5-fr{position:absolute;top:0;height:124px;width:162px;background:repeating-linear-gradient(90deg,rgba(255,214,222,.8) 0 9px,rgba(0,0,0,0) 9px 18px) 6px 5px/150px 6px no-repeat,
      repeating-linear-gradient(90deg,rgba(255,214,222,.8) 0 9px,rgba(0,0,0,0) 9px 18px) 6px 113px/150px 6px no-repeat,#12030c;box-shadow:0 0 0 1px rgba(255,107,134,.5)}
    .pa5-fr>div{position:absolute;left:6px;top:16px;width:150px;height:92px;border-radius:6px;background:linear-gradient(160deg,#2a1238,#1a0b24);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Rubik,sans-serif}
    .pa5-fr.lo>div{background:linear-gradient(160deg,#4a0a22,#26040f)}.pa5-fr.win>div{background:linear-gradient(160deg,#4a3410,#2a1a06);box-shadow:inset 0 0 0 2px ${GD},0 0 18px rgba(255,182,39,.6)}
    .pa5-fr b{font:900 34px/1 Rubik,sans-serif;color:#fff;white-space:nowrap}.pa5-fr b i{font-style:normal;color:${GD}}.pa5-fr b u{text-decoration:none;color:${TQ}}.pa5-fr b s{text-decoration:none;color:rgba(255,255,255,.5);margin:0 6px}
    .pa5-fr small{margin-top:6px;font:800 15px/1 Rubik,sans-serif;color:rgba(255,214,222,.8);letter-spacing:.04em}`;
  function rmB(B){return new Promise(res=>{const F=fxLay('pa5'),pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(tm),GO=240,SA=GO+330,ER=GO+860,CL=GO+1180,SH=GO+1460,TC=GO+1650,END=TC+1300;later(F,END,()=>{fxDone(F);res()});
    const V=boardVoid(F,B,sx,sy,3600);later(F,GO,()=>V.go());
    const FR=[['0','0','INICIO',''],['10','60','1.ª RONDA','lo'],['25','90','2.ª RONDA','lo'],['40','120','3.ª RONDA','lo'],['165','120','FINAL','win']],FW=162,GAP=0,G=fxRect(B.gm),SW=FR.length*FW;
    const S=kP(F,`left:${f2(G.left+G.width/2-SW/2)}px;top:${f2(G.top+G.height*.58-62)}px;width:${SW}px;height:124px;filter:drop-shadow(0 6px 18px rgba(0,0,0,.6))`);
    const fe=FR.map(([a,b,l,c],i)=>{const e=kP(S,`left:${i*FW}px;opacity:0`,`<div><b><i>${a}</i><s>–</s><u>${b}</u></b><small>${l}</small></div>`,'pa5-fr '+c);
      later(F,SA+i*60,()=>{e.style.opacity='1';chroma(e,200)});return e});
    /* el corte se lleva lo de en medio */
    later(F,ER,()=>{const r1=fxRect(fe[1]),r3=fxRect(fe[3]);corte(F,r1.left,r1.bottom+26,r1.left+4,r1.top-26,{ms:70,w:3});corte(F,r3.right,r3.top-26,r3.right-4,r3.bottom+26,{ms:70,w:3});
      later(F,90,()=>{[1,2,3].forEach(i=>{const e=fe[i],r=fxRect(e);e.style.filter='url(#a5w)';later(F,90,()=>{shards(F,r,9,{s:.9});kA(e,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.92)'}],{duration:220,fill:'forwards'})})})})});
    /* la película se junta: del Inicio directo al Final */
    later(F,CL,()=>{const d=1.5*FW;kA(fe[0],[{transform:'translateX(0)'},{transform:`translateX(${d}px)`}],{duration:260,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});
      kA(fe[4],[{transform:'translateX(0)'},{transform:`translateX(${-d}px)`}],{duration:260,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});
      later(F,250,()=>{const r=fxRect(fe[4]);inv(F,pad(r,6),'8px',50);chroma(fe[4],260,1)})});
    /* y se mete a tu marcador */
    later(F,SH,()=>{const r=fxRect(S),cx=r.left+r.width/2,cy=r.top+r.height/2;kA(S,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${f2(sx-cx)}px,${f2(sy-cy)}px) scale(.18)`,opacity:.3}],{duration:190,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'})});
    later(F,TC,()=>{S.remove();V.kill();inv(F,V.G,V.rad,45);pt.textContent='165';chroma(pt,620,1);kA(pt,[{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:620,fill:'none'});
      const av=tm.querySelector('.tav'),ar=fxRect(av),cw=kP(F,`left:${ar.left+ar.width/2}px;top:${ar.top+4}px;font-size:40px;line-height:1;transform:translate(-50%,-100%)`,'👑');chroma(cw,600,1);
      kA(B.tm[0],[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)'}],{duration:420,fill:'forwards'});rivalsHuh(B);ring(F,sx,sy,CRL,fxRect(tm).width*1.2,620,0,2);shards(F,fxRect(tm),8,{s:.8})})})}

  /* TABLERO PERFECTO (nuevo) «Ya estaba destapado»: les falta la última; el tablero entra al tiempo borrado desde ella y ahí solo se
     ve su contorno volteándose en 3 fotogramas sueltos; de golpe se cierra: la última YA ESTÁ destapada y todo el tablero brilla
     carmesí ficha por ficha, con un marco. ~2.3 s */
  const PF7=[['Perro',30],['Gato',22],['Pájaro',14],['Pez',10],['Hámster',8],['Conejo',6],['Tortuga',5]];
  function pfB(B){return new Promise(res=>{const F=fxLay('pa5'),all=B.all,last=all[7],bd=B.bd,[lx,ly]=ctr(last),GO=240,TO=GO+330,DT=150,TC=TO+3*DT+50,END=TC+1700;later(F,END,()=>{fxDone(F);res()});
    const V=boardVoid(F,B,lx,ly,3000);later(F,GO,()=>V.go());
    [['none','scaleY(.55) skewX(-8deg)'],['up','scaleY(.35) translateY(-4px)'],['up','scaleY(.85)']].forEach(([k,t],i)=>later(F,TO+i*DT,()=>{if(!V.w)return;const lr=rel(fxRect(last),V.G);let g;
      if(k==='up'){g=wire(V.w,all[6],lr,t);[['i','8'],['b','Iguana'],['em','3']].forEach(([s,v])=>{const e=g.querySelector(s);if(e)e.textContent=v})}else g=wire(V.w,last,lr,t);
      later(F,DT*.8,()=>{g.style.opacity='.3'});later(F,DT*1.9,()=>g.remove())}));
    later(F,TC,()=>{V.kill();inv(F,V.G,V.rad,45);last.className='vt-tile on';last.innerHTML='<i>8</i><b>Iguana</b><em>3</em>';chroma(last,600,1);
      all.forEach((t,i)=>{const d=((i%4)*2+(i>3?1:0))*70;later(F,d,()=>{chroma(t,420);kA(t,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 0 0 rgba(255,107,134,0),0 0 0 rgba(227,23,63,0)'}],{duration:700,fill:'none'})})});
      const br=fxRect(bd),fr=kP(F,`left:${br.left-10}px;top:${br.top-10}px;width:${br.width+20}px;height:${br.height+20}px;border-radius:18px;box-shadow:0 0 0 3px ${CRL},0 0 30px ${CR}`);
      kA(fr,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.6},{opacity:0}],{duration:1600,fill:'forwards'});ring(F,lx,ly,CRL,280,620,0,2);shards(F,fxRect(last),8,{s:.8})})})}

  /* ROMPE RULETAS (nuevo) «Ya estaba rota»: la ruleta gira a toda velocidad; parpadea en negativo y se vuelve una ventana redonda a la
     dimensión roja: ahí solo se ve su contorno, que en 3 fotogramas sueltos se agrieta y se separa en pedazos; de golpe se cierra: la
     ruleta YA ESTÁ ROTA y sus pedazos ya van volando. ~2.6 s */
  const WC=['#ff2d8a','#5a1f86','#1fd1c1','#ffb627'],WLB=['×1','×2','×1','×3','×1','×2','×1','×4'];
  css.textContent+='@keyframes pa5spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}';
  const wheelHTML=()=>{const R=170,P=a=>`${f2(Math.cos(a*Math.PI/180)*R)} ${f2(Math.sin(a*Math.PI/180)*R)}`;let s='';
    for(let i=0;i<8;i++){const a0=i*45-112.5,a1=a0+45,am=a0+22.5,lx=Math.cos(am*Math.PI/180)*112,ly=Math.sin(am*Math.PI/180)*112;
      s+=`<svg class="pa5-sl" data-a="${am}" viewBox="-190 -190 380 380" style="position:absolute;left:0;top:0;width:380px;height:380px;overflow:visible"><path d="M0 0 L${P(a0)} A${R} ${R} 0 0 1 ${P(a1)} Z" fill="${WC[i%4]}" stroke="#fff5f8" stroke-width="4" stroke-linejoin="round"/>`+
        `<text x="${f2(lx)}" y="${f2(ly)}" transform="rotate(${f2(am+90)} ${f2(lx)} ${f2(ly)})" text-anchor="middle" dominant-baseline="central" font-family="Rubik,sans-serif" font-weight="900" font-size="34" fill="#fff">${WLB[i]}</text></svg>`}
    return `<div class="pa5-wh" style="position:relative;width:380px;height:380px;margin:-90px 0 -40px;transform:scale(.78)"><div class="pa5-rim" style="position:absolute;left:-16px;top:-16px;width:412px;height:412px;border-radius:50%;background:#3a1650;box-shadow:0 0 0 5px #ffb627,0 0 34px rgba(255,45,138,.55)"></div>`+
      `<div class="pa5-wr" style="position:absolute;left:0;top:0;width:380px;height:380px;animation:pa5spin .55s linear infinite">${s}</div>`+
      `<div class="pa5-hub" style="position:absolute;left:160px;top:160px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffb627 60%,#c47a00);box-shadow:0 0 0 4px #fff5f8"></div>`+
      `<div class="pa5-ptr" style="position:absolute;left:170px;top:-40px;width:40px;height:48px;background:#fff5f8;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 3px 0 rgba(0,0,0,.4))"></div></div>`};
  const cracks=()=>{let s='';for(let i=0;i<8;i++){const a=(i*45-112.5)*Math.PI/180;let d='M0 0';for(let k=1;k<=5;k++){const rr=k*34,j=(k%2?1:-1)*kR(.04,.1);d+=` L${f2(Math.cos(a+j)*rr)} ${f2(Math.sin(a+j)*rr)}`}s+=`<path d="${d}"/>`}
    return svgNS(380,380,'-190 -190 380 380',`<g fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px ${CR}) drop-shadow(0 0 2px #fff)">${s}</g>`,'position:absolute;left:0;top:0;overflow:visible')};
  function brB(wh){return new Promise(res=>{const F=fxLay('pa5'),rim=wh.querySelector('.pa5-rim'),Rr=fxRect(rim),[cx,cy]=ctr(wh),GO=240,TO=GO+280,DT=150,TC=TO+3*DT+40,END=TC+1900;later(F,END,()=>{fxDone(F);res()});
    /* (los fotogramas se arman antes, casi invisibles) */
    const w=win(F,Rr,'50%',{sc:.8,ms:2400});w.style.opacity='.01';const wr0=rel(fxRect(wh),Rr),g0=wire(w,wh,wr0);
    const FR=[0,24,64].map((d,k)=>{const g=wire(w,wh,wr0);g.style.opacity='0.01';if(!k)g.querySelector('.pa5-wr').insertAdjacentHTML('beforeend',cracks());
      else g.querySelectorAll('.pa5-sl').forEach(sl=>{const a=(+sl.dataset.a)*Math.PI/180;sl.style.transform=`translate(${f2(Math.cos(a)*d)}px,${f2(Math.sin(a)*d)}px) rotate(${f2((k-1)*kR(-14,14))}deg)`});return g});
    later(F,GO,()=>{inv(F,Rr,'50%',70);later(F,50,()=>{w.style.opacity='';openAt(w,Rr.width/2,Rr.height/2,Rr.width*.72,200)})});
    FR.forEach((g,k)=>later(F,TO+k*DT,()=>{if(!k)g0.remove();g.style.opacity='1';later(F,DT*.8,()=>{g.style.opacity='.3'});later(F,DT*1.9,()=>g.remove())}));
    later(F,TC,()=>{w.remove();inv(F,Rr,'50%',45);const wr=wh.querySelector('.pa5-wr'),m=getComputedStyle(wr).transform,mm=/matrix\(([^,]+),([^,]+)/.exec(m),ang=mm?Math.atan2(+mm[2],+mm[1]):0;
      wr.style.animation='none';wr.style.transform=`rotate(${f2(ang*180/Math.PI)}deg)`;chroma(wr,500,1);
      [...wh.querySelectorAll('.pa5-sl')].forEach(sl=>{const a=(+sl.dataset.a)*Math.PI/180,d0=64,d1=d0+kR(140,240),fall=kR(160,300),gx=fall*Math.sin(ang),gy=fall*Math.cos(ang),ro=kR(-160,160);
        kA(sl,[{transform:`translate(${f2(Math.cos(a)*d0)}px,${f2(Math.sin(a)*d0)}px) rotate(${f2(ro*.15)}deg)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*(d0+d1)*.55+gx*.25)}px,${f2(Math.sin(a)*(d0+d1)*.55+gy*.25)}px) rotate(${f2(ro*.6)}deg)`,opacity:1,offset:.4},
          {transform:`translate(${f2(Math.cos(a)*d1+gx)}px,${f2(Math.sin(a)*d1+gy)}px) rotate(${f2(ro)}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'})});
      const hub=wh.querySelector('.pa5-hub'),ptr=wh.querySelector('.pa5-ptr');
      kA(hub,[{transform:'translate(0,0)'},{transform:'translate(0,220px) rotate(200deg)',opacity:0}],{duration:1300,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'});
      kA(ptr,[{transform:'translate(0,0)'},{transform:'translate(60px,260px) rotate(120deg)',opacity:0}],{duration:1400,delay:120,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'});
      kA(rim,[{filter:'brightness(1.8)',opacity:1},{filter:'brightness(1)',opacity:.35}],{duration:700,fill:'forwards'});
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
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const BRD=async(st,api,A)=>{await api.scene(api.boardHTML(A),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent=A?'140':'40';B.onBack=()=>{B.pt[1].textContent='125'};return B};
  const sPw=(run,A)=>async(st,api)=>{let B=await BRD(st,api,A);await W8(800);await run(B);await W8(900);
    if(st.slow&&!api.LITE()){B=await BRD(st,api,A);await W8(400);await api.zoom(B.gm,1.1);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const sBr=run=>async(st,api)=>{const go=async()=>{const sc=await api.scene(wheelHTML(),'vs-pw');return sc.querySelector('.pa5-wh')};let wh=await go();await W8(1100);await run(wh);await W8(700);
    if(st.slow&&!api.LITE()){wh=await go();await W8(700);await api.zoom(wh,1.12);await api.slowOn(st.slow);await run(wh);api.slowOff();await W8(400);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.atm5={n:'Atemporal B · Tiempo borrado · 5.ª ronda',e:'🕰️',c:CR,c2:CRL,bg:'#0d0610',bg2:'#2a0a1c',
    steps:[S('B','Aura','Vacío carmesí','Un corte limpio la cruza y por la abertura todo se invierte a rojo, con la dimensión roja adentro; de golpe ya pasó',sAura(auraB)),
      S('B','Letras','Tiempo borrado','Un corte cruza la palabra; cada letra se abre a la dimensión roja (del tamaño de su casilla), su contorno brinca en fotogramas sueltos y de golpe ya están',sWr(wrB),.5),
      S('B','Título','Vacío carmesí','(se queda igual)',sTi('pa5-tiB')),
      S('B','Burbuja','Tiempo borrado','Sin puntitos ni rayo: su lugar parpadea en negativo, adentro solo su contorno brinca y de golpe ya está',sBu('pa5-buB',buB),.5),
      S('B','Fondo','Dimensión carmesí','Nebulosa con vetas y estrellas a distinto paso; un corte la cruza y todo brinca hacia adelante',sFo('fo_atm5b',fondoB)),
      S('B','Entrada','Tiempo borrado','Sin rayo: la sala se vuelve la dimensión roja (todos son contornos), solo tú vas a color en fotogramas sueltos y de golpe ya estás',sEnt(entB),.5),
      S('B','Robo grande','Tiempo borrado','Ves el futuro; todo es contorno menos tu equipo, los puntos brincan en fotogramas sueltos y de golpe ya son tuyos',sPw(stB),.5),
      S('B','Remontada (nueva)','La parte borrada','Se borran de la película los cuadros en los que ibas perdiendo: del Inicio directo al Final, y ya vas ganando',sPw(rmB),.5),
      S('B','Tablero perfecto (nuevo)','Ya estaba destapado','En el tiempo borrado solo se ve la última voltearse en fotogramas sueltos; de golpe ya está destapada',sPw(pfB,PF7),.5),
      S('B','Rompe ruletas (nuevo)','Ya estaba rota','Su contorno se agrieta y se separa en fotogramas sueltos; de golpe la ruleta ya está rota y sus pedazos van volando',sBr(brB),.5)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Atemporal B · «Tiempo borrado» (5.ª ronda)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(5,1fr);text-align:left;margin-top:26px">${Sx.steps.map(s=>`<li><small>${s.cat}</small>${s.n}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">Caballo: el «Galope congelado» de la A (o te propongo uno propio de la B)</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🕰️ Atemporal B · 5.ª ronda';c.querySelector('span').textContent='Si te late, lo meto al juego y tienes los dos sets';c.hidden=false;await W8(6000)}};
})();
