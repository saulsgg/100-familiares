/* DEMO RÁPIDA (dic 2026, no va en el juego todavía): cómo se ven juntas las parejas con «Dupla imbatible» y «Seis siete»
   en la sala de la tele. DPL.link(u1,u2,'imb'|'s67') = hilo de luz entre sus animalitos (se queda mientras estén);
   DPL.ent(u1,u2,kind) = su entrada juntos (las dos tarjetas salen al mismo tiempo). Solo SVG con stroke (sin desenfoques). */
(function(){
const NS='http://www.w3.org/2000/svg',mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const C={imb:['#1fd1c1','#ff2d8a'],s67:['#ff2d8a','#1fd1c1']};
let lay=document.getElementById('dpl');
if(!lay){lay=mk('svg',{id:'dpl'});Object.assign(lay.style,{position:'fixed',left:'0',top:'0',width:'100vw',height:'100vh',pointerEvents:'none',zIndex:'9990',overflow:'visible'});document.body.appendChild(lay)}
const av=u=>{const li=document.querySelector(`#lteams li[data-uid="${CSS.escape(u)}"]`);return li&&li.querySelector('.j-pav')};
const ctr=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2}};
/* la curva: sale de un animalito, se abre hacia afuera de la tarjeta y llega al otro */
function curve(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,s=nx>0?-1:1,k=Math.max(46,d*.42)*s;
  const c1={x:a.x+dx*.2+nx*k,y:a.y+dy*.2+ny*k},c2={x:a.x+dx*.8+nx*k,y:a.y+dy*.8+ny*k};
  const P=t=>{const u=1-t;return{x:u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y:u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y}};
  let ta=0,tb=1;while(ta<.45&&Math.hypot(P(ta).x-a.x,P(ta).y-a.y)<a.r+4)ta+=.005;while(tb>.55&&Math.hypot(P(tb).x-b.x,P(tb).y-b.y)<b.r+4)tb-=.005;
  const poly=(t0,t1)=>{let s='';const N=48;for(let i=0;i<=N;i++){const p=P(t0+(t1-t0)*i/N);s+=(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)}return s};
  return{P,ta,tb,poly,d:poly(ta,tb)}}
/* puntos de una hebra que se trenza alrededor de la curva (para «Seis siete») */
function strand(cv,ph,amp,n,t0,t1){let s='';const N=60;for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N,p=cv.P(t),q=cv.P(Math.min(1,t+.002)),dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,
  w=Math.sin(t*Math.PI)*amp*Math.sin(t*Math.PI*2*n+ph);s+=(i?'L':'M')+(p.x-dy/d*w).toFixed(1)+','+(p.y+dx/d*w).toFixed(1)}return s}
const LK=[];
function link(u1,u2,kind){const g=mk('g',{},lay),c=C[kind],id='dg'+Math.random().toString(36).slice(2,7);
  const gr=mk('linearGradient',{id,gradientUnits:'userSpaceOnUse'},mk('defs',{},g));mk('stop',{offset:'0','stop-color':c[0]},gr);mk('stop',{offset:'1','stop-color':c[1]},gr);
  const o={u1,u2,kind,g,gr,t0:performance.now(),show:1};
  if(kind==='imb'){o.halo=mk('path',{fill:'none',stroke:`url(#${id})`,'stroke-width':'16','stroke-linecap':'round',opacity:'.25'},g);
    o.mid=mk('path',{fill:'none',stroke:`url(#${id})`,'stroke-width':'6','stroke-linecap':'round',opacity:'.85'},g);
    o.core=mk('path',{fill:'none',stroke:'#fffaf0','stroke-width':'1.4','stroke-linecap':'round',opacity:'.6'},g);
    o.puls=[0,1].map(i=>mk('path',{fill:'none',stroke:'#fff','stroke-width':'5','stroke-linecap':'round','stroke-dasharray':'22 2000',opacity:'.95'},g));
    o.knot=mk('g',{},g);mk('rect',{x:'-7',y:'-7',width:'14',height:'14',rx:'3',fill:'#fff',transform:'rotate(45)'},o.knot);mk('rect',{x:'-4',y:'-4',width:'8',height:'8',rx:'2',fill:c[1],transform:'rotate(45)'},o.knot)}
  else{o.s=[0,1].map(i=>({h:mk('path',{fill:'none',stroke:c[i],'stroke-width':'9','stroke-linecap':'round',opacity:'.18'},g),m:mk('path',{fill:'none',stroke:c[i],'stroke-width':'3.2','stroke-linecap':'round'},g)}));
    o.tag=[0,1].map(i=>{const t=mk('g',{},g);mk('circle',{r:'11',fill:'#1a0b24',stroke:c[i],'stroke-width':'2.5'},t);const x=mk('text',{'text-anchor':'middle',y:'5',fill:'#fff','font-size':'14','font-weight':'900','font-family':'system-ui,sans-serif'},t);x.textContent=i?'7':'6';return t})}
  o.ring=[0,1].map(i=>mk('circle',{fill:'none',stroke:c[i],'stroke-width':'2.5',opacity:'0'},g));
  LK.push(o);return o}
