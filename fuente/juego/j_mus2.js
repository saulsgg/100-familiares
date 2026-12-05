/* ===================== MÚSICA NUEVA (plan grande, dic 2026; aprobada por el dueño y prendida de entrada desde la v86) =====================
   Piezas originales en sounds/musica/ (las arma fuente/musica/componer.py): sala (en la sala de espera; en Navidad la
   versión navideña), juego (durante la partida, más bajita), cortinilla (al empezar la partida) y ganaron (al final).
   Los loops ya vienen de una sola vuelta exacta: se repiten tal cual. Va prendida de entrada; ?mus=vieja (o localStorage j-mus2=0)
   vuelve a la música de antes y ?mus=nueva la regresa. */
const MU2={on:false,ld:null,
  want(){try{const q=new URLSearchParams(location.search).get('mus');if(q==='nueva')LSx.set('j-mus2',1);else if(q==='vieja')LSx.set('j-mus2',0)}catch(e){}return !!LSx.get('j-mus2',1)},
  load(){if(this.ld||!ac())return this.ld||Promise.resolve();
    this.ld=Promise.all(['sala','sala_navidad','juego','cortinilla','ganaron','oro'].map(n=>fetch('sounds/musica/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{BUF['m:'+n]=b;if(TRK['m:'+n])MUS.sync()}).catch(()=>{})));return this.ld}};
MU2.on=MU2.want();
if(MU2.on){
  TRK['m:sala']={one:1,bpm:104};TRK['m:sala_navidad']={one:1,bpm:104};TRK['m:juego']={one:1,bpm:96};
  {const p0=MUS.prep;MUS.prep=function(n){const T=TRK[n];if(T&&T.one)return BUF[n]||null;return p0.call(this,n)}}
  MUS.name=function(){const lob=$('#lobby')&&!$('#lobby').hidden,e=evNow();return lob?(e&&e.deco==='nav'?'m:sala_navidad':'m:sala'):'m:juego'};
  {const l0=loadSounds;loadSounds=function(){const r=l0.apply(this,arguments);MU2.load();return r}}
  /* al abrir o cerrar la sala cambia la pieza */
  {const lb=$('#lobby');if(lb)new MutationObserver(()=>{try{MUS.sync()}catch(e){}}).observe(lb,{attributes:true,attributeFilter:['hidden']})}
  /* cortinilla al empezar la partida y «ganaron» al final */
  $('#lobok').addEventListener('click',()=>{MU2.load().then(()=>{if(G.ri<=1&&!S.mute){MUS.duck(7500);sf('m:cortinilla',.8)}})});
  {const f0=finStart;finStart=function(){const r=f0.apply(this,arguments);try{if(!S.mute){MUS.duck(6500);sf('m:ganaron',.8)}}catch(e){}return r}}
}
window.__j.mu2={MU2,MUS,bufs:()=>Object.keys(BUF).filter(k=>k.startsWith("m:"))};
