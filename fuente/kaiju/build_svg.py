# arma lava.svg (cuerpo completo), lava_head.svg (solo la cabeza) y lava_glow.svg (lo que brilla) con res.json de forma.py
import json,numpy as np,sys,math,os,re
sys.path.insert(0,'.')
R=json.load(open('res.json'));x0,y0,BW,BH=R['box'];W=R['W']
# cuerpo: base, sombra suave, tono hondo y contorno; cristales: orilla, brillo, centro y contorno; garras color hueso
C={'body':('#463872','#33285d','#221943','#160e2e'),'cr':('#ff8a1f','#ffbf4d','#fff2c4','#9a3f0c'),
   'hn':('#2c2244','#1e1733','#100a20'),'hl':'#4a3c6e','bone':('#eadfc6','#b9a586','#4a3a2e')}
BL='<filter id="fg-ksb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="fg-khb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="fg-kgb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>'
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def pt(p):return f1(p[0]-x0)+','+f1(p[1]-y0)
def line(d,col,w=W):return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{f1(w)}" stroke-linejoin="round"/>'
def part(k):
    p=R['parts'][k];f,s,dc,o=C['body']
    deep=f'<path d="{p["dp"]}" fill="{dc}" filter="url(#fg-ksb)"/>' if p.get('dp') else ''
    fold=''.join(f'<path d="{d}"/>' for d in p.get('fold',[]))
    fold=f'<g fill="none" stroke="{o}" stroke-width="{f1(W*.55)}" stroke-linecap="round" stroke-linejoin="round">{fold}</g>' if fold else ''
    ck=''.join(p.get('crk',[]))
    ck=(f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{ck}" stroke="#ff6a10" stroke-width="{f1(W*2.6)}" opacity=".55" filter="url(#fg-kgb)"/>'
        f'<path d="{ck}" stroke="#ff7a1a" stroke-width="{f1(W*.88)}"/><path d="{ck}" stroke="#ffd34a" stroke-width="{f1(W*.34)}"/></g>') if ck else ''
    return (f'<clipPath id="fg-{k}"><path d="{p["d"]}"/></clipPath><path d="{p["d"]}" fill="{f}"/>'
            f'<g clip-path="url(#fg-{k})"><path d="{p["sh"]}" fill="{s}" filter="url(#fg-ksb)"/>{deep}{fold}{ck}</g>'+line(p['d'],o))
# ---- púas: conos limpios con la base dentro del cuerpo
def cone(base,tip,w,bend=0.):
    b=np.array(base,float);t=np.array(tip,float);dv=t-b;L=np.hypot(*dv);u=dv/L;n=np.array([-u[1],u[0]])
    bc=b-u*w*.6;L2=np.hypot(*(t-bc));b1,b2=bc+n*w/2,bc-n*w/2
    c1=(b1+t)/2+n*w*.12+n*bend*L2;c2=(b2+t)/2-n*w*.05+n*bend*L2
    d=f'M{pt(b1)}Q{pt(c1)} {pt(t)}Q{pt(c2)} {pt(b2)}Z'
    s=1 if (n[0]+n[1])<0 else -1
    m1=bc+n*s*w*.05;cm=(m1+t)/2+n*bend*L2+n*s*w*.02;bs=bc-n*s*w/2*1.6;cs=(bs+t)/2-n*s*w*.3+n*bend*L2
    return d,f'M{pt(m1)}Q{pt(cm)} {pt(t)}Q{pt(cs)} {pt(bs)}Z'
cid=[0]
def conep(base,tip,w,bend,col,lw):
    d,sh=cone(base,tip,w,bend);cid[0]+=1;op=d[:d.index('Z')]
    return (f'<clipPath id="fg-k{cid[0]}"><path d="{d}"/></clipPath><path d="{d}" fill="{col[0]}"/><path d="{sh}" fill="{col[1]}" clip-path="url(#fg-k{cid[0]})"/>'
            f'<path d="{op}" fill="none" stroke="{col[-1]}" stroke-width="{f1(lw)}" stroke-linejoin="round" stroke-linecap="round"/>')
from curvas import SP
def spikes(g):return ''.join(conep(b,t,w,bd,C['hn'],W*.7) for b,t,w,bd in SP[g])
# ---- garras: medialunas curvas y afiladas, color hueso con sombra del lado de abajo
def claw(b,t,w,bend):
    b=np.array(b,float);t=np.array(t,float);L=np.hypot(*(t-b));u=(t-b)/L;n=np.array([-u[1],u[0]])
    b1,b2=b+n*w/2,b-n*w/2
    c1=(b1+t)/2+n*(bend*L+w*.18);c2=(b2+t)/2+n*bend*L*.7
    s=1 if n@np.array([1,1])>0 else -1
    cm=(b+t)/2+n*bend*L*.86
    edge,ce=(b1,c1) if s>0 else (b2,c2)
    d=f'M{pt(b1)}Q{pt(c1)} {pt(t)}Q{pt(c2)} {pt(b2)}Z'
    sh=f'M{pt(b+n*s*w*.06)}Q{pt(cm)} {pt(t)}Q{pt(ce)} {pt(edge)}Z'
    cid[0]+=1;op=d[:d.index('Z')]
    hl=f'M{pt(b-n*s*w*.18+u*w*.4)}Q{pt((b+t)/2-n*s*w*.12+n*bend*L*.8)} {pt(b+u*L*.72+n*bend*L*.5)}'
    return (f'<clipPath id="fg-k{cid[0]}"><path d="{d}"/></clipPath><path d="{d}" fill="{C["bone"][0]}"/><path d="{sh}" fill="{C["bone"][1]}" clip-path="url(#fg-k{cid[0]})"/>'
            f'<path d="{hl}" fill="none" stroke="#fff" stroke-width="{f1(w*.16)}" stroke-linecap="round" opacity=".7"/>'
            f'<path d="{op}" fill="none" stroke="{C["bone"][2]}" stroke-width="{f1(W*.62)}" stroke-linejoin="round" stroke-linecap="round"/>')
