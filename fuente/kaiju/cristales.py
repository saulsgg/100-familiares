# Los cristales que se encienden uno por uno (regla del dueño, dic 2026: la cabeza sale como sombra y solo brillan los
# ojos y los cristales). Después de asoma.py:
#   python3 cristales.py kj=lava      escribe img/kaiju/<kj>_h_{neck,top}_c.webp (solo los cristales, sin el cuerpo negro)
#                                     e imprime la línea cr: de KAI (j_kai.js): [pieza(0 cuello, 1 cabeza), x0, y0, x1, y1]
# Los cuadros de cada cristal van en PEEK['crys'] de kcfg.py (coordenadas del svg, en orden de la cola a la cabeza).
import os,sys,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kcfg
KJ=kcfg.kj();C=kcfg.CFG[KJ];P=C['PEEK']
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));OUT=ROOT+'/img/kaiju'
import json,re
# el recuadro de las piezas (el mismo que imprime asoma.py en hd:box)
js=open(ROOT+'/fuente/juego/j_kai.js').read();B=json.loads(re.search(r"box:(\[[^\]]+\])",js).group(1))
pad=6;L=[]
for nm,ix in (('neck',0),('top',1)):
    im=np.array(Image.open(f'{OUT}/{KJ}_h_{nm}_g.webp').convert('RGBA')).astype(float);ih,iw=im.shape[:2]
    keep=np.zeros((ih,iw),bool)
    for c in P['crys']:
        if c[0]!=nm:continue
        x0=int((c[1]-B[0])*iw/B[2])-pad;x1=int((c[3]-B[0])*iw/B[2])+pad;y0=int((c[2]-B[1])*ih/B[3])-pad;y1=int((c[4]-B[1])*ih/B[3])+pad
        keep[max(0,y0):y1,max(0,x0):x1]=True
    br=im[...,:3].max(-1);a=im[...,3]/255*np.clip((br-55)/70,0,1)*keep
    out=im.copy();out[...,3]=a*255
    Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(f'{OUT}/{KJ}_h_{nm}_c.webp',lossless=False,quality=88,method=6)
for c in P['crys']:L.append([0 if c[0]=='neck' else 1]+list(c[1:]))
print('cr:'+json.dumps(L).replace(' ',''))
