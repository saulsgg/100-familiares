"""v91 (lo pidió el dueño, «ya lo reporté varias veces»): el aura siempre proporcionada a su ícono y sin tapar nombres, en
celular, compu y tele. Revisa con capturas (FOTOS=1 las guarda): arriba a la izquierda durante la partida (#me), el
inicio, el perfil, el vestidor, la sala de la tele y las tarjetas de la presentación. Por cada aura mide cuánto se ve
(el recorte del aura) y que el círculo que se ve no pise el texto de al lado. En lo chico: el aura no pasa de 1.3 veces
el ícono y la capa de enfrente no le tapa el centro al ícono."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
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
FOTOS=os.environ.get('FOTOS');OUT=os.environ.get('FOTOS_DIR',HERE)
# cada aura visible (.auv): radio de lo que se ve (por su recorte) y si pisa algún texto cercano que no sea suyo
MED=r'''((sel)=>{const out=[];document.querySelectorAll(sel).forEach(el=>{const r=el.getBoundingClientRect();if(!r.width||r.width<8)return;
  const cs=getComputedStyle(el,'::before'),cp=cs.clipPath||cs.webkitClipPath||'none',m=/circle\(([\d.]+)%/.exec(cp),L=r.width*1.6,R=m?L*parseFloat(m[1])/100:L*.5*.92;
  const ca=getComputedStyle(el,'::after'),mk=(ca.webkitMaskImage||ca.maskImage||'none')!=='none';
  const cx=r.left+r.width/2,cy=r.top+r.height/2;let box=el.parentElement;for(let i=0;i<3&&box&&!(box.innerText||'').trim();i++)box=box.parentElement;
  const hits=[];if(box)[...box.querySelectorAll('*')].concat([box]).forEach(t=>{if(el.contains(t)||t.contains(el))return;const own=[...t.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)return;
    const q=t.getBoundingClientRect();if(!q.width||getComputedStyle(t).visibility==='hidden'||getComputedStyle(t).opacity==='0')return;const nx=Math.max(q.left,Math.min(cx,q.right)),ny=Math.max(q.top,Math.min(cy,q.bottom));
    if(Math.hypot(nx-cx,ny-cy)<R-2)hits.push((t.id||t.className||t.tagName)+':'+t.textContent.trim().slice(0,14))});
  out.push({c:el.className.replace(/\s+/g,' ').slice(0,60),w:Math.round(r.width),k:+(2*R/r.width).toFixed(2),mk,hits})});return out})'''
# los avisos que salen encima (ventanitas de logros y «modo ligero» de una máquina lenta) no dejan ver las capturas
HIDE='.unl,.lite-note{display:none!important}'
PROFS=[('Paco','cr',0,(390,844)),('Ana','lg_remontada',1,(360,740)),('Memo','lg_tigres',0,(1366,657)),('Lu','lg_luz',1,(412,915))]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        T={}
        for nm,vw,vh in [('tele',1920,1080),('compu',1366,657)]:
            c=await b.new_context(viewport={'width':vw,'height':vh});g=await c.new_page();g.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)))
            await c.add_init_script("localStorage.setItem('j-e2','1');localStorage.setItem('lite','off')");T[nm]=g
        g=T['tele'];await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink');await g.add_style_tag(content=HIDE)
        await g.click('.j-tabs [data-tab="aj"]');await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,a,t,(vw,vh) in PROFS:
            prof={'wel':1,'coin':10,'cre':1,'nm':n,'c':{'games':3},'ach':{'remontada':1,'tigres':1,'luz':1},'eq':{'a':a,'t':'tp_creador' if a=='cr' else 'lg_'+a[3:]},'ms':{a:200},'msp':{a:3}}
            c=await b.new_context(viewport={'width':vw,'height':vh},has_touch=vw<800)
            await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('news-seen',JSON.stringify('botones-v99'));localStorage.setItem('lite','off')}"%json.dumps(prof))
            pg=await c.new_page();pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://127.0.0.1:8790/index.html');await pg.add_style_tag(content=HIDE);await pg.wait_for_timeout(1200)
            await pg.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
            # inicio, perfil y vestidor (antes de entrar a la sala)
            for where,js in [('inicio',''),('perfil',"__bt.profOpen()"),('vestidor',"document.querySelector('[data-ptab=v]').click()")]:
                if js: await pg.evaluate(js);await pg.wait_for_timeout(500)
                L=await pg.evaluate(MED+"('#hiav.auv,#profav.auv,#vsav.auv')")
                L=[x for x in L if x['w']>0]
                ok(L and all(not x['hits'] for x in L),f'{n} ({vw}px) {where}: el aura no pisa ningún texto {[(x["c"][:24],x["k"],x["hits"]) for x in L]}')
                if FOTOS: await pg.screenshot(path=os.path.join(OUT,f'au2_{n}_{where}.png'))
            await pg.evaluate("document.querySelector('#prof').hidden=true;__bt.show&&0")
            await pg.goto('http://'+link);await pg.add_style_tag(content=HIDE);await pg.wait_for_timeout(600)
            if await pg.is_visible('#pname'): await pg.fill('#pname',n)
            await pg.click('#joinf .big');await until(pg,'!document.querySelector("#pick").hidden',15000);await pg.click(f'#pteams [data-t="{t}"]');P[n]=pg
        await until(g,f'[...__j.NH.P.values()].filter(p=>p.team>=0).length==={len(P)}',8000);await g.wait_for_timeout(1500)
        for nm in ['tele']:
            L=await T[nm].evaluate(MED+"('.j-pav.auv')")
            ok(len(L)>=4 and all(not x['hits'] and x['k']<=1.3 for x in L),f'{nm}: en la sala ningún aura pisa el nombre y todas son proporcionadas {[(x["c"][6:30],x["k"],x["hits"]) for x in L]}')
            if FOTOS: await T[nm].evaluate("document.querySelector('.j-pav.auv').scrollIntoView({block:'center'})");await T[nm].screenshot(path=os.path.join(OUT,f'au2_sala_{nm}.png'))
        await g.evaluate("document.querySelector('#lobok').click()")
        # la presentación (tarjetas grandes): el aura entera, sin pisar el nombre ni los datos
        await until(g,"document.querySelectorAll('#shw .sh-av').length>=4",9000);await g.wait_for_timeout(2600)
        L=await g.evaluate(MED+"('#shw .sh-av.auv')")
        ok(L and all(not x['hits'] for x in L),f'presentación: el aura no pisa el nombre {[(x["c"][6:30],x["k"],x["hits"]) for x in L]}')
        if FOTOS: await g.screenshot(path=os.path.join(OUT,'au2_presentacion.png'))
        await g.evaluate("__j.long&&__j.long.skip?__j.long.skip():document.querySelector('#lgskip')&&document.querySelector('#lgskip').click()")
        for n,pg in P.items():
            await until(pg,"!document.querySelector('#v-play').hidden&&!!document.querySelector('#me .me-av')",12000);await pg.wait_for_timeout(600)
            await pg.evaluate("document.querySelectorAll('.unl,.toast').forEach(x=>x.hidden=true)")
            L=await pg.evaluate(MED+"('#me .me-av.auv')")
            vw=pg.viewport_size['width']
            # v97 (lo pidió el dueño): arriba a la izquierda va el aura COMPLETA, igual de proporcionada que en «va a contestar»
            # (160 % del ícono, sin recorte); el dibujo llena su cuadro y nada de alrededor queda debajo (lo revisa también tcelv2)
            ok(len(L)==1 and not L[0]['hits'] and not L[0]['mk'] and L[0]['k']<=1.5,f'{n} ({vw}px) arriba a la izquierda en la partida: aura completa de {L[0]["k"] if L else "?"}× el ícono, sin tapar el nombre {L}')
            if FOTOS: await pg.screenshot(path=os.path.join(OUT,f'au2_{n}_partida.png'),clip={'x':0,'y':0,'width':min(vw,420),'height':90})
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
