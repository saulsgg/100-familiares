/* ===================== ESCENARIO QUE REACCIONA ===================== */
/* 6 reflectores robóticos: barren en calma, apuntan a la respuesta, se ponen rojos con el error,
   buscan como reflectores en el robo, siguen al equipo que gana puntos y hacen fiesta al final */
const STG={hs:[],mode:'idle',tm:0,back:0,ci:0};
const PAL=['#ff2e88','#3fe0cc','#ffd76a','#a77bff','#ff8a1a','#5aa8ff'];
const CONES={};
function coneURL(c){if(CONES[c])return CONES[c];const cv=document.createElement('canvas');cv.width=160;cv.height=800;const x=cv.getContext('2d'),r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  const cone=(w0,w1,a,bl,wh)=>{try{x.filter=`blur(${bl}px)`}catch(e){}const cl=wh?`255,255,255`:`${r},${g},${b}`,gr=x.createLinearGradient(0,0,0,800);gr.addColorStop(0,`rgba(${cl},${a})`);gr.addColorStop(.4,`rgba(${cl},${a*.45})`);gr.addColorStop(1,`rgba(${cl},0)`);
    x.fillStyle=gr;x.beginPath();x.moveTo(80-w0,0);x.lineTo(80+w0,0);x.lineTo(80+w1,800);x.lineTo(80-w1,800);x.closePath();x.fill()};
  cone(7,72,.55,12);cone(3,30,.9,4);cone(1.5,12,.35,3,true);return CONES[c]=cv.toDataURL()}
function stInit(){const st=$('#bgstage');if(!st||STG.hs.length)return;
  [5,21,37,63,79,95].forEach((x,i)=>{const h=document.createElement('div');h.className='mh';h.style.left=x+'%';h.innerHTML='<img class="bm" alt="">';st.appendChild(h);const o={el:h,i,img:h.firstChild};tint(o,PAL[i]);STG.hs.push(o)});stIdle()}
function ang(el){const t=getComputedStyle(el).transform;if(!t||t==='none')return 0;const v=t.slice(t.indexOf('(')+1,-1).split(',').map(parseFloat);return Math.atan2(v[1],v[0])*180/Math.PI}
function turn(h,deg,ms,ease){const from=ang(h.el);h.el.getAnimations().forEach(a=>a.cancel());return h.el.animate([{transform:`rotate(${from}deg)`},{transform:`rotate(${deg}deg)`}],{duration:ms,easing:ease||'cubic-bezier(.3,.75,.25,1)',fill:'forwards'})}
function aimAt(h,x,y){const r=h.el.getBoundingClientRect();return Math.max(-75,Math.min(75,-Math.atan2(x-r.left,Math.max(40,y-r.top))*180/Math.PI))}
const tint=(h,c)=>{if(h.c!==c){h.c=c;h.el.style.setProperty('--bc',c);h.img.src=coneURL(c)}};
/* los parpadeos son de opacidad (los hace la tarjeta de video), no de color */
function strobe(ms){STG.sb=ms;STG.hs.forEach((h,i)=>{const b=$('.bm',h.el);if(h.sb)h.sb.cancel();h.sb=b.animate([{opacity:.62},{opacity:.06}],{duration:ms,iterations:Infinity,direction:'alternate',easing:'steps(1)',delay:-(i%3)*ms*.66})})}
function unstrobe(){STG.hs.forEach(h=>{if(h.sb){h.sb.cancel();h.sb=null}})}
function stIdle(){STG.mode='idle';clearInterval(STG.tm);clearTimeout(STG.back);unstrobe();if(RM())return;
  STG.hs.forEach((h,i)=>{tint(h,PAL[(i+STG.ci)%PAL.length]);const a1=(i%2?1:-1)*(14+(i*5)%12),a2=-a1*.7,d=5200+(i*1100)%3600;
    turn(h,a1,900,'ease-in-out').onfinish=()=>{if(STG.mode==='idle')h.el.animate([{transform:`rotate(${a1}deg)`},{transform:`rotate(${a2}deg)`}],{duration:d,iterations:Infinity,direction:'alternate',easing:'ease-in-out',fill:'forwards'})}})}
