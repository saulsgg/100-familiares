/* Muestra 2 del logo (dic 2026, sin publicar): ahora con los animalitos del juego (dibujos ya aprobados de avatars.js).
   Se arma en el navegador con AVM (carga index.html). logo2(id) da el SVG de 512×512 de la opción D, E o F. */
function logo2(k){
  let N=0;const art=(id,tr)=>`<g transform="${tr}">${AVM[id].art.replace(/fg-([a-z]+)/g,(m,a)=>'fg-'+a+'-l'+k+(++N))}</g>`;
  const F="font-family:'Lilita One'",T=(x,y,s,txt,fill,st,sw)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" style="${F}" fill="${fill}" stroke="${st}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
  const rays=(cx,cy,c,n)=>{let s='';for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=a+Math.PI/n,r=700;s+=`<path d="M${cx} ${cy}L${(cx+Math.cos(a)*r).toFixed(1)} ${(cy+Math.sin(a)*r).toFixed(1)}L${(cx+Math.cos(b)*r).toFixed(1)} ${(cy+Math.sin(b)*r).toFixed(1)}Z" fill="${c}"/>`}return s};
  const bulbs=(x1,x2,y,n)=>{let s='';for(let i=0;i<n;i++){const x=x1+(x2-x1)*i/(n-1);s+=`<circle cx="${x.toFixed(1)}" cy="${y}" r="9" fill="${i%2?'#ffb627':'#fff5f8'}" stroke="#7a0c40" stroke-width="4"/>`}return s};
  if(k==='D'){/* «La familia del tablero»: tres animalitos se asoman detrás de la ficha del 100 */
    return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="d1" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#5a2378"/><stop offset="1" stop-color="#1a0b24"/></radialGradient>
      <clipPath id="dcl"><rect width="512" height="512"/></clipPath></defs><rect width="512" height="512" fill="url(#d1)"/>
      <g clip-path="url(#dcl)" opacity=".5">${rays(256,300,'rgba(255,45,138,.28)',14)}</g>
      ${art('jaguar','translate(-2 150) scale(1.02)')}${art('xolo','translate(298 150) scale(1.02)')}${art('ajolote','translate(124 92) scale(1.32)')}
      <rect x="34" y="318" width="444" height="166" rx="42" fill="#7a0c40"/><rect x="34" y="304" width="444" height="166" rx="42" fill="#ff2d8a" stroke="#b0105a" stroke-width="12"/>
      <rect x="62" y="328" width="388" height="118" rx="26" fill="#2a1238"/>${bulbs(80,432,304,9)}
      ${T(256,440,150,'100','#ffb627','#1a0b24',18)}</svg>`}
  if(k==='E'){/* «La placa del ajolote»: el ajolote en su placa redonda y un listón con el 100 */
    return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="e1" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#ff5aa5"/><stop offset="1" stop-color="#b0105a"/></radialGradient>
      <clipPath id="ecl"><circle cx="256" cy="222" r="170"/></clipPath></defs><rect width="512" height="512" fill="url(#e1)"/>
      <g opacity=".55">${rays(256,222,'rgba(255,214,120,.22)',16)}</g>
      <circle cx="256" cy="232" r="182" fill="#7a0c40"/><circle cx="256" cy="222" r="182" fill="#fff5f8"/>
      <g clip-path="url(#ecl)"><rect width="512" height="512" fill="${AVM.ajolote.bg}"/>${art('ajolote','translate(74 52) scale(1.82)')}</g>
      <circle cx="256" cy="222" r="170" fill="none" stroke="#fff5f8" stroke-width="10"/>
      <path d="M40 372l46-10v84l-46 10 22-42z" fill="#0e8a7f" stroke="#08524b" stroke-width="8" stroke-linejoin="round"/><path d="M472 372l-46-10v84l46 10-22-42z" fill="#0e8a7f" stroke="#08524b" stroke-width="8" stroke-linejoin="round"/>
      <path d="M78 352h356v100H78z" fill="#1fd1c1" stroke="#0e8a7f" stroke-width="10" stroke-linejoin="round"/>
      ${T(256,438,118,'100','#ffb627','#1a0b24',18)}</svg>`}
  /* F «El botón y sus fans»: el botón arcade rosa con el 100, y dos animalitos a los lados */
  return `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="f1" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#1fd1c1"/><stop offset="1" stop-color="#0b5c63"/></radialGradient>
    <radialGradient id="f2" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#ff8cc0"/><stop offset=".5" stop-color="#ff2d8a"/><stop offset="1" stop-color="#b0105a"/></radialGradient></defs>
    <rect width="512" height="512" fill="url(#f1)"/><g opacity=".5">${rays(256,330,'rgba(255,255,255,.12)',16)}</g>
    ${art('jaguar','translate(-30 230) scale(1.12)')}${art('xolo','translate(318 230) scale(1.12)')}
    <ellipse cx="256" cy="392" rx="170" ry="62" fill="#2a1238"/><path d="M86 330v62a170 62 0 0 0 340 0v-62z" fill="#35184a" stroke="#1a0b24" stroke-width="10"/>
    <ellipse cx="256" cy="330" rx="170" ry="62" fill="#4a1d63" stroke="#1a0b24" stroke-width="10"/>
    <path d="M118 310v-24a138 120 0 0 1 276 0v24a138 50 0 0 1-276 0z" fill="url(#f2)" stroke="#7a0c40" stroke-width="10"/>
    <path d="M160 226a110 90 0 0 1 70-50" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="14" stroke-linecap="round"/>
    ${T(256,300,128,'100','#ffb627','#1a0b24',18)}</svg>`}
