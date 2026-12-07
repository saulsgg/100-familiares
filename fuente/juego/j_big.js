/* ===================== LETRA GRANDE (plan grande, dic 2026; solo en esta pantalla) =====================
   Opción en Ajustes («🔠 Letra grande»): la pregunta, lo que escriben, las respuestas del tablero y los nombres y puntos
   de los equipos salen más grandes (para verse de lejos). Las respuestas largas se siguen achicando para caber (flwFit). */
if(CFG.big==null)CFG.big=0;
function bigApply(){document.body.classList.toggle('bigtxt',!!CFG.big)}
bigApply();try{drawCfg()}catch(e){}
/* con letra grande, una respuesta muy larga se puede achicar un poco más que de costumbre para que quepa */
{const f0=flwFit;flwFit=function(box,text){const r=f0.apply(this,arguments);try{if(document.body.classList.contains('bigtxt')&&box&&box.parentElement){const H=box.parentElement.clientHeight;let k=parseFloat(box.style.getPropertyValue('--k'))||1;
  while(k>.32&&(box.scrollWidth>box.clientWidth+1||(H&&box.offsetHeight>H-4))){k-=.04;box.style.setProperty('--k',k.toFixed(2))}}}catch(e){}return r}}
function bigRefit(){try{if(R)R.rev.forEach((v,i)=>{if(!v)return;const f=$(`#board .tile[data-i="${i}"] .l2-flw`);if(f)flwFit(f,R.q.a[i][0])})}catch(e){}}
$('#tab-aj').addEventListener('click',e=>{const b=e.target.closest('.j-cfg[data-k="big"] button');if(b)later(0,()=>{bigApply();bigRefit()})});
window.__j.big={bigApply,set(v){CFG.big=v?1:0;saveCfg();drawCfg();bigApply();bigRefit()},rv:i=>reveal(i)};
