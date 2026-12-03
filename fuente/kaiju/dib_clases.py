# Kaiju «Lava», modelo de caricatura (dic 2026: el dueño mandó ref/lava_dibujo.webp, un dibujo con contorno y colores
# planos). Paso 1: recortar del fondo (degradado gris) sin el brillo borroso de los cristales y decir de qué es cada
# pixel: contorno, piel (base, sombra, honda, brillo), grietas (rojas delgadas, naranjas gruesas y su centro), cristales
# (orilla, naranja, ámbar, crema) y hueso (garras y dientes). Escribe clases.npz (a 2x) y clases.png (para revisar).
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
SRC='ref/lava_dibujo.webp';K=2
im=Image.open(SRC).convert('RGB');W0,H0=im.size
a0=np.asarray(im).astype(np.float32)
# ---- fondo: un degradado suave (se ajusta con las orillas de la imagen)
H,W=H0,W0;yy,xx=np.mgrid[0:H,0:W]
band=np.zeros((H,W),bool);band[:12]=1;band[-12:]=1;band[:,:12]=1;band[:,-12:]=1
def feats(x,y):return np.stack([np.ones_like(x),x,y,x*x,y*y,x*y,y**3],-1)
F=feats(xx/W,yy/H);bg=np.zeros_like(a0)
for c in range(3):
    co,*_=np.linalg.lstsq(F[band],a0[...,c][band],rcond=None);bg[...,c]=F@co
d=np.abs(a0-bg).max(-1)
lab,n=nd.label(d<12);ids=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]);fg=~np.isin(lab,ids[ids>0])
# brillo de los cristales: se pela desde afuera lo que se parece al fondo (la orilla café del cristal lo detiene)
mx=a0.max(-1)
for it in range(80):
    rem=fg&nd.binary_dilation(~fg)&(d<80)&(mx>40)
    if not rem.any():break
    fg&=~rem
fg=nd.binary_opening(fg,np.ones((2,2)))
# donde la piel se parece al fondo (un cuerno, la cola) el relleno se colaba por huequitos del contorno: se cierran
y_,x_=np.ogrid[-5:6,-5:6];fgc=nd.binary_fill_holes(nd.binary_closing(fg,x_*x_+y_*y_<=25,iterations=1))
fg=nd.binary_fill_holes(fg|(fgc&(d<80)))
# ---- a 2x para que las curvas salgan suaves
a=np.asarray(im.resize((W0*K,H0*K),Image.LANCZOS)).astype(np.float32)
fg=np.asarray(Image.fromarray(fg.astype(np.uint8)*255).resize((W0*K,H0*K),Image.BILINEAR))>127
R,G,B=a[...,0],a[...,1],a[...,2];V=a.max(-1);mn=a.min(-1);S=(V-mn)/np.maximum(V,1)
lum=.3*R+.59*G+.11*B
# colores de muestra del dibujo (de un k-means) y a qué clase van
REF={'out':[(10,2,10),(50,10,9)],'deep':[(35,24,45)],'shad':[(47,34,62),(76,34,50),(112,34,31)],
     'base':[(70,53,88),(98,58,80),(130,55,62),(179,85,71)],'red':[(164,65,33),(217,94,52)],'org':[(225,129,81)],
     'yel':[(244,160,63),(247,196,95),(251,230,157)],'bone':[(210,181,170),(235,225,215)],'bsh':[(140,108,106)]}
names=list(REF);cols=[];cls=[]
for i,k in enumerate(names):
    for c in REF[k]:cols.append(c);cls.append(i)
cols=np.array(cols,np.float32);cls=np.array(cls)
P=a[fg];D=((P[:,None,:]-cols[None])**2).sum(-1);L=cls[D.argmin(1)]
C=np.full(fg.shape,-1);C[fg]=L
# las grietas rojas delgadas (con su orilla roja oscura): se guardan aparte y se dibujan como líneas limpias
RW=[(164,65,33),(217,94,52)]
ri=np.array([i for i,c in enumerate(cols.astype(int).tolist()) if tuple(c) in RW])
rawred=np.zeros(fg.shape,bool);rawred[fg]=np.isin(D.argmin(1),ri)
N={k:i for i,k in enumerate(names)}
# cristales: lo cálido y grueso (las grietas son delgadas); se abre con un disco y se reconstruye dentro de lo cálido
warm=np.isin(C,[N['org'],N['yel']])
def disk(r):
    y,x=np.ogrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
