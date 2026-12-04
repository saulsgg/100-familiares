#!/usr/bin/env python3
"""Letrero del robo grande con el poder de Lava (dic 2026, opción A «Lava viva» que escogió el dueño, sin cristales):
la cinta es lava que corre (textura img/kaiju/lava_tex.webp, la arma lava_tex.py), con orillas de lava brillante,
un oscuro suave detrás del texto y letras al rojo blanco con contorno. Escribe el bloque «RIB-LAVA» al final de
fuente/juego/juego.css (se puede volver a correr)."""
import os, re
T='url(img/kaiju/lava_tex.webp) 0 0/384px 192px'
css=f"""/* RIB-LAVA (sale de fuente/kaiju/rib_lava.py; no editar a mano) — el letrero del robo con el poder de Lava
   (fxHoldCinta(…,'fx-fire fx-lava') en j_fxp.js): opción A «Lava viva», la cinta es lava que corre. La lava va en
   ::before y se mueve con transform (así corre suave, sin los saltitos de pixel de mover el fondo); ::after = lo oscuro
   detrás del texto (quieto) */
@keyframes lvFlow{{to{{transform:translateX(-384px)}}}}
.rib.fx-lava{{overflow:hidden;background:#3a1206;
  box-shadow:0 0 0 3px #140604,0 -5px 0 0 #ff9a2a,0 5px 0 0 #ff9a2a,0 0 0 9px rgba(20,6,4,.9),0 0 40px rgba(255,110,20,.7),0 24px 50px rgba(0,0,0,.6)}}
.rib.fx-lava::before{{content:'';position:absolute;left:0;top:0;bottom:0;right:-384px;background:{T};will-change:transform;animation:lvFlow 12s linear infinite}}
.rib.fx-lava::after{{content:'';position:absolute;left:0;top:0;right:0;bottom:0;background:radial-gradient(ellipse 38% 62% at 50% 50%,rgba(10,3,1,.72),rgba(10,3,1,.25) 70%,transparent)}}
.rib.fx-lava b,.rib.fx-lava small{{position:relative;z-index:1}}
.rib.fx-lava b{{color:#fff6d6;text-shadow:0 2px 0 #3a0e04,0 -1px 0 #3a0e04,2px 0 0 #3a0e04,-2px 0 0 #3a0e04,0 0 14px #ffb347,0 0 30px #ff6a10,0 6px 0 #1a0603;animation:none}}
.rib.fx-lava small{{color:#ffd9a0;text-shadow:0 2px 0 #1a0603,0 0 10px rgba(255,120,30,.9)}}
.lite .rib.fx-lava::before{{animation:none}}
/* /RIB-LAVA */
"""
p=os.path.join(os.path.dirname(__file__),'..','juego','juego.css');s=open(p).read()
s=re.sub(r'/\* RIB-LAVA .*?/\* /RIB-LAVA \*/\n','',s,flags=re.S)
open(p,'w').write(s.rstrip('\n')+'\n'+css)
print('ok',len(css))
