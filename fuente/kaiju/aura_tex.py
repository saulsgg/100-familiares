#!/usr/bin/env python3
"""Mete una copia chiquita de la textura de lava (img/kaiju/lava_tex.webp, la arma lava_tex.py) dentro de auras.js, para
el anillo de magma del aura «Lava» (AU.kaiju): las auras son imágenes SVG y adentro de una imagen no se pueden cargar
otros archivos, así que va como data: (unos 4 KB). Escribe la línea entre «LVT>» y «<LVT» (se puede volver a correr)."""
import os, io, re, base64
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
im=Image.open(os.path.join(R,'img/kaiju/lava_tex.webp')).convert('RGB').resize((192,96),Image.LANCZOS)
b=io.BytesIO();im.save(b,'WEBP',quality=62,method=6)
line="const LVT='data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()+"';"
p=os.path.join(R,'auras.js');s=open(p).read()
s=re.sub(r'(/\* LVT> \*/).*?(/\* <LVT \*/)',lambda m:m.group(1)+line+m.group(2),s,flags=re.S)
open(p,'w').write(s);print('ok',len(line))
