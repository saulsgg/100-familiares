/* ===================== ¿ESTÁ EN EL TABLERO? (compara lo que escribieron con las respuestas) =====================
   Cada respuesta tiene varias formas de decirse (la principal y sus alias). Para que cuente, lo que escribieron
   debe traer TODAS las palabras importantes de alguna de esas formas (puede traer palabras de más).
   Cada palabra se compara: igual, misma raíz (verbo conjugado, plural, diminutivo), mismo sonido (b/v, s/z/c…),
   sinónimo, o error de dedo (letras volteadas, tecla vecina, letra doble). */
const MSTOP=new Set('el la los las lo un una unos unas de del al a y e o u en con sin por para su sus tu tus mi mis se te le les me nos que como cuando donde esta estan este esto eso otro otra otros otras es son ser estar hacer tener ir muy mas algo cosa cosas mucha muchas'.split(' '));
const mNorm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[.'’´`]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
/* quita pronombres pegados al verbo: rascarse → rascar, comerselo → comer */
const mClit=w=>w.length>6?w.replace(/(ar|er|ir|ando|iendo)(selos|selas|selo|sela|nos|los|las|les|se|lo|la|le|me|te)$/,'$1'):w;
const MSUF=['ecitos','ecitas','isimos','isimas','aciones','iciones','amente','citos','citas','isimo','isima','ieron','abamos','aron','iendo','ando','itos','itas','acion','icion','mente','cito','cita','ados','idos','adas','idas','aban','abas','emos','imos','amos','ito','ita','ado','ido','ada','ida','aba','ian','ias','ar','er','ir','an','en','os','as','es','ia','o','a','e','s'];
function mStem(w){for(const s of MSUF)if(w.length-s.length>=3&&w.endsWith(s))return w.slice(0,-s.length);return w}
/* cómo suena: b/v, s/z/c, k/qu/c, ll/y, h muda, g/j… así “jirafa” y “girafa” son lo mismo */
function mPh(w){return w.replace(/ch/g,'§').replace(/h/g,'').replace(/§/g,'ch').replace(/gu([ei])/g,'¤$1').replace(/g([ei])/g,'j$1').replace(/¤/g,'g')
  .replace(/qu([ei])/g,'k$1').replace(/c([ei])/g,'s$1').replace(/c(?!h)/g,'k').replace(/z/g,'s').replace(/v/g,'b').replace(/w/g,'u').replace(/ll/g,'y').replace(/y$/,'i').replace(/(.)\1+/g,'$1')}
/* palabras que significan lo mismo (español de México) */
const MSYN=new Map();
['carro coche auto automovil nave','tele television tv televisor','compu computadora pc laptop computador lap','cel celular telefono movil smartphone','refri refrigerador nevera','sabritas papitas frituras chips',
 'perro perrito lomito firulais','gato gatito michi minino','dinero lana feria varo plata billete billetes efectivo','novio novia pareja','bici bicicleta','lentes anteojos gafas espejuelos','pay pie pai',
 'hotdog jocho dogo','dulces golosinas caramelos','botanas snacks botana','chamarra abrigo chaqueta','cobija cobertor manta frazada','chupon chupete',
 'cerdo puerco cochino marrano chancho cerdito puerquito cochinito','borrego oveja','chivo cabra','mono chango simio','vibora serpiente culebra','guepardo chita','zorrillo mofeta',
 'burro asno','moto motocicleta','camion autobus bus','escusado excusado inodoro wc','pipi pis orinar','popo caca','pedo gas gases flatulencia pedorrearse','maestro maestra profe profesor profesora',
 'escuela colegio','recreo receso','musica canciones cancion rola rolas','pelicula peli','refresco soda coca chesco','sandia patilla','platano banana','jitomate tomate','elote mazorca','palomitas pochoclos',
 'cacahuate mani','chicle goma','regalo obsequio','fiesta pachanga reventon fiestota','bonita bonito guapa guapo linda lindo hermosa hermoso','inteligente listo','rico millonario','miedo susto',
 'fantasma espanto','coco cuco','pelo cabello','panza estomago barriga pancita','abecedario abc alfabeto','matematicas mate mates','zapatos tenis calzado','mosquito mosco zancudo',
 'pajaro pajarito ave','perico loro','pistola arma','pizarron pizarra pintarron','alberca piscina','cohete cuete','policia poli','bano sanitario','lonche refrigerio',
 'cuarto recamara habitacion','sueter sudadera','playera camiseta','calcetines calcetas','pijama piyama','videojuegos videojuego maquinitas','ventilador abanico',
 'aventar tirar lanzar arrojar','rapido veloz','chamaco nino chavo chiquillo morro escuincle chamaquito huerco','mama mami madre','abuela abuelita','abuelo abuelito',
 'pez peces pescado pescados pescadito pescaditos','futbol fut soccer',
 'hablar platicar conversar charlar chismear chismosear cotorrear','trabajo chamba jale','trabajar chambear','cerveza chela cheve birra','dormir mimir','enojado enojada molesto molesta',
 'enojarse molestarse','llorar chillar','banarse ducharse','ducha regadera','amigo amiga cuate compa carnal valedor','bebe bebito nene','borracho ebrio briago tomado',
 'cansado cansada agotado agotada','feo fea horrible','grande enorme gigante','chiquito chiquita pequeno pequena','caminar andar','manejar conducir','llamar telefonear',
 'mensaje mensajito sms','foto fotografia selfie','internet wifi','audifonos auriculares','control mando','trastes platos','recoger levantar','limpiar asear','tarea deberes',
 'examen prueba','cuaderno libreta','pluma boligrafo','gorra cachucha','anillo sortija','aretes arracadas','pan bolillo','galleta galletas','frijoles frijolitos',
 'chile chiles picante','sombrilla paraguas','ladron ratero','doctor medico doc','hospital clinica','dientes muelas','mentir mentira','morir muerte','huevo blanquillo',
 'cafe cafecito','bolsa bolso','sillon sofa','foco bombilla','lavar lavado','cocinar guisar','mandar enviar','ver mirar','esconder ocultar','pelear discutir','regañar reganar','calificaciones notas','reir carcajear risa carcajada','rezar orar','fiebre calentura temperatura','altar ofrenda','panteon cementerio','veterinario vet','desvelarse trasnochar'].forEach((g,k)=>g.split(' ').forEach(w=>MSYN.set(w,k)));
/* también por raíz (hablando → hablar), salvo raíces que comparten dos grupos distintos */
{const st=new Map();MSYN.forEach((k,w)=>{const s=mStem(w);if(s.length<4||s===w)return;if(!st.has(s))st.set(s,new Set());st.get(s).add(k)});st.forEach((ks,s)=>{if(ks.size===1&&!MSYN.has(s))MSYN.set(s,[...ks][0])})}
const mSyn=w=>{let k=MSYN.get(w);if(k==null&&w.endsWith('es'))k=MSYN.get(w.slice(0,-2));if(k==null&&w.endsWith('s'))k=MSYN.get(w.slice(0,-1));if(k==null){const s=mStem(w);if(s.length>=4)k=MSYN.get(s)}return k};
/* palabras que casi cualquier respuesta podría traer: no bastan solas */
const MWEAK=new Set('ver usar comer comida tomar jugar poner dar decir pedir sacar echar echarse meterse ponerse gente persona personas casa cosa ir hacer tener'.split(' '));
const mIsWeak=w=>MWEAK.has(w)||MWEAK.has(mClit(w));
/* errores de dedo: letras volteadas, tecla vecina, letra repetida */
const MKB=['qwertyuiop','asdfghjkl','zxcvbnm'],MADJ=new Set();
MKB.forEach((r,y)=>[...r].forEach((c,x)=>[[0,1],[0,-1],[1,0],[1,-1],[-1,0],[-1,1]].forEach(([dy,dx])=>{const o=(MKB[y+dy]||'')[x+dx];if(o)MADJ.add(c+o)})));
function mDL(a,b){const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);const d=[];for(let i=0;i<=m;i++){d[i]=new Array(n+1);d[i][0]=i}for(let j=0;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const ca=a[i-1],cb=b[j-1];
    let v=Math.min(d[i-1][j]+(i>1&&a[i-2]===ca?.5:1),d[i][j-1]+(j>1&&b[j-2]===cb?.5:1),d[i-1][j-1]+(ca===cb?0:MADJ.has(ca+cb)?.5:1.1));
    if(i>1&&j>1&&ca===b[j-2]&&a[i-2]===cb)v=Math.min(v,d[i-2][j-2]+.6);d[i][j]=v}return d[m][n]}
