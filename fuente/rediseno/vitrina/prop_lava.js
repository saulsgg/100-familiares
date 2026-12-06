/* PROPUESTAS para mejorar el set «Kaiju volcán» (Lava) (dic 2026). No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py lava_p fuente/rediseno/vitrina/prop_lava.js).
   2 ideas (A y B) por pieza: aura, letras, burbuja, entrada y sus 3 poderes (robo grande, MVP y ganar sin que les roben).
   Versión «demo» (que se entienda la idea); la que escoja se afina y se pone en el juego con los ids de siempre. El icono del
   kaiju no se toca (es su dibujo aprobado). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,kFx,kNow,kQuake,kEmbers,kBoom,kRing,fxLay,fxDone,fxRect,fxClone}=K;
  const Y='#ffd23f',O='#ff6b1a',RD='#e8553e',DR='#8a2416',CK='#2a1210',WH='#fff3c4';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st,pa)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}"${pa?' preserveAspectRatio="none"':''}>${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const tint=(F,END,a)=>{const v=kP(F,`width:100%;height:100%;background:radial-gradient(circle at 50% 60%,rgba(255,120,30,.05),rgba(70,14,0,${a||.4}) 78%)`);F.insertBefore(v,F.firstChild);kA(v,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:END})};
  const spark=(E,x,y,n,sp,up)=>{for(let i=0;i<n;i++){const a=up?kR(-Math.PI*.95,-Math.PI*.05):kR(0,6.28),v=kR(.3,1)*(sp||420);E.p({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:900,dr:1.4,life:kR(350,700),s:kR(2.5,5),a:1,fo:.6,spr:'spark',tr:.02,col:'#ffb040'})}};
  const smoke=(E,x,y,n,w)=>{for(let i=0;i<n;i++){const r=kR(30,60);E.p({x:x+kR(-1,1)*(w||30),y,vx:kR(-20,20),vy:kR(-90,-40),life:kR(1500,2400),s:r,s1:r*2,a:.5,fi:.15,spr:'smoke',op:'source-over',rt:kR(0,6)})}};
  const bz=(p0,p1,p2,u)=>[(1-u)*(1-u)*p0[0]+2*(1-u)*u*p1[0]+u*u*p2[0],(1-u)*(1-u)*p0[1]+2*(1-u)*u*p1[1]+u*u*p2[1]];
  /* grieta en zigzag (para el canvas): puntos de (x0,y0) a (x1,y1) */
  const zig=(x0,y0,x1,y1,n,amp)=>{const P=[[x0,y0]],dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;for(let i=1;i<n;i++){const u=i/n,o=kR(-1,1)*amp;P.push([x0+dx*u-dy/l*o,y0+dy*u+dx/l*o])}P.push([x1,y1]);return P};
  const drawP=(x,P,u,w,col,a)=>{const m=Math.max(1,Math.floor((P.length-1)*u));x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<=m;i++)x.lineTo(P[i][0],P[i][1]);x.lineWidth=w;x.strokeStyle=col;x.globalAlpha=a;x.lineCap='round';x.lineJoin='round';x.stroke()};

  css.textContent=`
  .pl-wr .l2-c{position:relative;background:linear-gradient(180deg,#3a1610 50%,#2a0f0a 50%)!important;color:#ffc46a;overflow:visible}
  .pl-wr .l2-c i{display:block;font-style:normal;text-shadow:0 0 6px ${O},0 2px 0 #3a1408}
  .pl-pool{position:absolute;left:-30px;right:-30px;bottom:-34px;height:16px;border-radius:50%;background:radial-gradient(closest-side,${WH},${Y} 30%,${O} 60%,rgba(232,85,62,0));filter:blur(.5px);pointer-events:none}
  .vt-msg .pl-buA p{position:relative;overflow:visible;background:linear-gradient(160deg,#3a201a,#1c0d0b);color:#ffe7d1;box-shadow:inset 0 0 0 2px #5a2a1a,0 4px 0 #120706}
  .vt-msg .pl-buA p b{color:#ffb070}
  .pl-buA svg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}
  .pl-buA svg path{fill:none;stroke:${O};stroke-width:2.2;stroke-linecap:round;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 3px ${O});animation:plCr 2.2s ease-in-out infinite}
  .pl-buA svg path:nth-child(2n){animation-delay:-1.1s}
  @keyframes plCr{0%,100%{opacity:.35}50%{opacity:1}}
  .pl-em{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:${Y};box-shadow:0 0 8px ${O};pointer-events:none}
  .vt-msg .pl-buB p{position:relative;overflow:visible;border:3px solid transparent;background:linear-gradient(#2a1210,#2a1210) padding-box,linear-gradient(90deg,${RD},${O},${Y},${O},${RD},${O},${Y}) 0 0/300% 100% border-box;color:#ffe7d1;box-shadow:0 0 16px rgba(255,107,26,.55);animation:plLv 2.4s linear infinite}
  @keyframes plLv{to{background-position:0 0,-150% 0}}
  .vt-msg .pl-buB p b{color:${Y}}
  .pl-dr{position:absolute;top:100%;width:8px;margin:-2px 0 0 -4px;height:0;border-radius:0 0 7px 7px;background:linear-gradient(${O},${Y});box-shadow:0 0 6px ${O};animation:plDr 2.6s ease-in infinite;pointer-events:none}
  @keyframes plDr{0%{height:0;transform:none;opacity:1}55%{height:14px;transform:none;opacity:1}63%{height:14px;transform:translateY(2px);opacity:1}100%{height:8px;transform:translateY(46px);opacity:0}}
  .pl-crown{position:absolute;pointer-events:none;filter:drop-shadow(0 0 10px ${O}) drop-shadow(0 0 22px rgba(255,107,26,.6))}
  .pl-wall{position:absolute;border-radius:22px;border:12px solid ${O};pointer-events:none}
  .pl-chip{position:absolute;transform:translate(-50%,-50%);padding:8px 18px;border-radius:12px;background:linear-gradient(#3a1610,#1c0907);border:2px solid ${O};color:${WH};font:900 22px/1 Rubik,sans-serif;letter-spacing:.06em;white-space:nowrap;box-shadow:0 0 18px ${O};text-shadow:0 0 8px ${O}}
  `;

  /* ================= AURA ================= */
  /* A «Volcán despierto»: un anillo de roca con grietas de magma que laten; a ratos se abre una grieta y escupe gotas de lava */
  function auraA(){let lava='',rock='',drops='',vents='';const N=12;
    for(let i=0;i<N;i++){const a0=(i/N)*360+3,a1=((i+1)/N)*360-3,r=120,p=a=>[100+Math.cos(a*Math.PI/180)*r,100+Math.sin(a*Math.PI/180)*r],[x0,y0]=p(a0),[x1,y1]=p(a1);
      rock+=`<path d="M${f2(x0)} ${f2(y0)} A${r} ${r} 0 0 1 ${f2(x1)} ${f2(y1)}" stroke="#3a1a14" stroke-width="${20+(i%3)*3}" fill="none" stroke-linecap="butt"/>
        <path d="M${f2(x0)} ${f2(y0)} A${r} ${r} 0 0 1 ${f2(x1)} ${f2(y1)}" stroke="#5a2a1e" stroke-width="5" fill="none" transform="translate(${f2(-Math.cos((a0+15)*Math.PI/180)*5)} ${f2(-Math.sin((a0+15)*Math.PI/180)*5)})" opacity=".6"/>`}
    lava=`<circle cx="100" cy="100" r="120" fill="none" stroke="${O}" stroke-width="30"><animate attributeName="stroke" values="${DR};${O};${Y};${O};${DR}" dur="2.4s" repeatCount="indefinite"/></circle>
      <circle cx="100" cy="100" r="120" fill="none" stroke="${O}" stroke-width="44" opacity=".25" style="filter:blur(6px)"><animate attributeName="opacity" values=".1;.45;.1" dur="2.4s" repeatCount="indefinite"/></circle>`;
    /* 3 grietas que erupcionan por turnos */
    [[-120,0],[-60,1.4],[-160,2.8]].forEach(([deg,b])=>{const a=deg*Math.PI/180,px=100+Math.cos(a)*120,py=100+Math.sin(a)*120,ox=Math.cos(a),oy=Math.sin(a);
      vents+=`<circle cx="${f2(px)}" cy="${f2(py)}" r="10" fill="${WH}" opacity="0" style="filter:blur(2px)"><animate attributeName="opacity" values="0;0;1;.6;0;0" keyTimes="0;.55;.6;.72;.85;1" dur="4.2s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="r" values="6;6;16;10;6;6" keyTimes="0;.55;.6;.72;.85;1" dur="4.2s" begin="${b}s" repeatCount="indefinite"/></circle>`;
      for(let k=0;k<7;k++){const sx=px+ox*kR(10,50)+kR(-30,30),hy=py-kR(40,95),ey=py+kR(30,70),ex=sx+ox*kR(15,40);
        drops+=`<circle cx="${f2(px)}" cy="${f2(py)}" r="${f2(kR(2.5,5.5))}" fill="${k%3?O:Y}" opacity="0" style="filter:drop-shadow(0 0 3px ${O})">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.58;.6;.9;1" dur="4.2s" begin="${b}s" repeatCount="indefinite"/>
          <animate attributeName="cx" values="${f2(px)};${f2(px)};${f2(ex)}" keyTimes="0;.6;1" dur="4.2s" begin="${b}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="${f2(py)};${f2(py)};${f2(hy)};${f2(ey)}" keyTimes="0;.6;.76;1" calcMode="spline" keySplines="0 0 1 1;.2 .7 .4 1;.6 0 .9 .5" dur="4.2s" begin="${b}s" repeatCount="indefinite"/></circle>`}});
    const back=lava+rock+vents;
    /* enfrente: las grietas de abajo (para que el animalito quede «dentro» del volcán) y las gotas */
    let fr='';for(let i=0;i<5;i++){const a=(30+i*30)*Math.PI/180,px=100+Math.cos(a)*120,py=100+Math.sin(a)*120;fr+=`<path d="M${f2(px-8)} ${f2(py-6)} l6 5 l-3 6 l7 4" stroke="${Y}" stroke-width="2.4" fill="none" style="filter:drop-shadow(0 0 3px ${O})"><animate attributeName="opacity" values=".3;1;.3" dur="2.4s" begin="${i*.3}s" repeatCount="indefinite"/></path>`}
    return lay(back,fr+drops)}
  /* B «Corona de llamas»: 16 lenguas de fuego que bailan alrededor, brasas que suben y un aro de calor */
  function auraB(){let fl='',fr='',em='';const N=16;
    const tongue=(deg,len,d,front)=>`<g transform="translate(100 100) rotate(${deg})"><g transform="translate(0 -${front?106:112})"><path d="M0 4 C-${f2(len*.26)} -${f2(len*.2)} -${f2(len*.18)} -${f2(len*.62)} 0 -${len} C${f2(len*.18)} -${f2(len*.62)} ${f2(len*.26)} -${f2(len*.2)} 0 4Z" fill="url(#plfl)">
      <animateTransform attributeName="transform" type="scale" values="1 .75;1.1 1.18;.9 .9;1.05 1.12;1 .75" dur="${f2(.8+d*.3)}s" begin="-${f2(d)}s" repeatCount="indefinite"/></path></g></g>`;
    for(let i=0;i<N;i++)fl+=tongue(i/N*360,i%2?38:54,(i*.37)%1);
    for(let i=0;i<5;i++)fr+=tongue(130+i*25,i%2?26:34,(i*.53)%1,1);
    for(let i=0;i<14;i++){const x=kR(-10,210),y0=kR(120,220),b=kR(0,3);em+=`<circle cx="${f2(x)}" cy="${f2(y0)}" r="${f2(kR(1.5,3.2))}" fill="${i%3?Y:O}" opacity="0"><animate attributeName="cy" values="${f2(y0)};${f2(y0-190)}" dur="${f2(kR(2,3.2))}s" begin="-${f2(b)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${f2(kR(2,3.2))}s" begin="-${f2(b)}s" repeatCount="indefinite"/></circle>`}
    const defs=`<defs><linearGradient id="plfl" x1="0" y1="4" x2="0" y2="-54" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${WH}"/><stop offset=".3" stop-color="${Y}"/><stop offset=".65" stop-color="${O}"/><stop offset="1" stop-color="${RD}" stop-opacity="0"/></linearGradient>
      <radialGradient id="plheat"><stop offset=".55" stop-color="${O}" stop-opacity="0"/><stop offset=".8" stop-color="${O}" stop-opacity=".45"/><stop offset="1" stop-color="${RD}" stop-opacity="0"/></radialGradient></defs>`;
    const back=`${defs}<circle cx="100" cy="100" r="135" fill="url(#plheat)"><animate attributeName="r" values="130;140;130" dur="1.6s" repeatCount="indefinite"/></circle>${fl}${em}`;
    const front=`${defs}<circle cx="100" cy="100" r="104" fill="none" stroke="${Y}" stroke-width="2.5" style="filter:drop-shadow(0 0 5px ${O})"/>${fr}`;
    return lay(back,front)}
  const lay=(back,front)=>`<div style="position:relative;width:300px;height:300px">${svgNS(480,480,'-60 -60 320 320',back,'position:absolute;left:-90px;top:-90px;overflow:visible')}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${svgNS(480,480,'-60 -60 320 320',front,'position:absolute;left:-90px;top:-90px;overflow:visible')}</div>`;

  /* ================= LETRAS ================= */
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const HOT='0 0 10px #fff,0 0 22px #ffd23f,0 0 36px #ff6b1a',COOL=`0 0 6px ${O},0 2px 0 #3a1408`;
  /* A «Forja»: cada letra cae al rojo blanco, la martillan (se aplasta, suelta chispas) y se enfría a naranja */
  function wrA(box){const C=cells(box),END=C.length*120+1300,F=fxLay('pw-lava'),E=kFx(F);setTimeout(()=>fxDone(F),END+400);
    C.forEach((c,i)=>{const L=c.querySelector('i'),d=i*120;
      kA(L,[{transform:'translateY(-80px) scale(.8)',opacity:0,color:WH,textShadow:HOT},{transform:'translateY(0) scale(1.35,.65)',opacity:1,color:WH,textShadow:HOT,offset:.3},{transform:'scale(.9,1.12)',offset:.45},{transform:'none',color:WH,textShadow:HOT,offset:.55},{transform:'none',color:'#ffc46a',textShadow:COOL}],
        {duration:1000,delay:d,easing:'ease-out',fill:'both'});
      kA(c,[{filter:'brightness(1)'},{filter:'brightness(2.6)',offset:.3},{filter:'brightness(1)'}],{duration:800,delay:d,fill:'none'});
      later(F,d+300,()=>{const r=fxRect(c);spark(E,r.left+r.width/2,r.top+r.height*.85,16,520,1);E.flash(r.left+r.width/2,r.top+r.height/2,.25,300)})});
    return END}
  /* B «Erupción»: un charco de lava abajo; cada letra sale disparada como bomba de lava, hace un arco y cae en su lugar
     salpicando */
  function wrB(box){const C=cells(box),END=180+C.length*110+1300,F=fxLay('pw-lava'),E=kFx(F);setTimeout(()=>fxDone(F),END+400);box.style.position='relative';
    const pool=document.createElement('i');pool.className='pl-pool';box.appendChild(pool);kA(pool,[{opacity:0,transform:'scaleX(.2)'},{opacity:1,transform:'scaleX(1)',offset:.12},{opacity:1,offset:.8},{opacity:0,transform:'scaleX(.6)'}],{duration:END,fill:'forwards'});
    setTimeout(()=>pool.remove(),END+100);
    C.forEach((c,i)=>{const L=c.querySelector('i'),d=180+i*110,dx=kR(-70,70),rot=kR(-260,260);
      kA(L,[{transform:`translate(${f2(dx)}px,150px) rotate(${f2(rot)}deg) scale(.45)`,opacity:0,color:WH,textShadow:HOT,easing:'cubic-bezier(.2,.7,.4,1)'},{transform:`translate(${f2(dx*.35)}px,-80px) rotate(${f2(rot*.25)}deg) scale(1.1)`,opacity:1,color:WH,textShadow:HOT,offset:.55,easing:'cubic-bezier(.6,0,.9,.5)'},
        {transform:'translate(0,0) scale(1.2,.78)',color:WH,textShadow:HOT,offset:.82},{transform:'none',color:'#ffd27a',textShadow:COOL}],{duration:850,delay:d,fill:'both'});
      /* estela de fuego mientras vuela */
      const t0=kNow();E.d((x,t)=>{const a=t-t0-d;if(a<0)return true;if(a>700)return false;const r=L.getBoundingClientRect();E.p({x:r.left+r.width/2+kR(-4,4),y:r.top+r.height/2+kR(-4,4),vx:kR(-20,20),vy:kR(10,60),life:kR(250,450),s:kR(5,9),s1:1,a:.9,spr:'glow'});return true});
      later(F,d+700,()=>{const r=fxRect(c),cx=r.left+r.width/2,by=r.top+r.height*.9;for(let k=0;k<8;k++){const s=k<4?-1:1;E.p({x:cx,y:by,vx:s*kR(60,200),vy:kR(-160,-40),g:900,life:kR(400,700),s:kR(2.5,4.5),a:1,spr:'glow',tr:.02,col:O})}
        E.p({x:cx+kR(-6,6),y:by,vx:0,vy:20,g:500,life:900,s:4,a:1,fi:.3,spr:'glow'})})});
    return END}

  /* ================= BURBUJA ================= */
  /* A «Basalto»: roca volcánica oscura con grietas de magma que laten; al mandar el mensaje se encienden y suelta brasas */
  function buA(p){let d='';const z=()=>{let x=kR(5,95),y=kR(0,40),s=`M${f2(x)} ${f2(y)}`;for(let k=0;k<4;k++){x+=kR(-9,9);y+=kR(-8,8);s+=` L${f2(x)} ${f2(Math.max(-2,Math.min(42,y)))}`}return s};
    for(let i=0;i<5;i++)d+=`<path d="${z()}"/>`;
    const sv=document.createElement('div');sv.innerHTML=svgNS(100,40,'0 0 100 40',d,'',1);const s=sv.firstChild;p.appendChild(s);
    kA(s,[{filter:'brightness(3)'},{filter:'brightness(1)'}],{duration:900,fill:'none'});
    kA(p,[{transform:'scale(.85)',filter:'brightness(2) sepia(1) saturate(3) hue-rotate(-20deg)'},{transform:'scale(1.04)',offset:.4},{transform:'none',filter:'none'}],{duration:700,fill:'none'});
    for(let i=0;i<9;i++){const e=document.createElement('i');e.className='pl-em';e.style.left=kR(8,92)+'%';e.style.top=kR(10,60)+'%';p.appendChild(e);
      kA(e,[{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.15},{opacity:0,transform:`translate(${f2(kR(-20,20))}px,${f2(-kR(40,90))}px)`}],{duration:kR(900,1500),delay:kR(0,400),fill:'both'})}}
  /* B «Lava que gotea»: el borde es lava que corre y de abajo cuelgan gotas que caen; al mandarlo llega derretido */
  function buB(p){[18,47,78].forEach((x,i)=>{const e=document.createElement('i');e.className='pl-dr';e.style.left=x+'%';e.style.animationDelay=(-i*.8)+'s';p.appendChild(e)});
    kA(p,[{transform:'scale(1.15,.35)',transformOrigin:'50% 100%',filter:'brightness(2.4)',opacity:0},{transform:'scale(.95,1.12)',opacity:1,offset:.45},{transform:'none',filter:'none'}],{duration:650,fill:'none'})}

  /* ================= ENTRADA ================= */
  /* A «Erupción»: la sala tiembla 3 veces, el piso donde va la fila se agrieta, sale un géiser de lava y de él aparece la fila,
     al rojo, que se enfría */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pw-lava'),E=kFx(F),r=fxRect(li),R=fxRect(room),cx=r.left+r.width/2,cy=r.top+r.height/2,END=3700;setTimeout(()=>{fxDone(F);res()},END);
    li.style.opacity='0';tint(F,END,.35);
    [0,420,840].forEach((d,i)=>later(F,d,()=>{kQuake([room],4+i*3,260);E.flash(cx,cy,.25+i*.12,320)}));
    /* grietas que salen del lugar de la fila */
    const CR=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2+kR(-.2,.2),l=kR(.5,.9)*Math.max(r.width*.55,140);CR.push(zig(cx,cy,cx+Math.cos(a)*l,cy+Math.sin(a)*l*.45,6,10))}
    const t0=kNow();E.d((x,t)=>{const u=(t-t0)/1300;if(u>3.4)return false;const g=Math.min(1,u),fa=u<2.6?1:Math.max(0,1-(u-2.6)/.8);x.globalCompositeOperation='lighter';
      CR.forEach(P=>{drawP(x,P,g,9,O,.35*fa);drawP(x,P,g,3.5,Y,.95*fa)});return true});
    /* el géiser */
    later(F,1250,()=>{const W0=Math.min(140,r.width*.3),top=R.top-40,t1=kNow();E.flash(cx,cy,1,700);kQuake([room],12,600);
      E.d((x,t)=>{const u=(t-t1)/1300;if(u>=1)return false;const h=(cy-top)*Math.min(1,u*3.5),w=W0*(u<.7?1:(1-u)/.3)*(1+.12*Math.sin(t*.03)),g=x.createLinearGradient(cx-w/2,0,cx+w/2,0);
        g.addColorStop(0,'rgba(232,85,62,0)');g.addColorStop(.25,O);g.addColorStop(.5,WH);g.addColorStop(.75,O);g.addColorStop(1,'rgba(232,85,62,0)');x.globalCompositeOperation='lighter';x.globalAlpha=.95;x.fillStyle=g;x.fillRect(cx-w/2,cy-h,w,h);return true});
      for(let k=0;k<60;k++){const a=kR(-Math.PI*.8,-Math.PI*.2),v=kR(400,1100);E.p({x:cx+kR(-20,20),y:cy,vx:Math.cos(a)*v*.6,vy:Math.sin(a)*v,g:1400,dr:.2,life:kR(800,1400),s:kR(4,9),a:1,spr:'glow',tr:.02,col:O})}
      smoke(E,cx,cy,8,r.width*.3)});
    /* aparece la fila al rojo y se enfría */
    later(F,2000,()=>{li.style.opacity='';kA(li,[{opacity:0,transform:'scale(.7,.2)',filter:'brightness(3) sepia(1) saturate(6) hue-rotate(-20deg)'},{opacity:1,transform:'scale(1.06,1.1)',filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-20deg)',offset:.3},{transform:'none',filter:'brightness(1.4) sepia(.6) saturate(3) hue-rotate(-20deg)',offset:.55},{transform:'none',filter:'none'}],{duration:1500,fill:'none'});
      kEmbers(E,26,0,1200)})})}
  /* B «Meteoro»: una bola de fuego cruza la pantalla desde arriba, se estrella en su lugar (explosión, cráter y temblor) y,
     cuando se va el humo, ahí está la fila con el borde al rojo */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pw-lava'),E=kFx(F),r=fxRect(li),cx=r.left+r.width/2,cy=r.top+r.height/2,END=3300;setTimeout(()=>{fxDone(F);res()},END);
    li.style.opacity='0';const x0=innerWidth+80,y0=-120,t0=kNow(),FL=900;
    E.d((x,t)=>{const u=(t-t0)/FL;if(u>=1)return false;const e=u*u,px=x0+(cx-x0)*e,py=y0+(cy-y0)*e;
      for(let k=0;k<4;k++)E.p({x:px+kR(-10,10),y:py+kR(-10,10),vx:kR(-60,60),vy:kR(-60,60),life:kR(300,600),s:kR(14,26),s1:2,a:.9,spr:'glow'});
      E.p({x:px,y:py,vx:kR(-20,20),vy:kR(-40,0),life:kR(900,1400),s:kR(20,34),s1:60,a:.35,spr:'smoke',op:'source-over',fi:.1});
      x.globalCompositeOperation='lighter';x.globalAlpha=1;const s=46,im=K.kSpr('glow');x.drawImage(im,px-s,py-s,s*2,s*2);x.drawImage(im,px-s*.5,py-s*.5,s,s);return true});
    later(F,FL,()=>{kBoom(E,cx,cy,34,'-');kRing(E,cx,cy,60,2);kQuake([room],14,700);smoke(E,cx,cy,10,r.width*.35);
      /* cráter: un aro al rojo que se enfría */
      const t1=kNow();E.d((x,t)=>{const u=(t-t1)/1500;if(u>=1)return false;x.globalCompositeOperation='lighter';x.globalAlpha=1-u;x.strokeStyle=u<.4?Y:O;x.lineWidth=6*(1-u)+1;x.beginPath();x.ellipse(cx,cy,r.width*.55,r.height*.9,0,0,7);x.stroke();return true})});
    later(F,FL+650,()=>{li.style.opacity='';kA(li,[{opacity:0,filter:'brightness(2.5)'},{opacity:1,filter:'brightness(1.6) drop-shadow(0 0 14px #ff6b1a)',offset:.3},{opacity:1,filter:'drop-shadow(0 0 8px #ff6b1a)',offset:.7},{opacity:1,filter:'none'}],{duration:1500,fill:'none'});kEmbers(E,24,0,1300)})})}

  /* ================= ROBO GRANDE ================= */
  /* A «Río de lava»: se abre un río de lava del tablero a tu marcador; cada ficha robada se calienta, se derrite al río y
     viaja como bola de lava hasta tu marcador, que salpica; luego el río se enfría */
  function stA(B){return new Promise(res=>{const F=fxLay('pw-lava'),E=kFx(F),END=4800,[sx,sy]=ctr(B.tm[1]),[bx,by,br]=ctr(B.bd);setTimeout(()=>{fxDone(F);res()},END);tint(F,END,.3);
    const p0=[bx,br.bottom-10],p2=[sx,sy+20],p1=[(p0[0]+p2[0])/2,Math.max(p0[1],p2[1])+120],t0=kNow();let cool=0;
    E.d((x,t)=>{const u=Math.min(1,(t-t0)/650);if(t-t0>END-300)return false;const cu=cool?Math.min(1,(t-cool)/700):0,fa=cool?1-Math.max(0,(t-cool-700)/500):1;if(fa<=0)return false;
      const P=[];for(let k=0;k<=40;k++)P.push(bz(p0,p1,p2,u*k/40));
      x.globalCompositeOperation='source-over';drawP(x,P,1,30,cu>.5?'#1a0a08':'#3a1408',.9*fa);
      x.globalCompositeOperation='lighter';drawP(x,P,1,18,O,(1-cu)*.9*fa);x.setLineDash([22,16]);x.lineDashOffset=-t*.18;drawP(x,P,1,6,Y,(1-cu)*fa);x.setLineDash([]);
      if(cu>0)drawP(x,P,1,2.5,O,.6*fa*(1-cu*.5));return true});
    const n=B.tiles.length;B.tiles.forEach((el,i)=>{const [cx,cy,r]=ctr(el),d0=400+i*380;
      kA(el,[{filter:'none'},{filter:'sepia(1) saturate(6) hue-rotate(-25deg) brightness(1.7)',offset:.35},{filter:'sepia(1) saturate(6) hue-rotate(-25deg) brightness(1.7)',offset:.7},{filter:'none'}],{duration:1400,delay:d0-300,fill:'none'});
      later(F,d0+150,()=>{const c=fxClone(el,r);F.appendChild(c);const k0=c.__k||1;c.style.transformOrigin='50% 100%';c.style.filter='sepia(1) saturate(6) hue-rotate(-25deg) brightness(1.8)';
        kA(c,[{transform:`scale(${k0})`,opacity:1},{transform:`translate(${f2(p0[0]-cx)}px,${f2(p0[1]-cy)}px) scale(${f2(k0*.9)},${f2(k0*.1)})`,opacity:.2}],{duration:420,easing:'ease-in',fill:'forwards'});
        later(F,400,()=>{const tb=kNow();E.d((x,t)=>{const u=(t-tb)/900;if(u>=1){spark(E,sx,sy,18,480);E.flash(sx,sy,.45,400);kQuake([B.tm[1]],6,240);return false}
          const [px,py]=bz(p0,p1,p2,u*u*(3-2*u)),s=20,im=K.kSpr('glow');x.globalCompositeOperation='lighter';x.globalAlpha=1;x.drawImage(im,px-s,py-s,s*2,s*2);
          E.p({x:px,y:py,vx:kR(-30,30),vy:kR(-30,30),life:350,s:9,s1:1,a:.8,spr:'glow'});return true})})})});
    const tEnd=400+(n-1)*380+150+400+900;later(F,tEnd,()=>{VIT.roll(B.pt[1],40,125,B.tm[1],600);cool=kNow()})})}
  /* B «Bombas de lava»: cada ficha robada se agrieta, se vuelve una bola de lava y sale disparada en arco hasta tu marcador,
     donde explota */
  function stB(B){return new Promise(res=>{const F=fxLay('pw-lava'),E=kFx(F),END=4600,[sx,sy]=ctr(B.tm[1]);setTimeout(()=>{fxDone(F);res()},END);tint(F,END,.3);
    const n=B.tiles.length;B.tiles.forEach((el,i)=>{const [cx,cy,r]=ctr(el),d0=250+i*420;const K2=[];for(let k=0;k<=12;k++)K2.push({transform:`translate(${k%12?f2(kR(-3,3)):0}px,${k%12?f2(kR(-2,2)):0}px)`,filter:`sepia(1) saturate(6) hue-rotate(-25deg) brightness(${f2(1+k/10)})`});
      kA(el,K2.concat([{transform:'none',filter:'brightness(.55) sepia(.6)'}]),{duration:600,delay:d0,fill:'none'});
      later(F,d0+520,()=>{const c=fxClone(el,r);F.appendChild(c);const k0=c.__k||1;c.style.transformOrigin='50% 50%';kA(c,[{transform:`scale(${k0})`,filter:'brightness(2)',opacity:1},{transform:`scale(${f2(k0*.25)})`,filter:'brightness(4)',borderRadius:'50%',opacity:0}],{duration:260,fill:'forwards'});
        spark(E,cx,cy,12,380);const tb=kNow(),FL=820,apex=Math.min(cy,sy)-kR(180,260);
        E.d((x,t)=>{const u=(t-tb)/FL;if(u>=1){kBoom(E,sx,sy,22,'-');kQuake([B.gm],8,320);return false}
          const px=cx+(sx-cx)*u,py=(1-u)*(1-u)*cy+2*(1-u)*u*apex+u*u*sy,s=24,im=K.kSpr('glow');x.globalCompositeOperation='lighter';x.globalAlpha=1;x.drawImage(im,px-s,py-s,s*2,s*2);x.drawImage(im,px-s*.4,py-s*.4,s*.8,s*.8);
          E.p({x:px,y:py,vx:kR(-30,30),vy:kR(-10,40),life:kR(300,500),s:kR(10,16),s1:2,a:.85,spr:'glow'});E.p({x:px,y:py,vx:kR(-15,15),vy:kR(-30,0),life:kR(700,1000),s:12,s1:34,a:.35,spr:'smoke',op:'source-over',fi:.1});return true})})});
    later(F,250+(n-1)*420+520+820+60,()=>VIT.roll(B.pt[1],40,125,B.tm[1],600))})}

  /* ================= MVP ================= */
  /* A «Erupción»: la tarjeta del MVP tiembla, el piso se agrieta y detrás de ella revienta un volcán: columna de lava, bombas
     que vuelan, humo, luz naranja y ceniza al rojo que cae; la tarjeta se queda brillando */
  function mvA(el){return new Promise(res=>{const F=fxLay('pw-lava fx-top'),E=kFx(F),[cx,cy,r]=ctr(el),END=4400,sc=el.closest('.vt-sc')||el;setTimeout(()=>{fxDone(F);res()},END);tint(F,END,.35);
    kQuake([el],4,1000,0,1);const by=r.bottom-8,CR=[];for(let i=0;i<6;i++){const s=i<3?-1:1;CR.push(zig(cx+s*20,by,cx+s*kR(180,320),by+kR(-30,40),7,10))}
    const t0=kNow();E.d((x,t)=>{const u=(t-t0)/900;if(t-t0>END-200)return false;x.globalCompositeOperation='lighter';CR.forEach(P=>{drawP(x,P,Math.min(1,u),10,O,.35);drawP(x,P,Math.min(1,u),3.5,Y,.95)});return true});
    later(F,950,()=>{const t1=kNow(),top=r.top+r.height*.2;E.flash(cx,top,1.1,900);kQuake([sc],14,800,1);
      E.d((x,t)=>{const u=(t-t1)/1400;if(u>=1)return false;const w=(210+50*Math.sin(t*.04))*(u<.6?1:(1-u)/.4),h=top+40,g=x.createLinearGradient(cx-w/2,0,cx+w/2,0);g.addColorStop(0,'rgba(232,85,62,0)');g.addColorStop(.3,O);g.addColorStop(.5,WH);g.addColorStop(.7,O);g.addColorStop(1,'rgba(232,85,62,0)');
        x.globalCompositeOperation='lighter';x.globalAlpha=.9;x.fillStyle=g;x.fillRect(cx-w/2,-20,w,h*Math.min(1,u*4));return true});
      for(let k=0;k<110;k++){const a=kR(-Math.PI*.9,-Math.PI*.1),v=kR(500,1400);E.p({x:cx+kR(-30,30),y:top,vx:Math.cos(a)*v*.7,vy:Math.sin(a)*v,g:1300,dr:.2,life:kR(1000,1700),s:kR(5,11),a:1,spr:'glow',tr:.025,col:O})}
      smoke(E,cx,top,12,60);kEmbers(E,70,500,2200);
      kA(el,[{filter:'none'},{filter:'drop-shadow(0 0 26px #ff6b1a) brightness(1.25)',offset:.15},{filter:'drop-shadow(0 0 18px #ff6b1a) brightness(1.1)'}],{duration:END-950,fill:'forwards'})})})}
  /* B «Corona de magma»: se forma un aro de lava en el piso, sube como cortina de fuego y el fuego se junta arriba del MVP en
     una corona de magma que gotea */
  function mvB(el){return new Promise(res=>{const F=fxLay('pw-lava fx-top'),E=kFx(F),[cx,cy,r]=ctr(el),END=4600;setTimeout(()=>{fxDone(F);res()},END);tint(F,END,.3);
    const ex=cx,ey=r.bottom-6,rx=r.width*.68,ry=rx*.2,t0=kNow();
    E.d((x,t)=>{const u=(t-t0)/600,fa=t-t0>2200?Math.max(0,1-(t-t0-2200)/600):1;if(fa<=0)return false;x.globalCompositeOperation='lighter';x.globalAlpha=fa;x.strokeStyle=O;x.lineWidth=12;x.beginPath();x.ellipse(ex,ey,rx*Math.min(1,u),ry*Math.min(1,u),0,0,7);x.stroke();
      x.strokeStyle=Y;x.lineWidth=4;x.stroke();return true});
    /* cortina de fuego */
    later(F,500,()=>{const t1=kNow();E.d((x,t)=>{const a=t-t1;if(a>1300)return false;for(let k=0;k<6;k++){const th=kR(0,6.28);E.p({x:ex+Math.cos(th)*rx,y:ey+Math.sin(th)*ry,vx:kR(-10,10),vy:kR(-520,-320),life:kR(500,800),s:kR(9,15),s1:2,a:.9,spr:'glow'})}return true})});
    /* el fuego se junta arriba en una corona */
    const cw=r.width*.62,ch=cw*.55,kx=cx-cw/2,ky=r.top-ch*.65;
    later(F,1500,()=>{for(let k=0;k<46;k++){const th=kR(0,6.28),x0=ex+Math.cos(th)*rx,y0=ey+Math.sin(th)*ry-kR(0,r.height*.7),tx=kx+kR(.05,.95)*cw,ty=ky+kR(.2,.9)*ch;
      E.p({x:x0,y:y0,x0,y0,hm:()=>[tx,ty],sw:kR(-60,60),life:650,s:kR(6,10),a:1,spr:'glow'})}});
    later(F,2150,()=>{const pts=`0,${ch} 0,${ch*.25} ${cw*.22},${ch*.55} ${cw*.5},0 ${cw*.78},${ch*.55} ${cw},${ch*.25} ${cw},${ch}`;
      const cr=kP(F,`left:${kx}px;top:${ky}px;width:${cw}px;height:${ch+30}px`,svgNS(cw,ch+30,`0 0 ${cw} ${ch+30}`,`<defs><linearGradient id="plcr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WH}"/><stop offset=".35" stop-color="${Y}"/><stop offset=".75" stop-color="${O}"/><stop offset="1" stop-color="${RD}"/></linearGradient></defs>
        <polygon points="${pts}" fill="url(#plcr)" stroke="#3a1408" stroke-width="5" stroke-linejoin="round"/>${[.18,.5,.8].map((u,i)=>`<rect x="${f2(cw*u-4)}" y="${ch-2}" width="8" height="4" rx="4" fill="${O}"><animate attributeName="height" values="4;18;4" dur="${1.4+i*.3}s" repeatCount="indefinite"/></rect>`).join('')}
        <circle cx="${cw/2}" cy="${ch*.62}" r="${ch*.13}" fill="${WH}" stroke="#3a1408" stroke-width="3"/>`),'pl-crown');
      kA(cr,[{opacity:0,transform:'scale(1.6)',filter:'brightness(3)'},{opacity:1,transform:'scale(.95)',offset:.5},{opacity:1,transform:'none',filter:'none'}],{duration:500,fill:'forwards'});
      kA(cr,[{opacity:1},{opacity:0}],{duration:400,delay:END-2150-500,fill:'forwards'});
      E.flash(cx,ky+ch/2,.8,600);kRing(E,cx,ky+ch/2,40,2);kEmbers(E,50,200,1800);
      kA(el,[{filter:'none'},{filter:'drop-shadow(0 0 20px #ff6b1a) brightness(1.15)'}],{duration:500,fill:'forwards'})})})}

  /* ================= GANAR SIN QUE LES ROBEN ================= */
  /* A «Muralla de obsidiana»: una muralla de lava sube alrededor de tu marcador, se enfría y queda de obsidiana con grietas
     que brillan; «¡INTOCABLES!»; al final se desmorona en brasas */
  function clA(B){return new Promise(res=>{const F=fxLay('pw-lava'),E=kFx(F),END=4300,r=fxRect(B.tm[1]),pd=22,X=r.left-pd,Yy=r.top-pd,Wd=r.width+pd*2,Ht=r.height+pd*2;setTimeout(()=>{fxDone(F);res()},END);
    const w=kP(F,`left:${X}px;top:${Yy}px;width:${Wd}px;height:${Ht}px`,'','pl-wall');
    kA(w,[{clipPath:'inset(100% 0 0 0)',borderColor:Y,boxShadow:`0 0 30px ${O},inset 0 0 22px ${O}`},{clipPath:'inset(0% 0 0 0)',borderColor:O,boxShadow:`0 0 30px ${O},inset 0 0 22px ${O}`,offset:.25},{clipPath:'inset(0% 0 0 0)',borderColor:'#4a3550',boxShadow:'0 0 0 2px #7a5a80,0 0 18px rgba(255,107,26,.7),inset 0 0 0 2px #7a5a80,inset 0 0 14px rgba(255,107,26,.5)',offset:.55},{clipPath:'inset(0% 0 0 0)',borderColor:'#4a3550',boxShadow:'0 0 0 2px #7a5a80,0 0 18px rgba(255,107,26,.7),inset 0 0 0 2px #7a5a80,inset 0 0 14px rgba(255,107,26,.5)'}],{duration:2400,fill:'forwards'});
    later(F,350,()=>{kQuake([B.gm],6,400);spark(E,X+Wd/2,Yy+Ht,26,520,1)});
    /* grietas en la obsidiana */
    const CR=[];for(let i=0;i<9;i++){const side=i%4,u=kR(.1,.9);let x0,y0,x1,y1;if(side===0){x0=X+Wd*u;y0=Yy+6;x1=x0+kR(-14,14);y1=y0+kR(10,16)}else if(side===1){x0=X+Wd-6;y0=Yy+Ht*u;x1=x0-kR(10,16);y1=y0+kR(-14,14)}else if(side===2){x0=X+Wd*u;y0=Yy+Ht-6;x1=x0+kR(-14,14);y1=y0-kR(10,16)}else{x0=X+6;y0=Yy+Ht*u;x1=x0+kR(10,16);y1=y0+kR(-14,14)}CR.push(zig(x0,y0,x1,y1,3,4))}
    later(F,1300,()=>{const t1=kNow();E.d((x,t)=>{const a=t-t1;if(a>2400)return false;const u=Math.min(1,a/400),fl=.6+.4*Math.sin(a*.01);x.globalCompositeOperation='lighter';CR.forEach(P=>{drawP(x,P,u,8,O,.5*fl);drawP(x,P,u,3,Y,fl)});return true})});
    later(F,1500,()=>{const c=kP(F,`left:${X+Wd/2}px;top:${Yy-26}px`,'🔥 ¡INTOCABLES!','pl-chip');kA(c,[{opacity:0,transform:'translate(-50%,-50%) scale(.5)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.1)',offset:.5},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:400,fill:'forwards'});kA(c,[{opacity:1},{opacity:0}],{duration:300,delay:2300,fill:'forwards'})});
    /* se desmorona */
    later(F,3500,()=>{kA(w,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.04)'}],{duration:450,fill:'forwards'});for(let k=0;k<50;k++){const s=k%4,u=kR(0,1),px=s===0?X+Wd*u:s===1?X+Wd:s===2?X+Wd*u:X,py=s===0?Yy:s===1?Yy+Ht*u:s===2?Yy+Ht:Yy+Ht*u;
      E.p({x:px,y:py,vx:kR(-60,60),vy:kR(-80,20),g:500,life:kR(600,1000),s:kR(2.5,5),a:1,spr:'glow',fl:1,ph:kR(0,6)})}})})}
  /* B «Fuegos de lava»: de tu marcador salen cohetes de lava que revientan en el cielo en chispas naranjas y doradas, y cae
     una lluvia de brasas */
  function clB(B){return new Promise(res=>{const F=fxLay('pw-lava'),E=kFx(F),END=4400,[sx,sy,sr]=ctr(B.tm[1]);setTimeout(()=>{fxDone(F);res()},END);
    [0,420,820,1180,1520].forEach((d,i)=>later(F,d,()=>{const x0=sx+kR(-sr.width*.3,sr.width*.3),y0=sr.top,tx=innerWidth*(.15+.7*((i*.37+.2)%1)),ty=innerHeight*kR(.12,.32),tb=kNow(),FL=620;
      kA(B.tm[1],[{transform:'scale(1)'},{transform:'scale(1.06)',offset:.3},{transform:'scale(1)'}],{duration:300,fill:'none'});
      E.d((x,t)=>{const u=(t-tb)/FL;if(u>=1){E.flash(tx,ty,.55,500);kRing(E,tx,ty,40,1);for(let k=0;k<80;k++){const a=k/80*6.28+kR(-.05,.05),v=kR(250,430)*(k%2?1:.7);E.p({x:tx,y:ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:260,dr:1.5,life:kR(900,1400),s:kR(3,5.5),a:1,spr:k%3?'glow':'spark',tr:.03,col:k%2?O:Y,fl:k%5===0?1:0,ph:kR(0,6)})}return false}
        const e=1-(1-u)*(1-u),px=x0+(tx-x0)*e,py=y0+(ty-y0)*e;E.p({x:px,y:py,vx:kR(-20,20),vy:kR(20,80),life:kR(400,650),s:kR(8,13),s1:1,a:1,spr:'glow'});return true})}));
    kEmbers(E,50,1700,2200);later(F,2100,()=>kQuake([B.gm],4,300))})}

  /* ===== las escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(5600)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr pl-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}
    if(st.slow&&!api.LITE()){box.innerHTML=cellsHTML(' ');await api.zoom(box,1.25);await api.slowOn(st.slow);box.innerHTML=cellsHTML('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Quién se los robó?',0],[api.PL,'Yo mero 🌋',1],[api.PL,'Agárrense que viene la lava',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});if(me)f(d.querySelector('p'));await W8(1400)}await W8(1700)};
  const sEnt=f=>async(st,api)=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
    li.style.opacity='0';await W8(500);await f(li,room);await W8(700)};
  const BRD=async(st,api,pts)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.pt[0].textContent=pts[0];B.pt[1].textContent=pts[1];return B};
  const sPw=(run,pts)=>async(st,api)=>{let B=await BRD(st,api,pts);await W8(800);await run(B);await W8(700);
    if(st.slow&&!api.LITE()){B=await BRD(st,api,pts);await W8(400);await api.zoom(B.gm,1.1);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(300);await api.unzoom()}};
  const sMv=run=>async(st,api)=>{let sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(700);await run(sc.querySelector('.vt-mvp'));await W8(600);
    if(st.slow&&!api.LITE()){sc=await api.scene(api.mvpHTML(),'vs-mv');await W8(400);await api.zoom(sc.querySelector('.vt-mvp'),1.12);await api.slowOn(st.slow);await run(sc.querySelector('.vt-mvp'));api.slowOff();await W8(300);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.lava_p={n:'Kaiju volcán · mejoras',e:'🌋',c:O,c2:'#ffb070',bg:'#120605',bg2:'#3a120a',
    steps:[S('A','Aura','Volcán despierto','Anillo de roca con grietas de magma que laten; a ratos una grieta escupe gotas de lava',sAura(auraA)),
      S('B','Aura','Corona de llamas','Lenguas de fuego que bailan alrededor, brasas que suben y un aro de calor',sAura(auraB)),
      S('A','Letras','Forja','Cada letra cae al rojo blanco, la martillan con chispas y se enfría',sWr(wrA),.45),
      S('B','Letras','Erupción','Las letras salen de un charco de lava como bombas y caen en su lugar salpicando',sWr(wrB),.45),
      S('A','Burbuja','Basalto','Roca volcánica con grietas de magma; al mandar, se encienden y suelta brasas',sBu('pl-buA',buA)),
      S('B','Burbuja','Lava que gotea','El borde es lava que corre y de abajo caen gotas; el mensaje llega derretido',sBu('pl-buB',buB)),
      S('A','Entrada','Erupción','Tres temblores, el piso se agrieta, sale un géiser de lava y de él tu fila, al rojo',sEnt(entA)),
      S('B','Entrada','Meteoro','Una bola de fuego cruza la pantalla y se estrella en tu lugar; al irse el humo, ahí estás',sEnt(entB)),
      S('A','Robo grande','Río de lava','Las fichas robadas se derriten en un río de lava que corre hasta tu marcador',sPw(stA,[120,40]),.55),
      S('B','Robo grande','Bombas de lava','Cada ficha robada se vuelve una bola de lava que vuela en arco y explota en tu marcador',sPw(stB,[120,40]),.55),
      S('A','MVP','Erupción','Detrás de la tarjeta del MVP revienta un volcán: columna de lava, bombas, humo y ceniza al rojo',sMv(mvA),.55),
      S('B','MVP','Corona de magma','Un aro de lava sube como cortina de fuego y se junta en una corona de magma que gotea',sMv(mvB),.55),
      S('A','Ganar sin que les roben','Muralla de obsidiana','Una muralla de lava rodea tu marcador, se enfría en obsidiana: ¡intocables!',sPw(clA,[120,300])),
      S('B','Ganar sin que les roben','Fuegos de lava','Tu marcador lanza cohetes de lava que revientan en el cielo y cae una lluvia de brasas',sPw(clB,[120,300]))],
    end:async(Sx,api)=>{const P=['Aura','Letras','Burbuja','Entrada','Robo grande','MVP','Ganar sin que les roben'],NOW=['Anillo de magma','Lava viva','Burbuja de kaiju','El borde se vuelve lava','Fichas derretidas','Aliento de lava','Lluvia de brasas'];
      await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:40px">Escoge A o B en cada pieza (o se queda la de ahora)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:30px">${P.map((m,i)=>`<li><small>${m}</small>A · ${Sx.steps[i*2].n}<br>B · ${Sx.steps[i*2+1].n}<br><span style="opacity:.6">Hoy · ${NOW[i]}</span></li>`).join('')}</ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🌋 Kaiju volcán · propuestas';c.querySelector('span').textContent='Muestras rápidas: la que escojas se afina';c.hidden=false;await W8(5000)}};
})();
