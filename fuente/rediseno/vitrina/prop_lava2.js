/* PROPUESTAS nuevas para el set «Kaiju volcán» (Lava) (dic 2026, 2.ª ronda). No es parte del juego: se carga encima de juego.html
   para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py lava2 fuente/rediseno/vitrina/prop_lava2.js).
   El dueño pidió rehacerlo todo con el nivel de trabajo de Papupistan y Caprini, menos el robo que derrite las fichas (ese se
   queda y se mejoró mucho: ya está en FXP.lava.st), y que las letras salgan de un «rayo atómico de lava». Dos ideas por pieza:
   A «Aliento atómico»: el poder del kaiju: sus cristales de ámbar se encienden uno por uno (la carga) y sale el rayo de lava.
   B «Corazón del volcán»: la lava misma: costra que se rompe, pisadas que agrietan el piso, erupciones y bombas de lava.
   Nada de modelos en pantalla (el kaiju solo en su icono) ni azules (que no se confunda con cierto monstruo famoso). Versión
   «demo»: la que escoja se afina y se pone en el juego con los ids de siempre (AU.kaiju, WRIN.kaiju, bu_kaiju, ce_kaiju,
   FXP.lava.mv/cl). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kC,kP,kA,kFx,kNow,kQuake,kEmbers,kBoom,kRing,kBeam,kDustTop,kSnd,kSpr,fxLay,fxDone,fxRect,fxClone}=K;
  const Y='#ffd23f',O='#ff6b1a',RD='#e8553e',DR='#8a2416',CK='#2a1210',WH='#fff3c4',AM='#ffb627';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const sm=u=>{u=kC(u,0,1);return u*u*(3-2*u)},eo=u=>1-Math.pow(1-kC(u,0,1),3);
  /* partículas (las mismas del set: llama, chispa, humo) */
  const flame=(E,x,y,k,v)=>E.p({x:x+kR(-4,4)*k,y,vx:kR(-22,22)*k,vy:-kR(80,200)*k*(v||1),g:-40,dr:.8,life:kR(380,760),s:kR(9,17)*k,s1:kR(2,5)*k,a:.95,fl:1,ph:kR(0,6),spr:'flame',rt:kR(-.25,.25)});
  const spark=(E,x,y,sp,up)=>{const a=up?kR(-Math.PI*.9,-Math.PI*.1):kR(0,Math.PI*2),v=kR(.3,1)*(sp||300);E.p({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-kR(40,140),g:600,dr:1.2,life:kR(400,800),s:kR(1.6,3.2),tr:.03,col:'#ffd27a',spr:'spark'})};
  const smoke=(E,x,y,k,a)=>{const r=kR(16,26)*k;E.p({x,y,vx:kR(-14,14),vy:-kR(35,85),life:kR(1500,2400),s:r,s1:r*kR(2,2.8),a:a||.5,fi:.12,spr:'smoke',op:'source-over',rt:kR(0,6),rs:kR(-.0008,.0008),lit:.7})};
  const ember=(E,x,y)=>E.p({x,y,vx:kR(-30,30),vy:-kR(40,120),g:-15,life:kR(900,1600),s:kR(2,4),a:1,fl:1,ph:kR(0,6),spr:'glow',tr:.04,col:'#ff9a30'});
  /* carga: brillo que crece en (x,y) y partículas de luz que se le juntan */
  const charge=(E,pt,ms,R0)=>{const t0=kNow(),gi=kSpr('glow');E.d((x,t,dt)=>{const u=(t-t0)/ms;if(u>=1)return false;const q=pt(),r=R0*(.4+1.1*u*u)*(1+.08*Math.sin(t*.05));
    x.globalCompositeOperation='lighter';x.globalAlpha=.4+.55*u;x.drawImage(gi,q[0]-r,q[1]-r,r*2,r*2);x.globalAlpha=.3*u;x.drawImage(gi,q[0]-r*2.4,q[1]-r*2.4,r*4.8,r*4.8);E.bl=Math.max(E.bl,.3*u);E.lc=q;
    for(let n=Math.floor(dt*(40+220*u*u)+Math.random());n>0;n--){const a=kR(0,Math.PI*2),rr=R0*kR(1.4,3.2),x0=q[0]+Math.cos(a)*rr,y0=q[1]+Math.sin(a)*rr;
      E.p({x0,y0,x:x0,y:y0,hm:()=>pt(),sw:kR(-.4,.4)*rr,life:kR(380,650),s:kR(2.5,5),a:1,fi:.2,fo:.3,tr:.04,col:'#ffe2a0',spr:'spark'})}return true})};
  /* grieta en zigzag que crece y brilla (en el canvas): de (x0,y0) hacia el ángulo a, largo L */
  const crack=(x0,y0,a,L,n)=>{const P=[[x0,y0]];let x=x0,y=y0;for(let i=1;i<=n;i++){a+=kR(-.45,.45);x+=Math.cos(a)*L/n;y+=Math.sin(a)*L/n;P.push([x,y])}return P};
  const drawCrack=(x,P,u,w,hot,a)=>{const m=Math.max(1,Math.min(P.length-1,Math.floor((P.length-1)*u)));
    const path=()=>{x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<=m;i++){const k=i/m;x.lineTo(P[i][0],P[i][1])}};
    x.lineCap='round';x.lineJoin='round';
    /* la orilla quemada de la grieta, el brillo de la lava y el centro (se angosta hacia la punta) */
    x.globalCompositeOperation='source-over';x.globalAlpha=.7*a;x.strokeStyle='#160604';x.lineWidth=w*3.4;path();x.stroke();
    x.globalCompositeOperation='lighter';x.globalAlpha=.45*a;x.strokeStyle=`rgb(255,${Math.round(60+50*hot)},10)`;x.lineWidth=w*2.4;path();x.stroke();
    x.globalAlpha=a;x.strokeStyle=hot>.5?`rgb(255,${Math.round(150+90*hot)},${Math.round(40+120*hot)})`:`rgb(${Math.round(150+200*hot)},${Math.round(40+150*hot)},10)`;x.lineWidth=w*.9;path();x.stroke();x.globalCompositeOperation='source-over'};
  /* un cristal de ámbar (DOM): span recortado como esquirla, de 3 tonos, con contorno oscuro */
  css.textContent=`.pl2-cr{position:absolute;pointer-events:none;transform-origin:50% 100%}
    .pl2-cr::before,.pl2-cr::after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;-webkit-clip-path:polygon(50% 0,100% 62%,76% 100%,24% 100%,0 62%);clip-path:polygon(50% 0,100% 62%,76% 100%,24% 100%,0 62%)}
    .pl2-cr::before{background:${DR}}
    .pl2-cr::after{left:12%;top:9%;width:76%;height:85%;background:linear-gradient(100deg,${WH} 0 22%,${AM} 23% 58%,#d9480f 59%)}
    .pl2-cr.dim::after{filter:brightness(.42) saturate(.7)}`;
  const crystal=(F,x,y,w,h,ang,dim)=>{const c=kP(F,`left:${x-w/2}px;top:${y-h}px;width:${w}px;height:${h}px;transform:rotate(${ang||0}deg)`,'','pl2-cr'+(dim?' dim':''));return c};
  const lightUp=(c,d)=>{c.classList.remove('dim');kA(c,[{filter:'brightness(.55) saturate(.7)'},{filter:`brightness(2.1) drop-shadow(0 0 10px ${Y}) drop-shadow(0 0 22px ${O})`,offset:.25},{filter:`brightness(1.35) drop-shadow(0 0 8px ${O})`}],{duration:420,delay:d||0,fill:'both'})};

  /* ================= AURA ================= (capas alrededor del animalito; viewBox -60 -60 320 320 = 160 %) */
  const lay=(back,front)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}"${kt?` keyTimes="${kt}"`:''} dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  /* A «Carga atómica»: corona de 7 cristales de ámbar (los de su espalda) sobre un aro de roca con vetas de magma; cada 5 s se
     encienden uno por uno de izquierda a derecha, todos dan un destello blanco y sale una onda de fuego; luego se apagan */
  function auraA(){const T=5;let cr='',gl='';const N=7;
    for(let i=0;i<N;i++){const th=(205+i*(130/(N-1)))*Math.PI/180,L=38+20*Math.sin(Math.PI*i/(N-1)),w=11,x=100+Math.cos(th)*104,y=100+Math.sin(th)*104,ti=+(.08+i*.045).toFixed(3),
        kt=`0;${ti};${f2(ti+.04)};.44;.48;.58;.78;1`,D='#5a2410',fill=`${D};${D};${AM};${AM};${WH};${AM};${D};${D}`,hl=`#8a3a14;#8a3a14;${WH};${WH};#fff;${WH};#8a3a14;#8a3a14`;
      const pts=`0,${-w} ${f2(L*.62)},${f2(-w*.72)} ${f2(L)},0 ${f2(L*.62)},${f2(w*.72)} 0,${w}`;
      gl+=`<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(th*180/Math.PI)})"><ellipse cx="${f2(L*.55)}" cy="0" rx="${f2(L*.85)}" ry="${w*2.2}" fill="url(#la-g)" opacity="0">${AN('opacity','0;0;.9;.9;1;.7;0;0',kt,T)}</ellipse></g>`;
      cr+=`<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(th*180/Math.PI)})"><polygon points="${pts}" fill="${D}" stroke="${DR}" stroke-width="3" stroke-linejoin="round">${AN('fill',fill,kt,T)}</polygon>`+
        `<polygon points="4,${f2(-w*.45)} ${f2(L*.6)},${f2(-w*.42)} ${f2(L*.9)},0 ${f2(L*.35)},0" fill="#8a3a14">${AN('fill',hl,kt,T)}</polygon></g>`}
    let em='';for(let i=0;i<9;i++){const a=kR(0,Math.PI*2),x=f2(100+Math.cos(a)*112),y=100+Math.sin(a)*112,d=f2(kR(1.4,2.4)),b=f2(kR(0,2));
      em+=`<circle cx="${x}" cy="${f2(y)}" r="${f2(kR(1.6,2.8))}" fill="${Y}"><animate attributeName="cy" values="${f2(y)};${f2(y-46)}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/>${AN('opacity','0;1;0','0;.3;1',d,` begin="-${b}s"`)}</circle>`}
    const back=`<defs><radialGradient id="la-g"><stop offset="0" stop-color="${WH}" stop-opacity=".95"/><stop offset=".35" stop-color="${Y}" stop-opacity=".6"/><stop offset="1" stop-color="${O}" stop-opacity="0"/></radialGradient>
      <radialGradient id="la-h"><stop offset=".68" stop-color="${O}" stop-opacity="0"/><stop offset=".8" stop-color="${O}" stop-opacity=".55"/><stop offset="1" stop-color="${RD}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="140" fill="url(#la-h)" opacity=".35">${AN('opacity','.3;.3;.5;1;.6;.3;.3','0;.1;.4;.48;.6;.8;1',T)}</circle>${gl}${cr}
      <circle cx="100" cy="100" r="113" fill="none" stroke="${CK}" stroke-width="14"/><circle cx="100" cy="100" r="113" fill="none" stroke="${O}" stroke-width="2.6" stroke-dasharray="16 9 5 13 22 7" opacity=".85">${AN('opacity','.6;.6;1;.6;.6','0;.4;.48;.7;1',T)}</circle>
      <circle cx="100" cy="100" r="120.5" fill="none" stroke="${DR}" stroke-width="2"/>`;
    const front=`<circle cx="100" cy="100" r="105" fill="none" stroke="${Y}" stroke-width="2.4" opacity=".8">${AN('stroke',`${Y};${Y};#fff;${Y};${Y}`,'0;.44;.48;.56;1',T)}</circle>
      <circle cx="100" cy="100" r="108" fill="none" stroke="${WH}" stroke-width="10" opacity="0">${AN('r','108;108;108;200;200','0;.48;.481;.68;1',T)}${AN('opacity','0;0;1;0;0','0;.48;.481;.68;1',T)}${AN('stroke-width','10;10;10;2;2','0;.48;.481;.68;1',T)}</circle>
      <circle cx="100" cy="100" r="108" fill="none" stroke="${O}" stroke-width="8" opacity="0">${AN('r','108;108;108;180;180','0;.53;.531;.74;1',T)}${AN('opacity','0;0;.9;0;0','0;.53;.531;.74;1',T)}</circle>
      <circle cx="100" cy="100" r="101" fill="${O}" opacity="0">${AN('opacity','0;0;.32;0;0','0;.46;.49;.6;1',T)}</circle>${em}`;
    return lay(back,front)}
  /* B «Magma vivo»: un aro de lava de verdad (la textura del set) que corre alrededor, con placas de costra oscura que flotan
     encima, burbujas que revientan y gotas que cuelgan de abajo y caen */
  function auraB(){let bub='',dr='';
    for(let i=0;i<7;i++){const a=(i/7)*Math.PI*2+.4,x=f2(100+Math.cos(a)*116),y=f2(100+Math.sin(a)*116),d=f2(kR(1.6,2.6)),b=f2(kR(0,2.5));
      bub+=`<g><circle cx="${x}" cy="${y}" r="0" fill="${WH}" stroke="${DR}" stroke-width="1.2">${AN('r','0;5.5;6.5;0','0;.7;.8;.81',d,` begin="-${b}s"`)}</circle>`+
        `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${Y}" stroke-width="1.6" opacity="0">${AN('r','6;6;15','0;.8;1',d,` begin="-${b}s"`)}${AN('opacity','0;0;1;0','0;.8;.82;1',d,` begin="-${b}s"`)}</circle></g>`}
    [[70,0],[95,.8],[118,1.6]].forEach(([deg,b])=>{const a=deg*Math.PI/180,x=f2(100+Math.cos(a)*126),y=100+Math.sin(a)*126,T=2.4;
      dr+=`<g><ellipse cx="${x}" cy="${f2(y)}" rx="5" ry="3" fill="${O}" stroke="${DR}" stroke-width="1.5">${AN('ry','3;12;14;3;3','0;.5;.55;.6;1',T,` begin="-${b}s"`)}${AN('cy',`${f2(y)};${f2(y+9)};${f2(y+11)};${f2(y)};${f2(y)}`,'0;.5;.55;.6;1',T,` begin="-${b}s"`)}</ellipse>`+
        `<circle cx="${x}" cy="${f2(y+20)}" r="4.5" fill="${Y}" stroke="${DR}" stroke-width="1.2" opacity="0">${AN('cy',`${f2(y+20)};${f2(y+20)};${f2(y+70)}`,'0;.56;1',T,` begin="-${b}s" calcMode="spline" keySplines="0 0 1 1;.5 0 1 1"`)}${AN('opacity','0;0;1;0','0;.55;.56;1',T,` begin="-${b}s"`)}</circle></g>`});
    const back=`<defs><pattern id="lb-t" patternUnits="userSpaceOnUse" width="150" height="75"><image href="img/kaiju/lava_tex.webp" width="150" height="75" preserveAspectRatio="none"/></pattern>
      <radialGradient id="lb-h"><stop offset=".66" stop-color="${O}" stop-opacity="0"/><stop offset=".8" stop-color="${O}" stop-opacity=".6"/><stop offset="1" stop-color="${RD}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="146" fill="url(#lb-h)">${AN('opacity','.55;.9;.55','0;.5;1',3)}</circle>
      <g><circle cx="100" cy="100" r="117" fill="none" stroke="url(#lb-t)" stroke-width="26"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="40s" repeatCount="indefinite"/></g>
      <circle cx="100" cy="100" r="117" fill="none" stroke="${Y}" stroke-width="26" opacity=".18">${AN('opacity','.1;.3;.1','0;.5;1',2.2)}</circle>
      <g><circle cx="100" cy="100" r="118" fill="none" stroke="${CK}" stroke-width="20" stroke-linecap="round" stroke-dasharray="22 34 12 46 18 30 26 40" opacity=".88"/><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="70s" repeatCount="indefinite"/></g>
      <circle cx="100" cy="100" r="131" fill="none" stroke="${DR}" stroke-width="3"/><circle cx="100" cy="100" r="103.5" fill="none" stroke="${DR}" stroke-width="3"/>${dr}`;
    const front=`<circle cx="100" cy="100" r="102" fill="none" stroke="${Y}" stroke-width="2" opacity=".75"/>${bub}`;
    return lay(back,front)}

  /* ================= LETRAS (las dos salen de un rayo atómico de lava, como pidió el dueño) ================= */
  css.textContent+=`.pl2-wr .l2-c{position:relative;background:linear-gradient(180deg,#30140c 50%,#230d08 50%)!important;box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,107,26,.35)!important}
    .pl2-wr .l2-c i{display:block;font-style:normal;color:#ffd27a;text-shadow:0 0 6px ${O},0 2px 0 #3a1408}
    .pl2-l{font-style:normal;pointer-events:none;display:flex;align-items:center;justify-content:center}`;
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const COOL=[{color:'#ffffff',textShadow:`0 0 2px #7a1a06,0 2px 0 #7a1a06,0 0 10px #fff,0 0 26px ${Y},0 0 46px ${O}`},{color:'#fff1b0',textShadow:`0 0 2px #7a1a06,0 2px 0 #7a1a06,0 0 8px ${Y},0 0 22px ${O}`,offset:.3},{color:'#ffb45a',textShadow:`0 0 2px #7a1a06,0 2px 0 #5a1406,0 0 6px ${O},0 0 14px rgba(255,90,10,.6)`,offset:.65},{color:'#ffd27a',textShadow:`0 0 2px rgba(58,20,8,0),0 2px 0 #3a1408,0 0 6px ${O},0 0 0 rgba(0,0,0,0)`}];
  /* la copia de cada letra va ENCIMA del rayo (el rayo pinta en un canvas de la capa; la copia va después) */
  const lcopy=(F,L)=>{const r=fxRect(L),c=fxClone(L,r);c.classList.add('pl2-l');c.style.opacity='0';if(c.style.transform==='none')c.style.transform='';F.appendChild(c);return c};
  const finish=(F,C,P,ms)=>later(F,ms,()=>{C.forEach((c,i)=>{const L=c.querySelector('i');L.style.opacity='';kA(L,[{opacity:0},{opacity:1}],{duration:120,fill:'none'});P[i]&&P[i].remove()})});
  /* A «Rayo atómico»: carga en la orilla izquierda; el rayo de lava barre la fila de izquierda a derecha y, por donde pasa, las
     letras salen de él al rojo blanco; estalla al final, se apaga y las letras se enfrían echando vapor */
  function wrA(box){const C=cells(box),F=fxLay('pl2'),E=kFx(F),R=fxRect(box),y=R.top+R.height/2,H=R.height,CH=560,SW=640,HOLD=380,D=SW+HOLD+300,END=CH+D+1300;
    box.closest('.vt-wr').classList.add('pl2-wr');const P=C.map(c=>lcopy(F,c.querySelector('i')));C.forEach(c=>{c.querySelector('i').style.opacity='0'});later(F,END+80,()=>fxDone(F));
    kSnd('lava:carga',0,.8);charge(E,()=>[6,y],CH,H*.5);kQuake([box],1.5,CH);
    const xa=R.left-30,xb=R.right+40;
    later(F,CH,()=>{kSnd('lava:aliento',0,1);kQuake([box.closest('.vt-wr')],7,SW+HOLD,1.2,1);
      kBeam(E,()=>[-90,y],u=>{const s=Math.min(1,u*D/SW);return[xa+(xb-xa)*eo(s),y]},D,H*.34,{});
      later(F,SW,()=>kBoom(E,xb,y,H*.5,'lava:explosion'))});
    C.forEach((c,i)=>{const[cx,cy]=ctr(c),tc=CH+SW*Math.min(1,Math.max(0,(cx-xa)/(xb-xa)))*.82;
      later(F,tc,()=>{const p=P[i];kA(p,[{opacity:0,transform:(p.style.transform||'')+' scale(.2)',color:'#fff'},{opacity:1,transform:(p.style.transform||'')+' scale(1.35)',color:'#fff',offset:.5},{opacity:1,transform:(p.style.transform||'')+' scale(1)',color:'#fff'}],{duration:260,fill:'forwards',easing:'cubic-bezier(.2,.9,.3,1.2)'});
        p.style.textShadow=COOL[0].textShadow;for(let k=0;k<10;k++)spark(E,cx,cy,380,1)});
      later(F,CH+D-120,()=>{const p=P[i];kA(p,COOL,{duration:1100,delay:i*40,fill:'forwards'});for(let k=0;k<2;k++)later(F,i*40+k*300,()=>smoke(E,cx,cy-H*.3,H/60,.35))})});
    finish(F,C,P,CH+D+1180);return END}
  /* B «Impacto»: se carga arriba; el rayo cae del cielo sobre el centro de la fila, estalla, y las letras salen disparadas de la
     explosión hasta su lugar, caen al rojo blanco con una salpicadura y se enfrían */
  function wrB(box){const C=cells(box),F=fxLay('pl2'),E=kFx(F),R=fxRect(box),cx0=R.left+R.width/2,cy0=R.top+R.height/2,H=R.height,CH=480,BD=820,END=CH+BD+1500;
    box.closest('.vt-wr').classList.add('pl2-wr');const P=C.map(c=>lcopy(F,c.querySelector('i')));C.forEach(c=>{c.querySelector('i').style.opacity='0'});later(F,END+80,()=>fxDone(F));
    kSnd('lava:carga',0,.8);charge(E,()=>[cx0,8],CH,H*.45);
    later(F,CH,()=>{kSnd('lava:aliento',0,1);kBeam(E,()=>[cx0+40,-90],()=>[cx0,cy0],BD,H*.36,{hit:(x,y)=>{kBoom(E,x,y,H*.7,'lava:explosion');kQuake([box.closest('.vt-wr')],12,600,1.4,1);
      /* las letras salen de la explosión */
      C.forEach((c,i)=>{const p=P[i],[cx,cy]=ctr(c),dx=cx0-cx,dy=cy0-cy,dl=Math.abs(dx)*.35,base=p.style.transform||'',up=-H*(.9+Math.abs(dx)/R.width*1.6),ms=520+Math.abs(dx)*.5;
        p.style.textShadow=COOL[0].textShadow;
        kA(p,[{opacity:0,transform:`translate(${dx}px,${dy}px) ${base} scale(.2) rotate(${kR(-200,200)|0}deg)`,color:'#fff'},{opacity:1,transform:`translate(${dx*.45}px,${dy*.45+up}px) ${base} scale(1.15) rotate(${kR(-60,60)|0}deg)`,color:'#fff',offset:.5},
          {opacity:1,transform:`translate(0,0) ${base} scale(1.25,.8)`,color:'#fff',offset:.88},{opacity:1,transform:`translate(0,0) ${base} scale(1)`,color:'#fff'}],{duration:ms,delay:dl,fill:'forwards',easing:'cubic-bezier(.3,.1,.5,1)'});
        /* estela de chispas mientras vuela y salpicadura al caer */
        const t1=kNow()+dl;E.d((x2,t)=>{const u=(t-t1)/ms;if(u<0)return true;if(u>=.88)return false;const r=fxRect(p);E.p({x:r.left+r.width/2+kR(-6,6),y:r.top+r.height/2,vx:kR(-30,30),vy:kR(-30,30),life:kR(260,420),s:kR(6,11),s1:2,a:.9,fl:1,spr:'flame'});return true});
        later(F,dl+ms*.88,()=>{for(let k=0;k<9;k++)E.p({x:cx+kR(-10,10),y:cy+H*.32,vx:kR(-140,140),vy:-kR(80,260),g:1300,life:kR(300,520),s:kR(2,3.6),tr:.025,col:'#ffb040'});kA(c,[{boxShadow:`0 0 0 2px ${Y},0 0 18px ${O}`},{boxShadow:'0 2px 0 rgba(0,0,0,.5)'}],{duration:500,fill:'none'})});
        later(F,dl+ms+120,()=>{kA(p,COOL,{duration:1000,fill:'forwards'});smoke(E,cx,cy-H*.3,H/60,.35)})})}})});
    finish(F,C,P,END-120);return END}

  /* ================= BURBUJA ================= */
  css.textContent+=`.vt-msg .pl2-buA p{position:relative;overflow:visible;background:linear-gradient(160deg,#2e1510,#160807)!important;color:#ffe7d1!important;box-shadow:inset 0 0 0 2px ${DR},0 0 12px rgba(255,107,26,.3)}
    .vt-msg .pl2-buA p b{color:${AM}!important}
    .pl2-buA .cr{position:absolute;bottom:calc(100% - 8px);width:17px;height:27px;filter:brightness(.6)}
    .pl2-buA .cr::before,.pl2-buA .cr::after{content:'';position:absolute;left:0;top:0;width:100%;height:100%;-webkit-clip-path:polygon(50% 0,100% 62%,76% 100%,24% 100%,0 62%);clip-path:polygon(50% 0,100% 62%,76% 100%,24% 100%,0 62%)}
    .pl2-buA .cr::before{background:${DR}}.pl2-buA .cr::after{left:14%;top:10%;width:72%;height:84%;background:linear-gradient(100deg,${WH} 0 22%,${AM} 23% 58%,#d9480f 59%)}
    .pl2-buA .bm{position:absolute;left:10px;right:10px;top:-2px;height:5px;border-radius:3px;background:linear-gradient(90deg,${O},${WH} 70%,#fff);box-shadow:0 0 10px ${Y},0 0 20px ${O};transform-origin:0 50%;transform:scaleX(0);opacity:0}
    .vt-msg .pl2-buB p{position:relative;overflow:visible;background:linear-gradient(100deg,#ff8a1a,${Y} 30%,#ff6b1a 55%,${Y} 80%,#ff8a1a);background-size:300% 100%;animation:pl2Lv 4s linear infinite;color:#2a0d06!important;font-weight:800;box-shadow:inset 0 0 0 2px ${DR},0 0 16px rgba(255,107,26,.55)}
    .vt-msg .pl2-buB p b{color:#7a1a06!important}
    @keyframes pl2Lv{to{background-position:-300% 0}}
    .pl2-buB .ck{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:inherit;background:radial-gradient(circle at 30% 40%,#4a2418,#1e0c08 70%);box-shadow:inset 0 0 0 2px #120605;overflow:hidden}
    .pl2-buB .ck svg{position:absolute;left:0;top:0;width:100%;height:100%}
    .pl2-buB .ck path{fill:none;stroke:${Y};stroke-width:2.4;stroke-linecap:round;filter:drop-shadow(0 0 3px ${O});stroke-dasharray:1;stroke-dashoffset:1}`;
  /* A «Cristal de ámbar»: tu mensaje es roca volcánica con 4 cristales de ámbar en la orilla; al mandarlo se encienden uno por uno
     y un rayito de lava corre por la orilla de arriba */
  function buA(p){const F=fxLay('pl2'),E=kFx(F);later(F,1800,()=>fxDone(F));const n=4,cr=[];
    for(let i=0;i<n;i++){const s=document.createElement('i');s.className='cr';s.style.left=(14+i*22)+'%';s.style.transform=`rotate(${(i-1.5)*9}deg) scale(${(.85+.3*Math.sin(i*1.7+1)).toFixed(2)})`;p.appendChild(s);cr.push(s)}
    const bm=document.createElement('i');bm.className='bm';p.appendChild(bm);
    cr.forEach((s,i)=>kA(s,[{filter:'brightness(.6)'},{filter:`brightness(2) drop-shadow(0 0 8px ${Y})`,offset:.3},{filter:`brightness(1.2) drop-shadow(0 0 4px ${O})`}],{duration:500,delay:i*110,fill:'forwards'}));
    later(F,n*110+60,()=>{kA(bm,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.55},{transform:'scaleX(1)',opacity:0}],{duration:620,fill:'forwards',easing:'ease-out'});
      const r=fxRect(p),t0=kNow();E.d((x,t)=>{const u=(t-t0)/340;if(u>=1)return false;for(let k=0;k<3;k++)spark(E,r.left+10+(r.width-20)*u,r.top,240,1);return true});
      kA(p,[{boxShadow:`inset 0 0 0 2px ${Y},0 0 26px ${O}`},{boxShadow:`inset 0 0 0 2px ${DR},0 0 12px rgba(255,107,26,.3)`}],{duration:800,delay:300,fill:'none'})})}
  /* B «Costra que se rompe»: llega como costra fría; se agrieta con luz de magma, la costra se rompe en pedazos que caen y debajo
     queda la burbuja de lava viva */
  function buB(p){const F=fxLay('pl2'),E=kFx(F);later(F,2000,()=>fxDone(F));const ck=document.createElement('i');ck.className='ck';p.appendChild(ck);
    const w=p.offsetWidth,h=p.offsetHeight;let d='';for(let i=0;i<5;i++){let x=w*(.15+i*.18),y=kR(.2,.8)*h,s=`M${x|0} ${y|0}`;for(let j=0;j<4;j++){x+=kR(-25,25);y+=kR(-12,12);s+=`L${x|0} ${kC(y,2,h-2)|0}`}d+=`<path pathLength="1" d="${s}"/>`}
    ck.innerHTML=svgNS(w,h,`0 0 ${w} ${h}`,d,'');const P=[...ck.querySelectorAll('path')];
    P.forEach((q,i)=>kA(q,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:380,delay:200+i*60,fill:'forwards'}));
    later(F,720,()=>{const r=fxRect(p);ck.remove();
      for(let k=0;k<26;k++)E.p({x:kR(r.left,r.right),y:kR(r.top,r.bottom),vx:kR(-120,120),vy:-kR(40,260),g:1400,dr:.4,life:kR(700,1100),s:kR(4,9),a:1,fo:2.5,spr:'flk'+(k%3),op:'source-over',rt:kR(0,6),rs:kR(-.014,.014)});
      for(let k=0;k<14;k++)spark(E,kR(r.left,r.right),kR(r.top,r.bottom),260);E.flash(r.left+r.width/2,r.top+r.height/2,.4,500);
      kA(p,[{filter:'brightness(1.6)',transform:'scale(1.06)'},{filter:'none',transform:'none'}],{duration:500,fill:'none'})})}

  /* ================= ENTRADA ================= */
  /* A «Aliento atómico»: la sala se oscurece; algo se carga afuera de la pantalla, el rayo de lava cruza la sala y pega en tu
     lugar (explosión, temblor, humo) y, cuando se va el humo, ahí estás tú al rojo vivo, enfriándote */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pl2'),R=fxRect(li),[cx,cy]=ctr(li),rr=fxRect(room),END=3700;later(F,END,()=>{fxDone(F);res()});
    const dk=kP(F,`left:${rr.left-40}px;top:${rr.top-40}px;width:${rr.width+80}px;height:${rr.height+80}px;background:rgba(10,3,2,.6);border-radius:24px`);kA(dk,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.55},{opacity:0}],{duration:END});
    const E=kFx(F),org=[-70,cy-R.height*1.6];kSnd('lava:carga',0,1);charge(E,()=>[8,org[1]+R.height*.5],900,R.height*.7);kQuake([room],2,900);
    later(F,900,()=>{kSnd('lava:rugido',0,.9);kSnd('lava:aliento',150,1.1);kQuake([room],5,300)});
    later(F,1150,()=>{kBeam(E,()=>org,u=>[cx+R.width*.1*(1-eo(u*3)),cy],1100,R.height*.42,{hit:(x,y)=>{kBoom(E,x,y,R.height*.9,'lava:explosion');kQuake([room],16,900,1.6,1)},
      end:()=>{for(let k=0;k<26;k++)smoke(E,cx+kR(-.5,.5)*R.width,cy+kR(-.4,.4)*R.height,R.height/40,.6);kEmbers(E,60,0,1400)}})});
    later(F,2150,()=>{li.style.opacity='1';kA(li,[{filter:'brightness(2.6) sepia(1) saturate(4) hue-rotate(-12deg)',boxShadow:`inset 0 0 0 3px ${WH},0 0 30px ${O}`},{filter:'brightness(1.5) sepia(.8) saturate(3) hue-rotate(-15deg)',boxShadow:`inset 0 0 0 3px ${O},0 0 20px ${O}`,offset:.45},{filter:'none',boxShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:1400,fill:'none'});
      const t0=kNow();E.d((x,t,dt)=>{if(t-t0>1300)return false;if(Math.random()<dt*14)smoke(E,kR(R.left,R.right),R.top,R.height/45,.3);if(Math.random()<dt*20)ember(E,kR(R.left,R.right),R.top+R.height*.5);return true})})})}
  /* B «Pisadas del titán»: 3 pisadas que se acercan (todo tiembla más cada vez, cae polvo y el piso se agrieta con magma) y la
     última cae en tu lugar: se abre un cráter de lava y de ahí sales tú, al rojo vivo */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pl2'),R=fxRect(li),[cx,cy]=ctr(li),rr=fxRect(room),END=3800;later(F,END,()=>{fxDone(F);res()});
    const E=kFx(F),CR=[],gi=kSpr('glow');
    E.d((x,t)=>{CR.forEach(c=>{const u=(t-c.t)/c.ms,g=Math.min(1,(t-c.t)/220);if(u>=1)return;const hot=1-u;c.P.forEach(P=>drawCrack(x,P,g,c.w,hot,Math.min(1,2*(1-u))))});return true});
    const step=(px,py,amp,big,d)=>later(F,d,()=>{kSnd('lava:pisoton',0,.6+amp/25);kQuake([room],amp,520,amp>10?1.2:0,0);kDustTop(E,big?50:22);E.flash(px,py,big?.8:.35,500);
      const P=[];for(let i=0;i<(big?9:5);i++)P.push(crack(px,py,kR(0,Math.PI*2),(big?R.width*.55:R.height*1.1)*kR(.6,1),7));CR.push({P,t:kNow(),ms:big?2600:1900,w:big?4.2:3.2});
      for(let k=0;k<(big?14:6);k++)E.p({x:px+kR(-30,30),y:py,vx:kR(-90,90),vy:-kR(30,120),life:kR(900,1500),s:kR(14,26),s1:kR(40,70),a:.5,fi:.1,spr:'dust',op:'source-over',rt:kR(0,6)})});
    step(rr.right-40,rr.bottom-30,5,0,250);step(rr.left+rr.width*.62,rr.bottom-60,9,0,950);step(cx,cy,16,1,1650);
    /* el cráter de lava y la fila que sale de ahí */
    later(F,1700,()=>{kSnd('lava:explosion',0,.8);const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1900;if(u>=1)return false;const a=Math.min(1,u*5)*(1-sm((u-.6)/.4)),r=R.width*.42*(.6+.4*eo(u*2));
        x.save();x.translate(cx,cy);x.scale(1,.42);x.globalCompositeOperation='lighter';x.globalAlpha=a*.9;x.drawImage(gi,-r*1.5,-r*1.5,r*3,r*3);x.restore();
        for(let n=Math.floor(dt*60*a+Math.random());n>0;n--)flame(E,cx+kR(-.4,.4)*R.width,cy+R.height*.3,R.height/40,1.3);
        if(u<.35)for(let n=Math.floor(dt*120+Math.random());n>0;n--)E.p({x:cx+kR(-.3,.3)*R.width,y:cy,vx:kR(-260,260),vy:-kR(250,620),g:1400,dr:.3,life:kR(600,1000),s:kR(4,8),tr:.018,col:'#ff9a2a'});return true})});
    later(F,2050,()=>{li.style.opacity='1';kA(li,[{transform:`translateY(${R.height*.6}px) scale(.85)`,filter:'brightness(2.6) sepia(1) saturate(4) hue-rotate(-12deg)',boxShadow:`inset 0 0 0 3px ${WH},0 0 30px ${O}`},
      {transform:'translateY(-6px) scale(1.04)',filter:'brightness(1.7) sepia(.8) saturate(3) hue-rotate(-15deg)',boxShadow:`inset 0 0 0 3px ${O},0 0 22px ${O}`,offset:.3},{transform:'none',filter:'none',boxShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:1500,fill:'none',easing:'cubic-bezier(.2,.8,.3,1)'})})})}

  /* ================= MVP ================= */
  /* A «Barrido atómico»: 7 cristales de ámbar le salen a tu tarjeta en abanico y se encienden uno por uno (la carga); rugido, y el
     rayo de lava sale de tu tarjeta y barre todo el cielo de izquierda a derecha, con explosiones por la orilla de arriba y
     lluvia de brasas; tu tarjeta se queda brillando */
  function mvA(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl2 fx-top'),E=kFx(F),W=E.W,H=E.H,[cx,cy,r]=ctr(av),END=5200;later(F,END,()=>{fxDone(F);res()});
    const N=7,CR=[];for(let i=0;i<N;i++){const th=(205+i*(130/(N-1)))*Math.PI/180,L=r.width*(.2+.12*Math.sin(Math.PI*i/(N-1))),x=cx+Math.cos(th)*r.width*.5,y=cy+Math.sin(th)*r.width*.5;
      const c=crystal(F,x,y,L*.42,L,th*180/Math.PI+90,1);kA(c,[{transform:`rotate(${th*180/Math.PI+90}deg) scale(0)`},{transform:`rotate(${th*180/Math.PI+90}deg) scale(1)`}],{duration:300,delay:i*40,easing:'cubic-bezier(.2,.9,.3,1.3)',fill:'both'});CR.push(c)}
    kSnd('lava:carga',0,1.1);charge(E,()=>[cx,cy],1400,r.width*.45);
    CR.forEach((c,i)=>later(F,350+i*140,()=>lightUp(c)));
    later(F,1350,()=>{kSnd('lava:rugido',0,1.1);kQuake([el],6,500)});
    later(F,1650,()=>{kSnd('lava:aliento',0,1.3);kQuake([el.closest('.vs-mv')||el],14,1700,2,1);av.classList.add('fx-mvl');
      const D=1900,lastX={v:-1};kBeam(E,()=>[cx,cy-r.height*.28],u=>{const s=eo(Math.min(1,u*1.15));return[-W*.15+W*1.3*s,-H*.08]},D,H*.075,{});
      /* explosiones por la orilla de arriba, siguiendo al rayo */
      const t0=kNow();E.d((x,t)=>{const u=(t-t0)/D;if(u>=1)return false;const s=eo(Math.min(1,u*1.15)),tx=-W*.15+W*1.3*s,ix=cx+(tx-cx)*((cy-r.height*.28)/((cy-r.height*.28)+H*.08));
        if(ix>0&&ix<W&&Math.abs(ix-lastX.v)>W*.11){lastX.v=ix;E.flash(ix,8,.35,400);for(let k=0;k<18;k++)E.p({x:ix+kR(-20,20),y:6,vx:kR(-200,200),vy:kR(40,380),g:900,dr:.3,life:kR(600,1100),s:kR(3,7),tr:.02,col:'#ff9a2a'});
          for(let k=0;k<4;k++)E.p({x:ix+kR(-30,30),y:kR(0,20),vx:kR(-20,20),vy:kR(10,40),life:kR(1200,1800),s:30,s1:80,a:.5,fi:.1,spr:'smoke',op:'source-over',rt:kR(0,6),lit:1})}return true});
      later(F,D,()=>{kEmbers(E,160,0,2200);E.flash(cx,cy,.4,700)})});
    later(F,3900,()=>CR.forEach((c,i)=>kA(c,[{opacity:1},{opacity:0,transform:c.style.transform+' scale(.4)'}],{duration:400,delay:i*50,fill:'forwards'})));
    later(F,END-60,()=>av.classList.remove('fx-mvl'))})}
  /* B «Erupción»: el piso se agrieta desde tu tarjeta hasta las orillas de la pantalla, todo tiembla, y detrás de ti sube una
     columna de lava hasta el cielo que avienta bombas de lava; al bajar, te queda una corona de llamas */
  function mvB(el){return new Promise(res=>{const av=el.querySelector('.sh-av')||el,F=fxLay('pl2 fx-top'),E=kFx(F),W=E.W,H=E.H,[cx,cy,r]=ctr(av),END=5400;later(F,END,()=>{fxDone(F);res()});
    const gi=kSpr('glow'),CR=[];E.d((x,t)=>{CR.forEach(c=>{const u=(t-c.t)/c.ms,g=Math.min(1,(t-c.t)/700);if(u>=1)return;drawCrack(x,c.P,g,c.w,1-u*.8,Math.min(1,3*(1-u)))});return true});
    kSnd('lava:pisoton',0,1);kQuake([el.closest('.vs-mv')||el],6,900,0,1);
    /* las grietas salen de detrás de tu tarjeta (la copia de la tarjeta va encima del canvas) */
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+kR(-.2,.2),P=crack(cx,cy,a,Math.min(W,H)*kR(.42,.62),9);CR.push({P,t:kNow()+i*40,ms:4400,w:4.6})}
    const cp=fxClone(av,fxRect(av));F.appendChild(cp);kQuake([F],6,900,0,1);
    later(F,850,()=>{kSnd('lava:explosion',0,1.2);kSnd('lava:aliento',100,1.2);kQuake([el.closest('.vs-mv')||el,F],16,1700,2.2,1);av.classList.add('fx-mvl');cp.classList.add('fx-mvl');
      kBeam(E,()=>[cx,H+80],()=>[cx,-80],1900,r.width*.36,{end:()=>{kEmbers(E,170,0,2200)}});
      const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/1900;if(u>=1)return false;
        for(let n=Math.floor(dt*7+Math.random()*.5);n>0;n--){const sd=Math.random()<.5?-1:1;E.p({x:cx+sd*r.width*.2,y:kR(H*.05,H*.35),vx:sd*kR(220,520),vy:-kR(200,520),g:900,dr:.1,life:kR(1400,2000),s:kR(9,15),tr:.06,col:'#ff7a1a',lit:.6})}return true})});
    /* corona de llamas sobre la tarjeta */
    later(F,2700,()=>{const t0=kNow();E.d((x,t,dt)=>{const u=(t-t0)/2400;if(u>=1)return false;const q=fxRect(cp);for(let n=Math.floor(dt*90*(1-u*.6)+Math.random());n>0;n--){const a=kR(Math.PI*1.12,Math.PI*1.88),rx=q.width*.5;
      flame(E,q.left+rx+Math.cos(a)*rx*.92,q.top+rx+Math.sin(a)*rx*.92,q.height/120,1.2)}return true})});
    later(F,END-60,()=>av.classList.remove('fx-mvl'))})}

  /* ================= GANAR SIN QUE LES ROBEN ================= */
  /* A «El titán despierta»: de la orilla de abajo de la pantalla asoman los cristales de ámbar de su espalda (solo los cristales,
     nunca el kaiju), se encienden uno por uno, dan un destello, rugido con ondas de calor y lluvia de brasas; luego se hunden */
  function clA(B){return new Promise(res=>{const F=fxLay('pl2'),E=kFx(F),W=E.W,H=E.H,END=4600;later(F,END,()=>{fxDone(F);res()});
    const N=9,CR=[];for(let i=0;i<N;i++){const x=W*(.08+.84*i/(N-1)),h=H*(.13+.1*Math.sin(Math.PI*i/(N-1)))*kR(.85,1.1),c=crystal(F,x,H+6,h*.42,h,kR(-8,8),1);
      kA(c,[{transform:`translateY(${h}px) rotate(${kR(-8,8)|0}deg)`},{transform:`translateY(0) rotate(${kR(-8,8)|0}deg)`}],{duration:700,delay:i*45,easing:'cubic-bezier(.2,.8,.3,1)',fill:'both'});CR.push(c)}
    kSnd('lava:pisoton',0,1);kQuake([B.gm],5,800,0,1);kDustTop(E,40);
    CR.forEach((c,i)=>later(F,700+i*95,()=>{lightUp(c);kSnd('lava:carga',0,.15)}));
    later(F,700+N*95+100,()=>{kSnd('lava:rugido',0,1.1);kQuake([B.gm],12,800,1.4,1);E.flash(W/2,H,1,900);kRing(E,W/2,H+20,W*.18,4);kEmbers(E,220,100,2200)});
    later(F,3700,()=>CR.forEach((c,i)=>kA(c,[{transform:c.style.transform},{transform:`translateY(${H*.3}px)`}],{duration:700,delay:i*30,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'})))})}
  /* B «Lluvia volcánica»: un volcán ruge bajo la pantalla; salen bombas de lava (rocas al rojo con estela de fuego) que cruzan el
     cielo y caen, cada una con su chispazo; al final destello y brasas */
  function clB(B){return new Promise(res=>{const F=fxLay('pl2'),E=kFx(F),W=E.W,H=E.H,END=4400;later(F,END,()=>{fxDone(F);res()});
    kSnd('lava:pisoton',0,1.1);kQuake([B.gm],7,700,0,1);E.flash(W/2,H,.8,800);const gi=kSpr('glow');
    const bomb=(d)=>later(F,d,()=>{const x0=W*kR(.2,.8),vx=kR(-380,380),vy=-kR(950,1200),s=kR(14,22),t0=kNow(),g=1250;kSnd('lava:aliento',0,.25);
      E.d((x,t,dt)=>{const ts=(t-t0)/1000,px=x0+vx*ts,py=H+30+vy*ts+.5*g*ts*ts;if(py>H+60&&ts>.3){E.flash(px,H,.3,300);for(let k=0;k<12;k++)E.p({x:px,y:H-4,vx:kR(-200,200),vy:-kR(150,420),g:1300,life:kR(400,800),s:kR(2.5,5),tr:.02,col:'#ffa030'});return false}
        for(let n=Math.floor(dt*90+Math.random());n>0;n--)E.p({x:px+kR(-4,4),y:py+kR(-4,4),vx:-vx*.1+kR(-30,30),vy:kR(-60,10),life:kR(300,600),s:s*kR(.9,1.5),s1:2,a:.9,fl:1,spr:'flame'});
        if(Math.random()<dt*8)smoke(E,px,py,s/16,.35);
        x.globalCompositeOperation='lighter';x.globalAlpha=.8;x.drawImage(gi,px-s*2.4,py-s*2.4,s*4.8,s*4.8);x.globalCompositeOperation='source-over';x.globalAlpha=1;
        const gr=x.createRadialGradient(px-s*.3,py-s*.3,0,px,py,s);gr.addColorStop(0,'#fff3c4');gr.addColorStop(.45,'#ff8a1a');gr.addColorStop(1,'#5a1a08');x.fillStyle=gr;x.beginPath();x.arc(px,py,s,0,7);x.fill();
        x.fillStyle='rgba(40,12,6,.75)';x.beginPath();x.arc(px+s*.3,py+s*.1,s*.35,0,7);x.arc(px-s*.35,py+s*.35,s*.22,0,7);x.fill();return true})});
    for(let i=0;i<12;i++)bomb(250+i*150+kR(-50,50));
    later(F,2300,()=>{kSnd('lava:explosion',0,.9);E.flash(W/2,H*.4,.9,900);kQuake([B.gm],10,600,1.2,1);kEmbers(E,240,0,2000)})})}

  /* ================= escenas ================= */
  const W8=ms=>VIT.wait(ms);
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||6400)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+700)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.2);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Quién se robó todo?',0],[api.PL,'¡Ese robo quemó!',1],[api.PL,'Agárrense que viene la lava 🌋',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});
      if(me){await W8(340);f(d.querySelector('p'))}await W8(1800)}await W8(1000)};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.style.opacity='0';await W8(500);return[li,room]};
    let[li,room]=await go();await f(li,room);await W8(600);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.06);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(300);await api.unzoom()}};
  const BRD=async(st,api,fin)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.pt[0].textContent=fin?'95':'120';B.pt[1].textContent=fin?'310':'40';B.onBack=()=>api.roll(B.pt[1],40,40+85,B.tm[1]);return B};
  const sCl=run=>async(st,api)=>{const B=await BRD(st,api,1);await W8(700);await run(B);await W8(500)};
  const sSt=async(st,api)=>{const run=async B=>{await FXP.lava.st({t:1,bd:B.bd,sc:B.pt[1],tiles:B.tiles,gm:[B.gm],vit:1,lite:api.LITE(),onBack:B.onBack})};
    let B=await BRD(st,api);await W8(800);await run(B);await W8(600);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.12);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(300);await api.unzoom()}};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(500);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(400);await api.zoom(sc.querySelector('.vt-mvp'),1.1);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(300);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.lava2={n:'Kaiju volcán · 2.ª ronda',e:'🌋',c:O,c2:Y,bg:'#120605',bg2:'#3a120a',
    steps:[S('A','Aura','Carga atómica','7 cristales de ámbar sobre un aro de roca; se encienden uno por uno, destello blanco y onda de fuego',sAura(auraA)),
      S('B','Aura','Magma vivo','Un aro de lava de verdad que corre, con placas de costra encima, burbujas que revientan y gotas que caen',sAura(auraB)),
      S('A','Letras','Rayo atómico','El rayo de lava barre tu respuesta y las letras salen de él al rojo blanco; luego se enfrían echando vapor',sWr(wrA),.5),
      S('B','Letras','Impacto','El rayo cae del cielo sobre tu respuesta, estalla y las letras salen disparadas de la explosión a su lugar',sWr(wrB),.5),
      S('A','Burbuja','Cristal de ámbar','Roca volcánica con cristales; al mandarla se encienden uno por uno y un rayito de lava corre por la orilla',sBu('pl2-buA',buA)),
      S('B','Burbuja','Costra que se rompe','Llega como costra fría, se agrieta con magma y se rompe: debajo queda tu mensaje de lava viva',sBu('pl2-buB',buB)),
      S('A','Entrada','Aliento atómico','La sala se oscurece, el rayo de lava cruza la sala y pega en tu lugar; del humo sales tú al rojo vivo',sEnt(entA),.5),
      S('B','Entrada','Pisadas del titán','3 pisadas que se acercan agrietando el piso; la última cae en tu lugar, se abre un cráter y sales de la lava',sEnt(entB),.5),
      S('★','Robo grande','Fichas derretidas (mejorado)','Se calientan las orillas, se escurren a un charco de lava con burbujas, se enfrían como costra y se rompen en pedazos',sSt,.45),
      S('A','MVP','Barrido atómico','Te salen los cristales en abanico y se encienden; el rayo sale de tu tarjeta y barre todo el cielo',sMv(mvA),.5),
      S('B','MVP','Erupción','El piso se agrieta desde tu tarjeta, sube una columna de lava detrás de ti con bombas, y te queda una corona de llamas',sMv(mvB),.5),
      S('A','Ganar sin que les roben','El titán despierta','Asoman de abajo los cristales de su espalda, se encienden uno por uno, rugido y lluvia de brasas',sCl(clA)),
      S('B','Ganar sin que les roben','Lluvia volcánica','Ruge un volcán bajo la pantalla y caen bombas de lava con estela de fuego',sCl(clB))],
    end:async(Sx,api)=>{const P=[['Aura',0],['Letras',2],['Burbuja',4],['Entrada',6],['MVP',9],['Ganar sin que les roben',11]];
      await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:36px">Escoge A o B en cada pieza (o se queda la de ahora)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(3,1fr);text-align:left;margin-top:30px">${P.map(([m,i])=>`<li><small>${m}</small>A · ${Sx.steps[i].n}<br>B · ${Sx.steps[i+1].n}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">★ Robo grande: las fichas derretidas, mejorado (ya va en el juego)</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🌋 Kaiju volcán · 2.ª ronda';c.querySelector('span').textContent='A «Aliento atómico» · B «Corazón del volcán»';c.hidden=false;await W8(5500)}};
})();
