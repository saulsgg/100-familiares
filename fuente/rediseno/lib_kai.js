/* ===================== KAIJUS DE LOS PREMIOS DE TEMPORADA (muestra de la entrega 3) =====================
   Todos en el estilo 1 (contorno de un tono oscuro del relleno, sombra de un tono abajo a la derecha, brillo arriba a la
   izquierda), pero agresivos: cejas en V, pupilas de rendija, colmillos. Cuerpo completo en 240×254 (el piso en y≈248).
   Cada uno: KJ.<k>.full(p,o) = cuerpo completo (o.roar: boca abierta rugiendo) y KJ.<k>.head(p,o) = solo la cabeza (para
   asomarse en burbujas y auras). p = prefijo único para los id. */
const KJ=(()=>{
const MIR=(s,w)=>`<g transform="translate(${w||240} 0) scale(-1 1)">${s}</g>`;
const f=n=>+(+n).toFixed(2);
const glowF=(id,s)=>`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
const star=(x,y,r,c)=>`<path d="M${x} ${y-r}Q${f(x+r*.18)} ${f(y-r*.18)} ${x+r} ${y}Q${f(x+r*.18)} ${f(y+r*.18)} ${x} ${y+r}Q${f(x-r*.18)} ${f(y+r*.18)} ${x-r} ${y}Q${f(x-r*.18)} ${f(y-r*.18)} ${x} ${y-r}Z" fill="${c||'#fff'}"/>`;
const lin=(id,a,b,c,v)=>`<linearGradient id="${id}" x1="0" y1="${v?0:1}" x2="0" y2="${v?1:0}"><stop offset="0" stop-color="${a}"/>${c?`<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>`:`<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
/* ojo fiero: almendra de color con pupila de rendija y un brillito; la ceja la pone cada quien */
const eyeF=(x,y,w,h,iris,O,a)=>`<g transform="rotate(${a||0} ${x} ${y})"><path d="M${x-w} ${y} Q${x} ${y-h*1.25} ${x+w} ${y} Q${x} ${y+h*1.1} ${x-w} ${y}Z" fill="${iris}" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>
 <ellipse cx="${x}" cy="${y}" rx="${f(w*.2)}" ry="${f(h*.78)}" fill="#1a0a10"/><circle cx="${f(x-w*.42)}" cy="${f(y-h*.32)}" r="${f(h*.3)}" fill="#fff"/></g>`;
/* brazo con contorno (trazo grueso + trazo de relleno) */
const limb=(d,w,c,O)=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="${w+7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* forma con sombra de un tono recortada adentro y su contorno */
const shaded=(p,id,d,fill,shade,O,sw,sx,sy,srx,sry)=>`<clipPath id="${p}${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${p}${id})"><ellipse cx="${sx}" cy="${sy}" rx="${srx}" ry="${sry}" fill="${shade}"/></g><path d="${d}" fill="none" stroke="${O}" stroke-width="${sw||5}" stroke-linejoin="round"/>`;
const hl=(x,y,rx,ry,a,o)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a==null?-22:a} ${x} ${y})" fill="#fff" opacity="${o||.4}"/>`;
const fangs=(L,O)=>`<g fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round">${L.map(([x,y,w,h,up])=>`<path d="M${x-w} ${y} L${x} ${y+(up?-h:h)} L${x+w} ${y}Z"/>`).join('')}</g>`;

/* ===================== LAVA (1° de noviembre; el dibujo aprobado) ===================== */
const LV={b:'#e8553e',s:'#d04530',s2:'#a8321f',o:'#8a2416',be:'#ffe0b0',bl:'#e8a66a',cl:'#fff1d6',c1:'#fffbd0',c2:'#ffd23f',c3:'#ff8a1a',cro:'#b5560a',gl:'#ffc21a',hn:'#ffe8b0',hno:'#b5651d'};
const LBODY='M120 96 C158 96 180 130 182 168 C184 212 156 236 120 236 C84 236 56 212 58 168 C60 130 82 96 120 96Z',LBEL='M120 128 C146 128 156 150 156 178 C156 208 142 226 120 226 C98 226 84 208 84 178 C84 150 94 128 120 128Z';
const LHEAD='M64 94 C62 56 90 38 120 38 C150 38 178 56 176 94 C176 124 152 142 120 142 C88 142 64 124 64 94Z';
const crShape=(x,y,h,a)=>{const w=h*.27;return `<path transform="translate(${x} ${y}) rotate(${a})" d="M${-w} 0 L${-w} ${-h*.62} L0 ${-h} L${w} ${-h*.62} L${w} 0Z"/>`};
const crystal=(p,x,y,h,a,P)=>{P=P||LV;const w=h*.27;return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-w} 0 L${-w} ${-h*.62} L0 ${-h} L${w} ${-h*.62} L${w} 0Z" fill="url(#${p}cr)" stroke="${P.cro}" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M0 ${-h} L0 0" stroke="#fff" stroke-opacity=".5" stroke-width="2.4"/><path d="M${-w*.5} ${-h*.56} L${-w*.5} ${-h*.12}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></g>`};
const LBACK=[[120,58,46,0],[92,66,40,-20],[148,66,40,20],[70,86,34,-40],[170,86,34,40],[58,114,26,-62],[182,114,26,62]],LTAIL=[[180,197,22,8],[198,190,20,30],[212,177,16,52]];
const lavaDefs=p=>`${lin(p+'cr',LV.c3,LV.c2,LV.c1)}${glowF(p+'gw',6)}`;
/* boca: 0 = cerrada con los colmillos de fuera (respira) · 1 = rugiendo */
const lavaMouth=(p,open)=>open?`<path d="M94 106 Q120 98 146 106 Q150 138 120 140 Q90 138 94 106Z" fill="#4a0f22" stroke="${LV.o}" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="120" cy="129" rx="14" ry="7" fill="#ff6f8a"/>
  ${fangs([[105,106,5,10],[135,106,5,10]],LV.o)}`
 :`<path d="M96 112 Q120 106 144 112 Q142 124 120 125 Q98 124 96 112Z" fill="#4a0f22" stroke="${LV.o}" stroke-width="4.5" stroke-linejoin="round"/>${fangs([[105,111,4.5,8],[135,111,4.5,8]],LV.o)}`;
function lavaHead(p,o){o=o||{};const horn=`<path d="M86 58 C76 42 74 26 82 14 C88 30 98 40 104 50Z" fill="${LV.hn}" stroke="${LV.hno}" stroke-width="4" stroke-linejoin="round"/><path d="M84 40 q4 2 8 0" stroke="${LV.hno}" stroke-width="2.5" fill="none"/>`;
 return `${horn}${MIR(horn)}${shaded(p,'hc',LHEAD,LV.b,LV.s,LV.o,5,150,140,72,34)}${hl(92,56,17,7,-18)}
  <path d="M78 62 L106 74 M162 62 L134 74" stroke="${LV.o}" stroke-width="6" stroke-linecap="round"/>
  ${eyeF(97,86,13,10,'#ffd23f',LV.o,8)}${eyeF(143,86,13,10,'#ffd23f',LV.o,-8)}
  ${o.mouth!=null?o.mouth:lavaMouth(p,o.roar)}
  <ellipse cx="112" cy="99" rx="2.6" ry="2" fill="${LV.o}"/><ellipse cx="128" cy="99" rx="2.6" ry="2" fill="${LV.o}"/>`}
function lavaFull(p,o){o=o||{};const O=LV.o;
 const arm=`${limb('M80 142 C64 134 48 120 38 104',18,LV.b,O)}<g fill="${LV.cl}" stroke="${O}" stroke-width="3" stroke-linejoin="round"><path d="M22 100 l-6 -8 l9 1z"/><path d="M27 88 l-3 -10 l8 4z"/><path d="M37 82 l1 -10 l6 7z"/></g>
  <path d="M60 124 q4 -6 10 -4 M50 112 q4 -6 10 -4" stroke="${LV.s2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const foot=`<ellipse cx="94" cy="234" rx="25" ry="14" fill="${LV.b}" stroke="${O}" stroke-width="4.5"/><g fill="${LV.cl}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"><path d="M76 240 l-3 9 l8 -3z"/><path d="M90 244 l0 9 l6 -6z"/><path d="M104 242 l4 8 l3 -8z"/></g>`;
 const sc=(x,y)=>`<path d="M${x} ${y} q4.5 5.5 9 0" stroke="${LV.s2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 return `<defs>${lavaDefs(p)}</defs><ellipse cx="120" cy="248" rx="74" ry="9" fill="#000" opacity=".28"/>
 <g fill="${LV.gl}" filter="url(#${p}gw)" opacity=".95" class="kj-glow">${LBACK.concat(LTAIL).map(c=>crShape(...c)).join('')}</g>
 <path d="M152 214 C190 226 222 210 228 174 C230 162 218 158 214 168 C208 188 190 200 160 196Z" fill="${LV.b}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
 ${LTAIL.map(c=>crystal(p,...c)).join('')}${LBACK.map(c=>crystal(p,...c)).join('')}
 ${arm}${MIR(arm)}
 ${shaded(p,'bc',LBODY,LV.b,LV.s,O,5,156,206,70,58)}
 ${sc(68,150)}${sc(64,176)}${sc(72,202)}${sc(162,150)}${sc(168,176)}${sc(160,202)}${sc(78,164)}${sc(156,188)}
 <clipPath id="${p}bl"><path d="${LBEL}"/></clipPath><path d="${LBEL}" fill="${LV.be}" stroke="${LV.bl}" stroke-width="3.5"/>
 <g clip-path="url(#${p}bl)" stroke="${LV.bl}" stroke-width="3" fill="none">${[150,166,182,198,214].map(y=>`<path d="M80 ${y} Q120 ${y+8} 160 ${y}"/>`).join('')}</g>
 ${foot}${MIR(foot)}
 <g class="kj-head">${lavaHead(p,o)}</g>`}

/* ===================== MECAKAIJU (1° de diciembre) =====================
   Acero azulado con placas, visor rojo en V, reactor en el pecho, aletas de metal con foquitos rojos en vez de
   cristales, propulsores en la espalda y los pies, cola de anillos. */
const MK={b:'#9fb2cc',s:'#7d92b0',d:'#5a6d8c',o:'#24304a',j:'#3b4763',r:'#ff2d3d',r2:'#ff8a7a',y:'#ffd23f',lt:'#e6eefa'};
const MBODY='M120 98 C160 98 182 132 182 170 C182 214 156 236 120 236 C84 236 58 214 58 170 C58 132 80 98 120 98Z';
const MHEAD='M72 98 L76 62 Q80 44 100 40 L140 40 Q160 44 164 62 L168 98 Q166 128 146 134 L94 134 Q74 128 72 98Z';
const fin=(x,y,h,a)=>{const w=h*.3;return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-w} 0 L${-w*.55} ${-h} L${w*.75} ${-h*.78} L${w} 0Z" fill="${MK.b}" stroke="${MK.o}" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M${-w*.5} ${-h*.12} L${-w*.3} ${-h*.82}" stroke="${MK.lt}" stroke-width="2.6" stroke-linecap="round"/><path d="M${w*.2} ${-h*.15} L${w*.3} ${-h*.68}" stroke="${MK.r}" stroke-width="3.4" stroke-linecap="round" class="kj-led"/></g>`};
const MBACK=[[120,62,42,0],[94,70,36,-22],[146,70,36,22],[74,90,30,-42],[166,90,30,42]];
function mecaHead(p,o){o=o||{};const O=MK.o;
 const ant=`<path d="M92 46 L70 18 L84 22 L100 42Z" fill="${MK.d}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="72" cy="20" r="3.5" fill="${MK.r}" class="kj-led"/>`;
 const jaw=o.jaw!=null?o.jaw:mecaJaw(o.roar);
 return `${ant}${MIR(ant)}${shaded(p,'mh',MHEAD,MK.b,MK.s,O,5,150,132,64,30)}${hl(96,56,16,6,-14)}
  <path d="M84 84 L120 98 L156 84 L156 72 L120 84 L84 72Z" fill="#1a0a14" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M90 80 L120 91 L150 80" stroke="${MK.r}" stroke-width="5" fill="none" stroke-linecap="round" class="kj-visor"/><path d="M90 80 L120 91 L150 80" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>${o.visor||''}
  <path d="M78 104 h10 M78 110 h10 M152 104 h10 M152 110 h10" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
  <path d="M106 56 L134 56" stroke="${MK.d}" stroke-width="3" stroke-linecap="round"/>${jaw}`}
function mecaJaw(open){const O=MK.o;return open?`<path d="M88 112 L152 112 L146 140 Q120 150 94 140Z" fill="#2a0a12" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M98 134 Q120 142 142 134" stroke="${MK.r}" stroke-width="3" fill="none" opacity=".8"/>
   ${fangs([[98,112,4,8],[110,112,4,8],[130,112,4,8],[142,112,4,8]],O)}<path d="M84 138 L156 138 L150 152 Q120 160 90 152Z" fill="${MK.d}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>${fangs([[100,139,4,7,1],[140,139,4,7,1]],O)}`
  :`<path d="M86 116 L154 116 L148 132 Q120 140 92 132Z" fill="${MK.d}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M94 116 L146 116" stroke="${O}" stroke-width="3"/>${fangs([[100,116,3.6,7],[112,116,3.6,7],[128,116,3.6,7],[140,116,3.6,7]],O)}`}
function mecaFull(p,o){o=o||{};const O=MK.o;
 const arm=`${limb('M82 144 C66 138 52 128 44 112',20,MK.b,O)}<circle cx="64" cy="134" r="9" fill="${MK.j}" stroke="${O}" stroke-width="3"/>
  <g fill="${MK.lt}" stroke="${O}" stroke-width="3" stroke-linejoin="round"><path d="M38 110 L22 104 L32 98Z"/><path d="M38 102 L28 88 L40 92Z"/><path d="M46 98 L46 82 L54 92Z"/></g>
  <rect x="36" y="118" width="22" height="10" rx="3" transform="rotate(-35 47 123)" fill="${MK.d}" stroke="${O}" stroke-width="3"/>`;
 const thr=`<path d="M74 104 L60 98 L54 128 L70 132Z" fill="${MK.d}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="62" cy="130" rx="9" ry="4" fill="${MK.j}" stroke="${O}" stroke-width="3"/>`;
 const foot=`<path d="M70 222 L118 222 L122 246 L66 246Z" fill="${MK.b}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><path d="M70 236 h50" stroke="${MK.d}" stroke-width="3"/>
  <g fill="${MK.lt}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"><path d="M70 246 l-6 6 l10 0z"/><path d="M92 246 l0 7 l8 -1z"/><path d="M112 246 l6 6 l3 -7z"/></g><rect x="74" y="226" width="12" height="6" rx="2" fill="${MK.r}" class="kj-led"/>`;
 const plate=(x,y)=>`<path d="M${x} ${y} l14 0 l-2 10 l-10 0z" fill="${MK.d}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
 return `<defs>${glowF(p+'gw',6)}<radialGradient id="${p}rc"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${MK.r2}"/><stop offset="1" stop-color="${MK.r}"/></radialGradient></defs>
 <ellipse cx="120" cy="250" rx="74" ry="8" fill="#000" opacity=".28"/>
 <g fill="${MK.r}" filter="url(#${p}gw)" opacity=".5" class="kj-glow">${MBACK.map(([x,y,h,a])=>`<circle cx="${x+Math.sin(a*Math.PI/180)*h*.5}" cy="${y-Math.cos(a*Math.PI/180)*h*.5}" r="8"/>`).join('')}</g>
 <g transform="translate(0 0)">${[0,1,2,3].map(i=>`<ellipse cx="${178+i*13}" cy="${206-i*12}" rx="${15-i*2}" ry="${12-i*2}" fill="${i%2?MK.d:MK.b}" stroke="${O}" stroke-width="3.5"/>`).join('')}<circle cx="222" cy="164" r="5" fill="${MK.r}" class="kj-led"/></g>
 ${MBACK.map(c=>fin(...c)).join('')}${thr}${MIR(thr)}
 ${arm}${MIR(arm)}
 ${shaded(p,'mb',MBODY,MK.b,MK.s,O,5,156,208,70,58)}
 <path d="M84 150 Q120 160 156 150 M80 178 Q120 188 160 178 M84 206 Q120 216 156 206" stroke="${MK.d}" stroke-width="3" fill="none"/>
 ${plate(66,156)}${plate(160,156)}${plate(64,190)}${plate(162,190)}
 <path d="M120 122 m-24 0 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0" fill="${MK.j}" stroke="${O}" stroke-width="4"/>
 <circle cx="120" cy="148" r="17" fill="${MK.j}" stroke="${O}" stroke-width="4"/><circle cx="120" cy="148" r="11" fill="url(#${p}rc)" class="kj-core"/>
 ${[0,60,120,180,240,300].map(a=>{const r=a*Math.PI/180;return `<circle cx="${f(120+Math.sin(r)*14)}" cy="${f(148-Math.cos(r)*14)}" r="1.6" fill="${MK.lt}"/>`}).join('')}
 ${foot}${MIR(foot)}
 <g class="kj-head">${mecaHead(p,o)}</g>`}

/* ===================== DRAGÓN DEL TRUENO (2° de noviembre) =====================
   Dorado, tres cabezas con cuernos de rayo, alas con piel eléctrica azul y cola con punta de rayo. */
const DR={b:'#f2b51f',s:'#d4920e',o:'#7a4a06',be:'#fff0b8',bl:'#e2b456',e:'#7ff3ff',e2:'#2fb8ff',m:'#3a0a1a'};
const bolt=(x,y,s,a,c,O)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M-3 0 L-9 -14 L-4 -14 L-10 -30 L6 -10 L0 -10 L5 0Z" fill="${c}" stroke="${O}" stroke-width="${f(2.6/s)}" stroke-linejoin="round"/>`;
function drHead(p,x,y,s,a,o){o=o||{};const O=DR.o,id=p+'dh'+Math.round(x);const sk='M-24 -6 Q-26 -30 0 -32 Q26 -30 24 -6 L18 20 Q0 30 -18 20Z';
 const mouth=o.roar?`<path d="M-15 8 Q0 2 15 8 L11 30 Q0 38 -11 30Z" fill="${DR.m}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>${fangs([[-9,8,2.6,7],[9,8,2.6,7],[-6,31,2.4,6,1],[6,31,2.4,6,1]],O)}`
  :`<path d="M-14 12 Q0 8 14 12 L10 22 Q0 26 -10 22Z" fill="${DR.m}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>${fangs([[-8,12,2.6,6],[8,12,2.6,6]],O)}`;
 return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${bolt(-12,-24,1,-22,DR.e,'#1a6a9a')}${bolt(12,-24,1,22,DR.e,'#1a6a9a').replace('translate(12','translate(12').replace(/d="[^"]+"/,'d="M3 0 L9 -14 L4 -14 L10 -30 L-6 -10 L0 -10 L-5 0Z"')}
  <g fill="${DR.e}" stroke="#1a6a9a" stroke-width="2.4" stroke-linejoin="round"><path d="M-24 -4 L-36 -10 L-30 2Z"/><path d="M24 -4 L36 -10 L30 2Z"/></g>
  ${shaded(id,'',sk,DR.b,DR.s,O,4,14,22,22,16)}${hl(-12,-20,8,3.4,-20)}
  <path d="M-19 -15 L-4 -8 M19 -15 L4 -8" stroke="${O}" stroke-width="4.2" stroke-linecap="round"/>
  ${eyeF(-10,-5,7,5,DR.e,O,10)}${eyeF(10,-5,7,5,DR.e,O,-10)}<ellipse cx="-4" cy="6" rx="1.8" ry="1.3" fill="${O}"/><ellipse cx="4" cy="6" rx="1.8" ry="1.3" fill="${O}"/>${mouth}</g>`}
function drFull(p,o){o=o||{};const O=DR.o;
 const wing=`<path d="M92 128 L24 30 L14 46 L-6 48 L2 76 L-14 98 L12 112 L10 138 L66 142Z" fill="url(#${p}wm)" stroke="${O}" stroke-width="4" stroke-linejoin="round" opacity=".95"/>
  <path d="M92 128 L24 30 M66 142 L2 76 M80 134 L-6 48 M74 138 L-14 98" stroke="${DR.b}" stroke-width="5" stroke-linecap="round"/><path d="M92 128 L24 30" stroke="${O}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
  <path d="M24 30 l-4 -12 l9 6z" fill="${DR.be}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M34 112 L22 98 L30 94 L14 74" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round" class="kj-zap" opacity=".9"/>`;
 const neck=(d)=>limb(d,20,DR.b,O);
 const arm=`${limb('M84 154 C72 150 62 142 56 132',14,DR.b,O)}<g fill="${DR.be}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"><path d="M50 132 l-8 -4 l7 -4z"/><path d="M54 126 l-4 -8 l8 2z"/></g>`;
 const foot=`<ellipse cx="96" cy="236" rx="22" ry="12" fill="${DR.b}" stroke="${O}" stroke-width="4.5"/><g fill="${DR.be}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"><path d="M80 241 l-3 8 l8 -3z"/><path d="M94 245 l0 8 l6 -6z"/><path d="M107 243 l4 7 l2 -8z"/></g>`;
 const BODY='M120 118 C154 118 176 146 176 178 C176 216 152 238 120 238 C88 238 64 216 64 178 C64 146 86 118 120 118Z',BEL='M120 144 C140 144 150 162 150 184 C150 210 138 228 120 228 C102 228 90 210 90 184 C90 162 100 144 120 144Z';
 return `<defs>${glowF(p+'gw',5)}<linearGradient id="${p}wm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bff6ff"/><stop offset=".5" stop-color="${DR.e2}"/><stop offset="1" stop-color="#1b4fd0"/></linearGradient></defs>
 <ellipse cx="120" cy="248" rx="72" ry="8" fill="#000" opacity=".28"/>
 <g class="kj-wing">${wing}${MIR(wing)}</g>
 <path d="M160 216 C196 230 216 214 222 186 L214 188 L226 170 L232 182 L226 186 C222 214 198 236 156 228Z" fill="${DR.b}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>${bolt(226,170,1.1,30,DR.e,'#1a6a9a')}
 ${neck('M96 140 C80 122 70 104 64 84')}${neck('M144 140 C160 122 170 104 176 84')}${neck('M120 130 L120 64')}
 ${arm}${MIR(arm)}
 ${shaded(p,'db',BODY,DR.b,DR.s,O,5,156,210,64,52)}
 <clipPath id="${p}dl"><path d="${BEL}"/></clipPath><path d="${BEL}" fill="${DR.be}" stroke="${DR.bl}" stroke-width="3.5"/>
 <g clip-path="url(#${p}dl)" stroke="${DR.bl}" stroke-width="3" fill="none">${[164,180,196,212].map(y=>`<path d="M88 ${y} Q120 ${y+7} 152 ${y}"/>`).join('')}</g>
 <path d="M84 170 q6 6 12 0 M144 170 q6 6 12 0 M80 196 q6 6 12 0 M148 196 q6 6 12 0" stroke="${DR.s}" stroke-width="3" fill="none" stroke-linecap="round"/>
 ${foot}${MIR(foot)}
 <g class="kj-h1">${drHead(p,62,78,.95,-16,o)}</g><g class="kj-h3">${drHead(p,178,78,.95,16,o)}</g><g class="kj-h2">${drHead(p,120,54,1.12,0,o)}</g>`}

/* ===================== POLILLA DE LUZ (3° de noviembre) =====================
   Alas grandes color crema con «ojos» turquesa, rosa y ámbar que brillan, cuerpo peludito y ojos grandes que brillan. */
const PO={w:'#ffe7c4',w2:'#f6b3d8',o:'#8a4a6a',b:'#fff1dc',bs:'#f0d4b4',bo:'#a0704a',t:'#1fd1c1',k:'#ff5cae',a:'#ffb627',e:'#3ff0e0'};
function poFull(p,o){o=o||{};const O=PO.o;
 const up=`<path d="M116 118 C96 70 52 36 22 48 C2 58 6 98 34 116 C58 132 96 132 116 128Z" fill="url(#${p}wg)" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M112 122 C90 98 62 76 36 66 M110 126 C84 116 54 108 28 100" stroke="${O}" stroke-width="2" opacity=".35" fill="none"/>
  <circle cx="58" cy="84" r="17" fill="${PO.t}" stroke="${O}" stroke-width="3"/><circle cx="58" cy="84" r="10" fill="${PO.k}"/><circle cx="58" cy="84" r="4.5" fill="#fff"/>
  <circle cx="30" cy="70" r="5" fill="${PO.a}"/><circle cx="92" cy="110" r="5" fill="${PO.a}"/>`;
 const lo=`<path d="M116 142 C98 146 64 170 66 200 C68 222 92 222 106 202 C116 186 118 162 118 148Z" fill="url(#${p}wg2)" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="88" cy="190" r="9" fill="${PO.a}" stroke="${O}" stroke-width="2.6"/><circle cx="88" cy="190" r="4" fill="#fff"/><path d="M70 214 l-8 14 l14 -6z" fill="${PO.w2}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
 const ant=`<path d="M110 62 C98 40 84 28 70 24" stroke="${PO.bo}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${[0,1,2,3,4].map(i=>{const t=i/5,x=110-t*38,y=62-t*36;return `<path d="M${f(x)} ${f(y)} l-9 -3 M${f(x)} ${f(y)} l-2 -9" stroke="${PO.bo}" stroke-width="2.2" stroke-linecap="round"/>`}).join('')}`;
 return `<defs>${glowF(p+'gw',6)}<radialGradient id="${p}wg" cx=".8" cy=".85" r="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="${PO.w}"/><stop offset="1" stop-color="${PO.w2}"/></radialGradient>
  <radialGradient id="${p}wg2" cx=".9" cy=".1" r="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="${PO.w}"/><stop offset="1" stop-color="${PO.w2}"/></radialGradient></defs>
 <ellipse cx="120" cy="248" rx="54" ry="7" fill="#000" opacity=".22"/>
 <g filter="url(#${p}gw)" opacity=".7" class="kj-glow"><circle cx="58" cy="84" r="14" fill="${PO.t}"/><circle cx="182" cy="84" r="14" fill="${PO.t}"/><circle cx="88" cy="190" r="8" fill="${PO.a}"/><circle cx="152" cy="190" r="8" fill="${PO.a}"/></g>
 <g class="kj-wing" transform="translate(120 0)"><g>${o.flap?`<animateTransform attributeName="transform" type="scale" values="1 1;.5 1;1 1" dur="${o.flap}s" repeatCount="indefinite"/>`:''}<g transform="translate(-120 0)">${up}${lo}${MIR(up)}${MIR(lo)}</g></g></g>
 ${ant}${MIR(ant)}
 ${shaded(p,'pb','M120 92 C134 92 140 120 140 156 C140 196 132 226 120 230 C108 226 100 196 100 156 C100 120 106 92 120 92Z',PO.b,PO.bs,PO.bo,4.5,134,200,20,50)}
 <path d="M102 140 Q120 148 138 140 M102 164 Q120 172 138 164 M104 188 Q120 196 136 188 M108 210 Q120 216 132 210" stroke="${PO.bo}" stroke-width="2.6" fill="none" opacity=".7"/>
 ${[[96,118],[144,118],[98,150],[142,150]].map(([x,y])=>`<path d="M${x} ${y} l${x<120?-6:6} -3 l${x<120?2:-2} 6z" fill="${PO.b}" stroke="${PO.bo}" stroke-width="2"/>`).join('')}
 ${shaded(p,'ph','M120 58 C140 58 150 72 150 88 C150 104 138 114 120 114 C102 114 90 104 90 88 C90 72 100 58 120 58Z',PO.b,PO.bs,PO.bo,4.5,136,104,22,14)}
 <path d="M96 66 l-6 -10 l10 4 M144 66 l6 -10 l-10 4" fill="${PO.b}" stroke="${PO.bo}" stroke-width="2.4" stroke-linejoin="round"/>
 <g class="kj-eyes"><ellipse cx="105" cy="86" rx="12" ry="14" fill="#0f4a52" stroke="${PO.bo}" stroke-width="3"/><ellipse cx="135" cy="86" rx="12" ry="14" fill="#0f4a52" stroke="${PO.bo}" stroke-width="3"/>
  <ellipse cx="105" cy="88" rx="8" ry="10" fill="${PO.e}" opacity=".9"/><ellipse cx="135" cy="88" rx="8" ry="10" fill="${PO.e}" opacity=".9"/><circle cx="101" cy="81" r="3.4" fill="#fff"/><circle cx="131" cy="81" r="3.4" fill="#fff"/></g>
 <path d="M96 72 L112 80 M144 72 L128 80" stroke="${PO.bo}" stroke-width="3.6" stroke-linecap="round"/>
 <path d="M112 106 l4 8 l4 -5 l4 5 l4 -8" fill="none" stroke="${PO.bo}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`}

/* ===================== TITÁN SIMIO (2° de diciembre) =====================
   Simio enorme de pelo gris pizarra con mechones en punta, ojos ámbar que brillan, colmillos, y un hacha hecha con una
   placa de cristal del lomo de Lava (diseño propio: el cristal amarrado a un mango de roca con cuerdas y un contrapeso). */
const SI={b:'#5d5468',s:'#4a4256',o:'#221b2c',k:'#b8a094',ks:'#9a8276',ko:'#5a4036',e:'#ffb627',m:'#3a0a14'};
function siAxe(p,x,y,a,s){return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s||1})">
  <rect x="-5" y="-6" width="10" height="96" rx="4" fill="#4a3a36" stroke="#1e1614" stroke-width="3.4"/><path d="M-5 30 l10 4 M-5 38 l10 4 M-5 46 l10 4" stroke="#c9a06a" stroke-width="3"/>
  <path d="M-9 90 L9 90 L6 104 L-6 104Z" fill="#6a5a56" stroke="#1e1614" stroke-width="3" stroke-linejoin="round"/>
  <g filter="url(#${p}gw)" fill="${LV.gl}" opacity=".9" class="kj-glow"><path d="M2 -10 L40 -40 L64 -14 L58 26 L2 18Z"/></g>
  <path d="M2 -10 L40 -40 L64 -14 L58 26 L2 18Z" fill="url(#${p}cr)" stroke="${LV.cro}" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M40 -40 L46 -4 L58 26 M46 -4 L64 -14 M46 -4 L2 4" stroke="${LV.cro}" stroke-width="2" opacity=".55" fill="none"/>
  <path d="M10 -6 L38 -28 M8 12 L50 18" stroke="#fff" stroke-width="2.6" opacity=".7" stroke-linecap="round"/>
  <path d="M-7 -2 L9 -8 M-7 6 L9 0 M-7 14 L9 8" stroke="#c9a06a" stroke-width="3.4" stroke-linecap="round"/></g>`}
function siFull(p,o){o=o||{};const O=SI.o;
 const tuft=(x,y,a)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M-12 0 L-8 -12 L-3 -4 L0 -16 L4 -4 L9 -12 L12 0Z" fill="${SI.b}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
 const armL=o.pound?'':`${limb('M78 112 C54 118 40 140 38 168',30,SI.b,O)}${tuft(44,146,-110)}<circle cx="38" cy="182" r="20" fill="${SI.k}" stroke="${SI.ko}" stroke-width="4"/><path d="M26 176 q6 -4 12 0 M30 188 q6 -4 12 0" stroke="${SI.ko}" stroke-width="2.6" fill="none"/>`;
 const armR=o.pound?''
  :`${limb('M162 112 C186 104 196 82 192 58',28,SI.b,O)}${tuft(196,90,70)}`;
 const fistR=o.pound?'':`<circle cx="190" cy="48" r="18" fill="${SI.k}" stroke="${SI.ko}" stroke-width="4"/><path d="M180 42 q6 -4 12 0 M182 52 q6 -4 12 0" stroke="${SI.ko}" stroke-width="2.6" fill="none"/>`;
 const axe=o.pound||o.noaxe?'':siAxe(p,176,22,-20,1.15);
 const pound=o.pound?`${limb('M76 118 C62 134 74 152 96 152',26,SI.b,O)}<circle cx="102" cy="150" r="18" fill="${SI.k}" stroke="${SI.ko}" stroke-width="4"/>
  ${limb('M164 118 C178 134 166 152 144 152',26,SI.b,O)}<circle cx="138" cy="150" r="18" fill="${SI.k}" stroke="${SI.ko}" stroke-width="4"/>`:'';
 const foot=`<ellipse cx="96" cy="236" rx="24" ry="12" fill="${SI.k}" stroke="${SI.ko}" stroke-width="4.5"/>`;
 const BODY='M120 96 C164 92 190 120 184 160 C180 200 160 234 120 234 C80 234 60 200 56 160 C50 120 76 92 120 96Z',CH='M120 120 C144 118 156 138 154 164 C152 192 140 214 120 214 C100 214 88 192 86 164 C84 138 96 118 120 118Z';
 const mouth=o.roar?`<path d="M104 96 Q120 90 136 96 Q138 120 120 122 Q102 120 104 96Z" fill="${SI.m}" stroke="${SI.ko}" stroke-width="3.6" stroke-linejoin="round"/>${fangs([[109,96,3.4,9],[131,96,3.4,9],[110,119,3,7,1],[130,119,3,7,1]],SI.ko)}`
  :`<path d="M106 102 Q120 98 134 102 Q132 112 120 113 Q108 112 106 102Z" fill="${SI.m}" stroke="${SI.ko}" stroke-width="3.4" stroke-linejoin="round"/>${fangs([[110,102,3,7],[130,102,3,7]],SI.ko)}`;
 return `<defs>${lavaDefs(p)}</defs><ellipse cx="120" cy="248" rx="80" ry="8" fill="#000" opacity=".28"/>
 ${armL}<g class="kj-armr">${armR}${axe}${fistR}</g>
 ${shaded(p,'sb',BODY,SI.b,SI.s,O,5,160,210,70,60)}
 ${tuft(70,112,-60)}${tuft(170,112,60)}${tuft(96,98,-20)}${tuft(144,98,20)}
 ${shaded(p,'sc',CH,SI.k,SI.ks,SI.ko,4,140,200,30,30)}<path d="M96 150 Q120 160 144 150 M100 178 Q120 186 140 178" stroke="${SI.ko}" stroke-width="2.6" fill="none" opacity=".6"/>${pound}
 ${foot}${MIR(foot)}
 <g class="kj-head">${tuft(120,40,0)}${tuft(102,44,-24)}${tuft(138,44,24)}
  ${shaded(p,'sh','M120 40 C146 40 160 58 158 80 C156 104 140 118 120 118 C100 118 84 104 82 80 C80 58 94 40 120 40Z',SI.b,SI.s,O,5,140,112,40,22)}
  ${shaded(p,'sf','M120 64 C138 64 148 74 148 90 C148 108 136 120 120 120 C104 120 92 108 92 90 C92 74 102 64 120 64Z',SI.k,SI.ks,SI.ko,4,136,116,24,14)}
  <path d="M90 66 Q104 58 118 70 M150 66 Q136 58 122 70" stroke="${O}" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${eyeF(106,76,8,6,SI.e,SI.ko,10)}${eyeF(134,76,8,6,SI.e,SI.ko,-10)}<ellipse cx="114" cy="90" rx="3" ry="2.2" fill="${SI.ko}"/><ellipse cx="126" cy="90" rx="3" ry="2.2" fill="${SI.ko}"/>
  ${o.mouth!=null?o.mouth:mouth}<path d="M150 70 l8 10" stroke="${SI.ko}" stroke-width="2.4" stroke-linecap="round"/></g>`}

/* ===================== PTEROKAIJU (3° de diciembre) =====================
   Alas abiertas rojo coral con venas naranjas que brillan, cresta de hueso, pico largo con dientes. */
const PT={b:'#3f6f7d',s:'#30596a',o:'#15323b',be:'#c8e4da',w:'#e8554e',w2:'#7a1f2a',v:'#ffb627',c:'#f2e2c0',co:'#8a6a3a',e:'#ffd23f'};
function ptFull(p,o){o=o||{};const O=PT.o;
 const wing=`<path d="M112 112 L60 74 L14 52 L22 80 L30 110 L48 132 L70 150 L104 150Z" fill="url(#${p}pw)" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M112 112 L60 74 L14 52" stroke="${PT.b}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 112 L60 74 L14 52" stroke="${O}" stroke-width="1.6" fill="none" opacity=".5"/>
  <g stroke="${PT.v}" stroke-width="2.4" fill="none" stroke-linecap="round" class="kj-glow"><path d="M60 74 L46 128"/><path d="M40 66 L32 106"/><path d="M80 90 L74 146"/></g>
  <path d="M60 74 l-6 -10 l10 3z" fill="${PT.c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
 const leg=`${limb('M106 206 L100 232',10,PT.b,O)}<g fill="${PT.c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"><path d="M92 234 l-6 8 l9 -2z"/><path d="M100 236 l0 9 l5 -7z"/><path d="M106 234 l6 7 l0 -9z"/></g>`;
 const beak=o.roar?`<path d="M106 102 L120 160 L134 102Z" fill="${PT.c}" stroke="${PT.co}" stroke-width="3.6" stroke-linejoin="round"/><path d="M110 104 L120 140 L130 104Z" fill="#3a0a14"/>${fangs([[114,106,2,5],[126,106,2,5],[117,118,1.6,4],[123,118,1.6,4]],PT.co)}`
  :`<path d="M106 102 L120 158 L134 102 Q120 110 106 102Z" fill="${PT.c}" stroke="${PT.co}" stroke-width="3.6" stroke-linejoin="round"/><path d="M114 110 L120 140 L126 110" stroke="${PT.co}" stroke-width="2.2" fill="none"/>${fangs([[113,108,1.8,5],[127,108,1.8,5]],PT.co)}`;
 return `<defs>${glowF(p+'gw',5)}<linearGradient id="${p}pw" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PT.w}"/><stop offset="1" stop-color="${PT.w2}"/></linearGradient></defs>
 <ellipse cx="120" cy="248" rx="50" ry="7" fill="#000" opacity=".22"/>
 <g class="kj-wing">${wing}${MIR(wing)}</g>
 <path d="M126 210 L150 236 L144 222 L160 226Z" fill="${PT.b}" stroke="${O}" stroke-width="3.6" stroke-linejoin="round"/>
 ${leg}${MIR(leg)}
 ${shaded(p,'tb','M120 110 C142 110 150 140 148 172 C146 204 134 216 120 216 C106 216 94 204 92 172 C90 140 98 110 120 110Z',PT.b,PT.s,O,5,140,196,26,40)}
 <path d="M120 134 C132 134 136 154 134 176 C132 196 126 204 120 204 C114 204 108 196 106 176 C104 154 108 134 120 134Z" fill="${PT.be}" stroke="${O}" stroke-width="2.6" opacity=".9"/>
 <g class="kj-head"><path d="M112 62 L96 14 L124 52Z" fill="${PT.c}" stroke="${PT.co}" stroke-width="3.6" stroke-linejoin="round"/><path d="M128 62 L144 14 L116 52Z" fill="${PT.c}" stroke="${PT.co}" stroke-width="3.6" stroke-linejoin="round"/>
  ${shaded(p,'th','M120 48 C140 48 150 62 150 80 C150 96 140 108 120 108 C100 108 90 96 90 80 C90 62 100 48 120 48Z',PT.b,PT.s,O,5,138,104,22,14)}${hl(104,58,9,4,-20)}
  <path d="M94 70 L114 80 M146 70 L126 80" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/>${eyeF(105,84,8,6,PT.e,O,10)}${eyeF(135,84,8,6,PT.e,O,-10)}${beak}</g>`}
return {MIR,f,glowF,star,lin,eyeF,limb,shaded,hl,fangs,LV,MK,lava:{full:lavaFull,head:lavaHead,mouth:lavaMouth,defs:lavaDefs,crystal,crShape},meca:{full:mecaFull,head:mecaHead,jaw:mecaJaw},dragon:{full:drFull,head:drHead},polilla:{full:poFull},simio:{full:siFull,axe:siAxe},ptero:{full:ptFull}};
})();
