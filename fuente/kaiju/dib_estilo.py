# Kaiju «Lava», modelo de caricatura en el ESTILO DEL JUEGO (lo pidió el dueño: «que no se vea tan realista»):
# a partir de clases.npz (dib_clases.py) se simplifica como los animalitos: silueta suave con contorno parejo y grueso,
# una sombra grande (y un tono hondo solo donde algo tapa), brillos blancos suaves, solo las líneas de adentro largas
# (con el mismo grosor), grietas naranjas gruesas y redondeadas con centro amarillo, cristales en 3 tonos (orilla
# naranja, ámbar, centro claro) y garras/dientes color hueso con una sombra.
# Escribe lava_estilo.svg (cuerpo completo); con «icono» también icon_art.svg/icon_deco.svg.
import json,re,sys,numpy as np
sys.path.insert(0,'.')
from scipy import ndimage as nd
from skimage.morphology import skeletonize
import tr
from tr import trace
from skel import lines
Z=np.load('clases.npz');lab=Z['lab'];fg0=Z['fg'];names=list(Z['names']);K=2
def M(*ks):return np.isin(lab,[names.index(k) for k in ks])
def disk(r):
    y,x=np.ogrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
def sm(m,sg):return nd.gaussian_filter(m.astype(np.float32),sg)>.5
def keep(m,amin):
    l,n=nd.label(m)
    if n==0:return m
    sz=nd.sum(m,l,range(1,n+1));ok=np.zeros(n+1,bool);ok[1:]=sz>=amin;return ok[l]
# la cara se queda con sus líneas dibujadas (ceño, ojos, hocico, boca): fuera de ella todo se simplifica
from PIL import Image,ImageDraw
FACE=[(598,172),(640,160),(700,166),(760,186),(800,214),(800,330),(700,342),(630,338),(588,300),(584,230)]
_im=Image.new('L',(fg0.shape[1],fg0.shape[0]),0);ImageDraw.Draw(_im).polygon([(x*K,y*K) for x,y in FACE],fill=255)
HM=np.asarray(_im)>0
VAR=dict(a.split('=') for a in sys.argv[1:] if '=' in a)
# ---- las formas, simplificadas
fg=keep(sm(fg0,2.5),400)
cry=keep(sm(M('corg','camb','ccre','cedge'),2.5),300)&fg
body=fg&~cry
SG=float(VAR.get('sg',8));SA=int(VAR.get('sa',5000))
shad=keep(sm(M('shad','deep'),SG),SA)&body
deep=keep(sm(M('deep'),SG+1),SA)&body
veins=keep(sm(M('org','yel'),2.6),int(VAR.get('va',900)))&body&~HM
eyes_=keep(sm(M('org','yel','red')&HM,1.0),30)&body
veins|=eyes_
vcore=keep(nd.binary_erosion(veins&~HM,disk(4)),40)|keep(nd.binary_erosion(eyes_,disk(2)),10)
if VAR.get('cr','f')=='f':   # cristales por caras (como el dibujo): naranja, ámbar y crema donde los pintó
    c2=keep(sm(M('camb','ccre'),3),200)&cry;c3=keep(sm(M('ccre'),3.5),200)&cry
else:
    c2=keep(nd.binary_erosion(cry,disk(12)),120);c3=keep(nd.binary_erosion(cry,disk(26)),120)
