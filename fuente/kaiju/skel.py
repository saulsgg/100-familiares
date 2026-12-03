import numpy as np,json
from scipy import ndimage as nd
def chains(sk):
    sk=sk.copy().astype(bool);H,W=sk.shape
    N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
    def nb(y,x):return [(y+a,x+b) for a,b in N8 if 0<=y+a<H and 0<=x+b<W and sk[y+a,x+b]]
    cnt=nd.convolve(sk.astype(int),np.ones((3,3),int),mode='constant')-1
    nodes=set(zip(*np.where(sk&((cnt==1)|(cnt>=3)))))
    seen=set();out=[]
    for n in nodes:
        for m in nb(*n):
            e=(n,m) if n<m else (m,n)
            if e in seen:continue
            path=[n,m];seen.add(e);prev,cur=n,m
            while cur not in nodes:
                nx=[p for p in nb(*cur) if p!=prev and p not in path[-3:]]
                if not nx:break
                p=nx[0];e=(cur,p) if cur<p else (p,cur)
                if e in seen:break
                seen.add(e);path.append(p);prev,cur=cur,p
            out.append(path)
    return out,nodes
def rdp(P,eps):
    if len(P)<3:return P
    a,b=np.array(P[0],float),np.array(P[-1],float);d=b-a;L=np.hypot(*d)
    D=[abs(d[0]*(a[1]-p[1])-d[1]*(a[0]-p[0]))/L if L>0 else np.hypot(*(np.array(p)-a)) for p in P]
    i=int(np.argmax(D))
    if D[i]>eps:return rdp(P[:i+1],eps)[:-1]+rdp(P[i:],eps)
    return [P[0],P[-1]]
def chaikin(P,it=2):
    for _ in range(it):
        Q=[P[0]]
        for i in range(len(P)-1):
            p,q=np.array(P[i]),np.array(P[i+1]);Q+= [tuple(p*.75+q*.25),tuple(p*.25+q*.75)]
        Q.append(P[-1]);P=Q
    return P
def lines(sk,minlen=18,spur=10,eps=1.6):
    C,nodes=chains(sk)
    deg={}
    for c in C:
        for e in (c[0],c[-1]):deg[e]=deg.get(e,0)+1
    keep=[]
    for c in C:
        L=len(c);end=(deg.get(c[0],0)==1) or (deg.get(c[-1],0)==1)
        if end and L<spur:continue
        keep.append(c)
    out=[]
    for c in keep:
        P=[(x,y) for y,x in c]
        if len(P)<minlen and not (deg.get(c[0],0)>=3 and deg.get(c[-1],0)>=3 and len(P)>=6):continue
        P=rdp(P,eps);P=chaikin(P,2);out.append(P)
    return out
