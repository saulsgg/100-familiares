/* ===================== SONIDO ===================== */
/* efectos cortos hechos aquí + sonidos grabados con instrumentos reales (carpeta sounds/) */
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const later=(ms,f)=>setTimeout(f,ms);
let AC=null,SFX=null,MB=null,NZ=null,REV=null;
/* volumen de este aparato (v92): música y efectos por separado. Va DESPUÉS del compresor (si fuera antes, el compresor
   lo «recuperaba» y casi no se notaba). Cada aparato lo recuerda: la tele en j-vmus/j-vfx (0 a 100, de entrada 70); la
   vitrina que abre el celular usa las del celular (bt-vmus/bt-vfx). La barra va al cuadrado (70 % ≈ la mitad de fuerte). */
let VF=null,VM=null;
const VOLK=/[?&]vitsolo=1/.test(location.search)?'bt-':'j-';
function volGet(w){let v=70;try{const s=localStorage.getItem(VOLK+(w==='m'?'vmus':'vfx'));if(s!=null&&s!==''&&isFinite(+s))v=+s}catch(e){}return Math.max(0,Math.min(100,Math.round(v)))}
const volG=w=>{const v=volGet(w)/100;return v*v};
function volApply(s){if(!AC||!VF)return;try{const t=AC.currentTime;[[VF,'f'],[VM,'m']].forEach(x=>{const n=x[0],g=volG(x[1]);n.gain.cancelScheduledValues(t);if(s){n.gain.setValueAtTime(n.gain.value,t);n.gain.linearRampToValueAtTime(g,t+s)}else n.gain.setValueAtTime(g,t)})}catch(e){}}
function volSet(w,v){try{localStorage.setItem(VOLK+(w==='m'?'vmus':'vfx'),String(Math.max(0,Math.min(100,Math.round(+v||0)))))}catch(e){}volApply(.08);try{window.dispatchEvent(new Event('volchange'))}catch(e){}}
function audComp(){const L=AC.createDynamicsCompressor();L.threshold.value=-8;L.knee.value=6;L.ratio.value=12;L.attack.value=.003;L.release.value=.2;return L}
function ac(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const L=audComp(),LM=audComp();VF=AC.createGain();VM=AC.createGain();L.connect(VF);LM.connect(VM);VF.connect(AC.destination);VM.connect(AC.destination);volApply(0);
  SFX=AC.createGain();SFX.connect(L);MB=AC.createGain();MB.connect(LM);
  const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NZ=n;
  const len=AC.sampleRate*1.6,ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<len;i++)b[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  const cv=AC.createConvolver();cv.buffer=ir;REV=AC.createGain();REV.gain.value=.22;REV.connect(cv);cv.connect(L)}
  if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}catch(e){return null}}
function env(g,t,v,a,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function out(g,wet){g.connect(SFX);if(wet&&REV){const s=AC.createGain();s.gain.value=wet;g.connect(s);s.connect(REV)}}
function osc(t,f,d,type,vol,o){o=o||{};try{const s=AC.createOscillator(),g=AC.createGain();s.type=type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.tt||d));if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=f*.03;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d+.2)}
  let node=s;if(o.lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;s.connect(fl);node=fl}
  env(g,t,vol,o.a||.01,d);node.connect(g);out(g,o.wet==null?.5:o.wet);s.start(t);s.stop(t+(o.a||.01)+d+.05)}catch(e){}}
