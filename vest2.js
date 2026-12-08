/* ===================== VESTIDOR 2 (plan grande, dic 2026; demo SIN publicar) =====================
   Probador en vivo (todo, aunque esté bloqueado, en su contexto: caballo en su carril con estela, aura en tu animalito,
   letras en una ficha, burbuja con mensaje, título bajo tu nombre, fondo, entrada en una mini fila, poderes con su
   explicación; comparando lo que traes con lo nuevo; si está bloqueado, «Cómo conseguirlo»), «Así me ven los demás»
   (fila de la sala, marcador, chat y carrera), conjuntos (hasta 3 con nombre), «Sorpréndeme» y el puntito de «Nuevo».
   En celulares lentos o con modo ligero todo sale quieto. Usa window.__bt (app.js). */
(()=>{const B=window.__bt;if(!B)return;const PF=B.PF;
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lite=()=>document.documentElement.classList.contains('lite')||B.RM();
const MSG='¡Ya me la sé!';
const CATN={av:'Animalito',t:'Título',a:'Aura',sk:'Piel',ac:'Accesorio',fo:'Fondo',h:'Caballo',w:'Letras',bu:'Burbuja',ce:'Entrada'};
const avOf=e=>avJoin(e.av||B.P.av,e.sk,e.ac,foFx(e));
const cur=()=>Object.assign({},PF.eq,{av:B.P.av});
const with1=(g,v)=>{const e=cur();if(g==='a')e.a=/^-?\d+$/.test(String(v))?+v:v;else e[g]=v;return e};
const nameOf=(g,v)=>{try{if(v===''||v==null||v===-1||v==='-1')return 'Ninguno';if(g==='av')return (AVM[v]||{}).n||v;if(g==='t')return lgTitle(v)||v;
  if(g==='a'){if(typeof v==='number'||/^-?\d+$/.test(v))return 'Aura '+RAR[+v].n;if(String(v).startsWith('lg_'))return (LGAU[v.slice(3)]||{}).e+' '+(LGM[v.slice(3)]||{}).n;}
  if(g==='h'){const h=HORSES.find(x=>x.id===v);if(h)return h.n}if(g==='w'){const w=WRITES.find(x=>x.id===v);if(w)return w.n}
  const k={a:'au',sk:'sk',ac:'ac',fo:'fo',h:'hz',w:'wr',bu:'bu',ce:'ce',t:'ti'}[g];const it=k&&shopIt(k,v);return it?it.n:String(v)}catch(e){return String(v)}};
/* cómo se ve una cosa puesta, en su contexto */
function scene(g,e){const av=avOf(e),ac=auraCls(e.a)+msCls(e),nm=esc(PF.nm||B.P.name||'Tú'),tt=e.t?`<small class="${titCls(e.t).trim()}">${titH(e.t,'«'+lgTitle(e.t)+'»',1)}</small>`:'<small class="vt-nt">Sin título</small>';
  const pl=`<div class="vt-pl"><i class="vt-av${ac}">${avSVG(av)}</i><span><b>${nm}</b>${tt}</span></div>`;
  switch(g){
    case 'h':{const a=typeof e.a==='number'&&e.a>=0?RAR[e.a].c:e.a?'#ff2d8a':'';return `<div class="vt-lane${a?' tr':''}" style="--tc:${a||'#fff'}"><i class="vt-hz">${horseSVG(0,e.h||'',1)}</i><span class="vt-fin" aria-hidden="true"></span></div>`}
    case 'w':return `<div class="vt-tile"><span class="vt-tn">1</span>${B.wrPrev(e.w||'')}<em>38</em></div>`;
    case 'bu':return `<div class="vt-chat"><i class="vt-av sm${ac}">${avSVG(av)}</i><span>${e.bu?`<span class="shop-bu bu-${esc(String(e.bu).replace(/^bu_/,''))}"><p>${MSG}</p></span>`:`<span class="shop-bu"><p>${MSG}</p></span>`}</span></div>`;
    case 'ce':return `<div class="vt-row me" data-ce="${esc(e.ce||'')}">${pl}</div>`;
    case 't':return `<div class="vt-name">${pl}</div>`;
    default:return `<div class="vt-big"><i class="vt-av lg${ac}">${avSVG(av)}</i><b>${nm}</b>${tt}</div>`}}
function playIn(box,g,v){if(lite())return;try{if(g==='w'){const w=box.querySelector('.wrp');if(w&&v)wrIn(w,v)}if(g==='ce'&&v){const r=box.querySelector('.vt-row.me')||box.querySelector('.vt-row');if(r)ENT.fx(v,r,{prev:1})}}catch(e){}}
/* ===== probador ===== */
let LOOP=0;
function sheet(id,html){clearInterval(LOOP);let s=$('#'+id);if(!s){s=document.createElement('div');s.id=id;s.className='vt-sh';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s);
    s.addEventListener('click',ev=>{if(ev.target===s||ev.target.closest('[data-vtx]')){clearInterval(LOOP);s.remove()}})}
  s.innerHTML=`<div class="vt-in"><button type="button" class="vt-x" data-vtx aria-label="Cerrar">✕</button>${html}</div>`;if(!lite())$('.vt-in',s).animate([{transform:'translateY(60px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)'});return s}
const isOn=(g,v)=>{const c=cur();if(g==='a')return String(c.a)===String(v);if(g==='av')return c.av===v;return String(c[g]||'')===String(v)};
/* caballo (v88): la carrera de verdad, galopando en su carril con la estela de tu aura; se repite sola */
function lanes(box,nw,now){const nm=PF.nm||B.P.name||'Tú',same=nw.h===now.h&&String(nw.a)===String(now.a),av=avOf(now);
  const L=[{uid:'n',name:same?nm:'Así se ve',av,team:0,au:nw.a,hz:nw.h||'',rt:2000}].concat(same?[]:[{uid:'o',name:'Lo que traes',av,team:1,au:now.a,hz:now.h||'',rt:2160}]);
  const run=()=>{if(!box.isConnected){clearInterval(LOOP);return}box.innerHTML=raceHTML(L,[av,av],['#ff2d8a','#1fd1c1'],'n');try{raceRun(box,L,!lite())}catch(e){}};run();if(!lite())LOOP=setInterval(run,2300)}
/* entrada (v88): en una mini fila de la sala de espera, con dos jugadores más */
function sala(e){const o=(n,a)=>`<div class="vt-row"><div class="vt-pl"><i class="vt-av">${avSVG(a)}</i><span><b>${n}</b><small class="vt-nt">Listo</small></span></div></div>`;
  return `<div class="vt-sala"><p>📺 Sala de espera</p>${o('Ana','ajolote')}${scene('ce',e)}${o('Beto','venado')}</div>`}
/* maestría (v88): los 3 niveles de un aura, aunque no los tengas; en el 3 se escoge el color de su energía */
const msOk=a=>{try{return !!(window.__evo&&window.__evo.auKey(a))}catch(e){return false}};
function msRow(a,col){return `<div class="vt-msr" data-msa="${esc(String(a))}">${[1,2,3].map(l=>{const e=Object.assign(cur(),{a,ms:{l,c:l===3?col|0:0}});
  return `<div class="vt-msl"><i class="vt-av lg${auraCls(a)+msCls(e)}">${avSVG(avOf(e))}</i><b>Nivel ${l}</b><small>${['Así empieza','Capa de luz','Luz fuerte y color'][l-1]}</small></div>`}).join('')}</div>
  <div class="vt-msc"><span>Color del nivel 3:</span>${MSCOL.map((c,i)=>`<button type="button" class="md-op ms-c${(col|0)===i?' on':''}" data-vmsc="${i}" style="--rc:${c.c}"><i style="background:${c.c}"></i>${esc(c.n)}</button>`).join('')}</div>`}
function msPrev(a){a=a==null?PF.eq.a:a;let L=0;try{const k=window.__evo.auKey(a);L=window.__evo.lvOf(window.__evo.ms[k]||0)}catch(e){}
  const s=sheet('vtry',`<h3>👁 Maestría de tu aura</h3><p class="vt-s">${esc(nameOf('a',a))}: así se ve en cada nivel${L?` (tú vas en el ${L})`:''}.</p><div class="vt-ms">${msRow(a,0)}</div>`);s.dataset.msa=String(a)}
/* poderes (v88): una mini tele con su efecto (versión sencilla de lo que sale en la pantalla grande) */
function pdTv(x){const av=avOf(cur()),nm=esc(PF.nm||B.P.name||'Tú');
  return `<div class="pd pd-${esc(x.fx||'x')}" data-m="${esc(x.m)}"><div class="pd-sc"><span class="pd-t t0">Equipo 1 <b>120</b></span><span class="pd-t t1"><b>150</b> Equipo 2</span></div>
    <div class="pd-bd">${[['Tamales',32],['Pozole',25],['Atole',18],['Buñuelos',11]].map(([t,n],i)=>`<i class="pd-f" data-i="${i}"><u>${i+1}</u>${t}<b>${n}</b></i>`).join('')}</div>
    <div class="pd-card"><i class="vt-av sm${auraCls(PF.eq.a)}">${avSVG(av)}</i><b>${nm}</b>${x.m==='mv'?'<em>MVP</em>':''}</div><i class="pd-tint"></i></div>`}
const rnd=(a,b)=>a+Math.random()*(b-a);
function pdBit(tv,cls,css,kf,o){const e=document.createElement('i');e.className='pd-b '+cls;e.style.cssText=css;tv.appendChild(e);const an=e.animate(kf,o);an.onfinish=()=>e.remove();return e}
function pdShake(tv,ms,f){tv.animate([0,1,2,3,4,5,6,7].map(i=>({transform:i===7?'none':`translate(${rnd(-f,f)}px,${rnd(-f,f)}px)`})),{duration:ms})}
function pdTint(tv,c,a,ms){tv.querySelector('.pd-tint').animate([{background:c,opacity:0},{background:c,opacity:a,offset:.25},{background:c,opacity:0}],{duration:ms})}
function pdEmbers(tv,n,ms){const W=tv.clientWidth;for(let i=0;i<n;i++)pdBit(tv,'pd-em',`left:${rnd(0,W)}px;top:-8px`,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${rnd(-30,30)}px,${tv.clientHeight+10}px)`,opacity:.2}],{duration:rnd(ms*.6,ms),delay:rnd(0,ms*.5),easing:'ease-in'})}
/* «Tiempo borrado» (set «Atemporal» B del creador) en la mini tele, como en la pantalla grande (ATB, logros.js): un corte abre el
   vacío, lo de encima flota a color y brinca en 3 fotogramas sueltos con su estela roja; la dimensión se cuartea y se rompe: ya pasó.
   En modo ligero: un destello carmesí y el resultado */
function pdAtb(tv,m){const A=typeof ATB!=='undefined'?ATB:null,sc=tv.querySelector('.t0 b'),tm=tv.querySelector('.pd-t.t0'),FT=[...tv.querySelectorAll('.pd-f')],T2=FT.slice(0,2),em=t=>t.querySelector('b');
  if(tv.__atb){try{tv.__atb()}catch(e){}tv.__atb=null}
  const cov=f=>{f.__h=f.innerHTML;f.innerHTML=`<u>${(+f.dataset.i||0)+1}</u>`;f.style.justifyContent='center'},unc=f=>{if(f.__h!=null){f.innerHTML=f.__h;f.__h=null}f.style.justifyContent=''};
  const dim=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='hidden';t.style.opacity='.42';t.style.filter='grayscale(.7)'}),undim=T=>T.forEach(t=>{const e=em(t);if(e)e.style.visibility='';t.style.opacity='';t.style.filter=''});
  const fin={st:()=>{if(sc)sc.textContent='177';dim(T2)},rm:()=>{if(sc)sc.textContent='165'},pf:()=>unc(FT[3]),br:()=>{}}[m]||(()=>{});
  if(m==='rm'&&sc)sc.textContent='40';if(m==='pf')cov(FT[3]);
  const reset=()=>{undim(FT);unc(FT[3]);if(sc)sc.textContent='120';FT.forEach(f=>{f.style.transform='';f.style.opacity=''})};
  if(!A||lite()||A.lite()){tv.__atb=reset;pdTint(tv,'#e3173f',.4,700);setTimeout(()=>{if(tv.isConnected)fin()},220);return}
  const F=A.host(97),R0=tv.getBoundingClientRect(),[sx,sy]=A.ctr(sc||tv),[ox,oy]=m==='pf'?A.ctr(FT[3]):m==='br'?A.ctr(tv):[sx,sy],RD=['75','110','140'];let done=0;
  const end=()=>{if(done)return;done=1;try{F.remove()}catch(e){}};tv.__atb=()=>{end();reset()};
  const L=(ms,f)=>A.later(F,ms,f),GO=m==='st'?760:200,TO=GO+380,DT=m==='rm'?220:170,CK=TO+3*DT+140,TC=CK+220,END=TC+1500;L(END,end);
  /* el resultado, armado antes (casi invisible); se enseña al romperse la dimensión */
  fin();const rs=A.resTop(F,tv);reset();if(m==='rm'&&sc)sc.textContent='40';if(m==='pf')cov(FT[3]);
  const V=A.boardVoid(F,tv,ox,oy,{tm:'.pd-t',tile:'.pd-f',rad:'14px',ms:3000,sc:.5});
  if(m==='st')A.vision(F,tm,GO,{pt:'b',n:'177'});L(GO,()=>V.go());
  const VB=V.g.querySelector('.t0 b'),VF=[...V.g.querySelectorAll('.pd-f')];let prev=[];
  [0,1,2].forEach(k=>L(TO+k*DT,()=>{if(!V.w)return;const G=V.G;prev.forEach(g=>A.ghost(g,DT*2.4));prev=[];A.unaware(V,V.g.querySelector('.pd-t.t1'),k);
    if(m==='st'){if(!k)T2.forEach((t,i)=>{const e=VF[i]&&em(VF[i]);if(e)e.style.visibility='hidden'});const u=[.28,.62,.9][k];
      prev=T2.map(t=>{const r=A.rel(em(t).getBoundingClientRect(),G),tx=sx-G.left-r.width/2,ty=sy-G.top-r.height/2,g=A.frm(V.w,em(t),{left:r.left+(tx-r.left)*u,top:r.top+(ty-r.top)*u,width:r.width,height:r.height},`scale(${(1-u*.25).toFixed(2)})`);A.addSh(g,'0 0 10px rgba(255,182,39,.7)');A.chroma(g,DT*.8);return g})}
    else if(m==='rm'){if(VB){prev=[A.frm(V.w,VB,A.rel(VB.getBoundingClientRect(),G),'')];VB.textContent=RD[k];A.chroma(VB,DT*.8,1)}}
    else if(m==='pf'){if(!k&&VF[3])VF[3].style.visibility='hidden';const f=FT[3],r=A.rel(f.getBoundingClientRect(),G);if(k){unc(f)}const g=A.frm(V.w,f,r,['scaleY(.5)','scaleY(.3)','scaleY(.82)'][k]);if(k)cov(f);A.addSh(g,'0 0 12px rgba(227,23,63,.7)');A.chroma(g,DT*.8,1);prev=[g]}
    else{VF.forEach((f,i)=>{f.style.visibility='hidden'});const c=A.ctr(tv);prev=FT.map((f,i)=>{const r=A.rel(f.getBoundingClientRect(),G),[fx,fy]=A.ctr(f),a=Math.atan2(fy-c[1],fx-c[0]),d=[0,6,16][k];
      const g=A.frm(V.w,f,{left:r.left+Math.cos(a)*d,top:r.top+Math.sin(a)*d,width:r.width,height:r.height},k?`rotate(${(i%2?1:-1)*k*5}deg)`:'');A.addSh(g,'0 0 10px rgba(227,23,63,.7)');A.chroma(g,DT*.8,1);return g})}}));
  L(CK,()=>V.crack(ox,oy,4));
  L(TC,()=>{rs.show();V.brk(.7,rs.c);fin();if(m==='br'){const c=A.ctr(tv);[...rs.c.querySelectorAll('.pd-f')].forEach((f,i)=>{const[fx,fy]=A.ctr(f),a=Math.atan2(fy-c[1],fx-c[0]),d=rnd(40,80);
      A.kA(f,[{transform:'none',opacity:1},{transform:`translate(${(Math.cos(a)*d).toFixed(1)}px,${(Math.sin(a)*d+rnd(30,60)).toFixed(1)}px) rotate(${rnd(-120,120)|0}deg)`,opacity:0}],{duration:1100,easing:'cubic-bezier(.2,.5,.5,1)',fill:'forwards'})});A.shards(F,R0,10,{s:.6})}
    const P=m==='pf'?rs.tw(FT[3]):sc?rs.tw(sc):rs.c;A.chroma(P,600,1);if(m!=='pf'&&m!=='br')A.kA(P,[{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:520,fill:'none'});
    if(m==='rm'){const av=tv.querySelector('.pd-card .vt-av');if(av){const r=av.getBoundingClientRect();A.chroma(A.kP(F,`left:${r.left+r.width/2}px;top:${r.top+2}px;font-size:22px;line-height:1;transform:translate(-50%,-100%)`,'👑'),600,1)}}
    A.ring(F,ox,oy,A.CRL,R0.width*.5,560,60,2);rs.end(END-TC-60)})}
function pdPlay(tv){if(!tv||!tv.isConnected)return;const m=tv.dataset.m,fx=tv.className.replace(/.*pd-(\S+).*/,'$1'),W=tv.clientWidth,H=tv.clientHeight,R=tv.getBoundingClientRect();
  tv.querySelectorAll('.pd-b').forEach(e=>e.remove());tv.querySelectorAll('.pd-hot,.pd-burnt,.pd-mvl,.pd-cpg,.pd-hlo,.pd-hlg').forEach(e=>e.classList.remove('pd-hot','pd-burnt','pd-mvl','pd-cpg','pd-hlo','pd-hlg'));const s0=tv.querySelector('.t0 b');if(s0)s0.textContent='120';
  if(fx==='atmb'){pdAtb(tv,m);return}
  if(lite()&&fx==='papu'){pdTint(tv,'#3dff8a',.3,900);return}
  if(lite()&&fx==='holo'){if(m==='st'){const s1=tv.querySelector('.t0 b');if(s1)s1.textContent='177';tv.querySelectorAll('.pd-f[data-i="0"],.pd-f[data-i="1"]').forEach(f=>f.classList.add('pd-hlo'))}else tv.querySelector('.pd-card').classList.add('pd-hlg');pdTint(tv,'#2f8cff',.3,900);return}
  if(lite()&&fx==='capri'){const t0=tv.querySelector('.pd-t.t0');if(t0)t0.classList.add('pd-cpg');const s1=tv.querySelector('.t0 b');if(s1)s1.textContent='177';pdTint(tv,'#ff2a3a',.35,900);return}
  if(lite()){if(m==='st')tv.querySelectorAll('.pd-f[data-i="0"],.pd-f[data-i="1"]').forEach(f=>f.classList.add('pd-hot'));if(m==='mv')tv.querySelector('.pd-card').classList.add('pd-mvl');pdTint(tv,'#ff7a1a',.3,900);return}
  const at=(el,dx,dy)=>{const r=el.getBoundingClientRect();return[r.left-R.left+r.width*(dx==null?.5:dx),r.top-R.top+r.height*(dy==null?.5:dy)]};
  /* «Robo en cámara lenta» (set «Papupistan»): todo se pone verde, las fichas proyectan sus fotogramas al marcador y el tiempo regresa de golpe */
  if(fx==='papu'){const F=[...tv.querySelectorAll('.pd-f[data-i="0"],.pd-f[data-i="1"]')],sc=tv.querySelector('.t0 b'),PC=['#21ffcf','#2dffa8','#3dff8a','#7dff4a','#c6ff4e'],GF='saturate(.4) sepia(.3) hue-rotate(65deg)',T=m==='st'?2750:2500;
    tv.animate([{filter:'none'},{filter:GF,offset:.06},{filter:GF,offset:.8},{filter:'none'}],{duration:T+300});pdTint(tv,'#0a3a1c',.5,T);
    pdBit(tv,'pd-psc',`left:0;top:0;height:${H}px`,[{transform:'translateX(0)',opacity:1},{transform:`translateX(${W}px)`,opacity:.7}],{duration:500});
    if(m==='st'&&sc){const[x1,y1]=at(sc);
      /* v8 (dic 2026, como el de la tele): cada ficha viaja HASTA DENTRO del marcador, cada vez más chica, dejando sus ecos
         (siluetas lisas a la misma distancia: rosa-morado junto a ella → cian claro el más lejano; ppGhosts en tienda.js) y, ya
         adentro, su fila de ecos se contrae (v9: todos a la vez, cada vez más pegaditos, y se esconden detrás de ella uno por uno);
         en el tablero la ficha se queda apagadita hasta que el tiempo regresa */
      const EZ=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),2.6),GL='sepia(1) saturate(4) hue-rotate(72deg) brightness(1.3)',TT=T+300,SR=sc.getBoundingClientRect();
      F.forEach((f,j)=>{const r=f.getBoundingClientRect(),x0=r.left-R.left,y0=r.top-R.top,w=r.width,h=r.height,dx=x1-(x0+w/2),dy=y1-(y0+h/2),t0=320+j*260,TR=1050,HOLD=90,CT=560,tL=t0+TR;
        const sF=Math.max(.16,Math.min(.7,SR.width*1.5/w,SR.height*1.3/h)),P=q=>`translate(${(dx*q).toFixed(1)}px,${(dy*q).toFixed(1)}px)`,o=x=>+Math.max(0,Math.min(1,x/TT)).toFixed(4);
        f.animate([{filter:'none',opacity:1},{filter:GL,opacity:1,offset:o(t0-150)},{filter:GL,opacity:1,offset:o(t0)},{filter:'grayscale(1) brightness(.45)',opacity:.55,offset:o(t0+100)},{filter:'grayscale(1) brightness(.45)',opacity:.55,offset:o(T)},{filter:'none',opacity:1}],{duration:TT});
        const rad=getComputedStyle(f).borderTopLeftRadius||'6px';
        const ME=ppGhosts({D:TT,t0,TR,ez:EZ,hold:HOLD,CT,len:Math.hypot(dx,dy)||1,step:Math.max(7,h*1.05),pos:P,FAR:.55,a1:.38,glow:8}).map(g=>{
          pdBit(tv,'',`left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;border-radius:${rad};opacity:0`,g.K,{duration:TT,easing:'linear',fill:'both'});return g.tm});
        /* la ficha (una copia verde) encima de sus ecos: viaja, frena dentro del marcador y brilla parejo mientras su fila de ecos
           se recoge (un solo pulso al esconderse el último) */
        const g=f.cloneNode(true);g.classList.add('pd-b');g.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;margin:0;filter:${GL} drop-shadow(0 0 8px #3dff8a);pointer-events:none;opacity:0;z-index:2`;tv.appendChild(g);
        const K=[{transform:P(0),opacity:0,offset:0},{transform:P(0),opacity:0,offset:o(t0-1)}];for(let k=0;k<=24;k++){const s2=k/24;K.push({transform:P(EZ(s2)),opacity:1,offset:o(t0+TR*s2)})}
        const tZ=Math.max(tL+HOLD+CT*.6,...ME);K.push({transform:P(1),opacity:1,filter:`${GL} drop-shadow(0 0 8px #3dff8a) brightness(1.5)`,offset:o(tZ)},{transform:P(1)+' scale(1.08)',opacity:1,filter:`${GL} drop-shadow(0 0 10px #3dff8a) brightness(1.9)`,offset:o(tZ+60)},{transform:P(1),opacity:1,filter:`${GL} drop-shadow(0 0 8px #3dff8a)`,offset:o(tZ+160)});K.sort((x,y)=>x.offset-y.offset);
        K.push({transform:P(1),opacity:1,offset:o(T)},{transform:P(1)+' scale(.08)',opacity:0,offset:o(T+200)},{transform:P(1),opacity:0,offset:1});
        K.forEach(k=>{if(!k.filter)k.filter=`${GL} drop-shadow(0 0 8px #3dff8a)`});const an=g.animate(K,{duration:TT,easing:'linear',fill:'both'});an.onfinish=()=>g.remove();
        setTimeout(()=>{if(tv.isConnected)sc.animate([{transform:'scale(1)'},{transform:'scale(1.4)',color:'#3dff8a',offset:.3},{transform:'scale(1)'}],{duration:420})},tL)})}
    setTimeout(()=>{if(!tv.isConnected)return;pdTint(tv,'#d6ffe2',.55,450);tv.animate([{transform:'none'},{transform:'translateX(-6px)',offset:.25},{transform:'translateX(4px)',offset:.5},{transform:'none'}],{duration:320});
      if(m==='st'&&sc){sc.textContent='177';sc.animate([{transform:'scale(1.6)',color:'#3dff8a'},{transform:'none'}],{duration:500})}},T);return}
  /* set «Holograma» (como en la tele, en chiquito). Robo «Copia pirata»: dos drones salen del marcador, escanean las fichas robadas,
     sus copias de holograma vuelan al marcador y las de verdad se quedan «SIN SEÑAL». MVP «Espectacular»: detrás de la tarjeta se
     prende un espectacular de holograma con tu animalito, «MVP» en neón amarillo, reflectores y focos; luego se dobla dentro de ella */
  if(fx==='holo'){const late=(ms,f)=>setTimeout(()=>{if(tv.isConnected)f()},ms),HB='brightness(1.5) sepia(1) saturate(4) hue-rotate(170deg)';
    const DR=w=>`<svg width="${w}" height="${(w*.45).toFixed(1)}" viewBox="0 0 28 12.6"><ellipse cx="4" cy="2" rx="4" ry="1.2" fill="#9fd4ff" opacity=".75"/><ellipse cx="24" cy="2" rx="4" ry="1.2" fill="#9fd4ff" opacity=".75"/><g fill="#0b1830" stroke="#9fd4ff" stroke-width="1.2" stroke-linecap="round"><path d="M4 3.4h6M18 3.4h6"/><rect x="9" y="3" width="10" height="6.4" rx="3.2"/></g><circle cx="14" cy="9.6" r="2" fill="#e6f6ff"/><circle cx="16.2" cy="5.6" r=".9" fill="#ffe14d"/></svg>`;
    const flash=(x,y,s)=>{pdBit(tv,'',`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,#fffbe6,rgba(255,225,77,.55) 35%,rgba(47,140,255,0) 70%)`,[{transform:'scale(.3)',opacity:1},{transform:'scale(1.3)',opacity:0}],{duration:520,easing:'ease-out'});
      [['#ffe14d',0],['#9fd4ff',90]].forEach(([c,d])=>pdBit(tv,'',`left:${x-s*.35}px;top:${y-s*.35}px;width:${s*.7}px;height:${s*.7}px;border-radius:50%;box-shadow:0 0 0 2px ${c},0 0 8px ${c}`,[{transform:'scale(.3)',opacity:1},{transform:'scale(1.4)',opacity:0}],{duration:560,delay:d,easing:'ease-out',fill:'both'}))};
    const T=m==='st'?3300:3600;pdTint(tv,'#020818',.62,T);
    if(m==='st'){const sc=tv.querySelector('.t0 b'),F=[...tv.querySelectorAll('.pd-f[data-i="0"],.pd-f[data-i="1"]')],[sx,sy]=at(sc),dw=26;
      F.forEach((f,j)=>{const r=f.getBoundingClientRect(),x0=r.left-R.left,y0=r.top-R.top,w=r.width,h=r.height,cx=x0+w/2,t0=150+j*520,AR=520,SC=620,FL=640;
        /* el dron: sale del marcador, se pone arriba de la ficha, la escanea y regresa */
        pdBit(tv,'',`left:0;top:0;filter:drop-shadow(0 0 4px #2f8cff);z-index:6`,[{transform:`translate(${sx-dw/2}px,${sy}px)`,opacity:0},{transform:`translate(${sx-dw/2}px,${sy}px)`,opacity:1,offset:.08},{transform:`translate(${cx-dw/2}px,${y0-dw*.55}px)`,opacity:1,offset:.38},{transform:`translate(${cx-dw/2+4}px,${y0-dw*.55-2}px)`,opacity:1,offset:.78},{transform:`translate(${sx-dw/2}px,${sy-10}px)`,opacity:0}],{duration:AR+SC+FL,delay:t0,easing:'ease-in-out',fill:'both'}).innerHTML=DR(dw);
        const tS=t0+AR;
        /* su cono de luz y la barra que escanea la ficha (baja y sube) */
        pdBit(tv,'',`left:${x0-6}px;top:${y0-dw*.2}px;width:${w+12}px;height:${h+dw*.2+4}px;clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(180deg,rgba(230,246,255,.6),rgba(159,212,255,.25) 40%,rgba(47,140,255,.08));z-index:5`,[{opacity:0},{opacity:1,offset:.15},{opacity:.8,offset:.85},{opacity:0}],{duration:SC,delay:tS,fill:'both'});
        pdBit(tv,'',`left:${x0-3}px;top:${y0}px;width:${w+6}px;height:2px;background:#e6f6ff;box-shadow:0 0 6px 2px #2f8cff;z-index:6`,[{transform:'translateY(0)',opacity:0},{transform:'translateY(0)',opacity:1,offset:.08},{transform:`translateY(${h}px)`,offset:.5},{transform:'translateY(0)',opacity:1,offset:.92},{opacity:0}],{duration:SC,delay:tS,easing:'ease-in-out',fill:'both'});
        f.animate([{filter:'none'},{filter:HB,offset:.2},{filter:HB,offset:.55,easing:'steps(1,end)'},{filter:'grayscale(1) brightness(.4)',offset:.56},{filter:'grayscale(1) brightness(.4)',offset:.93},{filter:'grayscale(1) brightness(.4)',offset:.94,easing:'steps(1,end)'},{filter:'none'}],{duration:T-tS+200,delay:tS,fill:'backwards'});
        /* «SIN SEÑAL» en la de verdad, con rayitas de estática */
        const tF=tS+SC;late(tF,()=>{pdBit(tv,'',`left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;border-radius:8px;display:flex;align-items:center;justify-content:center;font:800 9px ui-monospace,Menlo,monospace;letter-spacing:.08em;color:#9fd4ff;background:repeating-linear-gradient(0deg,rgba(159,212,255,.12) 0 1px,transparent 1px 3px);z-index:3`,[{opacity:0},{opacity:1,offset:.1},{opacity:.6,offset:.5},{opacity:1,offset:.6},{opacity:1,offset:.9},{opacity:0}],{duration:T-tF+100}).textContent='SIN SEÑAL'});
        /* la copia de holograma que vuela al marcador (rayitas, orilla azul y un parpadeo) */
        late(tF,()=>{const g=f.cloneNode(true);g.classList.add('pd-b');g.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${w}px;height:${h}px;margin:0;z-index:7;filter:${HB} drop-shadow(0 0 6px #2f8cff);background:repeating-linear-gradient(0deg,rgba(159,212,255,.3) 0 1px,transparent 1px 4px),#123a7a;border-color:#9fd4ff`;tv.appendChild(g);
          const dx=sx-cx,dy=sy-(y0+h/2),an=g.animate([{transform:'none',opacity:.95},{transform:`translate(${dx*.1}px,${dy*.1-6}px) scale(.9)`,opacity:.55,offset:.15},{transform:`translate(${dx*.2}px,${dy*.2-10}px) scale(.85)`,opacity:.95,offset:.25},{transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:.9}],{duration:FL,easing:'cubic-bezier(.5,0,.4,1)',fill:'forwards'});
          an.onfinish=()=>{g.remove();if(!tv.isConnected)return;flash(sx,sy,46);sc.textContent=String(120+(j?57:32));sc.animate([{transform:'scale(1.5)',color:'#ffe14d',textShadow:'0 0 10px #ffe14d'},{transform:'none'}],{duration:480})}})})
      late(T-200,()=>{pdTint(tv,'#e6f6ff',.35,320)})}
    else{const nm0=PF.nm||B.P.name||'Tú',cd=tv.querySelector('.pd-card'),av=cd.querySelector('.vt-av'),cr=cd.getBoundingClientRect(),x0=cr.left-R.left,y0=cr.top-R.top,cw=cr.width,ch=cr.height,cx=x0+cw/2,BW=Math.min(W*.8,cw*2.3),BH=Math.min(H*.62,y0-6),bx=cx-BW/2,by=y0-BH-4;
      /* el espectacular: se imprime de abajo arriba con rayitas, focos amarillos que corren por la orilla */
      const BB=pdBit(tv,'',`left:${bx}px;top:${by}px;width:${BW}px;height:${BH}px;border-radius:8px;z-index:5;transform-origin:50% 100%;background:repeating-linear-gradient(0deg,rgba(159,212,255,.18) 0 1px,transparent 1px 4px),linear-gradient(90deg,rgba(47,140,255,.2) 1px,transparent 1px) 0 0/14px 100%,linear-gradient(180deg,rgba(24,80,170,.85),rgba(6,26,64,.9));box-shadow:inset 0 0 0 1.5px #9fd4ff,0 0 16px rgba(47,140,255,.7);outline:2px dotted #ffe14d;outline-offset:3px;overflow:hidden`,
        [{clipPath:'inset(100% 0 0 0)',transform:'none',opacity:1},{clipPath:'inset(100% 0 0 0)',offset:.08},{clipPath:'inset(0 0 0 0)',transform:'none',offset:.3},{clipPath:'inset(0 0 0 0)',opacity:.5,offset:.32},{clipPath:'inset(0 0 0 0)',opacity:1,offset:.34},{clipPath:'inset(0 0 0 0)',transform:'none',opacity:1,offset:.78},{clipPath:'inset(0 0 0 0)',transform:`translateY(${BH*.5+ch*.3}px) scaleY(.02)`,opacity:1,offset:.88},{clipPath:'inset(0 0 0 0)',transform:`translateY(${BH*.5+ch*.3}px) scale(0,.02)`,opacity:0}],{duration:T,easing:'ease-in-out',fill:'both'});
      BB.innerHTML=`<span style="position:absolute;left:8%;top:12%;width:34%;height:76%;display:flex;align-items:center;justify-content:center;filter:${HB} drop-shadow(0 0 6px #2f8cff);opacity:.9">${av?av.innerHTML:''}</span>`+
        `<b style="position:absolute;right:8%;top:16%;font:900 ${Math.round(BH*.3)}px Lilita One,Rubik,sans-serif;color:#fff8c8;text-shadow:0 0 4px #ffe14d,0 0 12px #ffe14d,0 0 22px rgba(255,180,0,.6)">MVP</b>`+
        `<small style="position:absolute;right:8%;bottom:14%;font:700 ${Math.max(9,Math.round(BH*.11))}px ui-monospace,Menlo,monospace;color:#9fd4ff">${esc(nm0)}</small>`;
      const sp=BB.querySelector('span'),mv=BB.querySelector('b');if(sp)sp.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(100% 0 0 0)',offset:.3},{clipPath:'inset(0 0 0 0)',offset:.5},{clipPath:'inset(0 0 0 0)'}],{duration:T*.6,fill:'both'});
      if(mv)mv.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1,offset:.44},{opacity:.2,offset:.47},{opacity:1,offset:.5},{opacity:1}],{duration:T*.6,fill:'both'});
      /* dos reflectores que barren desde abajo */
      [0,1].forEach(k=>pdBit(tv,'',`left:${k?W*.82:W*.18}px;top:${H}px;width:${W*.1}px;height:${H*1.1}px;margin-left:${-W*.05}px;transform-origin:50% 100%;background:linear-gradient(0deg,rgba(230,246,255,.55),rgba(159,212,255,.18) 60%,rgba(47,140,255,0));clip-path:polygon(40% 100%,60% 100%,100% 0,0 0);z-index:4`,[{transform:`translateY(-${H}px) rotate(${k?20:-20}deg)`,opacity:0},{transform:`translateY(-${H}px) rotate(${k?20:-20}deg)`,opacity:1,offset:.25},{transform:`translateY(-${H}px) rotate(${k?-12:12}deg)`,opacity:1,offset:.55},{transform:`translateY(-${H}px) rotate(${k?8:-8}deg)`,opacity:1,offset:.75},{transform:`translateY(-${H}px) rotate(0deg)`,opacity:0}],{duration:T,easing:'ease-in-out',fill:'both'}));
      /* el barrido amarillo y el remate */
      late(T*.62,()=>pdBit(tv,'',`left:${bx}px;top:${by}px;width:${BW*.3}px;height:${BH}px;z-index:6;mix-blend-mode:screen;background:linear-gradient(90deg,rgba(255,225,77,0),rgba(255,225,77,.5) 35%,rgba(255,250,214,.9) 50%,rgba(255,225,77,.5) 65%,rgba(255,225,77,0))`,[{transform:`translateX(${-BW*.3}px) skewX(-14deg)`,opacity:1},{transform:`translateX(${BW}px) skewX(-14deg)`,opacity:1}],{duration:420,easing:'ease-in-out'}));
      late(T*.74,()=>flash(cx,by+BH/2,BW*.7));
      late(T*.9,()=>{cd.classList.add('pd-hlg');flash(cx,y0+ch/2,ch*2.2)})}
    return}
  /* «Reinicio» (set «Caprini», robo grande, como el de la tele): las fichas robadas fallan, la mini tele se apaga como tele vieja
     (se cierra a una raya y a un puntito), una terminal roja «reinicia el sistema» con su barra y pasa los puntos a su equipo,
     prende con interferencia, una mira se cierra sobre su marcador y se queda brillando en rojo */
  if(fx==='capri'){const c=tv.querySelector('.pd-t.t0'),a=c.querySelector('b')||c,sb=a,FT=[...tv.querySelectorAll('.pd-f[data-i="0"],.pd-f[data-i="1"]')];c.classList.remove('pd-cpg');
    const MONO='ui-monospace,Menlo,Consolas,monospace',OFF=380,ON=2250,rk=x=>`brightness(${x}) sepia(.8) saturate(3.5) hue-rotate(-38deg)`,late=(ms,f)=>setTimeout(()=>{if(tv.isConnected)f()},ms);
    FT.forEach(f=>f.animate([{filter:'none',transform:'none'},{filter:rk(1.6),transform:'translateX(-4px)',offset:.3},{filter:'none',transform:'translateX(3px)',offset:.5},{filter:rk(1.9),transform:'translateX(-2px)',offset:.75},{filter:'none',transform:'none'}],{duration:380,easing:'steps(1,end)'}));
    for(let i=0;i<4;i++)pdBit(tv,'',`left:0;top:${rnd(.1,.9)*H}px;width:${W}px;height:2px;background:linear-gradient(90deg,rgba(255,40,60,0),rgba(255,232,234,.8),rgba(255,40,60,0))`,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:rnd(90,180),delay:rnd(0,320)});
    /* se apaga: dos mitades negras se cierran a una raya y la raya se encoge a un puntito */
    const blk=`width:${W}px;background:#050001;left:0`;
    [0,1].forEach(b=>pdBit(tv,'',`${blk};${b?'bottom':'top'}:0;height:${H/2+1}px;transform-origin:50% ${b?'100%':'0'}`,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.18},{transform:'scaleY(1)'}],{duration:ON-OFF,delay:OFF,easing:'cubic-bezier(.7,0,.9,.6)',fill:'both'}));
    pdBit(tv,'',`left:0;top:${H/2-1}px;width:${W}px;height:2px;background:#fff0f2;box-shadow:0 0 8px #ff2a3a,0 0 18px #ff2a3a`,[{transform:'scaleX(1) scaleY(4)',opacity:0},{transform:'scaleX(1)',opacity:1,offset:.35},{transform:'scaleX(.01)',opacity:1,offset:.8},{transform:'scaleX(.01)',opacity:0}],{duration:360,delay:OFF+40,easing:'cubic-bezier(.7,0,.3,1)',fill:'both'});
    pdBit(tv,'',`left:${W/2-5}px;top:${H/2-5}px;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#fff,#ff8a95 45%,rgba(255,42,58,0));box-shadow:0 0 12px #ff2a3a`,[{opacity:0},{opacity:1,offset:.2},{opacity:0,transform:'scale(.2)'}],{duration:420,delay:OFF+300,fill:'both'});
    /* la terminal */
    const fs=Math.max(10,Math.min(14,H*.085)),tx=pdBit(tv,'',`left:10%;top:${H/2-fs*2.2}px;width:80%;color:#ff5a68;font:800 ${fs}px/1.5 ${MONO};text-shadow:0 0 6px #ff2a3a;white-space:pre;z-index:5`,[{opacity:0},{opacity:1,offset:.02},{opacity:1,offset:.98},{opacity:0}],{duration:ON-OFF-750,delay:OFF+700,fill:'both'});
    const L1=document.createElement('div'),br=document.createElement('div'),L3=document.createElement('div');br.style.cssText=`height:${fs*.6}px;border:1px solid #ff2a3a;margin:3px 0;position:relative;overflow:hidden`;br.innerHTML='<b style="position:absolute;left:0;top:0;bottom:0;width:0;background:#ff2a3a;box-shadow:0 0 8px #ff2a3a"></b>';L3.style.color='#ffe6e9';tx.append(L1,br,L3);
    const type=(el,t,d,ms)=>{for(let i=0;i<=t.length;i++)late(d+i*ms,()=>{el.textContent=t.slice(0,i)+(i<t.length?'█':'')})};
    type(L1,'> REINICIANDO…',OFF+720,26);br.firstChild.animate([{width:'0%'},{width:'100%'}],{duration:520,delay:OFF+1130,easing:'steps(8,end)',fill:'both'});
    const LM='> +57 → EQUIPO 1 ✔';type(L3,LM,OFF+1700,Math.min(22,300/LM.length));
    /* prende: se abre de la raya, destello, la imagen brinca */
    late(ON,()=>{tv.querySelectorAll('.pd-b').forEach(e=>{if(e.style.background==='rgb(5, 0, 1)'||e.style.backgroundColor==='rgb(5, 0, 1)')e.remove()});
      [0,1].forEach(b=>pdBit(tv,'',`${blk};${b?'bottom':'top'}:0;height:${H/2+1}px;transform-origin:50% ${b?'100%':'0'}`,[{transform:'scaleY(1)'},{transform:'scaleY(0)'}],{duration:380,easing:'cubic-bezier(.6,0,.3,1)',fill:'both'}));
      pdTint(tv,'#fff0f2',.6,380);tv.animate([{transform:'none'},{transform:`translateY(${-H*.08}px)`,offset:.25},{transform:`translateY(${H*.04}px)`,offset:.45},{transform:'translateX(-4px)',offset:.7},{transform:'none'}],{duration:420,delay:120,easing:'steps(1,end)'})});
    /* la mira se cierra sobre su marcador, le llegan los puntos y se queda brillando */
    late(ON+420,()=>{const r=c.getBoundingClientRect(),x0=r.left-R.left,y0=r.top-R.top,z=10;
      [[0,0],[1,0],[0,1],[1,1]].forEach(([x,y])=>pdBit(tv,'',`left:${x?x0+r.width-z:x0}px;top:${y?y0+r.height-z:y0}px;width:${z}px;height:${z}px;border-${x?'right':'left'}:3px solid #ff2a3a;border-${y?'bottom':'top'}:3px solid #ff2a3a`,[{transform:`translate(${x?30:-30}px,${y?20:-20}px)`,opacity:0},{transform:'none',opacity:1,offset:.35},{transform:'none',opacity:1,offset:.85},{opacity:0}],{duration:1100,easing:'cubic-bezier(.3,.8,.3,1)'}));
      late(380,()=>{c.classList.add('pd-cpg');sb.textContent='177';sb.animate([{transform:'scale(1.6)',color:'#ff8a95'},{transform:'none'}],{duration:500});const[x,y]=at(a);pdBit(tv,'pd-boom pd-cpb',`left:${x}px;top:${y}px`,[{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(4)',opacity:0}],{duration:600,easing:'cubic-bezier(.15,.75,.3,1)'});
        for(let i=0;i<14;i++){const an=rnd(0,6.3),d=rnd(30,70);pdBit(tv,'pd-em pd-rs',`left:${x}px;top:${y}px`,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d}px) scale(.4)`,opacity:0}],{duration:rnd(400,700),easing:'ease-out'})}})});
    return}
  if(fx!=='lava'){pdTint(tv,'#fff',.6,600);pdShake(tv,300,3);return}
  /* set «Kaiju volcán» (dic 2026, como en la tele: FXP.lava en j_fxp.js). Cada vez que se repite, lo de antes ya no sigue (g) */
  tv.__pg=(tv.__pg||0)+1;const g=tv.__pg,late=(ms,f)=>setTimeout(()=>{if(tv.isConnected&&tv.__pg===g)f()},ms);
  const blob=(x,y,dx,dy,ms,dl)=>pdBit(tv,'pd-blob',`left:${x}px;top:${y}px`,[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.5)`,opacity:0}],{duration:ms,delay:dl||0,easing:'cubic-bezier(.3,0,.8,.6)',fill:'backwards'});
  /* «Fundición»: la luz se junta en su marcador, el rayo sale de ahí y barre las fichas UNA vez; se vuelven lava, se derriten y
     gotean a un charco; el número del marcador se funde y se forja con el total nuevo; luego todo se enfría */
  if(m==='st'){const F=[...tv.querySelectorAll('.pd-f[data-i="0"],.pd-f[data-i="1"]')],lb=tv.querySelector('.pd-t.t0'),sc=tv.querySelector('.t0 b'),[ox,oy]=at(sc);
    pdBit(tv,'pd-boom',`left:${ox}px;top:${oy}px`,[{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{transform:'translate(-50%,-50%) scale(1.3)',opacity:1,offset:.85},{transform:'translate(-50%,-50%) scale(.6)',opacity:0}],{duration:800});
    for(let i=0;i<10;i++){const an=rnd(0,6.3),d=rnd(26,46);blob(ox+Math.cos(an)*d,oy+Math.sin(an)*d,-Math.cos(an)*d,-Math.sin(an)*d,500,rnd(0,300))}
    const r0=F[0].getBoundingClientRect(),r1=F[F.length-1].getBoundingClientRect(),far=r1.right-R.left-8,top=Math.min(r0.top,r1.top)-R.top-4,bot=Math.max(r0.bottom,r1.bottom)-R.top+6,
      ang=y=>Math.atan2(y-oy,far-ox)*180/Math.PI,L=Math.hypot(far-ox,bot-oy)+10,bw=Math.max(10,r0.height*.55);
    late(750,()=>{pdBit(tv,'pd-lbm',`left:${ox}px;top:${oy-bw/2}px;width:${L}px;height:${bw}px`,[{transform:`rotate(${ang(top)}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang(top)}deg) scaleX(1)`,opacity:1,offset:.14},
        {transform:`rotate(${ang(bot)}deg) scaleX(1)`,opacity:1,offset:.78},{transform:`rotate(${ang(bot)}deg) scaleX(1)`,opacity:0}],{duration:1300,easing:'ease-in-out'});pdTint(tv,'#ff6a14',.3,1400);
      F.forEach((f,i)=>late(260+i*170,()=>{f.classList.add('pd-hot');const[x,y]=at(f);pdBit(tv,'pd-boom',`left:${x}px;top:${y}px`,[{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:'translate(-50%,-50%) scale(2)',opacity:0}],{duration:500});
        const[bx,by]=at(f,0,1);for(let k=0;k<7;k++)late(rnd(300,1900),()=>blob(bx+rnd(6,f.offsetWidth-6),by+4,0,H-by-8,rnd(500,750)))}))});
    /* el charco debajo de las fichas */
    const pud=pdBit(tv,'pd-pud',`left:${(r0.left+r1.right)/2-R.left}px;top:${H-12}px;width:${r1.right-r0.left}px;height:14px`,[{transform:'translate(-50%,-50%) scale(.1,.2)',opacity:0},{transform:'translate(-50%,-50%) scale(.1,.2)',opacity:1,offset:.25},{transform:'translate(-50%,-50%) scale(1,1)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) scale(1,.8)',opacity:1,offset:.85},{transform:'translate(-50%,-50%) scale(.9,.5)',opacity:0}],{duration:4400,delay:300,fill:'backwards'});
    /* el marcador se funde y se forja con el total nuevo */
    late(2700,()=>{if(!sc)return;sc.animate([{transform:'scaleY(1)',filter:'brightness(1) blur(0px)',color:'#ffd23f'},{transform:'scaleY(1.7) translateY(20%)',filter:'brightness(1.8) blur(1.5px)',color:'#ff8a1a',offset:.45},{transform:'scaleY(1)',filter:'brightness(1.3) blur(0px)',color:'#fff3c0'}],{duration:900});
      late(420,()=>{sc.textContent='177';const[x,y]=at(sc);for(let k=0;k<8;k++)blob(x+rnd(-10,10),y,rnd(-26,26),-rnd(10,26),rnd(400,600))})});
    late(3500,()=>F.forEach(f=>{f.classList.remove('pd-hot');const[x,y]=at(f,.5,0);for(let k=0;k<3;k++)pdBit(tv,'pd-smk',`left:${x+rnd(-20,20)}px;top:${y}px`,[{transform:'translateY(0) scale(.5)',opacity:.6},{transform:`translateY(-${rnd(16,30)}px) scale(1.5)`,opacity:0}],{duration:1100,delay:rnd(0,300),fill:'backwards'})}));return}
  /* «Corona de magma»: tres anillos de lava suben, giran alrededor de su tarjeta, se cierran sobre ella y estalla; le queda una
     corona de flamitas */
  if(m==='mv'){const c=tv.querySelector('.pd-card'),a=c.querySelector('.vt-av'),[x,y]=at(a),aw=a.offsetWidth||30;c.classList.add('pd-chg');
    for(let i=0;i<3;i++){const rw=aw*(2.1+(i===1?.2:0)),rh=rw*.26,yi=y+(i-1)*aw*.42;
      pdBit(tv,'pd-ring',`left:${x-rw/2}px;top:${yi-rh/2}px;width:${rw}px;height:${rh}px`,[{transform:`translateY(${H-yi+20}px) scale(2.4)`,opacity:0},{transform:`translateY(${(H-yi+20)*.4}px) scale(1.6)`,opacity:1,offset:.09},{transform:'translateY(0px) scale(1)',opacity:1,offset:.2},
        {transform:'translateY(0px) scale(1.06)',opacity:1,offset:.5},{transform:'translateY(0px) scale(.97)',opacity:1,offset:.86},{transform:`translateY(${y-yi}px) scale(.25)`,opacity:1,offset:.98},{transform:`translateY(${y-yi}px) scale(.2)`,opacity:0}],{duration:2600-i*330,delay:i*330,easing:'ease-in-out',fill:'backwards'})}
    late(2640,()=>{c.classList.remove('pd-chg');c.classList.add('pd-mvl');pdTint(tv,'#ff7a1a',.45,900);
      pdBit(tv,'pd-boom',`left:${x}px;top:${y}px`,[{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(3)',opacity:0}],{duration:700});
      [0,180].forEach(dl=>pdBit(tv,'pd-ring',`left:${x-aw}px;top:${y+aw*.5-aw*.15}px;width:${aw*2}px;height:${aw*.3}px`,[{transform:'scale(.6)',opacity:1},{transform:`scale(${(W*.9/(aw*2)).toFixed(2)})`,opacity:0}],{duration:800,delay:dl,easing:'ease-out',fill:'backwards'}));
      for(let k=0;k<18;k++){const an=-Math.PI/2+rnd(-.9,.9),d=rnd(30,70);blob(x,y-aw*.3,Math.cos(an)*d,Math.sin(an)*d+rnd(10,40),rnd(700,1000))}
      for(let j=0;j<7;j++){const th=j/7*6.283,fx=x+aw*.55*Math.cos(th),fy=y-aw*.75+aw*.12*Math.sin(th);
        pdBit(tv,'pd-fl',`left:${fx}px;top:${fy}px`,[{transform:'translate(-50%,-80%) scale(.2)',opacity:0},{transform:'translate(-50%,-80%) scale(1.1)',opacity:1,offset:.15},{transform:'translate(-50%,-80%) scale(.85)',opacity:1,offset:.4},{transform:'translate(-50%,-80%) scale(1.1)',opacity:1,offset:.65},{transform:'translate(-50%,-80%) scale(.3)',opacity:0}],{duration:1800,delay:j*40,fill:'backwards'})}});return}
  if(m==='cl'){pdTint(tv,'#fff',.8,450);pdShake(tv,350,4);pdEmbers(tv,34,1800);return}}
function pwPrev(id,why){const x=(typeof PWRM!=='undefined'&&PWRM[id])||{},m=(PWM.find(y=>y.k===x.m)||{}),on=!!(PF.eq.pw&&PF.eq.pw[x.m]===id),mine=!why&&B.own('pw',id);
  const s=sheet('vtry',`<h3>${esc(x.e||'⚡')} ${esc(x.n||'Poder')}</h3><p class="vt-s">${esc(m.e||'')} Momento: ${esc(m.n||'')}</p>${pdTv(x)}<button type="button" class="ghost sm vt-again">▶ Verlo otra vez</button><div class="vt-pw"><span>${esc(x.e||'⚡')}</span><p>${esc(x.d||'')}</p></div>
    ${why?`<div class="vt-how"><b>🔒 Cómo conseguirlo</b><p>${esc(why)}</p></div>`:on?'<p class="vt-on">✅ Ya lo traes puesto</p>':mine?'<button type="button" class="big vt-wear">✨ Ponérmelo</button>':''}`);
  const tv=$('.pd',s),go=()=>pdPlay(tv);setTimeout(go,400);$('.vt-again',s).onclick=go;
  const w=$('.vt-wear',s);if(w)w.onclick=()=>{PF.eq.pw=Object.assign({},PF.eq.pw||{});PF.eq.pw[x.m]=id;PF.eq=eqClean(PF.eq);B.pfSave();try{B.profDraw()}catch(er){}try{B.meSend()}catch(er){}s.remove();B.toast('⚡ Listo: '+x.n)}}
function vtry(g,v,why){if(g==='pw')return pwPrev(v,why);const now=cur(),nw=with1(g,v),on=!why&&isOn(g,v);
  if(g==='a'){nw.ms={l:1,c:0}}
  const big=g==='h'||g==='ce';
  const s=sheet('vtry',`<h3>👁 Vista previa</h3><p class="vt-s">${esc(CATN[g]||'')}: <b>${esc(nameOf(g,v))}</b></p>`+
    (g==='h'?`<div class="vt-race"></div>`:g==='ce'?sala(nw):
    `<div class="vt-cmp"><div class="vt-col"><small>Lo que traes</small><div class="vt-sc" data-k="now">${scene(g,now)}</div><em>${esc(nameOf(g,g==='av'?now.av:now[g]))}</em></div>
    <div class="vt-col new"><small>Así se ve</small><div class="vt-sc" data-k="new">${scene(g,nw)}</div><em>${esc(nameOf(g,v))}</em></div></div>`)+
    (g==='a'&&msOk(v)?`<div class="vt-ms"><b>✨ Maestría</b><div class="vt-msb">${[1,2,3].map(l=>`<button type="button" class="md-op${l===1?' on':''}" data-vtl="${l}">Nivel ${l}</button>`).join('')}</div><small>Así se ve en cada nivel, aunque todavía no lo tengas.</small></div>`:'')+
    (g==='ce'||g==='w'||g==='h'?`<button type="button" class="ghost sm vt-again">▶ ${g==='h'?'Otra carrera':'Verla otra vez'}</button>`:'')+
    (why?`<div class="vt-how"><b>🔒 Cómo conseguirlo</b><p>${esc(why)}</p></div>`:on?'<p class="vt-on">✅ Ya lo traes puesto</p>':'<button type="button" class="big vt-wear">✨ Ponérmelo</button>'));
  let go;if(g==='h'){const r=$('.vt-race',s);go=()=>{clearInterval(LOOP);lanes(r,nw,now)};go()}else{go=()=>playIn(g==='ce'?$('.vt-sala',s):$('[data-k=new]',s),g,v);setTimeout(go,350)}
  const ag=$('.vt-again',s);if(ag)ag.onclick=go;
  $$('[data-vtl]',s).forEach(b=>b.onclick=()=>{$$('[data-vtl]',s).forEach(x=>x.classList.toggle('on',x===b));nw.ms={l:+b.dataset.vtl,c:0};const i=$('[data-k=new] .vt-av',s);if(i)i.className='vt-av lg'+auraCls(nw.a)+msCls(nw)});
  const w=$('.vt-wear',s);if(w)w.onclick=()=>{const e=Object.assign({},nw);delete e.ms;wear(e);s.remove()}}
/* el 👁 de cada cosa, el «Ver los 3 niveles» de la maestría y el color del nivel 3 */
document.addEventListener('click',ev=>{const b=ev.target.closest('.pc-eye');if(b){ev.preventDefault();ev.stopPropagation();vtry(b.dataset.eye,b.dataset.ev,b.dataset.elk||'');return}
  if(ev.target.closest('[data-msprev]')){msPrev();return}
  const c=ev.target.closest('#vtry [data-vmsc]');if(c){const s=$('#vtry'),a=s&&s.dataset.msa;if(a==null)return;const v=/^-?\d+$/.test(a)?+a:a;$('.vt-ms',s).innerHTML=msRow(v,+c.dataset.vmsc)}},true);
window.__vtry=vtry;
function wear(e){if(e.av&&e.av!==B.P.av)B.myAvSet(e.av);const q=Object.assign({},e);delete q.av;PF.eq=eqClean(Object.assign({},PF.eq,q));B.pfSave();try{B.profDraw()}catch(er){}try{B.drawMe()}catch(er){}try{B.meSend()}catch(er){}}
/* ===== así me ven los demás ===== */
function seen(){const e=cur(),av=avOf(e),ac=auraCls(e.a),nm=esc(PF.nm||B.P.name||'Tú'),tt=e.t?`<small class="${titCls(e.t).trim()}">${titH(e.t,'«'+lgTitle(e.t)+'»',1)}</small>`:'';
  const s=sheet('vseen',`<h3>👀 Así me ven los demás</h3><p class="vt-s">Así sales en la tele y en los celulares de los demás.</p>
    <h5>📺 En la sala de espera</h5><div class="vt-row tv">${`<div class="vt-pl"><i class="vt-av${ac}">${avSVG(av)}</i><span><b>${nm}</b>${tt}</span></div>`}</div>
    <h5>🏆 En el marcador</h5><div class="vt-sb"><i class="vt-av sm${ac}">${avSVG(av)}</i><b>${nm}</b><em>120</em></div>
    <h5>💬 En el chat</h5>${scene('bu',e)}
    <h5>🔤 Cuando contestas</h5>${scene('w',e)}
    <h5>🐴 En la carrera del botón</h5>${scene('h',e)}
    ${e.ce?`<h5>✨ Al llegar a la sala</h5>${scene('ce',e)}<button type="button" class="ghost sm vt-again">▶ Ver mi entrada</button>`:''}`);
  setTimeout(()=>{playIn(s,'w',e.w);},300);const ag=$('.vt-again',s);if(ag)ag.onclick=()=>playIn($$('.vt-row',s)[1]||s,'ce',e.ce)}
/* ===== conjuntos (hasta 3 con nombre) y «Sorpréndeme» ===== */
const SETS=()=>{if(!Array.isArray(PF.sets))PF.sets=[];return PF.sets};
let UNDO=null;
function surprise(){const O=B.VOWN||{},pick=L=>L&&L.length?L[Math.floor(Math.random()*L.length)]:'';UNDO=cur();const e={};
  ['t','a','sk','ac','fo','h','w','bu','ce'].forEach(g=>{const L=(O[g]||[]).slice();if(g!=='a')L.push('');const v=pick(L);if(g==='a')e.a=v===''?-1:/^-?\d+$/.test(v)?+v:v;else e[g]=v});
  const avs=(O.av||[]);if(avs.length)e.av=pick(avs);wear(e);tools();B.toast('🎲 ¡Sorpresa! Si no te gusta, toca «Deshacer».')}
function setSave(i){const L=SETS(),inp=$('#vsetn');const n=(inp&&inp.value||'').trim().slice(0,16)||('Conjunto '+(i+1));L[i]={n,e:cur(),t:Date.now()};B.pfSave();tools();B.toast('👗 Guardé «'+n+'»')}
function setUse(i){const x=SETS()[i];if(!x)return;UNDO=cur();wear(x.e);tools();B.toast('👗 Te pusiste «'+x.n+'»')}
function tools(){const p=$('#ptab-v'),sl=$('#vslots');if(!p||!sl)return;let t=$('#vtools');if(!t){t=document.createElement('div');t.id='vtools';t.className='vtools';sl.after(t)}
  t.hidden=sl.hidden;if(t.hidden)return;const L=SETS();
  /* sets completos que tienes y que traen su vitrina (dic 2026): un botón para verla */
  const VS=typeof giftSets==='function'?giftSets().filter(x=>x.vit&&x.items.length&&x.items.every(k=>PF.own&&PF.own[k])):[];
  t.innerHTML=`${VS.length?`<p class="vsl-lab">Mis sets <b>Velos en su vitrina</b></p><div class="vt-bar">${VS.map(x=>`<button type="button" class="ghost sm" data-vt="vit" data-v="${esc(x.vit)}">🎬 ${esc(x.e)} ${esc(x.n)}</button>`).join('')}</div>`:''}<div class="vt-bar"><button type="button" class="ghost sm" data-vt="seen">👀 Así me ven</button><button type="button" class="ghost sm" data-vt="sur">🎲 Sorpréndeme</button>${UNDO?'<button type="button" class="ghost sm" data-vt="undo">↩️ Deshacer</button>':''}</div>
    <p class="vsl-lab">Mis conjuntos <b>Hasta 3, con nombre</b></p><div class="vt-sets">${[0,1,2].map(i=>{const x=L[i];return x?`<div class="vt-set"><button type="button" class="vt-su" data-vt="use" data-i="${i}"><i class="vt-av sm${auraCls(x.e.a)}">${avSVG(avOf(x.e))}</i><b>${esc(x.n)}</b></button><button type="button" class="vt-sd" data-vt="del" data-i="${i}" aria-label="Borrar ${esc(x.n)}">✕</button></div>`:`<button type="button" class="vt-set empty" data-vt="new" data-i="${i}">＋ Guardar lo que traigo</button>`}).join('')}</div>`}
document.addEventListener('click',ev=>{const b=ev.target.closest('#vtools [data-vt]');if(!b)return;const k=b.dataset.vt,i=+b.dataset.i;
  if(k==='seen')seen();else if(k==='sur')surprise();else if(k==='undo'){if(UNDO){wear(UNDO);UNDO=null;tools()}}
  else if(k==='use')setUse(i);else if(k==='vit'){if(B.vitOpen)B.vitOpen(b.dataset.v)}
  else if(k==='del'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='¿Borrar?';return}SETS().splice(i,1);B.pfSave();tools()}
  else if(k==='new'){sheet('vsetq',`<h3>👗 Guardar conjunto</h3><p class="vt-s">Ponle nombre a lo que traes puesto.</p><div class="vt-big"><i class="vt-av lg${auraCls(PF.eq.a)}">${avSVG(avOf(cur()))}</i></div><form class="dia-f" id="vsetf"><input id="vsetn" maxlength="16" placeholder="Por ejemplo: Navideño" autocomplete="off"><button type="submit" class="big">Guardar</button></form>`);
    $('#vsetf').addEventListener('submit',e=>{e.preventDefault();setSave(i);const q=$('#vsetq');if(q)q.remove()})}});
/* la barra sale con «Lo que traes puesto» (se esconde al abrir una categoría) */
{const sl=$('#vslots');if(sl){new MutationObserver(tools).observe(sl,{attributes:true,attributeFilter:['hidden'],childList:true})}}
/* ===== mis partidas y mejor compañero (plan grande, dic 2026): la tele manda «fin» y «chem» ===== */
const HX=window.__btXh=window.__btXh||{};
{const f0=HX.fin;HX.fin=m=>{try{const L=Array.isArray(PF.hist)?PF.hist:(PF.hist=[]),t=B.P.team,me=(m.pod||[]).concat(m.hl||[]).find(x=>x&&x.uid===B.P.uid);
  L.unshift({ts:Date.now(),w:m.w,sc:Array.isArray(m.sc)?m.sc.slice(0,2):[0,0],n:Array.isArray(m.names)?m.names.slice(0,2).map(x=>String(x).slice(0,20)):['',''],t,ev:m.ev?String(m.ev).slice(0,30):'',mvp:me&&me.r?String(me.r).slice(0,10):''});
  L.length=Math.min(L.length,20);B.pfSave();phist()}catch(e){}if(f0)f0(m)}}
HX.chem=m=>{if(m&&m.bf&&typeof m.bf==='object'){PF.bf={n:String(m.bf.n||'').slice(0,14),g:+m.bf.g||0,w:+m.bf.w||0};B.pfSave();phist()}};
function phist(){const e=$('#phistn');if(!e)return;const L=PF.hist||[],bf=PF.bf;e.textContent=(bf&&bf.n?`🤝 Tu mejor compañero: ${bf.n} (${bf.w} ganada${bf.w===1?'':'s'} juntos)`:'Tus últimas partidas y tu mejor compañero')+(L.length?` · ${L.length} partida${L.length===1?'':'s'}`:'')}
function histShow(){const L=PF.hist||[],bf=PF.bf,d=ts=>new Date(ts).toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' '+new Date(ts).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'});
  const TR=Array.isArray(PF.tor)?PF.tor:[];sheet('vhist',`<h3>📜 Mis partidas</h3>${TR.length?`<div class="vt-how"><b>🏆 Mis torneos</b>${TR.map(x=>`<p>${['🥇','🥈','🥉'][x.p-1]||'🏅'} ${x.p}.º de ${x.n} · ${x.g} partidas · ${new Date(x.d).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})}</p>`).join('')}</div>`:''}${bf&&bf.n?`<div class="vt-how"><b>🤝 Tu mejor compañero: ${esc(bf.n)}</b><p>Han jugado ${bf.g} partidas juntos y ganado ${bf.w}.</p></div>`:''}`+
    (L.length?`<ul class="vt-hl">${L.map(h=>{const r=h.w<0?'🤝 Empate':h.w===h.t?'🏆 Ganamos':h.t===0||h.t===1?'😅 Perdimos':'👀 Viste';
      return `<li><b>${r}</b><span>${esc(h.n[0])} ${h.sc[0]} – ${h.sc[1]} ${esc(h.n[1])}</span><small>${d(h.ts)}${h.mvp?' · ⭐ '+esc(h.mvp):''}${h.ev?' · '+esc(h.ev):''}</small></li>`}).join('')}</ul>`:'<p class="vt-s">Todavía no hay partidas en este celular. ¡Juega una!</p>'))}
document.addEventListener('click',ev=>{if(ev.target.closest('#phist'))histShow()});
{const pr=$('#prof');if(pr)new MutationObserver(()=>{if(!pr.hidden)phist()}).observe(pr,{attributes:true,attributeFilter:['hidden']})}
/* DEMO (dic 2026): el «efecto especial» del fondo «Tormenta eléctrica» (set «Caprini»): con él puesto, una opción para que el
   animalito se glitchee con los rayos (PF.eq.fg; el id del animalito lleva fo_caprig, ver foFx en logros.js) */
function fgBox(){const d=$('#profeq [data-cat="fo"]');let b=d&&$('#fgbox',d);if(!d||d.hidden||!B.own('fo','fo_capri')){if(b)b.remove();return}
  const on=!!PF.eq.fg,pu=PF.eq.fo==='fo_capri';
  const h=`<b class="ms-h">⚡ Efecto especial · «Tormenta eléctrica»</b><div class="fg-row"><i class="vt-av lg">${avSVG(avJoin(B.P.av,PF.eq.sk,PF.eq.ac,'fo_caprig'))}</i>
    <p>Tu animalito <b>se glitchea</b> con los rayos del fondo: le cae uno, se apaga en estática roja, se teletransporta con doble imagen y regresa. Se ve en la sala, el marcador y tu perfil.${pu?'':' <b>Ponte el fondo para usarlo.</b>'}</p></div>
    <div class="ms-ops"><span>Efecto:</span><button type="button" class="md-op${on?' on':''}" data-fgo="1">⚡ Prendido</button><button type="button" class="md-op${on?'':' on'}" data-fgo="0">Apagado</button></div>`;
  if(!b){b=document.createElement('div');b.id='fgbox';b.className='pcard msbox';b.setAttribute('data-ext','1');const ch=$('.prof-chips',d);ch?ch.after(b):d.append(b)}
  if(b._h!==h){b._h=h;b.innerHTML=h}}
document.addEventListener('click',e=>{const o=e.target.closest('#fgbox [data-fgo]');if(!o)return;PF.eq.fg=o.dataset.fgo==='1'?1:0;PF.eq=eqClean(PF.eq);B.pfSave();
  try{B.profDraw()}catch(er){}try{B.meSend()}catch(er){}fgBox();B.toast(PF.eq.fg?'⚡ Efecto especial prendido':'Efecto especial apagado')});
window.__fgBox=fgBox;
window.__vest={vtry,msPrev,pwPrev,pdPlay,seen,surprise,setSave,setUse,tools,histShow};
})();
