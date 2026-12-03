# Kaiju: LA PARTE QUE ASOMA (regla del dueño, dic 2026: en la tele nunca el kaiju completo caminando; sus momentos van
# con efectos y solo una parte asomando, como en las películas de monstruos). Ver LEEME.txt, paso 6.
#   python3 asoma.py kj=lava            escribe img/kaiju/<kj>_h_{neck,jaw,top}.webp y sus brillos (_g), la línea `hd:` de
#                                       KAI para fuente/juego/j_kai.js y <kj>_icon_jaw.json (la quijada del icono, que
#                                       usa put_icon.py)
#   python3 asoma.py kj=lava prev=/ruta/prev.png out=/otra/carpeta     para revisar sin tocar el juego
# Piezas: la cabeza sin quijada (top), la quijada (jaw) y el cuello (neck: la parte en la que se apoya, rellena debajo de la
# cabeza con piel y contorno y que se desvanece hacia el cuerpo), a k× del svg; lo que brilla (.35) ya va horneado en
# cada pieza y aparte en _g para encenderlo. Las coordenadas de PEEK (kcfg.py) son del svg (= de la tele).
import numpy as np,json,os,sys,asyncio
from scipy import ndimage as nd
from PIL import Image,ImageDraw
from skimage import measure
from kcfg import CFG,kj,var
KJ=kj();G=CFG[KJ];PK=G['PEEK'];VAR=var();K=PK['k']
HERE=os.path.dirname(os.path.abspath(__file__));OUT=VAR.get('out',os.path.join(HERE,'..','..','img','kaiju'))
def render(svg,k):
    """el svg a k× (con su transparencia)"""
    from playwright.async_api import async_playwright
    vb=open(svg).read(400).split('viewBox="')[1].split('"')[0].split();W,H=round(float(vb[2])*k),round(float(vb[3])*k)
    tmp=os.path.join(HERE,'_asoma.html');png=os.path.join(HERE,'_asoma.png')
    open(tmp,'w').write(f'<html><body style="margin:0;background:transparent"><img src="file://{os.path.abspath(svg)}" style="display:block;width:{W}px;height:{H}px"></body></html>')
    async def go():
        async with async_playwright() as p:
            b=await p.chromium.launch();pg=await b.new_page(viewport={'width':W,'height':H})
            await pg.goto('file://'+tmp);await pg.wait_for_timeout(800);await pg.screenshot(path=png,omit_background=True);await b.close()
    asyncio.run(go());a=np.asarray(Image.open(png).convert('RGBA')).astype(np.float32);os.remove(tmp);os.remove(png);return a
B=render(os.path.join(HERE,KJ+'.svg'),K);G2=render(os.path.join(HERE,KJ+'_glow.svg'),K)
H,W=B.shape[:2];yy,xx=np.mgrid[0:H,0:W]
L1=np.round(np.asarray(Image.open(os.path.join(HERE,'ref',KJ+'_partes.webp')).convert('L'))/30).astype(int)
L=L1[np.clip((yy/K).astype(int),0,L1.shape[0]-1),np.clip((xx/K).astype(int),0,L1.shape[1]-1)]
A=B[...,3]>0;lab=lambda k:(L==G['PARTS'].index(k)+1)&A
head,torso=lab(PK['head']),lab(PK['neck'])
def poly(P):
    im=Image.new('L',(W,H),0);ImageDraw.Draw(im).polygon([(x*K,y*K) for x,y in P],fill=1);return np.asarray(im)>0
# --- la quijada: debajo de la línea de la boca; cada diente va completo con la fila a la que pertenece
MID=np.array(PK['mid'],float);jaw=poly(PK['jaw'])&head
Cb=G['C'];hx=lambda c:[int(c[i:i+2],16) for i in (1,3,5)]
bone=np.min([np.abs(B[...,:3]-np.array(hx(Cb[c]))).sum(-1) for c in ('bone','bsh')],0)<70
tx0,ty0,tx1,ty1=PK['teeth'];bl,n=nd.label(bone&head&poly([(tx0,ty0),(tx1,ty0),(tx1,ty1),(tx0,ty1)]))
for c in range(1,n+1):
    m=bl==c;cy,cx=nd.center_of_mass(m)
    if cy>np.interp(cx/K,MID[:,0],MID[:,1])*K:jaw|=m
    else:jaw&=~m
