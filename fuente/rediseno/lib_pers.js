const PJ=(()=>{
const MIR=(s,w)=>`<g transform="translate(${w||240} 0) scale(-1 1)">${s}</g>`;
const eye1=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||'#2e1a2a'}"/><circle cx="${x-r*.35}" cy="${y-r*.4}" r="${r*.42}" fill="#fff"/><circle cx="${x+r*.38}" cy="${y+r*.35}" r="${r*.18}" fill="#fff"/>`;
const glowF=(id,s)=>`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
const star=(x,y,r,c)=>`<path d="M${x} ${y-r} Q${x+r*.18} ${y-r*.18} ${x+r} ${y} Q${x+r*.18} ${y+r*.18} ${x} ${y+r} Q${x-r*.18} ${y+r*.18} ${x-r} ${y} Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${c||'#fff'}"/>`;

/* ===================== KAIJU ===================== */
/* cristal: prisma con punta; el brillo va en una capa borrosa aparte */
const crShape=(x,y,h,a)=>{const w=h*.27;return `<path transform="translate(${x} ${y}) rotate(${a})" d="M${-w} 0 L${-w} ${-h*.62} L0 ${-h} L${w} ${-h*.62} L${w} 0Z"/>`};
const crystal=(p,P,x,y,h,a)=>{const w=h*.27;return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-w} 0 L${-w} ${-h*.62} L0 ${-h} L${w} ${-h*.62} L${w} 0Z" fill="url(#${p}cr)" stroke="${P.cro}" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M0 ${-h} L0 0" stroke="#fff" stroke-opacity=".5" stroke-width="2.4"/><path d="M${-w*.5} ${-h*.56} L${-w*.5} ${-h*.12}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></g>`};
const BACK=[[120,58,46,0],[92,66,40,-20],[148,66,40,20],[70,86,34,-40],[170,86,34,40],[58,114,26,-62],[182,114,26,62]];
const TAILC=[[180,197,22,8],[198,190,20,30],[212,177,16,52]];
function kaiju(p,P){
 const O=P.o,cr=[...BACK,...TAILC];
 const arm=`<path d="M80 142 C64 134 48 120 38 104" fill="none" stroke="${O}" stroke-width="25" stroke-linecap="round"/><path d="M80 142 C64 134 48 120 38 104" fill="none" stroke="${P.b}" stroke-width="18" stroke-linecap="round"/>
  <g fill="${P.cl}" stroke="${O}" stroke-width="3"><circle cx="24" cy="98" r="4.6"/><circle cx="28" cy="88" r="4.6"/><circle cx="37" cy="83" r="4.6"/></g>
  <path d="M60 124 q4 -6 10 -4 M50 112 q4 -6 10 -4" stroke="${P.s2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const foot=`<ellipse cx="94" cy="234" rx="25" ry="14" fill="${P.b}" stroke="${O}" stroke-width="4.5"/><g fill="${P.cl}" stroke="${O}" stroke-width="2.6"><circle cx="81" cy="243" r="4"/><circle cx="93" cy="246" r="4"/><circle cx="105" cy="243" r="4"/></g>`;
 const sc=(x,y)=>`<path d="M${x} ${y} q4.5 5.5 9 0" stroke="${P.s2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const roar=`<g stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".85"><path d="M48 92 q-9 -11 0 -24"/><path d="M36 98 q-14 -17 0 -36"/></g>`;
 return `<ellipse cx="120" cy="248" rx="74" ry="9" fill="#000" opacity=".28"/>
 <g fill="${P.gl}" filter="url(#${p}gw)" opacity=".95">${cr.map(c=>crShape(...c)).join('')}${P.horn?crShape(120,52,30,0):''}</g>
 <path d="M152 214 C190 226 222 210 228 174 C230 162 218 158 214 168 C208 188 190 200 160 196Z" fill="${P.b}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
 ${TAILC.map(c=>crystal(p,P,...c)).join('')}
 ${BACK.map(c=>crystal(p,P,...c)).join('')}
 ${arm}${MIR(arm)}
 <path id="${p}bd" d="M120 96 C158 96 180 130 182 168 C184 212 156 236 120 236 C84 236 56 212 58 168 C60 130 82 96 120 96Z" fill="${P.b}"/>
 <g clip-path="url(#${p}bc)"><ellipse cx="156" cy="206" rx="70" ry="58" fill="${P.s}"/></g>
 <path d="M120 96 C158 96 180 130 182 168 C184 212 156 236 120 236 C84 236 56 212 58 168 C60 130 82 96 120 96Z" fill="none" stroke="${O}" stroke-width="5"/>
 ${sc(68,150)}${sc(64,176)}${sc(72,202)}${sc(162,150)}${sc(168,176)}${sc(160,202)}${sc(78,164)}${sc(156,188)}
 <path d="M120 128 C146 128 156 150 156 178 C156 208 142 226 120 226 C98 226 84 208 84 178 C84 150 94 128 120 128Z" fill="${P.be}" stroke="${P.bl}" stroke-width="3.5"/>
 <g clip-path="url(#${p}bl)" stroke="${P.bl}" stroke-width="3" fill="none"><path d="M80 150 Q120 158 160 150"/><path d="M80 166 Q120 174 160 166"/><path d="M80 182 Q120 190 160 182"/><path d="M80 198 Q120 206 160 198"/><path d="M80 214 Q120 222 160 214"/></g>
 ${foot}${MIR(foot)}
 ${P.head(p,P)}
 ${roar}${MIR(roar)}
 ${star(26,40,7,P.gl)}${star(214,58,5,P.gl)}${star(200,24,4,'#fff')}`;
}
const kDefs=(p,P)=>`<linearGradient id="${p}cr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${P.c3}"/><stop offset=".55" stop-color="${P.c2}"/><stop offset="1" stop-color="${P.c1}"/></linearGradient>${glowF(p+'gw',6)}
 <clipPath id="${p}bc"><path d="M120 96 C158 96 180 130 182 168 C184 212 156 236 120 236 C84 236 56 212 58 168 C60 130 82 96 120 96Z"/></clipPath>
 <clipPath id="${p}bl"><path d="M120 128 C146 128 156 150 156 178 C156 208 142 226 120 226 C98 226 84 208 84 178 C84 150 94 128 120 128Z"/></clipPath>
 <clipPath id="${p}hc"><path d="${P.hd}"/></clipPath>`;
