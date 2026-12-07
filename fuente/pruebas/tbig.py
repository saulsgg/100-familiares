import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Letra grande (plan grande, dic 2026): opción de Ajustes solo para la tele; la pregunta, el tablero y los equipos salen más
# grandes y las respuestas largas siguen cabiendo en su ficha.  FOTOS=1 guarda capturas.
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
FOTOS=os.environ.get('FOTOS')
OUT=os.environ.get('FOTOS_DIR',HERE)
M='''(()=>{const f=s=>{const e=document.querySelector(s);return e?parseFloat(getComputedStyle(e).fontSize):0};const t=document.querySelector('#board .tile.on .l2-flw'),r=t?t.getBoundingClientRect():null,c=t?[...t.querySelectorAll('.l2-c')]:[];
  return{q:f('#qb'),a:f('#board .tile.on .l2-flw .l2-c'),tn:f('.l2-tn'),ts:f('.l2-ts'),fit:!!r&&c.every(x=>{const b=x.getBoundingClientRect();return b.right<=r.right+2&&b.left>=r.left-2})}})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':1280,'height':720});g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000)
        await g.click('.j-tabs [data-tab="aj"]');ok(await g.evaluate('!!document.querySelector(".j-cfg[data-k=big]")'),'en Ajustes está «Letra grande»')
        await g.click('.j-cfg[data-k="big"] [data-v="1"]');await g.wait_for_timeout(100);ok(await g.evaluate('document.body.classList.contains("bigtxt")&&__j.CFG.big===1'),'se prende')
        await g.click('.j-cfg[data-k="big"] [data-v="0"]');await g.wait_for_timeout(100);ok(await g.evaluate('!document.body.classList.contains("bigtxt")'),'y se apaga')
        await g.click('.j-cfg[data-k="wheel"] [data-v="0"]');await g.click('.j-tabs [data-tab="eq"]')
        await g.click('#lobok');await until(g,'__j.R&&__j.R.q',8000);await g.wait_for_timeout(500)
        # la respuesta más larga del tablero
        i=await g.evaluate('(()=>{const a=__j.R.q.a.slice(0,__j.R.n);let k=0;a.forEach((x,j)=>{if(x[0].length>a[k][0].length)k=j});return k})()')
        await g.evaluate(f'__j.big.rv({i})');await g.wait_for_timeout(2500)
        a=await g.evaluate(M)
        await g.evaluate('__j.big.set(1)');await g.wait_for_timeout(300)
        z=await g.evaluate(M)
        ok(z['q']>a['q']*1.1 and z['tn']>a['tn']*1.1 and z['ts']>a['ts']*1.1,f'la pregunta y los equipos salen más grandes ({a["q"]:.0f}→{z["q"]:.0f}, {a["tn"]:.0f}→{z["tn"]:.0f}, {a["ts"]:.0f}→{z["ts"]:.0f} px)')
        ok(z['a']>=a['a']-.1 and z['fit'],f'la respuesta más larga cabe en su ficha ({a["a"]:.0f}→{z["a"]:.0f} px)')
        if FOTOS:await g.screenshot(path=os.path.join(OUT,'letra_grande.png'))
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
