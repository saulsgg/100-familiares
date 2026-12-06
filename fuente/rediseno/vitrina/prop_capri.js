/* PROPUESTAS de poderes nuevos para el set «Caprini» (dic 2026). No es parte del juego: se carga encima de juego.html para
   grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py capri_p fuente/rediseno/vitrina/prop_capri.js).
   Hoy Caprini solo tiene «Pulso EMP» (MVP). Aquí van 2 ideas (A y B) para cada uno de otros 4 momentos. Versión «demo»:
   que se entienda la idea; ya escogida, se afina y se pasa a FXP.capri en fuente/juego/j_fxp.js. */
(()=>{const K=__j.fxk,H=__j.fxp.capri.h,VIT=__j.vit,{kR,kP,kA,kFx,kNow,kQuake,fxLay,fxDone,fxRect,fxClone}=K;
  const C='#ff2a3a',CW='#ffe6e9',W=()=>innerWidth,Hh=()=>innerHeight;
  const ctr=el=>{const r=fxRect(el);return[r.left+r.width/2,r.top+r.height/2,r]};
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const tint=(F,END,a)=>{const v=kP(F,`width:100%;height:100%;background:radial-gradient(circle at 50% 50%,rgba(255,30,50,.04),rgba(60,0,8,${a||.45}) 75%)`);kA(v,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:END})};
  /* letrerito tipo terminal */
  const chip=(F,x,y,txt,d,dur)=>{const e=kP(F,`left:${x}px;top:${y}px;transform:translate(-50%,-50%);padding:6px 14px;border-radius:8px;background:rgba(20,0,4,.85);border:2px solid ${C};color:${CW};font:800 18px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;white-space:nowrap;box-shadow:0 0 14px ${C};opacity:0`,txt);
    kA(e,[{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.12},{opacity:1,offset:.85},{opacity:0}],{duration:dur||1400,delay:d||0,fill:'both'});return e};
  /* la ficha falla: se pone roja y brinca de lado a saltos */
  const glitch=(el,d,dur)=>{const K2=[];for(let i=0;i<=10;i++)K2.push({transform:`translate(${i%10?kR(-7,7).toFixed(1):0}px,${i%10?kR(-2,2).toFixed(1):0}px)`,filter:i%10?`sepia(1) saturate(6) hue-rotate(-38deg) brightness(${kR(.9,1.5).toFixed(2)})`:'none'});
    kA(el,K2,{duration:dur||600,delay:d||0,easing:'steps(1,end)',fill:'none'})};
  const spark=(E,x,y,n,sp)=>{for(let i=0;i<n;i++){const a=kR(0,6.28),v=kR(.3,1)*(sp||420);E.p({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:300,dr:2.2,life:kR(300,650),s:kR(3,7),a:1,fo:.6,spr:'rspark'})}};
  const ring=(F,x,y,s,d,dur,c)=>H.ring(F,x,y,c||C,d||0,dur||600,s);

  /* ============ ROBO GRANDE ============ */
  /* A «Hackeo»: las fichas robadas se llenan de código, se desarman en paquetes de datos y viajan por un rayo a tu marcador */
  function stA(B){return new Promise(res=>{const F=fxLay('pw-capri'),E=kFx(F),END=4300,[sx,sy]=ctr(B.pt[1]);tint(F,END);setTimeout(()=>{fxDone(F);res()},END);
    B.tiles.forEach((el,i)=>{const [cx,cy,r]=ctr(el),d0=250+i*170;glitch(el,d0,700);
      /* código que le corre encima */
      const cd=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;border-radius:12px;opacity:0`);
      for(let k=0;k<3;k++){const ln=kP(cd,`left:${k*r.width/3+6}px;top:0;color:${C};font:700 15px/1.05 ui-monospace,monospace;text-shadow:0 0 6px ${C};white-space:pre`,Array.from({length:14},()=>Math.random()<.5?'1':'0').join('\n'));
        kA(ln,[{transform:`translateY(${-r.height*1.2}px)`},{transform:`translateY(${r.height*.6}px)`}],{duration:900,delay:d0,easing:'linear',fill:'both'})}
      kA(cd,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:1100,delay:d0,fill:'both'});
      /* la ficha se queda «vacía» mientras sus datos viajan */
      kA(el,[{opacity:1,filter:'none'},{opacity:.35,filter:'grayscale(1) brightness(.6)',offset:.15},{opacity:.35,filter:'grayscale(1) brightness(.6)',offset:.8},{opacity:1,filter:'none'}],{duration:2400,delay:d0+700,fill:'none'});
      /* el rayo-cable y los paquetes */
      const P=H.zig(cx,cy,sx,sy,.25,5),t1=d0+700;
      for(let k=0;k<16;k++){const s=kR(8,14),q=kP(F,`width:${s}px;height:${s}px;margin:${-s/2}px 0 0 ${-s/2}px;background:${k%3?C:CW};box-shadow:0 0 10px ${C};opacity:0`),ox=kR(-r.width*.4,r.width*.4),oy=kR(-r.height*.3,r.height*.3);
        const KF=[{transform:`translate(${cx+ox}px,${cy+oy}px)`,opacity:0},{transform:`translate(${cx+ox}px,${cy+oy}px)`,opacity:1,offset:.08}];P.forEach((p,j)=>{if(j)KF.push({transform:`translate(${p[0]}px,${p[1]}px)`,opacity:1,offset:+(.1+.85*j/(P.length-1)).toFixed(3)})});KF.push({transform:`translate(${sx}px,${sy}px) scale(.3)`,opacity:0});
        kA(q,KF,{duration:1000,delay:t1+k*45,easing:'linear',fill:'both'})}
      const tb=kNow()+t1;let bt=0,Q=P;E.d((x,t)=>{const u=(t-tb)/1500;if(u<0)return true;if(u>=1)return false;if(t-bt>60){bt=t;Q=H.zig(cx,cy,sx,sy,.25,5)}H.bolt(x,Q,1.2,Math.sin(Math.PI*u)*.9);return true});
      later(F,t1+1050,()=>{spark(E,sx,sy,18);ring(F,sx,sy,240,0,500)})});
    later(F,1400,()=>chip(F,sx,sy-90,'> ACCESO CONCEDIDO',0,1900));
    later(F,1900,()=>{try{H.slices(F,B.tm[1],fxRect(B.tm[1]),0,.9,700,a=>a,x=>Math.max(0,Math.min(.999,x)),18)}catch(e){}VIT.roll(B.pt[1],40,125,B.tm[1],1400)})})}
  /* B «Imán»: un campo magnético en tu marcador jala copias de las fichas, cada vez más rápido, entre rayos */
  function stB(B){return new Promise(res=>{const F=fxLay('pw-capri'),E=kFx(F),END=4200,[sx,sy,sr]=ctr(B.tm[1]),t0=kNow();tint(F,END,.35);setTimeout(()=>{fxDone(F);res()},END);
    /* el campo: líneas de fuerza que giran alrededor del marcador */
    E.d((x,t)=>{const u=(t-t0)/3400;if(u>=1)return false;const a=Math.min(1,u*4,(1-u)*5);
      for(let i=0;i<4;i++){x.save();x.translate(sx,sy);x.rotate(t*.002*(i%2?-1:1)+i);x.setLineDash([26,12]);x.lineDashOffset=-t*.2;x.lineWidth=2.5;x.strokeStyle=`rgba(255,${60+i*30},${80+i*20},${(.65*a).toFixed(3)})`;x.beginPath();x.ellipse(0,0,sr.width*(.7+.18*i),sr.height*(1.1+.5*i),0,0,6.3);x.stroke();x.restore()}
      x.setLineDash([]);return true});
    B.tiles.forEach((el,i)=>{const [cx,cy,r]=ctr(el),d0=500+i*220;
      /* primero tiembla, como si algo la jalara */
      const K2=[];for(let k=0;k<=14;k++)K2.push({transform:`translate(${k%14?(kR(-1,1)*k*.4).toFixed(1):0}px,0)`,filter:`drop-shadow(0 0 ${k}px ${C})`});kA(el,K2,{duration:700,delay:d0-500,fill:'none'});
      later(F,d0,()=>{const c=fxClone(el,r);F.appendChild(c);const k0=c.__k||1,dx=sx-cx,dy=sy-cy;
        const KF=[];for(let k=0;k<=12;k++){const u=k/12,e=u*u*u,s=k0*(1-.82*e);KF.push({transform:`translate(${(dx*e).toFixed(1)}px,${(dy*e-Math.sin(u*Math.PI)*40).toFixed(1)}px) rotate(${(e*-14).toFixed(1)}deg) scale(${s.toFixed(3)})`,filter:`sepia(1) saturate(5) hue-rotate(-38deg) brightness(${(1+u).toFixed(2)})`,opacity:k===12?0:1})}
        c.style.transformOrigin='50% 50%';c.style.transform='none';kA(c,KF,{duration:900,easing:'linear',fill:'both'});
        const tb=kNow();let bt=0,Q=[];E.d((x,t)=>{const u=(t-tb)/900;if(u>=1)return false;const q=c.getBoundingClientRect(),px=q.left+q.width/2,py=q.top+q.height/2;if(t-bt>50){bt=t;Q=[H.zig(px,py,sx,sy,.3,5),H.zig(px,py,sx,sy,.3,5)]}Q.forEach(P=>H.bolt(x,P,1,.8));return true});
        later(F,880,()=>{spark(E,sx,sy,22,520);ring(F,sx,sy,200,0,450);kQuake([B.gm],5,220)})})});
    later(F,500+B.tiles.length*220+900,()=>VIT.roll(B.pt[1],40,125,B.tm[1],600))})}

  /* ============ GANAR SIN QUE LES ROBEN ============ */
  /* A «Cortafuegos»: un muro de hexágonos protege tu marcador; los ataques rebotan en él */
  function clA(B){return new Promise(res=>{const F=fxLay('pw-capri'),E=kFx(F),END=4000,r=fxRect(B.tm[1]),pd=34,X=r.left-pd,Y=r.top-pd,Wd=r.width+pd*2,Ht=r.height+pd*2,cx=X+Wd/2,cy=Y+Ht/2;setTimeout(()=>{fxDone(F);res()},END);
    const svg=`<svg width="${Wd}" height="${Ht}" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="vhx" width="28" height="48.5" patternUnits="userSpaceOnUse"><path d="M14 0 L28 8 L28 24 L14 32 L0 24 L0 8 Z M14 32 L14 48.5" fill="none" stroke="${C}" stroke-width="2"/></pattern></defs>
      <rect x="2" y="2" width="${Wd-4}" height="${Ht-4}" rx="26" fill="rgba(255,30,50,.12)" stroke="${CW}" stroke-width="3"/><rect x="2" y="2" width="${Wd-4}" height="${Ht-4}" rx="26" fill="url(#vhx)" opacity=".85"/></svg>`;
    const sh=kP(F,`left:${X}px;top:${Y}px;width:${Wd}px;height:${Ht}px;filter:drop-shadow(0 0 12px ${C});opacity:0`,svg);
    kA(sh,[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)',offset:.15},{opacity:.9,clipPath:'inset(0 0% 0 0)',offset:.82},{opacity:0,clipPath:'inset(0 0% 0 0)',transform:'scale(1.08)'}],{duration:END-200,fill:'both'});
    later(F,250,()=>chip(F,cx,Y-26,'CORTAFUEGOS ACTIVO',0,3000));
    /* 3 ataques desde las orillas que rebotan en el muro */
    [[0,.3],[1,.15],[.5,1]].forEach(([fx,fy],i)=>later(F,900+i*650,()=>{const x0=fx*W(),y0=fy*Hh(),a=Math.atan2(cy-y0,cx-x0),hx=cx-Math.cos(a)*Wd*.55,hy=cy-Math.sin(a)*Ht*.75,tb=kNow();
      E.d((x,t)=>{const u=(t-tb)/560;if(u>=1)return false;const P=H.zig(x0,y0,x0+(hx-x0)*Math.min(1,u*2.2),y0+(hy-y0)*Math.min(1,u*2.2),.2,5);H.bolt(x,P,2.6,1-u*.5);return true});
      later(F,230,()=>{spark(E,hx,hy,26,600);ring(F,hx,hy,150,0,420,CW);kA(sh,[{filter:`drop-shadow(0 0 12px ${C}) brightness(2.2)`},{filter:`drop-shadow(0 0 12px ${C}) brightness(1)`}],{duration:300,fill:'none'});kQuake([B.gm],6,200)})}));
    later(F,END-900,()=>{const b=B.tm[1];kA(b,[{boxShadow:`inset 0 0 0 3px #ffb627`},{boxShadow:`inset 0 0 0 3px ${CW},0 0 30px ${C}`,offset:.3},{boxShadow:`inset 0 0 0 3px #ffb627`}],{duration:900,fill:'none'})})})}
  /* B «Bloqueo total»: un candado de luz cae sobre tu marcador, se cierra con un clic y el código corre por el borde */
  function clB(B){return new Promise(res=>{const F=fxLay('pw-capri'),E=kFx(F),END=3900,r=fxRect(B.tm[1]),cx=r.left+r.width/2,cy=r.top+r.height/2,s=Math.min(190,r.height*2.6);setTimeout(()=>{fxDone(F);res()},END);tint(F,END,.3);
    const svg=`<svg viewBox="0 0 100 120" width="${s}" height="${s*1.2}" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="${CW}" stroke-width="5" stroke-linejoin="round"><path class="vsh" d="M28 54 V36 a22 22 0 0 1 44 0 V54"/><rect x="16" y="52" width="68" height="56" rx="10" fill="rgba(40,0,8,.75)"/></g>
      <circle cx="50" cy="76" r="7" fill="${C}"/><rect x="47" y="80" width="6" height="14" rx="3" fill="${C}"/></svg>`;
    const lk=kP(F,`left:${cx-s/2}px;top:${cy-s*.75}px;width:${s}px;height:${s*1.2}px;filter:drop-shadow(0 0 10px ${C}) drop-shadow(0 0 22px ${C});opacity:0`,svg),shk=lk.querySelector('.vsh');
    kA(lk,[{opacity:0,transform:'translateY(-260px) scale(.8)'},{opacity:1,transform:'translateY(0) scale(1)',offset:.22},{opacity:1,transform:'translateY(0) scale(1)',offset:.75},{opacity:0,transform:'scale(1.25)'}],{duration:END-300,easing:'cubic-bezier(.3,1.3,.5,1)',fill:'both'});
    shk.style.transform='translateY(-14px)';kA(shk,[{transform:'translateY(-14px)'},{transform:'translateY(-14px)',offset:.3},{transform:'translateY(0)',offset:.36},{transform:'translateY(0)'}],{duration:END-300,easing:'ease-in',fill:'both'});
    later(F,(END-300)*.36,()=>{ring(F,cx,cy,520,0,650);ring(F,cx,cy,300,90,550,CW);spark(E,cx,cy+10,24,480);kQuake([B.gm],7,260);chip(F,cx,r.top-40,'🔒 BLOQUEADO',0,1900)});
    /* el código que corre por el borde de tu marcador */
    const tb=kNow()+(END-300)*.36;E.d((x,t)=>{const u=(t-tb)/1600;if(u<0)return true;if(u>=1)return false;const R2={left:r.left-6,top:r.top-6,right:r.right+6,bottom:r.bottom+6,width:r.width+12,height:r.height+12};
      for(let k=0;k<2;k++){const s0=u*1.6+k*.5;H.bolt(x,H.edge(R2,s0,s0+.12,4),1.1,1-u*.5)}return true})})}

  /* ============ REMONTADA ============ */
  /* A «Reinicio»: la pantalla se apaga como tele vieja, «reiniciando…» y se prende con tu equipo arriba */
  function rmA(B){return new Promise(res=>{const F=fxLay('pw-capri'),END=4400,gr=fxRect(B.gm),cx=gr.left+gr.width/2,cy=gr.top+gr.height/2;setTimeout(()=>{fxDone(F);res()},END);
    const bk=kP(F,`left:0;top:0;width:100%;height:100%;background:#000;opacity:0`),ln=kP(F,`left:0;top:${cy-2}px;width:100%;height:4px;background:${CW};box-shadow:0 0 18px ${C},0 0 4px #fff;opacity:0`);
    /* se apaga: todo se aplasta a una raya y luego a un punto */
    kA(B.gm,[{transform:'scale(1,1)',filter:'none'},{transform:'scale(1,.01)',filter:'brightness(3)',offset:.2},{transform:'scale(1,.01)',filter:'brightness(3)',offset:.62},{transform:'scale(1,1)',filter:'brightness(1.6)',offset:.72},{transform:'scale(1,1)',filter:'none'}],{duration:3000,fill:'none'});
    kA(bk,[{opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.2},{opacity:1,offset:.62},{opacity:0,offset:.7},{opacity:0}],{duration:3000,fill:'both'});
    kA(ln,[{opacity:0,transform:'scaleX(1)'},{opacity:1,transform:'scaleX(1)',offset:.18},{opacity:1,transform:'scaleX(.004)',offset:.26},{opacity:0,transform:'scaleX(.004)',offset:.3},{opacity:0,offset:.6},{opacity:1,transform:'scaleX(1)',offset:.64},{opacity:0,transform:'scaleX(1)',offset:.7},{opacity:0}],{duration:3000,fill:'both'});
    /* reiniciando… */
    later(F,950,()=>{const t=kP(F,`left:${cx}px;top:${cy}px;transform:translate(-50%,-50%);width:440px;color:${CW};font:800 26px/1.4 ui-monospace,Menlo,monospace;text-align:left`,'> REINICIANDO SISTEMA<span class="d"></span><div style="margin-top:14px;height:16px;border:2px solid '+C+';border-radius:4px;overflow:hidden"><b style="display:block;height:100%;width:0;background:'+C+';box-shadow:0 0 12px '+C+'"></b></div>');
      kA(t,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:900,fill:'both'});kA(t.querySelector('b'),[{width:'0%'},{width:'100%'}],{duration:760,easing:'steps(9,end)',fill:'both'})});
    /* al prenderse: el marcador ya cambió y hay interferencia */
    later(F,1860,()=>{B.pt[1].textContent='260';try{H.slices(F,B.gm,fxRect(B.gm),0,.5,600,a=>a,x=>Math.max(0,Math.min(.999,x)),30)}catch(e){}H.noise(F,14,0,500,null)});
    later(F,2300,()=>{kA(B.tm[1],[{transform:'scale(1)',boxShadow:'inset 0 0 0 3px #ffb627'},{transform:'scale(1.12)',boxShadow:`inset 0 0 0 3px ${CW},0 0 34px ${C}`,offset:.3},{transform:'scale(1)',boxShadow:'inset 0 0 0 3px #ffb627'}],{duration:900});chip(F,fxRect(B.tm[1]).left+fxRect(B.tm[1]).width/2,fxRect(B.tm[1]).top-34,'¡REMONTADA!',0,1700)})})}
  /* B «Sobrecarga»: tu marcador se carga de rayos, se sobrecalienta, revienta y los números caen en lo nuevo */
  function rmB(B){return new Promise(res=>{const F=fxLay('pw-capri'),E=kFx(F),END=4300,r=fxRect(B.tm[1]),cx=r.left+r.width/2,cy=r.top+r.height/2,t0=kNow(),CH=2000;tint(F,END,.35);setTimeout(()=>{fxDone(F);res()},END);
    kA(B.tm[1],[{filter:'none'},{filter:'sepia(.6) saturate(3) hue-rotate(-38deg) brightness(1.3)',offset:.8},{filter:'brightness(3) saturate(0)'}],{duration:CH,fill:'none'});
    const K2=[];for(let k=0;k<=20;k++){const a=k/20*6;K2.push({transform:`translate(${kR(-a,a).toFixed(1)}px,${kR(-a,a).toFixed(1)}px)`})}kA(B.tm[1],K2,{duration:CH,fill:'none'});
    /* rayos que trepan por su borde, cada vez más */
    let bt=0,Bs=[];E.d((x,t)=>{const u=(t-t0)/CH;if(u>=1)return false;if(t-bt>55){bt=t;Bs=[];const n=1+Math.floor(u*6);for(let k=0;k<n;k++){const s0=Math.random();Bs.push(H.edge(r,s0,s0+.1+.1*u,6+u*10))}
        if(u>.5)for(let k=0;k<2;k++){const a=kR(0,6.28),d=r.width*kR(.4,.8);Bs.push(H.zig(cx,cy,cx+Math.cos(a)*d,cy+Math.sin(a)*d,.5,4))}}
      Bs.forEach(P=>H.bolt(x,P,1+u,.6+.4*u));return true});
    /* los números giran como tragamonedas */
    const pt=B.pt[1],iv=setInterval(()=>{if(!F.isConnected||kNow()-t0>CH+80){clearInterval(iv);return}pt.textContent=String(100+Math.floor(Math.random()*900))},70);
    later(F,CH,()=>{clearInterval(iv);pt.textContent='260';const fl=kP(F,`width:100%;height:100%;background:radial-gradient(circle at ${cx}px ${cy}px,rgba(255,246,247,.95),rgba(255,40,60,.6) 35%,rgba(80,0,10,0) 70%)`);kA(fl,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:500});
      H.wave(F,cx,cy,Math.max(W(),Hh())*1.6,0,800);ring(F,cx,cy,0,0,800);spark(E,cx,cy,60,900);kQuake([B.gm],12,500);chip(F,cx,r.top-34,'¡SOBRECARGA!',200,1600);
      kA(pt,[{transform:'scale(1.8)',color:'#fff'},{transform:'scale(1)'}],{duration:500})})})}

  /* ============ TABLERO PERFECTO ============ */
  /* A «Control total»: líneas de circuito salen del centro y conectan todas las fichas; un pulso de luz las va prendiendo */
  function pfA(B){return new Promise(res=>{const F=fxLay('pw-capri'),E=kFx(F),END=4300,gr=fxRect(B.bd),hx=gr.left+gr.width/2,hy=gr.top-18,t0=kNow();setTimeout(()=>{fxDone(F);res()},END);tint(F,END,.3);
    /* el núcleo arriba del tablero */
    const core=kP(F,`left:${hx-22}px;top:${hy-22}px;width:44px;height:44px;border-radius:9px;transform:rotate(45deg);border:3px solid ${CW};background:rgba(255,30,50,.35);box-shadow:0 0 20px ${C};opacity:0`);
    kA(core,[{opacity:0,transform:'rotate(45deg) scale(.3)'},{opacity:1,transform:'rotate(45deg) scale(1)',offset:.08},{opacity:1,transform:'rotate(225deg) scale(1)',offset:.85},{opacity:0,transform:'rotate(225deg) scale(.5)'}],{duration:END,fill:'both'});
    /* caminos en ángulo recto del núcleo a cada ficha */
    const T=B.all.map((el,i)=>{const r=fxRect(el),tx=i<4?r.right:r.left,ty=r.top+r.height/2,mx=hx+(i<4?-1:1)*(18+(i%4)*10);return{el,P:[[hx,hy],[hx,hy+12+(i%4)*6],[mx,hy+12+(i%4)*6],[mx,ty],[tx,ty]],d:300+(i%4)*260+(i<4?0:130)}});
    const len=P=>{let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s},at=(P,v)=>{let s=v*len(P);for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(s<=d){const u=s/d;return[P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u]}s-=d}return P[P.length-1]};
    E.d((x,t)=>{const tt=t-t0;if(tt>END-300)return false;x.save();x.globalCompositeOperation='lighter';x.lineJoin='round';
      T.forEach(o=>{const u=Math.max(0,Math.min(1,(tt-o.d)/700));if(!u)return;const fa=tt>END-900?Math.max(0,(END-300-tt)/600):1;
        [[12,.2],[5,.62],[2,1]].forEach(([w,a])=>{x.lineWidth=w;x.strokeStyle=`rgba(255,${w<3?215:50},${w<3?220:70},${(a*fa).toFixed(3)})`;x.beginPath();const n=24;for(let k=0;k<=n;k++){const p=at(o.P,u*k/n);k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.stroke()});
        if(u<1){const p=at(o.P,u),g=K.kSpr('rglow');x.drawImage(g,p[0]-16,p[1]-16,32,32)}
        else if(!o.hit){o.hit=1;const r=fxRect(o.el);spark(E,o.P[4][0],o.P[4][1],10,300);kA(o.el,[{filter:'none',boxShadow:''},{filter:'sepia(.5) saturate(3) hue-rotate(-38deg) brightness(1.4)',boxShadow:`inset 0 0 0 3px ${CW},0 0 18px ${C}`,offset:.2},{filter:'none',boxShadow:`inset 0 0 0 2px ${C},0 0 10px ${C}`}],{duration:END-o.d-900,fill:'none'})}});
      x.restore();return true});
    later(F,1900,()=>{chip(F,hx,hy-38,'CONTROL TOTAL',0,2000);B.all.forEach((el,i)=>kA(el,[{transform:'scale(1)'},{transform:'scale(1.06)',offset:.4},{transform:'scale(1)'}],{duration:400,delay:i*40}))})})}
  /* B «Escaneo»: un láser rojo barre el tablero y deja cada ficha marcada como «verificada» */
  function pfB(B){return new Promise(res=>{const F=fxLay('pw-capri'),END=4000,gr=fxRect(B.bd),pad=16;setTimeout(()=>{fxDone(F);res()},END);
    const X=gr.left-pad,Y=gr.top-pad,Wd=gr.width+pad*2,Ht=gr.height+pad*2,SW=1700;
    const grid=kP(F,`left:${X}px;top:${Y}px;width:${Wd}px;height:${Ht}px;background:repeating-linear-gradient(0deg,rgba(255,40,60,.16) 0 1px,transparent 1px 22px),repeating-linear-gradient(90deg,rgba(255,40,60,.16) 0 1px,transparent 1px 22px);border:2px solid rgba(255,42,58,.6);border-radius:14px;opacity:0`);
    kA(grid,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.8},{opacity:0}],{duration:END,fill:'both'});
    const las=kP(F,`left:${X-20}px;top:0;width:${Wd+40}px;height:6px;margin-top:-3px;border-radius:3px;background:linear-gradient(90deg,rgba(255,42,58,0),${CW} 12%,#fff 50%,${CW} 88%,rgba(255,42,58,0));box-shadow:0 0 18px ${C},0 0 40px ${C},0 -26px 40px rgba(255,42,58,.25)`);
    kA(las,[{transform:`translateY(${Y}px)`,opacity:0},{transform:`translateY(${Y}px)`,opacity:1,offset:.05},{transform:`translateY(${Y+Ht}px)`,opacity:1,offset:.95},{transform:`translateY(${Y+Ht}px)`,opacity:0}],{duration:SW,delay:200,easing:'linear',fill:'both'});
    B.all.forEach(el=>{const r=fxRect(el),u=(r.top+r.height/2-Y)/Ht,d=200+SW*(.05+.9*u);
      kA(el,[{filter:'none'},{filter:'brightness(1.7) sepia(.5) saturate(3) hue-rotate(-38deg)',offset:.15},{filter:'none'}],{duration:500,delay:d,fill:'none'});
      const z=14,br=kP(F,`left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px;opacity:0`,
        [[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>`<i style="position:absolute;${a?'right':'left'}:0;${b?'bottom':'top'}:0;width:${z}px;height:${z}px;border-${a?'right':'left'}:3px solid ${CW};border-${b?'bottom':'top'}:3px solid ${CW};filter:drop-shadow(0 0 4px ${C})"></i>`).join('')+
        `<b style="position:absolute;right:${-12}px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:50%;background:${C};color:#fff;font:900 16px/26px Rubik,sans-serif;text-align:center;box-shadow:0 0 10px ${C}">✓</b>`);
      kA(br,[{opacity:0,transform:'scale(1.15)'},{opacity:1,transform:'scale(1)',offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:END-d-100,delay:d,fill:'both'})});
    later(F,SW+400,()=>chip(F,gr.left+gr.width/2,Y-24,'100% · SIN ERRORES',0,1700));
    later(F,SW+300,()=>kA(B.gm,[{boxShadow:'inset 0 0 0 2px rgba(255,255,255,.06)'},{boxShadow:`inset 0 0 0 3px ${CW},0 0 40px ${C}`,offset:.3},{boxShadow:'inset 0 0 0 2px rgba(255,255,255,.06)'}],{duration:1200,fill:'none'}))})}

  /* ===== las escenas en la vitrina ===== */
  const ALL=[['Perro',30],['Gato',20],['Pájaro',14],['Pez',10],['Hámster',9],['Tortuga',7],['Conejo',6],['Iguana',4]];
  const scn=(A,pts)=>async(st,api)=>{await api.scene(api.boardHTML(A),'vs-pw');const B=api.boardEls();if(pts){B.pt[0].textContent=pts[0];B.pt[1].textContent=pts[1]}await api.wait(800);
    await st.run(B);await api.wait(700)};
  const S=(tag,cat,n,d,run,A,pts)=>({k:'pw',tag,cat,n,d,run,fn:scn(A,pts)});
  VIT.SETS.capri_p={n:'Caprini · poderes nuevos',e:'🔴',c:'#ff2a3a',c2:'#ff8a95',bg:'#14030a',bg2:'#3a0812',
    steps:[S('A','Robo grande','Hackeo','Las fichas robadas se llenan de código, se desarman en datos y viajan por un rayo a tu marcador',stA,null,[120,40]),
      S('B','Robo grande','Imán','Un campo magnético en tu marcador jala las fichas, cada vez más rápido, entre rayos',stB,null,[120,40]),
      S('A','Ganar sin que les roben','Cortafuegos','Un muro de hexágonos protege tu marcador y los ataques rebotan',clA,null,[120,300]),
      S('B','Ganar sin que les roben','Bloqueo total','Un candado de luz cae sobre tu marcador y se cierra con un clic',clB,null,[120,300]),
      S('A','Remontada','Reinicio','La pantalla se apaga como tele vieja, «reiniciando…» y se prende con tu equipo arriba',rmA,null,[200,90]),
      S('B','Remontada','Sobrecarga','Tu marcador se carga de rayos, revienta y los números caen en lo nuevo',rmB,null,[200,90]),
      S('A','Tablero perfecto','Control total','Circuitos rojos conectan todas las fichas y un pulso de luz las prende',pfA,ALL,[120,220]),
      S('B','Tablero perfecto','Escaneo','Un láser rojo barre el tablero y deja cada ficha verificada',pfB,ALL,[120,220])],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:40px">Escoge una por momento (o ninguna)</b>
      <ul class="vt-list" style="grid-template-columns:repeat(4,1fr);text-align:left;margin-top:36px">${['Robo grande','Ganar sin que les roben','Remontada','Tablero perfecto'].map((m,i)=>`<li><small>${m}</small>A · ${Sx.steps[i*2].n}<br>B · ${Sx.steps[i*2+1].n}</li>`).join('')}</ul>
      <p style="margin-top:30px;font:600 20px Rubik,sans-serif;color:rgba(255,245,248,.7)">Ya tiene: ⭐ MVP · «Pulso EMP»</p></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='🔴 Caprini · propuestas de poderes';c.querySelector('span').textContent='Cada una es una muestra rápida: la que escojas se afina';c.hidden=false;await api.wait(4500)}};
})();
