/* ===================== DIARIO: razones para volver (plan grande, dic 2026) =====================
   Celular. Va después de app.js y usa lo que app.js le presta en window.__bt.
   - Misiones diarias (3) y semanales (3): miden cuánto subió un contador del perfil (PF.c) desde que empezó el día/semana
     (bases en PF.mi). Dan fichas, puntos del pase y a veces una estampa.
   - Pase de temporada gratis (un pase por mes, 30 niveles): puntos en PF.c.pxp (se suman entre aparatos).
   - Pregunta del día (QDQ en eventos.js): da fichas y racha; cada 7 días seguidos, premio grande. Lo que contestó tu grupo
     se ve con el servidor propio (/cuenta/dia y /cuenta/diaver, con la llave del grupo que da la tele).
   - Estampas (las piezas de las colecciones): ya no se venden; caen en misiones, la racha, la pregunta del día y a veces
     al terminar una partida. Las repetidas se cambian por monedas.
   - Eventos (eventos.js): regalo por entrar cada día (fechas chicas); misiones, racha, ficha de evento y secreto (grandes).
   - Cumpleaños (solo día y mes), avisos inteligentes (sw.js) y lo que se le manda a la tele en «x» (hello/me).
   Lo que se guarda: PF.mi (bases; gana el aparato más nuevo), PF.rw (premios ya dados), PF.qd (respuestas), PF.bd. */
(function(){'use strict';
const B=window.__bt;if(!B||!B.PF)return;
const PF=B.PF,LS=B.LS,$=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const later=(ms,f)=>setTimeout(f,ms),RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite=()=>document.documentElement.classList.contains('lite');
const O=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
PF.mi=O(PF.mi);PF.rw=O(PF.rw);PF.qd=O(PF.qd);if(typeof PF.bd!=='string'||!/^\d\d-\d\d$/.test(PF.bd))delete PF.bd;
const today=()=>shopDay(evToday()),month=()=>today().slice(0,7);
const weekKey=()=>{const d=evToday(),m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-((d.getDay()+6)%7),12);return 'S'+shopDay(m)};
const dayAdd=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return shopDay(d)};
const cAdd=(k,n)=>{PF.c[k]=(+PF.c[k]||0)+(n==null?1:n)};
const save=()=>B.pfSave();

/* ===================== MISIONES ===================== */
const MK={games:{e:'🎮',t:n=>`Juega ${n} partida${n>1?'s':''}`},wins:{e:'🏆',t:n=>`Gana ${n} partida${n>1?'s':''}`},hits:{e:'🎯',t:n=>`Atina ${n} respuestas`},
  ones:{e:'🥇',t:n=>`Atina la respuesta #1 ${n} ${n>1?'veces':'vez'}`},bz:{e:'🔘',t:n=>`Gana el botón ${n} ${n>1?'veces':'vez'}`},steals:{e:'💰',t:n=>`Haz ${n} robo${n>1?'s':''}`},
  qd:{e:'📅',t:n=>n>1?`Contesta ${n} preguntas del día`:'Contesta la pregunta del día'},fmg:{e:'⚡',t:n=>n>1?`Juega ${n} Rondas Relámpago`:'Juega una Ronda Relámpago'},
  evg:{e:'🎄',t:n=>`Juega ${n} partidas Especiales`},evd:{e:'📆',t:n=>`Juega ${n} días distintos del evento`}};
const MD=[['games',2,40],['games',3,60],['hits',6,40],['hits',10,60],['ones',2,50],['bz',3,40],['bz',5,60],['wins',1,50],['wins',2,80],['steals',1,60],['qd',1,30],['fmg',1,40]];
const MW=[['games',10,200],['wins',5,220],['hits',35,220],['ones',10,200],['bz',15,200],['steals',4,220],['qd',5,150],['fmg',4,180]];
const XP={md:40,mw:150,me:80,game:25,win:15,qd:20,q7:100};
function evDays(k){return Object.keys(PF.rw).filter(x=>x.startsWith('evd:'+k+':')).map(x=>x.split(':')[2]).sort()}
const val=k=>{if(k==='evd'){const e=evNow();return e?evDays(evKey(e)).length:0}return +PF.c[k]||0};
const snap=()=>{const o={};Object.keys(MK).forEach(k=>o[k]=val(k));return o};
const pick=(L,seed,n)=>{const r=shopRng(seed),pool=L.slice(),out=[],used=new Set();while(out.length<n&&pool.length){const x=pool.splice(Math.floor(r()*pool.length),1)[0];if(used.has(x[0]))continue;used.add(x[0]);out.push(x)}return out};
function roll(){const mi=PF.mi,d=today(),w=weekKey(),m=month();let ch=0;
  if(mi.d!==d){mi.d=d;mi.bd=snap();ch=1}if(mi.w!==w){mi.w=w;mi.bw=snap();ch=1}if(mi.pm!==m){mi.pm=m;mi.pb=+PF.c.pxp||0;ch=1}
  const e=evNow();if(e&&e.big){const k=evKey(e);if(mi.ek!==k){mi.ek=k;mi.be=snap();ch=1}}
  if(ch)save();chRoll()}
function missions(){roll();const mi=PF.mi,uid=(B.P&&B.P.uid)||'x',L=[];
  pick(MD,'md:'+mi.d+':'+uid,3).forEach(([k,n,c])=>L.push({id:'md:'+mi.d+':'+k,g:'md',k,n,c,xp:XP.md,b:O(mi.bd)[k]}));
  pick(MW,'mw:'+mi.w+':'+uid,3).forEach(([k,n,c])=>L.push({id:'mw:'+mi.w+':'+k,g:'mw',k,n,c,xp:XP.mw,b:O(mi.bw)[k]}));
  const e=evNow();if(e&&e.big&&e.msn)e.msn.forEach((x,i)=>L.push({id:'me:'+mi.ek+':'+i,g:'me',k:x.k,n:x.n,c:x.c,xp:XP.me,it:x.it,t:x.t,b:x.k==='evd'?0:O(mi.be)[x.k]}));
  L.forEach(x=>{const b=x.b==null?val(x.k):x.b;x.p=Math.max(0,Math.min(x.n,val(x.k)-b));x.done=!!PF.rw[x.id];x.t=x.t||MK[x.k].t(x.n);x.e=MK[x.k].e});return L}
let CHK=0;
function check(){if(CHK)return;CHK=1;try{roll();const got=[];
  missions().forEach(x=>{if(x.done||x.p<x.n)return;PF.rw[x.id]=Date.now();got.push(x);B.coinAdd(x.c);cAdd('pxp',x.xp);
    let extra='';if(x.it&&!PF.own[x.it]){PF.own[x.it]=1;const it=itemOf(x.it);extra=it?` · ${it.n}`:''}
    const est=x.g==='mw'||Math.random()<(x.g==='me'?.5:.15)?stDrop('misión'):null;if(est)extra+=` · 🧩 ${est.n}`;
    if(x.g==='me')tokRoll('m');
    B.UNQ.push({id:'mis',r:x.g==='md'?1:x.g==='mw'?2:3,ic:'✅',lab:x.g==='md'?'¡Misión del día!':x.g==='mw'?'¡Misión de la semana!':'¡Misión del evento!',n:x.t,d:'¡Cumplida!',x:`+${x.c} <i class=coin></i> · +${x.xp} ⭐ del pase${extra}`})});
  /* se redibuja solo si algo cambió (así no se borra lo que estés escribiendo); el globito de «Retos» siempre */
  evStreak();const pn=passCheck(),cc=chCheck();if(got.length){save();B.unlNext()}else save();if(got.length||pn||cc)draw();else hiDia();notifPrep()}finally{CHK=0}}

/* ===================== SETS CON CADENA DE MISIONES (v91: «Papupistan», SETCH en eventos.js) =====================
   Una misión a la vez: la siguiente se abre cuando terminaste la anterior y ya llegó su día (una nueva cada 3 días). Cada una
   cuenta desde que se abrió para ti (base en PF.mi.ch[id].b) y da su pieza del set. Del día «shop» al último, las piezas
   1 a «buy» que falten se compran aquí mismo. */
const chOpen=(S,i)=>dayAdd(S.a,i*S.every);
const chOn=S=>{const d=today();return d>=S.a&&d<=S.b};
function chSt(S){PF.mi.ch=O(PF.mi.ch);const st=PF.mi.ch[S.id]=O(PF.mi.ch[S.id]);st.i=Math.max(0,Math.min(S.msn.length,+st.i||0));
  while(st.i<S.msn.length&&PF.rw['ch:'+S.id+':'+st.i]){st.i++;st.b=null}return st}
function chRoll(){let ch=0;for(const id in SETCH){const S=SETCH[id];if(!chOn(S))continue;const st=chSt(S);if(st.i<S.msn.length&&!st.b&&today()>=chOpen(S,st.i)){st.b=snap();ch=1}}if(ch)save()}
function chCur(S){const st=chSt(S);if(st.i>=S.msn.length)return null;const x=S.msn[st.i],open=!!st.b&&today()>=chOpen(S,st.i);
  return{S,i:st.i,id:'ch:'+S.id+':'+st.i,k:x.k,n:x.n,c:x.c,it:x.it,t:x.t,e:(MK[x.k]||{}).e||S.e,open,from:chOpen(S,st.i),p:open?Math.max(0,Math.min(x.n,val(x.k)-(+st.b[x.k]||0))):0}}
