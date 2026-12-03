/* herramientas para dibujar kaijus en silueta (solo muestras; mismas que lava3.html) */
let SEED=11;const rnd=()=>{SEED=(SEED*16807)%2147483647;return (SEED-1)/2147483646},rr=(a,b)=>a+rnd()*(b-a);
const f1=v=>Math.round(v*10)/10,pt=p=>f1(p[0])+' '+f1(p[1]);
function cr(P,n){const o=[],p=[P[0],...P,P[P.length-1]];
  for(let i=1;i<p.length-2;i++){const a=p[i-1],b=p[i],c=p[i+1],d=p[i+2];
    for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3);o.push([f(0),f(1)])}}
  o.push(P[P.length-1]);return o}
function lerpA(A,t){const k=t*(A.length-1),i=Math.min(A.length-2,Math.floor(k)),u=k-i;return A[i]+(A[i+1]-A[i])*u}
/* tubo con grosor variable a lo largo de una curva: A = lado izquierdo del recorrido */
function tube(P,W,n){n=n||14;const S=cr(P,n),N=S.length,A=[],B=[],T=[];
  for(let i=0;i<N;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=lerpA(W,i/(N-1))/2;
    A.push([S[i][0]+dy*w,S[i][1]-dx*w]);B.push([S[i][0]-dy*w,S[i][1]+dx*w]);T.push([dx,dy])}
  const d='M'+A.map(pt).join('L')+'L'+B.slice().reverse().map(pt).join('L')+'Z';
  /* puntas redondas como piezas aparte (si van en el mismo trazo, al encimarse hacen hoyos) */
  const w0=W[0]/2,w1=W[W.length-1]/2;let caps='';if(w0>3)caps+=`<circle cx="${f1(S[0][0])}" cy="${f1(S[0][1])}" r="${f1(w0)}"/>`;if(w1>3)caps+=`<circle cx="${f1(S[N-1][0])}" cy="${f1(S[N-1][1])}" r="${f1(w1)}"/>`;
  return{d,A,B,S,T,caps,svg:`<path d="${d}"/>`+caps}}
const P=t=>typeof t==='string'?`<path d="${t}"/>`:t.svg;
const ell=(x,y,rx,ry,r)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r||0} ${x} ${y})"/>`;
const poly=(L,a)=>`<path d="M${L.map(pt).join('L')}Z" ${a||''}/>`;
const rot=(p,c,a)=>{const s=Math.sin(a*Math.PI/180),k=Math.cos(a*Math.PI/180),x=p[0]-c[0],y=p[1]-c[1];return[c[0]+x*k-y*s,c[1]+x*s+y*k]};
const add=(a,b,k)=>[a[0]+b[0]*(k==null?1:k),a[1]+b[1]*(k==null?1:k)];
/* garras: triángulos curvos que salen de un punto hacia una dirección */
function claws(x,y,ang,n,len,gap){let s='';for(let i=0;i<n;i++){const a=(ang+(i-(n-1)/2)*gap)*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),px=-dy,py=dx,b=len*.22;
  const p0=[x+px*b,y+py*b],p1=[x-px*b,y-py*b],tip=[x+dx*len+px*len*.18,y+dy*len+py*len*.18],c=[x+dx*len*.6+px*len*.32,y+dy*len*.6+py*len*.32];
  s+=`<path d="M${pt(p0)}Q${pt(c)} ${pt(tip)}Q${pt([x+dx*len*.45,y+dy*len*.45])} ${pt(p1)}Z"/>`}return s}
