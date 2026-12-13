/* ===================== ENTRADAS EN LA SALA DE ESPERA (v75) =====================
   Cuando alguien llega a la sala (ya con equipo) y trae entrada (eq.ce), sale su entrada (los efectos: ENT en tienda.js).
   - Común a épica y legendarias: todas a la vez. «Atemporal» (tier 4, el set del dueño): no hace fila; congela en gris a
     las que se estén reproduciendo (se pausan y luego siguen en el mismo cuadro: reloj CK de ENT en tienda.js). Míticas y de pantalla completa: en fila, por orden de llegada, una por una
     con medio segundo entre cada una. Las que esperan brillan con «entrando…» (sin decir qué entrada traen) y, si hay más de
     2 esperando, van en versión corta (1.5 s). Al arrancar la partida se saltan las que falten (entSkip).
   - v104 (13 dic 2026, lo pidió el dueño: «ya pon para que siempre salgan al entrar»): SIEMPRE que alguien entra a la sala
     le sale su entrada. Antes solo salía en «la primera partida de la noche» (no si había jugado la partida anterior en esa
     sala en las últimas 3 h), no se repetía si salía y volvía a entrar, y no salía si la tele tenía una partida guardada a
     medias. Ahora cuenta cada «visita»: j-entd.v = {uid: última vez que se le vio en la sala}; si no estaba (o se fue hace
     más de ENT_GONE = 30 s), es una visita nueva y se le borra lo que ya se le había hecho. Quien se queda en la sala entre
     partidas («Jugar otra vez») no la repite, y si la tele se recarga rápido tampoco. Nunca durante una ronda.
   - j-entd = {u, v}: lo que ya se le hizo a cada quien en esta visita. Desde dic 2026 se anota «uid|entrada» y
     SOLO cuando la entrada de verdad terminó de verse (arreglo: al 1.° de noviembre no le salía la de Lava): antes se
     anotaba en cuanto llegaba, así que si la tele se recargaba (p. ej. al actualizarse sola) o se estaba abriendo con su
     celular ya conectado, se cortaba sin que nadie la viera y ya no volvía a salir; y si ya en la sala se cambiaba de
     entrada, la nueva tampoco salía. Ahora la nueva sí sale (una vez) y lo cortado se repite.
   - Ninguna sale hasta que la tele ya se ve (entTvReady: abierta hace 2.5 s, visible y sin el aviso del sonido o ya con
     15 s abierta); la de quien juega desde la pantalla además espera a que ya se oiga (entMeReady). */
/* var (no const): la sala se puede dibujar antes de que se lea este archivo (con const sería error de TDZ) */
var ENTQ={q:[],busy:false,st:{},gen:0,pend:{},cool:{},hold:{},shown:{}},ENT_GONE=30e3;   /* hold/shown: parejas (j_duo.js) */
/* lo que ya se le hizo a cada quien en esta visita; quien acaba de llegar (o regresó) empieza de cero */
function entDone(){const now=Date.now();let d=LSx.get('j-entd',null);if(!d||!Array.isArray(d.u))d={u:[]};if(!d.v||typeof d.v!=='object')d.v={};
  let ch=false;
  try{nhPlayers().forEach(p=>{const u=p.uid;if(!u)return;if(!(now-(+d.v[u]||0)<=ENT_GONE)){
      const n=d.u.length;d.u=d.u.filter(x=>{const a=String(x).split('|');return a[0]==='duo'?a.indexOf(u)<0:a[0]!==u});if(d.u.length!==n)ch=true}
    if(now-(+d.v[u]||0)>2000){d.v[u]=now;ch=true}})}catch(e){}
  for(const u in d.v)if(now-d.v[u]>864e5){delete d.v[u];ch=true}
  if(ch){d.at=now;LSx.set('j-entd',d)}return d}
/* se revisa seguido aunque la sala no se vea (durante la partida también), así se sabe quién sigue y quién llegó */
setInterval(()=>{try{entDone()}catch(e){}},2000);
function entOk(p){return true}
function entCls(p){if(!ENTQ)return'';const s=ENTQ.st[p.uid];return s==='wait'?'ent-wait':s==='hide'?'ent-hide':s==='play'?'ent-play':''}
function entLive(){return !!R&&R.phase!=='end'}
/* quien juega desde esta pantalla (uid 'me', con el perfil de este aparato): con las mismas reglas, pero su entrada espera
   a que la tele ya se vea y se oiga (v79). Antes le salía al abrir la página, a escondidas y sin sonido. */
function entMeReady(){try{if(performance.now()<2500)return false;const g=$('#sndg');if(g&&!g.hidden)return false;
  return !!SND_TAPPED||!!(AC&&AC.state==='running')}catch(e){return false}}
function entTvReady(){try{if(performance.now()<2500||document.visibilityState==='hidden')return false;const g=$('#sndg');
  return !(g&&!g.hidden)||performance.now()>15000}catch(e){return true}}
