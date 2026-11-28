import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,json,base64
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
OWN={k:1 for k in ["sk:sk_galaxia","ac:ac_corona","fo:fo_mar","au:au_prisma","ti:ti_dueno","wr:arcoiris","hz:cebra","bu:bu_galaxia","ce:ce_corona"]}
PROF=json.dumps({'c':{'bz':3,'games':2},'ach':{'novato':1},'wel':1,'coin':100,'own':OWN,'eq':{'t':'ti_dueno','a':'au_prisma','h':'cebra','w':'arcoiris','sk':'sk_galaxia','ac':'ac_corona','fo':'fo_mar','bu':'bu_galaxia','ce':'ce_corona'}})
PROFB=json.dumps({'c':{},'ach':{},'wel':1,'coin':0,'eq':{}})
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t,pr in [('Ana',0,PROF),('Beto',1,PROFB)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(pr)})}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        print('sala, Ana:',await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Ana"));return li?[li.querySelector(".j-ptit").outerHTML.slice(0,80),li.querySelector(".j-pav").className,li.querySelector(".j-pav").innerHTML.includes("fg-mar")]:null})()'))
        await g.screenshot(path='sh_lobby.png'); await A.screenshot(path='sh_a_pick.png')
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'!!document.querySelector("#bzc .hr")',8000); print('cebra en la carrera:',await g.evaluate('!!document.querySelector("#bzc .hz-cebra")'))
        await until(g,'!!document.querySelector(".celeb")',6000); print('celebración en la tele:',await g.evaluate('document.querySelectorAll(".celeb .celeb-p").length'))
        await g.wait_for_timeout(250); await g.screenshot(path='sh_celeb_tv.png')
        print('celebración en los celulares: Ana',await _u(A,'!!document.querySelector(".celeb")',5000),'| Beto',await _u(B,'!!document.querySelector(".celeb")',3000))
        await B.screenshot(path='sh_celeb_b.png')
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1200)
        print('Ana fichas tras ganar el botón:',await A.evaluate('__shop.PF.coin'))
        ans=await g.evaluate('__j.R.q.a[1][0]'); await until(A,OPEN,8000); await A.click('#aski'); await A.keyboard.type(ans,delay=20)
        await A.keyboard.press('Enter'); await g.wait_for_timeout(250); print('letras arcoíris en la tele:',await g.evaluate('document.querySelector("#say").classList.contains("w-arcoiris")'),'| aura:',await g.evaluate('document.querySelector("#sayav").className'))
        await g.wait_for_timeout(500); await g.screenshot(path='sh_say.png')
        await until(g,'__j.R.rev[1]',8000); await g.wait_for_timeout(800); print('Ana fichas tras atinar:',await A.evaluate('__shop.PF.coin'))
        for k in range(3):
            await g.wait_for_timeout(2600); await g.click('#ctl [data-a="x"]')
        await until(g,'__j.R.phase==="steal"',6000); await g.wait_for_timeout(1500)
        await until(B,OPEN,15000); await B.click('#aski'); await B.keyboard.type('un dinosaurio volador',delay=15); await B.keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#fin").hidden',8000)
        await until(A,'!document.querySelector("#finph").hidden',25000); await A.wait_for_timeout(800)
        print('Ana al final:',await A.text_content('#finphco'),'| Beto:',await B.text_content('#finphco'))
        await A.screenshot(path='sh_finph.png')
        print('temporada:',await g.evaluate('JSON.stringify(__j.temp().p)'))
        print('historial:',await g.evaluate('JSON.stringify(__j.hist()[0])'))
        # cambia el mes: Ana y Beto deben recibir su premio al volver a conectarse
        await g.evaluate('(()=>{const o=__j.GD[__j.GR.cur].own,mk=Object.keys(o.m).find(k=>k!=="2026-10");o.m["2026-10"]=o.m[mk];delete o.m[mk];__j.grView()})()'); print('campeones:',await g.evaluate('JSON.stringify(__j.temp().past)'))
        ca,cb=await A.evaluate('__shop.PF.coin'),await B.evaluate('__shop.PF.coin')
        await A.click('#finphok'); await B.click('#finphok')
        await A.reload(); await B.reload()
        for q in (A,B):
            await q.wait_for_timeout(800)
            if await q.evaluate('!document.querySelector("#joinf").hidden'): await q.click('#joinf .big')
        await until(A,'__shop.PF.tp["2026-10"]===1',20000); await until(B,'__shop.PF.tp["2026-10"]===2',20000)
        await A.wait_for_timeout(1500); print('premio: Ana +',await A.evaluate('__shop.PF.coin')-ca,'| Beto +',await B.evaluate('__shop.PF.coin')-cb,'| tarjeta:',await A.text_content('#unlr'),'/',await A.text_content('#unln'),'/',await A.text_content('#unlt'))
        await A.screenshot(path='sh_tp.png')
        await A.reload(); await A.wait_for_timeout(4000); print('no se cobra dos veces: Ana',await A.evaluate('__shop.PF.coin')-ca)
        await g.evaluate('document.querySelector(".j-fin")&&0'); await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares'); await g.wait_for_timeout(2500)
        try:
            await g.click('.j-tabs [data-tab="fama"]'); await g.wait_for_timeout(400); await g.screenshot(path='sh_fame.png',full_page=True)
            print('fama:',(await g.text_content('#fame'))[:300])
        except Exception as e: print('no pude abrir fama',e)
        print('errores',errs); await b.close()
asyncio.run(main())
