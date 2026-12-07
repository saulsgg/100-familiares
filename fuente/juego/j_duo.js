/* ===================== PAREJAS EN LA SALA (dic 2026, aprobado) =====================
   «Dupla imbatible» (5 ganadas seguidas juntos) y «Seis siete» (uno atinó 6 y el otro 7 en la clasificatoria): cuando esa
   pareja está en el MISMO equipo en la sala, sus animalitos se unen con un hilo de luz (turquesa-rosa con un pulso que
   viaja y un nudo en medio; en «Seis siete» dos hebras que se trenzan con el «6» y el «7») y la primera vez de la noche
   salen JUNTOS: sus tarjetas esperan, el hilo se dibuja desde los dos lados, chocan en el centro con un destello y salen
   las dos al mismo tiempo. Después sigue la entrada de cada quien (ya sin volver a esconder su tarjeta: ENTQ.shown).
   - Cada celular manda dp = [[id de su pareja, 'imb'|'s67'],…] (lgDp en logros.js); el id es el de su celular o el del
     perfil de quien juega desde la pantalla (como el pu de gend). Basta con que uno de los dos la tenga.
   - Mientras la pareja espera su entrada juntos, sus entradas de cada quien no salen (ENTQ.hold).
   - Se anota en j-entd como «duo|id|id|tipo», con las mismas reglas que las entradas (primera partida de la noche, solo
     cuando de verdad se vio, si se corta se repite).
   - Ligero / tele vieja: el hilo quieto (se acomoda cada 0.7 s) y la entrada solo con opacidad y transform. */
var DUO={lk:{},raf:0,iv:0,busy:null,t:0,cool:{},seen:{},svg:null};
const duoPid=p=>p.local?(p.puid||''):p.uid;
const DUOC={imb:['#1fd1c1','#ff2d8a'],s67:['#ff2d8a','#1fd1c1']};
const DNS='http://www.w3.org/2000/svg',dmk=(t,a,p)=>{const e=document.createElementNS(DNS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
function duoKind(a,b){const f=(p,id)=>(Array.isArray(p.dp)?p.dp:[]).filter(x=>x&&x[0]===id).map(x=>x[1]),k=f(a,duoPid(b)).concat(f(b,duoPid(a)));
  return k.indexOf('s67')>=0?'s67':k.indexOf('imb')>=0?'imb':''}
function duoPairs(){const L=nhPlayers().filter(p=>p.team>=0),o=[];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.team!==b.team)continue;
    const ia=duoPid(a),ib=duoPid(b);if(!ia||!ib||ia===ib)continue;const k=duoKind(a,b);if(!k)continue;
    const s=a.uid<b.uid?[a,b]:[b,a];o.push({a:s[0],b:s[1],k,id:s[0].uid+'|'+s[1].uid+'|'+k,ek:'duo|'+[ia,ib].sort().join('|')+'|'+k})}
  return o}
const duoOn=()=>{const l=$('#lobby'),t=$('#tab-eq');return !!(l&&!l.hidden&&t&&!t.hidden)};
const duoAv=u=>{const li=$(`#lteams li[data-uid="${CSS&&CSS.escape?CSS.escape(u):u}"]`);return li&&li.querySelector('.j-pav')};
const duoLi=u=>$(`#lteams li[data-uid="${CSS&&CSS.escape?CSS.escape(u):u}"]`);
const duoCt=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2}};
/* la capa del hilo: dentro de la sala (así la tapan los avisos que van encima de la sala) y encima de las tarjetas */
function duoSvg(){let s=DUO.svg;if(s&&s.parentNode)return s;const l=$('#lobby');if(!l)return null;
  s=DUO.svg=dmk('svg',{id:'duol','aria-hidden':'true'});s.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:3;overflow:visible;transition:opacity .4s';
  l.appendChild(s);return s}