/* cristales que salen del lomo: a lo largo de una línea, hacia afuera (lado izquierdo del recorrido) */
function crystals(line,o){const S=cr(line,12),N=S.length;let out='',fx='';const L=[];
  for(let k=0;k<o.n;k++){const t=o.t0+(o.t1-o.t0)*(k/(o.n-1)),i=Math.round(t*(N-1)),a=S[Math.max(0,i-1)],b=S[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    let nx=dy,ny=-dx;if(o.side<0){nx=-nx;ny=-ny}const h=o.h(t)*(1+rr(-.12,.12)),bw=h*(o.bw||.24),tl=(o.tilt||22)+rr(-6,6);
    /* con o.hit: busca la orilla de verdad de la silueta a lo largo de la normal */
    let base=S[i];if(o.hit){let q=add(S[i],[nx,ny],-60),k2=0;if(!o.hit(q)){while(k2<60&&!o.hit(q)){q=add(q,[nx,ny],-3);k2++}}
      k2=0;while(k2<120&&o.hit(add(q,[nx,ny],2))){q=add(q,[nx,ny],2);k2++}base=q}
    const ax=rot([nx,ny],[0,0],tl*(o.side<0?-1:1)*(o.flip?-1:1)),px=-ax[1],py=ax[0],c=add(base,[nx,ny],-(o.inset||14));
    const sh=(hh,ww,off,tw)=>{const a2=rot(ax,[0,0],tw),p2=[-a2[1],a2[0]],cc=add(c,[px,py],off);
      const base1=add(cc,p2,-ww),base2=add(cc,p2,ww),m1=add(add(cc,a2,hh*.58),p2,-ww*.8),tip=add(add(cc,a2,hh),p2,ww*.12),m2=add(add(cc,a2,hh*.66),p2,ww*.62);
      const fac=[add(cc,p2,-ww*.15),add(add(cc,a2,hh*.6),p2,-ww*.18),tip,add(add(cc,a2,hh*.62),p2,ww*.4),add(cc,p2,ww*.45)];
      return{o:[base1,m1,tip,m2,base2],f:fac,tip}};
    const parts=[sh(h,bw,0,0)];if(h>34){parts.push(sh(h*.55,bw*.55,bw*.85,16));if(rnd()<.6)parts.push(sh(h*.42,bw*.45,-bw*.9,-14))}
    L.push({t,parts});}
  return L}
function crystalSVG(L,col){let back='',front='';L.forEach(c=>c.parts.forEach(p=>{back+=poly(p.o);front+=poly(p.o,`fill="${col[0]}"`)+poly(p.f,`fill="${col[1]}"`)+`<circle cx="${f1(p.tip[0])}" cy="${f1(p.tip[1])}" r="2.4" fill="${col[2]}"/>`}));return{back,front}}
function hitTester(bodySvg){const d=document.createElement('div');d.style.cssText='position:absolute;left:-9999px;top:0;width:1280px;height:720px';
  d.innerHTML=`<svg width="1280" height="720" viewBox="0 0 1280 720">${bodySvg}</svg>`;document.body.appendChild(d);
  const els=[...d.querySelectorAll('path,ellipse,circle')],M=els.map(e=>e.getCTM().inverse());
  const f=p=>els.some((e,i)=>{const q=new DOMPoint(p[0],p[1]).matrixTransform(M[i]);return e.isPointInFill(q)});f.done=()=>d.remove();return f}
/* grietas de magma: caminitos que se ramifican */
function cracks(n,box,len){let d='';for(let k=0;k<n;k++){let x=rr(box[0],box[2]),y=rr(box[1],box[3]),a=rr(0,6.28);d+=`M${f1(x)} ${f1(y)}`;
  for(let s=0;s<len;s++){a+=rr(-.9,.9);x+=Math.cos(a)*rr(8,16);y+=Math.sin(a)*rr(8,16);d+=`L${f1(x)} ${f1(y)}`;
    if(rnd()<.18){let bx=x,by=y,ba=a+rr(-1.6,1.6);d+=`M${f1(bx)} ${f1(by)}`;for(let j=0;j<4;j++){ba+=rr(-.8,.8);bx+=Math.cos(ba)*rr(6,12);by+=Math.sin(ba)*rr(6,12);d+=`L${f1(bx)} ${f1(by)}`}d+=`M${f1(x)} ${f1(y)}`}}}return d}
function embers(n,box,cols,rmax,streak){let s='';for(let i=0;i<n;i++){const x=rr(box[0],box[2]),y=rr(box[1],box[3]),r=rr(.6,rmax),c=cols[i%cols.length];
  if(streak&&rnd()<.35){const l=rr(6,18),a=rr(-2.2,-1.2);s+=`<path d="M${f1(x)} ${f1(y)}l${f1(Math.cos(a)*l)} ${f1(Math.sin(a)*l)}" stroke="${c}" stroke-width="${f1(r*.9)}" stroke-linecap="round" opacity="${f1(rr(.5,1))}"/>`}
  else s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" opacity="${f1(rr(.45,1))}"/>`}return s}
function city(x0,x1,yb,hmin,hmax,win,seed){SEED=seed||5;let s='',w='';let x=x0;while(x<x1){const bw=rr(16,46),bh=rr(hmin,hmax);s+=`<rect x="${f1(x)}" y="${f1(yb-bh)}" width="${f1(bw)}" height="${f1(bh+40)}"/>`;
  if(rnd()<.25)s+=`<rect x="${f1(x+bw*.4)}" y="${f1(yb-bh-rr(8,20))}" width="2" height="20"/>`;
  for(let wy=yb-bh+6;wy<yb-4;wy+=9)for(let wx=x+4;wx<x+bw-5;wx+=7)if(rnd()<win)w+=`<rect x="${f1(wx)}" y="${f1(wy)}" width="3" height="4"/>`;x+=bw+rr(0,6)}return{s,w}}
/* filtros: luz de borde (del lado de la luz + un hilito alrededor), halo y humo */
function FX(id,o){return `<filter id="rim${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feOffset in="SourceAlpha" dx="${o.dx}" dy="${o.dy}" result="of"/><feComposite in="SourceAlpha" in2="of" operator="out" result="r1"/><feGaussianBlur in="r1" stdDeviation="${o.rb||1.4}" result="r1b"/>
  <feFlood flood-color="${o.rim}"/><feComposite in2="r1b" operator="in" result="rc"/>
  <feMorphology in="SourceAlpha" operator="erode" radius="${o.er||1.6}" result="er"/><feComposite in="SourceAlpha" in2="er" operator="out" result="r2"/>
  <feFlood flood-color="${o.rim2||o.rim}" flood-opacity="${o.r2o||.45}"/><feComposite in2="r2" operator="in" result="rc2"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rc2"/><feMergeNode in="rc"/><feMergeNode in="rc"/></feMerge></filter>
 <filter id="rimD${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feOffset in="SourceAlpha" dx="${o.dx}" dy="${o.dy}" result="of"/><feComposite in="SourceAlpha" in2="of" operator="out" result="r1"/><feGaussianBlur in="r1" stdDeviation="${o.rb||1.4}" result="r1b"/>
  <feFlood flood-color="${o.rim}"/><feComposite in2="r1b" operator="in" result="rc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rc"/></feMerge></filter>
 <filter id="ero${id}"><feMorphology operator="erode" radius="3"/></filter>
 <mask id="mk${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720"><rect width="1280" height="720" fill="#fff"/><use href="#bd${id}" fill="#000" filter="url(#ero${id})"/></mask>
 <filter id="halo${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${o.hd||6}"/><feGaussianBlur stdDeviation="${o.hb||22}"/>
  <feColorMatrix type="matrix" values="0 0 0 0 ${o.hc[0]}  0 0 0 0 ${o.hc[1]}  0 0 0 0 ${o.hc[2]}  0 0 0 ${o.ho||.9} 0"/></filter>`}
const GLOW=`<filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
 <filter id="gl2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="22"/></filter>
 <filter id="gl3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
 <filter id="em" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
function SMOKE(id,fq,oct,seed,k,b){return `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${fq}" numOctaves="${oct}" seed="${seed}"/>
  <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${b}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`}
/* ojo rasgado (sin ojos redondos): almendra delgada inclinada */
function eye(x,y,len,h,ang,col){const a=ang*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),px=-dy,py=dx;const p0=[x-dx*len/2,y-dy*len/2],p1=[x+dx*len/2,y+dy*len/2];
  const d=`M${pt(p0)}Q${pt([x+px*h*-1.4,y+py*h*-1.4])} ${pt(p1)}Q${pt([x+px*h*.9,y+py*h*.9])} ${pt(p0)}Z`;
  return{glow:`<path d="${d}" fill="${col[0]}" filter="url(#gl)" transform="translate(0 0)"/><path d="${d}" fill="${col[0]}" filter="url(#gl2)" opacity=".8"/>`,core:`<path d="${d}" fill="${col[1]}"/><path d="M${pt(add(p0,[dx,dy],len*.25))}L${pt(add(p1,[dx,dy],-len*.2))}" stroke="${col[2]}" stroke-width="${f1(h*.5)}" stroke-linecap="round"/>`}}
/* volumen para que se vea el cuerpo (no solo la silueta): cada pieza se aclara en la orilla que mira a la luz,
   lleva textura en relieve y se oscurece hacia adentro */
function VOL(id,o){return `<filter id="vol${id}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="${o.b||9}" result="bl"/><feOffset in="bl" dx="${o.dx}" dy="${o.dy}" result="blo"/>
  <feComposite in="SourceAlpha" in2="blo" operator="arithmetic" k2="1" k3="-1" result="edge"/>
  <feFlood flood-color="${o.c}" flood-opacity="${o.o||.8}"/><feComposite in2="edge" operator="in" result="lit"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="${o.b2||16}" result="bl2"/><feComposite in="SourceAlpha" in2="bl2" operator="arithmetic" k2="1" k3="-1" result="e2"/>
  <feFlood flood-color="${o.c2||o.c}" flood-opacity="${o.o2||.35}"/><feComposite in2="e2" operator="in" result="lit2"/>
  <feTurbulence type="fractalNoise" baseFrequency="${o.tf||.05}" numOctaves="3" seed="${o.seed||3}" result="n"/>
  <feDiffuseLighting in="n" surfaceScale="${o.ts||2.4}" lighting-color="#ffffff" result="dl"><feDistantLight azimuth="${o.az||225}" elevation="${o.el||52}"/></feDiffuseLighting>
  <feComposite in="dl" in2="SourceAlpha" operator="in" result="tx"/><feBlend in="SourceGraphic" in2="tx" mode="multiply" result="base"/>
  <feMerge><feMergeNode in="base"/><feMergeNode in="lit2"/><feMergeNode in="lit"/></feMerge></filter>`}
