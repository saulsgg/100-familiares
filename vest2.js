/* ===================== VESTIDOR 2 (plan grande, dic 2026; demo SIN publicar) =====================
   Probador en vivo (todo, aunque esté bloqueado, en su contexto: caballo en su carril con estela, aura en tu animalito,
   letras en una ficha, burbuja con mensaje, título bajo tu nombre, fondo, entrada en una mini fila, poderes con su
   explicación; comparando lo que traes con lo nuevo; si está bloqueado, «Cómo conseguirlo»), «Así me ven los demás»
   (fila de la sala, marcador, chat y carrera), conjuntos (hasta 3 con nombre), «Sorpréndeme» y el puntito de «Nuevo».
   En celulares lentos o con modo ligero todo sale quieto. Usa window.__bt (app.js). */
(()=>{const B=window.__bt;if(!B)return;const PF=B.PF;
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lite=()=>document.documentElement.classList.contains('lite')||B.RM();
const MSG='¡Ya me la sé!';
const CATN={av:'Animalito',t:'Título',a:'Aura',sk:'Piel',ac:'Accesorio',fo:'Fondo',h:'Caballo',w:'Letras',bu:'Burbuja',ce:'Entrada'};
const avOf=e=>avJoin(e.av||B.P.av,e.sk,e.ac,e.fo);
const cur=()=>Object.assign({},PF.eq,{av:B.P.av});
const with1=(g,v)=>{const e=cur();if(g==='a')e.a=/^-?\d+$/.test(String(v))?+v:v;else e[g]=v;return e};
const nameOf=(g,v)=>{try{if(v===''||v==null||v===-1||v==='-1')return 'Ninguno';if(g==='av')return (AVM[v]||{}).n||v;if(g==='t')return lgTitle(v)||v;
  if(g==='a'){if(typeof v==='number'||/^-?\d+$/.test(v))return 'Aura '+RAR[+v].n;if(String(v).startsWith('lg_'))return (LGAU[v.slice(3)]||{}).e+' '+(LGM[v.slice(3)]||{}).n;}
  if(g==='h'){const h=HORSES.find(x=>x.id===v);if(h)return h.n}if(g==='w'){const w=WRITES.find(x=>x.id===v);if(w)return w.n}
  const k={a:'au',sk:'sk',ac:'ac',fo:'fo',h:'hz',w:'wr',bu:'bu',ce:'ce',t:'ti'}[g];const it=k&&shopIt(k,v);return it?it.n:String(v)}catch(e){return String(v)}};
/* cómo se ve una cosa puesta, en su contexto */
function scene(g,e){const av=avOf(e),ac=auraCls(e.a),nm=esc(PF.nm||B.P.name||'Tú'),tt=e.t?`<small class="${titCls(e.t).trim()}">«${esc(lgTitle(e.t))}»</small>`:'<small class="vt-nt">Sin título</small>';
  const pl=`<div class="vt-pl"><i class="vt-av${ac}">${avSVG(av)}</i><span><b>${nm}</b>${tt}</span></div>`;
  switch(g){
    case 'h':{const a=typeof e.a==='number'&&e.a>=0?RAR[e.a].c:e.a?'#ff2d8a':'';return `<div class="vt-lane${a?' tr':''}" style="--tc:${a||'#fff'}"><i class="vt-hz">${horseSVG(0,e.h||'',1)}</i><span class="vt-fin" aria-hidden="true"></span></div>`}
    case 'w':return `<div class="vt-tile"><span class="vt-tn">1</span>${B.wrPrev(e.w||'')}<em>38</em></div>`;
    case 'bu':return `<div class="vt-chat"><i class="vt-av sm${ac}">${avSVG(av)}</i><span>${e.bu?`<span class="shop-bu bu-${esc(String(e.bu).replace(/^bu_/,''))}"><p>${MSG}</p></span>`:`<span class="shop-bu"><p>${MSG}</p></span>`}</span></div>`;
    case 'ce':return `<div class="vt-row" data-ce="${esc(e.ce||'')}">${pl}</div>`;
    case 't':return `<div class="vt-name">${pl}</div>`;
    default:return `<div class="vt-big"><i class="vt-av lg${ac}">${avSVG(av)}</i><b>${nm}</b>${tt}</div>`}}
function playIn(box,g,v){if(lite())return;try{if(g==='w'){const w=box.querySelector('.wrp');if(w&&v)wrIn(w,v)}if(g==='ce'&&v){const r=box.querySelector('.vt-row');if(r)ENT.fx(v,r,{prev:1})}}catch(e){}}
/* ===== probador ===== */
function sheet(id,html){let s=$('#'+id);if(!s){s=document.createElement('div');s.id=id;s.className='vt-sh';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s);
    s.addEventListener('click',ev=>{if(ev.target===s||ev.target.closest('[data-vtx]'))s.remove()})}
  s.innerHTML=`<div class="vt-in"><button type="button" class="vt-x" data-vtx aria-label="Cerrar">✕</button>${html}</div>`;if(!lite())$('.vt-in',s).animate([{transform:'translateY(60px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)'});return s}
function vtry(g,v,why){const now=cur(),nw=with1(g,v),pw=g==='pw';
  if(pw){const x=(typeof PWRM!=='undefined'&&PWRM[v])||{};const m=(PWM.find(y=>y.k===x.m)||{});
    sheet('vtry',`<h3>${esc(x.e||'⚡')} ${esc(x.n||'Poder')}</h3><p class="vt-s">${esc(m.e||'')} Momento: ${esc(m.n||'')}</p><div class="vt-pw"><span>${esc(x.e||'⚡')}</span><p>${esc(x.d||'')}</p></div>${why?`<div class="vt-how"><b>🔒 Cómo conseguirlo</b><p>${esc(why)}</p></div>`:''}`);return}
  const s=sheet('vtry',`<h3>👀 Probador</h3><p class="vt-s">${esc(CATN[g]||'')}: <b>${esc(nameOf(g,v))}</b></p>
    <div class="vt-cmp"><div class="vt-col"><small>Lo que traes</small><div class="vt-sc" data-k="now">${scene(g,now)}</div><em>${esc(nameOf(g,g==='av'?now.av:now[g]))}</em></div>
    <div class="vt-col new"><small>Así se vería</small><div class="vt-sc" data-k="new">${scene(g,nw)}</div><em>${esc(nameOf(g,v))}</em></div></div>
    ${g==='ce'||g==='w'?'<button type="button" class="ghost sm vt-again">▶ Verla otra vez</button>':''}
    ${why?`<div class="vt-how"><b>🔒 Cómo conseguirlo</b><p>${esc(why)}</p></div>`:'<button type="button" class="big vt-wear">✨ Ponérmelo</button>'}`);
  const go=()=>playIn($('[data-k=new]',s),g,v);setTimeout(go,350);const ag=$('.vt-again',s);if(ag)ag.onclick=go;
  const w=$('.vt-wear',s);if(w)w.onclick=()=>{wear(nw);s.remove()}}
window.__vtry=vtry;
function wear(e){if(e.av&&e.av!==B.P.av)B.myAvSet(e.av);const q=Object.assign({},e);delete q.av;PF.eq=eqClean(Object.assign({},PF.eq,q));B.pfSave();try{B.profDraw()}catch(er){}try{B.drawMe()}catch(er){}try{B.meSend()}catch(er){}}
/* ===== así me ven los demás ===== */
function seen(){const e=cur(),av=avOf(e),ac=auraCls(e.a),nm=esc(PF.nm||B.P.name||'Tú'),tt=e.t?`<small class="${titCls(e.t).trim()}">«${esc(lgTitle(e.t))}»</small>`:'';
  const s=sheet('vseen',`<h3>👀 Así me ven los demás</h3><p class="vt-s">Así sales en la tele y en los celulares de los demás.</p>
    <h5>📺 En la sala de espera</h5><div class="vt-row tv">${`<div class="vt-pl"><i class="vt-av${ac}">${avSVG(av)}</i><span><b>${nm}</b>${tt}</span></div>`}</div>
    <h5>🏆 En el marcador</h5><div class="vt-sb"><i class="vt-av sm${ac}">${avSVG(av)}</i><b>${nm}</b><em>120</em></div>
    <h5>💬 En el chat</h5>${scene('bu',e)}
    <h5>🔤 Cuando contestas</h5>${scene('w',e)}
    <h5>🐴 En la carrera del botón</h5>${scene('h',e)}
    ${e.ce?`<h5>✨ Al llegar a la sala</h5>${scene('ce',e)}<button type="button" class="ghost sm vt-again">▶ Ver mi entrada</button>`:''}`);
  setTimeout(()=>{playIn(s,'w',e.w);},300);const ag=$('.vt-again',s);if(ag)ag.onclick=()=>playIn($$('.vt-row',s)[1]||s,'ce',e.ce)}
/* ===== conjuntos (hasta 3 con nombre) y «Sorpréndeme» ===== */
const SETS=()=>{if(!Array.isArray(PF.sets))PF.sets=[];return PF.sets};
let UNDO=null;
function surprise(){const O=B.VOWN||{},pick=L=>L&&L.length?L[Math.floor(Math.random()*L.length)]:'';UNDO=cur();const e={};
  ['t','a','sk','ac','fo','h','w','bu','ce'].forEach(g=>{const L=(O[g]||[]).slice();if(g!=='a')L.push('');const v=pick(L);if(g==='a')e.a=v===''?-1:/^-?\d+$/.test(v)?+v:v;else e[g]=v});
  const avs=(O.av||[]);if(avs.length)e.av=pick(avs);wear(e);tools();B.toast('🎲 ¡Sorpresa! Si no te gusta, toca «Deshacer».')}
function setSave(i){const L=SETS(),inp=$('#vsetn');const n=(inp&&inp.value||'').trim().slice(0,16)||('Conjunto '+(i+1));L[i]={n,e:cur(),t:Date.now()};B.pfSave();tools();B.toast('👗 Guardé «'+n+'»')}
function setUse(i){const x=SETS()[i];if(!x)return;UNDO=cur();wear(x.e);tools();B.toast('👗 Te pusiste «'+x.n+'»')}
function tools(){const p=$('#ptab-v'),sl=$('#vslots');if(!p||!sl)return;let t=$('#vtools');if(!t){t=document.createElement('div');t.id='vtools';t.className='vtools';sl.after(t)}
  t.hidden=sl.hidden;if(t.hidden)return;const L=SETS();
  t.innerHTML=`<div class="vt-bar"><button type="button" class="ghost sm" data-vt="seen">👀 Así me ven</button><button type="button" class="ghost sm" data-vt="sur">🎲 Sorpréndeme</button>${UNDO?'<button type="button" class="ghost sm" data-vt="undo">↩️ Deshacer</button>':''}</div>
    <p class="vsl-lab">Mis conjuntos <b>Hasta 3, con nombre</b></p><div class="vt-sets">${[0,1,2].map(i=>{const x=L[i];return x?`<div class="vt-set"><button type="button" class="vt-su" data-vt="use" data-i="${i}"><i class="vt-av sm${auraCls(x.e.a)}">${avSVG(avOf(x.e))}</i><b>${esc(x.n)}</b></button><button type="button" class="vt-sd" data-vt="del" data-i="${i}" aria-label="Borrar ${esc(x.n)}">✕</button></div>`:`<button type="button" class="vt-set empty" data-vt="new" data-i="${i}">＋ Guardar lo que traigo</button>`}).join('')}</div>`}
document.addEventListener('click',ev=>{const b=ev.target.closest('#vtools [data-vt]');if(!b)return;const k=b.dataset.vt,i=+b.dataset.i;
  if(k==='seen')seen();else if(k==='sur')surprise();else if(k==='undo'){if(UNDO){wear(UNDO);UNDO=null;tools()}}
  else if(k==='use')setUse(i);
  else if(k==='del'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='¿Borrar?';return}SETS().splice(i,1);B.pfSave();tools()}
  else if(k==='new'){sheet('vsetq',`<h3>👗 Guardar conjunto</h3><p class="vt-s">Ponle nombre a lo que traes puesto.</p><div class="vt-big"><i class="vt-av lg${auraCls(PF.eq.a)}">${avSVG(avOf(cur()))}</i></div><form class="dia-f" id="vsetf"><input id="vsetn" maxlength="16" placeholder="Por ejemplo: Navideño" autocomplete="off"><button type="submit" class="big">Guardar</button></form>`);
    $('#vsetf').addEventListener('submit',e=>{e.preventDefault();setSave(i);const q=$('#vsetq');if(q)q.remove()})}});
/* la barra sale con «Lo que traes puesto» (se esconde al abrir una categoría) */
{const sl=$('#vslots');if(sl){new MutationObserver(tools).observe(sl,{attributes:true,attributeFilter:['hidden'],childList:true})}}
/* ===== mis partidas y mejor compañero (plan grande, dic 2026): la tele manda «fin» y «chem» ===== */
const HX=window.__btXh=window.__btXh||{};
{const f0=HX.fin;HX.fin=m=>{try{const L=Array.isArray(PF.hist)?PF.hist:(PF.hist=[]),t=B.P.team,me=(m.pod||[]).concat(m.hl||[]).find(x=>x&&x.uid===B.P.uid);
  L.unshift({ts:Date.now(),w:m.w,sc:Array.isArray(m.sc)?m.sc.slice(0,2):[0,0],n:Array.isArray(m.names)?m.names.slice(0,2).map(x=>String(x).slice(0,20)):['',''],t,ev:m.ev?String(m.ev).slice(0,30):'',mvp:me&&me.r?String(me.r).slice(0,10):''});
  L.length=Math.min(L.length,20);B.pfSave();phist()}catch(e){}if(f0)f0(m)}}
HX.chem=m=>{if(m&&m.bf&&typeof m.bf==='object'){PF.bf={n:String(m.bf.n||'').slice(0,14),g:+m.bf.g||0,w:+m.bf.w||0};B.pfSave();phist()}};
function phist(){const e=$('#phistn');if(!e)return;const L=PF.hist||[],bf=PF.bf;e.textContent=(bf&&bf.n?`🤝 Tu mejor compañero: ${bf.n} (${bf.w} ganada${bf.w===1?'':'s'} juntos)`:'Tus últimas partidas y tu mejor compañero')+(L.length?` · ${L.length} partida${L.length===1?'':'s'}`:'')}
function histShow(){const L=PF.hist||[],bf=PF.bf,d=ts=>new Date(ts).toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' '+new Date(ts).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'});
  const TR=Array.isArray(PF.tor)?PF.tor:[];sheet('vhist',`<h3>📜 Mis partidas</h3>${TR.length?`<div class="vt-how"><b>🏆 Mis torneos</b>${TR.map(x=>`<p>${['🥇','🥈','🥉'][x.p-1]||'🏅'} ${x.p}.º de ${x.n} · ${x.g} partidas · ${new Date(x.d).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})}</p>`).join('')}</div>`:''}${bf&&bf.n?`<div class="vt-how"><b>🤝 Tu mejor compañero: ${esc(bf.n)}</b><p>Han jugado ${bf.g} partidas juntos y ganado ${bf.w}.</p></div>`:''}`+
    (L.length?`<ul class="vt-hl">${L.map(h=>{const r=h.w<0?'🤝 Empate':h.w===h.t?'🏆 Ganamos':h.t===0||h.t===1?'😅 Perdimos':'👀 Viste';
      return `<li><b>${r}</b><span>${esc(h.n[0])} ${h.sc[0]} – ${h.sc[1]} ${esc(h.n[1])}</span><small>${d(h.ts)}${h.mvp?' · ⭐ '+esc(h.mvp):''}${h.ev?' · '+esc(h.ev):''}</small></li>`}).join('')}</ul>`:'<p class="vt-s">Todavía no hay partidas en este celular. ¡Juega una!</p>'))}
document.addEventListener('click',ev=>{if(ev.target.closest('#phist'))histShow()});
{const pr=$('#prof');if(pr)new MutationObserver(()=>{if(!pr.hidden)phist()}).observe(pr,{attributes:true,attributeFilter:['hidden']})}
window.__vest={vtry,seen,surprise,setSave,setUse,tools,histShow};
})();
