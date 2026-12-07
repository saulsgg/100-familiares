/* ===================== EL JUEGO EN VIVO EN EL CELULAR DE CADA JUGADOR ===================== */
/* recibe lo que pasa en la pantalla del juego y lo anima igual, sin botones de quien dirige */
let VFIN=0,VCEV=0,VCMD='',VHINT=new Set(),V=null,VQ=null,VREV=new Set(),VXS=0,VAW=0,VPH='',VSAY=null,SC=[0,0],FLY=0;
const HEAD='ENCUESTAMOS A 100 PERSONAS…';
const tile=i=>$(`#board .tile[data-i="${i}"]`);
const XSVG='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M24 24 76 76M76 24 24 76"/></svg>';
/* pregunta */
function qIdle(){qLen('');F.qshown=false;$('#qhead').innerHTML=cellsHTML(HEAD,true);$('#qb').innerHTML=cellsHTML('100 Familiares dijeron');$('#qp').classList.remove('lit')}
function qLen(q){const b=$('#qb'),n=(q||'').length;b.classList.toggle('long',n>34&&n<=60);b.classList.toggle('xlong',n>60)}
function qShowNow(q){qLen(q);$('#qhead').innerHTML=cellsHTML(HEAD);$('#qb').innerHTML=cellsHTML(q);F.qshown=true;$('#qp').classList.add('lit')}
function qReveal(q){qLen(q);F.qshown=false;$('#qhead').innerHTML=cellsHTML(HEAD,true);$('#qb').innerHTML=cellsHTML(q,true);$('#qp').classList.remove('lit');
  sfr('pa',.8);const hs=[...HEAD.replace(/ /g,'')];$$('#qhead .l2-c').forEach((c,k)=>flipCell(c,hs[k],2+k%3,150+k*30,true));
  const words=q.toUpperCase().split(' '),t0=RM()?0:Math.max(0,QI_T0.pa-VLAG);let end=0;
  $$('#qb .l2-w').forEach((w,wi)=>{const ch=[...words[wi]];$$('.l2-c',w).forEach((c,k)=>{end=Math.max(end,flipCell(c,ch[k],3+Math.floor(Math.random()*3),t0+wi*WD+k*38,true))})});
  T(end+160,()=>{F.qshown=true;sfr('flap2',.55);sfr('qok',.45);const p=$('#qp');p.classList.remove('lit');void p.offsetWidth;p.classList.add('lit')})}
/* tablero */
function drawBoard(n){const b=$('#board');b.style.setProperty('--rows',Math.ceil(n/2));
  b.innerHTML=Array.from({length:n},(_,i)=>`<div class="tile" data-i="${i}" style="--gi:${i}" aria-label="Respuesta ${i+1}"><span class="in"><span class="face front"><b class="num">${i+1}</b></span><span class="face back"><span class="l2-flw"></span><span class="ap"></span></span></span></div>`).join('');
  requestAnimationFrame(()=>marquee($('#marq')))}
function seeIt(el){if(!el)return;const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'center',behavior:RM()?'auto':'smooth'})}
function revealT(i,text,pts,how){const t=tile(i);if(!t)return;t.classList.add('on');if(how!=='now')seeIt(t);
  if(how==='now'){$('.l2-flw',t).innerHTML=cellsHTML(text);flwFit($('.l2-flw',t),text);$('.ap',t).innerHTML=cellsHTML(String(pts));return}
  const lg=Math.min(VLAG,340);if(!RM()){t.animate([{transform:'scale(1)'},{transform:'scale(1.1)',offset:.2},{transform:'scale(1)'}],{duration:900,easing:'cubic-bezier(.3,1.4,.5,1)'}).currentTime=lg;$('.in',t).animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-540deg)'}],{duration:820,easing:'cubic-bezier(.25,.75,.3,1.08)'}).currentTime=lg}
  later(360-lg,()=>{flapText($('.l2-flw',t),text);flapText($('.ap',t),String(pts),true)});
  if(how==='quiet'){play(SY.dest);return}
  sfr(i===0?'top1':'ok1',.85);stage(i===0?'top':'hit',{el:t});later(400,()=>sparks(t,i===0?30:16,i===0));later(1600,stIdle)}
