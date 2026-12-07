/* ===================== PODERES EN LA TELE (dic 2026; reemplaza a los «momentos de temporada») =====================
   Cada jugador trae en eq.pw un poder por momento (PWM/PWR en tienda.js; los escoge en el vestidor, categoría «Poder»).
   Aquí se ve cuándo pasa cada momento y se le pide el efecto al paquete de su set (FXP[fx][m], en j_fxp.js).
   Para que no canse: máximo 2 por partida, 1 durante el juego (robo grande o tablero perfecto: el primero que pase) y 1 al
   final (MVP, remontada o ganar sin que les roben: el más raro; si empatan, MVP > remontada > ganar sin robos).
   - st robo grande: R.bigSteal (j_stats.js), el de quien contestó el robo.
   - pf tablero perfecto: su equipo destapa todo sin ningún ✕ (como «tablero limpio»).
   - cl ganar sin que les roben: ningún robo con puntos en su contra en toda la partida.
   - rm remontada: ganan después de ir PWDEF puntos o más abajo al empezar alguna ronda.
   - mv MVP: el MVP del final (finData); sale dentro del final (finPod, j_show.js), así que solo con el final nuevo.
   - br rompe ruletas: quien la aventó y la rompió (R.brkBy, j_wheel.js); sale cuando la ruleta ya se detuvo.
   - pn por una nariz: quien gana el botón en una foto final (lgPhoto: el 2.° llega a menos de 25 ms); sale al terminar
     la carrera de caballos de la tarjeta.
   st, pf, br y pn son «durante el juego»: sale solo el primero que pase en la partida.
   cl y rm salen antes del final y el final los espera (máx. PWMAX ms). Cada efecto recibe o = {p, t, lite, id, …} y puede
   regresar una promesa. Mientras un set no tenga el efecto de un momento, ese poder no sale. */
var FXP={};const PWMAX=6500,PWDEF=100,PWEND={mv:3,rm:2,cl:1};
/* el poder que trae p para el momento m (si su paquete tiene ese efecto) */
function pwOf(p,m){const id=p&&p.eq&&p.eq.pw&&p.eq.pw[m],x=id&&PWRM[id],F=x&&FXP[x.fx];return x&&F&&typeof F[m]==='function'?x:null}
/* del equipo t, el poder más raro para m (si empatan, el de uid) → {p,x} */
function pwTeam(t,m,uid){let b=null;[...NH.P.values()].filter(p=>p&&p.team===t).forEach(p=>{const x=pwOf(p,m);if(x&&(!b||x.r>b.x.r||(x.r===b.x.r&&p.uid===uid)))b={p,x}});return b}
const pwSt=()=>G.st?(G.st.pw||(G.st.pw={mid:0,end:0,L:[]})):null;
function pwGo(w,m,o){const S=pwSt();if(S){S.L.push([m,w.p.uid,w.x.id]);saveG()}let pr=null;
  try{pr=FXP[w.x.fx][m](Object.assign({p:w.p,t:w.p.team,lite:fxLite(),id:w.x.id},o||{}))}catch(e){}
  return Promise.race([Promise.resolve(pr).catch(()=>{}),new Promise(z=>setTimeout(z,PWMAX))])}
/* ---- durante el juego ---- */
/* robos con puntos en contra de cada equipo en esta partida (para «ganar sin que les roben») */
{const a4=award;award=function(t){try{if(R&&R.phase==='steal'&&t!==R.ctl&&!R.robC&&(R.bank||0)>0&&G.st){R.robC=1;const r=Array.isArray(G.st.rob)?G.st.rob:(G.st.rob=[0,0]);r[R.ctl]=(r[R.ctl]||0)+1;saveG()}}catch(e){}return a4.apply(this,arguments)}}
window.__onBigSteal=b=>{try{const S=pwSt();if(!b||!S||S.mid)return;const p=b.uid?NH.P.get(b.uid):null,x=pwOf(p,'st');if(!x)return;S.mid=1;
  pwGo({p,x},'st',{t:b.t,pts:b.pts})}catch(e){}};
