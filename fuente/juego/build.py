"""Arma juego.html (la pantalla grande del juego) dentro de la app: diseño del juego + piezas de los laboratorios."""
import re, json, shutil, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')) + '/'
G = ROOT + 'fuente/game/'; L3 = ROOT + 'fuente/lab3/'; L2 = ROOT + 'fuente/lab2/'; APP = ROOT; H = ROOT + 'fuente/juego/'
rd = lambda p: open(p, encoding='utf-8').read()

# ---------- sonidos que usa el juego (en la carpeta sounds/ de la app) ----------
SND = ['flap', 'flap2', 'pa', 'qok', 'lr', 'ya', 'bz0', 'bz1', 'thr', 'peg', 'wx1', 'wx2', 'wx3', 'wx4', 'tic', 'tac', 'cd1', 'cd2', 'cd3', 'cd4', 'cd5',
       'grow', 'tmo', 'went', 'fin', 'rec', 'ok1', 'top1', 'pts', 'cinta_4', 'j1', 'med', 'medf', 'cmd']
for n in SND:
    dst = APP + 'sounds/' + n + '.mp3'
    if not os.path.exists(dst):
        for src in (L3 + 'sounds/', L2 + 'sounds/', G + 'sounds/'):
            if os.path.exists(src + n + '.mp3'):
                shutil.copy(src + n + '.mp3', dst); break
        else:
            raise SystemExit('falta el sonido ' + n)
ANIM = sorted(f[:-4] for f in os.listdir(APP + 'sounds') if f.startswith('an_'))
FILES = SND + ANIM

# ---------- partes del laboratorio 3 que se reutilizan ----------
l3 = rd(L3 + 'lab3.js')
def sec(a, b):
    i = l3.index(a); j = l3.index(b); return l3[i:j]
flap = sec('/* ===================== LETRAS DE AEROPUERTO', '/* ===================== PREGUNTA')
preg = sec('/* ===================== PREGUNTA', '/* ===================== RULETA')
rul = sec('/* ===================== RULETA', '/* ===================== BOTONES')
bot = sec('/* ===================== BOTONES', '/* ===================== RELOJ')
rel = sec('/* ===================== RELOJ', '/* ===================== TABLERO')
def rep(s, a, b):
    assert a in s, a[:80]; return s.replace(a, b)
# el reloj recuerda cuándo toca el siguiente segundo (para que los celulares vayan al mismo paso)
rel = rep(rel, "CK.id=setInterval(()=>{CK.left--;hand(CK.tot-CK.left);", "CK.nx=performance.now()+1000;CK.id=setInterval(()=>{CK.nx=performance.now()+1000;CK.left--;hand(CK.tot-CK.left);")
# pregunta: sale la de la ronda
preg = rep(preg, "function qReset(){F.qshown=false;$('#qhead').innerHTML=cellsHTML(HEAD,true);$('#qb').innerHTML=cellsHTML(QS[F.qi].q,true);",
           "function qReset0(){F.qshown=false;$('#qhead').innerHTML=cellsHTML(HEAD,true);$('#qb').innerHTML=cellsHTML('100 Familiares dijeron');$('#qp').classList.remove('lit')}\nfunction qReset(){F.qshown=false;$('#qhead').innerHTML=cellsHTML(HEAD,true);$('#qb').innerHTML=cellsHTML(R.q.q,true);")
