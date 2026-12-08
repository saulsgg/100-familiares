/* cuánto da cada cosa en fichas: una partida normal deja como 55–70 (lo usan el celular y la pantalla del juego) */
const COIN={game:20,win:25,tie:10,day:15,streak:10,hit:3,one:3,steal:6,bz:2,flMax:20,ach:[10,20,40,70,120,200,300],tp:[300,150,75]};
/* ===================== TIENDA: catálogo, precios y cómo se dibuja cada cosa =====================
   Todo es de adorno (nada ayuda a ganar). Se compra con fichas que se ganan jugando.
   Tipos: sk piel del animalito · ac accesorio · fo fondo · au aura · ti título · wr letras · hz caballo · bu burbuja de chat · ce entrada en la sala de espera (antes celebración al ganar el botón) */
const PRICE=[80,180,350,700,1200,2200];
const SHOP=[
  /* animalitos que solo hay en la tiendita */
  {id:'pinguino',k:'av',r:2,n:'Pingüino'},{id:'zorro',k:'av',r:2,n:'Zorro'},{id:'panda',k:'av',r:3,n:'Panda'},{id:'dragon',k:'av',r:4,n:'Dragón'},{id:'fenix',k:'av',r:5,n:'Fénix'},{id:'lava',k:'av',r:5,n:'Kaiju Lava',ns:1,tp:1},
  /* pieles: le cambian los colores a tu animalito (sirven con cualquiera) */
  {id:'sk_choco',k:'sk',r:0,n:'Piel chocolate'},{id:'sk_menta',k:'sk',r:0,n:'Piel menta'},{id:'sk_sombra',k:'sk',r:1,n:'Piel sombra'},
  {id:'sk_nieve',k:'sk',r:2,n:'Piel de nieve'},{id:'sk_neon',k:'sk',r:2,n:'Piel neón'},{id:'sk_oro',k:'sk',r:3,n:'Piel de oro'},
  {id:'sk_fantasma',k:'sk',r:3,n:'Piel fantasma'},{id:'sk_lava',k:'sk',r:4,n:'Piel de lava'},{id:'sk_galaxia',k:'sk',r:4,n:'Piel galaxia'},{id:'sk_arcoiris',k:'sk',r:5,n:'Piel arcoíris'},
  {id:'sk_coral',k:'sk',r:0,n:'Piel coral'},{id:'sk_cielo',k:'sk',r:1,n:'Piel cielo'},{id:'sk_veneno',k:'sk',r:2,n:'Piel veneno'},{id:'sk_cristal',k:'sk',r:3,n:'Piel de cristal'},
  /* accesorios */
  {id:'ac_gorrito',k:'ac',r:0,n:'Gorrito de fiesta'},{id:'ac_estrellas',k:'ac',r:0,n:'Estrellitas'},{id:'ac_mono',k:'ac',r:0,n:'Moño'},
  {id:'ac_medalla',k:'ac',r:1,n:'Medalla'},{id:'ac_audifonos',k:'ac',r:1,n:'Audífonos gamer'},{id:'ac_flor',k:'ac',r:1,n:'Flor en la oreja'},
  {id:'ac_charro',k:'ac',r:2,n:'Sombrero de charro'},{id:'ac_cuernos',k:'ac',r:2,n:'Cuernitos'},{id:'ac_corona',k:'ac',r:3,n:'Corona'},{id:'ac_halo',k:'ac',r:4,n:'Aureola'},
  {id:'ac_gorra',k:'ac',r:0,n:'Gorra'},{id:'ac_globo',k:'ac',r:1,n:'Globito'},{id:'ac_mago',k:'ac',r:2,n:'Sombrero de mago'},{id:'ac_vikingo',k:'ac',r:3,n:'Casco vikingo'},
  {id:'ac_ninja',k:'ac',r:1,n:'Banda ninja'},{id:'ac_antena',k:'ac',r:1,n:'Antenitas'},{id:'ac_pirata',k:'ac',r:2,n:'Pañuelo pirata'},{id:'ac_dino',k:'ac',r:2,n:'Picos de dinosaurio'},{id:'ac_astro',k:'ac',r:3,n:'Casco de astronauta'},
  /* fondos */
  {id:'fo_atardecer',k:'fo',r:0,n:'Fondo atardecer'},{id:'fo_mar',k:'fo',r:1,n:'Fondo mar'},{id:'fo_oro',k:'fo',r:2,n:'Fondo dorado'},
  {id:'fo_lava',k:'fo',r:3,n:'Fondo volcán'},{id:'fo_galaxia',k:'fo',r:3,n:'Fondo galaxia'},{id:'fo_arcoiris',k:'fo',r:4,n:'Fondo arcoíris'},
  {id:'fo_selva',k:'fo',r:0,n:'Fondo selva'},{id:'fo_dulce',k:'fo',r:1,n:'Fondo dulce'},{id:'fo_noche',k:'fo',r:2,n:'Fondo noche estrellada'},{id:'fo_aurora',k:'fo',r:4,n:'Fondo aurora'},
  /* auras de la tienda */
  {id:'au_menta',k:'au',r:0,n:'Aura menta'},{id:'au_neon',k:'au',r:1,n:'Aura neón'},{id:'au_hielo',k:'au',r:2,n:'Aura de hielo'},{id:'au_corazon',k:'au',r:2,n:'Aura de corazones'},
  {id:'au_galaxia',k:'au',r:3,n:'Aura galaxia'},{id:'au_oro',k:'au',r:4,n:'Aura de oro'},{id:'au_fantasma',k:'au',r:4,n:'Aura fantasma'},{id:'au_prisma',k:'au',r:5,n:'Aura prisma'},
  {id:'au_sol',k:'au',r:0,n:'Aura de sol'},{id:'au_selva',k:'au',r:1,n:'Aura de selva'},{id:'au_fuego',k:'au',r:3,n:'Aura de fuego'},{id:'au_tormenta',k:'au',r:4,n:'Aura de tormenta'},
  {id:'au_oceano',k:'au',r:1,n:'Aura de océano'},{id:'au_sombra',k:'au',r:2,n:'Aura de sombra'},
  /* títulos */
  {id:'ti_mantequilla',k:'ti',r:0,n:'Dedos de Mantequilla'},{id:'ti_panucho',k:'ti',r:0,n:'Mente de Pez Dorado'},{id:'ti_tianguis',k:'ti',r:0,n:'Rey del Tianguis'},
  {id:'ti_pulpo',k:'ti',r:1,n:'Cerebro de Pulpo'},{id:'ti_bomba',k:'ti',r:1,n:'Bomba de Risa'},{id:'ti_casi',k:'ti',r:1,n:'Casi la Atino'},
  {id:'ti_habanero',k:'ti',r:2,n:'Puro Picante'},{id:'ti_progreso',k:'ti',r:2,n:'Leyenda del Botón'},{id:'ti_encuesta',k:'ti',r:2,n:'Encuestador Profesional'},
  {id:'ti_senor',k:'ti',r:3,n:'Señor de las Respuestas'},{id:'ti_mente',k:'ti',r:3,n:'Mente Maestra'},
  {id:'ti_calor',k:'ti',r:4,n:'Más Rápido que el Wifi'},{id:'ti_oraculo',k:'ti',r:4,n:'El Oráculo'},{id:'ti_dueno',k:'ti',r:5,n:'Dueño del Tablero'},
  {id:'ti_sobremesa',k:'ti',r:0,n:'Sabelotodo de Sobremesa'},{id:'ti_cochinita',k:'ti',r:0,n:'Sabelotodo de Bolsillo'},{id:'ti_chisme',k:'ti',r:1,n:'Experto en Chismes'},{id:'ti_halcon',k:'ti',r:1,n:'Ojo de Halcón'},
  {id:'ti_huracan',k:'ti',r:2,n:'Huracán de Respuestas'},{id:'ti_marquesita',k:'ti',r:2,n:'Rey del Drama'},{id:'ti_sureste',k:'ti',r:3,n:'El Botón Más Rápido del Oeste'},{id:'ti_cenote',k:'ti',r:4,n:'Más Profundo que el Océano'},{id:'ti_leyenda',k:'ti',r:5,n:'Leyenda Familiar'},
  /* de las colecciones */
  {id:'ti_ninja',k:'ti',r:0,n:'Ninja del Botón'},{id:'ti_capitan',k:'ti',r:2,n:'Capitán del Tablero'},{id:'ti_astro',k:'ti',r:2,n:'Astronauta de las Encuestas'},{id:'ti_mago',k:'ti',r:2,n:'Mago de las Respuestas'},
  {id:'ti_dino',k:'ti',r:3,n:'Rey de los Dinosaurios'},{id:'ti_jefe',k:'ti',r:3,n:'Jefe Final'},
  /* no se venden: los da un logro (lg) */
  {id:'fo_meta',k:'fo',r:2,n:'Fondo línea de meta',ns:1,lg:'nariz'},{id:'ce_podio',k:'ce',r:3,n:'Entrada: podio',ns:1,lg:'podio'},
  /* no se vende: se da como compensación */
  {id:'ti_veterano',k:'ti',r:4,n:'Veterano',ns:1},
  /* set «Papupistan» (v91, dic 2026; lo pidió el dueño): inspirado en el poder de cámara lenta con ecos verdes de las historias
     cyberpunk, con diseño propio. Sale de la cadena de 7 «Misiones Papupistan» (SETCH en eventos.js, una nueva cada 3 días);
     del 27 al 31 de diciembre las piezas 1 a 5 que falten se pueden comprar ahí mismo (caras). Las letras «Papupistan» son las
     de la tienda (id 'glitch'). */
  {id:'bu_papu',k:'bu',r:4,n:'Burbuja «Pantalla rota»',ns:1,set:'papu'},{id:'ti_papu',k:'ti',r:4,n:'Edgerunner',ns:1,set:'papu',c:' tit-papu'},
  {id:'fo_papu',k:'fo',r:4,n:'Fondo «Ciudad bajo la lluvia»',ns:1,set:'papu'},{id:'papu',k:'hz',r:4,n:'Corcel cromado',ns:1,set:'papu'},
  {id:'ce_papu',k:'ce',r:5,n:'Entrada: «Modo Papupistan»',ns:1,set:'papu'},{id:'au_papu',k:'au',r:5,n:'Aura «Implante de neón»',ns:1,set:'papu'},
  /* evento Navidad a Reyes (plan grande, dic 2026): el aura solo sale con la ficha de evento; los títulos con misiones y racha del evento */
  {id:'au_navidad',k:'au',r:5,n:'Aura «Nevada mágica»',ns:1,ev:'navidad',tok:1},
  /* tienda del evento (dic 2026, lo pidió el dueño): solo se compran mientras dura el evento (evs:1; diario.js, evShop). Dibujos
     sencillos y provisionales (ver «Pendiente para el rediseño» en CLAUDE.md) */
  {id:'ac_santa',k:'ac',r:1,n:'Gorro navideño',ns:1,ev:'navidad',evs:1},{id:'ti_rosca',k:'ti',r:1,n:'Me Tocó el Muñeco',ns:1,ev:'navidad',evs:1},
  {id:'bu_navidad',k:'bu',r:1,n:'Burbuja de bastón de caramelo',ns:1,ev:'navidad',evs:1},{id:'ac_reno',k:'ac',r:2,n:'Astas de reno',ns:1,ev:'navidad',evs:1},
  {id:'sk_caramelo',k:'sk',r:2,n:'Piel de caramelo',ns:1,ev:'navidad',evs:1},{id:'ti_ponche',k:'ti',r:2,n:'Más Calientito que el Ponche',ns:1,ev:'navidad',evs:1},
  {id:'fo_papel',k:'fo',r:3,n:'Fondo de papel picado',ns:1,ev:'navidad',evs:1},{id:'ti_navidad',k:'ti',r:3,n:'Espíritu Navideño',ns:1,ev:'navidad'},{id:'ti_reyes',k:'ti',r:4,n:'Rey Mago del Tablero',ns:1,ev:'navidad'},{id:'ti_posada',k:'ti',r:2,n:'Alma de la Posada',ns:1,ev:'navidad'},
  /* pase de temporada (plan grande): títulos de los niveles 10, 20 y 30 */
  {id:'ti_pase1',k:'ti',r:2,n:'Pasajero Frecuente',ns:1,ps:10},{id:'ti_pase2',k:'ti',r:3,n:'Coleccionista de Estrellas',ns:1,ps:20},{id:'ti_pase3',k:'ti',r:4,n:'Leyenda del Pase',ns:1,ps:30},
  /* pase del mes con su tema (dic 2026): los premios grandes solo salen en el pase de su mes (ps = nivel, pm = mes, PSETS
     abajo): no se venden y, si no se alcanzan ese mes, ya no vuelven. Dibujos sencillos y provisionales (ver CLAUDE.md) */
  {id:'bu_pnav',k:'bu',r:3,n:'Burbuja «Esfera navideña»',ns:1,ps:4,pm:'2026-12'},{id:'pnav',k:'wr',r:4,n:'Letras «Bastón de caramelo»',ns:1,ps:8,pm:'2026-12'},
  {id:'ti_duende',k:'ti',r:3,n:'Duende del Tablero',ns:1,ps:12,pm:'2026-12',c:' tit-pnav'},{id:'fo_posada',k:'fo',r:4,n:'Fondo «Noche de posada»',ns:1,ps:16,pm:'2026-12'},
  {id:'au_pnav',k:'au',r:5,n:'Aura «Luces de posada»',ns:1,ps:20,pm:'2026-12'},{id:'ce_pnav',k:'ce',r:4,n:'Entrada: «Nevada»',ns:1,ps:24,pm:'2026-12'},
  {id:'pnav',k:'hz',r:4,n:'Caballo «Reno»',ns:1,ps:27,pm:'2026-12'},{id:'burrito',k:'av',r:5,n:'Burrito de posada',ns:1,ps:30,pm:'2026-12'},{id:'ti_pnav',k:'ti',r:5,n:'Leyenda del Pase de Navidad',ns:1,ps:30,pm:'2026-12',c:' tit-pnavl'},
  /* set de temporada «Kaiju volcán» (no se venden: son el premio de la temporada, ver TPSET) */
  {id:'au_kaiju',k:'au',r:5,n:'Aura «Magma vivo»',ns:1,tp:1},{id:'kaiju',k:'wr',r:5,n:'Letras «Salen del rayo»',ns:1,tp:1},
  {id:'bu_kaiju',k:'bu',r:5,n:'Burbuja «Borde de lava»',ns:1,tp:1},{id:'ce_kaiju',k:'ce',r:5,n:'Entrada: «Nace del rayo»',ns:1,tp:1},
  /* set de temporada «Holograma» (premio del podio de diciembre 2026, ver TPSETS; dic 2026): una ciudad de noche donde todo es luz
     proyectada (drones, rejillas de luz y anuncios flotantes), azul eléctrico y amarillo neón. Efectos en FXP.holo (j_fxp.js) */
  {id:'au_holo',k:'au',r:5,n:'Aura «Proyector»',ns:1,tp:1},{id:'hologr',k:'wr',r:5,n:'Letras «Impresión holográfica»',ns:1,tp:1},
  {id:'ti_holo',k:'ti',r:5,n:'Usuario Desconocido',ns:1,tp:1,c:' tit-holo'},{id:'bu_holo',k:'bu',r:5,n:'Burbuja «Ventana flotante»',ns:1,tp:1},
  {id:'fo_holo',k:'fo',r:5,n:'Fondo «Distrito Holograma»',ns:1,tp:1},{id:'holo',k:'hz',r:5,n:'Corcel de luz',ns:1,tp:1},
  {id:'ce_holo',k:'ce',r:5,n:'Entrada: «Proyección»',ns:1,tp:1},
  /* letras de tus respuestas en la pantalla */
  /* set «Caprini» (regalo, dic 2026; DEMO en rojo): puro efecto de una IA rebelde que controla los campos electromagnéticos
     (rayos rojos, «reinicio» de la pantalla, interferencia), sin personaje. */
  {id:'ce_capri',k:'ce',r:5,n:'Entrada: «Apagón»',ns:1,set:'capri'},{id:'au_capri',k:'au',r:5,n:'Aura «Campo magnético»',ns:1,set:'capri'},
  {id:'capri',k:'wr',r:4,n:'Letras hackeadas',ns:1,set:'capri'},
  {id:'bu_capri',k:'bu',r:4,n:'Burbuja «Interferencia»',ns:1,set:'capri'},{id:'ti_capri',k:'ti',r:4,n:'IA Rebelde',ns:1,set:'capri',c:' tit-capri'},
  {id:'fo_capri',k:'fo',r:4,n:'Fondo «Tormenta eléctrica»',ns:1,set:'capri'},{id:'capri',k:'hz',r:4,n:'Corcel magnético',ns:1,set:'capri'},
  {id:'neon',k:'wr',r:2,n:'Letras neón'},{id:'hielo',k:'wr',r:3,n:'Letras de hielo'},{id:'fuego',k:'wr',r:4,n:'Letras de fuego'},{id:'arcoiris',k:'wr',r:5,n:'Letras arcoíris'},
  {id:'chicle',k:'wr',r:0,n:'Letras de chicle'},{id:'tiza',k:'wr',r:0,n:'Letras de gis'},{id:'comic',k:'wr',r:1,n:'Letras de cómic'},{id:'retro',k:'wr',r:1,n:'Letras de maquinita'},
  {id:'mar',k:'wr',r:2,n:'Letras de mar'},{id:'sombra',k:'wr',r:2,n:'Letras 3D'},{id:'glitch',k:'wr',r:3,n:'Letras Papupistan'},{id:'holo',k:'wr',r:4,n:'Letras holograma'},
  /* caballos */
  {id:'rosa',k:'hz',r:0,n:'Pony rosa'},{id:'cebra',k:'hz',r:1,n:'Cebra'},{id:'noche',k:'hz',r:2,n:'Caballo de medianoche'},{id:'dorado',k:'hz',r:3,n:'Caballo dorado'},
  {id:'choco',k:'hz',r:0,n:'Caballo chocolate'},{id:'hielo',k:'hz',r:1,n:'Caballo de hielo'},{id:'neon',k:'hz',r:2,n:'Caballo neón'},{id:'galaxia',k:'hz',r:4,n:'Caballo galaxia'},
  /* burbujas del chat */
  {id:'bu_corazon',k:'bu',r:0,n:'Burbuja de corazón'},{id:'bu_neon',k:'bu',r:1,n:'Burbuja neón'},{id:'bu_oro',k:'bu',r:2,n:'Burbuja de oro'},{id:'bu_galaxia',k:'bu',r:3,n:'Burbuja galaxia'},
  {id:'bu_menta',k:'bu',r:0,n:'Burbuja menta'},{id:'bu_nube',k:'bu',r:0,n:'Burbuja nube'},{id:'bu_pizarra',k:'bu',r:1,n:'Burbuja pizarrón'},{id:'bu_comic',k:'bu',r:1,n:'Burbuja de cómic'},
  {id:'bu_hielo',k:'bu',r:2,n:'Burbuja de hielo'},{id:'bu_fuego',k:'bu',r:3,n:'Burbuja de fuego'},{id:'bu_retro',k:'bu',r:3,n:'Burbuja de maquinita'},{id:'bu_arcoiris',k:'bu',r:4,n:'Burbuja arcoíris'},
  /* entradas (v75; antes celebraciones del botón): salen en la sala de espera de la tele cuando llegas */
  {id:'ce_confeti',k:'ce',r:0,n:'Entrada: confeti'},{id:'ce_globos',k:'ce',r:1,n:'Entrada: globos'},{id:'ce_fuegos',k:'ce',r:2,n:'Entrada: fuegos artificiales'},
  {id:'ce_rayo',k:'ce',r:3,n:'Entrada: rayo'},{id:'ce_corona',k:'ce',r:4,n:'Entrada: corona'},{id:'ce_arcoiris',k:'ce',r:5,n:'Entrada: arcoíris'},
  {id:'ce_corazones',k:'ce',r:1,n:'Entrada: corazones'},{id:'ce_monedas',k:'ce',r:2,n:'Entrada: lluvia de monedas'},{id:'ce_pinata',k:'ce',r:4,n:'Entrada: piñata'}];
/* colecciones: si juntas todas las piezas te dan un premio (una sola vez) */
const COLS=[
  {id:'pirata',ic:'🏴‍☠️',n:'Pirata',c:200,it:['ac:ac_pirata','fo:fo_mar','ti:ti_capitan','au:au_oceano']},
  {id:'espacio',ic:'🚀',n:'Espacio',c:300,it:['ac:ac_astro','fo:fo_galaxia','ti:ti_astro','sk:sk_galaxia']},
  {id:'ninja',ic:'🥷',n:'Ninja',c:150,it:['ac:ac_ninja','sk:sk_sombra','ti:ti_ninja','au:au_sombra']},
  {id:'dino',ic:'🦖',n:'Dinosaurio',c:200,it:['ac:ac_dino','fo:fo_selva','ti:ti_dino','sk:sk_veneno']},
  {id:'magia',ic:'🪄',n:'Magia',c:300,it:['ac:ac_mago','wr:holo','ti:ti_mago','fo:fo_aurora']},
  {id:'retro',ic:'👾',n:'Videojuegos retro',c:200,it:['wr:retro','bu:bu_retro','ti:ti_jefe','ac:ac_audifonos']}];
