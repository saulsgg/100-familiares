# Kaiju, paso 5 (ver LEEME.txt; regla del dueño: antes de mandarle algo, compararlo junto a 3 animalitos, en grande y
# en chiquito): arma una captura con la referencia y el dibujo, el icono junto al jaguar, el ajolote y el cacomixtle
# (grande, marcador y chat) y el cuerpo completo junto a ellos como se vería en la tele. Usa avatars.js tal como está
# (correr antes put_icon.py) y el <kj>.svg de aquí.
#   python3 cmp.py kj=lava out=/ruta/comparacion.png
import asyncio,os,sys,base64,io
from playwright.async_api import async_playwright
from PIL import Image
from kcfg import CFG,kj,var
KJ=kj();G=CFG[KJ];V=var();HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))
EST=open(os.path.join(HERE,KJ+'.svg')).read()
im=Image.open(os.path.join(HERE,G['ref'])).convert('RGB');bb=io.BytesIO();im.save(bb,'JPEG',quality=90)
REF='data:image/jpeg;base64,'+base64.b64encode(bb.getvalue()).decode()
def uri(s):return 'data:image/svg+xml;base64,'+base64.b64encode(s.encode()).decode()
HTML='''<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#1a0b24;font:600 18px system-ui;color:#fff5f8;padding:22px;width:1196px}
h2{margin:6px 0 12px;font-size:22px;color:#ffb627}.cols{display:flex;gap:16px}.col{flex:1;text-align:center}
.t{font-size:20px;margin-bottom:6px}.t.n{color:#1fd1c1}
.box{background:#120818;border-radius:18px;padding:12px;display:flex;justify-content:center;align-items:center;height:440px}
.box img{max-height:440px;max-width:100%}
.row{display:flex;gap:18px;align-items:flex-end;justify-content:center}.c{text-align:center}.c svg{display:block}
.big svg{width:170px;height:170px}.sm svg{width:44px;height:44px}.xs svg{width:28px;height:28px}
.chat{display:flex;gap:8px;align-items:center;background:#120818;border-radius:14px;padding:8px 12px;margin-top:10px}
.lbl{opacity:.7;font-size:13px;margin-top:4px}.panel{background:#2a1238;border-radius:18px;padding:14px;margin-top:14px}
.tv{display:flex;gap:16px;align-items:flex-end;justify-content:center;background:#120818;border-radius:18px;padding:14px}
</style></head><body><h2 id="h"></h2>
<div class="cols"><div class="col"><div class="t">Referencia</div><div class="box"><img id="r"></div></div>
<div class="col"><div class="t n">Estilo del juego</div><div class="box"><img id="n"></div></div></div>
<div class="panel"><div class="t n">Icono junto a 3 animalitos</div><div id="in"></div></div>
<div class="panel"><div class="t n">En la tele junto a los animalitos</div><div class="tv" id="tv"></div></div>
</body></html>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1240,'height':1000},device_scale_factor=2)
        await pg.goto('file://'+ROOT+'/version.js');await pg.set_content(HTML)
        await pg.evaluate('([n,r,k])=>{document.getElementById("n").src=n;document.getElementById("r").src=r;document.getElementById("h").textContent="Kaiju «"+k+"»"}',[uri(EST),REF,KJ])
        await pg.add_script_tag(path=ROOT+'/avatars.js')
        await pg.evaluate('''(k)=>{const ids=['jaguar','ajolote','cacomixtle',k];
          document.getElementById("in").innerHTML='<div class="row big">'+ids.map(i=>'<div class="c">'+avSVG(i)+'<div class="lbl">'+AVM[i].n+'</div></div>').join('')+'</div>'+
          '<div class="row" style="gap:24px"><div class="chat sm">'+ids.map(i=>avSVG(i)).join('')+'<span style="font-size:13px">marcador</span></div><div class="chat xs">'+ids.map(i=>avSVG(i)).join('')+'<span style="font-size:13px">chat</span></div></div>'}''',KJ)
        await pg.evaluate('''(u)=>{document.getElementById("tv").innerHTML=['jaguar','ajolote','cacomixtle'].map(i=>avSVG(i).replace('<svg','<svg style="width:120px;height:120px"')).join('')+'<img style="height:300px" src="'+u+'">'}''',uri(EST))
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=V.get('out',KJ+'_cmp.png'),full_page=True);await b.close()
asyncio.run(main())
