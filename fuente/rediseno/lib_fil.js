/* herramientas para kaijus «filosos» (muestras): siluetas con picos, sombras de corte duro (tipo cómic),
   pelo en mechones y líneas de tinta. Se usa junto con lib_sil.js. Sintaxis de Chrome 79. */
/* punto dentro de un polígono */
function pip(L,p){let c=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const a=L[i],b=L[j];if(((a[1]>p[1])!==(b[1]>p[1]))&&(p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]+1e-9)+a[0]))c=!c}return c}
function sarea(L){let a=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2}
/* curva cerrada suave por los puntos (Catmull-Rom) */
function crc(L,n){n=n||8;const N=L.length,o=[];for(let i=0;i<N;i++){const a=L[(i-1+N)%N],b=L[i],c=L[(i+1)%N],d=L[(i+2)%N];
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);o.push([f(0),f(1)])}}return o}
/* tubo como lista de puntos (para picarle la orilla) */
function capPts(c,p,dir,steps){const r=Math.hypot(p[0]-c[0],p[1]-c[1]),a0=Math.atan2(p[1]-c[1],p[0]-c[0]),am=Math.atan2(dir[1],dir[0]);let d=am-a0;
  while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const sg=d>0?1:-1,o=[];for(let k=1;k<steps;k++){const a=a0+sg*Math.PI*k/steps;o.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r])}return o}
function tubeL(P,W,n){const t=tube(P,W,n||10),N=t.S.length;
  return t.A.concat(capPts(t.S[N-1],t.A[N-1],t.T[N-1],8),t.B.slice().reverse(),capPts(t.S[0],t.B[0],[-t.T[0][0],-t.T[0][1]],8))}
/* mezcla de una lista cerrada con picos en la orilla: o.step (distancia entre picos), o.len(p,n) largo (0 = sin pico),
   o.down (cuánto se inclinan hacia abajo, 0-1), o.w (ancho de la base) */
function jag(L,o){const s=sarea(L)>0?1:-1,out=[];let per=0;const seg=[];
  for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);seg.push(l);per+=l}
  let acc=0,next=rr(o.step*.4,o.step);
  for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length],l=seg[i];if(l<1e-6)continue;const tx=(q[0]-p[0])/l,ty=(q[1]-p[1])/l,nx=ty*s,ny=-tx*s;
    out.push(p);let d=0;
    while(acc+(l-d)>=next){d+=next-acc;acc=0;const b=[p[0]+tx*d,p[1]+ty*d],len=o.len(b,[nx,ny]);next=rr(o.step*.6,o.step*1.25);
      if(len>0){const w=(o.w||.45)*len*rr(.7,1.2),dn=o.down||0;let ux=nx*(1-dn),uy=ny*(1-dn)+dn;const ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
        const tip=[b[0]+ux*len+tx*len*rr(-.15,.25),b[1]+uy*len+ty*len*rr(-.15,.25)];
        out.push([b[0]-tx*w*.5,b[1]-ty*w*.5],tip,[b[0]+tx*w*.5,b[1]+ty*w*.5])}}
    acc+=l-d}
  return out}
/* mechones de pelo (hojitas afiladas) dentro de un polígono: o.n, o.len, o.w, o.ang(p) dirección en grados,
   o.ok(p) condición extra */
function strands(L,o){let s='',tries=0,k=0;const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  while(k<o.n&&tries<o.n*40){tries++;const p=[rr(x0,x1),rr(y0,y1)];if(!pip(L,p)||(o.ok&&!o.ok(p)))continue;k++;
    const a=(o.ang(p)+rr(-12,12))*Math.PI/180,len=o.len*rr(.6,1.3),w=o.w*rr(.7,1.3),dx=Math.cos(a),dy=Math.sin(a),px=-dy,py=dx,bend=rr(-.25,.25)*len;
    const b1=[p[0]+px*w/2,p[1]+py*w/2],b2=[p[0]-px*w/2,p[1]-py*w/2],tip=[p[0]+dx*len+px*bend*.4,p[1]+dy*len+py*bend*.4],c=[p[0]+dx*len*.55+px*bend,p[1]+dy*len*.55+py*bend];
    s+=`M${pt(b1)}Q${pt([c[0]+px*w*.3,c[1]+py*w*.3])} ${pt(tip)}Q${pt([c[0]-px*w*.3,c[1]-py*w*.3])} ${pt(b2)}Z`}
  return s}
/* lado que mira a la luz: el punto está dentro, pero un poco más hacia la luz ya está fuera */
const litSide=(L,lx,ly,d)=>p=>!pip(L,[p[0]-lx*d,p[1]-ly*d]);
/* trazo de tinta que se adelgaza en las puntas */
function taper(P,w,n){const S=cr(P,n||10),N=S.length,A=[],B=[];for(let i=0;i<N;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const t=i/(N-1),ww=w*Math.sin(Math.PI*Math.min(1,Math.max(0,t)))*.5+.15;A.push([S[i][0]+dy*ww,S[i][1]-dx*ww]);B.push([S[i][0]-dy*ww,S[i][1]+dx*ww])}
  return 'M'+A.map(pt).join('L')+'L'+B.reverse().map(pt).join('L')+'Z'}
