/* PROPUESTAS para el set «Atemporal» (dic 2026, 3.ª ronda). No es parte del juego: se carga encima de juego.html para grabar el
   video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py atm3 fuente/rediseno/vitrina/prop_atm3.js).
   Lo que dijo el dueño de la 2.ª ronda: le gustó mucho el tiempo detenido, pero las animaciones eran muy largas y muy vistosas para
   algo que solo es «del tiempo»; en la entrada se veía raro que se parara el tiempo y luego su tarjeta se deslizara (mejor: se
   detiene y aparece); las letras tardaban mucho; no le gustó el halo del MVP ni el robo. Del «salto» le gustó la idea pero no los
   efectos, y pidió cambiarlo por el poder de saltarse el tiempo de otro villano de la misma serie (el del tiempo borrado). Así que:
   A «Mundo detenido»: inspirado en el tiempo detenido (una esfera que invierte los colores, todo gris y quieto, y lo que pasa en
     ese instante ya está hecho cuando el tiempo regresa). Dorado.
   B «Tiempo borrado»: inspirado en el poder de borrar un pedazo del tiempo (todo se vuelve un hueco carmesí, lo que pasa en ese
     pedazo se ve solo como siluetas huecas, y de golpe —un corte— ya está el resultado, sin haberlo visto pasar). Carmesí.
   Todo CORTO (de medio segundo a 2 s) y sencillo. Sin frases, nombres ni personajes de esa serie, y sin relojes. El caballo que se
   teletransporta se queda. */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,fxLay,fxDone,fxRect,fxClone}=K;
  const G='#ffd36a',GW='#fff3c4',CR='#e3173f',CRL='#ff6b86',CRW='#ffd6de';
  const GRAY='grayscale(1) sepia(.32) hue-rotate(28deg) brightness(.8) contrast(1.2)',INV='invert(1) hue-rotate(180deg)';
  /* el «hueco carmesí»: todo de un solo color rojo oscuro con mucho contraste */
  const CRF='grayscale(1) sepia(1) hue-rotate(-52deg) saturate(4.5) brightness(.6) contrast(1.45)';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const pad=(r,p,q)=>({left:r.left-p,top:r.top-(q==null?p:q),width:r.width+p*2,height:r.height+(q==null?p:q)*2});
  const ring=(F,x,y,c,s,dur,d,w)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:${w||2}px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    kA(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||500,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});return e};
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const shake=el=>kA(el,[{transform:'none'},{transform:'translateX(5px)',offset:.33},{transform:'translateX(-4px)',offset:.66},{transform:'none'}],{duration:130,easing:'steps(1,end)',fill:'none'});
  /* una copia encima de todo (para que se vea a color mientras lo demás está detenido) */
  const top=(F,el)=>{const r=fxRect(el),c=fxClone(el,r);F.appendChild(c);return c};
  /* el brillo que cruza algo una vez (una franja de luz recortada a su forma) */
  const glint=(F,r,rad,c,d,dur)=>{const b=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad||12}px;overflow:hidden`),
      s=kP(b,`left:0;top:-20%;width:${Math.max(30,r.width*.18)}px;height:140%;background:linear-gradient(90deg,transparent,${c||'rgba(255,246,216,.85)'},transparent);transform:translateX(-120%) skewX(-20deg)`);
    kA(s,[{transform:'translateX(-120%) skewX(-20deg)'},{transform:`translateX(${r.width*1.2}px) skewX(-20deg)`}],{duration:dur||320,delay:d||0,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});return b};

  /* ===== A: «el mundo se detiene». Desde (x,y) se abre una esfera que invierte los colores (rápido); detrás de ella todo se queda
     gris y QUIETO (se pausan las animaciones de la página que no son del efecto). box = solo ese rectángulo. back() la cierra
     hacia (x,y), regresa el color y suelta las animaciones. ===== */
  const SHELL='radial-gradient(circle closest-side,transparent 70%,#000 80%,#000 95%,transparent 100%)';
  const stopWorld=(F,x,y,o)=>{o=o||{};const W=innerWidth,H=innerHeight,b=o.box,D=o.ms||300,ox=b?b.left:0,oy=b?b.top:0,bw=b?b.width:W,bh=b?b.height:H;
    const far=Math.hypot(Math.max(x-ox,ox+bw-x),Math.max(y-oy,oy+bh-y)),S=far*2.7;
    /* ojo: una máscara en el contenedor lo vuelve «raíz del fondo» y el gris de adentro ya no ve nada; por eso solo se recorta */
    const P=b?kP(F,`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;overflow:hidden;border-radius:${o.rad||18}px`):F;
    const gray=kP(P,`width:100%;height:100%;backdrop-filter:${GRAY};-webkit-backdrop-filter:${GRAY};background:rgba(40,48,18,.1);opacity:0`);
    const disc=(s,c)=>kP(P,`left:${x-ox-s/2}px;top:${y-oy-s/2}px;width:${s}px;height:${s}px;border-radius:50%;transform:scale(0);`+c);
    const GD2=`backdrop-filter:${GRAY};-webkit-backdrop-filter:${GRAY};background:rgba(40,48,18,.1)`,SH=`backdrop-filter:${INV};-webkit-backdrop-filter:${INV};-webkit-mask-image:${SHELL};mask-image:${SHELL}`,
      RIM=`box-shadow:0 0 0 2px rgba(255,243,196,.8),0 0 22px ${G}`;
    const sweep=(inw,ms,ez)=>{const gc=disc(S*.76,GD2),sh=disc(S,SH),rm=disc(S,RIM),kf=inw?[{transform:'scale(1)'},{transform:'scale(0)'}]:[{transform:'scale(0)'},{transform:'scale(1)'}];
      [gc,sh,rm].forEach(e=>kA(e,kf,{duration:ms,easing:ez,fill:'forwards'}));later(F,ms+30,()=>[gc,sh,rm].forEach(e=>e.remove()))};
    sweep(0,D,'cubic-bezier(.25,.6,.45,1)');
    later(F,D,()=>{gray.style.opacity='1'});
    let paused=[];later(F,D,()=>{try{paused=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.nodeType===1&&!F.contains(t)&&a.playState==='running'&&!(o.keep||[]).some(k=>k&&(k===t||k.contains(t)))});paused.forEach(a=>a.pause())}catch(e){}});
    return{back(ms){ms=ms||260;gray.style.opacity='0';sweep(1,ms,'cubic-bezier(.55,0,.75,.5)');later(F,ms*.3,()=>paused.forEach(a=>{try{a.play()}catch(e){}}));
      later(F,ms,()=>ring(F,x,y,G,Math.min(S*.25,360),420,0,2))}}};

  /* ===== B: «el tiempo borrado». Todo se vuelve un hueco carmesí (de un solo color, con polvito rojo que flota); off() lo quita
     DE GOLPE: es el corte. cut() = el destello del corte con su raya. ===== */
  const crOn=(F,o)=>{o=o||{};const b=o.box,P=b?kP(F,`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;overflow:hidden;border-radius:${o.rad||16}px`):kP(F,'width:100%;height:100%');
    const v=kP(P,`width:100%;height:100%;backdrop-filter:${CRF};-webkit-backdrop-filter:${CRF};background:radial-gradient(ellipse at 50% 50%,rgba(90,6,30,.04),rgba(40,0,10,.5) 85%);opacity:0`);
    kA(v,[{opacity:0},{opacity:1}],{duration:o.ms||110,fill:'forwards'});
    const W=b?b.width:innerWidth,H=b?b.height:innerHeight,n=o.n==null?Math.round(W*H/26000):o.n;
    for(let i=0;i<n;i++){const s=kR(2,5),e=kP(P,`left:${kR(0,W)}px;top:${kR(0,H)}px;width:${s}px;height:${s}px;border-radius:50%;background:${i%3?CRL:'#fff'};box-shadow:0 0 6px ${CR};opacity:0`);
      kA(e,[{opacity:0,transform:'translate(0,0)'},{opacity:.8,transform:`translate(${kR(-8,8)}px,${kR(-26,-8)}px)`}],{duration:900,easing:'linear',fill:'forwards'})}
    return{off(){P.remove()}}};
  const cut=(F,b)=>{const e=kP(F,b?`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;border-radius:14px;background:${CRW}`:`width:100%;height:100%;background:${CRW}`);
    kA(e,[{opacity:.5},{opacity:0}],{duration:140,easing:'steps(2,end)',fill:'forwards'});
    const y=b?b.top+b.height/2:innerHeight/2,x0=b?b.left-40:0,w=b?b.width+80:innerWidth,l=kP(F,`left:${x0}px;top:${y-2}px;width:${w}px;height:4px;background:linear-gradient(90deg,rgba(227,23,63,0),#fff 30%,#fff 70%,rgba(227,23,63,0));box-shadow:0 0 14px ${CR},0 0 4px #fff`);
    kA(l,[{opacity:1,transform:'scaleY(1)'},{opacity:0,transform:'scaleY(.2)'}],{duration:240,fill:'forwards'})};
  /* la silueta hueca de algo (lo que pasa en el tiempo borrado): solo su orilla carmesí, que parpadea */
  const hollow=(F,r,rad)=>kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad||12}px;border:2px solid ${CRL};box-shadow:0 0 10px ${CR},inset 0 0 10px rgba(227,23,63,.5);opacity:0`);
  const flick=(e,d,dur,mv)=>kA(e,[{opacity:0,transform:'translate(0,0)'},{opacity:.95,transform:'translate(0,0)',offset:.08},{opacity:.35,transform:`translate(${mv?kR(-5,5):0}px,${mv?kR(-3,3):0}px)`,offset:.35},{opacity:.95,transform:'translate(0,0)',offset:.55},{opacity:.5,offset:.8},{opacity:.95}],{duration:dur,delay:d||0,easing:'steps(1,end)',fill:'both'});

  /* ================= AURA ================= */
  /* capas alrededor del animalito (viewBox -60 -60 320 320 = 160 % del animalito): atrás, el animalito, capas con mezcla y enfrente */
  const lay=(back,front,mix)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${(mix||[]).map(([m,c])=>L(c,'mix-blend-mode:'+m)).join('')}${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  /* A «Instante detenido»: un aro de oro fino y 10 destellos que giran despacio; cada 5 s, en un instante, la esfera invierte, todo
     se queda gris y los destellos se detienen menos de un segundo; luego todo sigue */
  function auraA(){const T=5,KT='0;.62;.66;.84;.88;1';let sp='';
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=114+(i%2)*10;sp+=`<path transform="translate(${f2(100+Math.cos(a)*r)} ${f2(100+Math.sin(a)*r)}) rotate(${f2(a*57.3)})" d="M0 -5 L2.6 0 L0 5 L-2.6 0 Z" fill="${GW}" stroke="${G}" stroke-width=".8"/>`}
    const back=`<circle cx="100" cy="100" r="112" fill="none" stroke="${G}" stroke-opacity=".2" stroke-width="12"/><circle cx="100" cy="100" r="108" fill="none" stroke="${G}" stroke-width="3"/>`+
      `<g>${sp}<animateTransform attributeName="transform" type="rotate" values="0 100 100;289.8 100 100;289.8 100 100;360 100 100" keyTimes="0;.66;.84;1" dur="${T}s" repeatCount="indefinite"/></g>`;
    const inv=`<defs><clipPath id="a3a-c"><circle cx="100" cy="100" r="126"/></clipPath></defs><g clip-path="url(#a3a-c)"><circle cx="100" cy="100" r="0" fill="none" stroke="#fff" stroke-width="24">${AN('r','0;0;134;134;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle></g>`;
    const sat=`<circle cx="100" cy="100" r="0" fill="#888">${AN('r','0;0;126;126;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`;
    const front=`<circle cx="100" cy="100" r="0" fill="none" stroke="${GW}" stroke-width="2">${AN('r','0;0;140;140;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`;
    return lay(back,front,[['difference',inv],['saturation',sat]])}
  /* B «Tiempo borrado»: un aro carmesí con 3 arcos que giran; cada 4 s se borra un pedazo del tiempo: los arcos SE SALTAN un cuarto
     de vuelta sin pasar por en medio, el animalito se pone carmesí un instante y lo cruza la raya del corte */
  function auraB(){const T=4,J='.6',KT=`0;${J};${J};1`;let arcs='';
    for(let i=0;i<3;i++){const a0=i*120,a1=a0+52,P=a=>`${f2(100+Math.cos(a*Math.PI/180)*112)} ${f2(100+Math.sin(a*Math.PI/180)*112)}`;arcs+=`<path d="M${P(a0)} A112 112 0 0 1 ${P(a1)}" fill="none" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><path d="M${P(a0+6)} A112 112 0 0 1 ${P(a1-6)}" fill="none" stroke="${CRW}" stroke-width="1.6" stroke-linecap="round"/>`}
    const back=`<circle cx="100" cy="100" r="114" fill="none" stroke="${CR}" stroke-opacity=".22" stroke-width="14">${AN('stroke-opacity','.22;.32;.22',`0;.5;1`,T)}</circle>`+
      `<g>${arcs}<animateTransform attributeName="transform" type="rotate" values="0 100 100;162 100 100;252 100 100;360 100 100" keyTimes="${KT}" dur="${T}s" repeatCount="indefinite"/></g>`;
    const tint=`<circle cx="100" cy="100" r="104" fill="${CR}" opacity="0">${AN('opacity','0;0;.75;0;0',`0;${J};${J};.7;1`,T)}</circle>`;
    const front=`<path d="M22 168 L178 32" stroke="#fff" stroke-width="3" opacity="0" stroke-linecap="round">${AN('opacity','0;0;1;0;0',`0;${J};${J};.64;1`,T)}</path>`+
      `<path d="M22 168 L178 32" stroke="${CR}" stroke-width="10" opacity="0" stroke-linecap="round">${AN('opacity','0;0;.6;0;0',`0;${J};${J};.66;1`,T)}</path>`+
      `<circle cx="100" cy="100" r="112" fill="none" stroke="${CRL}" stroke-width="2" opacity="0">${AN('r','112;112;112;146;146',`0;${J};${J};.72;1`,T)}${AN('opacity','0;0;1;0;0',`0;${J};${J};.72;1`,T)}</circle>`;
    return lay(back,front,[['color',tint]])}

  /* ================= LETRAS ================= */
  /* A: la esfera invierte y todo se queda gris; EN ESE INSTANTE las letras aparecen una tras otra en oro (quietas, a color sobre lo
     gris) y el tiempo regresa: el color vuelve y quedan en su lugar. ~1 s */
  function wrA(box){const C=cells(box),n=C.length,F=fxLay('pa3'),R=fxRect(box),cx=R.left+R.width/2,cy=R.top+R.height/2;
    const T0=240,ST=Math.min(40,320/Math.max(1,n)),TB=T0+n*ST+180,END=TB+420;later(F,END,()=>fxDone(F));
    const L=C.map(c=>c.querySelector('i'));L.forEach(l=>{l.style.opacity='0'});
    const W=stopWorld(F,cx,cy,{box:pad(R,130,80),ms:T0,feather:1});
    const GC=L.map((l,i)=>{const g=top(F,l);g.style.opacity='0';g.style.color=G;g.style.webkitTextFillColor=G;g.style.textShadow=`0 0 10px ${G},0 0 2px ${GW}`;
      const tf=g.style.transform&&g.style.transform!=='none'?g.style.transform+' ':'';kA(g,[{opacity:0,transform:tf+'scale(1.35)'},{opacity:1,transform:tf+'scale(1)'}],{duration:90,delay:T0+i*ST,easing:'ease-out',fill:'both'});return g});
    later(F,TB,()=>W.back(220));
    later(F,TB+110,()=>{L.forEach(l=>{l.style.opacity=''});GC.forEach(g=>kA(g,[{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}))});
    return END}
  /* B: un pedazo del tiempo se borra: la caja se vuelve carmesí y solo se ven las letras como siluetas huecas que parpadean; corte,
     y las letras YA ESTÁN en su lugar con un brillo carmesí que se apaga. ~0.8 s */
  function wrB(box){const C=cells(box),F=fxLay('pa3'),R=fxRect(box),TC=480,END=TC+420;later(F,END,()=>fxDone(F));
    const L=C.map(c=>c.querySelector('i'));L.forEach(l=>{l.style.opacity='0'});
    const cr=crOn(F,{box:pad(R,40,26),n:10});
    L.forEach((l,i)=>{const g=top(F,l);g.style.opacity='0';g.style.color='transparent';g.style.webkitTextFillColor='transparent';g.style.webkitTextStroke=`1.6px ${CRL}`;g.style.textShadow='none';g.style.filter=`drop-shadow(0 0 5px ${CR})`;flick(g,90+i*18,TC-90-i*18,1)});
    later(F,TC,()=>{cr.off();[...F.querySelectorAll('.kai-p')].forEach(e=>{if(e.style.webkitTextStroke)e.remove()});cut(F,pad(R,10));
      L.forEach(l=>{l.style.opacity='';kA(l,[{textShadow:`0 0 14px ${CR},0 0 3px #fff`,filter:'brightness(1.5)'},{textShadow:'0 0 0 rgba(0,0,0,0)',filter:'none'}],{duration:420,fill:'none'})});shake(box)});
    return END}

  /* ================= TÍTULO ================= */
  css.textContent+=`.pa3-tiA{background:linear-gradient(100deg,${G} 0 40%,${GW} 48%,${G} 56% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;
      filter:drop-shadow(0 0 6px rgba(255,211,106,.5));animation:pa3TiA 4.5s linear infinite}
    @keyframes pa3TiA{0%{background-position:110% 0;filter:drop-shadow(0 0 6px rgba(255,211,106,.5))}66%{background-position:20% 0;filter:drop-shadow(0 0 6px rgba(255,211,106,.5))}
      67%{background-position:20% 0;filter:invert(1) hue-rotate(180deg)}68%,82%{background-position:20% 0;filter:grayscale(1) brightness(.8)}
      83%{background-position:20% 0;filter:invert(1) hue-rotate(180deg)}86%{background-position:18% 0;filter:drop-shadow(0 0 12px ${G}) brightness(1.2)}100%{background-position:-30% 0;filter:drop-shadow(0 0 6px rgba(255,211,106,.5))}}
    .pa3-tiB{color:#ff4a6a!important;text-shadow:0 0 10px rgba(227,23,63,.7);animation:pa3TiB 4s steps(1,end) infinite}
    @keyframes pa3TiB{0%,72%{opacity:1;transform:none;text-shadow:0 0 10px rgba(227,23,63,.7)}73%,75%{opacity:0}76%{opacity:1;transform:translateX(12px);text-shadow:-12px 0 0 rgba(255,107,134,.45),0 0 16px ${CR}}
      80%{opacity:1;transform:translateX(12px);text-shadow:-6px 0 0 rgba(255,107,134,.2),0 0 12px ${CR}}82%{opacity:1;transform:none;text-shadow:0 0 10px rgba(227,23,63,.7)}}`;

  /* ================= BURBUJA ================= */
  css.textContent+=`.pa3-buA p{background:linear-gradient(180deg,#3a2a12,#241808)!important;border:2px solid ${G};color:${GW}!important;box-shadow:0 0 10px rgba(255,211,106,.4)}.pa3-buA p b{color:${G}!important}
    .pa3-buB p{background:linear-gradient(180deg,#3a0a18,#22050e)!important;border:2px solid ${CR};color:#ffe6ea!important;box-shadow:0 0 12px rgba(227,23,63,.5)}.pa3-buB p b{color:${CRL}!important}`;
  /* A: al mandarlo, la esfera lo invierte, se queda gris un instante y el color regresa (~0.7 s) */
  function buA(p){const F=fxLay('pa3'),r=fxRect(p);later(F,900,()=>fxDone(F));
    const W=stopWorld(F,r.left+16,r.top+r.height/2,{box:pad(r,60,40),ms:200,feather:1});later(F,460,()=>W.back(220))}
  /* B: no llega: de golpe ya está. Primero su silueta hueca carmesí parpadea en su lugar, corte, y ya está con un brillo carmesí (~0.5 s) */
  function buB(p){const F=fxLay('pa3'),r=fxRect(p);later(F,700,()=>fxDone(F));p.style.opacity='0';
    const h=hollow(F,r,14);flick(h,0,200);later(F,200,()=>{h.remove();cut(F,pad(r,6));p.style.opacity='';kA(p,[{boxShadow:`0 0 0 2px ${CRL},0 0 18px ${CR}`},{boxShadow:'0 0 12px rgba(227,23,63,.5)'}],{duration:420,fill:'none'})})}

  /* ================= FONDO (formato de FOND: [defs, relleno, adentro]; 120×120) ================= */
  /* A: la ciudad al atardecer con destellos de oro que suben; cada 6 s pasa la esfera, todo se queda gris y quieto menos de un
     segundo y sigue */
  const fondoA=()=>{const T=6,KT='0;.4;.44;.62;.66;1';let bl='',sp='';
    [[0,86,14,34],[14,72,12,48],[26,80,10,40],[36,64,14,56],[50,76,10,44],[60,58,16,62],[76,70,12,50],[88,78,10,42],[98,66,14,54],[112,82,8,38]].forEach(([x,y,w,h])=>{bl+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c1226"/>`;for(let k=0;k<3;k++)bl+=`<rect x="${x+2+(k%2)*5}" y="${y+5+k*8}" width="2.4" height="2.4" fill="${G}" opacity=".7"/>`});
    for(let i=0;i<10;i++){const x0=(i*29)%110+5,y0=(i*41)%50+8,dx=i%2?14:-14,U=[0,.488,.537,.537,.585,1];sp+=`<path d="M0 -3 L1.6 0 L0 3 L-1.6 0 Z" fill="${GW}"><animateTransform attributeName="transform" type="translate" values="${U.map(u=>`${f2(x0+dx*u)} ${f2(y0-12*u)}`).join(';')}" keyTimes="${KT}" dur="${T}s" repeatCount="indefinite"/></path>`}
    return ['<linearGradient id="fg-atm3a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".5" stop-color="#9a4a46"/><stop offset=".78" stop-color="#f0a040"/><stop offset="1" stop-color="#1c1226"/></linearGradient>','url(#fg-atm3a)',
      `<circle cx="88" cy="58" r="13" fill="#ffe3a0" opacity=".9"/>${bl}<g>${sp}</g>`+
      `<circle cx="60" cy="60" r="0" fill="#808080" style="mix-blend-mode:saturation">${AN('r','0;0;92;92;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`+
      `<circle cx="60" cy="60" r="0" fill="none" stroke="#fff" stroke-width="22" style="mix-blend-mode:difference">${AN('r','0;0;100;100;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`]};
  /* B: un cielo carmesí oscuro con estrellas rojas que suben despacio y anillos que se abren; cada 5 s se borra un pedazo: todo SE
     SALTA hacia adelante de golpe con un destello */
  const fondoB=()=>{let st='';for(let i=0;i<16;i++){const x=(i*37)%116+2,y=(i*53)%116+2,r=.6+(i%3)*.45,c=i%4?CRL:'#fff';st+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y+120}" r="${r}" fill="${c}"/>`}
    let rp='';for(let i=0;i<3;i++)rp+=`<ellipse cx="60" cy="64" rx="8" ry="5" fill="none" stroke="${CR}" stroke-width="1"><animate attributeName="rx" values="8;90" dur="4.5s" begin="${i*1.5}s" repeatCount="indefinite"/><animate attributeName="ry" values="5;56" dur="4.5s" begin="${i*1.5}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="4.5s" begin="${i*1.5}s" repeatCount="indefinite"/></ellipse>`;
    return ['<radialGradient id="fg-atm3b" cx=".5" cy=".55"><stop offset="0" stop-color="#6a0c26"/><stop offset=".55" stop-color="#2a0410"/><stop offset="1" stop-color="#0a0104"/></radialGradient>','url(#fg-atm3b)',
      `${rp}<g>${st}<animateTransform attributeName="transform" type="translate" values="0 0;0 -57.6;0 -81.6;0 -120" keyTimes="0;.6;.6;1" dur="5s" repeatCount="indefinite"/></g>`+
      `<rect width="120" height="120" fill="${CRL}" opacity="0"><animate attributeName="opacity" values="0;0;.4;0;0" keyTimes="0;.6;.6;.65;1" dur="5s" repeatCount="indefinite"/></rect>`]};

  /* ================= CABALLO (se queda: «Galope congelado») ================= */
  function hz(box){const lane=box.querySelector('.hr-lane'),run=lane&&lane.querySelector('.hr-run');if(!run)return;let n=0;
    const iv=setInterval(()=>{if(!run.isConnected||lane.classList.contains('fin')||++n>3){clearInterval(iv);return}
      const A=run.getAnimations().concat((lane.querySelector('.hr-tr')||run).getAnimations());A.forEach(a=>a.pause());
      const r=run.getBoundingClientRect(),lr=lane.getBoundingClientRect(),X=r.left-lr.left,Y=r.top-lr.top;
      const fl=document.createElement('i');fl.style.cssText=`position:absolute;left:${X+r.width/2-r.height}px;top:${Y+r.height/2-r.height}px;width:${r.height*2}px;height:${r.height*2}px;border-radius:50%;backdrop-filter:${INV};-webkit-backdrop-filter:${INV};z-index:4;pointer-events:none`;lane.appendChild(fl);
      kA(fl,[{transform:'scale(0)',opacity:1},{transform:'scale(1)',opacity:1,offset:.6},{transform:'scale(1.1)',opacity:0}],{duration:260});setTimeout(()=>fl.remove(),280);
      kA(run,[{filter:GRAY},{filter:GRAY}],{duration:480,fill:'none'});
      for(let k=0;k<3;k++){const gh=run.cloneNode(true);gh.style.cssText+=`;position:absolute;left:${X}px;top:${Y}px;bottom:auto;width:${r.width}px;height:${r.height}px;filter:sepia(1) saturate(3) brightness(1.3) drop-shadow(0 0 8px ${G});opacity:0;z-index:3;pointer-events:none`;lane.appendChild(gh);
        const to=r.width*(1.2-k*.35);kA(gh,[{transform:'translateX(0)',opacity:0},{transform:`translateX(${to*.2}px)`,opacity:k?.35:.9,offset:.15},{transform:`translateX(${to}px)`,opacity:k?.25:.9,offset:.85},{transform:`translateX(${to}px)`,opacity:0}],{duration:520,delay:80+k*40,easing:'ease-out',fill:'both'});setTimeout(()=>gh.remove(),700)}
      setTimeout(()=>{A.forEach(a=>{try{a.currentTime=Math.min(a.effect.getComputedTiming().endTime,(a.currentTime||0)+360);a.play()}catch(e){}});
        const nx=X+r.width*1.2+r.width/2,ny=Y+r.height/2;const rg=document.createElement('i');rg.style.cssText=`position:absolute;left:${nx}px;top:${ny}px;width:12px;height:12px;margin:-6px;border-radius:50%;border:2px solid ${G};box-shadow:0 0 10px ${G};z-index:3;pointer-events:none`;lane.appendChild(rg);
        kA(rg,[{transform:'scale(1)',opacity:1},{transform:'scale(8)',opacity:0}],{duration:460,fill:'forwards'});setTimeout(()=>rg.remove(),480)},560)},780)}

  /* ================= ENTRADA ================= */
  /* A: desde su lugar se abre la esfera, la sala se queda gris y quieta y EN ESE INSTANTE su fila aparece en su lugar, a color, con
     un brillo de oro que la cruza; la esfera se cierra en ella y el color regresa. Sin deslizarse. ~1.4 s */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pa3'),[x,y,r]=ctr(li),T0=300,TB=950,END=1450;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+60);
    const W=stopWorld(F,x,y,{ms:T0}),rad=getComputedStyle(li).borderTopLeftRadius||'12px';
    const c=fxClone(li,r);c.style.opacity='0';F.appendChild(c);
    kA(c,[{opacity:0,filter:'brightness(2.4)'},{opacity:0,filter:'brightness(2.4)',offset:T0/END},{opacity:1,filter:'brightness(1.9)',offset:(T0+50)/END},{opacity:1,filter:'brightness(1)',offset:(T0+330)/END},{opacity:1,filter:'brightness(1)',offset:(TB+120)/END},{opacity:0,offset:(TB+121)/END},{opacity:0}],{duration:END,easing:'linear'});
    later(F,T0,()=>{const o=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad};box-shadow:0 0 0 2px ${G},0 0 16px rgba(255,211,106,.6)`);kA(o,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.7},{opacity:0}],{duration:TB-T0+300,fill:'forwards'});glint(F,r,parseFloat(rad),null,60,340)});
    later(F,TB,()=>W.back(260));later(F,TB+120,()=>{li.style.opacity=''})})}
  /* B: se borra un pedazo del tiempo: la sala se vuelve un hueco carmesí y en su lugar solo se ve la silueta hueca de su fila
     parpadeando; corte, y su fila YA ESTÁ ahí, con su orilla carmesí que se apaga. ~1.1 s */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pa3'),[x,y,r]=ctr(li),TC=520,END=1100;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+60);
    const rad=parseFloat(getComputedStyle(li).borderTopLeftRadius)||12,cr=crOn(F,{});
    const h=hollow(F,r,rad);flick(h,90,TC-90,1);
    later(F,TC,()=>{cr.off();h.remove();cut(F,pad(r,8));li.style.opacity='';kA(li,[{boxShadow:`0 0 0 2px ${CRL},0 0 22px ${CR}`},{boxShadow:'0 0 0 0 rgba(227,23,63,0)'}],{duration:560,fill:'none'});shake(room)})})}

  /* ================= ROBO GRANDE (nuevo) ================= */
  /* (en los dos, los puntos ya están en tu marcador cuando regresa el tiempo: no se ven contar) */
  /* A: desde tu marcador se abre la esfera y todo se queda quieto; en ese instante las fichas robadas se marcan en oro, una tras
     otra; el tiempo regresa y los puntos YA ESTÁN en tu marcador (sin verlos viajar): solo quedan unos rastros de oro que se
     apagan. ~1.6 s */
  function stA(B){return new Promise(res=>{const F=fxLay('pa3'),T=B.tiles,pt=B.pt[1],[sx,sy]=ctr(pt),n=T.length,T0=300,ST=70,TB=T0+80+n*ST+220,END=TB+700;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,sx,sy,{ms:T0});
    T.forEach((t,i)=>{const r=fxRect(t),rad=getComputedStyle(t).borderTopLeftRadius||'8px';
      later(F,T0+80+i*ST,()=>{const o=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad};box-shadow:0 0 0 2px ${GW},0 0 14px ${G},inset 0 0 12px rgba(255,211,106,.45)`);
        kA(o,[{opacity:0,transform:'scale(1.08)'},{opacity:1,transform:'none',offset:.12},{opacity:1,offset:.8},{opacity:0}],{duration:TB-(T0+80+i*ST)+200,fill:'forwards'});glint(F,r,parseFloat(rad),null,0,260)})});
    later(F,TB,()=>W.back(240));
    later(F,TB+80,()=>{B.onBack&&B.onBack();
      kA(pt,[{transform:'scale(1.3)',filter:`drop-shadow(0 0 14px ${G}) brightness(1.4)`},{transform:'scale(1)',filter:'none'}],{duration:420,fill:'none'});
      T.forEach(t=>{kA(t,[{opacity:.3},{opacity:.3,offset:.6},{opacity:1}],{duration:900,fill:'none'});const[cx,cy]=ctr(t),dx=sx-cx,dy=sy-cy,L=Math.hypot(dx,dy);
        const l=kP(F,`left:${cx}px;top:${cy-1.5}px;width:${L}px;height:3px;transform-origin:0 50%;transform:rotate(${Math.atan2(dy,dx)}rad);background:linear-gradient(90deg,rgba(255,211,106,0),${GW} 70%,${G});box-shadow:0 0 8px ${G}`);
        kA(l,[{opacity:.95},{opacity:0}],{duration:420,fill:'forwards'})})})})}
  /* B: se borra un pedazo del tiempo: todo carmesí y solo se ven las siluetas huecas de las fichas yendo a tu marcador; corte, y
     las fichas ya están apagadas y los puntos ya están en tu marcador. ~1.5 s */
  function stB(B){return new Promise(res=>{const F=fxLay('pa3'),T=B.tiles,pt=B.pt[1],[sx,sy]=ctr(pt),TC=760,END=TC+700;later(F,END,()=>{fxDone(F);res()});
    const cr=crOn(F,{});
    T.forEach((t,i)=>{const r=fxRect(t),[cx,cy]=ctr(t),rad=parseFloat(getComputedStyle(t).borderTopLeftRadius)||8,h=hollow(F,r,rad),d=110+i*60,du=TC-d-40;
      kA(h,[{opacity:0,transform:'translate(0,0) scale(1)'},{opacity:.95,transform:'translate(0,0) scale(1)',offset:.1},{opacity:.4,transform:`translate(${(sx-cx)*.5}px,${(sy-cy)*.5}px) scale(.7)`,offset:.5},{opacity:.95,transform:`translate(${sx-cx}px,${sy-cy}px) scale(.35)`,offset:.9},{opacity:0,transform:`translate(${sx-cx}px,${sy-cy}px) scale(.3)`}],{duration:du,delay:d,easing:'cubic-bezier(.5,0,.4,1)',fill:'both'})});
    later(F,TC,()=>{cr.off();cut(F);B.onBack&&B.onBack();shake(B.gm);
      kA(pt,[{transform:'scale(1.3)',filter:`drop-shadow(0 0 14px ${CR}) brightness(1.4)`},{transform:'scale(1)',filter:'none'}],{duration:460,fill:'none'});
      T.forEach(t=>kA(t,[{opacity:.3,boxShadow:`0 0 0 2px ${CRL}`},{opacity:.3,offset:.6},{opacity:1,boxShadow:'0 0 0 0 rgba(0,0,0,0)'}],{duration:900,fill:'none'}))})})}

  /* ================= MVP (nuevo) ================= */
  /* A: desde tu tarjeta se abre la esfera; todo gris y quieto menos tu tarjeta (a color, con un brillo de oro que la cruza) y unos
     destellos de oro detenidos en el aire a tu alrededor; el tiempo regresa y los destellos siguen su camino. Sin halo. ~1.8 s */
  function mvA(el){return new Promise(res=>{const F=fxLay('pa3 fx-top'),[x,y,r]=ctr(el),T0=300,TB=1050,END=1800;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,x,y,{ms:T0});const c=fxClone(el,r);c.style.opacity='0';F.appendChild(c);
    kA(c,[{opacity:0},{opacity:0,offset:(T0-1)/END},{opacity:1,offset:T0/END},{opacity:1,offset:(TB+270)/END},{opacity:0,offset:(TB+271)/END},{opacity:0}],{duration:END,easing:'linear'});
    later(F,T0+60,()=>glint(F,r,r.width/2,null,0,380));
    const R0=Math.max(r.width,r.height)*.62;for(let i=0;i<22;i++){const a=i/22*Math.PI*2+kR(-.12,.12),d=R0*kR(.95,1.55),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,s=kR(5,10),e=kP(F,`left:${px-s/2}px;top:${py-s/2}px;width:${s}px;height:${s}px;background:${i%3?G:GW};transform:rotate(45deg);box-shadow:0 0 8px ${G};opacity:0`),go=kR(60,140);
      kA(e,[{opacity:0,transform:'translate(0,0) rotate(45deg)'},{opacity:0,transform:'translate(0,0) rotate(45deg)',offset:(T0+40)/END},{opacity:1,transform:'translate(0,0) rotate(45deg)',offset:(T0+90)/END},{opacity:1,transform:'translate(0,0) rotate(45deg)',offset:(TB+60)/END},
        {opacity:0,transform:`translate(${Math.cos(a)*go}px,${Math.sin(a)*go}px) rotate(45deg) scale(.4)`}],{duration:END,easing:'linear'})}
    later(F,TB,()=>W.back(260));
    later(F,TB+120,()=>kA(el,[{filter:`brightness(1.6) drop-shadow(0 0 16px ${G})`},{filter:'none'}],{duration:560,fill:'none'}))})}
  /* B: se borra un pedazo del tiempo: todo carmesí y se ve la silueta hueca de tu tarjeta ya en el momento siguiente (más grande);
     corte, y tu tarjeta SALTA a ese momento: se queda más grande un instante con su orilla carmesí y caen astillas rojas. ~1.5 s */
  function mvB(el){return new Promise(res=>{const F=fxLay('pa3 fx-top'),[x,y,r]=ctr(el),TC=620,END=TC+880;later(F,END,()=>{fxDone(F);res()});
    const cr=crOn(F,{});const h=hollow(F,r,r.width/2);h.style.transform='scale(1.18)';flick(h,90,TC-90);
    later(F,TC,()=>{cr.off();h.remove();cut(F);
      kA(el,[{transform:'scale(1.18)',filter:`drop-shadow(0 0 0 ${CRL}) drop-shadow(0 0 18px ${CR}) brightness(1.3)`},{transform:'scale(1.18)',filter:`drop-shadow(0 0 18px ${CR}) brightness(1.3)`,offset:.35},{transform:'scale(1)',filter:'none'}],{duration:800,easing:'cubic-bezier(.3,.6,.3,1)',fill:'none'});
      for(let i=0;i<16;i++){const a=kR(0,6.28),d=r.width*.55,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,s=kR(6,12),e=kP(F,`left:${px}px;top:${py}px;width:${s}px;height:${s*1.6}px;background:linear-gradient(${CRW},${CR});clip-path:polygon(50% 0,100% 100%,0 100%);opacity:0`);
        kA(e,[{opacity:1,transform:`translate(0,0) rotate(${kR(0,360)}deg)`},{opacity:0,transform:`translate(${Math.cos(a)*kR(20,60)}px,${kR(90,180)}px) rotate(${kR(0,360)}deg)`}],{duration:kR(600,850),easing:'cubic-bezier(.3,.2,.6,1)',fill:'forwards'})}})})}

  /* ===== las escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||6200)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.25);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sTi=cls=>async(st,api)=>{await api.scene(`<div class="vt-ti"><span class="j-pav vt-mid">${avSVG(api.PL.av)}</span><b class="vt-nm">${api.PL.n}</b><em class="j-ptit ${cls}" style="margin-top:14px;font-size:50px;font-style:normal;font-weight:900">«Atemporal»</em></div>`,'vs-ti');await W8(5000)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Cómo le hiciste?',0],[api.PL,'Ni lo viste venir',1],[api.PL,'Para mí no pasó ni un segundo 😎',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);
      if(me){d.style.opacity='1';await W8(60);f(d.querySelector('p'))}else d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});await W8(1600)}await W8(1000)};
  const sFo=(id,f)=>async(st,api)=>{await api.scene(`<div class="vt-fo"><span class="j-pav vt-big">${api.fond(id,f())}</span></div>`,'vs-fo');await W8(7000)};
  const sHz=f=>async(st,api)=>{const L=[{uid:'a',name:api.PL.n,av:api.PL.av,team:0,au:-1,hz:'',rt:2000},{uid:'b',name:api.PALS[0].n,av:api.PALS[0].av,team:1,au:-1,hz:'',rt:2300}];
    const sc=await api.scene(`<div class="vt-hz"></div>`,'vs-hz'),box=sc.querySelector('.vt-hz');for(let i=0;i<2;i++){box.innerHTML=raceHTML(L,[api.PL.av,api.PALS[0].av],['#ff2d8a','#1fd1c1']);await W8(300);raceRun(box,L,true);f(box);await W8(3400)}};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent='40';B.onBack=()=>{B.pt[1].textContent='125'};return B};
  const sPw=run=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await run(B);await W8(900);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.1);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(700);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(400);await api.zoom(sc.querySelector('.vt-mvp'),1.12);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(400);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.atm3={n:'Atemporal · 3.ª ronda',e:'🕰️',c:G,c2:CRL,bg:'#0d0a12',bg2:'#2a1a26',
    steps:[S('A','Aura','Instante detenido','Un aro de oro con destellos que giran; de pronto la esfera invierte, todo se queda gris y quieto menos de un segundo, y sigue',sAura(auraA)),
      S('B','Aura','Tiempo borrado','Un aro carmesí; de pronto se borra un pedazo del tiempo: los arcos se saltan sin pasar por en medio y lo cruza la raya del corte',sAura(auraB)),
      S('A','Letras','Mundo detenido','Todo se queda gris y en ese instante las letras aparecen en oro; el tiempo regresa y ya están',sWr(wrA),.5),
      S('B','Letras','Tiempo borrado','Todo carmesí, solo se ven las letras huecas; corte, y ya están en su lugar',sWr(wrB),.5),
      S('A','Título','Mundo detenido','Oro con un brillo que lo recorre; a ratos se invierte, se queda gris y quieto un instante, y sigue',sTi('pa3-tiA')),
      S('B','Título','Tiempo borrado','Carmesí; a ratos desaparece un instante y reaparece más adelante',sTi('pa3-tiB')),
      S('A','Burbuja','Mundo detenido','Al mandarla, la esfera la invierte, se queda gris un instante y regresa el color',sBu('pa3-buA',buA)),
      S('B','Burbuja','Tiempo borrado','No llega: de golpe ya está (antes solo se ve su silueta hueca)',sBu('pa3-buB',buB)),
      S('A','Fondo','Ciudad detenida','Ciudad al atardecer; de pronto pasa la esfera y todo se queda gris y quieto un instante',sFo('fo_atm3a',fondoA)),
      S('B','Fondo','Cielo carmesí','Cielo rojo oscuro con estrellas que suben; de pronto todo se salta hacia adelante',sFo('fo_atm3b',fondoB)),
      S('★','Caballo','Galope congelado (se queda)','Se congela, su eco dorado se adelanta y él se teletransporta',sHz(hz)),
      S('A','Entrada','Mundo detenido','La sala se queda gris y quieta, y en ese instante tu fila aparece en su lugar, a color; el tiempo regresa',sEnt(entA),.5),
      S('B','Entrada','Tiempo borrado','La sala se vuelve un hueco carmesí y solo se ve tu silueta hueca; corte, y ya estás ahí',sEnt(entB),.5),
      S('A','Robo grande (nuevo)','Mundo detenido','Todo se detiene, las fichas robadas se marcan en oro y al regresar el tiempo los puntos ya están en tu marcador',sPw(stA),.5),
      S('B','Robo grande (nuevo)','Tiempo borrado','Todo carmesí, solo se ven las fichas huecas yendo a tu marcador; corte, y los puntos ya son tuyos',sPw(stB),.5),
      S('A','MVP (nuevo)','Mundo detenido','Todo gris menos tu tarjeta, con destellos de oro quietos en el aire; el tiempo regresa y salen volando',sMv(mvA),.5),
      S('B','MVP (nuevo)','Tiempo borrado','Todo carmesí y se ve tu silueta en el momento siguiente; corte, y tu tarjeta salta a ese momento',sMv(mvB),.5)],
    end:async(Sx,api)=>{const P=[['Aura',0],['Letras',2],['Título',4],['Burbuja',6],['Fondo',8],['Entrada',11],['Robo grande',13],['MVP',15]];
      await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:36px">Escoge A o B en cada pieza (o se queda la de ahora)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:30px">${P.map(([m,i])=>`<li><small>${m}</small>A · ${Sx.steps[i].n}<br>B · ${Sx.steps[i+1].n}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">★ Caballo: «Galope congelado» se queda</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🕰️ Atemporal · 3.ª ronda';c.querySelector('span').textContent='A «Mundo detenido» · B «Tiempo borrado»';c.hidden=false;await W8(5500)}};
})();
