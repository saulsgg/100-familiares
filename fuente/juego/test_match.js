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
/* 3) casos reales: [pregunta, lo que escriben, respuesta que debe contar (null = no cuenta)]. Van por el texto de la
   pregunta (antes iban por número y se desacomodaban al cambiar el banco); si una pregunta ya no está, se avisa. */
const C=[['Algo que haces antes de dormir',[['lavarme los dientes','Lavarte los dientes'],['cepillarme','Lavarte los dientes'],['ponerme la pijama','Ponerte la pijama'],['piyama','Ponerte la pijama'],['ir al bano','Ir al baño'],['rezar','Rezar'],['orar','Rezar'],['ver el cel','Ver el celular'],['leer','Leer un cuento'],['bañarme','Bañarte'],['dormir',null]]],
 ['Algo que hace la gente cuando hace mucho calor',[['prender el abanico','Prender el ventilador'],['tomar agua','Tomar agua'],['beber agua','Tomar agua'],['aire acondicionado','Prender el aire'],['meterse a la piscina','Meterse a la alberca'],['quitarse la ropa','Quitarse ropa'],['banarse','Bañarse'],['comer nieve','Comer helado']]],
 ['Algo que le dices al doctor en la consulta',[['me duele la cabeza','Me duele'],['tengo calentura','Tengo fiebre'],['tos','Tengo tos'],['me siento mal','Me siento mal'],['buenos dias','Buenos días'],['hola doctor','Buenos días'],['tengo gripe','Tengo gripa']]],
 ['Algo que se hace en Día de Muertos',[['poner la ofrenda','Poner el altar'],['ir al cementerio','Ir al panteón'],['comer pan','Comer pan de muerto'],['disfrazarse','Disfrazarse'],['flores de cempasuchil','Poner flores'],['pedir calaverita','Pedir calaverita'],['muerto',null]]],
 ['Algo que la gente hace en el celular',[['mandar mensajes','Mandar mensajes'],['llamar','Llamar'],['jugar','Jugar'],['tomar selfies','Tomar fotos'],['redes','Redes sociales'],['facebook','Redes sociales']]],
 ['Algo que haces en la mañana antes de ir a la escuela',[['bañarme','Bañarte'],['desayunar','Desayunar'],['cepillarme los dientes','Lavarte los dientes'],['vestirme','Vestirte'],['levantarme','Levantarte'],['peinarme','Peinarte'],['hacer la cama','Tender la cama']]],
 ['Algo que hace un adolescente encerrado en su cuarto',[['jugar videojuegos','Jugar videojuegos'],['hablar por cel','Usar el celular'],['ver series','Ver series'],['oir musica','Escuchar música']]],
 ['Algo que te pide el doctor que dejes',[['desvelarme','Desvelarte'],['dormir tarde','Desvelarte'],['comer chatarra','Comida chatarra'],['cigarro','Fumar'],['cerveza','Alcohol'],['coca','Refresco'],['ir al doctor',null]]],
 ['Algo que dices al contestar el teléfono',[['bueno','¿Bueno?'],['diga','¿Diga?'],['quien habla','¿Quién habla?'],['quiubo','¿Qué pasó?'],['adios',null]]],
 ['Una mascota que un niño quiere y sus papás no lo dejan tener',[['perrito','Un perro'],['serpiente','Una víbora'],['chango','Un mono'],['poni','Un caballo'],['hamster','Un hámster']]],
 ['Un sabor de tamal',[['de pollo','Pollo'],['rajas','Rajas con queso'],['de dulce','Dulce'],['salsa verde','Verde']]]];
let cok=0,cn=0;const cbad=[];C.forEach(([qt,L])=>{const qi=DB.r.findIndex(q=>q.q===qt);if(qi<0){cbad.push(`ya no está la pregunta «${qt}»`);return}
  L.forEach(([t,e])=>{cn++;const r=res(qi,t),got=r<0?null:DB.r[qi].a[r][0];if(got===e)cok++;else cbad.push(`${qt.slice(0,40)} "${t}" → ${got||'no'} (esperaba ${e||'no'})`)})});
console.log(`errores de dedo: ${tok}/${tp} (${(100*tok/tp).toFixed(1)}%)`);miss1.forEach(x=>console.log('   ✗',x));
console.log(`respuestas de otras preguntas que contaron: ${fp}/${ng} (${(100*fp/ng).toFixed(1)}%)`);fps.forEach(x=>console.log('   ?',x));
console.log(`casos reales: ${cok}/${cn}`);cbad.forEach(x=>console.log('   ✗',x));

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
