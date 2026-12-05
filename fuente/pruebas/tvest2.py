import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Vestidor 2 (plan grande, dic 2026): probador de lo bloqueado (compara lo que traes con lo nuevo y dice cómo conseguirlo),
# «Así me ven los demás», conjuntos con nombre (hasta 3), «Sorpréndeme» con «Deshacer» y el puntito de «Nuevo».
import asyncio,json
from playwright.async_api import async_playwright
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("""if(!sessionStorage.getItem('t2')){sessionStorage.setItem('t2','1');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');
          localStorage.setItem('bt-prof',JSON.stringify({nm:'Ana',coin:500,c:{games:12,wins:7},ach:{primero:1,remontada:1,imparable:1},own:{'au:au_fuego':1,'bu:bu_neon':1},eq:{a:'lg_imparable',t:'imparable'}}));
          localStorage.setItem('bt-vseen',JSON.stringify({bu:[]}));localStorage.setItem('bt-myav','jaguar')}""")
        q=await c.new_page();errs=[];q.on('pageerror',lambda e:errs.append(str(e)))
        await q.goto('http://127.0.0.1:8790/index.html');await q.wait_for_function('window.__vest&&window.__bt',timeout=10000);await q.wait_for_timeout(1200)
        await q.evaluate('__bt.profOpen()');await q.wait_for_timeout(400);await q.click('#prof [data-ptab=v]');await q.wait_for_timeout(600)
        ok(await q.evaluate('!!document.querySelector("#vtools [data-vt=seen]")&&!!document.querySelector("#vtools [data-vt=sur]")&&document.querySelectorAll("#vtools .vt-set").length===3'),'debajo de «Lo que traes puesto» salen «Así me ven», «Sorpréndeme» y 3 casillas de conjuntos')
        # puntito de nuevo
        await q.click('#vslots [data-vcat=bu]');await q.wait_for_timeout(300)
        ok(await q.evaluate('!!document.querySelector("#profeq [data-cat=bu] .prof-chip.nw[data-v=bu_neon]")'),'lo nuevo trae su puntito rosa')
        await q.click('#profeq [data-cat=bu] [data-vback]');await q.wait_for_timeout(300)
        # probador
        await q.click('#vslots [data-vcat=h]');await q.wait_for_timeout(300);await q.click('#profeq [data-cat=h] [data-vmore]');await q.wait_for_timeout(300)
        eq0=await q.evaluate('JSON.stringify(__bt.PF.eq)')
        await q.click('#profeq [data-cat=h] .prof-chip.lk[data-pv]');await q.wait_for_timeout(600)
        d=await q.evaluate('({open:!!document.querySelector("#vtry"),cols:document.querySelectorAll("#vtry .vt-race .hr-lane").length,how:(document.querySelector("#vtry .vt-how")||{}).textContent||"",eq:JSON.stringify(__bt.PF.eq)})')
        ok(d['open'] and d['cols']==2,'el probador enseña el caballo que traes y el nuevo, cada uno en su carril')
        ok('Cómo conseguirlo' in d['how'] and d['eq']==eq0,'dice cómo conseguirlo y no te pone nada')
        await q.click('#vtry [data-vtx]');await q.click('#profeq [data-cat=h] [data-vback]');await q.wait_for_timeout(300)
        # poder bloqueado
        await q.click('#vslots [data-vcat=pw]');await q.wait_for_timeout(300)
        if await q.evaluate('!!document.querySelector("#profeq [data-cat=pw] .pw-lk[data-pwid]")'):
            await q.click('#profeq [data-cat=pw] .pw-lk[data-pwid]');await q.wait_for_timeout(400)
            ok(await q.evaluate('!!document.querySelector("#vtry .vt-pw")'),'los poderes bloqueados también dicen qué hacen y de dónde salen')
            await q.click('#vtry [data-vtx]')
        await q.click('#profeq [data-cat=pw] [data-vback]');await q.wait_for_timeout(300)
        # así me ven
        await q.click('#vtools [data-vt=seen]');await q.wait_for_timeout(500)
        ok(await q.evaluate('document.querySelectorAll("#vseen h5").length>=5'),'«Así me ven los demás»: sala, marcador, chat, respuestas y carrera')
        await q.click('#vseen [data-vtx]')
        # conjunto
        await q.click('#vtools [data-vt=new]');await q.fill('#vsetn','De fiesta');await q.click('#vsetf button');await q.wait_for_timeout(300)
        ok(await q.evaluate('__bt.PF.sets.length===1&&__bt.PF.sets[0].n==="De fiesta"'),'se guarda un conjunto con nombre')
        await q.click('#vtools [data-vt=sur]');await q.wait_for_timeout(400)
        await q.click('#vtools [data-vt=undo]');await q.wait_for_timeout(400)
        ok(await q.evaluate('__bt.PF.eq.a==="lg_imparable"&&__bt.PF.eq.t==="imparable"'),'«Sorpréndeme» se puede deshacer')
        await q.click('#vtools [data-vt=sur]');await q.wait_for_timeout(300);await q.click('#vtools [data-vt=use][data-i="0"]');await q.wait_for_timeout(400)
        ok(await q.evaluate('__bt.PF.eq.a==="lg_imparable"&&__bt.PF.eq.t==="imparable"'),'ponerse el conjunto regresa todo como estaba guardado')
        await q.reload();await q.wait_for_function('window.__vest&&window.__bt',timeout=10000)
        ok(await q.evaluate('(__bt.PF.sets||[]).length===1'),'el conjunto se queda guardado')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