function drawX(x){$$('#xslots .xslot').forEach((s,i)=>{if(i<x){if(!s.firstChild)s.innerHTML=`<div class="xt in">${XSVG}</div>`}else s.innerHTML=''})}
function strikeFx(){play(SY.err);redFlash();stage('err');seeIt($('#xslots'));
  if(!RM()){$('#xbig').animate([{opacity:0,transform:'scale(2.4) rotate(-14deg)'},{opacity:1,transform:'scale(.95) rotate(3deg)',offset:.3},{opacity:1,transform:'scale(1)',offset:.75},{opacity:0,transform:'scale(.9)'}],{duration:1100,easing:'ease-out'});shakeEl($('#marq'),14)}
  later(1400,stIdle)}
function setTurn(t,steal){[0,1].forEach(k=>{$('#tm'+k).classList.toggle('turn',k===t);$('#turn'+k).textContent=steal?'¡Roban!':'¡Contestan!'})}
function bankTo(v,m){const el=$('#bv');if(+el.dataset.v!==v){rollEl(el,+el.dataset.v||0,v,0,420);bump(el,1.25)}$('#bm').textContent=m>1?`×${m} al final`:''}
function scoreTo(t,v,anim){const el=$('#ts'+t);if(+el.dataset.v===v)return;if(anim)rollEl(el,+el.dataset.v||0,v,0,700);else{el.dataset.v=v;el.textContent=v}}
/* quien está contestando (lo mismo que se ve sobre la pregunta en la pantalla grande) */
let SAYW='';
function showSay(t,name,st,q){const s=$('#say');later(50,()=>seeIt($('#qp')));s.style.setProperty('--tc',TCOL[t]||TCOL[0]);s.className='j-say typing';$('#sayav').innerHTML=avSVG(AV[t]||AV[0]);$('#sayav').dataset.av='';$('#sayn').textContent=name;$('#sayst').textContent=st;
  $('#sayq').textContent=q||'';$('#saytx').innerHTML='';SAYW='';s.hidden=false;$('#qp').classList.add('saying');
  if(!RM())s.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.3,1.4,.5,1)'})}
function sayState(cls,st){const s=$('#say');s.classList.remove('typing','hit','miss','dup','time','grace');s.classList.add(cls);$('#sayst').textContent=st;
  if(!RM())$('#sayst').animate([{transform:'scale(1.5)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.6,.5,1)'})}
function hideSay(){const s=$('#say');if(s.hidden)return;s.hidden=true;s.className='j-say';$('#qp').classList.remove('saying')}
function sayTyping(k){if(k===SAYW)return;SAYW=k;const w=k?k.split(' ').map(Number):[];$('#saytx').innerHTML=w.map(n=>`<span class="l2-w">${'<span class="l2-c bl"><i></i></span>'.repeat(Math.max(1,Math.min(16,n|0)))}</span>`).join('')}
const SAYTXT={hit:'¡SÍ ESTÁ!',miss:'NO ESTÁ EN EL TABLERO',dup:'¡ESA YA SALIÓ!',time:'¡SE ACABÓ EL TIEMPO!'};
function sayTi(t){const e=$('#sayti');if(!e)return;const n=t?lgTitle(t):'';e.hidden=!n;titSet(e,n?t:'',n?'«'+n+'»':'',1);e.className='j-sayti'+(n?titCls(t):'')}
function saySync(s,v){const t=v.ph==='steal'?1-v.ctl:Math.max(0,v.ctl);
  if(!s){if(VSAY)later(300,()=>{if(!VSAY)hideSay()});VSAY=null;return}
  const p=VSAY||{},team=/^(los|las)\s/i.test(s.who);
  if(s.cls==='typing'){if(p.cls!=='typing'||$('#say').hidden)showSay(t,s.who,team?'están pensando':'está escribiendo',v.q);else $('#sayn').textContent=s.who;sayTyping(s.w||'')}
  else if(s.cls==='said'){if($('#say').hidden)showSay(t,s.who,'contestó:',v.q);if(p.cls!=='said'||p.txt!==s.txt){$('#say').classList.remove('typing');$('#sayn').textContent=s.who;$('#sayst').textContent='contestó:';const w=typeof s.wr==='string'?s.wr:'';$('#saytx').removeAttribute('data-win');if(w&&WRIN[w]&&!RM()&&!wrLite()){$('#saytx').innerHTML=cellsHTML(s.txt);wrIn($('#saytx'),w,flapSnd)}else flapText($('#saytx'),s.txt)}}
  else if(p.cls!==s.cls){if($('#say').hidden)showSay(t,s.who,'',v.q);if(p.cls!=='said'&&s.txt)$('#saytx').innerHTML=cellsHTML(s.txt);$('#sayn').textContent=s.who;sayState(s.cls,SAYTXT[s.cls]||'');
    if(s.cls==='miss'){$('#say').classList.add('grace');if(!RM())$('#saybar i').animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:3200,easing:'linear'})}}
  if(s.av&&AVM[s.av]&&$('#sayav').dataset.av!==s.av){$('#sayav').innerHTML=avSVG(s.av);$('#sayav').dataset.av=s.av}
  {const sy=$('#say');$('#sayav').className='j-sayav'+auraCls(s.au==null?-1:s.au);[...sy.classList].forEach(c=>{if(/^w-/.test(c))sy.classList.remove(c)});if(typeof s.wr==='string'&&/^[a-z]{2,12}$/.test(s.wr))sy.classList.add('w-'+s.wr);
    sayTi(typeof s.ti==='string'?s.ti:'');$('#saytb').className='j-typb'+(typeof s.bu==='string'&&/^bu_[a-z]+$/.test(s.bu)?' shop-bu bu-'+s.bu.slice(3):'')}
  VSAY=s}
