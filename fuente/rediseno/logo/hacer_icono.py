"""Arma los iconos de la app (icons/icon-192.png, icon-512.png e icon-maskable.png) con la opción J
«Las letras del juego» de logo3.js (la escogió el dueño, dic 2026). No necesita servidor: la letra Lilita va adentro.
La maskable lleva las letras dentro del círculo del 80 % del centro (lo que nunca recorta el celular).
Uso: python3 fuente/rediseno/logo/hacer_icono.py   (OUT=carpeta/ para hacerlos en otro lado)"""
import asyncio,os,base64
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.normpath(os.path.join(R,'../../..'))
OUT=os.environ.get('OUT',os.path.join(RAIZ,'icons')+'/')
FNT=base64.b64encode(open(os.path.join(RAIZ,'fonts/lilita.woff2'),'rb').read()).decode()
JS=r'''(()=>{const s=logo3('J'),w=document.getElementById('w');
  w.innerHTML=s.replace('<g transform="translate(0 10)">','<g id=lt transform="translate(0 10)">');
  const g=w.querySelector('#lt'),bs=[...g.querySelectorAll('text')].map(t=>t.getBBox());
  const x0=Math.min(...bs.map(r=>r.x)),x1=Math.max(...bs.map(r=>r.x+r.width)),y0=Math.min(...bs.map(r=>r.y)),y1=Math.max(...bs.map(r=>r.y+r.height));
  const cx=(x0+x1)/2,cy=(y0+y1)/2;
  const far=k=>Math.max(...bs.map(r=>Math.max(...[[r.x,r.y],[r.x+r.width,r.y],[r.x,r.y+r.height],[r.x+r.width,r.y+r.height]].map(([x,y])=>Math.hypot((x-cx)*k,(y-cy)*k)))));
  let k=1;while(far(k)>200)k-=.01;
  const mk=s.replace('<g transform="translate(0 10)">',`<g transform="translate(256 256) scale(${k.toFixed(2)}) translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})">`);
  w.innerHTML=s.replace('<svg ','<svg id=a width=512 height=512 ')+s.replace('<svg ','<svg id=b width=192 height=192 ')+mk.replace('<svg ','<svg id=c width=512 height=512 ');
  return {caja:[x0,y0,x1,y1].map(Math.round),centro:[Math.round(cx),Math.round(cy+10)],maskable:k.toFixed(2)}})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']);pg=await b.new_page(viewport={'width':1300,'height':600},device_scale_factor=1)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.set_content(f'''<!DOCTYPE html><html><head><style>@font-face{{font-family:'Lilita One';src:url(data:font/woff2;base64,{FNT}) format('woff2')}}
          body{{margin:0;background:#000}}svg{{display:block;float:left}}</style></head><body><div id=w></div></body></html>''')
        await pg.add_script_tag(path=os.path.join(R,'logo3.js'))
        await pg.evaluate('''document.fonts.load("40px 'Lilita One'")''');await pg.wait_for_timeout(300)
        print(await pg.evaluate(JS));await pg.wait_for_timeout(300)
        for i,n in [('a','icon-512.png'),('b','icon-192.png'),('c','icon-maskable.png')]:
            await pg.locator('#'+i).screenshot(path=OUT+n)
        print('errores',errs)
        await b.close()
asyncio.run(main())
