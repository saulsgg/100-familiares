# icono (animalito) del kaiju Lava: el mismo dibujo, recortado a cabeza y hombros, en 200x200 con contorno 5
import json,numpy as np,sys,math,re
sys.path.insert(0,'.')
from scipy import ndimage as nd
from skimage.morphology import skeletonize
import tr
from tr import trace
tr.DEC[0]=0
from skel import lines
R=json.load(open('res.json'));x0,y0=R['box'][:2]
D=np.load('draw.npz')
s=.52;CX,CY=598,200;OX,OY=100-CX*s,100-CY*s
yy,xx=np.mgrid[0:1000,0:1000];disk=(xx-598)**2+(yy-200)**2<=196**2
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
fi=lambda v:'%d'%round(v)
P=lambda p:fi(p[0]*s+OX)+','+fi(p[1]*s+OY)
def tr_(m,simp=2.0):return trace(m&disk,s,OX,OY,simp=simp,speck=12)[0]
C={'body':('#5d4b9e','#42347c','#2b1d55'),'cr':('#fff0c4','#ffad33','#a8500e'),'hn':('#3b2e58','#281e40','#1b1033')}
W=5
def blob(id,d,sh,col,anim='',lw=None,op=None):
    f,sc,o=col;lw=W if lw is None else lw
    st=f'<path d="{op}" fill="none" stroke="{o}" stroke-width="{f1(lw)}" stroke-linejoin="round" stroke-linecap="round"/>' if op else f'<use href="#fg-{id}" fill="none" stroke="{o}" stroke-width="{f1(lw)}" stroke-linejoin="round"/>'
    return (f'<path id="fg-{id}" d="{d}" fill="{f}">{anim}</path><clipPath id="fg-{id}c"><use href="#fg-{id}"/></clipPath>'
            f'<path d="{sh}" fill="{sc}" clip-path="url(#fg-{id}c)"/>'+st)
def line(d,col,w=W):return ''
def cone(base,tip,w,bend=0.):
    b=np.array(base,float);t=np.array(tip,float);dv=t-b;L=np.hypot(*dv);u=dv/L;n=np.array([-u[1],u[0]])
    bc=b-u*w*.6;L2=np.hypot(*(t-bc));b1,b2=bc+n*w/2,bc-n*w/2
    c1=(b1+t)/2+n*w*.12+n*bend*L2;c2=(b2+t)/2-n*w*.05+n*bend*L2
    d=f'M{P(b1)}Q{P(c1)} {P(t)}Q{P(c2)} {P(b2)}Z'
    sg=1 if (n[0]+n[1])<0 else -1
    m1=bc+n*sg*w*.05;cm=(m1+t)/2+n*bend*L2+n*sg*w*.02;bs=bc-n*sg*w/2*1.6;cs=(bs+t)/2-n*sg*w*.3+n*bend*L2
    return d,f'M{P(m1)}Q{P(cm)} {P(t)}Q{P(cs)} {P(bs)}Z'
cid=[0]
def conep(base,tip,w,bend,col,lw):
    d,sh=cone(base,tip,w,bend);cid[0]+=1;op=d[:d.index('Z')]
    return blob(f'kk{cid[0]}',d,sh,col,lw=lw,op=op)
H=lambda p:(p[0]/2,p[1]/2)
SP=[((791,582),(736,467),40,.04),((1083,375),(995,347),34,.05),((1103,463),(1059,507),24,-.05),
    ((1237,505),(1219,571),28,.05),((1286,512),(1283,565),22,0),((1323,522),(1335,588),28,-.05),((1358,505),(1390,565),24,-.06),
    ((1376,455),(1422,461),24,-.08),((1335,692),(1399,608),36,-.18)]
def spk(L):
    ds=[cone(H(b),H(t),w*.85,bd) for b,t,w,bd in L];cid[0]+=1
    d=''.join(x[0] for x in ds);sh=''.join(x[1] for x in ds);op=''.join(x[0][:x[0].index('Z')] for x in ds)
    return blob(f'kk{cid[0]}',d,sh,C['hn'],lw=W*.7,op=op)
# grietas del torso que caen en el círculo
sk=np.load('sk.npy');sk=skeletonize(nd.binary_dilation(sk,np.ones((5,5),bool)))
V=np.load('vis.npz');to=V['torso']
cr_=[]
for Pl in lines(sk,minlen=22,spur=10,eps=1.8):
    if sum(1 for x,y in Pl if disk[int(y),int(x)] and to[int(y),int(x)])<len(Pl)*.6:continue
    cr_.append('M'+'L'.join(P(p) for p in Pl))
