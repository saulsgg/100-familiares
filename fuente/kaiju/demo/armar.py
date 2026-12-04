"""Arma la demo: recorta la grabación y quita la cámara lenta (vuelve a velocidad real). Va sin sonido."""
import os,sys,json,glob,subprocess,base64,asyncio,re
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));B=os.environ.get('DEMO','/tmp/kaiju_demo');V=sys.argv[1] if len(sys.argv)>1 else B+'/v2';OUTF=sys.argv[2] if len(sys.argv)>2 else B+'/demo.mp4'
tl=json.load(open(V+'/tl.json'));web=glob.glob(V+'/page@*.webm')[0]
# 1) el destello magenta: dónde cae en el video
cf=V+'/cf';os.makedirs(cf,exist_ok=True)
for f in glob.glob(cf+'/*.png'):os.remove(f)
subprocess.run(['ffmpeg','-v','error','-y','-t','15','-i',web,'-vf','fps=50,scale=96:54',cf+'/f%04d.png'],check=True)
vcal=None
for i,f in enumerate(sorted(glob.glob(cf+'/*.png'))):
    r,g,b=Image.open(f).convert('RGB').getpixel((48,27))
    if r>200 and b>200 and g<80: vcal=i/50;break
assert vcal is not None,'sin destello'
vt=lambda real:(real-tl['cal'])/1000+vcal
# 2) los tramos: cada uno [real0, real1] con su K
MK=tl['MK']
def kat(real):
    k=1
    for m in MK:
        if m[0]<=real:k=m[2]
    return k
# la entrada va con acercamiento a la columna de los Dorados (la sala completa se ve chiquita en 1920×1080)
segs=[];ZM='crop=960:540:780:190,scale=1920:1080:flags=lanczos';ranges=[('a0','a1',ZM),('f0','f1',ZM),('b0','b1',''),('c0','c1','')];vr=[]
for a,b,z in ranges:
    if a not in tl['M']:continue
    r0,r1=tl['M'][a][0],tl['M'][b][0];vr.append((tl['M'][a][1],tl['M'][b][1]))
    pts=sorted([r0,r1]+[m[0] for m in MK if r0<m[0]<r1])
    for x,y in zip(pts,pts[1:]):segs.append((vt(x),vt(y),kat(x),z))
dur=sum((b-a)*k for a,b,k,z in segs)
print('tramos',[(round(a,2),round(b,2),k) for a,b,k,z in segs],'dura',round(dur,2))
# cada tramo por separado y luego se pegan (todos juntos en un solo ffmpeg se acaba la memoria con grabaciones largas)
L=[]
for i,(a,b,k,z) in enumerate(segs):
    f=f'{V}/seg{i:02d}.mp4';L.append(f)
    subprocess.run(['ffmpeg','-v','error','-y','-i',web,'-vf',f'trim=start={a:.3f}:end={b:.3f},setpts={k}*(PTS-STARTPTS),'+(z+',' if z else '')+'fps=30','-an','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p',f],check=True)
open(V+'/segs.txt','w').write(''.join(f"file '{f}'\n" for f in L))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',V+'/segs.txt','-c','copy',V+'/video.mp4'],check=True)
# 3) sin sonido: los hechos con código se quitaron (dic 2026) hasta que el dueño mande los de Pixabay
import shutil;shutil.copy(V+'/video.mp4',OUTF)
print('listo',OUTF,os.path.getsize(OUTF)//1024,'KB')
