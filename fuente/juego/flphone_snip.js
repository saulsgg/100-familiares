/* ===================== RONDA RELÁMPAGO en tu celular (en secreto) ===================== */
const FLP={id:null,st:'',end:0,tot:0,qs:[],i:0,T:0,sent:false};
function flpShow(on){const s=$('#flp');if(on&&s.hidden){s.hidden=false;if(!RM())s.animate([{opacity:0},{opacity:1}],{duration:250})}else if(!on)s.hidden=true}
function flpTick(){const left=FLP.end?Math.max(0,(FLP.end-performance.now())/1000):null;ringSet($('#flpr'),left,FLP.tot);if(FLP.st==='ask'&&left!=null&&left<=0&&!FLP.sent)flpFinish()}
function flpMsg(m){if(m.st==='off'){if(m.id===FLP.id||!FLP.id){FLP.st='';FLP.id=null;clearInterval(FLP.T);flpShow(false)}return}
  if(m.id!==FLP.id){FLP.id=m.id;FLP.sent=false}FLP.st=m.st;FLP.end=m.end&&isFinite(P.hoff)?m.end-P.hoff:m.sec?performance.now()+m.sec*1000:0;FLP.tot=m.sec||FLP.tot||15;
  clearInterval(FLP.T);FLP.T=setInterval(flpTick,200);flpTick();const b=$('#flpb');$('#flpq').hidden=true;$('#flpf').hidden=true;$('#flpme').hidden=true;
  if(m.st==='pick'){$('#flpt').textContent='⚡ ¡Ronda Relámpago!';$('#flps').textContent=`Dos de tu equipo contestan 5 preguntas rápidas en secreto. Los puntos valen doble.`;
    const who=(m.who||[]).filter(Boolean);b.innerHTML=who.length?`Van a jugar: <b>${who.map(esc).join('</b> y <b>')}</b>`:'Todavía nadie se apunta.';
    $('#flpme').hidden=false;$('#flpme').disabled=!!m.me||who.length>=(m.max||2);$('#flpme').textContent=m.me?'✋ ¡Estás dentro!':who.length>=(m.max||2)?'Ya está lleno':'✋ ¡Yo juego!';
    if(!m.who){vib([40,30,40]);sf('cmd',.8)}flpShow(true);return}
  if(m.st==='wait'){$('#flpt').textContent='⚡ Ronda Relámpago';$('#flps').textContent=m.txt||'';b.textContent=m.sub||'';flpShow(true);return}
  if(m.st==='ask'){FLP.qs=Array.isArray(m.qs)?m.qs.slice(0,5):[];FLP.i=0;FLP.sent=false;$('#flpt').textContent=m.b?'⚡ ¡Tu turno! (segunda tanda)':'⚡ ¡Tu turno!';
    $('#flps').textContent=m.b?'Si repites lo que dijo tu compañero, vale 0.':'Contesta rápido: lo primero que se te ocurra.';b.textContent='';vib([60,40,60]);sf('cmd',.9);flpShow(true);flpAsk();return}}
function flpAsk(){if(FLP.i>=FLP.qs.length){flpFinish();return}$('#flpq').hidden=false;$('#flpf').hidden=false;$('#flpn').textContent=`${FLP.i+1} de ${FLP.qs.length}`;$('#flpqt').textContent=FLP.qs[FLP.i];
  const i=$('#flpi');i.value='';try{i.focus({preventScroll:true})}catch(e){}if(!RM())$('#flpq').animate([{opacity:0,transform:'translateX(30px)'},{opacity:1,transform:'none'}],{duration:220})}
function flpNext(pass){const t=pass?'':$('#flpi').value.trim();psend({t:'fla',i:FLP.i,txt:t},1);tick();FLP.i++;flpAsk()}
function flpFinish(){if(FLP.sent)return;FLP.sent=true;psend({t:'fld'},1);try{$('#flpi').blur()}catch(e){}$('#flpq').hidden=true;$('#flpf').hidden=true;$('#flpt').textContent='¡Listo!';$('#flps').textContent='Ya contestaste. La pantalla va a destapar sus respuestas…';$('#flpb').textContent='';vib(40)}
$('#flpf').addEventListener('submit',e=>{e.preventDefault();flpNext(false)});
$('#flpskip').addEventListener('click',()=>flpNext(true));
$('#flpme').addEventListener('click',()=>{psend({t:'flme'},1);tick();$('#flpme').disabled=true});
