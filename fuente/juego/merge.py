"""Une el banco original + otras formas de decir cada respuesta + preguntas nuevas → preguntas.json"""
import json,re,unicodedata
import os
H=os.path.dirname(os.path.abspath(__file__))+'/'
d=json.load(open(H+'preguntas_base.json'))
def norm(s): return re.sub(r'\s+',' ',s.strip())
probs=[]
# otras formas de decir las respuestas del banco original
for line in open(H+'alias_old.txt',encoding='utf-8'):
    line=line.strip()
    if not line: continue
    i,rest=line.split(':',1); q=d['r'][int(i)]; segs=[s.strip() for s in rest.split('|')]
    if len(segs)!=len(q['a']): probs.append(f'alias {i}: {len(segs)} vs {len(q["a"])} respuestas'); continue
    for a,s in zip(q['a'],segs):
        al=[norm(x) for x in s.split(',') if norm(x) and norm(x)!='-']
        a[:]=a[:2]+([al] if al else [])
# preguntas nuevas
have={q['q'].lower() for q in d['r']}
import glob
files=[H+'nuevas.txt']+sorted(glob.glob(H+'nuevas[0-9]*.txt'))
for line in (l for f in files for l in open(f,encoding='utf-8')):
    line=line.strip()
    if not line or line.startswith('#'): continue
    qt,rest=line.split('||'); qt=norm(qt)
    if qt.lower() in have: probs.append('repetida: '+qt); continue
    ans=[]
    for seg in rest.split('|'):
        p=seg.split(':')
        if len(p)<2: probs.append(f'mal formato: {qt} / {seg}'); continue
        t,pts,al=norm(p[0]),int(p[1]),[norm(x) for x in (p[2] if len(p)>2 else '').split(',') if norm(x)]
        ans.append([t,pts]+([al] if al else []))
    pts=[a[1] for a in ans]
    if pts!=sorted(pts,reverse=True): probs.append('orden de puntos: '+qt)
    if sum(pts)>100: probs.append(f'suma {sum(pts)}: '+qt)
    if len(ans)<5: probs.append('pocas respuestas: '+qt)
    d['r'].append({'q':qt,'an':0,'a':ans}); have.add(qt.lower())
