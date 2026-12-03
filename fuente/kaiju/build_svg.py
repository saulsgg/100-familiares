import json,numpy as np,sys,math,os,re
sys.path.insert(0,'.')
from skel import lines
from scipy import ndimage as nd
from skimage.morphology import skeletonize
R=json.load(open('res.json'));x0,y0,BW,BH=R['box'];W=R['W']
vis=np.load('vis.npz')
# cuerpo: base, sombra, tono hondo (panza, bajo los brazos, cola) y contorno; cristales: orilla, brillo y centro
C={'body':('#44366f','#35295c','#251b45','#160e2e'),'cr':('#ff8a1f','#ffbf4d','#fff2c4','#9a3f0c'),
   'hn':('#2c2244','#1e1733','#100a20'),'bone':('#efe4ef','#c0afcc','#4a3964')}
BL='<filter id="fg-ksb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="fg-khb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="fg-kgb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>'
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def pt(p):return f1(p[0]-x0)+','+f1(p[1]-y0)
def blob(id,d,sh,col,dp=None):
    f,s=col[0],col[1]
    soft=' filter="url(#fg-ksb)"' if id[0]!='k' else ''
    deep=f'<path d="{dp}" fill="{col[2]}" filter="url(#fg-ksb)"/>' if dp else ''
    return f'<clipPath id="fg-{id}"><path d="{d}"/></clipPath><path d="{d}" fill="{f}"/><g clip-path="url(#fg-{id})"><path d="{sh}" fill="{s}"{soft}/>{deep}</g>'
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
            f'<path d="{d}" stroke="#ff6a10" stroke-width="{f1(W*2.6)}" opacity=".55" filter="url(#fg-kgb)"/>'
            f'<path d="{d}" stroke="#ff7a1a" stroke-width="{f1(W*.88)}"/><path d="{d}" stroke="#ffd34a" stroke-width="{f1(W*.34)}"/></g>')
def part(k):
    p=R['parts'][k];return blob(k,p['d'],p['sh'],C['body'],p.get('dp'))+cracks(k)+line(p['d'],C['body'][3])
HHL=f'<g transform="translate({-x0} {-y0})"><g data-h="horn" fill="#fff" opacity=".22" filter="url(#fg-khb)">'+open('hornhl.svg').read()+'</g></g>'
o=[]
c=R['cr'];o.append(f'<clipPath id="fg-cr"><path d="{c["d"]}"/></clipPath><path d="{c["d"]}" fill="{C["cr"][0]}"/><g clip-path="url(#fg-cr)">'
  f'<path d="{c["e1"]}" fill="{C["cr"][1]}" filter="url(#fg-khb)"/><path d="{c["e2"]}" fill="{C["cr"][2]}" filter="url(#fg-khb)"/></g>'+line(c['d'],C['cr'][3]))
o.append(part('tail')+''.join(CL.get('tail',[])))
o.append(part('barm')+''.join(CL.get('barm',[]))+spikes('barm'))
o.append(part('bleg')+''.join(CL.get('bleg',[])))
o.append(part('torso')+''.join(CL.get('torso',[]))+spikes('back')+spikes('frill')+spikes('right')+spikes('chin'))
o.append(part('fleg')+''.join(CL.get('fleg',[])))
for i,h in enumerate(R['horns']):o.append(blob(f'h{i}',h['d'],h['sh'],C['hn'])+line(h['d'],C['hn'][2],W*.9))
o.append(HHL)
o.append(part('head'))
o.append(part('arm')+spikes('farm')+''.join(CL.get('arm',[])))
HEADONLY=spikes('frill')+spikes('chin')+''.join(blob(f'h{i}',h['d'],h['sh'],C['hn'])+line(h['d'],C['hn'][2],W*.9) for i,h in enumerate(R['horns']))+HHL+part('head')
FACE0=open('face.svg').read();HL=open('hl.svg').read();FACE=FACE0+HL
o.append(f'<g transform="translate({-x0} {-y0})">{FACE}</g>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{BL}</defs>'+''.join(o)+'</svg>'
open('lava.svg','w').write(svg)
HL1=re.search(r'<g data-h="head".*?</g>',HL,re.S).group(0)
open('lava_head.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{BL}</defs>'+HEADONLY+f'<g transform="translate({-x0} {-y0})">{FACE0}{HL1}</g></svg>')
# capa que brilla (para mezclar en «screen»): lo que no brilla va en negro
g=svg
for c in list(C['body'])+list(C['hn'])+list(C['bone'])+[C['cr'][3],'#1e1438','#3a0d1a','#7a2a08','#fff']:g=g.replace(f'"{c}"','"#000"')
g=re.sub(r'<g data-h=.*?</g>','',g,flags=re.S)
open('lava_glow.svg','w').write(g);print(len(svg),'bytes', {k:len(v) for k,v in crk.items()})
