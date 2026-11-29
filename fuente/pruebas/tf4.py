import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json,base64
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
PROF=json.dumps({'c':{'bz':3},'ach':{'rayo':1,'rompe':1,'novato':1},'eq':{'t':'rayo','a':4,'h':'fuego','w':'oro'}})
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('bt-rec',JSON.stringify({rt:142,name:'Tío Memo'}))")
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]')
        await g.click('.j-tabs [data-tab="fama"]'); await g.wait_for_timeout(300); print('salón de la fama:',(await g.text_content('#fame'))[:90]); await g.screenshot(path='f4_fame.png'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            if n=='Ana': await pg.add_init_script(f"localStorage.setItem('bt-prof',{json.dumps(PROF)})")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        print('sala: título y aura de Ana:',await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Ana"));return li?[li.querySelector(".j-ptit")&&li.querySelector(".j-ptit").textContent,li.querySelector(".j-pav").className]:null})()'))
        await g.screenshot(path='f4_lobby.png')
        await A.click('#me'); await A.wait_for_timeout(500); print('perfil de Ana:',await A.text_content('#proftt'),'| logros',await A.text_content('#profn')); await A.screenshot(path='f4_prof.png',full_page=False)
        await A.evaluate('document.querySelector(".prof-in").scrollTop=900'); await A.wait_for_timeout(200); await A.screenshot(path='f4_prof2.png'); await A.click('#profx')
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in (A,B): await until(q,'__bt.P.phase==="go"',20000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        await until(g,'!!document.querySelector("#bzc .hr")',8000); print('caballo de fuego en la carrera:',await g.evaluate('!!document.querySelector("#bzc .hz-fuego")'),'| aura del jinete:',await g.evaluate('!!document.querySelector("#bzc .hr-jk.aura-leg")'))
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000); await g.wait_for_timeout(1200)
        print('Ana: botones ganados',await A.evaluate('__pf.PF.c.bz'),'| preguntas vistas',await A.evaluate('__pf.SEEN.length'))
        ans=await g.evaluate('__j.R.q.a[1][0]'); await until(A,OPEN,8000); await A.click('#aski'); await A.keyboard.type(ans,delay=20)
        await A.keyboard.press('Enter'); await g.wait_for_timeout(250); print('letras de oro en la tele:',await g.evaluate('document.querySelector("#say").classList.contains("w-oro")'),'| aura:',await g.evaluate('document.querySelector("#sayav").className'))
        await until(g,'__j.R.rev[1]',8000);  await until(A,'!document.querySelector("#unl").hidden',9000)
        print('logro en el cel de Ana:',await A.evaluate('!document.querySelector("#unl").hidden'),await A.text_content('#unln'),'|',await A.text_content('#unlr'),'| Beto no:',await B.evaluate('document.querySelector("#unl").hidden'))
        await A.screenshot(path='f4_unl.png'); await g.evaluate('__j.moStar()')
        for k in range(3):
            await g.wait_for_timeout(2600); await g.click('#ctl [data-a="x"]')
        await until(g,'__j.R.phase==="steal"',6000); await g.wait_for_timeout(4000); print('DEBUG',await g.evaluate('JSON.stringify(__ja())'),await B.evaluate('[document.querySelector("#ask").hidden,__bt.P.team,__bt.P.phase]')); await until(B,OPEN,12000); await B.click('#aski'); await B.keyboard.type('un dinosaurio volador',delay=15); await B.keyboard.press('Enter')
        await until(g,'__j.R.phase==="done"',15000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#fin").hidden',8000); await g.wait_for_timeout(9000)
        tp=await g.evaluate('Object.values(__j.temp().p).map(x=>x.n+":"+x.g+":"+x.h).join()'); print("temporada del grupo:",tp,"| historial",await g.evaluate("__j.hist().length"))
        if not tp or await g.evaluate("__j.hist().length")!=1: print("NO PASÓ: no se anotó la partida en el grupo")
        nb=await g.evaluate('__j.brk.get().G'); print('partidas contadas para el «rompe ruletas»:',nb)
        if nb!=1: print('NO PASÓ: la partida no se contó para el rompe ruletas')
        print('momentos:',await g.evaluate('[...document.querySelectorAll("#mos .j-mo")].map(e=>e.textContent)'))
        await g.screenshot(path='f4_fin.png')
        await until(A,'!document.querySelector("#finph").hidden',25000); await A.wait_for_timeout(500)
        print('Ana después de la partida:',await A.evaluate('JSON.stringify(__pf.PF.c)'))
        u=await A.evaluate('window.__res()'); open('f4_card.png','wb').write(base64.b64decode(u.split(',')[1]))
        await A.wait_for_timeout(3000); await A.screenshot(path='f4_finph.png')
        print('errores',errs); await b.close()
asyncio.run(main())