/* ===================== PODERES (dic 2026) =====================
   Efectos en la tele para momentos raros de la partida (nada de modelos en pantalla: puro efecto que le pasa de verdad
   al tablero y a las tarjetas). En el vestidor, categoría «Poder»: una casilla por momento (PWM); en cada una se escoge
   un poder (PWR) y se pueden combinar de distintos sets. Cada poder sale de un set y lo dibuja su «paquete de efectos»
   (FXP[fx] en fuente/juego/j_fxp.js). Se guardan en eq.pw = {st:'lava_st', …}. En la tele (fuente/juego/j_pow.js):
   máximo 2 por partida (1 durante el juego y 1 al final) y, si se juntan, sale el más raro. */
const PWM=[{k:'st',e:'💰',n:'Robo grande',d:'Sale cuando tú haces un robo grande'},
  {k:'mv',e:'🏅',n:'MVP',d:'Sale cuando quedas MVP al final de la partida'},
  {k:'cl',e:'🛡️',n:'Ganar sin que les roben',d:'Sale cuando tu equipo gana la partida sin que les roben'},
  {k:'pf',e:'✨',n:'Tablero perfecto',d:'Sale cuando tu equipo destapa todas las respuestas sin ningún ✕'},
  {k:'rm',e:'🚀',n:'Remontada',d:'Sale cuando tu equipo gana después de ir perdiendo por 100 puntos o más'},
  {k:'br',e:'💥',n:'Rompe ruletas',d:'Sale cuando tú rompes la ruleta al aventarla'},
  {k:'pn',e:'🏇',n:'Por una nariz',d:'Sale cuando ganas el botón en una foto final (por menos de 0.025 s)'}];
const PWR=[{id:'lava_st',m:'st',fx:'lava',r:5,e:'🌋',n:'Fundición',d:'Un rayo de lava sale del logo de tu equipo y barre las fichas robadas: se vuelven lava, se derriten y gotean en un charco; quedan como letras de lava y el número de tu marcador se funde y se vuelve a forjar con el total nuevo'},
  {id:'lava_mv',m:'mv',fx:'lava',r:5,e:'🌋',n:'Corona de magma',d:'Tres anillos de lava suben y giran alrededor de tu tarjeta de MVP, se cierran sobre ella y estalla; te queda una corona de flamitas y tu tarjeta brillando'},
  {id:'lava_cl',m:'cl',fx:'lava',r:5,e:'🌋',n:'Lluvia de brasas',d:'Lluvia de brasas, un destello y un temblor corto'},
  {id:'papu_st',m:'st',fx:'papu',r:5,e:'🟢',n:'Robo en cámara lenta',d:'Se activa el poder: el tiempo se alenta y todo se pone verde; las fichas robadas viajan a tu marcador dejando sus ecos de colores y, al llegar, sus ecos las alcanzan; luego el tiempo regresa de golpe'},
  /* set «Holograma» (1.er lugar de la temporada de diciembre 2026) */
  {id:'holo_st',m:'st',fx:'holo',r:5,e:'📡',n:'Copia pirata',d:'Al robar, dos drones salen de tu marcador, escanean las fichas robadas y se llevan sus copias de holograma a tu marcador; las de verdad se quedan «SIN SEÑAL» un momento'},
  {id:'holo_mv',m:'mv',fx:'holo',r:5,e:'📡',n:'Espectacular',d:'Detrás de tu tarjeta de MVP se prende un espectacular de holograma con tu animalito en grande, «MVP» en neón amarillo y tu nombre, con drones, reflectores y focos; al final se dobla y se guarda en tu tarjeta'},
  {id:'capri_st',m:'st',fx:'capri',r:5,e:'🔄',n:'Reinicio',d:'Al robar, la pantalla se apaga como tele vieja, una terminal roja «reinicia el sistema» y pasa los puntos a tu equipo; al prender, una mira se cierra sobre tu marcador y se queda brillando en rojo'},
  /* set «Atemporal» («Mundo detenido»), solo del creador (cre:1; no salen en la lista de nadie más) */
  {id:'atm_pf',m:'pf',fx:'atm',r:6,cre:1,e:'🕰️',n:'Todo en un instante',d:'El tiempo se detiene y no se ve nada; al regresar, todo el tablero ya es de oro, se apaga ficha por ficha y un marco de oro lo rodea'},
  {id:'atm_rm',m:'rm',fx:'atm',r:6,cre:1,e:'🕰️',n:'Nadie lo vio venir',d:'El tiempo se detiene desde tu equipo; al regresar ya van ganando: lo que iban perdiendo se cae en gris, tu marcador brilla de oro y una corona les cae encima'},
  {id:'atm_br',m:'br',fx:'atm',r:6,cre:1,e:'🕰️',n:'Nadie la vio romperse',d:'Justo al romperla, el tiempo se detiene con la ruleta a toda velocidad; al regresar ya está rota: sus pedazos vuelan con polvo de oro y luego se vuelve a armar'},
  /* la B del set, «Tiempo borrado» (también solo del creador; motor ATB en logros.js, efectos en FXP.atmb de j_fxp.js) */
  {id:'atmb_st',m:'st',fx:'atmb',r:6,cre:1,e:'🕰️',n:'Tiempo borrado',d:'Primero ves el futuro; luego el espacio se desgarra y el juego flota sobre el vacío carmesí; los puntos brincan a tu marcador y la dimensión se rompe: ya son tuyos'},
  {id:'atmb_rm',m:'rm',fx:'atmb',r:6,cre:1,e:'🕰️',n:'Las rondas que nadie vio',d:'El espacio se desgarra y las rondas pasan de un brinco mientras el tiempo corre cada vez más rápido; la dimensión se rompe y ya van ganando, con corona'},
  {id:'atmb_pf',m:'pf',fx:'atmb',r:6,cre:1,e:'🕰️',n:'Ya estaba destapado',d:'En el vacío la última respuesta se voltea a saltos; la dimensión se rompe y ya está destapada, con todo el tablero brillando'},
  {id:'atmb_br',m:'br',fx:'atmb',r:6,cre:1,e:'🕰️',n:'Ya estaba rota',d:'Justo al romperla, un hueco del vacío rodea la ruleta: se agrieta y se separa a saltos; la dimensión se rompe y ya está rota (luego se vuelve a armar)'}];
const PWMM={},PWRM={};PWM.forEach(x=>PWMM[x.k]=x);PWR.forEach(x=>PWRM[x.id]=x);
/* lo que trae puesto, revisado (solo poderes que existen y en su casilla) */
function pwClean(e){const o={};if(e&&typeof e==='object')PWM.forEach(m=>{const v=e[m.k];if(typeof v==='string'&&PWRM[v]&&PWRM[v].m===m.k)o[m.k]=v});return o}
/* al recibir un poder: si su casilla está vacía, se pone solo */
function pwGot(p,key){if(typeof key!=='string'||key.slice(0,3)!=='pw:')return;const x=PWRM[key.slice(3)];if(!x)return;p.eq=p.eq&&typeof p.eq==='object'?p.eq:{};
  p.eq.pw=p.eq.pw&&typeof p.eq.pw==='object'?p.eq.pw:{};if(!p.eq.pw[x.m])p.eq.pw[x.m]=x.id}
/* SETS DE REGALO (dic 2026, lo pidió el dueño: son regalo para 2 personas, sin misiones ni compra): el creador los regala por
   nombre desde su panel (le llega como «logro» set<id> por /cuenta/darlogros y regalos() en app.js le da todas las piezas).
   Piezas = lo de SHOP con set:<id> + sus poderes (PWR con fx:<id>) + lo de x. */
const SETG={papu:{n:'Papupistan',e:'🟢',x:['wr:glitch'],vit:'papu'},capri:{n:'Caprini',e:'🔴',x:[],vit:'capri'}};
/* los ecos «Papupistan» (v9, dic 2026). v8: cada eco es una silueta lisa del color de su edad (ppSV de logros.js: rosa-morado
   junto al original → cian claro el más lejano) y van a la misma distancia entre sí (no se amontonan cuando el original frena).
   v9 (el dueño: «parece que absorbe los ecos; tienen que regresar uno por uno juntos, como contraerse»): ya que llegó el
   original, la fila de ecos SE CONTRAE: todos se mueven a la vez hacia él, cada uno conserva su lugar en la fila y se van
   pegando (la distancia de cada uno se encoge igual: d·(1−c)), y se van escondiendo detrás del original uno por uno, el más
   cercano primero; sin destellos de «tragar». Arma los cuadros de cada eco; los usan la entrada y el robo de la tele
   (j_fxp.js), la entrada en chiquito (CARD.papu) y la mini demo del vestidor (vest2.js). o: {D duración total, t0 sale, TR
   tarda en llegar, ez su frenado, hold espera al llegar, CT lo que dura la contracción, len largo del camino (px), step
   distancia entre ecos (px), pos(p) → transform, FAR, a1 (opacidad del más lejano), glow, cover (a qué distancia ya queda
   tapado)}. Regresa [{p,tm,K}] (tm: cuándo se esconde). */
function ppGhosts(o){const{D,t0,TR,ez,CT,len,step,pos}=o,tL=t0+TR,tC=tL+(o.hold||0),FAR=o.FAR||.6,A1=o.a1==null?.5:o.a1,gw=o.glow==null?14:o.glow,cov=o.cover||step*.6,out=[];
  const inv=p=>{let a=0,b=1;for(let k=0;k<24;k++){const m=(a+b)/2;if(ez(m)<p)a=m;else b=m}return(a+b)/2};
  const lead=t=>t<=t0?0:t>=tL?1:ez((t-t0)/TR),P=[];
  for(let d=step;d<len-step*.75;d+=step)P.push(d/len);
  if(!P.length)return out;
  /* la contracción (c de 0 a 1 en CT): arranca firme y se asienta suave, como un resorte que se recoge */
  const EX=2.2,cv=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),EX),fo=t=>+Math.max(0,Math.min(1,t/D)).toFixed(5);
  P.forEach(p=>{const tk=t0+TR*inv(p),dd=(1-p)*len,cH=Math.max(0,1-cov/dd),tm=tC+CT*(1-Math.pow(1-cH,1/EX)),fw=Math.max(1,Math.min(cov*1.2,dd-cov)),
    pe=t=>t<tC?p:1-(1-p)*(1-cv((t-tC)/CT));
    const S=(t,ov)=>{const q=pe(t),u=Math.min(1,Math.max(0,(lead(t)-q)/FAR)),fd=t<tC?1:Math.max(0,Math.min(1,((1-q)*len-cov)/fw));
      return Object.assign({_t:t,transform:pos(q),opacity:+((.95-(.95-A1)*u)*fd).toFixed(3),backgroundColor:ppSV(u,.9),boxShadow:`0 0 0 2px ${ppSV(u,null,20)},0 0 ${gw}px ${ppSV(u,.6)},inset 0 2px 0 rgba(255,255,255,.3)`},ov||{})};
    const L=[S(tk,{opacity:0}),S(tk+30,{opacity:1,backgroundColor:ppSV(0,.95,16)})];
    for(let t=tk+90;t<tC;t+=80)L.push(S(t));L.push(S(tC));
    for(let t=tC+30;t<tm-8;t+=30)L.push(S(t));
    L.push(S(tm,{opacity:0}));
    let pt=-1;const K=[];L.forEach(k=>{const f=fo(k._t);if(f<=pt)return;pt=f;delete k._t;k.offset=f;K.push(k)});
    K.unshift(Object.assign({},K[0],{offset:0,opacity:0}));K.push(Object.assign({},K[K.length-1],{offset:1,opacity:0}));
    out.push({p,tm,K})});
  return out}
function setGItems(k){const S=SETG[k];if(!S)return[];return SHOP.filter(z=>z.set===k).map(z=>z.k+':'+z.id).concat(PWR.filter(z=>z.fx===k).map(z=>'pw:'+z.id),S.x)}
function setGOf(key){for(const k in SETG)if(setGItems(k).includes(key))return k;return ''}
/* todos los sets que el creador puede regalar (dic 2026, lista automática): los de regalo (SETG) y los de temporada, también
   de edición limitada (TPSETS: el set completo del 1.er lugar; su id es «tp» + año y mes, p. ej. tp202611). vit = su vitrina
   (j_vit.js en la tele). El set «Atemporal» no está: es del creador (PF.cre). */
function giftSets(){const L=[];for(const k in SETG)L.push({k,n:SETG[k].n,e:SETG[k].e,vit:SETG[k].vit||'',items:setGItems(k)});
  Object.keys(TPSETS).sort().forEach(m=>{const S=TPSETS[m];if(Array.isArray(S[1])&&S[1].length)L.push({k:'tp'+m.replace('-',''),n:S.n,e:S.e||'🏆',vit:S.vit||'',tp:m,items:S[1].slice()})});return L}
function giftSet(k){return giftSets().find(x=>x.k===k)||null}
function setGive(p,k){const S=giftSet(k),got=[];if(!S)return got;p.own=p.own&&typeof p.own==='object'?p.own:{};S.items.forEach(key=>{if(p.own[key])return;p.own[key]=1;got.push(key);try{pwGot(p,key)}catch(e){}});return got}
/* nombre e icono de una pieza («au:au_papu», «pw:papu_st», «av:lava»…) para la caja de regalo y la vitrina */
const GKIC={au:'💫',wr:'🔤',bu:'💬',ce:'🚪',ti:'🏷️',fo:'🖼️',hz:'🐎',av:'🐾',pw:'⚡',sk:'🎨',ac:'🎀'},GKCAT={au:'Aura',wr:'Letras',bu:'Burbuja',ce:'Entrada',ti:'Título',fo:'Fondo',hz:'Caballo',av:'Animalito',pw:'Poder',sk:'Piel',ac:'Accesorio'};
function giftPiece(key){const i=String(key).indexOf(':'),k=String(key).slice(0,i),id=String(key).slice(i+1);let n=id;
  try{if(k==='pw'){const x=PWRM[id];if(x)n=x.n}else if(k==='av'){const x=(typeof AVM!=='undefined'&&AVM[id])||(typeof AVSHOP!=='undefined'&&AVSHOP.find&&AVSHOP.find(z=>z.id===id));if(x&&x.n)n=x.n}
    else if(k==='wr'&&typeof WRITES!=='undefined'&&WRITES.find(z=>z.id===id)&&!SHOPM[key])n=WRITES.find(z=>z.id===id).n;else if(SHOPM[key])n=String(SHOPM[key].n).replace(/^(Entrada|Aura|Burbuja|Fondo|Letras)(:\s*|\s+)(?!de\b)/,'').replace(/^«|»$/g,'')}catch(e){}
  return{k,id,n,ic:GKIC[k]||'✨',cat:GKCAT[k]||''}}
/* premios de temporada: un set por mes (tema kaiju: noviembre 2026 a enero 2027). Cada mes le toca el set que esté
   en TPSETS con esa fecha o la anterior más cercana (antes del primero, el primero). 1, 2 y 3 = lo que se lleva cada lugar.
   «fx» = su paquete de efectos (FXP en j_fxp.js); sus poderes («pw:…») van en la lista del lugar que los gana.
   Si a un mes se le agregan piezas después, a quien ya lo ganó se le dan solas (tpFix; los poderes se ponen solos si su
   casilla está vacía). */
const TPSETS={'2026-11':{n:'Kaiju volcán',e:'🌋',vit:'lava',fx:'lava',1:['av:lava','au:au_kaiju','wr:kaiju','bu:bu_kaiju','ce:ce_kaiju','pw:lava_st','pw:lava_mv','pw:lava_cl'],2:[],3:['bu:bu_kaiju']},
  '2026-12':{n:'Holograma',e:'📡',vit:'holo',fx:'holo',1:['au:au_holo','wr:hologr','ti:ti_holo','bu:bu_holo','fo:fo_holo','hz:holo','ce:ce_holo','pw:holo_st','pw:holo_mv'],2:['bu:bu_holo','fo:fo_holo'],3:['bu:bu_holo']}};
const TPM=Object.keys(TPSETS).sort();
function tpSetOf(m){m=typeof m==='string'?m:'';let k=TPM[0];TPM.forEach(x=>{if(x<=m)k=x});return TPSETS[k]}
const TPSET=TPSETS[TPM[TPM.length-1]];
function tpSetGive(p,pl,m){p.own=p.own&&typeof p.own==='object'?p.own:{};(tpSetOf(m)[pl]||[]).forEach(k=>{p.own[k]=1;pwGot(p,k)})}
/* a quien ya ganó un mes, lo que le falte de su set (si se agregó después); dice cuántas piezas le dio */
function tpFix(p){let n=0;if(!p||!p.tp||typeof p.tp!=='object')return 0;p.own=p.own&&typeof p.own==='object'?p.own:{};
  Object.keys(p.tp).forEach(m=>{if(!/^\d{4}-\d{2}$/.test(m))return;(tpSetOf(m)[p.tp[m]]||[]).forEach(k=>{if(!p.own[k]){p.own[k]=1;pwGot(p,k);n++}})});return n+tpRev(p)}
/* piezas que se quitaron de un lugar (dic 2026, lo pidió el dueño: las letras del kaiju son solo del 1.er lugar y se le
   habían dado también al 2.°): se le quitan a quien las tenía solo por ese lugar, y si las traía puestas, se le quitan */
const TPREV={'2026-11':{2:['wr:kaiju']}},TPEQ={wr:'w',bu:'bu',fo:'fo',sk:'sk',ac:'ac',ce:'ce',ti:'t',hz:'h',au:'a'};
function tpRev(p){let n=0;const g={};Object.keys(p.tp).forEach(m=>{(tpSetOf(m)[p.tp[m]]||[]).forEach(k=>{g[k]=1})});
  Object.keys(p.tp).forEach(m=>{((TPREV[m]||{})[p.tp[m]]||[]).forEach(k=>{if(g[k]||!p.own[k])return;delete p.own[k];n++;
    const[c,id]=k.split(':'),e=TPEQ[c];if(e&&p.eq&&typeof p.eq==='object'&&p.eq[e]===id)p.eq[e]=c==='au'?-1:''})});return n}
/* de qué set y qué lugares da una pieza ('au:au_kaiju' → {n, m, pl:[1]}) */
function tpWhere(key){for(const m of TPM){const S=TPSETS[m],pl=[1,2,3].filter(i=>(S[i]||[]).includes(key));if(pl.length)return{n:S.n,m,pl}}return null}
const TPMES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function tpTxt(key){const w=tpWhere(key);if(!w)return`👑 Premio de temporada (set «${TPSET.n}»)`;const mes=TPMES[+w.m.slice(5)-1]+' '+w.m.slice(0,4);
  return`👑 Premio de la temporada de ${mes} (set «${w.n}»): `+(w.pl.length===1&&w.pl[0]===1?'solo para el 1er lugar':w.pl.map(i=>i+'°').join(' y ')+' lugar')}
/* ===================== PASE DEL MES (dic 2026, lo pidió el dueño) =====================
   Cada mes su pase tiene el tema de su fecha desde el día 1 (PSTEMA: nombre, emoji y sus dos colores). Los meses con premios
   propios (PSETS['AAAA-MM'] = {nivel:'g:id', av:{l,n}}) los dan en esos niveles; los demás siguen con los títulos 10, 20 y 30 de
   siempre. av = animalito exclusivo que todavía no está dibujado (necesita la imagen de Gemini del dueño): a quien llega a su
   nivel se le guarda en PF.rw['pav:'+mes] para dárselo cuando exista. Lo lleva diario.js (passOf/passCheck). */
const PSTEMA=[{n:'Reyes y Año Nuevo',p:'Pase de Reyes y Año Nuevo',e:'👑',c:['#3a2a7a','#c9a23a']},{n:'Amor y Amistad',p:'Pase de Amor y Amistad',e:'💘',c:['#c4106a','#ff7ab8']},
  {n:'Primavera',p:'Pase de Primavera',e:'🌸',c:['#2e8a50','#ff9ec7']},{n:'Día del Niño',p:'Pase del Día del Niño',e:'🧸',c:['#e0700a','#ffd23f']},
  {n:'Día de las Mamás',p:'Pase del Día de las Mamás',e:'🌷',c:['#c2185b','#ffb3c7']},{n:'Verano futbolero',p:'Pase del Verano futbolero',e:'⚽',c:['#0d6b3a','#1fd1c1']},
  {n:'Vacaciones',p:'Pase de Vacaciones',e:'🏖️',c:['#1f7ad1','#ffd23f']},{n:'Regreso a clases',p:'Pase de Regreso a clases',e:'🎒',c:['#5a2a8a','#1fd1c1']},
  {n:'Fiestas Patrias',p:'Pase de Fiestas Patrias',e:'🇲🇽',c:['#0d6b3a','#c8102e']},{n:'Halloween',p:'Pase de Halloween',e:'🎃',c:['#2a0f3a','#ff7a00']},
  {n:'Día de Muertos',p:'Pase del Día de Muertos',e:'💀',c:['#4a1a66','#ff8a1a']},{n:'Navidad',p:'Pase de Navidad',e:'🎄',c:['#165a38','#7a1424']}];