function noise(t,d,vol,type,f,q,o){o=o||{};try{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;fl.type=type||'highpass';fl.frequency.setValueAtTime(f||6000,t);fl.Q.value=q||.7;env(g,t,vol,.004,d);s.connect(fl);fl.connect(g);out(g,o.wet||0);s.start(t,Math.random()*.5);s.stop(t+d+.1)}catch(e){}}
function brassS(t,f,d,vol){[0,9].forEach(det=>{try{const s=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();s.type='sawtooth';s.frequency.setValueAtTime(f,t);s.detune.value=det;fl.type='lowpass';fl.frequency.setValueAtTime(f*1.4,t);fl.frequency.linearRampToValueAtTime(f*6,t+.06);fl.frequency.exponentialRampToValueAtTime(f*2.2,t+d);env(g,t,vol/2,.03,d);s.connect(fl);fl.connect(g);out(g,.35);s.start(t);s.stop(t+d+.1)}catch(e){}})}
function bellS(t,f,d,vol){osc(t,f,d,'sine',vol,{wet:.6});osc(t,f*2.76,d*.4,'sine',vol*.35,{wet:.6});osc(t,f*5.4,d*.2,'sine',vol*.15,{wet:.6})}
function play(fn,a){if(S.mute||!ac())return;fn(AC.currentTime+.02,a)}
/* los que elegiste en las demos */
const SY={
  ding:t=>{bellS(t,1318,.7,.12);bellS(t+.16,1318,.9,.12)},
  top:t=>{[523,659,784,1047].forEach((f,i)=>brassS(t+i*.1,f,.26,.18));[1047,1319,1568].forEach(f=>brassS(t+.42,f,1.1,.12));noise(t+.42,1.4,.12,'highpass',5000,.5,{wet:.4})},
  err:t=>osc(t,380,.6,'sine',.18,{to:90,tt:.55,vib:12,wet:.25}),
  tecla:t=>noise(t,.018,.05,'bandpass',3200,1.4),
  pick:t=>{osc(t,620,.06,'triangle',.08,{wet:.3});osc(t+.05,930,.09,'triangle',.07,{wet:.3})},
  dest:t=>{osc(t,900,.05,'sine',.09,{to:480,tt:.04,wet:.2});noise(t,.01,.05,'bandpass',2200,2)},
  pre:t=>{bellS(t,784,.5,.06);bellS(t+.12,1047,.6,.06)},
  ya:t=>{brassS(t,523,.18,.16);brassS(t,659,.18,.14);brassS(t,784,.35,.14);noise(t,.25,.12,'highpass',3000,.5)},
  coin:t=>{let w=0;for(let i=0;i<16;i++){osc(t+w,i%2?2200:1800,.03,'square',.03,{lp:5000,wet:.2});w+=.08+i*.012}},
  clink:t=>{bellS(t,2637,.6,.09);bellS(t+.05,3136,.5,.06);noise(t,.04,.08,'highpass',6000,1)},
  bell1:t=>{bellS(t,1568,.6,.12);osc(t,784,.3,'triangle',.08)},
  early:t=>osc(t,220,.25,'square',.06,{lp:900,wet:.1}),
  tickS:t=>osc(t,1250,.04,'square',.025,{lp:3000,wet:.05}),
  tickH:t=>osc(t,1650,.07,'square',.055,{lp:4000,wet:.1}),
  tiempo:t=>{brassS(t,196,.7,.18);brassS(t,185,.7,.14)},
  start:t=>{osc(t,660,.09,'triangle',.11,{wet:.2});osc(t+.08,990,.14,'triangle',.11,{wet:.2})},
  back:t=>osc(t,520,.12,'triangle',.08,{to:300,tt:.1,wet:.15}),
  tgrow:t=>osc(t,150,.22,'sine',.2,{to:58,tt:.2,wet:.12}),
  wsh:t=>{try{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;fl.type='bandpass';fl.Q.value=1.3;fl.frequency.setValueAtTime(350,t);fl.frequency.exponentialRampToValueAtTime(3400,t+.34);env(g,t,.15,.22,.18);s.connect(fl);fl.connect(g);out(g,.2);s.start(t,Math.random()*.5);s.stop(t+.5)}catch(e){}osc(t+.37,120,.26,'sine',.22,{to:52,tt:.22,wet:.2});noise(t+.37,.07,.1,'lowpass',900,.7)},
  jingle:t=>{[392,523,659,784].forEach((f,i)=>brassS(t+i*.11,f,.22,.17));[523,659,784,1047].forEach(f=>brassS(t+.5,f,1.3,.12))}
};
/* sonidos grabados */
const FILES=['cinta_4','tick_claves','rB1','rB2','rB3','rB4','gA','robo_A','intro_A','musica','redoble','j1','j2','j3','r1','r2','r3','land','xt','awd','went'];
const BUF={};let loading=null;
function loadSounds(){try{window.fxSndLoad&&fxSndLoad()}catch(e){}if(loading)return loading;if(!ac())return Promise.resolve();
  loading=Promise.all(FILES.map(f=>fetch('sounds/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{BUF[f]=b;if(TRK[f])MUS.sync()}).catch(()=>{})));return loading}
const LONG={};
function sf(name,vol,key){if(S.mute||!ac())return null;const b=BUF[name];if(!b)return null;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=vol==null?.85:vol;s.connect(g);g.connect(String(name).indexOf('m:')===0?MB:SFX);s.start();if(key){stopSf(key,.05);LONG[key]={s,g}}return s}catch(e){return null}}
function stopSf(key,fade){const o=LONG[key];if(!o)return;delete LONG[key];try{const t=AC.currentTime,f=fade||.3;o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(o.g.gain.value,t);o.g.gain.linearRampToValueAtTime(.0001,t+f);o.s.stop(t+f+.05)}catch(e){}}
/* compatibilidad con Dinero Rápido */
const SND={win:()=>{if(!sf('gA',.85))play(SY.jingle)},tick:()=>play(SY.tickH),buzz:()=>play(SY.err),ding:()=>play(SY.ding)};
/* música: una para el inicio y otra para la partida, en loop sin cortes; las luces laten con cada tiempo */
const TRK={musica:{ls:784000,bpm:108},j1:{ls:729931,bpm:116},j2:{ls:882000,bpm:96},j3:{ls:814154,bpm:104}};
const MUS={bufs:{},src:null,g:null,playing:false,cur:'',t0:0,pi:0,hold:false,dk:0,
  name(){const v=view();return v==='inicio'||v==='reglas'||v==='conductor'?'musica':(TRK[S.gm]?S.gm:'j1')},
  prep(n){if(this.bufs[n])return this.bufs[n];const b=BUF[n],T=TRK[n];if(!b||!T)return null;const sr=b.sampleRate,L=Math.round(T.ls*sr/44100),X=Math.round(.05*sr);if(b.length<2*L)return null;
    const o=AC.createBuffer(b.numberOfChannels,L,sr);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c),w=o.getChannelData(c);w.set(d.subarray(L,2*L));for(let j=0;j<X;j++){const i=L-X+j,k=j/X;w[i]=d[L+i]*(1-k)+d[i]*k}}
    return this.bufs[n]=o},
  prepAll(){Object.keys(TRK).forEach(n=>this.prep(n));this.sync()},
  vol(){return S.music==='media'?.6:S.music==='baja'?.33:0},
  want(){return !!AC&&!S.mute&&this.vol()>0&&!document.hidden&&!introOn&&!this.hold&&!document.body.classList.contains('steal')&&view()!=='editar'&&!!this.prep(this.name())},
  sync(){const w=this.want(),n=this.name();if(w&&(!this.playing||this.cur!==n))this.start(n);else if(!w&&this.playing)this.stop();else if(w&&!this.dk)this.ramp(this.vol(),.5)},
  ramp(v,s){if(!this.g)return;try{const t=AC.currentTime;this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(Math.max(.0001,this.g.gain.value),t);this.g.gain.linearRampToValueAtTime(Math.max(.0001,v),t+s)}catch(e){}},
  duck(ms){if(!this.playing)return;clearTimeout(this.dk);this.ramp(this.vol()*.3,.2);this.dk=later(ms,()=>{this.dk=0;if(this.playing)this.ramp(this.vol(),1)})},
  start(n){if(this.playing)this.stop();const buf=this.prep(n);if(!buf)return;try{this.playing=true;this.cur=n;this.g=AC.createGain();this.g.gain.value=.0001;this.g.connect(MB);const s=AC.createBufferSource();s.buffer=buf;s.loop=true;s.connect(this.g);this.t0=AC.currentTime+.05;s.start(this.t0);this.src=s;this.ramp(this.vol(),1.6);
    const BEAT=60/TRK[n].bpm;clearInterval(this.pi);let last=-1;this.pi=setInterval(()=>{if(!this.playing){clearInterval(this.pi);return}const b=Math.floor((AC.currentTime-this.t0)/BEAT);if(b>last){last=b;if(b>=0){pulse(b);stBeat(b)}}},40)}catch(e){this.playing=false}},
  stop(){this.playing=false;this.cur='';clearInterval(this.pi);const s=this.src,g=this.g;this.src=null;this.g=null;if(!s)return;try{const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(Math.max(.0001,g.gain.value),t);g.gain.linearRampToValueAtTime(.0001,t+.6);s.stop(t+.7)}catch(e){}}
};

/* ===================== LUCES ===================== */
/* reflectores de colores: se dibujan una vez y solo giran */
const rgba=(c,a)=>`rgba(${c},${a})`;
function cone(c){const cv=document.createElement('canvas');cv.width=220;cv.height=900;const x=cv.getContext('2d');try{x.filter='blur(14px)'}catch(e){}
  const g=x.createLinearGradient(0,0,0,900);g.addColorStop(0,rgba(c,.7));g.addColorStop(.45,rgba(c,.25));g.addColorStop(1,rgba(c,0));x.fillStyle=g;x.beginPath();x.moveTo(100,0);x.lineTo(120,0);x.lineTo(205,900);x.lineTo(15,900);x.closePath();x.fill();return cv.toDataURL()}
function raysImg(){const s=600,cv=document.createElement('canvas');cv.width=cv.height=s;const x=cv.getContext('2d'),m=s/2,g=x.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'rgba(255,210,100,.5)');g.addColorStop(.35,'rgba(255,190,70,.22)');g.addColorStop(1,'rgba(255,190,70,0)');x.fillStyle=g;
  for(let i=0;i<24;i++){const a=i*Math.PI/12,w=Math.PI/36;x.beginPath();x.moveTo(m,m);x.arc(m,m,m,a-w,a+w);x.closePath();x.fill()}return cv.toDataURL()}
