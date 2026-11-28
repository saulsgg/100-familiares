/* navegadores viejitos de teles: lo mínimo que les falta para que el juego arranque */
if(!Element.prototype.getAnimations)Element.prototype.getAnimations=function(){return[]};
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
/* teles: siempre en modo ligero (sus procesadores son lentos para tanto efecto) */
(function(){var ua=navigator.userAgent,m=ua.match(/Chrome\/(\d+)/),tv=/Web0S|webOS|Tizen|SmartTV|SMART-TV|NetCast|HbbTV|BRAVIA|AFT[A-Z]|CrKey|GoogleTV|Android TV/i.test(ua),old=m&&+m[1]<88;
  if(tv||old){document.documentElement.className+=' tvlow';try{if((localStorage.getItem('lite')||'auto')==='auto')localStorage.setItem('lite-auto','1')}catch(e){}}})();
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
