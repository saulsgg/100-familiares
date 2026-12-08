/* DEMO RÁPIDA del set «Holograma» (premio del podio de diciembre 2026). No es parte del juego: se carga encima de juego.html
   para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py holo fuente/rediseno/vitrina/prop_holo.js).
   El dueño aprobó la lista de piezas (8 dic 2026) y pidió primero una demo rápida de 3: la entrada «Proyección», las letras
   «Impresión holográfica» y el robo grande «Copia pirata». Idea del set: una ciudad de noche donde todo es luz proyectada
   (drones, rejillas de luz, anuncios que flotan), en azul eléctrico y amarillo neón. Sin Navidad y sin personajes.
   Versión «demo»: que se entienda la idea; si le late, se afina y se pasa al juego (FXP.holo en fuente/juego/j_fxp.js). */
(()=>{const VIT=__j.vit,K=__j.fxk,{kR,kP,kA,fxLay,fxDone,fxRect,fxClone}=K;
  const C='#2f8cff',CL='#9fd4ff',CW='#e6f6ff',Y='#ffe14d';
  const later=(F,ms,f)=>setTimeout(()=>{if(F.isConnected)try{f()}catch(e){console.warn(e)}},ms);
  const W8=ms=>VIT.wait(ms);
  const HOLO='sepia(1) saturate(5) hue-rotate(178deg) brightness(1.2)';
  const SCAN=`repeating-linear-gradient(0deg,rgba(160,215,255,.30) 0 2px,transparent 2px 5px)`;
  /* un dron: puntito amarillo con halo azul y su aro */
  const drone=(F,x,y)=>{const d=kP(F,`left:${x}px;top:${y}px;width:0;height:0`);
    kP(d,`left:-13px;top:-5px;width:26px;height:10px;border-radius:50%;border:2px solid ${CL};box-shadow:0 0 8px ${C}`);
    kP(d,`left:-5px;top:-5px;width:10px;height:10px;border-radius:50%;background:${Y};box-shadow:0 0 6px ${Y},0 0 16px ${C},0 0 28px ${C}`);return d};
  const fly=(d,P,dur,delay,ez)=>kA(d,P.map((p,i)=>({transform:`translate(${p[0]}px,${p[1]}px)`,offset:i/(P.length-1)})),{duration:dur,delay:delay||0,easing:ez||'ease-in-out',fill:'both'});
  /* el cono de luz que proyecta un dron hacia abajo (de un punto a un rectángulo) */
  const cone=(F,x,y,r,d,dur)=>{const L=Math.min(x,r.left),R2=Math.max(x,r.right),T=y,B=r.bottom,w=R2-L,h=B-T;
    const p=`${(x-L)/w*100}% 0%,${(x-L)/w*100}% 0%,${(r.right-L)/w*100}% ${(r.top-T)/h*100}%,${(r.right-L)/w*100}% 100%,${(r.left-L)/w*100}% 100%,${(r.left-L)/w*100}% ${(r.top-T)/h*100}%`;
    const e=kP(F,`left:${L}px;top:${T}px;width:${w}px;height:${h}px;clip-path:polygon(${p});background:linear-gradient(180deg,rgba(159,212,255,.34),rgba(47,140,255,.07));opacity:0`);
    kA(e,[{opacity:0},{opacity:1,offset:.12},{opacity:.7,offset:.3},{opacity:1,offset:.45},{opacity:.85,offset:.8},{opacity:0}],{duration:dur,delay:d,fill:'both'});return e};
  /* letrerito de holograma */
  const chip=(F,x,y,txt,d,dur)=>{const e=kP(F,`left:${x}px;top:${y}px;transform:translate(-50%,-50%);padding:6px 14px;border-radius:6px;background:rgba(5,20,50,.8);border:2px solid ${CL};color:${CW};font:800 17px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;white-space:nowrap;box-shadow:0 0 12px ${C};opacity:0`,txt);
    kA(e,[{opacity:0,transform:'translate(-50%,-50%) scaleY(.1)'},{opacity:1,transform:'translate(-50%,-50%) scaleY(1)',offset:.1},{opacity:.6,offset:.14},{opacity:1,offset:.18},{opacity:1,offset:.85},{opacity:0,transform:'translate(-50%,-50%) scaleY(.1)'}],{duration:dur||1400,delay:d||0,fill:'both'});return e};
  /* barrido amarillo que pasa encima de algo cuando ya quedó */
  const sweep=(F,r,d,dur)=>{const s=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;border-radius:8px`),b=kP(s,`left:0;top:0;width:60px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,225,77,.85),transparent);opacity:0`);
    kA(b,[{transform:'translateX(-70px)',opacity:1},{transform:`translateX(${r.width+10}px)`,opacity:1}],{duration:dur||500,delay:d||0,easing:'ease-in-out',fill:'both'});return s};

  /* ============ LETRAS «Impresión holográfica» ============ */
  /* cada letra se imprime de abajo hacia arriba con una barrita de luz, en azul de holograma con rejilla; al final un barrido
     amarillo y la palabra se queda de su color */
  function wr(box){const F=fxLay('pw-holo'),cs=[...box.querySelectorAll('.l2-c')].filter(c=>c.textContent.trim()),N=cs.length,STEP=85,PR=380,END=N*STEP+PR+900;
    cs.forEach((c,i)=>{const r=fxRect(c),d=i*STEP;
      kA(c,[{clipPath:'inset(100% 0 0 0)',filter:HOLO,opacity:.85},{clipPath:'inset(0% 0 0 0)',filter:HOLO,opacity:.85,offset:.45},{clipPath:'inset(0% 0 0 0)',filter:HOLO,opacity:.5,offset:.52},{clipPath:'inset(0% 0 0 0)',filter:HOLO,opacity:.9,offset:.6,easing:'steps(1,end)'},{clipPath:'inset(0% 0 0 0)',filter:'none',opacity:1}],{duration:PR+(N-i)*STEP+500,delay:d,easing:'linear',fill:'both'});
      /* la barrita que imprime, de abajo hacia arriba */
      const bar=kP(F,`left:${r.left-3}px;top:0;width:${r.width+6}px;height:3px;border-radius:2px;background:${CW};box-shadow:0 0 6px ${CL},0 0 14px ${C};opacity:0`);
      kA(bar,[{transform:`translateY(${r.bottom}px)`,opacity:1},{transform:`translateY(${r.top}px)`,opacity:1,offset:.92},{transform:`translateY(${r.top}px)`,opacity:0}],{duration:PR*.5,delay:d,easing:'linear',fill:'both'});
      /* la rejilla de luz encima mientras es holograma */
      const g=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:3px;background:${SCAN};opacity:0`);
      kA(g,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:PR+(N-i)*STEP+500,delay:d,fill:'both'});
      /* luz de proyector que sube desde abajo */
      const l=kP(F,`left:${r.left-4}px;top:${r.bottom}px;width:${r.width+8}px;height:26px;background:linear-gradient(0deg,transparent,rgba(47,140,255,.55));clip-path:polygon(35% 100%,65% 100%,100% 0,0 0);opacity:0`);
      kA(l,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:PR*.7,delay:d,fill:'both'})});
    if(N){const a=fxRect(cs[0]),b=fxRect(cs[N-1]);sweep(F,{left:a.left-6,top:Math.min(a.top,b.top)-4,width:b.right-a.left+12,height:Math.max(a.bottom,b.bottom)-Math.min(a.top,b.top)+8},N*STEP+PR+150,560)}
    setTimeout(()=>fxDone(F),END+200);return END}

  /* ============ ENTRADA «Proyección» ============ */
  /* la sala se oscurece, tres drones llegan, proyectan tu tarjeta con conos de luz desde arriba y la tarjeta se arma por
     rayitas en azul de holograma; parpadea, un barrido amarillo la «fija» y queda de su color; los drones se van */
  function ent(li,room){return new Promise(res=>{const F=fxLay('pw-holo'),END=3300,r=fxRect(li),R=fxRect(room);setTimeout(()=>{fxDone(F);res()},END);
    const dk=kP(F,`left:${R.left}px;top:${R.top}px;width:${R.width}px;height:${R.height}px;border-radius:18px;background:rgba(0,6,24,.6)`);
    kA(dk,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.82},{opacity:0}],{duration:END,fill:'both'});
    const xs=[r.left+r.width*.18,r.left+r.width*.5,r.left+r.width*.82],y=Math.max(R.top+14,r.top-110);
    xs.forEach((x,i)=>{const d=drone(F,0,0),sx=R.right+40+i*50,sy=R.top+20+i*16;
      fly(d,[[sx,sy],[x+30,y-30],[x,y],[x,y+4],[x,y-3],[x,y],[x-40,R.top-60]],END-200,i*90,'ease-in-out');
      cone(F,x,y,r,650+i*60,1700)});
    /* la tarjeta: aparece por rayitas de arriba abajo, en azul, con rejilla y parpadeos */
    const lt=li.style.opacity;li.style.opacity='';
    kA(li,[{opacity:0,clipPath:'inset(0 0 100% 0)',filter:HOLO},{opacity:.85,clipPath:'inset(0 0 100% 0)',filter:HOLO,offset:.2},{opacity:.85,clipPath:'inset(0 0 0% 0)',filter:HOLO,offset:.52},{opacity:.4,clipPath:'inset(0 0 0% 0)',filter:HOLO,offset:.56},{opacity:.9,clipPath:'inset(0 0 0% 0)',filter:HOLO,offset:.6},{opacity:.55,clipPath:'inset(0 0 0% 0)',filter:HOLO,offset:.63},{opacity:.95,clipPath:'inset(0 0 0% 0)',filter:HOLO,offset:.68,easing:'steps(1,end)'},{opacity:1,clipPath:'inset(0 0 0% 0)',filter:'none',offset:.8},{opacity:1,clipPath:'inset(0 0 0% 0)',filter:'none'}],{duration:END-500,delay:200,easing:'linear',fill:'both'});
    const g=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:12px;background:${SCAN};box-shadow:inset 0 0 0 2px ${CL},0 0 18px ${C}`);
    kA(g,[{opacity:0,clipPath:'inset(0 0 100% 0)'},{opacity:0,clipPath:'inset(0 0 100% 0)',offset:.2},{opacity:1,clipPath:'inset(0 0 0% 0)',offset:.52},{opacity:1,clipPath:'inset(0 0 0% 0)',offset:.7},{opacity:0,clipPath:'inset(0 0 0% 0)',offset:.82},{opacity:0}],{duration:END-500,delay:200,easing:'linear',fill:'both'});
    /* la línea que va «imprimiendo» la tarjeta */
    const ln=kP(F,`left:${r.left-10}px;top:0;width:${r.width+20}px;height:3px;background:${CW};box-shadow:0 0 8px ${CL},0 0 18px ${C};opacity:0`);
    kA(ln,[{transform:`translateY(${r.top}px)`,opacity:1},{transform:`translateY(${r.bottom}px)`,opacity:1,offset:.95},{transform:`translateY(${r.bottom}px)`,opacity:0}],{duration:(END-500)*.32,delay:200+(END-500)*.2,easing:'linear',fill:'both'});
    later(F,200+(END-500)*.72,()=>sweep(F,r,0,520));
    later(F,END-60,()=>{li.style.opacity=lt||'1'})})}

  /* ============ ROBO GRANDE «Copia pirata» ============ */
  /* llegan drones, escanean cada ficha robada con una barra de luz y hacen una copia de holograma que vuela a tu marcador; la
     ficha de verdad se queda «SIN SEÑAL» un momento; tu marcador se prende en amarillo y suben los puntos */
  function st(B){return new Promise(res=>{const F=fxLay('pw-holo'),T=B.tiles,N=T.length,GAP=380,END=1400+N*GAP+1900,mr=fxRect(B.tm[1]),mx=mr.left+mr.width/2,my=mr.top+mr.height/2;setTimeout(()=>{fxDone(F);res()},END);
    const tn=kP(F,`width:100%;height:100%;background:radial-gradient(circle at 50% 45%,rgba(47,140,255,.05),rgba(0,10,40,.45) 75%)`);
    kA(tn,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.88},{opacity:0}],{duration:END,fill:'both'});
    /* dos drones salen de tu marcador y se van turnando las fichas */
    const D=[drone(F,0,0),drone(F,0,0)],P=[[],[]];
    T.forEach((el,i)=>{const r=fxRect(el);P[i%2].push([r.left+r.width/2,r.top-26])});
    D.forEach((d,k)=>{const pts=[[mx,my]].concat(...P[k].map(p=>[p,p])),last=pts[pts.length-1];pts.push(last,[mx,my-40]);fly(d,pts,1400+N*GAP+900,k*120,'ease-in-out')});
    T.forEach((el,i)=>{const r=fxRect(el),d0=900+i*GAP,cx=r.left+r.width/2,cy=r.top+r.height/2;
      /* la barra que escanea la ficha */
      const sc=kP(F,`left:${r.left-4}px;top:0;width:${r.width+8}px;height:4px;border-radius:2px;background:${CW};box-shadow:0 0 8px ${CL},0 0 18px ${C};opacity:0`);
      kA(sc,[{transform:`translateY(${r.top}px)`,opacity:1},{transform:`translateY(${r.bottom}px)`,opacity:1,offset:.5},{transform:`translateY(${r.top}px)`,opacity:1,offset:.95},{opacity:0}],{duration:520,delay:d0,easing:'ease-in-out',fill:'both'});
      const gl=kP(F,`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:10px;background:${SCAN};box-shadow:inset 0 0 0 2px ${CL}`);
      kA(gl,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:600,delay:d0,fill:'both'});
      /* la copia de holograma: se levanta y vuela a tu marcador parpadeando */
      later(F,d0+520,()=>{const c=fxClone(el,fxRect(el));F.appendChild(c);c.style.filter=HOLO;c.style.opacity='.9';
        const sg=kP(c,`left:0;top:0;width:100%;height:100%;border-radius:inherit;background:${SCAN}`);
        const dx=mx-cx,dy=my-cy;kA(c,[{transform:'translate(0,0) scale(1)',opacity:.9},{transform:'translate(0,-14px) scale(1.04)',opacity:.6,offset:.18},{transform:'translate(0,-14px) scale(1.04)',opacity:.95,offset:.25},{transform:`translate(${dx*.5}px,${dy*.5-50}px) scale(.7)`,opacity:.8,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.25)`,opacity:0}],{duration:1100,easing:'ease-in-out',fill:'both'});
        /* la de verdad se queda «sin señal» */
        kA(el,[{filter:'none'},{filter:'grayscale(1) brightness(.5)',offset:.1},{filter:'grayscale(1) brightness(.5)',offset:.9},{filter:'none'}],{duration:END-(d0+520)-300,fill:'none'});
        chip(F,cx,cy,'SIN SEÑAL',0,1100);
        later(F,1050,()=>{kA(B.tm[1],[{boxShadow:`0 0 0 0 ${Y}`},{boxShadow:`0 0 0 4px ${Y},0 0 26px ${Y}`,offset:.3},{boxShadow:`0 0 0 0 ${Y}`}],{duration:500,fill:'none'})})})});
    later(F,900+N*GAP+1100,()=>{VIT.roll(B.pt[1],40,125,B.tm[1],900);chip(F,mx,mr.top-30,'> COPIA PIRATA ✔',0,1500);sweep(F,mr,200,560)})})}

  /* ===== las escenas en la vitrina ===== */
  const CH=w=>cellsHTML(w);
  const sWr=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(`<div class="vt-wr wrp"><div class="vt-who"><span class="j-pav">${avSVG(api.PL.av)}</span><b>${api.PL.n}</b><small>contestó:</small></div><div class="l3-qb j-saytx"></div></div>`,'vs-wr');return sc.querySelector('.j-saytx')};
    let box=await go();await W8(400);for(const w of ['Tortuga','Mi abuelita']){box.innerHTML=CH(w);const ms=f(box);await W8(ms+700)}
    if(st.slow&&!api.LITE()){box.innerHTML=CH(' ');await api.zoom(box,1.2);await api.slowOn(st.slow);box.innerHTML=CH('Tortuga');const ms=f(box);await W8(ms+300);api.slowOff();await api.unzoom()}};
  const sEnt=f=>async(st,api)=>{const go=async()=>{const sc=await api.scene(api.sala(1),'vs-ce'),li=sc.querySelector('.vt-me'),room=sc.querySelector('.vt-sala');li.querySelector('.j-pav').className='j-pav';const t=li.querySelector('.j-ptit');if(t)t.remove();
      li.style.opacity='0';await W8(500);return[li,room]};let[li,room]=await go();await f(li,room);await W8(900);
    if(st.slow&&!api.LITE()){[li,room]=await go();await api.zoom(room,1.08);await api.slowOn(st.slow);await f(li,room);api.slowOff();await W8(400);await api.unzoom()}};
  const BRD=async(st,api)=>{await api.scene(api.boardHTML(),'vs-pw');const B=api.boardEls();B.gm.style.transform='translateY(-34px)';B.pt[0].textContent='120';B.pt[1].textContent='40';return B};
  const sPw=run=>async(st,api)=>{let B=await BRD(st,api);await W8(800);await run(B);await W8(800);
    if(st.slow&&!api.LITE()){B=await BRD(st,api);await W8(400);await api.zoom(B.gm,1.08);await api.slowOn(st.slow);await run(B);api.slowOff();await W8(400);await api.unzoom()}};
  const S=(tag,cat,n,d,fn,slow)=>({k:'x',tag,cat,n,d,fn,slow});
  VIT.SETS.holo={n:'Holograma · demo rápida',e:'📡',c:C,c2:Y,bg:'#020816',bg2:'#0a2250',
    steps:[S('1','Entrada','Proyección','La sala se oscurece, llegan tres drones y proyectan tu tarjeta con conos de luz: se arma por rayitas en azul de holograma, parpadea y un barrido amarillo la deja de su color',sEnt(ent),.4),
      S('2','Letras','Impresión holográfica','Cada letra se imprime de abajo hacia arriba con una barrita de luz, en azul con rejilla; al final un barrido amarillo',sWr(wr),.45),
      S('3','Robo grande','Copia pirata','Dos drones escanean las fichas robadas y hacen copias de holograma que vuelan a tu marcador; las de verdad se quedan «sin señal» un momento',sPw(st),.45)],
    end:async(Sx,api)=>{await api.scene(`<div class="vt-end" style="display:block;text-align:center"><b class="vt-nm" style="font-size:34px">Holograma · el set completo</b>
      <ul class="vt-list" style="grid-template-columns:repeat(3,1fr);text-align:left;margin-top:30px"><li><small>Entrada</small>Proyección</li><li><small>Letras</small>Impresión holográfica</li><li><small>Robo grande</small>Copia pirata</li>
      <li><small>Aura</small>Proyector</li><li><small>Título</small>Usuario Desconocido</li><li><small>Burbuja</small>Ventana flotante</li>
      <li><small>Fondo</small>Distrito Holograma</li><li><small>Caballo</small>Corcel de luz</li><li><small>MVP</small>Espectacular</li></ul></div>`,'vs-end');
      const c=api.V.cap;c.querySelector('b').innerHTML='📡 Holograma · demo rápida';c.querySelector('span').textContent='Si te late la idea, afino estas 3 y sigo con las demás piezas';c.hidden=false;await W8(5000)}};
})();