preg = preg.replace('QS[F.qi]', 'R.q')
preg = rep(preg, "markDone('q');T(1500,bzOpen)", "MUS.duck(2500);T(1500,buzzOpen)")
preg = rep(preg, "function qReveal(){setStep('q');qReset();ckReset();const q=R.q;", "function qReveal(){if(!R)return;R.phase='q';qReset();ckReset();const q=R.q;MUS.duck(5000);")
# ruleta: el ×N se guarda en la ronda
rul = rep(rul, "markDone('wheel');T(950,qReveal)", "if(R){R.m=m;bankShow()}T(950,qReveal)")
# el giro sigue un camino calculado de antemano (igual en la pantalla y en los celulares)
rul = rep(rul, "function wThrow(om){WH.om=om;WH.fr=.85+Math.random()*.3;WH.spin=true;", "function wThrow(om){WH.om=om;WH.fr=.85+Math.random()*.3;WH.P=wTraj(WH.th,om,WH.fr);WH.t0=performance.now();WH.spin=true;wSpinB(om);wSpinFx(om);")
rul = rep(rul, "function wAuto(){if(WH.spin||WH.res||WH.drag)return;unsway();wThrow(", "function wAuto(){if(WH.spin||WH.res||WH.drag)return;unsway();WH.auto=true;WH.lv=1;wThrow(")
rul = rep(rul, "dt=Math.max(16,b.t-a.t)/1000;let om=(b.th-a.th)/dt;", "dt=Math.max(60,b.t-a.t)/1000;let om=(b.th-a.th)/dt;")
rul = rep(rul, "om=Math.sign(om)*Math.min(2600,Math.max(1000,Math.abs(om)))*(.9+Math.random()*.2);wThrow(om)};", "{const lv=wLvDecide(Math.abs(om));WH.lv=lv;WH.raw=Math.abs(om);om=Math.sign(om)*wLvOm(lv,Math.abs(om))}wThrow(om)};")
rul = rep(rul, "if(WH.spin&&!WH.drag){const a=Math.abs(WH.om),na=Math.max(0,a-(60+.5*a)*WH.fr*dt);WH.om=Math.sign(WH.om)*na;WH.th+=WH.om*dt;if(na<5){WH.om=0;WH.spin=false;wStop()}}", "if(WH.spin&&!WH.drag){const s=wTrajAt(t);WH.om=s.om;WH.th=s.th;if(s.done){WH.om=0;WH.spin=false;wStop()}}")
rul = rep(rul, "if(WH.spin)WH.om*=.994}", "}")
rul = rep(rul, "WH.drag=true;WH.spin=false;WH.om=0;", "WH.drag=true;const was=WH.spin;WH.spin=false;WH.om=0;WH.P=null;if(was)wSpinB(0);")
rul = rep(rul, "const ang=((-WH.th%360)+360)%360,i=Math.floor(ang/45),m=SEG[i];F.m=m;WH.res=true;", "const ang=((-WH.th%360)+360)%360,i=Math.floor(ang/45),m=SEG[i];F.m=m;WH.res=true;wStopped(m);")
# botones en esta pantalla: la falta suena con el animalito y al final contesta el que ganó
bot = bot.replace('QS[F.qi].q', 'R.q.q')
bot = rep(bot, "sfr('foul',1);vib([80,50,80]);", "animal(AV[t],1);vib([80,50,80]);")
bot = rep(bot, "sfr('early',.7);vib(25);", "animal(AV[t],.7);vib(25);")
bot = re.sub(r"function bzFinish\(\)\{.*?\n", "", bot, count=1)
bot = re.sub(r"function setRx\(t\)\{.*?\n", "function setRx(){}\n", bot, count=1)
bot = re.sub(r"function setTurn\(t\)\{.*?\n", "", bot, count=1)
bot = rep(bot, "T(3200,bzFinish)}", "clearTimeout(BZ.cardT);BZ.cardT=T(3200,bzFinish)}")
# justo: la hora del toque es la del dedo, el ¡YA! cuenta desde que se pinta, y con la regla suave nada de toques guardados ni adivinar
bot = rep(bot, "function bzPress(t){const w=$('#bz');if(w.hidden)return;const now=performance.now(),h=halves()[t];", "function bzPress(t,ts){const w=$('#bz');if(w.hidden)return;const pn=performance.now(),now=ts>0&&ts<=pn&&pn-ts<300?ts:pn,h=halves()[t];")
bot = rep(bot, "if(BZ.lock[t]>now){if(!BZ.q[t])BZ.q[t]=later(BZ.lock[t]-now+5,()=>{BZ.q[t]=0;bzPress(t)});return}", "if(!FOUL&&(BZ.lock[t]>now||now-BZ.t0<80)){if(BZ.lock[t]<=now){BZ.lock[t]=now+400;animal(AV[t],.7)}vib(25);$('.l3-bs',h).textContent='¡Muy pronto! Espera tantito';return}")

