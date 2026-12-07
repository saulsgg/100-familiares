/* ===================== MODO ANFITRIÓN =====================
   El celular del anfitrión (el que sabe el PIN) controla esta pantalla: todo lo que hay en sus botones y más.
   El PIN lo revisa el servidor propio; el celular trae una llave firmada por el servidor y aquí se le pregunta si vale. */
const ADMOK=new Set();
/* true: vale · false: no vale · null: no se pudo preguntar (sin servidor): no se le quita nada al celular */
async function admKeyOk(t){if(!admKeyFmt(t))return false;if(ADMOK.has(t))return true;const r=await admPost('anfitrion-ok',{t});if(r.e)return null;if(r.ok){ADMOK.add(t);return true}return false}
async function sha256(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const ADM={last:'',hide:LSx.get('adm-hide',true)};let SND_TAPPED=false;
const admPs=()=>[...NH.P.values()].filter(p=>p.adm&&!p.local);
const admOn=()=>admPs().length>0;
NH.on.adm=async(pl,m)=>{
  if(m.t==='adm-hi'){const v=await admKeyOk(m.k);if(v===null){toast('No se pudo revisar la llave del anfitrión (sin servidor). Se intenta otra vez cuando se reconecte.');return}if(!v){nhTo(pl,{t:'adm-no'},1);return}
    const was=pl.adm;pl.adm=true;if(Array.isArray(m.black))blkMerge(m.black);nhTo(pl,{t:'adm-ok'},1);ADM.last='';admTick();if(!was){toast(`📱 ${pl.name} controla la pantalla`);admBody()}try{arbTo(pl)}catch(e){}return}
  if(!pl.adm)return;admCmd(m,pl)};
/* lo que ve el anfitrión en su panel */
function admState(){const lob=!$('#lobby').hidden,fin=!$('#fin').hidden;
  return{t:'adm-st',lob,saved:lob&&!$('#saved').hidden,cont:lob&&!$('#cont').hidden,fresh:lob&&!$('#saved').hidden,start:lob&&!$('#lobok').hidden?$('#lobok').textContent:'',
    ctl:lob||fin?[]:$$('#ctl button').map(b=>({a:b.dataset.a,l:b.textContent.trim(),c:b.classList.contains('l3-x')?'x':b.classList.contains('l2-gd')?'gd':b.classList.contains('l2-gh')?'gh':''})),
    fin,wauto:!!(R&&R.phase==='wheel'&&!WH.spin&&!$('#wauto').hidden&&!$('#wauto').disabled),
    ph:R?R.phase:null,n:R?R.n:0,rev:R?Array.from({length:R.n},(_,i)=>!!R.rev[i]):[],x:R?R.x:0,sc:G.sc.slice(),names:NAMES.slice(),rn:R?G.ri+1:0,
    nc:noOk()?(R.lastHit.txt||''):'',ux:undoOk(),q:R&&R.q&&R.phase!=='wheel'?R.q.q:'',
    cfg:{secs:CFG.secs,rounds:CFG.rounds,wheel:!!CFG.wheel,ans:CFG.ans,prize:CFG.prize||'',modo:CEL?'celulares':'pantalla'},hide:ADM.hide,lite:LITE.mode,liteOn:LITE.on,
    ps:[...NH.P.values()].filter(p=>p.team>=0&&!p.local).map(p=>({u:p.uid,n:p.name,t:p.team})),black:blkList(),ncl:(LSx.get('j-nocount',[])||[]).slice(-15).reverse().map(x=>({q:x.q,t:x.txt}))}}
function admTick(){const ps=admPs();if(!ps.length)return;const s=admState(),k=JSON.stringify(s);if(k===ADM.last)return;ADM.last=k;ps.forEach(p=>nhTo(p,s,1))}
setInterval(admTick,300);
/* con el anfitrión conectado, esta pantalla esconde sus botones (se ve limpia, como programa) */
function admBody(){document.body.classList.toggle('admon',admOn()&&ADM.hide);$('#admb').hidden=!admOn();if(admOn())$('#admb b').textContent=admPs().map(p=>p.name).join(', ')}
setInterval(admBody,1500);
/* órdenes del panel */
function admCmd(m,pl){const c=m.c;
  const click=sel=>{const b=$(sel);if(b&&!b.disabled&&!b.hidden&&b.offsetParent!==null){b.click();return true}if(b&&!b.disabled){b.click();return true}return false};
  if(c==='ctl'){const b=$(`#ctl button[data-a="${String(m.a).replace(/[^a-z]/g,'')}"]`);if(b)b.click()}
  else if(c==='tile'){const t=tile(+m.i);if(t&&R&&!R.rev[+m.i])t.click()}
  else if(c==='start')click('#lobok');else if(c==='cont')click('#cont');
  else if(c==='fresh'){$('#fresh').click();$('#fresh').click()}
  else if(c==='sala'){if(R)ctlAction('sala');else $('#lobby').hidden=false}
  else if(c==='wauto')click('#wauto');else if(c==='finagain')click('#finagain');else if(c==='fincl')click('#fincl');
  else if(c==='nocontaba')noContaba();else if(c==='undox')undoX();else if(c==='cover')coverTile(+m.i);
  else if(c==='pts')addPts(+m.tm,+m.d);else if(c==='skipq')qSkip(false);else if(c==='blackq')qSkip(true);else if(c==='redo')qRedo();
  else if(c==='blkdel')blkDel(m.q);
  else if(c==='ncclr')LSx.set('j-nocount',[]);
  else if(c==='star')moStar();
  else if(c==='skip'){if(typeof longSkip==='function')longSkip()}
  else if(c==='lite'){if(['auto','on','off'].includes(m.v)){liteMode(m.v);liteDraw()}}
  else if(c==='hide'){ADM.hide=!!m.v;LSx.set('adm-hide',ADM.hide);admBody()}
  else if(c==='cfg'){const b=$(`.j-cfg[data-k="${String(m.k).replace(/[^a-z]/g,'')}"] button[data-v="${String(m.v).replace(/[^a-z0-9]/g,'')}"]`);if(b)b.click()}
  else if(c==='prize'){const i=$('#prize');if(i){i.value=String(m.v||'').slice(0,40);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}}
  else if(c==='move'){const p=NH.P.get(m.u);if(p)setTeam(m.u,1-p.team)}
  else if(c==='kick'){if(NH.P.get(m.u))kick(m.u)}
  else if(c==='ren')renP(m.u,m.v);
  else if(c==='tname'){const i=$(`.j-tname[data-t="${+m.tm}"]`);if(i){i.value=String(m.v||'').slice(0,14);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}}
  ADM.last='';later(60,admTick);later(500,admTick)}
const ctlAction=a=>{const b=$(`#ctl button[data-a="${a}"]`);if(b){b.click();return}if(a==='sala')$('#lobby').hidden=false};

/* ===== correcciones ===== */
const noOk=()=>!!(R&&R.phase==='play'&&R.lastHit&&R.rev[R.lastHit.i]&&Date.now()-R.lastHit.at<25000);
const undoOk=()=>!!(R&&((R.phase==='play'&&R.x>0)||(R.phase==='steal'&&R.x>=3)));
/* tapa otra vez una ficha (y quita sus puntos del banco) */
function coverTile(i){if(!R||!R.rev[i]||R.phase==='done'||R.phase==='end')return false;const a=R.q.a[i];R.rev[i]=false;R.bank=Math.max(0,(R.bank||0)-a[1]);bankShow();
  const t=tile(i);if(t){t.classList.remove('on');$('.l2-flw',t).innerHTML='';$('.ap',t).innerHTML='';if(!RM())t.animate([{transform:'rotateX(0)'},{transform:'rotateX(90deg)'},{transform:'rotateX(0)'}],{duration:500})}
  if(R.lastHit&&R.lastHit.i===i)R.lastHit=null;sfr('peg',.6);note(`Se tapó otra vez la ${i+1}.`);viewTick();return true}
/* la última que dio por buena no contaba: se tapa y cuenta como error */
function noContaba(){if(!noOk())return false;const i=R.lastHit.i;try{const L=LSx.get('j-nocount',[]);L.push({q:R.q.q,txt:R.lastHit.txt,d:Date.now()});LSx.set('j-nocount',L.slice(-100))}catch(e){}F.tok++;if(ASK)closeAsk();clearGrace();hideSay();coverTile(i);R.lastHit=null;
  note('No contaba: cuenta como error.');toast('↩ No contaba: cuenta como error');strike();return true}
/* quita la última ✕ (si fue la tercera, se deshace el robo) */
function undoX(){if(!undoOk())return false;
  if(R.phase==='steal'){F.tok++;if(ASK)closeAsk();clearGrace();hideSay();if(R.chat)chatEnd(false);R.phase='play';R.thief=null;R.x=2;document.body.classList.remove('steal');setTurn(R.ctl);ctl('play');ckReset();drawX();note('Se quitó la tercera ✕: sigue el mismo equipo.');
    if(R.hud){const H=R.hud;R.hudGo=null;H.end=0;H.tot=0;teamTo(H.t,{t:'chatclk',id:H.id,end:0,sec:0});hudSys('Se quitó la ✕: sigan platicando, todavía no les toca.');R.warn=true;warnFx(H.t,true,true)}else T(900,warnSteal);T(700,turnStart)}
  else{R.x--;drawX();if(R.x<2){clearWarn();if(R.hud)hudEnd('Se quitó una ✕: ya no les toca robar por ahora')}note('Se quitó una ✕.')}
  R.xs=Math.max(0,(R.xs||0)-1);sfr('peg',.6);viewTick();return true}
function addPts(t,d){if((t!==0&&t!==1)||!d)return;G.sc[t]=Math.max(0,G.sc[t]+Math.max(-500,Math.min(500,d)));scoreShow();bump($('#tm'+t),1.06);saveG();nhState&&nhState();viewTick()}
/* otra pregunta: la misma ronda con otra pregunta (y, si se pide, esta ya no vuelve a salir) */
function qSkip(black){if(!R||!R.q)return;if(black)blkAdd(R.q.q);toast(black?'👎 Pregunta quitada: ya no vuelve a salir':'Cambio de pregunta');F.tok++;startRound(true)}
/* repetir la ronda con la misma pregunta, desde el principio */
function qRedo(){if(!R||!R.q)return;const q=R.q;toast('Se repite la ronda');F.tok++;startRound(true,q)}
/* lista negra (por texto de la pregunta, así sobrevive aunque cambie el banco) */
const blkList=()=>LSx.get('j-black',[]);
function blkAdd(q){const L=blkList();if(!L.includes(q)){L.push(q);LSx.set('j-black',L)}}
function blkDel(q){LSx.set('j-black',blkList().filter(x=>x!==q))}
function blkMerge(a){const L=blkList();a.forEach(q=>{if(typeof q==='string'&&q.length<200&&!L.includes(q))L.push(q)});LSx.set('j-black',L)}

/* ===== en esta misma pantalla: "↩ No contaba" y el menú de correcciones ===== */
setInterval(()=>{const b=$('#nocb');if(b)b.hidden=!noOk()},400);
$('#nocb').addEventListener('click',noContaba);
$('#fixb').addEventListener('click',()=>{fixDraw();$('#fixs').hidden=false});
$('#fixs').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(e.target.id==='fixs'||e.target.closest('#fixx')){$('#fixs').hidden=true;return}if(!b)return;const f=b.dataset.f;
  if(f==='undox')undoX();else if(f==='skip')qSkip(false);else if(f==='black')qSkip(true);else if(f==='redo')qRedo();
  else if(f==='pts')addPts(+b.dataset.t,+b.dataset.d);else if(f==='cover'){FIXC=true;toast('Toca la ficha que quieres tapar');$('#fixs').hidden=true;return}
  if(!['pts'].includes(f))$('#fixs').hidden=true;else fixDraw()});
