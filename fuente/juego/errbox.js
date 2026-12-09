/* navegadores viejitos de teles: lo mínimo que les falta para que el juego arranque */
if(!Element.prototype.getAnimations){Element.prototype.getAnimations=function(){return[]};Element.prototype.getAnimations.__fake=1}
if(!window.ResizeObserver)window.ResizeObserver=function(cb){var els=[];this.observe=function(el){els.push(el);setTimeout(function(){cb([])},300)};this.unobserve=function(){};this.disconnect=function(){els=[]};window.addEventListener('resize',function(){if(els.length)cb([])})};
/* animaciones: los navegadores viejitos piden el principio y el final completos, y no tienen «finished» */
(function(){var ap=Element.prototype.animate;if(!ap)return;var needFix=false;try{var t=document.createElement('div').animate([{opacity:.5}],{duration:1});t.cancel()}catch(e){needFix=true}
  function full(el,k){var kf=Array.isArray(k)?k.map(function(f){var o={};for(var p in f)o[p]=f[p];return o}):null;if(!kf||!kf.length)return k;var n=kf.length;
    kf.forEach(function(f,i){if(f.offset==null)f.offset=n===1?1:(i===0?0:(i===n-1?1:null))});
    if(kf[0].offset!==0)kf.unshift({offset:0});if(kf[kf.length-1].offset!==1)kf.push({offset:1});
    var last=0;for(var i=0;i<kf.length;i++){if(kf[i].offset==null){var j=i;while(kf[j].offset==null)j++;var a=kf[last].offset,b=kf[j].offset,steps=j-last;for(var q=last+1;q<j;q++)kf[q].offset=a+(b-a)*(q-last)/steps;i=j}last=i}
    var cs=getComputedStyle(el),props={};kf.forEach(function(f){for(var p in f)if(p!=='offset'&&p!=='easing'&&p!=='composite')props[p]=1});
    var A=kf[0],Z=kf[kf.length-1];for(var p in props){var cur=cs[p];if(p==='transform'&&(!cur||cur==='none'))cur='none';if(!(p in A))A[p]=cur;if(!(p in Z))Z[p]=cur}return kf}
  function fake(o){var d=typeof o==='number'?o:(o&&o.duration)||0,an={playState:'running',onfinish:null,oncancel:null,currentTime:0,playbackRate:1,cancel:function(){this.playState='idle'},finish:function(){},play:function(){},pause:function(){},reverse:function(){},addEventListener:function(){},removeEventListener:function(){}};
    an.finished=new Promise(function(res){setTimeout(function(){an.playState='finished';if(an.onfinish)try{an.onfinish({})}catch(e){}res(an)},d)});return an}
  if(needFix)Element.prototype.animate=function(k,o){try{return ap.call(this,k,o)}catch(e){try{return ap.call(this,full(this,k),o)}catch(e2){return fake(o)}}};
  if(window.Animation&&!('finished' in Animation.prototype))Object.defineProperty(Animation.prototype,'finished',{configurable:true,get:function(){var a=this;if(!a.__fin)a.__fin=new Promise(function(res){if(a.playState==='finished'){res(a);return}
      var f0=a.onfinish,c0=a.oncancel;a.onfinish=function(ev){if(f0)try{f0.call(a,ev)}catch(e){}res(a)};a.oncancel=function(ev){if(c0)try{c0.call(a,ev)}catch(e){}res(a)}});return a.__fin}});
})();
/* teles viejas (antes de Chrome 84): no hay getAnimations; se anotan las animaciones hechas con animate() para poder
   cancelarlas. Sin esto la cortinilla del botón se quedaba fuera de la pantalla y desde la segunda vez salía todo negro */
(function(){var g=Element.prototype.getAnimations,an=Element.prototype.animate;if(!an||(g&&!g.__fake))return;var L=[];
  function live(x){var s=x.a&&x.a.playState;return s!=='idle'&&(s!=='finished'||x.f)}
  function prune(){L=L.filter(function(x){return x.e.isConnected!==false&&live(x)})}
  Element.prototype.animate=function(k,o){var a=an.call(this,k,o);try{var f=o&&typeof o==='object'?o.fill:'';L.push({e:this,a:a,f:f==='forwards'||f==='both'});if(L.length>200)prune()}catch(e){}return a};
  Element.prototype.getAnimations=function(o){prune();var me=this,sub=o&&o.subtree;return L.filter(function(x){return x.e===me||(sub&&me!==x.e&&me.contains(x.e))}).map(function(x){return x.a})}})();
