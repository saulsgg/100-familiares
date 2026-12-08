/* ===================== IA: RESPUESTAS PARECIDAS (v94) =====================
   Lo pidió el dueño (dic 2026): «siempre nos enojamos porque ponemos respuestas similares y no las cuentan».
   Cuando lo que escribieron NO sale igual en el tablero, esta pantalla le pregunta a la IA del servidor propio
   (/ia/juzgar, Workers AI) si significa lo mismo que alguna respuesta. Solo se le manda la pregunta, lo que
   escribieron y las respuestas del tablero (nunca nombres). Lo que contesta:
   · «alto» (está segura): cuenta sola («… cuenta como …»); si esa ya había salido, es «ya salió».
   · «medio» (se puede discutir): decide el admin, como cualquier respuesta dudosa («¿Cuenta?», j_ask.js).
   · nada, «bajo», sin internet o tarda más de 4 s: sigue como siempre (si se parece, decide el admin; si no, ✕).
   El admin siempre la puede corregir («No contaba» o destapar a mano). No aplica en el Cara a cara ni en la Ronda
   Relámpago. v98 (lo pidió el dueño): siempre prendida (ya no hay opción en Ajustes) y en el tablero no se dice que es
   una máquina: mientras pregunta sale «🤔 Pensando…» y los avisos no llevan robot ni dicen «IA». */
CFG.ia=1;
const IAURL=(()=>{try{return ADMAPI?ADMAPI+'/ia/juzgar':''}catch(e){return''}})();
const IA={n:0,ok:0,last:null};
function iaAns(){return R.q.a.map(x=>String(x[0])+(Array.isArray(x[2])&&x[2].length?' ('+x[2].slice(0,2).join(', ')+')':''))}
function iaAsk(q,t,a,ms){return new Promise(res=>{if(!IAURL){res(null);return}let done=false;const fin=v=>{if(done)return;done=true;clearTimeout(to);res(v)};
  const ac=typeof AbortController==='function'?new AbortController():null,to=setTimeout(()=>{try{ac&&ac.abort()}catch(e){}fin(null)},ms);
  IA.n++;fetch(IAURL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q,t,a}),signal:ac?ac.signal:undefined})
    .then(r=>r.json()).then(j=>{if(j&&typeof j.i==='number'&&typeof j.s==='string'){IA.ok++;fin(j)}else fin(null)}).catch(()=>fin(null))})}
{const j0=judge;judge=function(A,force){
  if(force||!A||A.ia||A.cara||!R||ASK!==A)return j0.apply(this,arguments);
  const r=matchAns(A.text);if(r.kind!=='miss')return j0.call(this,A,r);
  A.ia=1;const R0=R;const st=$('#sayst');if(st)st.textContent='🤔 Pensando…';
  iaAsk(R.q.q,A.text,iaAns(),4000).then(res=>{IA.last=res;if(ASK!==A||R!==R0||(R.phase!=='play'&&R.phase!=='steal'))return;
    if(res&&res.i>=0&&res.i<R.n){const ans=R.q.a[res.i][0];
      if(res.s==='alto'){if(R.rev[res.i]){j0(A,{kind:'dup',i:res.i});return}
        note(`«${A.text}» cuenta como «${ans}». Si no, el admin puede tocar «No contaba».`);j0(A,{kind:'hit',i:res.i});return}
      if(res.s==='medio'&&!R.rev[res.i]){ASK=null;arbStart(A,res.i);const m=$('#arbmv');if(m)m.textContent='Parece que sí, pero hay duda. Decide el admin: en su celular o aquí en la pantalla';return}}
    j0(A)})}}
window.__j.ia={IA,ask:iaAsk,url:IAURL};