const mouth=(P,d,tx,ty,trw)=>`<path d="${d}" fill="#4a0f22" stroke="${P.o}" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="${tx}" cy="${ty}" rx="${trw}" ry="7" fill="#ff6f8a"/>`;
const H={
 /* cabeza 1: cuernitos curvos y nariz de botón */
 horns:(p,P)=>{const horn=`<path d="M86 58 C76 42 74 26 82 14 C88 30 98 40 104 50Z" fill="${P.hn}" stroke="${P.hno}" stroke-width="4" stroke-linejoin="round"/><path d="M84 40 q4 2 8 0" stroke="${P.hno}" stroke-width="2.5" fill="none"/>`;
  return `${horn}${MIR(horn)}<path d="${P.hd}" fill="${P.b}"/><g clip-path="url(#${p}hc)"><ellipse cx="150" cy="140" rx="72" ry="34" fill="${P.s}"/></g><path d="${P.hd}" fill="none" stroke="${P.o}" stroke-width="5"/>
  <ellipse cx="92" cy="56" rx="17" ry="7" transform="rotate(-18 92 56)" fill="#fff" opacity=".4"/>
  <path d="M80 64 L104 72 M160 64 L136 72" stroke="${P.o}" stroke-width="5" stroke-linecap="round"/>
  ${eye1(96,84,12)}${eye1(144,84,12)}
  ${mouth(P,'M94 106 Q120 98 146 106 Q150 138 120 140 Q90 138 94 106Z',120,129,14)}
  <g fill="#fff" stroke="${P.o}" stroke-width="2"><path d="M100 106 l5 10 l5 -11z"/><path d="M130 105 l5 11 l5 -10z"/></g>
  <ellipse cx="112" cy="97" rx="2.6" ry="2" fill="${P.o}"/><ellipse cx="128" cy="97" rx="2.6" ry="2" fill="${P.o}"/>
  <ellipse cx="76" cy="106" rx="9" ry="5" fill="#ff5a7a" opacity=".5"/><ellipse cx="164" cy="106" rx="9" ry="5" fill="#ff5a7a" opacity=".5"/>`},
 /* cabeza 2: gola (abanico) y ojos saltones arriba */
 frill:(p,P)=>{let lob='';for(let a=196;a<=344;a+=21){const r=a*Math.PI/180;lob+=`<circle cx="${(120+64*Math.cos(r)).toFixed(1)}" cy="${(98+64*Math.sin(r)).toFixed(1)}" r="18"/>`}
  return `<circle cx="96" cy="62" r="19" fill="${P.b}" stroke="${P.o}" stroke-width="5"/><circle cx="144" cy="62" r="19" fill="${P.b}" stroke="${P.o}" stroke-width="5"/>
  <path d="${P.hd}" fill="${P.b}"/><g clip-path="url(#${p}hc)"><ellipse cx="150" cy="142" rx="74" ry="32" fill="${P.s}"/></g><path d="${P.hd}" fill="none" stroke="${P.o}" stroke-width="5"/>
  <circle cx="96" cy="64" r="14" fill="${P.b}"/><circle cx="144" cy="64" r="14" fill="${P.b}"/>
  ${eye1(96,64,11)}${eye1(144,64,11)}
  <path d="M82 50 q14 -8 26 2 M158 50 q-14 -8 -26 2" stroke="${P.o}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  ${mouth(P,'M80 98 Q120 90 160 98 Q154 138 120 138 Q86 138 80 98Z',120,128,18)}
  <g fill="#fff" stroke="${P.o}" stroke-width="2">${[90,102,114,126,138].map(x=>`<path d="M${x} ${x===114?95:96} l6 10 l6 -10z"/>`).join('')}</g>
  <g fill="${P.c2}"><circle cx="72" cy="112" r="3.4"/><circle cx="66" cy="102" r="2.6"/><circle cx="168" cy="112" r="3.4"/><circle cx="174" cy="102" r="2.6"/></g>`},
 /* cabeza 3: aletas en los lados, hocico claro y un cristal en la frente */
 fins:(p,P)=>{const fin=`<path d="M72 82 L34 62 L46 84 L32 98 L70 102Z" fill="${P.fn}" stroke="${P.o}" stroke-width="4.5" stroke-linejoin="round"/><path d="M66 88 L46 80 M66 96 L44 94" stroke="${P.o}" stroke-width="2.5" opacity=".6"/>`;
  return `${fin}${MIR(fin)}<path d="${P.hd}" fill="${P.b}"/><g clip-path="url(#${p}hc)"><ellipse cx="150" cy="140" rx="72" ry="34" fill="${P.s}"/></g><path d="${P.hd}" fill="none" stroke="${P.o}" stroke-width="5"/>
  ${crystal(p,P,120,54,30,0)}
  <ellipse cx="90" cy="62" rx="15" ry="6" transform="rotate(-22 90 62)" fill="#fff" opacity=".4"/>
  ${eye1(96,86,12)}${eye1(144,86,12)}
  <ellipse cx="120" cy="116" rx="34" ry="23" fill="${P.be}" stroke="${P.bl}" stroke-width="3"/>
  <ellipse cx="110" cy="101" rx="2.8" ry="2.2" fill="${P.o}"/><ellipse cx="130" cy="101" rx="2.8" ry="2.2" fill="${P.o}"/>
  ${mouth(P,'M98 108 Q120 102 142 108 Q144 136 120 138 Q96 136 98 108Z',120,129,12)}
  <g fill="#fff" stroke="${P.o}" stroke-width="2"><path d="M103 108 l4 9 l4 -10z"/><path d="M129 107 l4 10 l4 -9z"/></g>
  <ellipse cx="76" cy="110" rx="8" ry="5" fill="#ff5a9a" opacity=".45"/><ellipse cx="164" cy="110" rx="8" ry="5" fill="#ff5a9a" opacity=".45"/>`}};