function stBeat(b){if(STG.mode!=='idle'||b%4)return;STG.ci++;STG.hs.forEach((h,i)=>tint(h,PAL[(i+STG.ci)%PAL.length]))}
function stage(mode,o){o=o||{};if(!STG.hs.length||RM()||document.hidden)return;clearInterval(STG.tm);clearTimeout(STG.back);unstrobe();STG.mode=mode;
  const back=ms=>{STG.back=later(ms,()=>{if(STG.mode===mode)stIdle()})},ctr=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
  if(mode==='hit'||mode==='top'||mode==='aim'){const [x,y]=ctr(o.el);STG.hs.forEach((h,i)=>{turn(h,aimAt(h,x,y),mode==='aim'?600:360);tint(h,mode==='aim'?'#ffd76a':i%2?'#fff3c4':'#ffd76a')});
    if(mode==='top'){STG.hs.forEach((h,i)=>tint(h,PAL[i]));strobe(110)}
    if(mode!=='aim')back(mode==='top'?2300:1200)}
  else if(mode==='err'){STG.hs.forEach(h=>{tint(h,'#ff2a4a');const a=ang(h.el);h.el.getAnimations().forEach(x=>x.cancel());h.el.animate([0,-10,9,-7,6,-3,0].map(d=>({transform:`rotate(${a+d}deg)`})),{duration:560,easing:'ease-out',fill:'forwards'})});back(1000)}
  else if(mode==='team'){const [x,y]=ctr(o.el);STG.hs.forEach(h=>{turn(h,aimAt(h,x,y),480);tint(h,o.c)});back(2400)}
  else if(mode==='steal'){const hunt=()=>STG.hs.forEach(h=>{tint(h,'#eaf3ff');turn(h,(Math.random()-.5)*70,1200+Math.random()*700,'ease-in-out')});hunt();STG.tm=setInterval(hunt,1800)}
  else if(mode==='win'){let k=0;STG.hs.forEach((h,i)=>tint(h,PAL[i]));strobe(200);const sw=()=>{STG.hs.forEach((h,i)=>turn(h,((k+i)%2?1:-1)*(18+Math.random()*18),400,'ease-in-out'));k++};sw();STG.tm=setInterval(sw,430);back(o.ms||7000)}
  else if(mode==='wheel'){STG.hs.forEach((h,i)=>{turn(h,aimAt(h,innerWidth/2,innerHeight*.45),500);tint(h,PAL[i])});strobe(o.ms||150)}}
function stSpeed(ms){if(STG.mode!=='wheel'||!STG.sb)return;STG.hs.forEach(h=>{if(h.sb)h.sb.playbackRate=STG.sb/ms})}

/* ===================== NÚMEROS QUE RUEDAN Y PUNTOS QUE VUELAN ===================== */
function rollEl(el,from,to,delay,ms,tick){if(!el)return;const tok=(el._rt||0)+1;el._rt=tok;el.dataset.v=to;
  if(RM()||from===to){el.textContent=to;return}
  later(delay||0,()=>{if(el._rt!==tok)return;const t0=performance.now();let last=-1,step=0;
    (function f(t){if(el._rt!==tok)return;const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3),v=Math.round(from+(to-from)*e);
      if(v!==last){el.textContent=v;last=v;if(tick&&step++%2===0)sf('xt',.35,1+Math.min(1,k)*.9)}
      if(k<1)requestAnimationFrame(f)})(t0)})}
function setNum(el,v){if(!el)return;const cur=el.dataset.v==null?NaN:+el.dataset.v;if(isNaN(cur)){el.textContent=v;el.dataset.v=v;return}if(cur===v&&!el._rt)return;if(cur===v)return;
  if(Math.abs(v-cur)>0&&v!==0)rollEl(el,cur,v,0,v>cur?420:220);else{el._rt=(el._rt||0)+1;el.textContent=v;el.dataset.v=v}}
