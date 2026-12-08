import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# v92: (1) en la tele el final nuevo (MVP, SVP y momentos) ES el final: el viejo (corona, medallas y momentos) ya no sale y
# después queda el cierre con el marcador, la foto de los campeones y los botones; la foto que llega a media función sale en
# una esquina. (2) En el celular, al terminar la partida hay «🏠 Volver al inicio» sin salirse de la sala, y si la pantalla
# empieza otra partida el celular regresa solo al juego.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
CAP=os.environ.get('CAP','')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify(%s))"%json.dumps(open(os.path.join(ROOT,'version.txt')).read().strip())); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            if n=='Ana':
                ok(await pg.evaluate('!!document.querySelector("#pick [data-home]")'),'al escoger equipo también hay «🏠 Inicio»')
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        ok(await P['Ana'].evaluate('document.querySelector("#phome").hidden'),'mientras la partida no termina no sale «Volver al inicio» en el botón')
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(250); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(450)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600)
        # ===== el final nuevo en la tele (pinprueba lo apaga: aquí se prende) =====
        await g.evaluate("localStorage.setItem('j-e2','1')"); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#shw").hidden&&__j.long.on',10000)
        ok(await g.evaluate('document.querySelector("#fin").hidden&&!document.querySelector("#meds")&&!document.querySelector("#fincr")'),'sale el final nuevo y el viejo (corona y medallas) ya no existe en la tele')
        w=await g.evaluate('__j.R.fin.w'); W=P['Ana'] if w==0 else P['Beto']; L=P['Beto'] if W is P['Ana'] else P['Ana']
        await until(W,'!document.querySelector("#finph").hidden',25000)
        ok(await W.evaluate('(()=>{const b=document.querySelector("#finphhome");return !!b&&!!b.offsetParent})()'),'en el final del celular está «🏠 Volver al inicio»')
        # la foto llega a media función: sale en la esquina del escenario
        await W.set_input_files('#finphf','fam.jpg')
        await until(g,'!!document.querySelector("#shw #shpic img")&&!!document.querySelector("#shw #shpic img").getAttribute("src")',15000)
        ok(await g.evaluate('document.querySelector("#fin").hidden'),'la foto de los campeones sale en el final nuevo (en su esquina) y el cierre todavía no sale')
        await g.wait_for_timeout(750)
        if CAP and await g.evaluate('!document.querySelector("#shw").hidden'): await g.screenshot(path=CAP+'/final_foto_tele.png')
        if CAP: await W.screenshot(path=CAP+'/final_cel.png')
        # al terminar (o saltarlo) queda el cierre con la foto en grande
        await g.evaluate('(()=>{const b=document.querySelector("#lgskip");if(__j.long.on&&b&&!b.hidden)b.click()})()')
        await until(g,'!document.querySelector("#fin").hidden&&document.querySelector("#shw").hidden',20000)
        ok(await g.evaluate('!document.querySelector("#finpic").hidden&&!!document.querySelector("#finpicimg").getAttribute("src")&&document.querySelector("#finpich").hidden'),'en el cierre sale la foto en grande')
        ok(await g.evaluate('document.querySelectorAll("#finsc span").length===2&&!!document.querySelector("#finagain").offsetParent&&!!document.querySelector("#fincl").offsetParent'),'el cierre trae el marcador y los botones de siempre')
        ok(await g.evaluate('!document.querySelector("#shpic")'),'y la foto chiquita de la función ya se quitó')
        if CAP: await g.wait_for_timeout(700); await g.screenshot(path=CAP+'/cierre_tele.png')
        # ===== el celular regresa al inicio sin salirse de la sala =====
        await W.click('#finphhome'); await W.wait_for_timeout(600)
        ok(await W.evaluate('!document.querySelector("#v-home").hidden&&document.querySelector("#v-play").hidden'),'«Volver al inicio» lleva al inicio')
        ok(await W.evaluate('!document.querySelector("#hiroom").hidden&&document.querySelector("#hiroomc").textContent===__bt.P.code'),'y ahí dice «Sigues en la sala» con su código')
        if CAP: await W.evaluate("['#newsh','#unl'].forEach(k=>{const e=document.querySelector(k);if(e)e.hidden=true})"); await W.wait_for_timeout(300); await W.screenshot(path=CAP+'/inicio_sala_cel.png')
        # el otro celular se quedó en el juego: el botón «Volver al inicio» sale ya que terminó
        await L.evaluate("document.querySelector('#finph').hidden=true;document.querySelector('#unl').hidden=true"); await L.wait_for_timeout(300)
        ok(await L.evaluate('__bt.P.over===true&&!document.querySelector("#phome").hidden'),'ya que terminó, en el juego del celular también sale «Volver al inicio»')
        if CAP: await L.screenshot(path=CAP+'/boton_inicio_cel.png')
        # el otro sale de la sala desde el inicio
        await L.click('#phome'); await L.wait_for_timeout(500)
        ok(await L.evaluate('!document.querySelector("#v-home").hidden&&!document.querySelector("#hiroom").hidden'),'el botón del juego también lleva al inicio con «Sigues en la sala»')
        await L.click('#hiroomx'); await L.wait_for_timeout(600)
        ok(await L.evaluate('document.querySelector("#hiroom").hidden'),'«Salir de la sala» quita el aviso de la sala')
        # el anfitrión empieza otra partida: el que se fue al inicio regresa solo al juego (la conexión siguió)
        await g.click('#finagain')
        await until(W,'!document.querySelector("#v-play").hidden',25000); ok(True,'al empezar otra partida, el celular que estaba en el inicio regresa solo al juego')
        ok(await W.evaluate('__bt.P.over===false&&document.querySelector("#phome").hidden'),'y ya no sale «Volver al inicio» en el botón')
        await until(W,'__bt.P.phase==="go"',25000); ok(True,'y puede tocar el botón de la partida nueva')
        await L.wait_for_timeout(1500); ok(await L.evaluate('!document.querySelector("#v-home").hidden'),'el que salió de la sala se queda en el inicio')
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