CLW=[claw(*c) for c in R['claw']]
CL={'arm':CLW[0:4],'barm':CLW[4:8],'fleg':CLW[8:11],'bleg':CLW[11:14]}
# ---- cristales de la cola: orilla naranja, brillo ámbar y centro claro
def shard(P):
    P=np.array(P);c=P[0]*.5+P[4]*.5;ax=P[2]-c;cc=c+ax*.42
    def sc(k):return 'M'+'L'.join(pt(cc+(p-cc)*k) for p in P)+'Z'
    d='M'+'L'.join(pt(p) for p in P)+'Z'
    return (f'<path d="{d}" fill="{C["cr"][0]}"/><path d="{sc(.62)}" fill="{C["cr"][1]}" filter="url(#fg-khb)"/><path d="{sc(.32)}" fill="{C["cr"][2]}" filter="url(#fg-khb)"/>'
            f'<path d="{d}" fill="none" stroke="{C["cr"][3]}" stroke-width="{f1(W*.62)}" stroke-linejoin="miter" stroke-miterlimit="6"/>')
def horns():
    o=''
    for i,h in enumerate(R['horns']):
        o+=(f'<clipPath id="fg-h{i}"><path d="{h["d"]}"/></clipPath><path d="{h["d"]}" fill="{C["hn"][0]}"/><g clip-path="url(#fg-h{i})">'
            f'<path d="{h["lt"]}" fill="{C["hl"]}" filter="url(#fg-khb)"/><path d="{h["sh"]}" fill="{C["hn"][1]}" filter="url(#fg-khb)"/></g>'+line(h['d'],C['hn'][2],W*.9))
    return o
HHL=f'<g transform="translate({-x0} {-y0})"><g data-h="horn" fill="#fff" opacity=".22" filter="url(#fg-khb)">'+open('hornhl.svg').read()+'</g></g>'
o=[]
c=R['cr'];o.append(f'<clipPath id="fg-cr"><path d="{c["d"]}"/></clipPath><path d="{c["d"]}" fill="{C["cr"][0]}"/><g clip-path="url(#fg-cr)">'
  f'<path d="{c["e1"]}" fill="{C["cr"][1]}" filter="url(#fg-khb)"/><path d="{c["e2"]}" fill="{C["cr"][2]}" filter="url(#fg-khb)"/></g>'+line(c['d'],C['cr'][3]))
o.append(''.join(shard(s) for s in R['tcr']))
o.append(part('tail'))
o.append(part('barm')+''.join(CL['barm'])+spikes('barm'))
o.append(part('bleg')+''.join(CL['bleg']))
o.append(part('torso')+spikes('back')+spikes('right')+spikes('frill')+spikes('chin'))
o.append(part('fleg')+''.join(CL['fleg']))
o.append(horns()+HHL)
o.append(part('jaw')+part('head'))
o.append(part('arm')+spikes('farm')+part('hand')+''.join(CL['arm']))
FACE0=open('face.svg').read();HL=open('hl.svg').read();FACE=FACE0+HL
o.append(f'<g transform="translate({-x0} {-y0})">{FACE}</g>')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{BL}</defs>'+''.join(o)+'</svg>'
open('lava.svg','w').write(svg)
HEADONLY=spikes('frill')+spikes('chin')+horns()+HHL+part('jaw')+part('head')
HL1=re.search(r'<g data-h="head".*?</g>',HL,re.S).group(0)
open('lava_head.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BW} {BH}"><defs>{BL}</defs>'+HEADONLY+f'<g transform="translate({-x0} {-y0})">{FACE0}{HL1}</g></svg>')
# capa que brilla: solo grietas, cristales, ojos y boca; lo demás en negro
g=svg
for c in list(C['body'])+list(C['hn'])+list(C['bone'])+[C['hl'],C['cr'][3],'#1e1438','#3a0d1a','#7a2a08','#fff']:g=g.replace(f'"{c}"','"#000"')
g=re.sub(r'<g data-h=.*?</g>','',g,flags=re.S)
open('lava_glow.svg','w').write(g);print(len(svg),'bytes')
