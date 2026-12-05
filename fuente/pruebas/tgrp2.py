import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# En grupo (plan grande, dic 2026): con el historial del grupo, la presentación dice «Juntos: N ganadas» y «¡Rivales!»,
# el resumen de la semana, la revancha con equipos nuevos y, en el celular, su mejor compañero y sus partidas.
import asyncio,json,time
from playwright.async_api import async_playwright
from tapp import until as _u
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':1280,'height':720});g=await c.new_page();g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=pantalla&nueva=1');await until(g,'__j.NH.net&&__j.NH.net.up',10000);link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown');await g.wait_for_timeout(300);await g.evaluate("__j.grSet('fam')")
        P={}
        for nm,t in (('Ana',0),('Caro',0),('Beto',1)):
            cc=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
            await cc.add_init_script("localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')")
            q=await cc.new_page();q.on('pageerror',lambda e,nm=nm:errs.append(nm+' '+str(e)));P[nm]=q
            await q.goto('http://'+link);await q.fill('#pname',nm);await q.click('#joinf .big');await until(q,'!document.querySelector("#pick").hidden',15000);await q.click(f'#pteams [data-t="{t}"]')
        await g.wait_for_timeout(1500)
        d=await g.evaluate('({n0:document.querySelector(".j-tname[data-t=\\"0\\"]").value,n1:document.querySelector(".j-tname[data-t=\\"1\\"]").value})')
        ok(d['n0'] not in ('Turquesas','') and d['n1']=='Dorados',f'la dupla Ana y Caro sale con su nombre generado: «{d["n0"]}» (Beto solo se queda «Dorados»)')
        await g.fill('.j-tname[data-t="0"]','Las Primas');await g.dispatch_event('.j-tname[data-t="0"]','change');await g.wait_for_timeout(300)
        ok(await g.evaluate('Object.values(__j.GD.fam.own.duo||{}).some(x=>x.n==="Las Primas")'),'si lo cambian a mano se guarda para esa pareja')
        U=await g.evaluate('Object.fromEntries([...__j.NH.P.values()].map(p=>[p.name,p.uid]))')
        a,cc_,bb=U['Ana'],U['Caro'],U['Beto'];now=int(time.time()*1000)
        H=[]
        for i,(w,s0,s1) in enumerate([(0,300,120),(0,250,200),(1,150,280),(0,210,190),(1,100,320)]):
            H.append({'id':f'x-{i}','ts':now-i*3600e3,'n':['Turquesas','Dorados'],'sc':[s0,s1],'w':w,'pl':[['Ana','Caro'],['Beto']],'pu':[[a,cc_],[bb]],'mo':{'ic':'⭐','t':'MVP','d':'Ana atinó la #1'} if i==0 else None})
        await g.evaluate(f"(()=>{{const o=__j.GD.fam.own;o.hs={json.dumps(H)};__j.grSave('fam',0);__j.grView()}})()")
        d=await g.evaluate(f'(()=>{{const d=__j.grp2.presData();return {{c0:d.teams[0].chem,c1:d.teams[1].chem,riv:d.riv}}}})()')
        ok(d['c0'] and d['c0']['w']==3 and d['c0']['l']==2,f'química: Ana y Caro juntos llevan 3 ganadas y 2 perdidas ({d["c0"]})')
        ok(d['c1'] is None,'Beto solo no tiene «juntos»')
        ok(d['riv'] and d['riv']['n']==5,f'rivales: {d["riv"]}')
        h=await g.evaluate("__j.grp2.presData()&&document.createElement('div').outerHTML")
        w=await g.evaluate('__j.grp2.wkData()');ok(w['n']==5 and w['top'] and w['duo'],f'resumen de la semana: {w["n"]} partidas, más ganó {w["top"]["n"]}, dupla {w["duo"]["n"]}')
        await g.click('#wkbtn');await g.wait_for_timeout(400)
        ok(await g.evaluate('!document.querySelector("#wkbox").hidden&&document.querySelectorAll("#wkbox .j-wkr").length>=4'),'el botón «Resumen de la semana» lo enseña en la sala')
        if os.environ.get('FOTOS'):await g.screenshot(path=os.path.join(os.environ.get('FOTOS_DIR',HERE),'grp_semana.png'))
        await g.click('#wkbox [data-wkx]')
        ok(await g.evaluate('!!document.querySelector("#fin #finmix")'),'en el final está «Revancha con equipos nuevos»')
        # mejor compañero al celular
        await g.evaluate('__j.grp2.grChemSend()');await until(P['Ana'],'!!(__bt.PF.bf&&__bt.PF.bf.n)',6000)
        bf=await P['Ana'].evaluate('__bt.PF.bf');ok(bf['n']=='Caro' and bf['w']==3,f'a Ana le llega su mejor compañero: {bf}')
        await P['Ana'].evaluate("window.__btXh.fin({w:0,sc:[300,120],names:['Turquesas','Dorados'],pod:[{uid:__bt.P.uid,r:'MVP'}],hl:[]})")
        await P['Ana'].evaluate('__bt.profOpen()');await P['Ana'].wait_for_timeout(400)
        t=await P['Ana'].text_content('#phistn');ok('Caro' in t,f'en su perfil: «{t}»')
        await P['Ana'].click('#phist');await P['Ana'].wait_for_timeout(400)
        ok(await P['Ana'].evaluate('document.querySelectorAll("#vhist .vt-hl li").length===1&&document.querySelector("#vhist").textContent.includes("Ganamos")'),'«Mis partidas» enseña la partida con «Ganamos» y su ⭐')
        if os.environ.get('FOTOS'):await P['Ana'].screenshot(path=os.path.join(os.environ.get('FOTOS_DIR',HERE),'grp_mispartidas.png'))
        ok(not errs,'sin errores '+str(errs[:3]))
        await b.close()
    print('errores',bad)
asyncio.run(main())
