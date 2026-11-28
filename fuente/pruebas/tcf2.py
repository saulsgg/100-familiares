import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
PIN=os.environ.get('PIN100','')
import random
import asyncio,sys,json,time
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
MK=time.strftime('%Y-%m')
async def nctx(b,**k):
    c=await b.new_context(**k); await c.add_init_script("localStorage.setItem('cf-local','1')"); return c
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        # pantalla A (la compu): ya tenía tablas viejas → reinicio con compensación y preguntas vistas
        ca=await nctx(b,viewport={'width':1280,'height':720}); A=await ca.new_page(); A.on('pageerror',lambda e:errs.append('A '+str(e)))
        await A.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('j-temp',JSON.stringify({m:'%s',p:{uidana:{n:'Ana',g:3,w:2,e:0,h:5}},past:[]}));localStorage.setItem('j-qplay',JSON.stringify(['q1','q2']));localStorage.setItem('j-fame',JSON.stringify({fast:[{n:'Viejo',rt:300}]}))}"%MK)
        await A.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(A,'__j.NH.net&&__j.NH.net.up',10000); await A.wait_for_timeout(1500)
        ok(await A.evaluate("localStorage.getItem('j-temp')===null && __j.GR.cur==='fam'"),'tablas viejas borradas')
        ok(await A.evaluate("__j.grExcl().has('q1')&&__j.grExcl().has('q2')"),'las preguntas que ya salieron se quitan')
        ok(await A.evaluate("JSON.parse(localStorage.getItem('j-comp')).uidana.c")==150+ (2*10+2*3+5)*2,'compensación calculada para Ana')
        code=await A.evaluate('__j.GR.m'); print('código A:',code)
        # una partida de Familia en A
        await A.evaluate("(()=>{const o=__j.GD.fam.own;o.m['%s']={uidana:[1,1,0,4],uidbeto:[1,0,0,2]};o.nm.uidana=['Ana','',Date.now()];o.nm.uidbeto=['Beto','',Date.now()];o.hs.unshift({id:'x1',ts:Date.now(),n:['Rojos','Azules'],sc:[300,120],w:0,pl:[['Ana'],['Beto']]});__j.grSave('fam',1);__j.grView()})()"%MK)
        await A.evaluate("(()=>{const o=__j.GD.ami.own;o.m['%s']={uidpepe:[1,1,0,9]};o.nm.uidpepe=['Pepe','',Date.now()];__j.grSave('ami',1)})()"%MK)
        await A.wait_for_timeout(1500)
        # pantalla B (el cel): nueva, se vincula con el código de A
        cb=await nctx(b,viewport={'width':1280,'height':720}); B=await cb.new_page(); B.on('pageerror',lambda e:errs.append('B '+str(e)))
        await B.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1'); await until(B,'__j.NH.net&&__j.NH.net.up',10000)
        B.on('dialog',lambda d:asyncio.ensure_future(d.accept(PIN)))
        await B.evaluate("document.querySelector('#lobby').hidden=false"); await B.click('#grpb'); await B.wait_for_timeout(800)
        await B.wait_for_timeout(300); ok(await B.evaluate("!document.querySelector('#grpm').hidden") if await B.query_selector('#grpm') else False,'el botón de grupo abre la ventana')
        await B.click('#grpm summary'); await B.fill('#grpin',code.replace('-',' ').upper()); await B.click('#grpf button'); await B.wait_for_timeout(2500)
        await until(B,'__j.GR.m===%s'%json.dumps(code),8000)
        await until(B,"__j.temp().p.uidana&&__j.temp().p.uidana.n==='Ana'",15000)
        ok(True,'B ya ve la temporada de Familia que se jugó en A')
        ok(await B.evaluate("!__j.temp().p.uidpepe"),'los de Amigos no salen en Familia')
        ok(await B.evaluate("__j.hist().length===1"),'el historial llega a B')
        # B juega con Amigos: aparece Pepe y no Ana
        await B.evaluate("__j.grSet('ami')"); await B.wait_for_timeout(300)
        ok(await B.evaluate("!!__j.temp().p.uidpepe && !__j.temp().p.uidana"),'en Amigos se ve Pepe y no Ana')
        # B anota algo en Amigos y A lo recibe
        await B.evaluate("(()=>{const o=__j.GD.ami.own;o.m['%s']={uidpepe:[1,0,0,1]};o.nm.uidpepe=['Pepe','',Date.now()];__j.grSave('ami',1)})()"%MK)
        await A.evaluate("__j.grSet('ami')"); await until(A,"__j.temp().p.uidpepe&&__j.temp().p.uidpepe.g===2",15000); ok(True,'A suma lo de B (Pepe 2 partidas)')
        await A.click('[data-tab="fama"]') if await A.query_selector('[data-tab="fama"]') else None
        await A.evaluate("document.querySelector('#lobby').hidden=false;fameDraw&&0"); 
        # compensación al conectarse Ana
        c=await nctx(b,viewport={'width':390,'height':844},has_touch=True); P1=await c.new_page(); P1.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await P1.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',JSON.stringify('uidana'));localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:0,nm:'Ana'}))}")
        link=await A.text_content('#qrlink'); await P1.goto('http://'+link); await P1.wait_for_timeout(500); await P1.click('#joinf .big'); await until(P1,'!document.querySelector("#pick").hidden',15000); await P1.wait_for_timeout(2500)
        pf=await P1.evaluate('__shop.PF'); ok(pf['coin']==212 and any(k.startswith('tab-') for k in pf['comp']),'a Ana le llega su compensación (%s)'%pf['coin'])
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