const HD={horns:'M64 94 C62 56 90 38 120 38 C150 38 178 56 176 94 C176 124 152 142 120 142 C88 142 64 124 64 94Z',
 frill:'M62 100 C62 66 88 50 120 50 C152 50 178 66 178 100 C178 128 152 142 120 142 C88 142 62 128 62 100Z',
 fins:'M66 96 C64 58 92 42 120 42 C148 42 176 58 174 96 C174 126 150 142 120 142 C90 142 66 126 66 96Z'};
const KP={
 lava:{n:'Opción 1 · «Lava»',d:'Rojo lava con picos de cristal amarillos que brillan como magma. Cabeza redonda con dos cuernitos curvos.',
  b:'#e8553e',s:'#d04530',s2:'#a8321f',o:'#8a2416',be:'#ffe0b0',bl:'#e8a66a',cl:'#fff1d6',c1:'#fffbd0',c2:'#ffd23f',c3:'#ff8a1a',cro:'#b5560a',gl:'#ffc21a',
  hn:'#ffe8b0',hno:'#b5651d',head:H.horns,hd:HD.horns,sky:['#3b1660','#13082a'],vol:'#2a0f3a',lava:'#ff6a1a',sw:['#e8553e','#ffd23f','#ffe0b0']},
 jade:{n:'Opción 2 · «Jade»',d:'Verde jade con picos de cristal rosa mexicano que brillan. Cabeza ancha de sapito, ojos saltones arriba y una sonrisa con muchos dientitos.',
  b:'#23b096',s:'#1b9880',s2:'#0f7563',o:'#0b5a4c',be:'#dcfbea',bl:'#8ed9bb',cl:'#fff4fb',c1:'#fff0fb',c2:'#ff5cc8',c3:'#c2188f',cro:'#8c0f66',gl:'#ff4fc0',
  fr:'#ffb3e2',fro:'#c2188f',head:H.frill,hd:HD.frill,sky:['#1a3a6a','#0a1430'],vol:'#14223f',lava:'#ff4fc0',sw:['#23b096','#ff5cc8','#dcfbea']},
 amat:{n:'Opción 3 · «Amatista»',d:'Morado amatista con picos de cristal verde lima que brillan (y uno en la frente). Aletas a los lados y hocico claro.',
  b:'#8a5cf0',s:'#7548dc',s2:'#5634b0',o:'#3f2390',be:'#f0e8ff',bl:'#c4adf5',cl:'#fffbe8',c1:'#f7ffd0',c2:'#b6ff3b',c3:'#4fcf1a',cro:'#2f8a0c',gl:'#a6ff2e',
  fn:'#c8b0ff',head:H.fins,hd:HD.fins,horn:1,sky:['#3a1a52','#120a24'],vol:'#24123a',lava:'#a6ff2e',sw:['#8a5cf0','#b6ff3b','#f0e8ff']}};