let holdBank=0;const holdTeam=[0,0];
function bump(el,s){if(!el||RM())return;try{el.animate([{transform:'scale(1)'},{transform:`scale(${s||1.25})`,offset:.35},{transform:'scale(1)'}],{duration:480,easing:'cubic-bezier(.3,1.6,.5,1)'})}catch(e){}}
function flyChip(from,to,text,cls,ms,onland){if(!from||!to){onland&&onland();return}const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(RM()||!a.width){onland&&onland();return}
  const c=document.createElement('div');c.className='fly '+(cls||'');c.textContent=text;document.body.appendChild(c);
  const x0=a.left+a.width/2,y0=a.top+a.height/2,x1=b.left+b.width/2,y1=b.top+b.height/2,dx=x1-x0,dy=y1-y0,lift=Math.min(160,Math.abs(dx)*.35+60);
  c.style.left=x0+'px';c.style.top=y0+'px';
  c.animate([{transform:'translate(-50%,-50%) scale(.5)',opacity:0},{transform:'translate(-50%,-50%) scale(1.25)',opacity:1,offset:.15},
    {transform:`translate(calc(-50% + ${dx*.5}px),calc(-50% + ${dy*.5-lift}px)) scale(1.1)`,opacity:1,offset:.55},
    {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7)`,opacity:.95}],{duration:ms||720,easing:'cubic-bezier(.45,0,.55,1)'}).onfinish=()=>{c.remove();onland&&onland()}}
function sparks(el,n,gold){if(RM()||!el)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,cs=gold?['#ffd76a','#fff3c4','#ffb020','#fff']:['#ffd76a','#fff','#9cc0ff','#3fe0cc'];
  for(let i=0;i<n;i++){const p=document.createElement('i');p.className='spk';p.style.left=(cx+(Math.random()-.5)*r.width*.8)+'px';p.style.top=(cy+(Math.random()-.5)*r.height*.6)+'px';p.style.background=cs[i%cs.length];document.body.appendChild(p);
    const a=Math.random()*Math.PI*2,d=40+Math.random()*(gold?170:110);p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:520+Math.random()*420,easing:'cubic-bezier(.15,.7,.35,1)'}).onfinish=()=>p.remove()}}
function shake(){if(RM())return;const g=$('#game');try{g.animate([0,-12,11,-9,7,-4,2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:480,easing:'ease-out'})}catch(e){}}

/* la respuesta correcta: salta, da vuelta y media, chispas, sus puntos cuentan y vuelan al banco */
function fxReveal(i,one){const el=$(`#board .tile[data-i="${i}"]`);if(!el)return;stage(one?'top':'hit',{el});if(RM())return;
  const inn=$('.in',el),ap=$('.ap',el),g=S.game,p=curQ().a[i].p,m=mult(g.ri);
  el.classList.add('rvx');later(1100,()=>el.classList.remove('rvx'));
  el.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.2},{transform:'scale(1)'}],{duration:950,easing:'cubic-bezier(.3,1.4,.5,1)'});
  inn.animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-540deg)'}],{duration:850,easing:'cubic-bezier(.25,.75,.3,1.08)'});
  later(400,()=>sparks(el,one?34:18,one));
  if(one)later(450,()=>{const r=el.getBoundingClientRect(),b=document.createElement('div');b.className='fly pink n1';b.textContent='¡LA #1!';b.style.left=(r.left+r.width/2)+'px';b.style.top=r.top+'px';document.body.appendChild(b);b.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(-12deg)',opacity:0},{transform:'translate(-50%,-90%) scale(1.25) rotate(-6deg)',opacity:1,offset:.25},{transform:'translate(-50%,-90%) scale(1) rotate(-6deg)',opacity:1,offset:.75},{transform:'translate(-50%,-150%) scale(.9) rotate(-6deg)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>b.remove()});
  if(ap)rollEl(ap,0,p,480,520,true);
  later(1120,()=>flyChip(ap||el,$('#bv'),'+'+p*m,'gold',720,()=>{holdBank=Math.max(0,holdBank-1);sf('land',.8);const bv=$('#bv');bump(bv,1.3);if(S.game)rollEl(bv,+bv.dataset.v||0,S.game.done?Math.abs(S.game.sc[0]-S.game.sc[1]):bank(),0,420)}))}
