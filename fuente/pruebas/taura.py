import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Auras nuevas (rediseño paso 4): las 18 aprobadas se arman como imágenes animadas en dos capas (atrás y enfrente del
# animalito; desde dic 2026 sin el emoji en su circulito), con versión quieta para el modo ligero. Las demás auras siguen igual.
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
ACH=['novato','rayo','rompe','remontada','imparable','gigantes','muralla','bicampeon','mente','tigres','travieso','gemelos']
CHECK="""(async()=>{const ids=Object.keys(window.AUV||{}),out={n:ids.length,bad:[]};const box=document.createElement('div');document.body.appendChild(box);
  for(const id of ids){const cl=id==='mit'?'aura aura-mit auv':id==='sec'?'aura aura-sec auv':id==='creador'?'aura aus-creador auv':id==='creadorb'?'aura aus-creadorb auv':id.slice(0,2)==='s:'?'aura aus-'+id.slice(2)+' auv':'aura aul-'+id+' auv';const e=document.createElement('i');e.className=cl;e.style.cssText='display:block;width:60px;height:60px';box.appendChild(e);
    const b=getComputedStyle(e,'::before').backgroundImage,a=getComputedStyle(e,'::after').backgroundImage,cs=getComputedStyle(e);
    const us=['--auB','--auF','--auBs','--auFs'].map(k=>cs.getPropertyValue(k).trim().replace(/^url\\(["']?|["']?\\)$/g,''));
    const tx=await Promise.all(us.map(u=>fetch(u).then(r=>r.text()).catch(()=>'')));
    const nb=(a.match(/url\\(/g)||[]).length;
    if(!/^url\\(/.test(b)||nb!==1||cs.boxShadow!=='none'||!tx.every(t=>t.includes('<svg'))||(id==='creador'?getComputedStyle(e,'::before').animationName==='none':!/<animate/.test(tx[0]+tx[1]))||/<animate/.test(tx[2]+tx[3]))out.bad.push(id+' '+nb+' '+cs.boxShadow)}
  box.remove();return JSON.stringify(out)})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        r=json.loads(await g.evaluate(CHECK)); ok(r['n']==26 and not r['bad'],f'en la tele se arman las 26 auras (18 + «Atemporal» + «Lava» + «Nevada mágica» + «Implante de neón» + «Campo magnético» + «Luces de posada» + «Vacío carmesí» + «Proyector») (atrás, enfrente, quietas para modo ligero): {r}')
        P={}
        for n,t,a in [('Ana',0,'lg_mente'),('Beto',1,5),('Caro',0,'lg_rayo'),('Dani',1,'lg_imparable')]:
            prof={'wel':1,'coin':10,'c':{'games':3},'ach':{k:1 for k in ACH},'eq':{'a':a}}
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}"%json.dumps(prof))
            pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
            await until(g,f'[...__j.NH.P.values()].filter(p=>p.team>=0).length==={len(P)}',8000)
        A=P['Ana']
        r=json.loads(await A.evaluate(CHECK)); ok(r['n']==26 and not r['bad'],f'en el celular también: {r}')
        await g.wait_for_timeout(1500)
        cls=await g.evaluate("[...document.querySelectorAll('.j-pav')].map(e=>e.className)")
        print('   sala de la tele:',cls)
        ok(any('aul-mente auv' in c for c in cls) and any('aura-mit auv' in c for c in cls) and any('aul-imparable auv' in c for c in cls),'en la sala salen las auras nuevas (Mente de cien, rareza mítica, Imparable)')
        ok(any('aul-rayo' in c and 'auv' not in c for c in cls),'«Rayo» (legendario de antes) sigue con su aura de siempre')
        pv=await g.evaluate("(()=>{const e=document.querySelector('.j-pav.auv');return{b:getComputedStyle(e,'::before').backgroundImage,a:getComputedStyle(e,'::after').backgroundImage}})()")
        ok((pv['a'].count('url(')==1),'en la sala (chiquito) va sin el emoji')
        old=await g.evaluate("getComputedStyle(document.querySelector('.j-pav.aul-rayo')).boxShadow")
        ok(old!='none','el aura de antes conserva su anillo: '+old[:40])
        await g.evaluate("document.querySelector('.j-pav.auv').scrollIntoView({block:'center'})"); await g.wait_for_timeout(400); await g.screenshot(path=os.path.join(HERE,'aura_sala.png'))
        # modo ligero: la versión quieta
        s0=await g.evaluate("window.__s0=getComputedStyle(document.querySelector('.j-pav.aul-mente'),'::before').backgroundImage")
        await g.evaluate("document.documentElement.classList.add('lite')")
        await _u(g,"getComputedStyle(document.querySelector('.j-pav.aul-mente'),'::before').backgroundImage!==window.__s0",3000)   # con la máquina ocupada tarda un poco
        s1=await g.evaluate("getComputedStyle(document.querySelector('.j-pav.aul-mente'),'::before').backgroundImage")
        ok(s0!=s1 and 'blob:' in s1,'en modo ligero cambia a la imagen quieta')
        await g.screenshot(path=os.path.join(HERE,'aura_sala_lite.png')); await g.evaluate("document.documentElement.classList.remove('lite')")
        # celular: perfil grande (desde dic 2026 ninguna lleva el emoji en su circulito: el dueño pidió quitar ese «mini icono»), puntitos del vestidor con el centro oscuro, chat chiquito
        await A.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true);document.querySelector('#unl').hidden=true")
        await A.evaluate("__bt&&0"); await A.evaluate("document.querySelector('#prof').hidden=false;__pf.pfCheck&&0")
        await A.evaluate("document.querySelector('#v-home [data-prof]')&&document.querySelector('#v-home [data-prof]').click()"); await A.wait_for_timeout(500)
        pa=await A.evaluate("(()=>{const e=document.querySelector('#profav');return{c:e.className,a:getComputedStyle(e,'::after').backgroundImage}})()")
        ok('auv' in pa['c'] and pa['a'].count('url(')==1,'en tu perfil (grande) va la capa de enfrente, sin el emoji en su circulito: '+pa['c'])
        r=await A.evaluate("(()=>{const o=[];for(const c of ['aura aul-rayo','aura aus-selva','aura aus-corazon','aura aus-oceano','aura aus-tormenta']){const e=document.createElement('i');e.className=c;document.body.appendChild(e);o.push(getComputedStyle(e,'::after').content);e.remove()}return o})()")
        ok(all(x in ('none','normal','""') for x in r),'las auras de siempre (legendarias y de la tienda) tampoco llevan el emoji en la esquina: %s'%r)
        await A.screenshot(path=os.path.join(HERE,'aura_perfil.png'))
        # el aura (160 % del animalito) no tapa el nombre en tu perfil ni en el vestidor, ni se sale de la tarjeta
        OVL='''(([a,b,box])=>{const r=document.querySelector(a).getBoundingClientRect(),n=document.querySelector(b).getBoundingClientRect(),k=document.querySelector(box).getBoundingClientRect(),e=r.width*.3,o={l:r.left-e,t:r.top-e,r:r.right+e,b:r.bottom+e};
          const hit=!(n.right<=o.l||n.left>=o.r||n.bottom<=o.t||n.top>=o.b);return {hit,out:o.l<k.left-1||o.r>k.right+1||o.t<k.top-1||o.b>k.bottom+1}})'''
        for au in ['lg_remontada','lg_mente','5','lg_imparable']:
            await A.evaluate("document.querySelector('[data-ptab=v]').click()"); await A.wait_for_timeout(200)
            await A.evaluate(f"document.querySelector('#profeq [data-g=a][data-v=\"{au}\"]').click()"); await A.wait_for_timeout(300)
            cls=await A.evaluate("document.querySelector('#vsav').className")
            r2=await A.evaluate(OVL+"(['#vsav','#vsnm','.vstage'])")
            await A.evaluate("document.querySelector('[data-ptab=p]').click()"); await A.wait_for_timeout(250)
            r1=await A.evaluate(OVL+"(['#profav','#proft','.pme'])")
            ok('auv' in cls and not r1['hit'] and not r2['hit'] and not r1['out'] and not r2['out'],f'{au}: el aura no tapa el nombre ni se sale ({cls}; perfil {r1}, vestidor {r2})')
        await A.evaluate("document.querySelector('[data-ptab=p]').click()")
        await A.click('[data-ptab=v]'); await A.wait_for_timeout(300)
        dot=await A.evaluate("getComputedStyle(document.querySelector('#profeq .prof-dot.auv'),'::after').backgroundImage")
        ok('radial-gradient' in dot,'en los puntitos del vestidor el centro queda oscuro')
        ch=await A.evaluate("(()=>{const d=document.createElement('div');d.className='chat-m';d.innerHTML='<div class=\"bub\"><i class=\"aura aul-rompe auv\"></i></div>';document.body.appendChild(d);const v=getComputedStyle(d.querySelector('i'),'::after').backgroundImage;d.remove();return v})()")
        ok(ch.count('url(')==1,'en el chat (chiquito) va sin el emoji')
        await A.evaluate("document.querySelector('#vslots [data-vcat=a]').click()"); await A.wait_for_timeout(200); await A.evaluate("document.querySelector('#profeq [data-cat=a]').scrollIntoView()"); await A.wait_for_timeout(300); await A.screenshot(path=os.path.join(HERE,'aura_vestidor.png'))
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