const FC=['255,46,136','40,230,210','255,200,70','160,110,255'];
{const R=raysImg();$$('img.rays').forEach(i=>i.src=R)}
function pulse(k){if(RM()||document.hidden)return;const f=$('#flash');f.style.background=`radial-gradient(70% 60% at ${k%2?70:30}% 0%,rgba(${FC[k%4]},.4),transparent 70%)`;try{f.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'})}catch(e){}}
/* foquitos: 4 lienzos (apagados + 3 grupos) y solo se prende y apaga cada lienzo */
const BC=['#ff2d8a','#ffd76a','#ff6fb4','#ffe9a0'];
function sprite(col,r){const s=Math.ceil(r*6),c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),m=s/2,g=x.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'#fff');g.addColorStop(.12,'#fff');g.addColorStop(.26,col);g.addColorStop(.38,col+'88');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,s,s);return c}
function marquee(m){if(!m)return;const w=m.clientWidth,h=m.clientHeight;if(!w||!h)return;const tv=document.body.classList.contains('tvmode'),key=w+'x'+h+(tv?'t':'');if(m.dataset.k===key)return;m.dataset.k=key;
  const dpr=Math.min(1.5,devicePixelRatio||1),cs=getComputedStyle(m),pad=parseFloat(cs.paddingTop)||16,i=Math.min(pad/2,14),R=parseFloat(cs.borderTopLeftRadius)||24,vm=Math.min(innerWidth,innerHeight),sp=tv?vm*.03:(w<520?19:23),r=tv?Math.max(3,vm*.0055):(w<520?3.2:3.8);
  const W=w-2*i,H=h-2*i,rc=Math.max(2,Math.min(R-i,Math.min(W,H)/2)),sw=W-2*rc,sh=H-2*rc,arc=Math.PI*rc/2,L=2*sw+2*sh+4*arc,n=Math.max(8,Math.round(L/sp));
  const segs=[['l',sw,i+rc,i,1,0],['a',arc,i+W-rc,i+rc,-Math.PI/2],['l',sh,i+W,i+rc,0,1],['a',arc,i+W-rc,i+H-rc,0],['l',sw,i+W-rc,i+H,-1,0],['a',arc,i+rc,i+H-rc,Math.PI/2],['l',sh,i,i+H-rc,0,-1],['a',arc,i+rc,i+rc,Math.PI]];
  const pt=d=>{for(const g of segs){if(d<=g[1]){if(g[0]==='l')return [g[2]+g[4]*d,g[3]+g[5]*d];const a=g[4]+d/rc;return [g[2]+rc*Math.cos(a),g[3]+rc*Math.sin(a)]}d-=g[1]}return [i+rc,i]};
  let cv=m._cv;if(!cv){cv=['base','l l1','l l2','l l3','l l4'].map(k=>{const c=document.createElement('canvas');c.className='bl '+k;c.setAttribute('aria-hidden','true');m.appendChild(c);return c});m._cv=cv}
  const ctx=cv.map(c=>{c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.width=w+'px';c.style.height=h+'px';const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);return x});
  const sps=BC.map(c=>sprite(c,r));
  for(let k=0;k<n;k++){const [x,y]=pt(k*L/n),c=BC[k%4],b=ctx[0];b.fillStyle='rgba(40,30,10,.9)';b.beginPath();b.arc(x,y,r*1.15,0,7);b.fill();b.strokeStyle='rgba(255,215,106,.55)';b.lineWidth=1;b.stroke();
    b.fillStyle=c+'55';b.beginPath();b.arc(x,y,r*.82,0,7);b.fill();b.fillStyle='rgba(255,255,255,.35)';b.beginPath();b.arc(x-r*.3,y-r*.3,r*.25,0,7);b.fill();
    const s2=sps[k%4],s=s2.width;ctx[1+k%4].drawImage(s2,x-s/2,y-s/2)}}