/* reloj al mismo paso que la pantalla grande: cada segundo cae en el mismo instante que allá */
let VD=null,VLAG=0;
function ckTickFx(){if(CK.left>0){if(CK.left<=5){last5(CK.left);if(!RM())$('#hotv').animate([{opacity:0},{opacity:.3+(5-CK.left)*.17},{opacity:0}],{duration:850,easing:'ease-out'})}else sfr(CK.left%2?'tic':'tac',.55);ckDraw('run',true)}}
function ckAlign(left,nxL,fresh){let now=performance.now();while(nxL<=now&&left>0){left--;nxL+=1000}
  if(CK.run&&CK.left===left&&Math.abs((CK.nxL||0)-nxL)<45)return;
  clearInterval(CK.id);const was=CK.run;CK.run=true;CK.done=false;CK.big=false;CK.x=false;CK.left=left;CK.nxL=nxL;hand(CK.tot-left,true);ckDraw('run');if(!was&&fresh&&left===CK.tot)sfr('tic',.6);
  if(left<=0){ckTimeout();return}
  const tk=()=>{CK.left--;hand(CK.tot-CK.left);if(CK.left<=0){ckTimeout();return}ckTickFx();CK.nxL+=1000;CK.id=setTimeout(tk,Math.max(0,CK.nxL-performance.now()))};
  CK.id=setTimeout(tk,Math.max(0,nxL-now))}
function ckSync(c,stopX){if(!c)return;
  if(c.pause){if(CK.run){clearInterval(CK.id);CK.run=false}$('#clk').classList.add('paused');return}$('#clk').classList.remove('paused');
  if(c.tot&&c.tot!==CK.tot&&!CK.run){CK.tot=c.tot;ckBuild();$('#cbulbs').style.setProperty('--n',CK.tot);ckReset()}
  if(c.run&&c.nx&&VD!=null){ckAlign(c.left,c.nx+VD,!CK.run);return}
  if(c.run&&!CK.run){ckStart();if(c.left<CK.tot){CK.left=c.left;hand(CK.tot-CK.left,true);ckDraw('run')}}
  else if(!c.run&&CK.run){if(c.left<=0)ckTimeout();else ckStop(stopX?'x':'ok')}
  else if(c.run&&CK.run&&Math.abs(CK.left-c.left)>1){CK.left=c.left;hand(CK.tot-CK.left,true);ckDraw('run')}
  else if(!c.run&&!CK.run&&c.left===c.tot&&(CK.done||CK.left!==CK.tot)&&!CK.big)ckReset()}
