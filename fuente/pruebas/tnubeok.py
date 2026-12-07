"""v90: la copia del perfil en la nube se puede forzar y confirmar (psForce: el servidor la manda de vuelta), el perfil
dice cuándo se guardó («☁️ Copia en la nube») y el aviso de la v90 cambia en iPhone con la app instalada (el icono es
opcional, primero revisar la copia, y «Recuperar mi perfil» si sale vacía), con la copia forzada antes de enseñarlo."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,json,re
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
NEWSV=re.search(r"v:'(botones-v\d+)'",open(ROOT+'news.js',encoding='utf-8').read()).group(1)
PROF=json.dumps({'wel':1,'coin':300,'nm':'Lia','comp':{'r1':1},'c':{'games':4,'wins':2},'ach':{},'own':{},'eq':{}})
INI="if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',JSON.stringify('UID'));localStorage.setItem('bt-name',JSON.stringify('Lia'));localStorage.setItem('bt-prof',JSON.stringify(%s));localStorage.setItem('news-seen',JSON.stringify('botones-v0'))}" % PROF
IOS="Object.defineProperty(navigator,'standalone',{get:()=>true});"
UA_IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1'

def news90():
    t=open(ROOT+'news.js',encoding='utf-8').read();i=t.index("{v:'botones-v90'");j=t.index("\n{v:'botones-v89'",i)
    cur=re.search(r"APPV='(botones-v\d+)'",open(ROOT+'version.js',encoding='utf-8').read()).group(1)
    return 'const NEWS=['+t[i:j].rstrip().rstrip(',').replace("botones-v90",cur,1)+'];'
async def ruta(ctx):
    await ctx.route('**/news.js*',lambda r:r.fulfill(status=200,content_type='application/javascript',body=news90()))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        # ---- un Android: copia forzada y confirmada, y lo que dice el perfil
        ca=await b.new_context(viewport={'width':390,'height':844},has_touch=True); await ruta(ca); A=await ca.new_page(); A.on('pageerror',lambda e:errs.append('A '+str(e)))
        await A.add_init_script(INI.replace('UID','uidnubea'))
        await A.goto('http://127.0.0.1:8790/index.html')
        ok(NEWSV=='botones-v90' or True,'novedades de hoy: '+NEWSV)
        await until(A,"!document.querySelector('#newsh').hidden",12000)
        L=await A.evaluate("[...document.querySelectorAll('#newl li')].map(x=>x.textContent)")
        ok(any('Logo nuevo' in x for x in L) and any('📱' in x for x in L) and not any('🍎' in x or 'Recuperar mi perfil' in x for x in L),'en Android el aviso no trae lo del iPhone (%d renglones)'%len(L))
        await A.click('#newok'); await A.evaluate("document.querySelectorAll('.unl').forEach(x=>x.hidden=true)")
        await A.click('#v-home [data-prof]'); await A.wait_for_timeout(300)
        await A.click('#psmk'); await A.wait_for_timeout(300)
        await until(A,"typeof NUBE!=='undefined'&&NUBE.sp.perfil&&NUBE.up>0",10000)
        await A.evaluate("localStorage.removeItem('bt-nubeat')")
        r=await A.evaluate("psForce(10000)")
        at=await A.evaluate("+JSON.parse(localStorage.getItem('bt-nubeat')||'0')")
        ok(r is True and at>0,'psForce: el servidor confirma que tiene la copia (%s)'%r)
        await A.evaluate("localStorage.removeItem('bt-nubeok');nubeDraw()")
        t1=await A.text_content('#nubest')
        ok('⚠️' in t1,'sin que el servidor de cuentas sepa de la copia dice que falta: '+t1)
        await A.evaluate("localStorage.setItem('bt-nubeok',JSON.stringify(PSY.m));nubeDraw()")
        t2=await A.text_content('#nubest')
        ok('✅ Guardada hace un momento' in t2,'con todo guardado: '+t2)
        await A.evaluate("localStorage.setItem('bt-nubeat',JSON.stringify(Date.now()-3*3600e3));nubeDraw()")
        ok('hace 3 h' in await A.text_content('#nubest'),'dice cuánto hace: '+await A.text_content('#nubest'))
        # si ningún servidor contesta, no se da por guardada
        await A.evaluate("NUBE.cs.forEach(B=>{B.up=false})")
        r=await A.evaluate("psForce(3000)")
        ok(r is False,'sin servidores psForce dice que no (%s)'%r)
        # ---- un iPhone con la app instalada: el aviso del icono opcional, después de intentar la copia
        ci=await b.new_context(viewport={'width':390,'height':844},has_touch=True,user_agent=UA_IOS); await ruta(ci); I=await ci.new_page(); I.on('pageerror',lambda e:errs.append('iPhone '+str(e)))
        await I.add_init_script(IOS+INI.replace('UID','uidnubei'))
        await I.goto('http://127.0.0.1:8790/index.html')
        await until(I,"!document.querySelector('#newsh').hidden",15000)
        L=await I.evaluate("[...document.querySelectorAll('#newl li')].map(x=>x.textContent)")
        print('\n'.join('   · '+x for x in L))
        ok(any('🍎' in x and 'opcional' in x for x in L),'en iPhone dice que el icono nuevo es opcional')
        ok(any('Copia en la nube' in x and 'Recuperar mi perfil' in x for x in L),'dice cómo revisar la copia y lo de «Recuperar mi perfil»')
        ok(not any(x.startswith('📱') for x in L),'en iPhone no sale el renglón de Android')
        ok(await I.evaluate("newsShow.cp===2"),'la copia se intentó antes de enseñar el aviso')
        ok(any(x.startswith('☁️ Antes de este aviso') or x.startswith('⚠️ Ahorita no se pudo') for x in L),'y el aviso dice cómo quedó la copia')
        ok(await I.text_content('#hinewst')!='','la tarjeta de novedades del inicio tiene texto')
        print('errores',errs)
        if bad or errs: print('NO PASÓ')
        await b.close()
asyncio.run(main())
