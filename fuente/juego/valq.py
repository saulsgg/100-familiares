import json,sys
d=json.load(open(H+'preguntas_base.json'));have={q['q'].lower() for q in d['r']}
for line in open(H+'nuevas.txt',encoding='utf-8'):
    if '||' in line: have.add(line.split('||')[0].strip().lower())
tot=0
for f in sys.argv[1:]:
    n=0;probs=[]
    for line in open(f,encoding='utf-8'):
        line=line.strip()
        if not line or line.startswith('#'): continue
        qt,rest=line.split('||');qt=qt.strip();n+=1
        if qt.lower() in have: probs.append('repetida '+qt)
        have.add(qt.lower())
        ans=[s.split(':') for s in rest.split('|')]
        if any(len(a)<2 for a in ans): probs.append('formato '+qt);continue
        pts=[int(a[1]) for a in ans]
        if pts!=sorted(pts,reverse=True): probs.append('orden '+qt)
        if sum(pts)>100: probs.append(f'suma {sum(pts)} '+qt)
        if len(ans)<5: probs.append('pocas '+qt)
    print(f,n,probs);tot+=n
print('total',tot)