let U=0;
function kScene(k){const P=KP[k],p='k'+(++U);
 return `<svg class="scene" width="350" height="370" viewBox="0 0 240 254"><defs>${kDefs(p,P)}<linearGradient id="${p}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[1]}"/><stop offset="1" stop-color="${P.sky[0]}"/></linearGradient>${glowF(p+'lv',4)}</defs>
 <rect width="240" height="254" fill="url(#${p}sk)"/>${star(30,20,3,'#fff')}${star(190,14,2.5,'#fff')}${star(150,34,2,'#fff')}
 <path d="M-10 190 L70 120 L88 126 L104 112 L190 190Z" fill="${P.vol}"/><path d="M78 120 L88 126 L98 116 L100 134 L90 150 L84 132Z" fill="${P.lava}" opacity=".85" filter="url(#${p}lv)"/>
 <rect y="222" width="240" height="40" fill="${P.sky[1]}" opacity=".7"/>
 <g transform="translate(0 2) scale(1)">${kaiju(p,P)}</g></svg>`}
function kBadge(k,s){const P=KP[k],p='k'+(++U);
 return `<svg width="${s}" height="${s}" viewBox="0 0 200 200"><defs>${kDefs(p,P)}<clipPath id="${p}c"><circle cx="100" cy="100" r="93"/></clipPath></defs>
 <g clip-path="url(#${p}c)"><circle cx="100" cy="100" r="96" fill="${P.sky[0]}"/><path d="M10 200 L80 150 L120 160 L200 200Z" fill="${P.vol}"/>
 <g transform="translate(-38 6) scale(1.15)">${kaiju(p,P)}</g></g><circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="6"/></svg>`}