assert rel.count("later(1600,stIdle)}") == 1
rel = rel.replace("later(1600,stIdle)}", "later(1600,stIdle);onTimeUp()}")
assert rel.count('(k+.5)*24}') == 2
rel = rel.replace('(k+.5)*24}', '(k+.5)*360/CK.tot}')
js = rd(H + 'j_head.js') + '\n' + flap + '\n' + preg + '\n' + rul + '\n' + bot + '\n' + rel + '\n' + rd(H + 'j_core.js') + '\n' + rd(H + 'j_match.js') + '\n' + rd(H + 'j_ask.js') + '\n' + rd(H + 'j_cara.js') + '\n' + rd(H + 'j_cel.js') + '\n' + rd(H + 'j_sala.js') + '\n' + rd(H + 'j_wheel.js') + '\n' + rd(H + 'j_fin.js') + '\n' + rd(H + 'j_long.js') + '\n' + rd(H + 'j_ent.js') + '\n' + rd(H + 'j_duo.js') + '\n' + rd(H + 'j_stats.js') + '\n' + rd(H + 'j_show.js') + '\n' + rd(H + 'j_pow.js') + '\n' + rd(H + 'j_fx.js') + '\n' + rd(H + 'j_fxp.js') + '\n' + rd(H + 'j_vit.js') + '\n' + rd(H + 'j_cmd.js') + '\n' + rd(H + 'j_upd.js') + '\n' + rd(H + 'j_adm.js') + '\n' + rd(H + 'j_flash.js') + '\n' + rd(H + 'j_temp.js') + '\n' + rd(H + 'j_enc.js') + '\n' + rd(H + 'j_me.js') + '\n' + rd(H + 'j_ev.js') + '\n' + rd(H + 'j_mus2.js') + '\n' + rd(H + 'j_grp2.js') + '\n' + rd(H + 'j_voz.js') + '\n' + rd(H + 'j_tor.js') + '\n' + rd(H + 'j_oro.js') + '\n' + rd(H + 'j_cmd2.js') + '\n' + rd(H + 'j_pub.js') + '\n' + rd(H + 'j_bzst.js') + '\n' + rd(H + 'j_big.js') + '\n' + rd(H + 'j_clas.js') + '\n' + rd(H + 'j_c2v.js') + '\n' + rd(H + 'j_evo.js') + '\n' + rd(H + 'j_ia.js')
js = js.replace('__PREGUNTAS__', rd(H + 'preguntas.json').replace('</', '<\\/'))

# ---------- página ----------
idx = rd(G + 'index.html')
head = idx[:idx.index('<style>')]
head = re.sub(r'<title>.*?</title>', '<title>100 Familiares Dijeron</title>', head)
head = re.sub(r'<link rel="preconnect"[^>]*>\s*', '', head); head = re.sub(r'<link href="https://fonts.googleapis.com[^>]*>\s*', '', head)
head = head.replace('</head>', '')
head += '<meta name="theme-color" content="#070a24">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/icon-192.png">\n'
fonts = ("@font-face{font-family:'Lilita One';src:url(fonts/lilita.woff2) format('woff2');font-weight:400;font-display:swap}\n"
         + ''.join("@font-face{font-family:'Rubik';src:url(fonts/rubik-%d.woff2) format('woff2');font-weight:%d;font-display:swap}\n" % (w, w) for w in (500, 700, 800))
         + "@font-face{font-family:'Rubik';src:url(fonts/rubik-500.woff2) format('woff2');font-weight:400;font-display:swap}\n")
css = fonts + rd(G + 'src/style.css') + '\n' + rd(L2 + 'lab2.css') + '\n' + rd(L3 + 'lab3.css') + '\n' + rd(H + 'juego.css') + '\n' + rd(APP + 'race.css') + '\n' + rd(APP + 'cmd.css') + '\n' + rd(APP + 'lite.css')
nj = rd(G + 'src/new.js')
old = re.search(r"const FILES=\[.*?\];", nj).group(0)
nj = nj.replace(old, 'const FILES=' + json.dumps(FILES) + ';')
# versión publicada: la manda sw.js; la página la compara con version.txt para actualizarse sola
APPV = re.search(r"const V='([^']+)'", rd(APP + 'sw.js')).group(1)
open(APP + 'version.txt', 'w').write(APPV)
open(APP + 'version.js', 'w').write("const APPV='" + APPV + "';\n")
pre = "const APPV='" + APPV + "';\n" + """const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S={mute:false,music:'baja',gm:'j1',anime:true,order:'orden'};const view=()=>'tablero';let introOn=false;let flowTok=0;
"""
alljs = pre + nj + '\n' + rd(G + 'src/fx.js') + '\n' + rd(APP + 'avatars.js') + '\n' + rd(APP + 'logros.js') + '\n' + rd(APP + 'auras.js') + '\n' + rd(APP + 'tienda.js') + '\n' + rd(APP + 'eventos.js') + '\n' + rd(APP + 'flash_ui.js') + '\n' + rd(APP + 'cfmq.js') + '\n' + rd(H + 'netcore.js') + '\n' + rd(APP + 'nube.js') + '\n' + rd(H + 'nethost.js') + '\n' + js

