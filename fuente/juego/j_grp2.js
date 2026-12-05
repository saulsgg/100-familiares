/* ===================== EN GRUPO (plan grande, dic 2026; demo SIN publicar) =====================
   Con el historial del grupo (GV.HS; desde ahora cada partida guarda los uid de cada equipo en «pu»):
   - Química: en la presentación, «🤝 Juntos: 8 ganadas, 3 perdidas» si ese mismo equipo ya jugó junto 2 veces o más.
   - Rivales: si dos de equipos contrarios ya se enfrentaron 3 veces o más y van parejos (diferencia de 2 o menos),
     la presentación dice «⚔️ ¡Rivales!».
   - Tu mejor compañero: al terminar, a cada celular le llega con quién ha ganado más (lo enseña en su perfil).
   - Revancha con equipos nuevos (botón en el final) y resumen de la semana (botón en la sala). */
const grHS=()=>{try{return GR.cur?(GV||grMerge(GR.cur)).HS:[]}catch(e){return[]}};
const pU=p=>p.local?p.puid:p.uid;
function grChem(us){us=us.filter(Boolean);if(us.length<2)return null;let g=0,w=0,l=0;
  grHS().forEach(h=>{if(!Array.isArray(h.pu))return;[0,1].forEach(t=>{const T=h.pu[t]||[];if(us.every(u=>T.includes(u))){g++;if(h.w===t)w++;else if(h.w===1-t)l++}})});return g>=2?{g,w,l}:null}
function grRiv(A,B){let best=null;A.forEach(a=>B.forEach(b=>{if(!a.u||!b.u)return;let n=0,wa=0,wb=0;
    grHS().forEach(h=>{if(!Array.isArray(h.pu))return;const ta=(h.pu[0]||[]).includes(a.u)?0:(h.pu[1]||[]).includes(a.u)?1:-1,tb=(h.pu[0]||[]).includes(b.u)?0:(h.pu[1]||[]).includes(b.u)?1:-1;
      if(ta<0||tb<0||ta===tb)return;n++;if(h.w===ta)wa++;else if(h.w===tb)wb++});
    if(n>=3&&Math.abs(wa-wb)<=2&&(!best||n>best.n))best={n,a:a.n,b:b.n,wa,wb}}));return best}
function grBest(u){const M={};grHS().forEach(h=>{if(!Array.isArray(h.pu))return;[0,1].forEach(t=>{const T=h.pu[t]||[];if(!T.includes(u))return;T.forEach((v,i)=>{if(v===u)return;const m=M[v]||(M[v]={g:0,w:0,n:(h.pl&&h.pl[t]&&h.pl[t][i])||''});m.g++;if(h.w===t)m.w++})})});
  let b=null;for(const v in M){const m=M[v];if(m.g>=2&&(!b||m.w>b.w||m.w===b.w&&m.g>b.g))b=Object.assign({u:v},m)}if(b&&GV&&GV.NM[b.u])b.n=GV.NM[b.u][0];return b}
/* presentación: química de cada equipo y rivales */
{const f0=presData;presData=function(){const d=f0.apply(this,arguments);try{const T=[0,1].map(t=>nhPlayers().filter(p=>p.team===t).map(p=>({u:pU(p),n:p.name})));
  d.teams.forEach((tm,i)=>{tm.chem=grChem(T[i].map(x=>x.u))});d.riv=grRiv(T[0],T[1])}catch(e){}return d}}
{const f0=presSide;presSide=function(tm,k){let h=f0.apply(this,arguments);if(tm.chem){const c=tm.chem;h=h.replace('</h2>',`<em class="sh-chem">🤝 Juntos: ${c.w} ganada${c.w===1?'':'s'}, ${c.l} perdida${c.l===1?'':'s'}</em></h2>`)}return h}}
{const f0=presPlay;presPlay=function(st,d,run){if(d&&d.riv){const r=d.riv;setTimeout(()=>{if(SHW.run!==run||!SHW.pres)return;const e=shEl(st,`<div class="sh-riv">⚔️ ¡RIVALES! <b>${esc(r.a)}</b> ${r.wa} – ${r.wb} <b>${esc(r.b)}</b></div>`);
  shAn(e,shLite()?[{opacity:0},{opacity:1}]:[{transform:'translateX(-50%) scale(.4)',opacity:0},{transform:'translateX(-50%) scale(1.1)',opacity:1,offset:.6},{transform:'translateX(-50%) scale(1)',opacity:1}],{duration:480,easing:'cubic-bezier(.3,1.4,.5,1)'})},5450)}
  return f0.apply(this,arguments)}}
