# icono (animalito) del kaiju Lava: el mismo dibujo, recortado a cabeza y hombros, en 200x200 con contorno 5
import json,numpy as np,sys,math,re
sys.path.insert(0,'.')
from scipy import ndimage as nd
import tr
from tr import trace
tr.DEC[0]=0
R=json.load(open('res.json'));x0,y0=R['box'][:2]
D=np.load('draw.npz')
s=.52;CX,CY=598,200;OX,OY=100-CX*s,100-CY*s
yy,xx=np.mgrid[0:1000,0:1000];disk=(xx-598)**2+(yy-200)**2<=196**2
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
fi=lambda v:'%d'%round(v)
P=lambda p:fi(p[0]*s+OX)+','+fi(p[1]*s+OY)
def tr_(m,simp=2.0):return trace(m&disk,s,OX,OY,simp=simp,speck=12)[0]
# mismos colores que el cuerpo completo (build_svg.py); sin filtros: la orilla suave de las sombras es un trazo transparente
C={'body':('#463872','#33285d','#221943','#160e2e'),'cr':('#ff8a1f','#ffbf4d','#fff2c4','#9a3f0c'),'hn':('#2c2244','#1e1733','#100a20')}
W=5
def soft(d,c,w=3.5):return f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width="{w}" stroke-opacity=".4" stroke-linejoin="round"/>'
def blob(id,d,sh,col,anim='',lw=None,op=None,dp=None,sf=True):
    f,sc,o=col[0],col[1],col[-1];lw=W if lw is None else lw
    st=f'<path d="{op}" fill="none" stroke="{o}" stroke-width="{f1(lw)}" stroke-linejoin="round" stroke-linecap="round"/>' if op else f'<use href="#fg-{id}" fill="none" stroke="{o}" stroke-width="{f1(lw)}" stroke-linejoin="round"/>'
    inner=(soft(sh,sc) if sf else f'<path d="{sh}" fill="{sc}"/>')+(soft(dp,col[2]) if dp else '')
    return (f'<path id="fg-{id}" d="{d}" fill="{f}">{anim}</path><clipPath id="fg-{id}c"><use href="#fg-{id}"/></clipPath>'
            f'<g clip-path="url(#fg-{id}c)">{inner}</g>'+st)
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
    return blob(f'kk{cid[0]}',d,sh,col,lw=lw,op=op,sf=False)
from curvas import P as CP,HORNS,FOLD,CRK,SP,crs,bez
def bz(L,closed=True):return bez([(x*s+OX,y*s+OY) for x,y in L],closed)
def spk(L):
    ds=[cone(b,t,w*.85,bd) for b,t,w,bd in L];cid[0]+=1
    d=''.join(x[0] for x in ds);sh=''.join(x[1] for x in ds);op=''.join(x[0][:x[0].index('Z')] for x in ds)
    return blob(f'kk{cid[0]}',d,sh,C['hn'],lw=W*.7,op=op,sf=False)
def inbox(L):return any(disk[int(y),int(x)] for x,y in crs(L,False))
def folds(k):
    d=''.join(bz(L,False) for L in FOLD.get(k,[]) if inbox(L))
    return f'<path d="{d}" fill="none" stroke="{C["body"][3]}" stroke-width="2.4" stroke-linecap="round"/>' if d else ''
# grietas del torso que caen en el círculo: siguen los músculos (clavículas, cuello del pecho)
crk=''.join(bz(L,False) for L in CRK['torso'] if inbox(L))
o=[]
# cristales (laten)
o.append(f'<path id="fg-kc" d="{tr_(D["crd"])}" fill="{C["cr"][0]}"/><clipPath id="fg-kcc"><use href="#fg-kc"/></clipPath><g clip-path="url(#fg-kcc)">'
  +soft(tr_(D['ce1']),C['cr'][1],5)+f'<path d="{tr_(D["ce2"])}" fill="{C["cr"][2]}" stroke="{C["cr"][2]}" stroke-width="5" stroke-opacity=".4" stroke-linejoin="round"><animate attributeName="opacity" values="1;.55;1" dur="2.4s" repeatCount="indefinite"/></path></g>'
  f'<use href="#fg-kc" fill="none" stroke="{C["cr"][3]}" stroke-width="{W}" stroke-linejoin="round"/>')