/* teles (dic 2026, lo pidió el dueño: «mi tele es una Samsung nueva y debería ver los efectos completos»). Antes TODA tele iba en modo
   ligero para siempre, aunque fuera nueva. Ahora:
   - «tv» = es una tele (solo cambia cosas de acomodo y de red, no los efectos).
   - «tvlow» = tele o navegador VIEJO (Chromium menor que 88, como la LG con Chrome 79, o una tele de la que no se sabe la versión):
     modo ligero siempre, como antes.
   - Tele nueva: efectos completos; si se traba, el vigilante de avatars.js (liteWatch) la pasa solo a ligero.
   La versión sale de «Chrome/NN» o, en las Samsung (Tizen), de «…like Gecko) 94.0.4606.31/7.0 TV Safari» (no traen «Chrome/»).
   «lite-v»: una sola vez, a las teles nuevas se les borra el «lite-auto» que les dejó la regla de antes. */
(function(){var ua=navigator.userAgent,m=ua.match(/Chrome\/(\d+)/)||ua.match(/\)\s(\d+)\.\d+\.\d+\.\d+\/\d/),v=m?+m[1]:0,de=document.documentElement,
  tv=/Web0S|webOS|Tizen|SmartTV|SMART-TV|NetCast|HbbTV|BRAVIA|AFT[A-Z]|CrKey|GoogleTV|Android TV/i.test(ua),old=v?v<88:tv;
  if(tv)de.className+=' tv';
  if(old){de.className+=' tvlow';try{if((localStorage.getItem('lite')||'auto')==='auto')localStorage.setItem('lite-auto','1')}catch(e){}}
  else if(tv){try{if(localStorage.getItem('lite-v')!=='2'){localStorage.removeItem('lite-auto');localStorage.setItem('lite-v','2')}}catch(e){}}
  window.__tvInf={tv:tv,v:v,old:!!old}})();
/* teles viejas: «aspect-ratio» (Chrome 88) y «gap» en flex (Chrome 84) no existen y sin ellos las cúpulas del botón
   quedan aplastadas y la pregunta sale sin espacios. Aquí se imitan: alto = ancho ÷ proporción, y márgenes en vez de gap */
(function(){var m=navigator.userAgent.match(/Chrome\/(\d+)/),cv=m?+m[1]:999,noAR=!(window.CSS&&CSS.supports&&CSS.supports('aspect-ratio','1')),noFG=cv<84;
  if(!noAR&&!noFG)return;var AR=[],FG=[],FGS='',T=0,last=0;
  function css(){var t='';[].forEach.call(document.querySelectorAll('style'),function(s){t+=s.textContent+'\n'});return t}
  function rules(t,re,cb){var rx=/([^{}]+)\{([^{}]*)\}/g,r;while((r=rx.exec(t))){var sel=r[1].trim(),v=r[2].match(re);if(!v||sel.charAt(0)==='@'||/^(from|to|[\d.]+%)/.test(sel))continue;
    sel.split(',').forEach(function(s){s=s.trim();if(!s||/::|:before|:after/.test(s))return;try{document.querySelector(s);cb(s,v[1])}catch(e){}})}}
  function arFix(){var todo=[];AR.forEach(function(a){var els=document.querySelectorAll(a.s);for(var i=0;i<els.length;i++){var w=els[i].offsetWidth;if(w)todo.push([els[i],(Math.round(w/a.r*100)/100)+'px'])}});
    todo.forEach(function(x){if(x[0].style.height!==x[1])x[0].style.height=x[1]})}
  function undo(c){[].forEach.call(c.children,function(k){if(k.__fg){k.style.marginLeft=k.__fg.l;k.style.marginTop=k.__fg.t;k.style.marginRight=k.__fg.r;k.style.marginBottom=k.__fg.b;k.__fg=null}})}
  function same(c,key){if(c.__fgk!==key||!c.children.length)return false;for(var i=0;i<c.children.length;i++)if(c.children[i].__fgc!==c)return false;return true}
  function fgFix(){if(!FGS)return;var cs=document.querySelectorAll(FGS),work=[];
    for(var i=0;i<cs.length;i++){var c=cs[i];if(!c.getClientRects().length)continue;var s=getComputedStyle(c),fl=/flex/.test(s.display),cg=parseFloat(s.columnGap)||0,rg=parseFloat(s.rowGap)||0,
      key=fl&&(cg||rg)?[cg,rg,s.flexDirection,s.flexWrap,c.children.length,s.flexWrap!=='nowrap'?c.clientWidth:0].join('|'):'';if(same(c,key))continue;work.push([c,key,cg,rg,s.flexDirection,s.flexWrap])}
    if(!work.length)return false;
    work.forEach(function(w){undo(w[0]);w[0].__fgk=w[1];[].forEach.call(w[0].children,function(k){k.__fgc=w[0]})});
    work.forEach(function(w){var c=w[0];if(!w[1])return;var col=/column/.test(w[4]),rev=/reverse/.test(w[4]),side=col?(rev?'Bottom':'Top'):(rev?'Right':'Left'),g=col?w[3]:w[2];
      w.ks=[].filter.call(c.children,function(k){var s=getComputedStyle(k);return s.display!=='none'&&s.position!=='absolute'&&s.position!=='fixed'});
      w.m=w.ks.map(function(k){return parseFloat(getComputedStyle(k)['margin'+side])||0});w.side=side;w.g=g});
    work.forEach(function(w){if(!w.ks)return;w.ks.forEach(function(k,j){k.__fg={l:k.style.marginLeft,t:k.style.marginTop,r:k.style.marginRight,b:k.style.marginBottom};if(j&&w.g)k.style['margin'+w.side]=(w.m[j]+w.g)+'px'})});
    work.forEach(function(w){var c=w[0];if(!w.ks||/column/.test(w[4])||!w[3]||w[5]==='nowrap'||w.ks.length<2)return;var top=w.ks[0].offsetTop,mt=w.ks.map(function(k){return k.offsetTop>top+1?parseFloat(getComputedStyle(k).marginTop)+w[3]:null});
      w.ks.forEach(function(k,j){if(mt[j]!=null)k.style.marginTop=mt[j]+'px'})});return true}
  function run(){T=0;last=Date.now();try{if(noAR)arFix();if(noFG&&fgFix())if(noAR)arFix()}catch(e){}}
  function soon(){if(T)return;var d=Math.max(0,120-(Date.now()-last));T=setTimeout(function(){(window.requestAnimationFrame||setTimeout)(run)},d)}
  function init(){var t=css();if(noAR)rules(t,/(?:^|[;\s])aspect-ratio\s*:\s*([\d.]+(?:\s*\/\s*[\d.]+)?)/,function(s,v){var p=v.split('/'),r=p.length>1?parseFloat(p[0])/parseFloat(p[1]):parseFloat(p[0]);if(r>0)AR.push({s:s,r:r})});
    if(noFG){var seen={};rules(t,/(?:^|[;\s])((?:row-|column-)?gap)\s*:/,function(s){if(!seen[s]){seen[s]=1;FG.push(s)}});FGS=FG.join(',')}
    run();new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var x=ms[i];if(x.type==='attributes'){soon();return}for(var j=0;j<x.addedNodes.length;j++)if(x.addedNodes[j].nodeType===1){soon();return}}})
      .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
    window.addEventListener('resize',function(){FG.length&&[].forEach.call(document.querySelectorAll(FGS),function(c){c.__fgk=null});soon()});setInterval(soon,4000);window.__oldfix={run:run,AR:AR,FG:FG}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();
