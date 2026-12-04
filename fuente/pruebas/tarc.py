import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entrada mítica «Arcoíris» con marco (v83, aprobada por el dueño): el borde de la fila se vuelve un prisma de cristal
# que se llena de luz, una ola de colores corre por el borde, estrellitas en las esquinas, la sala se pinta de colores
# un instante y un arco de 6 colores se dibuja por dentro de la fila, detrás del nombre (no tapa nada). Dura ~2.2 s;
# en fila larga, versión corta; en modo ligero solo el aro de colores. Al terminar no queda nada.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
REC='''window.__rec=[];setInterval(()=>{const q=s=>document.querySelectorAll(s).length;
  __rec.push({t:Math.round(performance.now()),arb:q('.fx-arb'),arc:q('.fx-arb .fx-arc path'),st:q('.fx-arst'),busy:ENTQ.busy})},50)'''
LI='[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Hugo"))'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown'); await g.evaluate(REC)
        ok(await g.evaluate('typeof ENT.X.arcoiris==="function"&&ENT.X.arcoiris.ms===2200&&ENT.tier("ce_arcoiris")===2'),'«Arcoíris» es mítica y trae su marco propio (2.2 s)')
        pf={'wel':1,'coin':0,'c':{'games':20},'ach':{},'own':{'ce:ce_arcoiris':1},'eq':{'ce':'ce_arcoiris'}}
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append('Hugo '+str(e)))
        await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
        await pg.goto('http://'+link); await pg.fill('#pname','Hugo'); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
        await pg.click('#pteams [data-t="1"]')
        # ---- sale en su fila, por dentro y debajo de lo que tiene la fila
        await until(g,'__rec.some(x=>x.arc>0)',8000)
        d=await g.evaluate('''(()=>{const li=%s,lb=li&&li.querySelector(":scope>.fx-arb"),arc=lb&&lb.querySelector(".fx-arc"),r=li.getBoundingClientRect(),a=arc.getBoundingClientRect();
          const nm=[...li.querySelectorAll("*")].find(e=>e.children.length===0&&e.textContent.trim()==="Hugo"),n=nm.getBoundingClientRect(),hit=document.elementFromPoint(n.left+n.width/2,n.top+n.height/2);
          return {first:li.firstElementChild===lb,fxlv:li.hasAttribute("data-fxlv"),paths:arc.querySelectorAll("path").length,
            dentro:a.left>=r.left-1&&a.right<=r.right+1&&a.top>=r.top-1&&a.bottom<=r.bottom+1,nombre:!!hit&&(hit===nm||nm.contains(hit)),
            aro:!!lb.querySelector(".fx-arr .fx-ars"),cristal:!!lb.querySelector(".fx-arg")}})()'''%LI)
        print('   ',d)
        ok(d['first'] and d['fxlv'],'va dentro de la fila del jugador, como su primera capa (debajo de su contenido)')
        ok(d['aro'] and d['cristal'],'aro de prisma con los colores que giran y filo de cristal')
        ok(d['paths']==6 and d['dentro'],'el arco de 6 colores queda por dentro de la fila (no se sale)')
        ok(d['nombre'],'y no tapa el nombre: encima del nombre sigue el nombre')
        await g.screenshot(path='arc_ent.png')
        await until(g,'__rec.some(x=>x.st>0)',3000); ok(True,'salen las estrellitas de las esquinas')
        # ---- al terminar no queda nada y se anota
        await until(g,'!ENTQ.busy&&!document.querySelector(".fx-arb")',6000); await g.wait_for_timeout(300)
        R=await g.evaluate('__rec'); on=[x['t'] for x in R if x['arb']]; dur=on[-1]-on[0] if on else 0
        ok(1900<=dur<=2600,'dura lo de una mítica (~2.2 s): %d ms'%dur)
        ok(await g.evaluate('!document.querySelector(".fx-arb,.fx-arst,.ent-l")&&!document.querySelector("#lteams li[data-fxlv]")'),'al terminar no queda nada (ni capas ni estrellitas) y la fila vuelve a ser la de siempre')
        dd=await g.evaluate('JSON.parse(localStorage.getItem("j-entd")||"null")'); ok(dd and any(x.endswith('|ce_arcoiris') for x in dd['u']),'y queda anotada (no se repite)')
        # ---- versión corta (cuando hay más de 2 en fila)
        t=await g.evaluate('(async()=>{const li=%s,t0=performance.now();await ENT.fx("ce_arcoiris",li,{ms:1500,short:1});return [performance.now()-t0,!!document.querySelector(".fx-arb")]})()'%LI)
        ok(1300<=t[0]<=1900 and not t[1],'versión corta de 1.5 s y se limpia sola: %d ms'%t[0])
        # ---- modo ligero: solo el aro de colores, sin arco ni estrellitas
        await g.evaluate('document.documentElement.classList.add("lite");__rec.length=0')
        t=await g.evaluate('(async()=>{const li=%s,t0=performance.now();const pr=ENT.fx("ce_arcoiris",li,{});await new Promise(r=>setTimeout(r,500));const s=[!!li.querySelector(".fx-arr"),!!document.querySelector(".fx-arc,.fx-arst,.fx-arw")];await pr;return [performance.now()-t0,s[0],s[1],!!document.querySelector(".fx-arb")]})()'%LI)
        ok(t[1] and not t[2] and not t[3] and t[0]<1500,'modo ligero: solo el aro de colores, más corto y se limpia (%d ms)'%t[0])
        await b.close()
        ok(not errs,'sin errores: %s'%errs)
        print('errores',errs)
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
