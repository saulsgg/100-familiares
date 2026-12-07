/* ===================== LABORATORIO 3 · arranque de la ronda ===================== */
const LSx={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const NAMES=['Turquesas','Dorados'],TCOL=['#3fe0cc','#ffc42e'];
const AV=(a=>Array.isArray(a)&&a.length===2&&AVM[a[0]]&&AVM[a[1]]&&a[0]!==a[1]?a:['ajolote','jaguar'])(LSx.get('l3-av',null));
const QS=[
  {q:'Menciona algo que se lleva a una fiesta infantil',a:[['Pastel',30],['Piñata',24],['Dulces',16],['Globos',11],['Refrescos',8],['Regalos',5]]},
  {q:'Menciona un animal que vive en una granja',a:[['Vaca',32],['Gallina',22],['Cerdo',18],['Caballo',12],['Borrego',7],['Pato',5]]},
  {q:'Menciona algo que haces antes de dormir',a:[['Lavarte los dientes',34],['Ponerte la pijama',21],['Rezar',14],['Ver el celular',12],['Leer',8],['Ir al baño',6]]},
  {q:'Menciona algo que se come en Navidad',a:[['Pavo',30],['Bacalao',20],['Romeritos',15],['Ponche',13],['Tamales',10],['Buñuelos',7]]}];
const F={qi:0,rn:1,m:0,turn:-1,rev:[],tok:0,step:'',qshown:false};
const WD=330;
const SEL=Object.assign({qi:'pa',l5:'up'},LSx.get('l3-sel2',{}));
let FOUL=LSx.get('l3-foul',true);
/* cuándo empiezan a salir las palabras, según el sonido de entrada */
const QI_T0={pa:1150,pa_v:1300,pa_4:1100,pa_dd:1200,pa_eco:1350,qi_fan:950,qi_red:1000,qi_tab:950,qi_cam:650,qi_hit:950};
const yaWait=()=>{const r=Math.random();return r<.3?600+Math.random()*700:r<.7?1600+Math.random()*1400:3300+Math.random()*2200};
/* temporizador que se cancela solo si se reinicia el paso o la ronda */
function T(ms,f){const k=F.tok;return later(ms,()=>{if(k===F.tok)f()})}
function sfr(n,vol,rate){if(S.mute||!ac())return null;const b=BUF[n];if(!b)return null;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol==null?.85:vol;s.connect(g);g.connect(SFX);s.start();return s}catch(e){return null}}
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
function pop(el,text,cls,dy){if(RM()||!el)return;const r=el.getBoundingClientRect(),p=document.createElement('div');p.className='l2-pop '+(cls||'');p.textContent=text;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+(dy||0))+'px';document.body.appendChild(p);
  p.animate([{transform:'translate(-50%,-30%) scale(.2) rotate(-10deg)',opacity:0},{transform:'translate(-50%,-110%) scale(1.15) rotate(-4deg)',opacity:1,offset:.25},{transform:'translate(-50%,-110%) scale(1) rotate(-4deg)',opacity:1,offset:.75},{transform:'translate(-50%,-170%) scale(.9) rotate(-4deg)',opacity:0}],{duration:1600,easing:'ease-out'}).onfinish=()=>p.remove()}
