# Kaiju, paso 2 (ver LEEME.txt): de <kj>_clases.npz (dib_clases.py) arma el dibujo en el ESTILO DEL JUEGO, el que
# aprobó el dueño (dic 2026: «que no se vea tan realista»; «quedó increíble»), como los animalitos:
#   - silueta suave con contorno parejo y grueso;
#   - una sombra grande (y un tono hondo solo en las zonas grandes), brillos blancos suaves;
#   - de las líneas de adentro, solo las largas y todas del mismo grosor; la cara (FACE) conserva sus líneas;
#   - nada de grietas delgadas: las que brillan, gruesas y redondeadas con su centro claro (y solo las grandes);
#   - cristales en 3 tonos según donde los pintó el dibujo (naranja, ámbar, crema) con orilla;
#   - garras y dientes color hueso con una sombra; ojos de ranura que brillan con su puntito de luz.
# Escribe <kj>.svg (cuerpo), <kj>_glow.svg (solo lo que brilla, lo demás negro), <kj>_head.svg (la cabeza),
# <kj>_res.json (caja) y el icono 200x200 <kj>_icon_art.svg y <kj>_icon_deco.svg (respira, le laten los ojos, echa
# vapor y cada 6 s ruge con un rayo; sin filtros).
#   python3 dib_estilo.py kj=lava                       (lo de siempre)
#   python3 dib_estilo.py kj=lava out=prueba.svg iout=/otra/carpeta sg=8 sa=5000 va=900 lw=8 ilw=3.6 …   (para probar)
import json,re,sys,numpy as np
sys.path.insert(0,'.')
from scipy import ndimage as nd
from skimage.morphology import skeletonize
from PIL import Image,ImageDraw
import tr
from tr import trace
from skel import lines
from kcfg import CFG,kj,var
KJ=kj();G=CFG[KJ];VAR=var();C=G['C']
Z=np.load(KJ+'_clases.npz');lab=Z['lab'];fg0=Z['fg'];names=list(Z['names']);K=2
def M(*ks):return np.isin(lab,[names.index(k) for k in ks])
def disk(r):
    y,x=np.ogrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
def sm(m,sg):return nd.gaussian_filter(m.astype(np.float32),sg)>.5
def keep(m,amin):
    l,n=nd.label(m)
    if n==0:return m
    sz=nd.sum(m,l,range(1,n+1));ok=np.zeros(n+1,bool);ok[1:]=sz>=amin;return ok[l]