/* la curva: sale de un animalito, se abre hacia afuera y llega al otro (recortada al borde de cada animalito) */
function duoCurve(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,s=nx>0?-1:1,k=Math.max(46,d*.42)*s;
  const c1={x:a.x+dx*.2+nx*k,y:a.y+dy*.2+ny*k},c2={x:a.x+dx*.8+nx*k,y:a.y+dy*.8+ny*k};
  const P=t=>{const u=1-t;return{x:u*u*u*a.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*b.x,y:u*u*u*a.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*b.y}};
  let ta=0,tb=1;while(ta<.45&&Math.hypot(P(ta).x-a.x,P(ta).y-a.y)<a.r+4)ta+=.005;while(tb>.55&&Math.hypot(P(tb).x-b.x,P(tb).y-b.y)<b.r+4)tb-=.005;
  const poly=(t0,t1)=>{let s='';const N=40;for(let i=0;i<=N;i++){const p=P(t0+(t1-t0)*i/N);s+=(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)}return s};
  return{P,ta,tb,poly,d:poly(ta,tb)}}
/* una hebra que se trenza alrededor de la curva («Seis siete») */
function duoStrand(cv,ph,amp,n,t0,t1){let s='';const N=50;for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N,p=cv.P(t),q=cv.P(Math.min(1,t+.002)),dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,
  w=Math.sin(t*Math.PI)*amp*Math.sin(t*Math.PI*2*n+ph);s+=(i?'L':'M')+(p.x-dy/d*w).toFixed(1)+','+(p.y+dx/d*w).toFixed(1)}return s}
function duoLink(q){let o=DUO.lk[q.id];if(o)return o;const s=duoSvg();if(!s)return null;
  const g=dmk('g',{class:'dl'},s),c=DUOC[q.k],gid='duog'+Math.random().toString(36).slice(2,7);
  const gr=dmk('linearGradient',{id:gid,gradientUnits:'userSpaceOnUse'},dmk('defs',{},g));dmk('stop',{offset:'0','stop-color':c[0]},gr);dmk('stop',{offset:'1','stop-color':c[1]},gr);
  o={q,u1:q.a.uid,u2:q.b.uid,k:q.k,g,gr,t0:performance.now(),pr:null,key:''};
  if(q.k==='imb'){o.halo=dmk('path',{fill:'none',stroke:`url(#${gid})`,'stroke-width':'16','stroke-linecap':'round',opacity:'.25'},g);
    o.mid=dmk('path',{fill:'none',stroke:`url(#${gid})`,'stroke-width':'6','stroke-linecap':'round',opacity:'.85'},g);
    o.core=dmk('path',{fill:'none',stroke:'#fffaf0','stroke-width':'1.4','stroke-linecap':'round',opacity:'.6'},g);
    o.puls=[0,1].map(()=>dmk('path',{fill:'none',stroke:'#fff','stroke-width':'5','stroke-linecap':'round','stroke-dasharray':'22 4000',opacity:'.95'},g));
    o.knot=dmk('g',{},g);dmk('rect',{x:'-7',y:'-7',width:'14',height:'14',rx:'3',fill:'#fff',transform:'rotate(45)'},o.knot);dmk('rect',{x:'-4',y:'-4',width:'8',height:'8',rx:'2',fill:c[1],transform:'rotate(45)'},o.knot)}
  else{o.s=[0,1].map(i=>({h:dmk('path',{fill:'none',stroke:c[i],'stroke-width':'9','stroke-linecap':'round',opacity:'.18'},g),m:dmk('path',{fill:'none',stroke:c[i],'stroke-width':'3.2','stroke-linecap':'round'},g)}));
    o.tag=[0,1].map(i=>{const t=dmk('g',{},g);dmk('circle',{r:'11',fill:'#1a0b24',stroke:c[i],'stroke-width':'2.5'},t);const x=dmk('text',{'text-anchor':'middle',y:'5',fill:'#fff','font-size':'14','font-weight':'900','font-family':'Rubik,system-ui,sans-serif'},t);x.textContent=i?'7':'6';return t})}
  o.ring=[0,1].map(i=>dmk('circle',{fill:'none',stroke:c[i],'stroke-width':'2.5',opacity:'0'},g));
  DUO.lk[q.id]=o;return o}
