/* ===================== ENTREGA 2 (v76): PRESENTACIÓN DE EQUIPOS Y FINAL DE PARTIDA =====================
   Muestra aprobada: fuente/rediseno/entrega2.html (con el cambio del dueño: en el final, MVP y SVP en vez del podio de 3).
   - Presentación (presRun): al empezar una partida nueva (¡Listo, a jugar! o «Jugar otra vez»), unos 8 a 10 s:
     «Esta noche se enfrentan…», cada equipo con todas sus tarjetas a la vez (animalito con aura, nombre, título y los 2
     datos de «Mi tarjeta»), VS y, si alguien ganó la partida pasada, corona de «Campeones vigentes». Luego ¡A JUGAR!
   - Final (finPlay): antes del resumen de siempre (#fin): MVP y SVP con sus auras e iconos animados, y luego los momentos
     destacados que sí hubo (unos 4 s cada uno): el divertido, el robo más grande, el más rápido y la mejor respuesta.
     Los números salen tal cual de la partida (finData en j_stats.js): el robo suma justo lo que dice, la respuesta lleva
     su lugar y sus puntos de la encuesta.
   - Las dos se pueden saltar (longStart: el anfitrión o si votan todos). En teles viejas y modo ligero: sin rayitos, sin
     confeti ni partículas, solo aparecen y se van.
   - Todo se dibuja en un escenario de 1280×720 que se escala a la pantalla (#shw, encima de todo menos el botón Saltar).
   - localStorage j-e2 = 0 las apaga (lo usan las pruebas que no son de esto; ver pinprueba.py). */
var SHW={run:0,fin:null,fp:null};
const shOn=()=>LSx.get('j-e2',1)!==0;
const shLite=()=>document.documentElement.classList.contains('lite')||RM();
const SHSTOP={};
const shW=(run,ms)=>new Promise((ok,no)=>setTimeout(()=>run===SHW.run?ok():no(SHSTOP),ms));
const shR=(a,b)=>a+Math.random()*(b-a),SHRC=['#ff2d8a','#1fd1c1','#ffb627','#7a5cff','#35e08a','#fff5f8'];
function shAn(e,k,o){if(!e||!e.animate)return null;o=Object.assign({fill:'forwards',easing:'ease-out'},o);if(k.length>2){const ez=o.easing;o.easing='linear';k=k.map(f=>Object.assign({easing:ez},f))}try{return e.animate(k,o)}catch(er){return null}}
function shMk(host,html,css){const e=document.createElement('i');e.className='sh-pt';e.innerHTML=html||'';if(css)e.style.cssText+=css;host.appendChild(e);return e}
function shEl(host,html){const t=document.createElement('div');t.innerHTML=html.trim();const e=t.firstChild;host.appendChild(e);[].forEach.call(e.querySelectorAll('.tit-x'),x=>titFit(x));return e}
const shAv=(id,a,sz,ms)=>`<i class="sh-av${auraCls(a)}${ms?msCls({a,ms}):''}"${sz?` style="width:${sz}px;height:${sz}px;--sz:${sz}px"`:''}>${avSVG(id)}</i>`;
function shFit(){const o=$('#shw');if(!o||o.hidden)return;const k=Math.min(innerWidth/1280,innerHeight/720);o.firstChild.style.transform=`translate(${Math.round((innerWidth-1280*k)/2)}px,${Math.round((innerHeight-720*k)/2)}px) scale(${k})`}
function shStage(){let o=$('#shw');if(!o){o=document.createElement('div');o.id='shw';o.innerHTML='<div class="sh-st"></div>';document.body.appendChild(o);window.addEventListener('resize',shFit)}
  o.hidden=false;o.classList.toggle('sh-lt',shLite());o.firstChild.innerHTML='';shFit();return o.firstChild}
