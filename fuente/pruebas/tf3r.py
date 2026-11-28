import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1),('Abue',-1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); P[n]=pg
            if t>=0: await pg.click(f'#pteams [data-t="{t}"]')
        A=P['Abue']
        await A.click('#pick [data-tut]'); await A.wait_for_timeout(300); print('cómo se juega:',await A.text_content('#tutt'),'|',await A.text_content('#tutn'))
        await A.screenshot(path='f3_tut.png'); await A.wait_for_timeout(4300); print('   a los 4 s pasa sola:',await A.text_content('#tutn'),await A.text_content('#tutt')); await A.click('#tutx')
        await A.click('#pspec'); await A.wait_for_timeout(1200)
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(800)
        print('espectador en la sala:',await g.evaluate('(document.querySelector(".j-specs")||{}).textContent'),'| equipo',await g.evaluate('[...__j.NH.P.values()].find(p=>p.name==="Abue").team'))
        await g.click('#shuffle'); await g.wait_for_timeout(600); print('   revolver no lo mete a un equipo:',await g.evaluate('[...__j.NH.P.values()].find(p=>p.name==="Abue").team'))
        await A.click('#mutek'); print('silenciar el cel:',await A.evaluate('document.querySelector("#mutek").getAttribute("aria-pressed")'),await A.evaluate('localStorage.getItem("bt-mute")'))
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        ps=[P['Ana'],P['Beto']]
        for q in ps: await until(q,'__bt.P.phase==="go"',20000)
        await hit(ps[0]); await ps[1].wait_for_timeout(250); await hit(ps[1])
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        print('el espectador ve el juego:',await A.evaluate('!document.querySelector("#gv").hidden'),'| sin botón ni comodines:',await A.evaluate('getComputedStyle(document.querySelector("#dome")).display'))
        await A.click('#rxk'); await A.click('#rxp [data-e="0"]'); await A.wait_for_timeout(600); await A.click('#rxp [data-e="3"]'); await g.wait_for_timeout(250)
        print('reacciones en la tele:',await g.evaluate('document.querySelectorAll(".rx").length'),'| en el cel de Ana:',await P['Ana'].evaluate('document.querySelector("#gvf").contentDocument.querySelectorAll(".rx").length'))
        await g.screenshot(path='f3_rx.png'); await A.screenshot(path='f3_spec.png')
        n=await g.evaluate('__j.R.n')
        for i in range(n):
            await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(500)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(g,'!document.querySelector("#fin").hidden',8000); w=await g.evaluate('__j.R.fin.w'); W=P['Ana'] if w==0 else P['Beto']
        await until(W,'!document.querySelector("#finph").hidden',25000); print('DEBUG w',w,await W.evaluate('[__bt.P.team,__bt.P.name]'),'foto (ganador):',await W.evaluate('!document.querySelector("#finphph").hidden'),'| perdedor no:',await (P['Beto'] if w==0 else P['Ana']).evaluate('document.querySelector("#finphph").hidden'))
        await W.evaluate('(()=>{const P=__bt.P;if(P.dc){try{P.dc.close()}catch(e){}}P.dc=null})()'); print('   (sin conexión directa) clave del QR guardada:',await W.evaluate('!!(JSON.parse(localStorage.getItem("bt-key")||"null")||{}).k'))
        await W.set_input_files('#finphf','fam.jpg'); await until(W,'!document.querySelector("#finphpic").hidden',6000); await until(W,'document.querySelector("#finphnote").textContent.includes("Ya sale")',15000)
        print('   enmarcada:',await W.evaluate('document.querySelector("#finphimg").naturalWidth+"x"+document.querySelector("#finphimg").naturalHeight'),'|',await W.text_content('#finphnote'))
        await g.wait_for_timeout(1200); print('   en la tele:',await g.evaluate('!document.querySelector("#finpic").hidden'),await g.text_content('#finpicby'))
        await W.screenshot(path='f3_photo.png'); await g.screenshot(path='f3_tvphoto.png')
        print('errores',errs); await b.close()
asyncio.run(main())