crk=''.join(cr_)
o=[]
# cristales (laten)
o.append(blob('kc',tr_(D['crd']),tr_(D['csh']),C['cr'],'<animate attributeName="fill" values="#fff0c4;#fffbe8;#fff0c4" dur="2.4s" repeatCount="indefinite"/>')+line(tr_(D['crd']),C['cr'][2]))
# torso con grietas y púas de la espalda y el hombro
dT=tr_(D['d_torso'])
o.append(blob('kt',dT,tr_(D['s_torso']),C['body'])+(f'<g clip-path="url(#fg-kt)" fill="none" stroke-linecap="round"><path d="{crk}" stroke="#ff7a1a" stroke-width="3.1"/><path d="{crk}" stroke="#ffd34a" stroke-width="1.2"/></g>' if crk else '')+line(dT,C['body'][2]))
o.append(spk([SP[0],SP[8],SP[7]]))
# cabeza (ruge): púas de la quijada, cuernos, cabeza, cara
hg=spk(SP[1:7])
hd=np.any([D[f'hd{i}'] for i in range(4)],axis=0);hs=np.any([D[f'hs{i}'] for i in range(4)],axis=0)
hg+=blob('kh',tr_(hd,1.4),tr_(hs,1.4),C['hn'],lw=W*.9)
dH=tr_(D['d_head'],1.4)
hg+=blob('kd',dH,tr_(D['s_head'],1.8),C['body'])
face=re.sub(r'(\d+\.\d)\d*',r'\1',open('face.svg').read()).replace('stroke="#1e1438"','stroke="#2b1d55"')
hl='<g fill="#fff" opacity=".3"><ellipse cx="606" cy="144" rx="22" ry="7" transform="rotate(-18 606 144)"/></g>'
hg+=f'<g transform="translate({f1(OX)} {f1(OY)}) scale({s})">{face}{hl}</g>'
# brillo de ojos y boca (pulsa; al rugir se prende)
def gp(x,y):return P((x,y))
ex1,ey1=[float(v) for v in gp(614,174).split(',')];ex2,ey2=[float(v) for v in gp(667,187).split(',')];mx,my=[float(v) for v in gp(632,234).split(',')]
KT='keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"'
hg+=(f'<g style="mix-blend-mode:screen"><circle cx="{f1(ex1)}" cy="{f1(ey1)}" r="8" fill="url(#fg-kaie)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/></circle>'
     f'<circle cx="{f1(ex2)}" cy="{f1(ey2)}" r="6.5" fill="url(#fg-kaie)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/></circle>'
     f'<ellipse cx="{f1(mx)}" cy="{f1(my)}" rx="26" ry="8" transform="rotate(14 {f1(mx)} {f1(my)})" fill="url(#fg-kaim)" opacity=".35"><animate attributeName="opacity" values=".3;.5;.3;.3;1;.9;.3" {KT}/></ellipse></g>')
px,py=[float(v) for v in gp(600,282).split(',')]
o.append(f'<g><animateTransform attributeName="transform" type="rotate" values="0 {f1(px)} {f1(py)};0 {f1(px)} {f1(py)};-7 {f1(px)} {f1(py)};-6 {f1(px)} {f1(py)};0 {f1(px)} {f1(py)}" keyTimes="0;.7;.74;.9;1" dur="6s" repeatCount="indefinite"/>{hg}</g>')
nx,ny=[float(v) for v in gp(650,195).split(',')];ax,ay=[float(v) for v in gp(694,222).split(',')]
roar=(f'<g fill="none" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.72;.76;.88;1" dur="6s" repeatCount="indefinite"/>'
      f'<path d="M{f1(ax+8)} {f1(ay-12)} q9 12 0 24"/><path d="M{f1(ax+18)} {f1(ay-20)} q15 20 0 40"/><path d="M{f1(ax+28)} {f1(ay-28)} q21 28 0 56"/></g>')
steam=''.join(f'<circle cx="{f1(nx)}" cy="{f1(ny)}" r="3" fill="url(#fg-kais)" opacity="0"><animate attributeName="cy" values="{f1(ny)};{f1(ny-40)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="cx" values="{f1(nx)};{f1(nx+20)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="{b}s" repeatCount="indefinite"/></circle>' for b in (0,.8,1.6))
defs=('<defs><radialGradient id="fg-kaie"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffb020"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="fg-kaim"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".4" stop-color="#ff8a1a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="fg-kais"><stop offset="0" stop-color="#e8e2f0" stop-opacity=".8"/><stop offset="1" stop-color="#c8c0d4" stop-opacity="0"/></radialGradient></defs>')
art=defs+'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="3.4s" repeatCount="indefinite"/>'+''.join(o)+roar+'</g>'+steam
# los id de recortes deben ser fg- + solo letras (avComp les pone número): cambiar los números por letras
def ab(m):
    n=int(m.group(2));t=''
    while True:
        t=chr(97+n%26)+t;n=n//26
        if n==0:break
    return 'fg-'+m.group(1)+t
art=re.sub(r'fg-(k[a-z]?)(\d+)',ab,art)
art=re.sub(r'\s+',' ',art).replace('> <','><')
open('icon_art.svg','w').write(art);print(len(art),'bytes')
deco=('<defs><radialGradient id="fg-kail" cy="1" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff7a2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient></defs>'
 '<rect width="200" height="200" fill="url(#fg-kail)"/><g fill="#8a2634"><ellipse cx="26" cy="34" rx="58" ry="22"/><ellipse cx="170" cy="22" rx="66" ry="24"/><ellipse cx="96" cy="8" rx="50" ry="16"/></g>'
 '<g fill="#ffd27a"><circle cx="26" cy="120" r="3"/><circle cx="178" cy="132" r="2.5"/><circle cx="16" cy="78" r="2"/><circle cx="186" cy="90" r="2"/></g>'
 '<g opacity="0"><animate attributeName="opacity" values="0;0;1;.2;1;0;0" keyTimes="0;.71;.72;.735;.75;.8;1" dur="6s" repeatCount="indefinite"/><rect width="200" height="200" fill="#b9c8ff" opacity=".35"/>'
 '<path d="M176 0 L168 22 L178 26 L160 58 L170 62 L150 96" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>')
open('icon_deco.svg','w').write(deco)