/* los puntos del banco vuelan al equipo */
function fxAward(t){const g=S.game,from=$('#bv'),to=$('#ts'+(t+1)),card=$('#team'+(t+1));stage('team',{el:card,c:t?'#ffd76a':'#3fe0cc'});if(!sf('awd',.8))play(SY.ding);
  flyChip(from,to,'+'+bank(),t?'gold':'teal',800,()=>{holdTeam[t]=Math.max(0,holdTeam[t]-1);sf('land',.8);bump(card,1.08);rollEl(to,+to.dataset.v||0,score(t),0,700,true)})}

/* ===================== DESTAPAR LAS QUE FALTAN: CUENTA REGRESIVA ===================== */
/* se apagan las luces, cada respuesta sale en grande al centro (de la que menos votos tuvo a la #1) y vuela a su lugar */
let showRun=0;
function showCard(i){const c=$('#show'),a=curQ().a[i];$('.sn',c).textContent=i+1;$('.st',c).textContent=a.t;$('.sp',c).textContent=a.p;$('.s1',c).hidden=i!==0;c.classList.toggle('one',i===0);c.hidden=false;
  if(RM()){c.style.opacity=1;return}c.animate([{transform:'translate(-50%,-50%) scale(.2) rotate(-10deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1.1) rotate(2deg)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) scale(1) rotate(0deg)',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'})}
function flyCard(t,done){const c=$('#show');if(RM()||!t){c.hidden=true;done();return}const cr=c.getBoundingClientRect(),tr=t.getBoundingClientRect(),dx=(tr.left+tr.width/2)-(cr.left+cr.width/2),dy=(tr.top+tr.height/2)-(cr.top+cr.height/2),s=Math.min(1,tr.width/cr.width);
  c.getAnimations().forEach(a=>a.cancel());c.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${s})`,opacity:.9}],{duration:420,easing:'cubic-bezier(.5,0,.75,.4)'}).onfinish=()=>{c.hidden=true;done()}}
function revealShow(){const g=S.game;if(!g||g.done)return;const key=g.ri+'|'+curQ().q;
  if(showRun){showRun=0;$('#show').hidden=true;$('#game').classList.remove('rvon');stIdle();g.rev.forEach((r,i)=>{if(!r){g.rev[i]=true;g.cnt[i]=false}});save();refreshBoard();return}
  const order=g.rev.map((r,i)=>r?-1:i).filter(i=>i>=0).sort((a,b)=>b-a);if(!order.length)return;
  const tok=++flowTok,run=showRun=Date.now(),alive=()=>showRun===run&&S.game===g&&!g.done&&g.ri+'|'+curQ().q===key;
  $('#game').classList.add('rvon');cinta('¡Las que faltaron!','Vamos a ver qué más dijo la gente','c-pink');mSetBase('dim');
  let k=0;const step=()=>{if(!alive())return end();if(k>=order.length)return end();const i=order[k++],t=$(`#board .tile[data-i="${i}"]`),last=k===order.length,one=i===0;
    if(t)t.classList.add('aim');stage('aim',{el:t||$('#board')});
    let d=650;if(last){sf('redoble',.85);d=1350}else play(SY.pre);
    later(d,()=>{if(!alive())return end();showCard(i);pulse(k);mFlashOn(one||last?'blink':'fast',one?1800:700);
      if(one)play(SY.top);else if(last){}else if(!sf(S.rsnd||'r1',.85))play(SY.ding);
      later(one?1900:last?1500:1150,()=>{if(!alive())return end();flyCard(t,()=>{if(!alive())return end();if(t)t.classList.remove('aim');g.rev[i]=true;g.cnt[i]=false;save();refreshBoard();play(SY.dest);if(t)sparks(t,10,one);later(320,step)})})})};
  const end=()=>{if(showRun===run){showRun=0}$('#game').classList.remove('rvon');$$('#board .tile.aim').forEach(t=>t.classList.remove('aim'));$('#show').hidden=true;if(STG.mode==='aim')stIdle();mSetBase('');if(tok===flowTok&&S.game===g&&!g.done){mFlashOn('blink',1200)}};
  later(2200,step)}
