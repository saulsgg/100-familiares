/* ===================== AURAS NUEVAS (rediseño paso 4) =====================
   Las 18 auras aprobadas: de rareza mítica y secreta, las de los logros míticos y secretos y las de «Imparable» y
   «Mata gigantes». Muestras: fuente/rediseno/auras.html y auras_nuevas.html (los dibujos son los mismos).
   Cada aura es una imagen SVG animada (solo animaciones SMIL: sirven dentro de una imagen y en Chrome 79) en dos capas:
   atrás del animalito (::before) y enfrente (::after, junto con el emoji en su circulito). Miden 160 % del animalito
   (viewBox -60 -60 320 320; el animalito va de 0 a 200). En modo ligero (.lite) se usa la versión quieta.
   auraCls() (logros.js) le pone la clase «auv» a las que ya tienen dibujo aquí (window.AUV). */
(function(){if(typeof document==='undefined'||!document.head)return;try{
/* ===================== AYUDANTES DE DIBUJO =====================
   Todo se dibuja en un SVG de -60..260 alrededor del animalito (que va de 0 a 200, centro 100,100, radio 96).
   Solo animaciones SMIL (sirven igual dentro de una imagen y en Chrome 79). */
const C=100,R=Math.PI/180,RG='repeatCount="indefinite"';
const f=n=>+(+n).toFixed(2);
const pol=(r,a)=>[f(C+r*Math.sin(a*R)),f(C-r*Math.cos(a*R))];          /* 0° = arriba, va con las manecillas */
const arc=(r,a0,a1)=>{const[x0,y0]=pol(r,a0),[x1,y1]=pol(r,a1);return `M${x0} ${y0}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}`};
const spin=(d,rev)=>`<animateTransform attributeName="transform" type="rotate" from="${rev?360:0} 100 100" to="${rev?0:360} 100 100" dur="${d}s" ${RG}/>`;
const A=(at,v,d,x='')=>`<animate attributeName="${at}" values="${v}" dur="${d}s" ${RG} ${x}/>`;
const AT=(ty,v,d,x='')=>`<animateTransform attributeName="transform" type="${ty}" values="${v}" dur="${d}s" ${RG} ${x}/>`;
const circ=(r,st,w,x='')=>`<circle cx="100" cy="100" r="${r}" fill="none" stroke="${st}" stroke-width="${w}" ${x}/>`;
const star4=(x,y,r,c)=>`<path d="M${x} ${y-r}Q${f(x+r*.18)} ${f(y-r*.18)} ${x+r} ${y}Q${f(x+r*.18)} ${f(y+r*.18)} ${x} ${y+r}Q${f(x-r*.18)} ${f(y+r*.18)} ${x-r} ${y}Q${f(x-r*.18)} ${f(y-r*.18)} ${x} ${y-r}Z" fill="${c}"/>`;
const star5=(x,y,r,c,o)=>{const p=[];for(let i=0;i<10;i++){const a=i*36*R,rr=i%2?r*.45:r;p.push(f(x+rr*Math.sin(a))+' '+f(y-rr*Math.cos(a)))}return `<path d="M${p.join('L')}Z" fill="${c}"${o?` stroke="${o}" stroke-width="2" stroke-linejoin="round"`:''}/>`};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const P=hx(a),Q=hx(b);return '#'+P.map((v,i)=>Math.round(v+(Q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* anillo con los colores corridos (arcoíris) */
const gring=(r,w,cols,n=36)=>{let s='';for(let i=0;i<n;i++){const t=i/n*cols.length,k=Math.floor(t),c=mix(cols[k%cols.length],cols[(k+1)%cols.length],t-k);s+=`<path d="${arc(r,i*360/n-.7,(i+1)*360/n+.7)}" stroke="${c}" stroke-width="${w}" fill="none"/>`}return s};
/* cometa: cabeza arriba y la cola hacia atrás (rev: para los que giran al revés) */
const comet=(r,len,col,w=6,rev,n=9)=>{let s='';const sg=rev?-1:1;for(let i=n-1;i>=0;i--){const a1=-sg*i*len/n,a0=-sg*(i+1)*len/n;s+=`<path d="${sg>0?arc(r,a0,a1+.6):arc(r,a1-.6,a0)}" stroke="${col}" stroke-width="${f(w*(1-i/n*.7))}" stroke-opacity="${f(1-i/n)}" fill="none"/>`}const[x,y]=pol(r,0);return s+`<circle cx="${x}" cy="${y}" r="${w*1.7}" fill="${col}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${w*.75}" fill="#fff"/>`};
/* brillo suave alrededor (degradado, sin desenfoque: más ligero para las teles) */
const halo=(p,D,c,rP=108,rO=145,op=.75,rI=94)=>{const id=p+'h'+D.length;D.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="${rO}"><stop offset="${f(rI/rO)}" stop-color="${c}" stop-opacity="0"/><stop offset="${f(rP/rO)}" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);return `<circle cx="100" cy="100" r="${rO}" fill="url(#${id})"/>`};


const AU={};
AU.mit={n:'Mítico',k:'mit',t:'Arcoíris con cometa',sub:'Aura de rareza: la dan todos los logros míticos',em:'',old:'aura aura-mit',snap:1.1,
 d:'Un anillo <b>arcoíris que gira</b>, un <b>cometa blanco</b> que le da vueltas y <b>estrellitas</b> flotando alrededor que parpadean.',
 g(p,D){const cols=['#ff5ce1','#ffd23f','#3fe0cc','#8b5cf6'];
  const b=`<g>${halo(p,D,'#ff5ce1',108,150,.55)}${A('opacity','.65;1;.65',3)}</g><g opacity=".3">${gring(111,22,cols,24)}${spin(4)}</g><g>${gring(105,12,cols,48)}${spin(4)}</g>${circ(98.5,'#fff',2.5,'opacity=".85"')}`;
  let st='';[[20,134,'#fff'],[80,128,'#ffd23f'],[140,136,'#3fe0cc'],[200,128,'#ff8be8'],[260,136,'#fff'],[320,128,'#ffd23f']].forEach(([a,r,c],i)=>{const[x,y]=pol(r,a);st+=`<g transform="translate(${x} ${y})"><g>${star4(0,0,13,c)}${AT('scale','.3;1.15;.3',1.6,`begin="${-i*.53}s"`)}</g></g>`});
  return{b,f:`<g>${comet(105,95,'#fff',8)}${spin(1.8)}</g><g>${st}${spin(10)}</g>`}}};

AU.sec={n:'Secreto',k:'sec',t:'Eclipse rojo',sub:'Aura de rareza: la dan todos los logros secretos',em:'',old:'aura aura-sec',snap:2.13,
 d:'Un <b>eclipse</b>: aro negro con una corona de <b>fuego rojo</b> que se mueve, <b>brasas</b> que suben y cada rato un <b>relámpago</b> que lo recorre y lo ilumina todo.',
 g(p,D){const cor=(n,r0,amp,sd)=>{const q=[];for(let i=0;i<n*2;i++)q.push(pol(i%2?r0+amp*(.45+.55*rnd(sd+i)):r0,i*180/n).join(' '));return 'M'+q.join('L')+'Z'};
  const gid=p+'cor';D.push(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="140"><stop offset=".68" stop-color="#ffd0d6"/><stop offset=".78" stop-color="#ff2b4d"/><stop offset=".9" stop-color="#b3122e" stop-opacity=".7"/><stop offset="1" stop-color="#5a0010" stop-opacity="0"/></radialGradient>`);
  const kt='keyTimes="0;.86;.88;.9;.92;.94;.96;1"';
  const b=`${halo(p,D,'#ff2b4d',110,150,.6)}<g opacity="0">${halo(p,D,'#ffb3c0',112,165,.8)}${A('opacity','0;0;1;0;0;.8;0;0',2.4,kt)}</g><g><path d="${cor(22,100,34,1)}" fill="url(#${gid})" opacity=".85"/>${spin(24)}</g><g><path d="${cor(17,100,26,9)}" fill="url(#${gid})"/>${spin(17,1)}${A('opacity','.55;.95;.6;1;.55',1.1)}</g>
   ${circ(103,'#14000a',10)}${circ(108.5,'#ff2b4d',2.5)}${circ(97.5,'#b3122e',2.5)}<g opacity="0">${circ(103,'#ff6b81',4)}${A('opacity','0;0;1;0;0;.8;0;0',2.4,kt)}</g>`;
  const bolt=(a0,a1,sd)=>{const q=[],n=Math.round((a1-a0)/9);for(let i=0;i<=n;i++)q.push(pol(i%2?98+rnd(sd+i)*6:114+rnd(sd+i)*12,a0+(a1-a0)*i/n).join(' '));const d='M'+q.join('L');
   return `<path d="${d}" stroke="#ff2b4d" stroke-width="13" opacity=".55" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#ff6b81" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="3.4" fill="none" stroke-linejoin="round"/>`};
  let em='';for(let i=0;i<9;i++){const[x,y]=pol(114+rnd(i+3)*10,70+i*27),d=f(1.8+rnd(i+7)*1.4),bg=-f(rnd(i+11)*2.5);em+=`<circle r="${f(1.8+rnd(i)*1.8)}" fill="${i%3?'#ff4d6d':'#ffb020'}" opacity="0">${AT('translate',`${x} ${y};${f(x+(x-100)*.15)} ${f(y-48)}`,d,`begin="${bg}s"`)}${A('opacity','0;1;0',d,`begin="${bg}s"`)}</circle>`}
  return{b,f:`<g opacity="0">${bolt(15,150,2)}${A('opacity','0;0;1;0;0;0;0;0',2.4,kt)}</g><g opacity="0">${bolt(195,325,5)}${A('opacity','0;0;0;0;0;1;0;0',2.4,kt)}</g>${em}`}}};

AU.rompe={n:'Rompe ruletas',lg:'Rompe la ruleta',em:'🎡',t:'Ruleta que truena',snap:2.0,
 d:'El aro es una <b>ruleta con foquitos</b> que gira rapidísimo; cada rato se le hace una <b>grieta</b>, truena y le saltan <b>pedacitos</b>.',
 g(p,D){const cols=['#ff5c9a','#ffd23f','#3fe0cc','#5b8cff'];let seg='',b1='',b2='';
  for(let i=0;i<8;i++){seg+=`<path d="${arc(106,i*45,(i+1)*45+.6)}" stroke="${cols[i%4]}" stroke-width="13" fill="none"/>`;const[x,y]=pol(106,i*45);if(i%2)b1+=`<circle cx="${x}" cy="${y}" r="3.6" fill="#fff"/>`;else b2+=`<circle cx="${x}" cy="${y}" r="3.6" fill="#fff"/>`}
  const b=`${halo(p,D,'#ff5c9a',110,148,.55)}<g>${seg}${circ(99.5,'#2a0f3a',2.5)}${circ(112.5,'#2a0f3a',2.5)}<g>${b1}${A('opacity','1;.25;1',.5)}</g><g>${b2}${A('opacity','.25;1;.25',.5)}</g>${spin(1.6)}</g>`;
  const P=(r,a)=>pol(r,a).join(' '),[cx,cy]=pol(108,130);
  const shard=(a,dist,c,i)=>{const[x1,y1]=pol(108+dist,a),k='keyTimes="0;.62;.85;1"';return `<g opacity="0">${A('opacity','0;0;1;1;0',3,'keyTimes="0;.62;.63;.8;1"')}<g>${AT('translate',`${cx} ${cy};${cx} ${cy};${x1} ${y1};${x1} ${y1}`,3,k)}<g>${AT('rotate',`0;0;${200+i*80};${200+i*80}`,3,k)}<path d="M-7 -6L8 -2L-1 8Z" fill="${c}" stroke="#2a0f3a" stroke-width="1.8" stroke-linejoin="round"/></g></g></g>`};
  return{b,f:`<g opacity="0">${A('opacity','0;0;1;1;0',3,'keyTimes="0;.62;.64;.86;1"')}<path d="M${[[90,130],[98,125],[104,133],[110,127],[118,134],[125,129]].map(([r,a])=>P(r,a)).join('L')}" stroke="#2a0f3a" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M${[[90,130],[98,125],[104,133],[110,127],[118,134],[125,129]].map(([r,a])=>P(r,a)).join('L')}" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M${P(104,133)}L${P(110,141)}L${P(116,139)}" stroke="#fff" stroke-width="2.2" fill="none"/></g>
   <g opacity="0">${A('opacity','0;0;1;0;0',3,'keyTimes="0;.62;.63;.74;1"')}${star4(cx,cy,26,'#fff')}<circle cx="${cx}" cy="${cy}" r="10" fill="#fff"/></g>${shard(106,46,'#ff5c9a',0)}${shard(130,54,'#ffd23f',1)}${shard(154,42,'#3fe0cc',2)}`}}};

AU.invicto={n:'Invicto',lg:'Gana 5 partidas seguidas',em:'🛡️',t:'Escudo de racha',snap:1.3,
 d:'Un <b>escudo de energía</b> azul y dorado (un panal que late), un <b>brillo</b> que lo recorre y las <b>5 estrellas</b> de la racha que se encienden una tras otra.',
 g(p,D){const hid=p+'hex';D.push(`<pattern id="${hid}" patternUnits="userSpaceOnUse" width="15" height="26"><path d="M7.5 0L15 4.33V13L7.5 17.32L0 13V4.33Z M7.5 17.32V26" fill="none" stroke="#9db8ff" stroke-width="1.3"/></pattern>`);
  const b=`${halo(p,D,'#3b6dff',110,150,.65)}<g>${circ(116,`url(#${hid})`,24)}${A('opacity','.2;.8;.2',2.4)}</g>${circ(104,'#3b6dff',8)}${circ(110,'#ffd23f',4.5)}${circ(99,'#ffe27a',2)}`;
  let st='';for(let i=0;i<5;i++){const[x,y]=pol(128,i*72),bg=`begin="${f(i*.5-2.5)}s"`,k='keyTimes="0;.1;.28;1"';st+=`<g transform="translate(${x} ${y})"><g>${star5(0,0,13,'#ffd23f','#7a5200')}${AT('scale','.85;1.4;.85;.85',2.5,k+' '+bg)}${A('opacity','.5;1;.6;.5',2.5,k+' '+bg)}</g></g>`}
  return{b,f:`<g><path d="${arc(110,0,40)}" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="${arc(104,0,30)}" stroke="#d6e2ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>${spin(2.2)}</g><g>${st}${spin(14)}</g>`}}};

AU.perfecto={n:'Perfecto',lg:'Gana sin ni una ✕',em:'💯',t:'Círculo perfecto',snap:1.8,
 d:'Un <b>aro de oro</b> que se dibuja solito, sin un solo error; al cerrarse <b>revientan estrellitas</b> de colores. Detrás, un arcoíris suave que gira.',
 g(p,D){const cols=['#ff5c9a','#ffd23f','#5fe06a','#3fe0cc','#8b5cf6'],L=f(2*Math.PI*104),kt='keyTimes="0;.5;.85;1"';
  const b=`${halo(p,D,'#ffd23f',108,148,.45)}<g opacity=".35">${gring(110,20,cols,30)}${spin(2.4)}</g><g>${gring(113,3,cols,40)}${spin(2.4,1)}</g>${circ(104,'#fff',3,'opacity=".35"')}`;
  const draw=(c,w)=>`<circle cx="100" cy="100" r="104" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${L} ${L+20}" stroke-linecap="round">${A('stroke-dashoffset',`${L};0;0;0`,3,kt)}${A('opacity','1;1;1;0',3,kt)}</circle>`;
  let bu='';for(let i=0;i<8;i++){const a=i*45+22.5,[x0,y0]=pol(106,a),[x1,y1]=pol(146,a);bu+=`<g opacity="0">${A('opacity','0;0;1;0;0',3,'keyTimes="0;.5;.52;.8;1"')}<g>${AT('translate',`${x0} ${y0};${x0} ${y0};${x1} ${y1};${x1} ${y1}`,3,'keyTimes="0;.5;.8;1"')}${star4(0,0,12,cols[i%5])}</g></g>`}
  return{b,f:`<g transform="rotate(-90 100 100)">${draw('#9a6400',10)}${draw('#ffd23f',6.5)}${draw('#fff3c4',2)}</g><g>${AT('rotate','0 100 100;360 100 100;360 100 100',3,'keyTimes="0;.5;1"')}<g>${A('opacity','1;1;0;0',3,'keyTimes="0;.5;.51;1"')}${star4(100,-4,10,'#fff')}</g></g>${bu}`}}};

AU.gente={n:'Y la gente dijo…',lg:'200 puntos en la Ronda Relámpago',em:'📣',t:'Ola de aplausos',snap:.9,
 d:'Alrededor salta un <b>ecualizador</b> como de bocina, salen <b>ondas de sonido</b> turquesa y rosa y revienta <b>confeti</b>, como cuando el público grita.',
 g(p,D){let w='';['#3fe0cc','#ff5c9a','#3fe0cc'].forEach((c,i)=>{const bg=`begin="${-i*.6}s"`;w+=`<circle cx="100" cy="100" r="104" fill="none" stroke="${c}" opacity="0">${A('r','104;152',1.8,bg)}${A('stroke-width','7;1',1.8,bg)}${A('opacity','.85;0',1.8,bg)}</circle>`});
  let eq='';for(let i=0;i<32;i++){const h1=4+rnd(i)*6,h2=14+rnd(i+40)*14,d=f(.45+rnd(i+80)*.5);eq+=`<g transform="rotate(${i*11.25} 100 100)"><line x1="100" y1="-13" x2="100" y2="${f(-13-h1)}" stroke="${i%2?'#ff5c9a':'#3fe0cc'}" stroke-width="4.5" stroke-linecap="round">${A('y2',`${f(-13-h1)};${f(-13-h2)};${f(-13-h1)}`,d)}</line></g>`}
  const b=`${halo(p,D,'#3fe0cc',108,150,.5)}${w}${eq}${circ(104,'#3fe0cc',7)}${circ(98.5,'#ff5c9a',2.5)}`;
  let cf='';for(let i=0;i<9;i++){const a=-80+i*20,[x0,y0]=pol(108,a),[x1,y1]=pol(150,a),c=['#ffd23f','#ff5c9a','#3fe0cc','#fff'][i%4],bg=`begin="${-f(rnd(i)*1.6)}s"`;
   cf+=`<g opacity="0">${A('opacity','0;1;1;0',1.6,`keyTimes="0;.1;.6;1" ${bg}`)}<g>${AT('translate',`${x0} ${y0};${x1} ${y1};${x1} ${f(y1+26)}`,1.6,`keyTimes="0;.45;1" ${bg}`)}<rect x="-3" y="-5" width="6" height="10" rx="1.5" fill="${c}">${AT('rotate',`0;${i%2?360:-360}`,.8)}</rect></g></g>`}
  return{b,f:cf}}};

AU.remontada={n:'Remontada imposible',lg:'Gana yendo 200 puntos abajo',em:'🚀',t:'Despegue',snap:.5,
 d:'Abajo salen <b>llamas verdes y doradas</b> como de cohete, a los lados <b>flechitas que suben</b> y caen chispas: todo va de abajo hacia arriba, como la remontada.',
 g(p,D){const fg=p+'fl';D.push(`<linearGradient id="${fg}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6b0"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".72" stop-color="#22c55e"/><stop offset="1" stop-color="#22c55e" stop-opacity="0"/></linearGradient>`);
  let fl='';[[146,30],[162,44],[180,60],[198,44],[214,30],[171,32],[189,32]].forEach(([a,l],i)=>{fl+=`<g transform="rotate(${a} 100 100)"><g transform="translate(100 -4)"><path d="M-14 0Q-11 ${f(-l*.45)} 0 ${-l}Q11 ${f(-l*.45)} 14 0Z" fill="url(#${fg})">${AT('scale','1 1;1.1 1.3;.9 .85;1 1.15;1 1',f(.45+rnd(i)*.3))}</path></g></g>`});
  const b=`${halo(p,D,'#22c55e',108,148,.5)}${fl}${circ(110,'#22c55e',4)}${circ(104,'#ffd23f',6)}${circ(99,'#0b3d1e',2.5)}`;
  let ch='';for(const s of[-1,1])for(let i=0;i<3;i++){const x=100+s*128,bg=`begin="${-i*.6}s"`;ch+=`<g opacity="0">${A('opacity','0;1;1;0',1.8,`keyTimes="0;.2;.7;1" ${bg}`)}<g>${AT('translate',`${x} 170;${x} 30`,1.8,bg)}<path d="M-9 5L0 -5L9 5" fill="none" stroke="#ffd23f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g></g>`}
  let sp='';for(let i=0;i<7;i++){const a=158+i*7.5,[x0,y0]=pol(134,a),[x1,y1]=pol(162,a+(rnd(i)-.5)*24),d=f(.9+rnd(i+5)*.6),bg=`begin="${-f(rnd(i+9))}s"`;sp+=`<circle r="2.3" fill="#fff6b0" opacity="0">${AT('translate',`${x0} ${y0};${x1} ${y1}`,d,bg)}${A('opacity','1;0',d,bg)}</circle>`}
  return{b,f:ch+sp}}};

AU.luz={n:'Velocidad luz',lg:'Gana el botón en menos de 0.14 s',em:'💫',t:'Estela de luz',snap:1.67,
 d:'Tres <b>rayos de luz</b> le dan vueltas a toda velocidad, el centro <b>brilla y late</b> y cada rato sale un <b>destello</b> de rayitos.',
 g(p,D){const b=`<g>${halo(p,D,'#fff3b0',104,155,.85)}${A('opacity','.45;1;.45',.8)}</g>${circ(108,'#ffd23f',2.5)}${circ(103,'#fffbe6',4.5)}`;
  let ry='';for(let i=0;i<12;i++){const[x0,y0]=pol(114,i*30+15),[x1,y1]=pol(i%2?140:154,i*30+15);ry+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${i%2?'#ffd23f':'#fff'}" stroke-width="3" stroke-linecap="round"/>`}
  return{b,f:`<g><g>${comet(110,120,'#fff',7)}${spin(.7)}</g></g><g transform="rotate(130 100 100)"><g>${comet(119,100,'#ffd23f',6)}${spin(1.05)}</g></g><g transform="rotate(250 100 100)" opacity=".85"><g>${comet(128,80,'#fff6c8',4.5)}${spin(1.4)}</g></g><g opacity="0">${A('opacity','0;0;1;0',2,'keyTimes="0;.8;.83;1"')}${ry}</g>`}}};

AU.travieso={n:'Travieso',lg:'Tócale al botón antes del ¡YA! 60 veces',em:'🔧',t:'Bengalita',snap:.4,
 d:'Como una <b>bengala</b> de fiesta (igual que Chispita): un aro de colores que gira y no deja de <b>chisporrotear</b> chispas doradas, rosas y blancas.',
 g(p,D){const cols=['#4fd8a4','#ffd23f','#ff4d6d','#3fc6ff'];
  const b=`${halo(p,D,'#ff4fa3',108,146,.55)}<g>${gring(104,8,cols,40)}${spin(1.4)}</g>${circ(98.5,'#fff',2,'opacity=".8"')}`;
  let sp='';for(let i=0;i<24;i++){const a=f(rnd(i)*360),d=f(.45+rnd(i+30)*.45),bg=`begin="${-f(rnd(i+60)*.9)}s"`,c=['#ffd23f','#fff','#ff4fa3','#fff6b0'][i%4],L=6+rnd(i+90)*8;
   sp+=`<g transform="rotate(${a} 100 100)"><line x1="100" y1="-8" x2="100" y2="${f(-8-L)}" stroke="${c}" stroke-width="2.6" stroke-linecap="round" opacity="0">${AT('translate','0 0;0 -34',d,bg)}${A('opacity','1;1;0',d,bg)}</line></g>`}
  let tw='';for(let i=0;i<6;i++){const[x,y]=pol(128+rnd(i+5)*14,i*60+20);tw+=`<g transform="translate(${x} ${y})"><g>${star4(0,0,7,i%2?'#fff':'#ffd23f')}${AT('scale','0;1;0',f(.5+rnd(i)*.4),`begin="${-f(rnd(i+3))}s"`)}</g></g>`}
  return{b,f:sp+tw}}};

AU.gemelos={n:'Gemelos',lg:'Tocar el botón en el mismo milisegundo que alguien del otro equipo',em:'👯',sec:1,t:'Espejo',snap:.1,
 d:'El aro es <b>mitad rosa y mitad turquesa</b>. Dos <b>esferas</b> le dan vuelta en sentidos contrarios con su estela y, cuando <b>se encuentran al mismo tiempo</b> arriba o abajo, revientan en un destello blanco.',
 g(p,D){D.push(`<clipPath id="${p}cl"><rect x="-60" y="-60" width="160" height="320"/></clipPath><clipPath id="${p}cr"><rect x="100" y="-60" width="160" height="320"/></clipPath>`);
  const b=`<g><g clip-path="url(#${p}cl)">${halo(p,D,'#ff5ce1',108,150,.6)}</g><g clip-path="url(#${p}cr)">${halo(p,D,'#00e5ff',108,150,.6)}</g><path d="${arc(105,180,360)}" stroke="#ff5ce1" stroke-width="9" fill="none"/><path d="${arc(105,0,180)}" stroke="#00e5ff" stroke-width="9" fill="none"/><circle cx="${pol(105,0)[0]}" cy="${pol(105,0)[1]}" r="4" fill="#fff"/><circle cx="${pol(105,180)[0]}" cy="${pol(105,180)[1]}" r="4" fill="#fff"/>${spin(6)}</g>${circ(98.5,'#fff',2,'opacity=".8"')}`;
  const orb=(c,rev)=>{let s='';for(let k=4;k>=1;k--){const[x,y]=pol(119,(rev?1:-1)*k*9);s+=`<circle cx="${x}" cy="${y}" r="${f(7-k*1.2)}" fill="${c}" opacity="${f(.6-k*.12)}"/>`}const[x,y]=pol(119,0);return `<g>${s}<circle cx="${x}" cy="${y}" r="15" fill="${c}" opacity=".3"/><circle cx="${x}" cy="${y}" r="7.5" fill="${c}"/><circle cx="${x}" cy="${y}" r="3.2" fill="#fff"/>${spin(3,rev)}</g>`};
  const fl=(a,bg)=>{const[x,y]=pol(119,a),k=`keyTimes="0;.14;1" begin="${bg}s"`;return `<g opacity="0">${A('opacity','1;0;0',3,k)}<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#fff" stroke-width="4">${A('r','6;34;34',3,k)}</circle>${star4(x,y,22,'#fff')}</g>`};
  return{b,f:orb('#ff5ce1')+orb('#00e5ff',1)+fl(0,0)+fl(180,-1.5)}}};

AU.tigres={n:'Tres tristes tigres',lg:'Tocar el botón en exactamente 0.333 s',em:'🐯',sec:1,t:'Zarpazo',snap:1.05,
 d:'Un aro con <b>rayas de tigre</b> que gira y, cada rato, <b>tres zarpazos</b> que se marcan uno tras otro, separados justo <b>0.333 s</b>, como el logro.',
 g(p,D){let sv='';for(let i=0;i<24;i++){const a=i*15+rnd(i)*5,w=3+rnd(i+7)*2.5,out=i%2,r0=out?113:99,r1=out?100+rnd(i+3)*4:112-rnd(i+3)*4;
   sv+=`<path d="M${pol(r0,a-w)}Q${pol((r0+r1)/2,a+w*.2)} ${pol(r1,a+w*.6)}Q${pol((r0+r1)/2,a+w*1.1)} ${pol(r0,a+w)}Z" fill="#1a1a1a"/>`}
  const b=`${halo(p,D,'#ff8a00',110,150,.6)}<g>${circ(106,'#ff8a00',14)}${circ(103,'#ffb347',3,'opacity=".8"')}${sv}${spin(6)}</g>${circ(114.5,'#ffd23f',2)}${circ(98.5,'#1a1a1a',3)}`;
  const T=2.6;let cl='';for(let i=0;i<3;i++){const t0=.3+i*.333,k1=f(t0/T),k2=f((t0+.09)/T),k3=f(1.8/T),k4=f(2.1/T),sx=176+i*21,sy=32+i*7,ex=134+i*21,ey=158+i*7,mx=(sx+ex)/2,my=(sy+ey)/2,L=Math.hypot(ex-sx,ey-sy),nx=(ey-sy)/L,ny=-(ex-sx)/L;
   const d=`M${sx} ${sy}Q${f(mx+nx*24)} ${f(my+ny*24)} ${ex} ${ey}Q${f(mx+nx*5)} ${f(my+ny*5)} ${sx} ${sy}Z`;
   cl+=`<g opacity="0">${A('opacity','0;0;1;1;0;0',T,`keyTimes="0;${k1};${f(k1+.005)};${k3};${k4};1"`)}<g transform="translate(${sx} ${sy})"><g>${AT('scale','0;0;1;1',T,`keyTimes="0;${k1};${k2};1"`)}<g transform="translate(${-sx} ${-sy})"><path d="${d}" fill="#ff8a00" stroke="#ff8a00" stroke-width="12" stroke-linejoin="round" opacity=".45"/><path d="${d}" fill="#fff" stroke="#ff8a00" stroke-width="3.5" stroke-linejoin="round"/></g></g></g></g>`}
  return{b,f:cl}}};

AU.filo={n:'Al filo',lg:'Atinar en el último segundo de la última ronda y ganar',em:'🗡️',sec:1,t:'Último segundo',snap:2.55,
 d:'Un aro delgado como <b>navaja</b> con un brillo que corre; alrededor, <b>12 marquitas de reloj</b> se van apagando y, en el último segundo, un <b>corte</b> rojo y blanco atraviesa todo.',
 g(p,D){const T=3;let tk='';for(let i=0;i<12;i++){const[x0,y0]=pol(115,i*30),[x1,y1]=pol(125,i*30),o=f(.8*(i+1)/12);tk+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${i>=9?'#ff1744':'#fff'}" stroke-width="4.5" stroke-linecap="round">${A('opacity','1;1;.12;.12;1',T,`keyTimes="0;${f(o-.006)};${o};.97;1"`)}</line>`}
  const b=`${halo(p,D,'#ff1744',106,148,.55)}<g opacity="0">${halo(p,D,'#ff1744',110,160,.9)}${A('opacity','0;0;1;0;0',T,'keyTimes="0;.8;.82;.92;1"')}</g>${circ(104,'#fff',3.5)}${circ(108.5,'#ff1744',1.6)}${circ(99.5,'#ff1744',1.6,'opacity=".7"')}${tk}`;
  const sl=[['#ff1744',13,.6],['#fff',4,1]].map(([c,w,o])=>`<path d="M-24 214L224 -14" pathLength="100" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round" stroke-dasharray="100 120">${A('stroke-dashoffset','100;100;0;0',T,'keyTimes="0;.8;.83;1"')}</path>`).join('');
  let sp='';for(let i=0;i<8;i++){const t=(i+1)/9,x=-24+248*t,y=214-228*t,s=i%2?1:-1,dx=f(s*(14+rnd(i)*12)*.68),dy=f(s*(14+rnd(i)*12)*.74);sp+=`<line x1="0" y1="0" x2="${f(dx*.3)}" y2="${f(dy*.3)}" stroke="${i%3?'#fff':'#ff1744'}" stroke-width="2.6" stroke-linecap="round">${AT('translate',`${f(x)} ${f(y)};${f(x)} ${f(y)};${f(x+dx)} ${f(y+dy)};${f(x+dx)} ${f(y+dy)}`,T,'keyTimes="0;.82;.92;1"')}</line>`}
  return{b,f:`<g>${comet(104,50,'#fff',4,0,6)}${spin(.9)}</g><g opacity="0">${A('opacity','0;0;1;1;0;0',T,'keyTimes="0;.8;.805;.86;.94;1"')}${sl}${sp}</g>`}}};

AU.destino={n:'Ruleta del destino',lg:'Romper la ruleta y que caiga en ×4',em:'🔮',sec:1,t:'Rueda del destino',snap:2.6,
 d:'Un aro de <b>noche con estrellas</b> que giran, rodeado por una <b>rueda dorada</b> con marcas que gira al revés; un <b>×4</b> dorado (siempre derecho) le da la vuelta y cada rato todo da un <b>pulso de oro</b>.',
 g(p,D){let sz='';for(let i=0;i<26;i++){const[x,y]=pol(101+rnd(i)*14,rnd(i+50)*360);sz+=`<circle cx="${x}" cy="${y}" r="${f(.8+rnd(i+20)*1.4)}" fill="${i%4?'#fff':'#ffd23f'}">${A('opacity','.2;1;.2',f(1+rnd(i+70)*1.5),`begin="${-f(rnd(i+33)*2)}s"`)}</circle>`}
  let tk='';for(let i=0;i<16;i++){const[x0,y0]=pol(119,i*22.5),[x1,y1]=pol(i%2?123:128,i*22.5);tk+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#ffd23f" stroke-width="${i%2?1.6:2.8}" stroke-linecap="round"/>`}
  const b=`${halo(p,D,'#6a1bff',110,155,.75)}${circ(108,'#14002e',17)}<g>${sz}${spin(22)}</g><g>${comet(108,70,'#ffd23f',3.5)}${spin(2.6)}</g>${circ(116.5,'#c9a8ff',1.2,'opacity=".5"')}<g>${circ(119,'#ffd23f',2.4)}${tk}${spin(16,1)}</g>${circ(99.5,'#ffd23f',2.2)}
   <circle cx="100" cy="100" r="112" fill="none" stroke="#ffd23f" stroke-width="8" opacity="0">${A('r','112;112;152',4,'keyTimes="0;.93;1"')}${A('opacity','0;0;1;0',4,'keyTimes="0;.93;.94;1"')}</circle><g opacity="0">${halo(p,D,'#ffd23f',110,160,.7)}${A('opacity','0;0;.9;0',4,'keyTimes="0;.93;.95;1"')}</g>`;
  const[x,y]=pol(138,0),[sx,sy]=pol(136,120),[tx,ty]=pol(136,240);
  return{b,f:`<g>${spin(7)}<g transform="translate(${x} ${y})"><g>${AT('rotate','0;-360',7)}<circle r="19" fill="#3a1066" stroke="#ffd23f" stroke-width="3"/><text y="7.4" text-anchor="middle" font-family="Lilita One,Rubik,Arial Black,sans-serif" font-weight="900" font-size="21" fill="#ffd23f">×4</text></g></g>${star4(sx,sy,7,'#ffd23f')}${star4(tx,ty,7,'#c9a8ff')}</g>`}}};

AU.imparable={n:'Imparable',lg:'Gana el botón 5 veces seguidas en una partida',em:'🔥',r:'leg',t:'Racha de fuego',snap:2.1,
 d:'Un <b>aro de fuego</b> con llamitas que bailan y, arriba, <b>5 botoncitos</b> que se prenden uno tras otro (las 5 seguidas); con el quinto, el aro da un <b>fogonazo</b>.',
 g(p,D){const fg=p+'fl';D.push(`<linearGradient id="${fg}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff1a8"/><stop offset=".4" stop-color="#ffb020"/><stop offset=".8" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></linearGradient>`);
  let fl='';for(let i=0;i<14;i++){const a=i*360/14+12,l=17+rnd(i)*12;fl+=`<g transform="rotate(${f(a)} 100 100)"><g transform="translate(100 -2)"><path d="M-8 0Q-6 ${f(-l*.45)} 0 ${f(-l)}Q6 ${f(-l*.45)} 8 0Z" fill="url(#${fg})">${AT('scale','1 1;1.12 1.35;.9 .8;1 1.2;1 1',f(.5+rnd(i+9)*.35))}</path></g></g>`}
  const T=3,kt='keyTimes="0;.66;.7;1"';
  const b=`${halo(p,D,'#ff6a00',108,150,.6)}<g>${fl}${spin(9)}</g>${circ(104,'#ff6a00',8)}${circ(109.5,'#ffd23f',2.5)}${circ(98.5,'#fff1a8',2.2)}
   <circle cx="100" cy="100" r="108" fill="none" stroke="#ffd23f" stroke-width="7" opacity="0">${A('r','108;108;150;150',T,kt)}${A('opacity','0;0;1;0;0',T,'keyTimes="0;.66;.68;.9;1"')}</circle><g opacity="0">${halo(p,D,'#ffd23f',106,160,.9)}${A('opacity','0;0;1;0;0',T,'keyTimes="0;.66;.68;.95;1"')}</g>`;
  let bt='';for(let i=0;i<5;i++){const[x,y]=pol(129,-48+i*24),t0=f((.2+i*.4)/T);
   bt+=`<g transform="translate(${x} ${y})"><circle r="9.5" fill="#3a1206" stroke="#ffd23f" stroke-width="2.2"/><circle r="6" fill="#5a2a14"/><g opacity="0">${A('opacity','0;0;1;1;0',T,`keyTimes="0;${t0};${f(+t0+.02)};.9;1"`)}<circle r="13" fill="#ffb020" opacity=".45"/><circle r="6.5" fill="#ffd23f"/><circle cx="-2" cy="-2" r="2.2" fill="#fff"/></g></g>`}
  return{b,f:bt}}};

AU.gigantes={n:'Mata gigantes',lg:'Gana un Cara a cara contra el campeón de la temporada',em:'⚔️',r:'leg',t:'Corona que cae',snap:1.66,
 d:'Arriba flota una <b>corona de campeón</b>; cada rato sale una <b>piedrita de resortera</b> desde abajo, le pega con un <b>destello</b> y la corona sale volando dando vueltas… y vuelve a aparecer.',
 g(p,D){const T=3.2,b=`${halo(p,D,'#8b5cf6',108,150,.6)}${circ(104,'#8b5cf6',7)}${circ(110,'#ffd23f',2.5)}${circ(98.5,'#d9c2ff',2)}`;
  const cr=`<path d="M-17 9L-20 -9L-9 -1L0 -15L9 -1L20 -9L17 9Z" fill="#ffd23f" stroke="#a86a00" stroke-width="2.4" stroke-linejoin="round"/><rect x="-17" y="7" width="34" height="6" rx="2" fill="#e0a200" stroke="#a86a00" stroke-width="2"/><circle cy="-2" r="3" fill="#ff2d8a"/><circle cx="-10" cy="3" r="2" fill="#1fd1c1"/><circle cx="10" cy="3" r="2" fill="#1fd1c1"/>`;
  const[cx,cy]=[100,-24],[sx,sy]=pol(150,214),hit=.5;
  const cz=`<g transform="scale(1.35)">${cr}</g>`;const crown=`<g>${AT('translate',`${cx} ${cy};${cx} ${cy};${cx+6} ${cy-14};${cx+46} ${cy+10};${cx+70} ${cy+70};${cx} ${cy};${cx} ${cy}`,T,`keyTimes="0;${hit};${f(hit+.06)};${f(hit+.18)};.8;.81;1"`)}<g>${AT('rotate','0;0;-25;140;300;0;0',T,`keyTimes="0;${hit};${f(hit+.06)};${f(hit+.18)};.8;.81;1"`)}<g>${AT('scale','1;1;1;1;1;0;0;1',T,`keyTimes="0;${hit};${f(hit+.06)};.6;.8;.81;.88;1"`)}${A('opacity','1;1;1;0;0;1',T,`keyTimes="0;${hit};.7;.8;.81;1"`)}${cz}</g></g></g>`;
  const st=`<g opacity="0">${A('opacity','0;0;1;1;0;0',T,`keyTimes="0;.22;.24;${hit};${f(hit+.01)};1"`)}<g>${AT('translate',`${sx} ${sy};${sx} ${sy};${f((sx+cx)/2-30)} ${f((sy+cy)/2-10)};${cx-4} ${cy+8};${cx-4} ${cy+8}`,T,`keyTimes="0;.22;.37;${hit};1"`)}<circle cx="9" cy="10" r="4.5" fill="#d9c2ff" opacity=".35"/><circle cx="5" cy="5.5" r="5.5" fill="#d9c2ff" opacity=".55"/><circle r="7.5" fill="#d9c2ff" stroke="#3a1066" stroke-width="2.4"/><circle cx="-2" cy="-2" r="2.2" fill="#fff"/></g></g>`;
  const fx=`<g opacity="0">${A('opacity','0;0;1;0;0',T,`keyTimes="0;${hit};${f(hit+.01)};${f(hit+.14)};1"`)}${star4(cx-4,cy+8,26,'#fff')}<circle cx="${cx-4}" cy="${cy+8}" r="8" fill="none" stroke="#ffd23f" stroke-width="3">${A('r','8;8;30;30',T,`keyTimes="0;${hit};${f(hit+.14)};1"`)}</circle></g>`;
  let tw='';[[205,'#ffd23f'],[150,'#d9c2ff'],[300,'#fff']].forEach(([a,c],i)=>{const[x,y]=pol(130,a);tw+=`<g transform="translate(${x} ${y})"><g>${star4(0,0,8,c)}${AT('scale','.2;1;.2',f(1.2+i*.3),`begin="${-i*.4}s"`)}</g></g>`});
  return{b,f:tw+st+crown+fx}}};

AU.muralla={n:'Muralla',lg:'Gana 10 Cara a cara seguidos',em:'🧱',r:'mit',t:'Muralla de piedra',snap:1.02,
 d:'El aro es una <b>muralla de ladrillos con almenas</b> que gira despacito. Desde afuera llegan <b>bolas de fuego</b> que <b>rebotan</b> con una chispa y un escudo de luz, y en la muralla se van prendiendo <b>10 piedras doradas</b>, una por cada duelo ganado.',
 g(p,D){const T=3,bc=['#c2522a','#d4683a','#b04822','#c95f30'];let br='';
  for(let i=0;i<16;i++){const a=i*22.5;br+=`<path d="${arc(104.5,a+1.2,a+22.5-1.2)}" stroke="${bc[i%4]}" stroke-width="8.5" fill="none"/>`;const a2=a+11.25;br+=`<path d="${arc(113.5,a2+1.2,a2+22.5-1.2)}" stroke="${bc[(i+2)%4]}" stroke-width="8.5" fill="none"/>`}
  let mr='';for(let i=0;i<8;i++){const a=i*45;mr+=`<path d="${arc(124,a-8,a+8)}" stroke="#5a2412" stroke-width="15" fill="none"/><path d="${arc(124,a-7,a+7)}" stroke="${bc[i%4]}" stroke-width="12" fill="none"/>`}
  let gd='';for(let i=0;i<10;i++){const[x,y]=pol(109,i*36+18),t0=f(i*.24/T);gd+=`<rect x="${f(x-4)}" y="${f(y-3.2)}" width="8" height="6.4" rx="1.5" fill="#5a2412"><animate attributeName="fill" values="#5a2412;#5a2412;#ffd23f;#ffd23f;#5a2412" keyTimes="0;${t0};${f(+t0+.02)};.92;1" dur="${T}s" ${RG}/></rect>`}
  const b=`${halo(p,D,'#c2522a',112,152,.55)}<g>${circ(109,'#5a2412',20)}${mr}${br}${gd}${spin(24)}</g>${circ(98,'#e8d9c4',2.2)}`;
  const shot=(a,bg)=>{const[x0,y0]=pol(178,a),[x1,y1]=pol(136,a),[x2,y2]=pol(165,a+18),k=`keyTimes="0;.32;.6;1" begin="${bg}s"`;
   return `<g opacity="0">${A('opacity','0;1;1;0;0',T,`keyTimes="0;.05;.45;.62;1" begin="${bg}s"`)}<g>${AT('translate',`${x0} ${y0};${x1} ${y1};${x2} ${y2};${x2} ${y2}`,T,k)}<g transform="rotate(${a} 0 0)"><path d="M-7 2Q0 34 7 2Z" fill="#ff6a00" opacity=".55"/></g><circle r="13" fill="#ff6a00" opacity=".4"/><circle r="8.5" fill="#ffb020"/><circle r="4" fill="#fff6c8"/></g></g>
    <g opacity="0">${A('opacity','0;0;1;0;0',T,`keyTimes="0;.31;.33;.5;1" begin="${bg}s"`)}<path d="${arc(133,a-26,a+26)}" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" fill="none"/><path d="${arc(138,a-16,a+16)}" stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round" fill="none"/>${star4(x1,y1,15,'#fff')}</g>`};
  return{b,f:shot(105,0)+shot(220,-1)+shot(325,-2)}}};

AU.bicampeon={n:'Bicampeón',lg:'1er lugar de la temporada dos meses seguidos',em:'🏆',r:'mit',t:'Doble corona',snap:.7,
 d:'Una <b>corona de laureles</b> dorada con un <b>moño rosa</b> abajo; <b>dos coronitas</b> (una por cada mes) le dan vueltas siempre derechitas, un <b>brillo</b> recorre las hojas y salen <b>destellos</b> dorados.',
 g(p,D){const lf=(a,io)=>{const[x,y]=pol(io?111:121,a);return `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="9.5" transform="rotate(${f(a+(io?-35:35))} ${x} ${y})" fill="#ffd23f" stroke="#a86a00" stroke-width="1.8"/>`};
  let lv='';for(let i=0;i<11;i++){const a=192+i*14;lv+=lf(a,i%2)+lf(360-a,i%2)}
  const bw=(()=>{const[x,y]=pol(118,180);return `<g transform="translate(${x} ${y})"><path d="M0 0C-16 -12 -26 -2 -20 8C-14 14 -6 8 0 0Z" fill="#ff2d8a" stroke="#8a0f45" stroke-width="2"/><path d="M0 0C16 -12 26 -2 20 8C14 14 6 8 0 0Z" fill="#ff2d8a" stroke="#8a0f45" stroke-width="2"/><path d="M-3 2L-12 24L-5 21L-2 27Z M3 2L12 24L5 21L2 27Z" fill="#e0237a" stroke="#8a0f45" stroke-width="1.6" stroke-linejoin="round"/><circle r="4.5" fill="#ff7ab8" stroke="#8a0f45" stroke-width="1.8"/></g>`})();
  const b=`${halo(p,D,'#ffd23f',110,152,.6)}${circ(104,'#ffd23f',6)}${circ(98.5,'#fff3a8',2.2)}${lv}<g>${comet(116,40,'#fff',4,0,6)}${A('opacity','1;1;0;0',2.4,'keyTimes="0;.5;.55;1"')}${spin(2.4)}</g>${bw}`;
  const cr=`<path d="M-13 7L-15 -7L-7 -1L0 -12L7 -1L15 -7L13 7Z" fill="#ffd23f" stroke="#a86a00" stroke-width="2.2" stroke-linejoin="round"/><rect x="-13" y="5.5" width="26" height="5" rx="2" fill="#e0a200" stroke="#a86a00" stroke-width="1.8"/><circle cy="-1.5" r="2.4" fill="#ff2d8a"/>`;
  const orb=(a0)=>{const[x,y]=pol(139,a0);return `<g transform="translate(${x} ${y})"><g>${AT('rotate',`${-a0};${-a0-360}`,7)}<circle r="17" fill="#ffd23f" opacity=".25"/>${cr}</g></g>`};
  let sp='';for(let i=0;i<6;i++){const[x,y]=pol(140+rnd(i+4)*12,i*60+30);sp+=`<g transform="translate(${x} ${y})"><g>${star4(0,0,7.5,i%2?'#fff':'#ffd23f')}${AT('scale','0;1;0',f(.9+rnd(i)*.6),`begin="${-f(rnd(i+3)*1.2)}s"`)}</g></g>`}
  return{b,f:`<g>${orb(0)}${orb(180)}${spin(7)}</g>${sp}`}}};

AU.mente={n:'Mente de cien',lg:'En la Ronda Relámpago, que todas tus respuestas sean la número 1',em:'🧠',r:'sec',t:'Cien dijeron',snap:2.4,
 d:'El aro es un <b>tablero de encuesta con 100 puntitos</b> (las 100 personas). Un <b>«#1» rosa</b> le da la vuelta y los va prendiendo de turquesa; cuando están los 100, todo da un <b>pulso rosa</b> y salen disparados <b>5 «#1»</b>: tus 5 respuestas, todas la número 1.',
 g(p,D){const T=4,fill=.5;let dt='';
  for(let i=0;i<100;i++){const[x,y]=pol(108,i*3.6),t0=f(i/100*fill);dt+=`<circle cx="${x}" cy="${y}" r="2.3" fill="#3a2a5a"><animate attributeName="fill" values="#3a2a5a;#3a2a5a;#1fd1c1;#1fd1c1;#ff7ab8;#1fd1c1;#1fd1c1;#3a2a5a" keyTimes="0;${t0};${f(+t0+.005)};${fill};${f(fill+.03)};${f(fill+.12)};.93;1" dur="${T}s" ${RG}/></circle>`}
  const b=`${halo(p,D,'#1fd1c1',110,150,.55)}<g opacity="0">${halo(p,D,'#ff2d8a',110,165,.9)}${A('opacity','0;0;1;0;0',T,`keyTimes="0;${fill};${f(fill+.03)};${f(fill+.2)};1"`)}</g>${circ(108,'#0c0420',15)}${circ(116,'#1fd1c1',1.5,'opacity=".6"')}${circ(100,'#ff2d8a',1.5,'opacity=".6"')}${dt}
   <circle cx="100" cy="100" r="116" fill="none" stroke="#ff2d8a" stroke-width="7" opacity="0">${A('r','116;116;156;156',T,`keyTimes="0;${fill};${f(fill+.2)};1"`)}${A('opacity','0;0;1;0;0',T,`keyTimes="0;${fill};${f(fill+.01)};${f(fill+.2)};1"`)}</circle>`;
  const tag=(s)=>`<rect x="${-15*s}" y="${-10*s}" width="${30*s}" height="${20*s}" rx="${7*s}" fill="#ff2d8a" stroke="#fff" stroke-width="${2*s}"/><text y="${f(6.2*s)}" text-anchor="middle" font-family="Lilita One,Rubik,Arial Black,sans-serif" font-weight="900" font-size="${f(16*s)}" fill="#fff">#1</text>`;
  const[hx0,hy0]=pol(128,0);
  const head=`<g>${AT('rotate','0 100 100;360 100 100;360 100 100',T,`keyTimes="0;${fill};1"`)}<g transform="translate(${hx0} ${hy0})"><g>${AT('rotate','0;-360;-360',T,`keyTimes="0;${fill};1"`)}${tag(1.25)}</g></g></g>`;
  let bu='';for(let i=0;i<5;i++){const a=i*72+36,[x0,y0]=pol(112,a),[x1,y1]=pol(146,a),k=`keyTimes="0;${fill};${f(fill+.08)};.85;1"`;
   bu+=`<g opacity="0">${A('opacity','0;0;1;1;0;0',T,`keyTimes="0;${fill};${f(fill+.02)};.82;.9;1"`)}<g>${AT('translate',`${x0} ${y0};${x0} ${y0};${x1} ${y1};${x1} ${y1};${x1} ${y1}`,T,k)}<g>${AT('scale','.3;.3;1;1;1',T,k)}${tag(1.05)}</g></g></g>`}
  return{b,f:head+bu}}};


/* ===================== «ATEMPORAL» · «Instante detenido» (el set del creador; «Mundo detenido», aprobado al 100 %, dic 2026) =====================
   El aro de oro y dos anillos de arcos finos que giran en sentidos contrarios; cada 5 s los colores se invierten un instante,
   TODO se queda gris y quieto (también el animalito) menos de un segundo, se vuelve a invertir y sigue con un brillo de oro.
   Ojo: aquí no va con animaciones SMIL dentro de la imagen (no se pueden sincronizar con el gris del animalito): la imagen es
   quieta y lo que se mueve va con animaciones de CSS en la misma clase (.aus-creador: ::before gira a la derecha, ::after a la
   izquierda y el animalito se pone gris), así las tres van siempre juntas. Las reglas están en ATMCSS (abajo). */
AU.creador={n:'Atemporal',k:'creador',t:'Instante detenido',sub:'Aura del set «Atemporal»',em:'',snap:3.4,
 g(p,D){const G='#ffd36a',GW='#fff3c4',ap=(r,a0,a1)=>{const P=a=>`${f(100+Math.cos(a*Math.PI/180)*r)} ${f(100+Math.sin(a*Math.PI/180)*r)}`;return`M${P(a0)} A${r} ${r} 0 0 1 ${P(a1)}`};
  let o='',i='';
  for(let k=0;k<3;k++){const a=k*120;o+=`<path d="${ap(118,a,a+78)}" fill="none" stroke="${G}" stroke-width="3.2" stroke-linecap="round"/><path d="${ap(118,a+8,a+70)}" fill="none" stroke="${GW}" stroke-width="1" stroke-linecap="round"/>`}
  for(let k=0;k<2;k++){const a=k*180+40;i+=`<path d="${ap(126,a,a+110)}" fill="none" stroke="${G}" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>`}
  return{b:`<circle cx="100" cy="100" r="112" fill="none" stroke="${G}" stroke-opacity=".18" stroke-width="14"/><circle cx="100" cy="100" r="108" fill="none" stroke="${G}" stroke-width="2.4"/>${o}`,f:i}}};

/* ===================== «TIEMPO BORRADO» · «Vacío carmesí» (set «Atemporal» B del creador; aprobado en la 7.ª ronda, dic 2026) =====================
   Copiada tal cual de la propuesta (fuente/rediseno/vitrina/prop_atm7.js, auraB, ya con el marco angosto que pidió el dueño):
   un anillo hecho de la dimensión roja (nebulosa y estrellas) entre dos aros finos con su halo carmesí; por fuera un aro en
   tramos que gira al revés; adentro 3 arcos con su estela y 4 pedacitos que orbitan. Cada 4.6 s un corte de luz cruza el
   animalito, el espacio se DESGARRA (orillas dentadas que brillan y se separan) y por la abertura se ve el negativo carmesí
   con el tiempo que corre (rayas); todo lo que se mueve BRINCA hacia adelante (se borró ese pedazo de tiempo) y se cierra con
   un destello y pedacitos que salen volando. Texturas: ATBT (logros.js). Lo de en medio (el negativo sobre el animalito) son 3
   capas con mezcla de colores que no caben en ::before/::after: en grande (perfil, vestidor, vitrina) se ponen como SVG dentro
   del animalito (atbAu, abajo) y en chiquito no hace falta (ahí la capa de enfrente no tapa el animalito, como todas). */
{const CR='#e3173f',CRL='#ff6b86',CRW='#ffd6de',MG='#c2185b',PU='#7a1fa2',q=n=>(+n).toFixed(2);
 let sd=1;const RN=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646},kR=(a,b)=>a+RN()*(b-a);
 const AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;
 const arcP=(r,a0,a1)=>{const P=a=>`${q(100+Math.cos(a*Math.PI/180)*r)} ${q(100+Math.sin(a*Math.PI/180)*r)}`;return`M${P(a0)} A${r} ${r} 0 0 1 ${P(a1)}`};
 /* p = prefijo de los id (cada copia lleva el suyo); devuelve las defs, atrás, enfrente y las 3 capas de mezcla */
 const mk=p=>{sd=91371;const TX=typeof ATBT!=='undefined'?ATBT:{neb:'',s1:'',s2:''},T=4.6,J=.4,E=.7,x1=6,y1=170,x2=194,y2=30,LL=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,j0=J-.022;
  /* giro con brinco: n vueltas de T reparten 360°; en cada una brinca s grados en E */
  const sk=(n,s,dir)=>{const tot=360/n,v=tot-s,V=[],KT=[];let a=0;for(let i=0;i<n;i++){V.push(a);KT.push(i/n);a+=v*E;V.push(a);KT.push((i+E)/n);a+=s;V.push(a);KT.push((i+E)/n);a+=v*(1-E)}V.push(a);KT.push(1);
    return`<animateTransform attributeName="transform" type="rotate" values="${V.map(v=>`${q(v*dir)} 100 100`).join(';')}" keyTimes="${KT.map(x=>q(x)).join(';')}" dur="${q(T*n)}s" repeatCount="indefinite"/>`};
  let arcs='',frg='',sh='';
  for(let k=0;k<3;k++){const a=k*120;
    arcs+=`<path d="${arcP(110,a-24,a+28)}" fill="none" stroke="${CR}" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>`+
      `<path d="${arcP(110,a-12,a+40)}" fill="none" stroke="${CR}" stroke-opacity=".36" stroke-width="5.5" stroke-linecap="round"/>`+
      `<path d="${arcP(110,a,a+52)}" fill="none" stroke="${CR}" stroke-width="6.5" stroke-linecap="round"/><path d="${arcP(110,a+6,a+46)}" fill="none" stroke="${CRW}" stroke-width="1.8" stroke-linecap="round"/>`}
  for(let k=0;k<4;k++){const a=k*90+45,P=(d,s,o)=>{const t=(a-d)*Math.PI/180,x=100+Math.cos(t)*126,y=100+Math.sin(t)*126;return`<polygon points="0,${-s} ${q(s*.75)},${q(s*.55)} ${q(-s*.7)},${q(s*.6)}" transform="translate(${q(x)} ${q(y)}) rotate(${q(a-d+30)})" fill="url(#${p}sh)" stroke="${CRW}" stroke-width=".7" opacity="${o}"/>`};
    frg+=P(16,6,.18)+P(8,6.5,.4)+P(0,7,1)}
  for(let k=0;k<10;k++){const a=(k*36+(k%2)*14)*Math.PI/180,x=100+Math.cos(a)*84,y=100+Math.sin(a)*84,dx=Math.cos(a)*(46+(k%3)*14),dy=Math.sin(a)*(46+(k%3)*14),s=9+(k%3)*4;
    sh+=`<polygon points="0,${-s} ${q(s*.8)},${q(s*.5)} ${q(-s*.6)},${q(s*.7)}" fill="url(#${p}sh)" stroke="${CRW}" stroke-width=".8" opacity="0"><animateTransform attributeName="transform" type="translate" values="${q(x)} ${q(y)};${q(x)} ${q(y)};${q(x+dx)} ${q(y+dy)};${q(x+dx)} ${q(y+dy)}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;${120+k*20};${120+k*20}" keyTimes="0;${E};${q(E+.1)};1" dur="${T}s" repeatCount="indefinite"/>${AN('opacity','0;0;1;0;0',`0;${E};${q(E+.004)};${q(E+.1)};1`,T)}</polygon>`}
  const defs=`<linearGradient id="${p}sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CRW}"/><stop offset=".35" stop-color="${CRL}"/><stop offset=".7" stop-color="${MG}"/><stop offset="1" stop-color="#2a0638"/></linearGradient>`+
    `<radialGradient id="${p}halo" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="132"><stop offset=".7" stop-color="${CR}" stop-opacity="0"/><stop offset=".8" stop-color="${CR}" stop-opacity=".5"/><stop offset=".88" stop-color="${MG}" stop-opacity=".28"/><stop offset=".98" stop-color="${PU}" stop-opacity="0"/></radialGradient>`+
    `<radialGradient id="${p}mg" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="118"><stop offset=".83" stop-color="#000"/><stop offset=".87" stop-color="#fff"/><stop offset=".95" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>`+
    `<mask id="${p}m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="280" height="280"><circle cx="100" cy="100" r="118" fill="url(#${p}mg)"/></mask>`;
  const back=`<circle cx="100" cy="100" r="132" fill="url(#${p}halo)"/>`+
    `<g mask="url(#${p}m)"><g>${sk(4,26,-1)}<image href="${TX.neb}" x="-60" y="-60" width="320" height="320" preserveAspectRatio="none" opacity=".95"/></g><g>${sk(2,40,1)}<image href="${TX.s2}" x="-20" y="-20" width="240" height="240"/><image href="${TX.s1}" x="-20" y="-20" width="240" height="240"/></g></g>`+
    `<circle cx="100" cy="100" r="101" fill="none" stroke="${CR}" stroke-opacity=".25" stroke-width="8"/><circle cx="100" cy="100" r="101" fill="none" stroke="${CRL}" stroke-width="1.6"/>`+
    `<circle cx="100" cy="100" r="116" fill="none" stroke="${CRL}" stroke-opacity=".85" stroke-width="1.3"/>`+
    `<g>${sk(2,50,-1)}<circle cx="100" cy="100" r="121" fill="none" stroke="${CRW}" stroke-opacity=".78" stroke-width="2.6" stroke-dasharray="30 7 5 7 51 9 4 9 18 7"/></g>`+
    `<circle cx="100" cy="100" r="125" fill="none" stroke="${PU}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 7"/>`+
    `<g>${sk(1,100,1)}${arcs}</g><g>${sk(2,70,1)}${frg}</g>`;
  /* la abertura: un DESGARRE de orillas dentadas; sus orillas brillan y se separan */
  const JN=14,jt=[],jb=[];for(let i=0;i<=JN;i++){jt.push(kR(-.25,1)*(i%2?7:3.5));jb.push(kR(-.25,1)*(i%2?3.5:7))}
  const jx=i=>-24+(LL+48)*i/JN,HK=[0,0,4,24,175,175,0,0],HT=`0;${q(J)};${q(J+.018)};${q(J+.05)};${q(J+.1)};${E};${E};1`,KK=[0,0,1,1,1,1,0,0];
  const jp=(h,k)=>{const P=[`-300,${q(-h)}`];for(let i=0;i<=JN;i++)P.push(`${q(jx(i))},${q(-h-jt[i]*k)}`);P.push(`${q(LL+300)},${q(-h)}`,`${q(LL+300)},${q(h)}`);
    for(let i=JN;i>=0;i--)P.push(`${q(jx(i))},${q(h+jb[i]*k)}`);P.push(`-300,${q(h)}`);return P.join(' ')};
  const op=id=>`<clipPath id="${id}"><polygon points="${jp(0,0)}" transform="translate(${x1} ${y1}) rotate(${q(ang)})">${AN('points',HK.map((h,i)=>jp(h,KK[i])).join(';'),HT,T)}</polygon></clipPath>`;
  const rimP=s=>{let d='';for(let i=0;i<=JN;i++)d+=(i?'L':'M')+q(jx(i))+' '+q(s>0?-jt[i]:jb[i]);return d};
  const rims=`<defs><clipPath id="${p}rc"><circle cx="100" cy="100" r="110"/></clipPath></defs><g clip-path="url(#${p}rc)"><g transform="translate(${x1} ${y1}) rotate(${q(ang)})">`+
    [1,-1].map(s=>`<g opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(J)};${q(J+.01)};${q(J+.05)};${q(J+.1)};1`,T)}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 ${q(-s*4)};0 ${q(-s*24)};0 ${q(-s*92)};0 ${q(-s*92)}" keyTimes="0;${q(J)};${q(J+.018)};${q(J+.05)};${q(J+.1)};1" dur="${T}s" repeatCount="indefinite"/>`+
      `<path d="${rimP(s)}" fill="none" stroke="${CR}" stroke-width="6" stroke-opacity=".55" stroke-linejoin="bevel"/><path d="${rimP(s)}" fill="none" stroke="${CRL}" stroke-width="2.6" stroke-linejoin="bevel"/><path d="${rimP(s)}" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="bevel"/></g>`).join('')+`</g></g>`;
  /* adentro EL TIEMPO CORRE: rayas de estrellas que salen del centro */
  let stk='';for(let i=0;i<20;i++){const a=kR(0,360),d=kR(.55,1.15),b=q(-kR(0,d)),L0=kR(12,26),c=RN()<.3?CRW:'#ffdbe3';
    stk+=`<g transform="rotate(${q(a)} 100 100)"><line x1="100" y1="100" x2="${q(100+L0)}" y2="100" stroke="${c}" stroke-width="${q(kR(1.3,2.6))}" stroke-linecap="round" opacity="0">`+
      `<animateTransform attributeName="transform" type="translate" values="2 0;110 0" dur="${q(d)}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.95;.95;0" keyTimes="0;.2;.7;1" dur="${q(d)}s" begin="${b}s" repeatCount="indefinite"/></line></g>`}
  const negW=`<defs>${op(p+'bw')}</defs><g clip-path="url(#${p}bw)"><circle cx="100" cy="100" r="104" fill="#fff"/></g>`,negC=`<defs>${op(p+'bc')}</defs><g clip-path="url(#${p}bc)"><circle cx="100" cy="100" r="104" fill="${CR}"/></g>`;
  const neb=`<defs>${op(p+'bt')}<clipPath id="${p}bk"><circle cx="100" cy="100" r="104"/></clipPath></defs><g clip-path="url(#${p}bk)"><g clip-path="url(#${p}bt)"><g opacity=".85">`+
    `<image href="${TX.neb}" x="-20" y="-20" width="240" height="240" preserveAspectRatio="none"><animateTransform attributeName="transform" type="translate" values="0 0;-18 9" dur="${T}s" repeatCount="indefinite"/></image>`+
    `<image href="${TX.s1}" x="0" y="0" width="200" height="200"><animateTransform attributeName="transform" type="scale" values="1;1;1.14;1.14" keyTimes="0;${J};${E};1" dur="${T}s" repeatCount="indefinite" additive="sum"/></image>`+
    `<image href="${TX.s2}" x="0" y="0" width="200" height="200"/>${stk}</g></g></g>`;
  const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
  const slash=`<g transform="translate(${x1} ${y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(J+.05)};${q(J+.1)};1`,T)}`+
    `<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .08;1 .08" keyTimes="0;${q(j0)};${J};${q(J+.09)};1" dur="${T}s" repeatCount="indefinite"/>${lens(9,CR,.35)}${lens(5,CRL,.6)}${lens(2.4,'#fff',1)}</g>`+
    `<circle r="7" fill="#fff" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;${q(LL)} 0;${q(LL)} 0" keyTimes="0;${q(j0)};${J};1" dur="${T}s" repeatCount="indefinite"/>${AN('r','0;0;7;0;0',`0;${q(j0)};${q(J-.004)};${q(J+.02)};1`,T)}</circle></g>`;
  const front=slash+rims+sh+`<circle cx="100" cy="100" r="104" fill="#fff" opacity="0">${AN('opacity','0;0;.55;0;0',`0;${E};${E};${q(E+.03)};1`,T)}</circle>`+
    `<circle cx="100" cy="100" r="128" fill="none" stroke="${CRW}" stroke-width="2.5" opacity="0">${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.05)};1`,T)}</circle>`+
    `<circle cx="100" cy="100" r="112" fill="none" stroke="${CRL}" stroke-width="2" opacity="0">${AN('r','112;112;112;156;156',`0;${E};${E};${q(E+.07)};1`,T)}${AN('opacity','0;0;1;0;0',`0;${E};${E};${q(E+.07)};1`,T)}</circle>`;
  return{defs,back,front,mix:[['difference',negW],['color',negC],['screen',neb]]}};
 AU.creadorb={n:'Tiempo borrado',k:'creadorb',t:'Vacío carmesí',sub:'Aura del set «Atemporal» («Tiempo borrado»)',em:'',snap:1.9,mk,
  g(p,D){const m=mk(p);D.push(m.defs);return{b:m.back,f:m.front}}}}

/* ===================== «LAVA» (aura del set de temporada «Kaiju volcán», 1.er lugar) =====================
   dic 2026, «Magma vivo» (la escogió el dueño en la 5.ª ronda, sin anillos): un anillo de lava viva (tramos de lava que corren a
   distinto paso sobre costra oscura), un destello que lo recorre, un pulso de calor y brasas que suben. Antes era el «Anillo de
   magma» con rayos morados y cristales. Va en la clase de siempre (.aus-kaiju). */
/* la textura de lava, chiquita (la pone fuente/kaiju/aura_tex.py) */
/* LVT> */const LVT='data:image/webp;base64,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';/* <LVT */
/* evento Navidad a Reyes (plan grande, dic 2026; dibujo provisional, demo): exclusiva de la ficha de evento */
AU.navidad={n:'Nevada mágica',k:'navidad',shop:1,t:'Nevada mágica',sub:'Exclusiva del evento «Navidad a Reyes»',em:'',snap:1.2,
 d:'Un <b>aro de escarcha</b> con <b>copos de nieve</b> que giran despacito, una <b>guirnalda de foquitos</b> rojos, verdes y dorados que se prenden en ola y una <b>estrella</b> arriba que late.',
 g(p,D){const fl=(x,y,r,c,w)=>{let s='';for(let i=0;i<6;i++){const a=i*60*Math.PI/180,x1=x+r*Math.sin(a),y1=y-r*Math.cos(a),xm=x+r*.55*Math.sin(a),ym=y-r*.55*Math.cos(a);
     s+=`<line x1="${x}" y1="${y}" x2="${f(x1)}" y2="${f(y1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
     for(const d of[-1,1]){const b=a+d*.7;s+=`<line x1="${f(xm)}" y1="${f(ym)}" x2="${f(xm+r*.32*Math.sin(b))}" y2="${f(ym-r*.32*Math.cos(b))}" stroke="${c}" stroke-width="${f(w*.8)}" stroke-linecap="round"/>`}}return s};
  const b=`${halo(p,D,'#bfe6ff',104,150,.7)}${circ(106,'#e8f6ff',5)}${circ(106,'#7cc4ff',1.6,'stroke-dasharray="3 7"')}`;
  let flakes='';for(let i=0;i<8;i++){const[x,y]=pol(122+(i%2)*12,i*45+10);flakes+=`<g transform="translate(${x} ${y})"><g>${fl(0,0,i%2?7:10,'#fff',2.2)}${AT('rotate','0;360',f(6+rnd(i)*4))}</g></g>`}
  let bulbs='';const C=['#ff3b5c','#2fd27a','#ffd23f'];for(let i=0;i<18;i++){const[x,y]=pol(106,i*20);bulbs+=`<circle cx="${x}" cy="${y}" r="4.6" fill="${C[i%3]}" stroke="#123d24" stroke-width="1.2" opacity=".35">${A('opacity','.35;1;.35',1.8,`begin="${f(i*.1)}s"`)}</circle>`}
  const[sx,sy]=pol(132,0);
  return{b,f:`<g>${flakes}${spin(40)}</g>${bulbs}<g transform="translate(${sx} ${sy})"><g>${star5(0,0,15,'#ffd23f','#8a6410')}${AT('scale','.85;1.12;.85',1.6)}</g></g>`}}};
/* premio del pase de diciembre (dic 2026; dibujo provisional): «Luces de posada»: una guirnalda de foquitos de colores que se
   prenden en ola (como las series de las posadas), una tira de papel picado arriba que se mece y destellos dorados */
AU.pnav={n:'Luces de posada',k:'pnav',shop:1,t:'Luces de posada',sub:'Premio del Pase de Navidad (nivel 20)',em:'',snap:1.2,
 d:'Una <b>guirnalda de foquitos</b> de colores que se prenden en ola, una <b>tira de papel picado</b> arriba que se mece y <b>destellos dorados</b> que parpadean.',
 g(p,D){const N=20,COL=['#ff3b5c','#ffd23f','#2fd27a','#3fa9ff','#ff7ad1'];
  /* el cordón ondulado (verde oscuro) */
  let cd='';for(let i=0;i<=120;i++){const a=i*3,r=106+4*Math.sin(a*R*N);const[x,y]=pol(r,a);cd+=(i?'L':'M')+x+' '+y}
  const b=`${halo(p,D,'#ffcf6a',106,148,.55)}<g>${halo(p,D,'#ff7ad1',112,150,.25)}${A('opacity','.5;1;.5',2.4)}</g><path d="${cd}Z" fill="none" stroke="#123d24" stroke-width="5"/><path d="${cd}Z" fill="none" stroke="#2f8a4c" stroke-width="2.2"/>`;
  /* foquitos: la gota apunta hacia afuera; la luz de cada uno se prende en ola */
  let bl='';for(let i=0;i<N;i++){const a=i*360/N+9,c=COL[i%COL.length],[x,y]=pol(108,a),bg=f(-i*.12);
   bl+=`<g transform="translate(${x} ${y}) rotate(${f(a)})"><circle cy="-8" r="11" fill="${c}" opacity=".2">${A('opacity','.08;.55;.08',2.4,`begin="${bg}s"`)}</circle>`+
    `<rect x="-3.4" y="-1" width="6.8" height="4.6" rx="1.2" fill="#123d24"/><path d="M0 -15C5.5 -11 5.5 -4 3.2 -1H-3.2C-5.5 -4 -5.5 -11 0 -15Z" fill="${c}" stroke="#2b1840" stroke-width="1.4">${A('fill',`${mix(c,'#2b1840',.45)};${c};${mix(c,'#ffffff',.5)};${c};${mix(c,'#2b1840',.45)}`,2.4,`begin="${bg}s"`)}</path>`+
    `<ellipse cx="-1.6" cy="-9" rx="1.3" ry="3" fill="#fff" opacity=".7"/></g>`}
  /* papel picado arriba: banderitas que se mecen */
  let pp='';const PC=['#ff2d8a','#ffd23f','#1fd1c1','#ff8a1a','#a46bff'];for(let i=0;i<7;i++){const a=-48+i*16,[x,y]=pol(138-6*Math.sin((a+56)/112*Math.PI),a);
   pp+=`<g transform="translate(${x} ${y}) rotate(${f(a)})"><g><path d="M-7 0H7V13L4.6 10.8L2.3 13L0 10.8L-2.3 13L-4.6 10.8L-7 13Z" fill="${PC[i%5]}" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cy="5.6" r="2" fill="#2b1840" opacity=".55"/>${AT('rotate','-8;8;-8',f(2.2+rnd(i)*.8),`begin="${f(-i*.3)}s"`)}</g></g>`}
  const ca=[];for(let i=0;i<=24;i++){const a=-56+i*112/24,[x,y]=pol(138-6*Math.sin((i/24)*Math.PI),a);ca.push(x+' '+y)}
  let sp='';[[70,140],[160,140],[250,136],[300,142],[205,146]].forEach(([a,r],i)=>{const[x,y]=pol(r,a);sp+=`<g transform="translate(${x} ${y})"><g>${star4(0,0,8,i%2?'#fff6c8':'#ffd23f')}${AT('scale','.2;1.1;.2',1.8,`begin="${f(-i*.45)}s"`)}</g></g>`});
  return{b,f:`<path d="M${ca.join('L')}" fill="none" stroke="#2b1840" stroke-width="1.6"/>${pp}${bl}${sp}`}}};
/* set «Papupistan» (v91; dibujo provisional): implante de circuito verde con datos que corren y una mira que gira y se
   detiene; cada 4 s el poder se activa: el aro deja 3 ecos (turquesa, verde y lima) que se quedan atrás y se apagan. */
AU.papu={n:'Implante de neón',k:'papu',shop:1,t:'Implante de neón',sub:'Aura del set «Papupistan»',em:'',snap:1.25,
  d:'Un <b>aro de circuito verde</b>, delgadito, con datos que corren y una <b>mira</b> que gira y se detiene. Cada tanto <b>el poder se activa</b>: el aro da un tirón de lado a lado y en cada lugar por donde pasa deja un <b>eco</b> de color (del aguamarina al amarillo); cuando regresa, sus ecos se recogen hacia él.',
  g(p,D){const T=4.6,a0=.6,a1=.8,N=8,
   /* el tirón: a la izquierda, a la derecha y de regreso al centro (más corto cada vez) */
   X=u=>-26*Math.sin(2*Math.PI*u)*(1-.38*u),
   EC=u=>mix('#46e8ff','#efff7a',u),
   KT=[0,a0];for(let i=1;i<=N;i++)KT.push(f(a0+(a1-a0)*i/N));KT.push(1);
   const mv=AT('translate',['0 0','0 0'].concat(Array.from({length:N},(_,i)=>f(X((i+1)/N))+' 0'),['0 0']).join(';'),T,`keyTimes="${KT.join(';')}"`);
   let b=`<g>${halo(p,D,'#3dff8a',106,146,.45)}${A('opacity','.6;.6;1;.6;.6',T,`keyTimes="0;${a0};${f((a0+a1)/2)};${f(a1+.08)};1"`)}</g>`;
   /* los ecos: uno en cada lugar por donde pasó el aro; se quedan quietos y, cuando el aro regresa al centro, la fila de ecos SE
      CONTRAE hacia él (v9, el dueño: «que regresen juntos, como contraerse»): todos a la vez, cada vez más pegaditos, y se
      esconden en el aro (el más viejo, aguamarina) */
   const c0=f(a1+.015),c1=f(a1+.13);
   for(let k=1;k<N;k++){const u=k/N,t=+f(a0+(a1-a0)*u),c=EC(u),x=f(X(u)),tA=f(Math.max(t+.008,Math.min(t+.06,a1-.002)));
     b+=`<g transform="translate(${x} 0)" opacity="0">${AT('translate',`${x} 0;${x} 0;0 0;0 0`,T,`keyTimes="0;${c0};${c1};1" calcMode="spline" keySplines="0 0 1 1;.25 .7 .35 1;0 0 1 1"`)}${A('opacity',`0;0;.85;.55;.55;0;0`,T,`keyTimes="0;${f(t)};${f(t+.004)};${tA};${c0};${c1};1"`)}${circ(112,c,7,'stroke-opacity=".2"')}${circ(112,c,2)}</g>`}
   /* el aro (delgadito) con su tirón */
   b+=`<g>${mv}${circ(112,'#062616',5.5,'opacity=".75"')}<g>${circ(112,'#3dff8a',2,'stroke-dasharray="30 8 6 8 60 14 4 10" stroke-linecap="round"')}${spin(9)}</g>`+
     `<circle cx="100" cy="100" r="112" fill="none" stroke="#efffd8" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="14 690">${A('stroke-dashoffset','0;-704',2.2)}</circle></g>`+
     `<g>${circ(122,'#a8ff3e',1.1,'stroke-dasharray="3 9" opacity=".6"')}${spin(14,1)}</g>`;
   /* la mira: 4 marcas que giran, se detienen y vuelven a girar; en el tirón se va con el aro */
   let mi='';[0,90,180,270].forEach(a=>{const[x1,y1]=pol(128,a),[x2,y2]=pol(142,a);mi+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#3dff8a" stroke-width="3" stroke-linecap="round"/>`});
   const arcs=[[-30,30],[150,210]].map(([q0,q1])=>{const[x0,y0]=pol(135,q0),[x1,y1]=pol(135,q1);return `<path d="M${x0} ${y0}A135 135 0 0 1 ${x1} ${y1}" fill="none" stroke="#21ffcf" stroke-width="1.8" stroke-linecap="round"/>`}).join('');
   const fr=`<g>${mv}<g>${mi}${arcs}${AT('rotate','0 100 100;90 100 100;90 100 100;200 100 100;200 100 100;360 100 100',5,'keyTimes="0;.2;.45;.6;.85;1"')}</g></g>`+
     `<g fill="#3dff8a" font-family="monospace" font-weight="800" font-size="11"><text x="168" y="-6">0x64</text><text x="-34" y="214">100%</text>${A('opacity','1;1;0;1;0;1',3,'keyTimes="0;.7;.74;.78;.82;1"')}</g>`;
   return{b,f:fr}}};
/* «Campo magnético» del set «Caprini» (regalo, dic 2026; DEMO en rojo): líneas de fuerza que corren alrededor del animalito,
   un aro rojo con un pulso EMP que sale cada tanto y rayos rojos que chisporrotean de un lado a otro del aro. */
AU.capri={n:'Campo magnético',k:'capri',shop:1,t:'Campo magnético',sub:'Aura del set «Caprini»',em:'',snap:1.25,
 d:'Un <b>campo electromagnético rojo</b>: líneas de fuerza que corren alrededor de tu animalito, un <b>pulso</b> que sale cada tanto y <b>rayos rojos</b> que chisporrotean de un lado a otro.',
 g(p,D){const RC='#ff2a3a',RL='#ff7a85',RW='#fff0f2';
  const zz=(a0,a1,r,j)=>{let P=[pol(r,a0),pol(r,a1)];for(let k=0;k<3;k++){const Q=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,o=(Math.random()-.5)*j*L;Q.push([f((a[0]+b[0])/2-dy/L*o),f((a[1]+b[1])/2+dx/L*o)],b)}P=Q}return 'M'+P.map(q=>q[0]+' '+q[1]).join('L')};
  let b=`<g>${halo(p,D,RC,108,150,.6)}${A('opacity','.65;1;.65',1.7)}</g>`;
  /* las líneas de fuerza: 3 elipses que corren (detrás del animalito) */
  [0,60,120].forEach((rot,i)=>{b+=`<g transform="rotate(${rot} 100 100)"><ellipse cx="100" cy="100" rx="152" ry="56" fill="none" stroke="${i===1?RL:RC}" stroke-width="2.4" stroke-dasharray="20 10 4 10" stroke-linecap="round" opacity=".8">${A('stroke-dashoffset',i%2?'0;88':'88;0',1.4+i*.35)}</ellipse></g>`});
  /* chispas que viajan por las líneas de fuerza (pasan por detrás del animalito: como si le dieran la vuelta) */
  [0,60,120].forEach((rot,i)=>{const P='M-52 100a152 56 0 1 0 304 0a152 56 0 1 0-304 0';for(let k=0;k<2;k++){const du=f(2.2+i*.4),bg=f(k*du/2+i*.3);
    b+=`<g transform="rotate(${rot} 100 100)"><g opacity="0">${A('opacity','0;1;1;0',du,`keyTimes="0;.08;.9;1" begin="-${bg}s"`)}<circle r="9" fill="${RC}" opacity=".35"/><circle r="4.2" fill="${RL}"/><circle r="2" fill="${RW}"/><animateMotion path="${P}" dur="${du}s" begin="-${bg}s" repeatCount="indefinite"${i%2?' keyPoints="1;0" keyTimes="0;1" calcMode="linear"':''}/></g></g>`}});
  b+=circ(112,'#2a0006',13)+circ(112,RC,3.2)+`<g>${circ(124,RL,1.6,'stroke-dasharray="3 9" opacity=".75"')}${spin(10,1)}</g>`+
    `<circle cx="100" cy="100" r="112" fill="none" stroke="${RW}" stroke-width="4" stroke-linecap="round" stroke-dasharray="10 694">${A('stroke-dashoffset','0;-704',1.8)}</circle>`;
  /* el pulso EMP que sale del aro cada 3 s */
  b+=`<circle cx="100" cy="100" r="112" fill="none" stroke="${RC}" stroke-width="3" opacity="0">${A('r','112;112;158;158',3,'keyTimes="0;.7;.95;1"')}${A('opacity','0;0;.9;0;0',3,'keyTimes="0;.69;.71;.95;1"')}${A('stroke-width','3;3;6;1;1',3,'keyTimes="0;.7;.72;.95;1"')}</circle>`;
  /* enfrente: rayos rojos que cruzan pedazos del aro y parpadean, cada uno a su tiempo */
  /* ramita que le sale a cada rayo hacia afuera */
  const br=(a,r0,r1)=>{const P=[pol(r0,a)];for(let k=1;k<=3;k++){const u=k/3;P.push(pol(r0+(r1-r0)*u,a+(Math.random()-.5)*14))}return 'M'+P.map(q=>f(q[0])+' '+f(q[1])).join('L')};
  let fr='';[[200,282,0],[18,96,.7],[110,172,1.45],[298,352,2.1],[60,130,2.6]].forEach(([a0,a1,o])=>{const d=zz(a0,a1,118,.55)+br((a0+a1)/2+(Math.random()-.5)*20,118,146)+br(a0+(a1-a0)*.25,118,96);
    fr+=`<g opacity="0"><path d="${d}" fill="none" stroke="${RC}" stroke-width="8" stroke-opacity=".3" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${RL}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${RW}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>${A('opacity','0;1;.25;1;0;0',3,`keyTimes="0;.04;.07;.1;.14;1" begin="-${o}s"`)}</g>`});
  /* chispitas sobre el aro */
  [[40,.3],[150,1.2],[250,2],[330,.8]].forEach(([a,o])=>{const[x,y]=pol(112,a);fr+=`<circle cx="${x}" cy="${y}" r="3.4" fill="${RW}" opacity="0"><animate attributeName="opacity" values="0;1;0;0" dur="1.5s" keyTimes="0;.1;.25;1" begin="-${o}s" repeatCount="indefinite"/></circle>`});
  return{b,f:fr}}};
/* «Proyector» del set «Holograma» (premio del podio de diciembre 2026): tu animalito es un holograma. Abajo, un proyector con orilla
   de neón amarillo le echa un cono de luz azul por donde suben rayitas; dos aros de luz inclinados giran alrededor (la mitad de atrás
   pasa detrás de él) con un dron que le da la vuelta; cada 4 s una línea de luz lo vuelve a «imprimir» de abajo arriba, una mira de
   neón amarillo se cierra sobre él y parpadea una etiqueta «ID ???».
   2.ª versión (dic 2026, de la revisión del dueño: «el animalito se queda con sus colores, los aros delgados, el dron es un puntito
   y en chiquito parece un brillo azul cualquiera»): encima del animalito siempre van rayitas de holograma y un velo azul tenue;
   al reimprimirlo, lo que ya pasó la línea se pinta de azul con rayitas y parpadea; las 4 esquinas amarillas van SIEMPRE, pegadas
   al animalito (en chiquito también se ven: quedan dentro del aro que se enseña), se abren mientras lo imprime y se cierran con
   un parpadeo; un aro de luz punteado que gira pegado a él (también se ve en chiquito); los aros grandes más gruesos y el dron
   más grande, con su foquito y su luz. La versión quieta (sin animaciones) deja las rayitas, el aro y las esquinas. */
AU.holo={n:'Proyector',k:'holo',shop:1,t:'Proyector',sub:'Aura del set «Holograma»',em:'',snap:1.25,
 d:'Tu animalito es un <b>holograma</b>: un <b>proyector</b> le echa un cono de luz azul, dos <b>aros de luz</b> giran con un <b>dron</b> que le da la vuelta y cada tanto una línea de luz lo <b>vuelve a imprimir</b> y una mira amarilla se cierra sobre él.',
 g(p,D){const B='#2f8cff',BL='#9fd4ff',BW='#e6f6ff',Y='#ffe14d',T=4;
  D.push(`<linearGradient id="${p}C" gradientUnits="userSpaceOnUse" x1="0" y1="214" x2="0" y2="-30"><stop offset="0" stop-color="${BL}" stop-opacity=".5"/><stop offset=".45" stop-color="${B}" stop-opacity=".16"/><stop offset="1" stop-color="${B}" stop-opacity="0"/></linearGradient>`);
  D.push(`<linearGradient id="${p}S" x1="0" x2="1"><stop offset="0" stop-color="${BW}" stop-opacity="0"/><stop offset=".5" stop-color="${BW}"/><stop offset="1" stop-color="${BW}" stop-opacity="0"/></linearGradient>`);
  D.push(`<clipPath id="${p}K"><circle cx="100" cy="100" r="99"/></clipPath><pattern id="${p}L" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="1.6" fill="${BL}"/></pattern>`);
  /* atrás: el resplandor, el cono de luz que parpadea y las rayitas que suben por él */
  let b=`<g>${halo(p,D,B,106,150,.7)}${A('opacity','.7;1;.7',2.4)}</g>`;
  b+=`<path d="M48 212L152 212L236 -26L-36 -26Z" fill="url(#${p}C)">${A('opacity','1;1;.55;1;.8;1;1',3.2,'keyTimes="0;.55;.57;.6;.63;.66;1"')}</path>`;
  for(let i=0;i<5;i++){const d=f(i*.5);b+=`<line x1="40" x2="160" y1="210" y2="210" stroke="${BL}" stroke-width="1.6" opacity="0">${A('y1','210;-10',2.5,`begin="-${d}s"`)}${A('y2','210;-10',2.5,`begin="-${d}s"`)}${A('x1','46;-20',2.5,`begin="-${d}s"`)}${A('x2','154;220',2.5,`begin="-${d}s"`)}${A('opacity','0;.6;0',2.5,`begin="-${d}s"`)}</line>`}
  /* la mitad de atrás de los dos aros inclinados (con rayitas que corren) */
  const ring=(rx,ry,rot,c,w,da,du,half)=>`<g transform="rotate(${rot} 100 100)"><path d="M${100+rx} 100A${rx} ${ry} 0 0 ${half?1:0} ${100-rx} 100" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${da?`stroke-dasharray="${da}"`:''}>${da?A('stroke-dashoffset','0;-120',du):''}</path></g>`;
  b+=ring(146,38,-12,B,11,'',0,0).replace('stroke-width="11"','stroke-width="11" opacity=".3"')+ring(146,38,-12,BL,3.4,'34 8 6 12',1.6,0)+ring(132,30,14,Y,2.4,'4 10',2.4,0).replace('<path','<path opacity=".85"');
  /* el aro de luz pegado a él: punteado, gira y parpadea con la señal (en chiquito es lo que se ve) */
  b+=circ(112,B,10,'opacity=".28"')+`<g>${AT('rotate','0 100 100;360 100 100',9)}${circ(112,BL,3,'stroke-dasharray="22 7 5 7" stroke-linecap="round"')}</g>`+
    `<g>${A('opacity','.9;.9;.3;.9;.6;.9;.9',T,'keyTimes="0;.33;.35;.37;.39;.41;1"')}${AT('rotate','360 100 100;0 100 100',14)}${circ(119,Y,1.6,'stroke-dasharray="3 14" stroke-linecap="round" opacity=".8"')}</g>`;
  /* el dron que le da la vuelta (mitad de atrás: se ve detrás del animalito) */
  const drone=`<g><ellipse cx="-9" cy="-6" rx="6" ry="1.6" fill="${BL}" opacity=".75"/><ellipse cx="9" cy="-6" rx="6" ry="1.6" fill="${BL}" opacity=".75"/><g fill="#0b1830" stroke="${BL}" stroke-width="1.6" stroke-linecap="round"><path d="M-14 -4.4h8M6 -4.4h8"/><rect x="-7" y="-5" width="14" height="9" rx="4.5"/></g><circle cy="3.4" r="2.6" fill="${BW}"/><circle cx="3.2" cy="-1.4" r="1.8" fill="${Y}">${A('opacity','1;.1;1',.8)}</circle></g>`;
  const OP='M240 100A140 34 0 0 1 -40 100A140 34 0 0 1 240 100';
  b+=`<g transform="rotate(-12 100 100)"><g opacity="0">${A('opacity','0;1;0',5,'keyTimes="0;.5;1" calcMode="discrete"')}<g transform="scale(1.15)">${drone}</g><animateMotion path="${OP}" dur="5s" ${RG}/></g></g>`;
  /* enfrente: el proyector de abajo (su orilla de neón amarillo late) */
  let fr=`<ellipse cx="100" cy="214" rx="60" ry="13" fill="#071a3d" stroke="${BL}" stroke-width="2"/><ellipse cx="100" cy="214" rx="60" ry="13" fill="none" stroke="${Y}" stroke-width="6" opacity=".25">${A('opacity','.15;.45;.15',1.6)}</ellipse>`+
    `<ellipse cx="100" cy="212" rx="44" ry="8" fill="${BL}" opacity=".5">${A('opacity','.35;.7;.35',1.6)}</ellipse><ellipse cx="100" cy="211" rx="22" ry="4" fill="${BW}"/>`+
    [-42,-24,24,42].map((x,i)=>`<circle cx="${100+x}" cy="${f(214+Math.abs(x)*.05)}" r="2.2" fill="${Y}">${A('opacity','1;.2;1',1.2,`begin="-${f(i*.3)}s"`)}</circle>`).join('');
  /* encima del animalito (recortado a su círculo): siempre rayitas de holograma que bajan y un velo azul tenue; al reimprimirlo, lo que
     ya pasó la línea se pinta de azul con rayitas (sube con ella), y luego todo parpadea en azul */
  fr+=`<g clip-path="url(#${p}K)"><circle cx="100" cy="100" r="99" fill="${B}" opacity=".12"/><g opacity=".22">${AT('translate','0 0;0 5',.5)}<rect x="0" y="-6" width="200" height="212" fill="url(#${p}L)"/></g>`+
    `<g opacity="0">${A('opacity','0;.95;.95;.6;0;0',T,'keyTimes="0;.02;.3;.36;.46;1"')}<g>${AT('translate','0 0;0 -232;0 -232',T,'keyTimes="0;.32;1"')}<rect x="0" y="209" width="200" height="240" fill="${B}" opacity=".42"/><rect x="0" y="209" width="200" height="240" fill="url(#${p}L)" opacity=".8"/></g></g>`+
    `<circle cx="100" cy="100" r="99" fill="${BL}" opacity="0">${A('opacity','0;0;.42;0;.3;.05;.22;0;0',T,'keyTimes="0;.32;.335;.35;.365;.38;.395;.42;1"')}</circle>`+
    `<g opacity="0">${A('opacity','0;0;1;0;0',T,'keyTimes="0;.33;.345;.37;1"')}<rect x="0" y="0" width="200" height="200" fill="none"/>${[46,88,131].map((y,i)=>`<rect x="${i%2?-6:6}" y="${y}" width="200" height="${4+i*2}" fill="${BW}" opacity=".55"/>`).join('')}</g></g>`;
  /* la mitad de enfrente de los aros y el dron cuando pasa por delante */
  fr+=ring(146,38,-12,B,11,'',0,1).replace('stroke-width="11"','stroke-width="11" opacity=".3"')+ring(146,38,-12,BL,3.4,'34 8 6 12',1.6,1)+ring(132,30,14,Y,2.4,'4 10',2.4,1).replace('<path','<path opacity=".85"');
  fr+=`<g transform="rotate(-12 100 100)"><g opacity="0">${A('opacity','0;1;0',5,'keyTimes="0;.5;1" calcMode="discrete" begin="-2.5s"')}<g transform="scale(1.6)"><circle r="13" fill="${B}" opacity=".3">${A('opacity','.2;.45;.2',1.2)}</circle>${drone}</g><animateMotion path="${OP}" dur="5s" ${RG}/></g></g>`;
  /* cada 4 s la línea de luz lo vuelve a imprimir de abajo arriba (con un destello en cada orilla) */
  fr+=`<g opacity="0">${A('opacity','0;1;1;0;0',T,'keyTimes="0;.02;.3;.34;1"')}<g>${AT('translate','0 0;0 -232;0 -232',T,'keyTimes="0;.32;1"')}<rect x="-8" y="208" width="216" height="3" rx="1.5" fill="url(#${p}S)"/><rect x="-8" y="206" width="216" height="7" rx="3.5" fill="${B}" opacity=".35"/><circle cx="-6" cy="209.5" r="3" fill="${BW}"/><circle cx="206" cy="209.5" r="3" fill="${BW}"/></g></g>`;
  /* la mira de neón amarillo: 4 esquinas SIEMPRE, pegadas al animalito (en chiquito también se ven); mientras lo imprime se abren
     y al terminar se cierran sobre él con un parpadeo */
  const cor=(sx,sy)=>`<path d="M${100+sx*84} ${100+sy*84}v${-sy*20}M${100+sx*84} ${100+sy*84}h${-sx*20}" fill="none" stroke="${Y}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  fr+=`<g>${A('opacity','1;1;.85;.85;.2;1;.4;1;1',T,'keyTimes="0;.04;.08;.3;.34;.36;.38;.4;1"')}`+
    `<g stroke="${Y}" opacity=".35" stroke-width="12">${[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sy])=>`<g>${AT('translate',`0 0;${f(sx*14)} ${f(sy*14)};${f(sx*14)} ${f(sy*14)};0 0;0 0`,T,'keyTimes="0;.06;.3;.36;1"')}${cor(sx,sy).replace('stroke-width="5.5"','stroke-width="12"')}</g>`).join('')}</g>`+
    `<g>${[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sy])=>`<g>${AT('translate',`0 0;${f(sx*14)} ${f(sy*14)};${f(sx*14)} ${f(sy*14)};0 0;0 0`,T,'keyTimes="0;.06;.3;.36;1"')}${cor(sx,sy)}</g>`).join('')}</g></g>`;
  /* la etiqueta «ID ???» que parpadea arriba a la derecha */
  fr+=`<g font-family="monospace" font-weight="800" font-size="13" fill="${Y}"><rect x="160" y="-34" width="62" height="18" rx="3" fill="#071a3d" stroke="${BL}" stroke-width="1.4" opacity=".9"/><text x="167" y="-21">ID ???</text>${A('opacity','1;1;0;1;.3;1;1',3.4,'keyTimes="0;.6;.62;.65;.67;.7;1"')}</g>`;
  return{b,f:fr}}};
AU.kaiju={n:'Lava',k:'kaiju',shop:1,t:'Magma vivo',sub:'Aura del set «Kaiju volcán»',em:'',snap:1.3,
 g(p,D){const T=4,rot=(d,rev,fr)=>`<animateTransform attributeName="transform" type="rotate" from="${fr||0} 100 100" to="${(fr||0)+(rev?-360:360)} 100 100" dur="${d}s" ${RG}/>`;
  D.push(`<radialGradient id="${p}H" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="146"><stop offset=".66" stop-color="#ff5a0a" stop-opacity="0"/><stop offset=".78" stop-color="#ff6a14" stop-opacity=".45"/><stop offset=".9" stop-color="#c2410c" stop-opacity=".16"/><stop offset="1" stop-color="#8a1a04" stop-opacity="0"/></radialGradient>`);
  /* atrás: el brillo que late, la costra (rojo oscuro) y encima tramos de lava que corren a distinto paso (naranja, ámbar y su
     centro claro) y placas de costra oscura que pasan despacio */
  const b=`<circle cx="100" cy="100" r="146" fill="url(#${p}H)">${A('opacity','.75;1;.75',2.2)}</circle>`+circ(112,'#3a0a02',22)+circ(112,'#a8240a',18)+
    `<g>${rot(9)}${circ(112,'#ff6a14',13,'stroke-dasharray="46 10 22 16 30 12" stroke-linecap="round"')}</g>`+
    `<g>${rot(6.5,1,40)}${circ(112,'#ffb347',7,'stroke-dasharray="20 34 9 26 14 40" stroke-linecap="round"')}</g>`+
    `<g>${rot(4,0,80)}${circ(112,'#fff0c0',2.4,'stroke-dasharray="10 50 4 36 7 60" stroke-linecap="round"')}</g>`+
    `<g>${rot(16,0,15)}${circ(112,'#260602',15,'stroke-dasharray="26 38 14 52 20 46" stroke-linecap="butt" opacity=".82"')}</g>`;
  /* enfrente: un destello que recorre el anillo, un pulso de calor y brasas que suben de la parte de arriba */
  let em='';for(let i=0;i<9;i++){const a=(-150+i*15+(i%2)*6)*R,x=f(100+Math.cos(a)*112),y=f(100+Math.sin(a)*112),d=f((i*.37)%1.6),du=f(1.6+(i%3)*.3);
    em+=`<circle cx="${x}" cy="${y}" r="${f(1.4+(i%3)*.6)}" fill="#ffd27a" opacity="0">${AT('translate',`0 0;${i%2?6:-6} -46`,du,`begin="-${d}s"`)}${A('opacity','0;1;.8;0',du,`keyTimes="0;.15;.6;1" begin="-${d}s"`)}</circle>`}
  const fr=`<circle cx="100" cy="100" r="112" fill="none" stroke="#fff3c4" stroke-width="8" stroke-dasharray="70 634" stroke-linecap="round" opacity="0">`+
      `${A('stroke-dashoffset','0;-704',T,'keyTimes="0;1" calcMode="spline" keySplines=".4 0 .2 1"')}${A('opacity','0;0;.95;.95;0',T,'keyTimes="0;.08;.15;.7;.85"')}</circle>`+
    `<circle cx="100" cy="100" r="112" fill="none" stroke="#ff8a1a" stroke-width="24" opacity="0">${A('opacity','0;0;.35;0;0',T,'keyTimes="0;.1;.2;.5;1"')}</circle>`+em;
  return{b,f:fr}}};

/* ===================== ARMAR LAS IMÁGENES Y EL CSS ===================== */
const MIT=['rompe','invicto','perfecto','gente','remontada','luz','travieso','muralla','bicampeon'],SEC=['gemelos','tigres','filo','destino','mente'],LEG=['imparable','gigantes'];
const RC=id=>SEC.includes(id)?'#ff2b4d':LEG.includes(id)?'#ffb020':'#ff5ce1';
const SVG=(D,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 320 320"><defs>${D}</defs>${body}</svg>`;
/* versión quieta (modo ligero): sin animaciones, cada cosa con el primer valor de su animación */
let still=s=>s;
try{const DP=new DOMParser(),XS=new XMLSerializer();still=s=>{try{const d=DP.parseFromString(s,'image/svg+xml');if(d.getElementsByTagName('parsererror').length)return s;
  ['animate','animateTransform','animateMotion'].forEach(tg=>{const L=d.getElementsByTagName(tg);for(let i=L.length-1;i>=0;i--){const an=L[i],pa=an.parentNode,v=tg==='animateMotion'?'':String(an.getAttribute('values')||an.getAttribute('from')||'').split(';')[0].trim();
    if(v&&pa){if(tg==='animateTransform')pa.setAttribute('transform',(an.getAttribute('type')||'translate')+'('+v+')');else pa.setAttribute(an.getAttribute('attributeName'),v)}pa.removeChild(an)}});
  return XS.serializeToString(d)}catch(e){return s}}}catch(e){}
