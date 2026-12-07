import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Animalitos rediseñados (paso 5, estilo 1): los 27 (con el kaiju Lava de temporada y el burrito del pase) se dibujan recortados al círculo, cada copia con sus propios id,
# con piel, accesorio y fondo de la tienda; los que se mueven (kaiju, Chispita) se quedan quietos en el modo ligero.
import asyncio
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
CHK="""(L=>{const out={n:L.length,bad:[]};const box=document.createElement('div');box.style.cssText='position:fixed;left:0;top:0;width:900px;display:flex;flex-wrap:wrap;z-index:99999;background:#1a0b24';document.body.appendChild(box);
  L.forEach(a=>{['','~sk_oro~ac_corona~fo_meta'].forEach(x=>{const d=document.createElement('div');d.style.cssText='width:60px;height:60px';d.innerHTML=avSVG(a.id+x);box.appendChild(d);
    const s=d.querySelector('svg'),cp=s&&s.querySelector('clipPath[id^="fg-avc-"]');if(!s||!cp||!s.querySelector('[clip-path="url(#'+cp.id+')"]'))out.bad.push(a.id+x+' sin recorte');
    if(x&&!s.innerHTML.includes('fg-meta-'))out.bad.push(a.id+' sin fondo');if(!a.bg)out.bad.push(a.id+' sin color')})});
  const ids=[...box.querySelectorAll('[id]')].map(e=>e.id),dup=ids.filter((v,i)=>ids.indexOf(v)!==i);if(dup.length)out.bad.push('id repetidos: '+dup.slice(0,3));
  out.anim=(box.innerHTML.match(/<animate/g)||[]).length;box.remove();return JSON.stringify(out)})(%s)"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'))")
        A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(2000)
        import json
        L=await A.evaluate("JSON.stringify(AVS3.map(a=>({id:a.id,bg:a.bg})))"); C=CHK%L
        r=json.loads(await A.evaluate(C)); ok(r["n"]==27 and not r['bad'],f"celular: los 27 animalitos con su recorte, piel, accesorio y fondo, sin id repetidos: {r['bad'][:4]}")
        ok(r['anim']>0,'los que se mueven traen su animación')
        await A.evaluate("document.documentElement.classList.add('lite')")
        r2=json.loads(await A.evaluate(C)); ok(r2['anim']==0 and not r2['bad'],'en modo ligero se quedan quietos')
        await A.evaluate("document.documentElement.classList.remove('lite')")
        ok(await A.evaluate("!!AVM.potra&&/>1<\\/text>/.test(AVM.potra.art)"),'la Potranca sigue corriendo con el número 1 (pista del acertijo)')
        ok(await A.evaluate("AVS3.filter(a=>!a.secret&&!a.lg&&!a.shop).length===17&&AVSHOP.filter(a=>!a.tp&&!a.ps).length===5&&AVSHOP.some(a=>a.id==='lava'&&a.tp)&&AVSHOP.some(a=>a.id==='burrito'&&a.ps)"),'17 normales, 3 secretos o de logro, 5 de la tienda, el kaiju Lava de temporada y el burrito del pase')
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000)
        r=json.loads(await g.evaluate(C)); ok(r["n"]==27 and not r['bad'],f"tele: los 27 bien dibujados: {r['bad'][:4]}")
        ok(await g.evaluate("document.querySelectorAll('.j-tav svg clipPath, #lobby svg clipPath').length>0||document.querySelectorAll('svg clipPath[id^=fg-avc]').length>0"),'en la sala de la tele ya salen los dibujos nuevos')
        await g.evaluate("(()=>{const d=document.createElement('div');d.id='hz';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#1a0b24;display:flex;flex-wrap:wrap;gap:6px;padding:10px';d.innerHTML=%s.map(a=>`<div style=\"width:118px;height:118px\">${avSVG(a.id)}</div>`).join('');document.body.appendChild(d)})()"%L)
        await g.wait_for_timeout(300); await g.screenshot(path='ani_todos.png'); await g.evaluate("document.querySelector('#hz').remove()")
        print('errores',errs); await b.close()
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
