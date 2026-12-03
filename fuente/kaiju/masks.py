from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage as nd
im=np.asarray(Image.open('ref/lava_gemini.jpg').convert('RGB')).astype(np.float32)/255
r,g,b=im[...,0],im[...,1],im[...,2]
gd=g-np.maximum(r,b)
V=im.max(-1);Mn=im.min(-1);S=np.where(V>0,(V-Mn)/np.maximum(V,1e-6),0)
d=np.maximum(V-Mn,1e-6);H=np.where(V==r,((g-b)/d)%6,np.where(V==g,(b-r)/d+2,(r-g)/d+4))*60
def disk(r):
    y,x=np.ogrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
def smooth(m,s,t=.5):return nd.gaussian_filter(m.astype(np.float32),s)>t
def keep(m,amin):
    l,n=nd.label(m);
    if n==0:return m
    sz=nd.sum(m,l,range(1,n+1));ok=np.zeros(n+1,bool);ok[1:]=sz>=amin;return ok[l]
def fill(m,amax):
    h=nd.binary_fill_holes(m)&~m;l,n=nd.label(h)
    if n==0:return m
    sz=nd.sum(h,l,range(1,n+1));ok=np.zeros(n+1,bool);ok[1:]=sz<amax;return m|ok[l]
def poly(P):
    I=Image.new('L',(2000,2000),0);ImageDraw.Draw(I).polygon(P,fill=255);return np.asarray(I)>0
A=gd<0.2
A=smooth(A,2.5);A=keep(A,3000);A=fill(A,4000)
warm=((H<62)|(H>345))&(S>0.35)&(V>0.32)
cream=(V>0.6)&(S<0.45)&(H>12)&(H<75)
# --- cristales: lo cálido/crema grueso, solo en la espalda, la cola y detrás del cuello (zonas a mano)
ZC=poly([(430,250),(1010,250),(1010,560),(800,560),(700,700),(640,1000),(560,1000),(430,1000)])|poly([(250,1180),(640,1180),(640,1430),(250,1430)])|poly([(1300,470),(1420,470),(1420,640),(1300,640)])
cr=(warm|cream)&A&ZC
cr=nd.binary_opening(cr,disk(4));cr=smooth(cr,3);cr=keep(cr,500);cr=fill(cr,3000)
# --- hueso (garras y dientes)
bone=(S<0.33)&(V>0.36)&((H>285)|(H<25))&A&~cr
ZB=poly([(560,780),(900,780),(900,1150),(560,1150)])|poly([(1350,1000),(1750,1000),(1750,1340),(1350,1340)])|poly([(350,1780),(1650,1780),(1650,1990),(350,1990)])|poly([(1170,380),(1370,380),(1370,500),(1170,500)])
bone=bone&ZB;bone=nd.binary_opening(bone,disk(2));bone=smooth(bone,2);bone=keep(bone,120)
# --- cuernos y púas: oscuros y lisos
dark=(V<0.17)&A&~cr&~bone
ZH=poly([(950,40),(1600,40),(1600,330),(1400,345),(1300,280),(1180,250),(1100,330),(950,330)])
ZS=poly([(540,380),(1010,380),(1010,560),(800,640),(700,980),(540,980)])|poly([(1290,300),(1500,300),(1500,600),(1290,600)])|poly([(1290,600),(1440,600),(1440,820),(1290,820)])
hn=dark&(ZH|ZS);hn=nd.binary_closing(hn,disk(3));hn=nd.binary_opening(hn,disk(3));hn=smooth(hn,2.5);hn=keep(hn,350)
np.savez_compressed('masks.npz',A=A,cr=cr,bone=bone,hn=hn)
L=np.zeros(A.shape,np.uint8);L[A]=1;L[hn]=2;L[bone]=3;L[cr]=5
pal=np.array([[0,0,0],[90,70,150],[30,25,45],[200,190,200],[255,120,20],[255,240,190]],np.uint8)
Image.fromarray(pal[L]).resize((1000,1000),Image.NEAREST).save('masks.png')