function chGive(key){if(PF.own[key])return '';PF.own[key]=1;try{if(key.slice(0,3)==='pw:'&&typeof pwGot==='function')pwGot(PF,key)}catch(e){}
  const pw=key.slice(0,3)==='pw:'&&typeof PWRM!=='undefined'&&PWRM[key.slice(3)];if(pw)return `Poder «${pw.n}»`;const it=itemOf(key);return it?it.n:''}
function chCheck(){let got=0;for(const id in SETCH){const S=SETCH[id];if(!chOn(S))continue;let x;while((x=chCur(S))&&x.open&&x.p>=x.n){
    PF.rw[x.id]=Date.now();B.coinAdd(x.c);const nm=chGive(x.it),st=chSt(S);st.b=null;chRoll();got++;
    B.UNQ.push({id:'mis',r:x.i>=5?5:4,ic:S.e,lab:`¡Misión ${x.i+1} de ${S.msn.length} de ${S.n}!`,n:x.t,d:'¡Cumplida!',x:`+${x.c} <i class=coin></i>${nm?' · '+nm:''}`})}}
  if(got){save();B.unlNext()}return got}
function chBuy(id,i){const S=SETCH[id];if(!S||i>=S.buy)return;const d=today();if(d<S.shop||d>S.b){B.toast('Todavía no se puede comprar');return}
  const key=S.msn[i].it;if(PF.own[key])return;if((PF.coin||0)<S.price){B.toast(`Te faltan ${S.price-(PF.coin||0)} <i class=coin></i>`);return}
  PF.coin-=S.price;const nm=chGive(key);save();try{B.coinDraw()}catch(e){}B.toast(`¡Listo! Ya tienes ${nm}`);draw()}
function chHTML(){let h='';for(const id in SETCH){const S=SETCH[id];if(!chOn(S))continue;const x=chCur(S),d=today(),shop=d>=S.shop&&d<=S.b,nOwn=S.msn.filter(z=>PF.own[z.it]).length;
    const nm=k=>{if(k.slice(0,3)==='pw:'){const p=typeof PWRM!=='undefined'&&PWRM[k.slice(3)];return p?'Poder «'+p.n+'»':k}const it=itemOf(k);return it?it.n:k};
    const dd=s2=>{const[y,m,dy]=s2.split('-').map(Number);return dy+' de '+MESES[m-1]};
    h+=`<section class="dia-card dia-ch"><h3>${S.e} Misiones ${esc(S.n)} <small>${nOwn} de ${S.msn.length} piezas · hasta el ${dd(S.b)}</small></h3>
      <p class="dia-s">El set del mes: el poder de cámara lenta con ecos verdes. Una misión a la vez; se abre una nueva cada ${S.every} días.</p>
      <ol class="dia-chl">${S.msn.map((z,i)=>{const done=!!PF.rw['ch:'+id+':'+i],cur=x&&x.i===i,own=!!PF.own[z.it];
        return `<li class="${done||own?'ok':cur?'cur':'lk'}"><b>${i+1}</b><span><em>${esc(nm(z.it))}</em><small>${esc(z.t)}${cur?(x.open?` · ${x.p} de ${x.n}`:` · se abre el ${dd(x.from)}`):''}</small>${cur&&x.open?bar(x.p,x.n):''}</span>`+
          (done||own?'<i>✅</i>':shop&&i<S.buy?`<button type="button" class="ghost sm" data-chbuy="${id}:${i}"><i class=coin></i> ${S.price}</button>`:`<i>${cur?'🔓':'🔒'}</i>`)+`</li>`}).join('')}</ol>
      ${shop?`<p class="dia-s">Para que nadie se quede sin él: hasta el ${dd(S.b)} las piezas 1 a ${S.buy} que te falten se compran aquí. El aura y el poder, solo con misiones.</p>`:`<p class="dia-s">Del ${dd(S.shop)} al ${dd(S.b)}, las piezas 1 a ${S.buy} que te falten también se podrán comprar.</p>`}</section>`}
  return h}
/* ===================== PASE DEL MES (gratis; uno por mes, cada uno con su tema: PSTEMA y PSETS en tienda.js) =====================
   30 niveles de 120 ⭐. Fichas en todos (de 60 a 200; antes de «Retos» eran de 45 a 185) y una estampa cada 5. Los meses con
   premios propios (PSETS) dan sus piezas en sus niveles: solo en ese pase (no se venden y no vuelven) y, si la casilla de la
   pieza está vacía, se pone sola. Los meses sin premios propios siguen con los títulos de siempre en los niveles 10, 20 y 30
   (si ya lo tenías, +150). Las fichas de cada nivel se anotan en PF.rw['ps:'+mes+':'+nivel] y la pieza aparte en 'pp:…' (así
   quien ya cobró las fichas de ese nivel antes de «Retos» también recibe su pieza). El animalito exclusivo (todavía sin dibujo)
   se guarda en PF.rw['pav:'+mes] para dárselo cuando exista. */
const PXL=120,PMAX=30;
const pcoin=l=>Math.round((60+(l-1)*140/(PMAX-1))/5)*5;
const PTIT={10:'ti:ti_pase1',20:'ti:ti_pase2',30:'ti:ti_pase3'};
function passOf(m){const S=psSetOf(m),L=[];for(let l=1;l<=PMAX;l++){const r={l,c:pcoin(l)};if(l%5===0)r.est=1;
    if(S){if(typeof S[l]==='string'&&itemOf(S[l])){r.it=S[l];r.big=1}if(S.av&&S.av.l===l){r.av=S.av.n;r.big=1;r.avid=S.av.id&&typeof AVM!=='undefined'&&AVM[S.av.id]&&AVM[S.av.id].art?S.av.id:''}}else if(PTIT[l])r.it=PTIT[l];L.push(r)}return L}
const pxp=()=>Math.max(0,(+PF.c.pxp||0)-(+PF.mi.pb||0)),plv=()=>Math.min(PMAX,Math.floor(pxp()/PXL));
/* después de un rescate de perfil sus contadores viejos llegan de golpe: las misiones y el pase cuentan desde ahora (lo ya
   cobrado se respeta: el pase se queda en el nivel más alto que ya cobró este mes) para que no se cobren solos (dic 2026) */
function rebase(){roll();const mi=PF.mi,s=snap(),mx=o=>{const r=Object.assign({},s);if(o&&typeof o==='object')for(const k in r)r[k]=Math.max(r[k],+o[k]||0);return r};
  mi.bd=mx(mi.bd);mi.bw=mx(mi.bw);if(mi.ek)mi.be=mx(mi.be);
  let top=0;for(let l=1;l<=PMAX;l++)if(PF.rw['ps:'+mi.pm+':'+l])top=l;mi.pb=Math.max(+mi.pb||0,(+PF.c.pxp||0)-top*PXL);save()}
window.__diaRebase=rebase;
/* la pieza nueva se pone sola si esa casilla está vacía */
const PSEQ={bu:'bu',wr:'w',ti:'t',fo:'fo',au:'a',ce:'ce',hz:'h',sk:'sk',ac:'ac'};
function wearNew(key){const[g,id]=String(key).split(':'),e=PSEQ[g];if(!e||!PF.eq)return false;const v=PF.eq[e];if(!(v===''||v==null||v===-1))return false;
  PF.eq[e]=id;PF.eq=eqClean(PF.eq);if(PF.eq[e]!==id)return false;try{B.drawMe()}catch(x){}try{B.meSend()}catch(x){}return true}
/* el animalito del nivel 30: se da al llegar y, a quien llegó antes de que estuviera dibujado (PF.rw['pav:'+mes]), en cuanto existe */
function pavGive(m,l,cx){const S=psSetOf(m),id=S&&S.av&&S.av.id;if(!id||typeof AVM==='undefined'||!AVM[id]||!AVM[id].art||PF.own['av:'+id])return;
  PF.own['av:'+id]=1;const T=psTema(m),mes=MESES[+String(m).slice(5,7)-1]||'';
  B.UNQ.push({id:'pase',r:6,ic:'🎁',lab:`¡Completaste el ${T.p}!`,n:S.av.n,d:`Nivel ${l} · animalito exclusivo del pase de ${mes}`,x:(cx||'')+'Búscalo en tus animalitos'})}
