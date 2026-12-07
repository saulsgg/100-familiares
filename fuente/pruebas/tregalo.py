"""Regalar sets (dic 2026). Revisa:
- el panel del creador arma solo la lista de sets (los de regalo y los de temporada, p. ej. «Kaiju volcán») y trae el mensaje;
- al llegar un set de regalo con mensaje, el celular enseña la caja de regalo: se abre al tocarla, dice el mensaje y las
  piezas, «✨ Ponérmelo todo» pone cada pieza en su casilla (también los poderes y el animalito) y «🎬 Ver el set» abre la
  vitrina del set (juego.html?vit=…&vitsolo=1) sin abrir sala ni conectarse ni tocar la llave del celular (bt-key); ✕ la cierra;
- si llegan dos sets, sale una caja después de la otra; sin mensaje no sale el recuadro del mensaje;
- en el vestidor sale «Mis sets» con el botón de la vitrina de cada set completo que tienes.
FOTOS=1 guarda capturas (FOTOS_DIR)."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
CHROME={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from pinprueba import PIN,CRE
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
FOTOS=os.environ.get('FOTOS');OUT=os.environ.get('FOTOS_DIR',HERE)
async def foto(pg,n):
    if FOTOS: await pg.screenshot(path=os.path.join(OUT,n))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
        errs=[]
        c=await b.new_context(viewport={'width':390,'height':844},has_touch=True)
        await c.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('bt-key',JSON.stringify({code:'ABCD',k:'llavedelcelular'}));localStorage.setItem('bt-prof',JSON.stringify({wel:1,coin:0,nm:'Caro',comp:{r1:1},c:{games:10,hits:40,bz:9,ones:5,wins:4,steals:2},ach:{},own:{},eq:{}}));localStorage.setItem('news-seen',JSON.stringify('botones-v99'))}")
        q=await c.new_page();q.on('pageerror',lambda e:errs.append('cel '+str(e)))
        await q.goto('http://127.0.0.1:8790/index.html');await until(q,'window.__bt&&window.giftSets',10000);await q.wait_for_timeout(1500)
        # ===== el panel del creador =====
        r=await q.evaluate("[[...document.querySelectorAll('#csets option')].map(o=>o.value),!!document.querySelector('#csetf #csetm')]")
        ok(all(k in r[0] for k in ['papu','capri','tp202611']) and r[1],'el panel arma solo la lista de sets (también «Kaiju volcán») y trae el mensaje: %s'%r)
        r=await q.evaluate("(()=>{const S=giftSet('tp202611');return[S.n,S.vit,S.items.length,giftPiece('au:au_papu').n,giftPiece('pw:lava_mv').n,giftPiece('av:lava').cat]})()")
        ok(r[0]=='Kaiju volcán' and r[1]=='lava' and r[2]==8 and r[3]=='Implante de neón' and r[4]=='Corona de magma' and r[5]=='Animalito','el set de temporada y los nombres de sus piezas: %s'%r)
        # ===== llega un set con mensaje: la caja =====
        await q.evaluate("__bt.regGive([{id:'g1',f:0,a:['settp202611'],m:'¡Felicidades, campeona! Te lo ganaste',t:1}])")
        await until(q,"!!document.querySelector('#gbox .gb-box')",5000)
        r=await q.evaluate("(()=>{const S=giftSet('tp202611');return[S.items.every(k=>__bt.PF.own[k]),!document.querySelector('#gbox .gb-open').hidden]})()")
        ok(r==[True,False],'llega en una caja cerrada y ya trae todas sus piezas: %s'%r)
        await foto(q,'regalo_caja.png')
        await q.click('#gbox .gb-box');await until(q,"!document.querySelector('#gbox .gb-open').hidden",3000);await q.wait_for_timeout(900)
        r=await q.evaluate("[document.querySelector('#gbox .gb-msg').textContent,document.querySelectorAll('#gbox .gb-list li').length,document.querySelector('#gbox h3').textContent,!!document.querySelector('#gbox [data-gb=vit]'),!!document.querySelector('#gbox [data-gb=wear]')]")
        ok('Felicidades, campeona' in r[0] and r[1]==8 and 'Kaiju volcán' in r[2] and r[3] and r[4],'al tocarla se abre: el mensaje, sus 8 piezas y los botones: %s'%r)
        await foto(q,'regalo_abierta.png')
        await q.click('#gbox [data-gb=wear]');await q.wait_for_timeout(500)
        r=await q.evaluate("(()=>{const e=__bt.PF.eq,pw=e.pw||{};return[e.a,e.w,e.bu,e.ce,pw.st,pw.mv,pw.cl,__bt.P.av]})()")
        ok(r==['au_kaiju','kaiju','bu_kaiju','ce_kaiju','lava_st','lava_mv','lava_cl','lava'],'«Ponérmelo todo» pone cada pieza en su casilla, sus poderes y el animalito: %s'%r)
        # ===== la vitrina del set =====
        await q.click('#gbox [data-gb=vit]')
        await until(q,"!!document.querySelector('#gvit iframe')",3000)
        ok('vit=lava&vitsolo=1' in (await q.evaluate("document.querySelector('#gvit iframe').getAttribute('src')")),'«🎬 Ver el set» abre la vitrina del set (vitsolo)')
        fr=None
        for i in range(60):
            fr=next((f for f in q.frames if 'vitsolo=1' in f.url),None)
            if fr:
                try:
                    if await fr.evaluate("!!document.querySelector('#vit')"): break
                except Exception: pass
            await q.wait_for_timeout(250)
        ok(fr is not None and await fr.evaluate("!!document.querySelector('#vit')"),'la vitrina empieza sola')
        await q.wait_for_timeout(1500)
        r=await fr.evaluate("[!!(__j.NH.net),__j.NH.code||'',localStorage.getItem('bt-hkey')]")
        ok(r==[False,'',None],'la vitrina sola no abre sala, no se conecta ni guarda llave: %s'%r)
        ok(json.loads(await q.evaluate("localStorage.getItem('bt-key')"))=={'code':'ABCD','k':'llavedelcelular'},'y la llave del celular (bt-key) sigue igual')
        ok(await q.evaluate("document.querySelector('#gvit').classList.contains('rot')"),'con el celular derecho la vitrina va acostada (para girarlo)')
        await foto(q,'regalo_vitrina.png')
        ok(await fr.evaluate("getComputedStyle(document.querySelector('.vt-x')).display=='none'"),'la vitrina del celular no repite la ✕ (va afuera)')
        await fr.evaluate("document.querySelector('.vt-x').click()");await until(q,"!document.querySelector('#gvit')",3000)
        ok(True,'al cerrarse la vitrina adentro, el celular quita la ventanita y regresa a la caja')
        await q.click('#gbox [data-gb=x]');await until(q,"!document.querySelector('#gbox')",3000)
        # ===== dos sets a la vez, sin mensaje =====
        await q.evaluate("__bt.regGive([{id:'g2',f:0,a:['setpapu','setcapri'],t:1}])")
        await until(q,"!!document.querySelector('#gbox')",5000)
        n1=await q.evaluate("document.querySelector('#gbox').getAttribute('aria-label')")
        await q.click('#gbox .gb-box');await until(q,"!document.querySelector('#gbox .gb-open').hidden",3000)
        ok(await q.evaluate("!document.querySelector('#gbox .gb-msg')"),'sin mensaje no sale el recuadro del mensaje')
        await q.click('#gbox [data-gb=x]');await q.wait_for_timeout(400)
        await until(q,"!!document.querySelector('#gbox')",5000)
        n2=await q.evaluate("document.querySelector('#gbox').getAttribute('aria-label')")
        ok('Papupistan' in n1 and 'Caprini' in n2,'dos sets: una caja y luego la otra (%s / %s)'%(n1,n2))
        await q.click('#gbox .gb-box');await q.wait_for_timeout(900);await q.click('#gbox [data-gb=x]');await q.wait_for_timeout(500)
        # ===== el vestidor: «Mis sets» =====
        await q.evaluate('__bt.profOpen()');await q.wait_for_timeout(400);await q.click('#prof [data-ptab=v]');await q.wait_for_timeout(800)
        r=await q.evaluate("[...document.querySelectorAll('#vtools [data-vt=vit]')].map(b=>b.dataset.v)")
        ok(sorted(r)==['capri','lava','papu'],'en el vestidor, «Mis sets» trae la vitrina de cada set completo: %s'%r)
        await q.click('#vtools [data-vt=vit][data-v=capri]');await until(q,"!!document.querySelector('#gvit iframe')",3000)
        ok('vit=capri' in (await q.evaluate("document.querySelector('#gvit iframe').getAttribute('src')")),'y abre la de ese set')
        await q.click('#gvit .gv-x');await until(q,"!document.querySelector('#gvit')",3000)
        ok(not errs,'errores %s'%errs[:5])
        print('errores',errs[:5])
        await b.close()
    if bad: print('NO PASÓ:',len(bad))
asyncio.run(main())
