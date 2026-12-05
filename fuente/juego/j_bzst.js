/* ===================== ¿EL BOTÓN ES PAREJO? (plan grande, dic 2026) =====================
   Cada pantalla guarda sus últimos 300 botones con 2 toques o más (j-bzst): por cada toque, si fue desde esta pantalla
   (quien juega aquí) o desde un celular y su tiempo, en orden (el primero ganó). En el registro de red de la sala (tocar
   el estado de conexión) sale el resumen: cuántas veces ganó la pantalla contra las que le «tocaban» si todos fueran igual
   de rápidos, y el tiempo típico de cada lado. Con 30 botones o más dice si conviene mover BZ_TACTIL (cfmq.js).
   (Es solo una pista: si quien juega en la pantalla es muy rápido, también gana más.) */
const BZST=(x=>Array.isArray(x)?x:[])(LSx.get('j-bzst',[]));
{const r0=NH.on.result;NH.on.result=res=>{try{if(res&&res.kind==='ok'&&Array.isArray(res.list)&&res.list.length>=2){BZST.push({ts:Date.now(),p:res.list.map(x=>[x.uid==='me'?1:0,x.rt|0])});while(BZST.length>300)BZST.shift();LSx.set('j-bzst',BZST)}}catch(e){}r0(res)}}
function bzFair(){const E=BZST.filter(e=>e.p.some(x=>x[0])&&e.p.some(x=>!x[0])),med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0};
  let exp=0,won=0;E.forEach(e=>{exp+=e.p.filter(x=>x[0]).length/e.p.length;won+=e.p[0][0]?1:0});const L=[],P=[];E.forEach(e=>e.p.forEach(x=>(x[0]?L:P).push(x[1])));
  return{n:E.length,exp,won,ml:med(L),mp:med(P)}}
function bzFairTxt(){const f=bzFair();if(f.n<5)return `Botón parejo: todavía faltan datos (${f.n} botones con la pantalla y celulares a la vez; con 30 ya se puede decir).`;
  const r=f.exp?f.won/f.exp:1;return `Botón parejo (${f.n} botones con la pantalla y celulares a la vez): la pantalla ganó ${f.won}; si todos fueran igual de rápidos serían unos ${Math.round(f.exp)}. Tiempo típico: pantalla ${f.ml} ms · celulares ${f.mp} ms.`+
    (f.n<30?'':r>1.5?' ⚠️ La pantalla gana de más: conviene subir BZ_TACTIL.':r<.67?' ⚠️ La pantalla gana de menos: conviene bajar BZ_TACTIL.':' ✅ Se ve parejo.')}
window.__j.bzst={BZST,bzFair,bzFairTxt};
