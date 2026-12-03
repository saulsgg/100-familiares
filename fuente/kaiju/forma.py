# Kaiju «Lava», paso 2 (dic 2026): las partes salen de las curvas dibujadas a mano sobre la referencia (curvas.py),
# con la anatomía marcada: sombras de pectorales y abdomen, cintura, muslo/rodilla, bíceps/antebrazo, dedos.
# Escribe res.json (lo usa build_svg.py) y draw.npz (máscaras para icon.py). Los cristales de la espalda siguen
# saliendo de la referencia (masks.npz).
import sys,json,math,numpy as np
sys.path.insert(0,'.')
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from tr import trace
from curvas import P,HORNS,FOLD,CRK,TCR,CLAW,crs,bez,mask
W=8
BOX=[32,14,821,974];x0,y0=BOX[:2]
def disk(k):
    y,x=np.ogrid[-k:k+1,-k:k+1];return x*x+y*y<=k*k
def smooth(m,s,t=.5):return nd.gaussian_filter(m.astype(np.float32),s)>t
def keep(m,amin):
    l,n=nd.label(m)
    if n==0:return m
    sz=nd.sum(m,l,range(1,n+1));ok=np.zeros(n+1,bool);ok[1:]=sz>=amin;return ok[l]
def shift(m,dx,dy):
    o=np.zeros_like(m);h,w=m.shape;dx,dy=int(round(dx)),int(round(dy))
    o[max(0,dy):h+min(0,dy),max(0,dx):w+min(0,dx)]=m[max(0,-dy):h+min(0,-dy),max(0,-dx):w+min(0,-dx)];return o
def band(L,w,dx=0,dy=0):
    I=Image.new('L',(2000,2000),0);ImageDraw.Draw(I).line([((x+dx)*2,(y+dy)*2) for x,y in crs(L,False)],fill=255,width=int(w*2),joint='curve')
    return np.asarray(I.resize((1000,1000),Image.BILINEAR))>127
def under(m,dx,dy):return shift(m,dx,dy)&~m
yy,xx=np.mgrid[0:1000,0:1000]
Z=['tail','barm','bleg','torso','fleg','head','jaw','arm','hand']
M={k:mask(P[k]) for k in Z}
T=lambda m,s=1.0,sp=12:trace(m,1,-x0,-y0,simp=s,speck=sp)[0]
res={'W':W,'box':BOX,'parts':{},'v':2}
# ---------- sombras (tono 2) y tono hondo (tono 3) de cada parte
SHK={'hand':(6,10),'tail':(6,12),'barm':(7,12),'bleg':(14,22),'torso':(24,30),'fleg':(14,22),'head':(12,16),'jaw':(6,10),'arm':(10,14)}
SH={};DP={}
for k in Z:
    m=M[k];SH[k]=m&~shift(m,-SHK[k][0],-SHK[k][1])
