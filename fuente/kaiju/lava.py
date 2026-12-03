# Kaiju «Lava» a vector: calcado (vtracer) de la imagen de Gemini + limpieza a mano
import sys,json,numpy as np,math
sys.path.insert(0,'.')
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from tr import trace
im=np.asarray(Image.open('ref/lava_gemini.jpg').convert('RGB').resize((1000,1000),Image.LANCZOS)).astype(np.float32)/255
V=im.max(-1)
M=np.load('masks.npz')
def half(m):return np.asarray(Image.fromarray(m.astype(np.uint8)*255).resize((1000,1000),Image.BILINEAR))>127
A,cr,bone=half(M['A']),half(M['cr']),half(M['bone'])
def disk(k):
    y,x=np.ogrid[-k:k+1,-k:k+1];return x*x+y*y<=k*k
def smooth(m,s,t=.5):return nd.gaussian_filter(m.astype(np.float32),s)>t
def keep(m,amin):
    l,n=nd.label(m)
    if n==0:return m
    sz=nd.sum(m,l,range(1,n+1));ok=np.zeros(n+1,bool);ok[1:]=sz>=amin;return ok[l]
def poly(P,sc=.5):
    I=Image.new('L',(1000,1000),0);ImageDraw.Draw(I).polygon([(x*sc,y*sc) for x,y in P],fill=255);return np.asarray(I)>0
def shift(m,dx,dy):
    o=np.zeros_like(m);h,w=m.shape;dx,dy=int(round(dx)),int(round(dy))
    o[max(0,dy):h+min(0,dy),max(0,dx):w+min(0,dx)]=m[max(0,-dy):h+min(0,-dy),max(0,-dx):w+min(0,-dx)];return o
W=8
# ---------- cuernos: la silueta dentro de cada zona (la base se corta a mano)
HP=[[(900,0),(1060,0),(1100,200),(1140,245),(1105,340),(1040,330),(900,250)],
    [(1090,120),(1160,120),(1215,230),(1205,262),(1150,262),(1110,215)],
    [(1300,150),(1380,150),(1350,240),(1335,290),(1280,280),(1300,230)],
    [(1395,270),(1660,100),(1660,360),(1420,370),(1405,368)]]
horns=[smooth(A&poly(P),1.2) for P in HP]
hornAll=np.any(horns,axis=0)
# ---------- cuerpo: sin cristales ni cuernos, y sin las puntitas delgadas (las púas y garras se dibujan limpias)
B=A&~cr&~hornAll&~nd.binary_dilation(bone,disk(2))
B=nd.binary_opening(B,disk(6))|(B&nd.binary_dilation(nd.binary_opening(B,disk(6)),disk(2)))
B=smooth(nd.binary_opening(B,disk(5)),1.5);B=keep(B,5000)
# ---------- partes (coordenadas de la imagen original)
PART={
 'arm':[(600,950),(606,889),(626,848),(645,800),(700,775),(800,788),(872,806),(892,850),(880,900),(850,935),(865,982),(845,992),(805,968),(785,975),(760,990),(735,1000),(713,1008),(690,1030),(670,1062),(650,1070),(632,1052),(612,1008)],
 'head':[(1085,240),(1470,180),(1470,470),(1400,470),(1360,505),(1300,535),(1230,542),(1150,522),(1090,475),(1075,400)],
 'fleg':[(615,1190),(700,1172),(780,1200),(842,1255),(858,1340),(856,1440),(830,1560),(790,1660),(760,1740),(800,1990),(300,1990),(380,1780),(470,1760),(535,1700),(550,1600),(565,1500),(580,1400),(600,1300)],
 'bleg':[(1060,1340),(1150,1280),(1250,1230),(1330,1180),(1420,1170),(1540,1250),(1600,1500),(1750,1800),(1750,1990),(1170,1990),(1185,1800),(1205,1600),(1170,1520),(1110,1440)],
 'barm':[(1295,850),(1800,850),(1800,1300),(1400,1300),(1330,1140),(1278,1085),(1298,1000),(1300,920)],
 'tail':[(0,1100),(640,1100),(640,1180),(615,1200),(600,1300),(580,1400),(565,1500),(550,1600),(535,1700),(470,1760),(300,1800),(0,1800)],
}
PRI=['arm','head','fleg','bleg','barm','tail']
Z=['tail','barm','bleg','torso','fleg','head','arm']
vis={};left=B.copy()
for k in PRI:
    m=left&poly(PART[k]);vis[k]=m;left=left&~m
vis['torso']=left
for k in list(vis):
    m=vis[k];l,n=nd.label(m)
    if n>1:
        sz=nd.sum(m,l,range(1,n+1));big=np.zeros(n+1,bool);big[1:]=sz>=max(300,sz.max()*.06);vis[k]=big[l]
vis['torso']|=B&~np.any([vis[k] for k in vis],axis=0)
for k in vis:vis[k]=smooth(vis[k],1.2)&B
def front(k):
    i=Z.index(k);return np.any([vis[j] for j in Z[i+1:]],axis=0) if i<len(Z)-1 else np.zeros_like(A)
