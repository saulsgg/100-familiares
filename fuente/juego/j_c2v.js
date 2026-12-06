/* ===================== ELECCIÓN DE COMODINES (v91; demo aprobada: fuente/rediseno/v91/comodines.html) =====================
   Con los comodines nuevos prendidos (o en la clasificatoria), al empezar una partida nueva y antes de la presentación:
   «¡Escojan sus comodines!» durante 15 s. A cada equipo le salen sus 3 (c2Deal) y cada quien vota 2 en su celular; en la tele
   salen sus caritas abajo de cada comodín. Se acaba antes si ya votaron todos.
   Al final, por equipo: los que votaron TODOS se quedan; los lugares que falten los decide una ruleta entre los votados
   (más votos = más probable; si nadie votó, entre los 3). Votar en la tele: cuenta como el voto de quien juega desde la
   pantalla en ese equipo, o como el de la pantalla si ese equipo no tiene ningún celular.
   Celular: {t:'x',k:'c2v',on,st:'vote'|'res',L,left,mine,pk} y manda {t:'x',k:'c2',a:'vote',c:[k1,k2]}.
   localStorage j-c2v = 0 la apaga (las pruebas viejas; sin ella se escoge como antes, tocando 2 durante la partida). */
const C2V={on:false};
const c2vOn=()=>LSx.get('j-c2v',1)!==0;
const c2vRM=()=>document.documentElement.classList.contains('lite')||RM();
/* quiénes votan en cada equipo: sus celulares, quien juega desde la pantalla o, si no hay nadie, la pantalla */
function c2vVoters(t){const L=[...NH.P.values()].filter(p=>p.team===t&&!p.spec).map(p=>({u:p.local?'@tv':p.uid,n:p.name,av:p.av||AV[t],local:!!p.local}));
  return L.length?L:[{u:'@tv',n:'Pantalla',av:AV[t],local:true}]}
function c2vNeed(){if(!c2vOn()||G.sd)return false;const cl=typeof clasOn==='function'&&clasOn();if(!CFG.c2&&!cl)return false;const S=c2S();return !S||!S.p||(!S.p[0].length&&!S.p[1].length)}
function c2vFit(){const o=$('#c2el');if(!o||o.hidden)return;const k=Math.min(innerWidth/1280,innerHeight/720);o.firstChild.style.transform=`translate(${Math.round((innerWidth-1280*k)/2)}px,${Math.round((innerHeight-720*k)/2)}px) scale(${k})`}
function c2vCard(k){const c=C2M[k];return `<div class="cv-cd" data-k="${k}"><i>${c.e}</i><b>${esc(c.n)}</b><small>${esc(c.d)}</small><span class="cv-vt"></span></div>`}
function c2vStart(cb){if(C2V.on)return;
  if(G.st&&G.st.clas==null&&(G.ri|0)===0)G.st.clas=typeof clasOn==='function'&&clasOn()?1:0;
  c2Deal();const S=c2S();if(!S||c2N(S)<2){cb();return}
  Object.assign(C2V,{on:true,cb,v:[{},{}],vs:[c2vVoters(0),c2vVoters(1)],end:performance.now()+15000,T:[],run:(C2V.run||0)+1,done:false});S.v=1;saveG();
  let o=$('#c2el');if(!o){o=document.createElement('div');o.id='c2el';o.innerHTML='<div class="cv-st"></div>';document.body.appendChild(o);addEventListener('resize',c2vFit)}
  o.hidden=false;o.classList.toggle('cv-lt',c2vRM());
  o.firstChild.innerHTML=`<div class="cv-ban"><b>¡Escojan sus comodines!</b><small>Cada quien vota 2 en su celular · si no se ponen de acuerdo, decide la ruleta</small></div>
  <div class="cv-cols">${[0,1].map(t=>`<div class="cv-col cv-c${t}" data-t="${t}"><div class="cv-th"><span class="cv-dot"></span><b>${esc(NAMES[t])}</b><span class="cv-n">0 de ${C2V.vs[t].length} votaron</span></div><div class="cv-cards">${S.d[t].map(c2vCard).join('')}</div><div class="cv-msg"></div></div>`).join('')}</div>
  <div class="cv-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="rgba(0,0,0,.35)" stroke="#2a1238" stroke-width="9"/><circle class="cv-rg" cx="50" cy="50" r="44" fill="none" stroke="#ff2d8a" stroke-width="9" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="0"/></svg><b class="cv-rn">15</b><small class="cv-rs">segundos para votar</small></div>
  <button type="button" class="cv-ya">⏭ Ya votamos</button>`;
  c2vFit();try{sfr('grow',.7)}catch(e){}
  [0,1].forEach(t=>{try{const tv=c2vVoters(t);if(tv.length===1&&tv[0].u==='@tv'&&tv[0].n==='Pantalla')$(`#c2el .cv-c${t} .cv-n`).textContent='se escoge en esta pantalla'}catch(e){}});
  C2V.iv=setInterval(c2vTick,200);c2vTick();c2vSend()}
