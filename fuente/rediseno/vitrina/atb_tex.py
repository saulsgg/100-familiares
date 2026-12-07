#!/usr/bin/env python3
"""Texturas del set «Tiempo borrado» (Atemporal B): la nebulosa carmesí y las dos capas de estrellas, IGUALITAS a las de la
propuesta aprobada (prop_atm7.js las hacía al cargar con ruido que se repite sin costuras; aquí se corre ese mismo código en
Chromium y se guardan ya hechas, chiquitas, en webp). Van como data: dentro de logros.js (el aura es una imagen SVG y adentro
de una imagen no se pueden cargar otros archivos). Escribe la línea entre «ATBT>» y «<ATBT» (se puede volver a correr).
Uso: python3 fuente/rediseno/vitrina/atb_tex.py  (necesita playwright con su Chrome; CHROME=<ruta> opcional)."""
import os, re, io, base64, asyncio
from PIL import Image
from playwright.async_api import async_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..')
src=open(os.path.join(R,'fuente/rediseno/vitrina/prop_atm7.js')).read()
a=src.index('const RND=');b=src.index("return{neb,s1:star(70,256,0),s2:star(14,256,1)}})();")
JS='(()=>{'+src[a:b].replace("cv.toDataURL('image/webp',.9)","cv.toDataURL('image/png')")+"return{neb,s1:star(70,256,0),s2:star(14,256,1)}})();return TEX})()"
async def main():
    async with async_playwright() as p:
        kw={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
        br=await p.chromium.launch(**kw);pg=await br.new_page();T=await pg.evaluate(JS);await br.close()
    out={}
    for k,q in (('neb',80),('s1',82),('s2',82)):
        im=Image.open(io.BytesIO(base64.b64decode(T[k].split(',',1)[1])))
        im=im.convert('RGB') if k=='neb' else im.convert('RGBA')
        bb=io.BytesIO();im.save(bb,'WEBP',quality=q,method=6,**({} if k=='neb' else {'alpha_quality':90}))
        out[k]='data:image/webp;base64,'+base64.b64encode(bb.getvalue()).decode();print(k,im.size,len(out[k]))
    line="const ATBT={neb:'%s',s1:'%s',s2:'%s'};"%(out['neb'],out['s1'],out['s2'])
    fp=os.path.join(R,'logros.js');s=open(fp).read()
    if '/* ATBT> */' not in s: raise SystemExit('falta la marca ATBT en logros.js')
    s=re.sub(r'(/\* ATBT> \*/).*?(/\* <ATBT \*/)',lambda m:m.group(1)+line+m.group(2),s,flags=re.S)
    open(fp,'w').write(s);print('ok',len(line))
asyncio.run(main())