function passCheck(){roll();Object.keys(PF.rw).forEach(k=>{if(k.slice(0,4)==='pav:'){const m=k.slice(4),S=psSetOf(m);if(S&&S.av)pavGive(m,S.av.l,'')}});const m=PF.mi.pm,lv=plv(),T=psTema(m),mes=MESES[+String(m).slice(5,7)-1]||'';let n=0;const sum={L:[],c:0,x:''};
  /* en un nivel grande primero sale su premio y después la estampa (stDrop enseña su aviso en cuanto cae) */
  passOf(m).forEach(r=>{if(r.l>lv)return;const id='ps:'+m+':'+r.l,late=r.big&&!PF.rw['pp:'+m+':'+r.l];let x='',fresh=false;
    if(!PF.rw[id]){PF.rw[id]=Date.now();n++;fresh=true;B.coinAdd(r.c);
      if(r.est&&!late){const s=stDrop('pase');if(s)x+=` · 🧩 ${s.n}`}
      if(r.it&&!r.big){if(!PF.own[r.it]){PF.own[r.it]=1;const it=itemOf(r.it);if(it)x+=` · 🏷️ ${it.n}`}else{B.coinAdd(150);x+=' · +150 <i class=coin></i> (ya tenías el título)'}}}
    if(late){PF.rw['pp:'+m+':'+r.l]=Date.now();n++;const cx=fresh?`+${r.c} <i class=coin></i>${x} · `:'';
      if(r.it){const it=itemOf(r.it),had=!!PF.own[r.it];PF.own[r.it]=1;const on=!had&&wearNew(r.it);
        B.UNQ.push({id:'pase',r:Math.min(5,((it&&it.r)||3)+1),ic:T.e,lab:`¡Premio del ${T.p}!`,n:it?pnm(r.it):'Premio',d:`Nivel ${r.l} · solo en el pase de ${mes}`,x:cx+(had?'Ya lo tenías':on?'✨ Ya te lo pusimos':'Búscalo en el vestidor')})}
      if(r.av){PF.rw['pav:'+m]=Date.now();if(r.avid)pavGive(m,r.l,r.it?'':cx);else B.UNQ.push({id:'pase',r:6,ic:'❔',lab:`¡Completaste el ${T.p}!`,n:r.av,d:'Muy pronto: todavía lo estamos dibujando',x:(r.it?'':cx)+'Ya quedó guardado: te llega en cuanto esté listo'})}
      if(fresh&&r.est)stDrop('pase');
      return}
    if(fresh){sum.L.push(r.l);sum.c+=r.c;sum.x+=x}});
  if(sum.L.length){const a=sum.L[0],z=sum.L[sum.L.length-1];
    B.UNQ.push({id:'pase',r:sum.L.some(l=>l%10===0)?4:sum.L.some(l=>l%5===0)?2:1,ic:T.e,lab:'¡Subiste de nivel en el pase!',n:a===z?'Nivel '+a:`Niveles ${a} a ${z}`,d:T.p,x:`+${sum.c} <i class=coin></i>${sum.x}`})}
  if(n){save();B.unlNext()}return n}
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
/* nombre del premio para el jugador ('ti:ti_duende' → «Título «Duende del Tablero»») */
function pnm(key){const it=itemOf(key);if(!it)return '';const g=String(key).split(':')[0];return g==='ti'?`Título «${it.n}»`:g==='ce'?it.n.replace(/^Entrada:\s*/,'Entrada '):it.n}
/* ¿subiste de nivel y no has visto el pase? (el globito de «Retos» y el puntito de la pestaña) */
const psSeen=()=>{const o=O(LS.get('bt-psv',{}));return o.m===PF.mi.pm?+o.l||0:0};
const psUnseen=()=>plv()>psSeen();

/* ===================== ESTAMPAS (piezas de las colecciones) ===================== */
const itemOf=k=>{const[g,id]=String(k).split(':');return shopGet(g,id)};
const EST=(()=>{const L=[];COLS.forEach(c=>c.it.forEach(k=>{const x=itemOf(k);if(x&&!L.some(y=>y.k===k))L.push({k,c:c.id,r:x.r,n:x.n})}));return L})();
/* peso por rareza: lo raro cae menos */
const EW=[6,4,3,2,1,.5,.3];
function stDrop(src,force){const pool=EST;if(!pool.length)return null;let t=pool.reduce((a,x)=>a+EW[x.r],0),r=Math.random()*t,x=pool[0];for(const y of pool){r-=EW[y.r];if(r<=0){x=y;break}}
  if(force)x=pool.find(y=>y.k===force)||x;const it=itemOf(x.k);if(!it)return null;const dup=!!PF.own[x.k];
  if(dup){const c=Math.max(20,Math.round(PRICE[it.r]*.25));B.coinAdd(c);cAdd('estd');toast(`🧩 Estampa repetida: ${it.n} → +${c} <i class=coin></i>`);return{n:it.n+' (repetida)',dup:1,k:x.k}}
  PF.own[x.k]=1;cAdd('estn');save();try{B.colCheck()}catch(e){}
  B.UNQ.push({id:'est',r:Math.min(5,it.r+1),ic:'🧩',lab:'¡Estampa nueva!',n:it.n,d:`De la colección «${(COLS.find(c=>c.id===x.c)||{}).n||''}» (${src})`,x:'Ya es tuya: búscala en el vestidor'});B.unlNext();return{n:it.n,k:x.k}}
function toast(m){try{B.toast(m)}catch(e){}}

/* ===================== EVENTOS ===================== */
function evStreak(){const e=evNow();if(!e||!e.big||!e.rch)return;const k=evKey(e),D=evDays(k);let n=0,d=today();if(!D.includes(d))d=dayAdd(d,-1);while(D.includes(d)){n++;d=dayAdd(d,-1)}
  e.rch.forEach(([dd,c,it])=>{const id='evr:'+k+':'+dd;if(n<dd||PF.rw[id])return;PF.rw[id]=Date.now();B.coinAdd(c);let x=`+${c} <i class=coin></i>`;if(it&&!PF.own[it]){PF.own[it]=1;const t=itemOf(it);if(t)x+=' · '+t.n}
    if(dd>=7){const s=stDrop('racha del evento');if(s)x+=` · 🧩 ${s.n}`}if(dd>=5)tokRoll('m');
    B.UNQ.push({id:'evr',r:dd>=10?4:dd>=7?3:2,ic:e.e,lab:'¡Racha del evento!',n:dd+' días seguidos',d:e.n,x})});return n}
const evStreakN=()=>{const e=evNow();if(!e||!e.big)return 0;const D=evDays(evKey(e));let n=0,d=today();if(!D.includes(d))d=dayAdd(d,-1);while(D.includes(d)){n++;d=dayAdd(d,-1)}return n};
/* ficha de evento: muy rara; da el artículo exclusivo (solo sale así) */
function tokRoll(src){const e=evNow();if(!e||!e.big||!e.tok||!e.item)return false;if(PF.own[e.item])return false;
  const p=(+e.tok[src]||0)*(evHot(e)?e.hotX||1:1),force=LS.get('ev-tokforce',0);if(!(force||Math.random()<p))return false;
  PF.own[e.item]=1;PF.rw['tok:'+evKey(e)]=Date.now();save();
  B.UNQ.push({id:'tok',r:6,ic:'🎟️',lab:'¡FICHA DE EVENTO!',n:e.itemN||'Artículo exclusivo',d:`La ficha más rara de «${e.n}». Casi nadie la saca.`,x:'Es tuya: ve a ponértela en el vestidor'});B.unlNext();return true}
/* regalos de las fechas chicas: uno por día */
function evGift(){const e=evNow();if(e&&e.hotGift){const h=evHot(e),id='eh:'+evKey(e)+':'+today();if(h&&!PF.rw[id]){PF.rw[id]=Date.now();B.coinAdd(e.hotGift);save();
    B.UNQ.push({id:'eg',r:3,ic:e.e,lab:`¡Feliz ${h}!`,n:e.n,d:'Hoy la ficha de evento cae 3 veces más fácil',x:`+${e.hotGift} <i class=coin></i>`});later(1500,B.unlNext)}}
  if(!e||!e.gift)return;const id='eg:'+evKey(e)+':'+today();if(PF.rw[id])return;PF.rw[id]=Date.now();
  const i=Math.min(e.gift.length-1,evDay(e)),c=e.gift[i];B.coinAdd(c);save();
  B.UNQ.push({id:'eg',r:i===e.gift.length-1?3:1,ic:e.e,lab:'¡Regalo del día!',n:e.n,d:i===e.gift.length-1?'¡El regalo grande del último día!':'Entra mañana por otro',x:`+${c} <i class=coin></i>`});later(1500,B.unlNext)}
/* el secreto del evento (Navidad: una piñata escondida; hay que pegarle 9 veces, como las 9 posadas) */
const EGGS=['#prof .prof-h','#shop .prof-h','#dia .prof-h','#hjugar'];
function eggPlace(){$$('.egg-pin').forEach(x=>x.remove());const e=evNow();if(!e||!e.egg)return;const k='egg:'+evKey(e);if(PF.rw[k])return;
  const r=shopRng('egg:'+today()+':'+((B.P&&B.P.uid)||''))(),host=$(EGGS[Math.floor(r*EGGS.length)]);if(!host)return;
  const b=document.createElement('button');b.type='button';b.className='egg-pin';b.setAttribute('aria-label','Piñata');b.textContent='🪅';b.dataset.n='0';
  if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(b);
  b.addEventListener('click',ev=>{ev.stopPropagation();const n=+b.dataset.n+1;b.dataset.n=n;if(!RM())b.animate([{transform:'rotate(0)'},{transform:'rotate(-25deg) scale(1.2)'},{transform:'rotate(18deg)'},{transform:'rotate(0)'}],{duration:350});
    if(n<9)return;PF.rw[k]=Date.now();B.coinAdd(e.egg.c);save();b.textContent='💥';later(600,()=>b.remove());
    B.UNQ.push({id:'egg',r:5,ic:'🥚',lab:'¡Encontraste el secreto!',n:'La piñata escondida',d:'Le diste sus 9 golpes, como las 9 posadas.',x:`+${e.egg.c} <i class=coin></i>`});B.unlNext();draw()})}

