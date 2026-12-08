import subprocess,os,sys,re,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from segs import SEGS,V
from PIL import Image,ImageDraw,ImageFont
K='/tmp/claude-0/s/483277527842/scratchpad/snd_dl/fast/package/sounds/'
O='out';os.makedirs(O,exist_ok=True)
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
COL={'Papupistan':(64,255,160),'Caprini':(255,60,80),'Atemporal A «Mundo detenido»':(255,200,80),'Atemporal B «Tiempo borrado»':(255,60,140)}
def run(a):subprocess.run(a,check=True)
def dur(f):return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
def peak(f):
  r=subprocess.run(['ffmpeg','-nostdin','-i',f,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
  return float(re.search(r'max_volume: ([-\d.]+) dB',r).group(1))
def card(path,lines,col=(255,45,138)):
  im=Image.new('RGB',(1280,720),(26,11,36));d=ImageDraw.Draw(im)
  y=230
  for i,(t,sz,c) in enumerate(lines):
    f=ImageFont.truetype(FB if i==0 else FR,sz);w=d.textlength(t,font=f);d.text(((1280-w)/2,y),t,font=f,fill=c or (255,245,248));y+=sz+28
  d.rectangle([0,0,1280,10],fill=col);d.rectangle([0,710,1280,720],fill=col);im.save(path)
def banner(path,st,mo,op,col):
  im=Image.new('RGBA',(1280,720),(0,0,0,0));d=ImageDraw.Draw(im)
  d.rectangle([0,0,1280,92],fill=(10,4,16,215));d.rectangle([0,92,1280,96],fill=col+(255,))
  d.text((24,12),st,font=ImageFont.truetype(FB,30),fill=col+(255,));d.text((24,52),mo,font=ImageFont.truetype(FR,26),fill=(255,245,248,255))
  f=ImageFont.truetype(FB,58);t='Opción '+op;w=d.textlength(t,font=f)
  d.rounded_rectangle([1280-w-60,10,1264,84],18,fill=(255,45,138,255) if op=='A' else (31,209,193,255));d.text((1280-w-38,14),t,font=f,fill=(255,255,255,255))
  im.save(path)
def still(png,secs,out):
  run(['ffmpeg','-nostdin','-v','error','-y','-loop','1','-t',str(secs),'-i',png,'-f','lavfi','-t',str(secs),'-i','anullsrc=r=44100:cl=stereo',
       '-vf','fps=30,format=yuv420p','-c:v','libx264','-crf','26','-c:a','aac','-shortest',out])
L=[];i=0;mapa=[]
card(f'{O}/c0.png',[('Sonidos para escoger',64,None),('Papupistan · Caprini · Atemporal A y B',36,(255,182,39)),('Cada momento suena primero con la opción A y luego con la B',28,None),('Dime cuál te gusta de cada momento (o «ninguna»)',28,(31,209,193))])
still(f'{O}/c0.png',5,f'{O}/c0.mp4');L.append('c0.mp4')
prev=None
for n,(st,vid,a,b,mo,ops,hit) in enumerate(SEGS):
  col=COL[st]
  if st!=prev:
    card(f'{O}/t{n}.png',[(st,64,col),('Sonidos de sus efectos',32,None)],col);still(f'{O}/t{n}.png',2.2,f'{O}/t{n}.mp4');L.append(f't{n}.mp4');prev=st
  for k,(nm,cat) in enumerate(ops):
    op='AB'[k];src=K+cat+'/'+nm+'.flac';sd=dur(src);g=-3-peak(src)
    D=max(b-a,hit+sd+0.4);pad=max(0,D-(b-a))
    banner(f'{O}/b{n}{op}.png',st,str(n+1)+'. '+mo,op,col)
    out=f'{O}/s{n:02d}{op}.mp4'
    run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(b-a),'-i',V+vid+'.mp4','-i',f'{O}/b{n}{op}.png','-i',src,'-filter_complex',
      f'[0:v]scale=1280:720,fps=30,tpad=stop_mode=clone:stop_duration={pad:.2f}[v0];[v0][1:v]overlay=0:0,format=yuv420p[v];'
      f'[2:a]aresample=44100,aformat=channel_layouts=stereo,volume={g:.2f}dB,adelay={int(hit*1000)}|{int(hit*1000)},apad[a]',
      '-map','[v]','-map','[a]','-t',f'{D:.2f}','-c:v','libx264','-crf','26','-preset','veryfast','-c:a','aac','-b:a','160k',out])
    L.append(f's{n:02d}{op}.mp4');mapa.append((n+1,st,mo,op,nm))
card(f'{O}/cf.png',[('¿Cuáles te gustan?',60,None),('Ejemplo: «Papupistan 1A, 2B, 3A…»',32,(255,182,39)),('o «ninguna» si ninguna te convence',28,None)])
still(f'{O}/cf.png',4,f'{O}/cf.mp4');L.append('cf.mp4')
open(f'{O}/lista.txt','w').write(''.join(f"file '{x}'\n" for x in L))
run(['ffmpeg','-nostdin','-v','error','-y','-f','concat','-safe','0','-i',f'{O}/lista.txt','-c:v','libx264','-crf','27','-preset','veryfast','-c:a','aac','-b:a','160k','-movflags','+faststart',sys.argv[1]])
json.dump(mapa,open(f'{O}/mapa.json','w'),ensure_ascii=False,indent=0)
print('listo',dur(sys.argv[1]))
