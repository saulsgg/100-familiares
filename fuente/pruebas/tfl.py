import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))+'/';sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,sys,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
FLQ='!document.querySelector("#flp").hidden&&!document.querySelector("#flpq").hidden'
async def answer5(pg,ans):
    # None = «Paso»: la pregunta se va al final y vuelve a salir; al final se contesta con algo que no cuenta
    for a in ans:
        await until(pg,FLQ,8000)
        if a is None: await pg.click('#flpskip')
        else: await pg.fill('#flpi',a); await pg.press('#flpi','Enter')
        await pg.wait_for_timeout(150)
    for k in range(5):
        if not await pg.evaluate(FLQ): break
        await pg.fill('#flpi','zzz'); await pg.press('#flpi','Enter'); await pg.wait_for_timeout(150)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]')
        print('relámpago en ajustes:',await g.evaluate('document.querySelector(".j-cfg[data-k=flash] [data-v=\\"1\\"]").getAttribute("aria-pressed")'))
        await g.click('.j-tabs [data-tab="fama"]'); print('contador:',await g.text_content('.j-qc')); await g.click('.j-tabs [data-tab="eq"]')
        P={}
        for n,t in [('Ana',0),('Beto',0),('Caro',1)]:
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000); await pg.click(f'#pteams [data-t="{t}"]'); P[n]=pg
        A,B,C=P['Ana'],P['Beto'],P['Caro']
        await until(g,'[...__j.NH.P.values()].filter(p=>p.team>=0).length===3',8000); await g.wait_for_timeout(1500)
        await g.click('#lobok'); await g.evaluate('__j.G.ri=2')
        for q in P.values(): await until(q,'__bt.P.phase==="go"',20000)
        await hit(C); await A.wait_for_timeout(200); await hit(A); await hit(B)
        await until(g,'__j.R&&__j.R.phase==="play"',12000); await g.wait_for_timeout(1500)
        n=await g.evaluate('__j.R.n')
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(450)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); sc0=await g.evaluate('__j.G.sc'); await g.click('#ctl [data-a=end]')
        await until(A,'!document.querySelector("#flp").hidden',8000); print('marcador antes:',sc0,'| ¡Ronda Relámpago! en el cel de Ana:',await A.text_content('#flpt'))
        await A.screenshot(path='fl_pick.png'); await A.click('#flpme'); await C.click('#flpme'); await B.click('#flpme')
        await until(A,FLQ,8000); qs=await g.evaluate('__j.fl().qs.map(q=>q.a.map(a=>a[0]))')
        print('juegan:',await g.evaluate('JSON.stringify(__j.fl().pl.map(L=>L.map(u=>__j.NH.P.get(u).name)))'),'| Beto espera:',await B.text_content('#flps'))
        await A.wait_for_timeout(450); await A.screenshot(path='fl_ask.png'); print('pregunta en el cel:',await A.text_content('#flpqt'))
        await asyncio.gather(answer5(A,[qs[0][0],qs[1][1],'nose',None,qs[4][0]]),answer5(C,[qs[0][1],'qwerty',qs[2][0],qs[3][0],None]))
        await g.wait_for_timeout(600); print('la tele solo enseña avance:',await g.evaluate('document.querySelectorAll("#rlp .fl-p u.on").length'),'| sin respuestas:',qs[0][0] not in await g.evaluate('document.querySelector("#rlp").innerText'))
        await g.screenshot(path='fl_tv_prog.png')
        await until(B,FLQ,12000); await until(C,FLQ,8000); print('2a tanda: Beto y Caro otra vez (Caro solo en su equipo) ✓')
        await asyncio.gather(answer5(B,[qs[0][0],qs[1][0],qs[2][1],qs[3][1],'zzz']),answer5(C,[qs[0][2],qs[1][0],'xx',None,qs[4][1]]))
        await until(g,'__j.fl()&&__j.fl().ph==="rev"',15000); await g.wait_for_timeout(5000); await g.screenshot(path='fl_tv_rev.png')
        print('cel de Beto sin tapar la revelación:',await B.evaluate('document.querySelector("#flp").hidden')); await P['Beto'].screenshot(path='fl_ver_rev.png')
        await until(g,'__j.fl()&&__j.fl().dbl',40000); await g.wait_for_timeout(700); await g.screenshot(path='fl_tv_dbl2.png'); fl=await g.evaluate('JSON.stringify({sum:__j.fl().sum,dup:__j.fl().cells.filter(c=>c.dup).length})'); print('revelación:',fl)
        await g.wait_for_timeout(2500); print('marcador con puntos dobles:',await g.evaluate('__j.G.sc')); await g.screenshot(path='fl_tv_dbl.png')
        await until(g,'!__j.fl()',12000); await g.wait_for_timeout(4500); print('después: ceremonia',await g.evaluate('!document.querySelector("#fin").hidden'),'o desempate',await g.evaluate('!!(__j.R&&__j.R.sd)'))
        print('logros relámpago en Ana:',await A.evaluate('JSON.stringify({fm150:__pf.PF.c.fm150||0,fm200:__pf.PF.c.fm200||0})'))
        print('errores',errs); await b.close()
asyncio.run(main())
