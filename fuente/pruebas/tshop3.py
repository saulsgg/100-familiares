import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script('if(!sessionStorage.getItem("y")){sessionStorage.setItem("y",1);localStorage.setItem("j-grp",JSON.stringify({cur:"fam"}));localStorage.setItem("j-grmig","1");localStorage.setItem("j-gd-fam",JSON.stringify({m:{"2026-10":{"uidana0000":[4,3,0,9],"uidbeto000":[4,1,0,3]}},nm:{"uidana0000":["Ana","ajolote",1],"uidbeto000":["Beto","venado",1]}}))}')
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        print('rodó la temporada:',await g.evaluate('JSON.stringify(__j.temp().past)'),'| mes',await g.evaluate('__j.temp().m'))
        P={}
        for n,u in [('Ana','uidana0000'),('Beto','uidbeto000')]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',JSON.stringify('{u}'));localStorage.setItem('bt-prof',JSON.stringify({{wel:1,coin:10}}))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); P[n]=pg
            await pg.click('#pteams [data-t="0"]')
        A,B=P['Ana'],P['Beto']
        await until(A,'__shop.PF.tp["2026-10"]===1',10000); await until(B,'__shop.PF.tp["2026-10"]===2',10000); await A.wait_for_timeout(1200)
        print('Ana',await A.evaluate('__shop.PF.coin'),'| Beto',await B.evaluate('__shop.PF.coin'),'|',await A.text_content('#unlr'),'/',await A.text_content('#unln'),'/',await A.text_content('#unlt'),'| toast Beto:',await B.text_content('#toast'))
        await A.screenshot(path='sh_tp.png')
        await g.wait_for_timeout(500); await g.screenshot(path='sh_lobby_crown.png'); print('corona en la sala:',await g.evaluate('document.querySelectorAll("#lteams .j-crown").length'))
        await A.reload(); await A.wait_for_timeout(500)
        if await A.evaluate('!document.querySelector("#joinf").hidden'):
            await A.click('#joinf .big')
        await A.wait_for_timeout(4000); print('después de recargar (no cobra doble): Ana',await A.evaluate('__shop.PF.coin'))
        await g.click('.j-tabs [data-tab="fama"]'); await g.wait_for_timeout(400); await g.screenshot(path='sh_fame.png')
        print('errores',errs); await b.close()
asyncio.run(main())