/* ===================== PREGUNTA DEL DÍA ===================== */
const GRK=()=>O(LS.get('bt-grk',{}));
function qdStreak(){let n=0,d=today();if(!PF.qd[d])d=dayAdd(d,-1);while(PF.qd[d]){n++;d=dayAdd(d,-1)}return n}
let QDV=null;
async function qdSend(a){a=String(a||'').trim().replace(/\s+/g,' ').slice(0,40);if(a.length<1)return;const d=today(),q=qdOf();if(PF.qd[d])return;
  PF.qd[d]=a;cAdd('qd');cAdd('pxp',XP.qd);B.coinAdd(20);save();let x='+20 <i class=coin></i> · +20 ⭐';
  if(Math.random()<.12){const s=stDrop('pregunta del día');if(s)x+=` · 🧩 ${s.n}`}tokRoll('q');
  const n=qdStreak();if(n>0&&n%7===0&&!PF.rw['qs:'+d]){PF.rw['qs:'+d]=Date.now();B.coinAdd(200);cAdd('pxp',XP.q7);const s=stDrop('racha de 7 días');x+=` · ¡Racha de ${n} días! +200 <i class=coin></i>`+(s?` · 🧩 ${s.n}`:'');save()}
  toast('📅 ¡Gracias por contestar! '+x);
  const g=grKeys();
  try{const r=await B.accPost('dia',{d,q:q.i,qt:q.q,a,n:PF.nm||(B.P&&B.P.name)||'',g});if(r&&Array.isArray(r.L)){QDV=r.L;if(g.length)QDR=d}}catch(e){}
  check();draw()}
/* dic 2026 (lo pidió el dueño): todos ven lo que contestó su grupo (los dos grupos juntos). Antes de contestar se ve quién ya
   contestó y, al contestar, qué dijeron. Si la tuya no está (contestaste antes de que la tele te diera la llave del grupo), se
   vuelve a mandar. Mientras «Hoy» está abierto se refresca cada 40 s. */
const grKeys=()=>Object.values(GRK()).filter(v=>typeof v==='string').slice(0,2);
let QDT=0,QDR='';
async function qdLoad(){const g=grKeys(),d=today();if(!g.length)return;try{const r=await B.accPost('diaver',{d,g});if(!r||!Array.isArray(r.L))return;QDV=r.L;
    const a=PF.qd[d];if(a&&!r.me&&QDR!==d){QDR=d;const q=qdOf();const r2=await B.accPost('dia',{d,q:q.i,qt:q.q,a,n:PF.nm||(B.P&&B.P.name)||'',g});if(r2&&Array.isArray(r2.L))QDV=r2.L}
    if(DT==='hoy'&&!$('#dia').hidden)draw()}catch(e){}
  clearTimeout(QDT);QDT=later(40000,()=>{if(!$('#dia').hidden)qdLoad()})}

/* ===================== CUMPLEAÑOS (solo día y mes) ===================== */
const isBday=()=>!!PF.bd&&PF.bd===today().slice(5);
function bdayCheck(){if(!isBday())return;const id='bday:'+today().slice(0,4);if(PF.rw[id])return;PF.rw[id]=Date.now();B.coinAdd(300);save();
  B.UNQ.push({id:'bday',r:4,ic:'🎂',lab:'¡Feliz cumpleaños!',n:PF.nm||'¡Hoy es tu día!',d:'Hoy tu tarjeta sale con marco especial y en la sala te cantan las mañanitas.',x:'+300 <i class=coin></i> de regalo'});later(1200,B.unlNext)}
function bdAsk(){if(PF.bd||LS.get('bt-bdno',0)||$('#bdask'))return;const box=document.createElement('div');box.className='bd-ask';box.id='bdask';box.setAttribute('role','dialog');
  const ms=MESES.map((m,i)=>`<option value="${String(i+1).padStart(2,'0')}">${m}</option>`).join(''),ds=Array.from({length:31},(_,i)=>`<option>${String(i+1).padStart(2,'0')}</option>`).join('');
  box.innerHTML=`<div class="bd-in"><b>🎂 ¿Cuándo es tu cumpleaños?</b><p>Ese día tu tarjeta sale con marco especial, te cantan las mañanitas en la sala y te llevas un regalo. Solo guardamos el día y el mes.</p><div class="bd-sel"><select id="bdd" aria-label="Día">${ds}</select><select id="bdm" aria-label="Mes">${ms}</select></div><div class="bd-b"><button type="button" class="big" id="bdok">Guardar</button><button type="button" class="ghost sm" id="bdno">Ahora no</button></div></div>`;
  document.body.appendChild(box);$('#bdok').onclick=()=>{PF.bd=$('#bdm').value+'-'+$('#bdd').value;save();box.remove();toast('🎂 ¡Listo! Te lo vamos a festejar.');bdayCheck();try{B.meSend()}catch(e){}};
  $('#bdno').onclick=()=>{LS.set('bt-bdno',Date.now());box.remove()}}

/* ===================== AVISOS INTELIGENTES (sw.js los muestra con «periodicsync») =====================
   Solo a quien entró en los últimos 2 días, máximo 1 al día, nunca de noche (9 a 21 h). Tipos: tienda nueva, cumpleaños
   y misión a punto de completarse (80 %). Este celular le deja al sw.js lo que necesita en la caché «bt-estado». */
async function notifPrep(){try{if(!('caches' in window))return;const L=missions().filter(x=>!x.done&&x.p/x.n>=.8&&x.p<x.n).map(x=>x.t);
  const st={last:Date.now(),on:!!LS.get('bt-notif',0),bd:PF.bd||'',mis:L.slice(0,2),day:today()};const c=await caches.open('bt-estado');await c.put('/__estado',new Response(JSON.stringify(st),{headers:{'content-type':'application/json'}}))}catch(e){}}
async function notifOn(){try{if(!('Notification' in window)){toast('Este celular no deja mandar avisos.');return}const p=await Notification.requestPermission();if(p!=='granted'){toast('Sin permiso para avisos.');return}
  LS.set('bt-notif',1);const r=await navigator.serviceWorker.ready;if(r.periodicSync){try{await r.periodicSync.register('bt-avisos',{minInterval:12*3600e3})}catch(e){}}
  else toast('Listo. (En este celular los avisos llegan solo con la app instalada.)');notifPrep();draw()}catch(e){toast('No se pudieron prender los avisos.')}}

/* ===================== LO QUE SE LE MANDA A LA TELE (hello/me) ===================== */
window.__btX=()=>{const o={};if(isBday())o.bd=1;const s=qdStreak();if(s)o.qs=s;const q=PF.qd[today()];if(q)o.qd=[qdOf().i,q];return o};
window.__btXm=m=>{if(m.k==='grk'&&typeof m.g==='string'&&/^[a-f0-9]{16,64}$/.test(m.g)&&(m.gi==='fam'||m.gi==='ami')){const g=GRK();if(g[m.gi]!==m.g){g[m.gi]=m.g;LS.set('bt-grk',g)}}
  if(window.__btXh&&window.__btXh[m.k])try{window.__btXh[m.k](m)}catch(e){}};
window.__btXh=window.__btXh||{};
/* al terminar una partida (aviso «gend» de la tele) */
window.__diaGend=v=>{v=v||{};roll();if(v.rd!=null&&v.rd<2)return;cAdd('pxp',XP.game+(v.won?XP.win:0));
  const e=evNow();if(e&&e.big){PF.rw['evd:'+evKey(e)+':'+today()]=1;if(v.ev===e.id)cAdd('evg');tokRoll('g')}
  if(Math.random()<.04)stDrop('fin de partida');save();check()};
window.__diaFm=()=>{cAdd('fmg');save();check()};
window.__diaChk=()=>{clearTimeout(window.__diaChk.t);window.__diaChk.t=setTimeout(check,400)};

/* ===================== IMAGEN PARA PRESUMIR (fin de partida, lista para WhatsApp: 1080×1350) =====================
   La tele manda {k:'fin'} con el podio (MVP/SVP) y los momentos; aquí se escoge TU mejor momento y se dibuja. */
