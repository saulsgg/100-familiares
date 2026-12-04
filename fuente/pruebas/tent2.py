import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# Arreglo de dic 2026: al 1.° de noviembre no le salía su entrada de Lava. La tele anotaba «ya se le hizo» en cuanto
# llegaba, aunque nadie la viera: si la tele se recargaba (al actualizarse sola) o se abría con su celular ya conectado,
# la entrada se cortaba y ya no volvía a salir; y si ya en la sala se cambiaba de entrada, la nueva no salía.
# Ahora: se anota «uid|entrada» solo cuando de verdad terminó de verse, ninguna sale antes de que la tele esté lista
# (2.5 s abierta, visible y sin el aviso del sonido o ya con 15 s) y una entrada nueva sí sale.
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
SET=['av:lava','au:au_kaiju','wr:kaiju','bu:bu_kaiju','ce:ce_kaiju','pw:lava_st','pw:lava_mv','pw:lava_cl']
def campeon(ce='ce_kaiju'):
    own={k:1 for k in SET};own['ce:ce_confeti']=1
    return {'wel':1,'coin':0,'c':{'games':20},'ach':{},'own':own,'tp':{'2026-11':1},
            'eq':{'a':'au_kaiju','w':'kaiju','bu':'bu_kaiju','ce':ce,'pw':{'st':'lava_st','mv':'lava_mv','cl':'lava_cl'}}}
REC='''window.__rec=[];window.__t0=performance.now();setInterval(()=>{const q=s=>document.querySelectorAll(s).length;
  __rec.push({t:Math.round(performance.now()),lvb:q('.fx-lvb'),c:q('.ent-c'),busy:ENTQ.busy})},50)'''
ENTD='JSON.parse(localStorage.getItem("j-entd")||"null")'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        g=await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); g.on('pageerror',lambda e:errs.append('tele '+str(e)))
        await g.goto('http://127.0.0.1:8790/juego.html?modo=celulares&nueva=1'); await until(g,'__j.NH.net&&__j.NH.net.up',10000); link=await g.text_content('#qrlink')
        await g.dispatch_event('body','pointerdown'); await g.evaluate(REC)
        async def join(n,pf,team):
            c=await b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=await c.new_page(); pg.on('pageerror',lambda e,n=n:errs.append(n+' '+str(e)))
            await pg.add_init_script(f"if(!sessionStorage.getItem('x')){{sessionStorage.setItem('x',1);localStorage.setItem('bt-prof',{json.dumps(json.dumps(pf))});localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}}")
            await pg.goto('http://'+link); await pg.fill('#pname',n); await pg.click('#joinf .big'); await until(pg,'!document.querySelector("#pick").hidden',15000)
            await pg.click(f'#pteams [data-t="{team}"]'); return pg
        # ---- 1) llega con otra entrada (confeti) y ya en la sala se pone la de Lava: le sale la de Lava
        hugo=await join('Hugo',campeon('ce_confeti'),1)
        await until(g,'__rec.some(x=>x.c>0)',6000); await g.wait_for_timeout(1500)
        d=await g.evaluate(ENTD); ok(d and any(x.endswith('|ce_confeti') for x in d['u']),'su primera entrada sale y queda anotada con cuál era: %s'%(d and d['u']))
        await g.evaluate('__rec.length=0')
        await hugo.evaluate("()=>{__pf.PF.eq.ce='ce_kaiju';__bt.meSend()}")
        await until(g,'__rec.some(x=>x.lvb>0)',6000)
        ok(True,'se cambia a la de Lava estando en la sala: sí le sale')
        mid=await g.evaluate(ENTD); ok(not any(x.endswith('|ce_kaiju') for x in mid['u']),'mientras se ve, todavía no se anota')
        await until(g,'!ENTQ.busy&&!document.querySelector(".fx-lvb")',8000); await g.wait_for_timeout(300)
        d=await g.evaluate(ENTD); ok(any(x.endswith('|ce_kaiju') for x in d['u']),'al terminar sí se anota')
        await g.evaluate('__rec.length=0'); await hugo.evaluate("()=>__bt.meSend()"); await g.wait_for_timeout(1500)
        ok(not any(x['lvb'] for x in await g.evaluate('__rec')),'y no se repite (aunque su celular vuelva a mandar lo que trae puesto)')
        # ---- 2) la tele se recarga a media entrada (como al actualizarse sola): la entrada se repite cuando la tele ya está lista
        caro=await join('Caro',campeon(),0)
        await until(g,'!!document.querySelector("#lteams li[data-fxlv]")',8000); await g.wait_for_timeout(400)
        await g.reload(); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate(REC)
        await until(g,'__ent.nhPlayers().some(p=>p.name==="Caro"&&p.team===0)',10000)
        await g.wait_for_timeout(1200)
        ok(not any(x['lvb'] for x in await g.evaluate('__rec')),'al abrirse la tele todavía no sale (nadie la vería)')
        ok(await g.evaluate('!__ent.entTvReady()'),'(la tele todavía no está lista: recién abierta o con el aviso del sonido)')
        await g.dispatch_event('body','pointerdown')
        await until(g,'__rec.some(x=>x.lvb>0)',6000); ok(True,'ya lista la tele, la entrada que se cortó vuelve a salir')
        await until(g,'!ENTQ.busy&&!document.querySelector(".fx-lvb")',8000); await g.wait_for_timeout(300)
        d=await g.evaluate(ENTD); ok(sum(1 for x in d['u'] if x.endswith('|ce_kaiju'))==2,'y ahora sí queda anotada: %s'%d['u'])
        # ---- 3) si nadie toca la tele (aviso del sonido), a los 15 s sale de todos modos
        await g.evaluate('(()=>{const d=JSON.parse(localStorage.getItem("j-entd"));d.u=d.u.filter(x=>x.indexOf("|ce_kaiju")<0);localStorage.setItem("j-entd",JSON.stringify(d))})()')
        await g.reload(); await until(g,'__j.NH.net&&__j.NH.net.up',10000); await g.evaluate(REC)
        await until(g,'__rec.some(x=>x.lvb>0)',25000)
        t=await g.evaluate('__rec.find(x=>x.lvb>0).t'); snd=await g.evaluate('!document.getElementById("sndg").hidden')
        ok(t>14000 if snd else t>2500,'sin tocar la tele sale cuando ya lleva un rato abierta (%d ms; aviso del sonido: %s)'%(t,snd))
        await b.close()
        ok(not errs,'sin errores: %s'%errs)
        print('errores',errs)
    if bad: print('NO PASÓ:',bad)
asyncio.run(main())
