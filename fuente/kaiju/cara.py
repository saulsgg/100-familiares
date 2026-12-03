# cara del kaiju «Lava» (face.svg), dibujada sobre la referencia de Gemini: casi de frente, ceño de piel que tapa
# la parte de arriba de los ojos, ojos de ranura que brillan, hocico ancho con dos fosas y la boca enseñando los dientes
# apretados (muchos dientes color hueso, de arriba y de abajo, con la lava brillando entre ellos y las comisuras hacia abajo).
# Coordenadas de la referencia a 1000x1000 (las mismas de curvas.py). La usan build_svg.py y icon.py.
import numpy as np,sys
sys.path.insert(0,'.')
from curvas import crs,bez
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
pt=lambda p:f1(p[0])+','+f1(p[1])
O='#160e2e';BODY='#463872';DEEP='#221943';BONE=('#eadfc6','#b9a586','#4a3a2e')
# ---- boca: orilla de arriba (labio) y de abajo, de la comisura izquierda a la derecha
T=[(560,201),(586,205),(610,209),(632,213),(652,217),(670,222),(683,229)]
B=[(560,201),(570,214),(586,227),(606,237),(630,244),(652,246),(670,243),(683,229)]
def poly(L,n=40):
    P=np.array(crs(L,False,8));d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    return lambda t:np.array([np.interp(t*d[-1],d,P[:,0]),np.interp(t*d[-1],d,P[:,1])])
tT=poly(T);tB=poly(B)
def ybot(x):
    P=np.array(crs(B,False,8));o=np.argsort(P[:,0]);return np.interp(x,P[o,0],P[o,1])
def ytop(x):
    P=np.array(crs(T,False,8));o=np.argsort(P[:,0]);return np.interp(x,P[o,0],P[o,1])
mo='M'+pt(T[0])+bez(T,False)[len('M'+pt(T[0])):]+bez(B[::-1],False)[len('M'+pt(B[-1])):]+'Z'
def tooth(base,dirv,w,L,bend=0.):
    b=np.array(base);u=np.array(dirv)/np.hypot(*dirv);n=np.array([-u[1],u[0]])
    b1,b2,t=b+n*w/2,b-n*w/2,b+u*L+n*bend*L
    c1=(b1+t)/2+n*w*.12;c2=(b2+t)/2-n*w*.05
    d=f'M{pt(b1-u*3)}L{pt(b1)}Q{pt(c1)} {pt(t)}Q{pt(c2)} {pt(b2)}L{pt(b2-u*3)}Z'
    s=f'M{pt(b-u*3)}L{pt(b)}Q{pt((b+t)/2-n*w*.04)} {pt(t)}Q{pt(c2)} {pt(b2)}L{pt(b2-u*3)}Z'
    return d,s
teeth=[];shade=[]
# dientes de arriba: 12, los colmillos (2.° y 11.°) más largos; apuntan hacia abajo
UL=[.52,.82,.56,.5,.6,.52,.8,.5];UW=[13,15,14,13,14,13,15,12]
for i in range(8):
    t=.08+i*.84/7;b=tT(t);h=ybot(b[0])-b[1]
    d,s=tooth(b,(0,1),UW[i],h*UL[i],-.05 if i<4 else .05);teeth.append(d);shade.append(s)
# dientes de abajo: 11, entre los de arriba; apuntan hacia arriba
LL=[.4,.58,.42,.4,.44,.56,.4];LW=[12,13,12,12,13,13,11]
for i in range(7):
    t=.15+i*.72/6;b=tB(t);h=b[1]-ytop(b[0])
    d,s=tooth(b,(0,-1),LW[i],h*LL[i],.05 if i<3 else -.05);teeth.append(d);shade.append(s)
TE=''.join(f'<path d="{d}" fill="{BONE[0]}"/><path d="{s}" fill="{BONE[1]}"/>' for d,s in zip(teeth,shade))
TO=''.join(f'<path d="{d[:d.index("Z")]}"/>' for d in teeth)
mid='M'+'L'.join(pt((tT(t)+tB(t))/2) for t in np.linspace(.03,.97,18))
o=[]
o.append('<defs><radialGradient id="fg-kye" cx=".45" cy=".5" r=".62"><stop offset="0" stop-color="#fff4b0"/><stop offset=".45" stop-color="#ffb21f"/><stop offset="1" stop-color="#ff5e00"/></radialGradient>'
  '<radialGradient id="fg-km" gradientUnits="userSpaceOnUse" cx="624" cy="222" r="62"><stop offset="0" stop-color="#fff2a6"/><stop offset=".3" stop-color="#ffb22e"/><stop offset=".65" stop-color="#ff5a14"/><stop offset="1" stop-color="#8a1a14"/></radialGradient>'
  '<radialGradient id="fg-kyh"><stop offset="0" stop-color="#ff9a1a" stop-opacity=".85"/><stop offset=".5" stop-color="#ff7010" stop-opacity=".35"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient></defs>')
