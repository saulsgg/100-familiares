# pone icon_art.svg e icon_deco.svg en AV1.lava de avatars.js (en renglones de ~2500 letras)
import os,re
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','avatars.js')
s=open(F).read();art=open('icon_art.svg').read();deco=open('icon_deco.svg').read()
assert "'" not in art+deco
def chunks(t,n=2500):
    out=[];i=0
    while i<len(t):
        j=t.find('><',i+n)
        j=len(t) if j<0 else j+1
        out.append(t[i:j]);i=j
    return out
a=chunks(art)
blk="AV1.lava={bg:'#b23a2e',\n  deco:'"+deco+"',\n  art:'"+a[0]+"'"+''.join("+\n    '"+c+"'" for c in a[1:])+"};"
i=s.index('AV1.lava={');j=s.index("'};",i)+3
s=s[:i]+blk+s[j:]
open(F,'w').write(s);print('ok',len(art),len(a),'renglones')
