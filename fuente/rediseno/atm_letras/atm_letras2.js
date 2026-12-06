/* DEMO 2 (dic 2026, sin publicar): dos entradas nuevas para las letras «Atemporal». El rebobinado es EL MISMO de
   siempre (wrAtmIn en logros.js: cada letra regresa volteada con sus ecos, de la última a la primera, se voltea y se
   clava); lo nuevo es lo que pasa ANTES:
   A «El reloj que estalla»: donde va la palabra aparece un reloj de bolsillo de oro; sus manecillas se adelantan cada vez
     más rápido, tiembla y ESTALLA: salen volando las letras, pedazos de cristal y engranes. El tiempo se detiene (todo se
     queda quieto en gris, onda dorada) y todo se rebobina: los pedazos regresan, el reloj se rearma con las manecillas
     hacia atrás mientras las letras regresan a su lugar, y al final el reloj se deshace en un destello.
   B «La grieta del tiempo»: una línea de luz cruza la palabra y se abre en una grieta con una carátula que gira adentro;
     de ella salen disparadas las letras. El tiempo se detiene (gris, la grieta quieta, onda) y todo se rebobina: la
     carátula gira al revés, las letras regresan y la grieta se cierra con un destello.
   Para ponerla en el juego (con el visto bueno): WRIN.creador={f:(b,snd)=>wrAtmFx(b,snd,'A')} en logros.js. */