/* ===================== CHISPITA ===================== */
function chisDuende(p){const O='#a8461a',ear=`<path d="M64 86 C44 76 26 60 18 40 C42 42 62 54 76 70Z" fill="#ff8a3d" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><path d="M62 78 C48 70 36 60 30 48 C46 50 60 58 70 68Z" fill="#ff9fb8"/>`;
 return `<defs>${glowF(p+'g',4)}<clipPath id="${p}h"><circle cx="100" cy="98" r="48"/></clipPath><clipPath id="${p}c"><circle cx="100" cy="100" r="93"/></clipPath></defs>
 <g clip-path="url(#${p}c)"><circle cx="100" cy="100" r="96" fill="#5b3fc9"/>${star(36,50,6,'#ffd23f')}${star(170,140,5,'#ffd23f')}${star(158,40,4,'#fff')}${star(40,150,4,'#fff')}
 <path d="M140 172 L176 150 L164 146 L190 122 L182 120 L196 102 L168 124 L178 128 L150 150 L160 154Z" fill="#ffd23f" stroke="#b58a00" stroke-width="4" stroke-linejoin="round"/>
 <ellipse cx="100" cy="176" rx="48" ry="38" fill="#ff8a3d" stroke="${O}" stroke-width="4.5"/><ellipse cx="100" cy="184" rx="27" ry="21" fill="#ffe0b8"/>
 ${ear}${MIR(ear,200)}
 <path d="M100 52 C98 40 104 30 114 22" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>
 <circle cx="116" cy="20" r="13" fill="#ffe14d" filter="url(#${p}g)" opacity=".9"/>${star(116,20,12,'#fff6b0')}${star(116,20,6,'#fff')}
 <circle cx="100" cy="98" r="48" fill="#ff8a3d"/><g clip-path="url(#${p}h)"><ellipse cx="124" cy="138" rx="62" ry="30" fill="#f06f22"/></g><circle cx="100" cy="98" r="48" fill="none" stroke="${O}" stroke-width="5"/>
 <ellipse cx="80" cy="66" rx="14" ry="6" transform="rotate(-24 80 66)" fill="#fff" opacity=".45"/>
 <circle cx="82" cy="96" r="13" fill="#fff" stroke="${O}" stroke-width="3"/><circle cx="118" cy="96" r="13" fill="#fff" stroke="${O}" stroke-width="3"/>
 ${eye1(87,97,8,'#3a1a5a')}${eye1(123,97,8,'#3a1a5a')}
 <path d="M68 80 Q80 72 92 80 M108 76 Q120 66 132 74" stroke="${O}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
 <path d="M80 116 Q104 136 124 112" fill="none" stroke="#6a2410" stroke-width="4.5" stroke-linecap="round"/><path d="M110 122 l3 8 l5 -9z" fill="#fff" stroke="#6a2410" stroke-width="2"/>
 <g fill="#c2501a"><circle cx="66" cy="108" r="2"/><circle cx="72" cy="113" r="2"/><circle cx="62" cy="115" r="2"/><circle cx="134" cy="108" r="2"/><circle cx="128" cy="113" r="2"/><circle cx="138" cy="115" r="2"/></g>
 <ellipse cx="100" cy="174" rx="27" ry="10" fill="#3a2a4a" stroke="#1e1430" stroke-width="3"/><path d="M80 170 Q80 150 100 150 Q120 150 120 170Z" fill="#ff3b4f" stroke="#a5122a" stroke-width="4"/><ellipse cx="92" cy="157" rx="6" ry="3" fill="#fff" opacity=".6"/>
 <circle cx="74" cy="166" r="9" fill="#ff8a3d" stroke="${O}" stroke-width="4"/><circle cx="126" cy="166" r="9" fill="#ff8a3d" stroke="${O}" stroke-width="4"/>
 </g><circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="6"/>`}