fv=lambda k,d:float(VAR.get(k,d))
# la cara (a 2x)
_im=Image.new('L',(fg0.shape[1],fg0.shape[0]),0);ImageDraw.Draw(_im).polygon([(x*K,y*K) for x,y in G['FACE']],fill=255)
HM=np.asarray(_im)>0
# ---- las formas, simplificadas (las medidas son a 2x)
fg=keep(sm(fg0,2.5),400)
cry=keep(sm(M('corg','camb','ccre','cedge'),2.5),300)&fg
body=fg&~cry
SG=fv('sg',8);SA=int(fv('sa',5000))
shad=keep(sm(M('shad','deep'),SG),SA)&body
deep=keep(sm(M('deep'),SG+1),SA)&body
veins=keep(sm(M('org','yel'),2.6),int(fv('va',900)))&body&~HM
eyes_=keep(sm(M('org','yel','red')&HM,1.0),30)&body
veins|=eyes_
vcore=keep(nd.binary_erosion(veins&~HM,disk(4)),40)|keep(nd.binary_erosion(eyes_,disk(2)),10)
c2=keep(sm(M('camb','ccre'),3),200)&cry;c3=keep(sm(M('ccre'),3.5),200)&cry
bone=(keep(sm(M('bone','bsh'),1.6),120)&fg&~HM)|(keep(sm(M('bone','bsh')&HM,1.0),20)&fg)
bsh=keep(sm(M('bsh'),2.2),120)&bone&~HM
hl=keep(sm(M('hl'),3.5),int(fv('ha',1200)))&body&~veins
fline=keep(nd.gaussian_filter((M('out')&HM&nd.binary_erosion(fg0,disk(4))).astype(np.float32),1.2)>fv('ft',.3),30)
inner=M('out')&nd.binary_erosion(fg0,disk(9))&~nd.binary_dilation(HM,disk(6))
IN=lines(skeletonize(nd.binary_closing(inner,disk(1))),minlen=int(fv('ml',46)),spur=20,eps=1.8)
GLOWK={'org','yel','vedge','corg','camb','ccre','cedge'}
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def build(S,ox,oy,crop=None,simp=1.2,lw=8.0,ilw=3.6,speck=20,fl=None,glow=False):
    """arma el dibujo: S = escala desde la imagen a 2x; (ox,oy) = desplazamiento; crop = (x0,y0,x1,y1) a 2x;
    glow = solo lo que brilla con su color (lo demás en negro)"""
    c=lambda k:C[k] if not glow or k in GLOWK else '#000'
    def cm(m):
        if crop is None:return m
        x0,y0,x1,y1=crop;return m[y0:y1,x0:x1]
    def T(m,sp=speck):return trace(cm(m),S,ox,oy,simp=simp,speck=sp,corner=70,length=5.0)[0]
    cx0,cy0=(crop[0],crop[1]) if crop else (0,0)
    P=lambda x,y:((x*K-cx0)*S+ox,(y*K-cy0)*S+oy);q=lambda x,y:'%s,%s'%tuple(map(f1,P(x,y)))
    def PL(Pl):return 'M'+'L'.join(f1((x-cx0)*S+ox)+','+f1((y-cy0)*S+oy) for x,y in Pl)
    o=[];dF=T(fg,speck*3)
    o.append(f'<path d="{dF}" fill="{c("base")}"/>')
    if not glow:
        for k,m in (('shad',shad),('deep',deep)):
            d=T(m);o.append(f'<path d="{d}" fill="{C[k]}"/>' if d else '')
        d=T(hl);o.append(f'<path d="{d}" fill="#fff" opacity=".22"/>' if d else '')
        il=''.join(PL(p) for p in IN)
        o.append(f'<path d="{il}" fill="none" stroke="{C["out"]}" stroke-width="{f1(ilw)}" stroke-linecap="round" stroke-linejoin="round"/>')
        d=T(fline if fl is None else fl,10);o.append(f'<path d="{d}" fill="{C["out"]}"/>' if d else '')
    dv=T(veins);o.append(f'<path d="{dv}" fill="{c("org")}" stroke="{c("vedge")}" stroke-width="{f1(ilw*.6)}"/>'+f'<path d="{T(vcore)}" fill="{c("yel")}"/>')
    dc=T(cry);o.append(f'<path d="{dc}" fill="{c("corg")}"/><path d="{T(c2)}" fill="{c("camb")}"/><path d="{T(c3)}" fill="{c("ccre")}"/>')
    o.append(f'<path d="{dc}" fill="none" stroke="{c("cedge")}" stroke-width="{f1(ilw*.8)}" stroke-linejoin="round"/>')
    if not glow:
        db=T(bone,8);dbo=T(bone&~HM,8)
        o.append(f'<path d="{db}" fill="{C["bone"]}"/><path d="{T(bsh,8)}" fill="{C["bsh"]}"/><path d="{dbo}" fill="none" stroke="{C["bedge"]}" stroke-width="{f1(ilw*.7)}" stroke-linejoin="round"/>')
    # ojos de ranura que brillan (arriba recta, pegada al ceño; abajo curva), con su contorno y un brillito
    for a,b,cc in G['EYES']:
        o.append(f'<path d="M{q(*a)}L{q(*b)}Q{q(*cc)} {q(*a)}Z" fill="url(#fg-key)" stroke="{C["eyel"]}" stroke-width="{f1(ilw*.6)}" stroke-linejoin="round"/>')
    r=S*K;pp=[(P(x,y),rx,ry,hx,hy,hr) for x,y,rx,ry,hx,hy,hr in G['PUPIL']]
    o.append(''.join(f'<ellipse cx="{f1(p[0])}" cy="{f1(p[1])}" rx="{f1(rx*r)}" ry="{f1(ry*r)}" fill="#3a0d1a"/>' for p,rx,ry,hx,hy,hr in pp))
    if not glow:o.append(''.join(f'<circle cx="{f1(p[0]+hx*r)}" cy="{f1(p[1]+hy*r)}" r="{f1(hr*r)}" fill="#fff"/>' for p,rx,ry,hx,hy,hr in pp))
    o.append(f'<path d="{dF}" fill="none" stroke="{c("out")}" stroke-width="{f1(lw)}" stroke-linejoin="round"/>')
    return ''.join(o)
def eyeglow(P,L,op='.55',anim=''):
    def one(x,y,rx,ry,a):
        X,Y=map(f1,P(x,y));at=f'cx="{X}" cy="{Y}" rx="{f1(rx)}" ry="{f1(ry)}" transform="rotate({a} {X} {Y})" fill="url(#fg-kge)" opacity="{op}"'
        return f'<ellipse {at}>{anim}</ellipse>' if anim else f'<ellipse {at}/>'
    return ''.join(one(*e) for e in L)
GR=(f'<radialGradient id="fg-key" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="{C["eye0"]}"/><stop offset=".5" stop-color="{C["eye1"]}"/><stop offset="1" stop-color="{C["eye2"]}"/></radialGradient>'
    '<radialGradient id="fg-kge"><stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffa21a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="fg-kgm"><stop offset="0" stop-color="#ffd060" stop-opacity=".8"/><stop offset=".5" stop-color="#ff6a10" stop-opacity=".45"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient>')
# ---- cuerpo completo (a tamaño de la imagen, con orilla de 10 px alrededor del recorte)
ys,xs=np.where(fg0);PAD=10
x0,y0=int(xs.min()/K)-PAD,int(ys.min()/K)-PAD;BW,BH=int(xs.max()/K)+PAD-x0,int(ys.max()/K)+PAD-y0
P1=lambda x,y:(x-x0,y-y0)
mx,my=P1(*G['MOUTH'])
mglow=f'<ellipse cx="{f1(mx)}" cy="{f1(my)}" rx="52" ry="17" transform="rotate(10 {f1(mx)} {f1(my)})" fill="url(#fg-kgm)" opacity=".6"/>'
def whole(glow=False):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{GR}</defs>'+build(1/K,-x0,-y0,lw=fv('lw',8),ilw=fv('ilw',3.6),glow=glow)+
            f'<g style="mix-blend-mode:screen">{eyeglow(P1,G["GLOW_EYES"])}{mglow}</g></svg>')
