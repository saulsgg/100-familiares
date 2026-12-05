import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Tutorial rápido con imágenes (plan grande, dic 2026): a quien es nuevo (sin partidas) le sale solo «¿Cómo se juega?» la
# primera vez que llega a escoger equipo, con capturas del propio juego en los primeros pasos; a quien ya jugó no le sale,
# y ya no vuelve a salir solo (pero sigue el botón).  FOTOS=1 guarda una captura.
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
FOTOS=os.environ.get('FOTOS')
OUT=os.environ.get('FOTOS_DIR',HERE)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800});g=await hc.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        async def cel(n,pre=''):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1');"+pre)
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            # (pinprueba lo apaga en todas: aquí se quita antes de unirse)
            await pg.goto('http://'+link);await pg.evaluate("localStorage.removeItem('bt-tuto')");await pg.fill('#pname',n);await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000)
            return pg
        A=await cel('Ana')
        await until(A,'!document.querySelector("#tut").hidden',4000);ok(True,'a quien es nuevo le sale solo «¿Cómo se juega?» al llegar a escoger equipo')
        d=await A.evaluate('(()=>{const g=document.querySelector("#tutimg");return{h:g.hidden,src:g.getAttribute("src"),n:document.querySelector("#tutn").textContent}})()')
        ok(not d['h'] and d['src'].endswith('img/tuto/1.webp') and d['n']=='1 de 7',f'el primer paso trae su imagen ({d})')
        await until(A,'document.querySelector("#tutimg").complete&&document.querySelector("#tutimg").naturalWidth>0',4000);ok(True,'la imagen sí carga')
        if FOTOS:await A.wait_for_timeout(500);await A.screenshot(path=os.path.join(OUT,'tuto_cel.png'))
        im=[]
        for i in range(7):
            im.append(await A.evaluate('document.querySelector("#tutimg").hidden?"":document.querySelector("#tutimg").getAttribute("src").split("/").pop()'))
            if i<6:await A.click('#tutnext')
        ok(im==['1.webp','2.webp','3.webp','4.webp','','',''],f'unirse, equipo, botón y contestar llevan imagen; ✕, comodines y ruleta su emoji ({im})')
        for i in range(1,5):
            r=await A.evaluate(f'fetch("img/tuto/{i}.webp").then(r=>r.ok)');ok(r,f'img/tuto/{i}.webp existe')
        await A.click('#tutx');await until(A,'document.querySelector("#tut").hidden',3000)
        ok(await A.evaluate('localStorage.getItem("bt-tuto")==="1"'),'queda anotado que ya lo vio')
        await A.reload();await A.wait_for_timeout(2500)
        ok(await A.evaluate('document.querySelector("#tut").hidden'),'al volver a entrar ya no sale solo')
        await A.evaluate('document.querySelector("[data-tut]").click()');await until(A,'!document.querySelector("#tut").hidden',3000);ok(True,'pero sigue el botón «¿Cómo se juega?»')
        await A.click('#tutx')
        Bp=await cel('Beto',";localStorage.setItem('bt-prof',JSON.stringify({c:{games:3}}))")
        await Bp.wait_for_timeout(1800)
        ok(await Bp.evaluate('document.querySelector("#tut").hidden'),'a quien ya ha jugado no le sale solo')
        ok(len(errs)==0,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
