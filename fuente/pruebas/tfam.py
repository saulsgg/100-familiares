import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import asyncio,sys,time
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000,what=''):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+(what or e))
OPEN='!document.querySelector("#ask").hidden&&!document.querySelector("#aski").disabled'
CHAT='!document.querySelector("#chat").hidden'
CLAIMER=sys.argv[1] if len(sys.argv)>1 else 'caro'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('host '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.evaluate('__j.CFG.wheel=0;__j.CFG.flash=0;__j.CFG.secs=30')
        await g.fill('#mename','Leo'); await g.tap('#mebox [data-t="1"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg; await pg.wait_for_timeout(300)
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===4',8000); await g.wait_for_timeout(1500)
        await g.tap('#lobok')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',30000)
        await hit(P['Ana']); await P['Ana'].wait_for_timeout(150); await hit(P['Caro'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===0',12000,'Ana gana el botón'); await g.wait_for_timeout(2500)
        for k in range(2): await g.tap('#ctl [data-a="x"]'); await g.wait_for_timeout(2600)
        await until(g,'!document.querySelector("#mehud").hidden',6000,'junta de robo en la pantalla de Leo')
        await until(P['Caro'],CHAT,6000,'junta de robo en Caro')
        await g.fill('#mehudi','yo digo que es tamal'); await g.press('#mehudi','Enter'); await P['Caro'].wait_for_timeout(800)
        print('Caro ve el mensaje de Leo:','tamal' in (await P['Caro'].text_content('#chatm')))
        print('TAPADOS en la junta de robo:',await g.evaluate('''(()=>{const out=[];document.querySelectorAll('#ctl button,.ctk,#mehud button,#mehud input').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight)return;const t=document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-1,r.top+r.height/2));if(t&&t!==e&&!e.contains(t))out.push((e.id||e.dataset.a||e.className).slice(0,30)+' ← '+(t.id||String(t.className)||t.tagName).slice(0,30))});return out})()'''))
        await g.screenshot(path='fam_hud.png')
        if CLAIMER=='caro': await P['Caro'].click('#chatclaim')
        else: await g.tap('#mehudc')
        await g.wait_for_timeout(800)
        await g.tap('#ctl [data-a="x"]'); await until(g,'__j.R.phase==="steal"',5000,'pasa a robo')
        ans=await g.evaluate('(()=>{const R=__j.R;for(let i=0;i<R.q.a.length;i++)if(!R.rev[i])return R.q.a[i][0]})()')
        if CLAIMER=='caro':
            await until(P['Caro'],OPEN,25000,'Caro puede escribir el robo'); print('DEBUG chat:',await P['Caro'].evaluate(CHAT),'| aski caja:',await P['Caro'].evaluate('JSON.stringify(document.querySelector("#aski").getBoundingClientRect())'),'| ask display:',await P['Caro'].evaluate('getComputedStyle(document.querySelector("#ask")).display'),'| fase:',await P['Caro'].evaluate('__bt.P.phase'),'| vista:',await P['Caro'].evaluate('[...document.querySelectorAll("[id^=v-]")].filter(v=>!v.hidden).map(v=>v.id).join()')); await P['Caro'].screenshot(path='fam_caro.png'); print('DEBUG2',await P['Caro'].evaluate('''(()=>{const i=document.querySelector("#aski"),cs=getComputedStyle(i),r=i.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);let v=[],e=i;while(e){const c=getComputedStyle(e);if(c.visibility!=="visible"||+c.opacity<0.05||c.display==="none")v.push((e.id||e.className||e.tagName)+":"+c.visibility+"/"+c.opacity+"/"+c.display);e=e.parentElement}return JSON.stringify({vis:cs.visibility,op:cs.opacity,top:t&&(t.id||t.className),chain:v,ro:i.readOnly,dis:i.disabled,type:i.tagName})})()''')); await P['Caro'].click('#aski'); await P['Caro'].keyboard.type(ans,delay=20); await P['Caro'].keyboard.press('Enter')
        else:
            await until(g,'!document.querySelector("#myans").hidden',25000,'Leo puede escribir el robo'); await g.fill('#myansi',ans); await g.press('#myansi','Enter')
        await until(g,'__j.R.phase==="done"',15000,'el robo se resuelve'); print('robo resuelto ✓, marcador',await g.evaluate('JSON.stringify(__j.G.sc)'),'| ganó la ronda:',await g.evaluate('__j.R.aw&&__j.R.aw.t'))
        # ronda 2: junta (comodín) del equipo de Leo cuando les toca contestar
        await g.wait_for_timeout(3000); await g.tap('#ctl [data-a="next"]') if await g.evaluate('!!document.querySelector("#ctl [data-a=next]")') else None
        for q in P.values(): await until(q,'__bt.P.phase==="go"',40000,'ronda 2 botones')
        await hit(P['Caro']); await P['Caro'].wait_for_timeout(150); await hit(P['Ana'])
        await until(g,'__j.R&&__j.R.phase==="play"&&__j.R.ctl===1',12000,'equipo de Leo controla'); await g.wait_for_timeout(2500)
        who=await g.evaluate('__ja().uids||[]'); print('le toca contestar a:',who)
        print('TAPADOS:',await g.evaluate('''(()=>{const out=[];document.querySelectorAll('button,.ctk,#board .tile,[data-a]').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight)return;const t=document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-1,r.top+r.height/2));if(t&&t!==e&&!e.contains(t))out.push((e.id||e.className).slice(0,30)+' ← '+(t.id||t.className||t.tagName).slice(0,30))});return out.slice(0,15)})()'''))
        await g.evaluate('__j.useCmd?0:0')
        print('comodines en pantalla:',await g.evaluate('[...document.querySelectorAll(".l2-cmds .ctk")].map(c=>c.dataset.t+c.dataset.k+(c.classList.contains("can")?"✓":"·")).join(" ")'),'| toast:',await g.evaluate('(document.querySelector("#toast")||{}).textContent'))
        await g.evaluate("""(()=>{const c=document.querySelector('.l2-cmds .ctk[data-t="1"][data-k="c"]');const r=c.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);window.__top=t&&(t.id||t.className);c.click()})()"""); print('encima del botón:',await g.evaluate('window.__top')); await g.wait_for_timeout(800); print('toast tras tocar:',await g.evaluate('(document.querySelector("#toast")||{}).textContent'))
        jopen=await g.evaluate('!document.querySelector("#jchat").hidden'); print('junta abierta en la pantalla:',jopen,'| Caro:',await P['Caro'].evaluate(CHAT))
        if jopen:
            await g.fill('#jchi','pongan perro'); await g.press('#jchi','Enter'); await P['Caro'].wait_for_timeout(600); print('Caro ve:','perro' in (await P['Caro'].text_content('#chatm')))
            await g.tap('#jchok'); await g.wait_for_timeout(1500)
        ok=await _u(g,'!document.querySelector("#myans").hidden',8000) or await _u(P['Caro'],OPEN,1000)
        print('después de la junta alguien puede contestar:',ok,'| a quién:',await g.evaluate('JSON.stringify(__ja())'))
        if not ok: print('NO PASÓ: después de la junta nadie puede contestar'); await g.screenshot(path='fam_stuck.png')
        print('errores',errs); await b.close()
asyncio.run(main())
