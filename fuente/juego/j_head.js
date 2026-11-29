/* ===================== 100 FAMILIARES DIJERON · el juego en la pantalla grande ===================== */
const LSx={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* ajustes de la partida */
const CFG=Object.assign({secs:15,rounds:5,wheel:true,cara:0,ans:'turnos',names:['Turquesas','Dorados'],prize:''},LSx.get('j-cfg',{}));if(typeof CFG.prize!=='string')CFG.prize='';
if(![15,20,30].includes(CFG.secs))CFG.secs=15;if(![0,3,5,7].includes(CFG.rounds))CFG.rounds=5;if(!Array.isArray(CFG.names)||CFG.names.length!==2)CFG.names=['Turquesas','Dorados'];
const losN=(t,cap)=>{const n=NAMES[t];return /^(los|las|el|la)\s/i.test(n)?n:(cap?'Los ':'los ')+n};
const saveCfg=()=>LSx.set('j-cfg',CFG);
const NAMES=CFG.names.map((n,i)=>String(n||'').slice(0,14)||['Turquesas','Dorados'][i]),TCOL=['#3fe0cc','#ffc42e'];
const DB=__PREGUNTAS__;
const AV=(a=>Array.isArray(a)&&a.length===2&&AVM[a[0]]&&AVM[a[1]]&&a[0]!==a[1]?a:['ajolote','jaguar'])(LSx.get('bt-av',null));
const G=Object.assign({ri:0,sc:[0,0],used:[],fin:-1,ended:false},LSx.get('j-game',{}));if(!Array.isArray(G.used))G.used=[];
function saveG(){LSx.set('j-game',{ri:G.ri,sc:G.sc,used:G.used.slice(-400),fin:G.fin,ended:!!G.ended,st:G.st,cmd:G.cmd,at:Date.now()})}
/* empezar de cero: marcador y rondas (las preguntas usadas se quedan para no repetir) */
function resetG(){G.sc=[0,0];G.ri=0;G.fin=-1;G.ended=false;G.st=stNew();G.cmd=[{},{}];saveG()}
{const q=new URLSearchParams(location.search);if(q.get('nueva')==='1'){resetG();q.delete('nueva');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}}
/* la ronda en curso */
let R=null;
const F={tok:0,m:0,turn:-1,qshown:false};
const WD=330;
const SEL={qi:'pa',l5:'up'};
let FOUL=LSx.get('bt-foul',true);
const QI_T0={pa:1150};
const yaWait=()=>{const r=Math.random();return r<.3?600+Math.random()*700:r<.7?1600+Math.random()*1400:3300+Math.random()*2200};
/* temporizador que se cancela si cambia la ronda o el paso */
function T(ms,f){const k=F.tok;return later(ms,()=>{if(k===F.tok)f()})}
function sfr(n,vol,rate){if(S.mute||!ac())return null;const b=BUF[n];if(!b)return null;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=vol==null?.85:vol;s.connect(g);g.connect(SFX);s.start();return s}catch(e){return null}}
const animal=(id,vol)=>sfr('an_'+(AVM[id]&&AVM[id].snd||id),vol==null?.95:vol);
const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
function setStep(){}function markDone(){}
function note(t){$('#note').textContent=t}
function pop(el,text,cls,dy){if(RM()||!el)return;const r=el.getBoundingClientRect(),p=document.createElement('div');p.className='l2-pop '+(cls||'');p.textContent=text;p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+(dy||0))+'px';document.body.appendChild(p);
  p.animate([{transform:'translate(-50%,-30%) scale(.2) rotate(-10deg)',opacity:0},{transform:'translate(-50%,-110%) scale(1.15) rotate(-4deg)',opacity:1,offset:.25},{transform:'translate(-50%,-110%) scale(1) rotate(-4deg)',opacity:1,offset:.75},{transform:'translate(-50%,-170%) scale(.9) rotate(-4deg)',opacity:0}],{duration:1600,easing:'ease-out'}).onfinish=()=>p.remove()}
function shakeEl(el,amp){if(RM()||!el)return;el.animate([0,-1,.9,-.7,.5,-.3,0].map(k=>({transform:`translateX(${k*(amp||12)}px)`})),{duration:460,easing:'ease-out'})}
function spk(el,n,cols){if(RM()||!el)return;if(document.documentElement.classList.contains('lite'))n=Math.ceil(n*.35);const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<n;i++){const p=document.createElement('i');p.className='l3-spk';p.style.left=cx+'px';p.style.top=cy+'px';p.style.background=cols[i%cols.length];p.style.boxShadow=`0 0 8px ${cols[i%cols.length]}`;document.body.appendChild(p);
    const a=Math.random()*Math.PI*2,d=r.width*.45+Math.random()*r.width*.6;p.animate([{transform:'translate(-50%,-50%) scale(1.3)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:600+Math.random()*450,easing:'cubic-bezier(.15,.7,.35,1)'}).onfinish=()=>p.remove()}}