bone=(keep(sm(M('bone','bsh'),1.6),120)&fg&~HM)|(keep(sm(M('bone','bsh')&HM,1.0),20)&fg)
bsh=keep(sm(M('bsh'),2.2),120)&bone&~HM
hl=keep(sm(M('hl'),3.5),int(VAR.get('ha',1200)))&body&~veins
fline=keep(nd.gaussian_filter((M('out')&HM&nd.binary_erosion(fg0,disk(4))).astype(np.float32),1.2)>float(VAR.get('ft',.3)),30)
# líneas de adentro: del contorno del dibujo, solo las largas, todas del mismo grosor
inner=M('out')&nd.binary_erosion(fg0,disk(9))&~nd.binary_dilation(HM,disk(6))
sk=skeletonize(nd.binary_closing(inner,disk(1)))
IN=lines(sk,minlen=int(VAR.get('ml',46)),spur=20,eps=1.8)
MASKS=dict(fline=fline,fg=fg,shad=shad,deep=deep,hl=hl,veins=veins,vcore=vcore,cry=cry,c2=c2,c3=c3,bone=bone,bsh=bsh)
C={'base':'#463872','shad':'#33285d','deep':'#221943','org':'#ff7a1a','yel':'#ffd34a','corg':'#ff8a1f','camb':'#ffbf4d',
   'ccre':'#fff2c4','bone':'#eadfc6','bsh':'#b9a586','out':'#160e2e'}
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def build(S,ox,oy,crop=None,simp=1.2,lw=6.0,ilw=3.2,speck=20,fl=None):
    """arma el dibujo: S = escala desde la imagen a 2x; (ox,oy) = desplazamiento; crop = (x0,y0,x1,y1) a 2x"""
    def cm(m):
        if crop is None:return m
        x0,y0,x1,y1=crop;return m[y0:y1,x0:x1]
    def T(m,sp=speck):return trace(cm(m),S,ox,oy,simp=simp,speck=sp,corner=70,length=5.0)[0]
    cx0,cy0=(crop[0],crop[1]) if crop else (0,0)
    def PL(Pl):return 'M'+'L'.join(f1((x-cx0)*S+ox)+','+f1((y-cy0)*S+oy) for x,y in Pl)
    o=[];dF=T(fg,speck*3)
    o.append(f'<path d="{dF}" fill="{C["base"]}"/>')
    for k,col in (('shad','shad'),('deep','deep')):
        d=T(MASKS[k]);o.append(f'<path d="{d}" fill="{C[col]}"/>' if d else '')
    d=T(hl);o.append(f'<path d="{d}" fill="#fff" opacity=".22"/>' if d else '')
    il=''.join(PL(p) for p in IN)
    o.append(f'<path d="{il}" fill="none" stroke="{C["out"]}" stroke-width="{f1(ilw)}" stroke-linecap="round" stroke-linejoin="round"/>')
    d=T(fline if fl is None else fl,10);o.append(f'<path d="{d}" fill="{C["out"]}"/>' if d else '')
    dv=T(veins);o.append(f'<path d="{dv}" fill="{C["org"]}" stroke="#c84a10" stroke-width="{f1(ilw*.6)}"/>'+f'<path d="{T(vcore)}" fill="{C["yel"]}"/>')
    dc=T(cry);o.append(f'<path d="{dc}" fill="{C["corg"]}"/><path d="{T(c2)}" fill="{C["camb"]}"/><path d="{T(c3)}" fill="{C["ccre"]}"/>')
    o.append(f'<path d="{dc}" fill="none" stroke="#9a3f0c" stroke-width="{f1(ilw*.8)}" stroke-linejoin="round"/>')
    db=T(bone,8);dbo=T(bone&~HM,8);o.append(f'<path d="{db}" fill="{C["bone"]}"/><path d="{T(bsh,8)}" fill="{C["bsh"]}"/><path d="{dbo}" fill="none" stroke="#4a3a2e" stroke-width="{f1(ilw*.7)}" stroke-linejoin="round"/>')
    # ojos de ranura que brillan (arriba recta, pegada al ceño; abajo curva), con su contorno y un brillito
    P=lambda x,y:((x*K-cx0)*S+ox,(y*K-cy0)*S+oy);q=lambda x,y:'%s,%s'%tuple(map(f1,P(x,y)))
    E=[((644,212),(669,225),(656,233)),((734,217),(719,229),(731,234))]
    for a,b,c in E:
        o.append(f'<path d="M{q(*a)}L{q(*b)}Q{q(*c)} {q(*a)}Z" fill="url(#fg-key)" stroke="#5a1a08" stroke-width="{f1(ilw*.6)}" stroke-linejoin="round"/>')
    (p1,p2)=P(655,221),P(727,225);r=S*K
    o.append(f'<ellipse cx="{f1(p1[0])}" cy="{f1(p1[1])}" rx="{f1(1.3*r)}" ry="{f1(3.2*r)}" fill="#3a0d1a"/><ellipse cx="{f1(p2[0])}" cy="{f1(p2[1])}" rx="{f1(1.1*r)}" ry="{f1(2.8*r)}" fill="#3a0d1a"/>')
    o.append(f'<circle cx="{f1(p1[0]-3.5*r)}" cy="{f1(p1[1]-1.5*r)}" r="{f1(1.4*r)}" fill="#fff"/><circle cx="{f1(p2[0]+2.5*r)}" cy="{f1(p2[1]-1.2*r)}" r="{f1(1.1*r)}" fill="#fff"/>')
    o.append(f'<path d="{dF}" fill="none" stroke="{C["out"]}" stroke-width="{f1(lw)}" stroke-linejoin="round"/>')
    return ''.join(o)
