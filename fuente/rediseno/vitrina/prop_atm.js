/* PROPUESTAS para el mini rework del set «Atemporal» (dic 2026). No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py atm_p fuente/rediseno/vitrina/prop_atm.js).
   2 ideas (A y B) por pieza: aura, letras, título, burbuja, fondo, caballo y entrada. Versión «demo» (que se entienda la
   idea); la que escoja se afina y se pone en el juego con los ids de siempre (nadie pierde nada). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,fxLay,fxDone,fxRect}=K;
  const G='#ffd36a',G2='#e9c46a',GD='#a8741f',CR='#f6ecd4',SV='#c9cbd8';
  const css=document.createElement('style');document.head.appendChild(css);
  const svgNS=(w,h,vb,inner,st,pa)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="${st||''}"${pa?' preserveAspectRatio="none"':''}>${inner}</svg>`;
  const f2=n=>(+n).toFixed(2);
  /* un engrane (path) con n dientes */
  const gear=(cx,cy,r,n,th)=>{let d='';const ri=r-th;for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+.18)/n*Math.PI*2,a2=(i+.5)/n*Math.PI*2,a3=(i+.68)/n*Math.PI*2;
      [[ri,a0],[r,a1],[r,a2],[ri,a3]].forEach(([rr,a],k)=>{d+=(i||k?'L':'M')+f2(cx+Math.cos(a)*rr)+' '+f2(cy+Math.sin(a)*rr)})}return d+'Z'};
  const ROM=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  const big=html=>`<div class="pa-st" style="position:relative;width:300px;height:300px">${html}</div>`;

  /* ================= AURA ================= */
  /* A «Engranes del tiempo»: 3 engranes de oro giran detrás; a ratos se atoran (se ponen plateados), regresan y siguen; un
     péndulo abajo y un aro con números romanos al frente */
  function auraA(){const SP='0;140;140;100;250',KT='0;.5;.62;.74;1',CL=`${G};${G};${SV};${G};${G}`;
    const g=(cx,cy,r,n,rev,op)=>`<g><path d="${gear(0,0,r,n,r*.2)}" fill="none" stroke="${G}" stroke-width="3" opacity="${op}"><animate attributeName="stroke" values="${CL}" keyTimes="${KT}" dur="6s" repeatCount="indefinite"/></path><circle r="${r*.55}" fill="none" stroke="${G}" stroke-width="2" opacity="${op*.7}"/><circle r="${r*.14}" fill="${G}" opacity="${op}"/>
      <animateTransform attributeName="transform" type="rotate" values="${SP.split(';').map(v=>(rev?-v:+v)+' 0 0').join(';')}" keyTimes="${KT}" dur="6s" repeatCount="indefinite" additive="sum"/></g>`;
    const back=`<g transform="translate(18 26)">${g(0,0,58,14,0,.95)}</g><g transform="translate(196 40)">${g(0,0,40,10,1,.9)}</g><g transform="translate(180 190)">${g(0,0,50,12,0,.85)}</g>
      <g transform="translate(100 214)"><g><line x1="0" y1="0" x2="0" y2="52" stroke="${G}" stroke-width="3"/><circle cy="58" r="10" fill="${G}"/><animateTransform attributeName="transform" type="rotate" values="-22;22;22;-22;-22" keyTimes="0;.5;.62;.74;1" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;0 0 1 1;.4 0 .6 1;0 0 1 1"/></g></g>`;
    let rom='';ROM.forEach((t,i)=>{const a=i/12*Math.PI*2-Math.PI/2;rom+=`<text x="${f2(100+Math.cos(a)*114)}" y="${f2(100+Math.sin(a)*114+4)}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="12" fill="${CR}">${t}</text>`});
    const front=`<circle cx="100" cy="100" r="104" fill="none" stroke="${G}" stroke-width="3"/><circle cx="100" cy="100" r="124" fill="none" stroke="${G}" stroke-width="1.5" stroke-dasharray="2 6"><animate attributeName="stroke" values="${CL}" keyTimes="${KT}" dur="6s" repeatCount="indefinite"/></circle>${rom}`;
    return lay(back,front)}
  /* B «Reloj de arena»: un relojito de arena da la vuelta al animalito soltando arena dorada; al voltearse, la arena se
     vuelve plateada y corre al revés */
  function auraB(){const KT='0;.45;.55;1';let sand='';for(let i=0;i<30;i++){const a=i/30*Math.PI*2,r=118+(i%3)*5;sand+=`<circle cx="${f2(100+Math.cos(a)*r)}" cy="${f2(100+Math.sin(a)*r)}" r="${1.6+(i%4)*.7}" opacity="${.35+(i%5)*.13}"/>`}
    const back=`<g fill="${G}"><animate attributeName="fill" values="${G};${G};${SV};${SV}" keyTimes="${KT}" dur="5s" repeatCount="indefinite"/>${sand}<animateTransform attributeName="transform" type="rotate" values="0 100 100;220 100 100;220 100 100;0 100 100" keyTimes="${KT}" dur="5s" repeatCount="indefinite"/></g>
      <circle cx="100" cy="100" r="124" fill="none" stroke="${G}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="1 7"/>`;
    const hg=`<g><path d="M-14 -20 H14 M-14 20 H14" stroke="${G}" stroke-width="4" stroke-linecap="round"/><path d="M-11 -20 C-11 -4 -2 -3 0 0 C2 3 11 4 11 20 H-11 C-11 4 -2 3 0 0 C2 -3 11 -4 11 -20 Z" fill="rgba(40,26,8,.75)" stroke="${CR}" stroke-width="2"/>
      <path d="M-8 -14 H8 L0 -2 Z" fill="${G}"><animate attributeName="d" values="M-8 -14 H8 L0 -2 Z;M-2 -5 H2 L0 -2 Z;M-2 -5 H2 L0 -2 Z;M-8 -14 H8 L0 -2 Z" keyTimes="${KT}" dur="5s" repeatCount="indefinite"/></path>
      <path d="M-2 18 H2 L0 16 Z" fill="${G}"><animate attributeName="d" values="M-2 18 H2 L0 16 Z;M-9 18 H9 L0 6 Z;M-9 18 H9 L0 6 Z;M-2 18 H2 L0 16 Z" keyTimes="${KT}" dur="5s" repeatCount="indefinite"/></path>
      <animateTransform attributeName="transform" type="rotate" values="0;0;180;180" keyTimes="${KT}" dur="5s" repeatCount="indefinite" additive="sum"/></g>`;
    const front=`<circle cx="100" cy="100" r="104" fill="none" stroke="${G}" stroke-width="2.5"/><g><g transform="translate(100 -20)">${hg}</g><animateTransform attributeName="transform" type="rotate" values="0 100 100;220 100 100;220 100 100;0 100 100" keyTimes="${KT}" dur="5s" repeatCount="indefinite"/></g>`;
    return lay(back,front)}
  /* las dos capas alrededor del animalito (viewBox -60 -60 320 320, como las auras del juego: 160 % del animalito) */
  const lay=(back,front)=>big(`${svgNS(480,480,'-60 -60 320 320',back,'position:absolute;left:-90px;top:-90px;overflow:visible')}<span class="j-pav vt-big" style="position:absolute;left:0;top:0">${avSVG(VIT.PL.av)}</span>${svgNS(480,480,'-60 -60 320 320',front,'position:absolute;left:-90px;top:-90px;overflow:visible')}`);

  /* ================= LETRAS ================= */
  css.textContent+=`.pa-wr .l2-c{position:relative;background:linear-gradient(180deg,#3a2a12 50%,#2c1f0c 50%)!important;color:${G};box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,211,106,.35)!important}
    .pa-wr .l2-c i{display:block;font-style:normal;text-shadow:0 0 10px rgba(255,211,106,.6)}.pa-wr .l2-c i.gh{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;pointer-events:none}
    .pa-vhs{position:absolute;left:-30px;right:-30px;top:-20px;bottom:-20px;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(255,255,255,.07) 0 2px,transparent 2px 5px);mix-blend-mode:screen}`;
  const cells=box=>[...box.querySelectorAll('.l2-c')].filter(c=>c.querySelector('i')&&c.querySelector('i').textContent.trim());
  const ghosts=(c,n,col)=>{const out=[];for(let k=0;k<n;k++){const g=document.createElement('i');g.className='gh';g.textContent=c.querySelector('i').textContent;g.style.color=col;g.style.opacity=String(.45-k*.15);c.appendChild(g);out.push(g)}return out};
  /* A «Péndulo»: cada letra entra columpiándose desde arriba (colgada de un hilo), con 2 ecos dorados, y se clava con un tic */
  function wrA(box){const C=cells(box);C.forEach((c,i)=>{const L=[c.querySelector('i'),...ghosts(c,2,G)],d=i*95;
      const K=[{transform:'rotate(78deg)',opacity:0},{transform:'rotate(-46deg)',opacity:1,offset:.28},{transform:'rotate(26deg)',offset:.5},{transform:'rotate(-13deg)',offset:.68},{transform:'rotate(6deg)',offset:.82},{transform:'rotate(-2deg)',offset:.92},{transform:'rotate(0deg)',opacity:1}];
      L.forEach((e,k)=>{e.style.transformOrigin='50% -140%';kA(e,k?K.map(f=>Object.assign({},f,{opacity:f.opacity==null?undefined:f.opacity*(1-k*.35)})).map(f=>{if(f.opacity===undefined)delete f.opacity;return f}):K,{duration:1250,delay:d+k*55,easing:'ease-in-out',fill:'both'});
        if(k)kA(e,[{opacity:.4-k*.12},{opacity:0}],{duration:250,delay:d+1250+k*55,fill:'forwards'})});
      kA(c,[{filter:'brightness(1)'},{filter:'brightness(2.2)',offset:.3},{filter:'brightness(1)'}],{duration:320,delay:d+1250,fill:'none'})});
    return 1250+C.length*95+200}
  /* B «Rebobinado»: la palabra empieza desarmada y gris; con «◀◀» y rayitas de cinta, cada letra regresa a su lugar en reversa
     (de la última a la primera) dejando un rastro dorado, y al final un brillo la recorre */
  function wrB(box){const C=cells(box),n=C.length,vh=document.createElement('div');vh.className='pa-vhs';box.style.position='relative';box.appendChild(vh);
    const tag=document.createElement('b');tag.textContent='◀◀ REBOBINANDO';tag.style.cssText=`position:absolute;right:0;top:-46px;font:900 22px/1 ui-monospace,Menlo,monospace;color:${CR};letter-spacing:.1em;text-shadow:0 0 8px ${G}`;box.appendChild(tag);
    kA(tag,[{opacity:0},{opacity:1,offset:.05},{opacity:.3,offset:.15},{opacity:1,offset:.25},{opacity:1,offset:.85},{opacity:0}],{duration:1900,fill:'forwards'});kA(vh,[{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:2000,fill:'forwards'});
    C.forEach((c,i)=>{const L=[c.querySelector('i'),...ghosts(c,2,G)],d=(n-1-i)*90+150,x=kR(-280,280),y=kR(-170,170),r=kR(-200,200);
      L.forEach((e,k)=>{kA(e,[{transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(.7)`,filter:'grayscale(1) brightness(.7)',opacity:k?0:.55},{transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(.7)`,filter:'grayscale(1) brightness(.7)',opacity:k?.5:.6,offset:.08},
          {transform:`translate(${x*.12}px,${y*.12}px) rotate(${r*.1}deg)`,filter:'none',offset:.85},{transform:'none',filter:'none',opacity:k?0:1}],{duration:900,delay:d+k*45,easing:'cubic-bezier(.6,0,.3,1)',fill:'both'})});
      kA(c,[{boxShadow:'0 0 0 rgba(0,0,0,0)'},{boxShadow:`0 0 22px ${G}`,offset:.3},{boxShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:400,delay:d+900,fill:'none'})});
    const sh=document.createElement('i');sh.style.cssText='position:absolute;top:-10%;bottom:-10%;width:22%;left:-25%;pointer-events:none;background:linear-gradient(100deg,transparent,rgba(255,240,200,.55),transparent);mix-blend-mode:screen';box.appendChild(sh);
    kA(sh,[{left:'-5%',opacity:0},{left:'10%',opacity:1,offset:.15},{left:'85%',opacity:1,offset:.85},{left:'100%',opacity:0}],{duration:650,delay:n*90+1150,easing:'ease-in-out',fill:'both'});
    setTimeout(()=>{vh.remove();tag.remove();sh.remove()},n*90+2000);return n*90+1900}

  /* ================= TÍTULO ================= */
  css.textContent+=`.pa-tiA{background:linear-gradient(100deg,#8a6420 0%,#ffe9a8 22%,#c8962c 38%,#fff6d8 46%,#a67a24 58%,#ffe9a8 80%,#8a6420 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:paShine 2.6s linear infinite;filter:drop-shadow(0 2px 0 #3a2400)}
    .pa-tiA::before,.pa-tiA::after{content:'❦';display:inline-block;margin:0 .35em;-webkit-text-fill-color:${G2};color:${G2};font-size:.7em;vertical-align:.15em}.pa-tiA::after{transform:scaleX(-1)}
    @keyframes paShine{0%{background-position:120% 0}100%{background-position:-130% 0}}
    .pa-tiB{position:relative;background:linear-gradient(180deg,rgba(233,196,106,.15) 0 50%,${G} 50% 100%);background-size:100% 200%;-webkit-background-clip:text;background-clip:text;color:transparent!important;animation:paSand 3.2s cubic-bezier(.5,0,.5,1) infinite}
    .pa-tiB b{position:absolute;top:-.1em;width:.12em;height:.12em;border-radius:50%;background:${G};animation:paGrain 1.1s linear infinite}
    @keyframes paSand{0%,8%{background-position:0 0}70%,100%{background-position:0 100%}}@keyframes paGrain{0%{transform:translateY(-.6em);opacity:0}20%{opacity:1}100%{transform:translateY(1.1em);opacity:0}}`;

  /* ================= BURBUJA ================= */
  css.textContent+=`.vt-msg .pa-bu p{position:relative;background:linear-gradient(160deg,#2c1f35,#1a1222)!important;color:${CR}!important;box-shadow:inset 0 0 0 2px ${GD},inset 0 0 0 5px #1a1222,inset 0 0 0 6px rgba(255,211,106,.5)!important}
    .vt-msg .pa-bu p b{color:${G}!important}.vt-msg .pa-bu svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
    .vt-msg .pa-bu .xii{position:absolute;left:50%;top:-11px;transform:translateX(-50%);padding:0 6px;background:#1a1222;color:${G};font:700 13px/1 Georgia,serif;border-radius:4px}
    .vt-msg .pa-bB p{position:relative;overflow:hidden;background:linear-gradient(160deg,rgba(40,60,90,.75),rgba(16,22,40,.85))!important;color:${CR}!important;box-shadow:inset 0 0 0 1.5px rgba(214,232,255,.55),0 0 18px rgba(150,190,255,.25)!important;backdrop-filter:blur(4px)}
    .vt-msg .pa-bB p b{color:${G}!important}`;
  /* A «Segundero»: filo de oro doble con «XII» arriba y una luz que recorre el borde a saltitos, como segundero */
  function buA(p){const w=p.offsetWidth,h=p.offsetHeight,r=20,per=2*(w+h-4*r)+2*Math.PI*r;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.innerHTML=`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="${r}" fill="none" stroke="${G}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${per*.06} ${per*.94}" style="filter:drop-shadow(0 0 4px ${G})"/>`;p.appendChild(s);
    const x=document.createElement('i');x.className='xii';x.textContent='XII';p.appendChild(x);
    kA(s.firstChild,[{strokeDashoffset:0},{strokeDashoffset:-per}],{duration:6000,easing:'steps(60,end)',iterations:Infinity})}
  /* B «Instante congelado»: llega congelada (gris y quieta, con escarcha) y el color regresa de izquierda a derecha con una raya de luz */
  function buB(p){kA(p,[{filter:'grayscale(1) brightness(.75)'},{filter:'grayscale(1) brightness(.75)',offset:.4},{filter:'none'}],{duration:1300,fill:'both'});
    const ln=document.createElement('i');ln.style.cssText=`position:absolute;top:0;bottom:0;width:4px;left:0;background:${G};box-shadow:0 0 14px ${G},0 0 4px #fff`;p.appendChild(ln);
    kA(ln,[{left:'0%',opacity:0},{left:'0%',opacity:1,offset:.42},{left:'100%',opacity:1,offset:.95},{left:'100%',opacity:0}],{duration:1300,fill:'forwards'})}

  /* ================= FONDO ================= */
  const fondoA=()=>{let gs='';[[16,22,30,12,1,'9s'],[104,30,22,9,-1,'7s'],[96,104,34,14,1,'11s'],[18,100,20,8,-1,'6s']].forEach(([x,y,r,n,dir,t])=>{gs+=`<g transform="translate(${x} ${y})"><path d="${gear(0,0,r,n,r*.22)}" fill="#d8a640" opacity=".42"/><circle r="${r*.3}" fill="#3a2410" opacity=".6"/><animateTransform attributeName="transform" type="rotate" from="0" to="${dir*360}" dur="${t}" repeatCount="indefinite" additive="sum"/></g>`});
    return ['<radialGradient id="fg-atma" cx=".5" cy=".35"><stop offset="0" stop-color="#7a4f1e"/><stop offset=".7" stop-color="#3a2410"/><stop offset="1" stop-color="#1c1008"/></radialGradient>','url(#fg-atma)',
      `<g>${gs}</g><path d="M60 0 L40 120 L80 120 Z" fill="#ffe9a8" opacity=".08"/>`]};
  const fondoB=()=>{let cl='',st='';[[22,28,12,'5s','8s',1],[98,22,9,'3s','-6s',-1],[100,92,13,'7s','10s',1],[20,96,10,'4s','-5s',-1],[62,14,7,'2.5s','4s',1]].forEach(([x,y,r,tm,th,dy])=>{
      cl+=`<g><g transform="translate(${x} ${y})"><circle r="${r}" fill="rgba(255,236,190,.12)" stroke="#e9c46a" stroke-width="1.2" opacity=".8"/><line y2="${-r*.75}" stroke="#ffe9a8" stroke-width="1.2"><animateTransform attributeName="transform" type="rotate" from="0" to="${th.startsWith('-')?-360:360}" dur="${tm}" repeatCount="indefinite"/></line><line y2="${-r*.5}" stroke="#ffe9a8" stroke-width="1.6"><animateTransform attributeName="transform" type="rotate" from="0" to="${th.startsWith('-')?-360:360}" dur="${th.replace('-','')}" repeatCount="indefinite"/></line></g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 ${dy*6};0 0" dur="${4+r/4}s" repeatCount="indefinite"/></g>`});
    for(let i=0;i<14;i++)st+=`<circle cx="${(i*37)%118+1}" cy="${(i*53)%118+1}" r="${.6+(i%3)*.4}" fill="#fff"><animate attributeName="opacity" values=".2;1;.2" dur="${2+(i%4)}s" begin="${(i%5)*.4}s" repeatCount="indefinite"/></circle>`;
    return ['<radialGradient id="fg-atmb" cx=".5" cy=".3"><stop offset="0" stop-color="#26305e"/><stop offset="1" stop-color="#0a0c1f"/></radialGradient>','url(#fg-atmb)',`<g>${st}</g>${cl}`]};

  /* ================= CABALLO ================= */
  /* A «Corcel de relojería»: caballo dorado con un engrane que gira en el costado y suelta engranitos y manecillas de oro */
  function hzA(box){const run=box.querySelector('.hr-lane .hr-run');if(!run)return;run.style.filter='sepia(1) saturate(2.4) hue-rotate(-8deg) brightness(1.12) drop-shadow(0 0 6px rgba(255,211,106,.8))';
    const gw=document.createElement('i');gw.innerHTML=svgNS(30,30,'-16 -16 32 32',`<path d="${gear(0,0,14,10,3.4)}" fill="${G}" stroke="#5a3a10" stroke-width="1"/><circle r="4" fill="#5a3a10"/>`);gw.style.cssText='position:absolute;left:38%;top:30%;width:30%;z-index:2';run.appendChild(gw);
    kA(gw.firstChild,[{transform:'rotate(0)'},{transform:'rotate(720deg)'}],{duration:1400,iterations:Infinity,easing:'linear'});
    const lane=box.querySelector('.hr-lane'),iv=setInterval(()=>{if(!run.isConnected){clearInterval(iv);return}const r=run.getBoundingClientRect(),lr=lane.getBoundingClientRect();if(r.left<lr.left+80)return;
      const e=document.createElement('i'),g=Math.random()<.6;e.innerHTML=g?svgNS(12,12,'-8 -8 16 16',`<path d="${gear(0,0,7,7,2)}" fill="${G}"/>`):svgNS(4,14,'0 0 4 14',`<rect width="3" height="14" rx="1.5" fill="${CR}"/>`);
      e.style.cssText=`position:absolute;left:${r.left-lr.left+4}px;top:${r.top-lr.top+r.height*kR(.25,.7)}px;pointer-events:none;z-index:2`;lane.appendChild(e);
      kA(e,[{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${kR(-60,-20)}px,${kR(-10,22)}px) rotate(${kR(-260,260)}deg)`,opacity:0}],{duration:700,easing:'ease-out',fill:'forwards'});setTimeout(()=>e.remove(),720)},55)}
  /* B «Galope congelado»: cada tanto el caballo se congela en gris un instante mientras su eco dorado sigue adelante, y luego
     el caballo se teletransporta a donde va el eco */
  function hzB(box){const lane=box.querySelector('.hr-lane'),run=lane&&lane.querySelector('.hr-run');if(!run)return;let n=0;
    const iv=setInterval(()=>{if(!run.isConnected||lane.classList.contains('fin')||++n>4){clearInterval(iv);return}
      const A=run.getAnimations().concat((lane.querySelector('.hr-tr')||run).getAnimations());A.forEach(a=>a.pause());
      const r=run.getBoundingClientRect(),lr=lane.getBoundingClientRect(),gh=run.cloneNode(true);gh.style.cssText+=`;position:absolute;left:${r.left-lr.left}px;top:${r.top-lr.top}px;bottom:auto;width:${r.width}px;height:${r.height}px;filter:sepia(1) saturate(3) brightness(1.3) drop-shadow(0 0 8px ${G});opacity:.85;z-index:3`;lane.appendChild(gh);
      kA(run,[{filter:'grayscale(1) brightness(.7)'},{filter:'grayscale(1) brightness(.7)'}],{duration:420,fill:'none'});kA(gh,[{transform:'translateX(0)'},{transform:`translateX(${r.width*1.1}px)`}],{duration:420,easing:'ease-out',fill:'forwards'});
      setTimeout(()=>{A.forEach(a=>{try{a.currentTime=Math.min(a.effect.getComputedTiming().endTime,(a.currentTime||0)+340);a.play()}catch(e){}});gh.remove();
        const rg=document.createElement('i');rg.style.cssText=`position:absolute;left:${r.left-lr.left+r.width*1.2}px;top:${r.top-lr.top+r.height/2}px;width:10px;height:10px;margin:-5px;border-radius:50%;border:2px solid ${G};z-index:3`;lane.appendChild(rg);
        kA(rg,[{transform:'scale(1)',opacity:1},{transform:'scale(7)',opacity:0}],{duration:420,fill:'forwards'});setTimeout(()=>rg.remove(),440)},420)},700)}

  /* ================= ENTRADA ================= */
  /* A «Las manecillas»: un reloj gigante aparece sobre la sala; sus manecillas barren y todo lo que tocan se vuelve foto
     antigua; al juntarse en las 12 suena la campanada y en su lugar aparece la tarjeta */
  function entA(li,room){return new Promise(res=>{const F=fxLay('pw-atm'),R=fxRect(room),cx=R.left+R.width/2,cy=R.top+R.height/2,S=Math.max(R.height*1.3,R.width*.8),END=3300;setTimeout(()=>{fxDone(F);res()},END);
    li.style.opacity='0';let tk='',rom='';for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r1=i%5?.46:.43;tk+=`<line x1="${f2(Math.cos(a)*r1*100)}" y1="${f2(Math.sin(a)*r1*100)}" x2="${f2(Math.cos(a)*48)}" y2="${f2(Math.sin(a)*48)}" stroke="${G}" stroke-width="${i%5?.4:1}"/>`}
    ROM.forEach((t,i)=>{const a=i/12*Math.PI*2-Math.PI/2;rom+=`<text x="${f2(Math.cos(a)*37)}" y="${f2(Math.sin(a)*37+2.4)}" text-anchor="middle" font-family="Georgia,serif" font-size="7" fill="${CR}">${t}</text>`});
    const ck=kP(F,`left:${cx-S/2}px;top:${cy-S/2}px;width:${S}px;height:${S}px;opacity:0`,svgNS(S,S,'-50 -50 100 100',`<circle r="49" fill="rgba(20,12,6,.35)" stroke="${G}" stroke-width="1.2"/>${tk}${rom}<g class="mh"><path d="M-1.2 4 L0 -44 L1.2 4 Z" fill="${G}"/></g><g class="hh"><path d="M-2 4 L0 -30 L2 4 Z" fill="${CR}"/></g><circle r="3" fill="${G}"/>`));
    kA(ck,[{opacity:0,transform:'scale(.85)'},{opacity:.95,transform:'scale(1)',offset:.12},{opacity:.95,offset:.8},{opacity:0,transform:'scale(1.08)'}],{duration:END,fill:'both'});
    kA(ck.querySelector('.mh'),[{transform:'rotate(90deg)'},{transform:'rotate(720deg)'}],{duration:2000,delay:200,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});kA(ck.querySelector('.hh'),[{transform:'rotate(200deg)'},{transform:'rotate(360deg)'}],{duration:2000,delay:200,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});
    kA(room,[{filter:'none'},{filter:'sepia(.9) contrast(1.1) brightness(.85)',offset:.25},{filter:'sepia(.9) contrast(1.1) brightness(.85)',offset:.66},{filter:'none'}],{duration:END,fill:'none'});
    setTimeout(()=>{li.style.opacity='';const r=fxRect(li);kA(li,[{opacity:0,transform:'scale(.9)',filter:'brightness(3) sepia(1)'},{opacity:1,transform:'scale(1)',filter:'none'}],{duration:600,fill:'both'});
      const rg=kP(F,`left:${r.left+r.width/2-40}px;top:${r.top+r.height/2-40}px;width:80px;height:80px;border-radius:50%;border:3px solid ${G};box-shadow:0 0 20px ${G}`);kA(rg,[{transform:'scale(.2)',opacity:1},{transform:'scale(9)',opacity:0}],{duration:800,fill:'forwards'})},2250)})}
  /* B «Grieta en el tiempo»: se abre una grieta de luz dorada en la sala, por dentro se ve el túnel del tiempo; el jugador sale
     de ella y la grieta se cierra con un destello */
  function entB(li,room){return new Promise(res=>{const F=fxLay('pw-atm'),r=fxRect(li),cx=r.left+r.width/2,cy=r.top+r.height/2,H=r.height*3.6,END=3200;setTimeout(()=>{fxDone(F);res()},END);
    li.style.opacity='0';let d='M0 0';for(let i=1;i<=10;i++)d+=` L${f2(kR(-7,7))} ${i*10}`;const W=150;
    const cr=kP(F,`left:${cx-W/2}px;top:${cy-H/2}px;width:${W}px;height:${H}px`,svgNS(W,H,`-35 0 70 100`,`<defs><radialGradient id="pbtun"><stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="${G}"/><stop offset=".7" stop-color="#5a3a10"/><stop offset="1" stop-color="#1a0f05"/></radialGradient></defs>
      <path class="lens" d="M0 0 Q0 50 0 100 Q0 50 0 0Z" fill="url(#pbtun)"/><path d="${d}" fill="none" stroke="#fff6d8" stroke-width="1.6" style="filter:drop-shadow(0 0 3px ${G})"/>`,'overflow:visible',1));
    const lens=cr.querySelector('.lens');kA(lens,[{d:'path("M0 0 Q0 50 0 100 Q0 50 0 0Z")'},{d:'path("M0 0 Q34 50 0 100 Q-34 50 0 0Z")',offset:.3},{d:'path("M0 0 Q34 50 0 100 Q-34 50 0 0Z")',offset:.7},{d:'path("M0 0 Q0 50 0 100 Q0 50 0 0Z")'}],{duration:2600,delay:200,easing:'ease-in-out',fill:'both'});
    kA(cr,[{opacity:0,clipPath:'inset(50% 0 50% 0)'},{opacity:1,clipPath:'inset(0% 0 0% 0)',offset:.12},{opacity:1,clipPath:'inset(0% 0 0% 0)',offset:.85},{opacity:0,clipPath:'inset(0% 0 0% 0)'}],{duration:2900,fill:'both'});
    for(let i=0;i<4;i++){const g=kP(F,`left:${cx-20}px;top:${cy-20}px;width:40px;height:40px;border-radius:50%;border:2px solid ${G};opacity:0`);kA(g,[{transform:'scale(.3)',opacity:0},{transform:'scale(.6)',opacity:.9,offset:.2},{transform:'scale(1.6)',opacity:0}],{duration:700,delay:500+i*300,iterations:2,fill:'both'})}
    setTimeout(()=>{li.style.opacity='';kA(li,[{opacity:0,transform:'scaleX(.05)',filter:'brightness(3) blur(4px)'},{opacity:1,transform:'scaleX(1.04)',filter:'brightness(1.4)',offset:.6},{opacity:1,transform:'scaleX(1)',filter:'none'}],{duration:700,easing:'cubic-bezier(.2,.9,.3,1.2)',fill:'both'})},1300);
    setTimeout(()=>{const fl=kP(F,`left:${cx-160}px;top:${cy-160}px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(255,246,216,.9),rgba(255,211,106,.4) 40%,rgba(255,211,106,0) 70%)`);kA(fl,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.4)'}],{duration:600,fill:'forwards'})},2550)})}

  /* ===== las escenas en la vitrina ===== */
  const W8=ms=>VIT.wait(ms);
  const sAura=f=>async(st,api)=>{await api.scene(`<div class="vt-au">${f()}</div>`,'vs-au');await W8(st.ms||5600)};
  const sWr=f=>async(st,api)=>{const sc=await api.scene(`<div class="vt-wr pa-wr"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr'),box=sc.querySelector('.j-saytx');
    await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=cellsHTML(w);const ms=f(box);await W8(ms+900)}};
  const sTi=cls=>async(st,api)=>{await api.scene(`<div class="vt-ti"><span class="j-pav vt-mid">${avSVG(api.PL.av)}</span><b class="vt-nm">${api.PL.n}</b><em class="j-ptit ${cls}" style="margin-top:14px;font-size:50px;font-style:normal;font-weight:900">«Atemporal»${cls==='pa-tiB'?[12,30,52,74,90].map((x,i)=>`<b style="left:${x}%;animation-delay:${i*.23}s"></b>`).join(''):''}</em></div>`,'vs-ti');await W8(3600)};
  const sBu=(cls,f)=>async(st,api)=>{const sc=await api.scene(`<div class="vt-chat"></div>`,'vs-bu'),ch=sc.querySelector('.vt-chat');await W8(300);
    for(const [p,m,me] of [[api.PALS[0],'¿Cómo le hiciste?',0],[api.PL,'El tiempo está de mi lado',1],[api.PL,'Llevo 3 rondas sin fallar 😎',1]]){const d=document.createElement('div');d.className='vt-msg'+(me?' me':'');
      d.innerHTML=`<span class="j-pav">${avSVG(p.av)}</span><span class="${me?cls:'vt-pb'}"><p><b>${p.n}</b>${m}</p></span>`;ch.appendChild(d);d.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'});if(me)f(d.querySelector('p'));await W8(1300)}await W8(1500)};
  const sFo=(id,f)=>async(st,api)=>{await api.scene(`<div class="vt-fo"><span class="j-pav vt-big">${api.fond(id,f())}</span></div>`,'vs-fo');await W8(3800)};
  const sHz=f=>async(st,api)=>{const L=[{uid:'a',name:api.PL.n,av:api.PL.av,team:0,au:-1,hz:'',rt:2000},{uid:'b',name:api.PALS[0].n,av:api.PALS[0].av,team:1,au:-1,hz:'',rt:2300}];
    const sc=await api.scene(`<div class="vt-hz"></div>`,'vs-hz'),box=sc.querySelector('.vt-hz');for(let i=0;i<2;i++){box.innerHTML=raceHTML(L,[api.PL.av,api.PALS[0].av],['#ff2d8a','#1fd1c1']);await W8(300);raceRun(box,L,true);f(box);await W8(3000)}};
  const sEnt=f=>async(st,api)=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
    li.style.opacity='0';await W8(500);await f(li,room);await W8(700)};
  const S=(tag,cat,n,d,fn)=>({k:'x',tag,cat,n,d,fn});
  VIT.SETS.atm_p={n:'Atemporal · mini rework',e:'🕰️',c:G,c2:'#fff1c1',bg:'#0d0a12',bg2:'#2e2236',
    steps:[S('A','Aura','Engranes del tiempo','Engranes de oro giran detrás; a ratos se atoran, regresan y siguen. Péndulo y números romanos',sAura(auraA)),
      S('B','Aura','Reloj de arena','Un relojito de arena le da la vuelta; al voltearse, la arena se vuelve plateada y corre al revés',sAura(auraB)),
      S('A','Letras','Péndulo','Cada letra entra columpiándose, con ecos dorados, y se clava con un tic',sWr(wrA)),
      S('B','Letras','Rebobinado','La palabra empieza desarmada y gris y se rebobina a su lugar',sWr(wrB)),
      S('A','Título','Grabado en oro','Oro con un brillo que lo recorre y adornos a los lados',sTi('pa-tiA')),
      S('B','Título','Reloj de arena','Las letras se llenan de arena dorada que cae',sTi('pa-tiB')),
      S('A','Burbuja','Segundero','Filo de oro doble y una luz que da la vuelta a saltitos, como segundero',sBu('pa-bu',buA)),
      S('B','Burbuja','Instante congelado','Llega congelada y el color regresa con una raya de luz',sBu('pa-bB',buB)),
      S('A','Fondo','Taller del relojero','Engranes de oro girando en un taller cálido',sFo('fo_atma',fondoA)),
      S('B','Fondo','Cielo de relojes','Relojitos que flotan en la noche, unos hacia atrás',sFo('fo_atmb',fondoB)),
      S('A','Caballo','Corcel de relojería','Caballo dorado con un engrane en el costado que suelta engranitos',sHz(hzA)),
      S('B','Caballo','Galope congelado','Se congela un instante, su eco dorado sigue y él se teletransporta',sHz(hzB)),
      S('A','Entrada','Las manecillas','Un reloj gigante barre la sala, todo se vuelve foto antigua y apareces en las 12',sEnt(entA)),
      S('B','Entrada','Grieta en el tiempo','Se abre una grieta de luz y sales de ella',sEnt(entB))],
    end:async(Sx,api)=>{const P=['Aura','Letras','Título','Burbuja','Fondo','Caballo','Entrada'];await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:40px">Escoge A o B en cada pieza (o se queda la de ahora)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:34px">${P.map((m,i)=>`<li><small>${m}</small>A · ${Sx.steps[i*2].n}<br>B · ${Sx.steps[i*2+1].n}</li>`).join('')}</ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🕰️ Atemporal · propuestas';c.querySelector('span').textContent='Muestras rápidas: la que escojas se afina';c.hidden=false;await W8(4500)}};
})();