/* al terminar: a cada celular, su mejor compañero */
function grChemSend(){NH.P.forEach(p=>{if(p.local||!(p.team===0||p.team===1))return;const b=grBest(pU(p));if(b)nhTo(p,{t:'x',k:'chem',bf:{n:String(b.n||'').slice(0,14),g:b.g,w:b.w}},1)})}
{const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{grChemSend()}catch(e){}return r}}
/* revancha con equipos nuevos */
{const bx=$('#fin .j-fin-btns');if(bx){const b=document.createElement('button');b.type='button';b.className='l2-b';b.id='finmix';b.textContent='🔀 Revancha con equipos nuevos';bx.insertBefore(b,$('#fincl'));
  b.addEventListener('click',()=>{try{shuffleTeams()}catch(e){}const a=$('#finagain');if(a)a.click()})}}
/* resumen de la semana */
function wkData(){const now=Date.now(),L=grHS().filter(h=>now-h.ts<7*864e5),P={},D={};
  L.forEach(h=>[0,1].forEach(t=>{const N=(h.pl&&h.pl[t])||[],U=(h.pu&&h.pu[t])||N;U.forEach((u,i)=>{const x=P[u]||(P[u]={n:N[i]||'',g:0,w:0});x.g++;if(h.w===t)x.w++});
    if(U.length>=2){const k=U.slice().sort().join('|'),y=D[k]||(D[k]={n:N.join(' y '),g:0,w:0});y.g++;if(h.w===t)y.w++}}));
  const top=Object.values(P).sort((a,b)=>b.w-a.w||b.g-a.g)[0],duo=Object.values(D).filter(x=>x.g>=2).sort((a,b)=>b.w-a.w||b.g-a.g)[0],
    big=L.slice().sort((a,b)=>Math.abs(b.sc[0]-b.sc[1])-Math.abs(a.sc[0]-a.sc[1]))[0],mo=L.find(h=>h.mo&&h.mo.d);
  return{n:L.length,top,duo,big,mo,act:Object.values(P).sort((a,b)=>b.g-a.g)[0]}}
function wkShow(){const d=wkData();let m=$('#wkbox');if(!m){m=document.createElement('div');m.id='wkbox';m.className='j-wk';m.setAttribute('role','dialog');document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-wkx]'))m.hidden=true})}
  const row=(i,t,v)=>`<div class="j-wkr"><span>${i}</span><div><small>${t}</small><b>${v}</b></div></div>`;
  m.innerHTML=`<div class="j-wki"><button type="button" class="j-wkx" data-wkx aria-label="Cerrar">✕</button><h3>📰 Resumen de la semana</h3><p>${esc(grpN(GR.cur)||'Sin grupo')} · últimos 7 días</p>`+
    (d.n?row('🎮','Partidas jugadas',d.n)+(d.top?row('🏆','El que más ganó',`${esc(d.top.n)} · ${d.top.w} de ${d.top.g}`):'')+(d.duo?row('🤝','La mejor dupla',`${esc(d.duo.n)} · ${d.duo.w} de ${d.duo.g}`):'')+
      (d.act?row('🔥','El que más jugó',`${esc(d.act.n)} · ${d.act.g} partidas`):'')+(d.big?row('💥','La paliza de la semana',`${esc(d.big.n[0])} ${d.big.sc[0]} – ${d.big.sc[1]} ${esc(d.big.n[1])}`):'')+(d.mo?row(esc(d.mo.mo.ic||'⭐'),'Momento de la semana',esc(d.mo.mo.d)):'')
      :'<p class="j-wk0">Esta semana todavía no han jugado en este grupo. ¡A jugar!</p>')+`</div>`;m.hidden=false;try{play(SY.pick)}catch(e){}}
{const tb=$('#shuffle')&&$('#shuffle').parentNode;if(tb){const b=document.createElement('button');b.type='button';b.className='l2-b';b.id='wkbtn';b.textContent='📰 Resumen de la semana';tb.appendChild(b);b.addEventListener('click',wkShow)}}
window.__j.grp2={grChem,grRiv,grBest,wkData,wkShow,grChemSend,presData:()=>presData()};
/* ===== apuestas (plan grande, dic 2026; demo): la sala avisa a los celulares si se puede apostar (antes de la 1.ª ronda)
   y quiénes juegan; cada celular apuesta sus fichas y lo cobra con el «fin» (grupo.js en el celular) ===== */
function betOk(){return !$('#lobby').hidden&&G.ri===0&&!G.sc[0]&&!G.sc[1]&&!G.ended}
let BETK='';
function betSend(force){const pl=nhPlayers().filter(p=>p.team===0||p.team===1).map(p=>({u:p.uid,n:String(p.name||'').slice(0,14),t:p.team})),msg={t:'x',k:'bet',on:betOk()?1:0,tn:[NAMES[0],NAMES[1]],pl};
  const k=JSON.stringify(msg);if(k===BETK&&!force)return;BETK=k;NH.P.forEach(p=>{if(!p.local)try{nhTo(p,msg,1)}catch(e){}})}
{const p0=NH.on.players;NH.on.players=isNew=>{p0(isNew);try{betSend(isNew)}catch(e){}}}
{const lb=$('#lobby');if(lb)new MutationObserver(()=>{try{betSend()}catch(e){}}).observe(lb,{attributes:true,attributeFilter:['hidden']})}
window.__j.grp2.betSend=betSend;
/* ===== escudo por dupla (plan grande, dic 2026; demo): si un equipo es de 2, la primera vez se le pone un nombre y un
   escudo generados (siempre los mismos para esa pareja) y, si lo cambian a mano en la sala, se guarda para la próxima
   (en el grupo: own.duo[uidA|uidB] = {n,e,ts}). Solo se pone si el equipo trae su nombre de siempre o el de otra dupla. ===== */
