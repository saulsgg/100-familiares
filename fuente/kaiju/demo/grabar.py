"""Graba la demo de los momentos del kaiju en cámara lenta (ver LEEME.txt, paso 7). Necesita fuente/pruebas/servidores.sh."""
import os,sys,asyncio,json,time
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','pruebas'))
from pinprueba import PIN,CRE
from playwright.async_api import async_playwright
from tapp import until as _u,hit
OUT=os.environ.get('DEMO','/tmp/kaiju_demo')+'/v2'   # fuera del repo
os.makedirs(OUT,exist_ok=True)
K=float(os.environ.get('K','0.2'))   # cámara lenta durante los efectos
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: print('NO LLEGÓ',e)
PROF={'Ana':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{}},
      'Caro':{'wel':1,'coin':0,'c':{},'ach':{},'own':{},'eq':{}},
      'Beto':{'wel':1,'coin':0,'c':{},'ach':{},'own':{'av:lava':1,'au:au_kaiju':1,'ce:ce_kaiju':1,'bu:bu_kaiju':1,'wr:kaiju':1},'tp':{'2026-11':1},'eq':{'a':'au_kaiju','ce':'ce_kaiju','bu':'bu_kaiju','w':'kaiju'}}}
AVS={'Ana':'ajolote','Caro':'jaguar','Beto':'lava'}
HOOK="""(()=>{const O=window.AudioContext;if(O){const W=function(a){const c=a?new O(a):new O();window.__ac=c;return c};W.prototype=O.prototype;window.AudioContext=W;window.webkitAudioContext=W}
 const pn=performance.now.bind(performance),dn=Date.now,st=window.setTimeout.bind(window),si=window.setInterval.bind(window),raf=window.requestAnimationFrame.bind(window);
 const T={K:1,r0:pn(),v0:pn(),dr0:dn(),dv0:dn()};window.__realNow=dn;
 const vnow=()=>T.v0+(pn()-T.r0)*T.K;performance.now=vnow;Date.now=()=>T.dv0+(dn()-T.dr0)*T.K;
 window.setTimeout=function(f,ms){const a=[].slice.call(arguments,2);return st(function(){if(typeof f==='function')f.apply(this,a)},Math.max(0,+ms||0)/T.K)};
 window.setInterval=function(f,ms){const a=[].slice.call(arguments,2);return si(function(){if(typeof f==='function')f.apply(this,a)},Math.max(1,+ms||0)/T.K)};
 window.requestAnimationFrame=cb=>raf(()=>cb(vnow()));
 window.__setK=k=>{const v=vnow(),d=T.dv0+(dn()-T.dr0)*T.K;T.v0=v;T.r0=pn();T.dv0=d;T.dr0=dn();T.K=k;return[dn(),d]};})()"""