svg=whole();out=VAR.get('out',KJ+'.svg')
open(out,'w').write(svg);print('cuerpo',out,len(svg),'bytes, caja',[x0,y0,BW,BH])
if 'out' not in VAR:
    open(KJ+'_glow.svg','w').write(whole(True))
    # cabeza con cuernos (aura y burbuja): recortada con una orilla borrosa
    hp='M'+'L'.join(f'{x-x0},{y-y0}' for x,y in G['HEAD'])+'Z'
    inner_=svg[svg.index('</defs>')+7:svg.rindex('</svg>')]
    open(KJ+'_head.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{GR}<filter id="fg-khf"><feGaussianBlur stdDeviation="7"/></filter>'
      f'<mask id="fg-khm" maskUnits="userSpaceOnUse" x="0" y="0" width="{BW}" height="{BH}"><path d="{hp}" fill="#fff" filter="url(#fg-khf)"/></mask></defs><g mask="url(#fg-khm)">{inner_}</g></svg>')
    hx,hy,hs=G['HEADBOX']
    json.dump({'box':[x0,y0,BW,BH],'head':[hx-x0,hy-y0,hs,hs]},open(KJ+'_res.json','w'))
# ---- icono 200x200
tr.DEC[0]=0
CX,CY,SIDE=G['ICON'];s=200/SIDE;X0,Y0=CX-SIDE//2,CY-SIDE//2
P=lambda x,y:((x-X0)*s,(y-Y0)*s)
art=build(s/K,0,0,crop=(X0*K,Y0*K,(X0+SIDE)*K,(Y0+SIDE)*K),simp=fv('isimp',1.4),lw=fv('ilw2',5),ilw=fv('iilw',2.4),speck=24,
          fl=keep(nd.binary_dilation(fline,disk(int(fv('ifd',3))))&fg,30))
(mx,my),(nx,ny),(ax,ay)=P(*G['MOUTH']),P(*G['NOSE']),P(*G['ROAR'])
KT='keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"'
glow=('<g style="mix-blend-mode:screen">'+eyeglow(P,G['ICON_GLOW'],'.6',f'<animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/>')+
      f'<ellipse cx="{f1(mx)}" cy="{f1(my)}" rx="26" ry="9" transform="rotate(10 {f1(mx)} {f1(my)})" fill="url(#fg-kgm)" opacity=".3"><animate attributeName="opacity" values=".25;.45;.25;.25;1;.9;.25" {KT}/></ellipse></g>')
roar=(f'<g fill="none" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.72;.76;.88;1" dur="6s" repeatCount="indefinite"/>'
      f'<path d="M{f1(ax+6)} {f1(ay-12)} q9 12 0 24"/><path d="M{f1(ax+16)} {f1(ay-20)} q15 20 0 40"/><path d="M{f1(ax+26)} {f1(ay-28)} q21 28 0 56"/></g>')
steam=''.join(f'<circle cx="{f1(nx)}" cy="{f1(ny)}" r="3" fill="url(#fg-kais)" opacity="0"><animate attributeName="cy" values="{f1(ny)};{f1(ny-40)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="cx" values="{f1(nx)};{f1(nx+18)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="{b}s" repeatCount="indefinite"/></circle>' for b in (0,.8,1.6))
defs=('<defs>'+GR+'<radialGradient id="fg-kais"><stop offset="0" stop-color="#e8e2f0" stop-opacity=".8"/><stop offset="1" stop-color="#c8c0d4" stop-opacity="0"/></radialGradient></defs>')
rayo=('<g opacity="0"><animate attributeName="opacity" values="0;0;1;.2;1;0;0" keyTimes="0;.71;.72;.735;.75;.8;1" dur="6s" repeatCount="indefinite"/><rect width="200" height="200" fill="#b9c8ff" opacity=".35"/>'
 '<path d="M24 0 L32 22 L22 26 L40 58 L30 62 L50 96" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>')
shake=('<animateTransform attributeName="transform" type="rotate" values="0 100 160;0 100 160;-3 100 160;2 100 160;-1.5 100 160;0 100 160" keyTimes="0;.7;.74;.78;.84;.9" dur="6s" repeatCount="indefinite"/>')
art=(defs+rayo+'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="3.4s" repeatCount="indefinite"/>'
     f'<g>{shake}{art}{glow}{roar}</g></g>'+steam)
art=re.sub(r'\s+',' ',art).replace('> <','><')
od=VAR.get('iout','.')
open(f'{od}/{KJ}_icon_art.svg','w').write(art);open(f'{od}/{KJ}_icon_deco.svg','w').write(G['DECO'])
print('icono',len(art),'bytes')