function c2vTick(){if(!C2V.on||C2V.done)return;const left=Math.max(0,C2V.end-performance.now()),s=Math.ceil(left/1000),o=$('#c2el');if(!o)return;
  const rn=o.querySelector('.cv-rn');if(rn&&rn.textContent!==String(s))rn.textContent=s;const rg=o.querySelector('.cv-rg');if(rg)rg.setAttribute('stroke-dashoffset',(276.5*(1-left/15000)).toFixed(1));
  if(!left)c2vClose()}
/* un voto (o un cambio de voto): uid de quien vota, equipo y su lista (máx. 2) */
function c2vVote(t,u,L){if(!C2V.on||C2V.done||!(t===0||t===1))return;const S=c2S();if(!S)return;const vs=C2V.vs[t];let who=vs.find(x=>x.u===u);
  if(!who){if(u==='@tv')return;const p=NH.P.get(u);if(!p||p.team!==t)return;who={u,n:p.name,av:p.av||AV[t]};vs.push(who)}
  const ok=[...new Set((Array.isArray(L)?L:[]).filter(k=>S.d[t].includes(k)))].slice(0,2);C2V.v[t][u]=ok;try{sfr('cmd',.5)}catch(e){}c2vDraw(t);c2vSend();
  if([0,1].every(i=>C2V.vs[i].every(x=>(C2V.v[i][x.u]||[]).length>=2)))C2V.T.push(later(700,c2vClose))}
function c2vDraw(t){const o=$('#c2el');if(!o)return;const col=o.querySelector('.cv-c'+t),S=c2S();if(!col||!S)return;const V=C2V.v[t],vs=C2V.vs[t];
  S.d[t].forEach(k=>{const el=col.querySelector(`[data-k="${k}"] .cv-vt`);if(!el)return;const who=vs.filter(x=>(V[x.u]||[]).includes(k)),h=who.map(x=>`<u title="${esc(x.n)}">${avSVG(x.av)}</u>`).join('');if(el._h!==h){el._h=h;el.innerHTML=h}});
  const n=vs.filter(x=>(V[x.u]||[]).length).length,nn=col.querySelector('.cv-n');if(nn&&!(vs.length===1&&vs[0].u==='@tv'&&vs[0].n==='Pantalla'))nn.textContent=`${n} de ${vs.length} votaron`}
/* el resultado: los que votaron todos se quedan, lo demás a la ruleta (con peso por votos) */
function c2vDecide(t){const S=c2S(),D=S.d[t],V=C2V.v[t],vs=Object.keys(V).filter(u=>V[u].length),cnt={};D.forEach(k=>cnt[k]=0);vs.forEach(u=>V[u].forEach(k=>cnt[k]++));
  const keep=vs.length?D.filter(k=>cnt[k]===vs.length).sort((a,b)=>cnt[b]-cnt[a]).slice(0,2):[];const spins=[];let pool=D.filter(k=>!keep.includes(k));
  while(keep.length+spins.length<2){let C=pool.filter(k=>cnt[k]>0);if(!C.length)C=pool.slice();const w=C.map(k=>Math.max(1,cnt[k])),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot,pick=C[C.length-1];
    for(let i=0;i<C.length;i++){r-=w[i];if(r<0){pick=C[i];break}}spins.push({k:pick,C:C.slice(),one:C.length===1});pool=pool.filter(k=>k!==pick)}
  return{keep,spins,agree:!spins.length&&vs.length>1}}
