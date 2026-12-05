import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# v88 (lo pidió el dueño): 1) en el vestidor, cambiar de aura ya no hace brincar el menú (se redibuja solo lo que cambia
# y la maestría va debajo de la lista); 2) cada cosa trae su 👁 «Vista previa», también lo que ya tienes: caballo en la
# carrera con la estela de tu aura, los 3 niveles de maestría, la entrada en una mini fila de la sala y la mini demo de
# cada poder, sin cambiarte nada.  FOTOS=1 guarda capturas.
import asyncio,json
from playwright.async_api import async_playwright
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
PORT=os.environ.get('PORT','8790');FOTOS=os.environ.get('FOTOS');OUT=os.environ.get('FOTOS_DIR',HERE)
PROF={'nm':'Leo','c':{'games':30,'hits':40},'ach':{'novato':1,'imparable':1,'gigantes':1,'rompe':1,'mente':1,'perfecto':1},'wel':1,'coin':100,
      'own':{'pw:lava_st':1,'pw:lava_mv':1,'pw:lava_cl':1,'ce:ce_confeti':1},'eq':{'t':'imparable','a':'lg_imparable','w':'','h':''},'achr':{}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox']);c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');if(!localStorage.getItem('bt-prof'))localStorage.setItem('bt-prof',JSON.stringify(%s));"%json.dumps(PROF))
        q=await c.new_page();errs=[];q.on('pageerror',lambda e:errs.append(str(e)))
        await q.goto(f'http://127.0.0.1:{PORT}/index.html');await q.wait_for_function('window.__vest&&window.__bt',timeout=10000);await q.wait_for_timeout(1200)
        await q.evaluate('__bt.profOpen()');await q.wait_for_timeout(300);await q.click('[data-ptab="v"]');await q.wait_for_timeout(300)
        async def cat(g):
            await q.evaluate('(()=>{const b=document.querySelector("#profeq [data-cat]:not([hidden]) [data-vback]");if(b)b.click()})()');await q.wait_for_timeout(200)
            await q.click(f'#vslots [data-vcat="{g}"]');await q.wait_for_timeout(400)
        # 1) cambiar de aura no mueve el menú
        await cat('a')
        A=await q.evaluate('[...document.querySelectorAll(\'#profeq [data-cat=a] [data-g=a]\')].map(b=>b.dataset.v)')
        mv=[]
        for v in A[1:]+[A[0],A[1]]:
            await q.evaluate('''v=>{window.__pos=[];const f0=()=>{const c=document.querySelector('#profeq [data-cat=a] .prof-chips');return c?Math.round(c.getBoundingClientRect().top):null};
              const t0=performance.now();const f=()=>{__pos.push(f0());if(performance.now()-t0<600)requestAnimationFrame(f)};document.querySelector('#profeq [data-cat=a] [data-g=a][data-v="'+v+'"]').click();f()}''',v)
            await q.wait_for_timeout(750);P=await q.evaluate('__pos');mv+=P
        ok(len(set(mv))==1,f'al cambiar entre {len(A)} auras (con y sin maestría) la lista no se mueve ni un pixel ({sorted(set(mv))})')
        await q.click('#profeq [data-cat=a] [data-g=a][data-v="lg_imparable"]');await q.wait_for_timeout(300)
        # 2) 👁 en cada cosa
        n=await q.evaluate('document.querySelectorAll("#profeq [data-cat=a] .prof-chips .pcw:not(.lkw) .pc-eye").length')
        ok(n==len(A)-1,f'cada aura que tienes trae su 👁 ({n}; «Ninguna» no)')
        eq0=await q.evaluate('JSON.stringify(__bt.PF.eq)')
        await q.click('#profeq [data-cat=a] .pc-eye[data-ev="lg_rompe"]');await q.wait_for_timeout(500)
        d=await q.evaluate('({cols:document.querySelectorAll("#vtry .vt-col").length,lv:document.querySelectorAll("#vtry [data-vtl]").length,wear:!!document.querySelector("#vtry .vt-wear")})')
        ok(d['cols']==2 and d['lv']==3 and d['wear'],f'la vista previa de un aura que tienes: lo que traes contra lo nuevo, los 3 niveles de maestría y «Ponérmelo» ({d})')
        await q.click('#vtry [data-vtl="3"]');await q.wait_for_timeout(200)
        ok(await q.evaluate('document.querySelector("#vtry [data-k=new] .vt-av").classList.contains("aum3")'),'el nivel 3 se ve aunque no lo tengas')
        await q.click('#vtry [data-vtx]');ok(await q.evaluate('JSON.stringify(__bt.PF.eq)')==eq0,'ver la vista previa no te cambia nada')
        await q.click('#msbox [data-msprev]');await q.wait_for_timeout(400)
        ok(await q.evaluate('document.querySelectorAll("#vtry .vt-msl").length===3&&document.querySelectorAll("#vtry .vt-msl .aum3").length===1'),'«Ver los 3 niveles» de la maestría enseña nivel 1, 2 y 3')
        await q.click('#vtry [data-vmsc="2"]');await q.wait_for_timeout(200)
        ok(await q.evaluate('!!document.querySelector("#vtry .vt-msl .aum3.aumc2")'),'y en el nivel 3 se puede probar el color')
        if FOTOS:await q.screenshot(path=os.path.join(OUT,'prev_maestria.png'))
        await q.click('#vtry [data-vtx]')
        # caballo
        await cat('h');hv=await q.evaluate('[...document.querySelectorAll("#profeq [data-cat=h] .prof-chips .pcw:not(.lkw) .pc-eye")].map(e=>e.dataset.ev)')
        await q.click(f'#profeq [data-cat=h] .pc-eye[data-ev="{hv[-1]}"]');await q.wait_for_timeout(600)
        d=await q.evaluate('({l:document.querySelectorAll("#vtry .vt-race .hr-lane").length,au:document.querySelectorAll("#vtry .vt-race .hr-lane.au").length,run:!!document.querySelector("#vtry .hr.run")})')
        ok(d['l']==2 and d['au']==2 and d['run'],f'el caballo corre en su carril con la estela de tu aura, junto al que traes ({d})')
        if FOTOS:await q.screenshot(path=os.path.join(OUT,'prev_caballo.png'))
        await q.click('#vtry [data-vtx]')
        # entrada
        await cat('ce');await q.click('#profeq [data-cat=ce] .prof-chips .pcw:not(.lkw) .pc-eye');await q.wait_for_timeout(700)
        ok(await q.evaluate('document.querySelectorAll("#vtry .vt-sala .vt-row").length===3&&!!document.querySelector("#vtry .vt-sala .vt-row.me")&&!!document.querySelector(".ent-l")'),'la entrada sale en una mini fila de la sala de espera')
        await q.click('#vtry [data-vtx]')
        # poderes
        await cat('pw')
        for m in ['lava_st','lava_mv','lava_cl']:
            await q.click(f'#profeq [data-cat=pw] .pc-eye[data-ev="{m}"]');await q.wait_for_timeout(1500)
            d=await q.evaluate('({tv:!!document.querySelector("#vtry .pd"),fx:document.querySelectorAll("#vtry .pd .pd-b,#vtry .pd .pd-hot,#vtry .pd .pd-mvl").length})')
            ok(d['tv'] and d['fx']>0,f'el poder {m} tiene su mini demo ({d})')
            if FOTOS:await q.screenshot(path=os.path.join(OUT,f'prev_{m}.png'))
            await q.click('#vtry [data-vtx]')
        # ponérselo desde la vista previa
        await cat('t');await q.click('#profeq [data-cat=t] .pc-eye[data-ev="rompe"]');await q.wait_for_timeout(400);await q.click('#vtry .vt-wear');await q.wait_for_timeout(300)
        ok(await q.evaluate('__bt.PF.eq.t==="rompe"'),'«Ponérmelo» desde la vista previa sí te lo pone')
        # lo bloqueado también trae su 👁
        await q.click('#profeq [data-cat=t] [data-vmore]');await q.wait_for_timeout(300)
        ok(await q.evaluate('document.querySelectorAll("#profeq [data-cat=t] .pcw.lkw .pc-eye[data-elk]").length>0'),'lo que te falta también trae su 👁 (con «Cómo conseguirlo»)')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
