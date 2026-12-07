import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# v92: volumen por aparato. En la tele, Música y Efectos en Ajustes y en el botón 🔊 (también a media partida); en el
# celular, en Mi perfil → «Este aparato». Se guarda en ese aparato (j-vmus/j-vfx y bt-vmus/bt-vfx), la música cambia en
# vivo y los efectos también (la ganancia va DESPUÉS del compresor, si no casi no se notaría).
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
CAP=os.environ.get('CAP','')
SET="((s,v)=>{const i=document.querySelector(s);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))})"
near=lambda a,b:a is not None and abs(a-b)<.02
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        # ===== tele =====
        ctx=await b.new_context(viewport={'width':1280,'height':720}); g=await ctx.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000)
        await g.dispatch_event('body','pointerdown'); await g.wait_for_timeout(500)
        await g.click('.j-tabs [data-tab="aj"]'); await g.wait_for_timeout(300)
        ok(await g.evaluate('(()=>{const i=document.querySelectorAll("#volaj input[data-vol]");return i.length===2&&!!i[0].offsetParent&&i[0].value==="70"&&i[1].value==="70"})()'),'en Ajustes de la sala están las dos barras (Música y Efectos) en 70 %')
        G0=await g.evaluate('__j.vol.gains()'); ok(G0['ac'] and near(G0['f'],.49) and near(G0['m'],.49),f'de entrada suenan al 70 % (la barra va al cuadrado): {G0}')
        if CAP: await g.screenshot(path=CAP+'/vol_tele_ajustes.png')
        await g.evaluate(SET+'("#volaj input[data-vol=m]",20)'); await g.wait_for_timeout(400)
        G1=await g.evaluate('__j.vol.gains()')
        ok(await g.evaluate("localStorage.getItem('j-vmus')")=='20' and near(G1['m'],.04) and near(G1['f'],.49),f'bajar la música la baja en vivo y se guarda en la tele (j-vmus=20): {G1}')
        ok(await g.evaluate('document.querySelector("#volp input[data-vol=m]").value==="20"&&document.querySelector("#volaj output[data-volo=m]").textContent==="20 %"'),'las dos barras de música (Ajustes y el botón 🔊) dicen lo mismo')
        # el botón 🔊 (está en la cabecera, también a media partida)
        # a media partida la sala ya no tapa la cabecera (aquí se esconde la sala para hacer como que ya empezó)
        await g.click('.j-tabs [data-tab="eq"]'); await g.evaluate('document.querySelector("#lobby").hidden=true'); await g.click('#volb'); await g.wait_for_timeout(300)
        ok(await g.evaluate('!document.querySelector("#volp").hidden&&document.querySelector("#volb").getAttribute("aria-expanded")==="true"'),'el botón 🔊 abre las barras')
        await g.evaluate(SET+'("#volp input[data-vol=f]",0)'); await g.wait_for_timeout(400)
        G2=await g.evaluate('__j.vol.gains()')
        ok(await g.evaluate("localStorage.getItem('j-vfx')")=='0' and near(G2['f'],0) and near(G2['m'],.04),f'efectos en 0: se callan los efectos y la música sigue como estaba: {G2}')
        if CAP: await g.screenshot(path=CAP+'/vol_tele_boton.png')
        await g.keyboard.press('Escape'); await g.wait_for_timeout(200)
        ok(await g.evaluate('document.querySelector("#volp").hidden'),'Escape la cierra')
        await g.click('#volb'); await g.wait_for_timeout(200); await g.mouse.click(640,600); await g.wait_for_timeout(200)
        ok(await g.evaluate('document.querySelector("#volp").hidden'),'tocar afuera también la cierra')
        # la canción de la sala va por la música; un efecto (con su ganancia) por los efectos
        await g.evaluate(SET+'("#volaj input[data-vol=f]",100)'); await g.wait_for_timeout(300)
        G3=await g.evaluate('__j.vol.gains()'); ok(near(G3['f'],1),f'efectos al 100 %: {G3}')
        # se queda guardado al volver a abrir la tele
        await g.reload(); await until(g,'!!window.__j&&!!__j.vol',10000); await g.dispatch_event('body','pointerdown'); await g.wait_for_timeout(500)
        G4=await g.evaluate('__j.vol.gains()')
        ok(await g.evaluate('document.querySelector("#volaj input[data-vol=m]").value==="20"&&document.querySelector("#volaj input[data-vol=f]").value==="100"') and near(G4['m'],.04) and near(G4['f'],1),f'al volver a abrir la tele se queda como estaba: {G4}')
        # en ver.html (la pantalla dentro del celular) no hay botón de volumen
        v=await ctx.new_page(); await v.goto('http://127.0.0.1:8790/ver.html'); await v.wait_for_timeout(800)
        ok(await v.evaluate('!document.querySelector("#volb")&&!document.querySelector("#volp")'),'la pantalla dentro del celular (ver.html) no trae el volumen de la tele (cada celular tiene el suyo)')
        await v.close()
        # ===== celular =====
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await pg.goto('http://127.0.0.1:8790/index.html'); await until(pg,'!!window.__bt',10000); await pg.wait_for_timeout(1800)
        await pg.evaluate("document.querySelector('#spl')&&document.querySelector('#spl').remove()")
        await pg.click('#hivol'); await pg.wait_for_timeout(900)
        ok(await pg.evaluate('(()=>{const c=document.querySelector("#volcard");if(!c||!c.offsetParent)return false;const r=c.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()'),'en el inicio, «🔊 Volumen» abre Mi perfil justo en «Volumen de este aparato»')
        ok(await pg.evaluate('[...document.querySelectorAll("#volcard input[data-pvol]")].map(i=>i.value).join()==="70,70"'),'el celular también empieza en 70 %')
        await pg.evaluate(SET+'("#volcard input[data-pvol=f]",30)'); await pg.wait_for_timeout(300)
        await pg.evaluate(SET+'("#volcard input[data-pvol=m]",50)'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("localStorage.getItem('bt-vfx')+'|'+localStorage.getItem('bt-vmus')")=='30|50','se guarda en el celular (bt-vfx, bt-vmus)')
        ok(await pg.evaluate('document.querySelector("#volcard output[data-pvolo=f]").textContent')=='30 %','y la barra dice «30 %»')
        if CAP: await pg.screenshot(path=CAP+'/vol_cel.png')
        # la vitrina del set (juego.html?vitsolo=1 dentro del celular) usa el volumen del celular
        vt=await c.new_page(); await vt.goto('http://127.0.0.1:8790/juego.html?vit=papu&vitsolo=1'); await until(vt,'!!window.__j&&!!__j.vol',10000)
        await vt.dispatch_event('body','pointerdown'); await vt.wait_for_timeout(500)
        G5=await vt.evaluate('__j.vol.gains()'); ok(near(G5['m'],.25) and near(G5['f'],.09),f'la vitrina dentro del celular suena con el volumen del celular: {G5}')
        await vt.close()
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
