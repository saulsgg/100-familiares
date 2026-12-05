import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys
from playwright.async_api import async_playwright
from tapp import until
W=int(sys.argv[1]) if len(sys.argv)>1 else 344
async def vis(pg,sel):
    return await pg.evaluate('''s=>{const e=document.querySelector(s);if(!e)return 'no existe';if(e.hidden||!e.offsetParent)return 'oculto';const r=e.getBoundingClientRect();if(r.width<2)return 'sin tamaño';
      const x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));const t=document.elementFromPoint(x,y);
      return (r.right>innerWidth+1||r.left<-1?'SE SALE ':'')+(r.bottom>innerHeight||r.top<0?'fuera de vista ':'')+(t&&(t===e||e.contains(t))?'ok':'TAPADO por '+(t?(t.id||t.className||t.tagName):'nada'))}''',sel)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        c=await b.new_context(viewport={'width':W,'height':800},is_mobile=True,has_touch=True,device_scale_factor=3,user_agent='Mozilla/5.0 (Linux; Android 14; SM-F946B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
        g=await c.new_page(); g.on('pageerror',lambda e:errs.append('host '+str(e))); g.on('console',lambda m:m.type=='error' and errs.append('con '+m.text[:200]))
        await g.goto('http://127.0.0.1:8790/index.html'); await g.wait_for_timeout(1200)
        await g.click('#createbtn'); await g.wait_for_timeout(300); await g.click('a[href*="modo=celulares"]'); await g.wait_for_load_state(); await g.wait_for_timeout(2500)
        print('url',g.url,'| ancho página',await g.evaluate('document.documentElement.scrollWidth'),'vs',W)
        print('red:',await g.evaluate('!!(__j.NH.net&&__j.NH.net.up)'))
        await g.screenshot(path=f'r_lobby_{W}.png',full_page=True)
        await g.fill('#mename','Leo'); await g.click('#mebox [data-t="0"]'); await g.wait_for_timeout(300)
        print('lobok',await vis(g,'#lobok'))
        await g.evaluate('__j.CFG.flash=0'); await g.click('#lobok'); await g.wait_for_timeout(1500)
        await g.screenshot(path=f'r_g1_{W}.png')
        print('fase',await g.evaluate('__j.R&&__j.R.phase'),'| ctl',await g.evaluate('[...document.querySelectorAll("#ctl button")].map(b=>b.dataset.a+":"+(b.disabled?"off":"on")).join(" ")'))
        await g.tap('#wauto'); 
        for i in range(60):
            ph=await g.evaluate('__j.R&&__j.R.phase')
            if ph not in('wheel',None): break
            await g.wait_for_timeout(500)
        await g.wait_for_timeout(1500)
        for i in range(30):
            if await g.evaluate('!document.querySelector("#wok").hidden'):
                await g.tap('#wok'); break
            await g.wait_for_timeout(500)
        for i in range(40):
            ph=await g.evaluate('__j.R&&__j.R.phase')
            if ph not in('wheel',None): break
            await g.wait_for_timeout(500)
        print('fase tras ruleta',ph); await g.wait_for_timeout(1500); await g.screenshot(path=f'r_g3_{W}.png')
        print('botones de la pantalla:',await g.evaluate('[...document.querySelectorAll(".l3-half,.l3-b,[class*=half]")].slice(0,4).map(e=>e.className+"|"+(e.offsetParent?"vis":"oc")).join(" ; ")'))
        print('BZ',await g.evaluate('JSON.stringify({st:__j.BZ&&__j.BZ.st})'))
        for i in range(80):  # el ¡YA! sale tras leer la pregunta y una espera al azar: puede tardar más de 9 s
            st=await g.evaluate('__j.BZ&&__j.BZ.st')
            if st=='go': break
            await g.wait_for_timeout(300)
        print('bz st',st); await g.screenshot(path=f'r_g4_{W}.png')
        h=await g.evaluate('(()=>{const e=document.querySelector(".l3-half.t0")||document.querySelector("[data-t=\'0\'].l3-half");return e?e.className:null})()'); print('mitad',h)
        await g.tap('.l3-half.h0'); await g.wait_for_timeout(2500); await g.screenshot(path=f'r_g5_{W}.png')
        for i in range(20):
            ph=await g.evaluate('__j.R&&__j.R.phase')
            if ph=='play': break
            await g.wait_for_timeout(500)
        await g.wait_for_timeout(1500)
        print('fase',ph,'| ctl',await g.evaluate('__j.R.ctl'),'| myans',await vis(g,'#myans'),'| input',await vis(g,'#myansi'))
        await g.screenshot(path=f'r_g6_{W}.png')
        if await g.evaluate('document.querySelector("#myans").hidden'): print('NO PASÓ: jugando solo no sale dónde escribir')
        if await g.evaluate('!document.querySelector("#myans").hidden'):
            ans=await g.evaluate('__j.R.q.a[0][0]'); await g.tap('#myansi'); await g.keyboard.type(ans,delay=30); await g.wait_for_timeout(300); await g.screenshot(path=f'r_g6b_{W}.png'); await g.keyboard.press('Enter')
            await g.wait_for_timeout(3000); print('contesté',ans,'-> destapadas',await g.evaluate('__j.R.rev.filter(Boolean).length'))
        ctl=await g.evaluate('[...document.querySelectorAll("#ctl button")].map(b=>b.dataset.a+"/"+(b.disabled?"off":"on")).join(" ")'); print('ctl',ctl)
        for a in ['x','end']:
            print('boton',a,await vis(g,f'#ctl [data-a="{a}"]'))
        x0=await g.evaluate('__j.R.x'); await g.tap('#ctl [data-a="x"]'); await g.wait_for_timeout(1500); x1=await g.evaluate('__j.R.x'); print('X antes',x0,'después',x1); x1==x0 and print('NO PASÓ: la X no funcionó')
        await g.screenshot(path=f'r_g7_{W}.png')
        await g.wait_for_timeout(2500); x0=await g.evaluate('__j.R.x'); await g.tap('#ctl [data-a="x"]'); await g.wait_for_timeout(1500); x1=await g.evaluate('__j.R.x'); print('X antes',x0,'después',x1); x1==x0 and print('NO PASÓ: la X no funcionó')

        print('errores',errs[:8]); await b.close()
if __name__=="__main__": asyncio.run(main())
