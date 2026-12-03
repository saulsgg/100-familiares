/* ===================== PIEZAS DE LOS SETS KAIJU (muestra de la entrega 3) =====================
   Iconos animados (formato de animalito, 200×200), auras (formato de AU en auras.js: g(p,D) → {b,f}, viewBox -60..260),
   burbujas (CSS de .bu-… con la cabecita del kaiju en una imagen) y letras (función de entrada como las de WRIN).
   Todo con animaciones SMIL (sirven dentro de una imagen y en Chrome 79). */
const KS=(()=>{const {MIR,f,glowF,star,lin}=KJ;
const RG='repeatCount="indefinite"';
const AN=(at,v,d,kt,x='')=>`<animate attributeName="${at}" values="${v}" dur="${d}s"${kt?` keyTimes="${kt}"`:''} ${RG} ${x}/>`;
const ATR=(ty,v,d,kt,x='')=>`<animateTransform attributeName="transform" type="${ty}" values="${v}" dur="${d}s"${kt?` keyTimes="${kt}"`:''} ${RG} ${x}/>`;
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* los kj-led parpadean */
const leds=(s,d)=>s.replace(/<(\w+)([^<>]*?)class="kj-led"\/>/g,(m,t,a)=>`<${t}${a}class="kj-led">${AN('opacity','1;1;.25;1',d||1.1,'0;.5;.6;1')}</${t}>`);
/* respirar: escala desde los pies */
const breath=(s,cx,cy,d,k)=>`<g transform="translate(${cx} ${cy})"><g>${ATR('scale',`1 1;${1+k*.5} ${1+k};1 1`,d)}<g transform="translate(${-cx} ${-cy})">${s}</g></g></g>`;
/* vapor: bolitas que suben y se deshacen */
const steam=(x,y,dx,dy,d,beg,r,c)=>`<circle cx="${x}" cy="${y}" r="${r||3}" fill="${c||'#fff'}" opacity="0">${AN('cx',`${x};${x+dx}`,d,'',`begin="${beg}s"`)}${AN('cy',`${y};${y+dy}`,d,'',`begin="${beg}s"`)}${AN('r',`${r||3};${(r||3)*2.6}`,d,'',`begin="${beg}s"`)}${AN('opacity','0;.75;0',d,'0;.25;1',`begin="${beg}s"`)}</circle>`;

/* ===================== ICONOS ANIMADOS ===================== */
const RO={d:6,k:'0;.64;.67;.86;.89;1'};                         /* ruge 1 vez cada 6 s */
const onR=v=>AN('opacity',v?'0;0;1;1;0;0':'1;1;0;0;1;1',RO.d,RO.k);
const ring=p=>`<circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="6"/>`;
function lavaIcon(p){const L=KJ.lava;
 const mouth=`<g>${L.mouth(p,0)}${onR(0)}</g><g opacity="0">${L.mouth(p,1)}${onR(1)}</g>`;
 let art=L.full(p,{mouth});
 art=art.replace('<g class="kj-head">',`<g class="kj-head">${ATR('rotate','0 120 120;0 120 120;-5 120 120;-5 120 120;0 120 120;0 120 120',RO.d,RO.k)}`);
 art=art.replace('class="kj-glow">',`class="kj-glow">${AN('opacity','.5;.95;.5;.95;.5;1;1;.5',RO.d,'0;.16;.32;.48;.64;.68;.86;1')}`);
 const waves=`<g opacity="0">${onR(1)}<g stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round">${[0,1].map(i=>`<path d="M${84-i*12} ${128+i*2} q${-10-i*6} ${-14-i*6} 0 ${-30-i*10}"/><path d="M${156+i*12} ${128+i*2} q${10+i*6} ${-14-i*6} 0 ${-30-i*10}"/>`).join('')}</g>
  <g fill="#ff8a1a" opacity=".9">${[0,1,2,3,4].map(i=>`<circle cx="${110+i*5}" cy="136" r="4">${AN('cy','136;136;136;190;190;136',RO.d,RO.k)}${AN('cx',`${110+i*5};${110+i*5};${110+i*5};${70+i*25};${70+i*25};${110+i*5}`,RO.d,RO.k)}</circle>`).join('')}</g></g>`;
 const st=[0,1.1].map(b=>steam(112,98,-10,-34,2.2,b,2.6)+steam(128,98,10,-34,2.2,b+.4,2.6)).join('')+steam(120,30,-6,-40,2.6,.6,4,'#ffe7c0')+steam(150,40,8,-40,2.6,1.9,3.4,'#ffe7c0');
 const bg=`<defs><linearGradient id="${p}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13082a"/><stop offset="1" stop-color="#4a1640"/></linearGradient>${glowF(p+'lv',4)}<clipPath id="${p}c"><circle cx="100" cy="100" r="93"/></clipPath></defs>
  <rect width="200" height="200" fill="url(#${p}sk)"/>${star(28,40,3,'#fff')}${star(176,30,2.4,'#fff')}${star(150,58,2,'#ffd23f')}
  <path d="M-10 200 L56 128 L72 134 L86 122 L170 200Z" fill="#2a0f3a"/><path d="M64 128 L72 134 L82 126 L84 144 L74 158 L68 142Z" fill="#ff6a1a" filter="url(#${p}lv)">${AN('opacity','.6;1;.6',1.8)}</path>
  <g opacity="0">${AN('opacity','0;0;.9;0;0',RO.d,'0;.66;.7;.9;1')}<circle cx="72" cy="122" r="10" fill="#ff8a1a" filter="url(#${p}lv)">${AN('cy','122;122;80;60;60',RO.d,'0;.66;.75;.9;1')}</circle></g>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}<g clip-path="url(#${p}c)"><rect width="0" height="0"/><g transform="translate(-14 20) scale(.95)">${breath(art+waves+st,120,240,2.4,.03)}</g></g>${ring(p)}</svg>`}
function mecaIcon(p){const M=KJ.meca;
 const jaw=`<g>${M.jaw(0)}${onR(0)}</g><g opacity="0">${M.jaw(1)}${onR(1)}</g>`;
 const visor=`<path d="M90 80 L120 91 L150 80" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-dasharray="7 70">${AN('stroke-dashoffset','77;0',1.4)}</path>
  <path d="M90 80 L120 91 L150 80" stroke="#ff2d3d" stroke-width="12" fill="none" stroke-linecap="round" opacity="0" filter="url(#${p}gw)">${AN('opacity','0;0;1;1;0;0',RO.d,RO.k)}</path>`;
 let art=leds(M.full(p,{jaw,visor}));
 art=art.replace('class="kj-core"/>',`class="kj-core">${AN('r','10;12.5;10',1.2)}</circle>`);
 art=art.replace('class="kj-glow">',`class="kj-glow">${AN('opacity','.35;.7;.35;1;1;.35',RO.d,'0;.3;.6;.68;.86;1')}`);
 const vent=[0,.5].map(b=>steam(82,107,-12,-22,1.4,b+3.9,2.4,'#dfe8f5')+steam(158,107,12,-22,1.4,b+3.9,2.4,'#dfe8f5')).join('');
 const vents=`<g>${vent}</g>`;
 const bg=`<defs><linearGradient id="${p}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1428"/><stop offset="1" stop-color="#22304f"/></linearGradient><clipPath id="${p}c"><circle cx="100" cy="100" r="93"/></clipPath></defs>
  <rect width="200" height="200" fill="url(#${p}sk)"/><g stroke="#3a5a8a" stroke-width="1.2" opacity=".55">${[0,1,2,3,4,5,6].map(i=>`<path d="M${i*34-4} 150 L${100+(i*34-104)*2.2} 210"/>`).join('')}<path d="M0 162 H200 M0 178 H200"/></g>
  <path d="M100 -10 L40 150 L160 150Z" fill="#ff2d3d" opacity=".12">${ATR('rotate','-35 100 -10;35 100 -10;-35 100 -10',5)}</path>
  <circle cx="100" cy="-6" r="10" fill="#ff2d3d">${AN('opacity','1;.3;1',1.25)}</circle>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}<g clip-path="url(#${p}c)"><g transform="translate(-14 20) scale(.95)"><g>${ATR('translate','0 0;0 -1.6;0 0',2.4)}${art}${vents}</g></g></g>${ring(p)}</svg>`}

/* ===================== AURAS (formato de AU: g(p,D) → {b,f}) ===================== */
const halo=(p,D,c,rI,rP,rO,op)=>{const id=p+'h'+D.length;D.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="${rO}"><stop offset="${f(rI/rO)}" stop-color="${c}" stop-opacity="0"/><stop offset="${f(rP/rO)}" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);return `<circle cx="100" cy="100" r="${rO}" fill="url(#${id})"/>`};
const pol=(r,a)=>[f(100+r*Math.sin(a*Math.PI/180)),f(100-r*Math.cos(a*Math.PI/180))];
const AUK={};
AUK.lava={n:'Kaiju «Lava»',em:'',
 g(p,D){D.push(KJ.lava.defs(p),glowF(p+'g2',5),`<linearGradient id="${p}lr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ff6a1a"/><stop offset="1" stop-color="#c81e0a"/></linearGradient>`);
  const T=5,K='0;.62;.66;.88;.92;1',on=v=>AN('opacity',v?'0;0;1;1;0;0':'1;1;0;0;1;1',T,K);
  const crs=[-52,-26,0,26,52].map((a,i)=>{const[x,y]=pol(108,a);return KJ.lava.crystal(p,x,y,[30,38,46,38,30][i],a)}).join('');
  const glow=[-52,-26,0,26,52].map((a,i)=>{const[x,y]=pol(108,a);return KJ.lava.crShape(x,y,[30,38,46,38,30][i],a)}).join('');
  const tail=`<path d="M${pol(116,188).join(' ')} A116 116 0 0 1 ${pol(116,246).join(' ')}" fill="none" stroke="#8a2416" stroke-width="22" stroke-linecap="round"/><path d="M${pol(116,188).join(' ')} A116 116 0 0 1 ${pol(116,246).join(' ')}" fill="none" stroke="#e8553e" stroke-width="15" stroke-linecap="round"/>
   <path d="M${pol(119,192).join(' ')} A119 119 0 0 1 ${pol(119,240).join(' ')}" fill="none" stroke="#a8321f" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
   ${[[206,128,15],[226,128,13],[246,124,12]].map(([a,r,h])=>{const[x,y]=pol(r,a);return KJ.lava.crystal(p,x,y,h,a)}).join('')}`;
  const b=`${halo(p,D,'#ff5a1a',96,108,150,.7)}
   <g fill="#ffc21a" filter="url(#${p}gw)">${AN('opacity','.5;1;.5;1;1;.5',T,'0;.3;.6;.66;.88;1')}${glow}</g>${crs}
   <g>${ATR('rotate','0 100 100;-3 100 100;0 100 100',3)}${tail}</g>
   <circle cx="100" cy="100" r="104" fill="none" stroke="#5a1208" stroke-width="12"/><circle cx="100" cy="100" r="104" fill="none" stroke="url(#${p}lr)" stroke-width="8"/>
   <circle cx="100" cy="100" r="104" fill="none" stroke="#fff1a8" stroke-width="2.6" stroke-dasharray="14 30" stroke-linecap="round">${AN('stroke-dashoffset','0;-88',2.2)}</circle>
   <circle cx="100" cy="100" r="104" fill="none" stroke="#3a0a06" stroke-width="3" stroke-dasharray="6 50" opacity=".7">${AN('stroke-dashoffset','0;-112',4)}</circle>`;
  const head=KJ.lava.head(p+'h',{mouth:`<g>${KJ.lava.mouth(p,0)}${on(0)}</g><g opacity="0">${KJ.lava.mouth(p,1)}${on(1)}</g>`});
  const fire=`<g opacity="0">${on(1)}<path d="M-16 58 Q-40 70 -54 96 Q-30 86 -12 76Z" fill="#ff8a1a" filter="url(#${p}g2)"/><path d="M-14 60 Q-32 72 -44 90 Q-26 82 -12 72Z" fill="#ffd23f"/>
   <g fill="#fff1a8">${[0,1,2].map(i=>`<circle cx="-20" cy="66" r="3">${AN('cx','-20;-20;-20;'+(-44-i*6)+';-20;-20',T,K)}${AN('cy','66;66;66;'+(86+i*6)+';66;66',T,K)}</circle>`).join('')}</g></g>`;
  const claw=(a,s)=>{const[x,y]=pol(104,a);return `<g transform="translate(${x} ${y}) rotate(${a+180}) scale(${s})"><path d="M-14 -16 Q0 -26 14 -16 L12 4 L-12 4Z" fill="#e8553e" stroke="#8a2416" stroke-width="3.6" stroke-linejoin="round"/>
    <g fill="#fff1d6" stroke="#8a2416" stroke-width="2.4" stroke-linejoin="round"><path d="M-12 2 l-2 10 l6 -6z"/><path d="M-2 4 l0 11 l5 -8z"/><path d="M8 2 l4 9 l1 -10z"/></g></g>`};
  const f2=`<g transform="translate(-48 -30) scale(.56)"><g>${ATR('rotate','0 120 120;0 120 120;-8 120 120;-8 120 120;0 120 120;0 120 120',T,K)}${head}</g></g>${fire}${claw(222,1)}${claw(138,1)}`;
  return {b,f:f2}}};
AUK.meca={n:'Mecakaiju',em:'',
 g(p,D){D.push(glowF(p+'gw',4),`<linearGradient id="${p}sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff2d3d" stop-opacity="0"/><stop offset="1" stop-color="#ff2d3d" stop-opacity=".55"/></linearGradient>`);
  const T=5,K='0;.62;.66;.88;.92;1',on=v=>AN('opacity',v?'0;0;1;1;0;0':'1;1;0;0;1;1',T,K);
  const fins=[-60,-30,0,30,60].map((a,i)=>{const[x,y]=pol(110,a),h=[26,32,38,32,26][i];return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-8 0 L-5 ${-h} L7 ${-h*.8} L9 0Z" fill="#9fb2cc" stroke="#24304a" stroke-width="3" stroke-linejoin="round"/><path d="M1 -4 L2 ${-h*.7}" stroke="#ff2d3d" stroke-width="3" stroke-linecap="round">${AN('opacity','1;.2;1',1+i*.15)}</path></g>`}).join('');
  const b=`${halo(p,D,'#ff2d3d',96,106,140,.45)}${fins}
   <path d="M100 100 L${pol(118,0).join(' ')} A118 118 0 0 1 ${pol(118,50).join(' ')}Z" fill="url(#${p}sw)">${ATR('rotate','0 100 100;360 100 100',3)}</path>
   <circle cx="100" cy="100" r="105" fill="none" stroke="#24304a" stroke-width="12"/><circle cx="100" cy="100" r="105" fill="none" stroke="#9fb2cc" stroke-width="8"/>
   <circle cx="100" cy="100" r="105" fill="none" stroke="#5a6d8c" stroke-width="8" stroke-dasharray="4 18">${ATR('rotate','0 100 100;-360 100 100',24)}</circle>
   <circle cx="100" cy="100" r="99" fill="none" stroke="#ff2d3d" stroke-width="2" stroke-dasharray="40 12 4 12">${ATR('rotate','0 100 100;360 100 100',9)}</circle>`;
  const visor=`<path d="M90 80 L120 91 L150 80" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-dasharray="7 70">${AN('stroke-dashoffset','77;0',1.4)}</path>`;
  const head=KJ.meca.head(p+'h',{visor,jaw:`<g>${KJ.meca.jaw(0)}${on(0)}</g><g opacity="0">${KJ.meca.jaw(1)}${on(1)}</g>`});
  const beam=`<g opacity="0">${on(1)}<path d="M-6 6 L-60 -40" stroke="#ff2d3d" stroke-width="9" stroke-linecap="round" filter="url(#${p}gw)"/><path d="M-6 6 L-60 -40" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const ret=`<g transform="translate(168 168)"><g>${ATR('scale','1.4;1.4;.9;1;1;1.4',T,'0;.5;.56;.6;.95;1')}<g fill="none" stroke="#ff2d3d" stroke-width="3"><circle r="12"/><path d="M0 -20 V-8 M0 20 V8 M-20 0 H-8 M20 0 H8"/></g>${AN('opacity','0;0;1;1;0;0',T,'0;.48;.52;.9;.94;1')}</g></g>`;
  const claw=(a)=>{const[x,y]=pol(104,a);return `<g transform="translate(${x} ${y}) rotate(${a+180})"><path d="M-14 -16 L14 -16 L12 4 L-12 4Z" fill="#9fb2cc" stroke="#24304a" stroke-width="3.4" stroke-linejoin="round"/><path d="M-10 -8 H10" stroke="#5a6d8c" stroke-width="2.4"/>
    <g fill="#e6eefa" stroke="#24304a" stroke-width="2.4" stroke-linejoin="round"><path d="M-12 2 l-3 11 l8 -7z"/><path d="M-2 4 l0 12 l6 -9z"/><path d="M8 2 l5 10 l1 -11z"/></g></g>`};
  const f2=`<g transform="translate(-50 -30) scale(.56)"><g>${ATR('rotate','0 120 120;0 120 120;-6 120 120;-6 120 120;0 120 120;0 120 120',T,K)}${leds(head)}</g></g>${beam}${ret}${claw(222)}`;
  return {b,f:f2}}};
const SVGA=(D,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 320 320" overflow="visible"><defs>${D}</defs>${body}</svg>`;
const still=s=>{try{const d=new DOMParser().parseFromString(s,'image/svg+xml');['animate','animateTransform'].forEach(tg=>{const L=d.getElementsByTagName(tg);for(let i=L.length-1;i>=0;i--){const an=L[i],pa=an.parentNode,v=String(an.getAttribute('values')||'').split(';')[0].trim();
  if(v&&pa){if(tg==='animateTransform')pa.setAttribute('transform',(an.getAttribute('type')||'translate')+'('+v+')');else pa.setAttribute(an.getAttribute('attributeName'),v)}pa.removeChild(an)}});return new XMLSerializer().serializeToString(d)}catch(e){return s}};
const url=s=>'url("'+URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}))+'")';
/* registra las auras como clases .aul-kj<k> (igual que auras.js) */
function auraCSS(){let css='';Object.keys(AUK).forEach(k=>{const D=[],g=AUK[k].g('ak'+k,D),dd=D.join(''),b=SVGA(dd,g.b),fr=SVGA(dd,g.f);
  css+=`.aul-kj${k}.auv{--auB:${url(b)};--auF:${url(fr)};--auBs:${url(still(b))};--auFs:${url(still(fr))}}`});return css}
/* ===================== BURBUJAS (CSS de .bu-…; la cabecita del kaiju va en una imagen en ::before) ===================== */
const svgI=(vb,body,ov)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" overflow="${ov?'visible':'hidden'}">${body}</svg>`;
function buHeads(){const T=4.5,K='0;.7;.74;.9;.94;1',on=v=>AN('opacity',v?'0;0;1;1;0;0':'1;1;0;0;1;1',T,K);
 const L=KJ.lava,M=KJ.meca;
 const lava=svgI('30 -2 180 150',`<defs>${L.defs('bl')}</defs>${L.full('bl',{mouth:`<g>${L.mouth('bl',0)}${on(0)}</g><g opacity="0">${L.mouth('bl',1)}${on(1)}</g>`})}`);
 const meca=svgI('58 10 124 132',leds(M.full('bm',{jaw:`<g>${M.jaw(0)}${on(0)}</g><g opacity="0">${M.jaw(1)}${on(1)}</g>`,visor:`<path d="M90 80 L120 91 L150 80" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-dasharray="7 70">${AN('stroke-dashoffset','77;0',1.4)}</path>`})));
 const dragon=svgI('-14 -40 268 116',`<g>${KJ.dragon.head('bd',30,10,1,-14,{})}${ATR('translate','0 0;0 -3;0 0',2.2)}</g><g>${KJ.dragon.head('bd',120,0,1.15,0,{})}${ATR('translate','0 0;0 -3;0 0',2.2,'','begin=".5s"')}</g><g>${KJ.dragon.head('bd',210,10,1,14,{})}${ATR('translate','0 0;0 -3;0 0',2.2,'','begin="1s"')}</g>`);
 const polilla=svgI('0 10 240 220',KJ.polilla.full('bp',{flap:1.6}));
 const simio=svgI('78 24 84 74',KJ.simio.full('bs',{noaxe:1}));
 const ptero=svgI('0 0 240 130',KJ.ptero.full('bt').replace('<g class="kj-wing">',`<g class="kj-wing"><animateTransform attributeName="transform" type="translate" values="0 0;0 6;0 0" dur="1.2s" ${RG}/>`));
 return {lava,meca,dragon,polilla,simio,ptero}}
function buCSS(){const H=buHeads(),u=k=>url(H[k]);const S='.msg.bu-kj',P=' p';
 const head=(k,css)=>`${S}${k}${P}::before{content:'';position:absolute;pointer-events:none;background:${u(k)} center/contain no-repeat;${css}}`;
 return `${S}lava${P}{background:radial-gradient(120px 40px at 20% 0,rgba(255,106,26,.35),transparent),linear-gradient(160deg,#3a1410,#1c0806)!important;color:#ffe9d6!important;box-shadow:inset 0 0 0 2px #ff6a1a,0 0 14px rgba(255,90,20,.45)!important;animation:buLv 2.6s ease-in-out infinite}
 ${S}lava${P}::after{content:'';position:absolute;left:0;top:0;right:0;bottom:0;border-radius:inherit;pointer-events:none;background:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><path d="M0 40 L18 34 L26 44 L44 36 M70 60 L76 46 L92 42 L98 30 M60 0 L64 10 L80 14 M104 60 L110 50 L120 48" stroke="#ff6a1a" stroke-width="1.6" fill="none" opacity=".75"/></svg>')}") 0 0/120px 60px;animation:buLvC 2.6s ease-in-out infinite}
 ${S}lava${P} b{color:#ffb38a!important}
 ${head('lava','left:-24px;top:-36px;width:56px;height:47px')}
 @keyframes buLv{50%{box-shadow:inset 0 0 0 2px #ffb020,0 0 22px rgba(255,120,20,.7)}}@keyframes buLvC{50%{opacity:.45}}
 ${S}meca${P}{background:linear-gradient(170deg,#4a5878,#24304a)!important;color:#eaf1fb!important;box-shadow:inset 0 0 0 2px #9fb2cc,inset 0 -3px 0 #1a2236!important;overflow:hidden}
 ${S}meca${P}::after{content:'';position:absolute;top:0;bottom:0;left:-30%;width:22%;background:linear-gradient(90deg,transparent,rgba(255,45,61,.55),transparent);animation:buMk 2.4s linear infinite;pointer-events:none}
 ${S}meca${P} b{color:#ff8a7a!important}
 ${head('meca','right:-14px;top:-34px;width:42px;height:44px;z-index:2')}
 .msg.bu-kjmeca p{overflow:visible}.msg.bu-kjmeca p>.scan{position:absolute;left:0;right:0;top:0;bottom:0;border-radius:inherit;overflow:hidden;pointer-events:none}
 @keyframes buMk{to{left:110%}}
 ${S}dragon${P}{background:linear-gradient(170deg,#ffe07a,#f2b51f 55%,#d4920e)!important;color:#3a2200!important;box-shadow:inset 0 0 0 2px #7a4a06,0 0 0 0 #7ff3ff!important;animation:buDr 3s steps(1) infinite;margin-top:18px}
 ${S}dragon${P} b{color:#1b4fd0!important}
 ${head('dragon','left:10px;top:-30px;width:96px;height:42px')}
 @keyframes buDr{0%,100%{box-shadow:inset 0 0 0 2px #7a4a06,0 0 0 0 #7ff3ff}88%{box-shadow:inset 0 0 0 2px #7a4a06,0 0 0 3px #7ff3ff,0 0 18px #2fb8ff}91%{box-shadow:inset 0 0 0 2px #7a4a06,0 0 0 0 #7ff3ff}94%{box-shadow:inset 0 0 0 2px #7a4a06,0 0 0 3px #bff6ff,0 0 24px #2fb8ff}}
 ${S}polilla${P}{background:radial-gradient(90px 40px at 80% 10%,rgba(255,255,255,.7),transparent),linear-gradient(160deg,#fff6e6,#ffd9ec)!important;color:#5a2a48!important;box-shadow:0 0 14px rgba(255,220,150,.55)!important}
 ${S}polilla${P}::after{content:'';position:absolute;left:0;top:0;right:0;bottom:0;border-radius:inherit;pointer-events:none;background:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><g fill="#ffb627"><circle cx="8" cy="10" r="1.4"/><circle cx="40" cy="30" r="1.1"/><circle cx="66" cy="8" r="1.3"/></g><g fill="#1fd1c1"><circle cx="26" cy="22" r="1.1"/><circle cx="58" cy="34" r="1.3"/></g></svg>')}") 0 0/80px 40px;animation:buPo 6s linear infinite}
 ${S}polilla${P} b{color:#c2188f!important}
 ${head('polilla','right:-22px;top:-30px;width:52px;height:48px')}
 @keyframes buPo{from{background-position:0 0}to{background-position:80px -40px}}
 ${S}simio${P}{background:linear-gradient(170deg,#5d5468,#2f2838)!important;color:#f3ecf6!important;box-shadow:inset 0 0 0 2px #221b2c,0 3px 0 #1a1420!important;margin-top:16px}
 ${S}simio${P}::after{content:'';position:absolute;right:10px;bottom:6px;width:26px;height:16px;pointer-events:none;background:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 16"><path d="M2 14 L8 8 L6 4 M8 8 L14 10 L18 3 M14 10 L22 13" stroke="#ffb627" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>')}") center/contain no-repeat;animation:buSi 2.2s ease-in-out infinite}
 ${S}simio${P} b{color:#ffb627!important}
 ${head('simio','left:6px;top:-30px;width:44px;height:38px')}
 @keyframes buSi{50%{opacity:.35}}
 ${S}ptero${P}{background:linear-gradient(170deg,#2c6472,#15323b)!important;color:#e6fbf6!important;box-shadow:inset 0 0 0 2px #e8554e,0 0 12px rgba(232,85,78,.35)!important;margin-top:14px}
 ${S}ptero${P} b{color:#ffb627!important}
 ${head('ptero','right:-26px;top:-36px;width:86px;height:46px')}`}

/* ===================== LETRAS (como WRIN: entran con una animación propia y luego se quedan con su estilo) ===================== */
const LCSS=`.w-kjlava .l2-c i{color:#ffd27a;text-shadow:0 0 6px #ff6a1a,0 3px 0 #7a1408,0 0 18px rgba(255,90,20,.55);animation:wkLv 2.8s ease-in-out infinite}
@keyframes wkLv{50%{color:#ffb050;text-shadow:0 0 4px #ff4d1a,0 3px 0 #7a1408,0 0 10px rgba(255,90,20,.35)}}
.w-kjmeca .l2-c i{color:#e6eefa;text-shadow:0 0 3px #ff2d3d,0 2px 0 #24304a,0 0 12px rgba(255,45,61,.5)}
.w-kjdragon .l2-c i{color:#ffe07a;text-shadow:0 0 5px #7ff3ff,0 3px 0 #7a4a06,0 0 16px rgba(47,184,255,.7);animation:wkDr 3.4s steps(1) infinite}
.w-kjdragon .l2-c:nth-child(3n+2) i{animation-delay:-1.1s}.w-kjdragon .l2-c:nth-child(3n) i{animation-delay:-2.2s}
@keyframes wkDr{0%,100%{color:#ffe07a}90%{color:#fff;text-shadow:0 0 8px #bff6ff,0 3px 0 #7a4a06,0 0 24px #2fb8ff}93%{color:#ffe07a}}
.w-kjpolilla .l2-c i{color:#fff6e6;text-shadow:0 0 6px #ffd27a,0 0 14px rgba(255,150,210,.75),0 0 26px rgba(31,209,193,.45);animation:wkPo 3s ease-in-out infinite}
.w-kjpolilla .l2-c:nth-child(2n) i{animation-delay:-1.5s}@keyframes wkPo{50%{text-shadow:0 0 3px #ffd27a,0 0 8px rgba(255,150,210,.5),0 0 14px rgba(31,209,193,.3)}}
.w-kjsimio .l2-c i{color:#e9e2ee;text-shadow:0 3px 0 #221b2c,0 0 8px rgba(255,182,39,.45)}
.w-kjptero .l2-c i{color:#e6fbf6;text-shadow:0 0 5px #e8554e,0 3px 0 #15323b,0 0 14px rgba(255,182,39,.4)}
.wk-fx{position:absolute;left:0;top:0;pointer-events:none;z-index:5}`;
/* ayudantes: las letras de la respuesta, su caja y una capa encima */
const lets=box=>[...box.querySelectorAll('.l2-c')];
const rel=(el,box)=>{const a=el.getBoundingClientRect(),b=box.getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}};
const layer=box=>{if(getComputedStyle(box).position==='static')box.style.position='relative';const d=document.createElement('div');d.className='wk-fx';box.appendChild(d);return d};
const ani=(e,k,o)=>{const a=e.animate(k,Object.assign({fill:'both',easing:'ease-out'},o));return a};
const fin=(ms,fn)=>setTimeout(fn,ms);
function hideAll(L){L.forEach(c=>{c.firstElementChild.style.opacity=0})}
/* Lava: su cabecita sale a la izquierda, ruge y les echa su aliento; cada letra se prende al rojo blanco y se enfría */
function wrLava(box,o){o=o||{};const L=lets(box);if(!L.length)return 0;const F=layer(box),r0=rel(L[0],box),rN=rel(L[L.length-1],box),hh=r0.h*1.15;hideAll(L);
 const hd=document.createElement('div');hd.style.cssText=`position:absolute;left:${r0.x-hh*1.05}px;top:${r0.y+r0.h/2-hh/2}px;width:${hh}px;height:${hh}px`;
 hd.innerHTML=svgI('52 4 136 140',`<defs>${KJ.lava.defs('wl')}</defs>${KJ.lava.full('wl',{roar:1})}`,1);F.appendChild(hd);
 ani(hd,[{transform:'scale(0) rotate(-30deg)',opacity:0},{transform:'scale(1.15) rotate(6deg)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:280});
 const W=rN.x+rN.w-r0.x+40,fl=document.createElement('div');fl.style.cssText=`position:absolute;left:${r0.x-6}px;top:${r0.y-r0.h*.08}px;height:${r0.h*1.16}px;width:${W}px;transform-origin:0 50%;border-radius:0 50% 50% 0;
  background:radial-gradient(60% 60% at 100% 50%,rgba(255,250,200,.95),rgba(255,180,40,.85) 40%,rgba(255,80,20,.6) 70%,transparent),linear-gradient(90deg,rgba(255,120,20,.0),rgba(255,140,30,.65));filter:blur(2px)`;F.appendChild(fl);
 const T0=260,TB=520;ani(fl,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.7},{transform:'scaleX(1)',opacity:0}],{duration:TB+260,delay:T0,easing:'linear'});
 L.forEach((c,i)=>{const r=rel(c,box),t=T0+(r.x-r0.x+r.w*.5)/W*TB*1.0,ch=c.firstElementChild;
  ani(ch,[{opacity:0,color:'#fffbe0',textShadow:'0 0 14px #fff,0 0 28px #ffd23f'},{opacity:1,color:'#fffbe0',textShadow:'0 0 14px #fff,0 0 28px #ffd23f',offset:.15},{opacity:1,color:'#ffd27a',textShadow:'0 0 6px #ff6a1a,0 3px 0 #7a1408,0 0 18px rgba(255,90,20,.55)'}],{duration:900,delay:t,fill:'backwards'}).onfinish=()=>{ch.style.opacity=''};
  for(let k=0;k<3;k++){const e=document.createElement('i');e.style.cssText=`position:absolute;left:${r.x+r.w*(.2+.6*rnd(i*3+k))}px;top:${r.y+r.h*.5}px;width:5px;height:5px;border-radius:50%;background:#ffd23f;box-shadow:0 0 6px #ff6a1a`;F.appendChild(e);
   ani(e,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${(rnd(i+k*7)-.5)*30}px,${-20-rnd(k+i)*26}px)`,opacity:0}],{duration:700,delay:t+60})}});
 const end=T0+TB+900;ani(hd,[{transform:'scale(1)',opacity:1},{transform:'scale(1)',opacity:1,offset:.6},{transform:'scale(0) rotate(20deg)',opacity:0}],{duration:500,delay:end-520,fill:'forwards'});
 fin(end+60,()=>F.remove());return end}
/* Mecakaiju: su cabecita apunta y un láser rojo imprime cada letra de arriba a abajo */
function wrMeca(box){const L=lets(box);if(!L.length)return 0;const F=layer(box),r0=rel(L[0],box),hh=r0.h*1.1;hideAll(L);
 const hd=document.createElement('div');hd.style.cssText=`position:absolute;left:${r0.x-hh*1.1}px;top:${r0.y-hh*.35}px;width:${hh}px;height:${hh}px`;
 hd.innerHTML=svgI('58 10 124 132',KJ.meca.full('wm',{}),1);F.appendChild(hd);ani(hd,[{transform:'translateY(-30px)',opacity:0},{transform:'none',opacity:1}],{duration:260});
 const eye={x:r0.x-hh*.6,y:r0.y-hh*.35+hh*.6};const per=Math.min(150,900/L.length),dur=260;
 L.forEach((c,i)=>{const r=rel(c,box),ch=c.firstElementChild,t=280+i*per;
  ani(ch,[{opacity:1,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0 0 0% 0)'}],{duration:dur,delay:t,easing:'linear',fill:'backwards'}).onfinish=()=>{ch.style.opacity='';ch.style.clipPath=''};
  const ln=document.createElement('i');ln.style.cssText=`position:absolute;left:${r.x-2}px;top:${r.y}px;width:${r.w+4}px;height:3px;background:#ff2d3d;box-shadow:0 0 8px #ff2d3d,0 0 2px #fff`;F.appendChild(ln);
  ani(ln,[{transform:'translateY(0)',opacity:1},{transform:`translateY(${r.h}px)`,opacity:1,offset:.95},{transform:`translateY(${r.h}px)`,opacity:0}],{duration:dur,delay:t,easing:'linear',fill:'both'});
  const bx=r.x+r.w/2-eye.x,by=r.y+r.h/2-eye.y,len=Math.hypot(bx,by),ang=Math.atan2(by,bx)*180/Math.PI;
  const bm=document.createElement('i');bm.style.cssText=`position:absolute;left:${eye.x}px;top:${eye.y}px;width:${len}px;height:2px;transform-origin:0 50%;transform:rotate(${ang}deg);background:linear-gradient(90deg,#ff2d3d,rgba(255,45,61,.25));box-shadow:0 0 6px #ff2d3d`;F.appendChild(bm);
  ani(bm,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:dur,delay:t,fill:'both'})});
 const end=280+L.length*per+dur;ani(hd,[{opacity:1},{opacity:0,transform:'translateY(-20px)'}],{duration:300,delay:end,fill:'forwards'});fin(end+340,()=>F.remove());return end}
/* Dragón del trueno: cada letra la tumba un rayo que se abre en tres */
function wrDragon(box){const L=lets(box);if(!L.length)return 0;const F=layer(box);hideAll(L);
 L.forEach((c,i)=>{const r=rel(c,box),ch=c.firstElementChild,t=60+Math.floor(i/3)*170+(i%3)*45;
  const bolt=document.createElementNS('http://www.w3.org/2000/svg','svg');bolt.setAttribute('width',r.w+40);bolt.setAttribute('height',r.h+90);bolt.style.cssText=`position:absolute;left:${r.x-20}px;top:${r.y-90}px;overflow:visible`;
  const cx=(r.w+40)/2,j=k=>(rnd(i*5+k)-.5)*14;
  bolt.innerHTML=`<path d="M${cx+j(1)} 0 L${cx-6+j(2)} 30 L${cx+5+j(3)} 46 L${cx-3} 66 L${cx-16} ${r.h+70} M${cx-3} 66 L${cx+1} ${r.h+76} M${cx-3} 66 L${cx+16} ${r.h+70}" stroke="#bff6ff" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 4px #2fb8ff) drop-shadow(0 0 10px #2fb8ff)"/>`;F.appendChild(bolt);
  ani(bolt,[{opacity:0},{opacity:1,offset:.1},{opacity:.2,offset:.3},{opacity:1,offset:.45},{opacity:0}],{duration:300,delay:t,easing:'linear'});
  ani(ch,[{opacity:0,transform:'scale(1.4)',color:'#fff',textShadow:'0 0 14px #fff,0 0 30px #2fb8ff'},{opacity:1,transform:'scale(1)',color:'#fff',textShadow:'0 0 14px #fff,0 0 30px #2fb8ff',offset:.3},{opacity:1,transform:'scale(1)',color:'#ffe07a',textShadow:'0 0 5px #7ff3ff,0 3px 0 #7a4a06,0 0 16px rgba(47,184,255,.7)'}],{duration:600,delay:t+40,fill:'backwards'}).onfinish=()=>{ch.style.opacity=''}});
 const end=60+Math.ceil(L.length/3)*170+600;fin(end+40,()=>F.remove());return end}
/* Polilla de luz: una polillita cruza y de su polvo brillante se forman las letras */
function wrPolilla(box){const L=lets(box);if(!L.length)return 0;const F=layer(box),r0=rel(L[0],box),rN=rel(L[L.length-1],box);hideAll(L);
 const W=rN.x+rN.w-r0.x,m=document.createElement('div'),ms=r0.h*.9;m.style.cssText=`position:absolute;left:${r0.x-ms}px;top:${r0.y-ms*.7}px;width:${ms}px;height:${ms}px`;
 m.innerHTML=svgI('0 10 240 220',KJ.polilla.full('wp',{flap:.28}));F.appendChild(m);
 const D=1100;const k=[];for(let i=0;i<=10;i++){const t=i/10;k.push({transform:`translate(${t*(W+ms*1.6)}px,${Math.sin(t*Math.PI*3)*r0.h*.35}px)`,opacity:t>.92?0:1})}ani(m,k,{duration:D,easing:'linear'});
 L.forEach((c,i)=>{const r=rel(c,box),ch=c.firstElementChild,t=(r.x-r0.x+r.w/2)/(W+ms*1.6)*D+80;
  for(let q=0;q<7;q++){const e=document.createElement('i'),col=['#ffd27a','#ff8ac0','#3ff0e0','#fff'][q%4];e.style.cssText=`position:absolute;left:${r.x+r.w/2}px;top:${r.y-r0.h*.2}px;width:4px;height:4px;border-radius:50%;background:${col};box-shadow:0 0 6px ${col}`;F.appendChild(e);
   const tx=(rnd(i*7+q)-.5)*r.w*.9,ty=r.h*(.25+rnd(q+i*3)*.55);ani(e,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${tx}px,${ty}px) scale(.6)`,opacity:1,offset:.7},{transform:`translate(${tx}px,${ty}px) scale(0)`,opacity:0}],{duration:620,delay:t})}
  ani(ch,[{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0)'}],{duration:520,delay:t+240,fill:'backwards'}).onfinish=()=>{ch.style.opacity='';ch.style.filter=''}});
 const end=D+800;fin(end,()=>F.remove());return end}
/* Titán simio: cada letra cae de un golpe (polvo y grietas) y la caja se sacude */
function wrSimio(box,o){const L=lets(box);if(!L.length)return 0;const F=layer(box);hideAll(L);const per=Math.min(120,800/L.length);
 L.forEach((c,i)=>{const r=rel(c,box),ch=c.firstElementChild,t=i*per;
  ani(ch,[{opacity:1,transform:'translateY(-60px) scale(1.5)'},{opacity:1,transform:'translateY(0) scale(1)',offset:.55},{opacity:1,transform:'translateY(0) scale(1.08,.9)',offset:.7},{opacity:1,transform:'none'}],{duration:300,delay:t,easing:'cubic-bezier(.6,0,1,1)',fill:'backwards'}).onfinish=()=>{ch.style.opacity='';ch.style.transform=''};
  const ring=document.createElement('i');ring.style.cssText=`position:absolute;left:${r.x+r.w/2-r.w*.6}px;top:${r.y+r.h-8}px;width:${r.w*1.2}px;height:16px;border-radius:50%;border:3px solid rgba(220,210,200,.8)`;F.appendChild(ring);
  ani(ring,[{transform:'scale(.3)',opacity:0},{transform:'scale(.4)',opacity:1,offset:.01},{transform:'scale(1.3)',opacity:0}],{duration:420,delay:t+165});
  const ck=document.createElementNS('http://www.w3.org/2000/svg','svg');ck.setAttribute('width',r.w);ck.setAttribute('height',14);ck.style.cssText=`position:absolute;left:${r.x}px;top:${r.y+r.h-4}px;overflow:visible`;
  ck.innerHTML=`<path d="M${r.w/2} 0 L${r.w*.3} 8 L${r.w*.18} 13 M${r.w/2} 0 L${r.w*.66} 9 L${r.w*.86} 12" stroke="#ffb627" stroke-width="2.2" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 3px #ff8a1a)"/>`;F.appendChild(ck);
  ani(ck,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.6},{opacity:0}],{duration:1100,delay:t+165})});
 const end=L.length*per+300;if(o&&o.shake)[...Array(Math.min(4,L.length))].forEach((_,k)=>fin(165+k*per*Math.max(1,Math.floor(L.length/4)),()=>ani(o.shake,[{transform:'none'},{transform:'translate(0,4px)'},{transform:'translate(0,-2px)'},{transform:'none'}],{duration:180,fill:'none'})));
 fin(end+1200,()=>F.remove());return end}
/* Pterokaiju: una ráfaga de sus alas trae las letras volando en curva */
function wrPtero(box,o){const L=lets(box);if(!L.length)return 0;const F=layer(box),rN=rel(L[L.length-1],box);hideAll(L);
 /* chillido suave al pasar volando */
 if(!(o&&o.mute))try{window.KF&&KF.SND.screech(.1)}catch(e){}
 L.forEach((c,i)=>{const r=rel(c,box),ch=c.firstElementChild,t=(L.length-1-i)*55;
  const dx=rN.x+rN.w+120-r.x,dy=-90-rnd(i)*40;
  ani(ch,[{opacity:0,transform:`translate(${dx}px,${dy}px) rotate(${120+rnd(i+3)*120}deg) scale(.5)`},{opacity:1,transform:`translate(${dx*.4}px,${dy*.15}px) rotate(${20}deg) scale(.9)`,offset:.55},{opacity:1,transform:'none'}],{duration:520,delay:t,easing:'cubic-bezier(.2,.6,.3,1)',fill:'backwards'}).onfinish=()=>{ch.style.opacity='';ch.style.transform=''};
  const st=document.createElement('i');st.style.cssText=`position:absolute;left:${r.x}px;top:${r.y+r.h*.4}px;width:${r.w*2}px;height:3px;border-radius:3px;background:linear-gradient(90deg,rgba(255,255,255,.8),rgba(232,85,78,0))`;F.appendChild(st);
  ani(st,[{transform:`translate(${dx*.5}px,${dy*.3}px)`,opacity:0},{transform:'translate(10px,0)',opacity:.9,offset:.6},{transform:'translate(30px,0)',opacity:0}],{duration:560,delay:t})});
 const end=(L.length-1)*55+560;fin(end+60,()=>F.remove());return end}
const WRK={lava:wrLava,meca:wrMeca,dragon:wrDragon,polilla:wrPolilla,simio:wrSimio,ptero:wrPtero};
return {AN,ATR,leds,breath,steam,lavaIcon,mecaIcon,AUK,auraCSS,SVGA,still,url,rnd,pol,halo,svgI,buHeads,buCSS,LCSS,WRK};
})();