core=nd.binary_opening(warm,disk(15))
cry=nd.binary_dilation(core,disk(3),iterations=0,mask=np.isin(C,[N['org'],N['yel'],N['red']]))
cry=nd.binary_propagation(core,mask=np.isin(C,[N['org'],N['yel'],N['red']]))
cry=nd.binary_fill_holes(cry|(nd.binary_dilation(cry,disk(3))&np.isin(C,[N['red'],N['out'],N['bsh']])))&fg
# hueso: lo claro y sin color; su sombra solo junto al hueso (en la piel, ese tono es un brillo)
bone=(C==N['bone'])
near=nd.binary_dilation(bone,disk(5*K))
hl=(C==N['bsh'])&~near
bsh=(C==N['bsh'])&near
# clase final
OUTC=['out','deep','shad','base','hl','red','org','yel','cedge','corg','camb','ccre','bone','bsh']
M={k:np.zeros(fg.shape,bool) for k in OUTC}
body=fg&~cry
for k in ('out','deep','shad','base','red','org','yel','bone'):M[k]=body&(C==N[k])
M['hl']=body&hl;M['bsh']=body&bsh
# grietas rojas con halo: el halo rojizo (130,55,62) ya cayó en 'base'
# dentro de los cristales: orilla (rojo/café oscuro), naranja, ámbar y crema según qué tan claro
cl=lum
M['cedge']=cry&(np.isin(C,[N['red'],N['bsh']])|((C==N['out'])&(V>30)))
M['out']|=cry&(C==N['out'])&(V<=30)
rest=cry&~M['cedge']&~M['out']
M['corg']=rest&(cl<175);M['camb']=rest&(cl>=175)&(cl<215);M['ccre']=rest&(cl>=215)
# limpiar: cada pixel se queda con la clase que más hay a su alrededor (quita el «ruido» del borde suave)
lab=np.full(fg.shape,-1,np.int16)
for i,k in enumerate(OUTC):lab[M[k]]=i
lab[fg&(lab<0)]=OUTC.index('base')
# el resplandor rojo que quedó afuera del contorno no es parte del cuerpo
for it in range(4):
    edge=fg&~nd.binary_erosion(fg)&~cry&np.isin(lab,[OUTC.index(k) for k in ('red','org','yel','hl','bsh')])
    if not edge.any():break
    fg&=~edge;lab[edge]=-1
votes=np.stack([nd.uniform_filter((lab==i).astype(np.float32),3) for i in range(len(OUTC))])
lab2=np.where(fg,votes.argmax(0),-1).astype(np.int16)
veins=nd.binary_dilation(np.isin(lab2,[OUTC.index('org'),OUTC.index('yel')]),disk(9))
rweb=rawred&fg&~cry&~veins&~nd.binary_dilation(lab2==OUTC.index('out'),disk(1))
np.savez_compressed('clases.npz',lab=lab2,fg=fg,names=np.array(OUTC),rweb=rweb)
PAL={'out':(22,14,46),'deep':(34,25,67),'shad':(51,40,93),'base':(70,56,114),'hl':(110,96,160),'red':(214,70,30),
     'org':(255,122,26),'yel':(255,211,74),'cedge':(154,63,12),'corg':(255,138,31),'camb':(255,191,77),'ccre':(255,242,196),
     'bone':(234,223,198),'bsh':(185,165,134)}
o=np.zeros(fg.shape+(3,),np.uint8);o[:]=(0,255,0)
for i,k in enumerate(OUTC):o[lab2==i]=PAL[k]
Image.fromarray(o).save('clases.png');print('ok',{k:int((lab2==i).sum()) for i,k in enumerate(OUTC)})
