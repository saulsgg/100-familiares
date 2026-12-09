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

/* Compu con la ventana bajita (lo pidió el dueño, dic 2026: «tengo que mover la barra y a veces no veo de cuánto es la ronda»): el juego
   mide ~1030 px de alto y, si la ventana es más bajita, la página se recorría al tablero y se escondían el marcador y «Vale ×N». Ahora, si
   no cabe de alto, se achica todo junto (transform, como la sala, para que los efectos midan bien las fichas) y siempre se ve completo sin
   mover la barra. En la tele («tv» o «tvlow»: teles y Chrome viejo) y en ver.html no se toca. */
(function(){const G=document.getElementById('game'),dc=document.documentElement.classList;if(!G||dc.contains('tv')||dc.contains('tvlow')||document.body.classList.contains('ver'))return;
  /* con la propiedad «scale» (Chrome 104+) el achique no se pelea con los efectos que mueven #game con transform (temblores, brincos);
     en navegadores sin ella, transform */
  let K=1,raf=0;const SC=!!(window.CSS&&CSS.supports&&CSS.supports('scale','1'));
  function off(){if(K!==1){G.style.transform='';G.style.scale='';G.style.transformOrigin='';G.style.marginBottom='';G.classList.remove('j-fit');document.body.style.display=''}K=1}
  function fit(){raf=0;const H=G.offsetHeight,vh=innerHeight;if(!H||!vh)return off();let k=Math.min(1,vh/H);if(k>.985)k=1;k=Math.max(.5,k);
    if(k===1)return off();
    /* el margen negativo quita el alto que sobra; flow-root en el body para que ese margen no se «salga» del body */
    K=k;G.style.transformOrigin='50% 0';if(SC)G.style.scale=k.toFixed(3);else G.style.transform='scale('+k.toFixed(3)+')';G.style.marginBottom=(-Math.round(H*(1-k)))+'px';G.classList.add('j-fit');document.body.style.display='flow-root';
    if(scrollY>0&&document.documentElement.scrollHeight<=innerHeight+2)scrollTo(0,0)}
  const go=()=>{if(!raf)raf=requestAnimationFrame(fit)};
  addEventListener('resize',go);try{new ResizeObserver(go).observe(G)}catch(e){setInterval(go,1000)}go();
  try{window.__j.fit=()=>K}catch(e){}})();