let FIXC=false;
$('#board').addEventListener('click',e=>{if(!FIXC)return;const t=e.target.closest('.tile');if(!t)return;e.stopImmediatePropagation();e.preventDefault();FIXC=false;coverTile(+t.dataset.i)},true);
function fixDraw(){$('#fixux').disabled=!undoOk();const r=!!R&&R.phase!=='end';['#fixsk','#fixbl','#fixre'].forEach(s=>$(s).disabled=!r);$('#fixcv').disabled=!(R&&R.rev.some(Boolean)&&R.phase!=='done');
  $('#fixpts').innerHTML=[0,1].map(t=>`<div class="j-fixpt" style="--tc:${TCOL[t]}"><b>${esc(NAMES[t])} · ${G.sc[t]}</b><span>${[-10,-5,5,10].map(d=>`<button type="button" class="l2-b" data-f="pts" data-t="${t}" data-d="${d}">${d>0?'+':''}${d}</button>`).join('')}</span></div>`).join('')}

/* ===== tele: el sonido necesita un clic (o el OK del control remoto) una vez ===== */
{const g=$('#sndg');const chk=()=>{try{const c=AC||null;return c&&c.state==='running'}catch(e){return false}};
  setTimeout(()=>{if(!chk()&&!SND_TAPPED&&!matchMedia('(pointer:coarse)').matches){g.hidden=false;try{$('#sndgb').focus()}catch(e){}}},1500);
  $('#sndgb').addEventListener('click',()=>{ac();loadSounds();g.hidden=true;sfr('qok',.6)});
  addEventListener('pointerdown',()=>{if(!SND_TAPPED)try{ac()}catch(e){}SND_TAPPED=true;g.hidden=true},{capture:true})}
/* modo ligero a mano en esta pantalla */
function liteDraw(){$$('.j-lite [data-lite]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lite===LITE.mode)))}
$('#tab-aj').addEventListener('click',e=>{const b=e.target.closest('[data-lite]');if(!b)return;liteMode(b.dataset.lite);liteDraw()});liteDraw();addEventListener('litechange',liteDraw);
window.__j.adm={admState,noContaba,undoX,coverTile,addPts,qSkip,qRedo,blkList,admOn};
