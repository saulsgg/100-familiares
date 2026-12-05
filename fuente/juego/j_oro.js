/* ===================== PREGUNTA DE ORO (plan grande, dic 2026; demo SIN publicar) =====================
   Como mucho una por partida (desde la 2.ª ronda; nunca en el desempate): esa ronda vale el doble de lo que dio la ruleta.
   Sale más seguido si un equipo va perdiendo por mucho; puede remontar, pero no está garantizado (el botón decide quién
   contesta). El conductor la anuncia con suspenso: la sala se oscurece, la voz (si está prendida) dice «Atención… ésta
   es… ¡la pregunta de oro!», y al final sale el letrero con la fanfarria (sounds/musica/oro.mp3) y el tablero se pone
   dorado. Se apaga en Ajustes («🥇 Pregunta de oro»). En las pruebas va apagada (localStorage j-oro=0). */
if(CFG.oro==null)CFG.oro=1;
const ORO={force:0,
  ok(){return CFG.oro!==0&&LSx.get('j-oro',1)!==0},
  /* probabilidad de que esta ronda sea de oro: 12 % de base, más mientras más grande la diferencia; en la última ronda,
     si alguien va perdiendo por 100 o más, mucho más */
  p(){const d=Math.abs((G.sc[0]|0)-(G.sc[1]|0));let p=.12+Math.min(.45,d/450);if(lastRound()&&d>=100)p+=.25;return Math.min(.85,p)},
  ld:null,
  load(){if(this.ld||!ac())return this.ld||Promise.resolve();if(BUF['m:oro'])return this.ld=Promise.resolve();
    this.ld=fetch('sounds/musica/oro.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{BUF['m:oro']=b}).catch(()=>{});return this.ld},
  log:[]};
{const l0=loadSounds;loadSounds=function(){const r=l0.apply(this,arguments);try{ORO.load()}catch(e){}return r}}
try{drawCfg()}catch(e){}
function oroLook(on){document.body.classList.toggle('oro',!!on);document.body.classList.remove('oro-sus');const mu=$('#mult');if(mu)mu.classList.toggle('oro',!!on)}
/* al empezar cada ronda se decide si es de oro */
{const s0=startRound;startRound=function(skip,fq){const pr=R,po=!!(skip&&pr&&pr.oro),px=po&&pr.oroX;const r=s0.apply(this,arguments);
  try{if(R){if(po){R.oro=1;R.oroX=px;oroLook(px)}
    else{oroLook(0);if(!skip&&!G.sd&&!R.sd&&!fq&&ORO.ok()&&G.st&&G.st.oro==null&&G.ri>=1&&(ORO.force||Math.random()<ORO.p())){ORO.force=0;R.oro=1;G.st.oro=G.ri;saveG();ORO.log.push(G.ri)}}}}catch(e){}
  return r}}
/* cuando ya se sabe cuánto vale (después de la ruleta), antes de destapar la pregunta: el anuncio */
function oroShow(go){const vz=(()=>{try{return VZ.on&&!S.mute&&!!BUF['v:oro']}catch(e){return false}})(),lite=(()=>{try{return fxLite()}catch(e){return false}})();
  const hit=()=>{oroLook(1);const mu=$('#mult');mu.hidden=false;$('#multv').textContent='×'+R.m;bankShow();
    const snd=!S.mute&&!!BUF['m:oro'];cinta('¡PREGUNTA DE ORO!',`Esta ronda vale ×${R.m}`,'c-gold oro',snd?false:undefined);
    if(snd){try{MUS.duck(5200)}catch(e){}sf('m:oro',.8)}
    if(!lite&&!RM())oroRain();viewTick()};
  nhInfo('🥇 ¡Pregunta de oro!',`Esta ronda vale ×${R.m}`);
  if(vz){document.body.classList.add('oro-sus');try{VZ.say('oro',{force:1})}catch(e){}T(2600,hit);T(2600+3000,go)}
  else{hit();T(3400,go)}}
/* lluvia de monedas doradas (sencilla; nada en modo ligero) */
function oroRain(){const L=document.createElement('div');L.className='oro-rain';L.setAttribute('aria-hidden','true');
  for(let i=0;i<26;i++){const c=document.createElement('i');c.style.left=(Math.random()*100).toFixed(1)+'%';c.style.animationDelay=(Math.random()*1.2).toFixed(2)+'s';c.style.animationDuration=(1.6+Math.random()*1.2).toFixed(2)+'s';L.appendChild(c)}
  document.body.appendChild(L);later(4200,()=>L.remove())}
{const q0=qReveal;qReveal=function(){const a=arguments;if(R&&R.oro&&!R.oroX){R.oroX=1;R.m=(R.m||1)*2;saveG();oroShow(()=>{if(R)q0.apply(this,a)});return}return q0.apply(this,a)}}
/* si la pantalla se recarga a media ronda, sigue siendo de oro (y no se vuelve a doblar) */
{const s0=rSnap;rSnap=function(){const s=s0.apply(this,arguments);if(s&&R&&R.oro)s.oro=R.oroX?2:1;return s}}
{const r0=restoreRound;restoreRound=function(s){const r=r0.apply(this,arguments);try{if(R&&s&&s.oro){R.oro=1;R.oroX=s.oro===2;oroLook(R.oroX)}}catch(e){}return r}}
/* los celulares también se enteran */
{const v0=viewMsg;viewMsg=function(){const v=v0.apply(this,arguments);if(R&&R.oro&&R.oroX)v.oro=1;return v}}
{const n0=newGame;newGame=function(){const r=n0.apply(this,arguments);oroLook(0);return r}}
{const f0=finStart;finStart=function(){oroLook(0);return f0.apply(this,arguments)}}
window.__j.oro={ORO,get on(){return !!(R&&R.oro)},force(){ORO.force=1}};
