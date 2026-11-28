import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,math
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def flick(pg,deg,steps,wait):
    b=await pg.locator('#wphc').bounding_box(); cx=b['x']+b['width']/2; cy=b['y']+b['height']/2; r=b['width']*.35
    await pg.mouse.move(cx+r,cy); await pg.mouse.down()
    for k in range(1,steps+1):
        a=math.radians(deg*k/steps); await pg.mouse.move(cx+r*math.cos(a),cy+r*math.sin(a)); await pg.wait_for_timeout(wait)
    await pg.mouse.up()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        P={}
        for n,t in [('Ana',0),('Beto',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(1500)
        if await g.evaluate("!document.querySelector('#sndg').hidden"): await g.evaluate("document.querySelector('#sndgb').click()")
        await g.click('#lobok'); await until(g,'__j.R&&__j.R.spinner',8000); sp=await g.evaluate('__j.R.spinName')
        S=P[sp]; await until(S,'!document.querySelector("#wph").hidden',6000); await S.wait_for_timeout(600)
        await S.evaluate('''(()=>{const el=document.querySelector('#wphw'),c=document.querySelector('#wphc').getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2,r=c.width*.35;
          const ev=(type,a)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:cx+r*Math.cos(a),clientY:cy+r*Math.sin(a),pointerId:1}));const wait=ms=>{const t=performance.now();while(performance.now()-t<ms){}};
          ev('pointerdown',0);for(let k=1;k<=12;k++){wait(6);ev('pointermove',k*.62)}wait(2);ev('pointerup',7.44)})()''')
        await g.wait_for_timeout(250); print('nivel en la pantalla:',await g.evaluate('[__j.WH.lv,Math.round(__j.WH.raw||0),Math.round(__j.WH.om)]'),await g.text_content('#wfx'))
        for k,ms in enumerate([150,500,500,700]):
            await g.wait_for_timeout(ms); await g.screenshot(path=f'b_tv{k}.png'); await S.screenshot(path=f'b_ph{k}.png')
        await until(g,'__j.WH.res',20000); print('cayó en:',await g.text_content('#wres'))
        print('errores',errs); await b.close()
asyncio.run(main())