/* dibuja todos los hilos (lite = quietos: solo se vuelve a dibujar si algo se movió) */
function duoDraw(now,lite){for(const id in DUO.lk){const o=DUO.lk[id],A=duoAv(o.u1),B=duoAv(o.u2);if(!A||!B){o.g.style.display='none';continue}o.g.style.display='';
    const a=duoCt(A),b=duoCt(B),pr=o.pr==null?1:o.pr,T=(now-o.t0)/1000,anim=!lite&&pr>=1,key=[a.x,a.y,b.x,b.y,a.r].map(v=>Math.round(v)).join(',')+'|'+pr.toFixed(3);
    if(!anim&&o.key===key)continue;o.key=key;const cv=duoCurve(a,b);
    o.gr.setAttribute('x1',a.x);o.gr.setAttribute('y1',a.y);o.gr.setAttribute('x2',b.x);o.gr.setAttribute('y2',b.y);
    if(o.k==='imb'){const mt=(cv.ta+cv.tb)/2,L=pr>=1?cv.d:cv.poly(cv.ta,cv.ta+(mt-cv.ta)*pr)+cv.poly(cv.tb,cv.tb-(cv.tb-mt)*pr);
      [o.halo,o.mid,o.core].forEach(p=>p.setAttribute('d',L));
      o.puls.forEach((p,i)=>{if(!anim){p.style.opacity='0';return}p.setAttribute('d',cv.d);p.setAttribute('stroke',DUOC.imb[i]);const len=p.getTotalLength(),f=((T*.55+i*.5)%1);
        p.setAttribute('stroke-dashoffset',String(-(i?len*(1-f):len*f)+13));p.style.opacity='.95'});
      const m=cv.P(mt);o.knot.setAttribute('transform',`translate(${m.x.toFixed(1)},${m.y.toFixed(1)}) scale(${pr>=1?(anim?1+.18*Math.sin(T*4):1):0}) rotate(${anim?(T*40)%360:0})`);
      o.halo.setAttribute('opacity',String(anim?.22+.08*Math.sin(T*3):.25))}
    else{const amp=Math.min(18,Math.hypot(b.x-a.x,b.y-a.y)*.06+8),ph=anim?T*2.2:0;
      o.s.forEach((s,i)=>{const A0=cv.ta,B0=cv.tb,d=pr>=1?duoStrand(cv,i*Math.PI+ph,amp,2.5,A0,B0):duoStrand(cv,i*Math.PI+ph,amp,2.5,i?B0-(B0-A0)*pr:A0,i?B0:A0+(B0-A0)*pr);s.h.setAttribute('d',d);s.m.setAttribute('d',d)});
      o.tag.forEach((t,i)=>{const f=pr>=1?(i?cv.tb-.1:cv.ta+.1)+(anim?.05*Math.sin(T*2+i*Math.PI):0):(i?cv.tb-(cv.tb-cv.ta)*pr*.5:cv.ta+(cv.tb-cv.ta)*pr*.5),p=cv.P(Math.max(0,Math.min(1,f)));
        t.setAttribute('transform',`translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${pr>=1?1:1.25})`)})}
    o.ring.forEach((r,i)=>{const e=i?b:a,ph=(T*.7+i*.5)%1;r.setAttribute('cx',e.x);r.setAttribute('cy',e.y);r.setAttribute('r',String(e.r*(1.05+(anim?ph:0)*.45)));r.setAttribute('opacity',String(anim?.6*(1-ph):0))})}}
/* qué hilos van ahora (los de parejas que ya no están juntas se quitan) */
function duoSync(P){const want={};P.forEach(q=>{want[q.id]=1;duoLink(q)});
  for(const id in DUO.lk)if(!want[id]&&DUO.busy!==id){try{DUO.lk[id].g.remove()}catch(e){}delete DUO.lk[id]}}