async function c2vClose(){if(!C2V.on||C2V.done)return;C2V.done=true;clearInterval(C2V.iv);C2V.T.forEach(clearTimeout);const run=C2V.run,o=$('#c2el'),S=c2S();
  const W=ms=>new Promise(ok=>setTimeout(ok,c2vRM()?Math.min(ms,250):ms)),alive=()=>run===C2V.run&&C2V.on;
  if(o){const rs=o.querySelector('.cv-rs'),rn=o.querySelector('.cv-rn'),ya=o.querySelector('.cv-ya');if(rs)rs.textContent='¡se acabó el tiempo!';if(rn)rn.textContent='0';if(ya)ya.hidden=true}
  const R2=[0,1].map(c2vDecide);
  for(const t of [0,1]){if(!alive())return;const col=o&&o.querySelector('.cv-c'+t),r=R2[t],msg=col&&col.querySelector('.cv-msg');
    const mark=k=>{const c=col&&col.querySelector(`[data-k="${k}"]`);if(c){c.classList.remove('hl');c.classList.add('pk');if(!c.querySelector('.cv-ok'))c.insertAdjacentHTML('beforeend','<span class="cv-ok">✓</span>')}};
    r.keep.forEach(mark);if(r.keep.length)try{sfr('pts',.6)}catch(e){}
    if(!r.spins.length){S.d[t].filter(k=>!r.keep.includes(k)).forEach(k=>{const c=col&&col.querySelector(`[data-k="${k}"]`);if(c)c.classList.add('out')});if(msg)msg.innerHTML=`<span class="cv-stamp">${r.agree?'¡Se pusieron de acuerdo!':'¡Listo!'}</span>`;await W(900);continue}
    for(const sp of r.spins){if(!alive())return;
      if(msg)msg.innerHTML=sp.one?'':`¡Ruleta entre ${sp.C.map(k=>`<em>${C2M[k].e}</em>`).join(' y ')}!`;
      if(!sp.one&&!c2vRM()){let g=90;const seq=[];for(let i=0;i<12;i++)seq.push(sp.C[i%sp.C.length]);while(seq[seq.length-1]!==sp.k)seq.push(sp.C[seq.length%sp.C.length]);
        for(const k of seq){if(!alive())return;col.querySelectorAll('.cv-cd.hl').forEach(x=>x.classList.remove('hl'));const c=col.querySelector(`[data-k="${k}"]`);if(c)c.classList.add('hl');try{sfr('peg',.35)}catch(e){}await W(g);g=Math.min(420,g*1.2)}}
      mark(sp.k);try{sfr('pts',.7)}catch(e){}await W(500)}
    const out=S.d[t].filter(k=>!r.keep.includes(k)&&!r.spins.some(x=>x.k===k));out.forEach(k=>{const c=col&&col.querySelector(`[data-k="${k}"]`);if(c)c.classList.add('out')});
    if(msg&&r.spins.some(x=>!x.one))msg.innerHTML=`<span class="cv-stamp">¡La ruleta escogió ${r.spins.filter(x=>!x.one).map(x=>C2M[x.k].e+' '+esc(C2M[x.k].n)).join(' y ')}!</span>`;
    else if(msg&&!msg.innerHTML)msg.innerHTML='<span class="cv-stamp">¡Listo!</span>';await W(700)}
  if(!alive())return;
  [0,1].forEach(t=>{S.p[t]=R2[t].keep.concat(R2[t].spins.map(x=>x.k)).slice(0,c2N(S))});delete S.v;saveG();
  [0,1].forEach(t=>{try{toast(`🃏 ${losN(t,1)} se quedan con ${S.p[t].map(x=>C2M[x].e+' '+C2M[x].n).join(' y ')}`)}catch(e){}});
  c2vSend(R2);try{c2Draw();c2Sync()}catch(e){}
  await W(2000);if(!alive())return;c2vEnd()}