const dP=L=>'M'+L.map(pt).join('L')+'Z';
/* sombreado de corte duro: banda media + filo brillante del lado de la luz y rebote cálido del otro lado.
   Las bandas se «despeinan» con ruido estirado (mechones) para que el corte no sea liso. */
function TOON(id,o){/* o.b = bandas [dx,dy,color,opacidad,despeinado] de la más ancha a la más fina */
  const r=(n,b)=>`<feOffset in="ba" dx="${b[0]}" dy="${b[1]}" result="o${n}"/><feComposite in="ba" in2="o${n}" operator="arithmetic" k2="1" k3="-1" result="d${n}"/>
  <feComponentTransfer in="d${n}" result="c${n}"><feFuncA type="discrete" tableValues="0 1 1 1"/></feComponentTransfer>
  ${b[4]?`<feDisplacementMap in="c${n}" in2="nz" scale="${b[4]}" xChannelSelector="R" yChannelSelector="G" result="e${n}"/>`:`<feOffset in="c${n}" result="e${n}"/>`}
  <feComposite in="e${n}" in2="SourceAlpha" operator="in" result="m${n}"/><feFlood flood-color="${b[2]}" flood-opacity="${b[3]==null?1:b[3]}"/><feComposite in2="m${n}" operator="in" result="L${n}"/>`;
  return `<filter id="tn${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="${o.s||1.2}" result="ba"/>
  <feTurbulence type="fractalNoise" baseFrequency="${o.hf||'0.18 0.03'}" numOctaves="2" seed="${o.seed||4}" result="nz"/>
  ${o.b.map((b,n)=>r(n,b)).join('')}
  <feMerge><feMergeNode in="SourceGraphic"/>${o.b.map((b,n)=>`<feMergeNode in="L${n}"/>`).join('')}</feMerge></filter>`}
/* placas (celdas de Voronoi) para piel de roca o escamas grandes */
function clipHP(Q,m,n){const out=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],da=(a[0]-m[0])*n[0]+(a[1]-m[1])*n[1],db=(b[0]-m[0])*n[0]+(b[1]-m[1])*n[1];
  if(da<=0)out.push(a);if((da<0&&db>0)||(da>0&&db<0)){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
function voro(L,g,j,sx){sx=sx||1;const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),S=[];let row=0;
  for(let y=y0-g;y<=y1+g;y+=g*.86,row++)for(let x=x0-g+(row%2)*g*sx*.5;x<=x1+g;x+=g*sx){const p=[x+rr(-j,j)*g*sx,y+rr(-j,j)*g];
    if(pip(L,p)||pip(L,[p[0]+g,p[1]])||pip(L,[p[0]-g,p[1]])||pip(L,[p[0],p[1]+g])||pip(L,[p[0],p[1]-g]))S.push(p)}
  return S.map(s=>{let Q=[[s[0]-2*g*sx,s[1]-2*g],[s[0]+2*g*sx,s[1]-2*g],[s[0]+2*g*sx,s[1]+2*g],[s[0]-2*g*sx,s[1]+2*g]];
    S.forEach(n=>{if(n===s)return;const dx=n[0]-s[0],dy=n[1]-s[1];if(Math.abs(dx)>3*g*sx||Math.abs(dy)>3*g)return;Q=clipHP(Q,[(s[0]+n[0])/2,(s[1]+n[1])/2],[dx,dy])});return{s,Q}})}
/* orillas de cada placa: las que miran a la luz (un poquito hacia adentro) y las del otro lado */
function cellLines(cells,lx,ly,ins){let hi='',lo='',all='';cells.forEach(c=>{const Q=c.Q,N=Q.length;if(N<3)return;let cx=0,cy=0;Q.forEach(p=>{cx+=p[0];cy+=p[1]});cx/=N;cy/=N;
  const s=sarea(Q)>0?1:-1;all+=dP(Q);
  for(let i=0;i<N;i++){const a=Q[i],b=Q[(i+1)%N],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=dy/l*s,ny=-dx/l*s,f=nx*lx+ny*ly,
    ia=[a[0]+(cx-a[0])*ins,a[1]+(cy-a[1])*ins],ib=[b[0]+(cx-b[0])*ins,b[1]+(cy-b[1])*ins];
    if(f>.3)hi+=`M${pt(ia)}L${pt(ib)}`;else if(f<-.3)lo+=`M${pt(ia)}L${pt(ib)}`}});return{hi,lo,all}}
