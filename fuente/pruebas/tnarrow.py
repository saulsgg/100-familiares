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
OVF='''(()=>{const W=innerWidth,out=[];document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;const r=e.getBoundingClientRect();if(r.width>0&&(r.right>W+1||r.left<-1)&&!e.closest('.rxbar,.hr,.marq,[hidden]'))out.push((e.id||e.className||e.tagName).toString().slice(0,30)+':'+Math.round(r.left)+'-'+Math.round(r.right))});return out.slice(0,8)})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page()
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        c=await b.new_context(viewport={'width':340,'height':740},has_touch=True,device_scale_factor=2); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('bt-prof',JSON.stringify({c:{bz:12,hits:9,games:3,wins:2},ach:{novato:1,acierto:1,veloz:1,rayo:1,rompe:1,gemelos:1},eq:{t:'gemelos',a:6,h:'fant',w:'rayo'}}))")
        await pg.goto('http://127.0.0.1:8790/index.html'); await pg.wait_for_timeout(800); print('inicio:',await pg.evaluate(OVF)); await pg.screenshot(path='n_home.png')
        await pg.goto('http://'+link); await pg.fill('#pname','Leo'); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
        print('escoger equipo:',await pg.evaluate(OVF)); await pg.screenshot(path='n_pick.png')
        await pg.click('#pick [data-prof]'); await pg.wait_for_timeout(500); print('perfil:',await pg.evaluate(OVF)); await pg.screenshot(path='n_prof.png'); await pg.click('#profx')
        await pg.click('#pick [data-tut]'); await pg.wait_for_timeout(500); print('cómo se juega:',await pg.evaluate(OVF)); await pg.screenshot(path='n_tut.png'); await pg.click('#tutx')
        await pg.click('#pteams [data-t="0"]'); await pg.wait_for_timeout(1500); print('en juego:',await pg.evaluate(OVF)); await pg.screenshot(path='n_play.png')
        await pg.click('#rxk'); await pg.wait_for_timeout(300); print('reacciones:',await pg.evaluate(OVF)); await pg.screenshot(path='n_rx.png')
        print('errores',errs); await b.close()
asyncio.run(main())
