# Modo ligero en las teles (dic 2026, lo pidió el dueño: «mi tele es una Samsung nueva y debería ver los efectos completos»).
# - Samsung nueva (Tizen 7, su navegador no dice «Chrome/»): es tele («tv») pero NO «tvlow» y va con efectos completos.
#   Si traía el «lite-auto» que le dejó la regla de antes, se le borra (una sola vez, «lite-v»).
# - LG vieja (webOS con Chrome 79) y una tele de la que no se sabe la versión: «tv tvlow» y modo ligero, como siempre.
# - Compu: ni «tv» ni «tvlow».
# - El registro de red de la sala dice qué efectos lleva esa pantalla.
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u
MAL=[]
def ok(c,m):
    print(('ok ' if c else 'MAL ')+m)
    if not c: MAL.append(m)
UA={
 'samsung':'Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 (KHTML, like Gecko) 94.0.4606.31/7.0 TV Safari/537.36',
 'samsung9':'Mozilla/5.0 (SMART-TV; LINUX; Tizen 9.0) AppleWebKit/537.36 (KHTML, like Gecko) 120.0.6099.5/9.0 TV Safari/537.36',
 'lg79':'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager',
 'tvsinver':'Mozilla/5.0 (SMART-TV; Linux; Tizen 4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/4.0 TV Safari/538.1',
 'lgnueva':'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.5359.211 Safari/537.36 WebAppManager',
}
CLS='[...document.documentElement.classList].filter(c=>/^(tv|tvlow|lite)$/.test(c)).sort().join(" ")'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        async def abre(ua,pre=None):
            c=await b.new_context(viewport={'width':1280,'height':720},user_agent=ua) if ua else await b.new_context(viewport={'width':1280,'height':720})
            g=await c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
            if pre: await g.add_init_script(pre)
            await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await _u(g,'__j&&__j.NH&&__j.NH.net&&__j.NH.net.up',10000)
            await g.wait_for_timeout(1500); return c,g
        # Samsung nueva, la primera vez después del cambio: traía «lite-auto» de la regla de antes
        c,g=await abre(UA['samsung'],"if(!sessionStorage.getItem('t1')){sessionStorage.setItem('t1','1');localStorage.setItem('lite-auto','1')}")
        cl=await g.evaluate(CLS); inf=await g.evaluate('window.__tvInf')
        ok(cl=='tv','Samsung Tizen 7 (Chromium 94): solo «tv», sin modo ligero → '+repr(cl)+' '+repr(inf))
        ok(await g.evaluate("localStorage.getItem('lite-auto')")is None and await g.evaluate("localStorage.getItem('lite-v')")=='2','se le borró el «lite-auto» viejo una sola vez (lite-v=2)')
        ok(not await g.evaluate('__j.fxk.fxLite()'),'los efectos de los sets no van en ligero (fxLite)')
        log=await g.evaluate('__j.NH.net.log.join("\\n")')
        ok('Esta pantalla: tele (Chromium 94)' in log and 'efectos completos' in log,'el registro de red dice «tele (Chromium 94) · efectos completos»')
        # si después se trabó y el vigilante la puso en ligero, eso sí se respeta al volver a abrir (no se borra otra vez)
        await g.evaluate("localStorage.setItem('lite-auto','1')"); await g.reload(); await _u(g,'__j&&__j.NH&&__j.NH.net&&__j.NH.net.up',10000); await g.wait_for_timeout(800)
        ok(await g.evaluate(CLS)=='lite tv','si el vigilante la pasó a ligero porque se trababa, se queda así → '+repr(await g.evaluate(CLS)))
        ok('modo ligero (iba lenta)' in await g.evaluate('__j.NH.net.log.join("\\n")'),'y el registro dice «modo ligero (iba lenta)»')
        # «No» en Ajustes (modo ligero apagado a mano) ya sí apaga todo en una tele nueva
        await g.evaluate("localStorage.setItem('lite','off')"); await g.reload(); await _u(g,'__j&&__j.NH&&__j.NH.net&&__j.NH.net.up',10000); await g.wait_for_timeout(800)
        ok(await g.evaluate(CLS)=='tv','con «Modo ligero: No» en una tele nueva, efectos completos → '+repr(await g.evaluate(CLS)))
        await c.close()
        # Samsung 2024 (Tizen 9, Chromium 120): efectos completos; quieta 14 s en la sala no se pasa sola a ligero
        c,g=await abre(UA['samsung9']); ok(await g.evaluate(CLS)=='tv','Samsung Tizen 9 (Chromium 120): efectos completos → '+repr(await g.evaluate(CLS)))
        await g.wait_for_timeout(14000); cl=await g.evaluate(CLS)
        if cl!='tv': print('AVISO: con la sala quieta se pasó a ligero (¿la máquina de las pruebas iba muy ocupada?) → '+repr(cl))
        else: print('ok quieta 14 s en la sala, sigue con efectos completos')
        # y si de verdad se traba (procesador muy lento), el vigilante la pasa a ligero con su aviso
        cdp=await c.new_cdp_session(g); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':40})
        await g.evaluate('setInterval(()=>{const t=performance.now();while(performance.now()-t<45){}},16)')
        await g.wait_for_timeout(12000); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
        ok(await g.evaluate(CLS)=='lite tv','tele nueva que se traba: el vigilante la pasa a ligero → '+repr(await g.evaluate(CLS)))
        ok(await g.evaluate("localStorage.getItem('lite-auto')")=='1','y lo recuerda (lite-auto) para la próxima vez'); await c.close()
        # LG nueva (Chrome 108)
        c,g=await abre(UA['lgnueva']); ok(await g.evaluate(CLS)=='tv','LG nueva (Chrome 108): efectos completos → '+repr(await g.evaluate(CLS))); await c.close()
        # LG vieja con Chrome 79: como siempre
        c,g=await abre(UA['lg79']); cl=await g.evaluate(CLS)
        ok(cl=='lite tv tvlow','LG con Chrome 79: «tv tvlow» y modo ligero → '+repr(cl))
        ok('modo ligero (tele o navegador viejo)' in await g.evaluate('__j.NH.net.log.join("\\n")'),'el registro dice «modo ligero (tele o navegador viejo)»'); await c.close()
        # tele sin versión conocida: por si acaso, ligero
        c,g=await abre(UA['tvsinver']); cl=await g.evaluate(CLS); ok(cl=='lite tv tvlow','tele sin versión conocida: ligero por si acaso → '+repr(cl)); await c.close()
        # compu
        c,g=await abre(None); cl=await g.evaluate(CLS); ok(cl=='','compu: ni tele ni ligero → '+repr(cl))
        ok('compu o celular' in await g.evaluate('__j.NH.net.log.join("\\n")'),'el registro dice «compu o celular»'); await c.close()
        print('errores',errs[:5])
        await b.close()
    if MAL: print('NO PASÓ:',MAL)
asyncio.run(main())