/* tablero perfecto: destaparon todo sin ningún ✕ */
{const a5=award;award=function(t){try{if(R&&!R.pwPf&&R.phase==='play'&&t===R.ctl&&!(R.x>0)&&R.rev.slice(0,R.n).every(Boolean)){R.pwPf=1;const S=pwSt(),w=S&&!S.mid?pwTeam(t,'pf'):null;
    if(w){S.mid=1;pwGo(w,'pf',{t})}}}catch(e){}return a5.apply(this,arguments)}}
/* rompe ruletas: quien la rompió, cuando ya se detuvo (wStopped lo llama la ruleta al parar; j_wheel.js) */
{const w0=wStopped;wStopped=function(m){try{const u=R&&R.brkBy,S=pwSt();if(u&&S&&!S.mid){const p=NH.P.get(u),x=pwOf(p,'br');if(x){S.mid=1;later(500,()=>pwGo({p,x},'br',{t:p.team,m}))}}}catch(e){}
  return w0.apply(this,arguments)}}
/* rompe ruletas de un set que sale JUSTO al romperse (FXP[fx].brNow, p. ej. «Mundo detenido»): en lugar de la rotura de siempre */
{const b0=wBreakFx;wBreakFx=function(stage,wheel,o){try{const u=typeof R!=='undefined'&&R&&R.brkBy,S=pwSt();if(u&&S&&!S.mid){const p=NH.P.get(u),x=pwOf(p,'br');
    if(x&&typeof FXP[x.fx].brNow==='function'){S.mid=1;const S2=S;S2.L.push(['br',p.uid,x.id]);saveG();
      Promise.resolve(FXP[x.fx].brNow({p,t:p.team,lite:fxLite(),id:x.id,stage,wheel,fx:o})).catch(()=>{});return}}}catch(e){}
  return b0.apply(this,arguments)}}
/* tablero perfecto de un set que sale JUSTO al destapar la última (FXP[fx].pfNow, p. ej. «Tiempo borrado»: esa ficha se voltea en el
   tiempo borrado); los demás salen al terminar la ronda (award, arriba). R.lastRev = la última que se destapó. Con el juego en los
   celulares (j_cel.js) la ficha de verdad se destapa unos ms después (synced, para que todos la vean a la vez): el efecto sale justo
   en ese momento (antes de que se pinte el primer cuadro de la ficha volteando) */
{let arm=null;const pfFire=()=>{const a=arm;if(!a||!R||!R.rev[a.i])return;arm=null;clearTimeout(a.to);
    try{const S=pwSt();if(S){S.L.push(['pf',a.w.p.uid,a.w.x.id]);saveG()}Promise.resolve(FXP[a.w.x.fx].pfNow({p:a.w.p,t:a.w.p.team,lite:fxLite(),id:a.w.x.id,i:a.i,tile:tile(a.i)})).catch(()=>{})}catch(e){}};
  if(typeof synced==='function'){const sy0=synced;synced=function(kind,go,ann){return sy0.call(this,kind,function(){const r=go.apply(this,arguments);if(arm)pfFire();return r},ann)}}
  const r0=reveal;reveal=function(i,quiet){try{if(R&&!R.rev[i]&&!(R.pend&&R.pend['r'+i])){R.lastRev=i;if(!quiet&&!R.sd&&!R.pwPf&&R.phase==='play'&&!(R.x>0)&&R.n>1&&R.rev.slice(0,R.n).filter(Boolean).length===R.n-1){
      const S=pwSt(),c=S&&!S.mid?pwTeam(R.ctl,'pf'):null;if(c&&typeof FXP[c.x.fx].pfNow==='function'){R.pwPf=1;S.mid=1;if(arm)clearTimeout(arm.to);arm={i,w:c,to:setTimeout(()=>{arm=null},4000)}}}}}catch(e){}
  const r=r0.apply(this,arguments);if(arm)pfFire();return r}}