LOG="""(()=>{window.__ksl=[];const K=__j.kai.snd;Object.keys(K).forEach(n=>{const f=K[n];K[n]=function(t,a){try{__ksl.push([n,Date.now()+(t-__ac.currentTime)*1000,a==null?null:a])}catch(e){}return f.apply(this,arguments)}})})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        ctx=await b.new_context(viewport={'width':1920,'height':1080},record_video_dir=OUT,record_video_size={'width':1920,'height':1080})
        g=await ctx.new_page(); T0=time.time(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        cdp=await ctx.new_cdp_session(g); await cdp.send('Animation.enable')
        await g.add_init_script("localStorage.setItem('j-robo',JSON.stringify([0,0,0,0,0,0,0,0,0,0]));localStorage.setItem('lite','off')")
        await g.add_init_script(HOOK)
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate('__j.CFG.flash=0'); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="secs"] [data-v="30"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
        await g.evaluate("__j.kai.pre('lava')"); await g.evaluate(LOG)
        cal=await g.evaluate("""()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:9999;background:#ff00ff';document.body.appendChild(d);const t=__realNow();setTimeout(()=>d.remove(),400);return t}""")
        await g.wait_for_timeout(600)
        MK=[]   # cambios de velocidad: [tiempo real, tiempo del juego, K]
        async def slow(k):
            await cdp.send('Animation.setPlaybackRate',{'playbackRate':k})
            r=await g.evaluate(f'__setK({k})'); MK.append([r[0],r[1],k])
        async def cap(t):
            return await g.evaluate("""t=>{let d=document.getElementById('kcap');if(!d){d=document.createElement('div');d.id='kcap';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:999;background:rgba(0,0,0,.75);color:#fff;font:700 34px Rubik,sans-serif;padding:10px 26px;border-radius:14px;pointer-events:none;white-space:nowrap';document.body.appendChild(d)}d.textContent=t;d.style.display=t?'block':'none';return [__realNow(),Date.now()]}""",t)
        P={}
        for n,t in [('Ana',0),('Caro',0),('Beto',None)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(PROF[n]))});localStorage.setItem('bt-myav',{json.dumps(json.dumps(AVS[n]))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            if t is not None: await pg.click(f'#pteams [data-t="{t}"]')
            P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===2',8000); await g.wait_for_timeout(2500)
        M={}
        W=lambda ms: g.wait_for_timeout(int(ms/K))
        # ---- 1. la entrada (en cámara lenta)
        M['a0']=await cap('Entrada de Lava (1.er lugar)'); await g.wait_for_timeout(1300)
        await slow(K)
        await P['Beto'].click('#pteams [data-t="1"]')
        await until(g,'!!document.querySelector(".ent-full")',8000/K)
        await until(g,'!document.querySelector(".ent-l")',14000/K); await W(900)
        await slow(1)
        await cap('Modo ligero (teles viejas): entrada'); await g.wait_for_timeout(900)
        await g.evaluate('(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("Beto"));ENT.fx("ce_kaiju",li,{lite:true,p:{n:"Beto"}})})()')
        await g.wait_for_timeout(2700)
        M['a1']=await cap('')
        # ---- 2. a jugar (esto no sale en el video)
        await g.click('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',25000)
        await hit(P['Ana']); await P['Beto'].wait_for_timeout(200); await hit(P['Beto'])
        await until(g,'__j.R&&__j.R.phase==="play"',15000); await g.wait_for_timeout(1500)
        await until(P['Ana'],'!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled',20000)
        await P['Ana'].click('#aski'); ans=await g.evaluate('__j.R.q.a[0][0]'); await P['Ana'].keyboard.type(ans,delay=30); await P['Ana'].keyboard.press('Enter'); await g.wait_for_timeout(3500)
        # ---- 3. robo grande y ganar sin robos (en cámara lenta)
        await g.evaluate("window.__ckp=setInterval(()=>{try{ckPause()}catch(e){}},100)")
        M['b0']=await cap('Robo grande'); await g.wait_for_timeout(1200)
        await slow(K)
        await g.evaluate("void(window.__st=__j.kai.steal({t:1}))"); await W(5000)
        await slow(1)
        await cap('Ganar sin que les roben'); await g.wait_for_timeout(1200)
        await slow(K)
        await g.evaluate("void(window.__st=__j.kai.win({t:1}))"); await W(3800)
        await slow(1)
        await cap('Modo ligero (teles viejas): robo grande'); await g.wait_for_timeout(900)
        await g.evaluate("void(window.__st=__j.kai.steal({t:1,lite:true}))"); await g.wait_for_timeout(2300)
        await cap('Modo ligero: ganar sin que les roben'); await g.wait_for_timeout(800)
        await g.evaluate("void(window.__st=__j.kai.win({t:1,lite:true}))"); await g.wait_for_timeout(1800)
        M['b1']=await cap('')
        ksl=await g.evaluate('__ksl')
        json.dump({'T0':T0,'cal':cal,'M':M,'MK':MK,'K':K,'snd':ksl},open(OUT+'/tl.json','w'))
        print('sonidos',len(ksl),'errores',errs)
        await ctx.close(); await b.close()
asyncio.run(main())
