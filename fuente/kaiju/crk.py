# grietas a resolución completa -> esqueleto (coordenadas a la mitad)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.morphology import skeletonize,remove_small_objects
im=np.asarray(Image.open('ref/lava_gemini.jpg').convert('RGB')).astype(np.float32)/255
M=np.load('masks.npz');A,cr=M['A'],M['cr']
r,g,b=im[...,0],im[...,1],im[...,2]
V=im.max(-1);Mn=im.min(-1);S=np.where(V>0,(V-Mn)/np.maximum(V,1e-6),0)
d=np.maximum(V-Mn,1e-6);H=np.where(V==r,((g-b)/d)%6,np.where(V==g,(b-r)/d+2,(r-g)/d+4))*60
def disk(k):
    y,x=np.ogrid[-k:k+1,-k:k+1];return x*x+y*y<=k*k
body=A&~nd.binary_dilation(cr,disk(6))&nd.binary_erosion(A,disk(10))
warm=((H<52)|(H>345))&(S>0.42)&(V>0.28)&(r>g*1.2)&(r-b>0.18)&body
warm=nd.binary_closing(warm,disk(2))
thin=warm&~nd.binary_opening(warm,disk(9))
thin=remove_small_objects(thin,120)
sk=skeletonize(thin)
# a la mitad
sk2=np.zeros((1000,1000),bool);ys,xs=np.where(sk);sk2[ys//2,xs//2]=True
sk2=skeletonize(nd.binary_closing(sk2,np.ones((2,2),bool)))
np.save('sk.npy',sk2)
img=np.zeros((2000,2000,3),np.uint8);img[A]=(60,50,100);img[thin]=(255,140,30);img[sk]=(255,255,0)
Image.fromarray(img).resize((1000,1000)).save('crk.png')
print(sk2.sum())
