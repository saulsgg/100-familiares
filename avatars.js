/* ===================== ANIMALITOS DE MÉXICO (dibujos SVG, nítidos a cualquier tamaño) ===================== */
const OL='#2b1840';
const SK=`stroke="${OL}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
const SKt=`stroke="${OL}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const EYE=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${OL}"/><circle cx="${(x+r*.36).toFixed(1)}" cy="${(y-r*.38).toFixed(1)}" r="${(r*.38).toFixed(1)}" fill="#fff"/>`;
const EYEW=(x,y,r,iris)=>`<circle cx="${x}" cy="${y}" r="${r+2.6}" fill="${iris||'#fff'}" ${SKt}/>`+EYE(x,y,r);
const CHK=(x,y,c)=>`<ellipse cx="${x}" cy="${y}" rx="6.5" ry="3.8" fill="${c||'#ff6f9c'}" opacity=".5"/>`;
const SMILE=(x,y,w)=>`<path d="M${x-w} ${y} q${w} ${w*.75} ${w*2} 0" fill="none" ${SK}/>`;
/* refleja un dibujo de la mitad izquierda a la derecha */
const MIR=s=>`<g transform="translate(120 0) scale(-1 1)">${s}</g>`;
/* ===================== REDISEÑO (paso 5): ANIMALITOS EN EL ESTILO 1 «CARICATURA SUAVE» =====================
   Se dibujan en 200×200 (avComp los pone a 0.6 dentro del círculo de 120): contorno de color (un tono oscuro del
   relleno), sombra de un solo tono abajo a la derecha, brillo arriba a la izquierda, ojos grandes con dos brillitos,
   chapitas y el cuerpecito abajo. Cada uno trae bg (color de su placa), deco (adornos del fondo: no salen si traes
   un fondo de la tienda) y art. Los id de recortes empiezan con «fg-» y solo letras (avComp les pone número). */
const AV1=(()=>{
/* ===================== ANIMALITOS ESTILO 1 «CARICATURA SUAVE» (en 200×200; el juego los dibuja a 0.6) =====================
   Contorno de color (tono oscuro del relleno), sombra de un solo tono abajo a la derecha, brillo arriba a la izquierda,
   ojos grandes con dos brillitos, chapitas y el cuerpecito abajo. Los id de recortes empiezan con «fg-» y solo letras
   (avComp les pone un número para que no choquen). Cada uno: {bg, deco (adornos del fondo), art (el animalito)}. */
const A2=(()=>{
const MI=s=>`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const e1=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||'#2e1a2a'}"/><circle cx="${x-r*.35}" cy="${y-r*.4}" r="${r*.42}" fill="#fff"/><circle cx="${x+r*.38}" cy="${y+r*.35}" r="${r*.18}" fill="#fff"/>`;
const eI=(x,y,r,iris,pc)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x}" cy="${y+1}" r="${r*.68}" fill="${pc||'#24160c'}"/><circle cx="${x-r*.35}" cy="${y-r*.38}" r="${r*.36}" fill="#fff"/><circle cx="${x+r*.36}" cy="${y+r*.36}" r="${r*.16}" fill="#fff"/>`;
const ck=(y,dx,c,o)=>`<ellipse cx="${100-dx}" cy="${y}" rx="9" ry="5.5" fill="${c||'#ff6f9f'}" opacity="${o||.5}"/><ellipse cx="${100+dx}" cy="${y}" rx="9" ry="5.5" fill="${c||'#ff6f9f'}" opacity="${o||.5}"/>`;
const sh=(x,y,rx,ry,a,o)=>`<ellipse cx="${x}" cy="${y}" rx="${rx||15}" ry="${ry||6}" transform="rotate(${a==null?-22:a} ${x} ${y})" fill="#fff" opacity="${o||.45}"/>`;
/* una forma con relleno, sombra recortada adentro y contorno: el(atributos) da el elemento */
const blob=(id,el,fill,O,shade,w)=>`<defs><clipPath id="fg-${id}">${el('')}</clipPath></defs>${el(`fill="${fill}"`)}<g clip-path="url(#fg-${id})">${shade||''}</g>${el(`fill="none" stroke="${O}" stroke-width="${w||5}" stroke-linejoin="round"`)}`;
const E=(cx,cy,rx,ry)=>a=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${a}/>`;
const PA=d=>a=>`<path d="${d}" ${a}/>`;
const body=(f,O,belly,cy,rx,ry)=>{cy=cy||192;rx=rx||52;ry=ry||36;return `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${O}" stroke-width="5"/>`+(belly?`<ellipse cx="100" cy="${cy+5}" rx="${(rx*.52).toFixed(1)}" ry="${(ry*.62).toFixed(1)}" fill="${belly}"/>`:'')};
const dots=(c,L)=>`<g fill="${c}">${L.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const star=(x,y,r,c)=>`<path d="M${x} ${y-r} Q${x+r*.18} ${y-r*.18} ${x+r} ${y} Q${x+r*.18} ${y+r*.18} ${x} ${y+r} Q${x-r*.18} ${y+r*.18} ${x-r} ${y} Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${c}"/>`;
const A={};

/* ---------- los 4 de la muestra aprobada ---------- */
A.ajolote={bg:'#36b9c9',deco:dots('#5fd0dc',[[40,60,10],[160,44,6],[168,150,12]]),art:(()=>{const O='#c8547e',fr=`<path d="M0 0 C-10 -11 -32 -13 -44 -3 C-32 7 -10 9 0 0Z" fill="#ff6fa3" stroke="#c23f6e" stroke-width="4" stroke-linejoin="round"/><path d="M-10 -2 C-18 -5 -26 -5 -34 -2" stroke="#ffb0cd" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const gills=`<g transform="translate(54 86) rotate(28)">${fr}</g><g transform="translate(46 108)">${fr}</g><g transform="translate(54 130) rotate(-28)">${fr}</g>`;
 return `<ellipse cx="100" cy="184" rx="46" ry="34" fill="#ffc2d8" stroke="${O}" stroke-width="5"/><ellipse cx="100" cy="190" rx="26" ry="20" fill="#ffe3ee"/>
 <ellipse cx="68" cy="168" rx="11" ry="7" transform="rotate(-35 68 168)" fill="#ffc2d8" stroke="${O}" stroke-width="4"/><ellipse cx="132" cy="168" rx="11" ry="7" transform="rotate(35 132 168)" fill="#ffc2d8" stroke="${O}" stroke-width="4"/>
 ${gills}${MI(gills)}${blob('ajh',E(100,108,58,47),'#ffc2d8',O,'<ellipse cx="112" cy="146" rx="72" ry="30" fill="#f7a6c6"/>')}
 ${sh(76,77,17,7,-18,.55)}<circle cx="100" cy="72" r="3.2" fill="#f08db4"/><circle cx="88" cy="70" r="2.2" fill="#f08db4"/><circle cx="112" cy="70" r="2.2" fill="#f08db4"/>
 ${e1(80,104,10)}${e1(120,104,10)}${ck(121,36,'#ff6f9f',.55)}<path d="M89 119 q11 11 22 0" fill="none" stroke="#8a2d52" stroke-width="4" stroke-linecap="round"/>`})()};

A.jaguar={bg:'#1f8a5b',deco:'<path d="M10 140 q30 -50 60 -20 q-20 10 -60 20z M190 70 q-30 -30 -60 0 q30 10 60 0z" fill="#29a06b"/>',art:(()=>{const O='#b06a14',ros=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e38f22" stroke="#5a3210" stroke-width="4"/>`;
 return `<circle cx="52" cy="62" r="22" fill="#f6b23c" stroke="${O}" stroke-width="5"/><circle cx="52" cy="65" r="11" fill="#ffe2b8"/>
 <circle cx="148" cy="62" r="22" fill="#f6b23c" stroke="${O}" stroke-width="5"/><circle cx="148" cy="65" r="11" fill="#ffe2b8"/>
 <ellipse cx="100" cy="196" rx="60" ry="38" fill="#f6b23c" stroke="${O}" stroke-width="5"/><ellipse cx="100" cy="200" rx="30" ry="24" fill="#fff1d6"/>
 ${blob('jah',E(100,112,64,56),'#f6b23c',O,'<ellipse cx="114" cy="158" rx="76" ry="32" fill="#e8981f"/>'+ros(72,72,6)+ros(100,63,6.5)+ros(128,72,6)+ros(50,106,5.5)+ros(150,106,5.5)+dots('#5a3210',[[86,82,3],[114,82,3],[56,134,3.2],[144,134,3.2]]))}
 ${sh(64,90,11,5,-35)}<ellipse cx="87" cy="141" rx="19" ry="15" fill="#fff3dc"/><ellipse cx="113" cy="141" rx="19" ry="15" fill="#fff3dc"/><ellipse cx="100" cy="154" rx="15" ry="9" fill="#fff3dc"/>
 ${eI(76,109,12,'#c9e04a')}${eI(124,109,12,'#c9e04a')}
 <path d="M89 126 h22 q0 9 -11 13 q-11 -4 -11 -13z" fill="#d9677a" stroke="#6b2a18" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M100 139 v6 M100 145 q-7 6 -14 1 M100 145 q7 6 14 1" fill="none" stroke="#5a3210" stroke-width="3.5" stroke-linecap="round"/>
 ${dots('#c98a3a',[[80,145,2],[76,152,2],[120,145,2],[124,152,2]])}${ck(128,44,'#ff7a5a',.45)}`})()};

A.quetzal={bg:'#f4b733',deco:'<g fill="#f8c95a"><path d="M100 100 L60 0 H90Z"/><path d="M100 100 L150 0 H180Z"/><path d="M100 100 L200 120 V160Z"/><path d="M100 100 L0 110 V150Z"/></g>',art:(()=>{const O='#0d6e43',wing=`<path d="M50 126 C36 144 40 168 58 178 C58 160 62 148 72 138Z" fill="#17a063" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>`;
 return `<path d="M118 164 C152 172 176 194 192 224 L168 224 C158 200 140 188 110 180Z" fill="#17a063" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
 <path d="M76 78 Q66 50 84 36 Q84 54 94 62 Q92 36 112 28 Q106 50 112 62 Q120 42 138 46 Q124 58 126 80Z" fill="#1fae6c" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
 ${blob('quh',E(100,116,56,56),'#2bbd78',O,'<ellipse cx="120" cy="156" rx="72" ry="36" fill="#22a96a"/><ellipse cx="100" cy="200" rx="56" ry="46" fill="#e8364b" stroke="#a81d33" stroke-width="4"/><ellipse cx="114" cy="206" rx="56" ry="24" fill="#cf2840"/>')}
 ${wing}${MI(wing)}${sh(80,82,16,7,-24,.4)}${e1(80,107,10.5,'#1c1a24')}${e1(120,107,10.5,'#1c1a24')}
 <path d="M91 121 Q100 115 109 121 Q102 135 100 136 Q98 135 91 121Z" fill="#ffcc33" stroke="#a8780c" stroke-width="3.5" stroke-linejoin="round"/>${ck(125,35,'#ff6b6b',.45)}`})()};

A.xolo={bg:'#e87a4f',deco:dots('#f19468',[[34,70,7],[168,62,5],[160,160,9],[30,150,5]]),art:(()=>{const O='#2a2d3a',ear=`<path d="M62 96 L38 22 Q74 36 90 76Z" fill="#5b6070" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M62 86 L48 40 Q70 50 80 74Z" fill="#f3a0a8"/>`;
 return `${ear}${MI(ear)}<ellipse cx="100" cy="196" rx="54" ry="38" fill="#5b6070" stroke="${O}" stroke-width="5"/>
 <path d="M60 162 Q100 182 140 162 L100 200Z" fill="#e8364b" stroke="#8e1b2c" stroke-width="4" stroke-linejoin="round"/>${dots('#fff',[[86,176,2.6],[104,182,2.6],[116,172,2.6]])}
 ${blob('xoh',E(100,114,54,52),'#5b6070',O,'<ellipse cx="114" cy="156" rx="70" ry="30" fill="#4d5161"/>')}
 <path d="M86 66 C82 50 92 42 99 52 C102 38 118 44 114 66Z" fill="#efe9dd" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M86 82 q14 -7 28 0 M91 90 q9 -5 18 0" fill="none" stroke="#454959" stroke-width="3.5" stroke-linecap="round"/>${sh(74,84,12,5,-25,.3)}
 <circle cx="136" cy="94" r="6" fill="#7c8090"/><circle cx="64" cy="132" r="4.5" fill="#7c8090"/><ellipse cx="100" cy="138" rx="29" ry="20" fill="#6e7484"/>
 ${eI(77,110,11,'#f0b44c','#1e1a18')}${eI(123,110,11,'#f0b44c','#1e1a18')}
 <ellipse cx="100" cy="128" rx="11" ry="7.5" fill="#1e2028"/><ellipse cx="96" cy="125.5" rx="3.5" ry="2" fill="#fff" opacity=".7"/>
 <path d="M94 143 q6 16 12 0z" fill="#ff7a8a" stroke="#b5404f" stroke-width="3" stroke-linejoin="round"/>
 <path d="M100 135 v6 M100 141 q-8 7 -16 0 M100 141 q8 7 16 0" fill="none" stroke="#1e2028" stroke-width="3.5" stroke-linecap="round"/>`})()};

/* ---------- nuevos ---------- */
A.mono={bg:'#7cc14a',deco:'<g fill="#93d160"><path d="M0 40 q40 10 60 -10 q-30 0 -60 10z"/><path d="M200 120 q-40 -10 -56 14 q30 2 56 -14z"/><path d="M0 150 q30 -6 44 10 q-24 4 -44 -10z"/></g>',art:(()=>{const O='#3a2418',F='#6b4430';
 const ear=`<circle cx="44" cy="110" r="19" fill="${F}" stroke="${O}" stroke-width="5"/><circle cx="46" cy="111" r="10" fill="#f0c49a"/>`;
 return `<path d="M150 200 C186 196 188 150 166 134 C156 128 150 140 160 146 C176 158 168 182 146 182Z" fill="${F}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
 ${body(F,O,'#f0c49a',198,52,38)}${ear}${MI(ear)}
 ${blob('moh',E(100,108,54,52),F,O,'<ellipse cx="116" cy="150" rx="70" ry="28" fill="#5a3826"/>')}
 <path d="M100 96 C88 76 62 82 64 108 C66 130 80 150 100 150 C120 150 134 130 136 108 C138 82 112 76 100 96Z" fill="#f0c49a" stroke="#c48a5a" stroke-width="3"/>
 <path d="M82 64 q6 -12 16 -8 q2 -10 12 -6" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>${sh(72,76,12,5,-30,.35)}
 ${e1(84,108,9.5,'#2a160e')}${e1(116,108,9.5,'#2a160e')}
 <ellipse cx="94" cy="124" rx="2.6" ry="2" fill="#7a4a2c"/><ellipse cx="106" cy="124" rx="2.6" ry="2" fill="#7a4a2c"/>
 <path d="M86 132 q14 12 28 0" fill="#c4505a" stroke="#6b2a18" stroke-width="3.5" stroke-linejoin="round"/>${ck(122,32,'#ff7a6a',.45)}`})()};

A.flamenco={bg:'#3aa0e0',deco:'<g fill="none" stroke="#5ab4ec" stroke-width="5" stroke-linecap="round"><path d="M16 150 q12 -8 24 0 t24 0"/><path d="M140 168 q12 -8 24 0 t24 0"/><path d="M130 44 q10 -6 20 0"/></g>',art:(()=>{const O='#c23f74',F='#ff8fbf';
 return `<path d="M100 150 C92 170 96 188 112 200 L80 210 C66 194 70 166 84 146Z" fill="${F}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
 <ellipse cx="96" cy="206" rx="56" ry="30" fill="${F}" stroke="${O}" stroke-width="5"/><path d="M62 196 q16 -14 34 -4 q-12 4 -16 16z" fill="#ff6fa8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
 ${blob('flh',E(100,100,46,44),F,O,'<ellipse cx="114" cy="136" rx="60" ry="24" fill="#f57aac"/>')}
 <path d="M124 104 C146 100 160 110 162 128 C162 140 154 148 146 150 C150 138 146 126 134 122Z" fill="#fff3f8" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
 <path d="M150 132 C160 136 162 144 146 150 C150 144 150 138 150 132Z" fill="#2e1a2a" stroke="#2e1a2a" stroke-width="3" stroke-linejoin="round"/>
 <path d="M86 58 q2 -12 12 -12 q-2 6 4 10" fill="${F}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>${sh(80,76,13,6,-28,.5)}
 ${e1(88,98,10)}${e1(118,96,9)}${ck(116,30,'#ff4f8f',.5)}`})()};

