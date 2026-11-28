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
LAG="""(()=>{const D=%d;const WS=window.WebSocket;function W(u,p){const ws=p?new WS(u,p):new WS(u);const send=ws.send.bind(ws);ws.send=d=>setTimeout(()=>{try{send(d)}catch(e){}},D/2);
 let h=null;Object.defineProperty(ws,'onmessage',{set(f){h=f;ws.addEventListener('message',e=>setTimeout(()=>h&&h(e),D/2))},get(){return h}});return ws}
 W.prototype=WS.prototype;W.CONNECTING=0;W.OPEN=1;W.CLOSING=2;W.CLOSED=3;window.WebSocket=W;try{delete window.RTCPeerConnection}catch(e){}window.RTCPeerConnection=undefined})()"""
# cada celular toca X ms después de SU propio ¡YA! (como alguien con esos reflejos)
BOT="""window.__react=%d;if(!window.__bot){window.__bot=1;let seen=0;setInterval(()=>{const P=__bt.P;if(P.phase==='go'&&seen!==P.r){seen=P.r;const at=P.yaAt+window.__react;const go=()=>{const dm=document.querySelector('#dome'),d=dm.getBoundingClientRect();dm.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:d.left+d.width/2,clientY:d.top+d.height/2,pointerType:'touch'}))};setTimeout(go,Math.max(0,at-performance.now()))}},5)}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':800}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('#rule [data-r="soft"]'); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t,lag in [('Lento',0,450),('Rapido',1,0)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            if lag: await c.add_init_script(LAG%lag)
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',20000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(5000)
        print('ping:',await g.evaluate('JSON.stringify([...__j.NH.P.values()].map(p=>[p.name,p.ping,p.dc&&p.dc.readyState]))'))
        await g.click('#lobok'); 
        tests=[(200,260),(300,240),(230,250),(260,230),(210,215)]
        for k,(ra,rb) in enumerate(tests):
            await P['Lento'].evaluate(BOT%ra); await P['Rapido'].evaluate(BOT%rb)
            if k>0:
                await until(g,'__j.R&&__j.R.phase==="play"',15000); await g.wait_for_timeout(300); await g.click('#ctl [data-a=buzz]')
            await until(g,'__j.BZ.st==="card"',20000); first=await g.evaluate('performance.now()')
            res=await g.evaluate('JSON.stringify({win:__j.F.turn,list:__j.NH.res.list.map(x=>[x.name,x.rt]),decide:Math.round(__j.NH.resAt-__j.NH.armAt-__j.NH.d)})')
            r=json.loads(res); exp=0 if ra<rb else 1
            print(f'Lento reacciona {ra} ms (red 450 ms) vs Rápido {rb} ms → ganó', 'Lento' if r['win']==0 else 'Rápido', '✓' if r['win']==exp else '✗', '| tiempos', r['list'], '| decidió', r['decide'],'ms después del ¡YA! de la tele')
            await until(g,'__j.R&&__j.R.phase==="play"',15000)
        # regla suave: tocar muy pronto no sirve
        await P['Lento'].evaluate(BOT%60); await P['Rapido'].evaluate(BOT%250)
        await g.click('#ctl [data-a=buzz]'); await until(g,'__j.BZ.st==="card"',20000)
        r=json.loads(await g.evaluate('JSON.stringify({win:__j.F.turn,list:__j.NH.res.list.map(x=>[x.name,x.rt])})')); print('Lento "adivina" a 60 ms (regla suave) → ganó','Lento' if r['win']==0 else 'Rápido',r['list'])
        print('errores',errs); await b.close()
if __name__=="__main__": asyncio.run(main())
