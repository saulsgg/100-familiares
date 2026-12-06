/* Muestra 3 del logo (dic 2026, sin publicar): 4 ideas distintas a las 6 de antes (A–F no le gustaron).
   Se arma en el navegador con AVM (carga index.html). logo3(id) da el SVG de 512×512 de la opción G, H, I o J. */
function logo3(k){
  let N=0;const art=(id,tr)=>`<g transform="${tr}">${AVM[id].art.replace(/fg-([a-z]+)/g,(m,a)=>'fg-'+a+'-m'+k+(++N))}</g>`;
  const F="font-family:'Lilita One'",T=(x,y,s,txt,fill,st,sw,ex)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" style="${F}" fill="${fill}" stroke="${st}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round" ${ex||''}>${txt}</text>`;
  const star=(x,y,r,c)=>`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z" fill="${c}"/>`;
  if(k==='G'){/* «El letrero de neón»: el 100 en tubos de neón rosa dentro de un globo de diálogo de neón turquesa, en una pared oscura */
    let br='';for(let r=0;r<12;r++)for(let c=-1;c<6;c++){const x=c*100+(r%2?50:0),y=r*44;br+=`<rect x="${x+3}" y="${y+3}" width="94" height="38" rx="6"/>`}
    const tube=(d,c,core,w)=>`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${c}" stroke-width="${w*2.6}" opacity=".45" filter="url(#gb1)"/><path d="${d}" stroke="${c}" stroke-width="${w*1.5}" opacity=".7" filter="url(#gb2)"/><path d="${d}" stroke="${c}" stroke-width="${w}"/><path d="${d}" stroke="${core}" stroke-width="${w*.38}"/></g>`;
    const zero=cx=>`M${cx} 162a52 94 0 1 1 0 188a52 94 0 1 1 0-188Z`;
    const bub='M118 108H394A58 58 0 0 1 452 166V330A58 58 0 0 1 394 388H196L130 436L144 388H118A58 58 0 0 1 60 330V166A58 58 0 0 1 118 108Z';
    return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs>
      <filter id="gb1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter><filter id="gb2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
      <radialGradient id="g1" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#4a1640"/><stop offset="1" stop-color="#140818"/></radialGradient>
      <radialGradient id="g2" cx=".5" cy=".52" r=".5"><stop offset="0" stop-color="#ff2d8a" stop-opacity=".38"/><stop offset=".7" stop-color="#1fd1c1" stop-opacity=".1"/><stop offset="1" stop-color="#1fd1c1" stop-opacity="0"/></radialGradient></defs>
      <rect width="512" height="512" fill="url(#g1)"/><g fill="#ffffff" opacity=".045">${br}</g><rect width="512" height="512" fill="url(#g2)"/>
      ${tube(bub,'#1fd1c1','#d9fffb',13)}
      ${tube('M112 196L150 164V350','#ff2d8a','#ffe0ef',22)}${tube(zero(242),'#ff2d8a','#ffe0ef',22)}${tube(zero(372),'#ff2d8a','#ffe0ef',22)}
      <g filter="url(#gb2)" opacity=".9">${star(452,86,22,'#ffb627')}${star(64,440,16,'#ffb627')}</g>${star(452,86,18,'#fff1c4')}${star(64,440,13,'#fff1c4')}
      </svg>`}
  if(k==='H'){/* «Papel picado»: banderita rosa de papel picado con el 100 recortado; se ve el cempasúchil de atrás */
    const fl=(x,y,r)=>{let s='';for(let i=0;i<6;i++){const a=i*Math.PI/3;s+=`<ellipse cx="${(x+Math.cos(a)*r*.9).toFixed(1)}" cy="${(y+Math.sin(a)*r*.9).toFixed(1)}" rx="${r*.55}" ry="${r*.32}" transform="rotate(${i*60} ${(x+Math.cos(a)*r*.9).toFixed(1)} ${(y+Math.sin(a)*r*.9).toFixed(1)})"/>`}return s+`<circle cx="${x}" cy="${y}" r="${r*.28}"/>`};
    let zz='';for(let i=1;i<=36;i++)zz+=`L${(442-i*10.333).toFixed(1)} ${i%2?422:404}`;
    const ban=`M70 92H442V404${zz}Z`;
    let dia='';for(let i=0;i<9;i++){const x=104+i*38;dia+=`<path d="M${x} 126l9 11-9 11-9-11z"/>`}
    let dots='';for(let i=0;i<11;i++){const x=96+i*32;dots+=`<circle cx="${x}" cy="378" r="5"/>`}
    const cuts=`<g fill="#000">${T(256,330,196,'100','#000','#000',0)}${dia}${dots}${fl(108,184,20)}${fl(404,184,20)}<path d="M98 250q10-20 20 0q-10 20-20 0zM394 250q10-20 20 0q-10 20-20 0z"/></g>`;
    const side=(x,c,id)=>`<g transform="rotate(${x<0?8:-8} ${x+90} 60)"><path d="M${x} 52H${x+180}V270L${x+165} 285L${x+150} 270L${x+135} 285L${x+120} 270L${x+105} 285L${x+90} 270L${x+75} 285L${x+60} 270L${x+45} 285L${x+30} 270L${x+15} 285L${x} 270Z" fill="${c}"/><g fill="#ff9a1f" opacity=".8">${fl(x+(x<0?140:40),140,16)}</g></g>`;
    return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="h1" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#ffb627"/><stop offset="1" stop-color="#f07a12"/></radialGradient>
      <mask id="hm" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#000"/><path d="${ban}" fill="#fff"/>${cuts}</mask>
      <filter id="hb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
      <linearGradient id="h2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f9e"/><stop offset="1" stop-color="#e81c78"/></linearGradient></defs>
      <rect width="512" height="512" fill="url(#h1)"/>
      ${side(-120,'#1fd1c1')}${side(452,'#8e3fd0')}
      <path d="M-10 62Q256 104 522 62" fill="none" stroke="#5a2a10" stroke-width="7"/>
      <g transform="rotate(-2 256 92)">
        <g transform="translate(9 12)" opacity=".42" filter="url(#hb)"><rect width="512" height="512" fill="#7a2a00" mask="url(#hm)"/></g>
        <rect width="512" height="512" fill="url(#h2)" mask="url(#hm)"/>
        <rect x="70" y="80" width="372" height="22" fill="#c8135f"/><rect x="70" y="80" width="372" height="5" fill="#ff8cc0" opacity=".7"/>
      </g></svg>`}
  if(k==='I'){/* «La carta de lotería»: el ajolote como carta de lotería, «100» arriba y «DIJERON» abajo */
    return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="i1" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#ff5aa5"/><stop offset="1" stop-color="#a80c52"/></radialGradient>
      <clipPath id="icl"><rect x="146" y="138" width="232" height="232" rx="10"/></clipPath></defs>
      <rect width="512" height="512" fill="url(#i1)"/>
      <g opacity=".5" fill="#ffd36a"><circle cx="66" cy="86" r="8"/><circle cx="452" cy="420" r="9"/><circle cx="440" cy="96" r="6"/><circle cx="74" cy="430" r="6"/></g>
      <g transform="rotate(9 256 266)"><rect x="128" y="46" width="268" height="428" rx="22" fill="#1fd1c1" stroke="#0b5c63" stroke-width="10"/><rect x="152" y="70" width="220" height="380" rx="12" fill="none" stroke="#0e8a7f" stroke-width="6" stroke-dasharray="14 10"/></g>
      <g transform="rotate(-5 256 266)">
        <rect x="120" y="44" width="284" height="440" rx="22" fill="#5a0a30" transform="translate(6 10)" opacity=".5"/>
        <rect x="120" y="44" width="284" height="440" rx="22" fill="#fff5e2" stroke="#2a0f3a" stroke-width="10"/>
        <rect x="138" y="62" width="248" height="404" rx="12" fill="none" stroke="#e0213f" stroke-width="5"/>
        <rect x="146" y="138" width="232" height="232" rx="10" fill="${AVM.ajolote.bg}"/>
        <g clip-path="url(#icl)">${AVM.ajolote.deco||''}${art('ajolote','translate(146 138) scale(1.16)')}</g>
        <rect x="146" y="138" width="232" height="232" rx="10" fill="none" stroke="#2a0f3a" stroke-width="7"/>
        ${T(152,124,74,'100','#e0213f','#fff5e2',6,'text-anchor="start"').replace('text-anchor="middle"','')}
        ${star(352,100,20,'#ffb627')}
        ${T(262,436,58,'DIJERON','#2a0f3a','#fff5e2',4)}
      </g></svg>`}
  /* J «Las letras del juego»: el mismo logo de letras de la app (100 dorado, Familiares, dijeron) con las luces de la pantalla de inicio */
  let cf='';const cc=['#ffb627','#ff2d8a','#1fd1c1'];for(let i=0;i<12;i++){const a=i*Math.PI/6+.2,d=[196,222,236][i%3];cf+=`<circle cx="${(256+Math.cos(a)*d).toFixed(1)}" cy="${(256+Math.sin(a)*d).toFixed(1)}" r="${[9,7,8][i%3]}" fill="${cc[i%3]}"/>`}
  return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs>
    <radialGradient id="j1" cx=".18" cy=".12" r=".7"><stop offset="0" stop-color="#ff2d8a" stop-opacity=".55"/><stop offset="1" stop-color="#ff2d8a" stop-opacity="0"/></radialGradient>
    <radialGradient id="j2" cx=".85" cy=".92" r=".7"><stop offset="0" stop-color="#1fd1c1" stop-opacity=".45"/><stop offset="1" stop-color="#1fd1c1" stop-opacity="0"/></radialGradient>
    <linearGradient id="j3" x1="0" y1="100" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc42e"/><stop offset="1" stop-color="#d98a00"/></linearGradient>
    <linearGradient id="j4" x1="120" y1="0" x2="390" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="rotate(15 256 180)"><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect width="512" height="512" fill="#1a0b24"/><rect width="512" height="512" fill="url(#j1)"/><rect width="512" height="512" fill="url(#j2)"/>${cf}
    <g transform="translate(0 10)">
    ${T(256,262,212,'100','#000','#000',0,'opacity=".35" transform="translate(0 10)"')}
    ${T(256,252,212,'100','url(#j3)','#6b3f00',10)}${T(256,252,212,'100','url(#j4)','none',0)}
    ${T(256,338,84,'Familiares','#fff5f8','#2a0f3a',12)}
    ${T(256,394,58,'dijeron','#ff2d8a','#2a0f3a',10)}</g></svg>`}