let FINX=null;
window.__btXh.fin=m=>{FINX=m;later(400,bragBtn)};
function bragBtn(){const sh=$('#finphshare');if(!sh||$('#finphbrag'))return;const b=document.createElement('button');b.type='button';b.className='big finph-brag';b.id='finphbrag';b.textContent='🌟 Imagen para presumir';
  sh.parentNode.insertBefore(b,sh);b.addEventListener('click',async()=>{b.disabled=true;try{const u=await bragCard();await bragShare(u)}catch(e){toast('No se pudo armar la imagen.')}b.disabled=false})}
function bragPick(m){const me=(B.P&&B.P.uid)||'',my=(m.pod||[]).find(x=>x.uid===me),mine=(m.hl||[]).filter(x=>x.uid===me),t=B.P&&B.P.team;
  const H=k=>mine.find(x=>x.k===k);
  if(my&&my.r==='MVP')return{k:'mvp',o:my,big:'¡Fui el MVP!',sub:my.why||`${my.pts} puntos para mi equipo`};
  if(H('robo'))return{k:'robo',o:H('robo'),big:H('robo').flip?'¡Me robé la partida!':'¡El robo de la noche!',sub:`Me robé ${H('robo').pts} puntos${H('robo').ans?' con «'+H('robo').ans+'»':''}`};
  if(H('one'))return{k:'one',o:H('one'),big:'¡Le atiné a la #1!',sub:`«${H('one').txt}» · ${H('one').pts} puntos`};
  if(H('fast'))return{k:'fast',o:H('fast'),big:'¡El dedo más rápido!',sub:`${(H('fast').ms/1000).toFixed(2)} s en el botón`};
  if(my)return{k:'svp',o:my,big:'¡SVP de la partida!',sub:my.why||`${my.pts} puntos`};
  if(H('fun'))return{k:'fun',o:H('fun'),big:'¡El momento más divertido!',sub:`Contesté «${H('fun').txt}»`};
  const mvp=(m.pod||[]).find(x=>x.r==='MVP');if(m.w>=0&&m.w===t)return{k:'win',o:mvp||{n:B.P.name,av:B.myAvF()},big:'¡Ganamos!',sub:mvp?`MVP: ${mvp.n}`:''};
  return{k:'game',o:mvp||{n:B.P.name,av:B.myAvF()},big:mvp?'MVP de la noche':'¡Qué partidón!',sub:mvp?mvp.n+(mvp.why?' · '+mvp.why:''):''}}
