/* ===================== EN GRUPO, EN EL CELULAR (plan grande, dic 2026; demo SIN publicar) =====================
   Apuestas antes de la partida: mientras la tele está en la sala (antes de la 1.ª ronda) puedes apostar hasta el 20 % de
   tus fichas a que gana un equipo (paga el doble) o a quién sale MVP (paga el triple). Si juegas, solo puedes apostar por
   tu equipo y por alguien de tu equipo (así nadie gana dejándose perder); si solo ves, a lo que quieras. Al empezar la
   partida ya no se puede cambiar. Se cobra con el «fin» que manda la tele (a los de «Solo ver», «betfin»); con empate se devuelve. Si en 6 h no llega el
   final, se devuelve. Usa window.__bt (app.js). */
(()=>{const B=window.__bt;if(!B)return;const PF=B.PF;
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HX=window.__btXh=window.__btXh||{};
let BS=null;
const maxBet=()=>Math.floor((PF.coin||0)*.2);
function pay(n){PF.coin=Math.max(0,(PF.coin||0)-n);B.pfSave();try{B.coinDraw()}catch(e){}}
function give(n){if(n>0)B.coinAdd(n)}
/* si la partida nunca terminó, se devuelve */
if(PF.bet&&Date.now()-(+PF.bet.ts||0)>6*36e5){give(PF.bet.a);PF.bet=null;B.pfSave()}
function opts(){if(!BS)return[];const t=B.P.team,mine=t===0||t===1,O=[];
  [0,1].forEach(k=>{if(!mine||k===t)O.push({k:'tm',v:k,n:`Gana ${BS.tn[k]||(k?'Dorados':'Turquesas')}`,x:2})});
  (BS.pl||[]).forEach(p=>{if(!mine||p.t===t)O.push({k:'mv',v:p.u,n:`⭐ MVP: ${p.n}${p.u===B.P.uid?' (tú)':''}`,x:3})});return O}
function draw(){let c=$('#betc');const v=$('#v-play');if(!v)return;
  if(!c){c=document.createElement('section');c.id='betc';c.className='betc';const pb=$('#v-play .pbar');pb?pb.after(c):v.prepend(c)}
  const b=PF.bet,on=BS&&BS.on;
  if(!on&&!b){c.hidden=true;return}c.hidden=false;
  if(b){const lk=!on;c.innerHTML=`<b>🎲 Tu apuesta</b><p>${esc(b.n)} · <strong>${b.a} <i class=coin></i></strong> → si le atinas te llevas ${b.a*b.x} <i class=coin></i></p>${lk?'<small>🔒 Ya empezó la partida: se cobra al final.</small>':'<button type="button" class="ghost sm" data-bet="x">Quitar mi apuesta</button>'}`;return}
  const mx=maxBet();if(mx<10){c.innerHTML='<b>🎲 Apuestas</b><small>Junta por lo menos 50 <i class=coin></i> para poder apostar (hasta el 20 % de tus monedas).</small>';return}
  const am=[Math.max(10,Math.floor(mx/4)),Math.max(10,Math.floor(mx/2)),mx].filter((x,i,a)=>a.indexOf(x)===i);const sel=+c.dataset.am||am[0];
  c.innerHTML=`<b>🎲 ¿Apuestas antes de empezar?</b><small>Hasta el 20 % de tus monedas. Equipo paga ×2 · MVP paga ×3.</small><div class="bet-am">${am.map(x=>`<button type="button" class="ghost sm${x===sel?' on':''}" data-am="${x}">${x} <i class=coin></i></button>`).join('')}</div><div class="bet-o">${opts().map((o,i)=>`<button type="button" class="bet-op" data-bet="${i}">${esc(o.n)}<em>×${o.x}</em></button>`).join('')}</div>`;c.dataset.am=String(sel)}
HX.bet=m=>{if(!m||typeof m!=='object')return;BS={on:!!m.on,tn:Array.isArray(m.tn)?m.tn.map(x=>String(x).slice(0,20)):['',''],pl:Array.isArray(m.pl)?m.pl.slice(0,16):[]};draw()};
document.addEventListener('click',ev=>{const a=ev.target.closest('#betc [data-am]');if(a){$('#betc').dataset.am=a.dataset.am;draw();return}
  const b=ev.target.closest('#betc [data-bet]');if(!b)return;const k=b.dataset.bet;
  if(k==='x'){if(PF.bet&&BS&&BS.on){give(PF.bet.a);PF.bet=null;B.pfSave();draw();B.toast('Quitaste tu apuesta: te regresé tus monedas.')}return}
  if(!BS||!BS.on||PF.bet)return;const o=opts()[+k];if(!o)return;const am=Math.min(+$('#betc').dataset.am||10,maxBet());if(am<10)return;
  pay(am);PF.bet={k:o.k,v:o.v,n:o.n,a:am,x:o.x,ts:Date.now()};B.pfSave();draw();B.toast(`🎲 Apostaste ${am} <i class=coin></i>: ${o.n}`)});
/* se cobra al final */
function settle(m){const b=PF.bet;if(b&&m){let r=0,t='';
    if(b.k==='tm'){if(m.w===-1){r=b.a;t=`🤝 Empate: te regresé tus ${b.a} <i class=coin></i> de la apuesta.`}else if(m.w===b.v){r=b.a*b.x;t=`🎲 ¡Le atinaste! Ganaste ${r} <i class=coin></i> con tu apuesta.`}else t='🎲 Esta vez no se te hizo la apuesta.'}
    else{const mv=(m.pod||[]).find(x=>x&&x.r==='MVP');if(mv&&mv.uid===b.v){r=b.a*b.x;t=`⭐ ¡Le atinaste al MVP! Ganaste ${r} <i class=coin></i>.`}else t='🎲 El MVP fue otro: esta vez no se te hizo.'}
    PF.bet=null;if(r){give(r);PF.c.betw=(PF.c.betw||0)+1}B.pfSave();setTimeout(()=>B.toast(t),2500);BS=null;draw()}}
{const f0=HX.fin;HX.fin=m=>{try{settle(m)}catch(e){}if(f0)f0(m)}}
/* los de «Solo ver» no reciben «fin» (es de los que juegan): la tele les manda «betfin» con quién ganó y el podio */
HX.betfin=m=>{try{if(m&&typeof m==='object')settle(m)}catch(e){}};
/* torneo: lo que llega al final (lugar, fichas y el título si fue el 1.º) */
HX.tor=m=>{if(!m||typeof m!=='object')return;const L=Array.isArray(PF.tor)?PF.tor:(PF.tor=[]);const id=String(m.id||'');if(id&&L.some(x=>x.id===id))return;
  const p=m.p|0,c=Math.max(0,Math.min(500,m.c|0));L.unshift({id,p,n:m.n|0,g:m.g|0,d:+m.d||Date.now()});L.length=Math.min(L.length,20);if(c)give(c);B.pfSave();
  if(p===1){B.UNQ.push({id:'tor',r:5,ic:'🏆',lab:'¡Campeón del torneo!',n:'Campeón del torneo',d:'Ganaste el torneo de '+(m.g|0)+' partidas.',x:`+${c} <i class=coin></i> y el título «Campeón del torneo»`});B.unlNext()}
  else B.toast(`🏆 Quedaste en ${p}.º lugar del torneo · +${c} <i class=coin></i>`)};
window.__grupo={draw,opts,get BS(){return BS}};
})();
