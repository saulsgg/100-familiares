# Kaiju, paso 4 (ver LEEME.txt): pasa el dibujo a las imágenes de la tele (img/kaiju/<kj>*.webp): el cuerpo, lo que
# brilla, ese brillo borroso en chiquito, la luz de borde (cuando cae un rayo) y la cabeza (aura y burbuja). Al final
# escribe la línea de KAI para fuente/juego/j_kai.js (puntos en proporción de la imagen).
#   python3 export.py kj=lava
import asyncio,json,re,os,numpy as np
from PIL import Image,ImageFilter
from playwright.async_api import async_playwright
from kcfg import CFG,kj
KJ=kj();G=CFG[KJ]
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img','kaiju')
R=json.load(open(KJ+'_res.json'));BW,BH=R['box'][2],R['box'][3]
H=1100;W=round(BW*H/BH)
async def shot(pg,svgfile,w,h,out,vb=None):
    s=open(svgfile).read()
    if vb:s=re.sub(r'viewBox="[^"]+"',f'viewBox="{vb}"',s,count=1)
    s=s.replace('<svg ',f'<svg width="{w}" height="{h}" ',1)
    open('_t.svg','w').write(s)
    await pg.set_viewport_size({'width':w,'height':h})
    await pg.goto('file://'+os.path.abspath('_t.svg'));await pg.wait_for_timeout(200)
    await pg.screenshot(path=out,omit_background=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await shot(pg,KJ+'.svg',W,H,'x_body.png')
        await shot(pg,KJ+'_glow.svg',W,H,'x_glow.png')
        await shot(pg,KJ+'_head.svg',256,256,'x_head.png',' '.join(map(str,R['head'])))
        await b.close()
asyncio.run(main())
body=Image.open('x_body.png').convert('RGBA');body.save(OUT+f'/{KJ}.webp',quality=90,method=6)
gl=Image.open('x_glow.png').convert('RGBA');gl.save(OUT+f'/{KJ}_glow.webp',quality=88,method=6)
# resplandor: la capa que brilla, borrosa y en chiquito (con orilla de 80 px a tamaño completo)
bw,bh=W//4,H//4
sm=gl.resize((bw,bh),Image.LANCZOS)
bp=Image.new('RGBA',(bw+40,bh+40),(0,0,0,0));bp.paste(sm,(20,20))
a=np.asarray(bp).astype(np.float32);rgb=a[...,:3]*(a[...,3:]/255)
lum=rgb.max(-1);al=np.clip(lum/255*1.4,0,1)*255
bl=Image.fromarray(np.dstack([np.clip(rgb/np.maximum(al[...,None]/255,1e-3),0,255),al]).astype(np.uint8),'RGBA').filter(ImageFilter.GaussianBlur(6))
bl.save(OUT+f'/{KJ}_bloom.webp',quality=80,method=6)
# luz de orilla (arriba a la izquierda), a la mitad
A=np.asarray(body.split()[3]).astype(np.float32)/255
sh=np.zeros_like(A);sh[10:,7:]=A[:-10,:-7]
rim=np.clip(A-sh,0,1)
rimI=Image.fromarray((rim*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
r=np.asarray(rimI).astype(np.float32)/255*A
col=np.zeros((H,W,4),np.uint8);col[...,0]=185;col[...,1]=205;col[...,2]=255;col[...,3]=(np.clip(r*1.6,0,1)*255).astype(np.uint8)
Image.fromarray(col,'RGBA').resize((W//2,H//2),Image.LANCZOS).save(OUT+f'/{KJ}_rim.webp',quality=82,method=6)
Image.open('x_head.png').convert('RGBA').save(OUT+f'/{KJ}_head.webp',quality=88,method=6)
for f in sorted(os.listdir(OUT)):
    if f.startswith(KJ):print(f,os.path.getsize(OUT+'/'+f))
# puntos para la tele, en proporción de la imagen (la imagen es la caja escalada a W x H)
x0,y0=R['box'][0],R['box'][1];pr=lambda p:'[%.4f,%.4f]'%((p[0]-x0)/BW,(p[1]-y0)/BH);KP=G['KAI']
print(f"KAI.{KJ}: {{src:'img/kaiju/{KJ}',w:{W},h:{H},mouth:{pr(KP['mouth'])},tail:{pr(KP['tail'])},feet:[{','.join(pr(p) for p in KP['feet'])}],bl:[{bl.size[0]},{bl.size[1]},80]}}")
