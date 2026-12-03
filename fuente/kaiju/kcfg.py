# Lo que cambia de un kaiju a otro (el método es el mismo para todos; ver LEEME.txt).
# Todas las coordenadas son de la imagen de referencia, en pixeles (tamaño original).
CFG={
'lava':dict(
    ref='ref/lava_dibujo.webp',
    # colores de muestra del dibujo (de colores.py) y a qué papel van:
    #   out = contorno · deep/shad/base = piel de oscura a clara · red = grietas delgadas (se tiran en el estilo del
    #   juego) · org/yel = lo que brilla (grietas gruesas, ojos; lo grueso y cálido se vuelve cristal) ·
    #   bone/bsh = hueso (garras, dientes) y su sombra
    REF={'out':[(10,2,10),(50,10,9)],'deep':[(35,24,45)],'shad':[(47,34,62),(76,34,50),(112,34,31)],
         'base':[(70,53,88),(98,58,80),(130,55,62),(179,85,71)],'red':[(164,65,33),(217,94,52)],'org':[(225,129,81)],
         'yel':[(244,160,63),(247,196,95),(251,230,157)],'bone':[(210,181,170),(235,225,215)],'bsh':[(140,108,106)]},
    RW=[(164,65,33),(217,94,52)],     # los de REF que son grietas delgadas
    cry_r=15,                          # radio (a 2x) desde el que algo cálido y grueso ya es cristal
    # colores del dibujo final (los aprobados)
    C={'base':'#463872','shad':'#33285d','deep':'#221943','org':'#ff7a1a','yel':'#ffd34a','vedge':'#c84a10',
       'corg':'#ff8a1f','camb':'#ffbf4d','ccre':'#fff2c4','cedge':'#9a3f0c','bone':'#eadfc6','bsh':'#b9a586',
       'bedge':'#4a3a2e','out':'#160e2e','eye0':'#fff6b8','eye1':'#ffb21f','eye2':'#ff5e00','eyel':'#5a1a08'},
    # la cara conserva sus líneas dibujadas (ceño, hocico, boca); afuera todo se simplifica
    FACE=[(598,172),(640,160),(700,166),(760,186),(800,214),(800,330),(700,342),(630,338),(588,300),(584,230)],
    # ojos de ranura: (esquina de arriba, esquina de abajo, punto de control de la curva de abajo)
    EYES=[((644,212),(669,225),(656,233)),((734,217),(719,229),(731,234))],
    # pupila (x, y, rx, ry) y su brillito (dx, dy, r), en pixeles de la imagen
    PUPIL=[(655,221,1.3,3.2,-3.5,-1.5,1.4),(727,225,1.1,2.8,2.5,-1.2,1.1)],
    # resplandor de los ojos (x, y, rx, ry, giro): en el cuerpo completo y en el icono (ahí en pixeles del icono)
    GLOW_EYES=[(656,222,22,13,20),(727,226,17,11,-15)],
    ICON_GLOW=[(656,222,10,6.5,20),(727,226,8,5.5,-15)],
    MOUTH=(680,288),NOSE=(706,262),ROAR=(738,292),
    # icono 200x200: centro y lado del cuadro en la imagen; fondo y adornos (como los animalitos)
    ICON=(676,222,400),
    BG='#b23a2e',
    DECO=('<defs><radialGradient id="fg-kail" cy="1" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff7a2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2e" stop-opacity="0"/></radialGradient></defs>'
          '<rect width="200" height="200" fill="url(#fg-kail)"/><g fill="#8a2634"><ellipse cx="26" cy="34" rx="58" ry="22"/><ellipse cx="170" cy="22" rx="66" ry="24"/><ellipse cx="96" cy="8" rx="50" ry="16"/></g>'
          '<g fill="#ffd27a"><circle cx="26" cy="120" r="3"/><circle cx="178" cy="132" r="2.5"/><circle cx="16" cy="78" r="2"/><circle cx="186" cy="90" r="2"/></g>'),
    # cabeza (aura y burbuja): polígono que la recorta (orilla borrosa) y su cuadro
    HEAD=[(478,20),(860,14),(860,250),(770,300),(740,338),(690,352),(645,335),(610,312),(590,285),(578,250),(570,215),
          (560,185),(540,160),(510,120),(486,70)],
    HEADBOX=(472,-8,395),
    # puntos para la tele (KAI en fuente/juego/j_kai.js): boca (de donde sale el aliento), punta de la cola y pies
    KAI=dict(mouth=(722,290),tail=(28,512),feet=[(298,1087),(753,1053)]),
    # ---- la parte que asoma (asoma.py; regla del dueño: en la tele nunca el kaiju completo, solo una parte asomando)
    # ref/<nombre>_partes.webp = de qué parte es cada pixel de las imágenes de la tele (gris = 30 × número de PARTS).
    # OJO: estas coordenadas son del svg (= pixeles de las imágenes de la tele), no de la referencia.
    PARTS=['cabeza','torso','brazo1','brazo2','pierna1','pierna2','cola'],
    PEEK=dict(k=1.5,
      head='cabeza',neck='torso',            # la parte que se mueve y en qué se apoya (el cuello, que se desvanece)
      piv=(623.7,305.3),hin=(604,262),       # donde gira la cabeza sobre el cuello y la bisagra de la quijada
      # quijada: polígono debajo de la línea de la boca; cada diente va completo con la fila (arriba o abajo de MID)
      jaw=[(596,262),(612,268),(630,280),(650,292),(675,292),(700,291),(718,287),(732,280),(780,280),(780,360),(585,360),(580,300)],
      mid=[(560,250),(600,262),(630,276),(655,284),(680,284),(705,281),(730,274),(800,262)],
      teeth=(590,235,740,315),               # cuadro donde están los dientes
      # orilla de arriba y de abajo de la boca (para pintarla por dentro al abrir), ojos y de donde se encienden los cristales
      U=[(600,258),(630,266),(660,270),(690,268),(712,266),(726,266)],Lw=[(604,266),(630,282),(660,292),(690,292),(712,290),(728,284)],
      eyes=[(639,209),(710,213)],glow0=(250,560),
      fill=90,                               # cuánto se rellena el cuello debajo de la cabeza
      fade=((-.42,.91),40,170),              # el cuello se desvanece: dirección, desde dónde y en cuánto
      cut=(676,318,50,40),                   # a la derecha (donde iba el brazo de enfrente) también se desvanece
      icon_jaw=8,
      # cristales que se encienden uno por uno al cargar el aliento, en orden de la cola a la cabeza:
      # (pieza, x0, y0, x1, y1) en coordenadas del svg; pieza 'neck' o 'top' (la cabeza, que gira)
      crys=[('neck',259,155,383,340),('neck',383,155,439,340),('neck',439,155,483,340),('neck',483,155,536,340),
            ('neck',671,309,734,406),('top',544,110,573,135),('top',613,58,701,195)]),                           # en el icono, cuántos grados abre la boca al rugir
),
}
import sys
def kj():
    """el kaiju con el que se trabaja: kj=<nombre> en la línea de comandos (si no, lava)"""
    for a in sys.argv[1:]:
        if a.startswith('kj='):return a[3:]
    return 'lava'
def var():
    return dict(a.split('=',1) for a in sys.argv[1:] if '=' in a)