to=M['torso']
# pecho: debajo de cada pectoral y los costados (la luz forma una V: pecho ancho, cintura angosta)
pecL=mask([(452,414),(468,352),(530,364),(585,398),(587,428),(585,457),(548,452),(500,441)])
pecR=mask([(585,398),(625,375),(668,354),(674,400),(663,433),(622,451),(585,457),(587,428)])
GR=(under(pecL,2,18)|under(pecR,2,16))&to
SH['torso']|=to&mask([(300,400),(452,414),(470,470),(482,540),(505,600),(540,650),(560,700),(300,700)])
SH['torso']|=to&mask([(700,380),(663,433),(648,480),(632,540),(618,590),(605,640),(700,640)])
for L in CRK['torso'][5:9]:GR|=band(L,10,1,7)&to
DP['torso']=GR|(to&mask([(300,610),(400,640),(470,640),(540,628),(620,600),(700,600),(700,800),(300,800)]))|(under(M['arm'],10,16)&to)|(under(M['head']|M['jaw'],4,16)&to)|(to&nd.binary_dilation(M['barm'],disk(12)))
# brazo de atrás: bajo el bíceps (codo) y lo que tapa el torso
ba=M['barm'];bic=ba&mask([(630,380),(710,380),(700,484),(690,520),(676,566),(630,566)])
SH['barm']|=under(bic,4,10)&ba
DP['barm']=(ba&~shift(ba,0,-10))|(under(to,8,10)&ba)
# piernas: debajo del muslo (la rodilla), lado de adentro y lo que tapa el torso
fl=M['fleg'];thF=fl&(yy<np.interp(xx,[290,345,392,440,560],[752,770,778,770,760]))
SH['fleg']|=under(thF,2,12)&fl
DP['fleg']=(fl&mask([(560,690),(544,705),(527,746),(484,776),(446,800),(418,830),(403,866),(420,880),(560,880)])&~shift(fl,-16,-6))|(under(M['arm'],8,16)&fl)
bl=M['bleg'];thB=bl&(yy<np.interp(xx,[600,650,700,740],[770,782,778,766]))
SH['bleg']|=under(thB,2,12)&bl
DP['bleg']=(under(to,6,16)&bl)|(under(fl,8,8)&bl)
# cola: panza de la cola y la base (tapada por la pierna)
tl=M['tail'];DP['tail']=(tl&~shift(tl,-2,-14))|(tl&nd.binary_dilation(fl,disk(24)))
# mandíbula: sombra abajo; cabeza: bajo la mandíbula no
DP['jaw']=M['jaw']&~shift(M['jaw'],0,-6)
# brazo de enfrente: bajo el hombro (deltoides) y entre los dedos
ar=M['arm'];dl=ar&(yy<np.interp(xx,[300,350,400,450],[455,452,458,462]))
SH['arm']|=under(dl,2,12)&ar
DP['arm']=under(M['hand'],6,10)&ar
hd_=M['hand'];DP['hand']=hd_&~shift(hd_,-3,-8)&(yy>495)
for k in Z:
    sh=smooth(SH[k]&M[k],1.6,.5);sh=keep(sh,40)
    res['parts'][k]={'d':bez(P[k],True,x0,y0),'sh':T(sh)}
    SH[k]=sh
    if k in DP:
        dp=smooth(DP[k]&M[k],2.0,.5);dp=keep(dp,40);DP[k]=dp;res['parts'][k]['dp']=T(dp)
    res['parts'][k]['fold']=[bez(L,False,x0,y0) for L in FOLD.get(k,[])]
    res['parts'][k]['crk']=[bez(L,False,x0,y0) for L in CRK.get(k,[])]
# ---------- cuernos: curvos con volumen (orilla de luz arriba, sombra abajo)
res['horns']=[];HD=[];HS=[];HL=[]
for h in HORNS:
    m=mask(h);sh=smooth(m&~shift(m,-4,-7),1.2);lt=smooth(m&~shift(m,5,6),1.2)&~sh
    HD.append(m);HS.append(sh);HL.append(lt)
    res['horns'].append({'d':bez(h,True,x0,y0),'sh':T(sh,.8,6),'lt':T(lt,.8,6)})
# ---------- cristales de la espalda (de la referencia) sin los de la cola (ésos se dibujan a mano)
MK=np.load('masks.npz')
def half(m):return np.asarray(Image.fromarray(m.astype(np.uint8)*255).resize((1000,1000),Image.BILINEAR))>127
A,cr=half(MK['A']),half(MK['cr'])
l,n=nd.label(cr)
for i in range(1,n+1):
    ys,xs=np.where(l==i)
    if xs.mean()<330 and ys.mean()>540:cr[l==i]=False
crd=smooth(cr|(nd.binary_dilation(cr,disk(W))&A),1.0)
ce1=keep(smooth(nd.binary_erosion(crd,disk(10)),1.5),40);ce2=keep(smooth(nd.binary_erosion(crd,disk(19)),1.5),30)
csh=smooth(crd&~shift(crd,-7,-9),2.0)
res['cr']={'d':T(crd),'sh':T(csh),'e1':T(ce1,1.0,8),'e2':T(ce2,1.0,8)}
# ---------- cristales de la cola: de chiquitos a grandes
def shard(b,t,w):
    b=np.array(b,float);t=np.array(t,float);u=(t-b)/np.hypot(*(t-b));n=np.array([-u[1],u[0]]);L=np.hypot(*(t-b))
    return [b+n*w/2,b+u*L*.62+n*w*.42,t,b+u*L*.62-n*w*.42,b-n*w/2]
res['tcr']=[[list(map(float,p)) for p in shard(*c)] for c in TCR]
res['claw']=[list(c) for c in CLAW]
json.dump(res,open('res.json','w'))
np.savez_compressed('draw.npz',**{'d_'+k:M[k] for k in Z},**{'s_'+k:SH[k] for k in Z},**{'p_'+k:DP[k] for k in DP},
  **{f'hd{i}':v for i,v in enumerate(HD)},**{f'hs{i}':v for i,v in enumerate(HS)},**{f'hl{i}':v for i,v in enumerate(HL)},
  crd=crd,csh=csh,ce1=ce1,ce2=ce2)
print('ok',{k:int(M[k].sum()) for k in Z})
