/* ===================== RONDA RELÁMPAGO (al final, antes de ver quién ganó) =====================
   · cada equipo manda 2 jugadores ("Yo juego", 15 s; si no, se escogen solos); si el equipo tiene 1 celular, contesta las dos tandas
   · contestan en secreto y al mismo tiempo en su celular: 5 preguntas; la pantalla solo enseña cuántas llevan
   · en la segunda tanda, repetir la respuesta del compañero vale 0
   · se destapa una por una, alternando equipos; los puntos valen doble */
if(CFG.flash==null)CFG.flash=1;
const FL_PICK=15,FL_SEC=[25,30];
let FL=null;
const flPhones=t=>teamPhones(t).filter(p=>!p.local||CEL);
function flOk(){return CFG.flash!==0&&!G.flashDone&&[0,1].every(t=>flPhones(t).length>0)}
/* «Paso» (dic 2026): el celular avisa {t:'flp',i} y manda esa pregunta al final; escrito «paso» también cuenta */
const FLPASO=/^(yo\s*)?pa+s+o+[!.¡\s]*$|^pass[!.\s]*$/i,flIsPaso=t=>FLPASO.test(String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim());
const fl2=()=>[[[],[]],[[],[]]];
/* en la Ronda Relámpago se acepta más variedad que en la normal (mLoose en j_match.js) */
function flMatch(q,text){return flIsPaso(text)?-1:mLoose(q,text)}
/* preguntas (dic 2026): primero las cortas de la Ronda Relámpago (DB.f), luego las normales. Sin repetir: ni las que ya
   salieron con este grupo (en cualquiera de sus pantallas, grExcl), ni las que ya vio alguien de los que están, ni las que
   ya usó esta pantalla (j-flu). Si ya no alcanzan, se vale repetir. Al escogerlas se anotan igual que las normales. */
function flPickQs(){const bl=new Set(LSx.get('j-black',[])),gx=grExcl(),sn=new Set(),lu=new Set(LSx.get('j-flu',[]));
  NH.P.forEach(p=>{if(p.seen&&p.team>=0)p.seen.forEach(x=>sn.add(x))});
  const es=evEsp(),ok=q=>q&&q.a&&q.a.length>=5&&!bl.has(q.q)&&(CFG.gamer!==0||q.c!=='gamer')&&(!q.g||q.g===GR.cur)&&evQOk(q,es),fresh=q=>{const k=qid(q.q);return!gx.has(k)&&!lu.has(k)&&!sn.has(k)};
  const F=(DB.f||[]).filter(ok),RI=DB.r.map((q,i)=>i).filter(i=>ok(DB.r[i]));
  const tiers=[es?F.filter(q=>q.ev===es&&fresh(q)):[],es?RI.map(i=>DB.r[i]).filter(q=>q.ev===es&&fresh(q)):[],F.filter(fresh),RI.filter(i=>!G.used.includes(i)&&fresh(DB.r[i])).map(i=>DB.r[i]),F.filter(q=>!gx.has(qid(q.q))),RI.filter(i=>!G.used.includes(i)).map(i=>DB.r[i]),F,RI.map(i=>DB.r[i])];
  const out=[];for(const T of tiers){const pool=T.filter(q=>!out.includes(q));while(out.length<5&&pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);if(out.length>=5)break}
  const L=LSx.get('j-flu',[]).filter(x=>typeof x==='string');
  out.forEach(q=>{const k=qid(q.q),i=DB.r.indexOf(q);if(i>=0&&!G.used.includes(i))G.used.push(i);if(!L.includes(k))L.push(k);try{grSeen(k)}catch(e){}NH.P.forEach(p=>{try{pe(p,'q',null,{id:k})}catch(e){}})});
  LSx.set('j-flu',L.slice(-300));saveG();return out}
