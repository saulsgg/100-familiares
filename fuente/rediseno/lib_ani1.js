const S1=(()=>{
/* insignia redonda con recorte */
const badge=(p,bg,inner,ring,defs='')=>`<svg viewBox="0 0 200 200"><defs><clipPath id="${p}c"><circle cx="100" cy="100" r="93"/></clipPath>${defs}</defs><g clip-path="url(#${p}c)">${bg}${inner}</g>${ring||''}</svg>`;
const MIR=s=>`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

/* ===================== ESTILO 1: CARICATURA SUAVE ===================== */
const eye1=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||'#2e1a2a'}"/><circle cx="${x-r*.35}" cy="${y-r*.4}" r="${r*.42}" fill="#fff"/><circle cx="${x+r*.38}" cy="${y+r*.35}" r="${r*.18}" fill="#fff"/>`;
const eyeI=(x,y,r,iris,pc)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x}" cy="${y+1}" r="${r*.68}" fill="${pc||'#24160c'}"/><circle cx="${x-r*.35}" cy="${y-r*.38}" r="${r*.36}" fill="#fff"/><circle cx="${x+r*.36}" cy="${y+r*.36}" r="${r*.16}" fill="#fff"/>`;
const ring1=`<circle cx="100" cy="100" r="94" fill="none" stroke="#fff" stroke-width="6"/>`;
const bg1=(c,d)=>`<circle cx="100" cy="100" r="96" fill="${c}"/>${d||''}`;

const s1={};
s1.ajolote=(()=>{const O='#c8547e',fr=`<path d="M0 0 C-10 -11 -32 -13 -44 -3 C-32 7 -10 9 0 0Z" fill="#ff6fa3" stroke="#c23f6e" stroke-width="4" stroke-linejoin="round"/><path d="M-10 -2 C-18 -5 -26 -5 -34 -2" stroke="#ffb0cd" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const gills=`<g transform="translate(54 86) rotate(28)">${fr}</g><g transform="translate(46 108)">${fr}</g><g transform="translate(54 130) rotate(-28)">${fr}</g>`;
 return badge('a1',bg1('#36b9c9','<circle cx="40" cy="60" r="10" fill="#5fd0dc"/><circle cx="160" cy="44" r="6" fill="#5fd0dc"/><circle cx="168" cy="150" r="12" fill="#5fd0dc"/>'),
 `<ellipse cx="100" cy="184" rx="46" ry="34" fill="#ffc2d8" stroke="${O}" stroke-width="5"/><ellipse cx="100" cy="190" rx="26" ry="20" fill="#ffe3ee"/>
 <ellipse cx="68" cy="168" rx="11" ry="7" transform="rotate(-35 68 168)" fill="#ffc2d8" stroke="${O}" stroke-width="4"/><ellipse cx="132" cy="168" rx="11" ry="7" transform="rotate(35 132 168)" fill="#ffc2d8" stroke="${O}" stroke-width="4"/>
 ${gills}${MIR(gills)}
 <ellipse cx="100" cy="108" rx="58" ry="47" fill="#ffc2d8"/>
 <g clip-path="url(#a1h)"><ellipse cx="112" cy="146" rx="72" ry="30" fill="#f7a6c6"/></g>
 <ellipse cx="100" cy="108" rx="58" ry="47" fill="none" stroke="${O}" stroke-width="5"/>
 <ellipse cx="76" cy="77" rx="17" ry="7" transform="rotate(-18 76 77)" fill="#fff" opacity=".55"/>
 <circle cx="100" cy="72" r="3.2" fill="#f08db4"/><circle cx="88" cy="70" r="2.2" fill="#f08db4"/><circle cx="112" cy="70" r="2.2" fill="#f08db4"/>
 ${eye1(80,104,10)}${eye1(120,104,10)}
 <ellipse cx="64" cy="121" rx="9" ry="5.5" fill="#ff6f9f" opacity=".55"/><ellipse cx="136" cy="121" rx="9" ry="5.5" fill="#ff6f9f" opacity=".55"/>
 <path d="M89 119 q11 11 22 0" fill="none" stroke="#8a2d52" stroke-width="4" stroke-linecap="round"/>`,ring1,
 `<clipPath id="a1h"><ellipse cx="100" cy="108" rx="58" ry="47"/></clipPath>`)})();

s1.jaguar=(()=>{const O='#b06a14',ros=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e38f22" stroke="#5a3210" stroke-width="4"/>`;
 return badge('j1',bg1('#1f8a5b','<path d="M10 140 q30 -50 60 -20 q-20 10 -60 20z M190 70 q-30 -30 -60 0 q30 10 60 0z" fill="#29a06b"/>'),
 `<circle cx="52" cy="62" r="22" fill="#f6b23c" stroke="${O}" stroke-width="5"/><circle cx="52" cy="65" r="11" fill="#ffe2b8"/>
 <circle cx="148" cy="62" r="22" fill="#f6b23c" stroke="${O}" stroke-width="5"/><circle cx="148" cy="65" r="11" fill="#ffe2b8"/>
 <ellipse cx="100" cy="196" rx="60" ry="38" fill="#f6b23c" stroke="${O}" stroke-width="5"/><ellipse cx="100" cy="200" rx="30" ry="24" fill="#fff1d6"/>
 <ellipse cx="100" cy="112" rx="64" ry="56" fill="#f6b23c"/>
 <g clip-path="url(#j1h)"><ellipse cx="114" cy="158" rx="76" ry="32" fill="#e8981f"/></g>
 ${ros(72,72,6)}${ros(100,63,6.5)}${ros(128,72,6)}${ros(50,106,5.5)}${ros(150,106,5.5)}
 <g fill="#5a3210"><circle cx="86" cy="82" r="3"/><circle cx="114" cy="82" r="3"/><circle cx="56" cy="134" r="3.2"/><circle cx="144" cy="134" r="3.2"/></g>
 <ellipse cx="100" cy="112" rx="64" ry="56" fill="none" stroke="${O}" stroke-width="5"/>
 <ellipse cx="64" cy="90" rx="11" ry="5" transform="rotate(-35 64 90)" fill="#fff" opacity=".45"/>
 <ellipse cx="87" cy="141" rx="19" ry="15" fill="#fff3dc"/><ellipse cx="113" cy="141" rx="19" ry="15" fill="#fff3dc"/><ellipse cx="100" cy="154" rx="15" ry="9" fill="#fff3dc"/>
 ${eyeI(76,109,12,'#c9e04a')}${eyeI(124,109,12,'#c9e04a')}
 <path d="M89 126 h22 q0 9 -11 13 q-11 -4 -11 -13z" fill="#d9677a" stroke="#6b2a18" stroke-width="3.5" stroke-linejoin="round"/>
 <path d="M100 139 v6 M100 145 q-7 6 -14 1 M100 145 q7 6 14 1" fill="none" stroke="#5a3210" stroke-width="3.5" stroke-linecap="round"/>
 <g fill="#c98a3a"><circle cx="80" cy="145" r="2"/><circle cx="76" cy="152" r="2"/><circle cx="120" cy="145" r="2"/><circle cx="124" cy="152" r="2"/></g>
 <ellipse cx="56" cy="128" rx="9" ry="5" fill="#ff7a5a" opacity=".45"/><ellipse cx="144" cy="128" rx="9" ry="5" fill="#ff7a5a" opacity=".45"/>`,ring1,
 `<clipPath id="j1h"><ellipse cx="100" cy="112" rx="64" ry="56"/></clipPath>`)})();

s1.quetzal=(()=>{const O='#0d6e43',wing=`<path d="M50 126 C36 144 40 168 58 178 C58 160 62 148 72 138Z" fill="#17a063" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>`;
 return badge('q1',bg1('#f4b733','<g fill="#f8c95a"><path d="M100 100 L60 0 H90Z"/><path d="M100 100 L150 0 H180Z"/><path d="M100 100 L200 120 V160Z"/><path d="M100 100 L0 110 V150Z"/></g>'),
 `<path d="M118 164 C152 172 176 194 192 224 L168 224 C158 200 140 188 110 180Z" fill="#17a063" stroke="${O}" stroke-width="4.5" stroke-linejoin="round"/>
 <path d="M76 78 Q66 50 84 36 Q84 54 94 62 Q92 36 112 28 Q106 50 112 62 Q120 42 138 46 Q124 58 126 80Z" fill="#1fae6c" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
 <circle cx="100" cy="116" r="56" fill="#2bbd78"/>
 <g clip-path="url(#q1h)"><ellipse cx="120" cy="156" rx="72" ry="36" fill="#22a96a"/><ellipse cx="100" cy="200" rx="56" ry="46" fill="#e8364b" stroke="#a81d33" stroke-width="4"/><ellipse cx="114" cy="206" rx="56" ry="24" fill="#cf2840"/></g>
 <circle cx="100" cy="116" r="56" fill="none" stroke="${O}" stroke-width="5"/>
 ${wing}${MIR(wing)}
 <ellipse cx="80" cy="82" rx="16" ry="7" transform="rotate(-24 80 82)" fill="#fff" opacity=".4"/>
 ${eye1(80,107,10.5,'#1c1a24')}${eye1(120,107,10.5,'#1c1a24')}
 <path d="M91 121 Q100 115 109 121 Q102 135 100 136 Q98 135 91 121Z" fill="#ffcc33" stroke="#a8780c" stroke-width="3.5" stroke-linejoin="round"/>
 <ellipse cx="65" cy="125" rx="8" ry="5" fill="#ff6b6b" opacity=".45"/><ellipse cx="135" cy="125" rx="8" ry="5" fill="#ff6b6b" opacity=".45"/>`,ring1,
 `<clipPath id="q1h"><circle cx="100" cy="116" r="56"/></clipPath>`)})();

s1.xolo=(()=>{const O='#2a2d3a',ear=`<path d="M62 96 L38 22 Q74 36 90 76Z" fill="#5b6070" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M62 86 L48 40 Q70 50 80 74Z" fill="#f3a0a8"/>`;
 return badge('x1',bg1('#e87a4f','<g fill="#f19468"><circle cx="34" cy="70" r="7"/><circle cx="168" cy="62" r="5"/><circle cx="160" cy="160" r="9"/><circle cx="30" cy="150" r="5"/></g>'),
 `${ear}${MIR(ear)}
 <ellipse cx="100" cy="196" rx="54" ry="38" fill="#5b6070" stroke="${O}" stroke-width="5"/>
 <path d="M60 162 Q100 182 140 162 L100 200Z" fill="#e8364b" stroke="#8e1b2c" stroke-width="4" stroke-linejoin="round"/><g fill="#fff"><circle cx="86" cy="176" r="2.6"/><circle cx="104" cy="182" r="2.6"/><circle cx="116" cy="172" r="2.6"/></g>
 <ellipse cx="100" cy="114" rx="54" ry="52" fill="#5b6070"/>
 <g clip-path="url(#x1h)"><ellipse cx="114" cy="156" rx="70" ry="30" fill="#4d5161"/></g>
 <ellipse cx="100" cy="114" rx="54" ry="52" fill="none" stroke="${O}" stroke-width="5"/>
 <path d="M86 66 C82 50 92 42 99 52 C102 38 118 44 114 66Z" fill="#efe9dd" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M86 82 q14 -7 28 0 M91 90 q9 -5 18 0" fill="none" stroke="#454959" stroke-width="3.5" stroke-linecap="round"/>
 <ellipse cx="74" cy="84" rx="12" ry="5" transform="rotate(-25 74 84)" fill="#fff" opacity=".3"/>
 <circle cx="136" cy="94" r="6" fill="#7c8090"/><circle cx="64" cy="132" r="4.5" fill="#7c8090"/>
 <ellipse cx="100" cy="138" rx="29" ry="20" fill="#6e7484"/>
 ${eyeI(77,110,11,'#f0b44c','#1e1a18')}${eyeI(123,110,11,'#f0b44c','#1e1a18')}
 <ellipse cx="100" cy="128" rx="11" ry="7.5" fill="#1e2028"/><ellipse cx="96" cy="125.5" rx="3.5" ry="2" fill="#fff" opacity=".7"/>
 <path d="M94 143 q6 16 12 0z" fill="#ff7a8a" stroke="#b5404f" stroke-width="3" stroke-linejoin="round"/>
 <path d="M100 135 v6 M100 141 q-8 7 -16 0 M100 141 q8 7 16 0" fill="none" stroke="#1e2028" stroke-width="3.5" stroke-linecap="round"/>`,ring1,
 `<clipPath id="x1h"><ellipse cx="100" cy="114" rx="54" ry="52"/></clipPath>`)})();


return s1})();