const PSETS={'2026-12':{4:'bu:bu_pnav',8:'wr:pnav',12:'ti:ti_duende',16:'fo:fo_posada',20:'au:au_pnav',24:'ce:ce_pnav',27:'hz:pnav',30:'ti:ti_pnav',av:{l:30,n:'Burrito de posada',id:'burrito'}}};
const psTema=m=>PSTEMA[(+String(m||'').slice(5,7)||1)-1]||PSTEMA[0];
const psSetOf=m=>PSETS[m]||null;
/* de qué pase sale una pieza ('bu:bu_pnav' → texto) o '' */
function psTxt(key){for(const m in PSETS){const S=PSETS[m];if(S.av&&S.av.id&&key==='av:'+S.av.id)return `🎟️ ${psTema(m).p} · nivel ${S.av.l} · ${TPMES[+m.slice(5)-1]} ${m.slice(0,4)}`;for(const l in S)if(S[l]===key)return `🎟️ ${psTema(m).p} · nivel ${l} · ${TPMES[+m.slice(5)-1]} ${m.slice(0,4)}`}return ''}
/* las piezas de un pase que todavía se puede jugar (este mes o uno que viene): en el vestidor salen con candado */
function psLive(x){if(!x||!x.pm)return false;let d;try{d=typeof evToday==='function'?evToday():new Date()}catch(e){d=new Date()}return x.pm>=shopDay(d).slice(0,7)}
/* estampas (plan grande, dic 2026): las piezas de las colecciones ya no se venden, caen (diario.js) */
COLS.forEach(c=>c.it.forEach(k=>{const[g,id]=k.split(':');const x=SHOP.find(y=>y.k===g&&y.id===id);if(x)x.est=1}));
const SHOPM={};SHOP.forEach(x=>{x.p=PRICE[x.r];SHOPM[x.k+':'+x.id]=x;if(!SHOPM[x.id])SHOPM[x.id]=x});
const shopGet=(k,id)=>SHOPM[k+':'+id]||null;
const SHOPK={av:'Animalito',sk:'Piel',ac:'Accesorio',fo:'Fondo',au:'Aura',ti:'Título',wr:'Letras',hz:'Caballo',bu:'Burbuja',ce:'Entrada'};

/* ===== la tienda del día: igual para todos, cambia a medianoche ===== */
function shopDay(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function shopRng(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
/* qué tan seguido sale cada rareza: común 34 % … mítico 1.5 %; el destacado (rebajado) solo de raro para arriba */
const SHOPW=[34,28,20,11,5.5,1.5],SHOPWF=[0,0,45,32,18,5];
function shopToday(day,uid){const rnd=shopRng('100f-tienda:'+(day||shopDay())+(uid?':'+uid:'')),used=new Set(),out=[];
  const roll=w=>{let x=rnd()*w.reduce((a,b)=>a+b,0);for(let r=0;r<w.length;r++){x-=w[r];if(x<0)return r}return 0};
  const pickOf=r=>{for(let rr=r;rr>=0;rr--){const L=SHOP.filter(x=>x.r===rr&&!x.ns&&!x.est&&!used.has(x.k+':'+x.id));if(L.length){const it=L[Math.floor(rnd()*L.length)];used.add(it.k+':'+it.id);return it}}return null};
  const f=pickOf(roll(SHOPWF));if(f)out.push({it:f,p:Math.round(f.p*.85/10)*10,star:1});
  while(out.length<7){const it=pickOf(roll(SHOPW));if(!it)break;out.push({it,p:it.p})}return out}

/* ===== el animalito con piel, accesorio y fondo: "base~piel~accesorio~fondo" ===== */
const SKPAL={sk_choco:[['#3b2412','#7a4a26','#c89a6a'],'#5a3a20'],sk_menta:[['#1f8a6a','#5fe0b6','#d4fff2'],'#0f6b5a'],sk_sombra:[['#14141c','#34344a','#62627c'],'#06060c'],
  sk_nieve:[['#7fa8c9','#cfe8ff','#ffffff'],'#2c6fa8'],sk_neon:[['#ff2bd6','#00e5ff','#c6ff00'],'#140a30'],sk_oro:[['#7a5200','#d4a017','#ffe680'],'#4a3300'],
  sk_fantasma:[['#8fa6e8','#cfdcff','#f6f8ff'],'#3b3f8f'],sk_lava:[['#5a0a00','#ff4d00','#ffc04d'],'#220300'],sk_galaxia:[['#2a1060','#6a3cff','#c9a8ff'],'#0b0624'],sk_arcoiris:[null,'#2a1c5a'],
  sk_caramelo:[['#a3122a','#ee3045','#fff4f4'],'#6b0a18'],
  sk_coral:[['#a8323a','#ff6f61','#ffc2b3'],'#7a1f2a'],sk_cielo:[['#1e5fa8','#5bb6ff','#d6efff'],'#123f75'],sk_veneno:[['#3b0a5a','#8bff3a','#e0ffc0'],'#1f0533'],sk_cristal:[['#6b5bd6','#c4b8ff','#f4f0ff'],'#2e2470']};
const RAINBOW=['#ff5c9a','#ffd23f','#3fe0cc','#8b5cf6','#ff8a1a','#5fe06a'];
const hexL=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;return .2126*r+.7152*g+.0722*b};
function skinArt(art,sk){const P=SKPAL[sk];if(!P)return art;let k=0;const map={};
  return art.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g,c=>{const lc=c.toLowerCase();if(lc==='#2b1840'||lc==='#fff'||lc==='#ffffff')return c;const L=hexL(lc);if(L<.06||L>.96)return c;
    if(map[lc])return map[lc];return map[lc]=P[0]?P[0][L<.33?0:L<.62?1:2]:RAINBOW[(k++)%RAINBOW.length]})}
const ACC={
  ac_santa:`<g transform="translate(0 6)"><path d="M36 26C38 6 52 -4 68 -2C84 0 94 10 99 25L91 27C87 18 82 13 77 12C80 17 82 22 84 26Z" fill="#e8333f" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><path d="M48 12C52 6 58 3 64 3" fill="none" stroke="#ff8a95" stroke-width="3" stroke-linecap="round"/><rect x="31" y="21" width="58" height="11" rx="5.5" fill="#fff" stroke="#2b1840" stroke-width="2.4"/><circle cx="96" cy="28" r="6.5" fill="#fff" stroke="#2b1840" stroke-width="2.4"/></g>`,
  ac_reno:`<g transform="translate(0 6)" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#2b1840" stroke-width="8"><path d="M42 24C38 13 32 7 25 3M34 12L22 14M29 6L31 -3"/><path d="M78 24C82 13 88 7 95 3M86 12L98 14M91 6L89 -3"/></g><g stroke="#b97a45" stroke-width="4.4"><path d="M42 24C38 13 32 7 25 3M34 12L22 14M29 6L31 -3"/><path d="M78 24C82 13 88 7 95 3M86 12L98 14M91 6L89 -3"/></g></g>`,
  ac_gorrito:`<g transform="translate(0 7)"><path d="M60 -2L77 28H43Z" fill="#ff5c9a" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><path d="M52 14h16M48 22h24" stroke="#ffd23f" stroke-width="3"/><circle cx="60" cy="-1" r="5.5" fill="#ffd23f" stroke="#2b1840" stroke-width="2.4"/></g>`,
  ac_estrellas:`<g fill="#ffe680" stroke="#2b1840" stroke-width="1.8" stroke-linejoin="round"><path d="M18 8l3 8l8 3l-8 3l-3 8l-3-8l-8-3l8-3z"/><path d="M102 16l2.4 6l6 2.4l-6 2.4l-2.4 6l-2.4-6l-6-2.4l6-2.4z"/><path d="M104 86l2 5l5 2l-5 2l-2 5l-2-5l-5-2l5-2z"/></g>`,
  ac_mono:`<g transform="translate(84 20) rotate(18)" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"><path d="M0 0L-16 -9V9Z" fill="#ff2e88"/><path d="M0 0L16 -9V9Z" fill="#ff2e88"/><circle r="4.5" fill="#ff8ab1"/></g>`,
  ac_medalla:`<path d="M84 78l6 14h8l6-14z" fill="#e8333f" stroke="#2b1840" stroke-width="2" stroke-linejoin="round"/><path d="M90 78l4 10l4-10" fill="#3b9bff"/><circle cx="94" cy="100" r="12" fill="#ffd23f" stroke="#2b1840" stroke-width="2.4"/><path d="M94 93l2.2 4.6l5 .6l-3.7 3.4l1 5l-4.5-2.5l-4.5 2.5l1-5l-3.7-3.4l5-.6z" fill="#fff6b0" stroke="#b37a00" stroke-width="1"/>`,
  ac_audifonos:`<path d="M17 64A43 43 0 0 1 103 64" fill="none" stroke="#2b1840" stroke-width="8" stroke-linecap="round"/><path d="M17 64A43 43 0 0 1 103 64" fill="none" stroke="#3fe0cc" stroke-width="4" stroke-linecap="round"/><rect x="6" y="54" width="16" height="26" rx="7" fill="#ff2e88" stroke="#2b1840" stroke-width="2.6"/><rect x="98" y="54" width="16" height="26" rx="7" fill="#ff2e88" stroke="#2b1840" stroke-width="2.6"/>`,
  ac_flor:`<g transform="translate(24 28)" stroke="#2b1840" stroke-width="2"><circle cx="0" cy="-8" r="7" fill="#ff5c9a"/><circle cx="8" cy="-2" r="7" fill="#ff5c9a"/><circle cx="5" cy="8" r="7" fill="#ff5c9a"/><circle cx="-5" cy="8" r="7" fill="#ff5c9a"/><circle cx="-8" cy="-2" r="7" fill="#ff5c9a"/><circle r="4.5" fill="#ffd23f"/></g>`,
  ac_charro:`<g transform="translate(0 8)"><ellipse cx="60" cy="24" rx="54" ry="11" fill="#2b1a12" stroke="#2b1840" stroke-width="2.6"/><path d="M40 24c0-20 8-26 20-26s20 6 20 26z" fill="#3b2412" stroke="#2b1840" stroke-width="2.6"/><path d="M41 18h38" stroke="#ffd23f" stroke-width="3"/><ellipse cx="60" cy="24" rx="54" ry="11" fill="none" stroke="#ffd23f" stroke-width="1.6" stroke-dasharray="4 5"/></g>`,
  ac_cuernos:`<path d="M30 30c-6-10-4-22 2-28c0 10 6 16 12 20z" fill="#e8333f" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"/><path d="M90 30c6-10 4-22-2-28c0 10-6 16-12 20z" fill="#e8333f" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"/>`,
  ac_corona:`<g transform="translate(0 6)"><path d="M36 26L32 2L48 14L60 -2L72 14L88 2L84 26Z" fill="#ffd23f" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><circle cx="60" cy="16" r="4" fill="#ff2e88"/><circle cx="44" cy="20" r="3" fill="#3fe0cc"/><circle cx="76" cy="20" r="3" fill="#3fe0cc"/></g>`,
  ac_halo:`<g transform="translate(0 6)"><ellipse cx="60" cy="4" rx="26" ry="7" fill="none" stroke="#fff6b0" stroke-width="8" opacity=".55"/><ellipse cx="60" cy="4" rx="26" ry="7" fill="none" stroke="#ffd23f" stroke-width="4"/></g>`,
  ac_ninja:`<path d="M30 30c18-8 42-8 60 0v9c-18-7-42-7-60 0z" fill="#22223a" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"/><rect x="54" y="26" width="12" height="9" rx="2" fill="#c0c8d8" stroke="#2b1840" stroke-width="1.6"/><path d="M90 32l16-4l-6 8l12 4" fill="none" stroke="#22223a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  ac_antena:`<g transform="translate(0 6)"><path d="M46 22L38 4M74 22L82 4" fill="none" stroke="#2b1840" stroke-width="2.6" stroke-linecap="round"/><circle cx="38" cy="4" r="5" fill="#ffd23f" stroke="#2b1840" stroke-width="2"/><circle cx="82" cy="4" r="5" fill="#3fe0cc" stroke="#2b1840" stroke-width="2"/></g>`,
  ac_pirata:`<g transform="translate(0 8)"><path d="M34 26c0-16 12-24 26-24s26 8 26 24c-8-4-17-6-26-6s-18 2-26 6z" fill="#e8333f" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><g fill="#fff"><circle cx="50" cy="10" r="2.2"/><circle cx="64" cy="8" r="2.2"/><circle cx="74" cy="15" r="2.2"/><circle cx="44" cy="18" r="2"/><circle cx="58" cy="17" r="2"/></g><path d="M35 21l-15 3l6 6l-9 7" fill="none" stroke="#e8333f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  ac_dino:`<g fill="#5fe06a" stroke="#2b1840" stroke-width="2.2" stroke-linejoin="round"><path d="M38 26l4-16l8 13z"/><path d="M50 20l8-17l7 17z"/><path d="M66 21l9-15l4 17z"/><path d="M80 27l9-12l1 16z"/></g>`,
  ac_astro:`<circle cx="60" cy="60" r="50" fill="#bfe9ff" fill-opacity=".13" stroke="#e8f4ff" stroke-width="5"/><circle cx="60" cy="60" r="52.5" fill="none" stroke="#2b1840" stroke-width="1.4" opacity=".45"/><path d="M28 36a40 40 0 0 1 22-20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" fill="none"/><path d="M60 10V2" stroke="#9aa3b8" stroke-width="3"/><circle cx="60" cy="3" r="4" fill="#ff5c9a" stroke="#2b1840" stroke-width="1.6"/>`,
  ac_gorra:`<g transform="translate(0 6)"><path d="M34 26c0-18 12-26 26-26s26 8 26 26z" fill="#e8333f" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><path d="M60 2v22" stroke="#b81f2b" stroke-width="2"/><path d="M76 24c10 0 22 1 28 5c-6 3-18 3-28 1z" fill="#b81f2b" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="1" r="3" fill="#ffd23f" stroke="#2b1840" stroke-width="1.6"/></g>`,
  ac_globo:`<path d="M101 58q-6 16 2 34" fill="none" stroke="#fff" stroke-width="1.8"/><ellipse cx="101" cy="42" rx="11" ry="14" fill="#3fe0cc" stroke="#2b1840" stroke-width="2.4"/><path d="M98 56l3 4l3-4z" fill="#3fe0cc" stroke="#2b1840" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="97" cy="37" rx="3" ry="5" fill="#fff" opacity=".55"/>`,
  ac_mago:`<g transform="translate(0 6)"><path d="M38 26L66 -6L82 26Z" fill="#3b2a8f" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="60" cy="26" rx="30" ry="6" fill="#2a1f6b" stroke="#2b1840" stroke-width="2.4"/><path d="M60 8l1.6 3.4l3.6.4l-2.7 2.5l.8 3.6l-3.3-1.9l-3.3 1.9l.8-3.6l-2.7-2.5l3.6-.4z" fill="#ffd23f"/><circle cx="71" cy="17" r="1.8" fill="#ffd23f"/></g>`,
  ac_vikingo:`<g transform="translate(0 8)"><path d="M37 22c-10-4-14-14-12-24c4 8 10 12 18 13z" fill="#f4ecd8" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"/><path d="M83 22c10-4 14-14 12-24c-4 8-10 12-18 13z" fill="#f4ecd8" stroke="#2b1840" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 26c0-16 10-24 24-24s24 8 24 24z" fill="#9aa3b8" stroke="#2b1840" stroke-width="2.6" stroke-linejoin="round"/><path d="M36 23h48" stroke="#c28a2b" stroke-width="5"/><path d="M60 3v18" stroke="#6b7390" stroke-width="3"/></g>`};