function c2vEnd(){const cb=C2V.cb;C2V.on=false;C2V.run++;clearInterval(C2V.iv);C2V.T.forEach(clearTimeout);const S=c2S();if(S&&S.v){delete S.v;saveG()}
  const o=$('#c2el');if(o){o.hidden=true;o.firstChild.innerHTML=''}c2vSend();if(cb)cb()}
/* a los celulares */
function c2vSend(R2){const S=c2S();NH.P.forEach(p=>{if(p.local||!(p.team===0||p.team===1))return;const t=p.team;let m;
  if(!C2V.on||!S)m={t:'x',k:'c2v',on:0};
  else m={t:'x',k:'c2v',on:1,st:C2V.done?'res':'vote',tn:NAMES[t],L:S.d[t].map(k=>({k,e:C2M[k].e,n:C2M[k].n,d:C2M[k].d})),left:Math.max(0,Math.round(C2V.end-performance.now())),mine:C2V.v[t][p.uid]||[],
    nv:C2V.vs[t].filter(x=>(C2V.v[t][x.u]||[]).length>=2).length,nt:C2V.vs[t].length,pk:C2V.done&&S.p[t].length?S.p[t]:undefined};
  const k=JSON.stringify(Object.assign({},m,{left:0}));if(p.c2vk===k&&m.on)return;p.c2vk=k;nhTo(p,m,1)})}
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);if(p){p.c2vk=null;if(C2V.on){const t=p.team;if((t===0||t===1)&&!C2V.vs[t].some(x=>x.u===p.uid))C2V.vs[t].push({u:p.uid,n:p.name,av:p.av||AV[t]});c2vSend()}}}}
{const x0=XH.c2;XH.c2=(pl,m)=>{if(m&&m.a==='vote'){c2vVote(pl.team,pl.uid,m.c);return}if(C2V.on&&m&&m.a==='pick')return;x0(pl,m)}}
/* en la tele: tocar una carta = voto de quien juega aquí (o de la pantalla si ese equipo no tiene celulares) */
document.addEventListener('click',e=>{const ya=e.target.closest('#c2el .cv-ya');if(ya){if(C2V.on&&!C2V.done)c2vClose();return}
  const c=e.target.closest('#c2el .cv-cd');if(!c||!C2V.on||C2V.done)return;const t=+c.closest('.cv-col').dataset.t,k=c.dataset.k,vs=C2V.vs[t],me=vs.find(x=>x.local);
  if(!me){toast('Este equipo vota en sus celulares');return}const L=(C2V.v[t][me.u]||[]).slice(),i=L.indexOf(k);if(i>=0)L.splice(i,1);else{L.push(k);if(L.length>2)L.shift()}
  c2vVote(t,me.u,L);c.classList.toggle('mine',L.includes(k));col2mine(t,L)});
function col2mine(t,L){const col=$('#c2el .cv-c'+t);if(col)col.querySelectorAll('.cv-cd').forEach(c=>c.classList.toggle('mine',L.includes(c.dataset.k)))}
/* mientras se vota, la barra de la tele no deja escoger como antes */
{const p0=c2Pick;c2Pick=function(){if(C2V.on)return;return p0.apply(this,arguments)}}
/* antes de la presentación (partida nueva y «Jugar otra vez») */
{const p0=presRun;presRun=function(cb){if(c2vNeed()){const o=$('#shw');if(o&&!o.hidden&&SHW.pres)return;c2vStart(()=>p0(cb));return}return p0(cb)}}
window.__j.c2v={C2V,start:cb=>c2vStart(cb||(()=>{})),vote:c2vVote,close:c2vClose,decide:c2vDecide,need:c2vNeed};