# formas cortas que sí cuentan solas (núcleo de cada respuesta)
for line in open(H+'nucleo.txt',encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    qt,ai,adds=[x.strip() for x in line.split('##')]; q=next((x for x in d['r'] if x['q']==qt),None)
    if not q: continue
    a=q['a'][int(ai)]
    for x in adds.lstrip('+').split(','):
        x=norm(x)
        if not x: continue
        if len(a)<3: a.append([])
        if x not in a[2]: a[2].append(x)
# arreglos de respuestas y preguntas que se quitan
for line in open(H+'arreglos.txt',encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    qt,rest=line.split('||');old,new=[norm(x) for x in rest.split('=>')];q=next((x for x in d['r'] if x['q']==norm(qt)),None)
    if not q: probs.append('arreglo sin pregunta: '+qt);continue
    a=next((x for x in q['a'] if x[0]==old),None)
    if not a: probs.append('arreglo sin respuesta: '+old);continue
    a[0]=new;a[2:]=[[]]
gam={norm(l.split('||')[0]) for l in open(H+'nuevas9_gamer.txt',encoding='utf-8') if '||' in l and not l.startswith('#')}|{norm(l) for l in open(H+'gamer.txt',encoding='utf-8') if l.strip() and not l.startswith('#')}
for q in d['r']:
    if q['q'] in gam: q['c']='gamer'
    else: q.pop('c',None)
# cambios (dic 2026): «Pregunta || R:p:formas | …» cambia todas sus respuestas; «Pregunta ## i ## forma1,forma2» agrega formas a la respuesta i
if os.path.exists(H+'cambios.txt'):
    byq={x['q']:x for x in d['r']}
    for line in open(H+'cambios.txt',encoding='utf-8'):
        line=line.strip()
        if not line or line.startswith('#'): continue
        if '||' in line:
            qt,rest=line.split('||');qt=norm(qt);q=byq.get(qt)
            if not q: probs.append('cambio sin pregunta: '+qt);continue
            ans=[]
            for seg in rest.split('|'):
                p=seg.split(':');t,pts,al=norm(p[0]),int(p[1]),[norm(x) for x in (p[2] if len(p)>2 else '').split(',') if norm(x)]
                ans.append([t,pts]+([al] if al else []))
            pts=[a[1] for a in ans]
            if pts!=sorted(pts,reverse=True) or sum(pts)>100 or len(ans)<5: probs.append('cambio mal: '+qt);continue
            q['a']=ans
        elif '##' in line:
            qt,ai,adds=[x.strip() for x in line.split('##')];q=byq.get(norm(qt))
            if not q or int(ai)>=len(q['a']): probs.append('formas sin pregunta: '+qt);continue
            a=q['a'][int(ai)]
            if len(a)<3: a.append([])
            for x in adds.split(','):
                x=norm(x)
                if x and x not in a[2] and x.lower()!=a[0].lower(): a[2].append(x)
fuera={norm(l) for l in open(H+'quitar.txt',encoding='utf-8') if l.strip() and not l.startswith('#')}
n0=len(d['r']);d['r']=[q for q in d['r'] if q['q'] not in fuera]
if n0-len(d['r'])!=len(fuera): probs.append(f'se quitaron {n0-len(d["r"])} de {len(fuera)}')
# preguntas cortas de la Ronda Relámpago (dic 2026): van en "f"; la ronda las usa primero
haveall={q['q'].lower() for q in d['r']}|{q['q'].lower() for q in d.get('f',[])}
d.setdefault('f',[])
for line in open(H+'relampago.txt',encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    qt,rest=line.split('||'); qt=norm(qt)
    if qt.lower() in haveall: probs.append('relámpago repetida: '+qt); continue
    ans=[]
    for seg in rest.split('|'):
        p=seg.split(':')
        t,pts,al=norm(p[0]),int(p[1]),[norm(x) for x in (p[2] if len(p)>2 else '').split(',') if norm(x)]
        ans.append([t,pts]+([al] if al else []))
    pts=[a[1] for a in ans]
    if pts!=sorted(pts,reverse=True) or sum(pts)>100 or len(ans)<5: probs.append('relámpago mal: '+qt); continue
    d['f'].append({'q':qt,'an':0,'a':ans}); haveall.add(qt.lower())
# preguntas de eventos de temporada (plan grande, dic 2026): evento_<id>.txt va a la ronda normal y evento_<id>_rel.txt a la Relámpago, con «ev»
for f in sorted(glob.glob(H+'evento_*.txt')):
    base=os.path.basename(f)[:-4];rel=base.endswith('_rel');ev=base[len('evento_'):];ev=ev[:-4] if rel else ev;dst=d['f'] if rel else d['r']
    for line in open(f,encoding='utf-8'):
        line=line.strip()
        if not line or line.startswith('#') or '||' not in line: continue
        qt,rest=line.split('||',1); qt=norm(qt)
        if qt.lower() in haveall: probs.append('evento repetida: '+qt); continue
        ans=[]
        for seg in rest.split('|'):
            p=seg.split(':')
            if len(p)<2: probs.append('evento mal formato: '+qt); ans=[]; break
            t,pts,al=norm(p[0]),int(p[1]),[norm(x) for x in (p[2] if len(p)>2 else '').split(',') if norm(x)]
            ans.append([t,pts]+([al] if al else []))
        pts=[a[1] for a in ans]
        if not ans or pts!=sorted(pts,reverse=True) or sum(pts)>100 or len(ans)<5: probs.append('evento mal: '+qt); continue
        dst.append({'q':qt,'an':0,'a':ans,'ev':ev}); haveall.add(qt.lower())
json.dump(d,open(H+'preguntas.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('preguntas:',len(d['r']),'| relámpago:',len(d['f']),'| problemas:',len(probs)); [print(' -',p) for p in probs]