const FOND={
  /* tienda del evento de Navidad (provisional): papel picado y la estrella (la «Noche de posada» es premio del pase) */
  fo_papel:['<linearGradient id="fg-posada" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1442"/><stop offset="1" stop-color="#4a1d5e"/></linearGradient>','url(#fg-posada)','<path d="M0 8Q60 20 120 8" fill="none" stroke="#fff5f8" stroke-width="1" opacity=".7"/><path d="M2 9.4h17v14l-2.8-2.4l-2.9 2.4l-2.8-2.4l-2.8 2.4l-2.9-2.4l-2.8 2.4z" fill="#ff2d8a" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cx="10.5" cy="15.4" r="2.2" fill="#1b1442"/><path d="M22 11.6h17v14l-2.8-2.4l-2.9 2.4l-2.8-2.4l-2.8 2.4l-2.9-2.4l-2.8 2.4z" fill="#ffd23f" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cx="30.5" cy="17.6" r="2.2" fill="#1b1442"/><path d="M42 12.9h17v14l-2.8-2.4l-2.9 2.4l-2.8-2.4l-2.8 2.4l-2.9-2.4l-2.8 2.4z" fill="#1fd1c1" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cx="50.5" cy="18.9" r="2.2" fill="#1b1442"/><path d="M62 12.8h17v14l-2.8-2.4l-2.9 2.4l-2.8-2.4l-2.8 2.4l-2.9-2.4l-2.8 2.4z" fill="#ff8a1a" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cx="70.5" cy="18.8" r="2.2" fill="#1b1442"/><path d="M82 11.4h17v14l-2.8-2.4l-2.9 2.4l-2.8-2.4l-2.8 2.4l-2.9-2.4l-2.8 2.4z" fill="#5fe06a" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cx="90.5" cy="17.4" r="2.2" fill="#1b1442"/><path d="M102 9.2h17v14l-2.8-2.4l-2.9 2.4l-2.8-2.4l-2.8 2.4l-2.9-2.4l-2.8 2.4z" fill="#a46bff" stroke="#2b1840" stroke-width="1.2" stroke-linejoin="round"/><circle cx="110.5" cy="15.2" r="2.2" fill="#1b1442"/><path d="M18 52l2.2 5.6l5.8 2.2l-5.8 2.2l-2.2 5.8l-2.2-5.8l-5.8-2.2l5.8-2.2z" fill="#ffe680"/><g fill="#ffd23f"><circle cx="104" cy="96" r="1.8"/><circle cx="12" cy="100" r="1.5"/><circle cx="110" cy="58" r="1.3"/></g>'],
  /* premio del pase de diciembre (dic 2026; dibujo provisional): noche de posada con farolitos de papel que se mecen, estrellas
     que parpadean y nevada suave */
  fo_posada:['<linearGradient id="fg-pnoche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1440"/><stop offset=".6" stop-color="#2a1458"/><stop offset="1" stop-color="#4a1440"/></linearGradient><radialGradient id="fg-pnluz"><stop offset="0" stop-color="#ffd27a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>','url(#fg-pnoche)','<circle cx="60" cy="18" r="52" fill="url(#fg-pnluz)"/><path d="M-2 9Q60 34 122 9" fill="none" stroke="#2b1840" stroke-width="1.6"/><g transform="translate(22 16)"><g><path d="M0 0v4" stroke="#2b1840" stroke-width="1.2"/><rect x="-4" y="3.6" width="8" height="2.6" rx="1" fill="#2b1840"/><ellipse cx="0" cy="13" rx="8" ry="8.4" fill="#ff2d8a" stroke="#2b1840" stroke-width="1.4"/><path d="M-4 6.4Q-6.4 13 -4 19.6M0 4.8v16.4M4 6.4Q6.4 13 4 19.6" fill="none" stroke="#b0105e" stroke-width="1"/><ellipse cx="0" cy="13" rx="4.2" ry="5.4" fill="#fff3b0" opacity=".5"><animate attributeName="opacity" values=".3;.85;.3" dur="2.4s" begin="0s" repeatCount="indefinite"/></ellipse><rect x="-4" y="20" width="8" height="2.6" rx="1" fill="#2b1840"/><path d="M0 22.6v4" stroke="#ffd23f" stroke-width="1.6" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="-7;7;-7" dur="3.2s" begin="0s" repeatCount="indefinite"/></g></g><g transform="translate(60 20.4)"><g><path d="M0 0v4" stroke="#2b1840" stroke-width="1.2"/><rect x="-4" y="3.6" width="8" height="2.6" rx="1" fill="#2b1840"/><ellipse cx="0" cy="13" rx="8" ry="8.4" fill="#ffd23f" stroke="#2b1840" stroke-width="1.4"/><path d="M-4 6.4Q-6.4 13 -4 19.6M0 4.8v16.4M4 6.4Q6.4 13 4 19.6" fill="none" stroke="#c98a00" stroke-width="1"/><ellipse cx="0" cy="13" rx="4.2" ry="5.4" fill="#fff3b0" opacity=".5"><animate attributeName="opacity" values=".3;.85;.3" dur="2.4s" begin="-1.1s" repeatCount="indefinite"/></ellipse><rect x="-4" y="20" width="8" height="2.6" rx="1" fill="#2b1840"/><path d="M0 22.6v4" stroke="#ffd23f" stroke-width="1.6" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="-7;7;-7" dur="3.2s" begin="-1.1s" repeatCount="indefinite"/></g></g><g transform="translate(98 16)"><g><path d="M0 0v4" stroke="#2b1840" stroke-width="1.2"/><rect x="-4" y="3.6" width="8" height="2.6" rx="1" fill="#2b1840"/><ellipse cx="0" cy="13" rx="8" ry="8.4" fill="#1fd1c1" stroke="#2b1840" stroke-width="1.4"/><path d="M-4 6.4Q-6.4 13 -4 19.6M0 4.8v16.4M4 6.4Q6.4 13 4 19.6" fill="none" stroke="#0b7f95" stroke-width="1"/><ellipse cx="0" cy="13" rx="4.2" ry="5.4" fill="#fff3b0" opacity=".5"><animate attributeName="opacity" values=".3;.85;.3" dur="2.4s" begin="-2.2s" repeatCount="indefinite"/></ellipse><rect x="-4" y="20" width="8" height="2.6" rx="1" fill="#2b1840"/><path d="M0 22.6v4" stroke="#ffd23f" stroke-width="1.6" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="-7;7;-7" dur="3.2s" begin="-2.2s" repeatCount="indefinite"/></g></g><path d="M12 53Q12.90 57.10 17 58Q12.90 58.90 12 63Q11.10 58.90 7 58Q11.10 57.10 12 53Z" fill="#fff6c8"><animate attributeName="opacity" values=".25;1;.25" dur="2s" begin="0s" repeatCount="indefinite"/></path><path d="M108 42Q108.72 45.28 112 46Q108.72 46.72 108 50Q107.28 46.72 104 46Q107.28 45.28 108 42Z" fill="#fff6c8"><animate attributeName="opacity" values=".25;1;.25" dur="2s" begin="-0.7s" repeatCount="indefinite"/></path><path d="M100 80.6Q100.61 83.39 103.4 84Q100.61 84.61 100 87.4Q99.39 84.61 96.6 84Q99.39 83.39 100 80.6Z" fill="#fff6c8"><animate attributeName="opacity" values=".25;1;.25" dur="2s" begin="-1.3s" repeatCount="indefinite"/></path><path d="M18 89Q18.54 91.46 21 92Q18.54 92.54 18 95Q17.46 92.54 15 92Q17.46 91.46 18 89Z" fill="#fff6c8"><animate attributeName="opacity" values=".25;1;.25" dur="2s" begin="-0.4s" repeatCount="indefinite"/></path><g fill="#fff" opacity=".85"><circle cx="10" cy="34" r="1.4"/><circle cx="30" cy="48" r="1.1"/><circle cx="104" cy="30" r="1.3"/><circle cx="112" cy="62" r="1.1"/><circle cx="8" cy="78" r="1.2"/><circle cx="116" cy="92" r="1.4"/><circle cx="20" cy="104" r="1.1"/><circle cx="96" cy="108" r="1.2"/><animateTransform attributeName="transform" type="translate" values="0 -8;3 8" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;.85;0" dur="5s" repeatCount="indefinite"/></g>'],
  fo_selva:['<linearGradient id="fg-selva" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7be07f"/><stop offset="1" stop-color="#0f6b3a"/></linearGradient>','url(#fg-selva)','<g fill="#0b4d2a" opacity=".5"><path d="M4 70c10-14 22-16 30-14c-10 4-18 12-22 24z"/><path d="M116 70c-10-14-22-16-30-14c10 4 18 12 22 24z"/><path d="M30 104c4-12 14-16 22-14c-8 2-14 8-16 18z"/></g>'],
  fo_dulce:['<linearGradient id="fg-dulce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0f4"/><stop offset="1" stop-color="#ff7ccf"/></linearGradient>','url(#fg-dulce)','<g fill="#fff" opacity=".7"><circle cx="20" cy="30" r="3"/><circle cx="98" cy="24" r="2.5"/><circle cx="102" cy="92" r="3"/><circle cx="16" cy="88" r="2.5"/></g>'],
  fo_noche:['<radialGradient id="fg-noche" cx=".7" cy=".2"><stop offset="0" stop-color="#2c3f8f"/><stop offset="1" stop-color="#070b26"/></radialGradient>','url(#fg-noche)','<circle cx="96" cy="26" r="8" fill="#fff6c8" opacity=".9"/><g fill="#fff"><circle cx="20" cy="36" r="1.4"/><circle cx="30" cy="98" r="1.2"/><circle cx="104" cy="80" r="1.5"/><circle cx="72" cy="12" r="1"/><circle cx="14" cy="66" r="1"/></g>'],
  fo_aurora:['<linearGradient id="fg-aurora" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1a3d"/><stop offset=".38" stop-color="#1fbf8f"/><stop offset=".62" stop-color="#6a3cff"/><stop offset="1" stop-color="#0b0624"/></linearGradient>','url(#fg-aurora)','<path d="M0 50q30-20 60-4t60-8" fill="none" stroke="#7dffcf" stroke-width="5" opacity=".35"/>'],
  fo_atardecer:['<linearGradient id="fg-atardecer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb03a"/><stop offset="1" stop-color="#ff3d7f"/></linearGradient>','url(#fg-atardecer)',''],
  fo_mar:['<linearGradient id="fg-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fd0ff"/><stop offset="1" stop-color="#1050b8"/></linearGradient>','url(#fg-mar)','<path d="M2 92q14-8 28 0t28 0t28 0t32 0V120H2z" fill="#0b3d8f" opacity=".45"/>'],
  fo_oro:['<radialGradient id="fg-oro"><stop offset="0" stop-color="#fff3a8"/><stop offset=".6" stop-color="#e0a816"/><stop offset="1" stop-color="#8a5a00"/></radialGradient>','url(#fg-oro)',''],
  fo_lava:['<radialGradient id="fg-lava" cy=".9"><stop offset="0" stop-color="#ffcf3a"/><stop offset=".5" stop-color="#ff4d00"/><stop offset="1" stop-color="#5a0a00"/></radialGradient>','url(#fg-lava)',''],
  fo_galaxia:['<radialGradient id="fg-galaxia" cx=".35" cy=".3"><stop offset="0" stop-color="#7a4dff"/><stop offset=".55" stop-color="#2a1060"/><stop offset="1" stop-color="#07041a"/></radialGradient>','url(#fg-galaxia)','<g fill="#fff"><circle cx="18" cy="40" r="1.6"/><circle cx="100" cy="30" r="1.3"/><circle cx="96" cy="84" r="1.8"/><circle cx="26" cy="92" r="1.2"/><circle cx="84" cy="14" r="1.1"/><circle cx="12" cy="66" r="1"/></g>'],
  /* «Ciudad detenida» (set «Atemporal», «Mundo detenido»): la ciudad al atardecer; cada 6 s pasa la esfera, todo se queda gris y
     la parvada se queda QUIETA en el aire (a media aleteada) menos de un segundo; luego sigue (FOATM la arma abajo) */
  fo_creador:['<linearGradient id="fg-atmciu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".5" stop-color="#9a4a46"/><stop offset=".78" stop-color="#f0a040"/><stop offset="1" stop-color="#1c1226"/></linearGradient>','url(#fg-atmciu)',''],
  /* del logro «Por una nariz»: cielo de fiesta con la franja de cuadros de la meta, filos dorados y confeti */
  fo_meta:['<linearGradient id="fg-meta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1660"/><stop offset=".6" stop-color="#b8226e"/><stop offset="1" stop-color="#ff2d8a"/></linearGradient><pattern id="fg-metap" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#fff5f8"/><rect width="5" height="5" fill="#1a0b24"/><rect x="5" y="5" width="5" height="5" fill="#1a0b24"/></pattern>','url(#fg-meta)','<rect x="0" y="78" width="120" height="20" fill="url(#fg-metap)"/><path d="M0 78h120M0 98h120" stroke="#ffb627" stroke-width="2.5"/><g fill="#ffb627"><circle cx="22" cy="30" r="2.4"/><circle cx="98" cy="22" r="2.2"/><circle cx="92" cy="50" r="1.6"/><circle cx="16" cy="58" r="1.6"/></g><g fill="#1fd1c1"><rect x="30" y="14" width="4" height="8" rx="1.4" transform="rotate(25 32 18)"/><rect x="84" y="36" width="4" height="8" rx="1.4" transform="rotate(-30 86 40)"/></g><g fill="#fff"><circle cx="60" cy="12" r="1.6"/><circle cx="104" cy="66" r="1.4"/></g>'],
  fo_arcoiris:['<linearGradient id="fg-arcoiris" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5c9a"/><stop offset=".25" stop-color="#ffd23f"/><stop offset=".5" stop-color="#3fe0cc"/><stop offset=".75" stop-color="#5b8cff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>','url(#fg-arcoiris)','']};
function avParse(id){const p=String(id||'').split('~');return{b:AVM[p[0]]?p[0]:null,s:SKPAL[p[1]]?p[1]:'',c:ACC[p[2]]?p[2]:'',f:FOND[p[3]]?p[3]:''}}
const avValid=id=>!!avParse(id).b;
const avJoin=(b,s,c,f)=>[b,s||'',c||'',f||''].join('~').replace(/~+$/,'');
const AVC=new Map();let AVN=0;
/* set «Papupistan»: ciudad de noche bajo la lluvia, con letreros verdes propios (dibujo provisional) */
FOND.fo_papu=['<linearGradient id="fg-papu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03140c"/><stop offset=".62" stop-color="#0a3a24"/><stop offset="1" stop-color="#021009"/></linearGradient>','url(#fg-papu)',(function(){
  const r=i=>{const x=Math.sin(i*91.7+13.1)*4375.85;return x-Math.floor(x)};let s='<circle cx="94" cy="22" r="11" fill="#3dff8a" opacity=".16"/>',x=-2;
  for(let i=0;i<9;i++){const w=10+Math.round(r(i)*9),h=34+Math.round(r(i+20)*48);s+=`<rect x="${x}" y="${120-h}" width="${w}" height="${h}" fill="${i%2?'#06281a':'#041d13'}"/>`;
    for(let k=0;k<4;k++){const wx=x+2+Math.round(r(i*7+k)*(w-5)),wy=120-h+4+Math.round(r(i*5+k+3)*(h-10));s+=`<rect x="${wx}" y="${wy}" width="2" height="3" fill="${['#3dff8a','#a8ff3e','#21ffcf'][k%3]}" opacity="${(.35+r(i+k)*.6).toFixed(2)}"/>`}x+=w+1}
  s+='<text x="10" y="52" font-family="Lilita One,Rubik,sans-serif" font-size="14" fill="#3dff8a" style="filter:drop-shadow(0 0 3px #3dff8a)">100<animate attributeName="opacity" values="1;1;.25;1;.4;1" keyTimes="0;.8;.83;.86;.9;1" dur="3s" repeatCount="indefinite"/></text>';
  s+='<text x="66" y="70" font-family="Rubik,sans-serif" font-weight="800" font-size="8" fill="#a8ff3e" style="filter:drop-shadow(0 0 2px #a8ff3e)">TACOS 24H</text>';
  let rain='<g stroke="#b9ffd6" stroke-width=".7" opacity=".4">';for(let i=0;i<26;i++){const rx=Math.round(r(i+40)*130),ry=Math.round(r(i+70)*120);rain+=`<line x1="${rx}" y1="${ry}" x2="${rx-2}" y2="${ry+7}"><animateTransform attributeName="transform" type="translate" from="0 -120" to="-12 120" dur="${(.7+r(i)*.5).toFixed(2)}s" begin="-${r(i+9).toFixed(2)}s" repeatCount="indefinite"/></line>`}
  return s+rain+'</g><rect y="108" width="120" height="12" fill="#010a06" opacity=".7"/>'})()];
/* set «Caprini»: cielo rojo de tormenta eléctrica sobre una torre de alta tensión; los rayos caen al azar (dibujo provisional) */
FOND.fo_capri=['<linearGradient id="fg-capri" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a030b"/><stop offset=".55" stop-color="#5a0816"/><stop offset="1" stop-color="#120104"/></linearGradient>','url(#fg-capri)',(function(){
  const r=i=>{const x=Math.sin(i*57.3+7.7)*9173.1;return x-Math.floor(x)};
  /* nubes de tormenta arriba */
  let s='<g fill="#1c0207" opacity=".8"><ellipse cx="14" cy="10" rx="34" ry="14"/><ellipse cx="60" cy="4" rx="34" ry="12"/><ellipse cx="108" cy="12" rx="32" ry="14"/></g>';
  /* todo el cielo se prende de rojo cuando cae un rayo (se nota alrededor del animalito) */
  s+='<rect width="120" height="120" fill="#ff2a3a" opacity="0"><animate attributeName="opacity" values="0;0;.45;.08;.35;0;0" keyTimes="0;.42;.44;.46;.48;.56;1" dur="3.7s" repeatCount="indefinite"/></rect>';
  s+='<rect width="120" height="120" fill="#ffd0d5" opacity="0"><animate attributeName="opacity" values="0;0;.3;0;0" keyTimes="0;.12;.135;.17;1" dur="2.9s" repeatCount="indefinite"/></rect>';
  /* rayos en las orillas (lo que no tapa el animalito): un tramo grueso rojo y el centro casi blanco; parpadean dos veces */
  const B=[['M8 2L14 16L6 21L15 36L8 40L13 58',.42,'3.7s'],['M112 0L104 15L113 20L103 34L110 38L102 54',.12,'2.9s'],['M36 0L32 9L38 12L33 20',.7,'4.3s'],['M86 0L90 8L84 12L89 19',.25,'3.3s']];
  B.forEach(([d,k,dur])=>{const v=`<animate attributeName="opacity" values="0;0;1;.15;.9;0;0" keyTimes="0;${k};${(k+.015).toFixed(3)};${(k+.03).toFixed(3)};${(k+.045).toFixed(3)};${(k+.09).toFixed(3)};1" dur="${dur}" repeatCount="indefinite"/>`;
    s+=`<g opacity="0" fill="none" stroke-linejoin="round" stroke-linecap="round">${v}<path d="${d}" stroke="#ff2a3a" stroke-width="4.5" opacity=".5"/><path d="${d}" stroke="#ff6a78" stroke-width="2.2"/><path d="${d}" stroke="#fff0f2" stroke-width=".9"/></g>`});
  /* dos torres de alta tensión a los lados con su foco que parpadea y los cables */
  const tw=(x,h,k)=>`<g transform="translate(${x} ${120-h}) scale(${k})" stroke="#0e0103" stroke-width="2.2" fill="none" stroke-linejoin="round"><path d="M-10 ${h/k}L0 0L10 ${h/k}M-8 ${h/k*.8}L8 ${h/k*.8}M-6 ${h/k*.55}L6 ${h/k*.55}M-4 ${h/k*.3}L4 ${h/k*.3}M-8 ${h/k*.8}L6 ${h/k*.55}M8 ${h/k*.8}L-6 ${h/k*.55}M-6 ${h/k*.55}L4 ${h/k*.3}M6 ${h/k*.55}L-4 ${h/k*.3}M-13 ${h/k*.18}L13 ${h/k*.18}"/></g>`+
    `<circle cx="${x}" cy="${120-h-1}" r="1.8" fill="#ff2a3a"><animate attributeName="opacity" values="1;.15;1" dur="1.4s" repeatCount="indefinite"/></circle><circle cx="${x}" cy="${120-h-1}" r="5" fill="#ff2a3a" opacity=".3"><animate attributeName="opacity" values=".4;0;.4" dur="1.4s" repeatCount="indefinite"/></circle>`;
  s+=tw(9,62,1)+tw(111,54,.9);
  s+='<g stroke="#ff4a5a" stroke-width=".6" fill="none" opacity=".75"><path d="M0 69Q9 70 22 73Q60 84 98 76Q104 74 120 72"/></g>';
  /* chispitas que corren por el cable */
  s+='<g opacity="0"><animate attributeName="opacity" values="1;1" dur="1s" repeatCount="indefinite"/>';for(let i=0;i<3;i++)s+=`<circle r="1.3" fill="#ffd0d5"><animateMotion path="M0 69Q9 70 22 73Q60 84 98 76Q104 74 120 72" dur="${(1.8+r(i)*.8).toFixed(2)}s" begin="-${r(i+5).toFixed(2)}s" repeatCount="indefinite"/></circle>`;s+='</g>';
  /* lluvia fina */
  let rain='<g stroke="#ffc2c8" stroke-width=".6" opacity=".35">';for(let i=0;i<22;i++){const rx=Math.round(r(i+40)*130),ry=Math.round(r(i+70)*120);rain+=`<line x1="${rx}" y1="${ry}" x2="${rx-2}" y2="${ry+6}"><animateTransform attributeName="transform" type="translate" from="0 -120" to="-12 120" dur="${(.75+r(i)*.5).toFixed(2)}s" begin="-${r(i+9).toFixed(2)}s" repeatCount="indefinite"/></line>`}
  return s+rain+'</g><rect y="112" width="120" height="8" fill="#050001" opacity=".8"/>'})()];
/* «Distrito Holograma» (set «Holograma», dic 2026): la ciudad de noche donde todo es luz proyectada. Edificios oscuros con ventanitas
   que se prenden, dos anuncios de holograma flotando a los lados (uno con un globo de luz que gira, otro con letreros de neón amarillo)
   que parpadean y les corren sus rayitas, un dron que cruza arriba barriendo con su cono de luz, una rejilla de luz en el piso que
   avanza y lucecitas que suben. Lo del centro queda libre para el animalito. Solo SMIL (sirve en Chrome 79). */
FOND.fo_holo=['<linearGradient id="fg-holo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#01040f"/><stop offset=".55" stop-color="#06183a"/><stop offset=".8" stop-color="#0b2d63"/><stop offset="1" stop-color="#020611"/></linearGradient>'+
  '<pattern id="fg-hlsc" width="6" height="2.6" patternUnits="userSpaceOnUse"><rect width="6" height=".9" fill="#cfeaff" opacity=".45"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 2.6" dur=".6s" repeatCount="indefinite"/></pattern>'+
  '<radialGradient id="fg-hlcn" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#e6f6ff" stop-opacity=".55"/><stop offset=".5" stop-color="#9fd4ff" stop-opacity=".18"/><stop offset="1" stop-color="#2f8cff" stop-opacity="0"/></radialGradient>','url(#fg-holo)',(function(){
  const r=i=>{const x=Math.sin(i*57.3+3.1)*9173.1;return x-Math.floor(x)},f=v=>(+v).toFixed(1);
  /* resplandor azul del horizonte */
  let s='<ellipse cx="60" cy="92" rx="80" ry="22" fill="#2f8cff" opacity=".16"/>';
  /* edificios del fondo (más claros) y de enfrente (más oscuros), con ventanitas que se prenden y apagan */
  const B1=[[0,58,14],[12,66,12],[26,52,10],[86,50,11],[96,62,13],[108,56,12]],B2=[[-2,72,16],[16,80,10],[94,78,12],[104,70,18]];
  s+='<g fill="#081a3a">'+B1.map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="${96-y}"/>`).join('')+'</g>';
  s+='<g fill="#030b1d">'+B2.map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="${100-y}"/>`).join('')+'</g>';
  let wn='';B1.concat(B2).forEach(([x,y,w],b)=>{for(let j=0;j<4;j++){const wx=x+2+Math.floor(r(b*7+j)*(w-4)),wy=y+4+Math.floor(r(b*11+j*3)*(26));if(wy>94)continue;
    const c=r(b+j*5)<.3?'#ffe14d':'#9fd4ff',d=(2.4+r(b*3+j)*3).toFixed(1),k=r(b*9+j).toFixed(2);
    wn+=`<rect x="${wx}" y="${wy}" width="1.6" height="1.2" fill="${c}" opacity=".85"><animate attributeName="opacity" values=".85;.85;.1;.85" keyTimes="0;.6;.7;1" dur="${d}s" begin="-${k}s" repeatCount="indefinite"/></rect>`}});
  s+=wn;
  /* la orilla de neón amarillo de un edificio */
  s+='<path d="M104 100V70h18" fill="none" stroke="#ffe14d" stroke-width="2.4" opacity=".25"/><path d="M104 100V70h18" fill="none" stroke="#fff6c0" stroke-width=".8"><animate attributeName="opacity" values="1;1;.2;1;.6;1" keyTimes="0;.7;.72;.75;.78;1" dur="4.1s" repeatCount="indefinite"/></path>';
  /* anuncio de la izquierda: panel de luz con un globo que gira (la elipse se aplana y se abre) */
  const fl=(d,k)=>`<animate attributeName="opacity" values="1;1;.25;1;.7;1;1" keyTimes="0;${k};${(k+.02).toFixed(2)};${(k+.04).toFixed(2)};${(k+.07).toFixed(2)};${(k+.09).toFixed(2)};1" dur="${d}s" repeatCount="indefinite"/>`;
  s+=`<g>${fl(3.6,.48)}<path d="M15 64L15 72" stroke="#9fd4ff" stroke-width=".6" opacity=".6"/><rect x="3" y="24" width="24" height="40" rx="1.6" fill="#2f8cff" opacity=".2"/><rect x="3" y="24" width="24" height="40" rx="1.6" fill="url(#fg-hlsc)" opacity=".5"/><rect x="3" y="24" width="24" height="40" rx="1.6" fill="none" stroke="#9fd4ff" stroke-width=".9"/>`+
    `<g fill="none" stroke="#e6f6ff" stroke-width=".8"><circle cx="15" cy="40" r="8"/><ellipse cx="15" cy="40" rx="8" ry="2.6"/><ellipse cx="15" cy="40" rx="8" ry="8"><animate attributeName="rx" values="8;.6;8" dur="2.2s" repeatCount="indefinite"/></ellipse><ellipse cx="15" cy="40" rx="4" ry="8"><animate attributeName="rx" values="4;8;4;.6;4" dur="2.2s" repeatCount="indefinite"/></ellipse></g>`+
    `<g fill="#ffe14d"><rect x="7" y="53" width="16" height="2" rx="1"/><rect x="9" y="57" width="12" height="1.6" rx=".8" opacity=".7"/></g><rect x="3" y="24" width="24" height="3" fill="#e6f6ff" opacity=".5"><animate attributeName="y" values="24;61;24" dur="2.8s" repeatCount="indefinite"/></rect></g>`;
  /* anuncio de la derecha: letreros de neón amarillo que se prenden uno por uno */
  s+=`<g>${fl(4.4,.2)}<path d="M106 54L106 62" stroke="#9fd4ff" stroke-width=".6" opacity=".6"/><rect x="91" y="30" width="28" height="24" rx="1.6" fill="#2f8cff" opacity=".18"/><rect x="91" y="30" width="28" height="24" rx="1.6" fill="url(#fg-hlsc)" opacity=".45"/><rect x="91" y="30" width="28" height="24" rx="1.6" fill="none" stroke="#9fd4ff" stroke-width=".9"/>`+
    [[95,35,20],[95,41,14],[95,47,18]].map(([x,y,w],i)=>`<rect x="${x}" y="${y}" width="${w}" height="3" rx="1.5" fill="#ffe14d" opacity=".2"><animate attributeName="opacity" values=".2;.2;1;1;.2" keyTimes="0;${(i*.22).toFixed(2)};${(i*.22+.04).toFixed(2)};.86;1" dur="3s" repeatCount="indefinite"/></rect>`).join('')+'</g>';
  /* el dron que cruza arriba con su cono de luz que barre */
  s+='<g><animateTransform attributeName="transform" type="translate" values="-20 0;140 0" dur="9s" repeatCount="indefinite"/>'+
    '<path d="M0 12L-12 44L12 44Z" fill="url(#fg-hlcn)" opacity=".8"><animateTransform attributeName="transform" type="rotate" values="-18 0 12;18 0 12;-18 0 12" dur="3s" repeatCount="indefinite"/></path>'+
    '<g fill="#0b1830" stroke="#9fd4ff" stroke-width=".7"><rect x="-4" y="8" width="8" height="4.4" rx="2.2"/><path d="M-8 8.4h4M4 8.4h4" stroke-linecap="round"/></g><ellipse cx="-8" cy="7.6" rx="3" ry=".7" fill="#9fd4ff" opacity=".7"/><ellipse cx="8" cy="7.6" rx="3" ry=".7" fill="#9fd4ff" opacity=".7"/>'+
    '<circle cy="12.6" r="1.2" fill="#e6f6ff"/><circle cx="2" cy="9.6" r=".6" fill="#ffe14d"><animate attributeName="opacity" values="1;.1;1" dur=".9s" repeatCount="indefinite"/></circle></g>';
  /* la rejilla de luz del piso: líneas que salen del horizonte y rayas que avanzan hacia acá */
  let g='<g stroke="#2f8cff" stroke-width=".6" opacity=".55">';[-80,-40,-15,0,15,40,80].forEach(dx=>{g+=`<line x1="${60+dx*.18}" y1="100" x2="${60+dx}" y2="120"/>`});
  [0,1,2,3].forEach(i=>{g+=`<line x1="0" x2="120" y1="100" y2="100"><animate attributeName="y1" values="100;121" keySplines=".6 0 1 1" keyTimes="0;1" calcMode="spline" dur="2.4s" begin="-${(i*.6).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="y2" values="100;121" keySplines=".6 0 1 1" keyTimes="0;1" calcMode="spline" dur="2.4s" begin="-${(i*.6).toFixed(1)}s" repeatCount="indefinite"/></line>`});
  s+=g+'</g><rect y="99.4" width="120" height="1.2" fill="#9fd4ff" opacity=".6"/>';
  /* lucecitas que suben */
  for(let i=0;i<10;i++){const x=f(r(i+30)*120),d=(3+r(i+50)*3).toFixed(1),c=i%3?'#9fd4ff':'#ffe14d';
    s+=`<circle cx="${x}" cy="0" r="${f(.5+r(i)*.6)}" fill="${c}"><animate attributeName="cy" values="104;20" dur="${d}s" begin="-${f(r(i+70)*d)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${d}s" begin="-${f(r(i+70)*d)}s" repeatCount="indefinite"/></circle>`}
  return s})()];
