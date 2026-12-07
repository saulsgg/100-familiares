import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Entradas en la tele en modo ligero (dic 2026: a la 1.a de noviembre no se le veía la de Lava en la tele, que siempre va en modo
# ligero: era solo un brillito dentro de su renglón). 1) En ligero la de Lava ya es un rayo que cruza la sala (piezas que se mueven
# solo con transform/opacity, sin lienzo de partículas), su tarjeta sale y queda anotada. 2) La fila no se atora: si el efecto de una
# entrada se queda trabado (el reloj de las entradas congelado), la tarjeta de esa persona sale igual y la siguiente sí sale.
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
SET=['av:lava','au:au_kaiju','wr:kaiju','bu:bu_kaiju','ce:ce_kaiju','pw:lava_st','pw:lava_mv','pw:lava_cl']
def perfil(ce):
    own={k:1 for k in SET};own['ce:'+ce]=1
    return {'wel':1,'own':own,'tp':{'2026-11':1},'eq':{'ce':ce}}
ENTD='(JSON.parse(localStorage.getItem("j-entd")||"null")||{u:[]}).u'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        ctx=await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script("localStorage.setItem('lite','on')")
        g=await ctx.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        ok(await g.evaluate("document.documentElement.classList.contains('lite')"),'la tele está en modo ligero')
        await g.evaluate('''window.__r={ray:0,canvas:0,hid:0};setInterval(()=>{const L=document.querySelector('.kai-ent');if(!L)return;
          if(L.querySelector('canvas'))__r.canvas++;if([...L.querySelectorAll('.kai-p')].some(e=>e.offsetWidth>300&&/linear-gradient/.test(e.style.background)))__r.ray++},50)''')
        async def join(n,pf,team):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{team}"]'); return pg
        # ---- 1) la de Lava en ligero
        await join('Mesa',perfil('ce_kaiju'),0)
        await until(g,"!!document.querySelector('.kai-ent')",8000)
        await until(g,f"{ENTD}.some(x=>x.endsWith('|ce_kaiju'))",8000)
        r=await g.evaluate('__r')
        ok(r['ray']>0,'en ligero sale el rayo que cruza la sala (%s)'%r)
        ok(r['canvas']==0,'en ligero no hay lienzo de partículas')
        ok(await g.evaluate("!document.querySelector('#lteams li.ent-hide')"),'su tarjeta ya se ve')
        # ---- 2) si el reloj de las entradas se queda congelado (como si «Atemporal» fallara a medias), la fila no se atora:
        #         cada tarjeta sale igual y la siguiente de la fila también sale
        await g.evaluate("ENT.speed(0)")
        await join('Nico',perfil('ce_kaiju'),1)
        await join('Olga',perfil('ce_arcoiris'),1)
        await until(g,f"{ENTD}.some(x=>x.endsWith('|ce_arcoiris'))",45000)
        ok(True,'con el reloj congelado, la siguiente de la fila (Arcoíris) también salió')
        await until(g,"!ENTQ.busy",6000)
        ok(await g.evaluate("!document.querySelector('#lteams li.ent-hide,#lteams li.ent-wait')"),'nadie se quedó escondido y la fila quedó libre')
        await g.evaluate("ENT.speed(1)")
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
