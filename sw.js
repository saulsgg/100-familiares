/* Guarda la app en el aparato para que abra rápido; si hay versión nueva, la baja. */
const V='botones-v102';
const FILES=['./','index.html','juego.html','ver.html','app.css','race.css','cmd.css','app.js','version.js','news.js','lite.css','avatars.js','logros.js','auras.js','tienda.js','eventos.js','diario.js','vest2.js','grupo.js','comodines.js','publico.js','clas.js','evo.js','cfmq.js','nube.js','vendor/qrcode.js','manifest.webmanifest',
  'fonts/lilita.woff2','fonts/rubik-500.woff2','fonts/rubik-700.woff2','fonts/rubik-800.woff2',
  'icons/icon-192.png','icons/icon-512.png','vendor/paho-mqtt.min.js',
  'sounds/lr.mp3','sounds/ya.mp3','sounds/bz0.mp3','sounds/bz1.mp3','sounds/fin.mp3','sounds/rec.mp3','sounds/went.mp3','img/tuto/1.webp','img/tuto/2.webp','img/tuto/3.webp','img/tuto/4.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='bt-estado').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* primero la red (para estrenar cambios), y si no hay internet, lo guardado */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  /* las páginas siempre se revisan con el servidor (sin esto el navegador podía dar una versión vieja por unos minutos) */
  const req=e.request.mode==='navigate'?fetch(u.href,{cache:'no-cache',credentials:'same-origin'}):fetch(new Request(e.request,{cache:'no-cache'}));
  e.respondWith(req.then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
/* avisos inteligentes (plan grande, dic 2026): el celular deja su estado en la caché «bt-estado» (diario.js). Solo a quien
   entró en los últimos 2 días, máximo 1 al día y nunca de noche (9 a 21 h): cumpleaños, misión a punto (80 %) o tienda nueva. */
async function avisar(){try{const c=await caches.open('bt-estado'),r=await c.match('/__estado');if(!r)return;const st=await r.json();if(!st||!st.on)return;
  const now=new Date(),h=now.getHours(),d=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  if(h<9||h>=21||Date.now()-(+st.last||0)>2*864e5)return;const lr=await c.match('/__aviso'),last=lr?await lr.text():'';if(last===d)return;
  let t='',b='';const md=d.slice(5);
  if(st.bd&&st.bd===md){t='🎂 ¡Feliz cumpleaños!';b='Hoy tienes regalo y marco especial. ¡Entra a jugar!'}
  else if(st.mis&&st.mis.length){t='✅ ¡Ya casi!';b='Te falta poquito para: '+st.mis[0]}
  else{t='🛒 ¡Tienda nueva!';b='Hoy hay cosas nuevas en la tiendita. Y la pregunta del día te espera.'}
  await self.registration.showNotification(t,{body:b,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'bt-aviso'});await c.put('/__aviso',new Response(d))}catch(e){}}
self.addEventListener('periodicsync',e=>{if(e.tag==='bt-avisos')e.waitUntil(avisar())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>{for(const w of L)if('focus' in w)return w.focus();return self.clients.openWindow('./')}))});
