/* ===================== LA RONDA SE GUARDA Y EL JUEGO SE ACTUALIZA SOLO ===================== */
/* --- la ronda en curso se guarda: si esta pantalla se recarga, sigue donde iba --- */
let RSK='';
function rSnap(){if(!R||!R.q)return null;const qi=DB.r.indexOf(R.q);if(qi<0)return null;
  return{ri:G.ri,qi,n:R.n,m:R.m||0,rev:R.rev.slice(0,R.n).map(Boolean),bank:R.bank||0,ctl:R.ctl,x:R.x||0,xs:R.xs||0,phase:R.phase,ai:R.ai||0,order:R.order||[],hints:R.hints||null,thief:R.thief||null,sd:R.sd?1:0,sdA:R.sdA==null?null:R.sdA,at:Date.now()}}
function rSave(force){const s=rSnap(),k=s?JSON.stringify(Object.assign({},s,{at:0})):'';if(!force&&k===RSK)return;RSK=k;LSx.set('j-round',s)}
setInterval(rSave,500);
function rLoad(){const s=LSx.get('j-round',null);if(!s||s.ri!==G.ri||G.ended||!DB.r[s.qi]||s.phase==='end'||Date.now()-s.at>8*3600e3)return null;return s}
{const r0=resetG;resetG=function(){r0();G.sd=0;G.flashDone=0;LSx.set('j-round',null);RSK=''}}
/* espera a que se reconecten los celulares del equipo (máx. 8 s) antes de abrirles el recuadro */
function waitTeam(t,go,k){k=k||0;if(teamPhones(t).length||k>=16){go();return}T(500,()=>waitTeam(t,go,k+1))}
function restoreRound(s){closeAll();const q=DB.r[s.qi];
  R={q,n:s.n,m:s.m,bank:s.bank,ctl:s.ctl,x:s.x,xs:s.xs,rev:Array(s.n).fill(false),phase:s.phase,ai:s.ai,order:s.order,hints:s.hints,thief:s.thief};
  if(!G.used.includes(s.qi))G.used.push(s.qi);
  rnLabel();setTurn(-1);qReset();ckReset();drawBoard();drawX();bankShow();scoreShow();MUS.sync();
  const mu=$('#mult');mu.hidden=!(R.m>1);$('#multv').textContent='×'+R.m;mu.classList.toggle('x4',R.m===4);
  /* se había quedado antes de que empezaran a contestar: se vuelve a hacer ese paso con la misma pregunta */
  if(s.phase==='wheel'&&CFG.wheel&&!R.m){ctl('wheel');wOpen();wheelWho();return}
  if(s.phase==='cara'){R.bank=0;bankShow()}
  if(['wheel','q','buzz','cara'].includes(s.phase)){R.m=R.m||1;bankShow();R.phase='q';ctl('q');T(700,qReveal);return}
  qShowNow();$('#qp').classList.add('lit');
  s.rev.forEach((v,i)=>{if(!v)return;R.rev[i]=true;const t=tile(i),a=q.a[i];t.classList.add('on');$('.l2-flw',t).innerHTML=cellsHTML(a[0]);flwFit($('.l2-flw',t),a[0]);$('.ap',t).innerHTML=cellsHTML(String(a[1]))});
  if(s.hints)Object.entries(s.hints).forEach(([i,L])=>{if(!R.rev[+i])hintOn(+i,L)});
  if(s.phase==='play'||s.phase==='steal'){const st=s.phase==='steal';setTurn(st?1-s.ctl:s.ctl,st);document.body.classList.toggle('steal',st);ctl(s.phase);
    note('La ronda siguió donde iba.');waitTeam(st?1-s.ctl:s.ctl,()=>T(600,turnStart))}
  else{setTurn(-1);R.phase='done';ctl('done')}
  viewTick();toast('La ronda siguió donde iba.')}

/* --- se actualiza solo: revisa si hay versión nueva y recarga en un momento tranquilo --- */
const UPD={new:false,T:0};
const updOn=()=>!/^(localhost|127\.|\[::1\])/.test(location.hostname)||LSx.get('upd-test',false);
/* seguro: si ya se recargó por esa versión y sigue igual (la página quedó vieja), no lo vuelve a intentar en 15 min (así nunca se recarga sin parar) */
const updTried=v=>{try{const t=JSON.parse(sessionStorage.getItem('j-upd-try')||'null');return!!t&&t.v===v&&Date.now()-t.at<9e5}catch(e){return false}};
async function updCheck(){if(UPD.new||!updOn())return;try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.text()).trim();if(v&&v!==APPV&&!updTried(v)){UPD.new=v;updTry()}}catch(e){}}
/* tranquilo = en la sala, sin ronda, o entre rondas (sin botones, sin nadie escribiendo y sin la ceremonia) */
function updSafe(){if(!$('#lobby').hidden)return true;if(!R)return true;return R.phase==='done'&&!BZ.card&&!ASK&&$('#fin').hidden&&!R.chat&&!(typeof FL!=='undefined'&&FL)}
function updTry(){if(!UPD.new)return;clearTimeout(UPD.T);if(!updSafe()){UPD.T=setTimeout(updTry,4000);return}
  saveG();rSave(true);try{sessionStorage.setItem('j-auto',$('#lobby').hidden?'1':'0');sessionStorage.setItem('j-upd-try',JSON.stringify({v:UPD.new,at:Date.now()}))}catch(e){}toast('Actualizando a la versión nueva…');setTimeout(()=>location.reload(),900)}
setInterval(updCheck,90000);addEventListener('visibilitychange',()=>{if(!document.hidden)updCheck()});setTimeout(updCheck,20000);
/* después de actualizarse: si estaba jugando, sigue solo (sin pasar por la sala) */
{let a=null;try{a=sessionStorage.getItem('j-auto');sessionStorage.removeItem('j-auto')}catch(e){}
  if(a==='1')setTimeout(()=>{const s=rLoad();if(s&&!R){$('#lobby').hidden=true;ac();loadSounds();restoreRound(s)}},1200)}
window.__j.upd={rSnap,rLoad,restoreRound,updCheck,UPD,safe:()=>updSafe()};

/* el desempate también se recupera si se recarga la pantalla */
{const rr=restoreRound;restoreRound=function(s){const r=rr.apply(this,arguments);try{if(R&&(s.sd||G.sd)){R.sd=true;R.sdA=s.sdA==null?null:s.sdA;$('#rn').textContent='Desempate'}}catch(e){}return r}}