const DUN=['Tacos','Chiles','Elotes','Lobos','Gallos','Toros','Rayos','Nopales','Tamales','Cometas','Coyotes','Pumas','Halcones','Churros'],
  DUA=['Veloces','Bravos','Locos','Felices','Sabios','Picosos','Astutos','Fieros','Alegres','Tremendos'],DUE=['🛡️','🦅','🐉','⚡','🌵','🔥','🌮','🎺','🌶️','⭐','🐺','🚀'];
const duoKey=t=>{const L=nhPlayers().filter(p=>p.team===t&&!p.spec).map(pU).filter(Boolean);return L.length===2?L.sort().join('|'):''};
function duoGet(k){if(!k||!GR.cur)return null;let b=null;[GD[GR.cur].own].concat(Object.values(GD[GR.cur].oth||{})).forEach(o=>{const d=o&&o.duo&&o.duo[k];if(d&&typeof d==='object'&&(!b||(+d.ts||0)>(+b.ts||0)))b=d});
  if(b)return{n:String(b.n||'').slice(0,14),e:String(b.e||'🛡️').slice(0,4)};let h=0;for(let i=0;i<k.length;i++)h=Math.imul(h^k.charCodeAt(i),16777619)>>>0;
  const C=[];DUN.forEach(n=>DUA.forEach(a=>{if((n+' '+a).length<=14)C.push(n+' '+a)}));return{n:C[h%C.length],e:DUE[(h>>>8)%DUE.length],gen:1}}
const DUOA=(x=>Array.isArray(x)&&x.length===2?x:['',''])(LSx.get('j-duoa',null)),DUOK=['',''];let DUOSET=0;
function duoName(t,n){const i=$(`.j-tname[data-t="${t}"]`);if(!i||document.activeElement===i)return;DUOSET=1;try{i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}finally{DUOSET=0}DUOA[t]=n;LSx.set('j-duoa',DUOA)}
function duoApply(){if(!$('#lobby')||$('#lobby').hidden||!GR.cur)return;[0,1].forEach(t=>{const k=duoKey(t),def=['Turquesas','Dorados'][t];DUOK[t]=k;
  /* ya no es dupla: regresa el nombre de siempre si traía el de una dupla */
  if(!k){if(DUOA[t]&&NAMES[t]===DUOA[t])duoName(t,def);return}const d=duoGet(k);if(!d)return;
  if(NAMES[t]!==def&&NAMES[t]!==DUOA[t])return;if(NAMES[t]===d.n)return;
  duoName(t,d.n)})}
{const p0=NH.on.players;NH.on.players=isNew=>{p0(isNew);try{duoApply()}catch(e){}}}
{const lb=$('#lobby');if(lb)new MutationObserver(()=>{try{duoApply()}catch(e){}}).observe(lb,{attributes:true,attributeFilter:['hidden']})}
/* si lo cambian a mano, se guarda para esa pareja */
$('#lteams').addEventListener('change',e=>{const i=e.target.closest('.j-tname');if(!i||DUOSET||!GR.cur)return;const t=+i.dataset.t,k=duoKey(t);if(!k)return;const n=String(i.value||'').trim().slice(0,14);if(!n)return;
  const o=GD[GR.cur].own,D=o.duo&&typeof o.duo==='object'?o.duo:(o.duo={}),old=duoGet(k)||{};D[k]={n,e:old.e||'🛡️',ts:Date.now()};DUOA[t]=n;LSx.set('j-duoa',DUOA);grSave(GR.cur,1)});
/* el escudo sale junto al nombre en la presentación */
{const f0=presData;presData=function(){const d=f0.apply(this,arguments);try{d.teams.forEach((tm,i)=>{const k=duoKey(i),x=k&&duoGet(k);if(x&&tm.n===x.n)tm.sh=x.e})}catch(e){}return d}}
{const f0=presSide;presSide=function(tm,k){let h=f0.apply(this,arguments);if(tm.sh)h=h.replace(`<span>${esc(tm.n)}</span>`,`<span><em class="sh-duo">${esc(tm.sh)}</em> ${esc(tm.n)}</span>`);return h}}
window.__j.grp2.duoGet=duoGet;window.__j.grp2.duoApply=duoApply;