# torso con grietas y púas de la espalda y el hombro
o.append(blob('kt',bz(CP['torso']),tr_(D['s_torso']),C['body'],dp=tr_(D['p_torso']))
  +f'<g clip-path="url(#fg-ktc)">'+folds('torso')+(f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{crk}" stroke="#ff6a10" stroke-width="11" stroke-opacity=".18"/><path d="{crk}" stroke="#ff6a10" stroke-width="7" stroke-opacity=".28"/><path d="{crk}" stroke="#ff7a1a" stroke-width="4.2"/><path d="{crk}" stroke="#ffd34a" stroke-width="1.6"/></g>' if crk else '')+'</g>')
o.append(spk(SP['back'][:1]+SP['right'][:2]))
# cabeza (ruge): púas de la quijada, cuernos curvos con volumen, mandíbula, cabeza, cara
hg=spk(SP['frill']+SP['chin'])
hs=np.any([D[f'hs{i}'] for i in range(4)],axis=0);hl_=np.any([D[f'hl{i}'] for i in range(4)],axis=0)
hg+=blob('kh',''.join(bz(h) for h in HORNS),tr_(hs,1.2),C['hn'],lw=W*.9).replace('</g>',soft(tr_(hl_,1.2),'#4a3c6e',2.5)+'</g>',1)
hg+=blob('kj',bz(CP['jaw']),tr_(D['s_jaw'],1.4),C['body'],dp=tr_(D['p_jaw'],1.4)).replace('</g>',folds('jaw')+'</g>',1)
hg+=blob('kd',bz(CP['head']),tr_(D['s_head'],1.4),C['body']).replace('</g>',folds('head')+'</g>',1)
face=re.sub(r'(\d+\.\d)\d*',r'\1',open('face.svg').read())
hl=re.search(r'<g data-h="head".*?</g>',open('hl.svg').read(),re.S).group(0).replace(' filter="url(#fg-khb)"','').replace(' data-h="head"','')
hl+='<g fill="#fff" opacity=".22">'+open('hornhl.svg').read().strip()+'</g>'
hg+=f'<g transform="translate({f1(OX)} {f1(OY)}) scale({s})">{face}{hl}</g>'
# brillo de ojos y boca (pulsa; al rugir se prende)
def gp(x,y):return P((x,y))
ex1,ey1=[float(v) for v in gp(614,175).split(',')];ex2,ey2=[float(v) for v in gp(667,188).split(',')];mx,my=[float(v) for v in gp(638,234).split(',')]
KT='keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"'
hg+=(f'<g style="mix-blend-mode:screen"><circle cx="{f1(ex1)}" cy="{f1(ey1)}" r="8" fill="url(#fg-kaie)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/></circle>'
     f'<circle cx="{f1(ex2)}" cy="{f1(ey2)}" r="6.5" fill="url(#fg-kaie)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/></circle>'
     f'<ellipse cx="{f1(mx)}" cy="{f1(my)}" rx="26" ry="8" transform="rotate(14 {f1(mx)} {f1(my)})" fill="url(#fg-kaim)" opacity=".35"><animate attributeName="opacity" values=".3;.5;.3;.3;1;.9;.3" {KT}/></ellipse></g>')
px,py=[float(v) for v in gp(600,282).split(',')]
o.append(f'<g><animateTransform attributeName="transform" type="rotate" values="0 {f1(px)} {f1(py)};0 {f1(px)} {f1(py)};-7 {f1(px)} {f1(py)};-6 {f1(px)} {f1(py)};0 {f1(px)} {f1(py)}" keyTimes="0;.7;.74;.9;1" dur="6s" repeatCount="indefinite"/>{hg}</g>')
nx,ny=[float(v) for v in gp(658,197).split(',')];ax,ay=[float(v) for v in gp(692,226).split(',')]
roar=(f'<g fill="none" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.72;.76;.88;1" dur="6s" repeatCount="indefinite"/>'
      f'<path d="M{f1(ax+8)} {f1(ay-12)} q9 12 0 24"/><path d="M{f1(ax+18)} {f1(ay-20)} q15 20 0 40"/><path d="M{f1(ax+28)} {f1(ay-28)} q21 28 0 56"/></g>')
steam=''.join(f'<circle cx="{f1(nx)}" cy="{f1(ny)}" r="3" fill="url(#fg-kais)" opacity="0"><animate attributeName="cy" values="{f1(ny)};{f1(ny-40)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="cx" values="{f1(nx)};{f1(nx+20)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="{b}s" repeatCount="indefinite"/></circle>' for b in (0,.8,1.6))
defs=('<defs><radialGradient id="fg-kaie"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffb020"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="fg-kaim"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".4" stop-color="#ff8a1a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="fg-kais"><stop offset="0" stop-color="#e8e2f0" stop-opacity=".8"/><stop offset="1" stop-color="#c8c0d4" stop-opacity="0"/></radialGradient></defs>')
rayo=('<g opacity="0"><animate attributeName="opacity" values="0;0;1;.2;1;0;0" keyTimes="0;.71;.72;.735;.75;.8;1" dur="6s" repeatCount="indefinite"/><rect width="200" height="200" fill="#b9c8ff" opacity=".35"/>'
 '<path d="M176 0 L168 22 L178 26 L160 58 L170 62 L150 96" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>')
# el rayo va en el dibujo (no en el fondo) para que el modo ligero lo apague
art=defs+rayo+'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="3.4s" repeatCount="indefinite"/>'+''.join(o)+roar+'</g>'+steam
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
)
open('icon_deco.svg','w').write(deco)