# resplandor de la boca sobre la piel
o.append('<ellipse cx="622" cy="222" rx="72" ry="28" transform="rotate(14 622 222)" fill="url(#fg-kyh)" opacity=".5"/>')
# boca: lava, línea de lava entre los dientes, dientes y contorno
o.append(f'<path d="{mo}" fill="url(#fg-km)"/>')
o.append(f'<path d="{mid}" fill="none" stroke="#fff0a0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>')
o.append(f'<g clip-path="url(#fg-kmo)">{TE}<g fill="none" stroke="{BONE[2]}" stroke-width="1.7" stroke-linejoin="round">{TO}</g></g>')
o.insert(1,f'<clipPath id="fg-kmo"><path d="{mo}"/></clipPath>')
o.append(f'<path d="{mo}" fill="none" stroke="{O}" stroke-width="5.5" stroke-linejoin="round"/>')
# comisura derecha hacia abajo (la izquierda la hace el pliegue del cachete)
o.append(f'<path d="M681,236 Q690,230 692,218" fill="none" stroke="{O}" stroke-width="3.2" stroke-linecap="round"/>')
# hocico: fosas, orilla de la nariz y arrugas del gruñido
o.append(f'<path d="M616,206 Q640,200 668,206 Q680,210 682,220 L640,214Z" fill="{DEEP}" opacity=".55"/>')
o.append(f'<path d="M628,194 Q646,184 672,194" fill="none" stroke="{O}" stroke-width="2.8" stroke-linecap="round"/>'
  f'<ellipse cx="639" cy="200" rx="4.8" ry="2.3" transform="rotate(22 639 200)" fill="{O}"/><ellipse cx="662" cy="203" rx="4.2" ry="2.1" transform="rotate(8 662 203)" fill="{O}"/>'
  f'<g fill="none" stroke="{O}" stroke-width="2.4" stroke-linecap="round"><path d="M622,190 Q610,197 604,208"/><path d="M676,198 Q685,204 687,214"/></g>')
# cuencas hondas: la orilla de arriba es el ceño (recta y bajando hacia la nariz), la de abajo se pierde en la piel
o.append(f'<path d="M578,158 L604,162 L630,172 L648,186 Q640,196 620,193 Q596,188 584,174Z" fill="{DEEP}"/>'
  f'<path d="M650,192 L672,184 L696,170 Q698,184 686,194 Q670,202 654,200Z" fill="{DEEP}"/>')
o.append('<ellipse cx="612" cy="178" rx="26" ry="15" transform="rotate(24 612 178)" fill="url(#fg-kyh)"/><ellipse cx="670" cy="190" rx="21" ry="12" transform="rotate(-18 670 190)" fill="url(#fg-kyh)"/>')
# ojos de ranura: arriba recta (pegada al ceño), abajo curva
o.append('<path d="M590,165 L632,182 Q606,190 590,165Z" fill="url(#fg-kye)" stroke="#7a2a08" stroke-width="2.4" stroke-linejoin="round"/>'
  '<path d="M652,193 L689,178 Q680,198 652,193Z" fill="url(#fg-kye)" stroke="#7a2a08" stroke-width="2.4" stroke-linejoin="round"/>'
  '<ellipse cx="614" cy="178" rx="1.7" ry="4.2" fill="#3a0d1a"/><ellipse cx="672" cy="189" rx="1.4" ry="3.4" fill="#3a0d1a"/>'
  '<circle cx="607" cy="175" r="1.8" fill="#fff"/><circle cx="666" cy="190" r="1.4" fill="#fff"/>')
# orilla del ceño: línea delgada (contorno) para que se lea en chiquito
o.append(f'<g fill="none" stroke="{O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M578,158 L604,162 L630,172 L648,186"/><path d="M650,192 L672,184 L696,170"/></g>')
open('face.svg','w').write(''.join(x+'\n' for x in o));print('ok')
