#!/usr/bin/env python3
"""Textura de lava que se repite sin costuras (placas de costra oscura con vetas de magma que brillan entre ellas).
Escribe img/kaiju/lava_tex.webp (la usan el letrero del robo y la entrada de Lava)."""
import numpy as np, os
from PIL import Image, ImageFilter
rng=np.random.default_rng(7)
W,H=512,256
def fbm(w,h,octs=5,seed=1):
    r=np.random.default_rng(seed);out=np.zeros((h,w));amp=1;tot=0
    for o in range(octs):
        n=2**(o+2);g=r.random((n//2+1 if False else max(2,n//2),n))
        gy,gx=g.shape;img=Image.fromarray((g*255).astype(np.uint8))
        # se repite: se agranda con la imagen en mosaico 3×3 y se recorta el centro
        big=Image.new('L',(gx*3,gy*3))
        for i in range(3):
            for j in range(3):big.paste(img,(i*gx,j*gy))
        big=big.resize((w*3,h*3),Image.BICUBIC).crop((w,h,2*w,2*h))
        out+=amp*np.asarray(big)/255.;tot+=amp;amp*=.55
    return out/tot
# placas (Voronoi en un toro para que no haya costuras)
# puntos separados entre sí (si quedan muy juntos salen rayas largas)
P=[];tries=0
while len(P)<24 and tries<20000:
    tries+=1
    q=rng.random(2)*[W,H]
    if all(min(abs(q[0]-a),W-abs(q[0]-a))**2+min(abs(q[1]-b),H-abs(q[1]-b))**2>52**2 for a,b in P):P.append(q)
P=np.array(P)
ys,xs=np.mgrid[0:H,0:W].astype(float)
nz=fbm(W,H,5,3)
xs2=xs+(nz-.5)*26;ys2=ys+(fbm(W,H,5,9)-.5)*26   # orillas onduladas, no rectas
F1=np.full((H,W),1e9);F2=np.full((H,W),1e9)
for dx in (-W,0,W):
    for dy in (-H,0,H):
        for px,py in P:
            d=np.hypot(xs2-(px+dx),ys2-(py+dy));m=d<F1
            F2=np.where(m,F1,np.minimum(F2,d));F1=np.where(m,d,F1)
seam=F2-F1
heat=np.exp(-seam/4.4)*(.45+.85*fbm(W,H,3,21)**1.2)      # vetas que brillan (unas más que otras)
rim=np.exp(-seam/14)*.26                                 # la costra se calienta cerca de la veta
hot=np.clip(fbm(W,H,2,41)*1.6-.55,0,1)**2                    # zonas más calientes (brillan desde abajo)
crust=.06+.10*fbm(W,H,6,33)+.22*hot                          # textura de la costra
h=np.clip(np.maximum(heat,rim+crust),0,1.2)
stops=[(0,(14,5,3)),(.12,(30,11,7)),(.24,(52,18,10)),(.38,(110,28,8)),(.52,(190,60,12)),(.68,(255,122,26)),(.84,(255,192,74)),(1.0,(255,246,196))]
def ramp(v):
    out=np.zeros(v.shape+(3,))
    for (a,ca),(b,cb) in zip(stops,stops[1:]):
        m=(v>=a)&(v<=b);t=((v-a)/(b-a))[m][:,None];out[m]=np.array(ca)*(1-t)+np.array(cb)*t
    out[v>1]=stops[-1][1];return out
img=Image.fromarray(ramp(h).astype(np.uint8))
# brillo suave alrededor de las vetas (como luz que sale)
gl=Image.fromarray((np.clip(heat,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))
g=np.asarray(gl)/255.;a=np.asarray(img).astype(float);a+=np.stack([g*95,g*30,g*4],-1)
img=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img','kaiju','lava_tex.webp')
img.save(p,'WEBP',quality=82);print('ok',os.path.getsize(p))
