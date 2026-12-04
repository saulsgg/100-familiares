#!/usr/bin/env python3
"""Letrero del robo grande con el poder de Lava (dic 2026): textura de roca con grietas de magma que laten y racimos de
cristales de ámbar en las puntas. Escribe el bloque «RIB-LAVA» al final de fuente/juego/juego.css (se puede volver a correr)."""
import random, os, re
random.seed(11)
W,H,NX,NY=240,120,5,4; CW,CH=W/NX,H/NY
J={(i,j):(random.uniform(-11,11),random.uniform(-8,8)) for i in range(NX) for j in range(NY)}
def V(i,j):
    ox=CW/2 if j%2 else 0; jx,jy=J[(i%NX,j%NY)]
    return (i*CW+ox+jx, j*CH+jy)
f=lambda v:f'{v:.0f}'
ROCK=['#3e2a22','#4a3027','#36231c','#523629','#44291f']
def cell(i,j):
    a,b,c,d=V(i,j),V(i+1,j),V(i+1+(j%2),j+1),V(i+(j%2),j+1)
    if j%2==0: c,d=V(i+1,j+1),V(i,j+1)
    return [a,b,c,d]
def shrink(P,g):
    cx=sum(p[0] for p in P)/len(P); cy=sum(p[1] for p in P)/len(P)
    out=[]
    for x,y in P:
        dx,dy=x-cx,y-cy; L=(dx*dx+dy*dy)**.5 or 1
        out.append((x-dx/L*g,y-dy/L*g))
    return out
def pts(P,dx=0,dy=0): return ' '.join(f'{f(x+dx)},{f(y+dy)}' for x,y in P)
rock=[];col={}
for j in range(NY):
    for i in range(NX):
        P=shrink(cell(i,j),2.6); c=ROCK[(i*3+j*2)%len(ROCK)]
        # luz arriba a la izquierda y sombra abajo a la derecha (3 tonos)
        rock.append(f'<polygon points="{pts(P)}" fill="{c}"/><polyline points="{pts([P[3],P[0],P[1]])}" stroke="#6b4a3a"/><polyline points="{pts([P[1],P[2],P[3]])}" stroke="#24130d"/>')
# vena de magma que cruza todo el letrero (por la juntura de la fila 2) y unas ramitas
vein=[V(i,2) for i in range(NX+1)]
br=[[V(1,2),V(1,3)],[V(3,2),V(3,1)],[V(4,2),V(4+0,3)],[V(0,1),V(1,1)]]
def crack(dx,dy):
    s=''
    for P,wd in [(vein,1)]+[(b,.7) for b in br]:
        p=pts(P,dx,dy)
        s+=(f'<polyline points="{p}" stroke="#ff5a10" stroke-opacity=".4" stroke-width="{10*wd:.1f}"/>'
            f'<polyline points="{p}" stroke="#ff8a1a" stroke-width="{3.6*wd:.1f}"/><polyline points="{p}" stroke="#fff1b0" stroke-width="{1.3*wd:.1f}"/>')
    return s
cr=crack(0,0)
# todo se dibuja una vez y se repite alrededor con <use> para que el mosaico no tenga costuras
UT=''.join(f'<use href="#R" x="{dx}" y="{dy}"/>' for dx in (-W,0,W) for dy in (-H,0,H) if dx or dy)
UC=''.join(f'<use href="#C" x="{dx}" y="{dy}"/>' for dx in (-W,0,W) for dy in (-H,0,H) if dx or dy)
def svg(anim):
    a='<animate attributeName="opacity" values=".55;1;.7;1;.55" dur="1.8s" repeatCount="indefinite"/>' if anim else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#170906"/>'
            +'<g id="R" fill="none" stroke-width="1.6" stroke-linejoin="round">'+''.join(rock)+'</g>'+UT+f'<g>{a}<g id="C" fill="none" stroke-linejoin="round" stroke-linecap="round">{cr}</g>{UC}</g></svg>')