function shClose(){SHW.run++;const o=$('#shw');if(o){o.hidden=true;o.firstChild.innerHTML='';const p=$('#shpic');if(p)p.remove()}}
function shShake(){if(shLite())return;const s=$('#shw .sh-st');if(s)shAn(s,[{marginLeft:'0px',marginTop:'0px'},{marginLeft:'-9px',marginTop:'6px'},{marginLeft:'8px',marginTop:'-5px'},{marginLeft:'-5px',marginTop:'4px'},{marginLeft:'0px',marginTop:'0px'}],{duration:450,fill:'none'})}
function shConf(st,n,ms){if(shLite())return;for(let i=0;i<n;i++){const e=shMk(st,'',`width:${shR(7,12)}px;height:${shR(10,16)}px;background:${SHRC[i%6]};border-radius:2px;z-index:20`),x=shR(0,1280);
  shAn(e,[{transform:`translate(${x}px,-30px) rotate(0deg)`},{transform:`translate(${x+shR(-120,120)}px,760px) rotate(${shR(300,900)}deg)`}],{duration:shR(ms*.6,ms),delay:shR(0,ms*.6),easing:'cubic-bezier(.3,.2,.6,1)'})}}
const shSnd=(n,v)=>{try{sfr(n,v)}catch(e){}};

/* ===== PRESENTACIÓN ===== */
function presRun(cb){const o=$('#shw');if(o&&!o.hidden&&SHW.pres)return;let d=null;try{if(shOn())d=presData()}catch(e){d=null}
  if(!d||!d.teams.some(t=>t.P.length)){cb();return}
  let done=false;const fin=()=>{if(done)return;done=true;SHW.pres=0;shClose();longEnd();cb()};
  SHW.pres=1;const st=shStage(),run=++SHW.run;longStart('pres',fin);
  presPlay(st,d,run).then(fin,e=>{if(e!==SHSTOP)fin()})}
function presCard(p,c){const md=(p.md||[]).map(x=>`<div class="sh-d"><strong${String(x.v).length>4?' class="sh-l"':''}>${x.e} ${esc(x.v)}</strong><small>${esc(x.n)}</small></div>`).join('');
  return `<div class="sh-pc" style="width:${c.w}px;height:${c.h}px">${shAv(p.av,p.au,c.a,p.ms)}<b>${esc(p.n)}</b><span class="sh-tt">${p.ti?`<span class="${p.tc}">${p.tid?titH(p.tid,'«'+p.ti+'»',c.sm?1:0):'«'+esc(p.ti)+'»'}</span>`:''}</span>${md}</div>`}
function presSide(tm,k){const P=tm.P.slice(0,8),N=Math.max(1,P.length),cols=N<=3?N:N<=6?Math.ceil(N/2):4,rows=Math.ceil(N/cols),
    w=Math.min(N===1?220:200,Math.floor(518/cols)-12),h=Math.floor(436/rows)-12,a=rows>1?Math.min(70,w-40):Math.min(126,w-34),c={w,h,a,sm:rows>1};
  const cards=P.length?P.map(p=>presCard(p,c)).join(''):`<div class="sh-pc" style="width:${w}px;height:${h}px">${shAv(tm.av,-1,a)}<b>${esc(tm.n)}</b><span class="sh-tt"></span></div>`;
  return `<div class="sh-side ${k?'sh-R':'sh-L'}${rows>1?' sh-c2':''}" style="--tc:${tm.c};opacity:0"><h2><i>${avSVG(tm.av)}</i><span>${esc(tm.n)}</span><small>${tm.P.length===1?'1 JUGADOR':tm.P.length+' JUGADORES'}</small></h2><div class="sh-cards">${cards}</div></div>`}