# ---- navegadores viejitos de teles: equivalentes para CSS moderno (los nuevos usan el original) ----
import re as _re
def _split_args(s):
    out,d,cur=[],0,''
    for ch in s:
        if ch=='(':d+=1
        elif ch==')':d-=1
        if ch==',' and d==0:out.append(cur.strip());cur='';continue
        cur+=ch
    out.append(cur.strip());return out
def _flat(v):
    for _ in range(6):
        m=_re.search(r'(clamp|min|max)\(',v)
        if not m:break
        i=m.end();d=1;j=i
        while j<len(v) and d:
            if v[j]=='(':d+=1
            elif v[j]==')':d-=1
            j+=1
        args=_split_args(v[i:j-1]);f=m.group(1)
        if f=='clamp' and len(args)==3:pick=args[2]
        elif f=='min':pick=next((a for a in args if not _re.search(r'v[wh]|%|vmin|vmax',a)),args[0])
        elif f=='max':pick=next((a for a in args if _re.search(r'v[wh]|%',a)),args[0])
        else:pick=args[0]
        v=v[:m.start()]+pick+v[j:]
    return v
def legacy_css(css):
    def ins(m):
        vals=m.group(1).strip();imp=''
        if vals.endswith('!important'):vals=vals[:-10].strip();imp='!important'
        p=vals.split()
        if len(p)==1:t=r=b_=l=p[0]
        elif len(p)==2:t=b_=p[0];r=l=p[1]
        elif len(p)==3:t,r,b_=p;l=r
        else:t,r,b_,l=p[:4]
        return 'top:%s%s;right:%s%s;bottom:%s%s;left:%s%s'%(t,imp,r,imp,b_,imp,l,imp)
    css=_re.sub(r'(?<![-\w])inset\s*:\s*([^;}]+)',ins,css)
    def fb(m):
        prop,val=m.group(1),m.group(2)
        if not _re.search(r'(clamp|min|max)\(|\d(dvh|svh)',val):return m.group(0)
        f=_flat(val);f=_re.sub(r'(\d)(dvh|svh)',r'\1vh',f)
        if _re.search(r'(clamp|min|max)\(',f) or f==val:return m.group(0)
        return '%s:%s;%s:%s'%(prop,f,prop,val)
    css=_re.sub(r'(?<=[{;\s])([a-z-]+)\s*:\s*([^;{}]+)',fb,css)
    return css
css = legacy_css(css)
out = (head + '<script>' + rd(H + 'errbox.js') + '</script>\n<style>\n' + css + '</style>\n</head>\n<body>\n' + rd(H + 'body.html') +
       '\n<script src="vendor/paho-mqtt.min.js"></script>\n<script src="vendor/qrcode.js"></script>\n<script>\n{\n' + alljs + '\n}\n</script>\n'
       "<script>if('serviceWorker' in navigator&&!/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})</script>\n</body>\n</html>\n")
open(APP + 'juego.html', 'w', encoding='utf-8').write(out)
print('juego.html', len(out), 'bytes ·', len(FILES), 'sonidos ·', len(json.loads(rd(H + 'preguntas.json'))['r']), 'preguntas')

# ---------- pantalla del jugador (va dentro del celular, sin botones de quien dirige) ----------
import subprocess; subprocess.run(['python3', H + 'mkver.py'], check=True)
njv = rd(G + 'src/new.js').replace(old, 'const FILES=[];')
verjs = pre + njv + '\n' + rd(G + 'src/fx.js') + '\n' + rd(APP + 'avatars.js') + '\n' + rd(APP + 'logros.js') + '\n' + rd(APP + 'auras.js') + '\n' + rd(APP + 'tienda.js') + '\n' + rd(APP + 'eventos.js') + '\n' + rd(APP + 'flash_ui.js') + '\n' + rd(H + 'j_verhead.js') + '\n' + flap + '\n' + rel + '\n' + rd(H + 'j_fin.js') + '\n' + rd(H + 'j_ver.js')
vhead = head.replace('<title>100 Familiares Dijeron</title>', '<title>100 Familiares · Jugador</title>').replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
vout = (vhead + '<style>\n' + css + '\n' + rd(H + 'ver.css') + '</style>\n</head>\n<body class="ver">\n' + rd(H + 'body_ver.html') + '\n<script>\n{\n' + verjs + '\n}\n</script>\n</body>\n</html>\n')
open(APP + 'ver.html', 'w', encoding='utf-8').write(vout)
print('ver.html', len(vout), 'bytes')