EY=[(656,222),(727,226)];MO=(680,288)
def eyes(P,r=1.0):
    (a,b),(c,d),(m,n)=P(*EY[0]),P(*EY[1]),P(*MO)
    return (f'<g style="mix-blend-mode:screen"><ellipse cx="{f1(a)}" cy="{f1(b)}" rx="{f1(22*r)}" ry="{f1(13*r)}" transform="rotate(20 {f1(a)} {f1(b)})" fill="url(#fg-kge)" opacity=".55"/>'
            f'<ellipse cx="{f1(c)}" cy="{f1(d)}" rx="{f1(17*r)}" ry="{f1(11*r)}" transform="rotate(-15 {f1(c)} {f1(d)})" fill="url(#fg-kge)" opacity=".55"/>'
            f'<ellipse cx="{f1(m)}" cy="{f1(n)}" rx="{f1(52*r)}" ry="{f1(17*r)}" transform="rotate(10 {f1(m)} {f1(n)})" fill="url(#fg-kgm)" opacity=".6"/></g>')
GR=('<radialGradient id="fg-key" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff6b8"/><stop offset=".5" stop-color="#ffb21f"/><stop offset="1" stop-color="#ff5e00"/></radialGradient>'
    '<radialGradient id="fg-kge"><stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffa21a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="fg-kgm"><stop offset="0" stop-color="#ffd060" stop-opacity=".8"/><stop offset=".5" stop-color="#ff6a10" stop-opacity=".45"/><stop offset="1" stop-color="#ff4a00" stop-opacity="0"/></radialGradient>')
R=json.load(open('res.json'));x0,y0,BW,BH=R['box']
P1=lambda x,y:(x-x0,y-y0)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{GR}</defs>'+build(1/K,-x0,-y0,lw=float(VAR.get('lw',8)),ilw=float(VAR.get('ilw',3.6)))+eyes(P1)+'</svg>'
open(VAR.get('out','lava_estilo.svg'),'w').write(svg);print('cuerpo',len(svg),'bytes')
if 'icono' in sys.argv:
    # icono (animalito) 200x200: cabeza y hombros, con las animaciones de siempre (respira, ojos que laten, vapor,
    # y cada 6 s ruge con un rayo); sin filtros
    tr.DEC[0]=0
    CX,CY,SIDE=676,222,400;s=200/SIDE;X0,Y0=CX-SIDE//2,CY-SIDE//2
    P=lambda x,y:((x-X0)*s,(y-Y0)*s)
    art=build(s/K,0,0,crop=(X0*K,Y0*K,(X0+SIDE)*K,(Y0+SIDE)*K),simp=float(VAR.get('isimp',1.4)),lw=float(VAR.get('ilw2',5)),ilw=float(VAR.get('iilw',2.4)),speck=24,fl=keep(nd.binary_dilation(fline,disk(int(VAR.get('ifd',3))))&fg,30))
    (e1x,e1y),(e2x,e2y),(mx,my),(nx,ny),(ax,ay)=P(656,222),P(727,226),P(680,288),P(706,262),P(738,292)
    KT='keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"'
    glow=(f'<g style="mix-blend-mode:screen"><ellipse cx="{f1(e1x)}" cy="{f1(e1y)}" rx="10" ry="6.5" transform="rotate(20 {f1(e1x)} {f1(e1y)})" fill="url(#fg-kge)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/></ellipse>'
          f'<ellipse cx="{f1(e2x)}" cy="{f1(e2y)}" rx="8" ry="5.5" transform="rotate(-15 {f1(e2x)} {f1(e2y)})" fill="url(#fg-kge)" opacity=".6"><animate attributeName="opacity" values=".45;.85;.45;.45;1;1;.45" {KT}/></ellipse>'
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
    open(od+'/icon_art.svg','w').write(art);print('icono',len(art),'bytes')
    deco=('<defs><radialGradient id="fg-kail" cy="1" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff7a2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient></defs>'
     '<rect width="200" height="200" fill="url(#fg-kail)"/><g fill="#8a2634"><ellipse cx="26" cy="34" rx="58" ry="22"/><ellipse cx="170" cy="22" rx="66" ry="24"/><ellipse cx="96" cy="8" rx="50" ry="16"/></g>'
     '<g fill="#ffd27a"><circle cx="26" cy="120" r="3"/><circle cx="178" cy="132" r="2.5"/><circle cx="16" cy="78" r="2"/><circle cx="186" cy="90" r="2"/></g>')
    open(od+'/icon_deco.svg','w').write(deco)