/* si algo truena (sobre todo en navegadores viejitos de teles), se muestra aquí para poder arreglarlo */
(function(){var shown={},n=0;window.__navVer=function(){return ver()};function ver(){var m=navigator.userAgent.match(/(Chrome|Chromium|Firefox|Version)\/(\d+)/);var w=/Web0S|webOS/i.test(navigator.userAgent)?'LG webOS':/Tizen/i.test(navigator.userAgent)?'Samsung Tizen':'';return(w?w+' · ':'')+(m?m[1]+' '+m[2]:navigator.userAgent.slice(0,60))}
function show(msg,where){msg=String(msg||'').slice(0,160);if(/ResizeObserver loop|Script error\.?$/.test(msg)||shown[msg]||n>=3)return;shown[msg]=1;n++;
  function put(){var b=document.getElementById('errbox');if(!b){b=document.createElement('div');b.id='errbox';b.setAttribute('role','alert');
      b.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;padding:10px 14px;border-radius:12px;background:#3a0b16;color:#fff;font:14px/1.35 sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.6);border:2px solid #ff5c7a';
      b.innerHTML='<b>⚠️ Algo falló en esta pantalla.</b> Mándale foto de esto a quien hizo el juego.<div id="errlist" style="margin-top:6px;font:12px/1.35 monospace;white-space:pre-wrap"></div><button type="button" style="margin-top:6px;padding:4px 12px;border-radius:8px;border:0;background:#fff;color:#3a0b16;font-weight:700" onclick="this.parentNode.remove()">Cerrar</button>';
      document.body.appendChild(b)}var l=document.getElementById('errlist');l.textContent+=(l.textContent?'\n':'')+'• '+msg+(where?' ('+where+')':'')+(l.textContent?'':'\n  Navegador: '+ver())}
  if(document.body)put();else document.addEventListener('DOMContentLoaded',put)}
window.addEventListener('error',function(e){if(e&&e.message)show(e.message,(e.lineno?'línea '+e.lineno:'')+(e.colno?':'+e.colno:''))});
window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;show(r&&r.message?r.message:r,'promesa')});})();
