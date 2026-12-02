/* ===================== RULETA COMPARTIDA: se ve y se avienta desde los celulares ===================== */
/* el giro se calcula paso a paso igual en la pantalla y en cada celular: todos ven caer el mismo número */
const WH_H=1/240;let WSN=0;
function wTraj(th0,om0,fr){const P=[th0];let th=th0,om=om0,peg=Math.floor(th0/45);
  for(let k=0;k<240*40;k++){const a=Math.abs(om),na=Math.max(0,a-(60+.5*a)*fr*WH_H);om=Math.sign(om)*na;th+=om*WH_H;const pg=Math.floor(th/45);if(pg!==peg){peg=pg;om*=.994}P.push(th);if(na<5)break}
  return P}
function wTrajAt(t){const P=WH.P;if(!P)return{th:WH.th,om:0,done:true};const e=Math.max(0,(t-WH.t0)/1000)/WH_H,i=Math.floor(e);
  if(i>=P.length-1)return{th:P[P.length-1],om:0,done:true};const f=e-i;return{th:P[i]+(P[i+1]-P[i])*f,om:(P[i+1]-P[i])/WH_H,done:false}}
/* avisar a los celulares que empezó (o se detuvo) el giro */
function wSpinB(om){const m={t:'wspin',id:++WSN,th0:WH.th,om,fr:WH.fr||1,lv:WH.auto||!om?1:WH.lv==null?1:WH.lv};NH.P.forEach(p=>{if(!p.local)nhTo(p,m,1)})}
/* a quién le toca girar: se turnan los jugadores, un equipo y luego el otro */
function pickSpinner(){const L=nhPlayers().filter(p=>p.team>=0);if(!L.length)return null;const a=L.filter(p=>p.team===0),b=L.filter(p=>p.team===1),o=[];
  for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])o.push(a[i]);if(b[i])o.push(b[i])}return o[G.ri%o.length]}
function wheelWho(){if(!R)return;const p=pickSpinner();R.spinner=p?p.uid:'';R.spinName=p?p.name:'';R.spinRemote=false;
  $('#wtit').textContent=p?(p.local?`¡Te toca girar, ${p.name}!`:`¡Le toca girar a ${p.name}!`):'¡Avienta la ruleta!';
  $('#wsub').textContent=p&&!p.local?'Desde su celular… o aviéntenla aquí':'';
  if(p)nhInfo(p.local?`Ronda ${G.ri+1}: gira ${p.name} en la pantalla`:`Ronda ${G.ri+1}: le toca girar a ${p.name}`,scoreLine());
  if(p&&!p.local)note(`${p.name} avienta la ruleta desde su celular. Si tarda, aviéntenla aquí con el dedo.`)}
/* un celular aventó la ruleta */
function onWThrow(pl,m){if(!R||R.phase!=='wheel'||$('#wov').hidden||WH.res||WH.drag||(WH.spin&&Math.abs(WH.om)>220)||pl.uid!==R.spinner)return;
  let om=+m.om;if(!(Math.abs(om)>=260&&Math.abs(om)<30000))return;const lv=wLvDecide(Math.abs(om));WH.lv=lv;WH.raw=Math.abs(om);om=Math.sign(om)*wLvOm(lv,Math.abs(om));
  R.spinRemote=true;unsway();$('#warc').hidden=true;$('#wsub').textContent=`¡${pl.name} la aventó!`;wThrow(om)}
NH.on.wthrow=onWThrow;
/* al caer: si giró un celular, se sigue solo */
function wStopped(m){try{if(R&&R.brkBy&&m===4){const p=NH.P.get(R.brkBy);if(p)pe(p,'brk4')}if(R)R.brkBy=null}catch(e){}if(R&&R.spinRemote)T(2800,()=>{if(R&&R.phase==='wheel'&&!$('#wov').hidden&&WH.res)wClose()})}

