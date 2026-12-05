/* ===================== VOZ DEL CONDUCTOR (demo del plan grande, dic 2026; SIN publicar hasta que el dueño la apruebe) =====================
   Frases hechas de antemano con una voz libre (Kokoro, Apache 2.0; ver fuente/voz/LEEME.txt) en sounds/voz/. Nunca lee nombres
   de jugadores ni de equipos. Se precargan todas y el letrero sale justo cuando empieza el sonido. Se prende con ?voz=1 (o
   localStorage j-voz=1; ?voz=0 la apaga). La lista de abajo la copia fuente/voz/frases.json (texto y duración). */
const VZF={"bienvenida": ["¡Bienvenidos a Cien Familiares Dijeron!", 2188], "encuestamos": ["¡Encuestamos a cien personas!", 1804], "gente": ["¡Y la gente dijo…!", 1278], "robo": ["¡Robo!", 655], "relampago": ["¡Ronda Relámpago!", 1247], "ganaron": ["¡Ganaron!", 746], "primera": ["¡Primera ronda!", 1070], "doble": ["¡Ronda doble!", 983], "triple": ["¡Ronda triple!", 1023], "boton": ["¡Al botón!", 867], "tablero": ["¡Está en el tablero!", 1226], "notablero": ["¡No está en el tablero!", 1357], "uno": ["¡La número uno!", 1024], "tiempo": ["¡Se acabó el tiempo!", 1274], "robar": ["¡Tienen una oportunidad para robar!", 1902], "sellevan": ["¡Se llevan los puntos!", 1333], "empate": ["¡Empate!", 790], "oro": ["Atención… ésta es… ¡la pregunta de oro!", 3969], "siguiente": ["¡Vamos con la siguiente pregunta!", 1854], "destapen": ["¡Destapen el tablero!", 1380], "buena": ["¡Qué buena respuesta!", 1324], "tache": ["¡Tache!", 679], "trestaches": ["¡Tres taches!", 987], "remontada": ["¡Qué remontada!", 995], "otravez": ["¿Jugamos otra vez?", 1275]};
const VZ={on:false,ld:null,last:0,
  want(){try{const q=new URLSearchParams(location.search).get('voz');if(q==='1')LSx.set('j-voz',1);else if(q==='0')LSx.set('j-voz',0)}catch(e){}return !!LSx.get('j-voz',0)},
  load(){if(this.ld||!ac())return this.ld||Promise.resolve();this.ld=Promise.all(Object.keys(VZF).map(k=>fetch('sounds/voz/'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{BUF['v:'+k]=b}).catch(()=>{})));return this.ld},
  say(k,o){o=o||{};if(!this.on||S.mute||!VZF[k])return;const now=performance.now();if(!o.force&&now-this.last<700)return;this.last=now;
    const go=()=>{const s=sf('v:'+k,.95,'voz');if(!s)return;try{MUS.duck(VZF[k][1]+400)}catch(e){}vzCap(VZF[k][0],VZF[k][1])};if(BUF['v:'+k])go();else this.load().then(go)}};
function vzCap(t,ms){let c=$('#vzcap');if(!c){c=document.createElement('div');c.id='vzcap';c.className='vz-cap';c.setAttribute('aria-live','polite');document.body.appendChild(c)}
  c.textContent='🎙️ '+t;c.classList.remove('on');void c.offsetWidth;c.classList.add('on');clearTimeout(c._t);c._t=setTimeout(()=>c.classList.remove('on'),ms+500)}
VZ.on=VZ.want();
if(VZ.on){
  {const l0=loadSounds;loadSounds=function(){const r=l0.apply(this,arguments);VZ.load();return r}}
  {const f0=reveal;reveal=function(i,quiet){const was=R&&R.rev&&R.rev[i];const r=f0.apply(this,arguments);try{if(!quiet&&!was&&R&&R.rev[i])VZ.say(i===0?'uno':'tablero')}catch(e){}return r}}
  {const f0=strike;strike=function(){const x0=R&&R.x||0;const r=f0.apply(this,arguments);try{const x=R&&R.x||0;VZ.say(x>=3&&x!==x0?'trestaches':'tache')}catch(e){}return r}}
  {const f0=startSteal;startSteal=function(){const r=f0.apply(this,arguments);try{if(R&&R.phase==='steal')VZ.say('robo',{force:1})}catch(e){}return r}}
  {const f0=award;award=function(){const r=f0.apply(this,arguments);try{setTimeout(()=>VZ.say('sellevan'),900)}catch(e){}return r}}
  {const f0=buzzOpen;buzzOpen=function(){const r=f0.apply(this,arguments);try{VZ.say('boton')}catch(e){}return r}}
  {const f0=startRound;startRound=function(){const r=f0.apply(this,arguments);try{if(G.ri===0)VZ.say('primera');else VZ.say('siguiente')}catch(e){}return r}}
  {const f0=flStart;flStart=function(){const r=f0.apply(this,arguments);try{VZ.say('relampago',{force:1})}catch(e){}return r}}
  {const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{const[a,b]=G.sc;VZ.say(a===b?'empate':'ganaron',{force:1})}catch(e){}return r}}
  $('#lobok').addEventListener('click',()=>{VZ.load().then(()=>{if(G.ri===0)setTimeout(()=>VZ.say('bienvenida',{force:1}),300)})});
}
window.__j.voz={VZ,VZF,say:(k,o)=>VZ.say(k,o)};
