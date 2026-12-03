import json,numpy as np,sys,math,os
sys.path.insert(0,'.')
from skel import lines
from scipy import ndimage as nd
from skimage.morphology import skeletonize
R=json.load(open('res.json'));x0,y0,BW,BH=R['box'];W=R['W']
vis=np.load('vis.npz')
C={'body':('#5d4b9e','#42347c','#2b1d55'),'cr':('#fff0c4','#ffad33','#a8500e'),
   'hn':('#3b2e58','#281e40','#1b1033'),'bone':('#efe4ef','#c0afcc','#4a3964')}
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def pt(p):return f1(p[0]-x0)+','+f1(p[1]-y0)
def blob(id,d,sh,col):
    f,s,o=col
    return f'<clipPath id="fg-{id}"><path d="{d}"/></clipPath><path d="{d}" fill="{f}"/><path d="{sh}" fill="{s}" clip-path="url(#fg-{id})"/>'
def line(d,col,w=W):return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{f1(w)}" stroke-linejoin="round"/>'
# ---- conos limpios (púas y garras): base dentro del cuerpo, punta afilada, curva suave
def cone(base,tip,w,bend=0.):
    b=np.array(base,float);t=np.array(tip,float);dv=t-b;L=np.hypot(*dv);u=dv/L;n=np.array([-u[1],u[0]])
    bc=b-u*w*.6;L2=np.hypot(*(t-bc))
    b1,b2=bc+n*w/2,bc-n*w/2
    c1=(b1+t)/2+n*w*.12+n*bend*L2;c2=(b2+t)/2-n*w*.05+n*bend*L2
    d=f'M{pt(b1)}Q{pt(c1)} {pt(t)}Q{pt(c2)} {pt(b2)}Z'
    # sombra: la mitad del lado de abajo a la derecha
    s=1 if (n[0]+n[1])<0 else -1
    m1=bc+n*s*w*.05;cm=(m1+t)/2+n*bend*L2+n*s*w*.02
    bs=bc-n*s*w/2*1.6;cs=(bs+t)/2-n*s*w*.3+n*bend*L2
    sh=f'M{pt(m1)}Q{pt(cm)} {pt(t)}Q{pt(cs)} {pt(bs)}Z'
    return d,sh
cid=[0]
def conep(base,tip,w,bend,col,lw):
    d,sh=cone(base,tip,w,bend);cid[0]+=1
    op=d[:d.rindex('Q')];op=d[:d.index('Z')]
    return blob(f'k{cid[0]}',d,sh,col)+f'<path d="{op}" fill="none" stroke="{col[2]}" stroke-width="{f1(lw)}" stroke-linejoin="round" stroke-linecap="round"/>'
H=lambda p:(p[0]/2,p[1]/2)
SP={'back':[((791,582),(736,467),40,.04),((749,678),(674,624),36,.03),((680,888),(632,852),26,0)],
    'frill':[((1083,375),(995,347),34,.05),((1103,463),(1059,507),24,-.05)],
    'chin':[((1237,505),(1219,571),28,.05),((1286,512),(1283,565),22,0),((1323,522),(1335,588),28,-.05),((1358,505),(1390,565),24,-.06)],
    'right':[((1376,455),(1422,461),24,-.08),((1335,692),(1399,608),36,-.18),((1358,750),(1396,727),22,-.05),((1381,796),(1428,767),22,-.05)],
    'farm':[((632,873),(583,884),22,.06),((616,914),(560,920),22,.06)],
    'barm':[((1321,1086),(1286,1117),20,-.05),((1368,1101),(1345,1129),18,-.05)]}
def spikes(g):return ''.join(conep(H(b),H(t),w*.85,bd,C['hn'],W*.7) for b,t,w,bd in SP[g])
# ---- garras: a la parte donde nace
def owner(p):
    best,bk=1e9,None
    for k in ['tail','barm','bleg','torso','fleg','head','arm']:
        m=vis[k];ys,xs=np.where(m[::3,::3]);
        if len(xs)==0:continue
        d=np.min((xs*3-p[0])**2+(ys*3-p[1])**2)
        if d<best:best,bk=d,k
    return bk
CL={}
for c in R['claws']:
    b,t=np.array(c['base']),np.array(c['tip']);L=np.hypot(*(t-b));u=(t-b)/L;n=np.array([-u[1],u[0]])
    bend=float(((np.array(c['mid'])-(b+t)/2)@n)/L)*1.4
    k=owner(b);w=min(max(c['w']*1.4,9),16)
    CL.setdefault(k,[]).append(conep(b-u*2,t+u*1.5,w,bend,C['bone'],W*.62))
