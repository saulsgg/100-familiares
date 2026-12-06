/* PROPUESTAS nuevas para el set «Atemporal» (dic 2026, 2.ª ronda). No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py atm2 fuente/rediseno/vitrina/prop_atm2.js).
   El dueño pidió rehacerlo todo con dos ideas por pieza:
   A «El mundo se detiene»: inspirado en el poder de detener el tiempo de cierto villano de anime (una esfera que invierte los
     colores, el mundo se queda gris y quieto, y solo tú te mueves). Dorado.
   B «Salto en el tiempo»: inspirado en un peleador de cierta serie que se salta fracciones de segundo (aura morada, imágenes que
     brincan de un lugar a otro sin pasar por en medio, ondas). Morado.
   Sin frases, nombres ni personajes de esas series, y sin relojes (no le gustaron). El caballo que se teletransporta se queda
   (pulido) y se agregan 2 poderes que el set no tenía: robo grande y MVP. Versión «demo»: la que escoja se afina y se pone en el
   juego con los ids de siempre (nadie pierde nada). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,kFx,kQuake,fxLay,fxDone,fxRect,fxClone}=K;
  const G='#ffd36a',GW='#fff3c4',GD='#b8862a',V='#a35cff',VL='#dcc2ff',VD='#2a0d52',CY='#7ff3ff';
  const GRAY='grayscale(1) sepia(.32) hue-rotate(28deg) brightness(.8) contrast(1.2)',INV='invert(1) hue-rotate(180deg)';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const ring=(F,x,y,c,s,dur,d,w)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:${w||3}px solid ${c};box-shadow:0 0 18px ${c},inset 0 0 14px ${c};opacity:0`);
    kA(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||600,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});return e};
  const dust=(F,x,y,n,R,col)=>{const out=[];for(let i=0;i<n;i++){const a=kR(0,6.28),r=kR(R*.25,R),s=kR(4,9);const e=kP(F,`left:${x+Math.cos(a)*r-s/2}px;top:${y+Math.sin(a)*r-s/2}px;width:${s}px;height:${s}px;background:${col||G};transform:rotate(45deg);box-shadow:0 0 8px ${col||G};opacity:0`);out.push(e)}return out};

  /* ===== A: «el mundo se detiene». Desde (x,y) se abre una esfera que invierte los colores; detrás de ella todo se queda gris y
     QUIETO (se pausan las animaciones de la página que no son del efecto). box = solo ese rectángulo (si no, toda la pantalla).
     back() cierra la esfera hacia (x,y), regresa el color y suelta las animaciones. ===== */
  /* la esfera es un cascarón: solo su orilla (ancha) invierte los colores; detrás de ella todo queda gris (se ve crecer con ella) */
  const SHELL='radial-gradient(circle closest-side,transparent 70%,#000 80%,#000 95%,transparent 100%)';
  const stopWorld=(F,x,y,o)=>{o=o||{};const W=innerWidth,H=innerHeight,b=o.box,D=o.ms||520,ox=b?b.left:0,oy=b?b.top:0,bw=b?b.width:W,bh=b?b.height:H;
    const far=Math.hypot(Math.max(x-ox,ox+bw-x),Math.max(y-oy,oy+bh-y)),S=far*2.7;
    const FE=o.feather?'linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent),linear-gradient(transparent,#000 22%,#000 78%,transparent)':'';
    const P=b?kP(F,`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;overflow:hidden;`+(FE?`-webkit-mask-image:${FE};mask-image:${FE};-webkit-mask-composite:source-in;mask-composite:intersect`:`border-radius:${o.rad||14}px`)):F;
    const gray=kP(P,`width:100%;height:100%;backdrop-filter:${GRAY};-webkit-backdrop-filter:${GRAY};background:rgba(40,48,18,.1);opacity:0`);
    const disc=(s,c)=>kP(P,`left:${x-ox-s/2}px;top:${y-oy-s/2}px;width:${s}px;height:${s}px;border-radius:50%;transform:scale(0);`+c);
    const GD2=`backdrop-filter:${GRAY};-webkit-backdrop-filter:${GRAY};background:rgba(40,48,18,.1)`,SH=`backdrop-filter:${INV};-webkit-backdrop-filter:${INV};-webkit-mask-image:${SHELL};mask-image:${SHELL}`,
      RIM=`box-shadow:0 0 0 2px rgba(255,243,196,.9),0 0 34px ${G},inset 0 0 26px rgba(255,211,106,.45)`;
    const sweep=(inw,ms,ez)=>{const gc=disc(S*.76,GD2),sh=disc(S,SH),rm=disc(S,RIM),kf=inw?[{transform:'scale(1)'},{transform:'scale(0)'}]:[{transform:'scale(0)'},{transform:'scale(1)'}];
      [gc,sh,rm].forEach(e=>kA(e,kf,{duration:ms,easing:ez,fill:'forwards'}));later(F,ms+30,()=>[gc,sh,rm].forEach(e=>e.remove()));return gc};
    sweep(0,D,'cubic-bezier(.3,.55,.5,1)');ring(F,x,y,GW,Math.min(S*.3,260),500,0,2);
    later(F,D,()=>{gray.style.opacity='1'});
    let paused=[];later(F,D,()=>{try{paused=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.nodeType===1&&!F.contains(t)&&a.playState==='running'&&!(o.keep||[]).some(k=>k&&(k===t||k.contains(t)))});paused.forEach(a=>a.pause())}catch(e){}});
    return{gray,back(ms){ms=ms||460;gray.style.opacity='0';sweep(1,ms,'cubic-bezier(.55,0,.75,.5)');later(F,ms*.3,()=>paused.forEach(a=>{try{a.play()}catch(e){}}));
      later(F,ms,()=>{ring(F,x,y,G,Math.min(S*.4,900),620,0,4);const fl=kP(F,`left:${x-160}px;top:${y-160}px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(255,246,216,.9),rgba(255,211,106,.35) 40%,rgba(255,211,106,0) 70%)`);
        kA(fl,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:0,transform:'scale(1.5)'}],{duration:620})})}}};
  /* B: un «salto»: n copias moradas de el (o de su copia) en los puntos P, una tras otra muy rápido (sin pasar por en medio) */
  const skipGhosts=(F,el,r,P,o)=>{o=o||{};const base=fxClone(el,r),k=base.__k||1,sc=k!==1?` scale(${k.toFixed(4)})`:'';
    base.style.filter=`sepia(1) saturate(4) hue-rotate(225deg) brightness(1.15) drop-shadow(0 0 10px ${V})`;
    return P.map(([dx,dy],i)=>{const g=base.cloneNode(true);g.style.transform=`translate(${dx}px,${dy}px)`+sc;g.style.opacity='0';F.appendChild(g);const d=(o.d||0)+i*(o.step||75);
      kA(g,[{opacity:0},{opacity:o.op||.85,offset:.02},{opacity:(o.op||.85)*.55,offset:.35},{opacity:0}],{duration:o.life||520,delay:d,easing:'linear',fill:'both'});return g})};
  const ripple=(F,x,y,s,d)=>{for(let i=0;i<3;i++){const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:2px solid ${i?VL:V};box-shadow:0 0 14px ${V};opacity:0`);
    kA(e,[{transform:'scale(.1)',opacity:0},{transform:'scale(.2)',opacity:1,offset:.1},{transform:'scale(1)',opacity:0}],{duration:700,delay:(d||0)+i*110,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'})}};

  /* ================= AURA ================= */
  /* capas alrededor del animalito (viewBox -60 -60 320 320 = 160 % del animalito): atrás, el animalito, una capa que invierte
     (difference), una que lo pone gris (saturation) y enfrente */
  const lay=(back,front,inv,sat)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${inv?L(inv,'mix-blend-mode:difference'):''}${sat?L(sat,'mix-blend-mode:saturation'):''}${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  /* A «Mundo detenido»: un aro de oro con destellos; cada 6 s se abre desde el animalito una esfera que invierte los colores,
     todo se pone gris y los destellos de oro que salían disparados se quedan quietos en el aire; luego la esfera se cierra, el
     color regresa y los destellos siguen su camino */
  function auraA(){const T=6,KT='0;.36;.44;.72;.8;1';let sh='';
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2,r0=96,r1=150,x=u=>f2(100+Math.cos(a)*(r0+(r1-r0)*u)),y=u=>f2(100+Math.sin(a)*(r0+(r1-r0)*u)),
        P=[0,.3,.36,.36,.42,1],tr=P.map(u=>`${x(u)} ${y(u)}`).join(';');
      sh+=`<g><path d="M0 -6 L3 0 L0 6 L-3 0 Z" fill="${G}" stroke="${GW}" stroke-width=".8">${AN('fill',`${G};${G};#aaa;#aaa;${G};${G}`,KT,T)}${AN('stroke',`${GW};${GW};#ddd;#ddd;${GW};${GW}`,KT,T)}</path>`+
        `<animateTransform attributeName="transform" type="translate" values="${tr}" keyTimes="${KT}" dur="${T}s" repeatCount="indefinite"/>${AN('opacity','0;1;1;1;1;0',KT,T)}</g>`}
    const back=`<circle cx="100" cy="100" r="122" fill="none" stroke="${G}" stroke-opacity=".25" stroke-width="10">${AN('stroke',`${G};${G};#999;#999;${G};${G}`,KT,T)}</circle>${sh}`;
    /* el cascarón que invierte (crece y luego se cierra) y lo gris detrás de él */
    const inv=`<defs><clipPath id="aa-c"><circle cx="100" cy="100" r="112"/></clipPath></defs><g clip-path="url(#aa-c)"><circle cx="100" cy="100" r="0" fill="none" stroke="#fff" stroke-width="30">${AN('r','0;0;128;128;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle></g>`;
    const sat=`<circle cx="100" cy="100" r="0" fill="#888">${AN('r','0;0;113;113;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`;
    let st='';for(let i=0;i<8;i++){const a=i/8*Math.PI*2;st+=`<path transform="translate(${f2(100+Math.cos(a)*108)} ${f2(100+Math.sin(a)*108)}) rotate(${f2(a*57.3+90)})" d="M0 -7 L4 0 L0 7 L-4 0 Z" fill="${GW}"/>`}
    const front=`<circle cx="100" cy="100" r="108" fill="none" stroke="${G}" stroke-width="4"/>${st}
      <circle cx="100" cy="100" r="0" fill="none" stroke="${GW}" stroke-width="2.5">${AN('r','0;0;195;195;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`;
    return lay(back,front,inv,sat)}
  /* B «Salto»: llamas moradas que suben alrededor; cada 4 s el animalito «se salta» un instante: las llamas se apagan, aparecen
     3 imágenes moradas de él en otros lugares, una tras otra (sin pasar por en medio), y regresa con una onda */
  function auraB(){const T=4,KT='0;.6;.62;.64;.66;.68;.7;1';let fl='';
    for(let i=0;i<18;i++){const a=i/18*Math.PI*2,x=f2(100+Math.cos(a)*104),y=f2(100+Math.sin(a)*104),h=24+(i*7)%16,d=f2(.55+(i%4)*.13);
      fl+=`<g transform="translate(${x} ${y})"><path d="M0 4 C-9 -2 -6 -${h*.55} 0 -${h} C6 -${h*.55} 9 -2 0 4 Z" fill="url(#ab-f)">`+
        `<animateTransform attributeName="transform" type="scale" values="1 1;.85 1.3;1.1 .85;1 1" dur="${d}s" repeatCount="indefinite"/>${AN('opacity','.95;.6;.95',`0;.5;1`,d)}</path></g>`}
    const back=`<defs><linearGradient id="ab-f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${V}"/><stop offset=".6" stop-color="#7d3cff"/><stop offset="1" stop-color="${VL}" stop-opacity="0"/></linearGradient>
      <radialGradient id="ab-g"><stop offset=".6" stop-color="${V}" stop-opacity="0"/><stop offset=".78" stop-color="${V}" stop-opacity=".5"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></radialGradient></defs>
      <g><circle cx="100" cy="100" r="135" fill="url(#ab-g)"/>${fl}${AN('opacity','1;0;0;0;1;1;1;1',KT,T,' calcMode="discrete"')}</g>`;
    const gh=(dx,dy,v)=>`<g transform="translate(${dx} ${dy})"><circle cx="100" cy="100" r="100" fill="${V}" fill-opacity=".32" stroke="${VL}" stroke-width="3"/><circle cx="100" cy="100" r="112" fill="none" stroke="${V}" stroke-width="6" stroke-opacity=".6"/>${AN('opacity',v,KT,T,' calcMode="discrete"')}</g>`;
    const front=`<g><circle cx="100" cy="100" r="108" fill="none" stroke="${VL}" stroke-width="3" stroke-dasharray="40 14"><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="9s" repeatCount="indefinite"/></circle>${AN('opacity','1;0;0;0;1;1;1;1',KT,T,' calcMode="discrete"')}</g>`+
      gh(-52,10,'0;.9;.35;.12;0;0;0;0')+gh(46,-18,'0;0;.9;.35;0;0;0;0')+gh(-10,-48,'0;0;0;.9;.35;0;0;0')+
      `<circle cx="100" cy="100" r="100" fill="none" stroke="${VL}" stroke-width="4">${AN('r','100;100;100;178;178',`0;.659;.66;.8;1`,T)}${AN('opacity','0;0;1;0;0',`0;.659;.66;.8;1`,T)}</circle>`+
      `<circle cx="100" cy="100" r="100" fill="none" stroke="${V}" stroke-width="3">${AN('r','100;100;100;150;150',`0;.689;.69;.82;1`,T)}${AN('opacity','0;0;1;0;0',`0;.689;.69;.82;1`,T)}</circle>`;
    return lay(back,front)}

  /* ================= LETRAS ================= */
  css.textContent+=`.pa2-wr .l2-c{position:relative}.pa2-wr .l2-c i{display:block;font-style:normal;will-change:transform}
    .pa2-wrA .l2-c{background:linear-gradient(180deg,#3a2a12 50%,#2c1f0c 50%)!important;color:${G};box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,211,106,.35)!important}
    .pa2-wrB .l2-c{background:linear-gradient(180deg,#2a1046 50%,#1f0a36 50%)!important;color:${VL};box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 0 0 1px rgba(163,92,255,.45)!important}
    .pa2-wrB .l2-c i.gh{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;color:${V};text-shadow:0 0 8px ${V};pointer-events:none}`;
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  /* A: las letras llegan volando de todos lados; a medio camino el tiempo se detiene (esfera que invierte, todo gris y las
     letras quietas en el aire); luego el tiempo regresa y se clavan de golpe con un destello dorado */
  function wrA(box){const C=cells(box),F=fxLay('pa2'),R=fxRect(box),cx=R.left+R.width/2,cy=R.top+R.height/2,TM=430,HOLD=650,TB=TM+520+HOLD,END=TB+900;
    box.closest('.vt-wr').classList.add('pa2-wr','pa2-wrA');later(F,END,()=>fxDone(F));
    C.forEach((c,i)=>{const L=c.querySelector('i'),a=kR(0,6.28),d=kR(170,260),x=Math.cos(a)*d,y=Math.sin(a)*d,ro=kR(-200,200),u=.42+kR(-.08,.08);
      L.style.transform=`translate(${x}px,${y}px) rotate(${ro}deg)`;L.style.opacity='0';
      kA(L,[{transform:`translate(${x}px,${y}px) rotate(${ro}deg)`,opacity:0},{transform:`translate(${x*(1-u*.4)}px,${y*(1-u*.4)}px) rotate(${ro*(1-u*.4)}deg)`,opacity:1,offset:.25},{transform:`translate(${x*(1-u)}px,${y*(1-u)}px) rotate(${ro*(1-u)}deg)`,opacity:1}],{duration:TM+520,easing:'cubic-bezier(.3,.6,.5,1)'});
      later(F,TB,()=>{kA(L,[{transform:`translate(${x*(1-u)}px,${y*(1-u)}px) rotate(${ro*(1-u)}deg)`,opacity:1},{transform:'translate(0,0) scale(1.25)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:200+i*25,easing:'cubic-bezier(.7,0,.9,.5)'});
        kA(c,[{boxShadow:`0 0 0 2px ${GW},0 0 18px ${G}`},{boxShadow:'0 2px 0 rgba(0,0,0,.5)'}],{duration:500,delay:200+i*25,fill:'none'})})});
    let W=null;later(F,TM,()=>{W=stopWorld(F,cx,cy,{box:{left:R.left-300,top:R.top-230,width:R.width+600,height:R.height+460},ms:420,keep:C,feather:1})});
    later(F,TM+520,()=>{C.forEach(c=>kA(c,[{filter:'none'},{filter:GRAY}],{duration:200}))});
    later(F,TB-300,()=>{W&&W.back(300);C.forEach(c=>kA(c,[{filter:GRAY},{filter:'none'}],{duration:300,fill:'forwards'}))});
    return END}
  /* B: cada letra «se salta» hasta su lugar: aparece en 3 puntos de su camino sin pasar por en medio (cada uno deja un eco morado),
     y al llegar suelta una onda */
  function wrB(box){const C=cells(box),F=fxLay('pa2');box.closest('.vt-wr').classList.add('pa2-wr','pa2-wrB');const END=C.length*70+900;later(F,END,()=>fxDone(F));
    C.forEach((c,i)=>{const L=c.querySelector('i'),d=i*70,P=[[-160,-40],[-90,26],[-34,-14]];L.style.opacity='0';
      P.forEach(([x,y],k)=>{const g=document.createElement('i');g.className='gh';g.textContent=L.textContent;g.style.opacity='0';c.appendChild(g);
        kA(g,[{transform:`translate(${x}px,${y}px)`,opacity:0},{transform:`translate(${x}px,${y}px)`,opacity:.9,offset:.05},{transform:`translate(${x}px,${y}px)`,opacity:0}],{duration:420,delay:d+k*60,easing:'linear',fill:'both'})});
      kA(L,[{opacity:0,transform:'scale(1.3)'},{opacity:1,transform:'scale(1.3)',offset:.05},{opacity:1,transform:'none'}],{duration:260,delay:d+180,easing:'steps(2,end)',fill:'both'});
      later(F,d+190,()=>{const[x,y]=ctr(c);ripple(F,x,y,90,0)})});
    return END}

  /* ================= TÍTULO ================= */
  css.textContent+=`.pa2-tiA{background:linear-gradient(100deg,${G} 0 40%,${GW} 48%,${G} 56% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;
      filter:drop-shadow(0 0 8px rgba(255,211,106,.55));animation:pa2TiA 5s linear infinite}
    @keyframes pa2TiA{0%{background-position:100% 0;filter:drop-shadow(0 0 8px rgba(255,211,106,.55))}50%{background-position:30% 0;filter:drop-shadow(0 0 8px rgba(255,211,106,.55))}
      52%{background-position:30% 0;filter:invert(1) hue-rotate(180deg) drop-shadow(0 0 10px #fff)}55%,80%{background-position:30% 0;filter:grayscale(1) brightness(.85)}
      82%{background-position:30% 0;filter:invert(1) hue-rotate(180deg)}86%{background-position:22% 0;filter:drop-shadow(0 0 16px ${G}) brightness(1.3)}100%{background-position:-20% 0;filter:drop-shadow(0 0 8px rgba(255,211,106,.55))}}
    .pa2-tiB{color:${VL}!important;text-shadow:0 0 10px ${V};animation:pa2TiB 3.2s steps(1,end) infinite}
    @keyframes pa2TiB{0%,70%{transform:none;text-shadow:0 0 10px ${V}}72%{transform:translateX(-14px);text-shadow:14px 0 0 rgba(163,92,255,.6),28px 0 0 rgba(163,92,255,.3)}
      75%{transform:translateX(9px);text-shadow:-9px 0 0 rgba(163,92,255,.6),-23px 0 0 rgba(163,92,255,.3)}78%{transform:none;text-shadow:0 0 18px ${V},0 0 4px #fff}84%{transform:none;text-shadow:0 0 10px ${V}}}`;

  /* ================= BURBUJA ================= */
  css.textContent+=`.pa2-buA p{background:linear-gradient(180deg,#3a2a12,#241808)!important;border:2px solid ${G};color:${GW}!important;box-shadow:0 0 12px rgba(255,211,106,.45)}.pa2-buA p b{color:${G}!important}
    .pa2-buB p{background:linear-gradient(180deg,#2e1150,#1d0a36)!important;border:2px solid ${V};color:#f2e8ff!important;box-shadow:0 0 14px rgba(163,92,255,.6)}.pa2-buB p b{color:${VL}!important}`;
  /* A: al mandarlo, desde tu lado se abre la esfera que invierte, el mensaje se queda gris y quieto un instante con destellos de oro
     detenidos alrededor, y el color regresa con un aro dorado */
  function buA(p){const F=fxLay('pa2'),r=fxRect(p),x=r.left+12,y=r.top+r.height/2;later(F,1900,()=>fxDone(F));
    const W=stopWorld(F,x,y,{box:{left:r.left-90,top:r.top-70,width:r.width+180,height:r.height+140},ms:360,feather:1});
    const D=dust(F,r.left+r.width/2,y,10,Math.max(r.width,r.height)*.7);D.forEach((e,i)=>kA(e,[{opacity:0},{opacity:0,offset:.25},{opacity:1,offset:.3},{opacity:1,offset:.8},{opacity:0}],{duration:1500}));
    later(F,950,()=>W.back(380))}
  /* B: llega «saltando»: aparece en 3 lugares antes del suyo (ecos morados) y cae en su lugar con una onda */
  function buB(p){const F=fxLay('pa2'),r=fxRect(p);later(F,1200,()=>fxDone(F));p.style.opacity='0';
    skipGhosts(F,p,r,[[-120,30],[-70,-10],[-28,12]],{step:70,life:380});
    setTimeout(()=>{p.style.opacity='';const[x,y]=ctr(p);ripple(F,x,y,Math.max(r.width,r.height)*1.3,0)},220)}

  /* ================= FONDO (formato de FOND: [defs, relleno, adentro]; 120×120) ================= */
  /* A: la ciudad de noche; cada 7 s una esfera que invierte los colores crece desde el centro, todo se pone gris (los destellos de
     oro se quedan quietos) y la esfera se cierra */
  const fondoA=()=>{const T=7,KT='0;.3;.38;.7;.78;1';let bl='',sp='';
    [[0,86,14,34],[14,72,12,48],[26,80,10,40],[36,64,14,56],[50,76,10,44],[60,58,16,62],[76,70,12,50],[88,78,10,42],[98,66,14,54],[112,82,8,38]].forEach(([x,y,w,h])=>{bl+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c1226"/>`;for(let k=0;k<3;k++)bl+=`<rect x="${x+2+(k%2)*5}" y="${y+5+k*8}" width="2.4" height="2.4" fill="${G}" opacity=".7"/>`});
    for(let i=0;i<10;i++){const x0=(i*29)%110+5,y0=(i*41)%50+8,dx=i%2?14:-14,U=[0,.4,.5,.5,.6,1];sp+=`<path d="M0 -3 L1.6 0 L0 3 L-1.6 0 Z" fill="${GW}"><animateTransform attributeName="transform" type="translate" values="${U.map(u=>`${f2(x0+dx*u)} ${f2(y0-12*u)}`).join(';')}" keyTimes="${KT}" dur="${T}s" repeatCount="indefinite"/></path>`}
    return ['<linearGradient id="fg-atm2a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".5" stop-color="#9a4a46"/><stop offset=".78" stop-color="#f0a040"/><stop offset="1" stop-color="#1c1226"/></linearGradient>','url(#fg-atm2a)',
      `<circle cx="88" cy="58" r="13" fill="#ffe3a0" opacity=".9"/>${bl}<g>${sp}</g>`+
      `<circle cx="60" cy="60" r="0" fill="#808080" style="mix-blend-mode:saturation">${AN('r','0;0;92;92;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`+
      `<circle cx="60" cy="60" r="0" fill="none" stroke="#fff" stroke-width="22" style="mix-blend-mode:difference">${AN('r','0;0;100;100;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`+
      `<circle cx="60" cy="60" r="0" fill="none" stroke="${GW}" stroke-width="1.5">${AN('r','0;0;111;111;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`]};
  /* B: espacio morado con ondas que salen del centro, una jaula de luz que gira despacio y estrellitas que brincan de lugar */
  const fondoB=()=>{let st='';for(let i=0;i<14;i++){const x=(i*37)%116+2,y=(i*53)%116+2;st+=`<circle r="${.7+(i%3)*.4}" fill="#fff"><animate attributeName="cx" values="${x};${(x+23)%118};${(x+51)%118}" dur="${2.4+(i%4)*.5}s" calcMode="discrete" repeatCount="indefinite"/><animate attributeName="cy" values="${y};${(y+31)%118};${(y+13)%118}" dur="${2.4+(i%4)*.5}s" calcMode="discrete" repeatCount="indefinite"/></circle>`}
    let rp='';for(let i=0;i<3;i++)rp+=`<circle cx="60" cy="60" r="8" fill="none" stroke="${VL}" stroke-width="1"><animate attributeName="r" values="8;80" dur="3s" begin="${i}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="3s" begin="${i}s" repeatCount="indefinite"/></circle>`;
    const cube=`<g transform="translate(60 60)"><g><path d="M-26 -26 H26 V26 H-26 Z M-16 -36 H36 V16 H-16 Z M-26 -26 L-16 -36 M26 -26 L36 -36 M26 26 L36 16 M-26 26 L-16 16" fill="none" stroke="${V}" stroke-width="1.4" opacity=".7"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite"/></g></g>`;
    return ['<radialGradient id="fg-atm2b" cx=".5" cy=".5"><stop offset="0" stop-color="#4a1d86"/><stop offset=".7" stop-color="#1d0a3a"/><stop offset="1" stop-color="#0b0418"/></radialGradient>','url(#fg-atm2b)',`<g>${st}</g>${rp}${cube}`]};

  /* ================= CABALLO (se queda: «Galope congelado», pulido) ================= */
  /* cada tanto el caballo se congela en gris (con un destello que invierte), su eco dorado se adelanta dejando 2 ecos, y él se
     teletransporta a donde llegó el eco con un aro y chispas; 3 veces por carrera */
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
        kA(rg,[{transform:'scale(1)',opacity:1},{transform:'scale(8)',opacity:0}],{duration:460,fill:'forwards'});setTimeout(()=>rg.remove(),480);
        for(let k=0;k<8;k++){const s=document.createElement('i'),a=kR(0,6.28),d=kR(18,46);s.style.cssText=`position:absolute;left:${nx}px;top:${ny}px;width:5px;height:5px;background:${GW};transform:rotate(45deg);box-shadow:0 0 6px ${G};z-index:3;pointer-events:none`;lane.appendChild(s);
          kA(s,[{transform:'translate(0,0) rotate(45deg)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(45deg) scale(.3)`,opacity:0}],{duration:520,easing:'ease-out',fill:'forwards'});setTimeout(()=>s.remove(),540)}},560)},780)}

  /* ================= ENTRADA ================= */
  /* A: desde su lugar se abre la esfera que invierte los colores, la sala se queda gris y quieta; solo su fila (a color) entra
     caminando despacio hasta su lugar entre destellos de oro detenidos; la esfera se cierra en ella y el color regresa */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pa2'),[x,y,r]=ctr(li),END=3600;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+50);
    const W=stopWorld(F,x,y,{ms:560});
    const D=dust(F,x,y,18,Math.max(r.width,260));D.forEach(e=>kA(e,[{opacity:0},{opacity:0,offset:.15},{opacity:1,offset:.2},{opacity:1,offset:.78},{opacity:0,offset:.84},{opacity:0}],{duration:END}));
    const c=fxClone(li,r),k=c.__k||1,sc=k!==1?` scale(${k.toFixed(4)})`:'';c.style.opacity='0';F.appendChild(c);
    kA(c,[{transform:`translateX(${-r.width*.9}px)`+sc,opacity:0,filter:'brightness(1.4)'},{transform:`translateX(${-r.width*.9}px)`+sc,opacity:0,offset:.2},{transform:`translateX(${-r.width*.85}px)`+sc,opacity:1,offset:.24},
      {transform:'translateX(0px)'+sc,opacity:1,filter:`drop-shadow(0 0 10px ${G})`,offset:.66},{transform:'translateX(0px)'+sc,opacity:1,filter:`drop-shadow(0 0 10px ${G})`,offset:.8},{transform:'translateX(0px)'+sc,opacity:1,filter:'none'}],{duration:END,easing:'linear'});
    later(F,END*.66,()=>W.back(520));later(F,END*.66+520,()=>{li.style.opacity='';c.remove()})})}
  /* B: la sala da un brinco (como si se saltara un cuadro) y su fila aparece «saltando»: 4 ecos morados de ella en el camino,
     uno tras otro, sin pasar por en medio; cae en su lugar con ondas y se queda con brillo morado */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pa2'),[x,y,r]=ctr(li),END=2400;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+50);
    kA(room,[{transform:'none'},{transform:'translateX(5px)',offset:.2},{transform:'translateX(-4px)',offset:.45},{transform:'none',offset:.7},{transform:'none'}],{duration:260,easing:'steps(1,end)',fill:'none'});
    const P=[[-r.width*1.1,-r.height*1.6],[-r.width*.7,r.height*1.2],[-r.width*.35,-r.height*.9],[-r.width*.1,r.height*.4]];
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(163,92,255,.05),rgba(30,8,60,.45) 75%)');kA(tint,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.6},{opacity:0}],{duration:END});
    skipGhosts(F,li,r,P,{d:260,step:110,life:620,op:.9});
    later(F,260+P.length*110,()=>{li.style.opacity='';kA(li,[{filter:`brightness(2) drop-shadow(0 0 12px ${V})`},{filter:`drop-shadow(0 0 10px ${V})`,offset:.4},{filter:'none'}],{duration:1100,fill:'none'});ripple(F,x,y,r.width*1.4,0);
      const cg=kP(F,`left:${r.left-10}px;top:${r.top-10}px;width:${r.width+20}px;height:${r.height+20}px;border:2px solid ${VL};border-radius:14px;box-shadow:0 0 16px ${V},inset 0 0 12px ${V}`);
      kA(cg,[{transform:'scale(1.4)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(1)',opacity:1,offset:.6},{transform:'scale(1.06)',opacity:0}],{duration:900})})})}

  /* ================= ROBO GRANDE ================= */
  /* A: el tiempo se detiene en el tablero: las fichas robadas se despegan y se quedan colgadas en el aire, en un arco hacia tu
     marcador (quietas, entre destellos de oro); el tiempo regresa y se clavan una tras otra en tu marcador */
  function stA(B){return new Promise(res=>{const F=fxLay('pa2'),T=B.tiles,pt=B.pt[1],[bx,by]=ctr(B.bd),[sx,sy]=ctr(pt),END=3900;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,bx,by,{ms:520});const D=dust(F,(bx+sx)/2,(by+sy)/2,16,320);D.forEach(e=>kA(e,[{opacity:0},{opacity:0,offset:.15},{opacity:1,offset:.2},{opacity:1,offset:.6},{opacity:0,offset:.66},{opacity:0}],{duration:END}));
    const n=T.length;T.forEach((t,i)=>{const r=fxRect(t),c=fxClone(t,r),k=c.__k||1,sc=k!==1?` scale(${k.toFixed(4)})`:'',cx=r.left+r.width/2,cy=r.top+r.height/2,u=(i+1)/(n+1),
        hx=cx+(sx-cx)*u*.8,hy=cy+(sy-cy)*u*.8-Math.sin(u*Math.PI)*140,ro=kR(-18,18),tx=hx-cx,ty=hy-cy;c.style.opacity='0';F.appendChild(c);
      kA(c,[{transform:'translate(0,0)'+sc,opacity:0},{transform:'translate(0,0)'+sc,opacity:0,offset:.14},{transform:'translate(0,0)'+sc,opacity:1,filter:`drop-shadow(0 0 10px ${G})`,offset:.16},
        {transform:`translate(${tx}px,${ty}px) rotate(${ro}deg)`+sc,opacity:1,filter:`drop-shadow(0 0 10px ${G})`,offset:.3},{transform:`translate(${tx}px,${ty}px) rotate(${ro}deg)`+sc,opacity:1,filter:`drop-shadow(0 0 10px ${G})`,offset:.6+i*.025},
        {transform:`translate(${sx-cx}px,${sy-cy}px) scale(.3)`+sc,opacity:1,filter:`brightness(2) drop-shadow(0 0 10px ${G})`,offset:.66+i*.025},{transform:`translate(${sx-cx}px,${sy-cy}px) scale(.1)`+sc,opacity:0}],{duration:END,easing:'cubic-bezier(.3,.6,.4,1)'});
      kA(t,[{opacity:1},{opacity:1,offset:.15},{opacity:.25,offset:.17},{opacity:.25,offset:.62},{opacity:1}],{duration:END,fill:'none'});
      later(F,END*(.66+i*.025),()=>{ring(F,sx,sy,G,180,420,0,3);kA(pt,[{transform:'scale(1)'},{transform:'scale(1.3)',offset:.3},{transform:'scale(1)'}],{duration:300,fill:'none'})})});
    later(F,END*.58,()=>W.back(420));later(F,END*.66,()=>B.onBack&&B.onBack())})}
  /* B: las fichas robadas «se saltan»: desaparecen del tablero y aparecen en tu marcador; se ve el camino que se saltaron (ecos
     morados todos a la vez) y una jaula de luz morada se cierra un instante sobre el marcador del otro equipo */
  function stB(B){return new Promise(res=>{const F=fxLay('pa2'),T=B.tiles,pt=B.pt[1],o0=B.tm[0],[sx,sy]=ctr(pt),END=3000;later(F,END,()=>{fxDone(F);res()});
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(163,92,255,.05),rgba(30,8,60,.4) 75%)');kA(tint,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.7},{opacity:0}],{duration:END});
    later(F,300,()=>{kA(B.gm,[{transform:'none'},{transform:'translateX(6px)',offset:.25},{transform:'translateX(-5px)',offset:.5},{transform:'none',offset:.75},{transform:'none'}],{duration:240,easing:'steps(1,end)',fill:'none'});
      T.forEach((t,i)=>{const r=fxRect(t),cx=r.left+r.width/2,cy=r.top+r.height/2,P=[];for(let k=1;k<=5;k++){const u=k/6;P.push([(sx-cx)*u,(sy-cy)*u])}
        kA(t,[{opacity:1},{opacity:.2,offset:.05},{opacity:.2,offset:.8},{opacity:1}],{duration:2200,fill:'none'});
        skipGhosts(F,t,r,P,{d:i*40,step:0,life:900,op:.55});ripple(F,sx,sy,150,i*40)});
      kA(pt,[{transform:'scale(1)',filter:'none'},{transform:'scale(1.35)',filter:`drop-shadow(0 0 14px ${V}) brightness(1.4)`,offset:.3},{transform:'scale(1)',filter:'none'}],{duration:520,fill:'none'});B.onBack&&B.onBack()});
    later(F,900,()=>{const r=fxRect(o0),cg=kP(F,`left:${r.left-14}px;top:${r.top-14}px;width:${r.width+28}px;height:${r.height+28}px;border:3px solid ${VL};border-radius:12px;box-shadow:0 0 18px ${V},inset 0 0 18px ${V};background:repeating-linear-gradient(90deg,rgba(163,92,255,.0) 0 18px,rgba(220,194,255,.55) 18px 21px)`);
      kA(cg,[{transform:'scale(1.6) rotate(8deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1,offset:.25},{transform:'scale(1)',opacity:1,offset:.75},{transform:'scale(.9)',opacity:0}],{duration:1600,easing:'cubic-bezier(.3,.8,.3,1)'});
      kA(o0,[{filter:'none'},{filter:'grayscale(.8) brightness(.7)',offset:.25},{filter:'grayscale(.8) brightness(.7)',offset:.75},{filter:'none'}],{duration:1600,fill:'none'})})})}

  /* ================= MVP ================= */
  /* A: el tiempo se detiene y todo queda gris; solo tu tarjeta sigue a color y de arriba baja una columna de luz dorada con una
     corona de luz que se posa sobre ti; el tiempo regresa con rayos dorados */
  function mvA(el){return new Promise(res=>{const F=fxLay('pa2 fx-top'),[x,y,r]=ctr(el),END=3800;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,x,y,{ms:520});later(F,560,()=>{const c=fxClone(el,r);F.appendChild(c);kA(c,[{opacity:1},{opacity:1}],{duration:END})});
    const D=dust(F,x,y,22,Math.max(r.width*1.3,300));D.forEach(e=>kA(e,[{opacity:0},{opacity:0,offset:.14},{opacity:1,offset:.18},{opacity:1,offset:.7},{opacity:0,offset:.76},{opacity:0}],{duration:END}));
    const pw=r.width*.7,pl=kP(F,`left:${x-pw/2}px;top:0;width:${pw}px;height:${y}px;background:linear-gradient(90deg,rgba(255,211,106,0),rgba(255,243,196,.55) 35%,rgba(255,255,255,.85) 50%,rgba(255,243,196,.55) 65%,rgba(255,211,106,0));transform-origin:50% 0`);
    kA(pl,[{transform:'scaleY(0)',opacity:0},{transform:'scaleY(0)',opacity:0,offset:.2},{transform:'scaleY(1)',opacity:1,offset:.36},{transform:'scaleY(1)',opacity:.9,offset:.68},{transform:'scaleY(1)',opacity:0,offset:.78},{opacity:0}],{duration:END,easing:'ease-in-out'});
    const hl=kP(F,`left:${x-r.width*.36}px;top:${r.top-r.width*.12}px;width:${r.width*.72}px;height:${r.width*.2}px;border-radius:50%;border:4px solid ${GW};box-shadow:0 0 16px ${G},inset 0 0 10px ${G}`);
    kA(hl,[{transform:`translateY(${-y}px)`,opacity:0},{transform:`translateY(${-y}px)`,opacity:0,offset:.3},{transform:`translateY(${-y*.4}px)`,opacity:1,offset:.42},{transform:'translateY(0)',opacity:1,offset:.56},{transform:'translateY(0)',opacity:1,offset:.9},{opacity:0}],{duration:END,easing:'cubic-bezier(.3,.7,.3,1)'});
    later(F,END*.68,()=>{W.back(460)});
    later(F,END*.68+460,()=>{for(let i=0;i<16;i++){const a=i/16*Math.PI*2,e=kP(F,`left:${x}px;top:${y-2}px;width:${Math.max(innerWidth,innerHeight)*.6}px;height:4px;background:linear-gradient(90deg,${GW},rgba(255,211,106,0));transform-origin:0 50%;transform:rotate(${a}rad)`);
      kA(e,[{transform:`rotate(${a}rad) scaleX(0)`,opacity:1},{transform:`rotate(${a}rad) scaleX(1)`,opacity:0}],{duration:700,easing:'ease-out'})}
      kA(el,[{filter:`brightness(2) drop-shadow(0 0 20px ${G})`},{filter:`drop-shadow(0 0 14px ${G})`}],{duration:900,fill:'forwards'})})})}
  /* B: 6 copias moradas de tu tarjeta aparecen por toda la pantalla, una tras otra; luego se «saltan» hacia ti (cada una
     desaparece y tu tarjeta da un golpe de luz), y te quedas con llamitas moradas */
  function mvB(el){return new Promise(res=>{const F=fxLay('pa2 fx-top'),[x,y,r]=ctr(el),W=innerWidth,H=innerHeight,END=3200;later(F,END,()=>{fxDone(F);res()});
    const tint=kP(F,'width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(163,92,255,.05),rgba(30,8,60,.5) 75%)');kA(tint,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.8},{opacity:0}],{duration:END});
    const P=[[-W*.32,-H*.22],[W*.3,-H*.25],[-W*.36,H*.12],[W*.34,H*.16],[-W*.14,-H*.32],[W*.12,H*.3]];
    const base=fxClone(el,r),k=base.__k||1,sc=k!==1?` scale(${k.toFixed(4)})`:'';base.style.filter=`sepia(1) saturate(4) hue-rotate(225deg) brightness(1.15) drop-shadow(0 0 10px ${V})`;
    P.forEach(([dx,dy],i)=>{const g=base.cloneNode(true);g.style.opacity='0';F.appendChild(g);const tIn=200+i*120,tOut=1300+i*150;
      kA(g,[{transform:`translate(${dx}px,${dy}px) scale(.8)`+sc,opacity:0},{transform:`translate(${dx}px,${dy}px) scale(.8)`+sc,opacity:0,offset:tIn/END},{transform:`translate(${dx}px,${dy}px) scale(.8)`+sc,opacity:.85,offset:(tIn+30)/END},
        {transform:`translate(${dx}px,${dy}px) scale(.8)`+sc,opacity:.7,offset:tOut/END},{transform:`translate(${dx}px,${dy}px) scale(.8)`+sc,opacity:0,offset:(tOut+20)/END},{opacity:0}],{duration:END,easing:'linear'});
      later(F,tOut,()=>{kA(el,[{filter:`brightness(1.9) drop-shadow(0 0 16px ${V})`},{filter:`drop-shadow(0 0 8px ${V})`}],{duration:160,fill:'forwards'});ripple(F,x,y,r.width*1.2,0)})});
    later(F,1300+P.length*150+100,()=>{ripple(F,x,y,Math.max(W,H)*.9,0);const gl=kP(F,`left:${x-r.width}px;top:${y-r.width}px;width:${r.width*2}px;height:${r.width*2}px;border-radius:50%;background:radial-gradient(circle,rgba(163,92,255,0) 40%,rgba(163,92,255,.5) 60%,rgba(163,92,255,0) 72%)`);
      kA(gl,[{transform:'scale(.9)',opacity:.4},{transform:'scale(1.05)',opacity:1},{transform:'scale(.9)',opacity:.4}],{duration:500,iterations:3})})})}

  /* ===== las escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||6800)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.25);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sTi=cls=>async(st,api)=>{await api.scene(`<div class="vt-ti"><span class="j-pav vt-mid">${avSVG(api.PL.av)}</span><b class="vt-nm">${api.PL.n}</b><em class="j-ptit ${cls}" style="margin-top:14px;font-size:50px;font-style:normal;font-weight:900">«Atemporal»</em></div>`,'vs-ti');await W8(5200)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Cómo le hiciste?',0],[api.PL,'Ni lo viste venir',1],[api.PL,'Para mí no pasó ni un segundo 😎',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});
      if(me){await W8(340);f(d.querySelector('p'))}await W8(1700)}await W8(1200)};
  const sFo=(id,f)=>async(st,api)=>{await api.scene(`<div class="vt-fo"><span class="j-pav vt-big">${api.fond(id,f())}</span></div>`,'vs-fo');await W8(7400)};
  const sHz=f=>async(st,api)=>{const L=[{uid:'a',name:api.PL.n,av:api.PL.av,team:0,au:-1,hz:'',rt:2000},{uid:'b',name:api.PALS[0].n,av:api.PALS[0].av,team:1,au:-1,hz:'',rt:2300}];
    const sc=await api.scene(`<div class="vt-hz"></div>`,'vs-hz'),box=sc.querySelector('.vt-hz');for(let i=0;i<2;i++){box.innerHTML=raceHTML(L,[api.PL.av,api.PALS[0].av],['#ff2d8a','#1fd1c1']);await W8(300);raceRun(box,L,true);f(box);await W8(3400)}};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(700);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(300);await api.unzoom()}};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent='40';B.onBack=()=>api.roll(B.pt[1],40,40+85,B.tm[1]);return B};
  const sPw=run=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await run(B);await W8(700);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.1);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(300);await api.unzoom()}};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(600);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(400);await api.zoom(sc.querySelector('.vt-mvp'),1.12);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(300);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.atm2={n:'Atemporal · 2.ª ronda',e:'🕰️',c:G,c2:VL,bg:'#0d0a12',bg2:'#2a1a36',
    steps:[S('A','Aura','Mundo detenido','Una esfera invierte los colores, todo se pone gris y los destellos de oro se quedan quietos en el aire',sAura(auraA)),
      S('B','Aura','Salto','Llamitas moradas; el aro se «salta» a 3 lugares sin pasar por en medio y regresa con una onda',sAura(auraB)),
      S('A','Letras','El tiempo se detiene','Las letras llegan volando, se quedan quietas en gris a medio camino y al regresar el tiempo se clavan',sWr(wrA),.5),
      S('B','Letras','Salto','Cada letra aparece en 3 puntos de su camino (ecos morados) y cae en su lugar con una onda',sWr(wrB),.5),
      S('A','Título','Mundo detenido','Oro con brillo que lo recorre; a ratos se invierte, se queda gris y quieto, y vuelve',sTi('pa2-tiA')),
      S('B','Título','Salto','Morado; a ratos brinca de lugar dejando sus ecos',sTi('pa2-tiB')),
      S('A','Burbuja','Instante detenido','Al mandarla, la esfera la invierte, se queda gris un instante con destellos quietos y regresa el color',sBu('pa2-buA',buA)),
      S('B','Burbuja','Salto','Llega «saltando»: 3 ecos morados antes de caer en su lugar con una onda',sBu('pa2-buB',buB)),
      S('A','Fondo','Ciudad detenida','Ciudad al atardecer: pasa la esfera que invierte los colores, todo se queda gris y quieto, y vuelve',sFo('fo_atm2a',fondoA)),
      S('B','Fondo','Dimensión morada','Espacio morado con ondas, una jaula de luz que gira y estrellas que brincan',sFo('fo_atm2b',fondoB)),
      S('★','Caballo','Galope congelado (se queda)','El que te gustó, pulido: se congela, su eco dorado se adelanta y él se teletransporta',sHz(hz)),
      S('A','Entrada','El mundo se detiene','La esfera invierte, la sala se queda gris y quieta y solo tu fila entra caminando; luego vuelve el color',sEnt(entA),.5),
      S('B','Entrada','Salto en el tiempo','La sala brinca un cuadro y tu fila aparece «saltando» con ecos morados y ondas',sEnt(entB),.5),
      S('A','Robo grande (nuevo)','Tiempo detenido','Las fichas robadas se quedan colgadas en el aire camino a tu marcador; el tiempo regresa y se clavan',sPw(stA),.55),
      S('B','Robo grande (nuevo)','Salto','Las fichas se saltan a tu marcador (se ve el camino que se saltaron) y una jaula morada atrapa al otro equipo',sPw(stB),.55),
      S('A','MVP (nuevo)','Tiempo detenido','Todo gris y quieto; baja una columna de luz dorada con una corona de luz sobre ti y regresa con rayos',sMv(mvA),.55),
      S('B','MVP (nuevo)','Salto','6 copias moradas de tu tarjeta por toda la pantalla se saltan hacia ti, una tras otra',sMv(mvB),.55)],
    end:async(Sx,api)=>{const P=[['Aura',0],['Letras',2],['Título',4],['Burbuja',6],['Fondo',8],['Entrada',11],['Robo grande',13],['MVP',15]];
      await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:36px">Escoge A o B en cada pieza (o se queda la de ahora)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:30px">${P.map(([m,i])=>`<li><small>${m}</small>A · ${Sx.steps[i].n}<br>B · ${Sx.steps[i+1].n}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">★ Caballo: «Galope congelado» se queda (pulido)</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🕰️ Atemporal · 2.ª ronda';c.querySelector('span').textContent='A «El mundo se detiene» · B «Salto en el tiempo»';c.hidden=false;await W8(5500)}};
})();
