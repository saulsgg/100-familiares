/* ===================== ¿EL BOTÓN ES PAREJO? (plan grande, dic 2026) =====================
   Cada pantalla guarda sus últimos 300 botones con 2 toques o más (j-bzst): por cada toque, si fue desde esta pantalla
   (quien juega aquí) o desde un celular y su tiempo, en orden (el primero ganó). En el registro de red de la sala (tocar
   el estado de conexión) sale el resumen: cuántas veces ganó la pantalla contra las que le «tocaban» si todos fueran igual
   de rápidos, y el tiempo típico de cada lado. Con 30 botones o más dice si conviene mover BZ_TACTIL (cfmq.js).
   (Es solo una pista: si quien juega en la pantalla es muy rápido, también gana más.) */
const BZST=(x=>Array.isArray(x)?x:[])(LSx.get('j-bzst',[]));
{const r0=NH.on.result;NH.on.result=res=>{try{if(res&&res.kind==='ok'&&Array.isArray(res.list)&&res.list.length>=2){const p=res.list.map(x=>[x.uid==='me'?1:0,x.rt|0]);BZST.push({ts:Date.now(),p});while(BZST.length>300)BZST.shift();LSx.set('j-bzst',BZST);if(p.some(x=>x[0])&&p.some(x=>!x[0]))bzqAdd(p)}}catch(e){}r0(res)}}
/* dic 2026 (lo pidió el dueño: «que la tele mande las cuentas sola, solo números y sin nombres»): los botones en los que tocaron
   a la vez la pantalla y celulares se mandan al servidor propio (/cuenta/bzst: por cada toque solo 1 = pantalla o 0 = celular y
   su tiempo; `d` = número al azar de esta pantalla) y allá se juntan las de todas las pantallas. Cola en j-bzq, en tandas cada
   20 s; si no hay conexión se queda para la siguiente. En pruebas (localhost) solo con cf-local. */
const BZQ=(x=>Array.isArray(x)?x:[])(LSx.get('j-bzq',[]));let bzqT=0;
function bzqId(){let d=LSx.get('j-bzd','');if(!/^[a-z0-9]{8}$/.test(d)){d=(Math.random().toString(36).slice(2)+'00000000').slice(0,8);LSx.set('j-bzd',d)}return d}
function bzqLater(){if(!bzqT)bzqT=setTimeout(bzqSend,20000)}
function bzqAdd(p){BZQ.push(p);while(BZQ.length>200)BZQ.shift();LSx.set('j-bzq',BZQ);bzqLater()}
function bzqSend(){bzqT=0;if(!BZQ.length)return;if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&!CFLOCAL)return;
  const e=BZQ.slice(0,60);admPost('bzst',{d:bzqId(),v:BZ_TACTIL,e}).then(r=>{if(r&&r.ok){BZQ.splice(0,e.length);LSx.set('j-bzq',BZQ);if(BZQ.length)bzqLater()}})}
if(BZQ.length)bzqLater();
function bzFair(){const E=BZST.filter(e=>e.p.some(x=>x[0])&&e.p.some(x=>!x[0])),med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0};
  let exp=0,won=0;E.forEach(e=>{exp+=e.p.filter(x=>x[0]).length/e.p.length;won+=e.p[0][0]?1:0});const L=[],P=[];E.forEach(e=>e.p.forEach(x=>(x[0]?L:P).push(x[1])));
  return{n:E.length,exp,won,ml:med(L),mp:med(P)}}
function bzFairTxt(){const f=bzFair();if(f.n<5)return `Botón parejo: todavía faltan datos (${f.n} botones con la pantalla y celulares a la vez; con 30 ya se puede decir).`;
  const r=f.exp?f.won/f.exp:1;return `Botón parejo (${f.n} botones con la pantalla y celulares a la vez): la pantalla ganó ${f.won}; si todos fueran igual de rápidos serían unos ${Math.round(f.exp)}. Tiempo típico: pantalla ${f.ml} ms · celulares ${f.mp} ms.`+
    (f.n<30?'':r>1.5?' ⚠️ La pantalla gana de más: conviene subir BZ_TACTIL.':r<.67?' ⚠️ La pantalla gana de menos: conviene bajar BZ_TACTIL.':' ✅ Se ve parejo.')}
window.__j.bzst={BZST,bzFair,bzFairTxt,BZQ,bzqSend};
