import os,sys,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Set «Atemporal» («Mundo detenido», solo del creador; dic 2026): sus 3 poderes en la tele (tablero perfecto, remontada y
# rompe ruletas) detienen el tiempo (todo gris y quieto: las animaciones de la pantalla se pausan) y, al regresar, lo nuevo
# ya está; luego todo vuelve a la normalidad (se quitan sus capas, sigue lo que se movía y la ruleta se vuelve a ver).
# Si se cortan a la mitad (saltar el final, otra ronda: fxStop) también regresa todo. En el celular: solo el creador los
# tiene (se le ponen solos) y nadie más los ve en la lista.
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
# un tablerito y dos marcadores de mentira, y algo que se mueve en la pantalla
SETUP="""(()=>{const d=document.createElement('div');d.id='tbd';d.style.cssText='position:fixed;left:300px;top:200px;width:600px;display:grid;grid-template-columns:1fr 1fr;gap:10px;z-index:5';
  for(let i=0;i<8;i++){const t=document.createElement('div');t.className='tt';t.style.cssText='height:50px;border-radius:12px;background:#d81b72;color:#fff';t.textContent='Ficha '+(i+1);d.appendChild(t)}document.body.appendChild(d);
  for(const k of [0,1]){const m=document.createElement('div');m.id='ttm'+k;m.style.cssText=`position:fixed;top:40px;left:${k?760:300}px;width:220px;height:60px;border-radius:16px;background:#2a1238;z-index:5`;m.innerHTML=`<span class="tav" style="display:block;width:50px;height:50px"></span><i id="tts${k}">${k?40:120}</i>`;document.body.appendChild(m)}
  const v=document.createElement('div');v.id='tmov';v.style.cssText='position:fixed;left:5px;bottom:5px;width:20px;height:20px;background:#f0f;z-index:5';document.body.appendChild(v);
  window.__tw=v.animate([{transform:'translateX(0)'},{transform:'translateX(300px)'}],{duration:4000,iterations:Infinity})})()"""
# corre un efecto y mira: a los 600 ms (detenido) y al final
RUN="""(async([k,lite])=>{const A=__j.fxp.atm,w=ms=>new Promise(r=>setTimeout(r,ms)),bd=document.getElementById('tbd'),all=[...bd.children],o={};
  let back=0;const ob=()=>{back=performance.now()};const t0=performance.now();
  const pr=k==='pf'?A.pf({t:0,bd,all,last:all[7],lite,onBack:ob}):k==='rm'?A.rm({t:1,sc:document.getElementById('tts1'),rv:document.getElementById('ttm0'),rs:document.getElementById('tts0'),old:'40',lite,onBack:ob})
    :A.brNow({wheel:document.getElementById('wsw'),lite,onBack:ob,fx:{shake:()=>{}}});
  await w(600);const c0=__tw.currentTime;await w(200);
  o.frz=__tw.playState==='paused'&&Math.abs(__tw.currentTime-c0)<1;
  o.gray=[...document.querySelectorAll('.kai-l.atm i,.ent-a')].some(e=>/grayscale/.test(getComputedStyle(e).backdropFilter||getComputedStyle(e).webkitBackdropFilter||'')||getComputedStyle(e).mixBlendMode==='saturation');
  if(k==='br')o.hid=getComputedStyle(document.getElementById('wsw')).visibility==='hidden';
  await w(500);o.pieces=k==='br'?[...document.querySelectorAll('.kai-l.atm > *')].filter(e=>/polygon/.test(e.style.clipPath||e.style.webkitClipPath||'')).length:0;
  await pr;o.ms=Math.round(performance.now()-t0);o.back=back?Math.round(back-t0):0;o.run=__tw.playState==='running';
  await w(900);o.clean=!document.querySelector('.kai-l.atm')&&!document.body.classList.contains('ent-frz');o.wsw=getComputedStyle(document.getElementById('wsw')).visibility;
  return JSON.stringify(o)})"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'!!(window.__j&&__j.fxp&&__j.fxp.atm)',15000)
        await g.dispatch_event('body','pointerdown'); await g.wait_for_timeout(500)
        await g.evaluate(SETUP)
        await g.evaluate("document.getElementById('wov').hidden=false")
        await g.wait_for_timeout(500)
        for k,n in [('pf','tablero perfecto'),('rm','remontada'),('br','rompe ruletas')]:
            r=json.loads(await g.evaluate(RUN,[k,False]))
            print('  ',k,r)
            ok(r['frz'] and r['gray'],n+': el tiempo se detiene (todo gris y lo que se movía, en pausa)')
            ok(1000<r['back']<1400 and 2500<r['ms']<3600,n+': al regresar el tiempo pasa lo nuevo (%d ms) y dura ~3 s (%d ms)'%(r['back'],r['ms']))
            ok(r['run'] and r['clean'],n+': al terminar todo vuelve a la normalidad (sin capas, sin pausa)')
            if k=='br':
                ok(r['hid'] and r['pieces']==8 and r['wsw']=='visible','rompe ruletas: mientras está detenido la ruleta de verdad se esconde (queda su foto quieta), al regresar ya va en 8 pedazos y luego se vuelve a ver')
        # modo ligero: un gris que entra y sale, sin pedazos
        r=json.loads(await g.evaluate(RUN,['br',True])); print('   ligero',r)
        ok(r['frz'] and r['pieces']==0 and r['clean'] and r['wsw']=='visible','modo ligero: solo el gris (sin pedazos) y todo regresa')
        # se corta a la mitad (saltar el final / otra ronda)
        r=await g.evaluate("""(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),bd=document.getElementById('tbd');__j.fxp.atm.pf({t:0,bd,all:[...bd.children]});await w(700);
          const a=__tw.playState;__j.efx.stop?__j.efx.stop():fxStop();await w(100);return [a,__tw.playState,!document.querySelector('.kai-l.atm'),!document.body.classList.contains('ent-frz')]})()""")
        ok(r==['paused','running',True,True],'si se corta a la mitad, todo regresa a la normalidad: %s'%r)
        # ---- el celular: solo el creador tiene los poderes (y se le ponen solos); nadie más los ve
        c=await b.new_context(viewport={'width':390,'height':844}); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:0,c:{},ach:{},own:{},eq:{},cre:1}));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}")
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(2500)
        r=json.loads(await A.evaluate("JSON.stringify([__pf.PF.eq.pw||{}])"))
        ok(r[0]=={'pf':'atm_pf','rm':'atm_rm','br':'atm_br'},'al creador se le ponen solos sus 3 poderes: %s'%r[0])
        c2=await b.new_context(viewport={'width':390,'height':844}); B=await c2.new_page(); B.on('pageerror',lambda e:errs.append('cel2 '+str(e)))
        await B.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:0,c:{},ach:{},own:{'pw:atm_pf':1},eq:{pw:{pf:'atm_pf'}}}));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}")
        await B.goto('http://127.0.0.1:8790/index.html'); await B.wait_for_timeout(2500)
        async def pwlist(pg):
            await pg.evaluate("document.querySelector('#v-home [data-prof]').click()"); await pg.wait_for_timeout(400); await pg.click('[data-ptab=v]'); await pg.wait_for_timeout(300)
            await pg.click('#vslots [data-vcat=pw]'); await pg.wait_for_timeout(300)
            return await pg.evaluate("[...document.querySelectorAll('#profeq [data-cat=pw] [data-pv^=atm_],#profeq [data-cat=pw] [data-pwid^=atm_]')].map(b=>(b.dataset.pv||b.dataset.pwid)+(b.classList.contains('on')?'*':''))")
        la=await pwlist(A); lb=await pwlist(B)
        ok(sorted(la)==['atm_br*','atm_pf*','atm_rm*'],'el creador los ve en su vestidor, puestos: %s'%la)
        ok(lb==[],'a alguien más no le salen (ni con candado), aunque los traiga guardados: %s'%lb)
        ok(await B.evaluate("JSON.stringify(__pf.PF.eq.pw||{})")=='{}','y si los traía puestos se le quitan (no salen en su tele)')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