function wrAtmFx(box,snd,V){
  let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  const R=(a,b)=>a+Math.random()*(b-a),fx=v=>+(+v).toFixed(3),RD=Math.PI/180,st=Math.min(70,n>1?1500/(n-1):70),d=950;
  const TI=V==='B'?620:760,BD=340,FZ=460,TF=TI+BD+FZ,LAND=TF+Math.round((n-1)*st)+d;
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  const fs=parseFloat(getComputedStyle(cs[0]).fontSize)||16,bR=box.getBoundingClientRect(),cx=bR.left+bR.width/2,cy=bR.top+bR.height/2;
  const GR=(g,b)=>`grayscale(${g}) brightness(${b})`,tf=(x,y,r,s,sc)=>`translate(${fx(x)}em,${fx(y)}em) rotate(${fx(r)}deg) scaleX(${s}) scale(${sc})`;
  const A=(el,kf,o)=>{try{return el.animate(kf,o)}catch(e){return null}};
  /* ===== capa de efectos (detrás de las letras) ===== */
  const ov=document.createElement('span');ov.className='atx';ov.style.cssText='position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:0';
  box.insertBefore(ov,box.firstChild);
  const mk=(html,css)=>{const e=document.createElement('span');e.style.cssText='position:absolute;left:0;top:0;display:block;'+css;e.innerHTML=html||'';ov.appendChild(e);return e};
  const TEND=LAND+n*45+420;setTimeout(()=>ov.remove(),TEND+200);
  /* onda dorada al detenerse el tiempo */
  const ring=(t,c,w)=>{const e=mk('',`width:1em;height:1em;margin:-.5em 0 0 -.5em;border-radius:50%;border:${w}em solid ${c};opacity:0`);
    A(e,[{transform:'scale(.2)',opacity:0},{transform:'scale(.2)',opacity:1,offset:.001},{transform:'scale(5.5)',opacity:0}],{duration:700,delay:t,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'})};
  ring(TI+BD,'#ffd27a',.07);ring(TI+BD+110,'rgba(230,230,240,.85)',.04);
  const flash=(t,sz,c)=>{const e=mk('',`width:${sz}em;height:${sz}em;margin:-${sz/2}em 0 0 -${sz/2}em;border-radius:50%;background:radial-gradient(circle,#fff 0,${c} 30%,rgba(255,210,120,0) 70%);opacity:0`);
    A(e,[{transform:'scale(.2)',opacity:0},{transform:'scale(.4)',opacity:1,offset:.15},{transform:'scale(1.6)',opacity:0}],{duration:380,delay:t,easing:'ease-out',fill:'both'})};
  if(V==='B'){
    /* ===== B: la grieta ===== */
    const W=fx(bR.width/fs+.9);
    const rf=mk(`<span style="position:absolute;top:0;left:0;right:0;bottom:0;border-radius:50%;background:radial-gradient(ellipse at center,#d9fbff 0,#5fd9ec 16%,#1d8fb0 34%,#3a1a66 68%,rgba(30,8,45,0) 100%);box-shadow:0 0 .25em #ffd27a,0 0 .7em rgba(67,214,239,.85),inset 0 0 .25em #ffe9b0"></span>
      <span class="sw" style="position:absolute;left:50%;top:50%;width:1.25em;height:1.25em;margin:-.625em 0 0 -.625em;border-radius:50%;background:repeating-conic-gradient(#ffe08a 0 4deg,rgba(255,214,120,0) 4deg 30deg);-webkit-mask-image:radial-gradient(circle,rgba(0,0,0,0) 52%,#000 58%,#000 66%,rgba(0,0,0,0) 71%);mask-image:radial-gradient(circle,rgba(0,0,0,0) 52%,#000 58%,#000 66%,rgba(0,0,0,0) 71%)"></span>
      <span class="sw2" style="position:absolute;left:50%;top:50%;width:.8em;height:.8em;margin:-.4em 0 0 -.4em;border-radius:50%;background:repeating-conic-gradient(rgba(255,255,255,.75) 0 1.5deg,rgba(255,255,255,0) 1.5deg 15deg);-webkit-mask-image:radial-gradient(circle,rgba(0,0,0,0) 55%,#000 62%,rgba(0,0,0,0) 70%);mask-image:radial-gradient(circle,rgba(0,0,0,0) 55%,#000 62%,rgba(0,0,0,0) 70%)"></span>`,
      `width:${W}em;height:1.35em;margin:-.675em 0 0 -${W/2}em;opacity:0`);
    const t1=260,t2=TI-60;
    /* se dibuja la línea, se abre, se queda; al detenerse se pone gris; al rebobinar regresa el color; se cierra al aterrizar */
    const cl=LAND-260;
    A(rf,[{transform:'scaleX(0) scaleY(.05)',opacity:1,filter:GR(0,2.2)},{transform:'scaleX(1) scaleY(.05)',opacity:1,filter:GR(0,2.2),offset:t1/TEND,easing:'cubic-bezier(.3,1.5,.5,1)'},
      {transform:'scaleX(1) scaleY(1)',opacity:1,filter:GR(0,1.1),offset:t2/TEND},{transform:'scaleX(1.06) scaleY(1.12)',opacity:1,filter:GR(0,2),offset:(TI+80)/TEND},
      {transform:'scaleX(1) scaleY(1)',opacity:1,filter:GR(0,1.1),offset:(TI+BD)/TEND},{transform:'scaleX(1) scaleY(1)',opacity:1,filter:GR(1,.75),offset:(TI+BD+80)/TEND},
      {transform:'scaleX(1) scaleY(1)',opacity:1,filter:GR(1,.75),offset:TF/TEND},{transform:'scaleX(1) scaleY(1)',opacity:1,filter:GR(0,1.6),offset:(TF+160)/TEND},
      {transform:'scaleX(1) scaleY(1)',opacity:1,filter:GR(0,1.1),offset:cl/TEND,easing:'cubic-bezier(.6,0,.8,.4)'},{transform:'scaleX(1) scaleY(.05)',opacity:1,filter:GR(0,2.4),offset:(cl+200)/TEND},
      {transform:'scaleX(0) scaleY(.05)',opacity:0,filter:GR(0,3),offset:Math.min(1,(cl+380)/TEND)},{transform:'scaleX(0) scaleY(.05)',opacity:0,filter:GR(0,1)}],{duration:TEND,fill:'both'});
    /* la carátula gira hacia adelante, se congela y luego gira al revés */
    const sw=rf.querySelector('.sw'),sw2=rf.querySelector('.sw2');
    const spin=(e,a1,a2)=>{A(e,[{transform:'rotate(0deg)'},{transform:`rotate(${a1}deg)`,offset:(TI+BD)/TEND,easing:'linear'},{transform:`rotate(${a1}deg)`,offset:TF/TEND,easing:'cubic-bezier(.5,0,.6,1)'},{transform:`rotate(${a2}deg)`}],{duration:TEND,fill:'both',easing:'linear'})};
    spin(sw,540,-360);spin(sw2,-900,540);
    flash(TI,1.6,'#bff8ff');flash(LAND-60,2.2,'#ffd27a');
  }else{
    /* ===== A: el reloj de bolsillo ===== */
    let tk='';for(let k=0;k<12;k++){const a=k*30*RD,r1=k%3?31:28,x1=50+Math.sin(a)*r1,y1=58-Math.cos(a)*r1,x2=50+Math.sin(a)*35,y2=58-Math.cos(a)*35;tk+=`<line x1="${fx(x1)}" y1="${fx(y1)}" x2="${fx(x2)}" y2="${fx(y2)}" stroke="#ffd27a" stroke-width="${k%3?1.6:3}" stroke-linecap="round"/>`}
    const svg=`<svg viewBox="0 0 100 106" width="100%" height="100%" style="overflow:visible">
      <defs><radialGradient id="atxg" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".55" stop-color="#f2b53a"/><stop offset="1" stop-color="#a8680c"/></radialGradient>
      <radialGradient id="atxf" cx=".45" cy=".4" r=".75"><stop offset="0" stop-color="#3a2456"/><stop offset="1" stop-color="#140a22"/></radialGradient></defs>
      <circle cx="50" cy="8" r="6.5" fill="none" stroke="url(#atxg)" stroke-width="3.2"/><rect x="45" y="11" width="10" height="7" rx="2" fill="url(#atxg)" stroke="#7a4a08" stroke-width="1.2"/>
      <circle cx="50" cy="58" r="44" fill="url(#atxg)" stroke="#7a4a08" stroke-width="2.4"/><circle cx="50" cy="58" r="39" fill="none" stroke="#7a4a08" stroke-width="1" stroke-dasharray="1.6 1.4" opacity=".7"/>
      <circle cx="50" cy="58" r="37" fill="url(#atxf)" stroke="#7a4a08" stroke-width="1.6"/>${tk}
      <g class="hh"><line x1="50" y1="58" x2="50" y2="38" stroke="#ffd27a" stroke-width="4.2" stroke-linecap="round"/></g>
      <g class="mh"><line x1="50" y1="62" x2="50" y2="27" stroke="#fff1c4" stroke-width="2.4" stroke-linecap="round"/></g>
      <circle cx="50" cy="58" r="3.6" fill="#ffd27a" stroke="#7a4a08" stroke-width="1.2"/>
      <path d="M24 44a30 30 0 0 1 22-17" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/></svg>`;
    const CW=1.75,ck=mk(svg,`width:${CW}em;height:${fx(CW*1.06)}em;margin:-${fx(CW*.58)}em 0 0 -${CW/2}em;opacity:0`);
    const glow=mk('',`width:3em;height:3em;margin:-1.5em 0 0 -1.5em;border-radius:50%;background:radial-gradient(circle,rgba(255,214,120,.75) 0,rgba(255,180,60,.25) 40%,rgba(255,180,60,0) 70%);opacity:0`);
    ov.insertBefore(glow,ov.firstChild);
    const hh=ck.querySelector('.hh'),mh=ck.querySelector('.mh');[hh,mh].forEach(g=>{g.style.transformBox='view-box';g.style.transformOrigin='50px 58px'});
    const RB=LAND-TF-420,re=TF+780;/* re = cuando el reloj se rearma */
    /* el reloj: aparece, tiembla, estalla; reaparece al rebobinar y se deshace al final */
    const jit=[];for(let k=0;k<8;k++)jit.push({transform:`translate(${fx(R(-.05,.05))}em,${fx(R(-.04,.04))}em) rotate(${fx(R(-6,6))}deg) scale(1)`,opacity:1,filter:GR(0,1+k*.12),offset:(TI-280+k*35)/TEND});
    A(ck,[{transform:'translate(0,0) rotate(-40deg) scale(0)',opacity:0,filter:GR(0,1)},{transform:'translate(0,0) rotate(8deg) scale(1.15)',opacity:1,filter:GR(0,1.4),offset:170/TEND},
      {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1,filter:GR(0,1),offset:280/TEND},{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1,filter:GR(0,1),offset:(TI-300)/TEND},
      ...jit,{transform:'translate(0,0) rotate(0deg) scale(1.08)',opacity:1,filter:GR(0,2.2),offset:(TI-10)/TEND},{transform:'translate(0,0) rotate(0deg) scale(1.45)',opacity:0,filter:GR(0,3),offset:(TI+110)/TEND},
      {transform:'translate(0,0) rotate(0deg) scale(.7)',opacity:0,filter:GR(0,1.6),offset:(re-60)/TEND},{transform:'translate(0,0) rotate(0deg) scale(1.05)',opacity:.95,filter:GR(0,1.8),offset:(re+120)/TEND},
      {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:.85,filter:GR(0,1),offset:(re+260)/TEND},{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:.75,filter:GR(0,1),offset:(LAND-140)/TEND},
      {transform:'translate(0,0) rotate(0deg) scale(1.25)',opacity:0,filter:GR(0,2.6),offset:Math.min(1,(LAND+120)/TEND)},{transform:'translate(0,0) rotate(0deg) scale(1.25)',opacity:0,filter:GR(0,1)}],{duration:TEND,fill:'both'});
    A(glow,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)',offset:300/TEND},{opacity:.7,transform:'scale(.9)',offset:(TI-300)/TEND},{opacity:1,transform:'scale(1.25)',offset:TI/TEND},
      {opacity:0,transform:'scale(1.6)',offset:(TI+200)/TEND},{opacity:0,transform:'scale(.6)',offset:(re-60)/TEND},{opacity:.8,transform:'scale(1)',offset:(re+200)/TEND},{opacity:0,transform:'scale(1.5)'}],{duration:TEND,fill:'both'});
    /* manecillas: se adelantan cada vez más rápido; ya rearmado el reloj, giran hacia atrás */
    A(mh,[{transform:'rotate(0deg)'},{transform:'rotate(60deg)',offset:300/TEND},{transform:'rotate(1500deg)',offset:TI/TEND,easing:'linear'},{transform:'rotate(1500deg)',offset:re/TEND},{transform:'rotate(-60deg)'}],{duration:TEND,fill:'both',easing:'cubic-bezier(.6,0,1,.6)'});
    A(hh,[{transform:'rotate(0deg)'},{transform:'rotate(10deg)',offset:300/TEND},{transform:'rotate(150deg)',offset:TI/TEND,easing:'linear'},{transform:'rotate(150deg)',offset:re/TEND},{transform:'rotate(-20deg)'}],{duration:TEND,fill:'both',easing:'cubic-bezier(.6,0,1,.6)'});
    flash(TI,2.4,'#ffe9a8');flash(LAND-60,2.2,'#ffd27a');
    /* pedazos de cristal y engranes: salen con el estallido, se quedan quietos en gris y regresan al rebobinar */
    const gear=c=>{let p='';for(let k=0;k<8;k++){const a=k*45*RD,b=a+22.5*RD;p+=`${k?'L':'M'}${fx(10+Math.cos(a-.2)*9.5)} ${fx(10+Math.sin(a-.2)*9.5)}L${fx(10+Math.cos(a+.2)*9.5)} ${fx(10+Math.sin(a+.2)*9.5)}L${fx(10+Math.cos(b-.25)*7)} ${fx(10+Math.sin(b-.25)*7)}L${fx(10+Math.cos(b+.25)*7)} ${fx(10+Math.sin(b+.25)*7)}`}
      return `<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="${p}Z" fill="${c}" stroke="#7a4a08" stroke-width="1"/><circle cx="10" cy="10" r="2.6" fill="#140a22" stroke="#7a4a08" stroke-width=".8"/></svg>`};
    const shard=(c,s)=>{const pts=[[R(0,6),R(0,8)],[R(14,20),R(0,6)],[R(8,20),R(14,20)],[R(0,6),R(12,20)]].slice(0,Math.random()<.5?3:4).map(p=>p.map(fx).join(' ')).join(' ');
      return `<svg viewBox="0 0 20 20" width="100%" height="100%"><polygon points="${pts}" fill="${c}" stroke="${s}" stroke-width="1.1" stroke-linejoin="round"/></svg>`};
    const PCS=[];for(let k=0;k<11;k++)PCS.push([shard(k%3?'rgba(200,250,255,.75)':'#f2b53a',k%3?'#fff':'#7a4a08'),R(.2,.34)]);for(let k=0;k<5;k++)PCS.push([gear(k%2?'#ffd27a':'#e0a030'),R(.3,.44)]);
    PCS.forEach(([h,s],k)=>{const e=mk(h,`width:${fx(s)}em;height:${fx(s)}em;margin:-${fx(s/2)}em 0 0 -${fx(s/2)}em;opacity:0`),a=k/PCS.length*Math.PI*2+R(-.25,.25),ds=R(1.5,3.2),px=Math.cos(a)*ds*1.35,py=Math.sin(a)*ds*.9,rr=R(240,720)*(Math.random()<.5?-1:1),T2=re+40;
      const p=(x,y,r,sc)=>`translate(${fx(x)}em,${fx(y)}em) rotate(${fx(r)}deg) scale(${sc})`;
      A(e,[{transform:p(0,0,0,.3),opacity:0,filter:GR(0,1.4)},{transform:p(0,0,0,.3),opacity:0,filter:GR(0,1.4),offset:TI/T2,easing:'cubic-bezier(.12,.75,.3,1)'},
        {transform:p(px,py,rr,1),opacity:1,filter:GR(0,1.3),offset:(TI+BD)/T2},{transform:p(px,py,rr,1),opacity:1,filter:GR(1,.75),offset:(TI+BD+80)/T2},
        {transform:p(px,py,rr,1),opacity:1,filter:GR(1,.75),offset:TF/T2,easing:'cubic-bezier(.55,0,.8,.4)'},{transform:p(px*1.06,py*1.06,rr*1.04,1),opacity:1,filter:GR(0,1.9),offset:(TF+90)/T2,easing:'cubic-bezier(.5,0,.75,0)'},
        {transform:p(0,0,0,.4),opacity:0,filter:GR(0,2.2)}],{duration:T2,fill:'both'})});
  }
  /* ===== las letras: salen disparadas del centro, se detienen en gris y rebobinan (igual que siempre) ===== */
  let end=0;
  cs.forEach((el,i)=>{const r=el.getBoundingClientRect(),dx=(cx-(r.left+r.width/2))/fs,dy=(cy-(r.top+r.height/2))/fs;
    const dl=TF+Math.round((n-1-i)*st),T=dl+d,a=R(0,Math.PI*2),dist=R(2.4,3.8),ox=Math.cos(a)*dist,oy=Math.sin(a)*dist*.75,cv=R(.35,.6)*(Math.random()<.5?-1:1),r0=R(140,260)*(Math.random()<.5?-1:1);
    const echo=(x,y,r,s,o)=>{if(o<=0)return '0 0 5px rgba(143,246,255,.9),0 0 14px rgba(67,214,239,.55)';const t=-r*RD,lx=(x*Math.cos(t)-y*Math.sin(t))*s,ly=x*Math.sin(t)+y*Math.cos(t),k=.32;
      return `${fx(lx*k)}em ${fx(ly*k)}em 0 rgba(143,246,255,${o}),${fx(lx*k*2)}em ${fx(ly*k*2)}em 0 rgba(143,246,255,${fx(o/2)}),0 0 5px rgba(143,246,255,.9)`};
    const at=t=>t/T,bx=(dx-ox)*.55,by=(dy-oy)*.55;
    const kf=[{offset:0,opacity:0,transform:tf(dx,dy,0,1,.2),textShadow:echo(0,0,0,1,0),filter:GR(0,3)},
      {offset:at(TI),opacity:0,transform:tf(dx,dy,0,1,.2),textShadow:echo(0,0,0,1,0),filter:GR(0,3),easing:'cubic-bezier(.12,.75,.3,1)'},
      /* sale disparada y se voltea en el aire */
      {offset:at(TI+BD),opacity:1,transform:tf(ox,oy,r0,-1,1.25),textShadow:echo(bx,by,r0,-1,.55),filter:GR(0,1.9)},
      /* el tiempo se detiene: gris y quieta */
      {offset:at(TI+BD+80),opacity:1,transform:tf(ox,oy,r0,-1,1.25),textShadow:echo(bx*.5,by*.5,r0,-1,.3),filter:GR(1,.78)},
      {offset:at(dl),opacity:1,transform:tf(ox,oy,r0,-1,1.25),textShadow:echo(bx*.5,by*.5,r0,-1,.3),filter:GR(1,.78),easing:'ease-out'},
      /* rebobina (el de siempre) */
      {offset:at(dl+d*.1),opacity:1,transform:tf(ox*1.05,oy*1.05,r0*1.04,-1,1.22),textShadow:echo(ox,oy,r0,-1,.5),filter:GR(0,2.1),easing:'cubic-bezier(.55,0,.85,.45)'},
      {offset:at(dl+d*.38),opacity:1,transform:tf(ox*.5-oy*cv,oy*.5+ox*cv,r0*.45,-1,1.12),textShadow:echo(ox*.5-oy*cv,oy*.5+ox*cv,r0*.45,-1,.45),filter:GR(0,1.6),easing:'cubic-bezier(.4,0,.6,1)'},
      {offset:at(dl+d*.68),opacity:1,transform:tf(ox*.1,oy*.1,r0*.08,-1,1.06),textShadow:echo(ox*.1,oy*.1,r0*.08,-1,.25),filter:GR(0,1.4),easing:'ease-out'},
      {offset:at(dl+d*.82),opacity:1,transform:tf(0,0,0,1,1.18),textShadow:echo(0,0,0,1,0),filter:GR(0,2.3)},
      {offset:1,opacity:1,transform:tf(0,0,0,1,1),textShadow:echo(0,0,0,1,0),filter:GR(0,1)}];
    el.style.position='relative';el.style.zIndex='1';
    A(el,kf,{duration:T,fill:'backwards'});if(snd)setTimeout(snd,dl+d*.82);end=Math.max(end,T)});
  cs.forEach((el,i)=>A(el,[{filter:'brightness(1)'},{filter:'brightness(2.4)',textShadow:'0 0 8px #fff,0 0 22px rgba(143,246,255,1)',offset:.35},{filter:'brightness(1)'}],{duration:340,delay:end+60+i*45}));
  return end+60+n*45+340}
