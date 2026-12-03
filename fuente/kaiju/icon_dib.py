# icono (animalito) del kaiju Lava con el modelo de caricatura: la cabeza y los hombros del dibujo, calcados de
# clases.npz (dib_clases.py) en 200x200, más sencillo que el cuerpo completo (sin las grietas rojas delgaditas).
# Respira, le brillan los ojos, echa vapor por la nariz y cada 6 s ruge (con un rayo). Sin filtros.
import json,numpy as np,sys,re
sys.path.insert(0,'.')
from scipy import ndimage as nd
import tr
from tr import trace
tr.DEC[0]=0
Z=np.load('clases.npz');lab=Z['lab'];fg=Z['fg'];names=list(Z['names']);K=2
# cuadro del icono en la imagen (1x): centro y lado
CX,CY,SIDE=676,222,400;s=200/SIDE
X0,Y0=CX-SIDE//2,CY-SIDE//2
crop=lambda m:m[Y0*K:(Y0+SIDE)*K,X0*K:(X0+SIDE)*K]
def M(*ks):return crop(np.isin(lab,[names.index(k) for k in ks]))
def sm(m,sg=1.2):return nd.gaussian_filter(m.astype(np.float32),sg)>.5
def T(m,simp=2.0,speck=40):return trace(sm(m),s/K,0,0,simp=simp,speck=speck,corner=60,length=4.0)[0]
P=lambda x,y:((x-X0)*s,(y-Y0)*s)
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
C={'base':'#463872','shad':'#33285d','deep':'#221943','hl':'#6b608e','org':'#ff7a1a','yel':'#ffd34a',
   'corg':'#ff8a1f','camb':'#ffbf4d','ccre':'#fff2c4','cedge':'#9a3f0c','bone':'#eadfc6','bsh':'#b9a586','out':'#160e2e'}
L=[('base',T(crop(fg),2.4,60)),('shad',T(M('shad','deep'))),('deep',T(M('deep'))),('hl',T(M('hl'),2.0,60)),
   ('org',T(M('org','yel'),1.6,30)),('yel',T(M('yel'),1.6,30)),
   ('corg',T(M('corg','camb','ccre','cedge'))),('camb',T(M('camb','ccre'))),('ccre',T(M('ccre'),2.0,50)),('cedge',T(M('cedge'),2.0,50)),
   ('bone',T(M('bone','bsh'),1.4,20)),('bsh',T(M('bsh'),1.6,30)),('out',T(M('out'),1.4,24))]
art=''.join(f'<path d="{d}" fill="{C[k]}"/>' for k,d in L if d)
art+=f'<path d="{L[0][1]}" fill="none" stroke="{C["out"]}" stroke-width="2.2" stroke-linejoin="round"/>'
# ojos, boca, nariz (coordenadas de la imagen)
(e1x,e1y),(e2x,e2y),(mx,my),(nx,ny),(ax,ay)=P(658,220),P(726,227),P(680,288),P(706,262),P(738,292)
KT='keyTimes="0;.25;.5;.7;.74;.9;1" dur="6s" repeatCount="indefinite"'
glow=(f'<g style="mix-blend-mode:screen"><ellipse cx="{f1(e1x)}" cy="{f1(e1y)}" rx="9" ry="6" transform="rotate(20 {f1(e1x)} {f1(e1y)})" fill="url(#fg-kaie)" opacity=".7"><animate attributeName="opacity" values=".55;.95;.55;.55;1;1;.55" {KT}/></ellipse>'
      f'<ellipse cx="{f1(e2x)}" cy="{f1(e2y)}" rx="7" ry="5" transform="rotate(-15 {f1(e2x)} {f1(e2y)})" fill="url(#fg-kaie)" opacity=".7"><animate attributeName="opacity" values=".55;.95;.55;.55;1;1;.55" {KT}/></ellipse>'
      f'<ellipse cx="{f1(mx)}" cy="{f1(my)}" rx="30" ry="10" transform="rotate(10 {f1(mx)} {f1(my)})" fill="url(#fg-kaim)" opacity=".35"><animate attributeName="opacity" values=".3;.5;.3;.3;1;.9;.3" {KT}/></ellipse></g>')
roar=(f'<g fill="none" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;.72;.76;.88;1" dur="6s" repeatCount="indefinite"/>'
      f'<path d="M{f1(ax+6)} {f1(ay-12)} q9 12 0 24"/><path d="M{f1(ax+16)} {f1(ay-20)} q15 20 0 40"/><path d="M{f1(ax+26)} {f1(ay-28)} q21 28 0 56"/></g>')
steam=''.join(f'<circle cx="{f1(nx)}" cy="{f1(ny)}" r="3" fill="url(#fg-kais)" opacity="0"><animate attributeName="cy" values="{f1(ny)};{f1(ny-40)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="cx" values="{f1(nx)};{f1(nx+18)}" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="r" values="3;13" dur="2.4s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin="{b}s" repeatCount="indefinite"/></circle>' for b in (0,.8,1.6))
defs=('<defs><radialGradient id="fg-kaie"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffb020"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="fg-kaim"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".4" stop-color="#ff8a1a" stop-opacity=".9"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="fg-kais"><stop offset="0" stop-color="#e8e2f0" stop-opacity=".8"/><stop offset="1" stop-color="#c8c0d4" stop-opacity="0"/></radialGradient></defs>')
rayo=('<g opacity="0"><animate attributeName="opacity" values="0;0;1;.2;1;0;0" keyTimes="0;.71;.72;.735;.75;.8;1" dur="6s" repeatCount="indefinite"/><rect width="200" height="200" fill="#b9c8ff" opacity=".35"/>'
 '<path d="M24 0 L32 22 L22 26 L40 58 L30 62 L50 96" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>')
# al rugir se sacude un poquito (todo el dibujo); respira siempre
shake=(f'<animateTransform attributeName="transform" type="rotate" values="0 100 160;0 100 160;-3 100 160;2 100 160;-1.5 100 160;0 100 160" keyTimes="0;.7;.74;.78;.84;.9" dur="6s" repeatCount="indefinite"/>')
art=(defs+rayo+'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="3.4s" repeatCount="indefinite"/>'
     f'<g>{shake}{art}{glow}{roar}</g></g>'+steam)
art=re.sub(r'\s+',' ',art).replace('> <','><')
open('icon_art.svg','w').write(art);print(len(art),'bytes',{k:len(d) for k,d in L})
deco=('<defs><radialGradient id="fg-kail" cy="1" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff7a2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient></defs>'
 '<rect width="200" height="200" fill="url(#fg-kail)"/><g fill="#8a2634"><ellipse cx="26" cy="34" rx="58" ry="22"/><ellipse cx="170" cy="22" rx="66" ry="24"/><ellipse cx="96" cy="8" rx="50" ry="16"/></g>'
 '<g fill="#ffd27a"><circle cx="26" cy="120" r="3"/><circle cx="178" cy="132" r="2.5"/><circle cx="16" cy="78" r="2"/><circle cx="186" cy="90" r="2"/></g>')
open('icon_deco.svg','w').write(deco)
