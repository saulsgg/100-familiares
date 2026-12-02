/* ===================== ANIMACIONES LARGAS (presentación de equipos y final): SALTARLAS =====================
   Se saltan solo si lo pide el anfitrión (botón «⏭️ Saltar» de esta pantalla, el control de la tele o su celular de
   anfitrión: orden «skip» en j_adm) o si TODOS los jugadores conectados votan que sí desde su celular (no por mayoría).
   Uso: longStart('fin',alSaltar) al empezar; longEnd() cuando termina sola. Los celulares ven el botón con «2 de 4». */
const LSKIP={on:false,k:'',skip:null,v:new Set()};
const longPlayers=()=>[...NH.P.values()].filter(p=>!p.local);
function longBtn(){let b=$('#lgskip');if(!b){b=document.createElement('button');b.type='button';b.id='lgskip';b.className='j-lgskip';b.hidden=true;b.innerHTML='⏭️ Saltar<small id="lgskipn"></small>';document.body.appendChild(b);b.addEventListener('click',()=>longSkip())}return b}
function longSend(){const n=longPlayers().length,m=LSKIP.on?{t:'long',on:1,k:LSKIP.k,v:LSKIP.v.size,n}:{t:'long',on:0};NH.P.forEach(p=>{if(!p.local)nhTo(p,m,1)});
  const b=longBtn();b.hidden=!LSKIP.on;$('#lgskipn').textContent=LSKIP.on&&LSKIP.v.size?` · ${LSKIP.v.size} de ${n} quieren saltar`:''}
function longStart(k,onSkip){LSKIP.on=true;LSKIP.k=k;LSKIP.skip=onSkip||null;LSKIP.v=new Set();longSend();try{const a=document.activeElement;if(!a||a===document.body)longBtn().focus({preventScroll:true})}catch(e){}}
function longEnd(){if(!LSKIP.on)return;LSKIP.on=false;LSKIP.skip=null;LSKIP.v=new Set();longSend()}
function longSkip(){if(!LSKIP.on)return;const f=LSKIP.skip;longEnd();try{if(f)f()}catch(e){}}
function longCheck(){if(!LSKIP.on)return;const all=longPlayers();if(all.length&&all.every(p=>LSKIP.v.has(p.uid)))longSkip();else longSend()}
NH.on.skipv=pl=>{if(!LSKIP.on||!pl)return;LSKIP.v.add(pl.uid);longCheck()};
{const p0=NH.on.players;NH.on.players=function(){const r=p0.apply(this,arguments);try{longCheck()}catch(e){}return r}}
window.__j.long={start:(k,f)=>longStart(k,f),end:()=>longEnd(),skip:()=>longSkip(),get on(){return LSKIP.on},get votes(){return LSKIP.v.size}};
