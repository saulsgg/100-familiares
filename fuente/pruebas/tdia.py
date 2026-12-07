import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# «Hoy» en el celular (plan grande, dic 2026): pregunta del día (fichas, estrellas del pase, racha), misiones que se cobran
# solas, pase con niveles, estampas (caen y la repetida da fichas), álbum desde el perfil, la piñata del evento (9 golpes)
# y la tarjetita del cumpleaños al abrir el vestidor.  Sin servidor propio: lo del grupo no se revisa aquí.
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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("localStorage.setItem('ev-test','navidad');localStorage.removeItem('bt-bdno');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
        q=await c.new_page();q.on('pageerror',lambda e:errs.append(str(e)))
        await q.goto('http://127.0.0.1:8790/index.html');await until(q,'window.__dia&&window.__bt',10000);await q.wait_for_timeout(1500)
        d=await q.evaluate('({dia:!document.querySelector("#hidia").hidden,ev:!document.querySelector("#hiev").hidden,evt:document.querySelector("#hievt").textContent,deco:document.documentElement.dataset.ev})')
        ok(d['dia'] and d['ev'] and 'Navidad' in d['evt'],'en el inicio salen «Hoy» y el evento de Navidad')
        ok(d['deco']=='nav','el celular se decora de Navidad')
        # regalo por entrar: solo en fechas chicas (Navidad es grande): no debe dar nada raro
        await q.click('#hidia');await until(q,'!document.querySelector("#dia").hidden',4000)
        tabs=await q.evaluate('[...document.querySelectorAll("#diatabs button")].filter(b=>!b.hidden).map(b=>b.dataset.dt)')
        ok(tabs==['hoy','sem','pase','ev','alb'],f'«Hoy» tiene sus pestañas {tabs}')
        c0=await q.evaluate('__bt.PF.coin');x0=await q.evaluate('__bt.PF.c.pxp||0')
        await q.fill('#qdi','Los tamales');await q.click('#qdf button');await q.wait_for_timeout(700)
        d=await q.evaluate('(()=>{const t=new Date(),k=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0");return {a:__bt.PF.qd[k],coin:__bt.PF.coin,pxp:__bt.PF.c.pxp||0,st:__dia.qdStreak()}})()')
        ok(d['a']=='Los tamales' and d['coin']>=c0+20 and d['pxp']>=x0+20,'contestar la pregunta del día da 20 🪙 y 20 ⭐')
        ok(d['st']==1,'la racha de la pregunta del día va en 1')
        # misiones: subir un contador y que se cobre sola
        L=await q.evaluate('__dia.missions().filter(m=>m.g==="md")')
        ok(len(L)==3,'hay 3 misiones del día')
        # (la primera que no esté hecha: si salió «Contesta la pregunta del día», ya se cobró al contestarla arriba)
        mi=next((i for i,x in enumerate(L) if not x.get('done')),0);m=L[mi];c1=await q.evaluate('__bt.PF.coin')
        await q.evaluate(f'(()=>{{const m=__dia.missions().filter(m=>m.g==="md")[{mi}];__bt.PF.c[m.k]=(__bt.PF.c[m.k]||0)+m.n;__dia.check()}})()');await q.wait_for_timeout(600)
        d=await q.evaluate(f'__dia.missions().filter(m=>m.g==="md")[{mi}]')
        c2=await q.evaluate('__bt.PF.coin')
        ok(d['done'] and c2>c1,f'la misión «{m["t"]}» se cobra sola (+{c2-c1} 🪙)')
        # pase: con 120 ⭐ más sube un nivel
        lv=await q.evaluate('__dia.plv()');await q.evaluate('__bt.PF.c.pxp=(__bt.PF.c.pxp||0)+130;__dia.check()');await q.wait_for_timeout(300)
        ok(await q.evaluate('__dia.plv()')>lv,'el pase sube de nivel con las estrellas')
        # estampas: caen y la repetida da fichas
        s=await q.evaluate('(()=>{const s=__dia.stDrop("prueba");return s&&{k:s.k,own:!!__bt.PF.own[s.k]}})()')
        ok(s and s['own'],'una estampa cae y queda en el álbum')
        c3=await q.evaluate('__bt.PF.coin');await q.evaluate(f'__dia.stDrop("prueba",{json.dumps(s["k"])})');c4=await q.evaluate('__bt.PF.coin')
        ok(c4>=c3+20,f'la estampa repetida da fichas (+{c4-c3})')
        ok(await q.evaluate('__dia.EST.every(x=>!document.querySelector("#shop [data-k=\\""+x.k+"\\"]"))'),'las estampas ya no se venden en la tienda')
        await q.click('#diatabs [data-dt=alb]');await q.wait_for_timeout(300)
        ok(await q.evaluate('document.querySelector("#diabody").textContent.includes("estampas")'),'el álbum se ve en «Hoy → Álbum»')
        await q.click('#diax');await q.wait_for_timeout(300)
        # tienda del evento (dic 2026): arriba de la tiendita y en «Hoy → Evento»; se compra con dos toques y se pone
        await q.evaluate('__bt.PF.coin=2000;__bt.shopOpen()');await q.wait_for_timeout(500)
        d=await q.evaluate('({vis:!document.querySelector("#shopev").hidden,n:document.querySelectorAll("#shopev [data-evbuy]").length,t:document.querySelector("#shopev").textContent})')
        ok(d['vis'] and d['n']==7 and 'Tienda del evento' in d['t'],f'arriba de la tiendita está la tienda del evento ({d["n"]} piezas)')
        await q.click('#shopev [data-evbuy="ac:ac_santa"]');await q.click('#shopev [data-evbuy="ac:ac_santa"]');await q.wait_for_timeout(300)
        d=await q.evaluate('({own:!!__bt.PF.own["ac:ac_santa"],coin:__bt.PF.coin})')
        ok(d['own'] and d['coin']==2000-180,f'se compra el «Gorro navideño» con dos toques ({d["coin"]})')
        await q.click('#shopev [data-evbuy="ac:ac_santa"]');await q.wait_for_timeout(300)
        ok(await q.evaluate('__bt.PF.eq.ac==="ac_santa"'),'y se pone con otro toque')
        await q.click('#shopx');await q.evaluate('__dia.open("ev")');await q.wait_for_timeout(300)
        ok(await q.evaluate('document.querySelectorAll("#diabody .dia-evs [data-evbuy]").length===7'),'la tienda del evento también está en «Hoy → Evento»')
        await q.click('#diax');await q.wait_for_timeout(300)
        # perfil: botón del álbum
        await q.evaluate('__bt.profOpen()');await q.wait_for_timeout(600)
        t=await q.text_content('#palbn');ok('Llevas' in t,f'en el perfil está el botón del álbum («{t[:40]}…»)')
        await q.click('.palb');await q.wait_for_timeout(500)
        ok(await q.evaluate('!document.querySelector("#dia").hidden&&document.querySelector("#diatabs [data-dt=alb]").getAttribute("aria-pressed")==="true"'),'el botón abre el álbum')
        await q.click('#diax');await q.wait_for_timeout(300)
        # cumpleaños: al abrir el vestidor pregunta una vez
        await q.click('#prof [data-ptab=v]');await until(q,'!!document.querySelector("#bdask")',4000);ok(True,'al abrir el vestidor pregunta el cumpleaños')
        await q.evaluate('(()=>{const t=new Date();document.querySelector("#bdd").value=String(t.getDate()).padStart(2,"0");document.querySelector("#bdm").value=String(t.getMonth()+1).padStart(2,"0")})()')
        c5=await q.evaluate('__bt.PF.coin');await q.click('#bdok');await q.wait_for_timeout(900)
        d=await q.evaluate('({bd:__bt.PF.bd,coin:__bt.PF.coin,x:window.__btX&&window.__btX()})')
        ok(bool(d['bd']),f'guarda solo día y mes ({d["bd"]})')
        ok(d['coin']>=c5+300 and d['x'] and d['x'].get('bd'),'si es hoy: +300 🪙 y la tele se entera (marco y mañanitas)')
        # piñata: 9 golpes
        await q.evaluate('__bt.profOpen()');await q.wait_for_timeout(300)
        found=await q.evaluate('(()=>{for(const f of [()=>__bt.profOpen(),()=>__bt.shopOpen(),()=>__dia.open("hoy")]){try{f()}catch(e){}if(document.querySelector(".egg-pin"))return 1}return 0})()')
        if not found:
            found=await q.evaluate('(()=>{document.querySelector("#v-home")&&window.__home&&__home.homeTab&&__home.homeTab("hjugar");return document.querySelector(".egg-pin")?1:0})()')
        await q.wait_for_timeout(300)
        if await q.evaluate('!!document.querySelector(".egg-pin")'):
            c6=await q.evaluate('__bt.PF.coin')
            for i in range(9):
                await q.evaluate('document.querySelector(".egg-pin")&&document.querySelector(".egg-pin").click()');await q.wait_for_timeout(80)
            c7=await q.evaluate('__bt.PF.coin')
            ok(c7>=c6+300,'la piñata escondida se rompe con 9 golpes (+300 🪙)')
        else:
            ok(False,'no se encontró la piñata en ningún lugar')
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
