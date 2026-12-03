# utilidades: calcar una máscara con vtracer y devolver el «d» del camino (en coordenadas de la imagen * S + desplazamiento)
import vtracer,re,numpy as np
from PIL import Image
DEC=[1]
def trace(m,S=1.0,ox=0,oy=0,simp=1.2,speck=30,corner=70,length=6.0):
    h,w=m.shape
    rgba=np.zeros((h,w,4),np.uint8);rgba[...,3]=255;rgba[...,:3]=255;rgba[m,:3]=0
    cfg=vtracer.Config(clustering='bw',mode='spline',filter_speckle=speck,corner_threshold=corner,length_threshold=length,splice_threshold=45,simplify=simp,path_precision=1)
    svg=cfg.convert_pixels(rgba.tobytes(),w,h)
    out=[]
    for pm in re.finditer(r'<path d="([^"]+)"[^>]*?(?:transform="translate\(([-\d.]+),([-\d.]+)\)")?[^>]*?/>',svg):
        d,tx,ty=pm.group(1),float(pm.group(2) or 0),float(pm.group(3) or 0)
        fill=re.search(r'fill="([^"]+)"',pm.group(0));
        if fill and fill.group(1).lower() in('#ffffff','#fff','white'):continue
        out.append(remap(d,S,ox,oy,tx,ty))
    return ' '.join(out),svg
def remap(d,S,ox,oy,tx,ty):
    toks=re.findall(r'[MLCQZHVSmlcqzhvs]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?',d)
    N={'M':2,'L':2,'C':6,'Q':4,'S':4,'H':1,'V':1,'Z':0}
    o=[];i=0;cx=cy=0;sx=sy=0;cmd=None
    f=(lambda v:('%.1f'%v).rstrip('0').rstrip('.')) if DEC[0] else (lambda v:'%d'%round(v))
    P=lambda x,y:f((x+tx)*S+ox)+','+f((y+ty)*S+oy)
    while i<len(toks):
        t=toks[i]
        if t.isalpha():cmd=t;i+=1
        if cmd in 'Zz':o.append('Z');cx,cy=sx,sy;cmd=None;continue
        U=cmd.upper();rel=cmd.islower();n=N[U]
        a=[float(x) for x in toks[i:i+n]];i+=n
        if U=='H':a=[a[0]+(cx if rel else 0),cy];rel=False;U='L'
        elif U=='V':a=[cx,a[0]+(cy if rel else 0)];rel=False;U='L'
        if rel:a=[v+(cx if k%2==0 else cy) for k,v in enumerate(a)]
        pts=[P(a[k],a[k+1]) for k in range(0,len(a),2)]
        o.append(U+' '.join(pts));cx,cy=a[-2],a[-1]
        if U=='M':sx,sy=cx,cy;cmd='l' if cmd=='m' else 'L'
    return ''.join(o)