const URLS=[];const url=s=>{let u;try{u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));URLS.push(u)}catch(e){u='data:image/svg+xml,'+encodeURIComponent(s)}return 'url("'+u+'")'};
const badge=(e,c)=>SVG('',`<circle cx="200" cy="0" r="31" fill="#1f0c2e" stroke="${c}" stroke-width="5"/><text x="200" y="12" text-anchor="middle" font-size="34" font-family="Noto Color Emoji,Apple Color Emoji,Segoe UI Emoji,sans-serif">${e}</text>`);
const V={};let css='';
Object.keys(AU).forEach(id=>{const a=AU[id],D=[],g=a.g('u'+id,D),dd=D.join(''),b=SVG(dd,g.b),fr=SVG(dd,g.f),sel=id==='mit'?'.aura-mit':id==='sec'?'.aura-sec':id==='creador'?'.aus-creador':id==='creadorb'?'.aus-creadorb':a.shop?'.aus-'+id:'.aul-'+id;
  css+=`${sel}.auv{--auB:${url(b)};--auF:${url(fr)};--auBs:${url(still(b))};--auFs:${url(still(fr))}}`;/* (dic 2026: sin el circulito con el emoji: el dueño pidió quitar ese «mini icono» de los animalitos) */V[a.shop?'s:'+id:id]=1});
