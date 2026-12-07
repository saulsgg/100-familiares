import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Títulos con efecto propio (dic 2026): cada logro legendario, mítico o secreto trae el suyo (titCls/titH/TXL en logros.js,
# estilos .tx-<id> en cmd.css). Revisa: los 25 con su clase y su animación (y el texto igual que antes), los que bajaron de
# rareza, los de la tienda con lo de siempre, que se vean en el vestidor y junto al nombre en la sala de la tele, y que en
# modo ligero, tele vieja y «menos movimiento» no se anime nada en los títulos.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
IDS=['rayo','guante','relperf','piedad','trueno','sabio','asalto','barrida','helios','imparable','gigantes',
     'rompe','invicto','perfecto','gente','remontada','luz','travieso','muralla','bicampeon','gemelos','tigres','filo','destino','mente']
ACH={k:1 for k in IDS+['novato']}
PROF={'wel':1,'coin':500,'nm':'Ana','c':{'games':4,'wins':2,'bz':3},'ach':ACH,'eq':{'t':'gigantes'}}
# cuántas animaciones corren dentro de un título (también las de ::before/::after, que traen el elemento en target)
NANI='(s=>document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&t.closest&&t.closest(s)&&a.playState==="running"}).length)'
VIS='(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>8&&r.height>6&&getComputedStyle(e).visibility!=="hidden"})'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('news-seen',JSON.stringify('botones-v99'));localStorage.setItem('bt-rar',JSON.stringify({invicto:4,tigres:5,sabio:3}))}"%json.dumps(PROF))
        A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(2500)
        for i in range(10):
            if await A.evaluate('document.querySelector("#unl").hidden'): break
            await A.click('#unl'); await A.wait_for_timeout(600)
        # ---- los 25, cada uno con su efecto (armados en una caja aparte, en grande y en chiquito)
        r=await A.evaluate('''(ids=>{const box=document.createElement('div');box.style.cssText='position:fixed;left:0;top:0;font:800 30px Rubik;z-index:99;background:#1a0b24';document.body.appendChild(box);
          const out=[];ids.forEach(id=>{const n='«'+lgTitle(id)+'»';[0,1].forEach(sm=>{const e=document.createElement('div');e.innerHTML=`<span class="${titCls(id).trim()}">${titH(id,n,sm)}</span>`;box.appendChild(e);
            const s=e.firstChild,w=s.querySelector('t-w');out.push({id,sm,cls:s.className,tw:!!w,txt:s.textContent===n,wd:w?w.getBoundingClientRect().width:0,an:document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&s.contains(t)}).length})})});
          box.remove();return out})(%s)'''%json.dumps(IDS))
        cl={}
        for x in r:
            if x['sm']==0: cl[x['id']]=x['cls']
        ok(all('tit-x' in x['cls'] and 'tx-'+x['id'] in x['cls'] for x in r if x['id'] not in ('sabio',)),'los 24 logros que siguen en legendario o más traen su clase propia (tit-x tx-<id>)')
        ok(len(set(cl[k].split('tx-')[-1] for k in cl if k!='sabio'))==24,'y cada uno es distinto')
        ok(all(x['txt'] for x in r),'el texto del título es igual que antes (las «» y la palabra, sin nada de más)')
        ok(all(x['tw'] and x['wd']>20 for x in r if x['id']!='sabio'),'todos se arman con su palabra (<t-w>) y se ven, en grande y en chiquito')
        sin=[x['id']+('·s' if x['sm'] else '') for x in r if x['id']!='sabio' and x['an']==0]
        ok(not sin,'todos traen su animación, en grande y en chiquito'+(': faltan '+', '.join(sin) if sin else ''))
        # ---- los que bajaron de rareza
        ok('tx5' in cl['tigres'] and 'tx-tigres' in cl['tigres'],'un secreto que bajó a mítico sigue con su efecto, con la rareza de hoy: '+cl['tigres'])
        ok('tx4' in cl['invicto'],'un mítico que bajó a legendario se queda con lo de legendario: '+cl['invicto'])
        hid=await A.evaluate('''(()=>{const b=document.createElement('div');document.body.appendChild(b);const o={};
          for(const id of ['invicto','tigres']){const s=document.createElement('span');s.className=titCls(id).trim();s.innerHTML=titH(id,'«'+lgTitle(id)+'»',0);b.appendChild(s);
            o[id]=[...s.querySelectorAll('t-d')].map(d=>d.className+':'+getComputedStyle(d).display)}
          b.remove();return o})()''')
        ok('st:none' in hid['invicto'],'y se le quitan las estrellas de mítico: '+str(hid['invicto']))
        ok('z3:none' in hid['tigres'] and 'z1:none' not in hid['tigres'],'el secreto que bajó a mítico pierde un zarpazo de adorno: '+str(hid['tigres']))
        x=[y for y in r if y['id']=='sabio'][0]
        ok(x['cls']=='' and not x['tw'],'un legendario que bajó a épico ya no trae efecto (título normal)')
        # ---- los de la tienda siguen igual
        sh=await A.evaluate('[titCls("ti_oraculo"),titCls("ti_dueno"),titCls("ti_papu"),titCls("tp_campeon"),titH("ti_oraculo","«El Oráculo»",1)]')
        ok(sh[0].strip()=='tit-leg' and sh[1].strip()=='tit-mit','los títulos de la tienda sin clase propia siguen con el efecto de su rareza: '+str(sh[:2]))
        ok('tit-papu' in sh[2] and 'tit-x' not in sh[3],'los de set y de temporada siguen con su clase de siempre: '+str(sh[2:4]))
        ok(sh[4]=='«El Oráculo»','y su texto va sin armar')
        # ---- en el vestidor
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(400)
        ok(await A.evaluate('document.querySelector("#proftt").classList.contains("tx-gigantes")&&!!document.querySelector("#proftt t-w")&&document.querySelector("#proftt").textContent==="«Mata gigantes»"'),'en «Mi perfil» sale «Mata gigantes» con su efecto')
        await A.click('[data-ptab=v]'); await A.wait_for_timeout(400)
        ok(await A.evaluate('document.querySelector("#vstt").classList.contains("tx-gigantes")&&!!document.querySelector("#vstt t-w:not(.s)")') and await A.evaluate(VIS+'("#vstt t-w")'),'en el vestidor se ve «Mata gigantes» en grande con su efecto')
        await A.click('#vslots [data-vcat=t]'); await A.wait_for_timeout(300)
        await A.click('#profeq [data-g="t"][data-v="mente"]'); await A.wait_for_timeout(500)
        ok(await A.evaluate('document.querySelector("#vstt").classList.contains("tx-mente")&&document.querySelectorAll("#vstt t-l").length===11&&document.querySelector("#vstt").textContent==="Mente de cien"'),'al escoger «Mente de cien» cambia al suyo (letra por letra)')
        n1=await A.evaluate(NANI+'("#vstt")')
        ok(n1>0,'y se anima (%d animaciones)'%n1)
        # que no se reinicie con cada redibujo
        await A.evaluate('window.__tw=document.querySelector("#vstt t-w")'); await A.click('[data-ptab=p]'); await A.click('[data-ptab=v]'); await A.wait_for_timeout(300)
        ok(await A.evaluate('document.querySelector("#vstt t-w")===window.__tw'),'al volver al vestidor no se rehace (la animación no brinca)')
        await A.screenshot(path='tit_vest.png')
        # ---- modo ligero en el celular: todo quieto
        await A.evaluate('document.documentElement.classList.add("lite")'); await A.wait_for_timeout(200)
        n2=await A.evaluate(NANI+'(".tit-x")')
        ok(n2==0,'en modo ligero no se anima nada en los títulos (%d)'%n2)
        ok(await A.evaluate(VIS+'("#vstt t-w")'),'y se sigue viendo')
        await A.evaluate('document.documentElement.classList.remove("lite")')
        # ---- «menos movimiento»
        c2=await b.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
        await c2.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}"%json.dumps(PROF))
        R=await c2.new_page(); R.on('pageerror',lambda e:errs.append('cel2 '+str(e)))
        await R.goto('http://127.0.0.1:8790/index.html'); await R.wait_for_timeout(2000)
        n3=await R.evaluate('(()=>{const e=document.createElement("div");e.innerHTML=`<span class="${titCls("destino").trim()}">${titH("destino","«Ruleta del destino»",0)}</span>`;document.body.appendChild(e);return '+NANI+'(".tit-x")})()')
        ok(n3==0,'con «menos movimiento» tampoco se anima (%d)'%n3)
        await c2.close()
        # ---- la sala de la tele: junto al nombre
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.add_init_script("localStorage.setItem('lite','off')")   # que la máquina ocupada no prenda sola el modo ligero (eso se revisa abajo)
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        P={}
        for n,t,ti in [('Beto',0,'tigres'),('Caro',1,'rompe'),('Dani',1,'helios')]:
            pr=dict(PROF); pr.pop('nm',None); pr['eq']={'t':ti}
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await cc.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s))}"%json.dumps(pr))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===3',10000); await g.wait_for_timeout(1500)
        for n,ti,nm in [('Beto','tigres','Tres tristes tigres'),('Caro','rompe','Rompe ruletas'),('Dani','helios','Daitaku Helios')]:
            q='(()=>{const li=[...document.querySelectorAll("#lteams li")].find(l=>l.textContent.includes("%s"));return li&&li.querySelector(".j-ptit")})()'%n
            rr=await g.evaluate('(e=>e?[e.className,e.textContent,!!e.querySelector("t-w.s"),e.querySelector("t-w").getBoundingClientRect().width]:null)(%s)'%q)
            ok(rr and 'tx-'+ti in rr[0] and rr[1]=='«'+nm+'»' and rr[2] and rr[3]>20,'en la sala, %s trae «%s» con su efecto en chiquito: %s'%(n,nm,rr))
        n4=await g.evaluate(NANI+'("#lteams .tit-x")')
        ok(n4>0,'en la sala los títulos se animan (%d)'%n4+('' if n4 else ' · html: '+await g.evaluate('document.documentElement.className')))
        # que la sala no reinicie las animaciones con cada ping
        await g.evaluate('window.__tw=document.querySelector("#lteams .tit-x t-w")'); await g.wait_for_timeout(3000)
        ok(await g.evaluate('document.querySelector("#lteams .tit-x t-w")===window.__tw'),'la sala no rehace los títulos con cada ping')
        await g.screenshot(path='tit_sala.png')
        # en el celular, junto a tu nombre (la barra de arriba)
        ok(await P['Beto'].evaluate('!!document.querySelector("#me .tx-tigres t-w.s")'),'en el celular, junto a tu nombre sale tu título con su efecto en chiquito')
        await P['Beto'].screenshot(path='tit_cel.png')
        for cls in ['lite','tvlow']:
            await g.evaluate('document.documentElement.classList.add("%s")'%cls); await g.wait_for_timeout(200)
            n5=await g.evaluate(NANI+'(".tit-x")')
            ok(n5==0,'en la tele con «%s» los títulos se quedan quietos (%d)'%(cls,n5))
            await g.evaluate('document.documentElement.classList.remove("%s")'%cls)
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