/* el mismo fondo con su «efecto especial» prendido (opción del vestidor, PF.eq.fg): el animalito se glitchea con los rayos.
   Viaja dentro del id del animalito (…~fo_caprig) para que la tele lo vea igual. */
FOND.fo_caprig=FOND.fo_capri.concat(['g']);
/* DEMO (dic 2026): el animalito «se teletransporta» al mismo ritmo que caen los rayos del fondo (3.7 s y 2.9 s): le cae un rayo,
   se apaga en estática roja, salta de lugar con doble imagen roja y blanca, lo cortan en franjas que se corren y regresa.
   Todo en el espacio de 200×200 del animalito; ids fg- + letras (avComp les pone número). */
function avGlitch(art){const D='dur="3.7s" repeatCount="indefinite"',D2='dur="2.9s" repeatCount="indefinite"';
  /* v2 (dic 2026): en el rayo grande el animalito SE TELETRANSPORTA. 1) se carga (destellos rojos a su alrededor); 2) le cae el
     rayo y se deshace en 6 franjas que salen volando de lado; 3) unos instantes no está: solo estática y su silueta roja
     brincando de un lado a otro; 4) cae un segundo rayo y las franjas regresan del otro lado y lo arman otra vez, con doble
     imagen roja y blanca. En el rayo chico solo da un saltito con doble imagen. Va al compás de los relámpagos del fondo. */
  const T=(v,k,d,c)=>`<animateTransform attributeName="transform" type="translate"${c?'':' calcMode="discrete"'} values="${v}" keyTimes="${k}" ${d||D}/>`,
    O=(v,k,d,c)=>`<animate attributeName="opacity"${c?'':' calcMode="discrete"'} values="${v}" keyTimes="${k}" ${d||D}/>`;
  const L='abcdef',DX=[-62,48,-30,70,-54,36];
  let defs='<defs><filter id="fg-caprir" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .16  0 0 0 0 .23  0 0 0 1 0"/></filter>'+
    '<filter id="fg-capriw" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 .93  0 0 0 .85 0"/></filter>'+
    '<pattern id="fg-capris" width="200" height="6" patternUnits="userSpaceOnUse"><rect width="200" height="2.4" fill="#ff2a3a" opacity=".55"/></pattern>';
  for(let i=0;i<6;i++)defs+=`<clipPath id="fg-caprisl${L[i]}"><rect x="-120" y="${i*34-1}" width="440" height="36"/></clipPath>`;
  defs+='</defs>';
  /* 1) la carga: su silueta roja un poco más grande parpadea detrás */
  let s=defs+`<g opacity="0" filter="url(#fg-caprir)" style="mix-blend-mode:screen">${O('0;0;.5;0;.7;0;.85;0','0;.395;.4;.405;.41;.414;.417;.42')}<g transform="translate(100 100) scale(1.13) translate(-100 -100)">${art}</g></g>`;
  /* el animalito: se va cuando le cae el rayo y vuelve cuando las franjas lo arman; en el rayo chico da un saltito */
  s+=`<g>${O('1;0;1','0;.42;.515')}${T('0 0;0 0;3 0;-2 0;0 0','0;.515;.52;.53;.54')}<g>${T('0 0;0 0;7 0;-4 0;0 0','0;.12;.13;.145;.16',D2)}${art}</g></g>`;
  /* 2) y 4) las 6 franjas: salen volando de lado y regresan del lado contrario */
  for(let i=0;i<6;i++){const d=DX[i];
    s+=`<g clip-path="url(#fg-caprisl${L[i]})" opacity="0">${O('0;0;1;0;0;1;0;0','0;.4199;.42;.455;.485;.514;.515;1',0,1)}`+
      `<g${i%2?' filter="url(#fg-caprir)"':''}>${T(`0 0;0 0;${d} 0;${d} 0;${-d*.8} 0;0 0;0 0`,'0;.42;.455;.485;.4851;.515;1',0,1)}${art}</g></g>`}
  /* 3) mientras no está: su silueta roja (y una blanca) brincando de un lado a otro entre la estática */
  s+=`<g opacity="0" filter="url(#fg-caprir)" style="mix-blend-mode:screen">${O('0;0;.6;0;.5;0;.55;0','0;.455;.46;.465;.47;.475;.48;.485')}${T('0 0;0 0;-34 4;-34 4;30 -3;30 -3;-10 0;0 0','0;.455;.46;.465;.47;.475;.48;.485')}${art}</g>`;
  s+=`<g opacity="0" filter="url(#fg-capriw)" style="mix-blend-mode:screen">${O('0;0;.4;0;.35;0','0;.462;.466;.472;.478;.482')}${T('0 0;0 0;26 -2;-22 2;0 0','0;.462;.466;.478;.482')}${art}</g>`;
  /* al armarse: doble imagen roja a la derecha y blanca a la izquierda que se le juntan */
  s+=`<g opacity="0" filter="url(#fg-caprir)" style="mix-blend-mode:screen">${O('0;0;.85;0;0','0;.514;.515;.545;1',0,1)}${T('0 0;0 0;12 0;0 0;0 0','0;.514;.515;.545;1',0,1)}${art}</g>`;
  s+=`<g opacity="0" filter="url(#fg-capriw)" style="mix-blend-mode:screen">${O('0;0;.5;0;0','0;.514;.515;.54;1',0,1)}${T('0 0;0 0;-10 0;0 0;0 0','0;.514;.515;.54;1',0,1)}${art}</g>`;
  /* en el rayo chico: su doble roja */
  s+=`<g opacity="0" filter="url(#fg-caprir)" style="mix-blend-mode:screen">${O('0;0;.75;0','0;.12;.13;.16',D2)}<g transform="translate(-7 0)">${art}</g></g>`;
  /* estática roja encima mientras se teletransporta */
  s+=`<rect x="0" y="0" width="200" height="200" fill="url(#fg-capris)" opacity="0">${O('0;0;.7;.4;.6;.35;.55;0','0;.42;.43;.45;.47;.49;.505;.52')}${T('0 0;0 0;0 3;0 -2;0 1;0 0','0;.42;.43;.45;.47;.52')}</rect>`;
  /* los dos rayos: el que se lo lleva (de la derecha) y el que lo regresa (de la izquierda) */
  const bolt=(d,o,k)=>`<g opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round">${O(o,k)}<path d="${d}" stroke="#ff2a3a" stroke-width="16" opacity=".45"/><path d="${d}" stroke="#ff6a78" stroke-width="7"/><path d="${d}" stroke="#fff0f2" stroke-width="2.6"/></g>`;
  s+=bolt('M150 0L132 30L146 36L120 70L134 76L104 110','0;0;1;.2;.9;0','0;.415;.42;.43;.44;.47');
  s+=bolt('M44 0L62 32L48 38L78 72L62 78L98 114','0;0;1;.3;.9;0','0;.495;.5;.507;.512;.53');
  return s}