function shakeEl(el,amp){if(RM()||!el)return;el.animate([0,-1,.9,-.7,.5,-.3,0].map(k=>({transform:`translateX(${k*(amp||12)}px)`})),{duration:460,easing:'ease-out'})}
function spk(el,n,cols){if(RM()||!el)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<n;i++){const p=document.createElement('i');p.className='l3-spk';p.style.left=cx+'px';p.style.top=cy+'px';p.style.background=cols[i%cols.length];p.style.boxShadow=`0 0 8px ${cols[i%cols.length]}`;document.body.appendChild(p);
    const a=Math.random()*Math.PI*2,d=r.width*.45+Math.random()*r.width*.6;p.animate([{transform:'translate(-50%,-50%) scale(1.3)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:600+Math.random()*450,easing:'cubic-bezier(.15,.7,.35,1)'}).onfinish=()=>p.remove()}}

/* ===================== LETRAS DE AEROPUERTO ===================== */
let lastFlap=0;const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',DIG='0123456789';
function flapSnd(){const n=performance.now();if(n-lastFlap<26)return;lastFlap=n;sfr('flap',.3,.9+Math.random()*.25)}
const poolOf=c=>/[0-9]/.test(c)?DIG:/[A-ZÁÉÍÓÚÜÑ]/.test(c)?ABC:'';
function cellsHTML(text,blank){return String(text).toUpperCase().split(' ').map(w=>`<span class="l2-w">${[...w].map(c=>`<span class="l2-c${blank?' bl':''}"><i>${blank?'':esc(c)}</i></span>`).join('')}</span>`).join('')}
/* una celda da vueltas n veces y se queda en su letra; regresa cuándo termina */
function flipCell(cell,fin,n,st,tk){const el=$('i',cell),pool=poolOf(fin);if(!pool)n=0;if(RM())n=0;
  for(let s=0;s<=n;s++)(tk?T:later)(st+s*55,()=>{el.textContent=s===n?fin:pool[Math.floor(Math.random()*pool.length)];if(s===n)cell.classList.remove('bl');if(!RM())el.animate([{transform:'scaleY(1)'},{transform:'scaleY(.06)',offset:.45},{transform:'scaleY(1)'}],{duration:54});flapSnd()});
  return st+n*55}
/* respuestas largas del tablero: letras un poco más chicas para que quepan en un renglón */
/* v91 (el dueño: «a veces las respuestas se ven diminutas», en la compu y en el celular): antes, una respuesta larga se
   encogía hasta 60 % en un renglón (en un cuadro bajito, como el de una compu de 657 px, dos renglones normales no caben),
   y si se destapaba con el tablero escondido (el juego en vivo del celular se esconde mientras uno contesta) se adivinaba
   el tamaño y ya no se volvía a medir. Ahora: en pantallas angostas la letra crece con el cuadro (hasta ~42 % de su alto,
   máx. 20 px), dos renglones van con las celdas más bajitas (.two) para que quepa letra más grande, se escoge lo que deje
   la letra más grande (un renglón si sale casi igual) y se vuelve a medir cuando el tablero cambia de tamaño o aparece. */
function flwFit(box,text){if(!box||!box.classList||!box.classList.contains('l2-flw'))return;const set=v=>box.style.setProperty('--k',String(Math.ceil(v*1e4)/1e4));
  box.__t=text;box.classList.remove('two');set(1);
  const P=box.parentElement,H=P?P.clientHeight:0,c=box.querySelector('.l2-c');box.__H=H;box.__W=P?P.clientWidth:0;
  if(!H||!c){const n=String(text).length;set(n<=16?1:n<=23?.86:.76);flwLater(box);return}
  const wide=()=>box.scrollWidth<=box.clientWidth+1,one=()=>box.offsetHeight<c.offsetHeight*1.6&&wide(),fits=()=>box.offsetHeight<=H-4&&wide();
  /* se prueba de 1 en 1 px (no en pasos de k): así con «letra grande» una respuesta nunca queda más chica que sin ella */
  const f0=parseFloat(getComputedStyle(c).fontSize)||16,big=document.body.classList.contains('bigtxt'),px0=Math.max(f0,Math.min(big?24:20,H*.42)),kx=px0/f0;
  let k1=0;for(let px=px0;px>=f0*.5;px-=1){const k=px/f0;set(k);if(one()){k1=k;break}}
  if(k1>=kx*.8){set(k1);return}
  box.classList.add('two');let k2=0;for(let px=px0;px>=f0*.4;px-=1){const k=px/f0;set(k);if(fits()&&box.offsetHeight<c.offsetHeight*2.7){k2=k;break}}
  if(k2>k1*1.08){set(k2);return}
  box.classList.remove('two');set(k1||k2||.5)}
/* si se destapó sin tamaño (tablero escondido), se vuelve a intentar cada medio segundo hasta que se vea */
function flwLater(box){if(box.__lt)return;let n=0;const tick=()=>{box.__lt=0;if(!box.isConnected||box.__t==null)return;const P=box.parentElement;
  if(P&&P.clientHeight){flwFit(box,box.__t);return}if(++n<120)box.__lt=setTimeout(tick,500)};box.__lt=setTimeout(tick,500)}
/* volver a medir las respuestas destapadas cuando el tablero cambia de tamaño, aparece o cargan las letras */
function flwRefit(all){document.querySelectorAll('#board .tile.on .l2-flw').forEach(f=>{if(f.__t==null)return;const P=f.parentElement;if(!P)return;
  if(all||Math.abs(P.clientHeight-(f.__H||0))>2||Math.abs(P.clientWidth-(f.__W||0))>2)flwFit(f,f.__t)})}
(function(){let q=0;const go=all=>{cancelAnimationFrame(q);q=requestAnimationFrame(()=>flwRefit(all))};addEventListener('resize',()=>go());
  const watch=()=>{const b=document.getElementById('board');if(!b)return setTimeout(watch,500);if(window.ResizeObserver)new ResizeObserver(()=>go()).observe(b);
    else setInterval(()=>go(),1500)};watch();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()});
  try{document.fonts&&document.fonts.ready.then(()=>go(1))}catch(e){}})();
function flapText(box,text,digits){box.innerHTML=cellsHTML(text);flwFit(box,text);box.innerHTML=cellsHTML(text,true);const chars=[...String(text).toUpperCase().replace(/ /g,'')];let end=0;
  $$('.l2-c',box).forEach((c,k)=>{end=Math.max(end,flipCell(c,chars[k],2+Math.floor(Math.random()*3)+Math.floor(k/4),k*45))});return end}

/* ===================== PREGUNTA ===================== */
const HEAD='ENCUESTAMOS A 100 PERSONAS…';
function qReset(){F.qshown=false;$('#qhead').innerHTML=cellsHTML(HEAD,true);$('#qb').innerHTML=cellsHTML(QS[F.qi].q,true);$('#qb').setAttribute('aria-label','Pregunta tapada');$('#qp').classList.remove('lit')}
function qShowNow(){$('#qhead').innerHTML=cellsHTML(HEAD);$('#qb').innerHTML=cellsHTML(QS[F.qi].q);$('#qb').setAttribute('aria-label',QS[F.qi].q);F.qshown=true}
function qReveal(){setStep('q');qReset();ckReset();const q=QS[F.qi];note('Se destapa la pregunta letra por letra…');
  sfr(SEL.qi,SEL.qi.startsWith('pa')?.8:.85);
  const hs=[...HEAD.replace(/ /g,'')],hst=SEL.qi==='qi_tab'?40:150;$$('#qhead .l2-c').forEach((c,k)=>flipCell(c,hs[k],2+k%3,hst+k*30,true));
  const words=q.q.toUpperCase().split(' '),t0=RM()?0:(QI_T0[SEL.qi]||1000);let end=0;
  $$('#qb .l2-w').forEach((w,wi)=>{const ch=[...words[wi]];$$('.l2-c',w).forEach((c,k)=>{end=Math.max(end,flipCell(c,ch[k],3+Math.floor(Math.random()*3),t0+wi*WD+k*38,true))})});
  T(end+160,()=>{F.qshown=true;$('#qb').setAttribute('aria-label',q.q);sfr('flap2',.55);sfr('qok',.45);const p=$('#qp');p.classList.remove('lit');void p.offsetWidth;p.classList.add('lit');
    markDone('q');T(1500,bzOpen)})}

/* ===================== RULETA (se avienta con el dedo) ===================== */
const SEG=[1,2,1,3,2,1,4,2],PA=['#ff2d8a','#1fd1c1','#7a2c8e','#ff8a1a','#ff5aa8','#13a89a','#ffc42e','#a23cc4'];
const WH={th:0,om:0,drag:false,smp:[],raf:0,last:0,spin:false,peg:0,fa:0,fv:0,fr:1,rimT:0,rimP:-1,aPrev:0,res:false,idle:0,lastPeg:0};
/* números derechos: cada uno va en su gajo, gira con la rueda pero se endereza solo (--wth = -giro) */
function wLabs(sp,r){let L=sp._lab;if(!L){L=document.createElement('div');L.className='wlabs';L.innerHTML=SEG.map((m,i)=>`<i class="wlab${m===4?' x4':''}" style="--a:${i*45+22.5}deg"><b>×${m}</b></i>`).join('')+'<i class="wlab wc"><b>100</b></i>';sp.appendChild(L);sp._lab=L}sp.style.setProperty('--wr',r+'px')}
function wRot(){const s=$('#wspin');s.style.transform=`rotate(${WH.th}deg)`;s.style.setProperty('--wth',(-WH.th)+'deg')}
function wFace(){const sp=$('#wspin'),cv=$('#wcv'),s=sp.clientWidth;if(!s)return;const dpr=Math.min(3,devicePixelRatio||1);cv.width=cv.height=Math.round(s*dpr);const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  const r=s/2,n=SEG.length,a=2*Math.PI/n;x.clearRect(0,0,s,s);
  for(let i=0;i<n;i++){const a0=-Math.PI/2+i*a,m=SEG[i],fill=m===4?'#ffc42e':PA[i],txt=m===4?'#5a2a00':'#fff';
    x.beginPath();x.moveTo(r,r);x.arc(r,r,r,a0,a0+a);x.closePath();x.fillStyle=fill;x.fill();
    const sh=x.createRadialGradient(r,r,r*.2,r,r,r);sh.addColorStop(0,'rgba(0,0,0,.3)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(.92,'rgba(255,255,255,.2)');sh.addColorStop(1,'rgba(255,255,255,.05)');x.fillStyle=sh;x.fill();
    x.strokeStyle='#fff';x.lineWidth=Math.max(3,s/95);x.stroke();
    x.save();x.translate(r,r);x.rotate(a0+a/2);x.textAlign='center';x.textBaseline='middle';const fs=Math.round(r*(m===4?.27:.22));x.font=`${fs}px "Lilita One",Rubik,sans-serif`;
    
    if(m===4){x.fillStyle='#fff';[[.88,-.28],[.9,.3],[.42,-.2]].forEach(([d,o])=>{x.save();x.translate(r*d,r*o*.5);x.beginPath();for(let k=0;k<8;k++){const rr=k%2?fs*.06:fs*.2,an=k*Math.PI/4;x.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}x.fill();x.restore()})}
    x.restore();
    /* clavija dorada en cada división */
    const px=r+Math.cos(a0)*r*.94,py=r+Math.sin(a0)*r*.94,pr=Math.max(3,s/62),pg=x.createRadialGradient(px-pr*.3,py-pr*.3,0,px,py,pr);pg.addColorStop(0,'#fff8d6');pg.addColorStop(.6,'#ffc42e');pg.addColorStop(1,'#8a5600');x.fillStyle=pg;x.beginPath();x.arc(px,py,pr,0,7);x.fill()}
  /* centro: botón dorado con el 100 */
  const hg=x.createRadialGradient(r*.94,r*.9,r*.02,r,r,r*.21);hg.addColorStop(0,'#fff6c8');hg.addColorStop(.55,'#ffc42e');hg.addColorStop(1,'#a86a00');
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(r,r+3,r*.21,0,7);x.fill();x.fillStyle=hg;x.beginPath();x.arc(r,r,r*.21,0,7);x.fill();
  x.fillStyle='#2a0f3a';x.beginPath();x.arc(r,r,r*.155,0,7);x.fill();wLabs(sp,r);
  const g=x.createRadialGradient(r*.7,r*.5,r*.05,r,r,r);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.beginPath();x.arc(r,r,r,0,7);x.fill();
  /* copia borrosa para cuando va rápido */
  const bc=$('#wbl');bc.width=cv.width;bc.height=cv.height;const bx=bc.getContext('2d'),c=cv.width/2;bx.globalAlpha=.13;for(let k=-7;k<=7;k++){bx.save();bx.translate(c,c);bx.rotate(k*.045);bx.translate(-c,-c);bx.drawImage(cv,0,0);bx.restore()}}
function wRim(){const box=$('#wrim'),s=box.clientWidth;if(!s||box.dataset.s==s)return;box.dataset.s=s;const dpr=Math.min(2.5,devicePixelRatio||1);
  let cv=box._cv;if(!cv){cv=['base','l l1','l l2','l l3'].map(k=>{const c=document.createElement('canvas');c.className=k;box.appendChild(c);return c});box._cv=cv}
  const ctx=cv.map(c=>{c.width=c.height=Math.round(s*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,s,s);return x});
  const R=s/2,b=ctx[0],g=b.createLinearGradient(0,0,0,s);g.addColorStop(0,'#fff0a8');g.addColorStop(.35,'#ffc42e');g.addColorStop(.7,'#c47a00');g.addColorStop(1,'#ffde7a');
  b.fillStyle='rgba(0,0,0,.45)';b.beginPath();b.arc(R,R+6,R-2,0,7);b.fill();
  b.fillStyle=g;b.beginPath();b.arc(R,R,R-1,0,7);b.fill();b.strokeStyle='rgba(120,70,0,.6)';b.lineWidth=2;b.beginPath();b.arc(R,R,R*.975,0,7);b.stroke();
  b.fillStyle='#2a0f3a';b.beginPath();b.arc(R,R,R*.875,0,7);b.fill();
  const n=24,rr=R*.93,br=Math.max(3.5,s/78),sps=BC.map(c=>sprite(c,br));
  for(let k=0;k<n;k++){const an=k/n*2*Math.PI-Math.PI/2,x=R+rr*Math.cos(an),y=R+rr*Math.sin(an);b.fillStyle='rgba(90,50,0,.6)';b.beginPath();b.arc(x,y,br*1.15,0,7);b.fill();const sp=sps[k%sps.length],w=sp.width;ctx[1+k%3].drawImage(sp,x-w/2,y-w/2)}}
function rimPh(p){$('#wrim').dataset.ph=p}
function rimIdle(on){clearInterval(WH.idle);if(!on)return;let p=0;WH.idle=setInterval(()=>rimPh(p=(p+1)%3),340)}
function wOpen(){setStep('wheel');const w=$('#wov');w.hidden=false;document.body.classList.add('ovl');WH.res=false;WH.spin=false;WH.drag=false;WH.om=0;F.m=0;
  $('#wres').textContent='';$('#wok').hidden=true;$('#wauto').hidden=false;$('#warc').hidden=false;$('#wsw').classList.add('sway');const md=$('#wmed');md.getAnimations().forEach(a=>a.cancel());md.style.opacity=0;const gl=$('#wglow');gl.getAnimations().forEach(a=>a.cancel());gl.style.opacity=0;
  note('Avienten la ruleta con el dedo: entre más fuerte, más vueltas.');
  const draw=()=>{wFace();wRim();wRot()};
  requestAnimationFrame(draw);try{document.fonts.load('40px "Lilita One"').then(()=>{if(!w.hidden)wFace()})}catch(e){}
  rimIdle(true);
  if(!RM()){sf('went',.8);$('#wst').animate([{transform:'translateY(-115vh) rotate(-280deg) scale(.7)'},{transform:'translateY(3%) rotate(8deg) scale(1.03)',offset:.75},{transform:'translateY(-1%) rotate(-2deg) scale(1)',offset:.88},{transform:'none'}],{duration:1000,easing:'cubic-bezier(.25,.8,.3,1)'});
    $('#wtit').animate([{opacity:0,transform:'translateY(-20px) scale(.8)'},{opacity:1,transform:'none'}],{duration:500,delay:500,fill:'backwards',easing:'cubic-bezier(.3,1.5,.5,1)'})}}
function pAng(e){const r=$('#wst').getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI}
function unsway(){const sw=$('#wsw');if(!sw.classList.contains('sway'))return;const cur=parseFloat(getComputedStyle(sw).rotate)||0;sw.classList.remove('sway');WH.th+=cur;wRot()}
function wGo(){WH.last=performance.now();if(!WH.raf)WH.raf=requestAnimationFrame(wLoop)}
function wLoop(t){WH.raf=0;const dt=Math.min(.05,Math.max(.001,(t-WH.last)/1000));WH.last=t;
  if(WH.spin&&!WH.drag){const a=Math.abs(WH.om),na=Math.max(0,a-(60+.5*a)*WH.fr*dt);WH.om=Math.sign(WH.om)*na;WH.th+=WH.om*dt;if(na<5){WH.om=0;WH.spin=false;wStop()}}
  const pg=Math.floor(WH.th/45);if(pg!==WH.peg){const dir=Math.sign(pg-WH.peg);WH.peg=pg;const v=Math.abs(WH.om)||400;WH.fv+=-dir*Math.min(900,150+v*.7);if(t-WH.lastPeg>28){WH.lastPeg=t;sfr('peg',.7,.92+Math.random()*.16)}if(WH.spin)WH.om*=.994}
  WH.fv+=(-1100*WH.fa-20*WH.fv)*dt;WH.fa=Math.max(-42,Math.min(42,WH.fa+WH.fv*dt));
  wRot();$('#ptr').style.transform=`rotate(${WH.fa}deg)`;
  $('#wbl').style.opacity=Math.max(0,Math.min(.92,(Math.abs(WH.om)-450)/1300)).toFixed(2);
  if(WH.spin){WH.rimT+=dt*(1.5+Math.abs(WH.om)/120);const ph=Math.floor(WH.rimT)%3;if(ph!==WH.rimP){WH.rimP=ph;rimPh(ph)}}
  if(WH.drag||WH.spin||Math.abs(WH.fa)>.3||Math.abs(WH.fv)>2)WH.raf=requestAnimationFrame(wLoop);else $('#ptr').style.transform='rotate(0deg)'}
function wThrow(om){WH.om=om;WH.fr=.85+Math.random()*.3;WH.spin=true;$('#wres').textContent='';$('#wauto').hidden=true;$('#warc').hidden=true;rimIdle(false);sfr('thr',.75);vib(20);wGo()}
function wAuto(){if(WH.spin||WH.res||WH.drag)return;unsway();wThrow((1500+Math.random()*1000)*(Math.random()<.85?1:-1))}
function wStop(){const ang=((-WH.th%360)+360)%360,i=Math.floor(ang/45),m=SEG[i];F.m=m;WH.res=true;$('#wbl').style.opacity=0;
  sfr('wx'+m,.9);vib(m>=3?[30,60,30]:30);
  /* la rebanada ganadora brilla (está dentro de la ruleta, así queda pegada a su lugar) */
  const gl=$('#wglow'),s=$('#wspin').clientWidth,dpr=Math.min(3,devicePixelRatio||1);gl.width=gl.height=Math.round(s*dpr);const x=gl.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const R=s/2,a0=-Math.PI/2+i*Math.PI/4;
  x.save();x.shadowColor='#fff';x.shadowBlur=22;x.strokeStyle='#fff';x.lineWidth=Math.max(4,s/70);x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.moveTo(R,R);x.arc(R,R,R*.985,a0,a0+Math.PI/4);x.closePath();x.fill();x.stroke();x.restore();
  if(!RM())gl.animate([{opacity:0},{opacity:1,offset:.12},{opacity:.3,offset:.3},{opacity:1,offset:.48},{opacity:.3,offset:.66},{opacity:.95}],{duration:1300,fill:'forwards'});else gl.style.opacity=.95;
  [0,1,2,3,4,5].forEach(k=>later(k*130,()=>rimPh(k%2?'none':'all')));later(800,()=>rimPh('all'));
  const md=$('#wmed');$('#wmedv').textContent='×'+m;md.classList.toggle('x4',m===4);md.classList.toggle('x1',m===1);
  if(RM())md.style.opacity=1;else later(320,()=>md.animate([{opacity:0,transform:'scale(.1) rotate(-40deg)'},{opacity:1,transform:'scale(1.3) rotate(6deg)',offset:.6},{opacity:1,transform:'scale(1) rotate(0deg)'}],{duration:700,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'}));
  const txt=m===1?'Esta ronda vale puntos normales':m===2?'¡Esta ronda vale DOBLE!':m===3?'¡Esta ronda vale TRIPLE!':'¡¡CUÁDRUPLE!! ¡La mejor!';
  later(450,()=>{const r=$('#wres');r.textContent=txt;r.style.color=m===4?'#ffd76a':m===1?'#9cc0ff':'#ff7ab8';if(!RM())r.animate([{opacity:0,transform:'translateY(14px) scale(.8)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.3,1.5,.5,1)'})});
  if(m===4)later(400,confetti);
  later(700,()=>{const b=$('#wok');b.hidden=false;if(!RM())b.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.3,1.6,.5,1)'});b.focus({preventScroll:true})})}
function wClose(){const m=F.m;if(!m)return;const w=$('#wov'),mult=$('#mult');mult.hidden=false;$('#multv').textContent='×'+m;mult.classList.toggle('x4',m===4);mult.style.opacity=0;
  flyChip($('#wmedv'),mult,'×'+m,m===4?'gold':'pink',750,()=>{mult.style.opacity='';bump(mult,1.4)});
  rimIdle(false);const fin=()=>{w.hidden=true;document.body.classList.remove('ovl')};
  if(RM())fin();else w.animate([{opacity:1},{opacity:0}],{duration:220}).onfinish=fin;
  markDone('wheel');T(950,qReveal)}
function wInit(){const st=$('#wst');
  st.addEventListener('pointerdown',e=>{if(WH.res||(WH.spin&&Math.abs(WH.om)>220))return;e.preventDefault();try{st.setPointerCapture(e.pointerId)}catch(_){}ac();loadSounds();unsway();WH.drag=true;WH.spin=false;WH.om=0;WH.aPrev=pAng(e);WH.smp=[{t:performance.now(),th:WH.th}];$('#warc').hidden=true;$('#wres').textContent='';wGo()});
  st.addEventListener('pointermove',e=>{if(!WH.drag)return;const a=pAng(e);let d=a-WH.aPrev;if(d>180)d-=360;if(d<-180)d+=360;WH.aPrev=a;WH.th+=d;const n=performance.now();WH.smp.push({t:n,th:WH.th});while(WH.smp.length>2&&n-WH.smp[0].t>110)WH.smp.shift()});
  const up=()=>{if(!WH.drag)return;WH.drag=false;const s=WH.smp,a=s[0],b=s[s.length-1],dt=Math.max(16,b.t-a.t)/1000;let om=(b.th-a.th)/dt;
    if(Math.abs(om)<260||performance.now()-b.t>160){const r=$('#wres');r.textContent='¡Más fuerte! ¡Aviéntala!';r.style.color='#fff';bump(r,1.15);$('#warc').hidden=false;return}
    om=Math.sign(om)*Math.min(2600,Math.max(1000,Math.abs(om)))*(.9+Math.random()*.2);wThrow(om)};
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up)}

/* ===================== BOTONES CON SEMÁFORO ===================== */
const BZ={st:'off',lock:[0,0],q:[0,0],t0:0,goAt:0,win:-1,ms:[null,null],card:false};
const stacked=()=>matchMedia('(max-aspect-ratio:3/4)').matches;
const sec2=ms=>(ms/1000).toFixed(2)+' s';
function halves(){return $$('#bz .l3-half')}
function bzOpen(){setStep('buzz');ckReset();clearBZ();const w=$('#bz'),q=QS[F.qi].q;w.hidden=false;w.className='l3-bz wait';document.body.classList.add('ovl');
  halves().forEach((h,i)=>{h.className='l3-half h'+i;$('.l3-bq',h).textContent=q;$('.l3-bn',h).textContent=NAMES[i];$('.l3-av',h).innerHTML=avSVG(AV[i]);$('.l3-bs',h).textContent=FOUL?'Si tocan antes del ¡YA!, pierden':'Esperen el ¡YA!';const fs=$('.l3-fs',h);fs.getAnimations().forEach(x=>x.cancel());fs.style.opacity=0});
  $$('#sem .l3-lamps i').forEach(l=>{l.className='';l.style.removeProperty('--wc')});const sb=$('#semt');sb.className='';sb.textContent='Prepárense…';$('#sem').style.opacity='';$('#bzc').hidden=true;
  note(FOUL?'Cuando las tres luces se pongan verdes: ¡a tocar! Si alguien se adelanta, le toca al otro equipo.':'Cuando las tres luces se pongan verdes: ¡a tocar su botón!');
  BZ.st='wait';BZ.lock=[0,0];BZ.q=[0,0];BZ.ms=[null,null];BZ.win=-1;BZ.card=false;sf('went',.5);
  if(!RM()){const v=stacked();halves().forEach((h,i)=>h.animate([{transform:v?`translateY(${i?100:-100}%)`:`translateX(${i?100:-100}%)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.9,.25,1.08)'}));
    $('#sem').animate([{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1.15)',offset:.7},{transform:'translate(-50%,-50%) scale(1)'}],{duration:500,delay:300,fill:'backwards',easing:'ease-out'})}
  const L=$$('#sem .l3-lamps i');[800,1400,2000].forEach((d,k)=>T(d,()=>{if(BZ.st!=='wait')return;L[k].className='r';sfr('lr',.6);if(!RM())L[k].animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:220})}));
  const d=2000+yaWait();BZ.goAt=performance.now()+d;T(d,bzGo)}
function bzGo(){if(BZ.st!=='wait')return;BZ.st='go';BZ.t0=performance.now();const w=$('#bz');w.classList.remove('wait');w.classList.add('l3-go','flash');later(520,()=>w.classList.remove('flash'));
  $$('#sem .l3-lamps i').forEach(l=>l.className='g');const sb=$('#semt');sb.textContent='¡YA!';if(!RM())sb.animate([{transform:'scale(2.2) rotate(-12deg)',opacity:0},{transform:'scale(.92) rotate(3deg)',opacity:1,offset:.55},{transform:'scale(1) rotate(0)'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1)'});
  halves().forEach(h=>{h.classList.remove('early');$('.l3-bs',h).textContent='¡Toca tu botón!'});sfr('ya',.85);vib(80)}
/* el que gana: hunde su botón, ondas, chispas y su avatar brinca */
function winFx(t){if(RM())return;const h=halves()[t],d=$('.l3-dome',h),av=$('.l3-av',h);
  for(let k=0;k<2;k++){const s=document.createElement('i');s.style.cssText=`position:absolute;inset:0;border-radius:50%;border:6px solid ${k?TCOL[t]:'#fff'};pointer-events:none`;d.appendChild(s);s.animate([{transform:'scale(.9)',opacity:1},{transform:'scale(2.3)',opacity:0}],{duration:700+k*250,delay:k*120,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}).onfinish=()=>s.remove()}
  av.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-55%) scale(1.45) rotate(-10deg)',offset:.35},{transform:'translateY(-48%) scale(1.4) rotate(8deg)',offset:.6},{transform:'translateY(0) scale(1)'}],{duration:1100,easing:'cubic-bezier(.3,1.3,.5,1)'});
  spk(d,26,[TCOL[t],'#fff','#fff3c4']);$('#semt').animate([{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:400,easing:'cubic-bezier(.3,1.6,.5,1)'})}
function semWin(t,text){$$('#sem .l3-lamps i').forEach(l=>{l.className='t';l.style.setProperty('--wc',TCOL[t])});const sb=$('#semt');sb.className='wn';sb.style.setProperty('--wc',TCOL[t]);sb.textContent=text}
function bzPress(t){const w=$('#bz');if(w.hidden)return;const now=performance.now(),h=halves()[t];
  if(BZ.st==='card'){if(now-BZ.cardAt>900)bzFinish();return}
  /* ya hay ganador: si el otro toca dentro de 1.5 s, se mide cuánto tardó */
  if(BZ.st==='done'){if(t!==BZ.win&&BZ.ms[t]==null&&now-BZ.t0<BZ.ms[BZ.win]+1500){BZ.ms[t]=now-BZ.t0;h.classList.add('press');later(160,()=>h.classList.remove('press'));showCard()}return}
  if(BZ.st==='wait'){if(FOUL){foul(t,now);return}
    /* regla suave: castigo cortito (0.4 s) */
    if(BZ.lock[t]>now)return;BZ.lock[t]=now+400;h.classList.remove('early');void h.offsetWidth;h.classList.add('early');$('.l3-bs',h).textContent='¡Todavía no! Esperen la luz verde';sfr('early',.7);vib(25);
    if(!RM())$('.l3-dome',h).animate([0,-10,10,-8,6,-3,0].map(x=>({transform:`translateX(${x}px) rotate(${x*.6}deg)`})),{duration:420,easing:'ease-out'});later(420,()=>{if(BZ.st==='wait')h.classList.remove('early')});return}
  if(BZ.st!=='go')return;
  if(BZ.lock[t]>now){if(!BZ.q[t])BZ.q[t]=later(BZ.lock[t]-now+5,()=>{BZ.q[t]=0;bzPress(t)});return}
  BZ.st='done';BZ.q.forEach(clearTimeout);const ms=now-BZ.t0,o=halves()[1-t];F.turn=t;BZ.win=t;BZ.ms[t]=ms;
  w.classList.remove('l3-go');h.classList.add('win');o.classList.add('lose');$('.l3-bs',h).textContent=`¡Primero! ${sec2(ms)}`;$('.l3-bs',o).textContent='¡Uy, casi!';
  semWin(t,`¡${NAMES[t]}!`);sfr('bz'+t,.9);vib(45);winFx(t);
  T(1100,showCard)}
/* se adelantó: pierde su oportunidad y le toca al otro equipo */
function foul(t,now){BZ.st='foul';const h=halves()[t],o=halves()[1-t],early=Math.max(0,BZ.goAt-now);F.turn=1-t;BZ.win=1-t;BZ.foul={t,early};
  $('#bz').classList.remove('wait');h.classList.add('l3-foul');$('.l3-bs',h).textContent='Pierde su oportunidad';
  const L=$$('#sem .l3-lamps i');L.forEach(l=>l.className='r');const sb=$('#semt');sb.className='l3-fl';sb.textContent='¡FALTA!';
  sfr('foul',1);vib([80,50,80]);redFlash();
  if(!RM()){const fs=$('.l3-fs',h);fs.style.opacity='';fs.animate([{opacity:0,transform:'scale(2.6) rotate(-22deg)'},{opacity:1,transform:'scale(.94) rotate(-9deg)',offset:.35},{opacity:1,transform:'scale(1) rotate(-9deg)'}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
    $('.l3-dome',h).animate([0,-14,14,-10,8,-4,0].map(x=>({transform:`translateX(${x}px) rotate(${x*.8}deg)`})),{duration:520,easing:'ease-out'});
    L.forEach((l,k)=>l.animate([{opacity:1},{opacity:.2},{opacity:1}],{duration:260,iterations:3,delay:k*40}));sb.animate([{transform:'scale(2) rotate(-10deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1)'})}
  else $('.l3-fs',h).style.opacity=1;
  T(1000,()=>{o.classList.add('win');h.classList.add('lose');$('.l3-bs',o).textContent='¡Les toca a ustedes!';semWin(1-t,`¡Turno de ${NAMES[1-t]}!`);sfr('bz'+(1-t),.9);winFx(1-t);
    T(900,showCard)})}
/* foto finish: tiempos, ventaja y récord */
function showCard(){if(BZ.card||(BZ.st!=='done'&&BZ.st!=='foul'))return;BZ.card=true;BZ.cardAt=performance.now();const prev=BZ.st;BZ.st='card';const c=$('#bzc'),t=BZ.win,o=1-t;
  let html='',line='';
  if(prev==='foul'){const f=BZ.foul;html=`<b class="l3-ct">🚫 SE ADELANTÓ</b><p class="l3-cbig" style="--c:${TCOL[f.t]}">${avSVG(AV[f.t],'l3-mini')} ${esc(NAMES[f.t])} tocó <b>${sec2(f.early)}</b> antes del ¡YA!</p>`;line=`Le toca a ${esc(NAMES[t])}`;
    setRx(`🚫 ${NAMES[f.t]} se adelantó ${sec2(f.early)}`)}
  else{const a=BZ.ms[t],b=BZ.ms[o],mx=Math.max(a,b==null?a*1.6:b,250);
    const lane=(k,ms)=>`<div class="l3-lane" style="--c:${TCOL[k]}"><span>${avSVG(AV[k],'l3-mini')} ${esc(NAMES[k])}</span><i><em style="--w:${ms==null?1:(ms/mx).toFixed(3)}" class="${ms==null?'nt':''}"></em></i><b>${ms==null?'no tocó':sec2(ms)}</b></div>`;
    html=`<b class="l3-ct">⚡ FOTO FINISH</b>${lane(t,a)}${lane(o,b)}`;
    line=b==null?`¡${esc(NAMES[o])} ni alcanzó a tocar!`:`¡Le ganó por ${sec2(b-a)}!`;
    const rec=LSx.get('l3-rec',null);if(!rec||a<rec.ms){LSx.set('l3-rec',{ms:a,t});line+=`<span class="l3-rec">🏆 ¡Nuevo récord! ${sec2(a)}</span>`;later(500,()=>sfr('rec',.8))}
    else line+=`<span class="l3-rc">Récord: ${sec2(rec.ms)} (${esc(NAMES[rec.t])})</span>`;
    $('.l3-bs',halves()[o]).textContent=b==null?'No alcanzaron a tocar':`Tardaron ${sec2(b)} · +${sec2(b-a)}`;
    setRx(b==null?`⚡ ${sec2(a)}`:`⚡ ${sec2(a)} · ganó por ${sec2(b-a)}`)}
  c.innerHTML=html+`<p class="l3-cv">${line}</p><small>Toca para seguir</small>`;c.hidden=false;sfr('fin',.7);
  if(stacked())$('#sem').style.opacity=0;
  if(!RM()){const cy=stacked()?'-50%':'0px';c.animate([{opacity:0,transform:`translate(-50%,${cy}) scale(.6)`},{opacity:1,transform:`translate(-50%,${cy}) scale(1.04)`,offset:.7},{opacity:1,transform:`translate(-50%,${cy}) scale(1)`}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
    $$('.l3-lane em',c).forEach((e,k)=>e.animate([{transform:'scaleX(0)'},{transform:`scaleX(${e.style.getPropertyValue('--w')})`}],{duration:650,delay:150+k*120,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}))}
  T(3200,bzFinish)}
function bzFinish(){if(BZ.st!=='card')return;BZ.st='off';const t=F.turn;F.tok++;bzClose();setTurn(t);markDone('buzz');T(450,ckStart)}
function setRx(t){const r=$('#rx');r.hidden=false;r.textContent=t;if(!RM())r.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350,delay:300,fill:'backwards'})}
function clearBZ(){BZ.q.forEach(clearTimeout);BZ.q=[0,0];BZ.st='off'}
function bzClose(){clearBZ();const w=$('#bz');if(w.hidden)return;const fin=()=>{w.hidden=true;document.body.classList.remove('ovl');$('#bzc').hidden=true};
  if(RM()){fin();return}const v=stacked();halves().forEach((h,i)=>h.animate([{transform:'none'},{transform:v?`translateY(${i?100:-100}%)`:`translateX(${i?100:-100}%)`}],{duration:380,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'}));
  ['#sem','#bzc'].forEach(k=>$(k).animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'}));later(390,()=>{halves().forEach(h=>h.getAnimations().forEach(a=>a.cancel()));['#sem','#bzc'].forEach(k=>$(k).getAnimations().forEach(a=>a.cancel()));fin()})}
function setTurn(t){const el=$('#turn');if(t<0){el.hidden=true;$('#rx').hidden=true;return}el.hidden=false;el.style.setProperty('--tcol',TCOL[t]);$('#turnav').innerHTML=avSVG(AV[t]);$('#turnn').textContent=NAMES[t];if(!RM())el.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none'}],{duration:450,easing:'cubic-bezier(.3,1.5,.5,1)'})}

/* ===================== RELOJ ===================== */
/* cada segundo la manecilla da un saltito al siguiente hueco y el foquito que pasó se apaga, al mismo tiempo */
const CK={tot:15,left:15,id:0,run:false,done:false,big:false,x:false};
const TG={5:1.25,4:1.45,3:1.65,2:1.85,1:2.05};
function ckBuild(){$('#cbulbs').innerHTML=Array.from({length:CK.tot},(_,k)=>`<i style="--k:${k}"></i>`).join('')}
/* teles viejas (Chrome 79): no entienden «rotate» suelto, va con transform */
const ROTOK=!!(window.CSS&&CSS.supports&&CSS.supports('rotate','0deg'));
function rotTo(el,d){if(ROTOK)el.style.rotate=d;else el.style.transform='rotate('+d+')'}
function hand(g,instant){const h=$('#chand');if(instant){h.style.transition='none';rotTo(h,(g*360/CK.tot)+'deg');void h.offsetWidth;h.style.transition=''}else rotTo(h,(g*360/CK.tot)+'deg')}
function ckDraw(st,tick){const c=$('#clk'),hot=CK.run&&CK.left>0&&CK.left<=5;
  ['idle','run','out','ok'].forEach(k=>c.classList.toggle(k,k===st));c.classList.toggle('hot',hot);c.dataset.l=hot?CK.left:'';
  c.style.setProperty('--g',hot?TG[CK.left]:CK.big?2.05:1);
  const gone=CK.tot-CK.left;$$('#cbulbs i').forEach((b,k)=>{const off=st==='out'||(st==='run'||st==='ok')&&k<gone;if(off&&!b.classList.contains('off')&&tick&&!RM())b.animate([{transform:`rotate(${(k+.5)*24}deg) translateY(-440%) scale(1.9)`,opacity:1},{transform:`rotate(${(k+.5)*24}deg) translateY(-440%) scale(1)`,opacity:.13}],{duration:260,easing:'ease-out'});b.classList.toggle('off',off)});
  const n=$('#cn'),v=st==='idle'?String(CK.tot):st==='out'?(CK.x?'✕':'0'):st==='ok'?'✓':String(CK.left);if(n.textContent!==v){n.textContent=v;if(hot&&!RM()){n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop')}}
  c.setAttribute('aria-label',st==='run'?`Quedan ${CK.left} segundos`:st==='out'?'Se acabó el tiempo. Toca para empezar otra vez':`Iniciar el reloj de ${CK.tot} segundos`)}
function ckReset(){clearInterval(CK.id);CK.run=false;CK.done=false;CK.big=false;CK.x=false;CK.left=CK.tot;hand(0,true);ckDraw('idle')}
/* últimos 5: cinco tonos que suben o bajan (o el latido de antes) */
function last5(left){const k=6-left;if(SEL.l5==='hb'){sfr('hb',.8);sfr('grow',.35,1+(k-1)*.08);return}sfr('cd'+(SEL.l5==='down'?6-k:k),.85);sfr('grow',.22,SEL.l5==='down'?1.3-(k-1)*.08:1+(k-1)*.08)}
function ckStart(){setStep('clock');clearInterval(CK.id);CK.left=CK.tot;CK.run=true;CK.done=false;CK.big=false;CK.x=false;hand(0,true);ckDraw('run');sfr('tic',.6);
  note(`Tiene ${CK.tot} segundos para contestar. Toquen la ficha si le atina, o ✕ Error.`);
  CK.id=setInterval(()=>{CK.left--;hand(CK.tot-CK.left);
    if(CK.left>0){if(CK.left<=5){last5(CK.left);if(!RM())$('#hotv').animate([{opacity:0},{opacity:.3+(5-CK.left)*.17},{opacity:0}],{duration:850,easing:'ease-out'})}else sfr(CK.left%2?'tic':'tac',.55)}
    else{ckTimeout();return}
    ckDraw('run',true)},1000)}
function ckTimeout(){clearInterval(CK.id);CK.run=false;CK.done=true;CK.big=true;CK.left=0;ckDraw('out');sfr('tmo',.9);redFlash();vib([60,40,60]);stage('err');
  if(!RM()){$('#stamp').animate([{opacity:0,transform:'translate(-50%,-50%) scale(2.8) rotate(-20deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(.95) rotate(-8deg)',offset:.25},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-8deg)',offset:.8},{opacity:0,transform:'translate(-50%,-50%) scale(1.1) rotate(-8deg)'}],{duration:1900,easing:'ease-out'});
    shakeEl($('#qp'),14);$('#hotv').animate([{opacity:1},{opacity:0}],{duration:1200});$$('#cbulbs i').forEach((b,k)=>b.animate([{opacity:1,background:'#ff3355'},{opacity:.13}],{duration:500,delay:k*25,iterations:2}))}
  note('¡Se acabó el tiempo! Si no contestaron, toquen ✕ Error.');
  later(1400,()=>{if(CK.done&&CK.big){CK.big=false;ckDraw('out')}});later(1600,stIdle)}
function ckStop(kind){if(!CK.run)return;clearInterval(CK.id);CK.run=false;CK.x=kind==='x';ckDraw(kind==='ok'?'ok':'out')}

/* ===================== TABLERO ===================== */
const tile=i=>$(`#board .tile[data-i="${i}"]`);
function drawBoard(){const b=$('#board');b.style.setProperty('--rows',3);F.rev=[];
  b.innerHTML=QS[F.qi].a.map((a,i)=>`<button class="tile" type="button" data-i="${i}" style="--gi:${i}" aria-label="Respuesta ${i+1}"><span class="in"><span class="face front"><b class="num">${i+1}</b></span><span class="face back"><span class="l2-flw"></span><span class="ap"></span></span></span></button>`).join('');
  requestAnimationFrame(()=>marquee($('#marq')))}
function reveal(i){if(F.rev[i])return;F.rev[i]=true;const t=tile(i),a=QS[F.qi].a[i];t.classList.add('on');
  if(!RM()){t.animate([{transform:'scale(1)'},{transform:'scale(1.1)',offset:.2},{transform:'scale(1)'}],{duration:900,easing:'cubic-bezier(.3,1.4,.5,1)'});$('.in',t).animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-540deg)'}],{duration:820,easing:'cubic-bezier(.25,.75,.3,1.08)'})}
  sfr(i===0?'top1':'ok1',.85);stage(i===0?'top':'hit',{el:t});later(400,()=>sparks(t,i===0?30:16,i===0));
  later(360,()=>{flapText($('.l2-flw',t),a[0]);flapText($('.ap',t),String(a[1]),true)});
  if(CK.run){ckStop('ok');note('¡Bien! Contestaron a tiempo.')}later(1600,stIdle)}
function strike(){if(CK.run)ckStop('x');sfr('err1',.9);redFlash();stage('err');vib(60);
  if(!RM()){$('#xbig').animate([{opacity:0,transform:'scale(2.4) rotate(-14deg)'},{opacity:1,transform:'scale(.95) rotate(3deg)',offset:.3},{opacity:1,transform:'scale(1)',offset:.75},{opacity:0,transform:'scale(.9)'}],{duration:1100,easing:'ease-out'});shakeEl($('#marq'),14)}
  later(1400,stIdle)}

/* ===================== ANIMALITOS DE LOS EQUIPOS ===================== */
let PT=0;
function tip(el,text){if(!el)return;const r=el.getBoundingClientRect(),t=document.createElement('div');t.className='l2-avtip';t.textContent=text;t.style.left=(r.left+r.width/2)+'px';t.style.top=(r.top-6)+'px';document.body.appendChild(t);const w=t.offsetWidth;t.style.left=Math.max(w/2+8,Math.min(innerWidth-w/2-8,r.left+r.width/2))+'px';
  if(RM()){later(1500,()=>t.remove());return}t.animate([{transform:'translate(-50%,-80%) scale(.6)',opacity:0},{transform:'translate(-50%,-100%) scale(1)',opacity:1,offset:.15},{transform:'translate(-50%,-100%) scale(1)',opacity:1,offset:.8},{transform:'translate(-50%,-120%)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>t.remove()}
function drawAvs(){const g=$('#avgrid');g.style.setProperty('--tcol',TCOL[PT]);g.style.setProperty('--ocol',TCOL[1-PT]);
  g.innerHTML=AVS3.map(a=>{const mine=AV[PT]===a.id,tk=AV[1-PT]===a.id;return `<button type="button" data-av="${a.id}" class="${mine?'l3-mine':tk?'l3-taken':''}" aria-pressed="${mine}" aria-label="${a.n}${tk?', ya es del otro equipo':''}"><i class="l3-avw">${avSVG(a.id)}</i><span>${a.n}</span></button>`}).join('');
  $$('#pt button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pt===PT)))}
function pickAv(id,btn){if(AV[1-PT]===id){shakeEl(btn,8);tip(btn,`Ya es de ${NAMES[1-PT]}`);sfr('early',.5);return}if(AV[PT]===id)return;AV[PT]=id;LSx.set('l3-av',AV);drawAvs();play(SY.pick);
  const nb=$(`#avgrid [data-av="${id}"] .l3-avw`);if(nb&&!RM()){nb.animate([{transform:'scale(.4) rotate(-30deg)'},{transform:'scale(1.25) rotate(8deg)',offset:.6},{transform:'none'}],{duration:520,easing:'cubic-bezier(.3,1.5,.5,1)'});spk(nb,12,[TCOL[PT],'#fff','#fff3c4'])}
  if(!$('#turn').hidden&&F.turn===PT)$('#turnav').innerHTML=avSVG(AV[PT])}

/* ===================== FLUJO ===================== */
const STEPS=['wheel','q','buzz','clock'];
function setStep(s){F.step=s;$$('#steps button').forEach(b=>{if(b.dataset.step===s)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}
function markDone(s){const b=$(`#steps [data-step="${s}"]`);if(b)b.classList.add('done')}
function note(t){$('#note').textContent=t}
function ctl(mode){$('#ctl').innerHTML=mode==='start'?`<button class="l2-b l2-gd big" type="button" data-a="start">🎡 Empezar la ronda</button>`
  :`<button class="l2-b l3-x" type="button" data-a="x">✕ Error</button><button class="l2-b l2-tl" type="button" data-a="clock">⏱ Reloj otra vez</button><button class="l2-b" type="button" data-a="next">⏭ Siguiente ronda</button>`}
function cancelAll(){F.tok++;clearBZ();const b=$('#bz');if(!b.hidden){b.hidden=true}const w=$('#wov');if(!w.hidden){w.hidden=true;rimIdle(false)}document.body.classList.remove('ovl');stIdle()}
function goStep(s){ac();loadSounds();cancelAll();ctl('play');const i=STEPS.indexOf(s);$$('#steps button').forEach(b=>{if(STEPS.indexOf(b.dataset.step)>=i)b.classList.remove('done')});
  if(s==='wheel'){F.m=0;$('#mult').hidden=true;F.turn=-1;setTurn(-1);qReset();ckReset();drawBoard();wOpen()}
  else if(s==='q'){F.turn=-1;setTurn(-1);qReveal()}
  else if(s==='buzz'){if(!F.qshown)qShowNow();F.turn=-1;setTurn(-1);bzOpen()}
  else{if(!F.qshown)qShowNow();if(F.turn<0){F.turn=0;setTurn(0)}ckStart()}}
function nextRound(){F.qi=(F.qi+1)%QS.length;F.rn++;$('#rn').textContent=F.rn;bump($('#rn').parentNode,1.2);$$('#steps button').forEach(b=>b.classList.remove('done'));goStep('wheel')}

/* ===================== SONIDOS ===================== */
const SG3=[{k:'qi',t:'Aviso de aeropuerto (al salir la pregunta)',d:'El que escogiste y cuatro variantes. El de la estrella es el que suena en la ronda.',o:[['pa','Aeropuerto','el que escogiste'],['pa_v','Con vibráfono de verdad'],['pa_dd','Ding-dong de terminal'],['pa_4','Cuatro notas que suben'],['pa_eco','Con eco de terminal grande']]},
  {k:'qi',t:'Otras entradas',o:[['qi_tab','Tablero que arranca'],['qi_fan','Fanfarria de concurso'],['qi_red','Redoble y platillo'],['qi_cam','Campanitas'],['qi_hit','Golpe de tele']]},
  {k:'l5',t:'Últimos 5 segundos del reloj',d:'Un tono distinto en cada segundo.',o:[['up','Suben ▲','el que escogiste'],['down','Bajan ▼'],['hb','Latido']]},
  {t:'Ruleta',o:[['thr','Aventón'],['peg*','Clavijas'],['wx1','Sale ×1'],['wx2','Sale ×2'],['wx3','Sale ×3'],['wx4','Sale ×4']]},
  {t:'Semáforo y botones',o:[['lr*','Luces y ¡YA!'],['foul','¡Se adelantó!'],['early','Muy pronto (regla suave)'],['bz0','Timbre Turquesas'],['bz1','Timbre Dorados'],['fin','Foto finish'],['rec','Nuevo récord']]},
  {t:'Reloj',o:[['tic*','Tic tac'],['tmo','¡Tiempo!']]}];
function drawSnd(){$('#sgs').innerHTML=SG3.map(g=>`<div class="l2-sg"><h3>${g.t}</h3><p>${g.d||''}</p><div class="l2-so">${g.o.map(([v,n,tag])=>`<button class="l2-s" type="button" data-k="${g.k||''}" data-v="${v}" aria-pressed="${!!g.k&&SEL[g.k]===v}"><span>${n}${tag?`<small>${tag}</small>`:''}</span></button>`).join('')}</div></div>`).join('')}
function playDemo(v){
  if(v==='flap*'){for(let i=0;i<16;i++)later(i*30,()=>sfr('flap',.35,.9+Math.random()*.25))}
  else if(v==='peg*'){let t=0,g=40;for(let i=0;i<22;i++){later(t,()=>sfr('peg',.7,.92+Math.random()*.16));t+=g;g*=1.13}}
  else if(v==='lr*'){[0,600,1200].forEach(d=>later(d,()=>sfr('lr',.6)));later(2300,()=>sfr('ya',.85))}
  else if(v==='tic*'){for(let i=0;i<6;i++)later(i*1000,()=>sfr(i%2?'tac':'tic',.6))}
  else if(v==='up'||v==='down'||v==='hb'){const o=SEL.l5;SEL.l5=v;for(let i=0;i<5;i++)later(i*800,()=>{const keep=SEL.l5;SEL.l5=v;last5(5-i);SEL.l5=keep});later(4000,()=>sfr('tmo',.9));SEL.l5=o}
  else sfr(v,v==='foul'?1:.9)}

/* ===================== EVENTOS ===================== */
document.addEventListener('pointerdown',()=>{ac();loadSounds()},{capture:true});
$('#steps').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goStep(b.dataset.step)});
$('#wauto').addEventListener('click',()=>{ac();loadSounds().then(wAuto)});
$('#wok').addEventListener('click',wClose);
halves().forEach(h=>{h.addEventListener('pointerdown',e=>{e.preventDefault();h.classList.add('press');bzPress(+h.dataset.t)});['pointerup','pointercancel','pointerleave'].forEach(k=>h.addEventListener(k,()=>h.classList.remove('press')))});
$('#bzx').addEventListener('pointerdown',e=>e.stopPropagation());
$('#bzx').addEventListener('click',()=>{F.tok++;bzClose();note('Botones cerrados. Toca un paso para seguir.')});
$('#clk').addEventListener('click',()=>{ac();loadSounds().then(()=>{if(F.turn<0){F.turn=0;setTurn(0)}if(!F.qshown)qShowNow();ckStart()})});
$('#sgs').addEventListener('click',e=>{const b=e.target.closest('.l2-s');if(!b)return;const k=b.dataset.k,v=b.dataset.v;if(k){SEL[k]=v;LSx.set('l3-sel2',SEL);$$(`.l2-s[data-k="${k}"]`).forEach(o=>o.setAttribute('aria-pressed',String(o.dataset.v===v)))}ac();loadSounds().then(()=>playDemo(v))});
function drawRule(){$$('#rule button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.r==='foul')===FOUL)))}
$('#avgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(b){ac();pickAv(b.dataset.av,b)}});
$('#pt').addEventListener('click',e=>{const b=e.target.closest('button');if(b){ac();PT=+b.dataset.pt;drawAvs();play(SY.pick)}});
$('#rule').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;FOUL=b.dataset.r==='foul';LSx.set('l3-foul',FOUL);drawRule();ac();play(SY.pick)});
document.addEventListener('click',e=>{const tl=e.target.closest('#board .tile');if(tl){ac();loadSounds().then(()=>reveal(+tl.dataset.i));return}
  const a=e.target.closest('#ctl [data-a]');if(!a)return;ac();loadSounds().then(()=>{const k=a.dataset.a;if(k==='start')goStep('wheel');else if(k==='x')strike();else if(k==='clock')goStep('clock');else if(k==='next')nextRound()})});
addEventListener('keydown',e=>{if(!$('#bz').hidden){if(/^[aqz]$/i.test(e.key))bzPress(0);else if(/^[lpm]$/i.test(e.key))bzPress(1)}else if(!$('#wov').hidden&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(WH.res)wClose();else wAuto()}});
new ResizeObserver(()=>marquee($('#marq'))).observe($('#marq'));
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=later(150,()=>{if(!$('#wov').hidden){wFace();wRim()}})});
ckBuild();ckReset();qReset();drawBoard();ctl('start');drawSnd();drawRule();drawAvs();try{document.fonts.load('40px "Lilita One"')}catch(e){}wInit();stInit();setStep('');
note('Toca “Empezar la ronda”: ruleta → pregunta → botones → reloj.');
window.__l3={F,WH,BZ,CK,SEL,setFoul:v=>{FOUL=v;drawRule()}};