A.tucan={bg:'#9fd34c',deco:'<g fill="#b4de6e"><circle cx="30" cy="60" r="12"/><circle cx="172" cy="40" r="8"/><circle cx="170" cy="170" r="14"/></g>',art:(()=>{const O='#14141e',F='#2a2a3a';
 return `${body(F,O,'#fff6d0',198,52,38)}<path d="M66 176 q34 18 68 0 q-10 16 -34 18 q-24 -2 -34 -18z" fill="#e8364b"/>
 ${blob('tuh',E(96,112,52,52),F,O,'<ellipse cx="112" cy="150" rx="66" ry="26" fill="#1e1e2c"/>')}
 <path d="M68 118 C66 140 82 156 102 156 C96 142 94 126 98 112Z" fill="#fff6d0" stroke="#c9a84a" stroke-width="3"/>
 <path d="M112 96 C150 82 186 98 194 122 C176 128 150 132 118 126Z" fill="#ffb020" stroke="#a8600c" stroke-width="4.5" stroke-linejoin="round"/>
 <path d="M112 96 C122 92 132 90 140 90 L136 128 L118 126Z" fill="#5fc85a" stroke="#2f7a2a" stroke-width="3" stroke-linejoin="round"/>
 <path d="M178 106 C188 112 194 118 194 122 C186 125 178 126 170 127Z" fill="#e8364b"/><path d="M118 112 C150 110 176 114 192 122" fill="none" stroke="#a8600c" stroke-width="3"/>
 ${sh(70,82,13,6,-30,.3)}<circle cx="84" cy="102" r="17" fill="#3fa6f5"/>${e1(84,102,10,'#14141e')}<ellipse cx="62" cy="122" rx="8" ry="5" fill="#ff6f6f" opacity=".5"/>`})()};

A.colibri={bg:'#9a5fd6',deco:'<g><circle cx="38" cy="150" r="14" fill="#ff7ac0"/><circle cx="38" cy="150" r="6" fill="#ffd23f"/><circle cx="164" cy="48" r="9" fill="#b08ae6"/><circle cx="170" cy="150" r="6" fill="#b08ae6"/></g>',art:(()=>{const O='#0e6a55',F='#2fc79e';
 /* de tres cuartos mirando a la derecha: el pico sale del frente de la cara, junto al ojo de atrás (como en los pájaros
    de verdad); alas que zumban */
 const wing=`<path d="M64 150 C40 140 20 116 22 90 C24 78 36 76 44 86 C56 102 66 124 76 142Z" fill="#c9fff0" fill-opacity=".8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M42 96 C48 112 56 126 66 138" fill="none" stroke="#7fe3c6" stroke-width="3" stroke-linecap="round"/><path d="M18 108 l-9 -3 M16 124 l-10 1 M22 140 l-9 4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
 return `${wing}${MI(wing)}${body(F,O,'#f2fff9',198,46,36)}
 ${blob('coh',E(94,110,46,44),F,O,'<ellipse cx="110" cy="150" rx="58" ry="22" fill="#22b08a"/><path d="M56 86 Q76 64 112 64" fill="none" stroke="#7ff5d9" stroke-width="6" stroke-linecap="round" opacity=".45"/>')}
 <path d="M84 72 C82 58 92 48 104 46 C98 54 100 60 106 64 C110 56 120 54 126 58 C116 62 112 68 112 76Z" fill="${F}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
 ${sh(70,88,12,5,-28,.45)}
 <path d="M134 104 C152 107 172 114 190 124 C170 123 152 121 134 118Z" fill="#3a2b3a" stroke="#1e141e" stroke-width="3" stroke-linejoin="round"/><path d="M138 107 C153 110 166 114 179 120" fill="none" stroke="#9a8a9a" stroke-width="2" stroke-linecap="round"/>
 ${e1(92,106,11)}${e1(123,102,7.5)}
 <ellipse cx="84" cy="128" rx="8" ry="5" fill="#ff6fae" opacity=".5"/>`})()};

A.tortuga={bg:'#1f74c7',deco:'<g fill="none" stroke="#4a94da" stroke-width="3"><circle cx="34" cy="60" r="7"/><circle cx="48" cy="40" r="4"/><circle cx="170" cy="76" r="6"/><circle cx="160" cy="54" r="3.5"/></g>',art:(()=>{const O='#1b6e4a',F='#5fcf8a';
 const fl=`<path d="M60 176 C30 170 14 182 10 196 C30 198 48 194 64 186Z" fill="${F}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>`;
 return `${fl}${MI(fl)}<ellipse cx="100" cy="200" rx="64" ry="42" fill="#8a5a2c" stroke="#4a2c10" stroke-width="5"/>
 <g fill="#b07a3c" stroke="#5a3814" stroke-width="3"><path d="M100 168 l16 10 v18 l-16 10 l-16 -10 v-18z"/><path d="M62 186 l12 -6 l12 8 v14 l-14 6 l-12 -8z"/><path d="M138 186 l-12 -6 l-12 8 v14 l14 6 l12 -8z"/></g>
 ${blob('toh',E(100,112,48,46),F,O,'<ellipse cx="114" cy="148" rx="62" ry="24" fill="#4bb878"/>'+dots('#8ee0ae',[[82,76,6],[118,72,5],[136,96,4]]))}
 ${sh(76,88,12,5,-28,.45)}${e1(82,110,10)}${e1(118,110,10)}
 <path d="M90 130 q10 8 20 0" fill="none" stroke="#14502e" stroke-width="3.5" stroke-linecap="round"/>${ck(126,34,'#ff7a8a',.45)}`})()};

A.guacamaya={bg:'#2fae67',deco:'<g fill="#43c07a"><path d="M0 70 q40 -10 56 14 q-30 4 -56 -14z"/><path d="M200 150 q-36 0 -50 20 q30 2 50 -20z"/></g>',art:(()=>{const O='#9a1424',F='#e8303f';
 /* alitas: plumas amarillas arriba (con puntitas verdes) y azules abajo */
 const wing=`<path d="M58 168 C42 176 36 192 38 212 L76 212 C70 194 70 178 76 166Z" fill="#2f8fe0" stroke="#1a4f9a" stroke-width="4.5" stroke-linejoin="round"/><path d="M62 166 C52 172 48 182 50 194 C58 188 66 184 76 184 C74 178 74 170 76 164Z" fill="#ffd23f" stroke="#a8780c" stroke-width="4" stroke-linejoin="round"/><path d="M53 190 C59 186 66 184 73 185" fill="none" stroke="#3fbf6a" stroke-width="4" stroke-linecap="round"/>`;
 /* cara blanca alrededor del ojo, con plumitas rojas muy finas */
 const patch=`<ellipse cx="73" cy="104" rx="19" ry="21" transform="rotate(-10 73 104)" fill="#fff8f2" stroke="#f2c9c4" stroke-width="2.5"/>${dots('#f3a6ae',[[60,98,1.6],[61,106,1.6],[63,114,1.6]])}`;
 const BK='M84 116 C84 103 116 103 116 116 C116 134 107 148 100 156 C93 148 84 134 84 116Z';
 return `<ellipse cx="100" cy="200" rx="56" ry="38" fill="${F}" stroke="${O}" stroke-width="5"/>${wing}${MI(wing)}
 ${blob('guh',E(100,108,52,50),F,O,'<ellipse cx="116" cy="150" rx="66" ry="26" fill="#cf2232"/>')}
 <path d="M86 64 C86 50 96 42 104 40 C100 48 102 54 106 58 C110 50 118 48 124 50 C116 56 114 62 114 68Z" fill="${F}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
 ${sh(68,80,12,5,-30,.45)}${patch}${MI(patch)}
 ${e1(75,104,9.5)}${e1(125,104,9.5)}
 <path d="M89 138 Q100 152 111 138 Q111 152 100 160 Q89 152 89 138Z" fill="#2e1a2a"/>
 <defs><clipPath id="fg-gub"><path d="${BK}"/></clipPath></defs><path d="${BK}" fill="#fff3e0"/><g clip-path="url(#fg-gub)"><path d="M80 140 Q100 150 120 136 L120 170 L80 170Z" fill="#3a2a2a"/><ellipse cx="111" cy="124" rx="9" ry="18" fill="#ecd8c2"/></g><path d="${BK}" fill="none" stroke="#6a4a3a" stroke-width="4" stroke-linejoin="round"/>
 <path d="M91 114 Q94 111 97 114 M103 114 Q106 111 109 114" fill="none" stroke="#8a6a50" stroke-width="2.4" stroke-linecap="round"/>${sh(91,120,3.5,7,8,.6)}
 ${ck(128,36,'#ff8fa3',.45)}`})()};