# garras de la mano de enfrente (a mano: la referencia las tapa con los dedos)
FH=[((790,930),(815,1050),30,.10),((848,965),(880,1062),30,.10),((700,1003),(760,1122),30,.10),((655,1062),(722,1162),28,.10)]
CL['arm']=[conep(H(b),H(t),w*.6,bd,C['bone'],W*.62) for b,t,w,bd in FH]
# ---- grietas: esqueleto con huecos chicos cerrados -> líneas largas
sk=np.load('sk.npy');sk=skeletonize(nd.binary_dilation(sk,np.ones((5,5),bool)))
L=lines(sk,minlen=22,spur=10,eps=1.8)
def owner2(P):
    best,bk=-1,None
    for k in ['tail','barm','bleg','torso','fleg','head','arm']:
        m=vis[k];nn=sum(1 for x,y in P[::2] if m[min(999,int(y)),min(999,int(x))])
        if nn>best:best,bk=nn,k
    return bk
crk={}
for P in L:
    k=owner2(P)
    if k=='head' or (k in('fleg','bleg','tail','barm') and sum(math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]) for i in range(len(P)-1))<34):continue
    crk.setdefault(k,[]).append('M'+'L'.join(pt(p) for p in P))
def cracks(k):
    if k not in crk:return ''
    d=''.join(crk[k])
    return (f'<g clip-path="url(#fg-{k})" fill="none" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="{d}" stroke="#ff7a1a" stroke-width="{f1(W*.62)}"/><path d="{d}" stroke="#ffd34a" stroke-width="{f1(W*.24)}"/></g>')
def part(k):
    p=R['parts'][k];return blob(k,p['d'],p['sh'],C['body'])+cracks(k)+line(p['d'],C['body'][2])
o=[]
c=R['cr'];o.append(blob('cr',c['d'],c['sh'],C['cr'])+line(c['d'],C['cr'][2]))
o.append(part('tail')+''.join(CL.get('tail',[])))
o.append(part('barm')+''.join(CL.get('barm',[]))+spikes('barm'))
o.append(part('bleg')+''.join(CL.get('bleg',[])))
o.append(part('torso')+''.join(CL.get('torso',[]))+spikes('back')+spikes('frill')+spikes('right')+spikes('chin'))
o.append(part('fleg')+''.join(CL.get('fleg',[])))
for i,h in enumerate(R['horns']):o.append(blob(f'h{i}',h['d'],h['sh'],C['hn'])+line(h['d'],C['hn'][2],W*.9))
o.append(part('head'))
o.append(part('arm')+spikes('farm')+''.join(CL.get('arm',[])))
HEADONLY=spikes('frill')+spikes('chin')+''.join(blob(f'h{i}',h['d'],h['sh'],C['hn'])+line(h['d'],C['hn'][2],W*.9) for i,h in enumerate(R['horns']))+part('head')
FACE0=open('face.svg').read().replace('stroke="#1e1438"','stroke="#2b1d55"');FACE=FACE0+open('hl.svg').read()
o.append(f'<g transform="translate({-x0} {-y0})">{FACE}</g>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}">'+''.join(o)+'</svg>'
open('lava.svg','w').write(svg)
open('lava_head.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}">'+HEADONLY+f'<g transform="translate({-x0} {-y0})">{FACE0}<ellipse cx="606" cy="144" rx="22" ry="7" transform="rotate(-18 606 144)" fill="#fff" opacity=".3"/></g></svg>')
# capa que brilla (para mezclar en «screen»): lo que no brilla va en negro
import re
g=svg
for c in ['#5d4b9e','#42347c','#2b1d55','#1e1438','#3b2e58','#281e40','#1b1033','#efe4ef','#c0afcc','#4a3964','#a8500e','#3a0d1a','#7a2a08']:g=g.replace(f'"{c}"','"#000"')
g=g.replace('"#fff0c4"','"#ffc85a"').replace('"#ffad33"','"#ff8a1a"')
g=re.sub(r'<g fill="#fff" opacity="\.3">.*?</g>','',g,flags=re.S)
open('lava_glow.svg','w').write(g);print(len(svg),'bytes', {k:len(v) for k,v in crk.items()})