const mTol=n=>n<=3?0:n<=4?.6:n<=6?1:n<=9?1.6:2.2;
/* 2 = es la misma palabra (o sinónimo, o suena igual, o mismo verbo); 1 = parece error de dedo; 0 = no */
const MNUM={0:'cero',1:'uno',2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve',10:'diez',11:'once',12:'doce',15:'quince',20:'veinte',24:'veinticuatro',30:'treinta',50:'cincuenta',100:'cien',1000:'mil'};
/* palabras que se parecen (misma raíz o sinónimo por raíz) pero NO son lo mismo: «mosca» ≠ «mosco/mosquito/zancudo» */
const MNOT=[['mosca','moscas'],['mosco','moscos','mosquito','mosquitos','zancudo','zancudos']],MNOTI=new Map();MNOT.forEach((g,k)=>g.forEach(w=>MNOTI.set(w,k)));
function mTok(g0,a0){g0=MNUM[g0]||g0;a0=MNUM[a0]||a0;if(g0===a0)return 2;{const x=MNOTI.get(g0),y=MNOTI.get(a0);if(x!=null&&y!=null&&x!==y)return 0}const g=mClit(g0),a=mClit(a0);if(g===a)return 2;const sg=mStem(g),sa=mStem(a);if(sg===sa)return sg.length>=4?2:1;
  const pg=mPh(g),pa=mPh(a);if(pg===pa)return 2;const spg=mStem(pg),spa=mStem(pa);if(spg===spa&&spg.length>=4)return 2;
  const x=mSyn(g);if(x!=null&&x===mSyn(a))return 2;
  if(pg[0]!==pa[0]&&g[0]!==a[0])return 0;
  const ok=(x,y)=>mDL(x,y)<=mTol(Math.max(x.length,y.length));return ok(g0,a0)||ok(g,a)||ok(pg,pa)?1:0}
const mWords=s=>mNorm(s).split(' ').filter(Boolean);
function mSig(s){const w=mWords(s),k=w.filter(x=>!MSTOP.has(x));return k.length?k:w}
function mReq(s){const k=mSig(s),r=k.filter(x=>!mIsWeak(x));return r.length?r:k}
/* qué tan bien cubre lo escrito una forma de decir la respuesta: 0 = no cuenta */
function mCover(gT,phrase,opt){const req=mReq(phrase),all=mSig(phrase).concat(opt||[]);if(!req.length)return 0;
  let sum=0,strong=0;for(const r of req){let b=0;for(const g of gT){const v=mTok(g,r);if(v>b){b=v;if(b===2)break}}if(!b)return 0;sum+=b;if(b===2)strong++}
  if(req.length>=2&&!strong)return 0;
  let used=0;for(const g of gT){for(const a of all)if(mTok(g,a)){used++;break}}
  /* si escribieron mucho más de lo que se parece, solo cuenta si lo que se parece es exacto (no error de dedo) */
  if(used/gT.length<.5&&strong<req.length)return 0;
  /* si nada se parece de verdad (todo es "error de dedo") y sobran palabras que no tienen que ver, no cuenta ("dinosaurio volador" ≠ "borrador") */
  if(!strong&&used<gT.length)return 0;
  return sum/(2*req.length)+.5*used/gT.length+(gT.length===all.length?.02:0)}
/* contra la respuesta y sus otras formas de decirla */
const mGlue=s=>mPh(mNorm(s).replace(/ /g,''));
/* emojis (o algo sin letras): se compara tal cual */
const mRaw=s=>String(s).replace(/[\uFE0E\uFE0F\s]/g,'');
function mBest(text,a){if(!mNorm(text)){const r=mRaw(text);return r&&[a[0]].concat(a[2]||[]).some(x=>mRaw(x)===r)?2.5:0}const g=mGlue(text);if(g.length>=3&&[a[0]].concat(a[2]||[]).some(x=>mGlue(x)===g||mGlue(x.replace(/\(.*?\)/g,' '))===g))return 2.5;
  const gT=mSig(text);if(!gT.length)return 0;
  const main=a[0].replace(/\(.*?\)/g,' '),opt=mSig((a[0].match(/\((.*?)\)/g)||[]).join(' '));
  let best=mCover(gT,main,opt);for(const x of a[2]||[]){const s=mCover(gT,x)*.999;if(s>best)best=s}return best}
/* hit (i), dup (ya estaba destapada) o miss */
function matchAns(text){const n=R.n;let best=0,list=[];
  for(let i=0;i<n;i++){const s=mBest(text,R.q.a[i]);if(!s)continue;if(s>best+1e-9){best=s;list=[i]}else if(Math.abs(s-best)<1e-9)list.push(i)}
  if(!list.length)return{kind:'miss'};const open=list.filter(i=>!R.rev[i]);return open.length?{kind:'hit',i:open[0]}:{kind:'dup',i:list[0]}}

/* "casi": todo lo que escribieron está en una respuesta escondida, pero le falta lo importante ("comer" → "Comer helado").
   No cuenta solo: lo decide el árbitro (votación y el admin). Regresa el número de la respuesta o -1. */
function mNear(text){const gT=mSig(text);if(!gT.length||!R)return -1;
  for(let i=0;i<R.n;i++){if(R.rev[i])continue;const a=R.q.a[i],all=mSig(a[0].replace(/[()]/g,' ')).concat(...(a[2]||[]).map(x=>mSig(x)));
    if(gT.every(g=>all.some(w=>mTok(g,w)===2)))return i}
  return -1}
/* Ronda Relámpago (dic 2026): ahí se escribe con prisa y no hay árbitro, así que se acepta más que en la ronda normal:
   muletillas («pues», «creo que», «jaja»), errores de dedo más grandes, palabras cortadas («refrige») y que lo escrito
   sea parte de la respuesta («pesas» → «Levantar pesas»). Si lo escrito se parece a varias, gana la que más se parece
   (y si empatan, la más popular). Regresa el número de la respuesta o -1. */
const MFILL=new Set('pues pus pos ps creo yo digo mmm mm mmmm eh ehh este ah ay tipo osea bueno ok okey obvio obviamente quizas quiza seguro seguramente tal vez segun'.split(' '));
function mLTok(g,a){const v=mTok(g,a);if(v)return v;
  if(g.length>=4&&a.length>=5&&a.startsWith(g)&&g.length>=a.length*.6)return 1;
  const pg=mPh(mClit(g)),pa=mPh(mClit(a)),n=Math.max(pg.length,pa.length);if(n<6||pg[0]!==pa[0])return 0;
  return mDL(pg,pa)<=mTol(n)+.5?1:0}
function mLoose(q,text){const t0=mNorm(text),t=t0.split(' ').filter(w=>w&&!MFILL.has(w)&&!/^(ja|je|ji|jo|xd)+$/.test(w)).join(' ');
  /* primero tal cual («bueno», «seguro» o «yo-yo» también pueden ser la respuesta) y luego sin muletillas */
  let best=0,bi=-1;(t&&t!==t0?[text,t]:[text]).forEach(x=>q.a.forEach((a,i)=>{const s=mBest(x,a);if(s>best+1e-9){best=s;bi=i}}));if(bi>=0||!t)return bi;
  const gT=mSig(t).filter(g=>g.length>2||/\d/.test(g));if(!gT.length)return -1;
  q.a.forEach((a,i)=>{const forms=[a[0].replace(/[()]/g,' ')].concat(a[2]||[]);
    for(const f of forms){const W=mSig(f),req=mReq(f);if(!W.length)continue;let sum=0,ok=true,st=0;const cov=new Set();
      for(const g of gT){let b=0,bw=null;for(const w of W){const v=mLTok(g,w);if(v>b){b=v;bw=w;if(v===2)break}}if(!b){ok=false;break}sum+=b;if(b===2)st++;if(req.includes(bw))cov.add(bw)}
      /* que todo lo escrito tenga que ver, que traiga algo importante y, si todo es «error de dedo», que esté completa */
      if(!ok||![...cov].some(w=>!mIsWeak(w))||(!st&&cov.size<req.length))continue;
      const s=cov.size/req.length+.5*sum/(2*gT.length);if(s>best+1e-9){best=s;bi=i}}});
  return bi}
window.__j.mLoose=mLoose;window.__j.mNear=mNear;window.__j.matchAns=matchAns;
