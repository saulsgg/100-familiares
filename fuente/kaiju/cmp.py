# captura de comparación: el kaiju junto a 3 animalitos, en grande y en chiquito (fondo del celular y de la tele)
import asyncio,json,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(os.path.join(HERE,'..','..'))
from playwright.async_api import async_playwright
ART=open('icon_art.svg').read();DECO=open('icon_deco.svg').read()
OUT=sys.argv[1] if len(sys.argv)>1 else 'cmp.png'
HTML='''<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#1a0b24;font:600 16px system-ui;color:#fff5f8;padding:24px}
.row{display:flex;gap:28px;align-items:flex-end;margin-bottom:26px}.c{text-align:center}.c svg{display:block}
.big svg{width:300px;height:300px}.sm svg{width:44px;height:44px}.xs svg{width:28px;height:28px}
.lbl{opacity:.7;font-size:13px;margin-top:6px}.chat{display:flex;gap:10px;align-items:center;background:#2a1238;border-radius:14px;padding:8px 14px}
.full{display:flex;gap:18px;align-items:flex-end;background:#120818;border-radius:18px;padding:16px}
</style></head><body><div class="row big" id="big"></div><div class="row sm" id="sm"></div><div class="row xs" id="xs"></div><div class="full" id="full"></div></body></html>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1240,'height':1000},device_scale_factor=1)
        await pg.goto('file://'+ROOT+'/version.js');await pg.set_content(HTML)
        await pg.add_script_tag(path=ROOT+'/avatars.js')
        await pg.evaluate('''([art,deco])=>{const a=AVM.lava;a.art=art;a.deco=deco;a.bg='#b23a2e';
          const ids=['jaguar','ajolote','cacomixtle','lava'];
          for(const [el,lb] of [['big',1],['sm',1],['xs',0]]){document.getElementById(el).innerHTML=ids.map(i=>'<div class="c">'+avSVG(i)+(lb?'<div class="lbl">'+AVM[i].n+'</div>':'')+'</div>').join('')}
          document.getElementById('xs').innerHTML='<div class="chat">'+ids.map(i=>avSVG(i)).join('')+'<span>chat</span></div>';
          document.getElementById('full').innerHTML=['jaguar','ajolote','cacomixtle'].map(i=>avSVG(i).replace('<svg','<svg style="width:150px;height:150px"')).join('')+'<img src="file://'+location.pathname+'" style="display:none">';
        }''',[ART,DECO])
        await pg.evaluate('''(p)=>{const i=document.createElement('img');i.src='file://'+p;i.style.height='380px';document.getElementById('full').appendChild(i)}''',HERE+'/lava.svg')
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT,full_page=True);await b.close()
asyncio.run(main())
