/* ===================== BOTONES EN LOS CELULARES (la tele solo muestra) ===================== */
function netBuzz(){ckReset();clearBZ();const w=$('#bz'),q=R.q.q;w.hidden=false;w.className='l3-bz net wait';document.body.classList.add('ovl');BZ.net=true;
  halves().forEach((h,i)=>{h.className='l3-half h'+i;$('.l3-bq',h).textContent=q;$('.l3-bn',h).textContent=NAMES[i];$('.l3-av',h).innerHTML=avSVG(AV[i]);
    const n=nhCount(i);$('.l3-bs',h).textContent=caraName(i)?`🥊 Cara a cara: pasa ${caraName(i)}`:n?`${n} ${n===1?'celular':'celulares'} · toquen en su celular`:'Sin celulares en este equipo';const fs=$('.l3-fs',h);fs.getAnimations().forEach(x=>x.cancel());fs.style.opacity=0});
  $$('#sem .l3-lamps i').forEach(l=>{l.className='';l.style.removeProperty('--wc')});const sb=$('#semt');sb.className='';sb.textContent='Prepárense…';$('#sem').style.opacity='';$('#bzc').hidden=true;
  note(R&&R.caraP?`Cara a cara: ${NH.onlyTxt}. Solo ellos dos tocan el botón.`:'Cuando las tres luces se pongan verdes, toquen el botón en su celular.');
  BZ.st='wait';BZ.card=false;BZ.win=-1;sf('went',.5);MUS.duck(9000);
  if(!RM()){const v=stacked();halves().forEach((h,i)=>h.animate([{transform:v?`translateY(${i?100:-100}%)`:`translateX(${i?100:-100}%)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.9,.25,1.08)'}));
    $('#sem').animate([{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1.15)',offset:.7},{transform:'translate(-50%,-50%) scale(1)'}],{duration:500,delay:300,fill:'backwards',easing:'ease-out'})}
  /* la tele espera lo que tarda el internet para ir pareja con los celulares */
  const lights=[900,1500,2100],d=2100+yaWait(),lat=nhArm(lights,d),L=$$('#sem .l3-lamps i');BZ.goPlan=performance.now()+d+lat;
  lights.forEach((ms,k)=>T(ms+lat,()=>{if(BZ.st!=='wait')return;L[k].className='r';sfr('lr',.6);if(!RM())L[k].animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:220})}));
  T(d+lat,()=>{if(BZ.st!=='wait')return;nhGo();bzGo();halves().forEach((h,i)=>{const me=NH.P.get('me');$('.l3-bs',h).textContent=caraName(i)?(me&&R.caraP[i]==='me'?`¡Toca aquí, ${me.name}!`:`¡Toca, ${caraName(i)}!`):me&&me.team===i?`¡Toca aquí, ${me.name}!`:'¡Toquen su celular!'})})}
/* el ¡YA! de esta pantalla cuenta desde que de verdad se pinta (igual que en los celulares) */
{const g0=bzGo;bzGo=function(){const r=g0.apply(this,arguments);if(BZ.st==='go')requestAnimationFrame(ts=>{if(BZ.st==='go')BZ.t0=Math.max(BZ.t0||0,ts)});return r}}
NH.on.press=pl=>{if(!BZ.net||$('#bz').hidden||pl.team<0)return;const h=halves()[pl.team];h.classList.add('press');later(200,()=>h.classList.remove('press'))};
NH.on.result=res=>{if(!BZ.net||$('#bz').hidden)return;
  if(res.kind==='none'){BZ.st='off';semWin(0,'Nadie tocó');$('#semt').className='';T(1800,()=>{bzClose();T(450,buzzOpen)});return}
  if(res.kind==='foul'){const f=res.foul,t=f.team;F.wuid=null;BZ.foul={t,early:f.before,name:f.name};F.turn=1-t;BZ.win=1-t;BZ.st='foul';
    const h=halves()[t],o=halves()[1-t];$('#bz').classList.remove('wait','l3-go');h.classList.add('l3-foul');$('.l3-bs',h).textContent=`${f.name} se adelantó`;
    const L=$$('#sem .l3-lamps i');L.forEach(l=>l.className='r');const sb=$('#semt');sb.className='l3-fl';sb.textContent='¡FALTA!';animal(AV[t],1);redFlash();
    if(!RM()){const fs=$('.l3-fs',h);fs.style.opacity='';fs.animate([{opacity:0,transform:'scale(2.6) rotate(-22deg)'},{opacity:1,transform:'scale(.94) rotate(-9deg)',offset:.35},{opacity:1,transform:'scale(1) rotate(-9deg)'}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
      $('.l3-dome',h).animate([0,-14,14,-10,8,-4,0].map(x=>({transform:`translateX(${x}px) rotate(${x*.8}deg)`})),{duration:520,easing:'ease-out'})}else $('.l3-fs',h).style.opacity=1;
    T(1000,()=>{o.classList.add('win');h.classList.add('lose');$('.l3-bs',o).textContent='¡Les toca a ustedes!';semWin(1-t,`¡Turno de ${NAMES[1-t]}!`);sfr('bz'+(1-t),.9);winFx(1-t);T(900,()=>netCard(res))});return}
  const t=res.win,b=res.list[0];F.turn=t;F.wuid=b.uid;BZ.win=t;BZ.st='done';const h=halves()[t],o=halves()[1-t];$('#bz').classList.remove('l3-go');h.classList.add('win');o.classList.add('lose');
  $('.l3-bs',h).textContent=`¡${b.name}! ${sec2(b.rt)}`;const ob=res.list.find(x=>x.team!==t);$('.l3-bs',o).textContent=ob?`${ob.name}: ${sec2(ob.rt)}`:'¡Uy, casi!';
  semWin(t,`¡${NAMES[t]}!`);sfr('bz'+t,.9);winFx(t);T(1000,()=>netCard(res))};
NH.on.late=(res,chg)=>{if(!BZ.net||$('#bz').hidden)return;if(chg)F.turn=res.win;if(res.list[0])F.wuid=res.list[0].uid;if(BZ.st==='card')netCard(res,true)};
/* foto finish con todos los celulares */
function netCard(res,again){if(!again&&BZ.card)return;BZ.card=true;if(!again)BZ.cardAt=performance.now();BZ.st='card';const c=$('#bzc');let html='',line='',race=null;
  if(res.kind==='foul'){const f=res.foul;html=`<b class="l3-ct">SE ADELANTÓ</b><p class="l3-cbig">${avSVG(AV[f.team],'l3-mini')} ${esc(f.name)} (${NAMES[f.team]}) tocó <b>${sec2(f.before)}</b> antes del ¡YA!</p>`;line=`Le toca a ${NAMES[res.win]}`}
  else{const L=res.list.slice(0,6),mx=Math.max(250,...L.map(p=>p.rt)),b=L[0],o=res.list.find(p=>p.team!==b.team);
    html=`<b class="l3-ct">🏇 FOTO FINISH</b>`+raceHTML(L,AV,TCOL);race=L;
    line=o?`¡${esc(b.name)} le ganó a ${NAMES[o.team]} por ${sec2(o.rt-b.rt)}!`:`¡${esc(b.name)} fue el más rápido!`;
    if(res.rec)line+=res.rec.nuevo?`<span class="l3-rec">¡Nuevo récord! ${sec2(res.rec.rt)}</span>`:`<span class="l3-rc">Récord: ${sec2(res.rec.rt)} (${esc(res.rec.name)})</span>`;
  }
  c.innerHTML=html+`<p class="l3-cv">${line}</p><small>Toca la pantalla para seguir</small>`;c.hidden=false;
  if(stacked())$('#sem').style.opacity=0;
  if(!again&&!RM()){const cy=stacked()?'-50%':'0px';c.animate([{opacity:0,transform:`translate(-50%,${cy}) scale(.6)`},{opacity:1,transform:`translate(-50%,${cy}) scale(1.04)`,offset:.7},{opacity:1,transform:`translate(-50%,${cy}) scale(1)`}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
  }
  /* la carrera: el más rápido llega primero a la meta; si alguien tocó tarde, sigue donde iba */
  const now=performance.now();let end=now+3600;
  if(race){const cel=()=>{}/* v75: ya no hay celebración al ganar el botón (ahora son entradas en la sala) */,snd=()=>{sfr(res.rec&&res.rec.nuevo?'rec':'fin',.7);cel()},rr=raceRun(c,race,!RM(),snd,again?now-BZ.cardAt:0);end=Math.max(BZ.cardAt+3600,now+rr.total+1900);
    if(!again&&rr.first){const cv=$('.l3-cv',c);cv.style.opacity=0;later(rr.first+150,()=>{cv.style.opacity='';if(!RM())cv.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.3,1.5,.5,1)'})})}
    else if(!again)snd()}
  if(!again||end>BZ.cardEnd){clearTimeout(BZ.cardT);BZ.cardEnd=end;BZ.cardT=T(end-now,bzFinish)}}
/* con celulares conectados se usan ellos; si no, los botones salen en esta pantalla */
function buzzOpen(){if(!R)return;closeAsk();clearGrace();hideSay();F.wuid=null;R.phase='buzz';ctl('buzz');if(nhReady()){caraArm();netBuzz()}else{NH.only=null;BZ.net=false;bzOpen()}}

/* ===================== TABLERO Y PUNTOS ===================== */
const tile=i=>$(`#board .tile[data-i="${i}"]`);
const XSVG='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M24 24 76 76M76 24 24 76"/></svg>';
function drawBoard(){const b=$('#board'),n=R?R.n:6;b.style.setProperty('--rows',Math.ceil(n/2));
  b.innerHTML=Array.from({length:n},(_,i)=>`<button class="tile" type="button" data-i="${i}" style="--gi:${i}" aria-label="Respuesta ${i+1}"><span class="in"><span class="face front"><b class="num">${i+1}</b></span><span class="face back"><span class="l2-flw"></span><span class="ap"></span></span></span></button>`).join('');
  requestAnimationFrame(()=>marquee($('#marq')))}
function drawX(){$$('#xslots .xslot').forEach((s,i)=>{if(i<R.x){if(!s.firstChild)s.innerHTML=`<div class="xt in">${XSVG}</div>`}else s.innerHTML=''})}
function bankShow(){const el=$('#bv');rollEl(el,+el.dataset.v||0,R?R.bank:0,0,420);bump(el,1.25);$('#bm').textContent=R&&R.m>1?`×${R.m} al final`:''}
function scoreShow(){[0,1].forEach(t=>{const el=$('#ts'+t);if(+el.dataset.v!==G.sc[t])rollEl(el,+el.dataset.v||0,G.sc[t],0,700)})}
const scoreLine=()=>`${NAMES[0]} ${G.sc[0]} · ${NAMES[1]} ${G.sc[1]}`;
function setTurn(t,steal){[0,1].forEach(k=>{$('#tm'+k).classList.toggle('turn',k===t);$('#turn'+k).textContent=steal?'¡Roban!':'¡Contestan!'})}
function drawTeamAvs(){[0,1].forEach(t=>$('#av'+t).innerHTML=avSVG(AV[t]))}
function reveal(i,quiet){if(!R||R.rev[i])return;R.rev[i]=true;if(R.arb)arbCancel(true);if(R.chat)chatEnd(false);R.silP=null;
  if(clearGrace()&&R.phase==='play')R.ai++;if(ASK){const st=ASK.steal;closeAsk('Ya la destaparon en la pantalla');if(!st)R.ai++}later(1500,hideSay);const t=tile(i),a=R.q.a[i];t.classList.add('on');
  if(!RM()){t.animate([{transform:'scale(1)'},{transform:'scale(1.1)',offset:.2},{transform:'scale(1)'}],{duration:900,easing:'cubic-bezier(.3,1.4,.5,1)'});$('.in',t).animate([{transform:'rotateX(0deg)'},{transform:'rotateX(-540deg)'}],{duration:820,easing:'cubic-bezier(.25,.75,.3,1.08)'})}
  later(360,()=>{flapText($('.l2-flw',t),a[0]);flapText($('.ap',t),String(a[1]),true)});
  if(quiet){play(SY.dest);return}
  sfr(i===0?'top1':'ok1',.85);stage(i===0?'top':'hit',{el:t});later(400,()=>sparks(t,i===0?30:16,i===0));later(1600,stIdle);
  stReveal(i);R.bank+=a[1];later(500,bankShow);if(CK.run)ckStop('ok');
  if(R.sd){sdHit(i);return}
  if(R.phase==='cara'){T(1300,()=>caraRes(i));return}
  if(R.phase==='steal'){T(1400,()=>award(1-R.ctl,'¡Se robaron los puntos!'));return}
  if(R.rev.slice(0,R.n).filter(Boolean).length>=R.n){T(1400,()=>award(R.ctl,'¡Encontraron todas!'));return}
  T(1900,turnStart)}
function strike(){if(R&&R.phase==='cara'){if(ASK)closeAsk('Marcaron error en la pantalla');clearGrace();if(CK.run)ckStop('x');play(SY.err);redFlash();later(1200,hideSay);T(1200,()=>caraRes(-1));return}
  if(!R||(R.phase!=='play'&&R.phase!=='steal'))return;if(R.arb)arbCancel(true);if(R.chat)chatEnd(false);R.silP=null;R.xs=(R.xs||0)+1;stStrike();
  if(clearGrace()&&R.phase==='play')R.ai++;if(ASK){const st=ASK.steal;closeAsk('Marcaron error en la pantalla');if(!st)R.ai++}later(1500,hideSay);if(CK.run)ckStop('x');play(SY.err);redFlash();stage('err');vib(60);
  if(!RM()){$('#xbig').animate([{opacity:0,transform:'scale(2.4) rotate(-14deg)'},{opacity:1,transform:'scale(.95) rotate(3deg)',offset:.3},{opacity:1,transform:'scale(1)',offset:.75},{opacity:0,transform:'scale(.9)'}],{duration:1100,easing:'ease-out'});shakeEl($('#marq'),14)}
  later(1400,stIdle);
  if(R.sd){sdMiss();return}
  if(R.phase==='steal'){T(1300,()=>award(R.ctl,'¡No pudieron robar!'));return}
  R.x++;drawX();
  if(R.x>=3)T(1300,startSteal);else if(R.x===2){T(1250,warnSteal);T(3900,turnStart)}else T(1600,turnStart)}
/* dos errores: el otro equipo se prepara para robar */
function warnSteal(){if(!R||R.phase!=='play')return;const o=1-R.ctl;R.warn=true;const hud=hudStart();warnFx(o,true,hud);NH.P.forEach(p=>nhTo(p,{t:'warn',team:o},1));
  note(hud?`${losN(o,1)} se ponen de acuerdo en sus celulares para robar (en la pantalla no se ven los mensajes).`:`${losN(o,1)} ya se pueden ir preparando: una ✕ más y les toca robar.`)}
function warnFx(o,on,hud){$$('.l2-team').forEach((e,k)=>{e.classList.toggle('ready',on&&k===o);if(on&&k===o)$('.l2-turn',e).textContent=hud?'🕵️ Platicando':'¡Prepárense!'});const s=$$('#xslots .xslot')[2];if(s)s.classList.toggle('next',on);
  if(!on)return;cinta(hud?`¡A PONERSE DE ACUERDO, ${NAMES[o].toUpperCase()}!`:`¡PREPÁRENSE, ${NAMES[o].toUpperCase()}!`,hud?'Platiquen en sus celulares: una ✕ más y pueden robar':'Una ✕ más y pueden robar los puntos',o?'c-gold':'c-teal');sfr('grow',.5);bump($('#tm'+o),1.12)}
function clearWarn(){if(R)R.warn=false;warnFx(0,false)}
/* tres errores: el otro equipo tiene una sola oportunidad de robar */
function startSteal(){if(!R||R.phase!=='play')return;clearWarn();if(ASK)closeAsk('¡Robo! Ahora contesta el otro equipo');clearGrace();if(CK.run)ckStop('x');R.phase='steal';const o=1-R.ctl;setTurn(o,true);ckReset();ctl('steal');document.body.classList.add('steal');MUS.sync();
  if(R.sd)cinta('¡LES TOCA!',R.sdA==null?`${losN(o,1)}: cualquier respuesta del tablero gana`:`${losN(o,1)} necesitan una más arriba que la #${R.sdA+1}`,'c-pink');else cinta('¡ROBO!',`${losN(o,1)} tienen una sola oportunidad`,'c-pink');nhInfo(`¡Robo! Contestan ${losN(o)}`,scoreLine());
  note(`Si ${losN(o)} atinan, toquen la ficha; si no, toquen “Falló el robo”.`);
  if(R.hud){const w=hudStealWait();R.hudGo=()=>{if(!R||R.phase!=='steal'||!R.hudGo)return;R.hudGo=null;hudEnd();turnStart()};T(w,()=>R&&R.hudGo&&R.hudGo())}else T(2600,turnStart)}
function award(t,why,aid){if(!R||R.phase==='done')return;clearWarn();if(R.hud)hudEnd(R.phase==='play'?'Ya no hubo robo: el otro equipo terminó el tablero':'');G.fin=G.ri;saveG();closeAsk();clearGrace();later(1500,hideSay);R.phase='done';ckStop('ok');document.body.classList.remove('steal');MUS.sync();const pts=R.bank*R.m;R.aw={id:aid||Date.now(),t,pts,why};setTurn(-1);ctl('done');
  if(pts>0){const AW=R.aw;flyChip($('#bv'),$('#ts'+t),'+'+pts,t?'gold':'teal',800,()=>{if(AW.added)return;AW.added=1;G.sc[t]+=pts;saveG();scoreShow();bump($('#tm'+t),1.08);sfr('pts',.85);stage('team',{el:$('#tm'+t),c:TCOL[t]});later(1800,stIdle)})}
  R.bank=0;later(200,bankShow);
  cinta(pts>0?`¡+${pts} para ${NAMES[t]}!`:why,pts>0?why:'',t?'c-gold':'c-teal');
  later(900,()=>nhInfo(pts>0?`+${pts} para ${losN(t)}`:why,scoreLine()));
  note('Pueden destapar las que faltaron o pasar a la siguiente ronda.')}
function revealRest(){if(!R)return;let k=0;for(let i=0;i<R.n;i++)if(!R.rev[i]){const j=i;later(k*700,()=>reveal(j,true));k++}if(!k)toast('Ya salieron todas.')}

/* ===================== SALA (código, QR, jugadores) ===================== */
const KIND2={casa:'directo por Wi-Fi',internet:'directo por internet',relevo:'por relevo'};
function drawSala(){$('#salacode').textContent=NH.code||'····';const n=nhPlayers().filter(p=>p.team>=0).length;$('#salan').textContent=`${n} ${n===1?'jugador':'jugadores'}`}
function salaStatus(text,cls){$('#saladot').className='j-dot '+(cls||'');const p=$('#lobstat');p.textContent=text;p.className='pill '+(cls||'')}
function drawLobbyOld(){$('#lobcode').textContent=NH.code||'····';drawSala();
  if(NH.net&&NH.net.up){const u=nhURL();$('#qrlink').textContent=u.replace(/^https?:\/\//,'');try{const q=qrcode(0,'M');q.addData(u);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:8,margin:2,scalable:true,alt:'Código QR para unirse'})}catch(e){}}
  const L=nhPlayers();
  drawOpts();$('#lteams').innerHTML=[0,1].map(t=>{const ps=L.filter(p=>p.team===t);return `<div class="j-team" style="--tc:${TCOL[t]}"><header><button type="button" class="tav" data-t="${t}" aria-label="Cambiar el animalito de ${NAMES[t]}">${avSVG(AV[t])}</button><h3>${NAMES[t]}<small>${ps.length} ${ps.length===1?'jugador':'jugadores'}</small></h3></header><ul class="j-pl">${ps.length?ps.map(p=>p.local?`<li>${esc(p.name)}<small class="good">en esta pantalla</small></li>`:`<li>${esc(p.name)}<small class="${p.ping==null?'':p.ping<120?'good':p.ping<300?'mid':'slow'}">${p.ping==null?'…':(dcOpen(p.dc)?(KIND2[p.kind]||'directo'):'por servidor')+' · '+p.ping+' ms'}</small></li>`).join(''):'<li class="empty">Aún nadie. Escaneen el QR.</li>'}</ul></div>`}).join('')+
    (L.some(p=>p.team<0)?`<p class="j-wait">Escogiendo equipo: ${L.filter(p=>p.team<0).map(p=>esc(p.name)).join(', ')}</p>`:'');
  $$('#rule button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.r==='foul')===FOUL)))}
NH.on.players=isNew=>{drawSala();if(!$('#lobby').hidden)drawLobby();if(isNew){sf('went',.4);if($('#lobby').hidden)toast('Se conectó un jugador nuevo.')}};
NH.on.status=(text,cls)=>{salaStatus(text,cls);if(!$('#lobby').hidden)drawLobby()};
function openLobby(){$('#lobby').hidden=false;drawLobby()}
let SHEET=0;
function openSheet(t){SHEET=t;const s=$('#avsheet');s.style.setProperty('--tc',TCOL[t]);$('#avtitle').textContent='Animalito de '+NAMES[t];
  $('#avgrid').style.setProperty('--tcol',TCOL[t]);$('#avgrid').style.setProperty('--ocol',TCOL[1-t]);
  $('#avgrid').innerHTML=avList(AV).map(a=>{const mine=AV[t]===a.id,tk=AV[1-t]===a.id;return `<button type="button" data-av="${a.id}" class="${mine?'l3-mine':tk?'l3-taken':''}${a.secret?' av-sec':''}" aria-pressed="${mine}" ${tk?'disabled':''}><i class="l3-avw">${avSVG(a.id)}</i><span>${a.n}</span></button>`}).join('');s.hidden=false}
/* truco secreto: tocar 5 veces el título de la hoja */
$('#avtitle').addEventListener('click',()=>avSecretTap($('#avtitle'),()=>{openSheet(SHEET);sfr('rec',.8);toast('🥚 ¡Encontraste los íconos secretos!');$$('#avgrid .av-sec').forEach((b,k)=>{b.classList.add('av-new');later(k*140,()=>spk(b,14,['#ffd23f','#fff','#ff5c9a']))})}));

/* ===================== FLUJO DE LA PARTIDA ===================== */
if(CFG.gamer==null)CFG.gamer=1;
/* temas: para que en una misma partida no salgan dos de fiestas, dos de papás, dos de escuela... */
const QTH=[['fiesta',/fiesta|posada|cumplea|boda|xv a|graduaci/i],['familia',/pap[aá]s?\b|mam[aá]s?\b|padres|abuel|hijos?\b/i],['ninos',/niñ|beb[eé]/i],['escuela',/escuela|maestr|clase|tarea|recreo|materia/i],['navidad',/navidad|año nuevo|reyes|rosca/i],['novios',/novi|pareja|14 de febrero/i],['taco',/taco|taquer/i],['gamer',/videojueg|anime|gamer|pok[eé]mon|minecraft|nintendo|consola|streamer|dragon ball|mario/i],['cel',/celular|whatsapp|\bapp\b|tiktok/i],['futbol',/futbol|estadio|\bgol\b/i],['comida',/comida|come[sn]?\b|postre|antojito|guisado|fruta|pan\b/i]];
const qTh=q=>{for(const[k,r]of QTH)if(r.test(q.q))return k;return ''};
function nextQ(){const bl=new Set(LSx.get('j-black',[])),es=evEsp(),ok=i=>!bl.has(DB.r[i].q)&&(CFG.gamer!==0||DB.r[i].c!=='gamer')&&(!DB.r[i].g||DB.r[i].g===GR.cur)&&evQOk(DB.r[i],es);let pool=DB.r.map((q,i)=>i).filter(i=>!G.used.includes(i)&&ok(i));
  /* que no salga una que ya vio alguien de los que están (cada celular recuerda las suyas); si ya no hay, se vale repetir */
  /* que no salga una que ya salió con este grupo (en cualquiera de sus pantallas) ni una de las que ya se quitaron */
  {const gx=grExcl(),f1=pool.filter(i=>!gx.has(qid(DB.r[i].q)));if(f1.length)pool=f1}
  {const sn=new Set();NH.P.forEach(p=>{if(p.seen&&(p.team>=0))p.seen.forEach(x=>sn.add(x))});const fresh=pool.filter(i=>!sn.has(qid(DB.r[i].q)));if(fresh.length)pool=fresh}
  /* partida Especial (evento de temporada): primero las del evento, y ahí sí se valen varias del mismo tema */
  if(es){const f=pool.filter(i=>DB.r[i].ev===es);if(f.length)pool=f}
  if(!es){const ut=new Set(G.used.map(i=>DB.r[i]&&qTh(DB.r[i])).filter(Boolean)),f=pool.filter(i=>{const t=qTh(DB.r[i]);return !t||!ut.has(t)});if(f.length)pool=f}
  if(!pool.length){G.used=[];pool=DB.r.map((q,i)=>i).filter(ok)}const i=pool[Math.floor(Math.random()*pool.length)];G.used.push(i);saveG();return DB.r[i]}
function ctl(mode){const c=$('#ctl');
  c.innerHTML=mode==='fl'?`<button class="l2-b" type="button" data-a="flskip">⏭ Saltar la Ronda Relámpago</button>`
  :mode==='end'?`<button class="l2-b l2-gd big" type="button" data-a="again">🎉 Otra partida</button><button class="l2-b" type="button" data-a="sala">Sala y equipos</button>`
  :mode==='idle'?`<button class="l2-b l2-gd big" type="button" data-a="start">🎡 Empezar la ronda</button><button class="l2-b" type="button" data-a="sala">Sala y equipos</button>`
  :mode==='play'?`<button class="l2-b l3-x big" type="button" data-a="x">✕ Error</button><button class="l2-b" type="button" data-a="swap">⇄ Cambiar turno</button><button class="l2-b l2-tl" type="button" data-a="buzz">Botones otra vez</button>`
  :mode==='steal'?`<button class="l2-b l3-x big" type="button" data-a="x">✕ Falló el robo</button>`
  :mode==='done'?`<button class="l2-b" type="button" data-a="rest">Destapar las que faltan</button>${lastRound()?'<button class="l2-b l2-gd big" type="button" data-a="end">🏆 ¡Ver quién ganó!</button>':'<button class="l2-b l2-gd big" type="button" data-a="next">⏭ Siguiente ronda</button>'}<button class="l2-b l2-gh" type="button" data-a="new">Nueva partida</button>`
  :`<button class="l2-b l2-gh" type="button" data-a="skip">Cambiar la pregunta</button>`}
function closeAll(){F.tok++;clearWarn();if(R&&R.chat)chatEnd(false);if(R&&R.hud)hudEnd();if(R)R.silP=null;clearBZ();nhCancel();closeAsk();if(R)clearGrace();hideSay();const b=$('#bz');b.hidden=true;$('#bzc').hidden=true;const w=$('#wov');if(!w.hidden){w.hidden=true;rimIdle(false)}document.body.classList.remove('ovl','steal');stIdle()}
function startRound(skip,fq){ac();loadSounds();closeAll();
  const q=fq||nextQ();R={q,n:Math.min(q.a.length,Math.max(4,7-(G.ri%4))),m:skip&&R?R.m:0,bank:0,ctl:-1,x:0,rev:[],phase:'wheel'};G.st.t.forEach(x=>x.cur=0);
  rnLabel();setTurn(-1);qReset();ckReset();drawBoard();drawX();bankShow();MUS.sync();
  /* desempate: muerte súbita (sin ruleta) */
  if(G.sd){R.sd=true;R.m=1;R.phase='q';ctl('q');bankShow();$('#mult').hidden=true;$('#rn').textContent='Desempate';nhInfo('⚡ ¡Desempate! Muerte súbita',scoreLine());
    cinta('¡DESEMPATE!','Muerte súbita: gana la respuesta más alta del tablero','c-pink');note('Muerte súbita: el que gane el botón contesta una vez; luego el otro equipo. Gana la respuesta más arriba del tablero.');T(2800,qReveal);return}
  if(skip&&R.m){R.phase='q';ctl('q');T(500,qReveal);return}
  $('#mult').hidden=true;nhInfo(`Ronda ${G.ri+1}`,scoreLine());
  if(!CFG.wheel){R.m=1;R.phase='q';ctl('q');bankShow();T(700,qReveal);return}
  ctl('wheel');wOpen();wheelWho()}
/* después de los botones: el equipo que ganó contesta y corre el reloj */
function ctlStart(t,cara){if(!R)return;R.ctl=t;R.phase='play';R.order=orderFor(t,F.wuid);R.ai=cara&&R.order.length>1?1:0;setTurn(t);ctl('play');nhInfo(`Contestan ${losN(t)}`,scoreLine());
  note('Toquen la ficha de la respuesta correcta, o ✕ Error. Al tercer error, el otro equipo puede robar.');T(450,turnStart)}
function bzFinish(){if(BZ.st!=='card')return;BZ.st='off';clearTimeout(BZ.cardT);const t=F.turn;F.tok++;bzClose();if(BZ.net)NH.phase='idle';NH.only=null;
  if(R&&R.caraP&&F.wuid&&R.caraP.includes(F.wuid)){const u=F.wuid;T(300,()=>caraBegin(u));return}
  /* falta en el cara a cara: el otro equipo se queda con el turno */
  if(R&&R.caraP){R.caraDone=1;R.caraP=null;G.caraN=(G.caraN|0)+1;saveG()}T(300,()=>ctlStart(t))}
let armNew=0;
function newGame(){const now=Date.now();if(now-armNew>4000){armNew=now;toast('Toca “Nueva partida” otra vez para empezar de cero (los puntos se borran).');return}
  resetG();[0,1].forEach(t=>{$('#ts'+t).dataset.v=0;$('#ts'+t).textContent=0});startRound()}

/* ===================== EVENTOS ===================== */
document.addEventListener('pointerdown',()=>{ac();loadSounds()},{capture:true});
$('#wauto').addEventListener('click',()=>{ac();loadSounds().then(wAuto)});
$('#wok').addEventListener('click',wClose);
halves().forEach(h=>{h.addEventListener('pointerdown',e=>{e.preventDefault();if(BZ.net){if(meTap(+h.dataset.t,h,e.timeStamp,e.pointerType)){h.classList.add('press');later(200,()=>h.classList.remove('press'));return}if(BZ.st==='card'&&performance.now()-BZ.cardAt>900)bzFinish();return}h.classList.add('press');bzPress(+h.dataset.t,e.timeStamp)});['pointerup','pointercancel','pointerleave'].forEach(k=>h.addEventListener(k,()=>{if(!BZ.net)h.classList.remove('press')}))});
$('#bzc').addEventListener('pointerdown',()=>{if(BZ.st==='card'&&performance.now()-BZ.cardAt>900)bzFinish()});
$('#bzx').addEventListener('pointerdown',e=>e.stopPropagation());
$('#bzx').addEventListener('click',()=>{F.tok++;nhCancel();bzClose();closeAsk();hideSay();if(R){R.phase='q';ctl('play')}note('Botones cerrados. Toquen “Botones otra vez” cuando quieran.')});
$('#clk').addEventListener('click',()=>{ac();loadSounds().then(()=>{if(R&&(R.phase==='play'||R.phase==='steal')&&!CK.run)turnStart()})});
$('#salab').addEventListener('click',openLobby);
$('#lobok').addEventListener('click',()=>{try{entStart()}catch(e){}$('#lobby').hidden=true;ac();loadSounds();if(!R){const rs=rLoad();if(rs){restoreRound(rs);return}/* la partida pasada ya terminó: empieza una nueva */if(G.ended){resetG();[0,1].forEach(t=>{$('#ts'+t).dataset.v=0;$('#ts'+t).textContent=0})}else if(G.fin===G.ri){G.ri++;saveG()}
  /* al empezar la partida: por qué premio se juega */
  const go=()=>{if(G.ri===0&&!G.sc[0]&&!G.sc[1]&&CFG.prize){cinta('🎁 ¡SE JUEGA POR UN PREMIO!',CFG.prize,'c-pink');nhInfo('🎁 Se juega por: '+CFG.prize,'');T(2700,startRound)}else startRound()};
  /* v76: al empezar una partida nueva, la presentación de equipos (j_show.js) */
  if(G.ri===0&&!G.sc[0]&&!G.sc[1]&&typeof presRun==='function')presRun(go);else go()}});
$('#lteams').addEventListener('click',e=>{const b=e.target.closest('.tav');if(b)openSheet(+b.dataset.t)});
$('#avgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;AV[SHEET]=b.dataset.av;LSx.set('bt-av',AV);nhSetAv(AV);drawTeamAvs();openSheet(SHEET);drawLobby();play(SY.pick);loadOneAnimal(AV[SHEET])});
$('#avclose').addEventListener('click',()=>{$('#avsheet').hidden=true});
$('#avsheet').addEventListener('click',e=>{if(e.target.id==='avsheet')$('#avsheet').hidden=true});
$('#rule').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;FOUL=b.dataset.r==='foul';LSx.set('bt-foul',FOUL);nhSetFoul(FOUL);drawLobby();play(SY.pick)});
$('#musb').addEventListener('click',()=>{const on=S.music==='no';S.music=on?'baja':'no';LSx.set('j-mus',S.music);$('#musb').setAttribute('aria-pressed',String(on));ac();loadSounds().then(()=>MUS.sync())});
document.addEventListener('click',e=>{const tl=e.target.closest('#board .tile');if(tl){ac();loadSounds().then(()=>{if(!R)return;const i=+tl.dataset.i;
    if(R.phase==='play'||R.phase==='steal')reveal(i);else if(R.phase==='done')reveal(i,true);else toast('Primero salen la pregunta y los botones.')});return}
  const a=e.target.closest('#ctl [data-a]');if(!a)return;ac();loadSounds().then(()=>{const k=a.dataset.a;
    if(k==='start')startRound();else if(k==='sala')openLobby();else if(k==='x')strike();else if(k==='swap'){if(R&&R.phase==='play'){R.ctl=1-R.ctl;setTurn(R.ctl);play(SY.pick);closeAsk('Cambiaron el turno');clearGrace();hideSay();ckReset();R.order=orderFor(R.ctl,null);R.ai=0;T(500,turnStart);nhInfo(`Contestan ${losN(R.ctl)}`,scoreLine())}}
    else if(k==='buzz'){ckReset();buzzOpen()}else if(k==='rest')revealRest();else if(k==='next'){G.ri++;saveG();startRound()}else if(k==='new')newGame();else if(k==='end')showEnd();else if(k==='flskip')flEnd(true);else if(k==='again'){finHide();resetG();[0,1].forEach(t=>{$('#ts'+t).dataset.v=0;$('#ts'+t).textContent=0});if(typeof presRun==='function')presRun(()=>startRound());else startRound()}else if(k==='skip'){if(R&&R.phase!=='play'&&R.phase!=='steal'&&R.phase!=='done')startRound(true)}})});
addEventListener('keydown',e=>{if(!$('#bz').hidden&&!BZ.net){if(/^[aqz]$/i.test(e.key))bzPress(0);else if(/^[lpm]$/i.test(e.key))bzPress(1)}else if(!$('#wov').hidden&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(WH.res)wClose();else wAuto()}});
new ResizeObserver(()=>marquee($('#marq'))).observe($('#marq'));
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=later(150,()=>{if(!$('#wov').hidden){wFace();wRim()}})});
function loadOneAnimal(){}
/* arranque */
S.music=LSx.get('j-mus','baja');$('#musb').setAttribute('aria-pressed',String(S.music!=='no'));
NH.av=AV.slice();NH.foul=FOUL;
wInit();ckBuild();ckReset();drawTeamAvs();scoreShow();[0,1].forEach(t=>{$('#ts'+t).dataset.v=G.sc[t];$('#ts'+t).textContent=G.sc[t]});drawBoard();qReset0();ctl('idle');stInit();
try{document.fonts.load('40px "Lilita One"')}catch(e){}
note('Escaneen el QR con los celulares para tener un botón cada quien, o jueguen con los botones de esta pantalla.');
/* la vitrina sola (vitsolo=1: la abre el celular para ver un set) no abre sala ni se conecta */
if(!/[?&]vitsolo=1/.test(location.search)){nhOpen();openLobby()}
window.__j={G,F,NH,BZ,CK,WH,CFG,get R(){return R},vm:()=>viewMsg()};

/* ===================== DESEMPATE: MUERTE SÚBITA =====================
   Si al final van empatados: una pregunta. El que gane el botón contesta una vez; si atina la #1, gana.
   Si no, el otro equipo contesta una vez: gana quien tenga la respuesta más arriba. Si nadie atina, otra pregunta. */
function sdStart(){G.sd=1;saveG();startRound(false)}
function sdHit(i){if(R.phase==='steal'){const w=R.sdA!=null&&R.sdA<i?R.ctl:1-R.ctl;T(1500,()=>award(w,w===R.ctl?'¡Su respuesta estaba más arriba!':'¡Atinaron una más arriba!'));return}
  if(i===0){T(1500,()=>award(R.ctl,'¡La #1! Ganan el desempate'));return}R.sdA=i;T(1900,startSteal)}
function sdMiss(){if(R.phase==='steal'){if(R.sdA!=null)T(1300,()=>award(R.ctl,'¡No la superaron!'));else T(1500,()=>{cinta('¡NADIE ATINÓ!','Va otra pregunta','c-pink');T(2400,()=>startRound(false))});return}
  R.sdA=null;T(1500,startSteal)}

/* tocar el estado de la sala cuando dice «Reconectando»: reconecta ya, probando otro servidor */
$('#lobstat').addEventListener('click',()=>{let d=$('#netlog');if(d){d.remove();return}if(!NH.net)return;d=document.createElement('div');d.id='netlog';d.className='j-netlog';
  const draw=()=>{d.innerHTML=`<b>Conexión de esta pantalla</b> <small>${esc(APPV)} · ${esc(window.__navVer?__navVer():'')}</small><p class="j-bzf">${esc(bzFairTxt())}</p><pre>${esc(NH.net.log.join('\n')||'—')}</pre><div><button type="button" class="l2-b" data-nl="re">🔄 Reconectar con otro servidor</button><button type="button" class="l2-b" data-nl="x">Cerrar</button></div>`};draw();
  d.addEventListener('click',e=>{const b=e.target.closest('[data-nl]');if(!b)return;if(b.dataset.nl==='re'){NH.net.switchTo(NH.net.bi+1);toast('Reconectando con otro servidor…');later(400,draw)}else d.remove()});
  document.body.appendChild(d);const t=setInterval(()=>{if(!d.isConnected)clearInterval(t);else draw()},2000)});