top=head&~jaw
# --- el cuello: relleno debajo de la cabeza (piel y contorno donde toca el fondo) y que se desvanece
PAL=np.array([hx(Cb[c]) for c in ('base','shad','deep')],float);OUTC=np.array(hx(Cb['out']),float)
R=head&(nd.distance_transform_edt(~torso)<=PK['fill']*K)
skin=torso&(np.abs(B[...,:3][...,None,:]-PAL[None,None]).sum(-1).min(-1)<36)
ii=nd.distance_transform_edt(~skin,return_distances=False,return_indices=True)
q=np.argmin(((B[ii[0],ii[1],:3][...,None,:]-PAL[None,None])**2).sum(-1),-1)
f=np.stack([nd.uniform_filter((q==c).astype(float),int(11*K)) for c in range(3)],-1);q=np.argmax(f,-1)
N=B.copy();N[R,:3]=PAL[q][R];N[R&(nd.distance_transform_edt(B[...,3]>128)<=8*K),:3]=OUTC
(dvx,dvy),f0,f1=PK['fade'];pv=PK['piv'];t=(xx/K-pv[0])*dvx+(yy/K-pv[1])*dvy
fade=np.clip(1-(t-f0)/f1,0,1)**1.5
cx_,cy_,cw,ch=PK['cut'];wr=np.clip((yy/K-cy_)/ch,0,1);fade=fade*(1-wr*(1-np.clip(1-(xx/K-cx_)/cw,0,1)))
N[...,3]=N[...,3]*(torso|R)*fade
Gn=G2.copy();Gn[...,3]=Gn[...,3]*torso*fade
def bake(P,Gp):
    Q=P/255;ga=Gp[...,3:4]/255*.35;Q[...,:3]=1-(1-Q[...,:3])*(1-Gp[...,:3]/255*ga);return Q*255
def only(P,m):
    P=P.copy();P[...,3]*=m;return P
Bt,Gt,Bj,Gj=only(B,top),only(G2,top),only(B,jaw),only(G2,jaw)
lay={'neck':(bake(N,Gn),Gn),'jaw':(bake(Bj,Gj),Gj),'top':(bake(Bt,Gt),Gt)}
al=np.maximum.reduce([v[0][...,3] for v in lay.values()]);ys,xs=np.nonzero(al>4)
x0,y0,x1,y1=xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5
os.makedirs(OUT,exist_ok=True)
for nmk,(P,Gp) in lay.items():
    Image.fromarray(np.clip(P[y0:y1,x0:x1]+.5,0,255).astype(np.uint8)).save(f'{OUT}/{KJ}_h_{nmk}.webp',quality=88,method=6)
    Image.fromarray(np.clip(Gp[y0:y1,x0:x1]+.5,0,255).astype(np.uint8)).save(f'{OUT}/{KJ}_h_{nmk}_g.webp',quality=85,method=6)
r1=lambda v:round(v,1);pt=lambda p:'['+','.join(str(r1(c)) for c in p)+']';pts=lambda P:'['+','.join(pt(p) for p in P)+']'
print(f"KAI.{KJ}.hd (fuente/juego/j_kai.js):\n  hd:{{k:{K},box:[{r1(x0/K)},{r1(y0/K)},{r1((x1-x0)/K)},{r1((y1-y0)/K)}],piv:{pt(PK['piv'])},hin:{pt(PK['hin'])},\n"
      f"    U:{pts(PK['U'])},Lw:{pts(PK['Lw'])},\n    eyes:{pts(PK['eyes'])},glow0:{pt(PK['glow0'])}}}")
# --- la quijada del icono (put_icon.py): contorno de la quijada, la boca por dentro (abierta) y la parte de arriba de los
#     dientes, en pixeles del icono 200x200
bx,by=json.load(open(os.path.join(HERE,KJ+'_res.json')))['box'][:2]
CX,CY,SIDE=G['ICON'];s=200/SIDE;IX,IY=CX-SIDE//2,CY-SIDE//2
ic=lambda x,y:((x+bx-IX)*s,(y+by-IY)*s)
cs=measure.find_contours(nd.binary_closing(jaw,iterations=2).astype(float),.5);c=max(cs,key=len)
c=measure.approximate_polygon(c,tolerance=1.2*K)
jp=[ic(x/K,y/K) for y,x in c]
a=np.radians(PK['icon_jaw']);hx0,hy0=PK['hin']
rot=lambda p:(hx0+(p[0]-hx0)*np.cos(a)-(p[1]-hy0)*np.sin(a),hy0+(p[0]-hx0)*np.sin(a)+(p[1]-hy0)*np.cos(a))
inner=[ic(*p) for p in PK['U']]+[ic(*rot(p)) for p in PK['Lw'][::-1]]
tp=[ic(*p) for p in PK['mid']]+[ic(PK['mid'][-1][0],PK['mid'][-1][1]-40),ic(PK['mid'][0][0],PK['mid'][0][1]-40)]
f2=lambda P:'M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in P)+'Z'
json.dump({'jaw':f2(jp),'inner':f2(inner),'top':f2(tp),'hin':[round(v,1) for v in ic(hx0,hy0)],'deg':PK['icon_jaw']},open(os.path.join(HERE,KJ+'_icon_jaw.json'),'w'))
print('icono: quijada con',len(jp),'puntos ->',KJ+'_icon_jaw.json')
if 'prev' in VAR:
    bg=Image.new('RGBA',(x1-x0,y1-y0),(60,90,60,255))
    for nmk in ['neck','jaw','top']:bg.alpha_composite(Image.open(f'{OUT}/{KJ}_h_{nmk}.webp'))
    bg.save(VAR['prev'])