function flSend(p,m){if(p)nhTo(p,Object.assign({t:'fl',id:FL.id},m),1)}
function flNames(t){return FL.pl[t].map(u=>{const p=NH.P.get(u);return p?p.name:''})}
function flStart(){FL={id:Date.now(),ph:'pick',qs:flPickQs(),pl:[[],[]],ans:[[[],[]],[[],[]]],done:[[0,0],[0,0]],got:fl2(),pz:fl2(),pzt:[[0,0],[0,0]],pzn:[[0,0],[0,0]],mi:[[[],[]],[[],[]]],cells:[],sum:[0,0],end:performance.now()+FL_PICK*1000,tot:FL_PICK};
  if(FL.qs.length<5){FL=null;G.flashDone=1;saveG();showEnd();return}
  closeAsk();hideSay();ctl('fl');cinta('¡RONDA RELÁMPAGO!','2 por equipo · 5 preguntas en secreto · ¡puntos dobles!','c-gold');sfr('grow',.7);
  nhInfo('⚡ ¡Ronda Relámpago!','Toca “Yo juego” si quieres jugar por tu equipo');note('Ronda Relámpago: dos de cada equipo contestan en secreto en su celular. Los puntos valen doble.');
  [0,1].forEach(t=>flPhones(t).forEach(p=>flSend(p,{st:'pick',end:FL.end,sec:FL_PICK,max:Math.min(2,flPhones(t).length)})));
  FL.T=T(FL_PICK*1000,flPickDone)}
function flMe(pl){if(!FL||FL.ph!=='pick'||!(pl.team===0||pl.team===1))return;const t=pl.team,L=FL.pl[t],max=Math.min(2,flPhones(t).length);
  if(L.includes(pl.uid)||L.length>=max)return;L.push(pl.uid);sfr('peg',.6);
  flPhones(t).forEach(p=>flSend(p,{st:'pick',end:FL.end,sec:FL_PICK,max,who:flNames(t),me:L.includes(p.uid)}));
  if([0,1].every(k=>FL.pl[k].length>=Math.min(2,flPhones(k).length))){clearTimeout(FL.T);T(1200,flPickDone)}}
function flPickDone(){if(!FL||FL.ph!=='pick')return;
  [0,1].forEach(t=>{const ps=flPhones(t),L=FL.pl[t].filter(u=>ps.some(p=>p.uid===u)),rest=ps.filter(p=>!L.includes(p.uid));
    while(L.length<2&&rest.length)L.push(rest.splice(Math.floor(Math.random()*rest.length),1)[0].uid);if(L.length===1)L.push(L[0]);FL.pl[t]=L});
  flBatch(0)}
function flBatch(b){FL.ph='b'+(b+1);FL.bat=b;FL.tot=FL_SEC[b];FL.end=performance.now()+FL_SEC[b]*1000;const qs=FL.qs.map(q=>q.q);
  [0,1].forEach(t=>{const u=FL.pl[t][b],nm=flNames(t);flPhones(t).forEach(p=>{if(p.uid===u)flSend(p,{st:'ask',b,qs,end:FL.end,sec:FL_SEC[b],again:FL.pl[t][0]===FL.pl[t][1]&&b===1});
    else flSend(p,{st:'wait',txt:`${nm[b]} está contestando por ${losN(t)}…`,sub:b===0&&FL.pl[t][1]===p.uid?'Tú sigues después. ¡No veas su celular! 🙈':'¡No le soplen! 🤫'})})});
  sfr('grow',.6,b?1.15:1);if(b===1)cinta('¡SEGUNDA TANDA!','Si repiten la respuesta de su compañero, vale 0','c-pink');
  clearTimeout(FL.T);FL.T=T(FL_SEC[b]*1000+1600,()=>flBatchEnd(b))}
function flAns(pl,m){if(!FL||(FL.ph!=='b1'&&FL.ph!=='b2'))return;const t=pl.team,b=FL.bat;if(!(t===0||t===1)||FL.pl[t][b]!==pl.uid)return;
  if(m.t==='fla'){const i=m.i|0;if(i<0||i>4)return;const tx=String(m.txt||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,60);
    if(flIsPaso(tx)&&!FL.got[t][b][i]){flPass(t,b,i);return}
    FL.ans[t][b][i]=flIsPaso(tx)?'':tx;FL.got[t][b][i]=1;FL.done[t][b]=Math.max(FL.done[t][b],FL.got[t][b].filter(Boolean).length)}
  else if(m.t==='flp'){const i=m.i|0;if(i<0||i>4||FL.got[t][b][i])return;flPass(t,b,i)}
  else if(m.t==='fld'){FL.done[t][b]=5;if([0,1].every(k=>FL.done[k][b]>=5)){clearTimeout(FL.T);FL.T=T(900,()=>flBatchEnd(b))}}}