FOND.fo_creador[2]=(function(){const f2=n=>(+n).toFixed(2),G='#ffd36a',T=6,F0=.44,F1=.62,KT='0;.4;.44;.62;.66;1',
    AN=(at,vals,kt,dur,ex)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"${ex||''}/>`;let bl='',bd='';
  [[0,86,14,34],[14,72,12,48],[26,80,10,40],[36,64,14,56],[50,76,10,44],[60,58,16,62],[76,70,12,50],[88,78,10,42],[98,66,14,54],[112,82,8,38]].forEach(([x,y,w,h])=>{bl+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1c1226"/>`;for(let k=0;k<3;k++)bl+=`<rect x="${x+2+(k%2)*5}" y="${y+5+k*8}" width="2.4" height="2.4" fill="${G}" opacity=".55"/>`});
  /* tiempo «efectivo» (se detiene entre F0 y F1) */
  const ef=u=>u<F0?u:u<F1?F0:u-(F1-F0),M=1-(F1-F0),UP='M-5 0 Q-2.6 -4 0 0 Q2.6 -4 5 0',DN='M-5 -.6 Q-2.6 2.6 0 0 Q2.6 2.6 5 -.6';
  const flap=ph=>{const v=[],t=[],st=u=>(Math.floor(ef(u)*T/.22+ph)%2)?DN:UP;
    for(let u=0;u<F0;u+=.03){t.push(u);v.push(st(u))}t.push(F0);v.push(st(F0));t.push(F1);v.push(st(F0));for(let u=F1+.03;u<1;u+=.03){t.push(u);v.push(st(u))}t.push(1);v.push(v[0]);
    return`<animate attributeName="d" values="${v.join(';')}" keyTimes="${t.map(f2).join(';')}" dur="${T}s" calcMode="discrete" repeatCount="indefinite"/>`};
  for(let i=0;i<7;i++){const xs=-14-i*12-(i%2)*6,xe=xs+180,y=12+(i%3)*6+(i>3?7:0),s=1.15+(i%3)*.2,X=u=>xs+(xe-xs)*ef(u)/M,Y=u=>y-6*Math.sin(ef(u)/M*Math.PI*1.4);
    bd+=`<g transform="translate(${f2(X(.3))} ${f2(Y(.3))})"><animateTransform attributeName="transform" type="translate" values="${[0,.2,.4,F0,F1,.8,1].map(u=>`${f2(X(u))} ${f2(Y(u))}`).join(';')}" keyTimes="0;.2;.4;${F0};${F1};.8;1" dur="${T}s" repeatCount="indefinite"/>`+
      `<path d="${UP}" transform="scale(${s})" fill="none" stroke="#2a1630" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${flap(i*.5)}</path></g>`}
  return `<circle cx="88" cy="58" r="13" fill="#ffe3a0" opacity=".9"/>${bl}<g>${bd}</g>`+
    `<circle cx="60" cy="60" r="0" fill="#808080" style="mix-blend-mode:saturation">${AN('r','0;0;92;92;0;0',KT,T)}${AN('opacity','0;1;1;1;0;0',KT,T,' calcMode="discrete"')}</circle>`+
    `<circle cx="60" cy="60" r="0" fill="none" stroke="#fff" stroke-width="22" style="mix-blend-mode:difference">${AN('r','0;0;100;100;0;0',KT,T)}${AN('opacity','0;1;0;1;0;0',KT,T,' calcMode="discrete"')}</circle>`})();
/* «Dimensión carmesí» (fo_creadorb, el fondo de «Tiempo borrado», la B del set del creador; aprobado en la 7.ª ronda, dic 2026):
   la nebulosa carmesí y dos capas de estrellas que corren y BRINCAN adelante cada 5 s (se borró un pedazo de tiempo), estrellas que
   salen del centro y, justo en el brinco, un corte de luz que cruza y un destello. Igual que la propuesta (prop_atm7.js, fondoB);
   las texturas son las de ATBT (logros.js). */
FOND.fo_creadorb=(function(){const TX=typeof ATBT!=='undefined'?ATBT:{neb:'',s1:'',s2:''},CR='#e3173f',CRL='#ff6b86',CRW='#ffd6de',T=5,J=.62,q=n=>(+n).toFixed(2),N=8;
  const AN=(at,vals,kt,dur)=>`<animate attributeName="${at}" values="${vals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>`;
  const mv=(dx,dy,jx,jy)=>{const v=[],kt=[];for(let k=0;k<N;k++){const bx=k*(dx+jx),by=k*(dy+jy);v.push(`${q(bx)} ${q(by)}`,`${q(bx+dx*J)} ${q(by+dy*J)}`,`${q(bx+dx*J+jx)} ${q(by+dy*J+jy)}`);kt.push(q(k/N),q((k+J)/N),q((k+J)/N))}
    v.push(`${q(N*(dx+jx))} ${q(N*(dy+jy))}`);kt.push(1);return`<animateTransform attributeName="patternTransform" type="translate" values="${v.join(';')}" keyTimes="${kt.join(';')}" dur="${N*T}s" repeatCount="indefinite"/>`};
  let st='';
  for(let i=0;i<18;i++){const a=i*2.39996,d0=4+(i*7)%18,d1=d0+74,x0=60+Math.cos(a)*d0,y0=60+Math.sin(a)*d0,x1=60+Math.cos(a)*d1,y1=60+Math.sin(a)*d1,r=.45+(i%3)*.35,c=i%4?CRW:'#fff',b=q(-((i*1.37)%T));
    const A=(at,v)=>`<animate attributeName="${at}" values="${v}" dur="${T}s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".55 0 1 1"/>`;
    st+=`<circle r="${r}" fill="${c}">${A('cx',`${q(x0)};${q(x1)}`)}${A('cy',`${q(y0)};${q(y1)}`)}<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.85;1" dur="${T}s" begin="${b}s" repeatCount="indefinite"/></circle>`}
  const x1=-6,y1=92,x2=126,y2=26,LL=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI,j0=J-.02;
  const lens=(ww,fill,o)=>`<path d="M0 0 Q${q(LL/2)} ${q(-ww)} ${q(LL)} 0 Q${q(LL/2)} ${q(ww)} 0 0Z" fill="${fill}" opacity="${o}"/>`;
  return [`<pattern id="fg-atbn" patternUnits="userSpaceOnUse" width="120" height="120"><image href="${TX.neb}" width="120" height="120" preserveAspectRatio="none"/>${mv(-10,0,-5,0)}</pattern>`+
      `<pattern id="fg-atbsa" patternUnits="userSpaceOnUse" width="80" height="80"><image href="${TX.s1}" width="80" height="80"/>${mv(-12,6,-8,4)}</pattern>`+
      `<pattern id="fg-atbsb" patternUnits="userSpaceOnUse" width="120" height="120"><image href="${TX.s2}" width="120" height="120"/>${mv(-9,9,-6,6)}</pattern>`+
      `<radialGradient id="fg-atbv" cx=".5" cy=".5" r=".62"><stop offset=".55" stop-color="#0a0006" stop-opacity="0"/><stop offset="1" stop-color="#0a0006" stop-opacity=".7"/></radialGradient>`,'url(#fg-atbn)',
    `<rect width="120" height="120" fill="url(#fg-atbsa)"/><rect width="120" height="120" fill="url(#fg-atbsb)"/>${st}<rect width="120" height="120" fill="url(#fg-atbv)"/>`+
    `<g transform="translate(${x1} ${y1}) rotate(${q(ang)})" opacity="0">${AN('opacity','0;0;1;1;0;0',`0;${q(j0)};${q(j0+.001)};${q(J+.03)};${q(J+.07)};1`,T)}<g><animateTransform attributeName="transform" type="scale" values="0 1;0 1;1 1;1 .1;1 .1" keyTimes="0;${q(j0)};${J};${q(J+.06)};1" dur="${T}s" repeatCount="indefinite"/>${lens(4.5,CR,.4)}${lens(2.6,CRL,.6)}${lens(1.1,'#fff',1)}</g></g>`+
    `<rect width="120" height="120" fill="${CRL}" opacity="0">${AN('opacity','0;0;.4;0;0',`0;${J};${J};${q(J+.05)};1`,T)}</rect>`]})();
function avComp(id,cls){const lt=typeof avLite==='function'&&avLite(),k=id+'|'+(cls||'')+(lt?'|l':'');let svg=AVC.get(k);if(!svg){const q=avParse(id),a=AVM[q.b]||AVS3[0],F=q.f?FOND[q.f]:null,P=q.s?SKPAL[q.s]:null;
  const bg=F?F[1]:P?P[1]:a.bg,base=typeof avArt==='function'?avArt(a):a.art,art=q.s?skinArt(base,q.s):base,op=q.s==='sk_fantasma'?' opacity=".82"':'';
  svg=avBox(a,cls,bg,F,F&&F[3]==='g'&&!lt?avGlitch(art):art,op,q.c?ACC[q.c]:'');
    if(AVC.size>300)AVC.clear();AVC.set(k,svg)}
  return svg.includes('fg-')?svg.replace(/fg-([a-z]+)/g,'fg-$1-'+(++AVN)):svg}

/* ===== celebración (v75: ya no sale al ganar el botón; solo la del creador al desbloquearlo) ===== */
function celebFx(kind,el){if(!el||!document.body)return;const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,lite=document.documentElement.classList.contains('lite');
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,lay=document.createElement('div');lay.className='celeb';lay.setAttribute('aria-hidden','true');document.body.appendChild(lay);
  const P=(html,x,y,kf,dur,cls)=>{const d=document.createElement('i');d.className='celeb-p '+(cls||'');d.innerHTML=html;d.style.left=x+'px';d.style.top=y+'px';lay.appendChild(d);if(rm){d.animate([{opacity:1},{opacity:0}],{duration:1200});return}d.animate(kf,{duration:dur,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'})};
  const N=lite?.4:1,cols=['#ff5c9a','#ffd23f','#3fe0cc','#8b5cf6','#ff8a1a','#5fe06a'];
  if(kind==='ce_creador'){lay.remove();return}   /* v80: el set «Atemporal» ya no tiene celebración (ni «¡EL CREADOR!») */
  if(kind==='ce_confeti')for(let i=0;i<40*N;i++){const a=Math.random()*Math.PI*2,v=80+Math.random()*180;P(`<b style="background:${cols[i%6]}"></b>`,cx,cy,[{transform:'translate(-50%,-50%)'},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v+120}px)) rotate(${Math.random()*720}deg)`,opacity:0}],1400+Math.random()*600)}
  else if(kind==='ce_globos')for(let i=0;i<9*N;i++){const x=cx+(Math.random()-.5)*r.width*1.2;P('🎈',x,r.bottom,[{transform:'translate(-50%,0)'},{transform:`translate(calc(-50% + ${(Math.random()-.5)*60}px),-${innerHeight*.7}px)`,opacity:.2}],2200+Math.random()*900,'big')}
  else if(kind==='ce_fuegos')[0,350,700].forEach((t,k)=>setTimeout(()=>{const x=cx+(k-1)*r.width*.35,y=cy-r.height*.25;for(let i=0;i<22*N;i++){const a=Math.PI*2*i/22,v=60+Math.random()*50;P(`<b class="dot" style="background:${cols[(i+k)%6]}"></b>`,x,y,[{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v}px)) scale(.3)`,opacity:0}],900)}},t))
  else if(kind==='ce_rayo'){P('⚡',cx,cy,[{transform:'translate(-50%,-50%) scale(.2) rotate(-20deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1.6) rotate(8deg)',opacity:1,offset:.25},{transform:'translate(-50%,-50%) scale(1.3)',opacity:0}],1300,'huge');lay.classList.add('flash')}
  else if(kind==='ce_corona'){P('👑',cx,r.top,[{transform:'translate(-50%,-160px) scale(.6) rotate(-30deg)',opacity:0},{transform:'translate(-50%,-10px) scale(1.4) rotate(6deg)',opacity:1,offset:.5},{transform:'translate(-50%,-10px) scale(1.2)',opacity:1,offset:.85},{transform:'translate(-50%,-30px) scale(1.2)',opacity:0}],1900,'huge');
    for(let i=0;i<16*N;i++){const a=Math.PI*2*i/16;P('<b class="ray"></b>',cx,cy,[{transform:`translate(-50%,-50%) rotate(${a}rad) scaleY(.2)`,opacity:.9},{transform:`translate(-50%,-50%) rotate(${a}rad) scaleY(1.6)`,opacity:0}],1300)}}
  else if(kind==='ce_arcoiris'){P('🌈',cx,cy,[{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:'translate(-50%,-60%) scale(2.2)',opacity:1,offset:.4},{transform:'translate(-50%,-80%) scale(2.4)',opacity:0}],1900,'huge');
    for(let i=0;i<30*N;i++){const a=Math.random()*Math.PI*2,v=60+Math.random()*160;P('✦',cx,cy,[{transform:'translate(-50%,-50%) scale(.4)',color:cols[i%6]},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v}px)) scale(1.2)`,opacity:0,color:cols[(i+2)%6]}],1300+Math.random()*500,'star')}}
  else if(kind==='ce_corazones')for(let i=0;i<18*N;i++){const a=Math.random()*Math.PI*2,v=70+Math.random()*150;P(['💖','💗','💕'][i%3],cx,cy,[{transform:'translate(-50%,-50%) scale(.3)'},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v-40}px)) scale(1.2)`,opacity:0}],1400+Math.random()*500,'big')}
  else if(kind==='ce_monedas')for(let i=0;i<22*N;i++){const x=cx+(Math.random()-.5)*r.width*1.4;setTimeout(()=>P('<i class=coin></i>',x,r.top-60,[{transform:'translate(-50%,0) rotateY(0deg)'},{transform:`translate(-50%,${r.height+160}px) rotateY(720deg)`,opacity:.1}],1300+Math.random()*500,'big'),Math.random()*600)}
  else if(kind==='ce_pinata'){P('🪅',cx,r.top,[{transform:'translate(-50%,-180px) rotate(-12deg)',opacity:0},{transform:'translate(-50%,-20px) rotate(10deg)',opacity:1,offset:.35},{transform:'translate(-50%,-20px) rotate(-10deg)',opacity:1,offset:.6},{transform:'translate(-50%,-20px) scale(1.5)',opacity:0}],1100,'huge');
    setTimeout(()=>{for(let i=0;i<26*N;i++){const a=Math.random()*Math.PI*2,v=60+Math.random()*170;P(['🍬','🍭','🍫','⭐'][i%4],cx,r.top+10,[{transform:'translate(-50%,-50%) scale(.4)'},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v+140}px)) rotate(${Math.random()*540}deg)`,opacity:0}],1500+Math.random()*500,'big')}},700)}
  else if(kind==='ce_kaiju'){[0,380,760].forEach((t,k)=>setTimeout(()=>{const x=cx+(k-1)*Math.min(160,r.width*.45);P('👣',x,cy+r.height*.1,[{transform:'translate(-50%,-50%) scale(2.6)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.25},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],900,'huge');
      if(!rm&&!lite)lay.animate([{transform:'translate(0,0)'},{transform:'translate(-6px,4px)'},{transform:'translate(5px,-4px)'},{transform:'translate(-3px,2px)'},{transform:'translate(0,0)'}],{duration:260})},t));
    for(let i=0;i<10*N;i++){const a=Math.random()*Math.PI*2,v=80+Math.random()*150;setTimeout(()=>P('<svg width="34" height="48" viewBox="0 0 20 28"><path d="M12 0L2 16h7l-3 12L18 10h-7z" fill="#c084fc" stroke="#f5e9ff" stroke-width="1.2" stroke-linejoin="round"/></svg>',cx,cy,[{transform:'translate(-50%,-50%) scale(.3)'},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v}px)) scale(1.3) rotate(${(Math.random()-.5)*60}deg)`,opacity:0}],900),600+Math.random()*700)}
    setTimeout(()=>{const t=document.createElement('b');t.className='kai-tx';t.textContent='¡GRRROAAAR!';lay.appendChild(t)},900);lay.classList.add('flash')}
  else if(kind==='ce_podio'){/* tres escalones que suben (2°, 1° y 3°) y lluvia de confeti (dibujo provisional) */
    [[-1,'🥈','#c9d3e6',.62],[0,'🥇','#ffd23f',1],[1,'🥉','#e0915a',.42]].forEach(([k,ic,c,h],j)=>setTimeout(()=>{const x=cx+k*Math.min(80,r.width*.3);
      P(`<b class="pod" style="height:${Math.round(34+46*h)}px;--pc:${c}"><i>${ic}</i></b>`,x,r.bottom,[{transform:'translate(-50%,0)',opacity:0},{transform:'translate(-50%,-100%)',opacity:1,offset:.25},{transform:'translate(-50%,-100%)',opacity:1,offset:.85},{transform:'translate(-50%,-100%)',opacity:0}],2600)},[200,0,400][j]));
    setTimeout(()=>{for(let i=0;i<30*N;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,v=90+Math.random()*170;P(`<b style="background:${cols[i%6]}"></b>`,cx,r.bottom-60,[{transform:'translate(-50%,-50%)'},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v+150}px)) rotate(${Math.random()*720}deg)`,opacity:0}],1500+Math.random()*500)}},650)}
  setTimeout(()=>lay.remove(),3400)}
const CEIC={ce_creador:'🕰️',ce_creadorb:'🕰️',ce_confeti:'🎊',ce_globos:'🎈',ce_fuegos:'🎆',ce_rayo:'⚡',ce_corona:'👑',ce_arcoiris:'🌈',ce_corazones:'💖',ce_monedas:'<i class=coin></i>',ce_pinata:'🪅',ce_kaiju:'🌋',ce_podio:'🏆',ce_pnav:'❄️',ce_holo:'📡'};
/* ===================== ENTRADAS (v75) =====================
   Lo que antes eran las celebraciones del botón (mismos id «ce_…»: nadie pierde nada) ahora son entradas: salen en la sala
   de espera de la tele cuando llegas (nunca durante el juego; la fila y cuándo hay entrada están en fuente/juego/j_ent.js).
   Por rareza (ENT.tier): 0 común a épica ~1 s dentro de su tarjeta · 1 legendaria ~1.5 s, se sale un poco · 2 mítica ~2 s,
   toma toda la sala un instante (luz y sonido) · 3 secreta, de temporada o el set del dueño: 3 a 4 s, pantalla completa.
   ENT.fx(id,el,o): la hace sobre la tarjeta el. o = {ms, p:{n,t,tc,av,au} (para la pantalla completa), snd(n,v), room
   (lo que tiembla), reveal() (cuando la tarjeta debe volver a verse), prev (muestra chiquita dentro de la caja, p. ej. la
   tienda), lite}. Devuelve una promesa. ENT.stop() quita todo lo que esté sonando (al arrancar la partida). */
const ENT=(()=>{const R=(a,b)=>a+Math.random()*(b-a),RC=['#ff2d8a','#1fd1c1','#ffb627','#7a5cff','#35e08a','#fff5f8'],MS=[1000,1500,2000,3600];
  let RUN=[],ANI=[];const XFX={};
  const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* reloj de las entradas: se puede frenar hasta pausarse y volver a arrancar (la entrada «Atemporal» congela a las que se
     estén reproduciendo y luego siguen exactamente donde se quedaron). Las esperas (tset/wait) y las animaciones (an/elAn)
     van con él: CK.v = tiempo del reloj cuando cambió la velocidad, CK.t0 = cuándo fue (tiempo real), CK.rate = velocidad. */
  const CK={v:0,t0:0,rate:1,T:[],A:[]},rnow=()=>performance.now(),vnow=()=>CK.v+(rnow()-CK.t0)*CK.rate;
  const arm=x=>{clearTimeout(x.id);x.id=0;if(CK.rate>0)x.id=setTimeout(()=>{CK.T=CK.T.filter(y=>y!==x);try{x.fn()}catch(e){}},Math.max(0,(x.at-vnow())/CK.rate))};
  const tset=(fn,ms)=>{const x={fn,at:vnow()+(ms||0),id:0};CK.T.push(x);arm(x);return x};
  const wait=ms=>new Promise(r=>tset(r,ms));
  const reg=a=>{if(!a)return a;CK.A.push(a);try{if(CK.rate<=0)a.pause();else if(CK.rate!==1)a.playbackRate=CK.rate}catch(e){}return a};
  function speed(r){CK.v=vnow();CK.t0=rnow();CK.rate=Math.max(0,+r||0);CK.T.forEach(arm);
    CK.A=CK.A.filter(a=>a.playState!=='finished'&&a.playState!=='idle');
    /* al reanudar: play() la deja «pendiente» un cuadro; si en ese cuadro se le vuelve a cambiar la velocidad, Chrome la
       sigue dejando pendiente y no avanza mientras la velocidad sube (se quedaba quieta y luego seguía de golpe) */
    CK.A.forEach(a=>{try{if(CK.rate<=0){if(a.playState!=='paused')a.pause()}else if(a.playState==='paused'){a.playbackRate=CK.rate;a.play()}else if(!a.pending)a.playbackRate=CK.rate}catch(e){}})}
  const tier=id=>{if(id==='ce_creador')return 4;if(id==='ce_creadorb')return 3;const x=typeof SHOPM!=='undefined'&&SHOPM['ce:'+id];return !x?-1:x.tp||x.r>=6?3:x.r===5?2:x.r===4?1:0};
  const lay=(X,c)=>{const d=document.createElement('div');d.className='ent-l '+c;d.setAttribute('aria-hidden','true');document.body.appendChild(d);X.L.push(d);RUN.push(d);return d};
  /* con varios cuadros, la curva va en cada tramo (si no, la curva se come los tiempos) */
  const an=(e,k,o)=>{o=Object.assign({fill:'forwards',easing:'ease-out'},o);if(k.length>2){const ez=o.easing;o.easing='linear';k=k.map(f=>Object.assign({easing:ez},f))}try{return reg(e.animate(k,o))}catch(x){return null}};
  const elAn=(e,k,o)=>{if(!e||!e.animate)return;const a=an(e,k,Object.assign({fill:'none'},o));if(a)ANI.push(a)};
  const mk=(h,html,css)=>{const e=document.createElement('i');e.className='ent-p';e.innerHTML=html||'';if(css)e.style.cssText+=css;h.appendChild(e);return e};
  const avOf=el=>el.querySelector('.j-pav,.av,.shop-ce,svg');
  const flash=(el,c,ms)=>elAn(el,[{boxShadow:`0 0 0 0 ${c}`},{boxShadow:`0 0 0 4px ${c},0 0 30px ${c}`,offset:.25},{boxShadow:'0 0 0 0 rgba(0,0,0,0)'}],{duration:ms});
  const bounce=(el,ms)=>elAn(avOf(el),[{transform:'scale(1)'},{transform:'scale(1.25) rotate(-8deg)',offset:.3},{transform:'scale(.95)',offset:.6},{transform:'scale(1)'}],{duration:ms*.7});
  /* capa encima de la tarjeta (la tarjeta de la sala se redibuja con cada ping: los efectos van aparte, en su lugar) */
  const card=(X,el,out)=>{const r=el.getBoundingClientRect(),d=lay(X,'ent-c'+(out?' out':''));let br='14px';try{br=getComputedStyle(el).borderRadius||br}catch(e){}
    d.style.left=r.left+'px';d.style.top=r.top+'px';d.style.width=r.width+'px';d.style.height=r.height+'px';d.style.borderRadius=br;
    const a=avOf(el),q=a?a.getBoundingClientRect():null;return{fx:d,w:r.width,h:r.height,r,ax:q?q.left-r.left+q.width/2:30}};
  const sc=(c,k)=>Math.max(.6,Math.min(1.6,c.h/58))*k;   // tamaño de las cosas según el alto de la tarjeta
  /* ---- dentro de la tarjeta (común a épica, y las legendarias que se salen un poco) ---- */
  const CARD={
    confeti(el,c,ms){flash(el,'#ff2d8a',ms);bounce(el,ms);const{w,h}=c;
      for(let i=0;i<34;i++){const e=mk(c.fx,'',`width:${R(5,9)}px;height:${R(9,14)}px;background:${RC[i%6]};border-radius:2px`),x=R(0,w),y=R(-20,h*.3);
        an(e,[{transform:`translate(${w/2}px,${h}px) rotate(0deg)`,opacity:1},{transform:`translate(${x}px,${y}px) rotate(${R(-200,200)}deg)`,opacity:1,offset:.4},{transform:`translate(${x+R(-20,20)}px,${h+10}px) rotate(${R(200,500)}deg)`,opacity:.9}],{duration:ms,delay:R(0,120),easing:'cubic-bezier(.2,.7,.4,1)'})}},
    corazones(el,c,ms){flash(el,'#ff5fa8',ms);bounce(el,ms);const{w,h}=c;
      for(let i=0;i<12;i++){const e=mk(c.fx,'💗',`font-size:${sc(c,R(14,24))}px`),x=R(60,w-20);an(e,[{transform:`translate(${x}px,${h}px) scale(.4)`,opacity:0},{transform:`translate(${x+R(-14,14)}px,${h*.45}px) scale(1)`,opacity:1,offset:.5},{transform:`translate(${x+R(-20,20)}px,-26px) scale(.9)`,opacity:0}],{duration:ms,delay:R(0,250)})}},
    globos(el,c,ms){flash(el,'#1fd1c1',ms);bounce(el,ms);const{w,h}=c,k=sc(c,1);
      for(let i=0;i<7;i++){const col=RC[i%5],e=mk(c.fx,`<svg width="${26*k}" height="${44*k}" viewBox="0 0 26 44"><ellipse cx="13" cy="13" rx="11" ry="13" fill="${col}"/><ellipse cx="9" cy="8" rx="3" ry="4" fill="#fff8"/><path d="M13 26 q-3 8 0 18" stroke="#fff9" fill="none"/></svg>`),x=R(70,w-30);
        an(e,[{transform:`translate(${x}px,${h+10}px)`},{transform:`translate(${x+R(-16,16)}px,${-50*k}px)`}],{duration:ms*R(.8,1),delay:R(0,200),easing:'ease-in'})}},
    fuegos(el,c,ms){flash(el,'#ffb627',ms);bounce(el,ms);const{w,h}=c,k=sc(c,1);
      for(let b=0;b<3;b++){const cx=R(110,w-40),cy=R(14,h-14),col=RC[b];tset(()=>{for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=R(22,34)*k,e=mk(c.fx,'',`width:5px;height:5px;border-radius:50%;background:${col};box-shadow:0 0 6px ${col}`);
        an(e,[{transform:`translate(${cx}px,${cy}px) scale(1)`,opacity:1},{transform:`translate(${cx+Math.cos(a)*r}px,${cy+Math.sin(a)*r+8}px) scale(.4)`,opacity:0}],{duration:ms*.55,easing:'cubic-bezier(.1,.8,.3,1)'})}},b*ms*.17)}},
    monedas(el,c,ms){flash(el,'#ffb627',ms);bounce(el,ms);const{w,h}=c;
      for(let i=0;i<16;i++){const e=mk(c.fx,'<i class=coin></i>',`font-size:${sc(c,R(14,20))}px`),x=R(60,w-16);an(e,[{transform:`translate(${x}px,-24px) rotateY(0deg)`},{transform:`translate(${x}px,${h}px) rotateY(720deg)`}],{duration:ms*R(.55,.8),delay:R(0,ms*.3),easing:'ease-in'})}},
    rayo(el,c,ms){const{w,h,ax}=c;
      const b=mk(c.fx,`<svg width="60" height="${h}" viewBox="0 0 60 80" preserveAspectRatio="none"><path d="M34 0 L14 38 L30 38 L20 80 L48 30 L32 30 L44 0Z" fill="#fff6a0" stroke="#ffd23f" stroke-width="2"/></svg>`,'filter:drop-shadow(0 0 8px #ffe066)');
      an(b,[{transform:`translate(${ax-30}px,${-h}px)`,opacity:1},{transform:`translate(${ax-30}px,0px)`,opacity:1,offset:.18},{transform:`translate(${ax-30}px,0px)`,opacity:1,offset:.3},{transform:`translate(${ax-30}px,0px)`,opacity:0}],{duration:ms*.7,easing:'linear'});
      const f=mk(c.fx,'',`width:${w}px;height:${h}px;background:#fff`);an(f,[{opacity:0},{opacity:.85,offset:.2},{opacity:0,offset:.5},{opacity:0}],{duration:ms});
      tset(()=>{bounce(el,ms*.8);for(let i=0;i<12;i++){const a=R(0,Math.PI*2),e=mk(c.fx,'','width:3px;height:10px;background:#ffe066;border-radius:2px');an(e,[{transform:`translate(${ax}px,${h/2}px) rotate(${a}rad)`,opacity:1},{transform:`translate(${ax+Math.cos(a)*40}px,${h/2+Math.sin(a)*30}px) rotate(${a}rad)`,opacity:0}],{duration:ms*.4})}},ms*.18)},
    podio(el,c,ms){flash(el,'#ffb627',ms);bounce(el,ms);const{w,h}=c,k=Math.min(1,h/44),pw=120*k,ph=44*k,x=w-pw-14;
      const P=mk(c.fx,`<svg width="${pw}" height="${ph}" viewBox="0 0 120 44"><rect x="0" y="20" width="38" height="24" rx="4" fill="#c0c7d6"/><rect x="41" y="6" width="38" height="38" rx="4" fill="#ffd23f"/><rect x="82" y="26" width="38" height="18" rx="4" fill="#d08b4c"/><text x="60" y="34" font-size="20" text-anchor="middle" font-family="Lilita One,Arial Black,sans-serif" fill="#7a4a00">1</text><text x="19" y="39" font-size="14" text-anchor="middle" font-family="Lilita One,Arial Black,sans-serif" fill="#555">2</text><text x="101" y="41" font-size="12" text-anchor="middle" font-family="Lilita One,Arial Black,sans-serif" fill="#5a2a00">3</text></svg>`);
      an(P,[{transform:`translate(${x}px,${h}px)`},{transform:`translate(${x}px,${h-ph}px)`,offset:.3},{transform:`translate(${x}px,${h-ph}px)`,offset:.85},{transform:`translate(${x}px,${h}px)`}],{duration:ms});
      const m=mk(c.fx,'🥇',`font-size:${22*k}px`),mx=x+pw/2-11*k;an(m,[{transform:`translate(${mx}px,-30px)`,opacity:0},{transform:`translate(${mx}px,${h-ph-26*k}px)`,opacity:1,offset:.45},{transform:`translate(${mx}px,${h-ph-26*k}px) scale(1.2)`,opacity:1,offset:.85},{transform:`translate(${mx}px,${h-ph-26*k}px)`,opacity:0}],{duration:ms,easing:'cubic-bezier(.3,1.4,.5,1)'})},
    corona(el,c,ms){const{h,ax}=c,k=sc(c,1);
      const ray=mk(c.fx,'',`left:${ax-110*k}px;top:${h/2-110*k}px;width:${220*k}px;height:${220*k}px;border-radius:50%;background:radial-gradient(circle,rgba(255,210,63,.55),rgba(255,210,63,.2) 40%,transparent 70%);z-index:-1`);
      an(ray,[{transform:'scale(.2)',opacity:0},{transform:'scale(1)',opacity:1,offset:.4},{transform:'scale(1.1)',opacity:0}],{duration:ms});
      flash(el,'#ffd23f',ms);const cr=mk(c.fx,'👑',`font-size:${64*k}px;filter:drop-shadow(0 4px 8px #0008)`);
      an(cr,[{transform:`translate(${ax-34*k}px,${-120*k}px) rotate(-14deg)`,opacity:0},{transform:`translate(${ax-34*k}px,${-58*k}px) rotate(6deg)`,opacity:1,offset:.45},{transform:`translate(${ax-22*k}px,${-34*k}px) scale(.6) rotate(0deg)`,opacity:1,offset:.7},{transform:`translate(${ax-22*k}px,${-34*k}px) scale(.6)`,opacity:0}],{duration:ms,easing:'cubic-bezier(.3,1.3,.5,1)'});
      for(let i=0;i<14;i++){const e=mk(c.fx,'✦',`color:#ffd23f;font-size:${R(10,18)*k}px`),a=R(0,Math.PI*2);an(e,[{transform:`translate(${ax}px,${h/2}px)`,opacity:0},{transform:`translate(${ax+Math.cos(a)*R(60,110)*k}px,${h/2+Math.sin(a)*R(50,80)*k}px)`,opacity:1,offset:.6},{transform:`translate(${ax+Math.cos(a)*R(60,110)*k}px,${h/2+Math.sin(a)*R(50,80)*k}px)`,opacity:0}],{duration:ms*.65,delay:ms*.35})}
      tset(()=>bounce(el,ms*.6),ms*.45)},
    pinata(el,c,ms){const{w,h}=c,k=sc(c,1),x0=w*.55;
      const p=mk(c.fx,'🪅',`font-size:${46*k}px;transform-origin:50% 0`);an(p,[{transform:`translate(${x0}px,${-70*k}px) rotate(-20deg)`},{transform:`translate(${x0}px,${-62*k}px) rotate(20deg)`,offset:.25},{transform:`translate(${x0}px,${-62*k}px) rotate(-12deg)`,offset:.42},{transform:`translate(${x0}px,${-62*k}px) scale(1.3)`,opacity:1,offset:.5},{transform:`translate(${x0}px,${-62*k}px) scale(1.6)`,opacity:0,offset:.56},{transform:`translate(${x0}px,${-62*k}px)`,opacity:0}],{duration:ms});
      tset(()=>{flash(el,'#ff2d8a',ms*.5);bounce(el,ms*.5);const S=['🍬','🍭','🍫','⭐','🍬'];for(let i=0;i<20;i++){const e=mk(c.fx,S[i%5],`font-size:${R(14,20)*k}px`),x=x0+R(-120,140);
        an(e,[{transform:`translate(${x0+10}px,${-40*k}px)`},{transform:`translate(${x}px,${R(-70,-30)*k}px)`,offset:.3},{transform:`translate(${x+R(-10,10)}px,${h+R(10,30)}px) rotate(${R(-180,180)}deg)`,opacity:0}],{duration:ms*.5,easing:'cubic-bezier(.2,.6,.6,1)'})}},ms*.5)},
    /* versiones chiquitas de las grandes (para la tienda) */
    arcoiris(el,c,ms){flash(el,'#ffffff',ms);bounce(el,ms);const{w,h}=c,B=['#ff3b5c','#ff9a2e','#ffe14d','#3ee07a','#2fb6ff','#9a5cff'];
      const s=mk(c.fx,`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${B.map((b,i)=>`<path d="M ${-10+i*8} ${h+10} A ${w/2+10-i*8} ${h*.9-i*6} 0 0 1 ${w+10-i*8} ${h+10}" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`).join('')}</svg>`);
      s.querySelectorAll('path').forEach((e,i)=>an(e,[{strokeDashoffset:100},{strokeDashoffset:0,offset:.5},{strokeDashoffset:0,offset:.8},{strokeDashoffset:-100}],{duration:ms,delay:i*30,easing:'ease-in-out'}))},
    /* «Modo Papupistan» en chiquito (vista previa y respaldo; v8 dic 2026, como la grande): su animalito llega desde la izquierda
       dejando sus ecos (siluetas lisas, a la misma distancia, rosa-morado junto a él → cian claro el más lejano) y, ya que llegó,
       sus ecos se le juntan acelerando; al final el tiempo regresa (destello y rayita) */
    papu(el,c,ms){const{w,h}=c,v=avOf(el),D=Math.min(w*.75,160),EZ=u=>1-Math.pow(1-Math.min(1,Math.max(0,u)),2.6),X=p=>-D*(1-p),M=x=>Math.max(0,Math.min(.999,x));
      const t0=ms*.06,TR=ms*.42,HOLD=ms*.03,CT=ms*.17,tL=t0+TR,TB=tL+HOLD+CT+ms*.02,B1=TB/ms;
      const tn=mk(c.fx,'',`width:${w}px;height:${h}px;background:radial-gradient(circle,rgba(61,255,138,.05),rgba(4,40,22,.4))`);an(tn,[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:M(B1)},{opacity:0,offset:M(B1+.12)},{opacity:0}],{duration:ms,easing:'linear'});
      let vr=null;if(v&&c.fx.getBoundingClientRect){const a=v.getBoundingClientRect(),b=c.fx.getBoundingClientRect();if(a.width)vr=[a.left-b.left,a.top-b.top,a.width,a.height]}
      if(vr)ppGhosts({D:ms,t0,TR,ez:EZ,hold:HOLD,CT,len:D,step:Math.max(8,vr[2]*.3),pos:p=>`translateX(${X(p).toFixed(1)}px)`,FAR:.6,glow:8}).forEach(g=>{
        const e=mk(c.fx,'',`left:${vr[0]}px;top:${vr[1]}px;width:${vr[2]}px;height:${vr[3]}px;border-radius:50%;opacity:0`);an(e,g.K,{duration:ms,easing:'linear'})});
      if(v){const K=[{transform:`translateX(${-D}px) skewX(-12deg)`,opacity:0},{transform:`translateX(${-D}px) skewX(-12deg)`,opacity:0,offset:M(t0/ms)}];
        for(let k=1;k<=24;k++){const s2=k/24,vv=Math.pow(1-s2,1.6);K.push({transform:`translateX(${X(EZ(s2)).toFixed(1)}px) skewX(${(-12*vv).toFixed(1)}deg)`,opacity:1,offset:M((t0+TR*s2)/ms)})}
        K.push({transform:'none',opacity:1,offset:M(B1)},{transform:'translateX(3px)',opacity:1,offset:M(B1+.03)},{transform:'none',opacity:1});elAn(v,K,{duration:ms,easing:'linear'})}
      tset(()=>flash(el,'#a8ff3e',ms*.3),TB);
      const s=mk(c.fx,'',`width:4px;height:${h}px;background:#efffd8;box-shadow:0 0 14px #3dff8a`);an(s,[{transform:'translateX(0)',opacity:0},{transform:'translateX(0)',opacity:0,offset:M(B1)},{transform:'translateX(0)',opacity:1,offset:M(B1+.02)},{transform:`translateX(${w}px)`,opacity:1,offset:M(B1+.2)},{transform:`translateX(${w}px)`,opacity:0}],{duration:ms,easing:'linear'})},
    /* «Apagón» en chiquito: la caja parpadea, rayitos rojos cruzan y prende con su borde rojo */
    capri(el,c,ms){flash(el,'#ff2a3a',ms);const{w,h}=c,v=avOf(el);
      if(v)elAn(v,[{opacity:1},{opacity:.15,offset:.08},{opacity:.9,offset:.12},{opacity:0,offset:.18},{opacity:0,offset:.42},{opacity:1,filter:'brightness(2) sepia(1) saturate(5) hue-rotate(-38deg)',transform:'translateX(-5px)',offset:.46},{opacity:.4,transform:'translateX(4px)',offset:.5},{opacity:1,filter:'none',transform:'none',offset:.6},{opacity:1}],{duration:ms});
      const dk=mk(c.fx,'',`width:${w}px;height:${h}px;background:rgba(10,0,3,.7)`);an(dk,[{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.42},{opacity:0,offset:.6},{opacity:0}],{duration:ms});
      const zz=()=>{let P=[[0,h*Math.random()],[w,h*Math.random()]];for(let k=0;k<3;k++){const Q=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];Q.push([(a[0]+b[0])/2,(a[1]+b[1])/2+(Math.random()-.5)*h*.5],b)}P=Q}return P.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')};
      [0,1,2].forEach(i=>{const s=mk(c.fx,`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${zz()}" fill="none" stroke="#ff2a3a" stroke-width="6" stroke-opacity=".35" stroke-linejoin="round"/><polyline points="${zz()}" fill="none" stroke="#fff0f2" stroke-width="1.6" stroke-linejoin="round"/></svg>`,`width:${w}px;height:${h}px`);
        an(s,[{opacity:0},{opacity:0,offset:.2+i*.07},{opacity:1,offset:.22+i*.07},{opacity:0,offset:.26+i*.07},{opacity:1,offset:.3+i*.07},{opacity:0,offset:.34+i*.07},{opacity:0}],{duration:ms})});
      const sl=mk(c.fx,'',`width:${w}px;height:${h}px;background:repeating-linear-gradient(0deg,rgba(255,40,60,.3) 0 2px,transparent 2px 5px)`);an(sl,[{opacity:0},{opacity:0,offset:.42},{opacity:1,offset:.46},{opacity:0,offset:.66},{opacity:0}],{duration:ms})},
    /* Lava «Nace del rayo» en chiquito (celular, probador y vista previa): la tarjeta se oscurece, la luz se carga en la orilla, el
       rayo la cruza, su cola se recoge de izquierda a derecha y detrás va quedando el borde forjado al rojo vivo (dos puntos de luz
       lo sueldan) y la tarjeta que sale caliente y se enfría, con unas gotitas; la de la tele es FXP.lava.ent (j_fxp.js) */
    kaiju(el,c,ms){const{w,h}=c,k=sc(c,1),bh=Math.max(10,h*.42),I=(t,r,b,l)=>`inset(${t}% ${r}% ${b}% ${l}%)`,br=c.fx.style.borderRadius||'14px';
      const dk=mk(c.fx,'',`width:${w}px;height:${h}px;background:rgba(14,4,2,.74)`);
      an(dk,[{opacity:0,clipPath:I(0,0,0,0)},{opacity:1,clipPath:I(0,0,0,0),offset:.14},{opacity:1,clipPath:I(0,0,0,0),offset:.42},{opacity:1,clipPath:I(0,0,0,100),offset:.8},{opacity:0,clipPath:I(0,0,0,100)}],{duration:ms,easing:'ease-in-out'});
      const cg=mk(c.fx,'',`left:${-bh}px;top:${h/2-bh}px;width:${bh*2}px;height:${bh*2}px;border-radius:50%;background:radial-gradient(circle,#fffbe6,#ffd23f 25%,rgba(255,138,26,.6) 50%,rgba(255,80,10,0) 72%)`);
      an(cg,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.1)',offset:.22},{opacity:.9,transform:'scale(.8)',offset:.36},{opacity:0,transform:'scale(.5)',offset:.5},{opacity:0,transform:'scale(.5)'}],{duration:ms});
      const bm=mk(c.fx,'',`top:${h/2-bh/2}px;width:${w}px;height:${bh}px;border-radius:${bh/2}px;background:linear-gradient(180deg,rgba(255,80,10,0),#ff6a14 18%,#ffb347 34%,#fff8e0 50%,#ffb347 66%,#ff6a14 82%,rgba(255,80,10,0));box-shadow:0 0 ${(12*k).toFixed(1)}px #ff8a1a`);
      an(bm,[{opacity:0,clipPath:I(0,100,0,0)},{opacity:0,clipPath:I(0,100,0,0),offset:.22},{opacity:1,clipPath:I(0,0,0,0),offset:.36},{opacity:1,clipPath:I(0,0,0,0),offset:.42},{opacity:1,clipPath:I(0,0,0,100),offset:.8},{opacity:0,clipPath:I(0,0,0,100)}],{duration:ms,easing:'ease-in-out'});
      const fr=mk(c.fx,'',`width:${w}px;height:${h}px;border-radius:${br};box-shadow:inset 0 0 0 ${(3*k).toFixed(1)}px #fff3c4,inset 0 0 ${(10*k).toFixed(1)}px ${(2*k).toFixed(1)}px rgba(255,138,26,.9)`);
      an(fr,[{opacity:1,clipPath:I(0,100,0,0),filter:'brightness(1.6) hue-rotate(0deg)'},{opacity:1,clipPath:I(0,100,0,0),filter:'brightness(1.6) hue-rotate(0deg)',offset:.42},{opacity:1,clipPath:I(0,0,0,0),filter:'brightness(1.2) hue-rotate(-10deg)',offset:.8},{opacity:0,clipPath:I(0,0,0,0),filter:'brightness(.7) hue-rotate(-25deg)'}],{duration:ms,easing:'ease-in-out'});
      const s=Math.max(14,h*.5);[0,h].forEach(y=>{const p=mk(c.fx,'',`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,#fffbe6,#ffd23f 35%,rgba(255,138,26,0) 70%)`);
        an(p,[{opacity:0,transform:`translate(${-s/2}px,${y-s/2}px)`},{opacity:0,transform:`translate(${-s/2}px,${y-s/2}px)`,offset:.42},{opacity:1,transform:`translate(${-s/2}px,${y-s/2}px)`,offset:.44},{opacity:1,transform:`translate(${w-s/2}px,${y-s/2}px)`,offset:.8},{opacity:0,transform:`translate(${w-s/2}px,${y-s/2}px)`}],{duration:ms,easing:'ease-in-out'})});
      for(let i=0;i<6;i++){const x=R(.08,.92)*w,d=R(3,5)*k,e=mk(c.fx,'',`width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbe0,#ffd23f 40%,#e2480f);box-shadow:0 0 0 1px #7a1604`);
        an(e,[{opacity:0,transform:`translate(${x}px,${h-d}px)`},{opacity:1,transform:`translate(${x}px,${h-d/2}px)`,offset:.2},{opacity:0,transform:`translate(${x}px,${h+12*k}px)`}],{duration:ms*.3,delay:ms*(.44+.36*x/w),easing:'ease-in',fill:'backwards'})}
      const bo=mk(c.fx,'',`left:${w-bh}px;top:${h/2-bh}px;width:${bh*2}px;height:${bh*2}px;border-radius:50%;background:radial-gradient(circle,#fffbe6,rgba(255,179,71,.8) 30%,rgba(255,106,20,0) 70%)`);
      an(bo,[{opacity:0,transform:'scale(.3)'},{opacity:0,transform:'scale(.3)',offset:.78},{opacity:1,transform:'scale(1.2)',offset:.84},{opacity:0,transform:'scale(1.6)'}],{duration:ms});
      if(el!==document.body&&el!==document.documentElement)tset(()=>elAn(el,[{filter:'brightness(2.4) sepia(0) saturate(0)'},{filter:'brightness(1.6) sepia(1) saturate(4)',offset:.35},{filter:'brightness(1) sepia(0) saturate(1)'}],{duration:ms*.6}),ms*.42)},
    creador(el,c,ms){CARD.corona(el,c,ms);tset(()=>CARD.confeti(el,c,ms*.6),ms*.3)},
    /* «Nevada» (premio del pase de diciembre, dic 2026; provisional): cae una nevada sobre su tarjeta, se pone fresca de azul, de su
       animalito revientan copos y arriba se le queda un gorrito de nieve que se derrite al final */
    pnav(el,c,ms){const{w,h,ax}=c,k=sc(c,1);flash(el,'#bfe6ff',ms);
      const fr=mk(c.fx,'',`width:${w}px;height:${h}px;border-radius:inherit;background:linear-gradient(180deg,rgba(191,230,255,.4),rgba(124,196,255,.12) 60%,transparent)`);an(fr,[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.75},{opacity:0}],{duration:ms});
      for(let i=0;i<30;i++){const x=R(-10,w+10),s=R(4,9)*k,big=i%5===0,e=mk(c.fx,big?'❄':'',big?`color:#fff;font-size:${R(12,18)*k}px;text-shadow:0 0 6px #bfe6ff`:`width:${s}px;height:${s}px;border-radius:50%;background:#fff;box-shadow:0 0 5px #cfeaff`);
        an(e,[{transform:`translate(${x}px,${-24*k}px) rotate(0deg)`,opacity:0},{transform:`translate(${x+R(-10,10)}px,${h*.4}px) rotate(${R(-90,90)}deg)`,opacity:1,offset:.45},{transform:`translate(${x+R(-18,18)}px,${h+12}px) rotate(${R(-180,180)}deg)`,opacity:0}],{duration:ms*R(.6,.9),delay:R(0,ms*.25),easing:'linear'})}
      const cap=mk(c.fx,'',`left:${w*.06}px;top:${-7*k}px;width:${w*.88}px;height:${12*k}px;border-radius:${10*k}px ${10*k}px ${6*k}px ${6*k}px;background:linear-gradient(#fff,#dff1ff);box-shadow:0 2px 0 rgba(124,196,255,.6),0 0 10px rgba(255,255,255,.6);transform-origin:50% 100%`);
      an(cap,[{transform:'scaleX(.1) scaleY(.2)',opacity:0},{transform:'scaleX(.1) scaleY(.2)',opacity:0,offset:.3},{transform:'scaleX(1) scaleY(1)',opacity:1,offset:.5},{transform:'scaleX(1) scaleY(1)',opacity:1,offset:.85},{transform:'scaleX(1) scaleY(.3)',opacity:0}],{duration:ms});
      tset(()=>{bounce(el,ms*.5);for(let i=0;i<12;i++){const a=i/12*Math.PI*2,e=mk(c.fx,'❄',`color:#fff;font-size:${R(9,14)*k}px;text-shadow:0 0 6px #7cc4ff`),r=R(26,44)*k;
        an(e,[{transform:`translate(${ax}px,${h/2}px) scale(.3)`,opacity:1},{transform:`translate(${ax+Math.cos(a)*r}px,${h/2+Math.sin(a)*r*.7}px) scale(1) rotate(90deg)`,opacity:0}],{duration:ms*.45,easing:'cubic-bezier(.1,.8,.3,1)'})}},ms*.35)}
  };
  /* ---- mítica: toma toda la sala un instante, con su luz ---- */
  const ROOM={
    arcoiris(X,el,ms){const W=innerWidth,H=innerHeight,RF=lay(X,'ent-room'),c=el.getBoundingClientRect(),cx=c.left+c.width*.15,cy=c.top+c.height/2;
      /* se oscurece todo menos la tarjeta (un hueco de luz donde está) y entra la luz */
      const dim=mk(RF,'',`width:${W}px;height:${H}px;background:radial-gradient(${Math.max(c.width,220)*.75}px ${Math.max(c.height,80)*1.6}px at ${c.left+c.width/2}px ${cy}px,transparent 55%,rgba(26,11,36,.55) 100%)`);an(dim,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{opacity:0}],{duration:ms});
      const glow=mk(RF,'',`width:${W}px;height:${H}px;background:radial-gradient(${W*.4}px ${H*.5}px at ${cx}px ${cy}px,rgba(255,255,255,.45),rgba(255,120,200,.15) 45%,transparent 75%)`);an(glow,[{opacity:0},{opacity:1,offset:.25},{opacity:.7,offset:.7},{opacity:0}],{duration:ms});
      const B=['#ff3b5c','#ff9a2e','#ffe14d','#3ee07a','#2fb6ff','#9a5cff'],sw=Math.max(10,H/48);
      const s=mk(RF,`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${B.map((b,i)=>`<path d="M ${-W*.05+i*sw} ${H*1.05} A ${W*.55-i*sw} ${H*.89-i*sw} 0 0 1 ${W*1.05-i*sw} ${H*1.05}" fill="none" stroke="${b}" stroke-width="${sw}" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" opacity=".9"/>`).join('')}</svg>`);
      s.querySelectorAll('path').forEach((e,i)=>an(e,[{strokeDashoffset:100},{strokeDashoffset:0,offset:.5},{strokeDashoffset:0,offset:.8},{strokeDashoffset:-100}],{duration:ms,delay:i*30,easing:'ease-in-out'}));
      an(s,[{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:ms});
      for(let i=0;i<26;i++){const e=mk(RF,'✦',`color:${B[i%6]};font-size:${R(12,26)*H/720}px`),x=R(W*.06,W*.94),y=R(H*.08,H*.7);an(e,[{transform:`translate(${x}px,${y}px) scale(0)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.2)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y-20}px) scale(.4)`,opacity:0}],{duration:ms*.6,delay:R(ms*.15,ms*.45)})}
      flash(el,'#ffffff',ms);bounce(el,ms)}
  };
  /* ---- pantalla completa (secretas, de temporada y el set del dueño). Plantilla: el kaiju «Lava» tendrá la suya en la
     entrega 3 y el set «Atemporal» del dueño la suya en la entrega 4. ---- */
  const FULL={
    kaiju:{bg:'radial-gradient(80vw 70vh at 50% 110%,#ff5a1f,#7a1408 45%,#1a0505 85%)',glow:'#ff8a1a',p:['#ffd23f','#ff8a1a','#ff4d1a'],up:1,shake:1}
  };
  /* (dic 2026, pidió el dueño: sin anuncio ni cuadro aparte; pasa la animación y al final el jugador aparece directo en
     su lugar de la sala, con un destello en su tarjeta) */
  function full(X,k,el,ms,o,lite){const T=FULL[k],W=innerWidth,H=innerHeight,F=lay(X,'ent-full'),p=o.p||{};
    const bg=mk(F,'',`width:${W}px;height:${H}px;background:${T.bg}`);an(bg,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:ms});
    if(!lite){if(T.shake&&!o.short&&o.room)[.12,.3].forEach(t=>tset(()=>{elAn(o.room,[{transform:'none'},{transform:'translate(-7px,5px)'},{transform:'translate(6px,-4px)'},{transform:'translate(-4px,3px)'},{transform:'translate(3px,-2px)'},{transform:'none'}],{duration:420});elAn(F,[{transform:'none'},{transform:'translate(-7px,5px)'},{transform:'translate(6px,-4px)'},{transform:'none'}],{duration:420})},ms*t));
      for(let i=0;i<40;i++){const e=mk(F,'',`width:${R(4,8)}px;height:${R(4,8)}px;border-radius:50%;background:${T.p[i%3]};box-shadow:0 0 8px ${T.glow}`),x=R(0,W);
        if(T.up)an(e,[{transform:`translate(${x}px,${H+20}px)`,opacity:1},{transform:`translate(${x+R(-60,60)}px,${R(H*.1,H*.55)}px)`,opacity:0}],{duration:R(ms*.4,ms*.8),delay:R(0,ms*.5)});
        else{const y=R(0,H);an(e,[{transform:`translate(${x}px,${y}px) scale(0)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.3)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y-30}px) scale(.3)`,opacity:0}],{duration:R(ms*.3,ms*.6),delay:R(0,ms*.6)})}}}
    /* al final: una luz donde está su lugar, y ahí aparece */
    const cr=el.getBoundingClientRect(),gl=mk(F,'',`left:${cr.left-40}px;top:${cr.top-40}px;width:${cr.width+80}px;height:${cr.height+80}px;border-radius:40px;background:radial-gradient(closest-side,${T.glow},transparent)`);
    an(gl,[{opacity:0},{opacity:0,offset:.7},{opacity:.9,offset:.86},{opacity:0}],{duration:ms})}
  /* ---- «Atemporal» (el set del dueño, tier 4): no hace fila. Lo que se esté moviendo se va frenando hasta congelarse y
     todo se pone gris; suena un tic suave; aparece su tarjeta (se dibuja como una manecilla que da la vuelta) con una onda
     de luz leve, y el color y el tiempo regresan desde donde está él. Las entradas de los demás se pausan (no se cortan) y
     luego siguen en el mismo cuadro: sus animaciones y esperas van con el reloj CK. ~2 s. Ligero: solo el gris y aparecer.
     Sus capas llevan «ent-a» (no se congelan); body.ent-frz pausa las animaciones de CSS y pone las auras quietas. ---- */
  let AT=null;
  const ramp=(X,ms,fn)=>new Promise(res=>{if(!(ms>0)){fn(1);res();return}const t0=rnow(),st=()=>{if(AT!==X){res();return}const k=Math.min(1,(rnow()-t0)/ms);fn(k);if(k<1)requestAnimationFrame(st);else res()};requestAnimationFrame(st)});
  const rwait=ms=>new Promise(r=>setTimeout(r,ms));
  const svgs=on=>{const L=document.querySelectorAll('svg');for(let i=0;i<L.length;i++){const v=L[i];if(v.closest&&v.closest('.ent-a'))continue;try{on?v.pauseAnimations():v.unpauseAnimations()}catch(e){}}};
  const frz=on=>{try{document.body.classList.toggle('ent-frz',!!on);svgs(on)}catch(e){}};
  /* (dic 2026, lo pidió el dueño) que se detenga de verdad TODO lo que se mueve: además de lo que va con el reloj CK, las
     animaciones de CSS, las de JS y las transiciones de toda la pantalla (document.getAnimations, Chrome 84+) se frenan
     junto con el reloj hasta quedar en pausa y al regresar siguen en el mismo cuadro. Lo que empiece a moverse mientras está
     congelado también se pausa (se revisa cada 150 ms). En teles viejas queda lo de antes (frz: CSS y SVG). */
  const WA={L:[],k:1,iv:0};
  const waOk=a=>{try{const t=a.effect&&a.effect.target;if(t&&t.closest&&t.closest('.ent-a'))return false;return CK.A.indexOf(a)<0&&a.playState==='running'}catch(e){return false}};
  const waGrab=()=>{if(!document.getAnimations)return;let L=[];try{L=document.getAnimations()}catch(e){}L.forEach(a=>{if(waOk(a)&&!WA.L.some(x=>x.a===a))WA.L.push({a,r:a.playbackRate||1})})};
  const waRate=k=>{WA.k=k;WA.L=WA.L.filter(x=>x.a.playState!=='finished'&&x.a.playState!=='idle');
    WA.L.forEach(x=>{const a=x.a;try{if(k<=0){if(a.playState!=='paused')a.pause()}else if(a.playState==='paused'){a.playbackRate=x.r*k;a.play()}else if(!a.pending)a.playbackRate=x.r*k}catch(e){}})};
  const waOn=()=>{waGrab();clearInterval(WA.iv);WA.iv=setInterval(()=>{waGrab();waRate(WA.k)},150)};
  const waOff=()=>{clearInterval(WA.iv);WA.iv=0;WA.L.forEach(x=>{const a=x.a;try{if(a.playState==='paused'){a.playbackRate=x.r;a.play()}else a.playbackRate=x.r}catch(e){}});WA.L=[];WA.k=1};
  /* ENTRADA «Mundo detenido» (set «Atemporal», aprobada al 100 % en dic 2026; motor ATM en logros.js): desde su lugar (todavía
     vacío) se abre la esfera de oro que invierte los colores y todo se queda gris y QUIETO, también las entradas de los demás
     (el reloj CK y todas las animaciones se frenan y quedan en el mismo cuadro). Mientras está detenido NO se ve nada; el gris
     se contrae hacia su lugar y, cuando el tiempo regresa, su fila YA ESTÁ, de golpe, con un destello de oro, un brillo que la
     cruza y un aro (ahí el tic). ~1.8 s. No hace fila. En modo ligero o tele vieja: un gris que entra y sale. */
  function atmOff(X){if(AT!==X)return;try{X.S&&X.S.kill()}catch(e){}X.L.forEach(d=>{try{d.remove()}catch(e){}});frz(false);waOff();speed(1);AT=null}
  async function atm(el,o,lite){if(AT){try{o.reveal&&o.reveal()}catch(e){}return}const X={L:[]};AT=X;setTimeout(()=>{if(AT===X){atmOff(X);try{o.reveal&&o.reveal()}catch(e){}}},6000);
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,T0=lite?150:300,HOLD=lite?650:480,BK=lite?150:300;
    const snd=(n,v)=>{try{o.snd&&o.snd(n,v)}catch(e){}};
    waOn();const S=ATM.stop(x,y,{ms:T0,z:100,pause:false,lite:lite?true:undefined});X.S=S;X.L.push(S.F);
    await ramp(X,T0,k=>{const e=1-Math.pow(1-k,3);speed(1-e);waRate(1-e)});if(AT!==X)return;speed(0);waRate(0);frz(true);
    await rwait(HOLD);if(AT!==X)return;
    await new Promise(res=>{S.back(BK,res);setTimeout(res,BK+400)});if(AT!==X)return;
    frz(false);speed(1);waOff();
    try{o.reveal&&o.reveal()}catch(e){}snd('tic',.6);
    try{ATM.pop(S.F,el,{lite})}catch(e){}
    await rwait(lite?400:780);atmOff(X)}
  /* versión chiquita (vista previa de la tienda y el vestidor): lo mismo dentro de la tarjeta (la esfera delgada, el gris quieto
     sin la tarjeta y, al regresar, la tarjeta ya está con su destello de oro) */
  CARD.creador=function(el,c,ms){const r=c.r,x=r.left+r.width/2,y=r.top+r.height/2,T0=ms*.16,HOLD=ms*.32,BK=ms*.16;
    const S=ATM.stop(x,y,{box:r,rad:c.fx.style.borderRadius||'14px',ms:T0,thin:1,pause:false,z:97});
    elAn(el,[{opacity:1},{opacity:1,offset:.17},{opacity:0,offset:.18},{opacity:0,offset:.63},{opacity:1,offset:.64},{opacity:1}],{duration:ms,easing:'linear'});
    tset(()=>S.back(BK,()=>{try{ATM.pop(S.F,el,{rk:1.02})}catch(e){}}),T0+HOLD);tset(()=>S.kill(),ms+40)};
  /* «Tiempo borrado» (la B del set del creador) en chiquito: el corte, el vacío y la fila que llega en 2 fotogramas (ATB.entS en logros.js) */
  CARD.creadorb=function(el){try{ATB.entS(el,{})}catch(e){}};
  /* «Proyección» (set «Holograma», dic 2026) en chiquito (celular, probador y vista previa): la tarjeta se apaga, un dron arriba
     proyecta su cono de luz y la tarjeta se imprime de abajo arriba en holograma azul (línea de luz), parpadea, un barrido amarillo la
     deja de su color y remata con un destello y dos aros; la de la tele es FXP.holo.ent (j_fxp.js) */
  CARD.holo=function(el,c,ms){const{w,h}=c,k=sc(c,1),br=c.fx.style.borderRadius||'14px',I=t=>`inset(${t}% -6px -6px -6px)`,P0=.14,P1=.46,SW=.62,HIT=.74;
    const TB='brightness(1.6) sepia(1) saturate(4) hue-rotate(170deg)';
    const dk=mk(c.fx,'',`width:${w}px;height:${h}px;background:rgba(3,8,20,.84)`);
    an(dk,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:SW},{opacity:0,offset:HIT+.06},{opacity:0}],{duration:ms,easing:'ease-in-out'});
    const gr=mk(c.fx,'',`width:${w}px;height:${h}px;background:linear-gradient(90deg,rgba(47,140,255,.22) 1px,transparent 1px) 0 0/${(14*k).toFixed(1)}px 100%,linear-gradient(0deg,rgba(47,140,255,.22) 1px,transparent 1px) 0 0/100% ${(14*k).toFixed(1)}px`);
    an(gr,[{opacity:0},{opacity:0,offset:.08},{opacity:.9,offset:.2},{opacity:.5,offset:SW},{opacity:0,offset:HIT}],{duration:ms});
    const dx=w*.5,dy=Math.max(4,h*.08),dw=30*k;
    const dr=mk(c.fx,`<svg width="${dw.toFixed(1)}" height="${(dw*.45).toFixed(1)}" viewBox="0 0 28 12.6"><ellipse cx="4" cy="2" rx="4" ry="1.2" fill="#9fd4ff" opacity=".7"/><ellipse cx="24" cy="2" rx="4" ry="1.2" fill="#9fd4ff" opacity=".7"/><g fill="#0b1830" stroke="#9fd4ff" stroke-width="1.2" stroke-linecap="round"><path d="M4 3.4h6M18 3.4h6"/><rect x="9" y="3" width="10" height="6.4" rx="3.2"/></g><circle cx="14" cy="9.6" r="2" fill="#e6f6ff"/><circle cx="16.2" cy="5.6" r=".9" fill="#ffe14d"/></svg>`,'filter:drop-shadow(0 0 4px #2f8cff)');
    an(dr,[{opacity:0,transform:`translate(${dx-dw/2}px,${-dw*.5}px)`},{opacity:1,transform:`translate(${dx-dw/2}px,${dy-dw*.3}px)`,offset:.13},{opacity:1,transform:`translate(${dx-dw/2-3*k}px,${dy-dw*.3+1.5*k}px)`,offset:.4},{opacity:1,transform:`translate(${dx-dw/2+2*k}px,${dy-dw*.3}px)`,offset:SW},{opacity:0,transform:`translate(${dx-dw/2+w*.3}px,${-dw}px)`,offset:HIT+.08},{opacity:0,transform:`translate(${dx-dw/2+w*.3}px,${-dw}px)`}],{duration:ms,easing:'ease-in-out'});
    const cn=mk(c.fx,'',`top:${dy.toFixed(1)}px;width:${w}px;height:${(h-dy).toFixed(1)}px;clip-path:polygon(${(dx/w*100).toFixed(1)}% 0,104% 100%,-4% 100%);background:linear-gradient(180deg,rgba(230,246,255,.55),rgba(159,212,255,.22) 40%,rgba(47,140,255,.08))`);
    an(cn,[{opacity:0},{opacity:0,offset:P0-.02},{opacity:1,offset:P0+.04},{opacity:.8,offset:P1},{opacity:.65,offset:SW},{opacity:0,offset:HIT}],{duration:ms});
    const hb=mk(c.fx,'',`width:${w}px;height:${h}px;border-radius:${br};background:repeating-linear-gradient(0deg,rgba(159,212,255,.3) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgba(47,140,255,.3),rgba(47,140,255,.12));box-shadow:inset 0 0 0 1.5px #9fd4ff,inset 0 0 ${(10*k).toFixed(1)}px rgba(47,140,255,.7)`);
    an(hb,[{clipPath:I(100),opacity:1},{clipPath:I(100),opacity:1,offset:P0},{clipPath:I(0),opacity:1,offset:P1},{clipPath:I(0),opacity:.35,offset:P1+.03},{clipPath:I(0),opacity:1,offset:P1+.05},{clipPath:I(0),opacity:.75,offset:SW-.06},{clipPath:I(0),opacity:1,offset:SW},{clipPath:I(0),opacity:0,offset:HIT},{clipPath:I(0),opacity:0}],{duration:ms,easing:'linear'});
    if(el!==document.body&&el!==document.documentElement)elAn(el,[{clipPath:I(100),filter:TB,opacity:.9},{clipPath:I(100),filter:TB,opacity:.9,offset:P0},{clipPath:I(0),filter:TB,opacity:.9,offset:P1},{clipPath:I(0),filter:TB,opacity:.4,offset:P1+.03},{clipPath:I(0),filter:TB,opacity:.95,offset:P1+.05},{clipPath:I(0),filter:TB,opacity:1,offset:SW+.05,easing:'steps(1,end)'},{clipPath:I(0),filter:'brightness(1.45) sepia(0) saturate(1) hue-rotate(0deg)',opacity:1,offset:SW+.06},{clipPath:'inset(-6px -6px -6px -6px)',filter:'brightness(1) sepia(0) saturate(1) hue-rotate(0deg)',opacity:1}],{duration:ms,easing:'linear'});
    const ln=mk(c.fx,'',`left:-4px;width:${w+8}px;height:2px;border-radius:1px;background:#e6f6ff;box-shadow:0 0 ${(6*k).toFixed(1)}px ${(2*k).toFixed(1)}px #2f8cff`);
    an(ln,[{opacity:0,transform:`translateY(${h-1}px)`},{opacity:0,transform:`translateY(${h-1}px)`,offset:P0-.01},{opacity:1,transform:`translateY(${h-1}px)`,offset:P0},{opacity:1,transform:'translateY(0px)',offset:P1},{opacity:0,transform:'translateY(-2px)',offset:P1+.04},{opacity:0}],{duration:ms,easing:'linear'});
    const bw=Math.max(30,w*.3),sw=mk(c.fx,'',`width:${bw.toFixed(1)}px;height:${h}px;background:linear-gradient(90deg,rgba(255,225,77,0),rgba(255,225,77,.45) 35%,rgba(255,250,214,.9) 50%,rgba(255,225,77,.45) 65%,rgba(255,225,77,0));mix-blend-mode:screen`);
    an(sw,[{opacity:0,transform:`translateX(${-bw}px) skewX(-14deg)`},{opacity:0,transform:`translateX(${-bw}px) skewX(-14deg)`,offset:SW-.03},{opacity:1,transform:`translateX(${-bw*.6}px) skewX(-14deg)`,offset:SW},{opacity:1,transform:`translateX(${w-bw*.4}px) skewX(-14deg)`,offset:HIT},{opacity:0,transform:`translateX(${w}px) skewX(-14deg)`,offset:HIT+.04},{opacity:0}],{duration:ms,easing:'ease-in-out'});
    const fl=mk(c.fx,'',`width:${w}px;height:${h}px;background:radial-gradient(70% 90% at 50% 50%,rgba(255,252,230,.85),rgba(255,225,77,.25) 60%,rgba(255,225,77,0))`);
    an(fl,[{opacity:0},{opacity:0,offset:HIT-.01},{opacity:1,offset:HIT},{opacity:0,offset:HIT+.12},{opacity:0}],{duration:ms});
    [['#ffe14d',2.2,.0],['#9fd4ff',1.4,.03]].forEach(([col,bw2,dl])=>{const r=mk(c.fx,'',`width:${w}px;height:${h}px;border-radius:${br};box-shadow:0 0 0 ${bw2*k}px ${col} inset,0 0 ${(8*k).toFixed(1)}px ${col}`);
      an(r,[{opacity:0,transform:'scale(1)'},{opacity:0,transform:'scale(1)',offset:HIT+dl-.005},{opacity:1,transform:'scale(1)',offset:HIT+dl},{opacity:0,transform:'scale(.9)',offset:Math.min(.99,HIT+dl+.16)},{opacity:0,transform:'scale(.9)'}],{duration:ms,easing:'ease-out'})});
    for(let i=0;i<10;i++){const x=R(.05,.95)*w,y=R(.1,.9)*h,d=R(2,3.4)*k,e=mk(c.fx,'',`width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-radius:50%;background:${i%3?'#e6f6ff':'#ffe14d'};box-shadow:0 0 ${(4*k).toFixed(1)}px ${i%3?'#2f8cff':'#ffe14d'}`);
      an(e,[{opacity:0,transform:`translate(${x}px,${y}px) scale(.4)`},{opacity:1,transform:`translate(${x}px,${y}px) scale(1.2)`,offset:.2},{opacity:0,transform:`translate(${x+R(-10,10)*k}px,${y-R(8,18)*k}px) scale(.5)`}],{duration:ms*.3,delay:ms*(HIT-.02+R(0,.06)),easing:'ease-out',fill:'backwards'})}};
  const ICO={confeti:'🎊',globos:'🎈',fuegos:'🎆',rayo:'⚡',corona:'👑',arcoiris:'🌈',corazones:'💖',monedas:'<i class=coin></i>',pinata:'🪅',kaiju:'🌋',podio:'🏆',creador:'🕰️',creadorb:'🕰️',papu:'🟢',capri:'🔴',pnav:'❄️',holo:'📡'};
  async function fx(id,el,o){o=o||{};const t=tier(id),k=String(id||'').replace(/^ce_/,'');if(t<0||!el||!document.body||!CARD[k])return;
    const lite=o.lite!=null?!!o.lite:(document.documentElement.classList.contains('lite')||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches));
    if(t===4&&!o.prev)return atm(el,o,lite);
    let ms=o.ms||(t>=2&&!o.prev&&XFX[k]&&XFX[k].ms)||MS[Math.min(t,3)];if(o.prev)ms=Math.min(ms,1600);if(lite)ms=Math.min(ms,(t>=3&&!o.prev&&!o.short&&XFX[k]&&XFX[k].lms)||[800,1000,1200,2200][Math.min(t,3)]);
    const X={L:[]},snd=(n,v)=>{try{o.snd&&o.snd(n,v)}catch(e){}};
    if(o.prev||t<=1){const c=card(X,el,t===1);if(t===4)c.fx.className+=' ent-a';
      if(lite){flash(el,'#ffb627',ms);const e=mk(c.fx,ICO[k]||'✨',`font-size:${Math.min(40,c.h*.7)}px`);an(e,[{transform:`translate(${c.w-70}px,${c.h*.15}px) scale(.5)`,opacity:0},{transform:`translate(${c.w-70}px,${c.h*.15}px) scale(1)`,opacity:1,offset:.3},{transform:`translate(${c.w-70}px,${c.h*.15}px) scale(1)`,opacity:0}],{duration:ms})}
      else CARD[k](el,c,ms);if(t===1&&!o.prev)snd('qok',.45)}
    else if(t===2&&XFX[k]){snd('rec',.6);/* míticas con su propio marco (p. ej. «Arcoíris» en j_fxp.js) */let own=false;try{XFX[k](lay(X,'ent-room'),el,ms,o,lite);own=true}catch(e){}if(!own)flash(el,'#ffffff',ms)}
    else if(t===2){snd('rec',.6);if(lite){flash(el,'#ffffff',ms);const RF=lay(X,'ent-room'),g=mk(RF,'',`width:${innerWidth}px;height:${innerHeight}px;background:rgba(255,255,255,.18)`);an(g,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:ms})}
      else(ROOM[k]||((X,el,ms)=>CARD[k](el,card(X,el,true),ms)))(X,el,ms)}
    else{/* las que tienen su propia entrada (ENT.X[k](capa,tarjeta,ms,o,lite), p. ej. el marco de Lava en j_fxp.js) */
      let own=false;if(XFX[k])try{XFX[k](lay(X,'ent-full'),el,ms,o,lite);own=true}catch(e){}
      if(!own){snd('rec',.8);full(X,FULL[k]?k:'kaiju',el,ms,o,lite)}tset(()=>{try{o.reveal&&o.reveal()}catch(e){}if(!own)flash(el,FULL[k]?FULL[k].glow:'#ff8a1a',500)},ms*.86)}   /* las propias (Lava) no: su efecto no se sale de la fila */
    await wait(ms+60);X.L.forEach(d=>d.remove());RUN=RUN.filter(d=>X.L.indexOf(d)<0)}
  function stop(){if(AT)atmOff(AT);RUN.forEach(d=>d.remove());RUN=[];ANI.forEach(a=>{try{a.cancel()}catch(e){}});ANI=[];CK.T.forEach(x=>clearTimeout(x.id));CK.T=[];CK.A=[];CK.v=vnow();CK.t0=rnow();CK.rate=1}
  return{fx,tier,stop,MS,ICO,X:XFX,speed,wait,tset,reg,now:vnow,rate:()=>CK.rate}})();
