# Kaiju, paso 3 (ver LEEME.txt): pone <kj>_icon_art.svg y <kj>_icon_deco.svg en AV1.<kj> de avatars.js (en renglones de
# ~2500 letras). Si AV1.<kj> todavía no existe, lo agrega después de AV1.lava. Después: python3 fuente/juego/build.py
#   python3 put_icon.py kj=lava
import os
from kcfg import CFG,kj
KJ=kj();G=CFG[KJ]
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','avatars.js')
s=open(F).read();art=open(KJ+'_icon_art.svg').read();deco=open(KJ+'_icon_deco.svg').read()
assert "'" not in art+deco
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
