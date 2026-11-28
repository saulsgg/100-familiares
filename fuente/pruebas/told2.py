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
# simula el navegador de la LG (Chrome 79): sin «finished» y sin keyframes parciales
OLD="""delete Element.prototype.getAnimations;delete window.ResizeObserver;try{delete Animation.prototype.finished}catch(e){}
(function(){var ap=Element.prototype.animate;Element.prototype.animate=function(k,o){if(Array.isArray(k)){var ok=k.length>1;if(ok){var A=k[0],Z=k[k.length-1],ps={};k.forEach(f=>Object.keys(f).forEach(p=>{if(p!=='offset'&&p!=='easing'&&p!=='composite')ps[p]=1}));for(var p in ps)if(!(p in A)||!(p in Z))ok=false;if((A.offset!=null&&A.offset!==0)||(Z.offset!=null&&Z.offset!==1))ok=false}if(!ok)throw new DOMException("Failed to execute 'animate' on 'Element': Partial keyframes are not supported.",'NotSupportedError')}return ap.call(this,k,o)}})();"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720},user_agent='Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager'); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script(OLD)
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        print('modo ligero:',await g.evaluate('document.documentElement.className'))
        await g.evaluate('__j.CFG.flash=0'); await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page()
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B=P['Ana'],P['Beto']; await g.wait_for_timeout(1500)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for i in range(60):
            if await g.evaluate('!document.querySelector("#wok")||!document.querySelector("#wok").hidden||!document.querySelector("#wauto")||document.querySelector("#wauto").hidden'): pass
            if await g.evaluate('!!document.querySelector("#wauto")&&!document.querySelector("#wauto").hidden&&!document.querySelector("#wauto").disabled'): await g.click('#wauto'); break
            if await g.evaluate('__j.R&&__j.R.phase!=="wheel"'): break
            await g.wait_for_timeout(300)
        for i in range(60):
            if await g.evaluate('!!document.querySelector("#wok")&&!document.querySelector("#wok").hidden'): await g.click('#wok'); break
            if await g.evaluate('__j.BZ&&__j.BZ.st==="go"'): break
            await g.wait_for_timeout(300)
        for q in (A,B): await until(q,'__bt.P.phase==="go"',25000)
        await hit(A); await B.wait_for_timeout(200); await hit(B)
        if not await _u(g,'__j.R&&__j.R.phase==="play"',15000):
            print('fase',await g.evaluate('__j.R&&__j.R.phase'),'BZ',await g.evaluate('__j.BZ.st'),'errs',errs[:4]); await g.screenshot(path='old2f.png'); await b.close(); return
        ans=await g.evaluate('__j.R.q.a[0][0]'); await until(A,'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',10000); await A.click('#aski'); await A.keyboard.type(ans,delay=20); await A.keyboard.press('Enter')
        await until(g,'__j.R.rev[0]',10000); await g.wait_for_timeout(1500)
        await g.click('#ctl [data-a="x"]'); await g.wait_for_timeout(2500)
        print('destapada y X:',await g.evaluate('[__j.R.rev.filter(Boolean).length,__j.R.x]'))
        await g.screenshot(path='old2.png')
        if errs: print('NO PASÓ',errs[:3])
        print('errores',errs[:3],'| caja roja:',await g.evaluate('!!document.querySelector("#errbox")')); await b.close()
asyncio.run(main())
