/* ===================== cliente del servidor propio (Cloudflare) =====================
   Se usa igual que el cliente de los servidores públicos (Paho), así el resto del juego no cambia.
   Los temas y mensajes son los mismos; solo cambia por dónde viajan (más cerca y más rápido). */
const CFURL='wss://cien-familiares.100familiares.workers.dev/mq';
function CFClient(url,id){this.url=url;this.id=id;this.ws=null;this.up=false;this.cbs=new Map();this.n=0;this.onMessageArrived=null;this.onConnectionLost=null}
CFClient.prototype.connect=function(o){const self=this;let done=false;o=o||{};
  try{this.ws=new WebSocket(this.url)}catch(e){setTimeout(()=>o.onFailure&&o.onFailure({errorCode:-1,errorMessage:'no abrió'}),0);return}
  const tm=setTimeout(()=>{if(done)return;done=true;try{self.ws.close()}catch(e){}o.onFailure&&o.onFailure({errorCode:-2,errorMessage:'tardó mucho'})},(o.timeout||8)*1000);
  this.ws.onopen=()=>{if(done)return;done=true;clearTimeout(tm);self.up=true;self.pi=setInterval(()=>{try{self.ws.send('{"o":"ping"}')}catch(e){}},25000);o.onSuccess&&o.onSuccess()};
  this.ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}
    if(m.o==='m'){if(self.onMessageArrived)self.onMessageArrived({destinationName:m.t,payloadString:m.m})}
    else if(m.o==='ok'){const cb=self.cbs.get(m.i);if(cb){self.cbs.delete(m.i);cb()}}};
  this.ws.onclose=()=>{clearInterval(self.pi);const was=self.up;self.up=false;
    if(!done){done=true;clearTimeout(tm);o.onFailure&&o.onFailure({errorCode:-3,errorMessage:'se cerró'});return}
    if(was&&!self.byMe&&self.onConnectionLost)self.onConnectionLost({errorCode:8,errorMessage:'se cerró'})};
  this.ws.onerror=()=>{}};
CFClient.prototype.isConnected=function(){return this.up};
CFClient.prototype.subscribe=function(t,o){o=o||{};const i=++this.n;if(o.onSuccess)this.cbs.set(i,o.onSuccess);try{this.ws.send(JSON.stringify({o:'s',t,i}))}catch(e){o.onFailure&&o.onFailure({})}};
CFClient.prototype.unsubscribe=function(t){try{this.ws.send(JSON.stringify({o:'u',t}))}catch(e){}};
CFClient.prototype.send=function(t,p,q,r){if(t&&typeof t==='object'){p=t.payloadString;r=t.retained;t=t.destinationName}if(!this.up)throw new Error('sin conexión');this.ws.send(JSON.stringify({o:'p',t,m:String(p),r:r?1:0}))};
CFClient.prototype.disconnect=function(){this.byMe=true;this.up=false;try{this.ws.close()}catch(e){}};
const mqClient=(u,id)=>/^cf:/.test(u)?new CFClient(u.slice(3),id):new Paho.Client(u,id);
/* en pruebas locales: localStorage cf-local = 1 usa el servidor de prueba */
const CFLOCAL=(()=>{try{return /^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&localStorage.getItem('cf-local')==='1'}catch(e){return false}})();
/* ===================== PIN DEL ANFITRIÓN Y CÓDIGO DEL CREADOR =====================
   Solo el servidor propio los revisa (con límite de intentos); aquí no hay nada de ellos. Si están bien, regresa una
   llave firmada que el celular guarda. En las pruebas (127.0.0.1) se pregunta al servidor de prueba. */
const ADMAPI=(()=>{try{if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return'http://127.0.0.1:8787'}catch(e){}return CFURL.replace(/^wss:/,'https:').replace(/\/mq$/,'')})();
async function admPost(a,b){try{const r=await fetch(ADMAPI+'/cuenta/'+a,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b||{})});return await r.json()}catch(e){return{e:'red'}}}
const admKeyFmt=t=>typeof t==='string'&&/^\d{12,14}\.[0-9a-f]{64}$/.test(t);
/* ===================== BOTÓN PAREJO =====================
   Una pantalla táctil tarda más en avisar el toque que un mouse o un teclado. Para que quien juega desde la pantalla
   grande (o desde una compu) no gane siempre, a esos toques se les suma este tanto (en milésimas de segundo). */
const BZ_TACTIL=60;
const bzComp=pt=>pt&&pt!=='touch'&&pt!=='pen'?BZ_TACTIL:0;
