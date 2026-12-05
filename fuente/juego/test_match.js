/* Prueba de la revisión de respuestas: node test_match.js  (no se publica) */
const fs=require('fs');const src=fs.readFileSync(__dirname+'/j_match.js','utf8');
const DB=JSON.parse(fs.readFileSync(__dirname+'/preguntas.json','utf8'));
globalThis.window={__j:{}};let R=null;eval(src+';Object.assign(globalThis,{matchAns,mSig,mLoose});');
const setQ=qi=>{R={q:DB.r[qi],n:DB.r[qi].a.length,rev:[]}};
const res=(qi,t)=>{setQ(qi);const r=matchAns(t);return r.kind==='hit'?r.i:-1};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const KB=['qwertyuiop','asdfghjkl','zxcvbnm'];const nb=c=>{for(let y=0;y<3;y++){const x=KB[y].indexOf(c);if(x>=0){const o=[KB[y][x-1],KB[y][x+1],(KB[y+1]||'')[x],(KB[y-1]||'')[x]].filter(Boolean);return o[Math.floor(rnd()*o.length)]}}return c};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function typo(w,k){const i=1+Math.floor(rnd()*(w.length-2));
  switch(k){case 0:return w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2);case 1:return w.slice(0,i)+w.slice(i+1);case 2:return w.slice(0,i)+w[i]+w.slice(i);case 3:return w.slice(0,i)+nb(w[i])+w.slice(i+1);
    case 4:{const t=w.replace(/v/,'b');if(t!==w)return t;const u=w.replace(/b/,'v');if(u!==w)return u;const z=w.replace(/s/,'z');if(z!==w)return z;return w.replace(/ll/,'y')}}}
/* 1) errores de dedo sobre las formas de cada respuesta */
let tp=0,tok=0;const miss1=[];
DB.r.forEach((q,qi)=>{setQ(qi);q.a.forEach((a,i)=>{[a[0]].concat(a[2]||[]).forEach(ph=>{const ws=norm(ph).split(/\s+/);const L=ws.reduce((b,w,j)=>w.length>ws[b].length?j:b,0);if(ws[L].length<5)return;
  for(let k=0;k<5;k++){const t=typo(ws[L],k);if(!t||t===ws[L])continue;const g=ws.map((w,j)=>j===L?t:w).join(' ');tp++;const r=matchAns(g);if(r.kind==='hit'&&r.i===i)tok++;else if(miss1.length<15)miss1.push(`${qi}.${i} "${g}" (${a[0]}) → ${r.kind==='hit'?q.a[r.i][0]:'no'}`)}})})});
/* 2) respuestas de OTRAS preguntas no deberían contar */
let ng=0,fp=0;const fps=[];
DB.r.forEach((q,qi)=>{for(let k=0;k<12;k++){const oq=DB.r[Math.floor(rnd()*DB.r.length)];if(oq===q)continue;const oa=oq.a[Math.floor(rnd()*oq.a.length)][0];ng++;const r=res(qi,oa);if(r>=0){fp++;if(fps.length<25)fps.push(`${qi} ${q.q.slice(0,40)} ← "${oa}" → ${q.a[r][0]}`)}}});
/* 3) casos reales: [pregunta, lo que escriben, respuesta esperada (-1 = no cuenta)] */
const C=[[3,'principe azul',0],[3,'madrasta',1],[3,'cuento de hadas',2],[3,'hadas',2],[3,'bonitas',3],[3,'princesas',5],[3,'zapatilla de cristal',-1],
 [8,'desvelarme',0],[8,'irse de fiesta',1],[8,'ser rico',2],[8,'hacerse millonario',2],[8,'dormir tarde',0],[8,'dormir hasta tarde',3],[8,'comer chatarra',5],[8,'viajar por el mundo',6],[8,'no tener reglas',4],
 [13,'mickey',0],[13,'charly brown',1],[13,'bart',2],[13,'bugs bunny',3],[13,'lisa',5],[13,'scooby doo',6],[13,'simpson',-1],[13,'homero',-1],
 [24,'pato lucas',0],[24,'lucas',0],[24,'taz',1],[24,'bob esponja',2],[24,'correcaminos',3],[24,'sam bigotes',4],[24,'homero',6],[24,'el coyote',-1],
 [26,'castigado',0],[26,'malas notas',5],[26,'madrugar',6],[26,'quehaceres',3],
 [39,'tirarse un pedo',0],[39,'toser',1],[39,'tos',1],[39,'que te cachen platicando',2],[39,'reirse',3],[39,'que llore el bebe',4],[39,'que suene el telefono',5],
 [98,'jugar videojuegos',0],[98,'jugar en la compu',0],[98,'hablar por cel',1],[98,'platicar',1],[98,'ver series',2],[98,'bailar',3],[98,'oir musica',4],[98,'ir de compras',5],[98,'comprar',5],
 [118,'lavarme los dientes',0],[118,'cepillarme',0],[118,'ponerme la pijama',1],[118,'piyama',1],[118,'ir al bano',2],[118,'rezar',3],[118,'orar',3],[118,'ver el cel',4],[118,'leer',5],[118,'bañarme',6],[118,'dormir',-1],
 [120,'prender el abanico',0],[120,'tomar agua',1],[120,'beber agua',1],[120,'aire acondicionado',2],[120,'meterse a la piscina',3],[120,'quitarse la ropa',4],[120,'banarse',5],[120,'comer nieve',6],
 [129,'me duele la cabeza',0],[129,'tengo calentura',1],[129,'tos',2],[129,'me siento mal',3],[129,'buenos dias',4],[129,'hola doctor',4],[129,'tengo gripe',5],
 [140,'poner la ofrenda',0],[140,'ir al cementerio',1],[140,'comer pan',2],[140,'disfrazarse',3],[140,'flores de cempasuchil',4],[140,'pedir calaverita',5],[140,'hacer el pib',6],[140,'muerto',-1],
 [163,'mandar mensajes',0],[163,'llamar',1],[163,'jugar',3],[163,'tomar selfies',4],[163,'redes',5],[163,'facebook',5],
 [176,'bañarme',0],[176,'desayunar',1],[176,'cepillarme los dientes',2],[176,'vestirme',3],[176,'levantarme',4],[176,'peinarme',5],[176,'hacer la cama',6],
 [215,'darle comida',0],[215,'alimentarla',0],[215,'pasearla',1],[215,'bañarlo',2],[215,'recoger su caca',3],[215,'jugar con el',4],[215,'llevarlo al vet',5],
 [218,'escuchar a la maestra',0],[218,'hablar de las calificaciones',1],[218,'firmar',2],[218,'platicar con los papas',3],[218,'chismear',3],[218,'ver el celular',4],[218,'dormirse',5],[218,'dormir',5],
 [7,'grande',-1],[7,'pie',-1],[6,'palo',-1],[0,'pelo',-1],[0,'comer',-1],[0,'pelo de colores',1],[0,'cabello pintado',1],[7,'bigfoot',0],[7,'nessie',5]];
