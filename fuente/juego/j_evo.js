/* ===================== COSMÉTICOS QUE EVOLUCIONAN EN LA TELE (plan grande, dic 2026; demo SIN publicar) =====================
   - La maestría del aura (eq.ms, la lleva el celular en evo.js) se ve en la sala, en la presentación y en quien contesta
     (msCls en logros.js: nivel 2 con una capa de luz, nivel 3 con su color de energía).
   - RACHA EN LA PARTIDA: cada atinada (desde su celular) o botón ganado suma 1 a la racha de esa persona; un ✕ al contestar o
     adelantarse en el botón la regresa a 0. Cada 2 seguidas su aura se enciende un paso más (hasta 3). Se ve en quien
     contesta (#sayav con rx1-rx3 y 🔥 junto al nombre) y en su celular ({t:'x',k:'rx',s}). Se reinicia cada partida (G.st). */
const RXSTEP=2;
const rxOf=uid=>{const s=G.st&&G.st.p&&uid?G.st.p[uid]:null;return s?Math.min(3,Math.floor((s.rx|0)/RXSTEP)):0};
const rxCls=p=>{const s=p&&p.uid?rxOf(p.uid):0;return s?' rx'+s:''};
let RXU='';
function rxBump(uid,name,good){if(!uid)return;const s=stP(uid,name);if(!s)return;const b=rxOf(uid);s.rx=good?(s.rx|0)+1:0;const a=rxOf(uid);
  if(a!==b){const p=NH.P.get(uid);if(p&&!p.local)nhTo(p,{t:'x',k:'rx',s:a},1);if(RXU===uid)rxSay(a>b)}}
function rxSay(up){const av=$('#sayav'),n=$('#sayn');if(!av)return;const s=rxOf(RXU);['rx1','rx2','rx3'].forEach(c=>av.classList.remove(c));if(s)av.classList.add('rx'+s);
  let m=$('#sayrx');if(!m&&n){m=document.createElement('span');m.id='sayrx';m.className='rx-m';n.after(m)}
  if(m){m.hidden=!s;m.innerHTML=[1,2,3].map(i=>`<i class="${i<=s?'on':''}">🔥</i>`).join('')}
  if(up&&s)try{pop(av,s>=3?'🔥 ¡AL MÁXIMO!':'🔥 ¡RACHA!','rx-pop')}catch(e){}}
{const s0=showSay;showSay=function(t,name,st,av,p){const r=s0.apply(this,arguments);try{RXU=p&&p.uid||'';const a=$('#sayav');if(a){const c=msCls(p&&p.eq).trim();if(c)c.split(/\s+/).forEach(x=>a.classList.add(x))}rxSay(false)}catch(e){}return r}}
{const s0=stReveal;stReveal=function(i){const by=R&&R.by;const r=s0.apply(this,arguments);try{if(by&&by.uid)rxBump(by.uid,by.name,1)}catch(e){}return r}}
{const r0=NH.on.result;NH.on.result=res=>{r0(res);try{if(res.kind==='ok'&&res.list&&res.list[0])rxBump(res.list[0].uid,res.list[0].name,1);else if(res.kind==='foul'&&res.foul)rxBump(res.foul.uid,res.foul.name,0)}catch(e){}}}
{const s0=strike;strike=function(){try{if(ASK&&ASK.uids&&ASK.uids[0]&&R&&R.phase!=='steal')rxBump(ASK.uids[0],'',0)}catch(e){}return s0.apply(this,arguments)}}
window.__j.evo={rxOf,rxBump,get u(){return RXU}};