let mBase='',mFlash='',mT=0;
function mApply(){const m=$('#marq');if(m)m.className='marq'+(mBase?' '+mBase:'')+(mFlash?' '+mFlash:'')}
function mSetBase(c){if(c!==mBase){mBase=c;mApply()}}
function mFlashOn(c,ms){clearTimeout(mT);mFlash=c;mApply();mT=later(ms,()=>{mFlash='';mApply()})}

/* ===================== LETREROS ===================== */
let banT=0;
function cinta(big,sub,col,snd){const el=$('#ban');$('#ribB').textContent=big;$('#ribS').textContent=sub||'';$('#rib').className='rib '+(col||'c-gold');el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  if(snd!==false){sf('cinta_4',.8);MUS.duck(1900)}if(!RM())[0,1,2,3].forEach(k=>later(300+k*220,()=>pulse(k)));clearTimeout(banT);banT=later(2450,()=>el.classList.remove('on'))}
function yaStamp(){play(SY.ya);const y=$('#yabig');if(RM()||!y.animate)return;y.animate([{opacity:0,transform:'translate(-50%,-50%) scale(2.6) rotate(-14deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-8deg)',offset:.3},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-8deg)',offset:.75},{opacity:0,transform:'translate(-50%,-50%) scale(.9) rotate(-8deg)'}],{duration:1100,easing:'ease-out'})}
function redFlash(){if(RM())return;try{$('#redflash').animate([{opacity:1},{opacity:0}],{duration:700,easing:'ease-out'})}catch(e){}}

/* ===================== UTILIDADES ===================== */
let tt;function toast(m){const t=$('#toast');coinTx(t,m);t.classList.add('show');clearTimeout(tt);tt=later(4000,()=>t.classList.remove('show'))}
let armK='',armT=0;function sure(k,msg){const now=Date.now();if(armK===k&&now-armT<4500){armK='';return true}armK=k;armT=now;toast(msg);return false}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function take(list,used,n){
  if(S.anime===false)list=list.filter(q=>!q.anime);
  let pool=list.filter(q=>!used.includes(q.q));
  if(pool.length<n){used.length=0;pool=list.slice()}
  if(S.order==='azar')pool=shuffle(pool);
  const out=pool.slice(0,n);out.forEach(q=>used.push(q.q));
  return JSON.parse(JSON.stringify(out));
}
/* el único confeti del juego: para los ganadores */
function confetti(){if(RM())return;const cs=['#ff2e88','#14b8a6','#ffc42e','#fff8ec','#8b5cf6','#ff8a1a'];for(let i=0,N=document.documentElement.classList.contains('lite')?30:90;i<N;i++){const p=document.createElement('i');p.className='conf';p.style.left=Math.random()*100+'vw';p.style.background=cs[i%cs.length];p.style.borderRadius=i%3?'2px':'50%';document.body.appendChild(p);
  const d=2400+Math.random()*1800,x=(Math.random()-.5)*200;try{p.animate([{transform:'translate(0,0) rotate(0deg)'},{transform:`translate(${x}px,110vh) rotate(${(Math.random()-.5)*1080}deg)`}],{duration:d,delay:Math.random()*600,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'}).onfinish=()=>p.remove()}catch(e){p.remove()}}}
