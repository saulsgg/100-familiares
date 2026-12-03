import asyncio,json,re,os,numpy as np
from PIL import Image,ImageFilter
from playwright.async_api import async_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img','kaiju')
R=json.load(open('res.json'));BW,BH=R['box'][2],R['box'][3]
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
        await shot(pg,'lava.svg',W,H,'x_body.png')
        await shot(pg,'lava_glow.svg',W,H,'x_glow.png')
        await shot(pg,'lava_head.svg',256,256,'x_head.png',' '.join(map(str,R['head'])) if 'head' in R else '452 6 300 300')
        await b.close()
asyncio.run(main())
body=Image.open('x_body.png').convert('RGBA');body.save(OUT+'/lava.webp',quality=90,method=6)
gl=Image.open('x_glow.png').convert('RGBA');gl.save(OUT+'/lava_glow.webp',quality=88,method=6)
# resplandor: la capa que brilla, borrosa y en chiquito (con orilla de 80 px a tamaño completo)
bw,bh=W//4,H//4
sm=gl.resize((bw,bh),Image.LANCZOS)
bp=Image.new('RGBA',(bw+40,bh+40),(0,0,0,0));bp.paste(sm,(20,20))
a=np.asarray(bp).astype(np.float32);rgb=a[...,:3]*(a[...,3:]/255)
lum=rgb.max(-1);al=np.clip(lum/255*1.4,0,1)*255
bl=Image.fromarray(np.dstack([np.clip(rgb/np.maximum(al[...,None]/255,1e-3),0,255),al]).astype(np.uint8),'RGBA').filter(ImageFilter.GaussianBlur(6))
bl.save(OUT+'/lava_bloom.webp',quality=80,method=6)
# luz de orilla (arriba a la izquierda), a la mitad
A=np.asarray(body.split()[3]).astype(np.float32)/255
sh=np.zeros_like(A);sh[10:,7:]=A[:-10,:-7]
rim=np.clip(A-sh,0,1)
rimI=Image.fromarray((rim*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
r=np.asarray(rimI).astype(np.float32)/255*A
col=np.zeros((H,W,4),np.uint8);col[...,0]=185;col[...,1]=205;col[...,2]=255;col[...,3]=(np.clip(r*1.6,0,1)*255).astype(np.uint8)
Image.fromarray(col,'RGBA').resize((W//2,H//2),Image.LANCZOS).save(OUT+'/lava_rim.webp',quality=82,method=6)
Image.open('x_head.png').convert('RGBA').save(OUT+'/lava_head.webp',quality=88,method=6)
print('W,H',W,H,'bloom',bl.size)
for f in sorted(os.listdir(OUT)):print(f,os.path.getsize(OUT+'/'+f))