let cok=0;const cbad=[];C.forEach(([qi,t,e])=>{const r=res(qi,t);if(r===e)cok++;else cbad.push(`${qi} "${t}" → ${r<0?'no':(DB.r[qi].a[r]||['?'])[0]} (esperaba ${e<0?'no':(DB.r[qi].a[e]||['?'])[0]})`)});
console.log(`errores de dedo: ${tok}/${tp} (${(100*tok/tp).toFixed(1)}%)`);miss1.forEach(x=>console.log('   ✗',x));
console.log(`respuestas de otras preguntas que contaron: ${fp}/${ng} (${(100*fp/ng).toFixed(1)}%)`);fps.forEach(x=>console.log('   ?',x));
console.log(`casos reales: ${cok}/${C.length}`);cbad.forEach(x=>console.log('   ✗',x));

/* 4) Ronda Relámpago (mLoose): más flexible. Errores de dedo dobles, palabras de más, muletillas y solo una parte */
let ft=0,fok=0;const fmiss=[];
DB.r.forEach((q,qi)=>{q.a.forEach((a,i)=>{const ws=norm(a[0].replace(/[()]/g,' ')).split(/\s+/).filter(Boolean);const L=ws.reduce((b,w,j)=>w.length>ws[b].length?j:b,0);if(ws[L].length<6)return;
  const t2=typo(typo(ws[L],1+Math.floor(rnd()*3)),3);const g=ws.map((w,j)=>j===L?t2:w).join(' ');ft++;const r=mLoose(q,g);if(r===i)fok++;else if(fmiss.length<10)fmiss.push(`${qi}.${i} "${g}" (${a[0]}) → ${r<0?'no':q.a[r][0]}`)})});
let fng=0,ffp=0;const ffps=[];seed=7;
DB.r.forEach((q,qi)=>{for(let k=0;k<12;k++){const oq=DB.r[Math.floor(rnd()*DB.r.length)];if(oq===q)continue;const oa=oq.a[Math.floor(rnd()*oq.a.length)][0];fng++;const r=mLoose(q,oa);if(r>=0){ffp++;if(ffps.length<25)ffps.push(`${qi} ${q.q.slice(0,40)} ← "${oa}" → ${q.a[r][0]}`)}}});
const FC=[];const fq=t=>DB.r.findIndex(q=>q.q===t);
[['Algo que hace la gente en el gimnasio','pesas','Levantar pesas'],['Algo que hace la gente en el gimnasio','pues levantar pesas','Levantar pesas'],
 ['Algo que hace la gente en el gimnasio','creo que correr jaja','Correr'],
 ['Algo que la gente hace en YouTube','un video','Ver videos'],['Algo que la gente hace en YouTube','los videos','Ver videos'],['Algo que la gente hace en YouTube','videoss','Ver videos'],
 ['Algo que la gente hace en YouTube','escuchr musik','Escuchar música'],['Algo que la gente hace en YouTube','musica','Escuchar música']].forEach(([t,x,e])=>{const qi=fq(t);if(qi<0){FC.push('falta la pregunta '+t);return}
  const r=mLoose(DB.r[qi],x),want=e==null?null:DB.r[qi].a.findIndex(a=>a[0]===e);if(e==null){if(r<0)FC.push(`"${x}" no contó (¿debería?)`)}else if(r!==want)FC.push(`"${x}" → ${r<0?'no':(DB.r[qi].a[r]||['?'])[0]} (esperaba ${e})`)});
console.log(`relámpago, errores de dedo dobles: ${fok}/${ft} (${(100*fok/ft).toFixed(1)}%)`);fmiss.forEach(x=>console.log('   ✗',x));
console.log(`relámpago, respuestas de otras preguntas que contaron: ${ffp}/${fng} (${(100*ffp/fng).toFixed(1)}%)`);ffps.forEach(x=>console.log('   ?',x));
console.log('relámpago, casos:',FC.length?FC:'todos bien');