async function presPlay(st,d,run){const lt=shLite(),t0=performance.now(),at=ms=>shW(run,Math.max(0,ms-(performance.now()-t0)));
  if(!lt)for(let i=0;i<14;i++){const e=shEl(st,`<i class="sh-streak" style="top:${shR(40,680)}px;width:${shR(160,420)}px;background:linear-gradient(90deg,transparent,${['#ff2d8a','#1fd1c1','#ffb627'][i%3]},transparent)"></i>`);
    shAn(e,[{transform:'translateX(-500px)',opacity:0},{transform:'translateX(300px)',opacity:1,offset:.4},{transform:'translateX(1500px)',opacity:0}],{duration:shR(900,1500),delay:shR(0,900),easing:'ease-in-out'})}
  const it=shEl(st,`<div class="sh-intro">${'Esta noche se enfrentan…'.split(' ').map(w=>`<span>${w}&nbsp;</span>`).join('')}</div>`);shSnd('grow',.5);
  it.querySelectorAll('span').forEach((s,i)=>shAn(s,lt?[{opacity:0},{opacity:1}]:[{transform:'translateY(40px) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:200+i*170,easing:'cubic-bezier(.2,1.4,.4,1)'}));
  await at(1500);shAn(it,lt?[{opacity:1},{opacity:0}]:[{transform:'none',opacity:1},{transform:'translateY(-290px) scale(.45)',opacity:0}],{duration:420,easing:'ease-in'});
  const hd=shEl(st,'<div class="sh-hdr">ESTA NOCHE SE ENFRENTAN</div>');shAn(hd,[{opacity:0},{opacity:1}],{duration:400,delay:300});
  const sides=d.teams.map((tm,k)=>shEl(st,presSide(tm,k)));
  const enter=k=>{const s=sides[k],dx=lt?(k?60:-60):(k?700:-700),c=d.teams[k].c;shSnd('peg',.45);
    shAn(s,[{transform:`translateX(${dx}px)`,opacity:0},{transform:`translateX(${-dx*.03}px)`,opacity:1,offset:.75},{transform:'none',opacity:1}],{duration:650,easing:'cubic-bezier(.2,.8,.3,1)'});
    if(lt)return;
    s.querySelectorAll('.sh-pc').forEach((cd,i)=>{shAn(cd,[{transform:'translateY(60px) scale(.85)',opacity:0},{transform:'none',opacity:1}],{duration:520,delay:280+i*60,easing:'cubic-bezier(.2,1.3,.4,1)'});
      shAn(cd.querySelector('.sh-av'),[{transform:'scale(.2)'},{transform:'scale(1.15)',offset:.6},{transform:'none'}],{duration:600,delay:420+i*60})});
    shAn(s,[{boxShadow:`0 0 0 0 ${c}`},{boxShadow:`0 0 40px 6px ${c}`,offset:.3},{boxShadow:`0 0 14px 0 ${c}`}],{duration:1300,delay:350})};
  await at(1750);enter(0);await at(3400);enter(1);
  await at(5000);const vs=shEl(st,'<div class="sh-vs"><i></i><b>VS</b></div>');shSnd('top1',.6);
  shAn(vs.querySelector('b'),lt?[{opacity:0},{opacity:1}]:[{transform:'scale(3.2) rotate(-12deg)',opacity:0},{transform:'scale(.92) rotate(3deg)',opacity:1,offset:.6},{transform:'scale(1) rotate(0deg)',opacity:1}],{duration:420,easing:'cubic-bezier(.5,0,.6,1)'});
  if(!lt){shAn(vs.querySelector('i'),[{transform:'scale(.2)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(1.6)',opacity:0}],{duration:800,delay:250});
    setTimeout(shShake,260);for(let i=0;i<22;i++){const a=i/22*Math.PI*2,e=shMk(st,'',`width:8px;height:8px;border-radius:50%;background:${SHRC[i%3]};z-index:31;box-shadow:0 0 8px ${SHRC[i%3]}`);
      shAn(e,[{transform:'translate(636px,346px)',opacity:1},{transform:`translate(${636+Math.cos(a)*shR(150,240)}px,${346+Math.sin(a)*shR(120,200)}px)`,opacity:0}],{duration:700,delay:260,easing:'cubic-bezier(.1,.8,.3,1)'})}}
  let goAt=6600;
  if(d.champ===0||d.champ===1){await at(5900);const cs=sides[d.champ];shSnd('medf',.3);goAt=8200;
    const cw=shEl(cs,'<div class="sh-crown">👑</div>');shAn(cw,lt?[{opacity:0},{opacity:1}]:[{transform:'translateY(-160px) rotate(-30deg)',opacity:0},{transform:'translateY(6px) rotate(8deg)',opacity:1,offset:.6},{transform:'rotate(-12deg)',opacity:1}],{duration:700,easing:'cubic-bezier(.3,1.4,.5,1)'});
    const rb=shEl(cs,'<div class="sh-champ">👑 CAMPEONES VIGENTES</div>');shAn(rb,[{transform:'translateX(-50%) scale(.3)',opacity:0},{transform:'translateX(-50%) scale(1.12)',opacity:1,offset:.6},{transform:'translateX(-50%) scale(1)',opacity:1}],{duration:500,delay:350});
    if(!lt){shAn(cs,[{boxShadow:'0 0 14px 0 #ffb627'},{boxShadow:'0 0 70px 14px #ffd36b',offset:.4},{boxShadow:'0 0 30px 4px #ffb627'}],{duration:1400,delay:300});
      for(let i=0;i<16;i++){const e=shMk(cs,'✦',`color:#ffd36b;font-size:${shR(14,26)}px;z-index:7`),x=shR(20,550),y=shR(-10,540);shAn(e,[{transform:`translate(${x}px,${y}px) scale(0)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.2)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y-20}px) scale(.3)`,opacity:0}],{duration:900,delay:500+shR(0,700)})}}}
  await at(goAt);sides.concat([vs,hd]).forEach(x=>shAn(x,lt?[{opacity:1},{opacity:.15}]:[{opacity:1,filter:'blur(0px)'},{opacity:.15,filter:'blur(3px)'}],{duration:400}));
  const go=shEl(st,'<div class="sh-go">¡A JUGAR!</div>');shSnd('pts',.8);
  shAn(go,[{transform:'scale(.4)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.4},{transform:'scale(1)',opacity:1,offset:.75},{transform:'scale(1.6)',opacity:0}],{duration:1200,delay:150,easing:'cubic-bezier(.2,1.2,.4,1)'});
  await at(goAt+1300)}

/* ===== FINAL: MVP Y SVP, Y LOS MOMENTOS DESTACADOS ===== */
{const f3=finStart;finStart=function(){const r=f3.apply(this,arguments);try{SHW.fin=R&&R.fin&&shOn()?{f:R.fin,d:finData()}:null}catch(e){SHW.fin=null}return r}}
/* v92 (lo pidió el dueño: «sigue saliendo el final viejo además del nuevo»): el final nuevo ES el final. El de antes (corona,
   animalitos, medallas y momentos) ya no sale en la tele: después del MVP, el SVP y los momentos queda el CIERRE (finCierre:
   quién ganó, el marcador, el premio, la foto de los campeones y los botones de siempre en #fin). Con el final nuevo apagado
   (j-e2=0) o sin nada que contar, sale directo el cierre. La foto que llega a media función sale en una esquina (finPicStage)
   y luego en grande en el cierre. (ver.html, la pantalla del juego dentro del celular, sigue con su final de antes: j_fin.js.) */
const finPlaying=()=>SHW.fp!=null&&SHW.fp===SHW.run&&!!$('#shw')&&!$('#shw').hidden;
{finShow=function(f){if(finPlaying())return;const x=SHW.fin;if(x&&x.f===f){SHW.fin=null;if(x.d.pod.length||x.d.hl.length){finPlay(f,x.d,()=>finCierre(f,1));return}}return finCierre(f)}}
/* si se empieza otra partida (o se cierra el final) mientras corre la función, se quita también la función */
{const fh0=finHide;finHide=function(){if(finPlaying()){SHW.fp=null;shClose()}return fh0.apply(this,arguments)}}
function finPicSync(){const h=$('#finpich');if(h)h.hidden=!$('#finpic').hidden}
function finCierre(f,after){const box=$('#fin');if(!box||!f)return;const was=!box.hidden,w=f.w,sc=f.sc||[0,0];box.hidden=false;
  if(f!==FINPICF){$('#finpic').hidden=true;$('#finpicimg').removeAttribute('src')}finPicSync();
  box.classList.toggle('tie',w<0);box.style.setProperty('--tc',w>=0?TCOL[w]:'#ff2d8a');
  $('#finw').textContent=w<0?'¡Empate!':`¡Ganaron ${losN(w)}!`;
  $('#finsc').innerHTML=[0,1].map(t=>`<span class="${w===t?'w':''}" style="--c:${TCOL[t]}">${esc(NAMES[t])} <b>${sc[t]|0}</b></span>`).join('<i aria-hidden="true">·</i>');
  const pz=$('#finpz');pz.hidden=!(f.prize&&w>=0);$('#finpzt').textContent=f.prize||'';
  if(was)return;sfr('pts',.5);
  if(!shLite()){shAn($('.j-fin-in',box),[{opacity:0,transform:'scale(.92) translateY(26px)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.2,.9,.3,1.1)',fill:'none'});if(!after)confetti()}}
/* la foto de los campeones mientras corre el final nuevo: se queda prendida en una esquina hasta el cierre */
function finPicStage(img,by){if(!finPlaying())return false;const o=$('#shw');let p=$('#shpic');
  if(!p){p=document.createElement('figure');p.id='shpic';p.className='sh-pic';p.innerHTML='<img alt="Foto de los campeones"><figcaption><b>📸 ¡Los campeones!</b><small></small></figcaption>';o.appendChild(p)}
  p.querySelector('img').src=img;p.querySelector('small').textContent='Foto de '+String(by||'los ganadores').slice(0,14);
  if(!shLite())shAn(p,[{opacity:0,transform:'rotate(-14deg) scale(.4)'},{opacity:1,transform:'rotate(6deg) scale(1.06)',offset:.7},{opacity:1,transform:'rotate(4deg) scale(1)'}],{duration:700,easing:'cubic-bezier(.3,1.4,.5,1)'});
  return true}
function finPlay(f,d,after){let done=false;const end=()=>{if(done)return;done=true;SHW.fp=null;shClose();longEnd();after()};
  const st=shStage(),run=++SHW.run;SHW.fp=run;longStart('fin',()=>end(true));
  /* si la foto llegó antes de que empezara la función, sale en su esquina */
  if(FINPICF===f&&$('#finpicimg').getAttribute('src'))setTimeout(()=>{try{finPicStage($('#finpicimg').src,($('#finpicby').textContent||'').replace(/^📸 Foto de /,''))}catch(e){}},700);
  (async()=>{if(d.pod.length)await finPod(st,d,run);for(let i=0;i<d.hl.length;i++)await finHl(st,d,i,run)})().then(()=>end(false),e=>{if(e!==SHSTOP)end(false);else if(SHW.fp===run)SHW.fp=null})}
async function finPod(st,d,run){st.innerHTML='';const lt=shLite(),w=d.w,tc=w>=0?TCOL[w]:'#ff2d8a',t0=performance.now(),at=ms=>shW(run,Math.max(0,ms-(performance.now()-t0)));
  const bn=shEl(st,`<div class="sh-ban" style="--tc:${tc}">${w<0?'¡EMPATE!':`¡GANARON ${esc(losN(w)).toUpperCase()}!`}</div>`);
  shAn(bn,lt?[{opacity:0},{opacity:1}]:[{transform:'translateY(-80px) scale(1.4)',opacity:0},{transform:'translateY(4px) scale(.98)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:600,easing:'cubic-bezier(.2,1.3,.4,1)'});
  const[a,b]=d.sc,sc=shEl(st,`<div class="sh-score">${esc(d.names[0])} <b${w===0?' class="sh-w"':''} style="--tc:${TCOL[0]}">${a}</b> · <b${w===1?' class="sh-w"':''} style="--tc:${TCOL[1]}">${b}</b> ${esc(d.names[1])}</div>`);shAn(sc,[{opacity:0},{opacity:1}],{duration:400,delay:400});
  shSnd('medf',.25);shConf(st,70,3200);
  const two=d.pod.length>1,pod=shEl(st,'<div class="sh-pod"></div>');let mpl=null;
  d.pod.forEach((p,k)=>{const mvp=p.r==='MVP',H=mvp?170:110,sz=mvp?170:128,X=two?(k?300:0):150,tcol=TCOL[p.tm>=0?p.tm:0];
    const stp=shEl(pod,`<div class="sh-step${mvp?' sh-mvp':''}" style="left:${X}px;height:${H}px"><em>${p.r}</em><small>${p.pts} ${p.pts===1?'punto':'puntos'}</small></div>`);
    shAn(stp,lt?[{opacity:0},{opacity:1}]:[{transform:'scaleY(0)'},{transform:'scaleY(1.06)',offset:.7},{transform:'scaleY(1)'}],{duration:500,delay:600+k*200,easing:'cubic-bezier(.2,1,.4,1)'});
    const pl=shEl(pod,`<div class="sh-pl" style="left:${X}px;top:${648-H-sz-124}px">${shAv(p.av,p.au,sz)}<b>${esc(p.n||d.names[p.tm]||'')}</b><span class="${p.tc||''}">${p.ti?(p.tid?titH(p.tid,'«'+p.ti+'»',1):'«'+esc(p.ti)+'»'):''}</span><small style="color:${tcol}">${esc(d.names[p.tm]||'')}</small>${p.why?`<i class="sh-why">${esc(p.why)}</i>`:''}</div>`);if(mvp)mpl=pl;
    shAn(pl,lt?[{opacity:0},{opacity:1}]:[{transform:'translateY(-260px)',opacity:0},{transform:'translateY(10px)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:650,delay:1150+k*200,easing:'cubic-bezier(.3,1.2,.5,1)'});
    if(!lt)shAn(pl.querySelector('.sh-av'),[{transform:'none'},{transform:`translateY(${mvp?-18:-10}px) rotate(${k%2?4:-4}deg)`},{transform:'none'}],{duration:mvp?620:760,delay:2000+k*120,iterations:5,easing:'ease-in-out',fill:'none'})});
  setTimeout(()=>{if(SHW.run===run)shConf(st,50,2600)},1800);
  /* el poder «MVP» de quien quedó MVP (j_pow.js): sale cuando su tarjeta ya cayó, y el final lo espera */
  let pw=null;if(SHW.pwMv&&mpl){const f=SHW.pwMv;SHW.pwMv=null;pw=at(2100).then(()=>SHW.run===run?f(mpl,st):null).catch(()=>{})}
  await at(5500);if(pw){await pw;await at(0)}}
function shTile(n,txt,pts,css){const L=String(txt).length;return `<div class="sh-tile" style="${css||''}"><span class="sh-n">${n}</span><span class="sh-tx" style="font-size:${L>22?24:L>15?30:36}px">${esc(txt)}</span><span class="sh-p">${pts}</span></div>`}
function shQ(q,css){return `<div class="sh-lab sh-q" style="${css}">«${esc(q)}»</div>`}
async function finHl(st,d,i,run){st.innerHTML='';const o=d.hl[i],lt=shLite(),n=d.hl.length,tm=o.tm>=0?o.tm:0,nm=o.n||d.names[tm]||'',
    K={fun:['😂 El momento divertido','#ff5fa8'],robo:['💰 El robo más grande','#ffb627'],fast:['⚡ El más rápido en el botón','#1fd1c1'],one:['⭐ La mejor respuesta','#a78bfa']}[o.k];
  const c=shEl(st,`<div class="sh-hl" style="--hc:${K[1]}"><div class="sh-k">MOMENTOS DESTACADOS · <i>${i+1} DE ${n}</i></div><h3>${K[0]}</h3><div class="sh-who">${shAv(o.av,o.au,190)}<b>${esc(nm)}</b><small style="color:${TCOL[tm]}">${esc(d.names[tm]||'')}</small></div><div class="sh-art"></div></div>`);
  shAn(c,lt?[{opacity:0},{opacity:1}]:[{transform:'translateX(500px) rotate(4deg)',opacity:0},{transform:'translateX(-14px)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:550,easing:'cubic-bezier(.2,.9,.3,1)'});
  if(!lt)shAn(c.querySelector('.sh-who .sh-av'),[{transform:'scale(.3)'},{transform:'scale(1.12)',offset:.6},{transform:'none'}],{duration:600,delay:250});
  const A=c.querySelector('.sh-art'),w=ms=>shW(run,ms);
  if(o.k==='fun'){const L=String(o.txt).length,bub=shEl(A,`<div class="sh-bub" style="opacity:0;font-size:${L>24?28:L>14?36:46}px"><small>«${esc(o.q)}»</small><span></span></div>`);
    shAn(bub,[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:350,delay:300,easing:'cubic-bezier(.2,1.4,.4,1)'});
    await w(650);const sp=bub.querySelector('span');if(lt)sp.textContent=o.txt;else for(let k=1;k<=o.txt.length;k++){sp.textContent=o.txt.slice(0,k);await w(Math.max(25,Math.min(55,1000/o.txt.length)))}
    await w(350);const x=shEl(A,'<div class="sh-xx">✕</div>');shSnd('peg',.6);shAn(x,[{transform:'scale(2.6) rotate(-20deg)',opacity:0},{transform:'scale(.9) rotate(4deg)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.5,0,.6,1)'});setTimeout(shShake,200);
    if(!lt)for(let k=0;k<14;k++){const e=shMk(A,['😂','🤣','🙈'][k%3],`font-size:${shR(28,46)}px`),x0=shR(20,520);shAn(e,[{transform:`translate(${x0}px,420px) scale(.5)`,opacity:0},{transform:`translate(${x0+shR(-30,30)}px,${shR(60,240)}px) scale(1)`,opacity:1,offset:.6},{transform:`translate(${x0+shR(-40,40)}px,${shR(-20,60)}px) scale(.9)`,opacity:0}],{duration:1600,delay:shR(0,900)})}
    await w(2300)}
  else if(o.k==='robo'){const t=tm,sc=o.sc||[0,0],to=sc[t]+o.pts;
    if(o.q)shEl(A,shQ(o.q,'left:0;top:-14px'));
    const box=k=>shEl(A,`<div class="sh-sc2" style="--c:${TCOL[k]};left:${k?370:0}px;top:262px"><small>${esc(d.names[k]||'')}</small><b>${sc[k]}</b></div>`),bx=[box(0),box(1)];
    if(o.ans){const tl=shEl(A,shTile(o.ans.i+1,o.ans.txt,o.ans.pts,'left:40px;top:30px;opacity:0'));shAn(tl,[{transform:'rotateX(90deg)',opacity:0},{transform:'none',opacity:1}],{duration:400,delay:200})}
    const lb=shEl(A,`<div class="sh-big" style="left:0;width:550px;text-align:center;top:122px;font-size:64px;opacity:0">+${o.pts}</div>`),sub=shEl(A,`<div class="sh-lab" style="left:0;width:550px;text-align:center;top:206px;opacity:0">${o.m>1?`Todo el tablero, ×${o.m}`:'Todo lo que llevaba el tablero'}</div>`);
    await w(800);shAn(lb,[{transform:'scale(.4)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,1.4,.4,1)'});shAn(sub,[{opacity:0},{opacity:1}],{duration:300,delay:200});
    if(!lt)for(let k=0;k<18;k++){const e=shMk(A,'<i class=coin></i>','font-size:30px');shAn(e,[{transform:'translate(250px,140px) scale(.6)',opacity:1},{transform:`translate(${t?shR(330,380):shR(150,200)}px,${shR(180,230)}px) scale(1.1)`,opacity:1,offset:.5},{transform:`translate(${t?450:70}px,300px) scale(.6)`,opacity:.2}],{duration:900,delay:200+k*45,easing:'ease-in-out'})}
    const nb=bx[t].querySelector('b');for(let k=0;k<=20;k++){nb.textContent=Math.round(sc[t]+(to-sc[t])*k/20);await w(lt?20:55)}nb.textContent=to;shSnd('pts',.7);
    shAn(bx[t],[{transform:'scale(1)'},{transform:'scale(1.15)',offset:.4},{transform:'scale(1)'}],{duration:450,fill:'none'});
    if(o.flip)shEl(A,'<div class="sh-lab" style="left:0;width:550px;text-align:center;top:392px">¡Le dio la vuelta al marcador! 🔄</div>');
    await w(1700)}
  else if(o.k==='fast'){const b=shEl(A,`<div class="sh-btn"><svg width="200" height="200" viewBox="0 0 200 200"><ellipse cx="100" cy="150" rx="90" ry="34" fill="#2a1238"/><ellipse cx="100" cy="140" rx="90" ry="34" fill="#3c1d52"/>${Array.from({length:16},(_,k)=>{const a=k/16*Math.PI*2;return `<circle cx="${(100+Math.cos(a)*80).toFixed(1)}" cy="${(140+Math.sin(a)*28).toFixed(1)}" r="4" fill="#1fd1c1"/>`}).join('')}<g class="sh-cup"><ellipse cx="100" cy="118" rx="66" ry="26" fill="#0e8f84"/><path d="M34 118 v-30 a66 26 0 0 1 132 0 v30 a66 26 0 0 1 -132 0z" fill="#1fd1c1"/><ellipse cx="100" cy="88" rx="66" ry="26" fill="#5ff0e2"/></g></svg></div>`);
    await w(500);shAn(b.querySelector('.sh-cup'),[{transform:'none'},{transform:'translateY(20px)',offset:.3},{transform:'translateY(14px)'}],{duration:400});shSnd('bz',.5);
    const t=shEl(A,`<div class="sh-big sh-time" style="left:0;width:560px;text-align:center;top:250px;opacity:0">${(o.ms/1000).toFixed(2)} s</div>`);shAn(t,[{transform:'scale(.4)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:420,delay:200,easing:'cubic-bezier(.2,1.4,.4,1)'});
    if(!lt)for(let k=0;k<12;k++){const a=shR(-Math.PI,0),e=shMk(A,'','width:4px;height:22px;border-radius:3px;background:#5ff0e2;box-shadow:0 0 8px #1fd1c1');shAn(e,[{transform:`translate(280px,150px) rotate(${a+Math.PI/2}rad)`,opacity:1},{transform:`translate(${280+Math.cos(a)*170}px,${150+Math.sin(a)*110}px) rotate(${a+Math.PI/2}rad)`,opacity:0}],{duration:600,delay:520})}
    if(o.by!=null&&o.by>0)shEl(A,`<div class="sh-lab" style="left:0;width:560px;text-align:center;top:364px">Le ganó a todos por ${(o.by/1000).toFixed(2)} s</div>`);
    await w(2900)}
  else if(o.k==='one'){if(o.q)shEl(A,shQ(o.q,'left:40px;top:0'));
    const tl=shEl(A,shTile(1,o.txt,o.pts,'left:40px;top:62px'));const tx=tl.querySelector('.sh-tx'),pp=tl.querySelector('.sh-p');tx.style.opacity=0;pp.style.opacity=0;
    await w(500);shAn(tl,[{transform:'rotateX(0deg)'},{transform:'rotateX(90deg)',offset:.5},{transform:'rotateX(0deg)'}],{duration:500,fill:'none'});await w(250);tx.style.opacity=1;pp.style.opacity=1;shSnd('top1',.6);
    shAn(tl,[{boxShadow:'inset 0 0 0 3px #ffd36b,0 0 0 0 #ffd36b'},{boxShadow:'inset 0 0 0 3px #ffd36b,0 0 50px 10px #ffd36b',offset:.4},{boxShadow:'inset 0 0 0 3px #ffd36b,0 0 20px 2px #ffd36b'}],{duration:1200});
    if(!lt)for(let k=0;k<16;k++){const e=shMk(A,'✦',`color:${['#ffd36b','#fff','#a78bfa'][k%3]};font-size:${shR(16,30)}px`),x=shR(40,520),y=shR(20,170);shAn(e,[{transform:`translate(${x}px,${y}px) scale(0)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.2)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y-20}px) scale(.3)`,opacity:0}],{duration:900,delay:shR(0,900)})}
    shEl(A,'<div class="sh-big" style="left:40px;top:186px;font-size:56px;white-space:nowrap">¡La #1 de la encuesta!</div>');
    shEl(A,`<div class="sh-lab" style="left:40px;top:280px">La más votada: ${o.pts} de cada 100 personas</div>`);
    await w(2900)}
  shAn(c,lt?[{opacity:1},{opacity:0}]:[{transform:'none',opacity:1},{transform:'translateX(-600px) rotate(-4deg)',opacity:0}],{duration:420,easing:'ease-in'});await w(430)}
window.__j.show={presRun:cb=>presRun(cb||(()=>{})),fin:d=>finPlay({meds:[],mo:[]},d,()=>{}),get on(){const o=$('#shw');return !!o&&!o.hidden},stage:()=>{const o=$('#shw');return o?o.firstChild:null}};