/* las capas: atrás y enfrente del animalito (el emoji va en la capa de enfrente) */
css='.auv{--auE:none}'+css+'.aura.auv{position:relative;isolation:isolate;box-shadow:none;animation:none}'+
  '.auv::before,.auv::after{content:""!important;display:block!important;position:absolute!important;left:-30%!important;top:-30%!important;right:auto!important;bottom:auto!important;width:160%!important;height:160%!important;'+
  'border-radius:0!important;background:none!important;background-repeat:no-repeat!important;background-position:center!important;background-size:100% 100%!important;pointer-events:none!important;font-size:0!important}'+
  '.auv:not(.aus-creador)::before,.auv:not(.aus-creador)::after{animation:none!important;filter:none!important;transform:none!important}'+
  '.auv::before{z-index:-1!important;background-image:var(--auB)!important}.auv::after{z-index:1!important;background-image:var(--auE),var(--auF)!important}'+
  '.lite .auv::before{background-image:var(--auBs)!important}.lite .auv::after{background-image:var(--auE),var(--auFs)!important}'+
  /* en chiquito no va el emoji (no se alcanza a ver) y en los puntitos del vestidor solo la capa de atrás */
  '.chat-m .bub>i.auv::after,.j-pav.auv::after,.me-av.auv::after,.ver .j-hud .tk>i.auv::after{background-image:var(--auF)!important}.lite .chat-m .bub>i.auv::after,.lite .j-pav.auv::after,.lite .me-av.auv::after,.lite .ver .j-hud .tk>i.auv::after{background-image:var(--auFs)!important}'+
  '.prof-dot.auv::before,.prof-dot.auv::after{left:-25%!important;top:-25%!important;width:150%!important;height:150%!important}.prof-dot.auv::after{background-image:radial-gradient(circle,#1f0c2e 0 29%,rgba(31,12,46,0) 30%)!important}'+
  /* las fichas del equipo conservan su anillo de color */
  '.tk>i.aura.auv{box-shadow:0 0 0 3px var(--tc,#ffd76a)}'+
  /* en chiquito (inicio, sala, chat, quien contesta, juntas, relámpago): solo lo cercano al aro, sin lo que queda lejos
     ni el emoji, para que no tape nombres ni se salga del recuadro */
  /* v91 (de raíz, lo pidió el dueño: «el ícono chico y el aura gigante»): en todo lo chico el aura es solo un aro delgado
     ALREDEDOR del ícono y proporcional a él en cualquier tamaño: se ve hasta el 62 % del ancho del ícono desde su centro
     (aro de 12 % por fuera) y la capa de enfrente no tapa el ícono (solo su orilla, desde el 48 %). */
  /* v97: tu ícono de arriba a la izquierda (.me-av) ya NO va aquí: lleva su aura completa, igual de proporcionada que en la
     tarjeta de «va a contestar» (el dueño lo pidió 4 veces; la falla de raíz era el dibujo, más chico que su cuadro) */
  (()=>{const C=['.hi-av','.j-sayav','.tk>i','.fl-p>i','.chat-m .bub>i','.j-pav','.vt-av.sm','.prof-av.sm'].map(x=>x+'.auv');
    return C.map(x=>x+'::before,'+x+'::after').join(',')+'{clip-path:circle(39% at 50% 50%)}'+
      C.map(x=>x+'::after').join(',')+'{-webkit-mask-image:radial-gradient(circle farthest-side,transparent 59%,#000 62%);mask-image:radial-gradient(circle farthest-side,transparent 59%,#000 62%)}'+
      C.map(x=>x+'::after').join(',')+'{background-image:var(--auF)!important}'+C.map(x=>'.lite '+x+'::after').join(',')+'{background-image:var(--auFs)!important}'})()+
  /* en grande (tu perfil y el vestidor): espacio alrededor para que el aura completa quepa sin tapar tu nombre */
  '.pme .prof-av.auv{margin:30px 0 34px}.vstage .vs-av{margin:26px 30px 30px 22px}';
