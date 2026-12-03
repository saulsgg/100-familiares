# Kaiju «Lava», modelo de caricatura, paso 2: calca cada clase de clases.npz (dib_clases.py) con vtracer y las apila
# como capas (de atrás para adelante): silueta, sombras, brillos, grietas, cristales, hueso y al final el contorno.
# Escribe lava.svg (cuerpo completo), lava_glow.svg (solo lo que brilla), lava_head.svg (la cabeza) y res.json (caja).
import json,re,sys,numpy as np
sys.path.insert(0,'.')
from scipy import ndimage as nd
from tr import trace
Z=np.load('clases.npz');lab=Z['lab'];fg=Z['fg'];names=list(Z['names']);K=2
def M(*ks):return np.isin(lab,[names.index(k) for k in ks])
def sm(m,s=.8):return nd.gaussian_filter(m.astype(np.float32),s)>.5
ys,xs=np.where(fg);P=10
x0,y0=int(xs.min()/K)-P,int(ys.min()/K)-P;x1,y1=int(xs.max()/K)+P,int(ys.max()/K)+P;BW,BH=x1-x0,y1-y0
def T(m,simp=.8,speck=6):return trace(sm(m),1/K,-x0,-y0,simp=simp,speck=speck,corner=60,length=3.0)[0]
# colores (los mismos que ya aprobó el dueño)
C={'base':'#463872','shad':'#33285d','deep':'#221943','hl':'#6b608e','red':'#d8441a','org':'#ff7a1a','yel':'#ffd34a',
   'corg':'#ff8a1f','camb':'#ffbf4d','ccre':'#fff2c4','cedge':'#9a3f0c','bone':'#eadfc6','bsh':'#b9a586','out':'#160e2e'}
L=[]
def lay(k,m,**kw):
    d=T(m,**kw)
    if d:L.append((k,d))
lay('base',fg,simp=1.0)
lay('shad',M('shad','deep'));lay('deep',M('deep'));lay('hl',M('hl'))
lay('org',M('org','yel'),speck=4);lay('yel',M('yel'),speck=3)
# grietas rojas delgadas: el esqueleto de las grietas del dibujo, como líneas limpias (sin los puntitos sueltos)
from skimage.morphology import skeletonize
from skel import lines
rw=nd.binary_closing(Z['rweb'],np.ones((3,3)))
hol=nd.binary_fill_holes(rw)&~rw;hl_,nh=nd.label(hol)
if nh:sz=nd.sum(hol,hl_,range(1,nh+1));rw|=np.isin(hl_,1+np.where(sz<120)[0])
sk=skeletonize(sm(rw,1.0))
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
RED=''.join('M'+'L'.join(f1(x/K-x0)+','+f1(y/K-y0) for x,y in Pl) for Pl in lines(sk,minlen=20,spur=14,eps=1.4))
lay('corg',M('corg','camb','ccre','cedge'));lay('camb',M('camb','ccre'));lay('ccre',M('ccre'))
lay('cedge',M('cedge'),speck=4)
lay('bone',M('bone','bsh'),speck=4);lay('bsh',M('bsh'),speck=4)
lay('out',M('out'),speck=4)
# ojos y boca (coordenadas de la imagen)
EY=[(658,220),(726,227)];MO=(680,288)
BL=('<radialGradient id="fg-kge"><stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffa21a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="fg-kgm"><stop offset="0" stop-color="#ffd060" stop-opacity=".8"/><stop offset=".5" stop-color="#ff6a10" stop-opacity=".45"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient>'
    '<filter id="fg-kgb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>')
def REDL(glow=True):
    return ('<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+(f'<path d="{RED}" stroke="#ff5a10" stroke-width="5" opacity=".45" filter="url(#fg-kgb)"/>' if glow else '')+
            f'<path data-k="red" d="{RED}" stroke="#e8481a" stroke-width="2.6"/><path d="{RED}" stroke="#ffb04a" stroke-width="1"/></g>')
def body(glow=True):
    o=[]
    for k,d in L:
        if k=='org' and glow:o.append(f'<path d="{d}" fill="#ff5a10" opacity=".5" filter="url(#fg-kgb)"/>')
        o.append(f'<path data-k="{k}" d="{d}" fill="{C[k]}"/>')
        if k=='hl':o.append(REDL(glow))
    # contorno de afuera parejo (como los animalitos)
    o.append(f'<path d="{L[0][1]}" fill="none" stroke="{C["out"]}" stroke-width="3.4" stroke-linejoin="round"/>')
    # ojos y boca que brillan (sin filtros: degradados que se funden)
    o.append(f'<g style="mix-blend-mode:screen"><ellipse cx="{EY[0][0]-x0}" cy="{EY[0][1]-y0}" rx="17" ry="11" transform="rotate(20 {EY[0][0]-x0} {EY[0][1]-y0})" fill="url(#fg-kge)"/>'
             f'<ellipse cx="{EY[1][0]-x0}" cy="{EY[1][1]-y0}" rx="13" ry="9" transform="rotate(-15 {EY[1][0]-x0} {EY[1][1]-y0})" fill="url(#fg-kge)"/>'
             f'<ellipse cx="{MO[0]-x0}" cy="{MO[1]-y0}" rx="58" ry="20" transform="rotate(10 {MO[0]-x0} {MO[1]-y0})" fill="url(#fg-kgm)" opacity=".75"/></g>')
    return ''.join(o)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{BL}</defs>{body()}</svg>'
open('lava.svg','w').write(svg)
# lo que brilla: grietas, cristales y ojos; lo demás en negro
GLOW={'red','org','yel','corg','camb','ccre'}
g=''.join((f'<path d="{d}" fill="{C[k]}"/>' if k in GLOW else f'<path d="{d}" fill="#000"/>')+(REDL(False) if k=='hl' else '') for k,d in L)
open('lava_glow.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}">{g}</svg>')
# cabeza con cuernos (para el aura y la burbuja): recortada a la altura del cuello
HP=[(478,20),(860,14),(860,250),(770,300),(740,338),(690,352),(645,335),(610,312),(590,285),(578,250),(570,215),(560,185),
    (540,160),(510,120),(486,70)]
hp='M'+'L'.join(f'{x-x0},{y-y0}' for x,y in HP)+'Z'
open('lava_head.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{BL}<filter id="fg-khf"><feGaussianBlur stdDeviation="7"/></filter>'
  f'<mask id="fg-khm" maskUnits="userSpaceOnUse" x="0" y="0" width="{BW}" height="{BH}"><path d="{hp}" fill="#fff" filter="url(#fg-khf)"/></mask></defs><g mask="url(#fg-khm)">{body()}</g></svg>')
json.dump({'box':[x0,y0,BW,BH],'W':8,'v':3,'head':[472-x0,-8-y0,395,395]},open('res.json','w'))
print('ok box',[x0,y0,BW,BH],len(svg),'bytes',{k:len(d) for k,d in L})