function chisBengala(p){const O='#a3165f';
 const body='M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z';
 return `<defs>${glowF(p+'g',5)}<clipPath id="${p}h"><path d="${body}"/></clipPath><clipPath id="${p}c"><circle cx="100" cy="100" r="93"/></clipPath></defs>
 <g clip-path="url(#${p}c)"><circle cx="100" cy="100" r="96" fill="#26206e"/>
 <g fill="#ffd23f" opacity=".85">${star(40,60,5)}${star(160,150,5)}${star(44,152,3.5,'#ff8fd0')}${star(168,64,3.5,'#8ff5ff')}</g>
 <g stroke="#ffe680" stroke-width="3" stroke-linecap="round" filter="url(#${p}g)"><path d="M100 30 L100 6 M100 30 L82 12 M100 30 L118 12 M100 30 L74 26 M100 30 L126 26"/></g>
 <g stroke="#fff6c0" stroke-width="2.4" stroke-linecap="round"><path d="M100 30 L100 10 M100 30 L85 15 M100 30 L115 15 M100 30 L78 27 M100 30 L122 27"/></g>
 ${star(100,6,5,'#fff')}${star(82,12,4,'#ffe14d')}${star(118,12,4,'#ffe14d')}${star(74,26,3.5,'#fff')}${star(126,26,3.5,'#fff')}
 <ellipse cx="80" cy="182" rx="14" ry="8" fill="#ff4fa3" stroke="${O}" stroke-width="4"/><ellipse cx="120" cy="182" rx="14" ry="8" fill="#ff4fa3" stroke="${O}" stroke-width="4"/>
 <path d="${body}" fill="#ff4fa3"/><g clip-path="url(#${p}h)"><ellipse cx="128" cy="168" rx="60" ry="40" fill="#e8318a"/><path d="M100 120 C118 130 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 144 82 130 100 120Z" fill="#ffb627"/><path d="M100 140 C110 148 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 156 90 148 100 140Z" fill="#fff1a8"/></g>
 <path d="${body}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
 <path d="M54 120 C40 112 34 100 36 88" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M54 120 C40 112 34 100 36 88" fill="none" stroke="#ff4fa3" stroke-width="7" stroke-linecap="round"/>
 <path d="M146 120 C160 116 168 106 168 94" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M146 120 C160 116 168 106 168 94" fill="none" stroke="#ff4fa3" stroke-width="7" stroke-linecap="round"/>
 <path d="M164 92 l-3 -10 M168 90 l2 -10" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="80" cy="82" rx="12" ry="5" transform="rotate(-30 80 82)" fill="#fff" opacity=".45"/>
 ${eye1(84,108,11,'#3a0a2a')}<path d="M106 108 q10 -10 20 0" fill="none" stroke="#3a0a2a" stroke-width="4.5" stroke-linecap="round"/>
 <path d="M70 92 Q80 86 92 92 M108 92 Q120 84 130 90" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M88 124 Q102 134 116 122" fill="none" stroke="#3a0a2a" stroke-width="4" stroke-linecap="round"/><path d="M104 128 q4 12 10 -1z" fill="#ff8fa3" stroke="#3a0a2a" stroke-width="2.5"/>
 <ellipse cx="70" cy="120" rx="8" ry="5" fill="#ffd23f" opacity=".6"/><ellipse cx="132" cy="120" rx="8" ry="5" fill="#ffd23f" opacity=".6"/>
 </g><circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="6"/>`}
const CH={duende:{n:'Opción 1 · «Duendecillo»',d:'Duendecillo naranja de orejas largas, cola de rayo y antenita con chispa. Tiene el botón rojo bajo las manos, a punto de picarle antes del ¡YA!.',f:chisDuende,sw:['#ff8a3d','#ffd23f','#5b3fc9']},
 bengala:{n:'Opción 2 · «Bengalita»',d:'Una chispa viva, como bengala de fiesta: cuerpo de llamita rosa, chispas en la cabeza, guiña el ojo y saca la lengua.',f:chisBengala,sw:['#ff4fa3','#ffb627','#26206e']}};