/* dijo «paso»: se anota (la tele lo enseña junto a su nombre) */
function flPass(t,b,i){FL.pz[t][b][i]=(FL.pz[t][b][i]||0)+1;FL.pzn[t][b]++;FL.pzt[t][b]=performance.now();try{sfr('tac',.5)}catch(e){}}
function flBatchEnd(b){if(!FL||FL.ph!=='b'+(b+1))return;[0,1].forEach(t=>{const u=FL.pl[t][b];flPhones(t).forEach(p=>flSend(p,{st:'wait',txt:b===0?'Ahora la segunda tanda…':'¡A ver qué dijeron! Miren la pantalla',sub:''}));FL.done[t][b]=5;void u});
  FL.end=0;if(b===0){T(2200,()=>flBatch(1));return}flScore();T(1500,flReveal)}
function flScore(){[0,1].forEach(t=>[0,1].forEach(b=>FL.qs.forEach((q,k)=>{const txt=FL.ans[t][b][k]||'',i=txt?flMatch(q,txt):-1;FL.mi[t][b][k]=i})))}
function flReveal(){FL.ph='rev';FL.end=0;[0,1].forEach(t=>flPhones(t).forEach(p=>flSend(p,{st:'rev'})));nhInfo('⚡ Ronda Relámpago','¡Miren la pantalla!');const order=[];[0,1].forEach(b=>FL.qs.forEach((q,k)=>[0,1].forEach(t=>order.push({b,k,t}))));let n=0;
  const step=()=>{if(!FL||FL.ph!=='rev')return;if(n>=order.length){T(1300,flDouble);return}const c=order[n++],q=FL.qs[c.k],i=FL.mi[c.t][c.b][c.k],dup=c.b===1&&i>=0&&FL.mi[c.t][0][c.k]===i,pts=i>=0&&!dup?q.a[i][1]:0;
    FL.cells.push({b:c.b,k:c.k,t:c.t,txt:FL.ans[c.t][c.b][c.k]||'',ans:i>=0?q.a[i][0]:'',pts,dup,pz:!FL.ans[c.t][c.b][c.k]&&(FL.pz[c.t][c.b][c.k]||0)>0?1:0});FL.sum[c.t]+=pts;T(c.k===4&&c.t===1?1700:1150,step)};step()}
function flDouble(){if(!FL)return;FL.dbl=true;cinta('¡PUNTOS DOBLES!',`${NAMES[0]} +${FL.sum[0]*2} · ${NAMES[1]} +${FL.sum[1]*2}`,'c-gold');sfr('pts',.9);
  [0,1].forEach(t=>{const pts=FL.sum[t]*2;if(pts>0)later(900+t*500,()=>{G.sc[t]+=pts;saveG();scoreShow();bump($('#tm'+t),1.08);sfr('pts',.8)})});
  /* logros: 150 tú solo, 200 tu equipo (antes de doblar) */
  try{[0,1].forEach(t=>{const solo=[0,1].map(b=>FL.qs.reduce((s,q,k)=>{const i=FL.mi[t][b][k],dup=b===1&&i>=0&&FL.mi[t][0][k]===i;return s+(i>=0&&!dup?q.a[i][1]:0)},0));
    /* «Mente de cien» (secreto): en tu tanda, las 5 fueron la #1 (en la segunda tanda, sin repetir la de tu compañero) */
    const all1=b=>FL.qs.every((q,k)=>FL.mi[t][b][k]===0&&!(b===1&&FL.mi[t][0][k]===0));
    /* «Almas gemelas»: los dos (dos personas distintas) contestaron lo mismo en las 5: la misma respuesta del tablero o el mismo texto */
    const same=k=>{const a=FL.ans[t][0][k]||'',b=FL.ans[t][1][k]||'',i=FL.mi[t][0][k];if(!a||!b)return false;if(i>=0&&FL.mi[t][1][k]===i)return true;const x=mNorm(a);return !!x&&x===mNorm(b)};
    const almas=FL.pl[t][0]&&FL.pl[t][1]&&FL.pl[t][0]!==FL.pl[t][1]&&FL.qs.length>=5&&FL.qs.every((q,k)=>same(k));
    flPhones(t).forEach(p=>{const ix=FL.pl[t].indexOf(p.uid),mine=ix<0?0:FL.pl[t][0]===FL.pl[t][1]?Math.max(solo[0],solo[1]):solo[ix];pe(p,'fm',{solo:mine,team:FL.sum[t],all1:[0,1].some(b=>FL.pl[t][b]===p.uid&&all1(b)),almas:!!(almas&&ix>=0)})})})}catch(e){}
  T(5200,()=>flEnd(false))}