return {A,MI,e1,eI,ck,sh,blob,E,PA,body,dots,star}})();
const A3=(()=>{const {MI,e1,eI,ck,sh,blob,E,PA,body,dots,star}=A2;const A={};

A.armadillo={bg:'#f29a3b',deco:'<g fill="#f5ae5e"><circle cx="32" cy="58" r="9"/><circle cx="170" cy="46" r="6"/><circle cx="174" cy="160" r="10"/></g>',art:(()=>{const O='#7a4a3a',F='#c99a8a';
 const ear=`<ellipse cx="58" cy="66" rx="14" ry="22" transform="rotate(-24 58 66)" fill="${F}" stroke="${O}" stroke-width="5"/><ellipse cx="60" cy="68" rx="6" ry="12" transform="rotate(-24 60 68)" fill="#f5b8b0"/>`;
 const shell=`<path d="M38 200 C38 160 64 146 100 146 C136 146 162 160 162 200Z" fill="#a8806e" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><g fill="none" stroke="${O}" stroke-width="4"><path d="M56 160 C60 180 60 196 58 210"/><path d="M78 150 C82 172 82 192 80 210"/><path d="M100 146 V210"/><path d="M122 150 C118 172 118 192 120 210"/><path d="M144 160 C140 180 140 196 142 210"/></g><g fill="#d8b8a8">${[66,90,110,134].map(x=>`<circle cx="${x}" cy="176" r="3"/>`).join('')}</g>`;
 return `${ear}${MI(ear)}${shell}
 ${blob('arh',E(100,108,50,46),F,O,'<ellipse cx="114" cy="144" rx="64" ry="24" fill="#b88878"/><path d="M58 92 C66 66 134 66 142 92 C130 86 70 86 58 92Z" fill="#a8806e"/><path d="M70 74 q30 -10 60 0" fill="none" stroke="#7a4a3a" stroke-width="3"/>')}
 <path d="M58 92 C66 66 134 66 142 92" fill="none" stroke="${O}" stroke-width="4"/>
 <ellipse cx="100" cy="132" rx="22" ry="16" fill="#e8c4b8" stroke="${O}" stroke-width="3.5"/><ellipse cx="100" cy="126" rx="9" ry="6" fill="#7a4a3a"/><ellipse cx="97" cy="124" rx="3" ry="1.8" fill="#fff" opacity=".6"/>
 <path d="M92 140 q8 6 16 0" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>${sh(70,96,10,4.5,-30,.4)}
 ${e1(80,108,9)}${e1(120,108,9)}${ck(120,38,'#ff7a8a',.5)}`})()};

A.monarca={bg:'#6b4fd8',deco:'<g fill="#7f66e0"><circle cx="34" cy="160" r="10"/><circle cx="168" cy="30" r="7"/></g><g fill="#ffd23f" opacity=".8"><circle cx="40" cy="40" r="3"/><circle cx="160" cy="170" r="3"/></g>',art:(()=>{const K='#2a1a22';
 /* alas grandes, redonditas, naranjas con venas negras y puntitos blancos en la orilla */
 const wing=`<path d="M92 104 C78 70 48 46 24 54 C8 60 8 88 22 104 C32 116 50 120 70 120 C48 126 32 140 34 158 C36 176 58 182 76 170 C88 160 94 140 94 124Z" fill="#ff8a1a" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M92 108 C74 92 52 80 32 76 M92 114 C68 112 48 108 30 98 M92 128 C74 134 60 144 50 158 M93 132 C86 146 78 156 68 166" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M24 54 C8 60 8 88 22 104 C32 116 50 120 70 120" fill="none" stroke="${K}" stroke-width="10" stroke-linejoin="round"/><path d="M34 158 C36 176 58 182 76 170" fill="none" stroke="${K}" stroke-width="9"/>
  ${dots('#fff',[[18,68,2.4],[14,84,2.4],[18,98,2.2],[30,110,2],[40,166,2.2],[52,174,2.2],[64,176,2]])}<path d="M62 78 C50 70 40 70 32 74 C42 78 52 82 60 88Z" fill="#ffc06a" opacity=".8"/>`;
 return `${wing}${MI(wing)}
 <path d="M100 70 C94 52 84 40 72 38 M100 70 C106 52 116 40 128 38" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/><circle cx="72" cy="38" r="6.5" fill="#ff8a1a" stroke="${K}" stroke-width="3.5"/><circle cx="128" cy="38" r="6.5" fill="#ff8a1a" stroke="${K}" stroke-width="3.5"/>
 <ellipse cx="100" cy="194" rx="30" ry="34" fill="#6e4c6b" stroke="${K}" stroke-width="5"/>${dots('#fff',[[88,176,2.4],[112,176,2.4],[100,170,2.4]])}
 ${blob('mah',E(100,104,38,36),'#6e4c6b',K,'<ellipse cx="112" cy="130" rx="46" ry="16" fill="#5e3f5b"/>')}
 ${dots('#fff',[[88,76,2],[100,72,2.2],[112,76,2]])}${sh(84,86,9,4,-28,.35)}
 ${e1(86,104,10.5,'#1c0e18')}${e1(114,104,10.5,'#1c0e18')}
 <path d="M93 120 q7 6 14 0" fill="none" stroke="#ffc2d0" stroke-width="3.5" stroke-linecap="round"/>${ck(118,28,'#ff7fa6',.6)}`})()};

A.iguana={bg:'#ff7f50',deco:'<g fill="#ff9a72"><circle cx="30" cy="70" r="9"/><circle cx="172" cy="52" r="6"/><circle cx="166" cy="166" r="12"/></g>',art:(()=>{const O='#1e6b2a',F='#5fcf5a';
 /* cresta de picos en medio de la cabeza (no corona), papada colgando y la escama redonda del cachete */
 const sp=(x,b,t,w,c)=>`<path d="M${x-w} ${b} Q${x-2} ${(b+t)/2} ${x} ${t} Q${x+2} ${(b+t)/2} ${x+w} ${b}Z" fill="${c||'#8fe07a'}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
 const H='M100 62 C134 62 152 84 152 108 C152 132 136 150 100 152 C64 150 48 132 48 108 C48 84 66 62 100 62Z';
 return `${body(F,O,'#c9f2a6',198,54,38)}<g fill="#3fa84a">${[[66,182],[134,182]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
 <g transform="rotate(-16 100 76)">${sp(100,76,40,9,'#4cbc4a')}</g><g transform="rotate(16 100 76)">${sp(100,76,40,9,'#4cbc4a')}</g>${sp(100,76,30,10)}
 <path d="M84 146 C86 170 96 186 104 186 C112 182 118 168 118 146Z" fill="#b8ec6a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M92 160 Q101 164 112 158 M96 172 Q103 175 109 170" fill="none" stroke="#7cc23e" stroke-width="3" stroke-linecap="round"/>
 ${blob('igh',PA(H),F,O,'<ellipse cx="116" cy="148" rx="70" ry="24" fill="#4cbc4a"/>'+dots('#7fd86a',[[84,80,4],[116,80,4],[72,92,3],[128,92,3],[100,90,3.5]]))}
 
 ${sh(68,92,11,5,-35,.4)}
 <circle cx="62" cy="128" r="10" fill="#d8f7c0" stroke="${O}" stroke-width="3"/><circle cx="138" cy="128" r="10" fill="#d8f7c0" stroke="${O}" stroke-width="3"/>
 ${eI(76,106,11.5,'#ffcf3f','#1c1a14')}${eI(124,106,11.5,'#ffcf3f','#1c1a14')}
 <path d="M62 98 Q76 86 90 96 M110 96 Q124 86 138 98" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="92" cy="132" rx="2.6" ry="2" fill="${O}"/><ellipse cx="108" cy="132" rx="2.6" ry="2" fill="${O}"/>
 <path d="M80 141 Q100 151 120 141" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`})()};

A.coyote={bg:'#4b3f9e',deco:'<circle cx="160" cy="44" r="18" fill="#fff6c8"/><circle cx="152" cy="40" r="4" fill="#efe2a8"/><g fill="#fff">'+'<circle cx="34" cy="50" r="2.5"/><circle cx="50" cy="150" r="2"/><circle cx="176" cy="130" r="2.2"/></g>',art:(()=>{const O='#5a3a1e',F='#c4925a';
 const ear=`<path d="M60 98 L46 28 Q84 44 92 80Z" fill="${F}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M62 88 L54 46 Q76 56 82 78Z" fill="#f0c4a0"/>`;
 return `${ear}${MI(ear)}${body(F,O,'#f3e2c8',198,52,38)}
 ${blob('cyh',E(100,114,54,50),F,O,'<ellipse cx="114" cy="154" rx="68" ry="28" fill="#ad7c48"/>')}
 <path d="M58 118 C64 150 84 160 100 160 C116 160 136 150 142 118 C128 130 112 132 100 124 C88 132 72 130 58 118Z" fill="#f3e2c8"/>
 <ellipse cx="100" cy="134" rx="12" ry="8" fill="#2a1a12"/><ellipse cx="96" cy="131" rx="3.6" ry="2" fill="#fff" opacity=".6"/>
 <path d="M100 142 v6 M100 148 q-8 6 -14 0 M100 148 q8 6 14 0" fill="none" stroke="#2a1a12" stroke-width="3.5" stroke-linecap="round"/>
 ${sh(72,90,12,5,-30,.4)}${eI(78,108,11,'#f0b44c','#1e1a18')}${eI(122,108,11,'#f0b44c','#1e1a18')}${ck(132,44,'#ff8a7a',.45)}`})()};

A.tlacuache={bg:'#23807f',deco:'<g fill="#2f9796"><circle cx="34" cy="64" r="10"/><circle cx="170" cy="150" r="13"/><circle cx="162" cy="40" r="6"/></g>',art:(()=>{const O='#6b6070',F='#f4f0f4';
 const ear=`<circle cx="54" cy="68" r="20" fill="#2e2a34" stroke="#18141c" stroke-width="5"/><circle cx="56" cy="70" r="10" fill="#f5a6b8"/>`;
 return `<path d="M150 206 C182 196 190 160 172 140 C186 150 196 176 186 196Z" fill="#f5a6b8" stroke="#c46a84" stroke-width="4" stroke-linejoin="round"/>
 ${ear}${MI(ear)}${body('#9a96a4','#5a5664','#e8e4ec',198,52,38)}
 ${blob('tlh',E(100,112,52,48),F,O,'<ellipse cx="116" cy="150" rx="66" ry="26" fill="#ddd6e2"/><path d="M72 64 C82 86 92 96 100 100 C108 96 118 86 128 64 C118 60 82 60 72 64Z" fill="#b8b2c0"/>')}
 <path d="M64 120 C76 150 92 158 100 158 C108 158 124 150 136 120" fill="none" stroke="#e0d8e6" stroke-width="3"/>
 <ellipse cx="100" cy="140" rx="11" ry="8" fill="#ff8fae" stroke="#c46a84" stroke-width="3"/><ellipse cx="97" cy="137" rx="3.6" ry="2" fill="#fff" opacity=".7"/>
 <path d="M94 150 q6 5 12 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
 ${sh(72,88,12,5,-30,.6)}<ellipse cx="80" cy="112" rx="13" ry="12" fill="#3a3440" opacity=".25"/><ellipse cx="120" cy="112" rx="13" ry="12" fill="#3a3440" opacity=".25"/>
 ${e1(80,110,10)}${e1(120,110,10)}${ck(130,40,'#ff8fae',.55)}`})()};

A.venado={bg:'#4aa7f0',deco:'<g fill="#66b6f2"><circle cx="30" cy="150" r="12"/><circle cx="172" cy="160" r="8"/></g>',art:(()=>{const O='#7a4416',F='#c77a3a';
 const ant=`<path d="M78 62 C70 44 58 34 46 30 M64 40 C60 30 62 20 66 14 M56 34 C46 34 38 30 32 24" fill="none" stroke="#5a3010" stroke-width="10" stroke-linecap="round"/><path d="M78 62 C70 44 58 34 46 30 M64 40 C60 30 62 20 66 14 M56 34 C46 34 38 30 32 24" fill="none" stroke="#d9b48a" stroke-width="5" stroke-linecap="round"/>`;
 const ear=`<ellipse cx="44" cy="96" rx="22" ry="11" transform="rotate(-22 44 96)" fill="${F}" stroke="${O}" stroke-width="5"/><ellipse cx="46" cy="96" rx="13" ry="5" transform="rotate(-22 46 96)" fill="#f5c4b0"/>`;
 return `${ant}${MI(ant)}${ear}${MI(ear)}${body(F,O,'#f5e6d0',198,50,38)}${dots('#f5e6d0',[[70,178,4],[132,180,4],[80,196,3],[124,198,3]])}
 ${blob('veh',E(100,112,48,50),F,O,'<ellipse cx="114" cy="150" rx="62" ry="26" fill="#b06a2e"/>')}
 <ellipse cx="100" cy="142" rx="24" ry="18" fill="#f5e6d0"/><ellipse cx="100" cy="134" rx="10" ry="7" fill="#2a1a12"/><ellipse cx="96" cy="131" rx="3.4" ry="1.8" fill="#fff" opacity=".6"/>
 <path d="M94 146 q6 5 12 0" fill="none" stroke="#5a3010" stroke-width="3.5" stroke-linecap="round"/>
 ${sh(76,88,12,5,-30,.4)}${e1(80,110,10.5,'#2a1a12')}${e1(120,110,10.5,'#2a1a12')}${ck(128,38,'#ff8a8a',.5)}`})()};

A.ptero={bg:'#f07a3c',deco:'<g fill="#f4945e"><path d="M10 60 q20 -14 40 0 q-20 6 -40 0z"/><path d="M150 168 q20 -14 40 0 q-20 6 -40 0z"/></g><circle cx="168" cy="42" r="14" fill="#ffd23f" opacity=".85"/>',art:(()=>{const O='#2e5a7a',F='#6fb3d9';
 /* alas de piel con tres garritas arriba; cresta larga hacia atrás y pico con sonrisita */
 const wing=`<path d="M66 172 C46 146 20 140 4 150 C14 160 18 172 14 186 C28 176 40 178 48 188 C52 180 60 178 68 184Z" fill="#9ccbe6" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><path d="M14 148 l-4 -9 M20 145 l-1 -10 M27 145 l3 -9" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/><path d="M58 172 C44 160 30 156 18 158" fill="none" stroke="#7ab4d6" stroke-width="3" stroke-linecap="round"/>`;
 return `${wing}${MI(wing)}${body(F,O,'#e6f4fb',200,46,36)}
 <path d="M98 70 C86 46 68 32 44 28 C54 42 62 60 70 82Z" fill="#ff8a3d" stroke="#a84a10" stroke-width="4.5" stroke-linejoin="round"/><path d="M88 62 C79 50 68 41 54 36" fill="none" stroke="#ffc08a" stroke-width="4" stroke-linecap="round"/>
 ${blob('pth',E(100,108,48,44),F,O,'<ellipse cx="114" cy="142" rx="60" ry="22" fill="#5aa0c8"/>')}
 <path d="M120 104 C146 98 172 106 188 120 C168 130 142 132 120 128Z" fill="#ffd23f" stroke="#a8780c" stroke-width="4.5" stroke-linejoin="round"/><path d="M122 117 C142 119 164 120 186 120" fill="none" stroke="#a8780c" stroke-width="3" stroke-linecap="round"/><ellipse cx="142" cy="108" rx="2.4" ry="1.6" fill="#a8780c"/>${sh(140,106,8,2.5,-6,.5)}
 ${sh(74,86,12,5,-30,.45)}<path d="M74 90 Q84 84 94 90 M104 88 Q112 83 120 88" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
 ${e1(84,104,10)}${e1(110,102,8.5)}${ck(124,26,'#ff8a8a',.5)}`})()};

return {A}})();
const A4=(()=>{const A={};
/* Chispita «Bengalita» (diseño aprobado): las chispas chisporrotean */
A.chispita={bg:"#26206e",deco:"<g fill=\"#ffd23f\" opacity=\".85\"><path d=\"M40 55 Q40.9 59.1 45 60 Q40.9 60.9 40 65 Q39.1 60.9 35 60 Q39.1 59.1 40 55Z\" fill=\"#fff\"/><path d=\"M160 145 Q160.9 149.1 165 150 Q160.9 150.9 160 155 Q159.1 150.9 155 150 Q159.1 149.1 160 145Z\" fill=\"#fff\"/><path d=\"M44 148.5 Q44.63 151.37 47.5 152 Q44.63 152.63 44 155.5 Q43.37 152.63 40.5 152 Q43.37 151.37 44 148.5Z\" fill=\"#ff8fd0\"/><path d=\"M168 60.5 Q168.63 63.37 171.5 64 Q168.63 64.63 168 67.5 Q167.37 64.63 164.5 64 Q167.37 63.37 168 60.5Z\" fill=\"#8ff5ff\"/></g>",art:"<defs><clipPath id=\"fg-bnh\"><path d=\"M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z\"><animate attributeName=\"d\" values=\"M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z;M107 31 C117 57 150 74 152 116 C154 156 130 180 100 180 C70 180 46 156 48 116 C51 88 75 74 83 53 C90 62 100 56 107 31Z;M101 26 C113 55 145 77 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C55 82 80 69 88 46 C93 58 98 53 101 26Z;M93 35 C108 62 143 79 148 116 C153 156 130 180 100 180 C70 180 47 156 52 116 C57 83 81 70 90 48 C94 61 93 60 93 35Z;M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z\" keyTimes=\"0;.27;.5;.76;1\" calcMode=\"spline\" keySplines=\".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1\" dur=\"1.8s\" repeatCount=\"indefinite\"/></path></clipPath></defs>\n <g stroke=\"#ffe680\" stroke-width=\"8\" stroke-linecap=\"round\" opacity=\".5\"><animate attributeName=\"opacity\" values=\".5;.15;.6;.3;.5\" dur=\".8s\" repeatCount=\"indefinite\"/><path d=\"M100 30 L100 6 M100 30 L82 12 M100 30 L118 12 M100 30 L74 26 M100 30 L126 26\"/></g>\n <g stroke=\"#fff6c0\" stroke-width=\"2.4\" stroke-linecap=\"round\"><animate attributeName=\"opacity\" values=\"1;.5;1;.75;1\" dur=\".6s\" repeatCount=\"indefinite\"/><path d=\"M100 30 L100 10 M100 30 L85 15 M100 30 L115 15 M100 30 L78 27 M100 30 L122 27\"/></g>\n <path d=\"M100 1 Q100.9 5.1 105 6 Q100.9 6.9 100 11 Q99.1 6.9 95 6 Q99.1 5.1 100 1Z\" fill=\"#fff\"/><path d=\"M82 8 Q82.72 11.28 86 12 Q82.72 12.72 82 16 Q81.28 12.72 78 12 Q81.28 11.28 82 8Z\" fill=\"#ffe14d\"/><path d=\"M118 8 Q118.72 11.28 122 12 Q118.72 12.72 118 16 Q117.28 12.72 114 12 Q117.28 11.28 118 8Z\" fill=\"#ffe14d\"/><path d=\"M74 22.5 Q74.63 25.37 77.5 26 Q74.63 26.63 74 29.5 Q73.37 26.63 70.5 26 Q73.37 25.37 74 22.5Z\" fill=\"#fff\"/><path d=\"M126 22.5 Q126.63 25.37 129.5 26 Q126.63 26.63 126 29.5 Q125.37 26.63 122.5 26 Q125.37 25.37 126 22.5Z\" fill=\"#fff\"/>\n <ellipse cx=\"80\" cy=\"182\" rx=\"14\" ry=\"8\" fill=\"#ff4fa3\" stroke=\"#a3165f\" stroke-width=\"4\"/><ellipse cx=\"120\" cy=\"182\" rx=\"14\" ry=\"8\" fill=\"#ff4fa3\" stroke=\"#a3165f\" stroke-width=\"4\"/>\n <path d=\"M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z\" fill=\"#ff4fa3\"><animate attributeName=\"d\" values=\"M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z;M107 31 C117 57 150 74 152 116 C154 156 130 180 100 180 C70 180 46 156 48 116 C51 88 75 74 83 53 C90 62 100 56 107 31Z;M101 26 C113 55 145 77 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C55 82 80 69 88 46 C93 58 98 53 101 26Z;M93 35 C108 62 143 79 148 116 C153 156 130 180 100 180 C70 180 47 156 52 116 C57 83 81 70 90 48 C94 61 93 60 93 35Z;M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z\" keyTimes=\"0;.27;.5;.76;1\" calcMode=\"spline\" keySplines=\".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1\" dur=\"1.8s\" repeatCount=\"indefinite\"/></path><g clip-path=\"url(#fg-bnh)\"><ellipse cx=\"128\" cy=\"168\" rx=\"60\" ry=\"40\" fill=\"#e8318a\"/><path d=\"M100 120 C118 130 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 144 82 130 100 120Z\" fill=\"#ffb627\"><animate attributeName=\"d\" values=\"M100 120 C118 130 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 144 82 130 100 120Z;M102 115 C119 127 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 142 83 128 102 115Z;M100 118 C118 129 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 144 82 129 100 118Z;M98 116 C117 128 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 143 81 128 98 116Z;M100 120 C118 130 130 144 128 160 C126 174 114 184 100 184 C86 184 74 174 72 160 C70 144 82 130 100 120Z\" keyTimes=\"0;.27;.5;.76;1\" calcMode=\"spline\" keySplines=\".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1\" dur=\"1.4s\" repeatCount=\"indefinite\"/></path><path d=\"M100 140 C110 148 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 156 90 148 100 140Z\" fill=\"#fff1a8\"><animate attributeName=\"d\" values=\"M100 140 C110 148 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 156 90 148 100 140Z;M102 134 C111 145 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 155 91 145 102 134Z;M100 138 C110 147 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 156 90 147 100 138Z;M98 135 C109 146 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 155 89 145 98 135Z;M100 140 C110 148 116 156 114 166 C112 176 106 182 100 182 C94 182 88 176 86 166 C84 156 90 148 100 140Z\" keyTimes=\"0;.27;.5;.76;1\" calcMode=\"spline\" keySplines=\".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1\" dur=\"1.15s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;.8;1;.88;1\" dur=\"1.1s\" repeatCount=\"indefinite\"/></path></g>\n <path d=\"M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z\" fill=\"none\" stroke=\"#a3165f\" stroke-width=\"5\" stroke-linejoin=\"round\"><animate attributeName=\"d\" values=\"M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z;M107 31 C117 57 150 74 152 116 C154 156 130 180 100 180 C70 180 46 156 48 116 C51 88 75 74 83 53 C90 62 100 56 107 31Z;M101 26 C113 55 145 77 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C55 82 80 69 88 46 C93 58 98 53 101 26Z;M93 35 C108 62 143 79 148 116 C153 156 130 180 100 180 C70 180 47 156 52 116 C57 83 81 70 90 48 C94 61 93 60 93 35Z;M100 34 C112 60 146 76 150 116 C154 156 130 180 100 180 C70 180 46 156 50 116 C54 84 78 72 86 50 C92 62 96 58 100 34Z\" keyTimes=\"0;.27;.5;.76;1\" calcMode=\"spline\" keySplines=\".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1\" dur=\"1.8s\" repeatCount=\"indefinite\"/></path>\n <path d=\"M54 120 C40 112 34 100 36 88\" fill=\"none\" stroke=\"#a3165f\" stroke-width=\"13\" stroke-linecap=\"round\"/><path d=\"M54 120 C40 112 34 100 36 88\" fill=\"none\" stroke=\"#ff4fa3\" stroke-width=\"7\" stroke-linecap=\"round\"/>\n <path d=\"M146 120 C160 116 168 106 168 94\" fill=\"none\" stroke=\"#a3165f\" stroke-width=\"13\" stroke-linecap=\"round\"/><path d=\"M146 120 C160 116 168 106 168 94\" fill=\"none\" stroke=\"#ff4fa3\" stroke-width=\"7\" stroke-linecap=\"round\"/>\n <path d=\"M164 92 l-3 -10 M168 90 l2 -10\" stroke=\"#a3165f\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n <ellipse cx=\"80\" cy=\"82\" rx=\"12\" ry=\"5\" transform=\"rotate(-30 80 82)\" fill=\"#fff\" opacity=\".45\"/>\n <circle cx=\"84\" cy=\"108\" r=\"11\" fill=\"#3a0a2a\"/><circle cx=\"80.15\" cy=\"103.6\" r=\"4.62\" fill=\"#fff\"/><circle cx=\"88.18\" cy=\"111.85\" r=\"1.98\" fill=\"#fff\"/><path d=\"M106 108 q10 -10 20 0\" fill=\"none\" stroke=\"#3a0a2a\" stroke-width=\"4.5\" stroke-linecap=\"round\"/>\n <path d=\"M70 92 Q80 86 92 92 M108 92 Q120 84 130 90\" stroke=\"#a3165f\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/>\n <path d=\"M88 124 Q102 134 116 122\" fill=\"none\" stroke=\"#3a0a2a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M104 128 q4 12 10 -1z\" fill=\"#ff8fa3\" stroke=\"#3a0a2a\" stroke-width=\"2.5\"/>\n <ellipse cx=\"70\" cy=\"120\" rx=\"8\" ry=\"5\" fill=\"#ffd23f\" opacity=\".6\"/><ellipse cx=\"132\" cy=\"120\" rx=\"8\" ry=\"5\" fill=\"#ffd23f\" opacity=\".6\"/>\n "};
return {A}})();
const A5=(()=>{const {MI,e1,eI,ck,sh,blob,E,PA,body,dots,star}=A2;const A={};

/* Cacomixtle (animalito secreto; antes ese lugar era del kaiju): carita afilada, ojos enormes con anillos claros,
   orejas grandes y cola con anillos; de noche con luna */
A.cacomixtle={bg:'#24365e',deco:'<path d="M164 34 a20 20 0 1 0 12 30 a15 15 0 1 1 -12 -30z" fill="#fff3c4"/><g fill="#fff">'+'<circle cx="36" cy="46" r="2.4"/><circle cx="58" cy="26" r="1.8"/><circle cx="144" cy="84" r="1.8"/><circle cx="28" cy="96" r="1.6"/></g><path d="M0 170 Q40 150 80 166 T200 160 V200 H0Z" fill="#1b2a4a"/>',art:(()=>{const O='#6b5640',F='#c9b49a';
 const tail='M150 214 C192 200 200 150 176 124 C164 112 148 118 154 132';
 const ear=`<circle cx="58" cy="64" r="23" fill="${F}" stroke="${O}" stroke-width="5"/><circle cx="60" cy="66" r="13" fill="#f2c4b4"/><circle cx="58" cy="64" r="23" fill="none" stroke="#fbf7f0" stroke-width="3" opacity=".7"/>`;
 return `<path d="${tail}" fill="none" stroke="${O}" stroke-width="34" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="#fbf7f0" stroke-width="26" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="#3a302a" stroke-width="26" stroke-dasharray="12 13" stroke-linecap="butt"/>
 ${ear}${MI(ear)}${body(F,O,'#f4ece0',198,50,36)}
 ${blob('cah',E(100,112,52,46),F,O,'<ellipse cx="116" cy="150" rx="66" ry="26" fill="#b39c80"/><path d="M88 70 Q100 82 112 70 Q106 92 100 96 Q94 92 88 70Z" fill="#a58e72"/>')}
 <ellipse cx="78" cy="106" rx="19" ry="17" fill="#fbf7f0"/><ellipse cx="122" cy="106" rx="19" ry="17" fill="#fbf7f0"/>
 <path d="M80 124 Q100 116 120 124 Q114 144 100 148 Q86 144 80 124Z" fill="#f4ece0" stroke="#d8c8b0" stroke-width="2.5"/>
 ${e1(78,107,12.5,'#2a1e16')}${e1(122,107,12.5,'#2a1e16')}
 <ellipse cx="100" cy="136" rx="7.5" ry="5.5" fill="#2a1e16"/><ellipse cx="97.5" cy="134" rx="2.6" ry="1.5" fill="#fff" opacity=".7"/>
 <path d="M100 141 v4 M100 145 q-6 5 -11 0 M100 145 q6 5 11 0" fill="none" stroke="#2a1e16" stroke-width="3" stroke-linecap="round"/>
 ${sh(70,82,11,5,-30,.45)}${ck(128,42,'#ff8fa0',.5)}`})()};

A.pinguino={bg:'#3aa0e0',deco:'<g fill="#e8f6ff"><path d="M0 160 l30 -22 l26 18 l30 -26 l40 30 l30 -16 l44 22 v34 h-200z" opacity=".85"/></g>',art:(()=>{const O='#14182a',F='#2b3048';
 const fl=`<path d="M56 158 C40 168 34 186 40 200 C52 192 60 180 64 168Z" fill="${F}" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>`;
 return `${body(F,O,null,198,54,40)}<ellipse cx="100" cy="204" rx="34" ry="30" fill="#fff"/>${fl}${MI(fl)}
 ${blob('pih',E(100,110,56,52),F,O,'<ellipse cx="116" cy="148" rx="66" ry="24" fill="#22263a"/>')}
 <path d="M100 82 C86 70 64 78 62 104 C60 132 80 152 100 152 C120 152 140 132 138 104 C136 78 114 70 100 82Z" fill="#fff"/>
 ${sh(70,80,11,5,-30,.35)}${e1(82,108,10)}${e1(118,108,10)}
 <path d="M88 122 Q100 116 112 122 Q106 136 100 138 Q94 136 88 122Z" fill="#ffb020" stroke="#b5650a" stroke-width="3.5" stroke-linejoin="round"/>${ck(128,32,'#ff7aa0',.55)}`})()};

A.zorro={bg:'#2f8f5b',deco:'<g fill="#3aa36a"><path d="M10 170 q30 -40 60 -10 q-30 0 -60 10z"/><path d="M190 60 q-30 -20 -50 6 q26 -4 50 -6z"/></g>',art:(()=>{const O='#9a3e0a',F='#ff8a2a';
 const ear=`<path d="M58 100 L44 30 Q86 42 92 80Z" fill="${F}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M56 82 L50 44 Q66 50 72 62Z" fill="#2a1a12"/><path d="M62 90 L56 56 Q78 64 84 80Z" fill="#ffe2c8"/>`;
 return `${ear}${MI(ear)}${body(F,O,'#fff3e6',198,52,38)}
 ${blob('zoh',E(100,114,56,50),F,O,'<ellipse cx="114" cy="154" rx="70" ry="28" fill="#f07418"/>')}
 <path d="M48 118 C60 152 84 162 100 162 C116 162 140 152 152 118 C134 132 114 132 100 122 C86 132 66 132 48 118Z" fill="#fff3e6"/>
 <ellipse cx="100" cy="134" rx="11" ry="7.5" fill="#2a1a12"/><ellipse cx="96" cy="131" rx="3.4" ry="2" fill="#fff" opacity=".6"/>
 <path d="M100 141 v5 M100 146 q-7 6 -13 0 M100 146 q7 6 13 0" fill="none" stroke="#2a1a12" stroke-width="3.5" stroke-linecap="round"/>
 ${sh(70,92,12,5,-30,.45)}${eI(78,108,11,'#ffd23f','#1e1a18')}${eI(122,108,11,'#ffd23f','#1e1a18')}${ck(130,46,'#ff6f7a',.45)}`})()};

A.panda={bg:'#6fbf5c',deco:'<g stroke="#4f9a3e" stroke-width="9" stroke-linecap="round"><path d="M28 200 V60"/><path d="M176 200 V40"/></g><g fill="#5aa84a"><path d="M28 90 q-16 -8 -24 4 q14 4 24 -4z"/><path d="M176 70 q16 -8 24 4 q-14 4 -24 -4z"/></g>',art:(()=>{const O='#3a3a48',F='#ffffff';
 const ear=`<circle cx="52" cy="62" r="20" fill="#2a2a36" stroke="#16161e" stroke-width="5"/>`;
 return `${ear}${MI(ear)}${body('#2a2a36','#16161e','#f4f4f8',198,54,38)}
 ${blob('pah',E(100,112,58,52),F,O,'<ellipse cx="116" cy="152" rx="72" ry="28" fill="#e6e6ee"/>')}
 <ellipse cx="76" cy="110" rx="17" ry="21" transform="rotate(28 76 110)" fill="#2a2a36"/><ellipse cx="124" cy="110" rx="17" ry="21" transform="rotate(-28 124 110)" fill="#2a2a36"/>
 ${e1(78,110,9,'#0e0e14')}${e1(122,110,9,'#0e0e14')}
 <ellipse cx="100" cy="134" rx="11" ry="7.5" fill="#2a2a36"/><ellipse cx="96" cy="131" rx="3.4" ry="2" fill="#fff" opacity=".6"/>
 <path d="M100 141 v5 M100 146 q-7 6 -13 0 M100 146 q7 6 13 0" fill="none" stroke="#2a2a36" stroke-width="3.5" stroke-linecap="round"/>
 ${sh(70,82,13,5,-30,.6)}${ck(134,46,'#ff8fae',.6)}`})()};

A.dragon={bg:'#6b4fc4',deco:'<g fill="#7d63d0"><circle cx="30" cy="150" r="10"/><circle cx="170" cy="50" r="8"/></g><g fill="#ffd23f">'+'<circle cx="40" cy="44" r="2.5"/><circle cx="164" cy="160" r="2.5"/></g>',art:(()=>{const O='#1e6b3a',F='#4fcf6a';
 const horn=`<path d="M74 66 C66 46 70 30 82 20 C82 36 88 48 94 58Z" fill="#ffe8b0" stroke="#b5651d" stroke-width="4" stroke-linejoin="round"/>`;
 const wing=`<path d="M56 170 C30 150 10 150 4 166 C16 168 20 178 16 190 C30 182 42 186 50 198Z" fill="#ff8fc4" stroke="#b5306a" stroke-width="4.5" stroke-linejoin="round"/><path d="M50 176 L16 168 M48 186 L22 184" stroke="#b5306a" stroke-width="3" stroke-linecap="round"/>`;
 return `${wing}${MI(wing)}${horn}${MI(horn)}${body(F,O,'#fff1c0',198,52,38)}
 ${blob('drh',E(100,112,56,50),F,O,'<ellipse cx="116" cy="152" rx="70" ry="26" fill="#3fb85a"/>')}
 <path d="M92 64 l8 -12 l8 12z M76 72 l6 -10 l6 10z M112 72 l6 -10 l6 10z" fill="#ff8fc4" stroke="#b5306a" stroke-width="3" stroke-linejoin="round"/>
 <ellipse cx="100" cy="138" rx="30" ry="20" fill="#bff0a8" stroke="#3fa858" stroke-width="3"/>
 <ellipse cx="90" cy="132" rx="3" ry="2.4" fill="${O}"/><ellipse cx="110" cy="132" rx="3" ry="2.4" fill="${O}"/>
 <path d="M84 146 q16 10 32 0" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M90 147 l3 6 l3 -5z M104 147 l3 5 l3 -6z" fill="#fff" stroke="${O}" stroke-width="1.6"/>
 ${sh(70,88,12,5,-30,.4)}${eI(78,108,12,'#ffd23f','#1c1a14')}${eI(122,108,12,'#ffd23f','#1c1a14')}${ck(128,46,'#ff8fc4',.55)}`})()};

A.fenix={bg:'#7a1530',deco:'<g fill="#9a2040"><circle cx="30" cy="60" r="10"/><circle cx="170" cy="160" r="12"/></g><g fill="#ffd23f">'+'<circle cx="160" cy="40" r="3"/><circle cx="40" cy="160" r="2.5"/></g>',art:(()=>{const O='#a8320a',F='#ff6a1a';
 const crest=`<path d="M92 66 C80 44 82 24 96 10 C96 30 104 40 110 52 C112 34 124 24 138 22 C128 40 128 54 122 68Z" fill="#ffd23f" stroke="#c46a10" stroke-width="4" stroke-linejoin="round"/><path d="M100 58 C96 44 98 32 104 24" fill="none" stroke="#fff3b0" stroke-width="4" stroke-linecap="round"/>`;
 const wing=`<path d="M58 160 C34 140 18 112 22 86 C34 100 42 104 52 104 C44 120 52 140 66 150Z" fill="#ffb020" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/><path d="M50 140 C40 128 34 114 32 102" fill="none" stroke="#ff6a1a" stroke-width="4" stroke-linecap="round"/>`;
 return `${wing}${MI(wing)}${crest}${body(F,O,'#ffe08a',198,50,38)}
 ${blob('feh',E(100,112,50,48),F,O,'<ellipse cx="114" cy="150" rx="64" ry="26" fill="#e84a10"/><path d="M60 140 Q100 170 140 140 L140 170 L60 170Z" fill="#ffb020"/>')}
 <path d="M90 124 Q100 116 110 124 Q104 140 100 142 Q96 140 90 124Z" fill="#ffd23f" stroke="#a8780c" stroke-width="3.5" stroke-linejoin="round"/>
 ${sh(72,88,12,5,-30,.45)}<path d="M66 96 q12 -8 24 0 M134 96 q-12 -8 -24 0" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/>
 ${eI(80,108,10,'#ffd23f','#3a0a0a')}${eI(120,108,10,'#ffd23f','#3a0a0a')}${ck(126,40,'#ffd23f',.55)}`})()};

return {A}})();
return Object.assign({},A2.A,A3.A,A4.A,A5.A)})();
/* Potranca (v75): chica caballo original basada en el caballo real Gold Ship (tordillo gris), melena ondulada.
   Diseño propio: no copia a la Gold Ship de Umamusume. Conserva el «1» de la camiseta (pista del acertijo del sol). */
AV1.potra=(()=>{const sh=(x,y,rx,ry,a,o)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="#fff" opacity="${o||.4}"/>`;
const K={sk:'#ffe6d6',skO:'#c98468',sks:'#f8cdb4',H:'#c3c7d3',HO:'#4f5368',Hs:'#a3a8b8',Hd:'#e9ebf2',B:'#2f5bff',Bd:'#1c3cb8',Y:'#ffd23f',Yd:'#c48a00',top:'#1f3fbf',topO:'#12287a',eye:'#16b8a8',eyeP:'#0b3a38'};
/* manchitas de tordillo en el pelo */
const dap=(L)=>L.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${K.Hd}" opacity=".85"/>`).join('');
const oreja=(x,y,a)=>`<g transform="rotate(${a} ${x} ${y})"><path d="M${x-12} ${y+14} C${x-15} ${y-10} ${x-7} ${y-32} ${x+1} ${y-42} C${x+9} ${y-32} ${x+15} ${y-10} ${x+12} ${y+14}Z" fill="${K.H}" stroke="${K.HO}" stroke-width="4.5" stroke-linejoin="round"/><path d="M${x-6} ${y+10} C${x-8} ${y-8} ${x-3} ${y-24} ${x+1} ${y-31} C${x+5} ${y-24} ${x+9} ${y-8} ${x+6} ${y+10}Z" fill="#8a8fa3"/><path d="M${x-3} ${y+8} C${x-3} ${y-2} ${x-1} ${y-10} ${x} ${y-14} M${x+3} ${y+8} C${x+4} ${y} ${x+3} ${y-6} ${x+2} ${y-10}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>${sh(x-5,y-18,2.5,7,10,.4)}</g>`;
const FP={b:'M50 104 C46 66 72 48 100 48 C130 48 154 66 150 104 C145 95 138 92 132 97 C130 86 121 80 114 87 C110 77 97 76 92 86 C86 78 75 82 72 93 C65 88 55 93 50 104Z'};
function potra(){const v='b';
  const cola=`<path d="M146 204 C154 184 166 172 174 154 C180 140 176 126 184 112 C198 128 202 150 194 172 C188 188 176 200 168 206Z" fill="${K.H}" stroke="${K.HO}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M160 194 C170 180 180 166 184 148 C186 138 186 130 188 124" fill="none" stroke="${K.Hd}" stroke-width="3.5" stroke-linecap="round"/><path d="M172 198 C182 186 190 172 192 156" fill="none" stroke="${K.Hs}" stroke-width="3" stroke-linecap="round"/>`;
  /* A: pelo esponjado y despeinado a la barbilla · B: melena ondulada a los hombros */
  const atras=`<path d="M44 108 C38 62 64 38 100 38 C136 38 162 62 156 108 C164 122 158 134 164 146 C156 156 150 160 142 156 C146 148 140 140 138 132 L62 132 C60 140 54 148 58 156 C50 160 44 156 36 146 C42 134 36 122 44 108Z" fill="${K.H}" stroke="${K.HO}" stroke-width="4.5" stroke-linejoin="round"/>${dap([[60,70,4],[146,92,3.5],[46,138,3],[156,140,3]])}`;
  const cuerpo=`<rect x="90" y="140" width="20" height="22" rx="6" fill="${K.sks}" stroke="${K.skO}" stroke-width="4"/>
    <path d="M28 204 C30 178 48 162 76 158 C84 166 116 166 124 158 C152 162 170 178 172 204Z" fill="${K.top}" stroke="${K.topO}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M76 158 C84 168 116 168 124 158" fill="none" stroke="${K.Y}" stroke-width="6" stroke-linecap="round"/>
    <path d="M40 176 C46 170 54 166 62 164" fill="none" stroke="${K.Y}" stroke-width="5" stroke-linecap="round"/><path d="M160 176 C154 170 146 166 138 164" fill="none" stroke="${K.Y}" stroke-width="5" stroke-linecap="round"/>
    <rect x="80" y="172" width="40" height="30" rx="6" fill="#fffaf0" stroke="#d6c39a" stroke-width="3"/><text x="100" y="197" font-family="Lilita One,Arial Black,Arial,sans-serif" font-size="25" text-anchor="middle" fill="${K.top}">1</text>`;
  /* expresión normal (no tan kawaii): ojos almendrados medianos, cejas rectas, boca cerrada con media sonrisa */
  const ojo=(x,d)=>{const o=x+12*d,n=x-11*d,id=`fg-pto${v}${d>0?'d':'i'}`,f=`M${n} 114 Q${x+.5*d} 99 ${o} 111.5 Q${x} 125 ${n} 114Z`;
    return `<defs><clipPath id="${id}"><path d="${f}"/></clipPath></defs><path d="${f}" fill="#fff"/><g clip-path="url(#${id})"><circle cx="${x}" cy="113.5" r="8.4" fill="${K.eye}" stroke="#0d6f66" stroke-width="1.6"/><circle cx="${x}" cy="113.8" r="4.4" fill="${K.eyeP}"/><circle cx="${x-1.6}" cy="111.6" r="1.7" fill="#fff"/><circle cx="${x+2.4}" cy="116.2" r=".8" fill="#fff" opacity=".8"/></g>
    <path d="M${n} 114 Q${x+.5*d} 99 ${o} 111.5" fill="none" stroke="${K.HO}" stroke-width="3.4" stroke-linecap="round"/><path d="M${o-1*d} 110.5 l${4*d} -3" stroke="${K.HO}" stroke-width="2.2" stroke-linecap="round"/><path d="M${n+3*d} 117.5 Q${x} 123.5 ${o-3*d} 113.5" fill="none" stroke="${K.skO}" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>
    <path d="M${x-9*d} 95.5 Q${x+1*d} 91 ${x+11*d} 93" fill="none" stroke="${K.HO}" stroke-width="3" stroke-linecap="round"/>`};
  const cara=`<defs><clipPath id="fg-ptcara${v}"><ellipse cx="100" cy="106" rx="47" ry="43"/></clipPath></defs><ellipse cx="100" cy="106" rx="47" ry="43" fill="${K.sk}"/>
    <g clip-path="url(#fg-ptcara${v})"><path d="${FP[v]}" transform="translate(0 6)" fill="${K.sks}"/></g><ellipse cx="100" cy="106" rx="47" ry="43" fill="none" stroke="${K.skO}" stroke-width="4.5"/>
    ${ojo(81,-1)}${ojo(119,1)}
    <ellipse cx="68" cy="131" rx="7" ry="3.5" fill="#ff8fa6" opacity=".28"/><ellipse cx="132" cy="131" rx="7" ry="3.5" fill="#ff8fa6" opacity=".28"/>
    <path d="M98.5 125 Q100 126.5 101.5 125" fill="none" stroke="${K.skO}" stroke-width="2" stroke-linecap="round"/>
    <path d="M94.5 133 Q101 135.5 107 130" fill="none" stroke="#8a4a4a" stroke-width="2.6" stroke-linecap="round"/>`;
  const fleco=`<path d="M50 104 C46 66 72 48 100 48 C130 48 154 66 150 104 C145 95 138 92 132 97 C130 86 121 80 114 87 C110 77 97 76 92 86 C86 78 75 82 72 93 C65 88 55 93 50 104Z" fill="${K.H}" stroke="${K.HO}" stroke-width="4.5" stroke-linejoin="round"/>
       <path d="M52 98 C42 116 46 136 40 150 C52 146 58 132 60 100Z" fill="${K.H}" stroke="${K.HO}" stroke-width="4" stroke-linejoin="round"/><path d="M148 98 C158 116 154 136 160 150 C148 146 142 132 140 100Z" fill="${K.H}" stroke="${K.HO}" stroke-width="4" stroke-linejoin="round"/>
       ${dap([[84,62,3.5],[120,60,3],[132,74,2.5],[70,80,2.5]])}${sh(76,60,13,5,-24,.45)}`;
  return `<g transform="translate(12 14) scale(.88)">${cola}${atras}${oreja(64,48,-20)}${oreja(136,48,20)}${cuerpo}${cara}${fleco}</g>`}
const BG='#ff5fa2',DECO=`<path d="M0 150 L200 128 L200 200 L0 200Z" fill="#ef4790"/><path d="M0 164 L200 142" stroke="#ffffff66" stroke-width="3"/><path d="M0 184 L200 162" stroke="#ffffff66" stroke-width="3"/>
  <g fill="#fff" opacity=".9"><circle cx="168" cy="30" r="2.4"/><circle cx="182" cy="66" r="1.8"/><circle cx="18" cy="90" r="1.8"/><circle cx="34" cy="34" r="2.2"/></g>
  <g stroke="#ffffffaa" stroke-width="3.5" stroke-linecap="round"><line x1="8" y1="104" x2="26" y2="104"/><line x1="4" y1="118" x2="18" y2="118"/></g>`;
return {bg:BG,deco:DECO,art:potra()}})();
/* Kaiju «Lava» (premio del 1er lugar de la temporada de noviembre 2026): vector calcado de la imagen de Gemini en el
   estilo de los animalitos (contorno 5, 3 tonos por color; fuente/kaiju/icon.py lo arma). Cabeza y hombros sobre un
   fondo de volcán; respira, le sale vapor de la nariz, le laten los ojos, la boca y los cristales y, cada 6 s, ruge
   (echa la cabeza para atrás, la boca se enciende y cae un rayo). En modo ligero se queda quieto. */
AV1.lava={bg:'#b23a2e',
  deco:'<defs><radialGradient id="fg-kail" cy="1" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff7a2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient></defs><rect width="200" height="200" fill="url(#fg-kail)"/><g fill="#8a2634"><ellipse cx="26" cy="34" rx="58" ry="22"/><ellipse cx="170" cy="22" rx="66" ry="24"/><ellipse cx="96" cy="8" rx="50" ry="16"/></g><g fill="#ffd27a"><circle cx="26" cy="120" r="3"/><circle cx="178" cy="132" r="2.5"/><circle cx="16" cy="78" r="2"/><circle cx="186" cy="90" r="2"/></g>',
  art:'<defs><radialGradient id="fg-kaie"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffb020"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient><radialGradient id="fg-kaim"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".4" stop-color="#ff8a1a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient><radialGradient id="fg-kais"><stop offset="0" stop-color="#e8e2f0" stop-opacity=".8"/><stop offset="1" stop-color="#c8c0d4" stop-opacity="0"/></radialGradient></defs><g opacity="0"><animate attributeName="opacity" values="0;0;1;.2;1;0;0" keyTimes="0;.71;.72;.735;.75;.8;1" dur="6s" repeatCount="indefinite"/><rect width="200" height="200" fill="#b9c8ff" opacity=".35"/><path d="M176 0 L168 22 L178 26 L160 58 L170 62 L150 96" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="3.4s" repeatCount="indefinite"/><path id="fg-kc" d="M11,109C9,97 12,79 16,68C27,71 31,87 36,96C42,94 46,103 47,108C48,108 49,108 50,107C51,109 52,112 51,114C49,117 46,117 44,118C43,118 40,124 39,125C30,134 21,142 9,146C2,130 -4,112 -1,94C3,98 6,100 8,105C9,106 9,108 11,109Z M134,148C133,151 132,171 125,166C121,163 122,140 125,137C134,131 141,150 134,148Z" fill="#ff8a1f"/><clipPath id="fg-kcc"><use href="#fg-kc"/></clipPath><g clip-path="url(#fg-kcc)"><path d="M-1,103C3,104 8,120 15,111C18,107 14,82 19,77C26,83 26,92 31,99C34,102 38,100 40,104C41,106 43,111 43,113C43,113 43,113 43,114C43,114 41,115 40,115C36,119 32,123 28,127C24,131 16,141 9,141C1,141 -2,109 -1,103Z" fill="#ffbf4d" stroke="#ffbf4d" stroke-width="5" stroke-opacity=".4" stroke-linejoin="round"/><path d="M4,117C28,122 16,104 21,92C24,93 26,99 28,102C30,105 35,105 37,108C39,115 14,135 7,136C7,136 5,137 5,136C3,135 5,121 4,117Z" fill="#fff2c4" stroke="#fff2c4" stroke-width="5" stroke-opacity=".4" stroke-linejoin="round"><animate attributeName="opacity" values="1;.55;1" dur="2.4s" repeatCount="indefinite"/></path></g><use href="#fg-kc" fill="none" stroke="#9a3f0c" stroke-width="5" stroke-linejoin="round"/><path id="fg-kt" d="M81.3,102.6C74.7,100.7 67.4,110.5 60.5,114.6C53.5,118.6 46.6,122.7 39.7,127C32.7,131.4 25.5,135.9 18.9,140.6C12.3,145.2 5.9,150.1 0.2,155.1C-5.6,160.1 -10.8,165.2 -15.4,170.7C-20.1,176.3 -24.4,182.2 -27.9,188.4C-31.5,194.6 -34.2,201.1 -36.8,208.2C-39.4,215.3 -41.9,223.1 -43.5,231C-45.2,239 -46.3,247.5 -46.6,256C-47,264.5 -46.8,274 -45.6,282C-44.4,290 -43,295.9 -39.4,303.8C-35.7,311.8 -29.8,321.3 -23.8,329.8C-17.7,338.3 -10.3,346.7 -3,354.8C4.4,362.9 12.2,371.6 20.4,378.2C28.7,384.8 38,392.5 46.4,394.3C54.8,396.1 64.6,392.9 70.9,389.1C77.2,385.3 80.8,377.7 84.4,371.4C88,365.2 89.9,358.1 92.7,351.7C95.5,345.3 98.1,338.8 101,333C104,327.2 107.8,321.9 110.4,316.8C113,311.8 115.1,307.7 116.6,302.8C118.2,297.9 118.7,292.7 119.8,287.2C120.8,281.7 121.7,275.8 122.9,269.5C124.1,263.3 125.2,255.7 127,249.8C128.9,243.9 131,239.4 133.8,234.2C136.6,229 141,224.1 143.7,218.6C146.4,213 148.9,207.5 149.9,200.9C151,194.3 150.8,185.8 149.9,179C149.1,172.3 147,165.8 144.7,160.3C142.5,154.9 139.3,150.4 136.4,146.3C133.5,142.2 130.8,138.6 127,135.9C123.3,133.2 118.5,131.8 114,130.2C109.5,128.5 105.5,130.6 100,126C94.5,121.4 87.9,104.5 81.3,102.6Z" fill="#463872">'+
    '</path><clipPath id="fg-ktc"><use href="#fg-kt"/></clipPath><g clip-path="url(#fg-ktc)"><path d="M131,141C140,145 156,180 151,189C150,191 145,193 142,193C140,194 136,197 134,196C139,182 139,169 135,154C134,150 131,145 131,141Z" fill="#33285d" stroke="#33285d" stroke-width="3.5" stroke-opacity=".4" stroke-linejoin="round"/><path d="M81,123C85,125 88,129 92,133C102,141 116,147 129,146C133,146 136,145 138,149C140,151 142,153 138,154C120,160 98,146 86,134C83,131 79,127 81,123Z" fill="#221943" stroke="#221943" stroke-width="3.5" stroke-opacity=".4" stroke-linejoin="round"/></g><use href="#fg-kt" fill="none" stroke="#160e2e" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#fg-ktc)"><path d="M104.2,144.7C103.3,149.4 100.5,163.6 99,172.8C97.4,182 95.5,195.3 94.8,199.8" fill="none" stroke="#160e2e" stroke-width="2.4" stroke-linecap="round"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M34.5,171.8C39.5,174 54.8,180.1 64.6,185.3C74.4,190.5 88.5,200 93.2,203M93.2,203C96.7,201 106.7,194.8 114,191C121.4,187.2 133.5,181.9 137.4,180.1" stroke="#ff6a10" stroke-width="11" stroke-opacity=".18"/><path d="M34.5,171.8C39.5,174 54.8,180.1 64.6,185.3C74.4,190.5 88.5,200 93.2,203M93.2,203C96.7,201 106.7,194.8 114,191C121.4,187.2 133.5,181.9 137.4,180.1" stroke="#ff6a10" stroke-width="7" stroke-opacity=".28"/><path d="M34.5,171.8C39.5,174 54.8,180.1 64.6,185.3C74.4,190.5 88.5,200 93.2,203M93.2,203C96.7,201 106.7,194.8 114,191C121.4,187.2 133.5,181.9 137.4,180.1" stroke="#ff7a1a" stroke-width="4.2"/><path d="M34.5,171.8C39.5,174 54.8,180.1 64.6,185.3C74.4,190.5 88.5,200 93.2,203M93.2,203C96.7,201 106.7,194.8 114,191C121.4,187.2 133.5,181.9 137.4,180.1" stroke="#ffd34a" stroke-width="1.6"/></g></g><path id="fg-kkb" d="M5,152Q-4,133 -20,117Q-13,138 -9,159ZM136,187Q141,167 153,154Q133,162 125,178ZM140,197Q147,191 153,184Q144,186 136,190Z" fill="#2c2244"></path><clipPath id="fg-kkbc"><use href="#fg-kkb"/></clipPath><g clip-path="url(#fg-kkbc)"><path d="M-2,156Q-10,136 -20,117Q0,131 9,150ZM130,182Q136,164 153,154Q144,170 140,189ZM138,193Q145,188 153,184Q148,193 141,199Z" fill="#1e1733"/></g><path d="M5,152Q-4,133 -20,117Q-13,138 -9,159M136,187Q141,167 153,154Q133,162 125,178M140,197Q147,191 153,184Q144,186 136,190" fill="none" stroke="#100a20" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><g><animateTransform attributeName="transform" type="rotate" values="0 101 143;0 101 143;-7 101 143;-6 101 143;0 101 143" keyTimes="0;.7;.74;.9;1" dur="6s" repeatCount="indefinite"/>'+
    '<path id="fg-kkc" d="M80,89Q65,85 47,86Q62,93 76,102ZM76,109Q70,119 63,129Q74,123 82,115ZM105,131Q102,142 103,153Q106,143 111,133ZM119,136Q120,147 122,158Q123,147 124,136ZM131,137Q135,147 139,157Q139,146 136,135ZM143,132Q150,140 156,148Q153,138 147,129Z" fill="#2c2244"></path><clipPath id="fg-kkcc"><use href="#fg-kkc"/></clipPath><g clip-path="url(#fg-kkcc)"><path d="M78,95Q63,89 47,86Q60,98 75,105ZM79,112Q72,121 63,129Q76,126 84,117ZM108,132Q104,142 103,153Q108,143 113,133ZM122,136Q122,147 122,158Q126,147 126,136ZM133,136Q137,146 139,157Q141,145 138,135ZM145,131Q151,139 156,148Q155,137 149,128Z" fill="#1e1733"/></g><path d="M80,89Q65,85 47,86Q62,93 76,102M76,109Q70,119 63,129Q74,123 82,115M105,131Q102,142 103,153Q106,143 111,133M119,136Q120,147 122,158Q123,147 124,136M131,137Q135,147 139,157Q139,146 136,135M143,132Q150,140 156,148Q153,138 147,129" fill="none" stroke="#100a20" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><path id="fg-kh" d="M74,75C68.8,75.9 61.8,67.9 56.8,63.6C51.9,59.3 47.2,54.1 44.4,49C41.5,44 39.9,38.3 39.7,33.4C39.5,28.6 41.6,24.1 43.3,19.9C45.1,15.8 49,8.1 50.1,8.5C51.1,8.8 49,17.3 49.6,22C50.1,26.7 51,32.1 53.2,36.6C55.4,41 58.7,45.5 62.6,48.5C66.4,51.6 71.8,53.1 76.1,54.8C80.3,56.4 88.4,55 88,58.4C87.7,61.8 79.2,74.2 74,75ZM83.9,61.5C80.8,59.9 80.8,52.9 80.2,49C79.6,45.2 79.7,41.8 80.2,38.6C80.8,35.5 82.1,30 83.4,30.3C84.7,30.7 86.4,37.3 88,40.7C89.7,44.2 91.4,48.1 93.2,51.1C95.1,54.2 100.5,57.2 99,58.9C97.4,60.7 87,63.2 83.9,61.5ZM125.5,63.1C123.4,61.1 127.9,55.1 129.1,52.2C130.3,49.2 131.6,47.3 132.8,45.4C133.9,43.5 135,40 135.9,40.7C136.7,41.4 137.4,46.7 138,49.6C138.6,52.4 138.9,55.5 139.5,57.9C140.1,60.3 143.9,63.3 141.6,64.1C139.3,65 127.6,65.1 125.5,63.1ZM147.3,69.8C149.1,67.1 158.2,70.2 163.4,68.8C168.7,67.4 174.5,64.4 179,61.5C183.5,58.7 187.4,54.9 190.5,51.6C193.6,48.3 197.3,41 197.8,41.8C198.2,42.5 195.9,51.7 193.1,56.3C190.2,60.9 185,65.6 180.6,69.3C176.2,73 171.2,76 166.6,78.7C161.9,81.4 155.7,86.9 152.5,85.4C149.3,84 145.5,72.6 147.3,69.8Z" fill="#2c2244"></path><clipPath id="fg-khc"><use href="#fg-kh"/></clipPath><g clip-path="url(#fg-khc)"><path d="M190,53C191,54 193,56 193,57C192,63 161,85 155,86C153,86 150,85 150,82C161,81 184,62 190,53Z M49,55C55,58 64,72 72,71C73,71 76,69 77,68C80,65 82,63 82,58C85,58 85,59 86,56C91,59 97,53 99,58C95,63 89,60 86,62C86,62 86,64 85,65C84,68 78,74 75,75C69,77 50,60 49,55Z M143,63C141,66 134,65 131,65C129,65 126,65 125,62C125,62 125,61 125,60C128,60 134,61 137,61C138,61 140,60 141,60C141,60 143,63 143,63Z" fill="#1e1733" stroke="#1e1733" stroke-width="3.5" stroke-opacity=".4" stroke-linejoin="round"/>'+
    '<path d="M44,49C37,39 39,28 44,17C45,16 46,13 47,13C49,13 48,18 48,20C46,25 43,30 43,36C42,40 45,46 44,49Z M64,50C69,51 75,55 81,55C79,48 78,37 83,30C84,31 85,31 85,32C85,36 83,39 83,42C82,47 83,51 83,56C84,56 85,56 85,56C85,63 65,54 64,50Z M125,61C126,58 128,54 129,51C130,49 132,47 133,45C136,39 137,43 136,47C136,49 130,60 129,61C128,62 126,61 125,61Z M190,52C189,61 175,70 167,72C162,72 157,71 153,72C152,72 150,73 150,73C149,74 150,80 150,82C150,82 150,82 149,82C148,80 146,73 147,70C148,67 164,69 168,67C175,65 181,60 186,56C187,54 189,52 190,52Z" fill="#4a3c6e" stroke="#4a3c6e" stroke-width="2.5" stroke-opacity=".4" stroke-linejoin="round"/></g><use href="#fg-kh" fill="none" stroke="#100a20" stroke-width="4.5" stroke-linejoin="round"/><path id="fg-kj" d="M81.3,105.2C85,104.5 94.3,110.9 101,113.5C107.8,116.1 115.3,118.9 121.8,120.8C128.4,122.7 136.4,124.1 140.6,125C144.7,125.8 145.4,125.7 146.8,126C148.2,126.3 148.5,126.9 148.9,127C149.2,127.2 148.6,125.8 148.9,127C149.1,128.3 150.8,131.9 150.4,134.3C150.1,136.7 147.4,140.4 146.8,141.6C146.2,142.8 148.9,140.8 146.8,141.6C144.7,142.4 139.3,145.7 134.3,146.3C129.3,146.9 122.2,146.5 116.6,145.2C111.1,144 105.8,141.7 101,139C96.3,136.3 91.8,132.7 88,129.1C84.3,125.6 79.8,121.7 78.7,117.7C77.6,113.7 77.6,105.9 81.3,105.2Z" fill="#463872"></path><clipPath id="fg-kjc"><use href="#fg-kj"/></clipPath><g clip-path="url(#fg-kjc)"><path d="M80,120C87,124 91,130 98,134C112,141 143,148 148,127C150,128 150,128 150,130C156,151 119,147 109,143C100,140 92,134 86,128C84,126 80,122 80,120Z" fill="#33285d" stroke="#33285d" stroke-width="3.5" stroke-opacity=".4" stroke-linejoin="round"/><path d="M149,136C148,142 146,143 141,145C124,152 104,143 90,132C86,129 81,124 80,119C86,122 90,128 96,132C110,142 135,150 149,136Z" fill="#221943" stroke="#221943" stroke-width="3.5" stroke-opacity=".4" stroke-linejoin="round"/><path d="M93.8,130.2C96,131.4 102.6,135.5 107.3,137.4C112,139.3 119.4,140.9 121.8,141.6" fill="none" stroke="#160e2e" stroke-width="2.4" stroke-linecap="round"/></g><use href="#fg-kj" fill="none" stroke="#160e2e" stroke-width="5" stroke-linejoin="round"/><path id="fg-kd" d="M67.2,80.8C69.2,77.4 72.9,71.1 77.6,67.8C82.4,64.4 89.3,62 95.8,60.5C102.3,58.9 110.1,58.2 116.6,58.4C123.1,58.6 129.8,59.6 134.8,61.5C139.9,63.4 143.9,67.8 146.8,69.8C149.7,71.9 151.1,73.3 152,74C152.9,74.7 151.1,72.6 152,74C152.9,75.4 155.3,79.7 157.2,82.3C159.1,84.9 161.9,87.3 163.4,89.6C165,91.9 166,94.8 166.6,95.8C167.1,96.9 166.9,94.8 166.6,95.8C166.2,96.9 164.8,101 164.5,102.1C164.1,103.1 165.9,101.6 164.5,102.1C163.1,102.6 159.8,104.5 156.2,105.2C152.5,105.9 148.4,105.9 142.6,106.2C136.9,106.6 128.8,107 121.8,107.3C114.9,107.5 106.7,108 101,107.8C95.4,107.6 92.2,107 88,106.2C83.9,105.5 79.3,104.9 76.1,103.1C72.9,101.4 70.5,98.4 68.8,95.8C67.1,93.3 65.9,90.6 65.7,88C65.4,85.5 65.2,84.1 67.2,80.8Z" fill="#463872">'+
    '</path><clipPath id="fg-kdc"><use href="#fg-kd"/></clipPath><g clip-path="url(#fg-kdc)"><path d="M69,95C76,97 84,98 92,99C102,100 153,99 158,94C160,92 159,89 161,88C163,89 167,93 167,95C166,97 166,101 164,103C160,108 69,115 69,95Z" fill="#33285d" stroke="#33285d" stroke-width="3.5" stroke-opacity=".4" stroke-linejoin="round"/><path d="M87.5,106.8C86.4,105.3 82.3,101 80.8,97.9C79.2,94.9 78.6,90.1 78.2,88.6" fill="none" stroke="#160e2e" stroke-width="2.4" stroke-linecap="round"/></g><use href="#fg-kd" fill="none" stroke="#160e2e" stroke-width="5" stroke-linejoin="round"/><g transform="translate(-211 -4) scale(0.52)"><defs><radialGradient id="fg-kye" cx=".45" cy=".5" r=".62"><stop offset="0" stop-color="#fff4b0"/><stop offset=".45" stop-color="#ffb21f"/><stop offset="1" stop-color="#ff5e00"/></radialGradient><radialGradient id="fg-km" gradientUnits="userSpaceOnUse" cx="636" cy="238" r="60"><stop offset="0" stop-color="#fff2a6"/><stop offset=".28" stop-color="#ffb22e"/><stop offset=".62" stop-color="#ff5a14"/><stop offset="1" stop-color="#8a1a14"/></radialGradient><radialGradient id="fg-kyh"><stop offset="0" stop-color="#ff9a1a" stop-opacity=".85"/><stop offset=".5" stop-color="#ff7010" stop-opacity=".35"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient></defs><ellipse cx="640" cy="236" rx="62" ry="34" transform="rotate(14 640 236)" fill="url(#fg-kyh)" opacity=".55"/><path d="M576,222 Q600,213 628,212 Q660,207 689,204 Q693,214 690,224 Q688,244 678,259 Q640,250 608,236 Q588,229 576,222Z" fill="url(#fg-km)" stroke="#160e2e" stroke-width="4.5" stroke-linejoin="round"/><g fill="#efe4ef" stroke="#4a3964" stroke-width="2.2" stroke-linejoin="round"><path d="M592,218 L597,229 L603,216Z"/><path d="M608,214 L614,227 L620,213Z"/><path d="M626,212 L634,236 L642,210Z"/><path d="M648,209 L653,222 L659,208Z"/><path d="M664,207 L669,221 L675,206Z"/><path d="M678,205 L685,228 L690,205Z"/><path d="M618,241 L624,229 L630,245Z"/><path d="M638,248 L646,226 L653,252Z"/><path d="M660,254 L666,240 L672,256Z"/></g><ellipse cx="614" cy="177" rx="21" ry="11" transform="rotate(28 614 177)" fill="#221943"/><ellipse cx="668" cy="188" rx="16" ry="8" transform="rotate(-16 668 188)" fill="#221943"/><ellipse cx="615" cy="175" rx="24" ry="15" transform="rotate(30 615 175)" fill="url(#fg-kyh)"/><ellipse cx="667" cy="188" rx="20" ry="13" transform="rotate(-12 667 188)" fill="url(#fg-kyh)"/><path d="M584,150 L644,170 L641,184 L592,166Z" fill="#160e2e" stroke="#160e2e" stroke-width="2" stroke-linejoin="round"/>'+
    '<path d="M646,181 L692,165 L694,177 L655,194Z" fill="#160e2e" stroke="#160e2e" stroke-width="2" stroke-linejoin="round"/><g fill="none" stroke="#160e2e" stroke-width="2.6" stroke-linecap="round"><path d="M628,150 Q638,156 644,164"/><path d="M652,166 Q657,160 664,158"/></g><path d="M601,168 Q614,166 628,180 Q612,183 601,168Z" fill="url(#fg-kye)" stroke="#7a2a08" stroke-width="2.5" stroke-linejoin="round"/><path d="M655,190 Q667,184 679,183 Q673,194 655,190Z" fill="url(#fg-kye)" stroke="#7a2a08" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="616" cy="175" rx="1.6" ry="4" fill="#3a0d1a"/><ellipse cx="669" cy="188" rx="1.3" ry="3.2" fill="#3a0d1a"/><circle cx="610" cy="171" r="1.7" fill="#fff"/><circle cx="663" cy="187" r="1.4" fill="#fff"/><ellipse cx="645" cy="195" rx="3.5" ry="2" transform="rotate(20 645 195)" fill="#160e2e"/><ellipse cx="672" cy="199" rx="3" ry="1.8" transform="rotate(20 672 199)" fill="#160e2e"/><g fill="#fff" opacity=".32"><ellipse cx="604" cy="138" rx="22" ry="7" transform="rotate(-14 604 138)"/><ellipse cx="690" cy="182" rx="8" ry="3.5" transform="rotate(30 690 182)"/><ellipse cx="660" cy="270" rx="12" ry="3.5" transform="rotate(10 660 270)"/></g><g fill="#fff" opacity=".22"><ellipse cx="485" cy="40" rx="5" ry="26" transform="rotate(-20 485 40)"/><ellipse cx="748" cy="118" rx="20" ry="4" transform="rotate(-38 748 118)"/><ellipse cx="567" cy="82" rx="3" ry="12" transform="rotate(30 567 82)"/></g></g><g style="mix-blend-mode:screen"><circle cx="108" cy="87" r="8" fill="url(#fg-kaie)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"/></circle><circle cx="136" cy="94" r="6.5" fill="url(#fg-kaie)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"/></circle><ellipse cx="121" cy="118" rx="26" ry="8" transform="rotate(14 121 118)" fill="url(#fg-kaim)" opacity=".35"><animate attributeName="opacity" values=".3;.5;.3;.3;1;.9;.3" keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"/></ellipse></g></g><g fill="none" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.72;.76;.88;1" dur="6s" repeatCount="indefinite"/><path d="M157 102 q9 12 0 24"/><path d="M167 94 q15 20 0 40"/><path d="M177 86 q21 28 0 56"/></g></g><circle cx="131" cy="98" r="3" fill="url(#fg-kais)" opacity="0">'+
    '<animate attributeName="cy" values="98;58" dur="2.4s" begin="0s" repeatCount="indefinite"/><animate attributeName="cx" values="131;151" dur="2.4s" begin="0s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="0s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="0s" repeatCount="indefinite"/></circle><circle cx="131" cy="98" r="3" fill="url(#fg-kais)" opacity="0"><animate attributeName="cy" values="98;58" dur="2.4s" begin="0.8s" repeatCount="indefinite"/><animate attributeName="cx" values="131;151" dur="2.4s" begin="0.8s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="0.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="0.8s" repeatCount="indefinite"/></circle><circle cx="131" cy="98" r="3" fill="url(#fg-kais)" opacity="0"><animate attributeName="cy" values="98;58" dur="2.4s" begin="1.6s" repeatCount="indefinite"/><animate attributeName="cx" values="131;151" dur="2.4s" begin="1.6s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="1.6s" repeatCount="indefinite"/></circle>'};
const AVS3=[
  {id:'ajolote',n:'Ajolote'},
  {id:'jaguar',n:'Jaguar'},
  {id:'quetzal',n:'Quetzal'},
  {id:'mono',n:'Mono araña'},
  {id:'xolo',n:'Xolo'},
  {id:'flamenco',n:'Flamenco'},
  {id:'tucan',n:'Tucán'},
  {id:'colibri',n:'Colibrí'},
  {id:'tortuga',n:'Tortuga marina'},
  {id:'guacamaya',n:'Guacamaya'},
  {id:'armadillo',n:'Armadillo'},
  {id:'monarca',n:'Mariposa monarca'},
  {id:'iguana',n:'Iguana'},
  {id:'coyote',n:'Coyote'},
  {id:'tlacuache',n:'Tlacuache'},
  {id:'venado',n:'Venado'},
  {id:'ptero',n:'Pterodáctilo'},
  {id:'potra',n:'Potranca',secret:1},
  {id:'cacomixtle',n:'Cacomixtle',secret:1,snd:'tlacuache'},
  {id:'chispita',n:'Chispita',lg:'travieso'}].map(a=>Object.assign(a,AV1[a.id]));
/* animalitos de la tiendita (solo salen en tu lista si los compraste) */
const AVSHOP=[
  {id:'pinguino',n:'Pingüino',shop:1,snd:'tucan'},
  {id:'zorro',n:'Zorro',shop:1,snd:'coyote'},
  {id:'panda',n:'Panda',shop:1,snd:'armadillo'},
  {id:'dragon',n:'Dragón',shop:1,snd:'kaiju'},
  {id:'fenix',n:'Fénix',shop:1,snd:'guacamaya'},
  {id:'lava',n:'Kaiju Lava',shop:1,tp:1,snd:'kaiju'}].map(a=>Object.assign(a,AV1[a.id]));

AVSHOP.forEach(a=>AVS3.push(a));
/* animalitos que se cambiaron por otro: quien traía el de antes recibe el nuevo (el kaiju secreto ahora es el cacomixtle) */
const AVALIAS={kaiju:'cacomixtle'};
const avFix=id=>{if(typeof id!=='string')return id;const p=id.split('~');return AVALIAS[p[0]]?[AVALIAS[p[0]]].concat(p.slice(1)).join('~'):id};
const AVM=(()=>{const o={};AVS3.forEach(a=>o[a.id]=a);
  /* "ajolote~sk_oro~ac_corona~fo_mar" (animalito con cosas de la tienda) cuenta como su animalito base */
  return new Proxy(o,{get:(t,k)=>{if(typeof k!=='string'||k in t)return t[k];if(k.length>=64)return undefined;const b=k.split('~')[0];return t[AVALIAS[b]||b]}})})();
/* íconos secretos: aparecen al tocar 5 veces el título de la hoja de animalitos */
function avSecretOn(){try{return localStorage.getItem('av-secret')==='1'}catch(e){return false}}
function avList(cur){const on=avSecretOn();return AVS3.filter(a=>(a.lg?typeof avLgOk==='function'&&avLgOk(a.lg):a.shop?typeof avOwn==='function'&&avOwn(a.id):!a.secret||on)||(cur||[]).includes(a.id))}
function avSecretTap(el,onOpen){const now=performance.now();el._tp=(el._tp||[]).filter(t=>now-t<2500);el._tp.push(now);if(el._tp.length<5||avSecretOn())return false;
  el._tp=[];try{localStorage.setItem('av-secret','1')}catch(e){}if(onOpen)onOpen();return true}
/* los animalitos con vida (míticos) se quedan quietos en el modo ligero de las teles */
const avLite=()=>{try{return document.documentElement.classList.contains('lite')}catch(e){return false}};
const avArt=a=>{try{if(a.art.includes('<animate')&&avLite())return a.art.replace(/<animate[^>]*\/>/g,'')}catch(e){}return a.art};
/* la placa redonda: color (o fondo de la tienda), adornos, el animalito recortado al círculo, borde blanco y accesorio */
function avBox(a,cls,bg,F,art,op,acc){return `<svg class="${cls||'l3-svg'}" viewBox="0 0 120 120" role="img" aria-label="${a.n}">${F?'<defs>'+F[0]+'</defs>':''}<circle cx="60" cy="60" r="58" fill="${bg}"/>${F?F[2]:''}`+
  `<g transform="scale(.6)"><defs><clipPath id="fg-avc"><circle cx="100" cy="100" r="96"/></clipPath></defs><g clip-path="url(#fg-avc)">${F?'':(a.deco||'')}<g${op||''}>${art}</g></g></g>`+
  `<circle cx="60" cy="60" r="58" fill="none" stroke="#fff" stroke-width="3.5"/>${acc||''}</svg>`}
let AVN0=0;
/* el dibujo en su placa redonda de color */
function avSVG(id,cls){if(typeof avComp==='function')try{return avComp(typeof id==='string'&&AVM[id]?id:AVS3[0].id,cls)}catch(e){}
  const a=AVM[typeof id==='string'?id.split('~')[0]:'']||AVS3[0];return avBox(a,cls,a.bg,null,avArt(a)).replace(/fg-([a-z]+)/g,'fg-$1-a'+(++AVN0))}

/* ===================== FOTO FINISH: CARRERA DE CABALLITOS =====================
   Cada jinete es la barra de tiempo: el que tocó más rápido llega primero a la meta.
   L: lista ordenada del más rápido al más lento [{name,team,rt}], av: animalito de cada equipo, col: color de cada equipo */
/* ===================== CARRERA DE CABALLOS (rediseño «Rosa mexicano») =====================
   Caballo de caricatura de lado que galopa (4 cuadros de patas y uno parado). La mantilla lleva el color del equipo
   (currentColor) y el número del carril. La brida es una correa dorada arriba de la nariz (lejos de la boca). */
const COATS=[['#b8622e','#4a2210'],['#7a4426','#2a1208'],['#e8e0d4','#9a8a78'],['#4a3426','#1a0f08'],['#e3b15c','#9a6a20'],['#c87a3e','#5a2a14']];
const HSKIN={fuego:['#c2410c','#ffb020'],uni:['#fbf8ff','url(#hrRain)'],fant:['rgba(210,230,255,.55)','rgba(170,200,255,.75)'],
  /* de la tiendita */rosa:['#ffb3d1','#ff4f9a'],cebra:['url(#hrZeb)','#1d1d1d'],noche:['#1b1f4a','#7ab8ff'],dorado:['#f2c230','#fff3a8'],choco:['#7a4a26','#2b1a12'],hielo:['#d6f0ff','#5bb6ff'],neon:['#7cff5a','#ff2bd6'],galaxia:['#6a3cff','#c9f7ff'],
  /* del creador */creador:['#f7cf3c','url(#hrRain)'],
  /* del logro «Daitaku Helios»: café oscuro con crin café y azul rey */helios:['#7a4426','url(#hrHel)'],
  /* del logro «Jinete»: blanco con manchas cafés (HPIN) y crin café */pinto:['#f6f0e4','#5a3418'],
  /* del logro «Bicampeón»: dorado con crin morada, corona con piedras y destellos */corona:['#f5c518','#7b2cbf']};
/* oscurece un color #rrggbb (contornos y patas de atrás); si no es un color simple, usa el de repuesto */
const hxDk=(c,f,d)=>{const m=/^#([0-9a-f]{6})$/i.exec(c||'');if(!m)return d;const n=parseInt(m[1],16);return '#'+[16,8,0].map(s=>Math.round(((n>>s)&255)*f).toString(16).padStart(2,'0')).join('')};
/* galope: [rodilla, casco] medidos desde la cadera (h) o el hombro (f); las patas del otro lado van un cuadro adelantadas */
const HLEG={f1:{h:[[-24,22],[-56,30]],f:[[30,18],[60,22]]},f2:{h:[[-10,30],[-20,58]],f:[[16,28],[30,52]]},
  f3:{h:[[16,28],[34,48]],f:[[-12,30],[-30,46]]},f4:{h:[[6,32],[2,60]],f:[[-2,32],[-12,60]]},fs:{h:[[2,32],[2,62]],f:[[0,32],[0,62]]}};
const HK=['f1','f2','f3','f4'];
const hLeg=(x,y,p,c,o,bt)=>{const k=[x+p[0][0],y+p[0][1]],e=[x+p[1][0],y+p[1][1]],d=`M${x} ${y}L${k[0]} ${k[1]}L${e[0]} ${e[1]}`,dx=e[0]-k[0],dy=e[1]-k[1],L=Math.hypot(dx,dy)||1,h=[(e[0]-dx/L*9).toFixed(1),(e[1]-dy/L*9).toFixed(1)];
  return `<path d="${d}" fill="none" stroke="${o}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`+
    (bt?`<path d="M${(k[0]+dx*.35).toFixed(1)} ${(k[1]+dy*.35).toFixed(1)}L${h[0]} ${h[1]}" stroke="${bt}" stroke-width="15" stroke-linecap="round"/>`:'')+
    `<path d="M${h[0]} ${h[1]}L${e[0]} ${e[1]}" stroke="#3a2016" stroke-width="17" stroke-linecap="round"/>`};
/* silueta completa (cuerpo, cuello y cabeza) y manchas del caballo «Pinto» */
const HSIL='M118 100 C112 76 140 66 170 70 C200 72 226 74 238 78 C246 62 262 44 280 36 C292 24 310 26 320 40 C332 54 342 66 340 76 C338 86 324 88 312 80 C304 76 296 70 292 68 C284 82 274 100 262 120 C266 132 256 140 244 142 C214 154 160 152 132 146 C112 140 108 118 118 100Z';
const HPIN='<path d="M118 96 C126 74 152 70 170 78 C176 96 166 118 146 124 C130 128 118 116 118 96Z M196 120 C206 104 232 104 242 116 C246 132 230 146 210 144 C198 142 192 132 196 120Z M250 70 C258 56 276 52 284 62 C280 78 268 92 256 96 C248 88 246 78 250 70Z M290 32 C298 26 310 28 314 36 C308 42 298 44 290 42Z" fill="#8a5230"/>';
const HBODY='M118 100 C112 76 140 66 170 70 C200 72 226 74 248 86 C266 96 264 132 244 142 C214 154 160 152 132 146 C112 140 108 118 118 100Z';
/* i: número de caballo (su pelaje si no trae uno especial) · hz: caballo especial · num: número en la mantilla · vb: recorte (p. ej. solo la cabeza) */
function horseSVG(i,hz,num,vb){const[c,m]=HSKIN[hz]||COATS[i%COATS.length],O=hxDk(c,.45,'#2a0f3a'),fc=hxDk(c,.78,c),mo=hxDk(m,.62,'#2a0f3a'),hel=hz==='helios',bt=hel?'#2f5bff':'';
  const leg=(f,far)=>{const q=f==='fs'?'fs':far?HK[(HK.indexOf(f)+1)%4]:f,P=HLEG[q];return far?hLeg(150,140,P.h,fc,O,bt)+hLeg(226,138,P.f,fc,O,bt):hLeg(134,138,P.h,c,O,bt)+hLeg(240,134,P.f,c,O,bt)};
  const legs=far=>Object.keys(HLEG).map(f=>`<g class="hr-f ${f}">${leg(f,far)}</g>`).join('');
  const defs=(hz==='uni'||hz==='creador'?'<linearGradient id="hrRain" x1="0" x2="1"><stop offset="0" stop-color="#ff5ce1"/><stop offset=".33" stop-color="#ffd23f"/><stop offset=".66" stop-color="#3fe0cc"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>':'')+
    (hel?'<linearGradient id="hrHel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b3a1e"/><stop offset=".58" stop-color="#6b3a1e"/><stop offset=".61" stop-color="#2f5bff"/><stop offset="1" stop-color="#2f5bff"/></linearGradient>':'')+
    (hz==='cebra'?'<pattern id="hrZeb" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="22" height="22" fill="#f4f1ea"/><rect width="9" height="22" fill="#1d1d1d"/></pattern>':'')+
    `<clipPath id="hrBd"><path d="${HBODY}"/></clipPath>`+(hz==='pinto'?`<clipPath id="hrSil"><path d="${HSIL}"/></clipPath>`:'');
  const sun=`<g class="hr-sun"><g stroke="#ffd23f" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return `<path d="M${(180+14*Math.cos(r)).toFixed(1)} ${(90+14*Math.sin(r)).toFixed(1)}L${(180+19*Math.cos(r)).toFixed(1)} ${(90+19*Math.sin(r)).toFixed(1)}"/>`}).join('')}</g><circle cx="180" cy="90" r="11" fill="#ffd23f" stroke="#c47a00" stroke-width="3"/></g>`;
  return `<svg class="hr-h${hz?' hz-'+hz:''}" viewBox="${vb||'0 -6 360 230'}" aria-hidden="true"><defs>${defs}</defs>
  <ellipse cx="190" cy="212" rx="104" ry="9" fill="#000" opacity=".22"/>
  ${legs(1)}
  <path class="hr-tail" d="M124 98 C98 84 76 92 58 74 C64 98 50 104 36 100 C56 120 84 118 98 114 C86 126 66 130 58 144 C88 144 110 128 126 114Z" fill="${m}" stroke="${mo}" stroke-width="5" stroke-linejoin="round"/>
  ${hel?'<g stroke="#3d6bff" stroke-width="4" fill="none" stroke-linecap="round"><path d="M90 104 C78 104 66 100 56 92"/><path d="M96 118 C84 124 74 132 66 140"/></g>':''}
  <path d="${HBODY}" fill="${c}"/><g clip-path="url(#hrBd)"><ellipse cx="190" cy="162" rx="100" ry="26" fill="#000" opacity=".16"/></g>
  <path d="M236 92 C246 66 262 46 282 38 L302 58 C290 72 276 94 262 120Z" fill="${c}"/>
  <path d="M276 36 C288 24 308 24 320 40 C332 54 342 66 340 76 C338 86 324 88 312 80 C302 74 290 68 282 62Z" fill="${c}"/>
  ${hz==='pinto'?`<g clip-path="url(#hrSil)">${HPIN}</g>`:''}
  <path d="M118 100 C112 76 140 66 170 70 C200 72 226 74 238 78 C246 62 262 44 280 36 C292 24 310 26 320 40 C332 54 342 66 340 76 C338 86 324 88 312 80 C304 76 296 70 292 68 C284 82 274 100 262 120 C266 132 256 140 244 142 C214 154 160 152 132 146 C112 140 108 118 118 100Z" fill="none" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
  ${hz==='noche'?'<g fill="#fff6b0"><circle cx="140" cy="112" r="3.5"/><circle cx="214" cy="128" r="2.6"/><circle cx="232" cy="104" r="2.2"/><circle cx="128" cy="130" r="2"/></g>':''}
  ${legs(0)}
  <path d="M150 74h56l6 40h-66z" fill="${hel?'#1f3fbf':'currentColor'}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M149 106h63" stroke="${hel||hz==='corona'?'#ffd23f':'rgba(255,255,255,.45)'}" stroke-width="6"/>
  ${hel?sun:num?`<text x="179" y="102" text-anchor="middle" font-family="Lilita One,Rubik,sans-serif" font-size="30" fill="#fff" stroke="${O}" stroke-width="5" paint-order="stroke">${num}</text>`:''}
  <path d="M166 72C172 62 192 62 198 72" fill="#5a2a14" stroke="${O}" stroke-width="5"/>
  <path class="hr-mane" d="M282 32C266 36 256 48 248 64C242 76 236 88 228 94C232 82 222 84 218 76C228 70 224 62 232 56C222 52 232 40 240 38C234 30 248 26 258 28C254 18 272 16 284 28Z" fill="${m}" stroke="${mo}" stroke-width="5" stroke-linejoin="round"/>
  ${hel?'<path d="M268 34C258 42 250 54 244 66" stroke="#3d6bff" stroke-width="4" fill="none" stroke-linecap="round"/>':''}
  <path d="M282 30L280 10L294 26Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M284 26L283 15L290 24Z" fill="#ffb3c8"/>
  <path d="M286 34C296 28 304 32 304 40C298 38 292 40 288 44Z" fill="${m}" stroke="${mo}" stroke-width="4" stroke-linejoin="round"/>
  ${hz==='uni'?'<path d="M296 30L314 2L305 34Z" fill="#ffe27a" stroke="#c47a00" stroke-width="3" stroke-linejoin="round"/>':''}
  ${hz==='corona'?'<g transform="translate(298 12) rotate(14)"><path d="M-16 10 L-19 -9 L-8 0 L0 -15 L8 0 L19 -9 L16 10Z" fill="#ffd23f" stroke="#a86a00" stroke-width="2.6" stroke-linejoin="round"/><rect x="-16" y="8" width="32" height="6.5" rx="2.5" fill="#e0a200" stroke="#a86a00" stroke-width="2"/><circle cy="2" r="3.2" fill="#ff2d8a"/><circle cx="-9.5" cy="5" r="2.1" fill="#1fd1c1"/><circle cx="9.5" cy="5" r="2.1" fill="#1fd1c1"/><g fill="#fff6c8"><circle cx="-19" cy="-9" r="2.2"/><circle cy="-15" r="2.4"/><circle cx="19" cy="-9" r="2.2"/></g></g><g fill="#ffe27a"><path d="M262 22l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z"/><path d="M334 18l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z"/></g>':''}
  ${hel?'<path d="M288 25l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3-5.4 3 1.3-6-4.5-4 6-.6z" fill="#ffd23f" stroke="#a86a00" stroke-width="2" stroke-linejoin="round"/>':''}
  <circle cx="300" cy="50" r="8.5" fill="#24100a"/><circle cx="297" cy="46.5" r="3.4" fill="#fff"/><circle cx="303" cy="53" r="1.5" fill="#fff"/>
  <path d="M292 40q8-4 15 0" stroke="${O}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="331" cy="72" rx="3.4" ry="2.6" fill="${O}"/><path d="M322 83q8 4 14-1" stroke="${O}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="303" cy="65" rx="6" ry="3.6" fill="#ff7aa6" opacity=".5"/>
  <g fill="none" stroke-linecap="round"><path d="M284 40C286 54 290 64 296 72L308 77M323 44L308 77" stroke="${O}" stroke-width="9"/><path d="M284 40C286 54 290 64 296 72L308 77M323 44L308 77" stroke="#ffd23f" stroke-width="5"/></g>
  <circle cx="296" cy="72" r="4.5" fill="#fff3b0" stroke="${O}" stroke-width="2.5"/></svg>`}
function raceHTML(L,av,col,me){const A=p=>p.av&&AVM[p.av]?p.av:av[p.team],E=s=>String(s).replace(/[<>"&]/g,'');
  return `<div class="hr" role="img" aria-label="Carrera: ${L.map((p,i)=>`${i+1}. ${E(p.name)}`).join(', ')}">`+
  L.map((p,i)=>{let a=null;try{a=p.au!=null&&p.au!==-1&&auraCol(p.au)}catch(e){}
    return `<div class="hr-lane${me&&p.uid===me?' me':''}${a?' au':''}" style="--c:${col[p.team]}${a?`;--a1:${a[0]};--a2:${a[1]}`:''}"><span class="hr-nm">${avSVG(A(p),'hr-av')}<span>${E(p.name)}</span></span>`+
    `<span class="hr-trk"><i class="hr-gate"></i><span class="hr-go"><i class="hr-tr"></i><span class="hr-run${a?' hra':''}"><i class="hr-dust"></i><i class="hr-aur"></i>${horseSVG(i,p.hz,i+1)}</span></span><u class="hr-meta"></u></span>`+
    `<span class="hr-t"><em>${i+1}°</em>${(p.rt/1000).toFixed(2)} s</span></div>`}).join('')+`<span class="hr-flash"></span><span class="hr-slowt">📸 FOTO FINISH</span><span class="hr-photo">¡Por una nariz!</span></div>`}
/* foto final: si los dos primeros llegaron casi juntos, sale una foto con las dos cabezas en la meta y sus tiempos */
function racePhoto(hr,L){if(!hr||!L[1]||hr.querySelector('.hr-pf'))return;const H=hr.clientHeight;if(H<70)return;
  const h=Math.round(Math.min(H*.94,240)),w=Math.round(Math.min(h*1.3,hr.clientWidth*.94)),dms=Math.max(0,L[1].rt-L[0].rt),t=x=>(x/1000).toFixed(3)+' s',E=s=>String(s).replace(/[<>"&]/g,''),
    ln=hr.querySelectorAll('.hr-lane'),cc=k=>ln[k]?ln[k].style.getPropertyValue('--c'):'',VB='214 0 136 124';
  const d=document.createElement('div');d.className='hr-pf';d.style.cssText=`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px;padding:${Math.round(w*.04)}px ${Math.round(w*.04)}px 0;font-size:${Math.max(9,h*.072).toFixed(1)}px`;
  d.innerHTML=`<div class="pf-pic"><span class="pf-h p2" style="color:${cc(1)}">${horseSVG(1,L[1].hz,0,VB)}</span><span class="pf-h p1" style="color:${cc(0)}">${horseSVG(0,L[0].hz,0,VB)}</span><i class="pf-line"></i><b class="pf-t t2">${t(L[1].rt)}</b><b class="pf-t t1">${t(L[0].rt)}</b></div>`+
    `<p>${dms?'¡Por una nariz!':'¡Empate en la foto!'}</p><small>${dms?`${E(L[0].name)} ganó por ${dms} milésima${dms===1?'':'s'}`:'Llegaron en el mismo milisegundo'}</small>`;
  hr.appendChild(d);
  /* acomoda las cabezas: la del ganador toca la meta con la nariz y la otra viene un poquito atrás */
  const pic=d.querySelector('.pf-pic'),PW=pic.clientWidth,PH=pic.clientHeight,hh=PH*.78,hw=hh*136/124,lx=Math.round(PW*.7),nose=.93*hw;
  pic.querySelector('.pf-line').style.left=lx+'px';
  const set=(s,l,tp)=>{const e=pic.querySelector(s);e.style.height=hh+'px';e.style.width=hw+'px';e.style.left=Math.round(l)+'px';e.style.top=Math.round(tp)+'px'};
  set('.p1',lx-nose+Math.max(2,PW*.012),PH-hh);set('.p2',lx-nose-Math.max(3,Math.min(18,dms*.9)),-PH*.06);
  const t1=pic.querySelector('.t1'),t2=pic.querySelector('.t2');t1.style.left=(lx+6)+'px';t1.style.bottom='6%';t2.style.right=(PW-lx+6+nose*.1)+'px';t2.style.top='4%'}
/* arranca la carrera (el: ms que ya pasaron, para seguirla si llega alguien tarde); regresa {first,total} en ms */
function raceRun(box,L,anim,onFirst,el){const lanes=[...box.querySelectorAll('.hr-lane')],hr=box.querySelector('.hr');if(!hr||!L.length||lanes.length!==L.length)return{first:0,total:0};el=isFinite(el)&&el>0?el:0;
  const d=L.map(p=>Math.round(1000+Math.min(1800,Math.max(0,p.rt-L[0].rt)*4))),total=Math.max(...d);
  if(!anim||el>=total||matchMedia('(prefers-reduced-motion:reduce)').matches){lanes.forEach(l=>l.classList.add('fin','still'));return{first:0,total:0}}
  /* cámara lenta si los dos primeros llegaron casi juntos */
  const SL=1500,RT=.2,ts=d[0]*.78,slow=L.length>1&&L[1].rt-L[0].rt<45&&el<ts-80&&!document.documentElement.classList.contains('lite');
  const ex=f=>!slow||f<=ts?0:f<=ts+SL*RT?(f-ts)/RT-(f-ts):SL-SL*RT;
  hr.classList.add('run');
  lanes.forEach((l,i)=>{const o={duration:d[i],easing:'cubic-bezier(.35,0,.65,1)',fill:'forwards'},a=l.querySelector('.hr-run').animate([{left:'0%'},{left:'100%'}],o),b=l.querySelector('.hr-tr').animate([{width:'0%'},{width:'100%'}],o);
    [a,b].forEach(x=>x.currentTime=Math.min(el,d[i]));
    if(d[i]<=el){l.classList.add('fin','still');return}
    a.finished.then(()=>{l.classList.add('fin');if(i===0){hr.classList.add('flash');if(onFirst)onFirst();if(L[1]&&L[1].rt-L[0].rt<25){hr.classList.add('photo');try{racePhoto(hr,L)}catch(e){}}}}).catch(()=>{})});
  if(slow)setTimeout(()=>{if(!hr.isConnected)return;hr.classList.add('slow');const all=()=>{try{return hr.getAnimations({subtree:true})}catch(e){return[]}};all().forEach(x=>{try{x.playbackRate=RT}catch(e){}});
    setTimeout(()=>{hr.classList.remove('slow');all().forEach(x=>{try{x.playbackRate=1}catch(e){}})},SL)},ts-el);
  /* ¡arre!: tocar tu carril mientras corren */
  hr.addEventListener('pointerdown',e=>{const l=e.target.closest('.hr-lane');if(!l||!hr.classList.contains('run')||l.classList.contains('fin'))return;const now=performance.now();if(now-(l._ch||0)<260)return;l._ch=now;
    const r=l.querySelector('.hr-run'),b=document.createElement('i');b.className='hr-cheer';b.textContent=['¡Arre!','🔥','💨','¡Vamos!'][Math.floor(Math.random()*4)];r.appendChild(b);
    b.animate([{opacity:0,transform:'translate(-50%,0) scale(.5)'},{opacity:1,transform:'translate(-50%,-14px) scale(1.1)',offset:.3},{opacity:0,transform:'translate(-50%,-30px) scale(1)'}],{duration:700}).onfinish=()=>b.remove();
    const h=r.querySelector('.hr-h');if(h)h.animate([{translate:'0 0'},{translate:'0 -7px'},{translate:'0 0'}],{duration:240,easing:'ease-out'});try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}});
  setTimeout(()=>hr.classList.remove('run'),total-el+ex(total));return{first:Math.max(0,d[0]-el+ex(d[0])),total:total-el+ex(total)}}

/* ===================== COMODINES: fichas redondas con icono (iguales en todas las pantallas) ===================== */
const CMDI={
  p:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4a6.6 6.6 0 0 0-4 11.8c.8.6 1.3 1.4 1.3 2.3v.6h5.4v-.6c0-.9.5-1.7 1.3-2.3A6.6 6.6 0 0 0 12 2.4z" fill="#fff"/><path d="M9.4 15.6a4 4 0 0 1 .9-3.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><path d="M9.6 19.3h4.8M10.4 21.6h3.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
  s:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 9.2h3.8L11.6 5v14l-5-4.2H2.8z" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.4 8.8l5.4 6.4M20.8 8.8l-5.4 6.4" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  c:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.4 8.6h1.4a2.2 2.2 0 0 1 2.2 2.2v5.2a2.2 2.2 0 0 1-2.2 2.2h-.8v2.6l-3.1-2.6h-4.1a2.2 2.2 0 0 1-2-1.3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M3.2 4.2h11.6a2.2 2.2 0 0 1 2.2 2.2v6a2.2 2.2 0 0 1-2.2 2.2H8.6l-3.8 3.1v-3.1H3.2A2.2 2.2 0 0 1 1 12.4v-6a2.2 2.2 0 0 1 2.2-2.2z" fill="#fff"/><g fill="currentColor"><circle cx="5.4" cy="9.4" r="1.25"/><circle cx="9" cy="9.4" r="1.25"/><circle cx="12.6" cy="9.4" r="1.25"/></g></svg>`};
const CMDN={p:'Pista',s:'Silencio',c:'Junta'};
/* o:{used,can,tag,attrs,label,sub} */
function ctkHTML(k,o){o=o||{};const tag=o.tag||'span';return `<${tag} class="ctk ctk-${k}${o.used?' used':''}${o.can&&!o.used?' can':''}" ${o.attrs||''}><span class="ctk-d">${CMDI[k]}</span>`+
  (o.label===false?'':`<span class="ctk-t"><b>${CMDN[k]}</b>${o.sub?`<small>${o.sub}</small>`:''}</span>`)+`</${tag}>`}

/* ===================== MODO LIGERO =====================
   Si el aparato se traba (menos de 30 cuadros por segundo casi todo el rato), se apagan las luces y adornos pesados.
   También se puede poner o quitar a mano: auto / on / off (se guarda en este aparato). */
const LITE={mode:(()=>{try{return localStorage.getItem('lite')||'auto'}catch(e){return'auto'}})(),on:false,bad:0};
function liteApply(){const on=LITE.mode==='on'||(LITE.mode==='auto'&&(()=>{try{return localStorage.getItem('lite-auto')==='1'}catch(e){return false}})());LITE.on=on;document.documentElement.classList.toggle('lite',on);try{dispatchEvent(new Event('litechange'))}catch(e){}}
function liteMode(m){LITE.mode=m;try{localStorage.setItem('lite',m);if(m!=='auto')localStorage.removeItem('lite-auto')}catch(e){}liteApply()}
function liteNote(){if(window.top!==window||!document.body)return;const d=document.createElement('div');d.className='lite-note';d.innerHTML='<span>🐢 Este aparato iba lento: activé el <b>modo ligero</b>.</span><button type="button">Quitarlo</button>';
  d.querySelector('button').onclick=()=>{liteMode('off');d.remove()};document.body.appendChild(d);setTimeout(()=>d.remove(),12000)}
liteApply();addEventListener('storage',e=>{if(e.key==='lite'||e.key==='lite-auto'){LITE.mode=(()=>{try{return localStorage.getItem('lite')||'auto'}catch(x){return'auto'}})();liteApply()}});
(function liteWatch(){if(window.top!==window)return;let last=performance.now(),t0=last,n=0,slow=0;
  const f=t=>{const d=t-last;last=t;if(!document.hidden&&d<500){n++;if(d>34)slow++}
    if(t-t0>4000){if(n>40&&slow/n>.45){LITE.bad++;if(LITE.bad>=2&&LITE.mode==='auto'&&!LITE.on){try{localStorage.setItem('lite-auto','1')}catch(e){}liteApply();liteNote()}}else LITE.bad=0;n=0;slow=0;t0=t}
    if(!LITE.on)requestAnimationFrame(f)};requestAnimationFrame(f)})();

/* ===================== JUNTAS: reloj redondo y "quién está platicando" (pantalla, vista del celular y celular) ===================== */
/* color de cada equipo (en el celular TCOL vive dentro de app.js) */
const tcol=t=>(typeof TCOL!=='undefined'?TCOL:['#3fe0cc','#ffc42e'])[t];
const avEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ringHTML(id){return `<span class="ring" ${id?`id="${id}"`:''} hidden><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="rg-bg" cx="18" cy="18" r="15.5"/><circle class="rg-fg" cx="18" cy="18" r="15.5" pathLength="100"/></svg><b></b></span>`}
/* left/tot en segundos; left=null lo esconde */
function ringSet(el,left,tot){if(!el)return;if(left==null||!(tot>0)){el.hidden=true;return}el.hidden=false;const f=Math.max(0,Math.min(1,left/tot));
  el.querySelector('.rg-fg').style.strokeDashoffset=(100-100*f).toFixed(1);el.querySelector('b').textContent=Math.max(0,Math.ceil(left-.05));el.classList.toggle('hot',left<=5.05)}
/* fila de animalitos del equipo: quién escribe (puntitos) y quién dijo "yo la digo" (✋) */
function talkAvs(box,ps,ty,cl){if(!box)return;ty=ty||[];const k=ps.map(p=>p.u+p.av+p.a+(ty.includes(p.u)?'t':'')+(cl===p.u?'c':'')).join();if(box.dataset.k===k)return;box.dataset.k=k;
  box.innerHTML=ps.map(p=>`<span class="tk${ty.includes(p.u)?' ty':''}${cl===p.u?' cl':''}"><i class="${(()=>{try{return typeof auraCls==='function'}catch(e){return false}})()?auraCls(p.a==null?-1:p.a):''}">${avSVG(p.av)}</i><small>${avEsc(p.n)}</small>${ty.includes(p.u)?'<em class="tk-d" aria-label="escribiendo"><i></i><i></i><i></i></em>':''}${cl===p.u?'<em class="tk-c" aria-label="la va a decir">✋</em>':''}</span>`).join('')}
/* el cuadrito "se ponen de acuerdo para robar" (en la pantalla nunca se ven los mensajes: la ve el otro equipo) */
function hudPanel(h){const p=document.getElementById('jhud');if(!p)return;if(!h){if(!p.hidden)p.hidden=true;return}
  if(p.hidden){p.hidden=false;if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))p.animate([{opacity:0,transform:'translateY(30px) scale(.9)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'})}
  p.style.setProperty('--tc',tcol(h.t)||tcol(0));p.classList.toggle('wait',h.left!=null);
  const tt=document.getElementById('jhudn');if(tt.textContent!==h.title)tt.textContent=h.title;
  const x=document.getElementById('jhudx'),sx=h.n?`💬 ${h.n} ${h.n===1?'mensaje':'mensajes'}`:'💬 Platicando en sus celulares…';if(x.textContent!==sx)x.textContent=sx;
  talkAvs(document.getElementById('jhudav'),h.ps||[],h.ty,h.cl);ringSet(document.getElementById('jhudr'),h.left,h.tot)}

/* ===================== REACCIONES (solo emojis): salen flotando en la pantalla y en la vista del celular ===================== */
const REACT=['😂','😱','👏','🔥','😮','🤦','❤️','🎉'];
let RXN=0;
function reactFx(e){const em=REACT[e.e|0];if(!em||!document.body)return;if(RXN>=14)return;RXN++;
  const lite=document.documentElement.classList.contains('lite'),d=document.createElement('div');d.className='rx';d.setAttribute('aria-hidden','true');
  d.style.left=(6+Math.random()*82).toFixed(1)+'%';if(e.tm===0||e.tm===1)d.style.setProperty('--tc',tcol(e.tm));
  d.innerHTML=`<b>${em}</b>`+(e.av&&AVM[e.av]&&!lite?`<i>${avSVG(e.av)}</i>`:'');document.body.appendChild(d);
  const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,H=innerHeight*(.45+Math.random()*.2),sw=(Math.random()*40-20).toFixed(0);
  const a=d.animate(rm?[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}]:[{opacity:0,transform:'translate(0,0) scale(.4)'},{opacity:1,transform:`translate(${sw/2}px,-${H*.15}px) scale(1.15)`,offset:.12},{opacity:1,transform:`translate(${-sw}px,-${H*.55}px) scale(1)`,offset:.55},{opacity:0,transform:`translate(${sw}px,-${H}px) scale(.9)`}],{duration:rm?1800:2600+Math.random()*700,easing:'cubic-bezier(.3,.6,.4,1)'});
  a.onfinish=()=>{d.remove();RXN--}}

/* ===================== RULETA: 5 niveles de fuerza =====================
   La fuerza se mide con lo rápido que giró el dedo al soltarla (en por lo menos 60 ms, para que un jalón chiquito no cuente como súper giro). */
const WLV=[{k:'deb',n:'¡Uy, qué débil! 😴',s:'débil',min:0},{k:'nor',n:'',s:'normal',min:600},{k:'fast',n:'¡Qué fuerza!',s:'¡qué fuerza!',min:1600},{k:'sup',n:'¡SÚPER GIRO!',s:'¡súper giro!',min:2700},{k:'brk',n:'¡ROMPISTE LA RULETA!',s:'¡rompió la ruleta!',min:4000}];
function wLevel(raw){let l=0;WLV.forEach((x,i)=>{if(raw>=x.min)l=i});return l}
/* qué tan rápido gira de verdad la ruleta según el nivel */
function wLvOm(lv,raw){const r=Math.random();return lv===0?880+r*220:lv===1?1150+Math.max(0,Math.min(1,(raw-600)/1000))*720+r*90:lv===2?1980+r*360:lv===3?2440+r*240:2760+r*80}
/* ¡crash! (ruido que se apaga + golpe grave) */
function crashSnd(ctx,out){try{const t=ctx.currentTime,n=Math.floor(ctx.sampleRate*.9),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.4);
  const s=ctx.createBufferSource();s.buffer=b;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(6000,t);f.frequency.exponentialRampToValueAtTime(320,t+.85);const g=ctx.createGain();g.gain.value=.9;
  const o=ctx.createOscillator(),og=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(38,t+.5);og.gain.setValueAtTime(.6,t);og.gain.exponentialRampToValueAtTime(.001,t+.6);
  s.connect(f);f.connect(g);g.connect(out);o.connect(og);og.connect(out);s.start(t);o.start(t);o.stop(t+.65)}catch(e){}}
/* la ruleta se cuartea, explota en pedazos y se vuelve a armar (sigue girando por dentro) */
function wBreakFx(stage,wheel,o){o=o||{};const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,lite=document.documentElement.classList.contains('lite');
  const c=document.createElement('div');c.className='wbrk';c.setAttribute('aria-hidden','true');
  c.innerHTML='<svg viewBox="0 0 100 100"><path d="M50 50L36 30L22 9L15 1M50 50L67 33L84 20L97 13M50 50L60 70L76 92M50 50L28 55L8 60L1 67M36 30L25 33M67 33L73 41M60 70L52 81M28 55L22 70M84 20L88 8"/></svg>';stage.appendChild(c);
  if(o.shake)o.shake(8);
  setTimeout(()=>{if(o.snd)o.snd();if(o.shake)o.shake(26);
    const fl=document.createElement('div');fl.className='wbrk-fl';stage.appendChild(fl);
    if(rm){fl.animate([{opacity:.9},{opacity:0}],{duration:500}).onfinish=()=>fl.remove();return}
    fl.animate([{opacity:0},{opacity:1,offset:.15},{opacity:0}],{duration:650}).onfinish=()=>fl.remove();
    o.boom=wheel.animate([{scale:'1',opacity:1,filter:'none'},{scale:'1.2',opacity:1,filter:'brightness(2.4)',offset:.22},{scale:'.3',opacity:0,filter:'blur(8px) brightness(2)'}],{duration:520,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});
    c.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'});
    const cols=['#ff2e88','#ffc42e','#3fe0cc','#8b5cf6','#ff8a1a','#fff8ec'],N=lite?7:16;
    for(let i=0;i<N;i++){const p=document.createElement('i');p.className='wbrk-sh';p.style.background=cols[i%cols.length];const ang=Math.PI*2*i/N+Math.random()*.4,dist=(.55+Math.random()*.4)*stage.clientWidth;
      stage.appendChild(p);p.animate([{transform:'translate(-50%,-50%) rotate(0) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(ang)*dist}px),calc(-50% + ${Math.sin(ang)*dist}px)) rotate(${(Math.random()*720-360).toFixed(0)}deg) scale(.6)`,opacity:0}],{duration:850+Math.random()*350,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>p.remove()}
    if(o.sparks)o.sparks()},650);
  setTimeout(()=>{c.remove();if(rm){if(o.done)o.done();return}if(o.boom)o.boom.cancel();
    wheel.animate([{scale:'.3',opacity:0,filter:'blur(8px)',rotate:'-45deg'},{scale:'1.12',opacity:1,filter:'none',rotate:'6deg',offset:.7},{scale:'1',opacity:1,filter:'none',rotate:'0deg'}],{duration:780,easing:'cubic-bezier(.3,1.4,.5,1)'});
    if(o.done)o.done()},1500)}
