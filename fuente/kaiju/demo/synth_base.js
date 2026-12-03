let AC=null,SFX=null,MB=null,NZ=null,REV=null;
function ac(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const L=AC.createDynamicsCompressor();L.threshold.value=-8;L.knee.value=6;L.ratio.value=12;L.attack.value=.003;L.release.value=.2;L.connect(AC.destination);
  SFX=AC.createGain();SFX.connect(L);MB=AC.createGain();MB.connect(L);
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