const st=document.createElement('style');st.id='auv-css';st.textContent=css;document.head.appendChild(st);
window.AUV=V;
/* «Vacío carmesí» (Tiempo borrado) en grande: sus 3 capas con mezcla de colores (el negativo carmesí que se ve sobre el animalito
   por el desgarre) no caben en ::before/::after. En el perfil, el vestidor y la vitrina se ponen como SVG dentro del animalito
   (.atb-au, con data-ext/data-fxk para que no las borren al redibujar), todas con el mismo reloj (setCurrentTime); entonces las
   capas de siempre se apagan. En chiquito y en modo ligero se queda con las capas de siempre. */
if(AU.creadorb)(()=>{const AB=AU.creadorb,BIG='.prof-av:not(.sm),.vs-av,.vt-av:not(.sm),.vit .j-pav.vt-big',HS=document.getElementsByClassName('aus-creadorb'),IN=document.getElementsByClassName('atb-au');
  let n=0,pend=0;const ok=h=>{try{return h.classList.contains('auv')&&h.matches(BIG)&&!h.closest('.lite')}catch(e){return false}};
  const lay=(c,st)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 320 320" style="position:absolute;left:-30%;top:-30%;width:160%;height:160%;max-width:none;display:block;border-radius:0;overflow:visible;pointer-events:none;${st}">${c}</svg>`;
  const put=h=>{const m=AB.mk('atb'+(++n)+'_'),w=document.createElement('i');w.className='atb-au';w.setAttribute('data-ext','');w.setAttribute('data-fxk','atb');w.setAttribute('aria-hidden','true');
    w.innerHTML=lay(`<defs>${m.defs}</defs>${m.back}`,'z-index:-1')+m.mix.map(([b,c])=>lay(c,'z-index:1;mix-blend-mode:'+b)).join('')+lay(`<defs>${m.defs}</defs>${m.front}`,'z-index:1');
    h.appendChild(w);h.setAttribute('data-fxatb','1');const t=(performance.now()/1000)%18.4;[].forEach.call(w.children,v=>{try{v.setCurrentTime(t)}catch(e){}})};
  const scan=()=>{pend=0;for(let i=IN.length-1;i>=0;i--){const w=IN[i],h=w.parentElement;if(!h||!h.classList.contains('aus-creadorb')||!ok(h)){if(h)h.removeAttribute('data-fxatb');w.remove()}}
    for(let i=0;i<HS.length;i++){const h=HS[i];if(!ok(h)){h.removeAttribute('data-fxatb');continue}let has=0;for(let j=0;j<h.children.length;j++)if(h.children[j].classList.contains('atb-au')){has=1;break}if(!has)put(h)}};
  const go=()=>{if(!pend&&(HS.length||IN.length)){pend=1;(window.requestAnimationFrame||setTimeout)(scan)}};
  try{new MutationObserver(go).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}catch(e){}
  window.__atbAu=scan})();
st.textContent+='.atb-au{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}.aura.auv.aus-creadorb[data-fxatb]::before,.aura.auv.aus-creadorb[data-fxatb]::after{background-image:none!important}';
}catch(e){try{console.warn('auras',e)}catch(er){}}})();
