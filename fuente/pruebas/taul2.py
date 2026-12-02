import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); A=await c.new_page(); A.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:99999,ach:{tigres:1,rayo:1}}))}")
        await A.goto('http://127.0.0.1:8790/index.html'); await A.wait_for_timeout(800)
        # comprar todo lo nuevo directo y revisar que la tienda dibuja todos los artículos sin errores
        n=await A.evaluate('(()=>{let k=0;for(const x of SHOP){if(x.k==="sk"||x.k==="ac"||x.k==="fo"){const h=avSVG(avJoin("ajolote",x.k==="sk"?x.id:"",x.k==="ac"?x.id:"",x.k==="fo"?x.id:""));if(!h.includes("<svg"))throw new Error(x.id);k++}if(x.k==="hz"&&!horseSVG(0,x.id).includes("<svg"))throw new Error(x.id);if(x.k==="ce"){celebFx(x.id,document.body);k++}}return k})()')
        print('artículos en la tienda:',await A.evaluate('SHOP.length'),'revisados',n)
        await A.wait_for_timeout(3800); await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300); await A.click('[data-ptab=v]')
        print('capas',await A.evaluate('[...document.body.children].filter(e=>getComputedStyle(e).position=="fixed"&&e.offsetWidth>300).map(e=>e.className+"#"+e.id).join(" ")'));print('dbg',await A.evaluate('[document.querySelector("#profeq")?.innerHTML.length, [...document.querySelectorAll("#profeq [data-g]")].map(x=>x.dataset.g).join("")]'));await A.screenshot(path='dbg.png')
        w=await A.evaluate('[...document.querySelectorAll("#profeq [data-g=w]")].map(x=>x.dataset.v)'); bu=await A.evaluate('[...document.querySelectorAll("#profeq [data-g=bu]")].map(x=>x.dataset.v)')
        print('letras:',w,'| burbujas:',bu)
        await A.evaluate("document.querySelector('#vslots [data-vcat=w]').click()"); await A.click('#profeq [data-g="w"][data-v="lgtigres"]'); await A.wait_for_timeout(200); await A.evaluate("document.querySelector('#vslots [data-vcat=bu]').click()"); await A.click('#profeq [data-g="bu"][data-v="bu_lgrayo"]'); await A.wait_for_timeout(200)
        print('puesto:',await A.evaluate('JSON.stringify(eqClean(__shop.PF.eq))'))
        if 'lgtigres' not in w or 'bu_lgrayo' not in bu or errs: print('NO PASÓ',errs[:2])
        print('errores',errs); await b.close()
asyncio.run(main())