const chSVG=(k,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 200 200">${CH[k].f('c'+(++U))}</svg>`;

/* ===================== DAITAKU HELIOS (caballo de lado, galopando) ===================== */
function horse(p,P){const O=P.o;
 const leg=(d,w)=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="${w+7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${P.c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const sock=d=>P.sock?`<path d="${d}" fill="none" stroke="${P.sockc||'#fff'}" stroke-width="13" stroke-linecap="round"/>`:'';
 const hoof=(x,y,a)=>`<rect x="${x-9}" y="${y-6}" width="18" height="12" rx="4" transform="rotate(${a} ${x} ${y})" fill="#4a2a1a" stroke="${O}" stroke-width="3"/>`;
 return `<defs><linearGradient id="${p}mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.m1}"/><stop offset="${P.mstop||.55}" stop-color="${P.m2}"/>${P.hard?`<stop offset="${P.mstop+.03}" stop-color="${P.m3}"/>`:''}<stop offset="1" stop-color="${P.m3}"/></linearGradient>
  <clipPath id="${p}bd"><path d="M118 100 C112 76 140 66 170 70 C200 72 226 74 248 86 C266 96 264 132 244 142 C214 154 160 152 132 146 C112 140 108 118 118 100Z"/></clipPath>${glowF(p+'g',5)}</defs>
 <ellipse cx="190" cy="214" rx="110" ry="9" fill="#000" opacity=".22"/>
 <g stroke="${P.m2}" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M20 120 h40 M10 140 h50 M26 160 h34"/></g>
 ${leg('M226 140 L236 172 L220 190',15)}${sock('M234 168 L222 186')}${hoof(218,192,40)}
 ${leg('M148 142 L156 176 L172 192',15)}${sock('M156 176 L168 189')}${hoof(174,194,-40)}
 <path d="M124 98 C98 84 76 92 58 74 C64 98 50 104 36 100 C56 120 84 118 98 114 C86 126 66 130 58 144 C88 144 110 128 126 114Z" fill="url(#${p}mn)" stroke="${P.mo}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M70 100 C84 104 98 104 110 100 M74 128 C88 124 100 118 112 110" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>
 <path d="M118 100 C112 76 140 66 170 70 C200 72 226 74 248 86 C266 96 264 132 244 142 C214 154 160 152 132 146 C112 140 108 118 118 100Z" fill="${P.c}"/>
 <g clip-path="url(#${p}bd)"><ellipse cx="190" cy="160" rx="100" ry="26" fill="${P.s}"/></g>
 <path d="M236 92 C246 66 262 46 282 38 L302 58 C290 72 276 94 262 120Z" fill="${P.c}"/>
 <path d="M276 36 C288 24 308 24 320 40 C332 54 342 66 340 76 C338 86 324 88 312 80 C302 74 290 68 282 62Z" fill="${P.c}"/>
 <path d="M118 100 C112 76 140 66 170 70 C200 72 226 74 238 78 C246 62 262 44 280 36 C292 24 310 26 320 40 C332 54 342 66 340 76 C338 86 324 88 312 80 C304 76 296 70 292 68 C284 82 274 100 262 120 C266 132 256 140 244 142 C214 154 160 152 132 146 C112 140 108 118 118 100Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
 ${leg('M238 132 L268 160 L296 166',15)}${sock('M270 161 L294 166')}${hoof(300,166,-8)}
 ${leg('M134 136 L110 166 L84 176',16)}${sock('M108 168 L88 175')}${hoof(80,177,12)}
 <path d="M150 74 h56 l6 40 h-66z" fill="${P.cl}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M150 106 h62" stroke="${P.cl2}" stroke-width="6"/>
 ${P.nosun?`<text x="180" y="99" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#2a0f3a">${P.num||''}</text>`:`<circle cx="180" cy="90" r="11" fill="#ffd23f" stroke="#c47a00" stroke-width="3"/><g stroke="#ffd23f" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return `<path d="M${(180+14*Math.cos(r)).toFixed(1)} ${(90+14*Math.sin(r)).toFixed(1)} L${(180+19*Math.cos(r)).toFixed(1)} ${(90+19*Math.sin(r)).toFixed(1)}"/>`}).join('')}</g>`}
 <path d="M166 72 C172 62 192 62 198 72" fill="#7a3a1a" stroke="${O}" stroke-width="4"/>
 <path d="M282 32 C266 36 256 48 248 64 C242 76 236 88 228 94 C232 82 222 84 218 76 C228 70 224 62 232 56 C222 52 232 40 240 38 C234 30 248 26 258 28 C254 18 272 16 284 28Z" fill="url(#${p}mn)" stroke="${P.mo}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M282 30 L280 10 L294 26Z" fill="${P.c}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M284 26 L283 15 L290 24Z" fill="${P.ear}"/>
 <path d="M286 34 C296 28 304 32 304 40 C298 38 292 40 288 44Z" fill="url(#${p}mn)" stroke="${P.mo}" stroke-width="3" stroke-linejoin="round"/>
 <g>${star(312,48,6,'#fff6c0')}</g>
 ${eye1(300,50,7.5,'#2a140a')}<path d="M292 41 q8 -4 15 0" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>
 <ellipse cx="331" cy="72" rx="3" ry="2.2" fill="${O}"/><path d="M322 82 q8 4 14 -1" stroke="${O}" stroke-width="3" fill="none" stroke-linecap="round"/>
 <ellipse cx="312" cy="66" rx="7" ry="4" fill="#ff7aa6" opacity=".55"/>
 <path d="M298 56 L326 74 M298 56 C300 66 312 74 320 78" stroke="${P.br}" stroke-width="4" fill="none" stroke-linecap="round"/>${P.starclip?'':`<circle cx="298" cy="56" r="4" fill="#ffd23f" stroke="${O}" stroke-width="2"/>`}${P.starclip?`<path d="M288 25 l2.6 5.6 6 .6 -4.5 4 1.3 6 -5.4 -3 -5.4 3 1.3 -6 -4.5 -4 6 -.6z" fill="#ffd23f" stroke="#a86a00" stroke-width="2" stroke-linejoin="round"/>`:''}
 ${P.streak?`<g stroke="${P.streak}" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M268 34 C258 42 250 54 244 66"/><path d="M90 104 C78 104 66 100 56 92"/><path d="M96 118 C84 124 74 132 66 140"/></g>`:''}
 <g filter="url(#${p}g)" opacity=".55"><circle cx="70" cy="104" r="10" fill="${P.m2}"/></g>`}
const HP={sol:{n:'Opción 1 · «Sol de mediodía»',d:'Pelaje naranja dorado, crin y cola de fuego (amarillo, naranja y rosa) y un sol en la mantilla rosa.',
  c:'#f0a04a',s:'#de8a34',o:'#7a3f14',m1:'#fff1a0',m2:'#ffb020',m3:'#ff5c9a',mo:'#c45a10',cl:'#ff5c9a',cl2:'#ffd23f',br:'#ff2d8a',ear:'#ffb3c8',sw:['#f0a04a','#ffb020','#ff5c9a']},
 tarde:{n:'Opción 2 · «Atardecer»',d:'Pelaje castaño (como el caballo de verdad), calcetas blancas, crin rosa con dorado y mantilla turquesa con sol.',
  c:'#b8622e',s:'#9e5022',o:'#4a220c',m1:'#ffd0e6',m2:'#ff6fae',m3:'#ffb627',mo:'#b0306a',cl:'#1fbfb0',cl2:'#ff6fae',br:'#ffb627',ear:'#ffb3c8',sock:1,sw:['#b8622e','#ff6fae','#1fbfb0']}};
HP.helios={n:'Daitaku Helios',d:'',c:'#7a4426',s:'#653620',o:'#341808',m1:'#6b3a1e',m2:'#6b3a1e',mstop:.58,m3:'#2f5bff',hard:1,mo:'#24100a',cl:'#1f3fbf',cl2:'#ffd23f',br:'#1f3fbf',ear:'#e8a08a',
  sock:1,sockc:'#2f5bff',starclip:1,streak:'#3d6bff',sw:['#7a4426','#2f5bff','#1f3fbf','#ffd23f']};
const hSVG=(k,w)=>`<svg width="${w}" height="${w*230/360}" viewBox="0 -6 360 230">${horse('h'+(++U),HP[k])}</svg>`;


return {MIR,eye1,star,glowF,kBadge,kScene,chSVG,hSVG,horse,HP,KP,CH}})();
