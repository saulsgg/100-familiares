/* DEMO (dic 2026, sin publicar): entrada nueva de las letras «Atemporal». Se conserva el rebobinado (cada letra regresa
   volteada, con sus ecos, de la última a la primera), pero ya no salen girando de la nada: primero aparece toda la
   palabra CONGELADA en gris, quieta a media explosión; luego, letra por letra (de la última a la primera), se descongela
   (le regresa el color con un destello turquesa) justo cuando empieza a rebobinar a su lugar. Al final, el destello de
   siempre. Para ponerla en el juego: reemplazar wrAtmIn en logros.js. */
function wrAtmIn2(box,snd){let cs=[].slice.call(box.querySelectorAll('.l2-c i'));if(!cs.length)cs=[].slice.call(box.querySelectorAll('.l2-c'));const n=cs.length;if(!n)return 0;
  const R=(a,b)=>a+Math.random()*(b-a),fx=v=>+(+v).toFixed(2),RD=Math.PI/180,st=Math.min(70,n>1?1500/(n-1):70),d=950,HOLD=520,IN=170;let end=0;
  cs.forEach((el,i)=>{const dl=HOLD+Math.round((n-1-i)*st),a=R(-.9,.9)+(Math.random()<.5?0:Math.PI),dist=R(1.5,2.4),ox=Math.cos(a)*dist,oy=Math.sin(a)*dist*.6,cv=R(.35,.6)*(Math.random()<.5?-1:1),r0=R(18,40)*(Math.random()<.5?-1:1);
    const echo=(x,y,r,s,o)=>{if(o<=0)return '0 0 5px rgba(143,246,255,.9),0 0 14px rgba(67,214,239,.55)';const t=-r*RD,lx=(x*Math.cos(t)-y*Math.sin(t))*s,ly=x*Math.sin(t)+y*Math.cos(t),k=.32;
      return `${fx(lx*k)}em ${fx(ly*k)}em 0 rgba(143,246,255,${o}),${fx(lx*k*2)}em ${fx(ly*k*2)}em 0 rgba(143,246,255,${fx(o/2)}),0 0 5px rgba(143,246,255,.9)`};
    const T=dl+d,tf=(x,y,r,s,sc)=>`translate(${fx(x)}em,${fx(y)}em) rotate(${fx(r)}deg) scaleX(${s}) scale(${sc})`,GR='0 0 0 rgba(0,0,0,0),0 0 0 rgba(0,0,0,0),0 0 0 rgba(0,0,0,0)';
    /* congelada (gris y quieta) → se descongela y rebobina a su lugar */
    const kf=[{opacity:0,transform:tf(ox,oy,r0,-1,1.2),filter:'grayscale(1) brightness(.75)',textShadow:GR,offset:0},
      {opacity:.92,transform:tf(ox,oy,r0,-1,1.12),filter:'grayscale(1) brightness(.75)',textShadow:GR,offset:IN/T},
      {opacity:.92,transform:tf(ox,oy,r0,-1,1.12),filter:'grayscale(1) brightness(.75)',textShadow:GR,offset:dl/T,easing:'ease-out'},
      {opacity:1,transform:tf(ox*1.06,oy*1.06,r0*1.05,-1,1.18),filter:'grayscale(0) brightness(2.1)',textShadow:echo(ox,oy,r0,-1,.5),offset:(dl+d*.12)/T,easing:'cubic-bezier(.55,0,.85,.45)'},
      {opacity:1,transform:tf(ox*.5-oy*cv,oy*.5+ox*cv,r0*.45,-1,1.12),filter:'grayscale(0) brightness(1.6)',textShadow:echo(ox*.5-oy*cv,oy*.5+ox*cv,r0*.45,-1,.45),offset:(dl+d*.45)/T,easing:'cubic-bezier(.4,0,.6,1)'},
      {opacity:1,transform:tf(ox*.1,oy*.1,r0*.08,-1,1.06),filter:'grayscale(0) brightness(1.4)',textShadow:echo(ox*.1,oy*.1,r0*.08,-1,.25),offset:(dl+d*.72)/T,easing:'ease-out'},
      {opacity:1,transform:tf(0,0,0,1,1.18),filter:'grayscale(0) brightness(2.3)',textShadow:echo(0,0,0,1,0),offset:(dl+d*.84)/T},
      {opacity:1,transform:tf(0,0,0,1,1),filter:'grayscale(0) brightness(1)',textShadow:echo(0,0,0,1,0),offset:1}];
    try{el.animate(kf,{duration:T,fill:'backwards'})}catch(e){}if(snd)setTimeout(snd,dl+d*.84);end=Math.max(end,T)});
  cs.forEach((el,i)=>{try{el.animate([{filter:'brightness(1)'},{filter:'brightness(2.4)',textShadow:'0 0 8px #fff,0 0 22px rgba(143,246,255,1)',offset:.35},{filter:'brightness(1)'}],{duration:340,delay:end+60+i*45})}catch(e){}});
  return end+60+n*45+340}
