/* ===================== MOMENTOS DE TEMPORADA EN LA TELE (entrega 3, parte técnica) =====================
   Los premios del 1er lugar de cada mes (TPSETS en tienda.js) tienen momentos en la tele, pero solo para quien trae
   puesto ese set (sus piezas «w») y como mucho una vez por partida cada uno (2 en total):
   - «steal»: un robo grande (R.bigSteal, j_stats.js) del equipo de quien lo trae (primero el que contestó el robo).
   - «win»: su equipo gana la partida sin que les roben (ningún robo con puntos en su contra). Sale antes del final y el
     final lo espera (máx. TPWMAX ms).
   Los dibujos van en TPFX[fx] (fx = el del set: 'lava', …): TPFX.lava={steal(o),win(o)} con o={p,t,lite,…}; cada uno
   puede regresar una promesa. Mientras un set no tenga los suyos, no pasa nada. */
var TPFX={};const TPWMAX=4000;
const TPK={au:'a',wr:'w',bu:'bu',ce:'ce',hz:'h',fo:'fo',sk:'sk',ac:'ac',ti:'t'};
const tpLite=()=>document.documentElement.classList.contains('lite')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function tpWears(p,S){if(!p||!S||!Array.isArray(S.w))return false;const e=p.eq||{};
  return S.w.some(k=>{const i=k.indexOf(':'),g=k.slice(0,i),v=k.slice(i+1);if(g==='av')return typeof p.av==='string'&&p.av.split('~')[0]===v;return !!TPK[g]&&e[TPK[g]]===v})}
/* quién del equipo t trae puesto el set del 1er lugar de algún mes (primero el de uid) → {p,S} */
function tpWho(t,uid){const L=[...NH.P.values()].filter(p=>p&&p.team===t);if(uid){const i=L.findIndex(p=>p.uid===uid);if(i>0)L.unshift(L.splice(i,1)[0])}
  for(const p of L)for(let j=TPM.length-1;j>=0;j--){const S=TPSETS[TPM[j]];if(S.fx&&tpWears(p,S))return{p,S}}return null}
/* ¿toca el momento k para el equipo t? → {F,o} (y ya lo cuenta para esta partida) */
function tpTake(k,t,uid,x){if(!G.st||!(t===0||t===1))return null;const u=G.st.tpm||(G.st.tpm={});if(u[k])return null;const w=tpWho(t,uid);if(!w)return null;
  const F=TPFX[w.S.fx];if(!F||typeof F[k]!=='function')return null;u[k]=w.S.fx;saveG();return{F,o:Object.assign({p:w.p,t,lite:tpLite(),fx:w.S.fx},x||{})}}
function tpRun(k,t,uid,x){const r=tpTake(k,t,uid,x);if(!r)return null;let pr=null;try{pr=r.F[k](r.o)}catch(e){}
  return Promise.race([Promise.resolve(pr).catch(()=>{}),new Promise(z=>setTimeout(z,TPWMAX))])}
/* robos con puntos en contra de cada equipo en esta partida */
{const a4=award;award=function(t){try{if(R&&R.phase==='steal'&&t!==R.ctl&&!R.robC&&(R.bank||0)>0&&G.st){R.robC=1;const r=Array.isArray(G.st.rob)?G.st.rob:(G.st.rob=[0,0]);r[R.ctl]=(r[R.ctl]||0)+1;saveG()}}catch(e){}return a4.apply(this,arguments)}}
window.__onBigSteal=b=>{if(b)tpRun('steal',b.t,b.uid,{pts:b.pts})};
/* ganar sin que les roben: el equipo que ganó (o -1) */
function tpClean(){if(!G.st)return-1;const[a,b]=G.sc,w=a===b?-1:a>b?0:1;return w>=0&&!((G.st.rob||[])[w]>0)?w:-1}
/* (si mientras sale el final se vuelve a pedir, se queda con el último; si ya empezó otra partida, ya no lo enseña) */
let TPW=null;
{const fs1=finShow;finShow=function(f){if(TPW){TPW.f=f;return}try{const w=tpClean();const pr=w>=0&&!(G.st.tpm&&G.st.tpm.win)?tpRun('win',w,null,{sc:G.sc.slice()}):null;
    if(pr){const st=G.st;TPW={f};pr.then(()=>{const g=TPW&&TPW.f;TPW=null;if(g&&G.st===st)fs1(g)});return}}catch(e){}return fs1(f)}}
window.__j.tpm={sets:TPSETS,who:tpWho,clean:tpClean,take:tpTake,run:tpRun,get fx(){return TPFX},set fx(v){TPFX=v}};