function duoTick(){const on=duoOn(),P=on?duoPairs():[];duoSync(P);const s=DUO.svg;
  if(!P.length&&!DUO.busy){clearInterval(DUO.iv);DUO.iv=0;if(s)s.style.display='none';return}
  if(!on){if(s)s.style.display='none';return}
  if(s){s.style.display='';s.style.opacity=ENTQ&&ENTQ.busy&&!DUO.busy?'.25':'1'}
  if(!fxLite()||DUO.busy){if(!DUO.raf)DUO.raf=requestAnimationFrame(duoFrame)}else duoDraw(performance.now(),true)}
function duoFrame(now){DUO.raf=0;if(!duoOn())return;duoDraw(now,fxLite());if(!fxLite()||DUO.busy)DUO.raf=requestAnimationFrame(duoFrame)}
function duoRun(){if(!DUO.iv)DUO.iv=setInterval(duoTick,700);duoTick()}
/* es «nuevo» en la sala: su entrada todavía no se ve o acaba de llegar (su tarjeta sale con la de su pareja) */
function duoNew(p,d){const ce=p.eq&&p.eq.ce;if(ce&&ENT.tier(ce)>=0&&!entHad(d,p,p.uid+'|'+ce)&&entOk(p))return true;
  return performance.now()-(DUO.seen[p.uid]||0)<5000}
/* revisa si a alguna pareja le toca su entrada juntos (se llama antes de las entradas de cada quien) */
function duoScan(){if(!ENTQ)return;if(!duoOn()){ENTQ.hold={};return}
  const P=duoPairs(),now=performance.now();nhPlayers().forEach(p=>{if(p.team>=0&&!DUO.seen[p.uid])DUO.seen[p.uid]=now});
  if(P.length)duoRun();
  const hold={};if(DUO.busy){const o=DUO.lk[DUO.busy];if(o){hold[o.u1]=1;hold[o.u2]=1}}
  if(!NH.code||entLive()){ENTQ.hold=hold;return}
  const d=entDone(),tv=entTvReady();let wait=false,ch=false;
  P.forEach(q=>{if(d.u.indexOf(q.ek)>=0||(DUO.cool[q.ek]||0)>Date.now())return;
    if(!entOk(q.a)&&!entOk(q.b)){d.u.push(q.ek);ch=true;return}
    /* la de cada quien que ya empezó (o ya está en la fila) no se corta: se espera */
    const busy=p=>!!ENTQ.st[p.uid]||ENTQ.q.some(x=>x.uid===p.uid);
    [q.a,q.b].forEach(p=>{if(!busy(p))hold[p.uid]=1});
    if(DUO.busy){wait=true;return}
    const rdy=p=>p.local?entMeReady():tv;if(!rdy(q.a)||!rdy(q.b)||busy(q.a)||busy(q.b)){wait=true;return}
    duoPlay(q,d)});
  ENTQ.hold=hold;if(ch){d.at=Date.now();LSx.set('j-entd',d)}
  if(wait&&!DUO.t)DUO.t=setTimeout(()=>{DUO.t=0;try{entScan()}catch(e){}},700)}
/* la entrada juntos: las tarjetas «nuevas» esperan escondidas, el hilo se dibuja desde los dos lados (1.1 s), chocan en el
   centro con un destello y salen las dos al mismo tiempo */
