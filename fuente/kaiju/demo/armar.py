"""Arma la demo: recorta la grabación, quita la cámara lenta (vuelve a velocidad real) y le pone el sonido del
sintetizador (hecho aparte con los mismos sonidos de j_fx.js, en el momento exacto en que sonaron)."""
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
segs=[];ranges=[('a0','a1','crop=960:540:780:190,scale=1920:1080:flags=lanczos'),('b0','b1',''),('c0','c1','')];vr=[]
for a,b,z in ranges:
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
# 3) los sonidos en el tiempo final
EV=[];off=0
for (v0,v1) in vr:
    for n,t,a in tl['snd']:
        if v0<=t<=v1+500:EV.append({'n':n,'t':(t-v0)/1000+off,'a':a})
    off+=(v1-v0)/1000
print('sonidos',len(EV))
base=open(D+'/synth_base.js').read().replace('new(window.AudioContext||window.webkitAudioContext)()','new OfflineAudioContext(2,Math.ceil(44100*DUR),44100)')
src=open(os.path.join(D,'..','..','juego','j_fx.js')).read()
ks=src[src.index('let KCU=null;'):src.index('const KBUF={};')]
JS="""async()=>{const DUR=%f;%s
%s
ac();const EV=%s;EV.forEach(e=>{try{KSND[e.n](e.t,e.a==null?undefined:e.a)}catch(x){}});
const b=await AC.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,buf=new ArrayBuffer(44+n*4),dv=new DataView(buf);
const w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');dv.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,44100,true);dv.setUint32(28,44100*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*4,true);
let p=44;for(let i=0;i<n;i++){dv.setInt16(p,Math.max(-1,Math.min(1,L[i]))*32767,true);dv.setInt16(p+2,Math.max(-1,Math.min(1,R[i]))*32767,true);p+=4}
let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"""%(dur+1,base,ks,json.dumps(EV))
from playwright.async_api import async_playwright
async def render():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']);pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        r=await pg.evaluate(JS);await b.close();return r,errs
wav,errs=asyncio.run(render());print('errores audio',errs)
open(V+'/audio.wav','wb').write(base64.b64decode(wav))
subprocess.run(['ffmpeg','-v','error','-y','-i',V+'/video.mp4','-i',V+'/audio.wav','-c:v','copy','-c:a','aac','-b:a','160k','-shortest',OUTF],check=True)
print('listo',OUTF,os.path.getsize(OUTF)//1024,'KB')
