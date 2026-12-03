# Kaiju, paso 3 (ver LEEME.txt): pone <kj>_icon_art.svg y <kj>_icon_deco.svg en AV1.<kj> de avatars.js (en renglones de
# ~2500 letras). Si AV1.<kj> todavía no existe, lo agrega después de AV1.lava. Después: python3 fuente/juego/build.py
#   python3 put_icon.py kj=lava
import os
from kcfg import CFG,kj
KJ=kj();G=CFG[KJ]
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','avatars.js')
s=open(F).read();art=open(KJ+'_icon_art.svg').read();deco=open(KJ+'_icon_deco.svg').read()
assert "'" not in art+deco
# la quijada del icono (de asoma.py): al rugir abre la boca. El cuerpo se dibuja tal cual; encima, la boca por dentro,
# otra vez la parte de arriba de los dientes y la quijada, que gira sobre su bisagra (en modo ligero se quitan las
# animaciones y se queda cerrada)
JF=KJ+'_icon_jaw.json'
if os.path.exists(JF) and 'fg-kart' not in art:
    import json,re
    J=json.load(open(JF));hx,hy=J['hin'];d=J['deg']
    m=re.search(r'<animateTransform attributeName="transform" type="rotate"[^>]*/>',art);a0=m.end();a1=art.index('<g style="mix-blend-mode:screen">',a0)
    body=art[a0:a1];R=lambda v:f'{v} {hx} {hy}'
    jaw=(f'<g id="fg-kart">{body}</g><path d="{J["inner"]}" fill="#2a0a14" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.7;.705;.895;.9;1" dur="6s" repeatCount="indefinite"/></path>'
         f'<use href="#fg-kart" clip-path="url(#fg-kat)"/><g><animateTransform attributeName="transform" type="rotate" values="{R(0)};{R(0)};{R(d)};{R(d*.75)};{R(d)};{R(0)};{R(0)}" keyTimes="0;.7;.735;.79;.84;.9;1" dur="6s" repeatCount="indefinite"/>'
         f'<use href="#fg-kart" clip-path="url(#fg-kaj)"/></g>')
    art=art[:a0]+jaw+art[a1:]
    i=art.index('</defs>');art=art[:i]+f'<clipPath id="fg-kaj"><path d="{J["jaw"]}"/></clipPath><clipPath id="fg-kat"><path d="{J["top"]}"/></clipPath>'+art[i:]
def chunks(t,n=2500):
    out=[];i=0
    while i<len(t):
        j=t.find('><',i+n)
        j=len(t) if j<0 else j+1
        out.append(t[i:j]);i=j
    return out
a=chunks(art)
blk=f"AV1.{KJ}={{bg:'{G['BG']}',\n  deco:'"+deco+"',\n  art:'"+a[0]+"'"+''.join("+\n    '"+c+"'" for c in a[1:])+"};"
k=f'AV1.{KJ}={{'
if k in s:
    i=s.index(k);j=s.index("'};",i)+3;s=s[:i]+blk+s[j:]
else:
    i=s.index('AV1.lava={');j=s.index("'};",i)+3;s=s[:j]+'\n'+blk+s[j:]
open(F,'w').write(s);print('ok',KJ,len(art),len(a),'renglones')