function duoPlay(q,d){const o=duoLink(q);if(!o)return;const g=ENTQ.gen,lite=fxLite(),c=DUOC[q.k],H=[q.a,q.b].filter(p=>duoNew(p,d));
  DUO.busy=q.id;H.forEach(p=>{ENTQ.st[p.uid]='hide'});drawLobby();o.pr=0;o.key='';duoRun();
  let done=false;const fin=ok=>{if(done)return;done=true;if(DUO.busy===q.id)DUO.busy=null;o.pr=null;o.key='';
    H.forEach(p=>{if(ENTQ.st[p.uid]==='hide')delete ENTQ.st[p.uid]});
    if(g===ENTQ.gen){[q.a,q.b].forEach(p=>{ENTQ.shown[p.uid]=1});if(ok)entMark(q.ek);else DUO.cool[q.ek]=Date.now()+3000}
    if(!$('#lobby').hidden){drawLobby();setTimeout(()=>{try{entScan()}catch(e){}},ok?60:3100)}};
  /* a prueba de errores: pase lo que pase, a los 5 s las tarjetas salen y la fila sigue */
  setTimeout(()=>fin(false),5000);
  const t0=performance.now(),D=1100;
  const step=now=>{if(done)return;if(g!==ENTQ.gen||!duoOn()){fin(false);return}const k=Math.min(1,(now-t0)/D);o.pr=1-Math.pow(1-k,2.2);
    if(k<1){requestAnimationFrame(step);return}o.pr=1;boom()};requestAnimationFrame(step);
  function boom(){const A=duoAv(q.a.uid),B=duoAv(q.b.uid),s=duoSvg();if(!A||!B||!s){fin(false);return}
    const a=duoCt(A),b=duoCt(B),cv=duoCurve(a,b),m=cv.P((cv.ta+cv.tb)/2);
    try{sfr('rec',.55)}catch(e){}
    const f=dmk('g',{transform:`translate(${m.x.toFixed(1)},${m.y.toFixed(1)})`},s),fi=dmk('g',{},f);
    [0,1].forEach(i=>dmk('circle',{r:String(28+i*16),fill:'none',stroke:c[i],'stroke-width':String(5-i*1.5)},fi));
    if(q.k==='s67'){const t=dmk('text',{'text-anchor':'middle',y:'12','font-size':'34','font-weight':'900','font-family':'Rubik,system-ui,sans-serif',fill:'#fff',stroke:c[0],'stroke-width':'1.5'},fi);t.textContent='67'}
    else dmk('circle',{r:'9',fill:'#fff'},fi);
    try{fi.animate([{opacity:1,transform:'scale(.2)'},{opacity:1,transform:'scale(1.15)',offset:.35},{opacity:0,transform:'scale(1.6)'}],{duration:900,easing:'ease-out',fill:'forwards'}).onfinish=()=>f.remove()}catch(e){}
    setTimeout(()=>{try{f.remove()}catch(e){}},1200);
    setTimeout(()=>{if(done)return;fin(true);
      [q.a,q.b].forEach(p=>{const li=duoLi(p.uid);if(!li)return;try{li.animate(lite?[{opacity:.2,transform:'scale(.9)'},{opacity:1,transform:'scale(1.04)',offset:.55},{opacity:1,transform:'none'}]:
        [{opacity:.2,transform:'scale(.88)',filter:'brightness(2.2)'},{opacity:1,transform:'scale(1.05)',filter:'brightness(1.5)',offset:.55},{opacity:1,transform:'none',filter:'brightness(1)'}],{duration:620,easing:'ease-out'})}catch(e){}});
      /* un aro de luz que sale de cada animalito */
      [a,b].forEach((e,i)=>{const r=dmk('g',{transform:`translate(${e.x.toFixed(1)},${e.y.toFixed(1)})`},s),ri=dmk('circle',{r:String(e.r),fill:'none',stroke:c[i],'stroke-width':'4'},dmk('g',{},r));
        try{ri.parentNode.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(2.1)'}],{duration:700,easing:'ease-out',fill:'forwards'})}catch(e){}setTimeout(()=>{try{r.remove()}catch(e){}},760)})},260)}}
/* al arrancar la partida se quita todo */
function duoStop(){DUO.busy=null;if(DUO.raf)cancelAnimationFrame(DUO.raf);DUO.raf=0;clearInterval(DUO.iv);DUO.iv=0;clearTimeout(DUO.t);DUO.t=0;
  for(const id in DUO.lk){try{DUO.lk[id].g.remove()}catch(e){}}DUO.lk={};if(DUO.svg)DUO.svg.style.display='none';if(ENTQ){ENTQ.hold={};ENTQ.shown={}}}
{const s0=entScan;entScan=function(){try{duoScan()}catch(e){}return s0.apply(this,arguments)}}
{const k0=entSkip;entSkip=function(){try{duoStop()}catch(e){}return k0.apply(this,arguments)}}
try{window.__ent.entScan=entScan;window.__duo={DUO,duoPairs,duoScan,duoKind}}catch(e){}