/* cada mensaje de la pantalla del juego.
   v94: cada parte va por separado (VS): si una truena, las demás se siguen actualizando (antes, un error a la mitad dejaba
   el juego en vivo congelado en una imagen). Al terminar le avisa al celular (ver-ok) y, si algo tronó, ver-err: el celular
   recarga esta vista si se queda sin contestar o si truena seguido. */
let VERRN=0,VERRT=0,VAPN=0;
function verErr(e){VERRN++;const now=performance.now();if(now-VERRT<1500)return;VERRT=now;try{parent.postMessage({t:'ver-err',m:String(e&&e.message||e).slice(0,140)},'*')}catch(x){}}
const VS=f=>{try{f()}catch(e){verErr(e)}};
function apply(v){const first=!V;
  /* hora de la pantalla grande → hora de este celular, y cuánto tardó en llegar este mensaje */
  VS(()=>{VD=isFinite(v._d)?v._d-performance.timeOrigin:null;VLAG=VD!=null&&isFinite(v.hts)?Math.max(0,Math.min(700,performance.now()-(v.hts+VD))):0});
  VS(()=>{if(Array.isArray(v.names))v.names.forEach((n,t)=>{if(n&&NAMES[t]!==n){NAMES[t]=n;const e=$$('.l2-tn')[t];if(e)e.textContent=n}})});
  VS(()=>{if(Array.isArray(v.av)&&(first||v.av.join()!==AV.join())){AV=v.av.slice();[0,1].forEach(t=>$('#av'+t).innerHTML=avSVG(AV[t]))}});
  VS(()=>{$('#rn').textContent=v.sd?'Desempate':(v.rn||1)+(v.rr?' de '+v.rr:'')});
  /* nueva ronda o nueva pregunta */
  const q=v.q||'';
  if(q!==VQ){VQ=q;VS(()=>{F.tok++;VREV=new Set();VHINT=new Set();VXS=v.xs||0;VSAY=null;hideSay();drawX(v.x||0);
    if(!q){qIdle();drawBoard(v.n||6);if(!CK.run)ckReset()}
    else{drawBoard(v.n||6);if(!first&&v.ph==='q'){scrollTo({top:0,behavior:'smooth'});qReveal(q)}else qShowNow(q)}})}
  VS(()=>{const mu=$('#mult');if(v.m&&v.ph&&v.ph!=='wheel'){mu.hidden=false;$('#multv').textContent='×'+v.m;mu.classList.toggle('x4',v.m===4)}else mu.hidden=true});
  /* fichas destapadas */
  (v.rev||[]).forEach(([i,text,pts])=>{if(VREV.has(i))return;VREV.add(i);VS(()=>revealT(i,text,pts,first?'now':(v.ph==='done'&&VPH==='done')?'quiet':'anim'))});
  /* errores */
  const xs=v.xs||0;VS(()=>{if(xs>VXS&&!first)strikeFx()});VXS=xs;VS(()=>drawX(v.x||0));
  /* turno, robo y final */
  VS(()=>{if(v.ph==='steal'){setTurn(1-v.ctl,true);if(VPH!=='steal'&&!first){document.body.classList.add('steal');cinta('¡ROBO!',`${losN(1-v.ctl,1)} tienen una sola oportunidad`,'c-pink')}else document.body.classList.add('steal')}
    else{document.body.classList.remove('steal');setTurn(v.ph==='play'?v.ctl:-1,false)}});
  VS(()=>bankTo(v.bank||0,v.m||1));
  /* puntos para un equipo: vuelan del banco al marcador (si la animación no regresó en 4 s, el marcador se pone al día igual) */
  if(v.aw&&v.aw.id!==VAW){VAW=v.aw.id;if(!first)VS(()=>awardFx(v.aw))}
  if(FLY&&performance.now()-FLY>4000)FLY=0;
  VS(()=>{if(Array.isArray(v.sc)&&!FLY)[0,1].forEach(t=>{if(SC[t]!==v.sc[t]){SC[t]=v.sc[t];scoreTo(t,v.sc[t],!first)}})});
  VS(()=>{if(v.ph==='end'&&VPH!=='end'&&!first){const[a,b]=v.sc,w=a===b?-1:a>b?0:1;cinta(w<0?'¡EMPATE!':`¡GANARON ${losN(w).toUpperCase()}!`,`${NAMES[0]} ${a} · ${NAMES[1]} ${b}`,w<0?'c-pink':w?'c-gold':'c-teal');
    later(300,()=>{sfr('top1',.9);confetti()});later(1400,()=>sfr('pts',.8));if(w>=0){bump($('#tm'+w),1.12);stage('team',{el:$('#tm'+w),c:TCOL[w]});later(2500,stIdle)}}});
  /* dos errores: se preparan para robar */
  VS(()=>{const wn=v.warn==null?-1:v.warn;$$('.l2-team').forEach((e,k)=>{e.classList.toggle('ready',k===wn);if(k===wn)$('.l2-turn',e).textContent=v.hud?'🕵️ Platicando':'¡Prepárense!'});const s3=$$('#xslots .xslot')[2];if(s3)s3.classList.toggle('next',wn>=0);
    if(wn>=0&&(!V||V.warn!==wn)&&!first){cinta(`¡PREPÁRENSE, ${NAMES[wn].toUpperCase()}!`,'Una ✕ más y pueden robar los puntos',wn?'c-gold':'c-teal');sfr('grow',.5);bump($('#tm'+wn),1.12)}});
  /* comodines: tarjetas, pistas, avisos y junta */
  if(v.cmd){const k=JSON.stringify(v.cmd);if(k!==VCMD){const old=VCMD?JSON.parse(VCMD):null;VCMD=k;VS(()=>drawCmdsV(v.cmd,old))}}
  (v.hints||[]).forEach(([i,L])=>{if(VHINT.has(i))return;VHINT.add(i);VS(()=>hintOnV(i,L,!first))});
  if(v.cev&&v.cev.id!==VCEV){const was=VCEV;VCEV=v.cev.id;if(!first&&was!==undefined)VS(()=>cevFx(v.cev))}
  VS(()=>chatV(v.chat));VS(()=>hudPanel(v.hud||null));VS(()=>flDraw(v.fl||null));
  /* premio y ceremonia del final */
  VS(()=>{const pz=v.pz||'';$('#pzchip').hidden=!pz;$('#pzt').textContent=pz});
  if(v.fin&&!VFIN){VFIN=1;const f=v.fin;if(first)VS(()=>finShow(f));else later(2700,()=>{if(V&&V.fin)VS(()=>finShow(f))})}else if(!v.fin&&VFIN){VFIN=0;VS(finHide)}
  VS(()=>saySync(v.say||null,v));
  VS(()=>ckSync(v.ck,xs>(V?V.xs||0:0)||(v.say&&(v.say.cls==='miss'||v.say.cls==='time'))));
  VPH=v.ph||'';V=v;VAPN++;try{parent.postMessage({t:'ver-ok',n:VAPN},'*')}catch(e){}}
addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data;if(d&&d.t==='view'&&d.v)apply(d.v)});
new ResizeObserver(()=>marquee($('#marq'))).observe($('#marq'));
ckBuild();ckReset();qIdle();drawBoard(6);[0,1].forEach(t=>$('#av'+t).innerHTML=avSVG(AV[t]));stInit();
try{document.fonts.load('40px "Lilita One"')}catch(e){}
try{parent.postMessage({t:'ver-listo'},'*')}catch(e){}

/* comodines (solo se ven; los usan desde el celular) */
const CMDSV=[{k:'p',i:'💡',n:'Pista'},{k:'s',i:'🤫',n:'Silencio'},{k:'c',i:'💬',n:'Junta'}];
function drawCmdsV(c,old){$$('.l2-cmds').forEach(box=>{const t=+box.dataset.t;box.innerHTML=CMDSV.map((x,j)=>ctkHTML(x.k,{used:c.u[t][j],can:c.can[t][j],attrs:`data-k="${x.k}"`})).join('');
  if(old)CMDSV.forEach((x,j)=>{if(c.u[t][j]&&!old.u[t][j]&&!RM()){const e=$(`[data-k="${x.k}"]`,box);e.classList.remove('used');void e.offsetWidth;later(30,()=>e.classList.add('used'))}})})}
