import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
# dic 2026: «Retos» en medio de la barra del celular (con su globito) y el pase del mes con su tema: en diciembre «Pase de
# Navidad» con sus premios exclusivos en los niveles 4, 8, 12, 16, 20, 24, 27 y 30 (más el animalito que todavía no tiene
# dibujo), que se cobran solos con la animación y se ponen solos si la casilla está vacía; no se venden; en otro mes, otro tema.
import asyncio,json
from playwright.async_api import async_playwright
from tapp import until as _u
URL='http://127.0.0.1:8790/index.html'
async def until(pg,e,ms=15000):
    r=await _u(pg,e,ms)
    if not r: raise SystemExit('NO PASÓ: '+e)
bad=[]
def ok(c,msg):
    print(('ok  ' if c else 'MAL ')+msg)
    if not c: bad.append(msg)
BIG={4:'bu:bu_pnav',8:'wr:pnav',12:'ti:ti_duende',16:'fo:fo_posada',20:'au:au_pnav',24:'ce:ce_pnav',27:'hz:pnav',30:'ti:ti_pnav'}
EQ={'bu':'bu','wr':'w','ti':'t','fo':'fo','au':'a','ce':'ce','hz':'h'}
def init(day):
    return ("localStorage.setItem('ev-date','%s');localStorage.setItem('news-seen',JSON.stringify('botones-v99'));sessionStorage.setItem('spl','1')"%day)