/* por una nariz: ganó el botón en una foto final; sale cuando su caballo ya llegó y se ve la foto (j_core.js, netCard) */
{const n0=netCard;netCard=function(res,again){const was=BZ.card,r=n0.apply(this,arguments);try{if(!again&&!was&&res&&res.kind!=='foul'&&res.list&&res.list[0]&&lgPhoto(res.list,res.list[0].uid)){
    const S=pwSt(),p=NH.P.get(res.list[0].uid),x=pwOf(p,'pn');if(S&&!S.mid&&x){S.mid=1;const st=G.st;later(Math.max(400,(BZ.cardEnd||0)-performance.now()-1800),()=>{if(G.st===st)pwGo({p,x},'pn',{t:p.team,ms:res.list[1].rt-res.list[0].rt})})}}}catch(e){}
  return r}}
/* para la remontada: por cuánto iba perdiendo cada equipo (lo más) al empezar cada ronda */
{const s5=startRound;startRound=function(){const r=s5.apply(this,arguments);try{if(G.st&&!G.sd){const d=Array.isArray(G.st.dfx)?G.st.dfx:(G.st.dfx=[0,0]),[a,b]=G.sc;d[0]=Math.max(d[0]||0,b-a);d[1]=Math.max(d[1]||0,a-b);saveG()}}catch(e){}return r}}
/* ---- al final ---- */
/* ganar sin que les roben: el equipo que ganó (o -1) */
function pwCleanWin(){if(!G.st)return-1;const[a,b]=G.sc,w=a===b?-1:a>b?0:1;return w>=0&&!((G.st.rob||[])[w]>0)?w:-1}
/* el poder del final (uno solo, el más raro): {m,w} o null. mvp = el MVP del final nuevo (si va a salir) */
function pwEndPick(mvp){const S=pwSt();if(!S||S.end)return null;const[a,b]=G.sc,win=a===b?-1:a>b?0:1,C=[];
  if(mvp&&mvp.uid){const p=NH.P.get(mvp.uid),x=pwOf(p,'mv');if(x)C.push({m:'mv',w:{p,x}})}
  if(win>=0){if(((G.st.dfx||[])[win]||0)>=PWDEF){const w=pwTeam(win,'rm');if(w)C.push({m:'rm',w})}if(pwCleanWin()===win){const w=pwTeam(win,'cl');if(w)C.push({m:'cl',w})}}
  C.sort((A,B)=>B.w.x.r-A.w.x.r||PWEND[B.m]-PWEND[A.m]);if(C[0]){S.end=1;saveG()}return C[0]||null}
/* (si mientras sale el efecto se vuelve a pedir el final, se queda con el último; si ya empezó otra partida, ya no lo enseña) */
let PWW=null;
{const fs1=finShow;finShow=function(f){if(PWW){PWW.f=f;return}
  SHW.pwMv=null;try{const x=SHW.fin&&SHW.fin.f===f&&shOn()?SHW.fin:null,mvp=x&&x.d.pod.find(q=>q.r==='MVP'),k=pwEndPick(mvp);
    if(k&&k.m==='mv'){SHW.pwMv=(el,st)=>pwGo(k.w,'mv',{el,st})}
    else if(k){const st=G.st;PWW={f};pwGo(k.w,k.m,{sc:G.sc.slice()}).then(()=>{const g=PWW&&PWW.f;PWW=null;if(g&&G.st===st)fs1(g)});return}}catch(e){}
  return fs1(f)}}
/* al cortar el final (saltar) o empezar otra ronda, se quitan los efectos que sigan */
{const c0=shClose;shClose=function(){try{fxStop()}catch(e){}return c0.apply(this,arguments)}}
{const s6=startRound;startRound=function(){try{fxStop()}catch(e){}return s6.apply(this,arguments)}}
window.__j.pow={ws:m=>wStopped(m),bk:function(){return wBreakFx.apply(this,arguments)},nc:r=>netCard(r),of:pwOf,team:pwTeam,clean:pwCleanWin,pick:pwEndPick,go:pwGo,st:pwSt,pwr:PWRM,sets:TPSETS,get fx(){return FXP},set fx(v){FXP=v}};