/* ya se le hizo esa entrada en esta sala (también lo de antes, que se anotaba solo con el uid) */
function entHad(d,p,k){return d.u.indexOf(k)>=0||d.u.indexOf(p.uid)>=0}
function entMark(k){try{const d=entDone();if(d.u.indexOf(k)<0){d.u.push(k);d.at=Date.now();LSx.set('j-entd',d)}}catch(e){}}
function entScan(){if(!ENTQ||$('#lobby').hidden||$('#tab-eq').hidden||!NH.code||entLive())return;
  const d=entDone(),tv=entTvReady(),now=Date.now();let ch=false,wait=false;
  nhPlayers().filter(p=>p.team>=0).forEach(p=>{const ce=p.eq&&p.eq.ce,t=ce?ENT.tier(ce):-1;
    /* sin entrada no se apunta: si se la pone ya estando en la sala, le sale (y si se cambia a otra, también) */
    if(t<0)return;const k=p.uid+'|'+ce;if(entHad(d,p,k)||ENTQ.pend[k])return;
    /* su pareja y él esperan su entrada juntos (j_duo.js): la de cada quien sale después */
    if(ENTQ.hold&&ENTQ.hold[p.uid]){wait=true;return}
    if(p.local?!entMeReady():!tv){wait=true;return}
    if(ENTQ.cool[k]>now){wait=true;return}
    ENTQ.pend[k]=1;entArrive(p,ce,t,k)});
  if(ch){d.at=Date.now();LSx.set('j-entd',d)}
  if(wait&&!ENTQ.meT)ENTQ.meT=setTimeout(()=>{ENTQ.meT=0;entScan()},700)}
function entArrive(p,ce,t,k){const it={uid:p.uid,ce,t,k:k||p.uid+'|'+ce,short:false,gen:ENTQ.gen};
  /* si se cambió de entrada mientras esperaba en la fila, sale solo la nueva */
  ENTQ.q=ENTQ.q.filter(x=>{if(x.uid!==p.uid)return true;delete ENTQ.pend[x.k];return false});
  /* las de tarjeta y «Atemporal» (el set del dueño: no hace fila, congela a las demás) salen luego luego */
  if(t<=1||t===4){entPlay(it).catch(()=>{});return}
  ENTQ.q.push(it);ENTQ.st[p.uid]='wait';if(ENTQ.q.length>2)ENTQ.q.forEach(x=>x.short=true);drawLobby();entPump()}
async function entPump(){if(ENTQ.busy)return;const it=ENTQ.q.shift();if(!it)return;ENTQ.busy=true;const g=ENTQ.gen;
  try{await entPlay(it)}catch(e){}
  /* con el reloj de las entradas (si alguien congela el tiempo, también se espera), pero nunca más de 3 s de verdad: la fila no se atora */
  await Promise.race([ENT.wait?ENT.wait(500):new Promise(r=>setTimeout(r,500)),new Promise(r=>setTimeout(r,3000))]);if(g!==ENTQ.gen)return;   /* con el reloj de las entradas: si alguien congela el tiempo, también se espera */
  ENTQ.busy=false;entPump()}
async function entPlay(it){const p=NH.P.get(it.uid);if(!p||it.gen!==ENTQ.gen){delete ENTQ.st[it.uid];delete ENTQ.pend[it.k];return}
  /* si ya salió con su pareja (j_duo.js), su tarjeta no se vuelve a esconder */
  ENTQ.st[it.uid]=it.t>=3&&!(ENTQ.shown&&ENTQ.shown[it.uid])?'hide':'play';drawLobby();
  const li=$(`#lteams li[data-uid="${CSS&&CSS.escape?CSS.escape(it.uid):it.uid}"]`),show=()=>{if(ENTQ.st[it.uid]==='hide'){ENTQ.st[it.uid]='play';drawLobby()}};
  let seen=false;
  /* a prueba de errores (dic 2026: a una jugadora no se le veía la de Lava): si el efecto truena o se tarda de más, su tarjeta
     sale igual (nunca se queda escondida) y la fila sigue; lo que no se alcanzó a ver se vuelve a intentar */
  if(li&&!$('#lobby').hidden){const t0=Date.now();try{const ti=pTit(p);
    await Promise.race([ENT.fx(it.ce,li,{ms:it.short?1500:0,short:it.short,room:$('#lobby .j-lin'),snd:(n,v)=>sfr(n,v),reveal:show,
      p:{n:p.name,t:ti,tc:ti&&p.eq?titCls(p.eq.t).trim():'',av:pAv(p),au:pAu(p)}}),new Promise(r=>setTimeout(r,12000))]);seen=!$('#lobby').hidden}
    catch(e){seen=!$('#lobby').hidden&&Date.now()-t0>1500}show()}
  if(it.gen===ENTQ.gen){delete ENTQ.st[it.uid];delete ENTQ.pend[it.k];
    /* se anota hasta que de verdad se vio; si no se pudo (no estaba su tarjeta o se tapó la sala), se intenta otra vez luego */
    if(seen)entMark(it.k);else ENTQ.cool[it.k]=Date.now()+3000;
    if(!$('#lobby').hidden){drawLobby();if(!seen)setTimeout(()=>{try{entScan()}catch(e){}},3100)}}}
/* al arrancar la partida: se saltan las que falten (quien ya estaba en la sala no la repite al regresar a ella) */
function entSkip(){ENTQ.gen++;ENTQ.q=[];ENTQ.busy=false;ENTQ.st={};ENTQ.pend={};ENTQ.cool={};ENTQ.hold={};ENTQ.shown={};try{ENT.stop()}catch(e){}}
function entStart(){entSkip();try{const d=entDone();nhPlayers().forEach(p=>{const ce=p.eq&&p.eq.ce;if(ce&&ENT.tier(ce)>=0){const k=p.uid+'|'+ce;if(d.u.indexOf(k)<0)d.u.push(k)}});
  d.at=Date.now();LSx.set('j-entd',d)}catch(e){}}
window.ENT=ENT;window.ENTQ=ENTQ;window.__ent={entArrive,entOk,entLive,nhPlayers,entTvReady,entScan,entDone};   /* para las pruebas (en la tele todo va dentro de un bloque) */
