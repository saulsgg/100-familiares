import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
PROF=json.dumps({'c':{'games':12,'wins':5,'bz':9,'hits':30},'ach':{'novato':1,'acierto':1,'fiel':1,'rey':1},'eq':{'t':'rey','a':1}})
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append('cel '+str(e))); pg.on('console',lambda m:m.type=='error' and errs.append('con '+m.text))
        await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(PROF)});localStorage.setItem('bt-name','Ana')}}")
        await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(2500)
        print('bono de bienvenida → fichas',await pg.evaluate('__shop.PF.coin'),'| botón:',await pg.text_content('[data-shop]'),'| toast:',await pg.text_content('#toast'))
        await pg.evaluate('__shop.PF.coin=3000'); await pg.click('#v-home [data-shop]'); await pg.wait_for_timeout(500)
        print('tienda de hoy:',await pg.evaluate('[...document.querySelectorAll(".shop-c")].map(c=>c.querySelector(".shop-n").textContent+" "+c.querySelector(".shop-b").textContent).join(" | ")'))
        await pg.screenshot(path='sh_shop.png',full_page=False)
        await pg.evaluate('document.querySelector("#shop .prof-in").scrollTop=600'); await pg.wait_for_timeout(200); await pg.screenshot(path='sh_shop2.png')
        b0=pg.locator('[data-buy="1"]'); await b0.click(); print('primer toque:',await b0.text_content()); await b0.click(); await pg.wait_for_timeout(300)
        print('después de comprar: fichas',await pg.evaluate('__shop.PF.coin'),'| own',await pg.evaluate('JSON.stringify(__shop.PF.own)'),'| botón:',await pg.text_content('[data-buy="1"]'))
        await pg.click('[data-buy="1"]'); await pg.wait_for_timeout(200); print('puesto:',await pg.evaluate('JSON.stringify(__shop.PF.eq)'))
        # compra todo lo de hoy y algunas cosas más para ver el perfil
        await pg.evaluate('''(()=>{const PF=__shop.PF;["sk:sk_galaxia","ac:ac_corona","fo:fo_mar","au:au_prisma","ti:ti_dueno","wr:arcoiris","hz:cebra","bu:bu_galaxia","ce:ce_corona"].forEach(k=>PF.own[k]=1)})()''')
        await pg.click('#shopx'); await pg.click('#v-home [data-prof]'); await pg.wait_for_timeout(400); await pg.click('[data-ptab=v]')
        for v,g in [('sk_galaxia','sk'),('ac_corona','ac'),('fo_mar','fo'),('au_prisma','a'),('ti_dueno','t'),('cebra','h'),('arcoiris','w'),('bu_galaxia','bu'),('ce_corona','ce')]:
            await pg.evaluate(f"document.querySelector('#vslots [data-vcat={g}]').click()"); await pg.click(f'#profeq [data-g="{g}"][data-v="{v}"]'); await pg.wait_for_timeout(60)
        print('equipado:',await pg.evaluate('JSON.stringify(__shop.PF.eq)'),'| avatar del perfil con fondo:',await pg.evaluate('document.querySelector("#profav").innerHTML.includes("fg-mar")'),'| clase:',await pg.evaluate('document.querySelector("#profav").className'))
        await pg.screenshot(path='sh_prof.png'); await pg.evaluate('document.querySelector("#prof .prof-in").scrollTop=380'); await pg.wait_for_timeout(200); await pg.screenshot(path='sh_prof2.png')
        # copia del perfil
        await pg.click('[data-ptab=p]'); await pg.evaluate('document.querySelector("#prof .prof-in").scrollTop=99999'); await pg.click('#bkout1'); await pg.wait_for_timeout(900)
        code=await pg.evaluate('__shop.bkMake()'); print('código: largo',len(code),code[:30]); await pg.screenshot(path='sh_bk.png')
        print('QR dibujado:',await pg.evaluate('!!document.querySelector("#bkqr svg")'))
        await pg.click('#bkx')
        c2=await b.new_context(viewport={'width':390,'height':844},has_touch=True); p2=await c2.new_page(); p2.on('pageerror',lambda e:errs.append('cel2 '+str(e)))
        await p2.goto('http://127.0.0.1:8790/index.html#perfil='+code); await until(p2,'!document.querySelector("#bkc").hidden',8000)
        print('confirmación en el cel nuevo:',await p2.text_content('#bkct')); await p2.screenshot(path='sh_bk2.png')
        await p2.click('#bkyes'); await p2.wait_for_timeout(2500)
        print('cel nuevo: fichas',await p2.evaluate('__shop.PF.coin'),'| cosas',len(await p2.evaluate('Object.keys(__shop.PF.own)')),'| nombre',await p2.evaluate('localStorage.getItem("bt-name")'),'| uid igual',await p2.evaluate('localStorage.getItem("bt-uid")')==await pg.evaluate('localStorage.getItem("bt-uid")'),'| hash',await p2.evaluate('location.hash'))
        # código pegado con error
        await p2.click('#v-home [data-prof]'); await p2.evaluate('document.querySelector("#prof .prof-in").scrollTop=99999'); await p2.click('#bkin1'); await p2.fill('#bkta',code[:-3]+'zzz'); await p2.click('#bkgo'); await p2.wait_for_timeout(300); print('código malo:',await p2.text_content('#bkerr'))
        print('errores',errs); await b.close()
asyncio.run(main())
