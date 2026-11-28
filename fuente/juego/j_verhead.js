/* ===================== PANTALLA DEL JUGADOR: lo mismo que la pantalla grande, sin botones de quien dirige ===================== */
const NAMES=['Turquesas','Dorados'],TCOL=['#3fe0cc','#ffc42e'];let AV=['ajolote','jaguar'];
const losN=(t,cap)=>{const n=NAMES[t];return /^(los|las|el|la)\s/i.test(n)?n:(cap?'Los ':'los ')+n};
const F={tok:0,qshown:false};const WD=330,SEL={qi:'pa',l5:'up'},QI_T0={pa:1150};
function T(ms,f){const k=F.tok;return later(ms,()=>{if(k===F.tok)f()})}
/* los sonidos los toca el celular (la página de afuera), que ya tiene el audio desbloqueado */
function snd(n,vol,rate){try{parent.postMessage({t:'snd',n,vol:vol==null?.85:vol,rate:rate||1},'*')}catch(e){}}
function sfr(n,vol,rate){snd(n,vol,rate);return null}
sf=function(n,vol){snd(n,vol)};
play=function(s){if(s===SY.err)snd('boing',1);else if(s===SY.dest)snd('ok1',.4)};
const vib=()=>{};function setStep(){}function markDone(){}function note(){}function stage2(){}
function shakeEl(el,amp){if(RM()||!el)return;el.animate([0,-1,.9,-.7,.5,-.3,0].map(k=>({transform:`translateX(${k*(amp||12)}px)`})),{duration:460,easing:'ease-out'})}
function onTimeUp(){}