x0,y0,x1,y1=Image.fromarray(A.astype(np.uint8)).getbbox();P=W+6;x0-=P;y0-=P;x1+=P;y1+=P
res={'W':W,'box':[x0,y0,x1-x0,y1-y0],'parts':{}}
SHK={'tail':(9,15),'barm':(8,13),'bleg':(18,26),'torso':(30,40),'fleg':(18,28),'head':(16,22),'arm':(12,18)}
DM={};SHM={}
for k in Z:
    m=vis[k];dm=smooth(m|(nd.binary_dilation(m,disk(W))&front(k)),1.0);DM[k]=dm
    sh=dm&~shift(dm,-SHK[k][0],-SHK[k][1]);sh=smooth(sh,3,.5);sh=keep(sh,80)
    SHM[k]=nd.binary_dilation(sh,disk(3))&nd.binary_dilation(dm,disk(6))
    res['parts'][k]={'d':trace(dm,1,-x0,-y0,simp=1.0)[0],'sh':trace(nd.binary_dilation(sh,disk(3))&nd.binary_dilation(dm,disk(6)),1,-x0,-y0,simp=1.0)[0]}
# cuernos (detrás de la cabeza: se meten un poco debajo)
res['horns']=[];HD=[];HS=[]
for h in horns:
    dm=smooth(h|(nd.binary_dilation(h,disk(W+2))&DM['head']),1.0)
    sh=dm&~shift(dm,-4,-6);sh=smooth(sh,1.5)
    HD.append(dm);HS.append(nd.binary_dilation(sh,disk(1)))
    res['horns'].append({'d':trace(dm,1,-x0,-y0,simp=.8,speck=8)[0],'sh':trace(nd.binary_dilation(sh,disk(1)),1,-x0,-y0,simp=.8,speck=8)[0]})
# cristales
crd=smooth(cr|(nd.binary_dilation(cr,disk(W))&A),1.0)
S_=np.where(V>0,(V-im.min(-1))/np.maximum(V,1e-6),0)
war=smooth(half(M['cr'])&(S_>0.55),4,.5)&cr;war=keep(war,150)
csh=smooth(crd&~shift(crd,-7,-9),2.0)|nd.binary_dilation(war,disk(2))
res['cr']={'d':trace(crd,1,-x0,-y0)[0],'sh':trace(csh,1,-x0,-y0)[0]}
# garras: cada pedazo de hueso -> cono curvo limpio (punta lejos del cuerpo)
core=nd.binary_opening(B,disk(10));dist=nd.distance_transform_edt(~core)
l,n=nd.label(nd.binary_dilation(half(M['bone']),disk(1)))
cl=[]
for i in range(1,n+1):
    ys,xs=np.where(l==i)
    if len(xs)<30:continue
    pts=np.c_[xs,ys].astype(float);c=pts.mean(0);u,s,vt=np.linalg.svd(pts-c,full_matrices=False);ax=vt[0]
    t=(pts-c)@ax;pa,pb=c+ax*t.min(),c+ax*t.max()
    da=dist[int(min(999,max(0,pa[1]))),int(min(999,max(0,pa[0])))];db=dist[int(min(999,max(0,pb[1]))),int(min(999,max(0,pb[0])))]
    tip,base=(pa,pb) if da>db else (pb,pa)
    wid=max(5.,4*math.sqrt(s[1]**2/len(xs)))
    # cuánto se curva: el punto medio real contra la recta
    mid=pts[np.argsort(np.abs((pts-c)@ax))[:max(3,len(pts)//10)]].mean(0)
    cl.append({'tip':tip.tolist(),'base':base.tolist(),'w':wid,'mid':mid.tolist()})
res['claws']=cl

# ---------- acabado: tono más oscuro (panza, bajo los brazos, cola, bajo la quijada) y cristales que brillan por dentro
def cast(src,dst,dx,dy):return dst&shift(src,dx,dy)&~src
DEEP={}
DEEP['torso']=cast(DM['arm'],DM['torso'],10,18)|cast(DM['head'],DM['torso'],4,18)|(DM['torso']&(np.mgrid[0:1000,0:1000][0]>688))|(DM['torso']&nd.binary_dilation(DM['barm'],disk(14)))
DEEP['tail']=(DM['tail']&~shift(DM['tail'],-2,-15))|(DM['tail']&nd.binary_dilation(DM['fleg'],disk(26)))
DEEP['barm']=DM['barm']&~shift(DM['barm'],0,-11)
DEEP['bleg']=cast(DM['torso'],DM['bleg'],6,16)
DEEP['fleg']=cast(DM['arm'],DM['fleg'],8,16)
for k in list(DEEP):
    m=smooth(DEEP[k]&DM[k],2.5,.5);m=keep(m,70);DEEP[k]=nd.binary_dilation(m,disk(2))&nd.binary_dilation(DM[k],disk(5))
    res['parts'][k]['dp']=trace(DEEP[k],1,-x0,-y0,simp=1.2)[0]
crv=cr&A
ce1=smooth(nd.binary_erosion(crd,disk(10)),1.5);ce1=keep(ce1,40)
ce2=smooth(nd.binary_erosion(crd,disk(19)),1.5);ce2=keep(ce2,30)
res['cr']['e1']=trace(ce1,1,-x0,-y0,simp=1.0,speck=8)[0];res['cr']['e2']=trace(ce2,1,-x0,-y0,simp=1.0,speck=8)[0]
json.dump(res,open('res.json','w'))
np.savez_compressed('vis.npz',**vis,cr=cr,A=A,B=B)
np.savez_compressed('draw.npz',**{'d_'+k:v for k,v in DM.items()},**{'s_'+k:v for k,v in SHM.items()},**{f'hd{i}':v for i,v in enumerate(HD)},**{f'hs{i}':v for i,v in enumerate(HS)},**{'p_'+k:v for k,v in DEEP.items()},crd=crd,csh=csh,ce1=ce1,ce2=ce2)
print('ok',res['box'],len(cl),'garras')
