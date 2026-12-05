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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); g=await c.new_page(); g.on('pageerror',lambda e:errs.append('host '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.fill('#mename','Leo'); await g.tap('#mebox [data-t="0"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await cc.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']; await g.wait_for_timeout(1500)
        await g.evaluate('__j.CFG.wheel=0'); await g.tap('#lobok'); await until(g,'__j.R&&__j.R.phase',8000)
        # junta para robar: el equipo de Leo (0) roba
        await g.evaluate('__j.R.phase="play";__j.R.ctl=1;__j.hudStart()'); await g.wait_for_timeout(800)
        print('junta visible para Leo:',await g.evaluate('!document.querySelector("#mehud").hidden'))
        await g.fill('#mehudi','yo creo que es tamal'); await g.press('#mehudi','Enter'); await g.wait_for_timeout(1200)
        print('Ana recibió:',await A.evaluate('[...document.querySelectorAll("#chatm .bub p, #chatm p")].map(p=>p.textContent).join(" | ").slice(-80)'))
        await A.screenshot(path='me4_ana.png'); await g.screenshot(path='me4_hud.png')
        await g.evaluate('__j.R.hud&&0'); 
        await g.evaluate('(()=>{try{__j.R.hud=null}catch(e){}})()')
        # relámpago
        await g.evaluate('__j.flStart()'); await until(g,'__j.meFlOn()',5000); await g.screenshot(path='me4_flpick.png')
        await g.tap('#meflme'); await g.wait_for_timeout(300)
        print('Leo anotado:',await g.evaluate('JSON.stringify(__j.fl().pl)'))
        for q in (A,B):
            try: await q.click('#flp button:has-text("Yo juego")',timeout=3000)
            except Exception as e: print('no pude tocar Yo juego en un cel',str(e)[:80])
        await until(g,'__j.fl()&&(__j.fl().ph==="b1"||__j.fl().ph==="b2")',20000); await g.wait_for_timeout(500)
        for k in range(2):
            ph=await g.evaluate('__j.fl().ph'); b_=await g.evaluate('__j.fl().bat')
            if await g.evaluate('__j.fl().pl[0][__j.fl().bat]==="me"'):
                await until(g,'!!document.querySelector("#mefli")',5000)
                # «Paso» desde la pantalla: la primera se va al final y vuelve a salir con su aviso
                q0=await g.text_content('.j-meq'); await g.click('#meflp'); await g.wait_for_timeout(150)
                for i in range(4):
                    await g.fill('#mefli',['tamal','gato','perro','sol','mar'][i]); await g.press('#mefli','Enter'); await g.wait_for_timeout(150)
                print('Leo pasó la primera y le volvió a salir:',await g.text_content('.j-meq')==q0,'| con aviso:',await g.evaluate('!!document.querySelector(".j-mepz")'),'| la tele la anotó:',await g.evaluate('__j.fl().pz[0][__j.fl().bat][0]===1'))
                for i in range(4,5):
                    await g.fill('#mefli',['tamal','gato','perro','sol','mar'][i]); await g.press('#mefli','Enter'); await g.wait_for_timeout(150)
                print('Leo contestó la tanda',b_,'→',await g.evaluate('JSON.stringify(__j.fl().ans[0][__j.fl().bat])'))
                await g.screenshot(path='me4_fl.png')
            await until(g,'!__j.fl()||__j.fl().ph!=="b%d"'%(b_+1),60000)
            if not await g.evaluate('!!__j.fl()&&__j.fl().ph==="b2"'): break
        print('errores',errs); await b.close()
asyncio.run(main())