function hintOnV(i,L,anim){const tl=tile(i);if(!tl||$('.l2-hint',tl))return;const h=document.createElement('span');h.className='l2-hint';h.textContent=L+'…';$('.front',tl).appendChild(h);
  if(!anim||RM())return;seeIt(tl);stage('aim',{el:tl});later(1400,stIdle);h.animate([{transform:'translateY(-50%) scale(.3)',opacity:0},{transform:'translateY(-50%) scale(1.25)',opacity:1,offset:.6},{transform:'translateY(-50%) scale(1)',opacity:1}],{duration:500,delay:250,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'})}
function cevFx(e){sfr('cmd',.9);const big=e.k==='p'?'💡 ¡PISTA!':e.k==='s'?'🤫 ¡SILENCIO!':'💬 ¡JUNTA DE EQUIPO!';
  const sub=e.k==='p'?`${losN(e.t,1)} usaron su pista: ${e.extra}`:e.k==='s'?`${losN(e.t,1)} silenciaron a ${e.extra}`:`${losN(e.t,1)} se ponen de acuerdo`;
  cinta(big,sub,e.k==='s'?'c-pink':e.t?'c-gold':'c-teal')}
function chatV(c){const p=$('#jchat');if(!p)return;if(!c){p.hidden=true;return}p.hidden=false;p.style.setProperty('--tc',TCOL[c.t]);$('#jchn').textContent=`💬 Junta de ${losN(c.t)}`;ringSet($('#jchr'),c.left,30);talkAvs($('#jchav'),c.ps||[],c.ty,null)}

function awardFx(aw){const{t,pts,why}=aw;
  if(pts>0){FLY=performance.now()||1;flyChip($('#bv'),$('#ts'+t),'+'+pts,t?'gold':'teal',800,()=>{FLY=0;SC[t]=V&&Array.isArray(V.sc)?V.sc[t]:SC[t]+pts;scoreTo(t,SC[t],true);bump($('#tm'+t),1.08);sfr('pts',.85);stage('team',{el:$('#tm'+t),c:TCOL[t]});later(1800,stIdle)})}
  cinta(pts>0?`¡+${pts} para ${NAMES[t]}!`:why,pts>0?why:'',t?'c-gold':'c-teal')}
/* avisos por adelantado de la pantalla grande: se muestran a la misma hora que allá */
function evRun(e,late){if(!V)return;VLAG=Math.max(0,Math.min(700,late||0));
  if(e.k==='q'){if(e.q===VQ)return;F.tok++;VREV=new Set();VHINT=new Set();VXS=0;VSAY=null;hideSay();drawX(0);drawBoard(e.n||6);scrollTo({top:0,behavior:'smooth'});qReveal(e.q);VQ=e.q;return}
  if(e.q!==VQ)return;
  if(e.k==='rev'){if(VREV.has(e.i))return;VREV.add(e.i);revealT(e.i,e.text,e.pts,e.quiet?'quiet':'anim')}
  else if(e.k==='x'){VXS++;strikeFx();drawX(e.x)}
  else if(e.k==='aw'){if(e.aw.id===VAW)return;VAW=e.aw.id;awardFx(e.aw)}}
addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data;if(!d||d.t!=='ev'||!d.e)return;const ev=d.e;if(ev.k==='react'){reactFx(ev);return}
  const D=isFinite(d._d)?d._d-performance.timeOrigin:null,due=D!=null?ev.at+D:performance.now(),wait=due-performance.now();
  if(wait>0&&wait<2000)setTimeout(()=>evRun(ev,0),wait);else evRun(ev,wait<0?-wait:0)});