function flEnd(skip){if(!FL)return;clearTimeout(FL.T);const id=FL.id;[0,1].forEach(t=>flPhones(t).forEach(p=>nhTo(p,{t:'fl',id,st:'off'},1)));FL=null;G.flashDone=1;saveG();flDraw(null);
  if(skip)toast('Se saltó la Ronda Relámpago');showEnd()}
function flView(){if(!FL)return null;const now=performance.now();
  return{ph:FL.ph,id:FL.id,left:FL.end?Math.max(0,Math.ceil((FL.end-now)/1000)):null,tot:FL.tot,tn:NAMES.slice(),
    ps:[0,1].map(t=>FL.pl[t].map(u=>{const p=NH.P.get(u);return p?{n:p.name,av:pAv(p),a:pAu(p)}:{n:'',av:AV[t],a:-1}})),prog:FL.done,bat:FL.bat||0,
    /* por pregunta: 1 contestada, 2 la pasó y sigue pendiente; pp = acaba de decir «paso»; pn = cuántas veces */
    qst:[0,1].map(t=>[0,1].map(b=>[0,1,2,3,4].map(k=>FL.got[t][b][k]?1:FL.pz[t][b][k]?2:0))),pp:[0,1].map(t=>[0,1].map(b=>FL.pzt[t][b]&&now-FL.pzt[t][b]<1800?1:0)),pn:FL.pzn,
    qs:FL.ph==='rev'?FL.qs.map(q=>q.q):[],cells:FL.cells,sum:FL.sum,dbl:!!FL.dbl}}
setInterval(()=>{flDraw(flView());const x=document.getElementById('rlpx');if(x&&!x.firstChild){x.innerHTML='<button type="button">⏭ Saltar la Ronda Relámpago</button>';x.firstChild.addEventListener('click',()=>{if(FL)flEnd(true)})}},250);
NH.on.fl=(pl,m)=>{if(m.t==='flme')flMe(pl);else flAns(pl,m)};
window.__j.fl=()=>FL;

/* si se reinicia la partida o se cambia de ronda a media Relámpago, se cancela limpia */
function flAbort(){if(!FL)return;clearTimeout(FL.T);const id=FL.id;[0,1].forEach(t=>flPhones(t).forEach(p=>nhTo(p,{t:'fl',id,st:'off'},1)));FL=null;flDraw(null)}
{const c0=closeAll;closeAll=function(){flAbort();return c0.apply(this,arguments)}}
{const s0=startRound;startRound=function(){flAbort();return s0.apply(this,arguments)}}
{const r0=resetG;resetG=function(){flAbort();return r0.apply(this,arguments)}}
/* si un celular se reconecta a media Relámpago, que vuelva a ver lo que le toca */
{const h0=NH.on.hello;NH.on.hello=p=>{h0&&h0(p);if(!FL||p.local||!(p.team===0||p.team===1))return;later(500,()=>{if(!FL)return;const t=p.team,max=Math.min(2,flPhones(t).length);
  if(FL.ph==='pick')flSend(p,{st:'pick',end:FL.end,sec:FL_PICK,max,who:flNames(t),me:FL.pl[t].includes(p.uid)});
  else if(FL.ph==='b1'||FL.ph==='b2'){const b=FL.bat;if(FL.pl[t][b]===p.uid&&FL.done[t][b]<5)flSend(p,{st:'ask',b,qs:FL.qs.map(q=>q.q),got:[0,1,2,3,4].map(k=>FL.got[t][b][k]?1:0),end:FL.end,sec:Math.max(1,Math.round((FL.end-performance.now())/1000)),again:FL.pl[t][0]===FL.pl[t][1]&&b===1});
    else flSend(p,{st:'wait',txt:`${flNames(t)[b]} está contestando por ${losN(t)}…`,sub:'¡No le soplen! 🤫'})}
  else if(FL.ph==='rev')flSend(p,{st:'rev'})})}}
window.__j.flPick=()=>flPickQs();window.__j.flT=()=>({DB,GR,GD,LSx,qid,mBest,mLoose});