/* ===== «rompe ruletas»: que salga como 1 de cada 30–40 partidas =====
   Romperla de verdad (4000 °/s o más) casi nadie lo logra, así que además un súper giro a veces la rompe. La
   probabilidad se ajusta sola con cuántos súper giros salen por partida en esta pantalla, para que en promedio sea una
   vez cada ~35 partidas: nunca dos veces muy seguidas (gap) y si ya pasaron muchas sin romperse (pity), el siguiente
   súper giro la rompe. g: partidas desde la última vez · G: partidas en total · S: súper giros en total */
const BRK={T:38,gap:10,pity:50};
const brkGet=()=>{const o=LSx.get('j-brk',null);return o&&typeof o==='object'?{g:+o.g||0,G:+o.G||0,S:+o.S||0}:{g:0,G:0,S:0}};
function wLvDecide(raw){let lv=wLevel(raw);if(lv<3)return lv;const b=brkGet();
  if(lv===3){b.S++;const m=b.G>=5?Math.max(.2,b.S/b.G):1,p=b.g<BRK.gap?0:b.g>=BRK.pity?1:1/(BRK.T*m);if(Math.random()<p)lv=4}
  if(lv===4)b.g=0;LSx.set('j-brk',b);return lv}
/* al terminar cada partida se cuenta una más (una sola vez por partida) */
{const f0=finStart;finStart=function(){try{if(G.st&&!G.st.brkC){G.st.brkC=1;const b=brkGet();b.g++;b.G++;LSx.set('j-brk',b)}}catch(e){}return f0.apply(this,arguments)}}
window.__j.brk={decide:r=>wLvDecide(r),get:brkGet,set:o=>LSx.set('j-brk',o)};
/* fuerza del aventón: débil · normal · ¡qué fuerza! · ¡súper giro! · ¡rompiste la ruleta! */
function wSpinFx(om){const auto=WH.auto;WH.auto=false;if(auto)return;const lv=WH.lv==null?1:WH.lv,k=WLV[lv];
  /* medalla "Brazo de hierro": el aventón más fuerte de la partida */
  try{const p=R&&R.spinner?NH.P.get(R.spinner):null;if(p){const s=stP(p.uid,p.name,p.team),v=lv*10000+Math.min(9999,Math.round(WH.raw||0));if(s&&(s.arm||0)<v){s.arm=v;saveG()}if(R.spinRemote||p.local)pe(p,'spin');if(lv>=3)pe(p,'sup');if(lv===4){pe(p,'brk');R.brkBy=p.uid}}}catch(e){}
  if(lv===1)return;
  const el=$('#wfx'),st=$('#wst');el.textContent=k.n;el.className='j-wfx on '+k.k;st.classList.remove('fire','fast');void st.offsetWidth;if(lv>=2)st.classList.add(lv>=3?'fire':'fast');
  if(!RM()){if(lv===0)el.animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-3deg)',offset:.3},{opacity:1,transform:'translate(-50%,-46%) scale(.96) rotate(4deg)',offset:.7},{opacity:0,transform:'translate(-50%,-20%) scale(.9) rotate(8deg)'}],{duration:2000,easing:'ease-in-out',fill:'forwards'});
    else el.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.2) rotate(-25deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.25) rotate(6deg)',offset:.55},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-4deg)',offset:.8},{opacity:0,transform:'translate(-50%,-70%) scale(1.1) rotate(-4deg)'}],{duration:lv===4?3000:2100,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
    if(lv>=2&&lv<4)shakeEl(st,lv===3?18:9)}
  if(lv===0){sfr('grow',.45,.62);return}
  sfr('grow',.6,lv===2?1.05:1.25);if(lv===2){sparks(st,22,true);later(2600,()=>st.classList.remove('fire','fast'));return}
  later(120,()=>sfr('top1',.55));stage('top',{el:st});later(2200,stIdle);
  if(lv===3)sparks(st,46,true);
  else wBreakFx(st,$('#wsw'),{shake:n=>shakeEl(st,n),snd:()=>{if(!S.mute&&ac())crashSnd(AC,SFX)},sparks:()=>sparks(st,80,true)});
  later(lv===4?3200:2600,()=>st.classList.remove('fire','fast'))}
window.__j.fx=wSpinFx;window.__j.wlv=lv=>{WH.lv=lv;WH.auto=false;wSpinFx(0)};
