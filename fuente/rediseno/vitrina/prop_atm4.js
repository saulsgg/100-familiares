/* PROPUESTAS para el set «Atemporal» (dic 2026, 4.ª ronda). No es parte del juego: se carga encima de juego.html para grabar el
   video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py atm4 fuente/rediseno/vitrina/prop_atm4.js).
   Lo que dijo el dueño de la 3.ª ronda:
   A «Mundo detenido» (le gustó): REGLA NUEVA: mientras el tiempo está detenido no se ve pasar nada; cuando el tiempo regresa, el gris
     se contrae y lo nuevo YA ESTÁ (las letras aparecen de golpe; la entrada aparece al reanudarse). Así todos piensan que de verdad se
     detuvo el tiempo. El robo con más sentido y otro efecto; nada de MVP: otras opciones de poder. Aura y fondo sin rombos ni
     foquitos; la burbuja con el tiempo detenido ADENTRO del globo (antes se salía y se veía muy gorda); el caballo sin errores.
   B «Tiempo borrado» (no le gustó): rehecho por completo, mucho más vistoso y creativo, que de verdad se vea que se borra el tiempo
     (inspirado en el poder de borrar el tiempo de cierto villano de anime; sin nombres, frases ni personajes): una grieta rasga la
     pantalla y se abre un vacío carmesí con estrellas y burbujas donde todo se ve en negativo; lo que pasa ahí solo se ve en
     fotogramas sueltos (saltados); y el tiempo borrado se rompe en pedazos y ya pasó. En el robo y la remontada primero ves el
     futuro en un recuadro carmesí. Carmesí y morado. */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,fxLay,fxDone,fxRect,fxClone}=K;
  const G='#ffd36a',GW='#fff3c4',CR='#e3173f',CRL='#ff6b86',CRW='#ffd6de',MG='#c2185b',PU='#7a1fa2';
  const GRAY='grayscale(1) sepia(.32) hue-rotate(28deg) brightness(.8) contrast(1.2)',INV='invert(1) hue-rotate(180deg)';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}">${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const pad=(r,p,q)=>({left:r.left-p,top:r.top-(q==null?p:q),width:r.width+p*2,height:r.height+(q==null?p:q)*2});
  const px=v=>typeof v==='number'?v+'px':v;
  const ring=(F,x,y,c,s,dur,d,w)=>{const e=kP(F,`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;border:${w||2}px solid ${c};box-shadow:0 0 12px ${c};opacity:0`);
    kA(e,[{transform:'scale(.05)',opacity:0},{transform:'scale(.1)',opacity:1,offset:.08},{transform:'scale(1)',opacity:0}],{duration:dur||500,delay:d||0,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});return e};
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const tfx=(el,t)=>{const b=el.style.transform;return(b&&b!=='none'?b+' ':'')+t};
  /* el brillo que cruza algo una vez (una franja de luz recortada a su forma) */
  const glint=(F,r,rad,c,d,dur)=>{const b=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${px(rad||12)};overflow:hidden`),
      s=kP(b,`left:0;top:-20%;width:${Math.max(30,r.width*.18)}px;height:140%;background:linear-gradient(90deg,transparent,${c||'rgba(255,246,216,.85)'},transparent);transform:translateX(-120%) skewX(-20deg)`);
    kA(s,[{transform:'translateX(-120%) skewX(-20deg)'},{transform:`translateX(${r.width*1.2}px) skewX(-20deg)`}],{duration:dur||320,delay:d||0,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});return b};
  const W8=ms=>VIT.wait(ms);

  /* ========================================================================================================================
     A «MUNDO DETENIDO». stopWorld: desde (x,y) se abre una esfera que invierte los colores; detrás todo se queda gris y QUIETO (se
     pausan las animaciones de la página que no son del efecto). box = solo ese rectángulo (con sus esquinas); thin = la esfera
     delgada (para cosas chicas como la burbuja). back(ms,fin): el gris se CONTRAE hacia (x,y) y, cuando se cierra, el tiempo
     regresa (las animaciones siguen) y se llama fin(): ahí aparece lo que «pasó» mientras estaba detenido.
     ======================================================================================================================== */
  const SHELL=t=>t?'radial-gradient(circle closest-side,transparent 86%,#000 91%,#000 97%,transparent 100%)':'radial-gradient(circle closest-side,transparent 70%,#000 80%,#000 95%,transparent 100%)';
  const stopWorld=(F,x,y,o)=>{o=o||{};const W=innerWidth,H=innerHeight,b=o.box,D=o.ms||300,ox=b?b.left:0,oy=b?b.top:0,bw=b?b.width:W,bh=b?b.height:H;
    const far=Math.hypot(Math.max(x-ox,ox+bw-x),Math.max(y-oy,oy+bh-y)),S=far*(o.thin?2.2:2.7),GS=o.thin?.94:.76;
    /* ojo: una máscara en el contenedor lo vuelve «raíz del fondo» y el gris de adentro ya no ve nada; por eso solo se recorta */
    const P=b?kP(F,`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;overflow:hidden;border-radius:${px(o.rad||18)}`):F;
    const GD=`backdrop-filter:${GRAY};-webkit-backdrop-filter:${GRAY};background:rgba(40,48,18,.1)`;
    const gray=kP(P,`left:0;top:0;width:100%;height:100%;${GD};opacity:0`);
    const disc=(s,c)=>kP(P,`left:${x-ox-s/2}px;top:${y-oy-s/2}px;width:${s}px;height:${s}px;border-radius:50%;transform:scale(0);`+c);
    const SH=`backdrop-filter:${INV};-webkit-backdrop-filter:${INV};-webkit-mask-image:${SHELL(o.thin)};mask-image:${SHELL(o.thin)}`,
      RIM=o.thin?`box-shadow:0 0 0 1.5px rgba(255,243,196,.9),0 0 8px ${G}`:`box-shadow:0 0 0 2px rgba(255,243,196,.8),0 0 22px ${G}`;
    const sweep=(inw,ms,ez)=>{const gc=disc(S*GS,GD),sh=disc(S,SH),rm=disc(S,RIM),kf=inw?[{transform:'scale(1)'},{transform:'scale(0)'}]:[{transform:'scale(0)'},{transform:'scale(1)'}];
      [gc,sh,rm].forEach(e=>kA(e,kf,{duration:ms,easing:ez,fill:'forwards'}));later(F,ms+30,()=>[gc,sh,rm].forEach(e=>e.remove()))};
    sweep(0,D,'cubic-bezier(.25,.6,.45,1)');
    later(F,D,()=>{gray.style.opacity='1'});
    let paused=[];later(F,D,()=>{try{paused=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.nodeType===1&&!F.contains(t)&&a.playState==='running'&&!(o.keep||[]).some(k=>k&&(k===t||k.contains(t)))});paused.forEach(a=>a.pause())}catch(e){}});
    return{back(ms,fin){ms=ms||260;gray.style.opacity='0';sweep(1,ms,'cubic-bezier(.55,0,.75,.5)');
      later(F,ms,()=>{paused.forEach(a=>{try{a.play()}catch(e){}});if(P!==F)later(F,40,()=>P.remove());fin&&fin()})}}};
  /* «ya está»: lo que aparece al regresar el tiempo, de golpe, con un destello de oro, un brillo que lo cruza y un aro */
  const popA=(F,el,o)=>{o=o||{};const r=fxRect(el),rad=getComputedStyle(el).borderRadius||'12px',x=r.left+r.width/2,y=r.top+r.height/2;el.style.opacity='';
    kA(el,[{filter:`brightness(2.3) drop-shadow(0 0 14px ${G})`},{filter:'brightness(1) drop-shadow(0 0 0 rgba(255,211,106,0))'}],{duration:o.ms||560,easing:'ease-out',fill:'none'});
    const e=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${rad};box-shadow:0 0 0 2px ${GW},0 0 18px rgba(255,211,106,.75)`);
    kA(e,[{opacity:1,transform:'scale(1.05)'},{opacity:0,transform:'scale(1)'}],{duration:620,fill:'forwards'});
    glint(F,r,rad,null,30,380);ring(F,x,y,G,Math.max(r.width,r.height)*1.15,620,0,2)};

  /* ========================================================================================================================
     B «TIEMPO BORRADO». voidOn: una grieta de luz rasga la caja (o la pantalla) a la altura y; se abre (orillas dentadas) y
     adentro está el VACÍO: lo de atrás en negativo carmesí, una nebulosa morada y carmesí, estrellas que se alejan y burbujas que
     flotan. off() = EL CORTE: el vacío desaparece de golpe y se rompe en pedazos que salen volando, con un destello y la raya
     del corte. ghost/frames: lo que pasa en el tiempo borrado solo se ve en FOTOGRAMAS SUELTOS (cada uno de golpe, sin pasar por
     en medio, y deja una huella que se apaga).
     ======================================================================================================================== */
  /* lo de atrás en un solo tono carmesí oscuro (lo claro queda como silueta rosa); ojo: primero se oscurece y luego se tiñe, si no sale amarillo */
  const NEG='grayscale(1) brightness(.75) sepia(1) hue-rotate(-58deg) saturate(4.5) contrast(1.35) brightness(.85)';
  const NEGG=`grayscale(1) brightness(1.7) sepia(1) hue-rotate(-55deg) saturate(5) contrast(1.2) drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 9px ${CR})`;
  const voidOn=(F,o)=>{o=o||{};const b=o.box||{left:0,top:0,width:innerWidth,height:innerHeight},bw=b.width,bh=b.height,D=o.ms||220,CK=o.ck==null?130:o.ck,sm=Math.min(1,Math.sqrt(bw*bh)/700);
    const y0=(o.y==null?b.top+bh/2:o.y)-b.top,rad=o.rad==null?(o.box?'16px':'0'):px(o.rad);
    const P=kP(F,`left:${b.left}px;top:${b.top}px;width:${bw}px;height:${bh}px;overflow:hidden;border-radius:${rad}`);
    const N=Math.max(6,Math.round(bw/70)),jt=[...Array(N+1)].map(()=>kR(-1,1)),jb=[...Array(N+1)].map(()=>kR(-1,1));
    const poly=(a,c,J2)=>{const t=[],u=[];for(let i=0;i<=N;i++){const X=(i/N*bw).toFixed(1);t.push(`${X}px ${(y0-a+jt[i]*c).toFixed(1)}px`);u.unshift(`${X}px ${(y0+a+J2[i]*c).toFixed(1)}px`)}return`polygon(${t.concat(u).join(',')})`};
    const CL=[{clipPath:poly(0,4*sm+2,jt)},{clipPath:poly(bh*.16,22*sm+6,jb),offset:.35},{clipPath:poly(bh*1.3,12*sm+4,jb)}];
    const L=[],add=c=>{const e=kP(P,'left:0;top:0;width:100%;height:100%;clip-path:'+CL[0].clipPath+';'+c);L.push(e);return e};
    /* (backdrop-filter no hace caso de clip-path: esta capa se abre estirándose desde la grieta, un poco por dentro de las orillas dentadas) */
    const neg=kP(P,`left:0;top:0;width:100%;height:100%;transform-origin:50% ${y0}px;transform:scaleY(0);backdrop-filter:${NEG};-webkit-backdrop-filter:${NEG}`);
    kA(neg,[{transform:'scaleY(0)'},{transform:`scaleY(${f2(Math.max(0,bh*.16-22*sm-6)/Math.max(y0,bh-y0))})`,offset:.35},{transform:'scaleY(1.05)'}],{duration:D,delay:CK,easing:'cubic-bezier(.3,.6,.4,1)',fill:'both'});
    const neb=add(`background:radial-gradient(ellipse 55% 45% at 26% 36%,rgba(214,30,98,.5),rgba(214,30,98,0) 70%),radial-gradient(ellipse 50% 60% at 76% 66%,rgba(122,31,162,.62),rgba(122,31,162,0) 70%),radial-gradient(ellipse 70% 70% at 50% 50%,rgba(40,2,24,.18),rgba(10,0,12,.7))`);
    kA(neb,[{transform:'scale(1)'},{transform:'scale(1.12)'}],{duration:2200,delay:CK,easing:'linear',fill:'forwards'});
    const st=add('');
    const ns=Math.round(46*sm*sm+8);for(let i=0;i<ns;i++){const X=kR(0,bw),Y=kR(0,bh),s=kR(1.4,3.4)*(.6+sm*.6),e=kP(st,`left:${X}px;top:${Y}px;width:${s}px;height:${s}px;border-radius:50%;background:${i%3?'#fff':CRW};box-shadow:0 0 ${s*2}px ${i%2?CRL:'#fff'};opacity:0`);
      kA(e,[{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.25},{transform:`translate(${(X-bw/2)*.18}px,${(Y-y0)*.18}px)`,opacity:.7}],{duration:kR(1300,2000),delay:CK+kR(0,200),easing:'linear',fill:'both'})}
    const nb=Math.round(6*sm)+1;for(let i=0;i<nb;i++){const s=kR(18,64)*sm+8,X=kR(0,bw-s),Y=kR(0,bh-s),e=kP(st,`left:${X}px;top:${Y}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.6) 0 9%,rgba(255,214,222,.06) 30%,rgba(227,23,63,.16) 70%,rgba(255,107,134,.7) 95%,rgba(255,107,134,0) 100%);opacity:0`);
      kA(e,[{transform:'translate(0,0)',opacity:0},{opacity:.9,offset:.2},{transform:`translate(${kR(-10,10)*sm}px,${-kR(20,50)*sm}px)`,opacity:.8}],{duration:1800,delay:CK+kR(0,160),easing:'ease-out',fill:'both'})}
    L.forEach(e=>kA(e,CL,{duration:D,delay:CK,easing:'cubic-bezier(.3,.6,.4,1)',fill:'both'}));
    /* la grieta: se dibuja de izquierda a derecha y se apaga cuando se abre el vacío */
    const pts=[...Array(N+1)].map((_,i)=>`${(i/N*bw).toFixed(1)},${(y0+jt[i]*(4*sm+2)).toFixed(1)}`).join(' ');
    const ck=kP(P,'left:0;top:0;width:100%;height:100%',svgNS(bw,bh,`0 0 ${bw} ${bh}`,`<polyline points="${pts}" fill="none" stroke="${CR}" stroke-width="${f2(7*sm+3)}" stroke-linejoin="round" opacity=".75"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${f2(1.8*sm+1)}" stroke-linejoin="round"/>`,'display:block'));
    kA(ck,[{clipPath:'inset(0 100% 0 0)',opacity:1},{clipPath:'inset(0 0% 0 0)',opacity:1,offset:.4},{clipPath:'inset(0 0% 0 0)',opacity:1,offset:.6},{clipPath:'inset(0 0% 0 0)',opacity:0}],{duration:CK+D,easing:'linear',fill:'forwards'});
    return{P,sm,off(){L.forEach(e=>e.remove());neg.remove();ck.remove();const cx=bw/2;
      const fl=kP(P,`left:0;top:0;width:100%;height:100%;background:${CRW}`);kA(fl,[{opacity:.55},{opacity:0}],{duration:160,easing:'steps(3,end)',fill:'forwards'});
      const ln=kP(P,`left:-5%;top:${y0-2}px;width:110%;height:4px;background:linear-gradient(90deg,rgba(227,23,63,0),#fff 25%,#fff 75%,rgba(227,23,63,0));box-shadow:0 0 16px ${CR},0 0 4px #fff`);
      kA(ln,[{opacity:1,transform:'scaleY(1.5)'},{opacity:0,transform:'scaleY(.2)'}],{duration:280,fill:'forwards'});
      /* los pedazos del tiempo borrado salen volando */
      const n=Math.round(20*sm)+6;for(let i=0;i<n;i++){const s=kR(30,90)*sm+10,X=kR(0,bw),Y=kR(0,bh),a=Math.atan2(Y-y0,X-cx),go=kR(70,200)*sm+30,
          tri=`${kR(0,40)}% 0,100% ${kR(20,60)}%,${kR(20,70)}% 100%,0 ${kR(30,80)}%`,
          e=kP(P,`left:${X-s/2}px;top:${Y-s/2}px;width:${s}px;height:${s}px;background:linear-gradient(${kR(0,360)|0}deg,#2a0638,${MG} 50%,${CRL} 85%,#fff);clip-path:polygon(${tri})`);
        kA(e,[{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*go}px,${Math.sin(a)*go}px) rotate(${kR(-220,220)|0}deg) scale(.3)`,opacity:0}],{duration:kR(320,560),easing:'cubic-bezier(.15,.7,.4,1)',fill:'forwards'})}
      later(F,640,()=>P.remove())}}};
  /* fotogramas sueltos: mk(k) hace la figura de ese fotograma; sale de golpe, a los dt ms se vuelve huella y luego se quita */
  const frames=(F,n,t0,dt,mk)=>{for(let k=0;k<n;k++)later(F,t0+k*dt,()=>{const es=[].concat(mk(k));later(F,dt*.85,()=>es.forEach(e=>{e.style.opacity='.22'}));later(F,dt*2.1,()=>es.forEach(e=>e.remove()))})};
  /* copia en negativo carmesí de algo (lo que se ve en el tiempo borrado) */
  const ghost=(F,el,r,t)=>{r=r||fxRect(el);const g=fxClone(el,r);g.style.filter=NEGG;if(t)g.style.transform=tfx(g,t);F.appendChild(g);return g};
  /* el futuro: un recuadro carmesí que parpadea encima de algo, con lo que va a pasar (mod cambia la copia) */
  const vision=(F,el,mod,ms)=>{const r=fxRect(el),c=fxClone(el,r);if(mod)mod(c);c.style.filter=`grayscale(1) sepia(1) hue-rotate(-50deg) saturate(4) brightness(1.15) drop-shadow(0 0 10px ${CR})`;c.style.opacity='0';F.appendChild(c);
    const fr=kP(F,`left:${r.left-12}px;top:${r.top-12}px;width:${r.width+24}px;height:${r.height+24}px;border-radius:20px;border:2px solid ${CRL};box-shadow:0 0 16px ${CR},inset 0 0 16px rgba(227,23,63,.5);opacity:0`);
    const cn=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>kP(fr,`left:${a?'auto':'-8px'};right:${a?'-8px':'auto'};top:${b?'auto':'-8px'};bottom:${b?'-8px':'auto'};width:22px;height:22px;border:${b?0:4}px solid #fff;border-bottom-width:${b?4:0}px;border-left-width:${a?0:4}px;border-right-width:${a?4:0}px;border-color:#fff;filter:drop-shadow(0 0 4px ${CR})`));
    const FK=[{opacity:0,transform:'scale(1.06)'},{opacity:.95,transform:'scale(1.06)',offset:.08},{opacity:.45,offset:.3},{opacity:.95,offset:.42},{opacity:.6,offset:.66},{opacity:.95,offset:.8},{opacity:0,transform:'scale(1)'}];
    [c,fr].forEach(e=>kA(e,FK,{duration:ms||800,easing:'steps(1,end)',fill:'forwards'}));return c};
  /* destello de colores separados (rojo/cian) al aparecer de golpe */
  const chroma=(el,ms,big)=>{const d=big?5:3;kA(el,[{filter:`drop-shadow(${d}px 0 0 rgba(255,40,80,.95)) drop-shadow(-${d*2}px 0 0 rgba(120,220,255,.7)) drop-shadow(0 0 12px ${CR})`},{filter:'drop-shadow(0 0 0 rgba(255,40,80,0)) drop-shadow(0 0 0 rgba(120,220,255,0)) drop-shadow(0 0 0 rgba(227,23,63,0))'}],{duration:ms||420,easing:'ease-out',fill:'none'})};

  /* ================= AURA ================= */
  const lay=(back,front,mix)=>{const L=(c,st)=>svgNS(480,480,'-60 -60 320 320',c,'position:absolute;left:-90px;top:-90px;overflow:visible;'+(st||''));
    return `<div style="position:relative;width:300px;height:300px">${L(back)}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${(mix||[]).map(([m,c])=>L(c,'mix-blend-mode:'+m)).join('')}${L(front)}</div>`};
  const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
  const arcP=(r,a0,a1)=>{const P=a=>`${f2(100+Math.cos(a*Math.PI/180)*r)} ${f2(100+Math.sin(a*Math.PI/180)*r)}`;return`M${P(a0)} A${r} ${r} 0 0 1 ${P(a1)}`};
  /* A «Instante detenido» (sin rombos ni foquitos): el aro de oro y dos anillos de arcos finos que giran en sentidos contrarios;
     cada 5 s la esfera invierte, todo se queda gris y los anillos se detienen menos de un segundo; luego sigue */
  function auraA(){const T=5,KT='0;.62;.66;.84;.88;1';let o='',i='';
    for(let k=0;k<3;k++){const a=k*120;o+=`<path d="${arcP(118,a,a+78)}" fill="none" stroke="${G}" stroke-width="3.2" stroke-linecap="round"/><path d="${arcP(118,a+8,a+70)}" fill="none" stroke="${GW}" stroke-width="1" stroke-linecap="round"/>`}
    for(let k=0;k<2;k++){const a=k*180+40;i+=`<path d="${arcP(126,a,a+110)}" fill="none" stroke="${G}" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>`}
    const back=`<circle cx="100" cy="100" r="112" fill="none" stroke="${G}" stroke-opacity=".18" stroke-width="14"/><circle cx="100" cy="100" r="108" fill="none" stroke="${G}" stroke-width="2.4"/>`+
      `<g>${o}<animateTransform attributeName="transform" type="rotate" values="0 100 100;289.8 100 100;289.8 100 100;360 100 100" keyTimes="0;.66;.84;1" dur="${T}s" repeatCount="indefinite"/></g>`+
      `<g>${i}<animateTransform attributeName="transform" type="rotate" values="0 100 100;-144.9 100 100;-144.9 100 100;-180 100 100" keyTimes="0;.66;.84;1" dur="${T}s" repeatCount="indefinite"/></g>`;
    const inv=`<defs><clipPath id="a4a-c"><circle cx="100" cy="100" r="132"/></clipPath></defs><g clip-path="url(#a4a-c)"><circle cx="100" cy="100" r="0" fill="none" stroke="#fff" stroke-width="24">${AN('r','0;0;140;140;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle></g>`;
    const sat=`<circle cx="100" cy="100" r="0" fill="#888">${AN('r','0;0;132;132;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`;
    const front=`<circle cx="100" cy="100" r="0" fill="none" stroke="${GW}" stroke-width="2">${AN('r','0;0;146;146;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`;
    return lay(back,front,[['difference',inv],['saturation',sat]])}
  /* B «Vacío carmesí»: un aro carmesí con arcos; cada 4.5 s una grieta lo cruza, adentro se abre el vacío (el animalito en negativo
     carmesí, nebulosa y estrellas), y se rompe: los pedazos salen volando, la raya del corte y los arcos ya brincaron más adelante */
  function auraB(){const T=4.5,J=.5,E=.68,q=v=>f2(v);let arcs='',stars='',sh='';
    for(let k=0;k<3;k++){const a=k*120;arcs+=`<path d="${arcP(112,a,a+52)}" fill="none" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><path d="${arcP(112,a+6,a+46)}" fill="none" stroke="${CRW}" stroke-width="1.6" stroke-linecap="round"/>`}
    const back=`<circle cx="100" cy="100" r="114" fill="none" stroke="${CR}" stroke-opacity=".22" stroke-width="14"/><circle cx="100" cy="100" r="122" fill="none" stroke="${PU}" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 9"/>`+
      `<g>${arcs}<animateTransform attributeName="transform" type="rotate" values="0 100 100;150 100 100;250 100 100;360 100 100" keyTimes="0;${E};${E};1" dur="${T}s" repeatCount="indefinite"/></g>`;
    const on=(a,b)=>AN('opacity',`0;0;${a};${a};0;0`,`0;${J};${J};${E};${E};1`,T)+(b||'');
    const negW=`<circle cx="100" cy="100" r="104" fill="#fff" opacity="0">${on(1)}</circle>`,negC=`<circle cx="100" cy="100" r="104" fill="${CR}" opacity="0">${on(1)}</circle>`;
    for(let k=0;k<16;k++){const a=k*2.4,d=20+(k*37)%78,x=100+Math.cos(a)*d,y=100+Math.sin(a)*d;stars+=`<circle cx="${q(x)}" cy="${q(y)}" r="${q(.8+(k%3)*.5)}" fill="${k%3?'#fff':CRW}"/>`}
    for(let k=0;k<10;k++){const a=(k*36+(k%2)*14)*Math.PI/180,x=100+Math.cos(a)*84,y=100+Math.sin(a)*84,dx=Math.cos(a)*(46+(k%3)*14),dy=Math.sin(a)*(46+(k%3)*14),s=9+(k%3)*4;
      sh+=`<polygon points="0,${-s} ${q(s*.8)},${q(s*.5)} ${q(-s*.6)},${q(s*.7)}" fill="url(#a4b-sh)" opacity="0"><animateTransform attributeName="transform" type="translate" values="${q(x)} ${q(y)};${q(x)} ${q(y)};${q(x+dx)} ${q(y+dy)};${q(x+dx)} ${q(y+dy)}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;${120+k*20};${120+k*20}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/>${AN('opacity','0;0;1;0;0',`0;${E};${q(E+.004)};${q(E+.1)};1`,T)}</polygon>`}
    const crack='M8 112 L34 104 L50 116 L76 96 L98 108 L122 90 L146 102 L166 86 L192 94';
    const front=`<defs><radialGradient id="a4b-neb" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="${MG}" stop-opacity=".1"/><stop offset=".55" stop-color="${PU}" stop-opacity=".45"/><stop offset="1" stop-color="#14001a" stop-opacity=".8"/></radialGradient>`+
        `<linearGradient id="a4b-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${CRL}"/><stop offset="1" stop-color="${PU}"/></linearGradient><clipPath id="a4b-c"><circle cx="100" cy="100" r="104"/></clipPath></defs>`+
      `<g clip-path="url(#a4b-c)"><circle cx="100" cy="100" r="104" fill="url(#a4b-neb)" opacity="0">${on(1)}</circle><g opacity="0">${stars}${on(1)}<animateTransform attributeName="transform" type="scale" values="1;1;1.25;1.25" keyTimes="0;${J};${E};1" dur="${T}s" repeatCount="indefinite" additive="sum"/></g></g>`+
      `<path d="${crack}" fill="none" stroke="${CR}" stroke-width="7" stroke-linejoin="round" opacity="0" stroke-dasharray="210" stroke-dashoffset="210">${AN('stroke-dashoffset','210;210;0;0',`0;${q(J-.06)};${J};1`,T)}${AN('opacity','0;0;.8;.8;0;0',`0;${q(J-.06)};${q(J-.055)};${q(J+.03)};${q(J+.06)};1`,T)}</path>`+
      `<path d="${crack}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity="0" stroke-dasharray="210" stroke-dashoffset="210">${AN('stroke-dashoffset','210;210;0;0',`0;${q(J-.06)};${J};1`,T)}${AN('opacity','0;0;1;1;0;0',`0;${q(J-.06)};${q(J-.055)};${q(J+.03)};${q(J+.06)};1`,T)}</path>`+
      sh+`<path d="M22 168 L178 32" stroke="#fff" stroke-width="3" opacity="0" stroke-linecap="round">${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.04)};1`,T)}</path>`+
      `<circle cx="100" cy="100" r="112" fill="none" stroke="${CRL}" stroke-width="2" opacity="0">${AN('r','112;112;112;150;150',`0;${E};${E};${q(E+.07)};1`,T)}${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.07)};1`,T)}</circle>`;
    return lay(back,front,[['difference',negW],['color',negC]])}

  /* ================= LETRAS ================= */
  /* A: al escribir, el tiempo se detiene (la esfera invierte y todo se queda gris y quieto) y NO se ve nada; el gris se contrae y,
     cuando el tiempo regresa, las letras YA ESTÁN, de golpe, con un destello de oro. ~1.3 s */
  function wrA(box){const C=cells(box),F=fxLay('pa4'),R=fxRect(box),cx=R.left+R.width/2,cy=R.top+R.height/2;
    const T0=240,HOLD=460,BK=300,TA=T0+HOLD+BK,END=TA+640;later(F,END,()=>fxDone(F));
    const L=C.map(c=>c.querySelector('i'));L.forEach(l=>{l.style.opacity='0'});
    const W=stopWorld(F,cx,cy,{ms:T0});
    later(F,T0+HOLD,()=>W.back(BK,()=>{L.forEach(l=>{l.style.opacity='';kA(l,[{filter:`brightness(2.6) drop-shadow(0 0 10px ${G})`},{filter:'brightness(1) drop-shadow(0 0 0 rgba(255,211,106,0))'}],{duration:600,easing:'ease-out',fill:'none'})});
      glint(F,pad(R,4),16,null,20,420);ring(F,cx,cy,G,R.width*1.05,620,0,2);ring(F,cx,cy,GW,R.width*.62,480,70,1.5)}));
    return END}
  /* B: una grieta rasga la caja y se abre el vacío; las letras solo se ven en 3 fotogramas sueltos (en negativo, de golpe, cada vez
     más cerca de su lugar); el vacío se rompe en pedazos y las letras YA ESTÁN, con un destello de colores. ~1.2 s */
  function wrB(box){const C=cells(box),F=fxLay('pa4'),R=fxRect(box),L=C.map(c=>c.querySelector('i')),CKD=120,TO=CKD+200,DT=150,TC=TO+90+3*DT+40,END=TC+560;later(F,END,()=>fxDone(F));
    L.forEach(l=>{l.style.opacity='0'});
    const V=voidOn(F,{box:pad(R,46,30),rad:24,ms:200,ck:CKD});
    const off=L.map(()=>[kR(-70,70),kR(-34,34),kR(-40,40)]);
    frames(F,3,TO+90,DT,k=>{const u=1-(k+1)/3.3;return L.map((l,i)=>{const[ox,oy,ro]=off[i],g=fxClone(l,fxRect(l));g.style.color='transparent';g.style.webkitTextFillColor='transparent';g.style.webkitTextStroke=`1.8px ${CRW}`;g.style.textShadow='none';g.style.filter=`drop-shadow(0 0 6px ${CR})`;
      g.style.transform=tfx(g,`translate(${f2(ox*u)}px,${f2(oy*u)}px) rotate(${f2(ro*u)}deg)`);F.appendChild(g);return g})});
    later(F,TC,()=>{V.off();L.forEach(l=>{l.style.opacity='';chroma(l,460)})});
    return END}

  /* ================= TÍTULO ================= */
  css.textContent+=`.pa4-tiA{background:linear-gradient(100deg,${G} 0 40%,${GW} 48%,${G} 56% 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;
      filter:drop-shadow(0 0 6px rgba(255,211,106,.5));animation:pa4TiA 4.5s linear infinite}
    @keyframes pa4TiA{0%{background-position:110% 0;filter:drop-shadow(0 0 6px rgba(255,211,106,.5))}66%{background-position:20% 0;filter:drop-shadow(0 0 6px rgba(255,211,106,.5))}
      67%{background-position:20% 0;filter:invert(1) hue-rotate(180deg)}68%,82%{background-position:20% 0;filter:grayscale(1) brightness(.8)}
      83%{background-position:20% 0;filter:invert(1) hue-rotate(180deg)}86%{background-position:18% 0;filter:drop-shadow(0 0 12px ${G}) brightness(1.2)}100%{background-position:-30% 0;filter:drop-shadow(0 0 6px rgba(255,211,106,.5))}}
    .pa4-tiB{display:inline-block;background:radial-gradient(circle,#fff 0 1px,rgba(255,255,255,0) 1.6px) 0 0/23px 19px,radial-gradient(circle,${CRW} 0 1px,rgba(255,214,222,0) 1.6px) 7px 9px/31px 27px,
        repeating-linear-gradient(100deg,${PU} 0,${MG} 60px,${CR} 95px,${CRL} 120px,${MG} 150px,${PU} 200px);
      -webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-stroke:1px rgba(255,214,222,.55);
      animation:pa4TiB 4s linear infinite,pa4TiBs 4s steps(1,end) infinite}
    @keyframes pa4TiB{0%{background-position:0 0,7px 9px,0 0}100%{background-position:-46px 38px,-55px 63px,-200px 0}}
    @keyframes pa4TiBs{0%,66%{opacity:1;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}67%,70%{opacity:0;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}
      71%{opacity:1;transform:translateX(16px);filter:drop-shadow(-16px 0 0 rgba(255,107,134,.5)) drop-shadow(5px 0 0 rgba(120,220,255,.6))}75%{opacity:1;transform:translateX(16px);filter:drop-shadow(-8px 0 0 rgba(255,107,134,.25)) drop-shadow(0 0 12px ${CR})}
      78%,100%{opacity:1;transform:none;filter:drop-shadow(0 0 8px rgba(227,23,63,.75))}}`;

  /* ================= BURBUJA ================= */
  css.textContent+=`.pa4-buA p{background:linear-gradient(180deg,#3a2a12,#241808)!important;border:2px solid ${G};color:${GW}!important;box-shadow:0 0 10px rgba(255,211,106,.4)}.pa4-buA p b{color:${G}!important}
    .pa4-buB p{background:radial-gradient(circle,rgba(255,255,255,.75) 0 1px,rgba(255,255,255,0) 1.6px) 0 0/26px 21px,radial-gradient(ellipse at 82% 15%,rgba(194,24,91,.55),rgba(194,24,91,0) 60%),linear-gradient(160deg,#3a0a26,#1a0414 60%,#2a0638)!important;
      border:2px solid ${CR};color:#ffe6ea!important;box-shadow:0 0 12px rgba(227,23,63,.5),inset 0 0 14px rgba(122,31,162,.5)}.pa4-buB p b{color:${CRL}!important}`;
  /* A: al mandarla, el tiempo se detiene ADENTRO del globo (esfera delgada, recortada a su forma) y regresa con un brillo (~0.8 s) */
  function buA(p){const F=fxLay('pa4'),r=fxRect(p),rad=getComputedStyle(p).borderRadius||'16px';later(F,1100,()=>fxDone(F));
    const W=stopWorld(F,r.left+20,r.top+r.height/2,{box:r,rad,ms:230,thin:1});later(F,560,()=>W.back(230,()=>glint(F,r,rad,null,0,320)))}
  /* B: no llega: en su lugar se rasga un vacío del tamaño del globo, con su silueta en negativo; se rompe y el globo YA ESTÁ (~0.6 s) */
  function buB(p){const F=fxLay('pa4'),r=fxRect(p),rad=getComputedStyle(p).borderRadius||'16px';later(F,1100,()=>fxDone(F));p.style.opacity='0';
    const V=voidOn(F,{box:r,rad,ms:150,ck:90});
    frames(F,2,260,110,k=>{const g=ghost(F,p,r,`translateX(${k?-6:-22}px)`);g.style.opacity='.85';return g});
    later(F,500,()=>{V.off();p.style.opacity='';chroma(p,420)})}

  /* ================= FONDO (formato de FOND: [defs, relleno, adentro]; 120×120) ================= */
  /* A: la ciudad al atardecer con una parvada de pájaros que cruza aleteando; cada 6 s pasa la esfera, todo se queda gris y los
     pájaros se quedan QUIETOS en el aire (a media aleteada) menos de un segundo; luego siguen */
  const fondoA=()=>{const T=6,F0=.44,F1=.62,KT='0;.4;.44;.62;.66;1';let bl='',bd='';
    [[0,86,14,34],[14,72,12,48],[26,80,10,40],[36,64,14,56],[50,76,10,44],[60,58,16,62],[76,70,12,50],[88,78,10,42],[98,66,14,54],[112,82,8,38]].forEach(([x,y,w,h])=>{bl+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c1226"/>`;for(let k=0;k<3;k++)bl+=`<rect x="${x+2+(k%2)*5}" y="${y+5+k*8}" width="2.4" height="2.4" fill="${G}" opacity=".55"/>`});
    /* tiempo «efectivo» (se detiene entre F0 y F1) */
    const ef=u=>u<F0?u:u<F1?F0:u-(F1-F0),M=1-(F1-F0);
    const UP='M-5 0 Q-2.6 -4 0 0 Q2.6 -4 5 0',DN='M-5 -.6 Q-2.6 2.6 0 0 Q2.6 2.6 5 -.6';
    const flap=ph=>{const v=[],t=[];let k=0;const st=u=>(Math.floor(ef(u)*T/.22+ph)%2)?DN:UP;
      for(let u=0;u<F0;u+=.03){t.push(u);v.push(st(u))}t.push(F0);v.push(st(F0));t.push(F1);v.push(st(F0));for(let u=F1+.03;u<1;u+=.03){t.push(u);v.push(st(u))}t.push(1);v.push(v[0]);
      return`<animate attributeName="d" values="${v.join(';')}" keyTimes="${t.map(f2).join(';')}" dur="${T}s" calcMode="discrete" repeatCount="indefinite"/>`};
    for(let i=0;i<7;i++){const xs=-14-i*12-(i%2)*6,xe=xs+180,y=12+(i%3)*6+(i>3?7:0),s=1.15+(i%3)*.2,X=u=>xs+(xe-xs)*ef(u)/M,Y=u=>y-6*Math.sin(ef(u)/M*Math.PI*1.4);
      bd+=`<g><animateTransform attributeName="transform" type="translate" values="${[0,.2,.4,F0,F1,.8,1].map(u=>`${f2(X(u))} ${f2(Y(u))}`).join(';')}" keyTimes="0;.2;.4;${F0};${F1};.8;1" dur="${T}s" repeatCount="indefinite"/>`+
        `<path d="${UP}" transform="scale(${s})" fill="none" stroke="#2a1630" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${flap(i*.5)}</path></g>`}
    return ['<linearGradient id="fg-atm4a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".5" stop-color="#9a4a46"/><stop offset=".78" stop-color="#f0a040"/><stop offset="1" stop-color="#1c1226"/></linearGradient>','url(#fg-atm4a)',
      `<circle cx="88" cy="58" r="13" fill="#ffe3a0" opacity=".9"/>${bl}<g>${bd}</g>`+
      `<circle cx="60" cy="60" r="0" fill="#808080" style="mix-blend-mode:saturation">${AN('r','0;0;92;92;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`+
      `<circle cx="60" cy="60" r="0" fill="none" stroke="#fff" stroke-width="22" style="mix-blend-mode:difference">${AN('r','0;0;100;100;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`]};
  /* B: el vacío carmesí: nebulosa morada y carmesí que gira despacio, estrellas que se alejan del centro y burbujas que suben; cada
     5 s una grieta lo cruza y todo BRINCA hacia adelante de golpe (se borró un pedazo) */
  const fondoB=()=>{const T=5,J=.62;let st='',bb='';
    for(let i=0;i<24;i++){const a=i*2.39996,d0=4+(i*7)%18,d1=d0+74,x0=60+Math.cos(a)*d0,y0=60+Math.sin(a)*d0,x1=60+Math.cos(a)*d1,y1=60+Math.sin(a)*d1,r=.45+(i%3)*.35,c=i%4?CRW:'#fff',b=f2(-((i*1.37)%T));
      const A=(at,v)=>`<animate attributeName="${at}" values="${v}" dur="${T}s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".55 0 1 1"/>`;
      st+=`<circle r="${r}" fill="${c}">${A('cx',`${f2(x0)};${f2(x1)}`)}${A('cy',`${f2(y0)};${f2(y1)}`)}<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.85;1" dur="${T}s" begin="${b}s" repeatCount="indefinite"/></circle>`}
    for(let i=0;i<4;i++){const x=16+i*28,s=4+(i%2)*3,b=f2(-i*2.1);bb+=`<circle cx="${x}" cy="130" r="${s}" fill="url(#fg-a4bb)"><animate attributeName="cy" values="130;-10" dur="8.4s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x+6};${x-4};${x}" dur="8.4s" begin="${b}s" repeatCount="indefinite"/></circle>`}
    return ['<radialGradient id="fg-atm4b" cx=".5" cy=".5"><stop offset="0" stop-color="#4a0a30"/><stop offset=".55" stop-color="#22041c"/><stop offset="1" stop-color="#0a0108"/></radialGradient>'+
        `<radialGradient id="fg-a4bn1"><stop offset="0" stop-color="${MG}" stop-opacity=".55"/><stop offset="1" stop-color="${MG}" stop-opacity="0"/></radialGradient><radialGradient id="fg-a4bn2"><stop offset="0" stop-color="${PU}" stop-opacity=".6"/><stop offset="1" stop-color="${PU}" stop-opacity="0"/></radialGradient>`+
        `<radialGradient id="fg-a4bb" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".3" stop-color="${CRW}" stop-opacity=".05"/><stop offset=".75" stop-color="${CR}" stop-opacity=".15"/><stop offset=".95" stop-color="${CRL}" stop-opacity=".75"/><stop offset="1" stop-color="${CRL}" stop-opacity="0"/></radialGradient>`,'url(#fg-atm4b)',
      `<g><ellipse cx="38" cy="44" rx="46" ry="30" fill="url(#fg-a4bn1)"/><ellipse cx="84" cy="78" rx="44" ry="36" fill="url(#fg-a4bn2)"/><animateTransform attributeName="transform" type="rotate" values="0 60 60;360 60 60" dur="40s" repeatCount="indefinite"/></g>`+
      `<g transform="translate(60 60)"><g><animateTransform attributeName="transform" type="scale" values="1.06;1;1.22;1.06" keyTimes="0;${J};${J};1" dur="${T}s" repeatCount="indefinite"/><g transform="translate(-60 -60)">${st}${bb}</g></g></g>`+
      `<path d="M0 64 L18 58 L30 68 L50 54 L66 64 L84 50 L100 60 L120 52" fill="none" stroke="#fff" stroke-width="1.6" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;${f2(J-.05)};${J};${f2(J+.04)};1" dur="${T}s" repeatCount="indefinite"/></path>`+
      `<rect width="120" height="120" fill="${CRL}" opacity="0"><animate attributeName="opacity" values="0;0;.45;0;0" keyTimes="0;${J};${J};${f2(J+.05)};1" dur="${T}s" repeatCount="indefinite"/></rect>`]};

  /* ================= CABALLO (se queda: «Galope congelado», arreglado) ================= */
  /* la carrera de muestra va más lenta para que se aprecie; a media carrera el tiempo se detiene en su carril (esfera delgada) y
     todo se queda quieto (también el otro caballo); al regresar el tiempo ÉL YA ESTÁ más adelante y su eco dorado se queda donde
     estaba y se apaga, con una estela de oro entre los dos */
  function hz(box){const hr=box.querySelector('.hr'),lane=box.querySelector('.hr-lane'),run=lane&&lane.querySelector('.hr-run');if(!run||!hr)return;
    const all=()=>{try{return hr.getAnimations({subtree:true})}catch(e){return[]}};all().forEach(a=>{try{a.playbackRate=.42}catch(e){}});
    const F=fxLay('pa4');later(F,4000,()=>fxDone(F));
    later(F,900,()=>{const r=fxRect(run),lr=fxRect(lane),x=r.left+r.width*.5,y=r.top+r.height/2;
      const W=stopWorld(F,x,y,{box:lr,rad:10,ms:220,thin:1});let gh=null;
      later(F,230,()=>{gh=fxClone(run,r);gh.style.opacity='0'});
      later(F,220+420,()=>W.back(220,()=>{const A=run.getAnimations().concat((lane.querySelector('.hr-tr')||run).getAnimations());
        A.forEach(a=>{try{a.currentTime=Math.min(a.effect.getComputedTiming().endTime-40,(a.currentTime||0)+280)}catch(e){}});
        requestAnimationFrame(()=>{if(!F.isConnected)return;const r2=fxRect(run),x2=r2.left+r2.width*.5;
          if(gh){F.appendChild(gh);gh.style.filter=`sepia(1) saturate(3) brightness(1.35) drop-shadow(0 0 8px ${G})`;kA(gh,[{opacity:.9},{opacity:0}],{duration:560,fill:'forwards'})}
          const l=kP(F,`left:${x}px;top:${y-2}px;width:${Math.max(0,x2-x)}px;height:4px;border-radius:2px;background:linear-gradient(90deg,rgba(255,211,106,0),${GW} 70%,${G});box-shadow:0 0 10px ${G}`);
          kA(l,[{opacity:1},{opacity:0}],{duration:460,fill:'forwards'});ring(F,x2,y,G,r2.height*2.2,460,0,2)})}))})}

  /* ================= ENTRADA ================= */
  /* A: el tiempo se detiene desde su lugar (todavía vacío) y no se ve nada; el gris se contrae hacia su lugar y, cuando el tiempo
     regresa, su fila YA ESTÁ ahí, de golpe, con un destello de oro. ~1.5 s */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pa4'),[x,y]=ctr(li),T0=300,HOLD=480,BK=300,END=T0+HOLD+BK+700;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+60);
    const W=stopWorld(F,x,y,{ms:T0});later(F,T0+HOLD,()=>W.back(BK,()=>popA(F,li)))})}
  /* B: una grieta cruza la sala a la altura de su lugar y se abre el vacío; su fila solo se ve en 3 fotogramas sueltos (en negativo,
     de golpe, llegando desde la izquierda); el vacío se rompe y ya está ahí, con un destello de colores. ~1.4 s */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pa4'),[x,y,r]=ctr(li),CKD=140,TO=CKD+220,DT=170,TC=TO+90+3*DT+60,END=TC+620;later(F,END,()=>{fxDone(F);res()});setTimeout(res,END+60);
    const V=voidOn(F,{y,ms:220,ck:CKD});
    frames(F,3,TO+90,DT,k=>{const g=ghost(F,li,r,`translateX(${[-300,-130,-26][k]}px)`);g.style.opacity='.95';return g});
    later(F,TC,()=>{V.off();li.style.opacity='';chroma(li,520,1);kA(li,[{boxShadow:`0 0 0 2px ${CRL},0 0 24px ${CR}`},{boxShadow:'0 0 0 0 rgba(227,23,63,0),0 0 0 rgba(227,23,63,0)'}],{duration:620,fill:'none'})})})}

  /* ================= PODERES ================= */
  const em=t=>t.querySelector('em');
  const dimTiles=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='hidden';kA(t,[{opacity:.42,filter:'grayscale(.7)'},{opacity:.42,filter:'grayscale(.7)'}],{duration:3000,fill:'forwards'})});
  const rivalsHuh=B=>{kA(B.pt[0],[{opacity:1},{opacity:.3},{opacity:1},{opacity:.35},{opacity:1}],{duration:560,easing:'steps(1,end)',fill:'none'})};
  /* ROBO GRANDE A: el tiempo se detiene desde tu marcador y no se ve nada; el gris se contrae HACIA TU MARCADOR (te llevas el tiempo
     detenido) y, al regresar: las fichas robadas ya no tienen sus puntos (se quedan apagadas), tu marcador ya dice 125 con un «+85» de
     oro, y entre cada ficha y tu marcador queda un rastro de sus números en oro (la foto del camino que hicieron mientras nadie
     veía), que se apaga de la ficha hacia tu marcador. Los rivales parpadean: no supieron qué pasó. ~2.4 s */
  function stA(B){return new Promise(res=>{const F=fxLay('pa4'),T=B.tiles,pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt),T0=300,HOLD=560,BK=300,END=T0+HOLD+BK+1500;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,sx,sy,{ms:T0});
    later(F,T0+HOLD,()=>W.back(BK,()=>{B.onBack&&B.onBack();
      T.forEach((t,i)=>{const e=em(t),er=fxRect(e||t),ex=er.left+er.width/2,ey=er.top+er.height/2,v=e?e.textContent:'',n=8,rr=fxRect(t);
        for(let k=0;k<n;k++){const u=k/(n-1),c=kP(F,`left:${ex+(sx-ex)*u}px;top:${ey+(sy-ey)*u}px;transform:translate(-50%,-50%) scale(${f2(1-u*.25)});font:900 28px/1 Rubik,sans-serif;color:${GW};text-shadow:0 0 10px ${G},0 0 3px ${G};white-space:nowrap`,v);
          kA(c,[{opacity:.25+.7*(1-u)},{opacity:0}],{duration:260,delay:60+k*55+i*30,fill:'both'})}
        const g=kP(F,`left:${rr.left}px;top:${rr.top}px;width:${rr.width}px;height:${rr.height}px;border-radius:12px;box-shadow:0 0 0 2px ${GW},0 0 14px ${G}`);kA(g,[{opacity:1},{opacity:0}],{duration:700,fill:'forwards'})});
      dimTiles(T);rivalsHuh(B);
      const lb=kP(F,`left:${sx}px;top:${sy-58}px;transform:translate(-50%,-50%);font:900 42px/1 Rubik,sans-serif;color:${G};text-shadow:0 0 14px ${G},0 2px 0 #6a4a00;white-space:nowrap`,'+85');
      kA(lb,[{opacity:1,transform:'translate(-50%,-50%) scale(1.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.2},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-10%) scale(.85)'}],{duration:1400,fill:'forwards'});
      kA(pt,[{transform:'scale(1.32)',filter:`drop-shadow(0 0 14px ${G}) brightness(1.4)`},{transform:'scale(1)',filter:'drop-shadow(0 0 0 rgba(255,211,106,0)) brightness(1)'}],{duration:560,fill:'none'});
      const tr=fxRect(tm);glint(F,tr,18,null,0,420);ring(F,sx,sy,G,230,620,0,2)}))})}
  /* REMONTADA A «Nadie lo vio venir»: vas perdiendo 120 a 40; el tiempo se detiene desde tu equipo; al regresar ya vas ganando: tu
     marcador dice 165 (el 40 se queda un instante en gris y se cae), corona sobre tu equipo, brillo de oro, y el otro equipo se
     apaga sin saber qué pasó. ~2.6 s */
  function rmA(B){return new Promise(res=>{const F=fxLay('pa4'),pt=B.pt[1],tm=B.tm[1],[sx,sy,tr]=ctr(tm),T0=300,HOLD=560,BK=300,END=T0+HOLD+BK+1700;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,sx,sy,{ms:T0});
    later(F,T0+HOLD,()=>W.back(BK,()=>{const pr=fxRect(pt),old=fxClone(pt,pr);old.style.filter='grayscale(1) brightness(.75)';F.appendChild(old);
      kA(old,[{opacity:.95,transform:tfx(old,'translateY(0) rotate(0deg)')},{opacity:0,transform:tfx(old,'translateY(46px) rotate(-14deg)')}],{duration:700,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'});
      pt.textContent='165';kA(pt,[{transform:'scale(1.5)',filter:`drop-shadow(0 0 16px ${G}) brightness(1.5)`},{transform:'scale(1)',filter:'drop-shadow(0 0 0 rgba(255,211,106,0)) brightness(1)'}],{duration:720,easing:'cubic-bezier(.2,.7,.3,1)',fill:'none'});
      const av=tm.querySelector('.tav'),ar=fxRect(av),cw=kP(F,`left:${ar.left+ar.width/2}px;top:${ar.top+4}px;font-size:40px;line-height:1;filter:drop-shadow(0 0 10px ${G})`,'👑');
      kA(cw,[{opacity:0,transform:'translate(-50%,-100%) scale(1.7)'},{opacity:1,transform:'translate(-50%,-100%) scale(1)',offset:.15},{opacity:1,transform:'translate(-50%,-100%) scale(1)'}],{duration:1700,fill:'forwards'});
      const rim=kP(F,`left:${tr.left}px;top:${tr.top}px;width:${tr.width}px;height:${tr.height}px;border-radius:18px;box-shadow:0 0 0 3px ${G},0 0 26px ${G}`);kA(rim,[{opacity:1},{opacity:1,offset:.55},{opacity:0}],{duration:1600,fill:'forwards'});
      glint(F,tr,18,null,0,440);ring(F,sx,sy,G,tr.width*1.3,720,0,2);ring(F,sx,sy,GW,tr.width*.9,560,90,1.5);
      kA(B.tm[0],[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)'}],{duration:420,fill:'forwards'});rivalsHuh(B)}))})}
  /* TABLERO PERFECTO A «Todo en un instante»: les falta la última; el tiempo se detiene; al regresar, la última ya está destapada y
     TODO el tablero se volvió de oro, que se va apagando ficha por ficha con un brillo, y un marco de oro lo rodea. ~2.5 s */
  const PF7=[['Perro',30],['Gato',22],['Pájaro',14],['Pez',10],['Hámster',8],['Conejo',6],['Tortuga',5]];
  const GOLDF='grayscale(1) sepia(1) saturate(3.4) hue-rotate(-8deg) brightness(1.22) contrast(1.05)';
  function pfA(B){return new Promise(res=>{const F=fxLay('pa4'),all=B.all,last=all[7],bd=B.bd,[bx,by,br]=ctr(bd),[lx,ly]=ctr(last),T0=300,HOLD=520,BK=300,END=T0+HOLD+BK+1800;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,lx,ly,{ms:T0});
    later(F,T0+HOLD,()=>W.back(BK,()=>{last.className='vt-tile on';last.innerHTML='<i>8</i><b>Iguana</b><em>3</em>';
      all.forEach((t,i)=>{const r=fxRect(t),o=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:12px;backdrop-filter:${GOLDF};-webkit-backdrop-filter:${GOLDF};box-shadow:0 0 0 2px ${GW},0 0 16px rgba(255,211,106,.6)`),
          d=520+((i%4)*2+(i>3?1:0))*80;kA(o,[{opacity:1},{opacity:1,offset:d/1500},{opacity:0}],{duration:1500,fill:'forwards'});later(F,d-140,()=>glint(F,r,12,null,0,300))});
      ring(F,lx,ly,G,280,620,0,2);ring(F,bx,by,G,br.width*1.05,900,100,2);
      const fr=kP(F,`left:${br.left-10}px;top:${br.top-10}px;width:${br.width+20}px;height:${br.height+20}px;border-radius:18px;box-shadow:0 0 0 3px ${G},0 0 30px ${G}`);
      kA(fr,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.6},{opacity:0}],{duration:1800,fill:'forwards'})}))})}
  /* ROMPE RULETAS A «Nadie la vio romperse»: la ruleta gira a toda velocidad; el tiempo se detiene; al regresar ya está ROTA: sus
     8 pedazos ya van volando separados (y caen), con polvo de oro y un aro. ~2.6 s */
  const WC=['#ff2d8a','#5a1f86','#1fd1c1','#ffb627'],WLB=['×1','×2','×1','×3','×1','×2','×1','×4'];
  css.textContent+='@keyframes pa4spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}';
  const wheelHTML=()=>{const R=170,P=a=>`${f2(Math.cos(a*Math.PI/180)*R)} ${f2(Math.sin(a*Math.PI/180)*R)}`;let s='';
    for(let i=0;i<8;i++){const a0=i*45-112.5,a1=a0+45,am=a0+22.5,lx=Math.cos(am*Math.PI/180)*112,ly=Math.sin(am*Math.PI/180)*112;
      s+=`<svg class="pa4-sl" data-a="${am}" viewBox="-190 -190 380 380" style="position:absolute;left:0;top:0;width:380px;height:380px;overflow:visible"><path d="M0 0 L${P(a0)} A${R} ${R} 0 0 1 ${P(a1)} Z" fill="${WC[i%4]}" stroke="#fff5f8" stroke-width="4" stroke-linejoin="round"/>`+
        `<text x="${f2(lx)}" y="${f2(ly)}" transform="rotate(${f2(am+90)} ${f2(lx)} ${f2(ly)})" text-anchor="middle" dominant-baseline="central" font-family="Rubik,sans-serif" font-weight="900" font-size="34" fill="#fff">${WLB[i]}</text></svg>`}
    return `<div class="pa4-wh" style="position:relative;width:380px;height:380px;margin:-90px 0 -40px;transform:scale(.78)"><div class="pa4-rim" style="position:absolute;left:-16px;top:-16px;width:412px;height:412px;border-radius:50%;background:#3a1650;box-shadow:0 0 0 5px #ffb627,0 0 34px rgba(255,45,138,.55)"></div>`+
      `<div class="pa4-wr" style="position:absolute;left:0;top:0;width:380px;height:380px;animation:pa4spin .55s linear infinite">${s}</div>`+
      `<div class="pa4-hub" style="position:absolute;left:160px;top:160px;width:60px;height:60px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#ffb627 60%,#c47a00);box-shadow:0 0 0 4px #fff5f8"></div>`+
      `<div class="pa4-ptr" style="position:absolute;left:170px;top:-40px;width:40px;height:48px;background:#fff5f8;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 3px 0 rgba(0,0,0,.4))"></div></div>`};
  function brA(wh){return new Promise(res=>{const F=fxLay('pa4'),[cx,cy,wr0]=ctr(wh),T0=300,HOLD=520,BK=300,END=T0+HOLD+BK+1900;later(F,END,()=>{fxDone(F);res()});
    const W=stopWorld(F,cx,cy,{ms:T0});
    later(F,T0+HOLD,()=>W.back(BK,()=>{const wr=wh.querySelector('.pa4-wr'),m=getComputedStyle(wr).transform,mm=/matrix\(([^,]+),([^,]+)/.exec(m),ang=mm?Math.atan2(+mm[2],+mm[1]):0;
      wr.style.animation='none';wr.style.transform=`rotate(${f2(ang*180/Math.PI)}deg)`;
      [...wh.querySelectorAll('.pa4-sl')].forEach(sl=>{const a=(+sl.dataset.a)*Math.PI/180,d0=kR(40,70),d1=d0+kR(140,240),fall=kR(160,300),gx=fall*Math.sin(ang),gy=fall*Math.cos(ang),ro=kR(-160,160);
        kA(sl,[{transform:`translate(${f2(Math.cos(a)*d0)}px,${f2(Math.sin(a)*d0)}px) rotate(${f2(ro*.15)}deg)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*(d0+d1)*.55+gx*.25)}px,${f2(Math.sin(a)*(d0+d1)*.55+gy*.25)}px) rotate(${f2(ro*.6)}deg)`,opacity:1,offset:.4},
          {transform:`translate(${f2(Math.cos(a)*d1+gx)}px,${f2(Math.sin(a)*d1+gy)}px) rotate(${f2(ro)}deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'})});
      const hub=wh.querySelector('.pa4-hub'),ptr=wh.querySelector('.pa4-ptr'),rim=wh.querySelector('.pa4-rim');
      kA(hub,[{transform:'translate(0,0)'},{transform:'translate(0,220px) rotate(200deg)',opacity:0}],{duration:1300,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'});
      kA(ptr,[{transform:'translate(0,0)'},{transform:'translate(60px,260px) rotate(120deg)',opacity:0}],{duration:1400,delay:120,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'});
      kA(rim,[{filter:'brightness(1.8)',opacity:1},{filter:'brightness(1)',opacity:.35}],{duration:700,fill:'forwards'});
      for(let i=0;i<40;i++){const a=kR(0,6.28),d=kR(40,240),s=kR(3,7),e=kP(F,`left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;border-radius:50%;background:${i%3?G:GW};box-shadow:0 0 6px ${G}`);
        kA(e,[{transform:`translate(${f2(Math.cos(a)*30)}px,${f2(Math.sin(a)*30)}px)`,opacity:1},{transform:`translate(${f2(Math.cos(a)*d)}px,${f2(Math.sin(a)*d+kR(60,160))}px)`,opacity:0}],{duration:kR(800,1400),easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'})}
      ring(F,cx,cy,G,wr0.width*1.3,700,0,3);ring(F,cx,cy,GW,wr0.width*.8,520,80,2)}))})}

  /* ROBO GRANDE B: primero VES EL FUTURO (un recuadro carmesí que parpadea sobre tu equipo, ya con 125); una grieta rasga el tablero y
     se abre el vacío; ahí solo tu equipo se ve a color y los puntos de las fichas brincan hacia tu marcador en fotogramas sueltos;
     el vacío se rompe y YA PASÓ: los puntos son tuyos, las fichas apagadas. ~2.5 s */
  function stB(B){return new Promise(res=>{const F=fxLay('pa4'),T=B.tiles,pt=B.pt[1],tm=B.tm[1],[sx,sy]=ctr(pt),VS=820,CKD=130,TO=VS+CKD+210,DT=170,TC=TO+90+3*DT+60,END=TC+1000;later(F,END,()=>{fxDone(F);res()});
    vision(F,tm,c=>{const p=c.querySelector('.vt-pt');if(p)p.textContent='125'},VS);
    later(F,VS,()=>{const bdr=fxRect(B.bd),V=voidOn(F,{y:bdr.top+bdr.height*.4,ms:210,ck:CKD});
      let me=null;later(F,CKD+120,()=>{me=fxClone(tm,fxRect(tm));me.style.filter=`drop-shadow(0 0 10px ${CR})`;F.appendChild(me)});
      frames(F,3,TO-VS+90,DT,k=>{const u=[.28,.62,.9][k];return T.map(t=>{const e=em(t),er=fxRect(e),ex=er.left+er.width/2,ey=er.top+er.height/2;
        return kP(F,`left:${ex+(sx-ex)*u}px;top:${ey+(sy-ey)*u}px;transform:translate(-50%,-50%) scale(${f2(1-u*.25)});font:900 44px/1 Rubik,sans-serif;color:rgba(255,214,222,.3);-webkit-text-stroke:2px #fff;filter:drop-shadow(0 0 4px ${CRL}) drop-shadow(0 0 10px ${CR});white-space:nowrap`,e.textContent)})});
      later(F,TC-VS,()=>{V.off();if(me)me.remove();B.onBack&&B.onBack();dimTiles(T);rivalsHuh(B);chroma(pt,560,1);
        kA(pt,[{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:520,fill:'none'});ring(F,sx,sy,CRL,240,560,0,2)})})})}
  /* REMONTADA B «Ya estaba escrito»: ves el futuro (tu equipo con 165 y corona); se rasga la pantalla y en el vacío tu marcador sube
     en fotogramas sueltos (80, 125, 165); se rompe y ya vas ganando. ~2.6 s */
  function rmB(B){return new Promise(res=>{const F=fxLay('pa4'),pt=B.pt[1],tm=B.tm[1],[sx,sy,tr]=ctr(tm),VS=820,CKD=130,TO=VS+CKD+210,DT=170,TC=TO+90+3*DT+60,END=TC+1200;later(F,END,()=>{fxDone(F);res()});
    vision(F,tm,c=>{const p=c.querySelector('.vt-pt');if(p)p.textContent='165';const a=c.querySelector('.tav');if(a)a.insertAdjacentHTML('afterbegin','<b style="position:absolute;margin:-34px 0 0 8px;font-size:34px">👑</b>')},VS);
    later(F,VS,()=>{const V=voidOn(F,{y:sy,ms:210,ck:CKD});let me=null;later(F,CKD+120,()=>{me=fxClone(tm,fxRect(tm));me.style.filter=`drop-shadow(0 0 10px ${CR})`;F.appendChild(me)});
      const pr=fxRect(pt);frames(F,3,TO-VS+90,DT,k=>{const g=kP(F,`left:${pr.left+pr.width/2}px;top:${pr.top+pr.height/2+[-18,-34,-50][k]}px;transform:translate(-50%,-50%);font:900 50px/1 Rubik,sans-serif;color:transparent;-webkit-text-stroke:2px ${CRW};filter:drop-shadow(0 0 8px ${CR});white-space:nowrap`,['80','125','165'][k]);return g});
      later(F,TC-VS,()=>{V.off();if(me)me.remove();pt.textContent='165';chroma(pt,620,1);kA(pt,[{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:620,fill:'none'});
        const av=tm.querySelector('.tav'),ar=fxRect(av),cw=kP(F,`left:${ar.left+ar.width/2}px;top:${ar.top+4}px;font-size:40px;line-height:1;transform:translate(-50%,-100%)`,'👑');chroma(cw,600,1);
        kA(B.tm[0],[{opacity:1,filter:'grayscale(0)'},{opacity:.55,filter:'grayscale(.8)'}],{duration:420,fill:'forwards'});rivalsHuh(B);ring(F,sx,sy,CRL,tr.width*1.2,620,0,2)})})})}

  /* ===== las escenas en la vitrina ===== */
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||6200)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.25);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sTi=cls=>async(st,api)=>{await api.scene(`<div class="vt-ti"><span class="j-pav vt-mid">${avSVG(api.PL.av)}</span><b class="vt-nm">${api.PL.n}</b><em class="j-ptit ${cls}" style="margin-top:14px;font-size:50px;font-style:normal;font-weight:900">«Atemporal»</em></div>`,'vs-ti');await W8(5600)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Cómo le hiciste?',0],[api.PL,'Ni lo viste venir',1],[api.PL,'Para mí no pasó ni un segundo 😎',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);
      if(me){d.style.opacity='1';await W8(60);f(d.querySelector('p'))}else d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});await W8(1700)}await W8(1000)};
  const sFo=(id,f)=>async(st,api)=>{await api.scene(`<div class="vt-fo"><span class="j-pav vt-big">${api.fond(id,f())}</span></div>`,'vs-fo');await W8(7600)};
  const sHz=f=>async(st,api)=>{const L=[{uid:'a',name:api.PL.n,av:api.PL.av,team:0,au:-1,hz:'',rt:2000},{uid:'b',name:api.PALS[0].n,av:api.PALS[0].av,team:1,au:-1,hz:'',rt:2150}];
    const sc=await api.scene(`<div class="vt-hz"></div>`,'vs-hz'),box=sc.querySelector('.vt-hz');for(let i=0;i<2;i++){box.innerHTML=raceHTML(L,[api.PL.av,api.PALS[0].av],['#ff2d8a','#1fd1c1']);await W8(300);raceRun(box,L,true);f(box);await W8(4300)}};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const BRD=async(st,api,A)=>{await api.scene(api.boardHTML(A),'vs-pw');const B=api.boardEls();B.pt[0].textContent='120';B.pt[1].textContent=A?'140':'40';B.onBack=()=>{B.pt[1].textContent='125'};return B};
  const sPw=(run,A)=>async(st,api)=>{let B=await BRD(st,api,A);await W8(800);await run(B);await W8(900);
    if(st.slow&&!api.LITE()){B=await BRD(st,api,A);await W8(400);await api.zoom(B.gm,1.1);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const sBr=run=>async(st,api)=>{const go=async()=>{const sc=await api.scene(wheelHTML(),'vs-pw');return sc.querySelector('.pa4-wh')};let wh=await go();await W8(1100);await run(wh);await W8(700);
    if(st.slow&&!api.LITE()){wh=await go();await W8(700);await api.zoom(wh,1.12);await api.slowOn(st.slow);await run(wh);api.slowOff();await W8(400);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.atm4={n:'Atemporal · 4.ª ronda',e:'🕰️',c:G,c2:CRL,bg:'#0d0a12',bg2:'#2a1a26',
    steps:[S('A','Aura','Instante detenido','Sin rombos: dos anillos de arcos de oro que giran al revés; de pronto la esfera invierte, todo se queda gris y quieto, y sigue',sAura(auraA)),
      S('B','Aura','Vacío carmesí','Una grieta lo cruza, se abre el vacío (tu animalito en negativo, con estrellas) y se rompe en pedazos: los arcos ya brincaron',sAura(auraB)),
      S('A','Letras','Mundo detenido','Al escribir se detiene el tiempo y no se ve nada; el gris se contrae y, al regresar, las letras YA ESTÁN',sWr(wrA),.5),
      S('B','Letras','Tiempo borrado','Una grieta abre el vacío; las letras solo se ven en fotogramas sueltos; se rompe y ya están',sWr(wrB),.5),
      S('A','Título','Mundo detenido','(se queda) Oro con un brillo; a ratos se invierte, se queda gris y quieto, y sigue',sTi('pa4-tiA')),
      S('B','Título','Vacío carmesí','Letras con el vacío adentro (nebulosa y estrellas que corren); a ratos se borran y brincan',sTi('pa4-tiB')),
      S('A','Burbuja','Mundo detenido','Al mandarla, el tiempo se detiene ADENTRO del globo (sin salirse) y regresa con un brillo',sBu('pa4-buA',buA)),
      S('B','Burbuja','Tiempo borrado','No llega: se rasga un vacío con su silueta en negativo, se rompe y ya está',sBu('pa4-buB',buB)),
      S('A','Fondo','Ciudad detenida','Sin rombos: una parvada cruza el atardecer; pasa la esfera y los pájaros se quedan quietos en el aire',sFo('fo_atm4a',fondoA)),
      S('B','Fondo','Vacío carmesí','Nebulosa, estrellas que se alejan y burbujas; de pronto una grieta y todo brinca hacia adelante',sFo('fo_atm4b',fondoB)),
      S('★','Caballo','Galope congelado (arreglado)','Todo se congela; al regresar el tiempo él ya está más adelante y su eco dorado se queda atrás',sHz(hz)),
      S('A','Entrada','Mundo detenido','El tiempo se detiene con tu lugar vacío; el gris se contrae y, al regresar, ya estás ahí',sEnt(entA),.5),
      S('B','Entrada','Tiempo borrado','Una grieta abre el vacío; tu fila llega en fotogramas sueltos; se rompe y ya estás',sEnt(entB),.5),
      S('A','Robo grande','Mundo detenido','Al regresar el tiempo los puntos ya son tuyos: rastro de oro del camino que hicieron y «+85»',sPw(stA),.5),
      S('B','Robo grande','Tiempo borrado','Primero ves el futuro; se abre el vacío, los puntos brincan en fotogramas sueltos; se rompe y ya son tuyos',sPw(stB),.5),
      S('A','Remontada (nuevo)','Nadie lo vio venir','Vas perdiendo; el tiempo se detiene y al regresar ya vas ganando, con corona',sPw(rmA),.5),
      S('B','Remontada (nuevo)','Ya estaba escrito','Ves el futuro (ganando, con corona); tu marcador sube en el vacío en fotogramas sueltos; se rompe y ya ganas',sPw(rmB),.5),
      S('A','Tablero perfecto (nuevo)','Todo en un instante','El tiempo se detiene; al regresar, la última ya está destapada y todo el tablero es de oro',sPw(pfA,PF7),.5),
      S('A','Rompe ruletas (nuevo)','Nadie la vio romperse','La ruleta gira a toda velocidad; el tiempo se detiene y al regresar ya está rota en pedazos',sBr(brA),.5)],
    end:async(Sx,api)=>{const P=[['Aura',0,1],['Letras',2,3],['Título',4,5],['Burbuja',6,7],['Fondo',8,9],['Entrada',11,12],['Robo grande',13,14],['Remontada',15,16],['Tablero perfecto',17,-1],['Rompe ruletas',18,-1]];
      await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Escoge A o B en cada pieza (los poderes nuevos: los que quieras)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(5,1fr);text-align:left;margin-top:26px">${P.map(([m,i,j])=>`<li><small>${m}</small>A · ${Sx.steps[i].n}${j>=0?`<br>B · ${Sx.steps[j].n}`:''}</li>`).join('')}</ul>
      <p style="margin-top:18px;font:600 20px var(--disp,inherit);color:#fff">★ Caballo: «Galope congelado» se queda (arreglado) · Sin MVP</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🕰️ Atemporal · 4.ª ronda';c.querySelector('span').textContent='A «Mundo detenido» · B «Tiempo borrado» (rehecho)';c.hidden=false;await W8(6000)}};
})();
