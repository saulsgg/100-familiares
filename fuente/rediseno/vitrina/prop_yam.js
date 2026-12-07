/* PROPUESTA (demo rápida) para el set «Atemporal», variante B NUEVA (dic 2026). No es parte del juego: se carga encima de
   juego.html para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py yam fuente/rediseno/vitrina/prop_yam.js).
   El dueño pidió cambiar la idea de la B («Tiempo borrado») por otra: cortes azules en el espacio y el momento en que el tiempo se
   congela y todo se quiebra como vidrio (inspirado en cierto poder de un videojuego de acción; sin nombres, sin espada, sin ropa ni
   frases: puros efectos). Distinta de la A «Mundo detenido»: aquí no hay esfera ni gris; el tiempo simplemente se queda quieto,
   azulado, y lo importante son los CORTES y el VIDRIO QUE SE ROMPE. Demo con 4 piezas: aura, letras, entrada y robo grande.
   Lo reusado de la 6.ª ronda (prop_atm6.js): los ayudantes, la textura (ahora azul: el espacio que se ve por las grietas) y el
   marco del aura (en azul, con 3 cortes). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kC,kP,kA,fxLay,fxDone,fxRect,fxClone}=K;
  const CR='#2f7bff',CRL='#8fd0ff',CRW='#e8f7ff',MG='#3b2bd0',PU='#1a1f7a';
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
  /* destello de colores separados (azul/violeta) al aparecer de golpe */
  const chroma=(el,ms,big)=>{const d=big?5:3;kA(el,[{filter:`drop-shadow(${d}px 0 0 rgba(90,170,255,.95)) drop-shadow(-${d*2}px 0 0 rgba(170,110,255,.7)) drop-shadow(0 0 12px ${CR})`},{filter:'drop-shadow(0 0 0 rgba(90,170,255,0)) drop-shadow(0 0 0 rgba(170,110,255,0)) drop-shadow(0 0 0 rgba(47,123,255,0))'}],{duration:ms||420,easing:'ease-out',fill:'none'})};
  /* el espacio que se ve por las grietas: nebulosa azul y estrellas (misma receta que la dimensión roja, en azul) */
  const RND=(s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646})(91371);
  const vno=P=>{const g=new Float32Array(P*P).map(()=>RND());return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,X0=((xi%P)+P)%P,Y0=((yi%P)+P)%P,X1=(X0+1)%P,Y1=(Y0+1)%P,
    a=g[Y0*P+X0],b=g[Y0*P+X1],c=g[Y1*P+X0],d=g[Y1*P+X1],sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}};
  const fbm=(N,P0,oc)=>{const L=[...Array(oc)].map((_,o)=>vno(P0<<o));return(x,y)=>{let s=0,a=1,t=0;for(let o=0;o<oc;o++){const P=P0<<o;s+=a*L[o](x/N*P,y/N*P);t+=a;a*=.52}return s/t}};
  const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  const TEX=(()=>{const N=320,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),D=im.data;
    const n1=fbm(N,4,5),n2=fbm(N,2,4),n3=fbm(N,5,4),n4=fbm(N,3,3);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=n1(i,j),h=n2(i,j),r=1-Math.abs(2*n3(i,j)-1),f=Math.pow(r,13),w=n4(i,j);
      const d=ss(.36,.72,a),hi=ss(.58,.82,a),pu=ss(.4,.66,h);
      let R=4+(14-4)*d,G=8+(48-8)*d,B=22+(150-22)*d;R+=(60)*pu*d;G+=(-18)*pu*d;B+=(25)*pu*d;
      R+=(70-R)*hi*.6;G+=(150-G)*hi*.6;B+=(255-B)*hi*.6;const k=f*(.3+d*.7)*(.5+w*.7);R+=(190-R)*k*.8;G+=(230-G)*k*.7;B+=(255-B)*k*.75;
      const o=(j*N+i)*4;D[o]=R;D[o+1]=G;D[o+2]=B;D[o+3]=255}
    x.putImageData(im,0,0);const neb=cv.toDataURL('image/webp',.9);
    const star=(n,sz,big)=>{const c=document.createElement('canvas');c.width=c.height=sz;const y=c.getContext('2d');
      const dot=(X,Y,s,col,gl)=>{for(const ox of[-sz,0,sz])for(const oy of[-sz,0,sz]){const px=X+ox,py=Y+oy;if(px<-20||py<-20||px>sz+20||py>sz+20)continue;
        const g=y.createRadialGradient(px,py,0,px,py,s*gl);g.addColorStop(0,col);g.addColorStop(.25,col.replace(/[\d.]+\)$/,'.45)'));g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));y.fillStyle=g;y.beginPath();y.arc(px,py,s*gl,0,7);y.fill();
        y.fillStyle='rgba(255,255,255,.95)';y.beginPath();y.arc(px,py,s*.5,0,7);y.fill();
        if(big&&s>1.5){y.strokeStyle='rgba(220,240,255,.75)';y.lineWidth=.8;y.beginPath();y.moveTo(px-s*4,py);y.lineTo(px+s*4,py);y.moveTo(px,py-s*4);y.lineTo(px,py+s*4);y.stroke()}}};
      for(let k=0;k<n;k++){const s=big?.7+RND()*1.6:.5+RND()*.9;dot(RND()*sz,RND()*sz,s,RND()<.35?'rgba(120,190,255,.9)':'rgba(220,240,255,.9)',big?4:3)}return c.toDataURL()};
    return{neb,s1:star(70,256,0),s2:star(14,256,1)}})();
  const lay=(back,front,mix)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${(mix||[]).map(([m,c])=>L(c,'mix-blend-mode:'+m)).join('')}${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  const arcP=(r,a0,a1)=>{const P=a=>`${f2(100+Math.cos(a*Math.PI/180)*r)} ${f2(100+Math.sin(a*Math.PI/180)*r)}`;return`M${P(a0)} A${r} ${r} 0 0 1 ${P(a1)}`};
  /* un corte del aura (como el de la 6.ª ronda) que cruza en el instante Jq */
  const SLY=(X1,Y1,X2,Y2,Jq,T)=>{const q=f2,LL=Math.hypot(X2-X1,Y2-Y1),ang=Math.atan2(Y2-Y1,X2-X1)*180/Math.PI,j0=Jq-.022;
    const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
    return `<g transform="translate(${X1} ${Y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(Jq+.05)};${q(Jq+.1)};1`,T)}`+
      `<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .08;1 .08" keyTimes="0;${q(j0)};${q(Jq)};${q(Jq+.09)};1" dur="${T}s" repeatCount="indefinite"/>${lens(8,CR,.35)}${lens(4.5,CRL,.6)}${lens(2.2,'#fff',1)}</g>`+
      `<circle r="6" fill="#fff" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${q(LL)} 0;${q(LL)} 0" keyTimes="0;${q(j0)};${q(Jq)};1" dur="${T}s" repeatCount="indefinite"/>${AN('r','0;0;6;0;0',`0;${q(j0)};${q(Jq-.004)};${q(Jq+.02)};1`,T)}</circle></g>`};
  /* «Filo azul»: el marco de la 6.ª ronda en azul; tres cortes cruzan seguidos, por la grieta se ve el espacio y al final el vidrio
     de adentro se quiebra (los pedacitos salen volando) y todo lo que gira brinca adelante */
  function auraY(){const T=4.6,J=.4,E=.7,q=f2,x1=6,y1=170,x2=194,y2=30,LL=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,j0=J-.022;
    /* giro con brinco: n vueltas de T reparten 360°; en cada una brinca s grados en E */
    const sk=(n,s,dir)=>{const tot=360/n,v=tot-s,V=[],KT=[];let a=0;for(let i=0;i<n;i++){V.push(a);KT.push(i/n);a+=v*E;V.push(a);KT.push((i+E)/n);a+=s;V.push(a);KT.push((i+E)/n);a+=v*(1-E)}V.push(a);KT.push(1);
      return`<animateTransform attributeName="transform" type="rotate" values="${V.map(v=>`${q(v*dir)} 100 100`).join(';')}" keyTimes="${KT.map(x=>q(x)).join(';')}" dur="${q(T*n)}s" repeatCount="indefinite"/>`};
    let arcs='',frg='',sh='';
    for(let k=0;k<3;k++){const a=k*120;
      arcs+=`<path d="${arcP(114,a-24,a+28)}" fill="none" stroke="${CR}" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>`+
        `<path d="${arcP(114,a-12,a+40)}" fill="none" stroke="${CR}" stroke-opacity=".36" stroke-width="5.5" stroke-linecap="round"/>`+
        `<path d="${arcP(114,a,a+52)}" fill="none" stroke="${CR}" stroke-width="6.5" stroke-linecap="round"/><path d="${arcP(114,a+6,a+46)}" fill="none" stroke="${CRW}" stroke-width="1.8" stroke-linecap="round"/>`}
    for(let k=0;k<4;k++){const a=k*90+45,P=(d,s,o)=>{const t=(a-d)*Math.PI/180,x=100+Math.cos(t)*147,y=100+Math.sin(t)*147;return`<polygon points="0,${-s} ${q(s*.75)},${q(s*.55)} ${q(-s*.7)},${q(s*.6)}" transform="translate(${q(x)} ${q(y)}) rotate(${q(a-d+30)})" fill="url(#ay-sh)" stroke="${CRW}" stroke-width=".7" opacity="${o}"/>`};
      frg+=P(16,6,.18)+P(8,6.5,.4)+P(0,7,1)}
    for(let k=0;k<10;k++){const a=(k*36+(k%2)*14)*Math.PI/180,x=100+Math.cos(a)*84,y=100+Math.sin(a)*84,dx=Math.cos(a)*(46+(k%3)*14),dy=Math.sin(a)*(46+(k%3)*14),s=9+(k%3)*4;
      sh+=`<polygon points="0,${-s} ${q(s*.8)},${q(s*.5)} ${q(-s*.6)},${q(s*.7)}" fill="url(#ay-sh)" stroke="${CRW}" stroke-width=".8" opacity="0"><animateTransform attributeName="transform" type="translate" values="${q(x)} ${q(y)};${q(x)} ${q(y)};${q(x+dx)} ${q(y+dy)};${q(x+dx)} ${q(y+dy)}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;${120+k*20};${120+k*20}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/>${AN('opacity','0;0;1;0;0',`0;${E};${q(E+.004)};${q(E+.1)};1`,T)}</polygon>`}
    const defs=`<defs><linearGradient id="ay-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CRW}"/><stop offset=".35" stop-color="${CRL}"/><stop offset=".7" stop-color="${MG}"/><stop offset="1" stop-color="#0a1240"/></linearGradient>`+
      `<radialGradient id="ay-halo" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="150"><stop offset=".6" stop-color="${CR}" stop-opacity="0"/><stop offset=".72" stop-color="${CR}" stop-opacity=".5"/><stop offset=".82" stop-color="${MG}" stop-opacity=".28"/><stop offset=".98" stop-color="${PU}" stop-opacity="0"/></radialGradient>`+
      `<radialGradient id="ay-mg" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="132"><stop offset=".74" stop-color="#000"/><stop offset=".79" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`+
      `<mask id="ay-m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280"><circle cx="100" cy="100" r="132" fill="url(#ay-mg)"/></mask></defs>`;
    const back=defs+`<circle cx="100" cy="100" r="150" fill="url(#ay-halo)"/>`+
      `<g mask="url(#ay-m)"><g>${sk(4,26,-1)}<image href="${TEX.neb}" x="-60" y="-60" width="320" height="320" preserveAspectRatio="none" opacity=".95"/></g><g>${sk(2,40,1)}<image href="${TEX.s2}" x="-20" y="-20" width="240" height="240"/><image href="${TEX.s1}" x="-20" y="-20" width="240" height="240"/></g></g>`+
      `<circle cx="100" cy="100" r="101" fill="none" stroke="${CR}" stroke-opacity=".25" stroke-width="8"/><circle cx="100" cy="100" r="101" fill="none" stroke="${CRL}" stroke-width="1.6"/>`+
      `<circle cx="100" cy="100" r="128" fill="none" stroke="${CRL}" stroke-opacity=".85" stroke-width="1.3"/>`+
      `<g>${sk(2,50,-1)}<circle cx="100" cy="100" r="137" fill="none" stroke="${CRW}" stroke-opacity=".78" stroke-width="3" stroke-dasharray="34 8 6 8 58 10 4 10 20 8"/></g>`+
      `<circle cx="100" cy="100" r="142" fill="none" stroke="${PU}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 7"/>`+
      `<g>${sk(1,100,1)}${arcs}</g><g>${sk(2,70,1)}${frg}</g>`;
    /* la abertura del corte (como en la 5.ª ronda) */
    const op=id=>`<clipPath id="${id}"><rect x="-300" y="0" width="${q(LL+600)}" height="0" transform="translate(${x1} ${y1}) rotate(${q(ang)})">${AN('y','0;0;-160;-160;0;0',`0;${q(J)};${q(J+.06)};${E};${E};1`,T)}${AN('height','0;0;320;320;0;0',`0;${q(J)};${q(J+.06)};${E};${E};1`,T)}</rect></clipPath>`;
    const negW=`<defs>${op('aybw')}</defs><g clip-path="url(#aybw)"><circle cx="100" cy="100" r="104" fill="#fff"/></g>`,negC=`<defs>${op('aybc')}</defs><g clip-path="url(#aybc)"><circle cx="100" cy="100" r="104" fill="${CR}"/></g>`;
    const neb=`<defs>${op('aybt')}<clipPath id="aybk"><circle cx="100" cy="100" r="104"/></clipPath></defs><g clip-path="url(#aybk)"><g clip-path="url(#aybt)"><g opacity=".85">`+
      `<image href="${TEX.neb}" x="-20" y="-20" width="240" height="240" preserveAspectRatio="none"><animateTransform attributeName="transform" type="translate" values="0 0;-18 9" dur="${T}s" repeatCount="indefinite"/></image>`+
      `<image href="${TEX.s1}" x="0" y="0" width="200" height="200"><animateTransform attributeName="transform" type="scale" values="1;1;1.14;1.14" keyTimes="0;${J};${E};1" dur="${T}s" repeatCount="indefinite" additive="sum"/></image>`+
      `<image href="${TEX.s2}" x="0" y="0" width="200" height="200"/></g></g></g>`;
    const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
    const slash=`<g transform="translate(${x1} ${y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(J+.05)};${q(J+.1)};1`,T)}`+
      `<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .08;1 .08" keyTimes="0;${q(j0)};${J};${q(J+.09)};1" dur="${T}s" repeatCount="indefinite"/>${lens(9,CR,.35)}${lens(5,CRL,.6)}${lens(2.4,'#fff',1)}</g>`+
      `<circle r="7" fill="#fff" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${q(LL)} 0;${q(LL)} 0" keyTimes="0;${q(j0)};${J};1" dur="${T}s" repeatCount="indefinite"/>${AN('r','0;0;7;0;0',`0;${q(j0)};${q(J-.004)};${q(J+.02)};1`,T)}</circle></g>`;
    const front=slash+SLY(12,40,190,150,J+.045,T)+SLY(108,-8,90,208,J+.09,T)+sh+`<circle cx="100" cy="100" r="104" fill="#fff" opacity="0">${AN('opacity','0;0;.55;0;0',`0;${E};${E};${q(E+.03)};1`,T)}</circle>`+
      `<circle cx="100" cy="100" r="128" fill="none" stroke="${CRW}" stroke-width="2.5" opacity="0">${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.05)};1`,T)}</circle>`+
      `<circle cx="100" cy="100" r="112" fill="none" stroke="${CRL}" stroke-width="2" opacity="0">${AN('r','112;112;112;156;156',`0;${E};${E};${q(E+.07)};1`,T)}${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.07)};1`,T)}</circle>`;
    return lay(back,front,[['color',negC],['screen',neb]])}
  const em=t=>t.querySelector('em');
  const dimTiles=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='hidden';kA(t,[{opacity:.42,filter:'grayscale(.7)'},{opacity:.42,filter:'grayscale(.7)'}],{duration:3000,fill:'forwards'})});
  const rivalsHuh=B=>{kA(B.pt[0],[{opacity:1},{opacity:.3},{opacity:1},{opacity:.35},{opacity:1}],{duration:560,easing:'steps(1,end)',fill:'none'})};
  /* ========================================================================================================================
     LO NUEVO: el tiempo se congela (todo queda quieto, oscuro y azulado, sin esfera), aparecen los cortes azules en el aire, un
     instante de calma, un destello (como guardar la espada) y TODO SE QUIEBRA COMO VIDRIO por donde pasaron los cortes: los pedazos
     caen y debajo ya pasó. Los pedazos son copias congeladas de lo que había, recortadas con las líneas de los cortes.
     ======================================================================================================================== */
  const FZ='grayscale(1) brightness(.74) sepia(1) hue-rotate(176deg) saturate(2.3)';
  const splitP=(P,a,b,c)=>{const L=[],R=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=a*p[0]+b*p[1]+c,dq=a*q[0]+b*q[1]+c;
    if(dp>=0)L.push(p);if(dp<=0)R.push(p);if((dp>0&&dq<0)||(dp<0&&dq>0)){const t=dp/(dp-dq),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];L.push(x);R.push(x)}}return[L,R]};
  const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
  const cent=P=>{let x=0,y=0,A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=a[0]*b[1]-b[0]*a[1];A+=c;x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c}
    if(Math.abs(A)<1e-6){P.forEach(p=>{x+=p[0];y+=p[1]});return[x/P.length,y/P.length]}return[x/(3*A),y/(3*A)]};
  /* partir el rectángulo W×H con líneas (cada una [x,y,ángulo] en coordenadas locales) */
  const polysOf=(W,H,L)=>{let P=[[[0,0],[W,0],[W,H],[0,H]]];L.forEach(([x,y,an])=>{const x2=x+Math.cos(an),y2=y+Math.sin(an),a=y2-y,b=x-x2,c=-(a*x+b*y),N=[];
    P.forEach(p=>{const[l,r]=splitP(p,a,b,c);if(l.length>2&&area(l)>6)N.push(l);if(r.length>2&&area(r)>6)N.push(r)});P=N});return P};
  /* de orilla a orilla de R (con margen m), la línea que pasa por (x,y) con ángulo a */
  const span=(R,x,y,a,m)=>{m=m==null?30:m;const c=Math.cos(a),s=Math.sin(a),X0=R.left-m,X1=R.left+R.width+m,Y0=R.top-m,Y1=R.top+R.height+m;let t0=-1e9,t1=1e9;
    if(Math.abs(c)>1e-6){let a1=(X0-x)/c,a2=(X1-x)/c;if(a1>a2)[a1,a2]=[a2,a1];t0=Math.max(t0,a1);t1=Math.min(t1,a2)}
    if(Math.abs(s)>1e-6){let b1=(Y0-y)/s,b2=(Y1-y)/s;if(b1>b2)[b1,b2]=[b2,b1];t0=Math.max(t0,b1);t1=Math.min(t1,b2)}
    return[x+c*t0,y+s*t0,x+c*t1,y+s*t1]};
  /* EL CORTE azul: una línea de luz con las puntas afiladas que se dibuja de un jalón; con keep se queda como una rayita fina */
  const cut=(F,x1,y1,x2,y2,o)=>{o=o||{};const L=Math.hypot(x2-x1,y2-y1),a=Math.atan2(y2-y1,x2-x1),w=o.w||3.4,h=Math.ceil(w*3+8),ms=o.ms||70;
    const lens=(ww,fill,op)=>`<path d="M0 ${h} Q${f2(L*.5)} ${f2(h-ww)} ${f2(L)} ${h} Q${f2(L*.5)} ${f2(h+ww)} 0 ${h}Z" fill="${fill}" opacity="${op}"/>`;
    const e=kP(F,`left:${f2(x1)}px;top:${f2(y1-h)}px;width:${f2(L)}px;height:${h*2}px;transform-origin:0 50%;transform:rotate(${f2(a)}rad);filter:drop-shadow(0 0 ${f2(w*1.8)}px ${CR}) drop-shadow(0 0 2px #fff)`,
      svgNS(f2(L),h*2,`0 0 ${f2(L)} ${h*2}`,lens(w*2.8,CRL,.55)+lens(w,'#fff',1),'display:block;overflow:visible;transform-origin:50% 50%'));
    kA(e,[{clipPath:'inset(-60% 100% -60% 0)'},{clipPath:'inset(-60% 0% -60% 0)'}],{duration:ms,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
    const K=o.keep?[{transform:'scaleY(1)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.25},{transform:'scaleY(.2)',opacity:.85}]:
      [{transform:'scaleY(1)',opacity:1},{transform:'scaleY(1)',opacity:1,offset:.2},{transform:'scaleY(.12)',opacity:.8,offset:.6},{transform:'scaleY(.03)',opacity:0}];
    kA(e.firstChild,K,{duration:o.hold||(o.keep?300:360),delay:ms,easing:'ease-in',fill:'both'});
    const t=kP(F,`left:${f2(x1-14)}px;top:${f2(y1-14)}px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,#fff 0 16%,rgba(143,208,255,.85) 38%,rgba(47,123,255,0) 70%)`);
    kA(t,[{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${f2(x2-x1)}px,${f2(y2-y1)}px) scale(1.3)`,opacity:1,offset:ms/(ms+110)},{transform:`translate(${f2(x2-x1)}px,${f2(y2-y1)}px) scale(.2)`,opacity:0}],{duration:ms+110,easing:'linear',fill:'forwards'});
    later(F,ms+120,()=>t.remove());if(!o.keep)later(F,ms+(o.hold||360)+40,()=>e.remove());return e};
  /* el tiempo se congela: TODA la pantalla queda quieta, oscura y azulada (un destello frío al entrar); off() regresa el color */
  const freeze=F=>{const e=kP(F,`left:0;top:0;width:100%;height:100%;backdrop-filter:${FZ};-webkit-backdrop-filter:${FZ}`),
      v=kP(F,'left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 42%,rgba(2,6,30,.62))'),
      fl=kP(F,'left:0;top:0;width:100%;height:100%;background:#dff2ff');kA(fl,[{opacity:.5},{opacity:0}],{duration:220,fill:'forwards'});later(F,240,()=>fl.remove());
    return{off(ms){[e,v].forEach(x=>kA(x,[{opacity:1},{opacity:0}],{duration:ms||280,fill:'forwards'}))}}};
  /* las copias congeladas no se mueven: sus dibujos animados (SVG) se pausan en el mismo cuadro */
  const tops=r=>[...r.querySelectorAll('svg')].filter(s=>!s.parentElement||!s.parentElement.closest('svg'));
  const still=(dst,src)=>{const a=src.flatMap?src.flatMap(tops):tops(src),b=tops(dst);b.forEach((s,i)=>{try{s.pauseAnimations();if(a[i])s.setCurrentTime(a[i].getCurrentTime())}catch(e){}})};
  /* EL VIDRIO: una copia congelada (azulada) de els dentro de R, ya partida en pedazos por las líneas L ([x,y,ángulo] en coordenadas
     de la pantalla); se ve entera hasta que se cuartea (crack) y luego se quiebra (shatter): los pedazos salen desde (ox,oy) y caen */
  const glass=(F,els,R,L,o)=>{o=o||{};const W=R.width,H=R.height,ox=(o.ox==null?R.left+W/2:o.ox)-R.left,oy=(o.oy==null?R.top+H/2:o.oy)-R.top;
    const wrap=kP(F,`left:${f2(R.left)}px;top:${f2(R.top)}px;width:${f2(W)}px;height:${f2(H)}px`);
    const glow=kP(wrap,`left:0;top:0;width:100%;height:100%;border-radius:${px(o.rad||0)};opacity:0;background:radial-gradient(ellipse at ${f2(ox)}px ${f2(oy)}px,#fff,${CRL} 14%,${CR} 42%,rgba(59,43,208,.85) 75%,rgba(30,20,110,.6))`);
    const content=document.createElement('div');content.style.cssText=`position:absolute;left:0;top:0;width:${f2(W)}px;height:${f2(H)}px;filter:${FZ};border-radius:${px(o.rad||0)};background:${o.bg||'#0c1434'}`;
    els.forEach(el=>content.appendChild(fxClone(el,rel(fxRect(el),R))));wrap.appendChild(content);still(content,els);
    const P=polysOf(W,H,L.map(([x,y,a])=>[x-R.left,y-R.top,a]));
    const pcs=P.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(([x,y])=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});
      x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;const bw=Math.ceil(x1)-x0+1,bh=Math.ceil(y1)-y0+1,pts=p.map(([x,y])=>`${f2(x-x0)} ${f2(y-y0)}`);
      const d=document.createElement('div');d.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${bw}px;height:${bh}px;opacity:.01;clip-path:polygon(${pts.map(s=>s.replace(' ','px ')+'px').join(',')})`;
      const cc=content.cloneNode(true);cc.style.left=-x0+'px';cc.style.top=-y0+'px';d.appendChild(cc);
      const sh=document.createElement('i');sh.style.cssText=`position:absolute;display:block;left:0;top:0;width:100%;height:100%;background:linear-gradient(${kR(95,165)|0}deg,rgba(200,235,255,0) 34%,rgba(225,244,255,.3) 50%,rgba(200,235,255,0) 64%),rgba(120,180,255,.07)`;d.appendChild(sh);
      const ed=document.createElement('i');ed.style.cssText='position:absolute;display:block;left:0;top:0;opacity:0';
      ed.innerHTML=svgNS(bw,bh,`0 0 ${bw} ${bh}`,`<polygon points="${pts.join(' ')}" fill="none" stroke="${CR}" stroke-opacity=".75" stroke-width="10" stroke-linejoin="round"/><polygon points="${pts.join(' ')}" fill="none" stroke="#f2fbff" stroke-width="3.4" stroke-linejoin="round"/>`,'display:block');d.appendChild(ed);
      const[cx,cy]=cent(p);d.style.transformOrigin=`${f2(cx-x0)}px ${f2(cy-y0)}px`;wrap.appendChild(d);still(cc,content);return{d,ed,cx,cy,tx:0,ty:0}});
    const T0=tf0=>`perspective(900px) translate(${f2(tf0[0])}px,${f2(tf0[1])}px) rotateX(${f2(tf0[2]||0)}deg) rotateY(${f2(tf0[3]||0)}deg) rotate(${f2(tf0[4]||0)}deg)`;
    return{wrap,glow,pcs,R,
      crack(){content.remove();pcs.forEach(q=>{q.d.style.opacity='1';const dx=q.cx-ox,dy=q.cy-oy,l=Math.hypot(dx,dy)||1,s=kR(2.5,5.5);q.tx=dx/l*s;q.ty=dy/l*s;
          kA(q.d,[{transform:T0([0,0])},{transform:T0([q.tx,q.ty])}],{duration:90,easing:'ease-out',fill:'forwards'});kA(q.ed,[{opacity:0},{opacity:1}],{duration:90,fill:'forwards'})});
        kA(glow,[{opacity:0},{opacity:.9}],{duration:120,fill:'forwards'})},
      shatter(k){k=k||1;const MD=Math.max(...pcs.map(q=>Math.hypot(q.cx-ox,q.cy-oy)))||1;
        pcs.forEach(q=>{const dx=q.cx-ox,dy=q.cy-oy,l=Math.hypot(dx,dy)||1,u=l/MD,out=(kR(30,90)+u*kR(110,240))*k,ux=dx/l,uy=dy/l,fall=kR(200,430)*k,rz=kR(-45,45),rx=kR(-80,80),ry=kR(-80,80);
          kA(q.d,[{transform:T0([q.tx,q.ty]),opacity:1},{transform:T0([q.tx+ux*out*.45,q.ty+uy*out*.45+fall*.06,rx*.4,ry*.4,rz*.4]),opacity:1,offset:.32},
            {transform:T0([q.tx+ux*out,q.ty+uy*out+fall,rx,ry,rz]),opacity:0}],{duration:kR(950,1300),delay:u*110,easing:'cubic-bezier(.25,.55,.55,1)',fill:'forwards'})});
        kA(glow,[{opacity:.9},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'});
        const fl=kP(wrap,`left:0;top:0;width:100%;height:100%;border-radius:${px(o.rad||0)};background:#f2fbff`);kA(fl,[{opacity:.65},{opacity:0}],{duration:160,fill:'forwards'});
        dust(F,R,o.dust||22,ox+R.left,oy+R.top,k)}}};
  /* polvito de vidrio que sale al quebrarse */
  const dust=(F,R,n,ox,oy,k)=>{for(let i=0;i<n;i++){const X=R.left+kR(.05,.95)*R.width,Y=R.top+kR(.05,.95)*R.height,a=Math.atan2(Y-oy,X-ox)+kR(-.6,.6),s=kR(5,14)*(k||1),go=kR(60,200)*(k||1),
      tri=`${kR(0,40)|0}% 0,100% ${kR(20,60)|0}%,${kR(20,70)|0}% 100%,0 ${kR(30,80)|0}%`;
    const e=kP(F,`left:${f2(X-s/2)}px;top:${f2(Y-s/2)}px;width:${f2(s)}px;height:${f2(s)}px;background:linear-gradient(${kR(0,360)|0}deg,#fff,${CRL} 45%,rgba(47,123,255,.4));clip-path:polygon(${tri})`);
    kA(e,[{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${f2(Math.cos(a)*go)}px,${f2(Math.sin(a)*go+kR(120,260))}px) rotate(${kR(-300,300)|0}deg)`,opacity:0}],{duration:kR(700,1100),easing:'cubic-bezier(.2,.6,.5,1)',fill:'forwards'})}};
  /* LA SECUENCIA: se congela → cortes (los largos parten el vidrio, los cortos solo brillan) → calma → destello (guardar la espada) →
     se cuartea → se quiebra. o: {els,R,rad,L:[[x,y,a]],n:cortos,dt,calm,ox,oy,onCrack,onBreak,k}. Regresa cuánto dura. */
  const quiebre=(F,o)=>{const fz=freeze(F),G=glass(F,o.els,o.R,o.L,o),R=o.R,dt=o.dt||46,C0=150;
    const seq=o.L.map(l=>({l})).concat([...Array(o.n||6)].map(()=>({s:1})));
    for(let i=seq.length-1;i>0;i--){const j=1+Math.floor(kR(0,i));if(j<=i)[seq[i],seq[j]]=[seq[j],seq[i]]}
    const keep=[];seq.forEach((c,i)=>later(F,C0+i*dt,()=>{let p;if(c.l){const[x,y,a]=c.l;p=span(R,x,y,a,26)}else{const a=kR(0,Math.PI),Lg=kR(.25,.5)*Math.min(R.width*1.3,R.width+R.height*.6),cx=R.left+kR(.15,.85)*R.width,cy=R.top+kR(.15,.85)*R.height;
        p=[cx-Math.cos(a)*Lg/2,cy-Math.sin(a)*Lg/2,cx+Math.cos(a)*Lg/2,cy+Math.sin(a)*Lg/2]}
      if(i%2)p=[p[2],p[3],p[0],p[1]];const e=cut(F,p[0],p[1],p[2],p[3],{keep:!!c.l,w:c.l?3.6:2.6,ms:c.l?75:60});if(c.l)keep.push(e)}));
    const SH=C0+seq.length*dt+(o.calm||380),CK=SH+120,BR=CK+(o.hold||240);
    later(F,SH,()=>{keep.forEach(e=>kA(e.firstChild,[{transform:'scaleY(.2)',opacity:.85},{transform:'scaleY(.95)',opacity:1,offset:.3},{transform:'scaleY(.35)',opacity:1}],{duration:200,fill:'forwards'}));
      const fl=kP(G.wrap,'left:0;top:0;width:100%;height:100%;background:#e6f5ff');kA(fl,[{opacity:0},{opacity:.35},{opacity:0}],{duration:200,fill:'forwards'})});
    later(F,CK,()=>{G.crack();keep.forEach(e=>kA(e,[{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}));o.onCrack&&o.onCrack()});
    later(F,BR,()=>{fz.off(300);G.shatter(o.k);o.onBreak&&o.onBreak();later(F,200,()=>keep.forEach(e=>e.remove()))});
    return BR+1500};

  /* ================= LETRAS «Cortes en el aire» ================= */
  /* la caja de la respuesta, vacía, se congela; 4 cortes la cruzan; se quiebra y las letras YA ESTÁN. ~1.4 s */
  function wrY(box){const C=cells(box),F=fxLay('pay'),L=C.map(c=>c.querySelector('i')),CR0=C.map(fxRect),U={left:Math.min(...CR0.map(r=>r.left)),top:Math.min(...CR0.map(r=>r.top))};U.width=Math.max(...CR0.map(r=>r.right))-U.left;U.height=Math.max(...CR0.map(r=>r.bottom))-U.top;const R=pad(U,22,16);L.forEach(l=>{l.style.opacity='0'});
    const A=[-.2,.35,-.62,.12],LN=A.map((a,i)=>[R.left+R.width*(.18+i*.22),R.top+R.height*(i%2?.4:.6),a]);
    const END=quiebre(F,{els:C,R,rad:'14px',L:LN,n:4,dt:40,calm:260,hold:200,k:.6,dust:14,
      onCrack:()=>L.forEach(l=>{l.style.opacity=''}),
      onBreak:()=>{L.forEach(l=>chroma(l,520));C.forEach(c=>kA(c,[{boxShadow:`0 0 0 2px ${CRL},0 0 20px ${CR}`},{boxShadow:'0 0 0 0 rgba(143,208,255,0),0 0 0 rgba(47,123,255,0)'}],{duration:620,fill:'none'}))}});
    later(F,END,()=>fxDone(F));return END-600}

  /* ================= ENTRADA «Espacio quebrado» ================= */
  /* la sala se congela con tu lugar vacío; los cortes la cruzan (dos pasan por tu lugar); se quiebra y YA ESTÁS ahí. ~1.9 s */
  function entY(li,room){return new Promise(res=>{const F=fxLay('pay'),R=pad(fxRect(room),6),[x,y]=ctr(li),rad=radOf(room,'18px');
    const LN=[[x-60,y,-.16],[x+90,y+6,.22],[R.left+R.width*.25,R.top+R.height*.3,1.1],[R.left+R.width*.72,R.top+R.height*.62,-1.0],[R.left+R.width*.5,R.top+R.height*.2,.5]];
    const END=quiebre(F,{els:[room],R,rad,L:LN,n:6,dt:48,calm:340,ox:x,oy:y,k:.9,
      onCrack:()=>{li.style.opacity=''},
      onBreak:()=>{chroma(li,620,1);kA(li,[{boxShadow:`0 0 0 2px ${CRL},0 0 28px ${CR}`},{boxShadow:'0 0 0 0 rgba(143,208,255,0),0 0 0 rgba(47,123,255,0)'}],{duration:800,fill:'none'});ring(F,x,y,CRL,fxRect(li).width*1.1,620,40,2)}});
    later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+80)})}

  /* ================= ROBO GRANDE «Mil cortes» ================= */
  /* el tablero se congela; muchos cortes, uno por cada ficha que te robas; calma; se quiebra y YA PASÓ: los puntos ya son tuyos y
     los números de las fichas quedan partidos por su corte (se separan y se apagan). ~2.9 s */
  function stY(B){return new Promise(res=>{const F=fxLay('pay'),T=B.tiles,pt=B.pt[1],tm=B.tm[1],G=fxRect(B.gm),rad=radOf(B.gm,'18px'),[sx,sy]=ctr(pt);
    const TA=[-.3,.42,-.55,.2],LN=T.map((t,i)=>{const[x,y]=ctr(t);return[x,y,TA[i%4]]}).concat([[G.left+G.width*.5,G.top+G.height*.22,.08],[G.left+G.width*.3,G.top+G.height*.5,1.25]]);
    const ER=T.map(t=>fxRect(em(t)));
    const half=(t,i,top)=>{const e=em(t),r=ER[i],g=fxClone(e,r),k=g.__k||1,a=TA[i%4],cy=r.height/2/k,cx=r.width/2/k,tn=Math.tan(a),yl=cy-cx*tn,yr=cy+cx*tn;
      g.style.clipPath=top?`polygon(-50% -80%,150% -80%,150% ${f2(yr+ (yr-yl)*.5)}px,-50% ${f2(yl-(yr-yl)*.5)}px)`:`polygon(-50% ${f2(yl-(yr-yl)*.5)}px,150% ${f2(yr+(yr-yl)*.5)}px,150% 180%,-50% 180%)`;
      g.style.filter=`drop-shadow(0 0 6px ${CR})`;F.appendChild(g);const d=top?-1:1,mx=Math.cos(a)*16*d,my=Math.sin(a)*16*d+(top?-4:6);
      kA(g,[{transform:`translate(0,0) scale(${k.toFixed(4)})`,opacity:1},{transform:`translate(${f2(mx)}px,${f2(my)}px) scale(${k.toFixed(4)})`,opacity:1,offset:.4},{transform:`translate(${f2(mx*1.6)}px,${f2(my*1.6+18)}px) scale(${k.toFixed(4)})`,opacity:0}],{duration:900,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'})};
    const END=quiebre(F,{els:[B.gm],R:G,rad,L:LN,n:10,dt:44,calm:420,ox:G.left+G.width*.5,oy:G.top+G.height*.55,k:1.1,dust:28,
      onCrack:()=>{B.onBack&&B.onBack();dimTiles(T)},
      onBreak:()=>{T.forEach((t,i)=>{half(t,i,1);half(t,i,0);const r=fxRect(t),[x,y]=ctr(t),p=span(r,x,y,TA[i%4],8);cut(F,p[0],p[1],p[2],p[3],{ms:40,w:2.6,hold:700})});rivalsHuh(B);
        later(F,140,()=>{chroma(pt,640,1);kA(pt,[{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:600,fill:'none'});ring(F,sx,sy,CRL,240,600,0,2);ring(F,sx,sy,CRW,fxRect(tm).width*1.1,700,80,2)})}});
    later(F,END,()=>{fxDone(F);res()})})}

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
  VIT.SETS.yam={n:'Atemporal B nuevo · Cortes en el espacio (demo)',e:'💠',c:CR,c2:CRL,bg:'#050a1c',bg2:'#0c1a44',
    steps:[S('★','Aura','Filo azul','Tres cortes azules cruzan el aura, por la grieta se ve el espacio y el vidrio de adentro se quiebra',sAura(auraY)),
      S('★','Letras','Cortes en el aire','La caja se congela vacía, la cruzan los cortes y al quebrarse ya está tu respuesta',sWr(wrY),.5),
      S('★','Entrada','Espacio quebrado','La sala se congela en azul, los cortes la cruzan y al quebrarse como vidrio ya estás en tu lugar',sEnt(entY),.5),
      S('★','Robo grande','Mil cortes','Se congela el tablero, un corte por cada ficha; se quiebra y los puntos ya son tuyos',sPw(stY),.5)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Atemporal B nuevo · «Cortes en el espacio» (demo rápida)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:26px">${Sx.steps.map(s=>`<li><small>${s.cat}</small>${s.n}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">Si te gusta la idea: título, burbuja, fondo, caballo y los poderes con el mismo estilo</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='💠 Atemporal B nuevo · demo';c.querySelector('span').textContent='¿Así lo imaginabas?';c.hidden=false;await W8(6000)}};
})();