function frame(now){for(const o of LK){const A=av(o.u1),B=av(o.u2);if(!A||!B){o.g.style.display='none';continue}o.g.style.display='';
    const a=ctr(A),b=ctr(B),cv=curve(a,b),T=(now-o.t0)/1000,pr=o.pr==null?1:o.pr;o.g.style.opacity=o.show;
    o.gr.setAttribute('x1',a.x);o.gr.setAttribute('y1',a.y);o.gr.setAttribute('x2',b.x);o.gr.setAttribute('y2',b.y);
    const half=(t0,t1)=>{/* el hilo se dibuja desde las dos puntas hacia el centro cuando pr<1 */};void half;
    if(o.kind==='imb'){const mt=(cv.ta+cv.tb)/2,L=pr>=1?cv.d:cv.poly(cv.ta,cv.ta+(mt-cv.ta)*pr)+cv.poly(cv.tb,cv.tb-(cv.tb-mt)*pr);
      [o.halo,o.mid,o.core].forEach(p=>p.setAttribute('d',L));
      o.puls.forEach((p,i)=>{p.setAttribute('d',cv.d);p.setAttribute('stroke',C.imb[i]);const len=p.getTotalLength(),f=((T*.55+i*.5)%1);p.setAttribute('stroke-dashoffset',String(-(i?len*(1-f):len*f)+13));p.style.opacity=pr>=1?'.95':'0'});
      const m=cv.P((cv.ta+cv.tb)/2);o.knot.setAttribute('transform',`translate(${m.x},${m.y}) scale(${(pr>=1?1:0)*(1+.18*Math.sin(T*4))}) rotate(${T*40})`);
      o.halo.setAttribute('opacity',String(.22+.08*Math.sin(T*3)))}
    else{const amp=Math.min(18,Math.hypot(b.x-a.x,b.y-a.y)*.06+8);
      o.s.forEach((s,i)=>{const A0=cv.ta,B0=cv.tb,d=pr>=1?strand(cv,i*Math.PI+T*2.2,amp,2.5,A0,B0):strand(cv,i*Math.PI+T*2.2,amp,2.5,i?B0-(B0-A0)*pr:A0,i?B0:A0+(B0-A0)*pr);s.h.setAttribute('d',d);s.m.setAttribute('d',d)});
      o.tag.forEach((t,i)=>{const f=pr>=1?(i?cv.tb-.1:cv.ta+.1)+.05*Math.sin(T*2+i*Math.PI):(i?cv.tb-(cv.tb-cv.ta)*pr*.5:cv.ta+(cv.tb-cv.ta)*pr*.5),p=cv.P(Math.max(0,Math.min(1,f)));t.setAttribute('transform',`translate(${p.x},${p.y}) scale(${pr>=1?1:1.25})`)})}
    o.ring.forEach((r,i)=>{const e=i?b:a,ph=(T*.7+i*.5)%1;r.setAttribute('cx',e.x);r.setAttribute('cy',e.y);r.setAttribute('r',String(e.r*(1.05+ph*.45)));r.setAttribute('opacity',String(pr>=1?.6*(1-ph):0))})}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
/* la entrada juntos: las tarjetas esperan escondidas, el hilo se dibuja desde los dos lados, chocan en el centro con un destello
   y la luz regresa a los dos: salen las dos tarjetas al mismo tiempo */
function ent(u1,u2,kind){const L=[u1,u2].map(u=>document.querySelector(`#lteams li[data-uid="${CSS.escape(u)}"]`));if(L.some(x=>!x))return;
  const o=LK.find(x=>x.u1===u1&&x.u2===u2)||link(u1,u2,kind),c=C[kind];o.pr=0;
  L.forEach(li=>{li.style.transition='none';li.style.opacity='0';li.style.transform='scale(.86)'});
  const t0=performance.now(),D=1100;
  const step=now=>{const k=Math.min(1,(now-t0)/D);o.pr=1-Math.pow(1-k,2.2);if(k<1){requestAnimationFrame(step);return}o.pr=1;boom()};requestAnimationFrame(step);
  function boom(){const A=av(u1),B=av(u2);if(!A||!B)return;const a=ctr(A),b=ctr(B),cq=curve(a,b),m=cq.P((cq.ta+cq.tb)/2);
    const f=mk('g',{transform:`translate(${m.x},${m.y})`},lay);[0,1].forEach(i=>mk('circle',{r:'4',fill:'none',stroke:c[i],'stroke-width':'5'},f));
    if(kind==='s67'){const t=mk('text',{'text-anchor':'middle',y:'12','font-size':'34','font-weight':'900','font-family':'system-ui,sans-serif',fill:'#fff',stroke:c[0],'stroke-width':'1.5'},f);t.textContent='67'}
    const ci=[...f.querySelectorAll('circle')];
    f.animate([{opacity:1,transform:`translate(${m.x}px,${m.y}px) scale(.4)`},{opacity:1,transform:`translate(${m.x}px,${m.y}px) scale(1.4)`,offset:.35},{opacity:0,transform:`translate(${m.x}px,${m.y}px) scale(1.9)`}],{duration:900,easing:'ease-out'}).onfinish=()=>f.remove();
    ci.forEach((x,i)=>x.animate([{r:4},{r:30+i*16}],{duration:700,easing:'ease-out',fill:'forwards'}));
    setTimeout(()=>{L.forEach((li,i)=>{li.style.opacity='';li.style.transform='';li.animate([{opacity:0,transform:'scale(.86)',filter:'brightness(2.2)'},{opacity:1,transform:'scale(1.05)',filter:'brightness(1.5)',offset:.55},{opacity:1,transform:'scale(1)',filter:'brightness(1)'}],{duration:620,easing:'ease-out'})});
      [a,b].forEach((e,i)=>{const r=mk('circle',{cx:e.x,cy:e.y,r:e.r,fill:'none',stroke:c[i],'stroke-width':'4'},lay);r.animate([{opacity:1,strokeWidth:6},{opacity:0,strokeWidth:1}],{duration:700}).onfinish=()=>r.remove();r.animate([{r:e.r},{r:e.r*2.2}],{duration:700,fill:'forwards'})})},260)}}
window.DPL={link,ent,LK};
})();
