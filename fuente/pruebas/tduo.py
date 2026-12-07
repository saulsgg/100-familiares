import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Parejas en la sala (dic 2026, aprobado): con «Dupla imbatible» (5 ganadas seguidas juntos) o «Seis siete» con esa persona,
# si los dos están en el mismo equipo en la sala de la tele, sus animalitos se unen con un hilo de luz y la primera vez de la
# noche salen juntos (después sigue la entrada de cada quien). Revisa: lo que guarda el celular (lgDp / sxs con pu), que la
# tele vea la pareja, el hilo, la entrada juntos antes que la de cada quien, que se anote y no se repita, que se quite al
# cambiar de equipo, «Seis siete» con su 6 y su 7, que la clasificatoria mande con quién y el modo ligero (hilo quieto).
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
UA,UB,UC,UD='u-ana-0001','u-beto-0002','u-caro-0003','u-dani-0004'
def prof(c=None,ce=None):
    p={'wel':1,'coin':0,'c':dict({'games':30},**(c or {})),'ach':{},'own':{},'eq':{}}
    if ce: p['own']['ce:'+ce]=1; p['eq']['ce']=ce
    return p
# grabación en la tele: qué tarjetas están escondidas, si va la entrada juntos y en qué orden se anotan las entradas
REC='''window.__rec=[];window.__ord=[];setInterval(()=>{const d=JSON.parse(localStorage.getItem("j-entd")||"null");
  (d&&d.u||[]).forEach(k=>{if(__ord.indexOf(k)<0)__ord.push(k)});
  __rec.push({busy:__duo.DUO.busy,hide:[...document.querySelectorAll("#lteams li.ent-hide")].map(l=>l.dataset.uid),
    g:document.querySelectorAll("#duol>g.dl").length,pr:Object.values(__duo.DUO.lk).map(o=>o.pr)})},40)'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        async def tele(lite=False):
            c=await b.new_context(viewport={'width':1280,'height':720})
            if lite: await c.add_init_script("localStorage.setItem('lite','on')")
            g=await c.new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
            await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000)
            await g.dispatch_event('body','pointerdown'); await g.evaluate(REC); return g
        async def join(g,n,uid,pf,team):
            link=await g.text_content('#qrlink')
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-uid',{json.dumps(json.dumps(uid))});localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{team}"]'); return pg
        g=await tele()
        # ---- 1) el celular: con quién tiene pareja
        A=await join(g,'Ana',UA,prof({'dwm_'+UB:5,'dwm_u-otro-9999':3}),0)
        ok(await A.evaluate(f"JSON.stringify(lgDp(__pf.PF))===JSON.stringify([['{UB}','imb']])"),'Ana (5 ganadas seguidas con Beto) tiene pareja «Dupla imbatible» con él (con otro de 3 seguidas, no)')
        ok(await A.evaluate("JSON.stringify(dpClean([['ok-123','imb'],['x','imb'],['bien-1','zzz'],'nada',['bien-2','s67']]))===JSON.stringify([['ok-123','imb'],['bien-2','s67']])"),'la tele limpia lo que llega (dpClean)')
        await until(g,f"(([...__j.NH.P.values()].find(p=>p.uid==='{UA}')||{{}}).dp||[]).length===1",8000); ok(True,'la tele ya sabe con quién tiene pareja Ana')
        await g.wait_for_timeout(500)
        ok(await g.evaluate('__duo.duoPairs().length===0&&!document.querySelector("#duol>g.dl")'),'sin Beto en la sala no hay hilo')
        # ---- 2) llega Beto (con su entrada de confeti) a su mismo equipo: entrada juntos y luego la de él
        B=await join(g,'Beto',UB,prof(ce='ce_confeti'),0)
        await until(g,"__duo.duoPairs().length===1",8000)
        q=await g.evaluate("(()=>{const q=__duo.duoPairs()[0];return{k:q.k,ek:q.ek}})()")
        ok(q['k']=='imb','la tele ve la pareja (aunque Beto no la tenga anotada, basta con Ana): %s'%q)
        EK='duo|%s|%s|imb'%(UA,UB)
        await until(g,f"__ord.indexOf('{EK}')>=0",12000); ok(True,'la entrada juntos sale y se anota: %s'%EK)
        await until(g,f"__ord.some(k=>k==='{UB}|ce_confeti')",8000)
        o=await g.evaluate('__ord'); ok(o.index(EK)<o.index(UB+'|ce_confeti'),'primero sale la entrada juntos y después la de Beto: %s'%o)
        r=await g.evaluate('__rec')
        ok(any(x['busy'] and UB in x['hide'] for x in r),'mientras sale el hilo, la tarjeta de Beto (que acaba de llegar) espera escondida')
        ok(any(x['busy'] and x['pr'] and x['pr'][0] is not None and 0<x['pr'][0]<1 for x in r),'el hilo se dibuja poco a poco desde los dos lados')
        ok(not any(UB in x['hide'] for x in r[-10:]),'al final las dos tarjetas se ven')
        await g.wait_for_timeout(800)
        st=await g.evaluate('''(()=>{const s=document.querySelector("#duol"),gs=s&&s.querySelectorAll(":scope>g.dl");if(!gs||gs.length!==1)return null;
          const P=[...gs[0].querySelectorAll("path")].map(p=>p.getAttribute("d")||"");return{n:P.length,full:P.filter(d=>d.length>50).length,vis:getComputedStyle(s).display!=="none",raf:!!__duo.DUO.raf}})()''')
        ok(st and st['vis'] and st['full']>=3,'queda el hilo de luz entre sus animalitos: %s'%st)
        ok(st and st['raf'],'fuera del modo ligero el hilo se mueve (pulso que viaja)')
        await g.screenshot(path='duo_sala.png')
        # ---- 3) no se repite: se recarga la tele y sale solo el hilo, sin entrada
        await g.reload(); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.dispatch_event('body','pointerdown'); await g.evaluate(REC)
        await until(g,"__duo.duoPairs().length===1",15000); await g.wait_for_timeout(4500)
        r=await g.evaluate('__rec'); ok(not any(x['busy'] for x in r),'con la tele recargada ya no se repite la entrada juntos (se anotó)')
        ok(await g.evaluate('document.querySelectorAll("#duol>g.dl").length===1'),'pero el hilo sigue')
        # ---- 4) Beto se cambia de equipo: se quita el hilo
        await g.evaluate(f"(()=>{{const p=__j.NH.P.get('{UB}');p.team=1;__j.NH.on.players()}})()")
        await until(g,'!document.querySelector("#duol>g.dl")',4000); ok(True,'si ya no están en el mismo equipo, se quita el hilo')
        await g.evaluate(f"(()=>{{const p=__j.NH.P.get('{UB}');p.team=0;__j.NH.on.players()}})()")
        await until(g,'document.querySelectorAll("#duol>g.dl").length===1',4000); ok(True,'y regresa al juntarse otra vez')
        # ---- 5) «Seis siete»: salen con su 6 y su 7 (Caro tiene «Seis siete» con Dani)
        C=await join(g,'Caro',UC,prof({'s67_'+UD:1}),1); D=await join(g,'Dani',UD,prof(),1)
        await until(g,"[...__j.NH.P.values()].filter(p=>p.team>=0).length===4",8000)
        await until(g,"__duo.duoPairs().some(q=>q.k==='s67')",8000)
        await until(g,"__ord.some(k=>k.indexOf('duo|')===0&&k.slice(-4)==='|s67')",15000); ok(True,'«Seis siete» también salen juntos (se anota)')
        await g.wait_for_timeout(600)
        t=await g.evaluate('[...document.querySelectorAll("#duol text")].map(x=>x.textContent).sort().join(",")')
        ok('6' in t and '7' in t,'«Seis siete»: dos hebras con su «6» y su «7»: %s'%t)
        ok(await g.evaluate('document.querySelectorAll("#duol>g.dl").length===2'),'los dos hilos a la vez (una pareja en cada equipo)')
        await g.screenshot(path='duo_s67.png')
        # ---- 6) al empezar la partida se quita todo
        await g.click('#lobok'); await g.wait_for_timeout(600)
        ok(await g.evaluate('!document.querySelector("#duol>g.dl")&&!__duo.DUO.busy&&!__duo.DUO.iv'),'al empezar la partida se quita el hilo')
        # ---- la clasificatoria le manda a cada quien con quién hizo «Seis siete» (pu)
        await g.evaluate(f'''(()=>{{const G=__j.G;G.sc=[300,120];G.ri=4;G.st.p={{'{UC}':{{hits:6}},'{UD}':{{hits:7}},'{UA}':{{hits:2}},'{UB}':{{hits:1}}}};
          try{{__j.clas.clasEnd()}}catch(e){{window.__ce=String(e)}}}})()''')
        await until(C,f"(__pf.PF.c['s67_{UD}']||0)===2",8000); await until(D,f"(__pf.PF.c['s67_{UC}']||0)===1",8000)
        ok(await C.evaluate(f"__pf.PF.c.sx6===1&&!__pf.PF.c['s67_{UA}']&&!__pf.PF.c['s67_{UB}']"),'la clasificatoria le dice a Caro (6) que su pareja fue Dani (7), y a nadie más')
        ok(await D.evaluate(f"JSON.stringify(lgDp(__pf.PF))===JSON.stringify([['{UC}','s67']])"),'y desde ahí Dani también trae a Caro como pareja')
        # ---- 7) modo ligero: el hilo quieto (sin pulso) pero la entrada juntos sí sale
        g2=await tele(lite=True)
        await join(g2,'Ana',UA,prof({'dwm_'+UB:5}),0); await join(g2,'Beto',UB,prof(),0)
        EK2=EK
        await until(g2,f"__ord.indexOf('{EK2}')>=0",15000); ok(True,'en modo ligero también salen juntos')
        await g2.wait_for_timeout(1500)
        s2=await g2.evaluate('''(()=>{const gs=document.querySelectorAll("#duol>g.dl");if(gs.length!==1)return null;const pu=[...gs[0].querySelectorAll("path[stroke-dasharray]")];
          return{raf:!!__duo.DUO.raf,pul:pu.every(p=>p.style.opacity==="0"),d:[...gs[0].querySelectorAll("path")].filter(p=>(p.getAttribute("d")||"").length>50).length}})()''')
        ok(s2 and not s2['raf'] and s2['pul'] and s2['d']>=3,'en modo ligero el hilo se queda quieto (sin pulso ni cuadros de animación): %s'%s2)
        await g2.screenshot(path='duo_lite.png')
        ok(not errs,'errores %s'%errs)
        await b.close()
    print('NO PASÓ: '+'; '.join(bad) if bad else 'TODO BIEN')
asyncio.run(main())