async def unlClear(q):
    # deja de enseñar las animaciones de desbloqueo que falten (para poder seguir tocando)
    await q.evaluate('__bt.UNQ.length=0')
    for _ in range(6):
        if await q.evaluate('document.querySelector("#unl").hidden'): break
        await q.evaluate('document.querySelector("#unl").click()');await q.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script(init('2026-12-10'))
        q=await c.new_page();q.on('pageerror',lambda e:errs.append(str(e)))
        await q.goto(URL);await until(q,'window.__dia&&window.__bt',10000);await q.wait_for_timeout(1500)
        # 1) la barra: «Retos» en medio con su globito; tocarlo abre su página y queda marcado
        d=await q.evaluate('''(()=>{const B=[...document.querySelectorAll("#tabbar [data-htab]")],r=document.querySelector("#tabbar .tb-ret"),n=document.querySelector("#tbretn"),
          bb=r.querySelector(".tb-bub").getBoundingClientRect(),tb=document.querySelector("#tabbar").getBoundingClientRect();
          return {o:B.map(b=>b.dataset.htab),n:n.hidden?"":n.textContent,lbl:r.getAttribute("aria-label")||"",up:bb.top<tb.top,inv:bb.left>=0&&bb.right<=innerWidth,
            qd:!document.querySelector("#hidia").hidden,qdt:document.querySelector("#hidiat").textContent,
            top:document.querySelector("#hidia").getBoundingClientRect().top<document.querySelector(".hcards").getBoundingClientRect().top}})()''')
        ok(d['o']==['inicio','jugar','retos','tienda','perfil'],f'«Retos» va en medio de la barra {d["o"]}')
        ok(d['n'].isdigit() and int(d['n'])>=1 and 'pendiente' in d['lbl'],f'«Retos» trae su globito con lo pendiente ({d["n"]}: {d["lbl"]})')
        ok(d['up'] and d['inv'],'el botón de «Retos» sale más grande, arriba de la barra y dentro de la pantalla')
        ok(d['qd'] and d['top'] and len(d['qdt'])>3,f'en el inicio, arriba, el recordatorio de la pregunta del día ({d["qdt"]})')
        n0=int(d['n'])
        await q.click('#tabbar [data-htab=retos]');await until(q,'!document.querySelector("#dia").hidden',4000);await q.wait_for_timeout(300)
        d=await q.evaluate('({on:document.querySelector("#tabbar .tb-ret").classList.contains("on"),cur:document.querySelector("#tabbar .tb-ret").getAttribute("aria-current"),t:document.querySelector("#diat").textContent,tabs:[...document.querySelectorAll("#diatabs button")].filter(b=>!b.hidden).map(b=>b.textContent),dt:document.querySelector("#diatabs [aria-pressed=true]").dataset.dt})')
        ok(d['on'] and d['cur']=='page','mientras la página está abierta, «Retos» se marca en la barra')
        ok(d['t']=='Retos' and d['tabs'][0]=='Del día' and d['dt']=='hoy',f'la página se llama «Retos» y abre en «Del día» {d["tabs"]}')
        # 2) «Del día»: la pregunta del día (al contestarla se va el recordatorio y baja el globito), el pase en chiquito y las misiones
        d=await q.evaluate('({f:!!document.querySelector("#diabody #qdf"),ps:document.querySelector("#diabody .dia-psm")?.textContent||"",ms:document.querySelectorAll("#diabody .dia-ms li").length,sem:!!document.querySelector("#diabody [data-dtgo=sem]")})')
        ok(d['f'] and 'Pase de Navidad' in d['ps'] and d['ms']==3 and d['sem'],f'«Del día» trae la pregunta, el pase en chiquito ({d["ps"][:60]}…) y las 3 misiones')
        await q.fill('#qdi','Los tamales');await q.click('#qdf button');await q.wait_for_timeout(700);await unlClear(q)
        d=await q.evaluate('({hid:document.querySelector("#hidia").hidden,n:document.querySelector("#tbretn").hidden?0:+document.querySelector("#tbretn").textContent})')
        ok(d['hid'] and d['n']<n0,f'ya contestada, se quita el recordatorio del inicio y el globito baja ({n0} → {d["n"]})')
        await q.click('#diabody .dia-psm');await q.wait_for_timeout(300)
        ok(await q.evaluate('document.querySelector("#diatabs [aria-pressed=true]").dataset.dt==="pase"'),'tocar el pase en chiquito abre la pestaña del pase')
        # 3) diciembre = «Pase de Navidad» con sus premios
        d=await q.evaluate('''(()=>{const B=document.querySelector("#diabody");return {t:B.textContent,rw:B.querySelectorAll(".ps-trk .ps-rw").length,tag:B.querySelectorAll(".ps-trk .ps-tag").length,
          orn:!!B.querySelector(".ps-orb.orn"),cane:!!B.querySelector(".ps-bar.cane"),sil:!!B.querySelector(".ps-avi svg"),nx:!!B.querySelector(".ps-next[data-pstry]"),
          big:__dia.PASS.filter(r=>r.big).map(r=>r.l),c1:__dia.PASS[0].c,c30:__dia.PASS[29].c,est:__dia.PASS.filter(r=>r.est).map(r=>r.l)}})()''')
        ok('Pase de Navidad' in d['t'] and 'quedan 21 días' in d['t'],'diciembre es el «Pase de Navidad» y dice cuántos días quedan')
        ok(d['orn'] and d['cane'],'el nivel va en una esfera y la barra es de bastón de caramelo')
        ok(d['rw']==31 and d['tag']==9,f'la fila trae los 30 niveles (+ el animalito) y los 9 premios exclusivos marcados ({d["rw"]}, {d["tag"]})')
        ok(d['big']==[4,8,12,16,20,24,27,30],f'premios grandes en los niveles {d["big"]}')
        ok(d['c1']==60 and d['c30']==200 and d['est']==[5,10,15,20,25,30],f'fichas de {d["c1"]} a {d["c30"]} y estampa cada 5')
        for w in ['Esfera navideña','Bastón de caramelo','Duende del Tablero','Noche de posada','Luces de posada','Nevada','Reno','Leyenda del Pase de Navidad','Burrito de posada']:
            if w not in d['t']: ok(False,f'falta «{w}» en el pase')
        ok(d['sil'] and d['nx'],'el burrito del nivel 30 ya sale dibujado y el siguiente premio grande se puede ver')
        # de dónde sale cada pieza (vestidor y sets)
        d=await q.evaluate('''(()=>{const B=%s,E=%s,o=[];for(const l in B){const[k,id]=B[l].split(":"),t="🎟️ Pase de Navidad · nivel "+l+" · diciembre 2026";
          const a=cosOrigin(E[k],id,__bt.PF),s=setTxt(B[l]);if(a!==t||s!==t)o.push([B[l],a,s])}return o})()'''%(json.dumps(BIG),json.dumps(EQ)))
        ok(not d,f'cada pieza dice «🎟️ Pase de Navidad · nivel N · diciembre 2026» {d}')
        # el probador 👁 con una pieza que todavía no tienes
        await q.click('#diabody .ps-grid [data-pstry="au:au_pnav"]');await until(q,'!!document.querySelector("#vtry")',4000);await q.wait_for_timeout(400)
        d=await q.evaluate('({how:document.querySelector("#vtry .vt-how")?.textContent||"",av:document.querySelector("#vtry [data-k=new] .vt-av")?.className||""})')
        ok('Pase de Navidad · nivel 20' in d['how'] and 'aus-pnav' in d['av'],f'el aura del pase se ve en el probador ({d["how"][:70]})')
        await q.click('#vtry [data-vtx]');await q.wait_for_timeout(300)
        # en el vestidor, con candado y en su grupo («Del pase de este mes»)
        await q.click('#diax');await q.wait_for_timeout(200);await q.click('#tabbar [data-htab=perfil]');await q.wait_for_timeout(400)
        await q.click('[data-ptab=v]');await q.wait_for_timeout(300);await q.click('#vslots [data-vcat=a]');await q.wait_for_timeout(300)
        await q.click('#profeq [data-cat=a] [data-vmore]');await q.wait_for_timeout(300)
        d=await q.evaluate('({h:document.querySelector("#profeq [data-cat=a] .vc-lk").textContent,c:!!document.querySelector("#profeq [data-cat=a] .vc-lk [data-pv=au_pnav]")})')
        ok(d['c'] and 'Del pase de este mes' in d['h'],'en el vestidor el aura del pase sale con candado, en «Del pase de este mes»')
        await q.click('#tabbar [data-htab=inicio]');await q.wait_for_timeout(300)
        # 4) subir las estrellas: se cobran las fichas y la pieza, con su animación, y se pone sola si la casilla está vacía
        await q.evaluate("(()=>{const P=__bt.PF;P.own['ti:ti_pase1']=1;P.eq.t='ti_pase1';P.eq.bu='';P.eq.w='';__bt.pfSave()})()")
        c0=await q.evaluate('__bt.PF.coin')
        await q.evaluate('__bt.PF.c.pxp=(+__bt.PF.mi.pb||0)+120*4+10;__dia.check()');await q.wait_for_timeout(500)
        d=await q.evaluate('''({own:!!__bt.PF.own["bu:bu_pnav"],pp:!!__bt.PF.rw["pp:2026-12:4"],eq:__bt.PF.eq.bu,coin:__bt.PF.coin,
          unl:!document.querySelector("#unl").hidden,r:document.querySelector("#unlr").textContent,n:document.querySelector("#unln").textContent,x:document.querySelector("#unlt").textContent})''')
        ok(d['own'] and d['pp'] and d['eq']=='bu_pnav','nivel 4: la burbuja «Esfera navideña» es tuya y se puso sola (no traías burbuja)')
        e4=await q.evaluate('__dia.PASS.slice(0,4).reduce((a,r)=>a+r.c,0)')
        ok(d['coin']-c0==e4 and await q.evaluate('[1,2,3,4].every(l=>__bt.PF.rw["ps:2026-12:"+l])'),f'y se cobran las fichas de los niveles 1 a 4 (+{d["coin"]-c0} de {e4})')
        ok(d['unl'] and 'Pase de Navidad' in d['r'] and 'Esfera' in d['n'] and 'pusimos' in d['x'],f'sale la animación de desbloqueo ({d["r"]} · {d["n"]} · {d["x"]})')
        await unlClear(q)
        await q.evaluate('__bt.PF.c.pxp=(+__bt.PF.mi.pb||0)+120*12+10;__dia.check()');await q.wait_for_timeout(400)
        d=await q.evaluate('({w:__bt.PF.own["wr:pnav"],we:__bt.PF.eq.w,t:__bt.PF.own["ti:ti_duende"],te:__bt.PF.eq.t,x:document.querySelector("#unlt").textContent})')
        ok(d['w'] and d['we']=='pnav','nivel 8: las letras «Bastón de caramelo» (y se pusieron solas)')
        ok(d['t'] and d['te']=='ti_pase1','nivel 12: el título «Duende del Tablero» es tuyo pero no te quita el que traías')
        await unlClear(q)
        # en un nivel grande con estampa (el 20) primero sale el premio y después la estampa
        await q.evaluate('__bt.PF.c.pxp=(+__bt.PF.mi.pb||0)+120*19+10;__dia.check()');await q.wait_for_timeout(300);await unlClear(q)
        await q.evaluate('__bt.PF.c.pxp=(+__bt.PF.mi.pb||0)+120*20+10;__dia.check()')
        await _u(q,'document.querySelector("#unln").textContent.includes("Luces de posada")',4000)   # el nombre se va escribiendo
        d=await q.evaluate('({n:document.querySelector("#unln").textContent,r:document.querySelector("#unlr").textContent,q:__bt.UNQ.map(u=>u.id)})')
        ok('Luces de posada' in d['n'] and 'Pase de Navidad' in d['r'],f'nivel 20: primero sale el aura y después la estampa ({d["r"]} · {d["n"]} · luego {d["q"]})')
        await unlClear(q)
        await q.evaluate('__bt.PF.c.pxp=(+__bt.PF.mi.pb||0)+120*30+10;__dia.check()');await q.wait_for_timeout(400)
        d=await q.evaluate('''(()=>{const P=__bt.PF,B=%s;return {all:Object.values(B).every(k=>P.own[k]),pav:!!P.rw["pav:2026-12"],lv:__dia.plv(),
          nq:__bt.UNQ.filter(u=>u.id==="pase").length,cards:__bt.UNQ.map(u=>u.n)}})()'''%json.dumps(BIG))
        ok(d['all'] and d['lv']==30,'al nivel 30 ya tienes todas las piezas del pase')
        ok(d['pav'] and any('Burrito' in (n or '') for n in d['cards']) and await q.evaluate('!!__bt.PF.own["av:burrito"]&&avList([]).some(a=>a.id==="burrito")'),'al nivel 30 te llega el burrito de posada y sale en tus animalitos')
        # a quien llegó al nivel 30 antes de que estuviera dibujado, le llega solo
        await unlClear(q); await q.evaluate('delete __bt.PF.own["av:burrito"];__dia.check()'); await q.wait_for_timeout(300)
        ok(await q.evaluate('!!__bt.PF.own["av:burrito"]') and await _u(q,'__bt.UNQ.some(u=>u.n==="Burrito de posada")||document.querySelector("#unln").textContent.includes("Burrito")',4000),'a quien ya había llegado al nivel 30 también le llega el burrito')
        await unlClear(q)
        # se vuelve a revisar y no se cobra dos veces
        c1=await q.evaluate('__bt.PF.coin');await q.evaluate('__dia.check()');ok(await q.evaluate('__bt.PF.coin')==c1,'no se cobra dos veces')
        # 5) las piezas del pase no se venden
        d=await q.evaluate('''(()=>{const B=%s,K=new Set(Object.values(B)),o=[];for(let i=0;i<120;i++){const day=shopDay(new Date(2026,11,1+i));
          for(const u of ["","u1","u2"])shopToday(day,u).forEach(x=>{if(K.has(x.it.k+":"+x.it.id))o.push(day)})}
          __bt.shopOpen();const H=document.querySelector("#shop").innerHTML;return {o,inShop:[...K].filter(k=>H.includes('"'+k+'"'))}})()'''%json.dumps(BIG))
        ok(not d['o'] and not d['inShop'],f'las piezas del pase no salen en la tienda {d}')
        # 7) sin errores
        ok(not errs,f'errores {errs}')
        await c.close()
        # 6) en otro mes cambia el tema (y sin premios propios, los títulos de siempre)
        errs2=[]
        c=await b.new_context(viewport={'width':320,'height':640},has_touch=True)
        await c.add_init_script(init('2027-03-12'))
        q=await c.new_page();q.on('pageerror',lambda e:errs2.append(str(e)))
        await q.goto(URL);await until(q,'window.__dia&&window.__bt',10000);await q.wait_for_timeout(1200)
        # a 320 de ancho la barra no tapa lo último del inicio
        d=await q.evaluate('''(()=>{scrollTo(0,1e6);const L=[...document.querySelectorAll("#hinicio > *")].filter(e=>e.offsetParent).pop(),tb=document.querySelector("#tabbar .tb-bub").getBoundingClientRect(),t2=document.querySelector("#tabbar").getBoundingClientRect();
          return {lb:L?L.getBoundingClientRect().bottom:0,tb:tb.top,in:tb.left>=0&&tb.right<=innerWidth,w:t2.width}})()''')
        ok(d['lb']<=d['tb']+1 and d['in'],f'a 320 de ancho la barra (con «Retos» arriba) no tapa nada {d}')
        await q.click('#tabbar [data-htab=retos]');await until(q,'!document.querySelector("#dia").hidden',4000)
        await q.click('#diatabs [data-dt=pase]');await q.wait_for_timeout(300)
        d=await q.evaluate('''(()=>{const B=document.querySelector("#diabody"),b=B.querySelector(".ps-ban");return {t:B.textContent,tag:B.querySelectorAll(".ps-tag").length,orn:!!B.querySelector(".ps-orb.orn"),
          p1:b?b.style.getPropertyValue("--p1"):"",c:psTema("2027-03").c[0],big:__dia.PASS.filter(r=>r.big).length,
          ov:document.documentElement.scrollWidth<=innerWidth&&![...B.querySelectorAll("*")].some(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)&&!e.closest(".ps-trk ol")})}})()''')
        ok('Pase de Primavera' in d['t'] and d['p1']==d['c'] and not d['orn'],f'en marzo es el «Pase de Primavera» con sus colores ({d["p1"]})')
        ok(d['tag']==0 and d['big']==0 and 'Pasajero Frecuente' in d['t'],'sin premios propios: los títulos de siempre')
        ok(d['ov'],'nada se sale de la pantalla a 320')
        await q.click('#diax');await q.wait_for_timeout(200);await q.click('#tabbar [data-htab=perfil]');await q.wait_for_timeout(400)
        await q.click('[data-ptab=v]');await q.wait_for_timeout(300);await q.click('#vslots [data-vcat=a]');await q.wait_for_timeout(300)
        ok(await q.evaluate('!document.querySelector("#profeq [data-pv=au_pnav]")'),'en marzo las piezas del pase de diciembre ya no salen en el vestidor')
        ok(not errs2,f'errores {errs2}')
        await b.close()
    print('LISTO' if not bad else 'NO PASÓ: '+'; '.join(bad))
asyncio.run(main())