const svgImg=s=>new Promise((ok,no)=>{s=String(s).replace(/<svg([^>]*)>/,(a,b)=>'<svg'+(/xmlns=/.test(b)?'':' xmlns="http://www.w3.org/2000/svg"')+b.replace(/\s(width|height)="[^"]*"/g,'')+' width="400" height="400">');const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});
async function bragCard(m){m=m||FINX;if(!m)throw 0;try{await document.fonts.load('60px "Lilita One"')}catch(e){}const W=1080,H=1350,c=document.createElement('canvas'),x=c.getContext('2d');c.width=W;c.height=H;
  const p=bragPick(m),N=m.names||['Turquesas','Dorados'],TC=['#3fe0cc','#ffc42e'];
  /* fondo «Rosa mexicano» con rayos */
  const g=x.createRadialGradient(W/2,560,60,W/2,560,900);g.addColorStop(0,'#5a1a72');g.addColorStop(.55,'#2a0f3a');g.addColorStop(1,'#14061c');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.translate(W/2,560);for(let i=0;i<24;i++){x.rotate(Math.PI/12);x.fillStyle=i%2?'rgba(255,45,138,.08)':'rgba(31,209,193,.06)';x.beginPath();x.moveTo(0,0);x.lineTo(-90,-1000);x.lineTo(90,-1000);x.fill()}x.restore();
  x.textAlign='center';x.fillStyle='#ffb627';x.font='92px "Lilita One",Rubik,sans-serif';x.fillText('100',W/2-210,128);x.fillStyle='#fff5f8';x.font='60px "Lilita One",Rubik,sans-serif';x.fillText('Familiares',W/2+70,108);x.fillStyle='#ff2d8a';x.font='44px "Lilita One",Rubik,sans-serif';x.fillText('dijeron',W/2+70,150);
  if(m.ev){x.fillStyle='#ffd23f';x.font='bold 30px Rubik,sans-serif';x.fillText(m.ev+(m.esp?' · partida Especial':''),W/2,205)}
  /* el animalito grande con su aro */
  const cy=530,R0=230;x.beginPath();x.arc(W/2,cy,R0+26,0,7);x.fillStyle='rgba(255,182,39,.18)';x.fill();x.lineWidth=14;x.strokeStyle=p.k==='mvp'||p.k==='win'?'#ffb627':'#ff2d8a';x.beginPath();x.arc(W/2,cy,R0+8,0,7);x.stroke();
  try{const im=await svgImg(avSVG(p.o.av||B.myAvF()));x.save();x.beginPath();x.arc(W/2,cy,R0,0,7);x.clip();x.drawImage(im,W/2-R0,cy-R0,R0*2,R0*2);x.restore()}catch(e){}
  const badge={mvp:'🏅 MVP',robo:'💰 ROBO',one:'🥇 LA #1',fast:'⚡ RAYO',svp:'🥈 SVP',fun:'😂 RISAS',win:'🏆',game:'🎉'}[p.k];
  x.fillStyle='#ff2d8a';x.beginPath();x.roundRect?x.roundRect(W/2-150,cy+R0-20,300,76,38):x.rect(W/2-150,cy+R0-20,300,76);x.fill();x.fillStyle='#fff';x.font='44px "Lilita One",Rubik,sans-serif';x.fillText(badge,W/2,cy+R0+34);
  x.fillStyle='#fff5f8';x.font='58px "Lilita One",Rubik,sans-serif';x.fillText(String(p.o.n||'').slice(0,16),W/2,cy+R0+128);
  x.fillStyle='#ffb627';x.font='88px "Lilita One",Rubik,sans-serif';const L=wrap(x,p.big,W-120);L.slice(0,2).forEach((l,i)=>x.fillText(l,W/2,cy+R0+240+i*92));
  let y=cy+R0+240+Math.min(2,L.length)*92-10;if(p.sub){x.fillStyle='#1fd1c1';x.font='bold 40px Rubik,sans-serif';wrap(x,p.sub,W-140).slice(0,2).forEach((l,i)=>x.fillText(l,W/2,y+i*50));y+=100}
  /* marcador */
  const by=H-170;[0,1].forEach(t=>{const cx=t?W*.73:W*.27;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect?x.roundRect(cx-210,by-60,420,120,24):x.rect(cx-210,by-60,420,120);x.fill();x.fillStyle=TC[t];x.font='bold 34px Rubik,sans-serif';x.fillText((m.w===t?'🏆 ':'')+String(N[t]).slice(0,14),cx,by-12);x.fillStyle='#fff';x.font='56px "Lilita One",Rubik,sans-serif';x.fillText(String(m.sc[t]),cx,by+46)});
  x.fillStyle='rgba(255,245,248,.6)';x.font='28px Rubik,sans-serif';x.fillText(new Date().toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'})+' · ¿Ustedes qué hubieran contestado?',W/2,H-36);
  return c.toDataURL('image/png')}
function wrap(x,t,max){const w=String(t).split(' '),L=[];let c='';w.forEach(p=>{const n=c?c+' '+p:p;if(x.measureText(n).width>max&&c){L.push(c);c=p}else c=n});if(c)L.push(c);return L}
async function bragShare(u){try{if(navigator.canShare){const b=await (await fetch(u)).blob(),f=new File([b],'100-familiares-presumir.png',{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'100 Familiares Dijeron'});return}}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=u;a.download='100-familiares-presumir.png';document.body.appendChild(a);a.click();a.remove()}
window.__brag={bragCard,bragPick,set(m){FINX=m}};

/* ===================== PANTALLA «HOY» ===================== */
let DT='hoy';
const bar=(p,n)=>`<span class="dia-bar"><i style="width:${Math.round(100*Math.min(1,p/n))}%"></i></span>`;
const misHTML=L=>L.map(x=>`<li class="dia-m${x.done?' ok':''}"><i aria-hidden="true">${x.e}</i><span><b>${esc(x.t)}</b>${bar(x.p,x.n)}<small>${x.done?'✅ ¡Cumplida!':x.p+' de '+x.n}</small></span><em>+${x.c} <i class=coin></i></em></li>`).join('');
/* lo que contestó el grupo: con tu respuesta ya dada se ve todo; antes, solo quién ya contestó */
function qdGrpHTML(a){const me=PF.nm||(B.P&&B.P.name)||'';
  if(!grKeys().length)return `<p class="dia-s">👨‍👩‍👧 Juega una partida en la tele de tu grupo y aquí vas a ver lo que contestaron los demás.</p>`;
  if(!QDV)return `<p class="dia-s">Cargando lo que dijo tu grupo…</p>`;
  const L=QDV.filter(x=>!(a&&x[0]===me&&x[1]===a));
  if(!L.length)return `<p class="dia-s">👀 Todavía nadie más de tu grupo contesta. ¡Diles!</p>`;
  if(!a)return `<p class="dia-s">👀 Ya contestaron: <b>${L.slice(0,12).map(x=>esc(x[0]||'Alguien')).join(', ')}</b>${L.length>12?'…':''}. Contesta para ver qué dijeron.</p>`;
  return `<h4 class="dia-gh">👨‍👩‍👧 Lo que dijo tu grupo</h4><ul class="dia-grp">${L.slice(0,30).map(x=>`<li><b>${esc(x[0]||'Alguien')}</b> ${esc(x[1]||'')}</li>`).join('')}</ul>`}
function tabHoy(){const q=qdOf(),a=PF.qd[today()],s=qdStreak(),L=missions(),md=L.filter(x=>x.g==='md'),mw=L.filter(x=>x.g==='mw');
  return `<section class="dia-card dia-qd"><h3>📅 Pregunta del día <small>+20 <i class=coin></i> · +20 ⭐</small></h3><p class="dia-q">${esc(q.q)}</p>`+
    (a?`<p class="dia-mine">Tú dijiste: <b>${esc(a)}</b></p>`
      :`<form class="dia-f" id="qdf"><input id="qdi" maxlength="40" placeholder="Tu respuesta…" autocomplete="off" enterkeyhint="send" aria-label="Tu respuesta"><button type="submit" class="big">Contestar</button></form><p class="dia-s">Lo que contestes lo ve tu grupo y sirve para inventar preguntas nuevas.</p>`)+
    qdGrpHTML(a)+
    `<p class="dia-rch">🔥 Racha: <b>${s} ${s===1?'día':'días'}</b> · ${a?'¡Vuelve mañana!':'Contesta hoy para no perderla'} · cada 7 días seguidos: <b>+200 <i class=coin></i> y una estampa</b>${s?` (faltan ${7-(s%7)||7})`:''}</p></section>`+
    psMini()+
    `<section class="dia-card"><h3>✅ Misiones de hoy <small>cambian a medianoche</small></h3><ul class="dia-ms">${misHTML(md)}</ul>`+
    `<button type="button" class="dia-lnk" data-dtgo="sem">📆 Semana: ${mw.filter(x=>x.done).length} de ${mw.length} misiones · toca para verlas <span aria-hidden="true">›</span></button></section>`+
    chHTML()+
    `<section class="dia-card dia-nt"><h3>🔔 Avisos</h3><p class="dia-s">Máximo uno al día y nunca de noche: tienda nueva, tu cumpleaños o una misión a punto de lograrse.</p>${LS.get('bt-notif',0)?'<p class="dia-s">✅ Prendidos en este celular.</p>':'<button type="button" class="ghost sm" id="ntfon">Prender avisos</button>'}</section>`}
/* el pase en chiquito (en «Del día»): nivel, cuánto falta y qué sigue; al tocarlo abre la pestaña del pase */
function psNext(m,lv){const P=passOf(m);return P.find(r=>r.big&&r.l>lv)||P.find(r=>(r.it||r.est)&&r.l>lv)||null}
const psNm=r=>r.it?pnm(r.it):r.av?r.av:r.est?'una estampa':'';
function psMini(){const m=PF.mi.pm,T=psTema(m),lv=plv(),in1=pxp()-lv*PXL,nx=psNext(m,lv);
  const tx=lv>=PMAX?'¡Completaste el pase!':`${in1} de ${PXL} ⭐ para el nivel ${lv+1}`+(nx?(nx.l===lv+1?` · ¡ahí te toca ${esc(psNm(nx))}!`:` · en el nivel ${nx.l}: ${esc(psNm(nx))}`):'');
  return `<button type="button" class="dia-card dia-psm" data-dtgo="pase" style="--p1:${T.c[0]};--p2:${T.c[1]}"><span class="dia-psl" aria-hidden="true">${lv}</span><span class="dia-pst"><b>${esc(T.p)}</b><small>${tx}</small></span><span class="dia-psg" aria-hidden="true">›</span></button>`}
function tabSem(){const L=missions().filter(x=>x.g==='mw');return `<section class="dia-card"><h3>📆 Misiones de la semana <small>cambian el lunes</small></h3><ul class="dia-ms">${misHTML(L)}</ul><p class="dia-s">Cada misión de la semana da además una estampa.</p></section>`}
/* el pase: tarjeta grande (nivel en una esfera de pino en diciembre o en una medalla con los colores del tema, barra de bastón
   de caramelo o de sus colores, cuándo termina), el siguiente premio grande en grande, la fila de premios que se desliza (los
   grandes se tocan para verlos en el probador 👁), los premios grandes juntos y cómo se ganan las estrellas */
const ORN='<svg viewBox="0 0 84 92" aria-hidden="true"><path d="M34 6h16v9H34z" fill="#c9a23a" stroke="#6b4a10" stroke-width="2"/><path d="M42 0a5 5 0 1 1 0 .1" fill="none" stroke="#c9a23a" stroke-width="2.5"/><circle cx="42" cy="54" r="37" fill="#d81b3c" stroke="#7a1022" stroke-width="3"/><path d="M8 48q34 14 68 0" stroke="#ffd23f" stroke-width="5" fill="none"/><path d="M8 62q34 14 68 0" stroke="#ffd23f" stroke-width="3" fill="none" opacity=".7"/><ellipse cx="28" cy="38" rx="9" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 28 38)"/></svg>';
const PSDESC={bu:'Así se ven tus mensajes en el chat.',wr:'Así se ven tus respuestas en la tele.',ti:'Sale junto a tu nombre.',fo:'El fondo de tu animalito.',au:'Brilla alrededor de tu animalito.',ce:'Así llegas a la sala de la tele.',hz:'Tu caballo en la carrera del botón.'};
function psPv(r){if(r.av&&!r.it&&r.avid)return `<span class="ps-avi">${avSVG(r.avid,'ps-avs')}</span>`;if(r.av&&!r.it)return '<span class="ps-sil" aria-hidden="true">?</span>';if(r.it){const it=itemOf(r.it);let h='';try{h=it?B.shopPrev(it):''}catch(e){}return h||'🎁'}
  return r.est?'<span class="ps-ic" aria-hidden="true">🧩</span>':'<span class="ps-ic" aria-hidden="true"><i class=coin></i></span>'}
function tabPase(){const m=PF.mi.pm,T=psTema(m),S=psSetOf(m),P=passOf(m),xp=pxp(),lv=plv(),in1=xp-lv*PXL,nav=+String(m).slice(5,7)===12;
  const[y,mo]=String(m).split('-').map(Number),last=new Date(y,mo,0).getDate(),dd=+today().slice(8,10),left=Math.max(0,last-dd),mes=MESES[mo-1]||'';
  LS.set('bt-psv',{m,l:lv});
  const msg=lv>=PMAX?'¡Completaste el pase!':lv>=25?'¡Ya casi!':lv>=15?'¡Vas volando!':lv>=1?'¡Vas muy bien!':'¡A jugar!';
  const head=`<section class="ps-ban${nav?' nav':''}" style="--p1:${T.c[0]};--p2:${T.c[1]}">${nav?'<span class="ps-garl" aria-hidden="true"></span>':`<span class="ps-bge" aria-hidden="true">${T.e}</span>`}
    <h3>${esc(T.p.replace(/^(Pase (?:de|del) )/,'$1§')).replace('§','<em>')}</em></h3><p>${T.e} ${mes.replace(/^./,c=>c.toUpperCase())} · gratis · ${PMAX} niveles${S?' · los premios grandes son exclusivos':''}</p>
    <div class="ps-lv"><span class="ps-orb${nav?' orn':''}">${nav?ORN:''}<small>NIVEL</small><b>${lv}</b></span><div class="ps-r"><b>${msg}</b><small>${lv>=PMAX?'Llegaste al nivel '+PMAX:`${in1} de ${PXL} ⭐ para el nivel ${lv+1}`}</small>
      <span class="ps-bar${nav?' cane':''}"><i style="width:${lv>=PMAX?100:Math.round(100*in1/PXL)}%"></i></span><small>Termina el ${last} de ${mes} · ${left?`quedan ${left} ${left===1?'día':'días'}`:'¡hoy es el último día!'}</small></div></div></section>`;
  const nx=psNext(m,lv);let next='';
  if(nx){const g=nx.it?nx.it.split(':')[0]:'';next=`<section class="ps-next${nx.big?' big':''}"${nx.big&&nx.it?` data-pstry="${esc(nx.it)}"`:''}><span class="ps-pv">${psPv(nx)}</span><div><small>${nx.big?'Siguiente premio grande':'Siguiente premio'} · nivel ${nx.l}</small><b>${esc(nx.av&&!nx.it?nx.av:psNm(nx).replace(/^una /,'Una '))}</b><span>${nx.av&&!nx.it?'Muy pronto: todavía lo estamos dibujando. Solo para quien termine el pase.':nx.big?esc(PSDESC[g]||'')+` Solo en el pase de ${mes}.`:nx.est?'Te sale una estampa nueva para tu álbum.':'Un título para presumir.'}${nx.big&&nx.it?' <i class="ps-eye">👁 Tócalo para verlo</i>':''}</span></div></section>`}
  else if(S)next=`<section class="ps-next done"><span class="ps-pv"><span class="ps-ic">🏆</span></span><div><small>${esc(T.p)}</small><b>¡Ya tienes todos los premios grandes!</b><span>Sigue jugando: cada nivel da monedas.</span></div></section>`;
  /* la fila de premios: uno por casilla (el nivel 30 de diciembre trae dos: el título y el animalito) */
  const R=[];P.forEach(r=>{if(r.it)R.push({r,it:r.it});if(r.av)R.push({r,av:r.av});if(!r.it&&!r.av)R.push({r})});
  const card=({r,it,av})=>{const got=!!PF.rw['ps:'+m+':'+r.l]&&(!r.big||!!PF.rw['pp:'+m+':'+r.l]),st=got?' ok':r.l===lv+1?' now':'',big=r.big&&(it||av);
    const nm=it?pnm(it):av?av:r.est?'Estampa':'Monedas',sub=big?(av&&!it&&!r.avid?'muy pronto':mes):`+${r.c} monedas`;
    return `<li class="ps-rw${st}${big?' big':''}${av?' ex':''}"${big&&it?` data-pstry="${esc(it)}" role="button" tabindex="0"`:''}>${big?'<span class="ps-tag">SOLO PASE</span>':''}<span class="ps-n">${r.l}</span><span class="ps-pv">${psPv(av?{av,avid:r.avid}:it?{it}:r)}</span><b>${esc(nm)}</b><small>${sub}</small></li>`};
  const trk=`<div class="ps-trk" id="pstrk"><ol>${R.map(card).join('')}</ol></div>`;
  const bigs=R.filter(x=>x.r.big),grid=bigs.length?`<h4 class="ps-h">🎁 Los premios grandes <small>solo en el pase de ${mes}: no se venden y no vuelven</small></h4><ol class="ps-grid">${bigs.map(card).join('')}</ol>`+
    (S&&S.av&&!(typeof AVM!=='undefined'&&AVM[S.av.id]&&AVM[S.av.id].art)?`<section class="ps-next ex"><span class="ps-pv"><span class="ps-sil" aria-hidden="true">?</span></span><div><small>Nivel ${S.av.l}</small><b>${esc(S.av.n)}: muy pronto</b><span>Todavía lo estamos dibujando. Si llegas al nivel ${S.av.l} este mes, te lo guardamos y te llega en cuanto esté listo.</span></div></section>`:''):
    `<p class="dia-s">🏷️ Títulos del pase: ${Object.keys(PTIT).map(l=>`nivel ${l} «${esc((itemOf(PTIT[l])||{}).n||'')}»`).join(' · ')}.</p>`;
  const e=evNow();
  return head+next+trk+`<p class="dia-s ps-how">⭐ Juega (25, +15 si ganas), cumple misiones (40 del día, 150 de la semana${e&&e.big?', 80 las del evento':''}) y contesta la pregunta del día (20). Monedas en todos los niveles y una estampa cada 5.</p>`+grid}
function tabEv(){const e=evNow();if(!e)return '<p class="dia-s">Ahorita no hay evento.</p>';const left=evLeft(e);
  if(!e.big)return `<section class="dia-card"><h3>${e.e} ${esc(e.n)}</h3><p class="dia-s">Entra cada día del evento y llévate un regalo.${left?` Quedan ${left} ${left===1?'día':'días'}.`:' ¡Hoy es el último día!'}</p></section>`;
  const L=missions().filter(x=>x.g==='me'),n=evStreakN(),k=evKey(e),tok=!!PF.own[e.item],egg=!!PF.rw['egg:'+k];
  return `<section class="dia-card dia-evh"><h3>${e.e} ${esc(e.n)} <small>${left?`quedan ${left} ${left===1?'día':'días'}`:'¡último día!'}</small></h3><p class="dia-s">En la tele escojan la partida <b>${esc(e.esp)}</b> para las preguntas del evento. Todo se decora mientras dura.</p></section>`+
    (h=>h?`<section class="dia-card dia-evs">${h}</section>`:'')(evShopHTML())+
    `<section class="dia-card dia-tok${tok?' ok':''}"><h3>🎟️ Ficha de evento</h3><div class="dia-tokr"><i class="prof-av${auraCls(String(e.item).split(':')[1])}">${avSVG(B.myAvF())}</i><span><b>${esc(e.itemN)}</b><small>${tok?'✅ ¡La conseguiste!':'Muy, muy rara. Puede caer al terminar una partida, al contestar la pregunta del día o al cumplir misiones del evento. Solo se consigue así.'}</small></span></div></section>`+
    `<section class="dia-card"><h3>✅ Misiones del evento</h3><ul class="dia-ms">${misHTML(L)}</ul></section>`+
    `<section class="dia-card"><h3>🔥 Racha del evento: ${n} ${n===1?'día':'días'}</h3><p class="dia-s">Juega una partida cada día del evento.</p><ol class="dia-rch2">${e.rch.map(([d,c,it])=>`<li class="${PF.rw['evr:'+k+':'+d]?'ok':''}"><b>${d}</b><small>${it?'🏷️ '+esc((itemOf(it)||{}).n||''):'+'+c+' <i class=coin></i>'}</small></li>`).join('')}</ol></section>`+
    `<section class="dia-card dia-egg${egg?' ok':''}"><h3>🥚 Secreto del evento</h3><p class="dia-s">${egg?'✅ ¡Lo encontraste! Shhh… no le digas a nadie.':esc(e.egg.h)+` Si lo encuentras: <b>+${e.egg.c} <i class=coin></i></b>.`}</p></section>`}
function tabAlb(){const n=EST.filter(x=>PF.own[x.k]).length;
  return `<section class="dia-card"><h3>🧩 Álbum de estampas <small>${n} de ${EST.length}</small></h3>${bar(n,EST.length)}<p class="dia-s">Las estampas ya no se compran: caen en las misiones, la racha diaria, la pregunta del día y, con suerte, al terminar una partida. Las repetidas se cambian por monedas. Completa una colección y te ganas su premio.</p></section>`+
    COLS.map(c=>{const got=c.it.filter(k=>PF.own[k]).length,done=!!PF.col[c.id];return `<section class="dia-card dia-col${done?' ok':''}"><h3>${c.ic} ${esc(c.n)} <small>${got} de ${c.it.length}${done?' · ✅ completa':` · premio ${c.c} <i class=coin></i>`}</small></h3><ul class="dia-est">${c.it.map(k=>{const x=itemOf(k),h=!!PF.own[k];return `<li class="${h?'ok':'lk'}"><b>${h?'🧩':'❔'}</b><small>${h&&x?esc(x.n):'???'}</small></li>`}).join('')}</ul></section>`}).join('')}
/* lo pendiente: la pregunta del día sin contestar, misiones a punto (80 % o más) y niveles del pase sin ver (globito de «Retos») */
const near=L=>L.filter(x=>!x.done&&x.p<x.n&&x.p/x.n>=.8).length;
function pend(){const L=missions();return (PF.qd[today()]?0:1)+near(L)+(psUnseen()?1:0)}
function draw(){const box=$('#diabody');if(!box||$('#dia').hidden){hiDia();return}const e=evNow();$('#diatabs [data-dt=ev]').hidden=!e;if(DT==='ev'&&!e)DT='hoy';
  $$('#diatabs [data-dt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dt===DT)));
  box.innerHTML=DT==='sem'?tabSem():DT==='pase'?tabPase():DT==='ev'?tabEv():DT==='alb'?tabAlb():tabHoy();
  const left=e?evLeft(e):0;$('#diasub').textContent=e?`${e.e} ${e.n}${e.big?` · ${left?`quedan ${left} ${left===1?'día':'días'}`:'¡último día!'}`:''}`:'Misiones y pase del mes';
  const f=$('#qdf');if(f)f.addEventListener('submit',ev=>{ev.preventDefault();qdSend($('#qdi').value)});const nb=$('#ntfon');if(nb)nb.onclick=notifOn;
  const tk=$('#pstrk');if(tk){const c=$('.ps-rw.now',tk)||[...$$('.ps-rw.ok',tk)].pop();if(c)tk.scrollLeft=Math.max(0,c.offsetLeft-tk.clientWidth*.3)}
  try{B.coinDraw()}catch(er){}hiDia()}
function open(t){DT=t||DT;const s=$('#dia'),was=!s.hidden;s.hidden=false;draw();eggPlace();qdLoad();if(!was&&!RM())$('.prof-in',s).animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.9,.3,1)'})}
/* inicio: arriba, el recordatorio de la pregunta del día (se va cuando ya la contestaste); en la barra, el globito de «Retos» */
function hiDia(){const L=missions(),a=!!PF.qd[today()],b=$('#hidia');
  if(b){b.hidden=a;if(!a){const t=$('#hidiat');if(t)t.textContent='«'+qdOf().q+'»'}}
  const n=(a?0:1)+near(L)+(psUnseen()?1:0),g=$('#tbretn');if(g){g.hidden=!n;g.textContent=n>9?'9+':String(n);const rb=g.closest('button');if(rb)rb.setAttribute('aria-label',n?`Retos: ${n} ${n===1?'pendiente':'pendientes'}`:'Retos')}
  const dot=(k,on)=>{const t=$('#diatabs [data-dt='+k+']');if(t)t.classList.toggle('dot',!!on)};
  dot('hoy',!a||near(L.filter(x=>x.g==='md')));dot('sem',near(L.filter(x=>x.g==='mw')));dot('pase',psUnseen());dot('ev',near(L.filter(x=>x.g==='me')));
  const e=evNow(),c=$('#hiev');if(c){c.hidden=!e;if(e){$('#hievi').textContent=e.e;$('#hievt').textContent=e.n;$('#hievs').textContent=e.big?(PF.own[e.item]?'✅ Ya tienes la ficha · ':'')+`Misiones, racha y ficha de evento · ${evLeft(e)?'quedan '+evLeft(e)+' días':'¡último día!'}`:'¡Regalo por entrar cada día!'}}}
document.addEventListener('click',ev=>{const cb=ev.target.closest('[data-chbuy]');if(cb){const[id,i]=cb.dataset.chbuy.split(':');chBuy(id,+i);return}});
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-dia]');if(t){if(t.closest('#tabbar')&&!$('#dia').hidden)return;open(t.dataset.dia||'hoy');return}
  const b=ev.target.closest('#diatabs [data-dt]');if(b){DT=b.dataset.dt;draw();eggPlace()}
  const g=ev.target.closest('#dia [data-dtgo]');if(g){DT=g.dataset.dtgo;draw();eggPlace();const pi=$('#dia .prof-in');if(pi)pi.scrollTop=0;return}
  const pt=ev.target.closest('#dia [data-pstry]');if(pt){const k=pt.dataset.pstry,[gg,id]=k.split(':');if(window.__vtry&&PSEQ[gg])try{window.__vtry(PSEQ[gg],id,PF.own[k]?'':psTxt(k))}catch(er){}return}
  if(ev.target.closest('#diax')||ev.target.closest('#tabbar')){const s=$('#dia');if(s)s.hidden=true}});
document.addEventListener('keydown',ev=>{if(ev.key!=='Enter'&&ev.key!==' ')return;const pt=ev.target.closest&&ev.target.closest('#dia [data-pstry]');if(pt){ev.preventDefault();pt.click()}});
/* el vestidor pregunta el cumpleaños (una vez) */
{const pr=$('#prof');if(pr)new MutationObserver(()=>{if(pr.hidden)return;later(500,()=>{const v=$('#prof [data-ptab=v]');if(!pr.hidden&&v&&(v.getAttribute('aria-selected')==='true'||v.getAttribute('aria-pressed')==='true'||v.classList.contains('on')))bdAsk()});eggPlace()}).observe(pr,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('click',ev=>{if(ev.target.closest('#prof [data-ptab=v]'))later(400,bdAsk)})}
{const sh=$('#shop');if(sh)new MutationObserver(()=>{if(!sh.hidden)eggPlace()}).observe(sh,{attributes:true,attributeFilter:['hidden']})}

/* perfil: botón del álbum (cuántas llevas) y, en el panel del creador, lo más contestado de la pregunta del día */
function palb(){const e=$('#palbn');if(!e)return;const n=EST.filter(x=>PF.own[x.k]).length;e.textContent=`Llevas ${n} de ${EST.length} estampas · caen en misiones, la pregunta del día y al jugar`}
{const pr=$('#prof');if(pr)new MutationObserver(()=>{if(!pr.hidden){palb();$('#dia').hidden=true}}).observe(pr,{attributes:true,attributeFilter:['hidden']})}
{const b=$('#cretop');if(b)b.addEventListener('click',async()=>{const t=B.LS.get('cre-t',''),box=$('#cretopl');if(!t){B.toast('Primero pon tu código del creador arriba.');return}
  box.textContent='Cargando…';const r=await admPost('diatop',{t});if(!r.ok){box.textContent=r.e==='auth'?'Tu llave de creador ya no sirve: vuelve a poner tu código.':'Sin conexión con el servidor.';return}
  box.innerHTML=r.L.length?r.L.map(d=>`<div class="cre-td"><b>${esc(d.d)} · ${esc(d.q||'')}</b><small>${d.n} contestaron</small><ol>${d.top.map(x=>`<li>${esc(x[0])} <em>${x[1]}</em></li>`).join('')}</ol></div>`).join(''):'<p>Todavía nadie ha contestado.</p>'})}
/* ===================== ARRANQUE ===================== */
try{evDecoApply(['.hcard.hc-create','.hmini','#dia .prof-h','#prof .prof-h','#shop .prof-h'])}catch(e){}
roll();later(800,()=>{evGift();bdayCheck();check();hiDia();notifPrep();eggPlace()});
setInterval(()=>{roll();hiDia()},60000);
/* ===================== TIENDA DEL EVENTO (dic 2026, lo pidió el dueño) =====================
   Las piezas de SHOP con ev:<id del evento> y evs:1 se compran solo mientras dura ese evento. Sale arriba de la tiendita
   (#shopev, se vuelve a dibujar cada vez que la tiendita se dibuja) y en «Hoy → Evento». Ya compradas se quedan para siempre. */
const EVSHK={sk:'sk',ac:'ac',fo:'fo',au:'a',ti:'t',wr:'w',hz:'h',bu:'bu',ce:'ce'};
const evShopL=e=>e?SHOP.filter(x=>x.evs&&x.ev===e.id):[];
const evOn=it=>it.k==='av'?B.P.av===it.id:PF.eq[EVSHK[it.k]]===it.id;
function evShopHTML(){const e=evNow(),L=evShopL(e);if(!e||!L.length)return '';const left=evLeft(e),coin=PF.coin||0;
  const card=it=>{const k=it.k+':'+it.id,mine=!!PF.own[k],on=mine&&evOn(it),R0=RAR[it.r];let pv='';try{pv=B.shopPrev(it)}catch(x){}
    return `<div class="shop-c r${it.r}${mine?' own':''}" style="--rc:${R0.c}"><button type="button" class="shop-pv" data-evpv="${k}" aria-label="Ver ${esc(it.n)}">${pv}</button><small class="shop-r">${R0.n} · ${SHOPK[it.k]}</small><b class="shop-n">${esc(it.n)}</b>`+
      `<button type="button" class="shop-b${mine?(on?' on':' wear'):coin<it.p?' poor':''}" data-evbuy="${k}">${mine?(on?'✔ Lo traes puesto':'✨ Ponértelo'):'<i class=coin></i> '+it.p}</button></div>`};
  const sh=[];for(let i=0;i<L.length;i+=3)sh.push(`<div class="shop-shelf">${L.slice(i,i+3).map(card).join('')}</div>`);
  return `<h4 class="shop-sh evs-h">${e.e} Tienda del evento «${esc(e.n)}» <small>${left?`quedan ${left} ${left===1?'día':'días'}`:'¡último día!'} · solo se compra durante el evento</small></h4>`+sh.join('')}
function evShopDraw(){const a=$('#shopev');if(a){const h=evShopHTML();a.innerHTML=h;a.hidden=!h}if(DT==='ev'&&!$('#dia').hidden)draw()}
document.addEventListener('click',ev=>{const pv=ev.target.closest('[data-evpv]'),b=ev.target.closest('[data-evbuy]');
  if(pv){if(!RM())pv.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:300});return}
  if(!b)return;const k=b.dataset.evbuy,it=SHOPM[k],e=evNow();if(!it||!it.evs)return;
  if(PF.own[k]){if(!evOn(it)){PF.eq[EVSHK[it.k]]=it.id;PF.eq=eqClean(PF.eq);save();try{B.drawMe()}catch(x){}try{B.meSend()}catch(x){}toast('¡Listo! Ya lo traes puesto');evShopDraw()}return}
  if(!e||e.id!==it.ev){toast('La tienda del evento ya cerró.');evShopDraw();return}
  if((PF.coin||0)<it.p){toast(`Te faltan ${it.p-(PF.coin||0)} monedas. ¡Sigue jugando!`);return}
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.classList.add('sure');b.textContent=`¿Comprar por ${it.p}? Toca otra vez`;clearTimeout(b._t);b._t=later(3500,()=>{if(b.isConnected)evShopDraw()});return}
  PF.coin-=it.p;PF.own[k]=1;save();try{B.coinDraw()}catch(x){}evShopDraw();toast(`¡${it.n} ya es tuyo! Toca «Ponértelo» para usarlo`)});
{const g=$('#shopg');if(g&&window.MutationObserver)new MutationObserver(()=>{const a=$('#shopev');if(a){const h=evShopHTML();if(a.innerHTML!==h)a.innerHTML=h;a.hidden=!h}}).observe(g,{childList:true})}
window.__dia={open,draw,check,missions,chCur,chRoll,chCheck,chBuy,stDrop,tokRoll,qdSend,pxp,plv,EST,get PASS(){return passOf(PF.mi.pm)},passOf,pend,psUnseen,evStreakN,qdStreak};
})();
