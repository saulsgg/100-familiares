"""v91 (demo aprobada por el dueño): con los comodines nuevos, antes de la presentación cada equipo vota sus 2 comodines en
15 s. Los que votaron todos se quedan y el lugar que falta lo decide la ruleta. Revisa: sale antes de la presentación, el
celular deja escoger 2 (el 3.º cambia el más viejo), las caritas en la tele, el equipo que no se pone de acuerdo (ruleta),
el que solo vota uno (cuenta lo que votó), que se acabe a los 15 s, que luego siga la presentación y que en la partida ya
traigan sus 2. FOTOS=1 guarda capturas (FOTOS_DIR)."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,json,time
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
FOTOS=os.environ.get('FOTOS');OUT=os.environ.get('FOTOS_DIR',HERE)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1366,'height':768});await hc.add_init_script("localStorage.setItem('j-c2v','1');localStorage.setItem('j-e2','1')")
        g=await hc.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="c2"] [data-v="1"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1),('Dani',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True);await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link);await pg.wait_for_timeout(500)
            if await pg.is_visible('#pname'): await pg.fill('#pname',n)
            await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P[n]=pg
        A,B,C,D=P['Ana'],P['Beto'],P['Caro'],P['Dani']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000);await g.wait_for_timeout(2000)
        await g.evaluate("document.querySelector('#lobok').click()");t0=time.time()
        await until(g,"__j.c2v.C2V.on&&!document.querySelector('#c2el').hidden",6000)
        ok(not await g.evaluate("!!document.querySelector('#shw')&&!document.querySelector('#shw').hidden"),'la elección sale antes de la presentación')
        d=await g.evaluate('__j.c2.c2S().d');ok(all(len(set(x))==3 for x in d),f'a cada equipo le salen 3 distintos {d}')
        ok(await g.evaluate("document.querySelectorAll('#c2el .cv-cd').length===6"),'en la tele salen los 3 de cada equipo')
        for q in P.values(): await until(q,"!!document.querySelector('#c2v')&&!document.querySelector('#c2v').hidden&&document.querySelectorAll('#c2v .c2v-c').length===3",6000)
        ok(True,'en los 4 celulares sale «Escoge 2 comodines» con los 3 de su equipo')
        ok(await A.evaluate(f"__c2.vt.L.map(x=>x.k).join()==={json.dumps(','.join(d[0]))}") and await C.evaluate(f"__c2.vt.L.map(x=>x.k).join()==={json.dumps(','.join(d[1]))}"),'cada celular ve los de su equipo')
        # Ana toca 3: el 3.º cambia el más viejo → se queda con d0[0] y d0[1]
        for k in (d[0][2],d[0][0],d[0][1]): await A.click(f'#c2v [data-c2v="{k}"]');await A.wait_for_timeout(250)
        ok(await A.evaluate(f"__c2.vsel.join()==={json.dumps(d[0][0]+','+d[0][1])}"),'en el celular se escogen 2 y el 3.º cambia el más viejo')
        await until(A,"document.querySelector('#c2v .c2v-st').textContent.includes('votaste')",4000);ok(True,'el celular dice «¡Listo, votaste!»')
        if FOTOS: await A.screenshot(path=os.path.join(OUT,'c2v_celular.png'))
        # Beto no está de acuerdo en uno → d0[0] se queda y la ruleta decide entre d0[1] y d0[2]
        for k in (d[0][0],d[0][2]): await B.click(f'#c2v [data-c2v="{k}"]');await B.wait_for_timeout(250)
        # en el equipo 1 solo vota Caro (Dani no) → se queda con lo que votó Caro
        for k in (d[1][1],d[1][2]): await C.click(f'#c2v [data-c2v="{k}"]');await C.wait_for_timeout(250)
        await until(g,f"document.querySelectorAll('#c2el .cv-c0 [data-k=\"{d[0][0]}\"] .cv-vt u').length===2",4000)
        ok(await g.evaluate(f"document.querySelectorAll('#c2el .cv-c0 [data-k=\"{d[0][1]}\"] .cv-vt u').length===1&&document.querySelectorAll('#c2el .cv-c1 [data-k=\"{d[1][0]}\"] .cv-vt u').length===0"),'en la tele salen las caritas de quién votó cada uno')
        ok(await g.evaluate("document.querySelector('#c2el .cv-c1 .cv-n').textContent.trim()==='1 de 2 votaron'"),'la tele dice cuántos van votando («1 de 2 votaron»)')
        if FOTOS: await g.screenshot(path=os.path.join(OUT,'c2v_tele_votando.png'))
        ok(await g.evaluate("__j.c2v.C2V.on&&!__j.c2v.C2V.done"),'como Dani no ha votado, se sigue esperando')
        # se acaba a los 15 s
        await until(g,"__j.c2v.C2V.done",17000);el=time.time()-t0
        if FOTOS:
            await until(g,"document.querySelectorAll('#c2el .cv-stamp').length===2",12000);await g.screenshot(path=os.path.join(OUT,'c2v_tele_resultado.png'))
        ok(13<=el<=17.5,f'se cierra sola a los 15 s ({el:.1f} s)')
        await until(g,"__j.c2.c2S().p[0].length===2&&__j.c2.c2S().p[1].length===2",12000)
        pk=await g.evaluate('__j.c2.c2S().p')
        ok(pk[0][0]==d[0][0] and pk[0][1] in (d[0][1],d[0][2]),f'equipo 0: se queda el que votaron los dos y la ruleta escoge el otro {pk[0]}')
        ok(sorted(pk[1])==sorted([d[1][1],d[1][2]]),f'equipo 1: cuenta lo que votó quien sí votó {pk[1]}')
        await until(A,"__c2.vt&&__c2.vt.st==='res'&&document.querySelector('#c2v .c2v-st').textContent.includes('Se quedan')",6000)
        ok(await A.evaluate(f"[...document.querySelectorAll('#c2v .c2v-c.sel')].map(x=>x.dataset.c2v).join()==={json.dumps(','.join(sorted(pk[0],key=d[0].index)))}"),'el celular enseña con cuáles se quedan')
        if FOTOS: await A.screenshot(path=os.path.join(OUT,'c2v_celular_res.png'))
        # luego la presentación y, en la partida, sus 2 comodines
        await until(g,"document.querySelector('#c2el').hidden&&!!document.querySelector('#shw')&&!document.querySelector('#shw').hidden",9000)
        ok(True,'al terminar sigue la presentación')
        await until(A,"document.querySelector('#c2v').hidden",5000);ok(True,'en el celular se quita la votación')
        await until(A,"__c2.st&&!__c2.st.pick&&__c2.st.L.length===2",8000);ok(True,'el celular ya trae sus 2 comodines para la partida')
        ok(await g.evaluate("!('v' in __j.c2.c2S())"),'ya no queda nada de la votación en la partida guardada')
        await g.evaluate("__j.long&&__j.long.skip?__j.long.skip():document.querySelector('#lgskip')&&document.querySelector('#lgskip').click()")
        await until(g,'__j.R&&__j.R.q',12000)
        ok(await g.evaluate('JSON.stringify(__j.c2.c2S().p)')==json.dumps(pk,separators=(',',':')),'empieza la ronda con los comodines escogidos (no se vuelven a repartir)')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
