# «Paso» en la Ronda Relámpago, respuestas más flexibles y preguntas sin repetir por grupo (dic 2026)
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u,hit
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
def ok(c,m): print(('ok ' if c else 'MAL ')+m)
FLQ='!document.querySelector("#flp").hidden&&!document.querySelector("#flpq").hidden'
async def ans(pg,a):
    await until(pg,FLQ,8000)
    if a is None: await pg.click('#flpskip')
    else: await pg.fill('#flpi',a); await pg.press('#flpi','Enter')
    await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        errs=[]
        hc=await b.new_context(viewport={'width':1280,'height':720}); g=await hc.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown')
        # comparador flexible (más que en la ronda normal)
        r=await g.evaluate('''(()=>{const {DB,mLoose,mBest}=__j.flT(),q=DB.f.find(x=>x.q==='Algo que tiene un avión'),c=t=>mLoose(q,t);
          return {alas:c('las alas'),piloto:c('un piloto'),motor:c('pues el motor jaja'),ventanilla:c('ventanilla'),pilto:c('pilotto'),nada:c('una vaca'),
            normal:(()=>{let b=0,bi=-1;q.a.forEach((a,i)=>{const s=mBest('pues el motor jaja',a);if(s>b){b=s;bi=i}});return bi})(),
            num:mLoose(DB.f.find(x=>x.q==='Un número de la suerte'),'7'),parte:mLoose(DB.r.find(x=>x.q==='Algo que hace la gente en el gimnasio'),'pesas')}})()''')
        ok(r['alas']==0 and r['piloto']==2 and r['motor']==4 and r['ventanilla']==3 and r['pilto']==2 and r['nada']==-1,'acepta «las alas», «un piloto», muletillas, plural/singular y faltas, pero no «una vaca»: %s'%r)
        ok(r['num']==0 and r['parte']==0,'«7» = «Siete» y «pesas» = «Levantar pesas»')
        # preguntas: primero las de relámpago, sin repetir por grupo
        r=await g.evaluate('''(()=>{const {DB,GR,GD,LSx,qid}=__j.flT();GR.cur='fam';LSx.set('j-flu',[]);const A=__j.flPick(),B=__j.flPick(),C=__j.flPick(),ids=[...A,...B,...C].map(q=>qid(q.q)),own=GD.fam.own.s;
          LSx.set('j-flu',[]);const D=__j.flPick();
          return {f:[...A,...B,...C].every(q=>DB.f.includes(q)),dist:new Set(ids).size,seen:ids.every(k=>own.includes(k)),flu:LSx.get('j-flu',[]).length,
            otra:D.every(q=>!ids.includes(qid(q.q)))}})()''')
        ok(r['f'] and r['dist']==15,'salen primero las preguntas cortas de relámpago y no se repiten (15 distintas): %s'%r)
        ok(r['seen'] and r['otra'],'se anotan como vistas del grupo y, aunque esta pantalla las olvide, el grupo no las repite')
        await g.evaluate("(()=>{const {GR,LSx}=__j.flT();LSx.set('j-flu',[]);GR.cur=null})()")
        await g.click('.j-tabs [data-tab="aj"]'); await g.click('.j-cfg[data-k="wheel"] [data-v="0"]'); await g.click('.j-cfg[data-k="rounds"] [data-v="3"]'); await g.click('.j-tabs [data-tab="eq"]')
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
        for i in range(n): await g.evaluate(f'document.querySelector(\'#board .tile[data-i="{i}"]\').click()'); await g.wait_for_timeout(300)
        await until(g,'__j.R.phase==="done"',10000); await g.wait_for_timeout(2600); await g.click('#ctl [data-a=end]')
        await until(A,'!document.querySelector("#flp").hidden',8000)
        await A.click('#flpme'); await C.click('#flpme'); await B.click('#flpme')
        await until(A,FLQ,8000); qs=await g.evaluate('__j.fl().qs.map(q=>q.a.map(a=>a[0]))')
        ok(await g.evaluate('__j.fl().qs.every(q=>__j.flT().DB.f.includes(q))'),'la ronda usa las preguntas de relámpago')
        ok('paso' in (await A.get_attribute('#flpi','placeholder')) and (await A.text_content('#flpskip')).strip().endswith('Paso'),'el celular tiene el botón «Paso» y dice que se puede escribir')
        await ans(A,qs[0][0]); await ans(C,qs[0][0])
        await A.click('#flpskip'); await g.wait_for_timeout(450)
        ok(await g.evaluate('!!document.querySelector("#rlp .fl-paso")'),'la tele enseña «¡PASO!» junto a Ana')
        await ans(A,'Paso'); await ans(A,'')  # escrito «paso» y Enter en blanco también son «paso»
        await ans(A,qs[4][0])
        t=await A.text_content('#flpn'); ag=await A.evaluate('!document.querySelector("#flpag").hidden')
        ok('Pregunta 2' in t and 'te faltan 3' in t and ag,'la que pasó vuelve a salir con «La pasaste: ¡otra vez!»: %s'%t)
        st=await g.evaluate('JSON.stringify([[0,1,2,3,4].map(k=>__j.fl().pz[0][0][k]||0),[0,1,2,3,4].map(k=>__j.fl().got[0][0][k]||0),__j.fl().done[0][0]])')
        ok(st=='[[0,1,1,1,0],[1,0,0,0,1],2]','la tele lleva la cuenta: pasó 3 y contestó 2: %s'%st)
        ok(await g.evaluate('document.querySelectorAll("#rlp .fl-p u.ps").length')==3,'tres puntitos de «la pasó» en la tele')
        await ans(A,qs[1][0]); await ans(A,qs[2][1])
        t=await A.text_content('#flpn'); ok('Pregunta 4' in t,'sigue la que falta: %s'%t)
        for k in range(1,5): await ans(C,qs[k][1] if len(qs[k])>1 else 'xx')
        # Ana ya no contesta la 4: se acaba el tiempo
        await until(B,FLQ,40000)
        cell=await g.evaluate('JSON.stringify([__j.fl().ans[0][0][3]||"",__j.fl().got[0][0][3]||0])')
        ok(cell=='["",0]','se acabó el tiempo: la que pasó queda sin respuesta')
        for k in range(5): await ans(B,qs[k][2] if len(qs[k])>2 else 'zzz')
        await until(C,FLQ,8000)
        for k in range(5): await ans(C,qs[k][3] if len(qs[k])>3 else 'xx')
        await until(g,'__j.fl()&&__j.fl().ph==="rev"',20000); await until(g,'__j.fl().cells.length>=20',40000)
        r=await g.evaluate('JSON.stringify(__j.fl().cells.filter(c=>c.pz).map(c=>[c.t,c.b,c.k]))')
        ok(r=='[[0,0,3]]','al destapar se marca la que pasó y no le alcanzó: %s'%r)
        ok('pasó y no le alcanzó' in await g.evaluate('document.querySelector("#rlp").innerText'),'la tele dice «(pasó y no le alcanzó)»')
        hits=await g.evaluate('JSON.stringify(__j.fl().mi[0][0])'); ok(hits.startswith('[0,0,'),'las que contestó después de pasar sí cuentan: %s'%hits)
        seen=await A.evaluate("JSON.parse(localStorage.getItem('bt-seen')||'[]')"); fq=await g.evaluate('__j.fl().qs.map(q=>__j.flT().qid(q.q))')
        ok(all(x in seen for x in fq),'el celular recuerda las preguntas relámpago que vio')
        print('errores',errs); await b.close()
asyncio.run(main())