# racimo de cristales de ámbar (3 tonos, contorno oscuro), sobre un pedazo de roca
def crys(x,y,w,h,r):
    t=f'rotate({r} {x} {y})'
    L=[(x-w/2,y),(x-w/2,y-h*.72),(x,y-h),(x,y)]; R=[(x,y),(x,y-h),(x+w/2,y-h*.72),(x+w/2,y)]
    hl=[(x+w*.1,y-h*.12),(x+w*.1,y-h*.8),(x+w*.26,y-h*.66),(x+w*.26,y-h*.12)]
    return (f'<g transform="{t}"><polygon points="{pts(L)}" fill="#ff8a1a"/><polygon points="{pts(R)}" fill="#ffd23f"/>'
            f'<polygon points="{pts(hl)}" fill="#fffbd0"/><polygon points="{pts(L[:3]+R[2:])}" fill="none" stroke="#3a1408" stroke-width="3.2" stroke-linejoin="round"/>'
            f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-h}" stroke="#3a1408" stroke-width="1.6"/></g>')
cl=(f'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="120" viewBox="0 0 100 120">'
    +crys(30,104,22,56,-24)+crys(72,104,20,48,22)+crys(51,100,28,88,0)
    +'<path d="M8 118 C10 100 26 96 40 100 C52 92 70 94 80 100 C90 98 96 108 94 118 Z" fill="#3e2a22" stroke="#170906" stroke-width="3" stroke-linejoin="round"/>'
    +'<path d="M22 104 L36 108 L48 102 L60 108 L74 104" fill="none" stroke="#ff8a1a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>')
u=lambda s:'url("data:image/svg+xml,'+s.replace('%','%25').replace('#','%23').replace('"',"'").replace('<','%3C').replace('>','%3E')+'")'
css=f"""/* RIB-LAVA (sale de fuente/kaiju/rib_lava.py; no editar a mano) — el letrero del robo con el poder de Lava
   (fxHoldCinta(…,'fx-fire fx-lava') en j_fxp.js): roca con grietas de magma que laten y cristales de ámbar en las puntas */
.rib.fx-lava{{background:{u(svg(True))} 0 0/240px 120px,#170906;box-shadow:0 0 0 3px #170906,0 0 0 6px #ff7a1a,0 0 0 9px #3a1408,0 0 46px rgba(255,90,20,.6),0 18px 40px rgba(0,0,0,.55)}}
.rib.fx-lava b,.rib.fx-lava small{{position:relative;z-index:1}}
.rib.fx-lava b{{text-shadow:-2px -2px 0 #3a1408,2px -2px 0 #3a1408,-2px 2px 0 #3a1408,2px 2px 0 #3a1408,0 0 10px #ffd23f,0 0 22px #ff8a1a,0 0 40px #ff4a10,0 6px 0 #241008;animation:fxRibL 1.8s ease-in-out infinite}}
.rib.fx-lava small{{color:#ffe0b0;text-shadow:0 2px 0 #170906,0 0 8px rgba(255,120,30,.8)}}
@keyframes fxRibL{{0%,100%{{color:#fff1c2}}45%{{color:#ffc061}}65%{{color:#fff8dc}}}}
.rib.fx-lava::before,.rib.fx-lava::after{{content:'';position:absolute;bottom:-6%;width:clamp(64px,13vmin,132px);height:135%;background:{u(cl)} center bottom/contain no-repeat;filter:drop-shadow(0 0 8px rgba(255,170,40,.9));animation:fxRibC 1.4s ease-in-out infinite alternate;pointer-events:none}}
.rib.fx-lava::before{{left:calc(20vw + 1.5vw)}}
.rib.fx-lava::after{{right:calc(20vw + 1.5vw);transform:scaleX(-1);animation-delay:-.7s}}
@keyframes fxRibC{{to{{filter:drop-shadow(0 0 16px rgba(255,200,70,1)) brightness(1.18)}}}}
.lite .rib.fx-lava{{background:{u(svg(False))} 0 0/240px 120px,#170906}}
.lite .rib.fx-lava b,.lite .rib.fx-lava::before,.lite .rib.fx-lava::after{{animation:none}}
/* /RIB-LAVA */
"""
p=os.path.join(os.path.dirname(__file__),'..','juego','juego.css');s=open(p).read()
s=re.sub(r'/\* RIB-LAVA .*?/\* /RIB-LAVA \*/\n','',s,flags=re.S)
open(p,'w').write(s.rstrip('\n')+'\n'+css)
print('ok',len(css))
