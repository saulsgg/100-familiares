# 100 Familiares Dijeron — instrucciones para Claude Code

Juego tipo «100 Mexicanos Dijeron» para jugar en familia y con amigos. Es una PWA publicada con GitHub Pages
(la raíz de este repo es el sitio) más un servidor propio en Cloudflare (`servidor/`).

## Reglas del dueño (siempre)
- **Habla en español** y explica sin tecnicismos. El dueño **no escribe comandos**: tú corres todo.
  - **Siempre en español, en TODO lo que le escribas** (regla del dueño, 9 dic 2026: «escríbeme siempre en español, también en
    los avisos de avance»): respuestas, resúmenes, preguntas, los avisos cortos de «voy en esto» mientras trabajas y lo que
    digas después de una tarea en segundo plano. Aunque las herramientas, los avisos del sistema o las instrucciones vengan en
    inglés, a él se le contesta en español.
- **Avisa antes de trabajos grandes** (más de ~1 hora o ~1M de tokens) para que aproveche el tiempo en otra cosa.
- **Nada de datos personales** en el repo ni en el juego: ni nombres reales, ni ciudad, ni usuarios de cuentas.
  El repo es **público**. Si una herramienta pone algo personal (por ejemplo un subdominio), avisa antes de usarlo.
- El **PIN del anfitrión** y el **código del creador** solo los conoce el **servidor propio** (huellas lentas con sal en
  `Cuentas`, rutas `/cuenta/anfitrion`, `/cuenta/creador` y sus `-ok`; sin espera entre intentos —lo pidió el dueño—,
  pero con 30 equivocados al día en total ya nadie entra ese día). En el repo no hay nada de
  ellos: nunca los escribas en ningún archivo ni commit, y **no le pidas el PIN al dueño** salvo que él quiera cambiarlo.
  Si el PIN es bueno, el servidor da una llave firmada (`vence.firma`) que el celular guarda y la pantalla le pregunta
  al servidor si vale (`admKeyOk` en `j_adm.js`; `admPost`/`ADMAPI` en `cfmq.js`).
  - Las pruebas usan un PIN y un código **inventados** (`fuente/pruebas/pinprueba.py`): en sus navegadores contesta
    por el servidor de prueba (sí con esos valores, no con otros). `tpin` sí usa el servidor de prueba (`REAL=True`).
  - **Cambiar el PIN o el código** (solo si el dueño lo pide y te da los valores en el chat): genera una llave de
    arranque **aleatoria** (no la guardes en el repo), pon `sha256('arranque|'+llave)` en `ARRANQUE_KH`
    (`servidor/src/index.js`), publica (con permiso) y llama `POST /cuenta/arranque` con
    `{b:llave, adm:{s,h}, cre:{s,h}}`, donde `h = PBKDF2-SHA256(valor, s, 10000)` y `s` es una sal al azar (el código del
    creador va en minúsculas, sin acentos ni nada que no sea letra o número). Cada llave sirve una sola vez y al usarla
    las llaves de anfitrión de antes dejan de servir.
- **Commits** (dic 2026: al dueño no le molesta que se vea que se hizo con IA): a nombre de Claude
  (`Claude <noreply@anthropic.com>`), mensaje corto en español, con las líneas de atribución que pida el entorno
  (`Co-Authored-By`, `Claude-Session`). Los commits de antes se quedan como están (no reescribir el historial).
- **Guardar y publicar**: guarda tu avance (commit y push) en la **rama de trabajo** siempre que quieras, **sin
  preguntar**. **Permiso permanente del dueño (dic 2026):** publica en `main` sin preguntar todo lo que pase la **ronda
  completa de pruebas** (`correr_todas.sh`, todo `ok`). Solo pregúntale antes de publicar **lo visual nuevo que no haya
  aprobado** (eso va primero como muestra).
- **Nada de personajes con dueño** (Minion, Godzilla, personajes de anime, etc.): solo diseños **originales inspirados**,
  que no se confundan con el original. Un caballo real de carreras (p. ej. Daitaku Helios) sí puede dar nombre a una skin,
  pero sin copiar el diseño del personaje de Umamusume.
- **Arte provisional (regla del dueño):** por ahora no se pule lo visual. En todo lo nuevo, lo importante es que
  **funcione bien**; si algo necesita un dibujo, haz uno sencillo y provisional y anótalo abajo en «Pendiente para el
  rediseño». Todo lo visual se rediseña al final, en el punto 4. No le mandes muestras ni ajustes de arte hasta entonces.
- **Ilustraciones nuevas (regla del dueño, dic 2026)**: los dibujos complejos hechos «de memoria» (como los kaijus)
  salían como bloques amontonados y no combinaban con los animalitos. Para **cualquier ilustración nueva**:
  1. Trabajar **sobre una imagen de referencia que pasa el dueño** (generada en Gemini). No inventar la forma de memoria.
  2. Sacar la base con una herramienta de **calcado a vector** (`vtracer`, `pip install vtracer`) y luego **limpiarla y
     simplificarla a mano**.
  3. **Estilo de los animalitos**: pocas formas grandes, **contorno del mismo grosor**, **máximo 3 tonos por color**,
     nada de piezas sobrepuestas ni bloques de relleno.
  4. **Antes de mandarle algo**, compararlo en una captura **junto a 3 animalitos, en grande y en chiquito**, y corregir
     lo que no combine.
  5. **Nunca dibujar personajes complejos desde cero con código** (kaijus, personajes, criaturas con mucho detalle): sin
     imagen de referencia del dueño, no se empiezan. Lo sencillo (adornos, iconitos, efectos) sí se puede hacer a mano.
  - **El método que funcionó (aprobado con el kaiju «Lava», dic 2026: «quedó increíble, no se te olvide»)** está paso a
    paso en `fuente/kaiju/LEEME.txt`: el dueño hace en Gemini un dibujo de caricatura con contorno negro y colores
    planos sobre fondo liso → se anota el kaiju en `fuente/kaiju/kcfg.py` (colores de muestra y a qué papel van, cara,
    ojos, cuadro del icono, recorte de la cabeza y puntos para la tele) → `dib_clases.py` (recorta y dice de qué es cada
    pixel) → `dib_estilo.py` (lo lleva al estilo del juego: contorno grueso y parejo, una sombra grande, sin rayitas,
    líneas que brillan gruesas con centro claro, cristales en 3 tonos, la cara con sus líneas, ojos de ranura que
    brillan; y el icono animado) → `cmp.py` (captura junto a 3 animalitos) → con su visto bueno `put_icon.py` y
    `export.py` (la línea de `KAI` que imprimía era para `j_kai.js`, que ya no existe: desde el cambio de rumbo de dic 2026
    el kaiju solo va en su icono y en la tele todo son efectos, ver «Efectos especiales» abajo).
- **Demo rápida primero (regla del dueño, dic 2026; vale para todo)**: antes de hacer algo visual grande, mandarle una
  **demo rápida y sencilla** (máximo 20 a 30 minutos de trabajo, aunque se vea a medio hacer) solo para ver si se entendió
  la idea. Con su luz verde, se termina y se pule. **Nunca tardar horas en una demo antes de que él la vea.**
- **Sin sonidos en los sets** (dic 2026, v99: «vamos a quitarle sonido a todos los sets, no me gustaron»): los poderes,
  entradas, letras y demás piezas de los sets no suenan (Lava, Papupistan, Caprini, Atemporal, Holograma y los que vengan).
  No agregarles sonidos salvo que él lo pida.
- El juego tiene que seguir funcionando en teles viejas (LG con Chrome 79): nada de sintaxis/APIs nuevas sin respaldo
  (`fuente/juego/errbox.js` trae los parches) y el modo ligero (`lite.css`) apaga animaciones pesadas.
  - **Revisión dic 2026 (v82)**: se probó con un «modo Chrome 79» (en la carpeta de borradores: quita del Chromium de
    las pruebas lo que esa versión no tiene). Se encontró y arregló: las **cúpulas del botón aplastadas** (`aspect-ratio`
    es de Chrome 88), la **pregunta sin espacios** y todo pegado (`gap` en flex es de Chrome 84), la **pantalla del botón
    en negro desde la segunda vez** (sin `getAnimations` no se cancelaba la cortinilla con `fill:'forwards'`), la
    **manecilla del reloj quieta** y «¡SE ADELANTÓ!» chueco (`rotate`/`scale`/`translate` sueltos son de Chrome 104).
    Los arreglos: en `errbox.js` (solo actúan en navegadores sin esas cosas) se imitan `aspect-ratio` (alto = ancho ÷
    proporción, leyendo las reglas del `<style>`), el `gap` de flex (márgenes) y `getAnimations` (anota lo hecho con
    `animate()`); en `lab3.css` un bloque `@supports not (rotate:0deg)` con lo mismo en `transform`, y `rotTo()` en
    `lab3.js`. **Para lo nuevo**: si usas `rotate:`/`scale:`/`translate:` sueltos, pon su respaldo en un
    `@supports not (rotate:0deg)`; `color-mix()` siempre con un color normal antes; `inset` y `dvh` los arregla `build.py`.
  - **Teles nuevas con efectos completos** (9 dic 2026, lo pidió el dueño: «mi tele es una Samsung nueva y debería ver los efectos
    completos»). Antes `errbox.js` ponía `tvlow` y `lite-auto=1` a **toda** tele (aunque fuera nueva) y así se quedaba para siempre;
    además «Modo ligero: No» en Ajustes no servía en las teles (muchos efectos miran `tvlow`). Ahora: **`tv`** = es una tele (solo
    cambia acomodo y red: `j_big.js` no la achica, `j_cel.js` manda la vista cada 150 ms) y **`tvlow`** = tele o navegador **viejo**
    (Chromium menor que 88, o una tele de la que no se sabe la versión): modo ligero siempre, como antes. La versión sale de
    `Chrome/NN` o, en las Samsung (Tizen, no traen «Chrome/»), de `…like Gecko) 94.0.4606.31/7.0 TV Safari` (Tizen 6.5 = 85,
    7.0 = 94, 8.0 = 108, 9.0 = 120: **Samsung de 2023 en adelante va completa**). `window.__tvInf = {tv,v,old}`. `lite-v=2`: una
    sola vez se le borra a las teles nuevas el `lite-auto` que les dejó la regla de antes. Si una tele nueva se traba, el vigilante
    `liteWatch` (`avatars.js`) la pasa a ligero con el aviso «🐢 … Quitarlo» (en tele basta 1 ventana de 4 s, sin contar los
    primeros 8 s; se mide por tiempo en cuadros de más de 34 ms, así una que va a 2 cuadros por segundo también cuenta). El
    registro de red de la sala dice qué lleva esa pantalla (`scrMode()` en `nethost.js`: «Esta pantalla: tele (Chromium 94) ·
    efectos completos» o «modo ligero (iba lenta)» o «(tele o navegador viejo)»). Prueba: `ttvlite`.

## Cómo está armado
- `index.html` + `app.js` (+ `app.css`): app del **celular** (unirse, botón, perfil, tienda, logros, chat). El código va
  dentro de un bloque `{ … }`: lo nuevo se pega antes de `window.__bt={H,P,WP,UPD,updCheck,AD};\n}`.
  - **Celular nuevo** (rediseño «Rosa mexicano»): `#v-home` tiene dos pestañas, `#hinicio` y `#hjugar` (`homeTab()`,
    `HTAB`), y abajo la barra `#tabbar` (está fuera de `#v-home` y solo se ve con `body[data-v=home]`; `show()` pone
    `data-v`). Tienda (`#shop`) y Perfil (`#prof`) son páginas completas encima; `navSync()` marca la pestaña. Desde «Retos»
    la barra tiene 5 botones: Inicio, Jugar, **Retos** (en medio, más grande, con globito `#tbretn`; abre `#dia` de
    `diario.js`), Tienda y Perfil (ver «Retos y pase del mes»). El perfil
    tiene pestañas (`ptabSet()`, `[data-ptab=p|v|l]`; `data-prof="v"` o `"l"` abre directo esa): **para tocar algo del
    vestidor (`#profeq`) primero hay que abrir `[data-ptab=v]` y luego su casilla `#vslots [data-vcat=G]`** (v75; las pruebas
    ya lo hacen). El vestidor tiene 10 secciones
    (Animalito, Título, Aura, Piel, Accesorio, Fondo, Caballo, Letras, Burbuja, Celebración), más «Mi tarjeta» y «Poder»
    (efectos en la tele, ver «Efectos especiales»): lo que tienes se escoge
    (`data-g`/`data-v`; `g=av` cambia el animalito) y lo que te falta sale con candado (`.prof-chip.lk`, sin `data-g`;
    al tocarlo dice de dónde sale con `cosOrigin()`). Los premios de temporada (`tp:1`) llevan su explicación a la vista
    (`.lkn`). Los animalitos secretos siguen escondidos hasta descubrirlos. La tienda pone el destacado
    en la vitrina y los demás en estantes de 3 (`shopDraw()`); las colecciones son un álbum (`colDraw()`). Escáner del
    QR: `scanOpen()` (lector de códigos del navegador; si no hay, explica usar la cámara). Estilos nuevos al final de
    `app.css` (variables `--card`, `--card2`, `--tq`, `--line`, `--navh`).
- `juego.html` y `ver.html` **se generan**: no los edites a mano. Fuentes en `fuente/juego/` (`j_*.js`, `body.html`,
  `juego.css`…). Orden de `j_*.js` en `build.py`; ojo con usar un `const` de un archivo posterior al cargar (TDZ).
- Compartidos por celular y pantalla: `avatars.js`, `logros.js`, `auras.js`, `tienda.js`, `flash_ui.js`, `cfmq.js`, `nube.js`.
- **Animalitos** (v73, `avatars.js`): los 25 (17 normales, Potranca y kaiju secretos, Chispita del logro «Travieso» y 5 de la
  tienda) más el kaiju «Lava» de temporada (`lava`, `tp:1`, vector calcado de Gemini; ver Entrega 3) están en `AV1`
  en el estilo 1 «Caricatura suave» (la Potranca, desde la v75, es la chica caballo
  aprobada: gris, melena ondulada; el secreto kaiju se cambió por el cacomixtle), dibujados en 200×200: `{bg, deco, art}` (`deco` = adornos
  del fondo, no salen si traes un fondo de la tienda). `avBox()` arma la placa (color o fondo, adornos, el animalito a
  0.6 recortado al círculo, borde blanco y accesorio) y `avComp()` (`tienda.js`) le pone piel/accesorio/fondo y un número
  a los id que empiezan con «fg-» (por eso los id de recortes son `fg-` + solo letras). Las animaciones (`<animate…/>`,
  kaiju y Chispita) se quitan en modo ligero (`avArt()`). La Potranca lleva su camiseta con el «1» (pista del acertijo
  del sol). Para dibujar uno nuevo: helpers `e1`/`eI` (ojos), `ck` (chapitas), `sh` (brillo), `blob` (forma con sombra
  recortada y contorno), `body` (cuerpecito). Prueba: `tani`.
- **Auras nuevas** (v71, `auras.js`): las 18 aprobadas (rareza mítica y secreta, los 9 míticos, los 5 secretos, «Imparable»
  y «Mata gigantes») se arman al cargar como imágenes SVG animadas (solo SMIL) en dos capas: `::before` atrás del
  animalito y `::after` enfrente (160 % del animalito; dic 2026: **ya sin el circulito con el emoji**, el «mini icono», lo pidió el dueño: `--auE` ya no se pone, ni el `::after` de `LGAU` ni el de las auras de la tienda). Usan variables CSS (`--auB`,
  `--auF`, `--auE` y las quietas `--auBs`/`--auFs` para `.lite`, hechas quitando las animaciones). `auraCls()` les pone
  la clase `auv` (si `window.AUV` las trae); en chiquito (chat, sala, `#me`) van sin emoji y en los puntitos del
  vestidor solo la capa de atrás con el centro oscuro. Las demás auras (otras rarezas, legendarias, tienda) siguen con
  su CSS de siempre. Para agregar una: dibujo en `AU` de `auras.js` (mismo formato que las muestras) y su lista
  (`MIT`/`SEC`/`LEG`). Las auras de la tienda o de temporada que se dibujan así llevan `shop:1` (clase `.aus-<id>`,
  llave `'s:<id>'` en `AUV`; `auraCls` en `logros.js`): hoy solo `AU.kaiju` «Anillo de magma» (v80: anillo de lava
  que corre, rayos morados y cristales de ámbar; la textura va adentro como `LVT`, la pone `fuente/kaiju/aura_tex.py`,
  porque una imagen SVG no puede cargar archivos de fuera). Prueba: `taura` (20 auras).
- Preguntas: `fuente/juego/preguntas_base.json` + `alias_old.txt` + `nuevas*.txt` (formato
  `Pregunta || Respuesta:puntos:otras,formas | …`, puntos de mayor a menor, suma ≤ 100, mínimo 5 respuestas)
  + `nucleo.txt` + `arreglos.txt` − `quitar.txt` → `merge.py` → `preguntas.json`.
  `nuevas9_gamer.txt` y `gamer.txt` = categoría anime/videojuegos (se apaga en Ajustes).
  Validar un archivo: `python3 fuente/juego/valq.py fuente/juego/nuevasN.txt`.
  Desde dic 2026: `cambios.txt` (al final del armado) cambia todas las respuestas de una pregunta con
  `Pregunta || R:p:formas | …` o le agrega formas a una respuesta con `Pregunta ## i ## forma1,forma2` (i empieza en 0), y
  `relampago.txt` (mismo formato que `nuevas*.txt`) son las preguntas cortas de la **Ronda Relámpago** (van en `f` de
  `preguntas.json`). Prueba del comparador: `node fuente/juego/test_match.js` (errores de dedo, respuestas de otras
  preguntas que no deben contar, casos reales —van por el texto de la pregunta: si una ya no está, avisa— y los casos de la
  Ronda Relámpago). Revisión del banco de dic 2026: `nuevas10.txt` (preguntas nuevas), `cambios.txt` y `quitar.txt` (repetidas).
- **Ronda Relámpago** (`fuente/juego/j_flash.js`, dibujo en `flash_ui.js`, celular en `app.js` `flp…`, desde la pantalla
  `meFl…` en `j_me.js`). Dic 2026: el comparador es más flexible que en la ronda normal (`mLoose` en `j_match.js`:
  muletillas, palabras cortadas, más errores de dedo, números con letra y solo una parte de la respuesta; si se parece a
  varias gana la más parecida). Preguntas (`flPickQs`): primero las de `DB.f`, luego las normales; no repite las que ya
  salieron con el grupo (`grExcl`), las que vio alguien de los que están ni las que usó esa pantalla (`j-flu`), y se anotan
  como vistas (`grSeen` y aviso `q` a los celulares). **«Paso»**: botón `#flpskip` del celular, o escribir «paso»/«yo
  paso»/«pass», o Enter en blanco (`flpIsPaso`/`flIsPaso`; «pasos» sí es respuesta): la pregunta se va al final
  (`FLP.ord`) y, si alcanza el tiempo, vuelve a salir con «La pasaste: ¡otra vez!»; el celular avisa `{t:'flp',i}` y la
  tele lo anota (`FL.pz`, `FL.got`), enseña «⏭ ¡PASO!» junto al nombre y el puntito con aro naranja, y al destapar dice
  «(pasó y no le alcanzó)». Si la tele vuelve a mandar la tanda (reconexión), manda `got` y el celular sigue donde iba.
  Prueba: `tflp`.
- Red: el juego manda mensajes por «temas» tipo MQTT. Primero el **servidor propio** (`cfmq.js`, `CFURL`) y si falla
  los servidores públicos (Paho). Además conexión directa WebRTC entre pantalla y celulares cuando se puede.
- **Grupos** (Familia / Amigos): temporada, tabla de siempre, salón de la fama, historial, preguntas vistas y encuestas
  son por grupo y se sincronizan cifrados entre pantallas (`nube.js` + `fuente/juego/j_temp.js`, `j_enc.js`).
- **Perfil en varios aparatos** (`nube.js`, `psSaved/psMerge`): cada aparato guarda su parte y se suman.
  Desde la v60 **todos** los perfiles con nombre tienen copia en la nube (cifrada con su código; `nubeAuto()` en `app.js`)
  y el servidor guarda ese código en la cuenta (`/cuenta/nube`).
- **Rescate de perfil** (v60; por ejemplo, alguien jugaba en modo incógnito y se le borró todo): en Mi perfil →
  «Recuperar mi perfil» pide con su nombre de antes (`/cuenta/rescate`); el creador lo aprueba en persona desde su
  panel (Mi perfil, solo con el modo creador; `/cuenta/rescates` y `/cuenta/rescate-ok`, con fichas de vuelta) y el
  aparato nuevo recibe la cuenta con llave nueva y su copia de la nube (o, si no tenía, sus logros y partidas del
  conteo). Avisos (`avisos()` en `app.js`): modo incógnito y, en iPhone sin la app instalada, agregar a inicio.
  Tras un rescate, la llave buena de la cuenta es la más nueva (`akt` en las partes del perfil, `psMerge` en `nube.js`).
  Dic 2026: tras un rescate, las misiones y el pase cuentan desde ese momento (`__diaRebase()` en `diario.js`, lo llaman
  `rescApply` y, 2 min después, lo que llegue de la nube en `PSHOOK.changed`; `RESCT`): antes, los contadores viejos que
  llegaban de golpe cobraban solas las misiones del día, de la semana y niveles del pase (lo encontró `tresc`).
- **Regalar fichas** (v61): en el panel del creador, por nombre (`/cuenta/regalo`); el celular las cobra al abrir el
  juego y cada 5 min (`regalos()` en `app.js`, `/cuenta/regalos`; se borran al cobrarlas).
- **Dar logros a mano** (v62): en el panel del creador, «Ver qué tiene» (`/cuenta/jugador`: logros y partidas que sabe
  el servidor) y «Dar logros» con dos toques (`/cuenta/darlogros`); llegan sin fichas con los regalos. El servidor solo
  entrega logros a celulares que mandan `lg` (v62+); a los viejos se los guarda.
- **Servidor propio** (`servidor/src/index.js`): Durable Object `Relevo` (relevo de mensajes + mensajes retenidos
  guardados) y `Cuentas` (nombres únicos, PIN con sal, aprobar aparatos nuevos, y `/cuenta/censo`: cuántos jugadores
  tienen cada logro, solo números). Se publica solo con `.github/workflows/servidor.yml` al cambiar `servidor/`
  (usa los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`).
- **Logros** (`logros.js`): 68 logros (8 com, 10 poc, 11 rar, 9 epi, 12 leg, 11 mit, 7 sec; los 11 de pareja y clasificatoria
  desde dic 2026, ver «Logros de dupla»). Los secretos traen historia (`hi`).
  Rareza que se ajusta sola: `RADJ`/`lgR()` con el conteo del servidor (solo baja, máx. 2 escalones, ver `RCAP`/`RMIN`).
  Cada perfil guarda `achr` (rareza con la que sacó cada logro: se queda con sus cosméticos) y `achc` (hasta dónde ya se
  le compensó). Si cambias un logro de rareza a mano, ponlo en `OLDR` para que se compense a quien ya lo tenía.
  `cosOrigin()` dice de dónde sale cada cosmético (vestidor, animalitos y tienda). Un logro nuevo necesita su contador en
  `app.js` (`onPe`/`pfRes`) **y** en `fuente/juego/j_me.js` (`__mePe`/`meRes`), y si es legendario o más, su aura en `LGAU`
  y sus letras en `WRIN` (`lg<id>`; el id solo con letras minúsculas) **y su título con efecto** (abajo). Contadores que comparten celular y pantalla:
  `lgCount()` (avisos `spin`, `duel` y `bzrun` de la pantalla) y `lgPhoto()` (ganar el botón en foto final) en `logros.js`.
  Premios de logros que son cosas de la tienda (fondos, celebraciones…): pieza en `SHOP` con `ns:1,lg:'<id>'`; se tiene
  con solo tener el logro (`own()` en `app.js`) y con candado dice de qué logro sale. Caballos: en `HORSES` con `lg`.
  - **Títulos con efecto propio** (dic 2026, ✅ aprobados y publicados en la v96; demo `fuente/rediseno/titulos2/`,
    video `titulos2.mp4` con `grabar.py`): cada logro legendario, mítico o secreto trae el suyo, con el tema de su logro y
    de su aura (legendario = su tema y un movimiento · mítico = dos capas y partículas · secreto = una historia corta).
    `titCls(id)` da ` tit-x tx<r> tx-<id>` (r = la rareza de HOY, `lgR`: si bajó, `.tx4`/`.tx5` le quitan capas; si bajó de
    legendario, título normal). `titH(id,texto,chiquito)` arma lo de adentro (`TXL` en `logros.js` dice qué adornos lleva y
    si va letra por letra): `<t-w>` con la palabra (su letra de verdad es el CONTORNO y una copia `::after` el RELLENO con
    degradado, así se lee limpio en grande y en chiquito), `<t-l>` por letra y adornos `<t-d>` vacíos (el `textContent` no
    cambia y las «» van afuera; con letra por letra, cada palabra va en un `<t-g>` que no se parte). `titSet(el,id,texto,chiquito)`
    lo pone solo si cambió (para que no se reinicie) y `titFit(el,ancho)` le achica la letra (hasta 62 %) si no cabe: lo usan
    la sala, el vestidor y la presentación (`shEl` en `j_show.js`; mide sin la escala del escenario). Estilos al
    final de los de títulos en `cmd.css` (`.tx-<id>`, variables `--xo` contorno, `--xg` relleno, `--xh` brillo, `--pl`
    y `--pr` espacio a los lados, para que la copia quede encima); en `.lite`, `.tvlow` y «menos movimiento» todo quieto en su pose. Dónde se usan: perfil
    (`#proftt`) y vestidor (`#vstt`) en grande; en chiquito tu barra (`#me`), el inicio (`#hitt`), «Mi tarjeta», el probador
    (`vest2.js`), la sala de la tele (`j_sala.js`), quien contesta (`sayTi`), la presentación (`presCard`, grande con 1 fila)
    y el final (`j_show.js`; `presP` manda `tid`). Donde el renglón recorta (`overflow:hidden`) se le da espacio arriba
    con `padding-top` y `margin-top` negativo (app.css y juego.css). Un logro legendario nuevo necesita su entrada en `TXL`
    y su `.tx-<id>`. Los títulos de la tienda siguen con `.tit-leg/.tit-mit/.tit-sec` o su clase propia. Prueba: `ttit`.
  - v68 (pedazo A): la pantalla avisa `spin` a quien avienta la ruleta (`wSpinFx` en `j_wheel.js`), `duel` a los dos del
    Cara a cara (`caraPe()` en `j_cara.js`; `giant` si le ganó al campeón de la temporada, `__tempChamp`) y `bzrun`
    con los botones seguidos de la partida (`G.st.bzr` en `j_stats.js`, solo con ronda en curso). Ojo con los perfiles en
    varios aparatos (`nube.js`): los contadores de `c` se **suman** entre aparatos; las rachas «la mejor» van en `PSMX`
    (se queda la más alta) y lo que va en curso fuera de `c` (como `p.drun`, la racha de duelos).
  - v69 (pedazo B): `lgVal(p,l)` dice cuánto lleva cada logro: contador `k`, cuántas cosas distintas (`set`: `grp` grupos
    jugados, `tms` meses jugados, `tp` temporadas con premio) o una cuenta (`f`, p. ej. `lgCamps()`: meses seguidos en 1er
    lugar). `grp` y `tms` los llena `lgGame()` con lo que manda la pantalla al terminar la partida (`gend` con `grp` y `m`)
    y se juntan entre aparatos (`PSSETS`). La Ronda Relámpago manda `all1` en `fm` («Mente de cien», `j_flash.js`).

## Herramientas de diseño y animación (9 dic 2026, las pidió el dueño; GSAP y Algorithmic Art, ese mismo día)
Van **solo en este proyecto** (no son globales) y cargan solas en cada chat nuevo: `.claude/skills/` (una carpeta por
herramienta), `.claude/agents/impeccable-*.md` y `.claude/settings.json`. Son copias fijas, revisadas antes de instalarlas
(licencia libre, sin datos personales, sin nada que mande datos). Para actualizarlas: bajar otra vez su repositorio,
revisarlo y volver a copiar. Úsalas para **revisar y pulir**; lo que manda sigue siendo este archivo: el diseño aprobado
(«Rosa mexicano», animalitos estilo 1, los sets ya aprobados), «Arte provisional», «Demo rápida primero» y Chrome 79.
- **Frontend Design** (`frontend-design`, oficial de Anthropic, Apache 2.0): consejos para que lo nuevo tenga personalidad y
  no se vea genérico. Aquí no se inventa un estilo nuevo: se sigue el aprobado, y lo visual nuevo va con demo.
- **Animación de Emil Kowalski** (MIT): `emil-design-eng` (la principal), `animate` (hacer una animación paso a paso),
  `review-animations` (revisión estricta; solo si se pide: `/review-animations`), `improve-animations` (revisa todas y hace
  un plan), `find-animation-opportunities`, `choreograph` (varias cosas que se mueven juntas), `animation-performance`
  (que no se trabe), `animation-vocabulary` (el nombre de cada efecto) e `interrupt-ui` (que no brinque si se interrumpe).
  No se instalaron `remove-animations` (quita animaciones) ni las de React Native, Swift, librerías y demás.
  **Regla del dueño**: sirven para pulir curvas, fluidez, que no brinque y que no se trabe, pero **nunca se recorta la
  duración** de entradas, poderes, efectos de sets, vitrina, presentación ni final: son de juego, no de app (sus reglas de
  «menos de 300 ms» valen para botones y menús). Nada de librerías nuevas: todo es JS sin librerías para teles viejas.
- **Impeccable** (`impeccable`, de Paul Bakaus, Apache 2.0, v4.13.1): `/impeccable audit`, `critique`, `layout`, `adapt` y
  `polish` para revisar que el celular no se vea chueco ni encimado (revisar a 320, 390 y 412 de ancho). Va **sin sus
  hooks** (revisaría cada archivo editado y cada fin de turno: mucho ruido con los archivos del juego) y con sus datos
  anónimos apagados (`.impeccable/config.json` con `"telemetry": false` e `IMPECCABLE_NO_TELEMETRY=1`). Su motor es un
  programa que se baja de GitHub la primera vez (versión fija, revisada con la huella de `scripts/engine-checksums.txt`):
  el 9 dic 2026 la revisión de seguridad de este entorno **no dejó correrlo**, así que se usa en su modo «sin motor» (sus
  guías + capturas con Playwright). Si el dueño da permiso: `.claude/skills/impeccable/scripts/impeccable detect
  http://127.0.0.1:8790/index.html`. No crear `PRODUCT.md` ni `DESIGN.md` en la raíz sin preguntar: la guía es este archivo.
- **GSAP** (las oficiales de GreenSock, `greensock/gsap-skills`, MIT, copiadas del commit `aed9cfd`): `gsap-timeline` (la
  principal: líneas de tiempo con etiquetas y «posiciones» para ordenar qué se mueve cuándo), `gsap-core` (curvas, escalonado),
  `gsap-performance`, `gsap-utils` (`mapRange`, `random`, `snap`, `distribute`…) y `gsap-plugins` (ideas de SplitText, DrawSVG,
  MotionPath, CustomEase). No se instalaron las de React, frameworks ni ScrollTrigger (aquí no hay nada de eso). **Sirven para
  PLANEAR la coreografía** (escribir la línea de tiempo de un efecto: qué empieza en 0, qué en «remate−0.2 s»…); **el código se
  escribe sin la librería**, con lo de siempre (`Tm(ms,…)`, `kA`/`animate()`, los relojes de `ENT`/`kNow`). Se revisó (9 dic 2026):
  la librería (`gsap` 3.15.1) sí se puede leer en Chrome 79 (sin sintaxis nueva; lo único nuevo de SplitText va con respaldo), pero
  **no se mete al juego**: mueve las cosas desde JavaScript en cada cuadro (en una tele lenta se traba más que `animate()`/CSS, que el
  navegador mueve aparte), pesa 73 KB, no sigue el reloj de las entradas que congela «Atemporal» y la regla es «nada de librerías».
  Ojo: `gsap-core` dice «recomienda GSAP»; aquí no.
- **Algorithmic Art** (`algorithmic-art` de `anthropics/skills`, Apache 2.0, copiada del commit `c82f95b`): ideas para efectos
  generados con números al azar con semilla: estática, partículas, estelas, rejillas, ruido y «campos de flujo». Está hecha para
  obras sueltas con p5.js y el estilo de Anthropic: **en el juego no se usa su plantilla ni p5**; se toma el algoritmo y se escribe en
  canvas sin librerías, con los colores del set, y se prueba en la carpeta de borradores (su `templates/viewer.html`, si se abre,
  baja p5.js de cdnjs y dos tipos de letra de Google; no manda datos de nadie). Nada de su «filosofía» `.md` en el repo.
- Con todas sigue valiendo: **no se acorta la duración de entradas, poderes ni efectos de sets**, aunque alguna guía lo sugiera.
- **Nano Banana (imágenes con Gemini)**: **pendiente, no instalado** (el dueño pidió explicación antes). Opción escogida:
  la extensión oficial de Google (`gemini-cli-extensions/nanobanana`, Apache 2.0) como servidor MCP. La llave va como
  secreto de red del entorno «100-familiares» para `generativelanguage.googleapis.com` (encabezado `x-goog-api-key`):
  nunca en el repo ni en el chat. Ojo (dic 2026): sacar la llave es gratis, pero **en la API los modelos de imagen no tienen
  nivel gratis**: solo hacen imágenes con la facturación activada (unos 0.04 a 0.07 dólares por imagen). Lo gratis sigue
  siendo la app de Gemini, como hasta ahora (kaijus, burrito).

## Armar, probar y publicar
1. Cambia fuentes. Si tocaste preguntas: `python3 fuente/juego/merge.py`.
2. Arma: `python3 fuente/juego/build.py` (escribe `juego.html` y `ver.html` en la raíz).
3. Pruebas (Python + Playwright + Chrome; node para el servidor de mensajes de prueba):
   - Una vez: `pip install playwright==<la versión del Playwright de node que ya trae la máquina>` (para usar su Chrome)
     y `(cd fuente/pruebas/broker && npm install)`.
   - `fuente/pruebas/servidores.sh` (página en 127.0.0.1:8790 y mensajes en 8883).
   - Una prueba: `CHROME=<ruta de chrome, opcional> python3 fuente/pruebas/tf4.py`. No hace falta ningún PIN: cada prueba
     hace `from pinprueba import PIN,CRE` (PIN y código de prueba) y con eso todos sus navegadores ya traen el cambio.
     Las pruebas nuevas deben empezar igual.
     Desde la v75 el celular tiene la animación al abrir (1.4 s): si una prueba depende de que los celulares se unan
     rápido, que la tele «toque» primero (`await g.dispatch_event('body','pointerdown')`) para quitar el aviso del sonido.
     Falla si imprime `NO PASÓ`, `MAL`, `Traceback` o `errores [...]` con algo dentro.
   - Todas (~60 min): `fuente/pruebas/correr_todas.sh` (desde dic 2026 también cuenta como falla una línea que empieza con `MAL `).
   - Las de servidor propio (`tacc`, `tcf`, `tcf2`, `trar`, `tgrp`, `tresc`, `tpin`), con datos limpios:
     `cd servidor && rm -rf .wrangler/state && npx wrangler dev -c wrangler.local.toml --port 8787 --var ARRANQUE_KH:<la huella que imprime tpin>`
     (desde la v94 con `-c wrangler.local.toml`: el `wrangler.toml` trae la IA de Cloudflare, que en local no arranca sin la llave);
     las pruebas ponen `localStorage cf-local=1`. Sin `cf-local` las pruebas no mandan el conteo de logros al servidor de verdad.
4. Publica: sube la versión en `sw.js` (`const V='botones-vNN'`), en `version.js` y en `version.txt` (sin salto de línea), y
   agrega la novedad arriba en `news.js` (`NEWS[0].v` debe ser igual a esa versión). **Después de subir la versión vuelve
   a correr `build.py`**: `juego.html` y `ver.html` llevan la versión adentro y, si se quedan con la vieja, la tele cree
   que siempre hay versión nueva y se recarga sola sin parar (pasó en v66 y v67: cada recarga sacaba a los celulares
   de la partida). Desde entonces hay un seguro (`updTried()` en `j_upd.js` y `app.js`): si ya se recargó por esa
   versión y sigue igual, no lo vuelve a intentar en 15 min. **Antes de publicar revisa que
   `version.txt` diga la versión real**: si se sube otra cosa (como el `botones-prueba` de las pruebas), los celulares
   se recargan solos sin parar. Commit con el autor de arriba y push a `main`. GitHub Pages publica solo.

## Lo que sigue (lo pidió el dueño, en este orden: primero lo que molesta, al final lo estético)
1. **Logros, rarezas y cosméticos**
   - ✅ v54: cada cosmético dice su origen; 40 logros con las rarezas pedidas; conteo automático que baja de rareza lo
     fácil y compensa. (Falta: la «mejor animación» de los secretos va con el rediseño de auras del punto 4.)
   - ✅ v55: títulos con efectos desde legendario (`.tit-leg/.tit-mit/.tit-sec` en `cmd.css`; también junto al nombre de
     quien contesta; dic 2026: los de logros ya traen cada uno el suyo, ver «Títulos con efecto propio»), cada estilo de letras con su propia entrada (`WRIN`/`wrIn()` en `logros.js`; unas letras nuevas
     necesitan su entrada ahí) y el globo de «está escribiendo» con la burbuja del jugador (`#saytb`).
   - ✅ v57: set de temporada «Kaiju volcán» (`TPSET`/`tpSetGive` en `tienda.js`; piezas `ns:1,tp:1` en `SHOP`; estilos en
     `cmd.css`; celebración `ce_kaiju`), animalito mítico «Chispita» (del logro `travieso`; los animalitos con `lg` salen
     al tener ese logro) y caballo «Daitaku Helios» (logro `helios` con `pasos`: acertijo de 3 pasos en `helStep()` de
     `app.js`; `HORSES` con `lg`). Logros: 42 (5 com, 6 poc, 6 rar, 5 epi, 9 leg, 7 mit, 4 sec).
   - ✅ v56: el PIN del anfitrión y el código del creador los revisa el servidor propio (ver «Reglas del dueño»); ya
     tienen valores nuevos (los viejos quedaron en el historial de git y ya no sirven).
2. ✅ v58: **modo «Cara a cara»** (`fuente/juego/j_cara.js`, `CFG.cara`; solo pueden tocar los dos de `NH.only`; la
   fase de la ronda es `cara` y fallar ahí no cuenta ✕; `G.caraN` lleva la rotación) y **botón parejo** (`BZ_TACTIL` y
   `bzComp()` en `cfmq.js`: a mouse/teclado se les suman 60 ms; el ¡YA! cuenta desde que se pinta). Si en la vida real
   todavía gana siempre la pantalla, ajustar `BZ_TACTIL` (o mirar el registro de red de la sala).
3. ✅ v59: **«rompe ruletas»** ~1 de cada 35 partidas: además de romperla con 4000 °/s o más, un súper giro a veces la
   rompe (`wLvDecide()` y `BRK` en `j_wheel.js`; cuenta por pantalla en `j-brk`: partidas desde la última, partidas y
   súper giros en total; nunca antes de 10 partidas y a las 50 el siguiente súper giro la rompe). Prueba: `tbrk`.
4. **Rediseño** (primero mandar **muestras en imagen** para aprobar):
   barra de navegación abajo en el celular (Inicio, Jugar, Tienda, Perfil); perfil con pestañas (Mi perfil / Vestidor /
   Logros); tienda tipo vitrina con colecciones como álbum; inicio con tarjetas grandes; tablero, botón tipo arcade, reloj,
   ruleta y **carrera de caballos** rehechos (aura como estela, galope, foto final); auras secretas y míticas mucho más
   trabajadas; **todos los animales** rediseñados (mandar 3 estilos de muestra con 4 animales cada uno para escoger).
   - ✅ **Muestras aprobadas** (nov 2026). Están en `fuente/rediseno/` (no son parte del juego; se ven sirviendo la raíz
     del repo, p. ej. `fuente/rediseno/pantalla.html?h=tv`). Úsalas como guía de dibujo y colores:
     - **Celular**: la paleta «Rosa mexicano» (`celular.html?t=c`; las opciones 1, 2, 4, 5 y 6 se descartaron): fondo
       morado oscuro `#1a0b24` con luces rosa y turquesa, tarjetas `#2a1238`/`#35184a`, rosa mexicano `#ff2d8a`
       (botones y lo activo), turquesa `#1fd1c1`, amarillo cempasúchil `#ffb627` (el «100» del logo), letra `#fff5f8`.
       Diseño: barra abajo, inicio con tarjetas grandes, Jugar (QR + código en cuadros grandes), tienda con vitrina del
       día + estantes + álbum de colecciones, perfil con pestañas.
     - **Animalitos**: estilo 1 «Caricatura suave» (`animales.html`, primera fila): contorno de color (un tono oscuro
       del relleno, no negro), sombra de un solo tono abajo a la derecha, brillo arriba a la izquierda, ojos grandes con
       dos brillitos, chapitas, y se les ve el cuerpecito o los hombros. Los estilos 2 y 3 se descartaron.
     - **Kaiju**: «Lava», **Chispita**: «Bengalita», **Daitaku Helios**: la versión con los colores de la corredora
       (ver «Pendiente para el rediseño» abajo; dibujos en `personajes.html`).
     - **Pantalla de juego** (`pantalla.html?h=tv`) y **botón tipo arcade** (`pantalla.html?h=bt`), con estos
       **ajustes que pidió el dueño** (no hace falta otra muestra, solo hacerlos al rehacerlo):
       1. **Ruleta**: todos los números **derechos** (sin girar con la rueda) para que se lean de lejos.
       2. **Botón ganado**: el tiempo en **blanco o con contorno** para que se lea sobre el turquesa.
       3. **Foto final**: lo rosa del hocico de los caballos (la brida) **no debe parecer lengua** (otro color o en otro
          lugar).
       4. **Tablero**: los **iconos (animalitos) de los equipos más grandes** en el marcador.
   - Falta muestra de: **auras secretas y míticas** (mandarla antes de rehacerlas).
   - Orden del trabajo: 1) celular nuevo · 2) pantalla de juego (tablero, reloj, ruleta, botón arcade) · 3) carrera de
     caballos · 4) auras secretas y míticas (con muestra antes) · 5) redibujar los 25 animalitos + kaiju, Chispita y
     Helios · 6) revisión final y publicar.
   - ✅ v63: 1) **Celular nuevo** publicado: paleta «Rosa mexicano»,
     barra abajo, inicio con tarjetas, Jugar con escáner y código en cuadros, tienda con vitrina/estantes/álbum y perfil
     con pestañas. El botón grande del celular (cúpula) se rehace en el paso 2 como botón arcade.
   - ✅ v66: 2) **Pantalla de juego** publicada: los azules de la tele pasaron
     a morados en `style.css`, `lab2.css`, `lab3.css` y `juego.css` (y solo los fondos oscuros en `cmd.css`/`race.css`);
     el diseño nuevo va al final de `fuente/juego/juego.css` («REDISEÑO … paso 2»): marcador con animalitos más grandes,
     pregunta con borde rosa, tablero morado con número rosa y respuestas rosas con puntos dorados, reloj de foquitos
     turquesa (rosas al final) y foquitos del marco rosa/dorado (`BC` en `fuente/game/src/new.js`). **Ruleta con números
     derechos**: ya no se pintan en la rueda; van en una capa (`wLabs()`/`wRot()` en `lab3.js`; en el celular
     `wphLabs()`/`wphRot()` en `app.js`) que gira con la rueda y se endereza con `--wth`. **Botón arcade** del celular:
     `#dome` con foquitos (`.leds`), apagado al esperar, rosa con «¡YA!» (`.capya`) y turquesa hundido con el tiempo en
     blanco con contorno (`#pcapt`) al tocarlo. Respuestas largas del tablero: `flwFit()` en `lab3.js` mide con las letras de verdad y
     las achica (`--k`) para que quepan en un renglón, o en dos si son muy largas.
   - ✅ v67: 3) **Carrera de caballos** publicada: `horseSVG(i,hz,num,vb)` en
     `avatars.js` dibuja el caballo nuevo (de lado, estilo de la muestra) con galope de 4 cuadros (`HLEG`/`HK`; las patas
     del otro lado van un cuadro adelantadas), mantilla del color del equipo (`currentColor`) con el número del carril y
     **brida dorada arriba de la nariz** (ya no rosa junto a la boca). Helios: café con crin azul, mantilla azul con sol,
     botas azules y estrellita. `raceHTML()` pone la clase `au` y `--a1/--a2` en el carril si trae aura (estela con
     chispitas; sin aura, polvito). **Foto final**: `racePhoto()` (si los dos primeros llegan a menos de 25 ms) arma una
     foto con las dos cabezas en la meta, sus tiempos y «¡Por una nariz!». Estilos al final de `race.css`.
   - ✅ v70: seguro contra recargas sin parar (`updTried()`) y pregunta centrada en el celular de quien dirige.
   - ✅ v71: **las 18 auras** en el juego (`auras.js`, ver «Cómo está armado»). Muestra de las 5 nuevas aprobada tal cual.
   - ✅ v72: **cúpulas de la tele al estilo maquinita** (`.l3-leds` con 20 foquitos y `.l3-capya` en `body.html`; estilos
     al final de `fuente/juego/juego.css`): base morada, apagada al esperar, rosa con «¡YA!» y foquitos que parpadean en el
     ¡YA! (`.l3-bz.l3-go`), turquesa hundida con foquitos turquesa la que gana (`.l3-half.win`), gris la que se adelanta.
   - ✅ v73: **paso 5, animalitos en el estilo 1** (ver «Cómo está armado» → Animalitos) + Chispita «Bengalita» y los
     dibujos de los logros nuevos rehechos (fondo «Línea de meta», caballos «Pinto» y «Corona de oro»). Por el PLAN NUEVO,
     el kaiju (animalito y su set) y la celebración «Podio» se quedaron como estaban: cambian en las entregas 1 y 3. La
     Potranca también sigue con su dibujo de antes (el dueño la quiere como chica caballo; ver «Pendiente aparte»).
     Helios ya estaba hecho desde la v67.
   - ⏸️ Lo que quedaba del punto 4 se reacomodó en el **PLAN NUEVO** (sección de abajo). Notas de cómo iba:
     1. **15 logros nuevos** (aprobados; quedarían 57: 7 com, 9 poc, 9 rar, 7 epi, 11 leg, 9 mit, 5 sec). Todos dan su
        título y fichas; los legendarios o más, además su aura, letras y burbuja propias (`LGAU`), más el «extra» que
        diga. Dibujos de los extras: provisionales (anotarlos abajo en «Pendiente para el rediseño»).
        - ✅ **Pedazo A** publicado en la v68 (prueba `tlgn`): com «Primer giro»
          (gira la ruleta por primera vez), com «Mano a mano» (juega tu primer Cara a cara), poc «Ruletero» (gira la
          ruleta 25 veces), poc «Duelista» (gana 3 duelos de Cara a cara), rar «Por una nariz» (gana el botón en una
          foto final; extra: fondo «Línea de meta»), rar «En racha» (gana el botón 3 veces seguidas en una partida),
          epi «Jinete» (gana 5 fotos finales; extra: caballo «Pinto»), leg «Imparable» (gana el botón 5 veces seguidas
          en una partida), leg «Mata gigantes» (gana un Cara a cara contra el campeón de la temporada, el de la corona),
          mit «Muralla» (gana 10 Cara a cara seguidos).
        - ✅ **Pedazo B** publicado en la v69 (prueba `tlgb`): poc «Dos casas» (juega en los dos
          grupos, Familia y Amigos), rar «Temporadista» (juega en 3 temporadas distintas), epi «Podio» (queda entre
          los 3 primeros de una temporada; extra: celebración «Podio»), mit «Bicampeón» (1er lugar de la temporada dos
          meses seguidos; extra: caballo «Corona de oro») y un secreto. **«Dos coronas» se descartó** (ser campeón en
          los dos grupos: casi solo el dueño juega en los dos, no era justo). En su lugar (✅ aprobado por el
          dueño): sec **«Mente de cien»**: en la Ronda Relámpago, que todas tus respuestas sean la
          número 1. Historia: «Dicen que cuando se levantaron las encuestas de este juego hubo alguien que contestó
          igualito que la mayoría en todas las preguntas. Nunca se supo quién fue. Si en la Ronda Relámpago todas tus
          respuestas son la número 1, a lo mejor eras tú.»
     2. ✅ **Auras** (paso 4, publicadas en la v71): muestra de las 5 auras nuevas **aprobada tal cual**: «Racha de fuego» (Imparable, leg: aro de fuego y 5 botoncitos que se prenden), «Corona que cae»
        (Mata gigantes, leg: piedrita de resortera que tumba la corona), «Muralla de piedra» (Muralla, mit: ladrillos con
        almenas, bolas de fuego que rebotan y 10 piedras doradas), «Doble corona» (Bicampeón, mit: laureles, moño rosa y
        dos coronitas) y «Cien dijeron» (Mente de cien, sec: 100 puntitos que prende un «#1» y 5 «#1» que salen
        disparados). Ya aprobadas, poner las 18 en el juego.
        Son las auras de rareza `aura-mit`/`aura-sec` (`cmd.css`) y las auras propias de los logros míticos y secretos
        (`LGAU` en `logros.js`, clases `aul-…`), con la «mejor animación» de los secretos (pendiente desde la v54).
        - ✅ **Muestra de las 13 aprobada tal cual** (dic 2026). La muestra: `fuente/rediseno/auras.html` (hoja con
          3 secciones; `?v=mit` y `?v=sec` es el acomodo de los videos). 13 auras: rareza mítica «Arcoíris con cometa»,
          rareza secreta «Eclipse rojo»; míticos: rompe «Ruleta que truena», invicto «Escudo de racha», perfecto
          «Círculo perfecto», gente «Ola de aplausos», remontada «Despegue», luz «Estela de luz», travieso «Bengalita»;
          secretos (la mejor animación): gemelos «Espejo», tigres «Zarpazo» (3 zarpazos a 0.333 s), filo «Último
          segundo», destino «Rueda del destino». Cada aura = SVG de atrás + animalito + SVG de enfrente (viewBox
          `-60 -60 320 320`, 160 % del animalito), **solo animaciones SMIL** (sirven dentro de una imagen y en Chrome 79)
          y brillos con degradados (sin desenfoque, más ligero). Idea para hacerlas en el juego: cada aura como imagen
          SVG animada en `::before`/`::after` (versión quieta para `.lite`), conservando los colores de `LGAU` y el emoji.
     3. **Cúpulas del botón en la tele al estilo maquinita**: en la pantalla grande, cuando tocan el botón, siguen las
        cúpulas grandes de antes (una por equipo, detrás de la tarjeta de la carrera). Pasarlas al estilo del botón arcade
        del celular (foquitos alrededor, rosa en el ¡YA!, turquesa al ganar). El dueño ya dijo que sí a hacerlo.
     4. Paso 5: redibujar los 25 animalitos (estilo 1) + kaiju «Lava», Chispita «Bengalita» y Helios.
     5. Paso 6: revisión final (todas las pruebas, teles viejas, modo ligero) y publicar.
5. Conexión: si alguien sigue viendo mucho ping, revisar con el registro de red de la sala (tocar el estado de conexión).

## PLAN GRANDE (5 dic 2026, noche) — ESTE ES EL QUE MANDA AHORA
Lo pidió el dueño para trabajar toda la madrugada y la mañana sin detenerse (antes del reinicio semanal del límite).
**Reglas de esta tanda** (además de las de siempre):
- No esperar al dueño: las decisiones chicas se toman y se anotan aquí («Decisiones de la noche», abajo).
- Si algo falla: máximo 3 intentos; si no sale, se anota en «Lo que falló» y se sigue con lo siguiente.
- Guardar (commit y push) en la rama de trabajo al terminar cada parte.
- **Publicar en `main`**: solo arreglos técnicos que pasen la ronda completa de pruebas. **Todo lo visual nuevo se queda
  en la rama** con su demo rápida (20 a 30 min máx., sin pulir) para que el dueño lo apruebe.
- Todo con versión simple para teles viejas (Chrome 79) y modo ligero / celulares lentos.
- Nada con derechos de autor: ni voz de un conductor real, ni música del programa real, ni personajes con dueño.
- Al regresar el dueño: resumen corto (qué se terminó, qué se publicó, qué demos esperan su aprobación con capturas o
  video, y qué falló). Las demos de la noche van en `fuente/rediseno/noche/` (capturas y videos).
- Pendiente, no tocar: Dragón del trueno y Polilla de luz siguen en pausa. **minimini.exe conserva su premio viejo**
  hasta que esté la Polilla, y entonces se le cambia.

**Orden de trabajo** (✅ hecho · 🧪 en la rama, demo esperando aprobación · ⏳ a medias · ❌ falló):
**Estado al terminar la noche (6 dic 2026)**: 🧪 todo lo de los puntos 1 a 8 y 10 está hecho como demo en la rama de trabajo
(nada en `main`, todo es visual o cambia el juego y espera su visto bueno; capturas en `fuente/rediseno/noche/`). Falta:
punto 9 (conductor animado: espera su imagen de referencia), logros de dupla y de la clasificatoria (proponer cuáles),
balancear el botón con datos reales (ya se juntan: ver «¿El botón es parejo?») y oír «Las Mañanitas».
✅ **El dueño vio las demos (dic 2026): «todo se ve increíble por ahora»** → todo se publica en la **v86** (la música nueva
prendida de entrada; la voz se queda apagada porque no le gustó).
✅ **v87 (dic 2026, lo pidió el dueño)**: el podio de la temporada sale de la clasificatoria y quien juega desde la pantalla
lleva rango (ver «Clasificatoria» abajo). **Por ahora sin voz ni sonidos de público** (lo decidió el dueño).
✅ **v88 (dic 2026, lo pidió el dueño)**: el vestidor ya no brinca al cambiar de aura y cada cosa trae vista previa 👁
(ver «Vestidor 2» abajo).
✅ **v89 (dic 2026)**: **entrada nueva de las letras «Atemporal»** = la opción A de la demo 2 **sin el reloj** («me encantó
el efecto de la A, quítale los relojes»). `wrAtmIn` en `logros.js` (lo usa `WRIN.creador`): una chispa de luz dorada se
carga (rayitos que le llegan y 2 aros que se cierran), estalla en letras, cristales y engranes, todo se congela en gris
(ondas) y se rebobina: los pedazos regresan al centro y se apagan en un brillo, las letras regresan volteadas con sus
ecos y se clavan; destello y luz final. Efectos en la capa `.atx` (primer hijo de la caja, `z-index:1`: encima de las
fichas de la tele y debajo de las letras, que van con `z-index:2`); se quita sola y regresa el estilo de las letras. Si se
vuelve a llamar en la misma caja (tocarla en el vestidor) cancela lo de antes (`box.__atm`). Mide con `offsetLeft` (no le
afectan la escala ni las animaciones). Dura ~1.3 s más que antes (la tele espera a que acabe para calificar). Historia:
la 1.ª demo (`atm_letras.js`, congeladas en gris) no le gustó; la 2.ª (`atm_letras2.js`: A «El reloj que estalla» y
B «La grieta del tiempo», video `atm_letras2.mp4`) escogió la A sin reloj. Video de la v89: `atm_letras/atm_letras3.mp4`.
✅ **v90 (dic 2026)**: logo nuevo (la J, ver abajo) y **copia en la nube que se puede revisar**. El dueño avisó que en iPhone
quitar la app de la pantalla de inicio **borra sus datos**, así que el icono nuevo en iPhone es **opcional** y el aviso lo dice.
- `nube.js`: `psForce(ms)` guarda ya la copia del perfil y espera a que un servidor la confirme (se le vuelve a pedir lo
  retenido de este aparato con `nubeAsk`; si es justo lo último que subimos, está guardada) → `bt-nubeat` = cuándo. El servidor
  propio no le regresa a uno lo que manda, por eso se pide de vuelta. Al abrir, si a los 5 s no llegó la confirmación, se pide.
- Perfil → «Tu cuenta» → tarjeta «☁️ Copia en la nube» (`#nubecard`, `nubeDraw()`/`nubeNow()` en `app.js`): «✅ Guardada hace…»
  solo si un servidor la confirmó **y** el servidor de cuentas sabe dónde está (`bt-nubeok`, sin eso el rescate no la
  encuentra); botón «Guardar ahora».
- Novedades (`news.js`): un renglón puede ser `{s:texto, ios:1}` (solo iPhone con la app instalada) o `{s, ios:0}` (los demás)
  (`newsList()` en `app.js`); con `nube:1` la app fuerza la copia (`nubeNow`) antes de enseñar el aviso y en iPhone dice cómo
  quedó. Prueba: `tnubeok`.
✅ **v91 (dic 2026, publicada)**: lo que pidió el dueño en su lista de 17 cosas.
- **Elección de comodines** (demo aprobada `fuente/rediseno/v91/comodines.html`; `fuente/juego/j_c2v.js`, estilos `#c2el .cv-…` al
  final de `juego.css`, celular `HX.c2v` en `comodines.js` con `#c2v`/`.c2v-…` en `app.css`): con comodines nuevos o
  clasificatoria, antes de la presentación (envuelve `presRun`) cada quien vota 2 de los 3 de su equipo en 15 s (o «Ya votamos»);
  se cierra antes si todos votaron 2. Se quedan los que votaron todos los que votaron; lo que falte lo decide una ruleta con peso
  por votos (si nadie votó, entre los 3). En la tele votan quien juega desde la pantalla o la pantalla si el equipo no tiene
  celulares. Mientras se vota, `c2Pick` no deja escoger. `localStorage j-c2v=0` la apaga (las pruebas viejas, en `pinprueba.py`).
  Prueba: `tc2v`.
- **Respuestas del tablero** (`flwFit` en `lab3.js`): dos renglones con letra que se lee en vez de achicarse, y se vuelven a medir
  al cambiar de tamaño o aparecer (el juego en vivo del celular). Prueba: `tflw`. **Aura proporcionada** en todas partes: `taura2`.
- **Conexión directa del celular**: ya no se rinde tras 4 intentos (`rtcRetry` en `app.js`) y el registro de red de la sala dice
  por qué va «por servidor» (`rtc-fail` con los tipos de camino que encontró cada lado, `rtcTypes`).
- 📨 **Set «Papupistan»** (diciembre; inspirado en el poder de cámara lenta de cierta serie cyberpunk, **verde**, sin nombres ni
  personajes de ella; el dueño pidió meter al personaje de la serie y se le dijo que no: repo público y personaje con dueño; si quiere
  uno, que sea original con imagen de Gemini). **En la rama, video esperando su visto bueno** (`fuente/rediseno/v91/papu.mp4`,
  lo graba `papu_grabar.py`). Piezas (ids `*_papu`, `set:'papu'` en `SHOP`): burbuja «Pantalla rota» (`.bu-papu`), título
  «Fantasma de Neón» (`.tit-papu`; `titCls` usa la `c` de la pieza de tienda), fondo «Ciudad bajo la lluvia» (`FOND.fo_papu`),
  caballo «Corcel cromado» (`HSKIN.papu`, 4 ecos `.hr-pe` en `raceHTML`, sin estela de aura), entrada «Modo Papupistan»
  (`FXP.papu.ent`, mítica de 2.6 s: la sala en verde y la fila llega corriendo dejando ecos; `CARD.papu` en `tienda.js` es la
  versión chica), aura «Implante de neón» (`AU.papu`), poder `papu_st` «Robo en cámara lenta» (`FXP.papu.st`: el juego en verde,
  las fichas viajan lento al marcador dejando 5 ecos, el tiempo regresa de golpe; mini demo en `pdPlay` de `vest2.js`) y las
  letras `glitch` renombradas «Letras Papupistan» (`wrPapuIn` en `logros.js`: cada letra llega corriendo con 5 ecos de colores).
  (Ya no: ahora es regalo, ver «Sets de regalo» abajo.) **Cómo se ganaba**: `SETCH` en `eventos.js` = cadena de 7 misiones (una nueva cada 3 días desde el 6 de dic.; cuentan desde que
  se abren; lógica `ch…` en `diario.js`, tarjeta en «Hoy», guardado en `PF.mi.ch` y `PF.rw['ch:papu:i']`); del 27 al 31 de dic.
  las piezas 1 a 5 se compran a 1500 🪙; el aura y el poder solo con misiones. `setTxt()` dice de dónde sale cada pieza.
  Sin sonidos (desde la v99 ningún set suena). Prueba: `tpapu` (también `taura`, que ya cuenta 24 auras con la de Caprini y la del pase de Navidad; la versión quieta de las auras quita también `animateMotion`).
  🔁 **Papupistan v2 (dic 2026, lo pidió el dueño: «más fotogramas, alineados, fluidos, como el Sandevistan»)**: los ecos ya no son
  copias rellenas (se amontonaban como un bloque verde) sino **ecos de luz** (`wire()` en `FXP.papu`, `j_fxp.js`: solo contorno de
  color, letras y dibujos teñidos, del aguamarina al amarillo con `EC(u)`). Robo: 12 ecos por ficha dibujan el camino al marcador
  primero y la ficha verde los sigue (cada eco brilla y se apaga al alcanzarlo) soltando los suyos cada 85 ms. Entrada (`entMs` 3000):
  12 ecos desde la izquierda hasta su lugar y la fila los sigue. Caballo: 8 ecos (`.hr-pe.p1-p8`, `hrPe` en `cmd.css`), uno cada 90 ms,
  cada uno congelado en otro paso del galope y de otro color, recortados en la salida (`.hr-lane.hz-pp .hr-go`). Aura `AU.papu` más
  delgada: cada 4.6 s el aro da un tirón de lado a lado y deja 7 ecos de colores (en chiquito se recorta al círculo, como todas). Título
  `ti_papu` = **«Edgerunner»**. La versión chica (`CARD.papu`) y la mini demo del vestidor (`pdPlay`) hacen lo mismo. Video:
  `papu_grabar.py`. ✅ Le encantó («excelentísimo»), con dos cambios:
  🔁 **v3 (dic 2026)**: **letras** (`wrPapuIn` en `logros.js`) con muchos fotogramas: cada letra llega en vertical (una de arriba, la
  siguiente de abajo, para que su columna de ecos no se encime con las de al lado), primero 5 ecos de luz dibujan su camino y la letra
  los sigue soltando un eco cada vez que avanza casi media letra; los ecos van en un lienzo (`canvas` dentro de `.ppx`) con «sellos» de
  cada letra pintados en 8 colores (`EC`), así salen cientos sin trabarse. **Robo** (`FXP.papu.st`): ya no parece que el marcador se
  traga las fichas: la ficha **se queda** (brilla y tiembla) y **proyecta sus fotogramas** hacia el marcador: un frente de luz va dejando
  copias de luz cada `SPD` px (cada vez más chicas, sin meterse al marcador) que se apagan solas; el marcador brilla al llegar el frente.
  La mini demo del vestidor hace lo mismo. Video: `papu3_grabar.py` → `papu3.mp4`.
  🔁 **v4 de las letras (dic 2026; no le gustó que fueran en vertical, una por una)**: «El recorrido que se repite» (`wrPapuIn`):
  la palabra entera recorre en cámara lenta un camino fijo en S desde la izquierda (primero se dibuja la línea de luz del camino)
  y 8 ecos de colores la siguen 70 ms detrás cada uno, repitiendo su mismo movimiento, hasta juntarse con ella; el tiempo regresa
  con un jalón de color. Los ecos van en el lienzo `.ppx`. No le gustó (el hilo de luz y la S que parecía rebote).
  🔁 **v5 de las letras y v4 del robo (dic 2026, lo pidió el dueño: «sin hilo, sin curva; como las primeras pero mucho mejor, de
  izquierda a derecha; en el robo primero se proyectan sus imágenes al marcador y luego las fichas las siguen», como la técnica de
  proyección de cierto anime de hechiceros)**: **letras** (`wrPapuIn`): en línea recta de izquierda a derecha, como un tren (la de la
  derecha va adelante), frenan suave sin pasarse; cada letra suelta un fotograma cada 80 ms (si casi no se movió, no) que se queda donde
  pasó y se apaga; todos los fotogramas de un mismo instante son del mismo color (`CI`); al regresar el tiempo los que quedaban alcanzan
  a su letra. Sin rayitas de velocidad. **Robo** (`FXP.papu.st`): cada ficha **proyecta** de 5 a 10 fotogramas en línea recta hasta el
  marcador (uno cada 26 ms, solo contorno), esperan parpadeando y luego una copia verde de la ficha **los sigue** por la misma línea
  (cada uno se enciende al alcanzarlo y queda como su eco); en el tablero la ficha queda apagadita hasta que el tiempo regresa. Sin
  hilo ni rayitas. Mini demo del vestidor (`pdPlay`) igual. Video: `fuente/rediseno/vitrina/papu.mp4` (`grabar.py papu`).
  🔁 **v6 (dic 2026, el dueño mandó una imagen de referencia del poder de verdad: «usa la paleta igual»)**: todos los ecos con la
  paleta de la imagen (rosa-morado el más nuevo, junto al original → morado → azul → cian claro el más viejo): `PPSV`/`ppSV` en
  `logros.js` y `SVC`/`SV`/`sil(c,u,fa)` en `FXP.papu` (eco «silueta»: copia teñida con relleno medio transparente y contorno claro).
  **Letras**: las letras llegan dejando sus ecos por el camino (un sello cada 28 ms en el lienzo `.ppx`, del color según qué tan lejos
  quedó) y, ya que la letra llegó, sus ecos **terminan el recorrido** y se le juntan. **Entrada** (`entMs` 3400): 30 ecos (cian los del
  principio, rosa-morado junto a su lugar) dibujan el camino uno tras otro y luego la fila los sigue; sin rayita de luz ni rayitas de
  velocidad. **Robo**: más lento (los fotogramas salen uno cada 60 ms, 8 a 16 por ficha, la ficha tarda 1.4 s en seguirlos) y con la
  misma paleta (cian junto a la ficha, rosa-morado junto al marcador). Mini demo del vestidor igual (más lenta, con la paleta).
  🔁 **v7 (dic 2026, lo pidió el dueño: «primero llega dejando sus ecos y ya cuando llega sus ecos llegan después; fluido; como el
  Sandevistan»)**: la entrada y el robo usan el mismo modelo que las letras (las que le gustaron): `trail(o)` en `FXP.papu`. El
  original hace su recorrido (arranca rápido y frena suave, `ez7`) y suelta un eco cada 40 ms que se queda congelado donde pasó
  (copia `sil(..,0)` rosa-morado y su tono se corre con `hue-rotate` según qué tan lejos quedó: cian claro el más lejano); cuando
  llega, sus ecos terminan el recorrido a la misma velocidad y se le juntan uno por uno (el más cercano primero). **Entrada**
  (`entMs` 3600): una copia de la fila corre ENCIMA de sus ecos (la de verdad no se ve hasta que el tiempo regresa).
  **Robo**: cada ficha (copia verde) viaja a la orilla del marcador dejando sus ecos, ahí brilla mientras la alcanzan y al
  regresar el tiempo se mete al marcador. Igual en chiquito: `CARD.papu` (`tienda.js`) y la mini demo `pdPlay` (`vest2.js`).
  🔁 **v8 (dic 2026; al dueño los ecos se le veían «extraños» y el robo «desposicionado, muy afuera del marcador»)**: lo raro era que
  cada eco era una copia entera con letras, medio transparente y casi encimada (cada ~5 % del ancho): se apilaban como baraja y las
  letras se revolvían; además se amontonaban donde frenaba y al alcanzarla iban como banda de velocidad pareja. Ahora los ecos son
  **siluetas planas** de un solo color según qué tan lejos quedaron (rosa-morado junto al original → morado → azul → cian claro), sin
  letras, **a la misma distancia uno de otro** (no se amontonan al frenar), el más nuevo encima y al alcanzarla **aceleran** (el más
  cercano primero). Un solo armador para todos: `ppGhosts(o)` en `tienda.js` (da los cuadros de cada eco; lo usan `FXP.papu.st/ent`,
  `CARD.papu` y `pdPlay`). **Robo**: las fichas ya llegan **al centro del marcador** y se meten encogiéndose. Caballo: los ecos cambian
  de color (rosa → cian) con `hue-rotate` dentro de `hrPe` (`cmd.css`; `horseSVG(i,'papueco',0)`). Letras: sellos con brillo suave del
  color del eco, más separados, y al alcanzarlas aceleran. Video: `grabar.py papu` → `fuente/rediseno/vitrina/papu.mp4`.
  🔁 **v9 (dic 2026; el dueño: «en el robo parece que absorbe los ecos; tienen que regresar uno por uno juntos, como contraerse;
  aplícalo en todas las animaciones»)**: ya que llegó el original, su fila de ecos **se contrae** (`ppGhosts` en `tienda.js`: la
  distancia de cada eco se encoge igual, d·(1−c), con c de 0 a 1 en `CT` arrancando firme y asentándose suave; todos se mueven a la
  vez conservando su orden y se esconden detrás del original uno por uno, el más cercano primero) y **sin destellos de «tragar»**: el
  original solo brilla parejo mientras se recogen y da un solo pulso al final. Igual en las letras (`wrPapuIn`), la entrada
  (`FXP.papu.ent`, `CARD.papu`), la mini demo (`pdPlay`) y el aura (`AU.papu`: cuando el aro regresa al centro, sus ecos se recogen
  hacia él). **Robo**: la ficha ya viaja de su tamaño (si se encogía al llegar parecía que el marcador se tragaba sus ecos), queda
  encima del marcador, ahí se le contrae su fila y cuando el tiempo regresa se mete al marcador encogiéndose.
- 🎬 **Vitrina del set** (dic 2026, lo pidió el dueño: «un área especial para el showcase, sin tablero, que se aprecie todo»;
  **desde ahora los videos de demos se graban aquí**): `fuente/juego/j_vit.js` (estilos `.vit`/`.vt-…` al final de `juego.css`).
  Escenario oscuro de 1280×720 escalado a la pantalla con el color del set, y por pieza una escena corta con su letrero «Pieza ·
  Nombre» y qué hace: entrada en una mini sala, aura en grande (y en chiquito), letras en grande, título, burbuja en un chat,
  fondo, caballo en carrera y el poder en un tablerito propio (`FXP.<set>.st` acepta `o.bd/o.sc/o.tiles/o.gm`, `o.vit` y
  `o.onBack`). Lo mejor se repite en **cámara lenta con zoom**: `TS` frena de verdad toda la página (performance.now, esperas,
  cuadros y animaciones) mientras la vitrina está abierta. Sets en `VIT.SETS` (`{n,e,c,c2,bg,bg2,steps:[{k,id,d,slow}]}`; en un poder, `lift` sube el tablerito esos px para que lo que gotea no tape el letrero).
  Se abre con `VIT.play('papu')` o `juego.html?vit=papu`; el video: `python3 fuente/rediseno/vitrina/grabar.py papu` →
  `fuente/rediseno/vitrina/papu.mp4`. Sets con vitrina: `papu`, `capri` y `lava` (el set del 1.er lugar de noviembre, con su
  animalito: paso `av`). **En el celular** (`vitOpen(id)` en `app.js`): `juego.html?vit=<id>&vitsolo=1` en un `iframe` (`#gvit`,
  acostado con `.rot` si el celular está derecho); con `vitsolo=1` la tele no abre sala ni se conecta (`j_core.js`) ni guarda llave,
  y al cerrar avisa `{vit:'close'}` al celular. Ojo: la tele y el celular comparten `localStorage`; la llave de la tele ahora va en
  `bt-hkey` (antes las dos usaban `bt-key` y se pisaban; `NHKEY` en `nethost.js` la pasa sola).
  Videos de las vitrinas: `papu.mp4`, `capri.mp4` y `lava.mp4` (`grabar.py capri`/`lava`, comprimidos con crf 28).
  **Propuestas** (muestras que no van en el juego): un archivo `fuente/rediseno/vitrina/prop_<set>.js` que agrega su set a
  `VIT.SETS` con pasos propios (`{tag:'A'|'B',cat,n,d,fn(st,api)}`; `api` presta escenas, el tablerito, la tarjeta del MVP…) y usa
  los ayudantes de efectos `__j.fxk` (j_fx.js) y `__j.fxp.capri.h`; se graban con `grabar.py <set> <archivo.js>`.
  - ✅ **Caprini, poderes nuevos** (`prop_capri.js` → `capri_p.mp4`): escogió «Reinicio» («el reinicio es god») y pidió que
    **reemplace al «Pulso EMP» como su poder de MVP**; con eso Caprini quedó completo (no quiere más poderes). Luego pidió que el
    apagón sea en el **robo**, no en el MVP (ahora es `capri_st`, ver abajo). Las demás ideas fueron:
    Robo grande A «Hackeo» / B «Imán» · Ganar sin que les roben A «Cortafuegos» / B «Bloqueo total» · Remontada A «Reinicio» /
    B «Sobrecarga» · Tablero perfecto A «Control total» / B «Escaneo». Lo que escoja se afina y pasa a `FXP.capri` (+ `PWR`).
  - 📨 **Atemporal, mini rework** (`prop_atm.js` → `atm_p.mp4`, esperando que escoja A, B o «se queda la de ahora» por pieza):
    Aura A «Engranes del tiempo» / B «Reloj de arena» · Letras A «Péndulo» / B «Rebobinado» · Título A «Grabado en oro» /
    B «Reloj de arena» · Burbuja A «Segundero» / B «Instante congelado» · Fondo A «Taller del relojero» / B «Cielo de relojes» ·
    Caballo A «Corcel de relojería» / B «Galope congelado» · Entrada A «Las manecillas» / B «Grieta en el tiempo». Al ponerlas en
    el juego van con los ids de siempre (`AU.creador`, `WRIN.creador`, `.tit-atm`, `bu_creador`, `fo_creador`, `HSKIN.creador`,
    `ENT.atm`).
  - 📨 **Atemporal, 2.ª ronda** (dic 2026, el dueño pidió rehacerlo todo menos el caballo que se teletransporta): `prop_atm2.js` →
    `atm2.mp4`. A «El mundo se detiene» (inspirado en el tiempo detenido de cierto villano de anime: una esfera que invierte los
    colores pasa como cascarón y detrás todo queda gris y QUIETO —`stopWorld()` pausa las animaciones de la página— y al regresar
    se cierra) y B «Salto en el tiempo» (inspirado en un peleador que se salta fracciones de segundo: aura morada, imágenes que
    brincan de lugar sin pasar por en medio, ondas). Sin relojes. Piezas: aura, letras, título, burbuja, fondo, entrada y 2 poderes
    nuevos (robo grande y MVP); el caballo «Galope congelado» se queda (pulido).
  - 📨 **Atemporal, 3.ª ronda** (dic 2026; de la 2.ª dijo: le encanta el tiempo detenido, pero todo era muy largo y muy vistoso; la
    entrada se veía rara porque el tiempo se paraba y luego su tarjeta se deslizaba —mejor que se detenga y aparezca—; no le gustaron
    el halo del MVP ni el robo; del «salto» le gustó la idea pero no los efectos y pidió cambiarlo por el poder de borrar el tiempo del
    otro villano de la misma serie): `prop_atm3.js` (set `atm3`) → `atm3.mp4`. A «Mundo detenido» (dorado: esfera que invierte, todo
    gris y quieto, y EN ESE INSTANTE aparece lo nuevo; al regresar el tiempo ya está hecho) / B «Tiempo borrado» (carmesí: todo se
    vuelve un hueco rojo de un solo tono, lo que pasa solo se ve como siluetas huecas que parpadean, y de golpe —un corte con destello
    y raya— ya está el resultado). Todo corto: letras ~1 s, entrada ~1.1-1.4 s, robo ~1.5 s, MVP ~1.5-1.8 s. Sin frases, nombres ni
    personajes de la serie, sin relojes. Piezas: aura, letras, título, burbuja, fondo, entrada, robo grande y MVP; el caballo
    «Galope congelado» se queda.
  - 📨 **Atemporal, 4.ª ronda** (dic 2026; de la 3.ª dijo: en A nada debe verse mientras el tiempo está detenido —al regresar, el
    gris se contrae y lo nuevo YA está—, el robo debe tener más sentido, sin MVP sino otros poderes, el caballo tenía fallas, el aura
    sin rombos ni luces, el título bien, la burbuja con la esfera adentro del globo y el fondo sin rombos; B rehecho por completo,
    más vistoso, que de verdad borre el tiempo): `prop_atm4.js` (set `atm4`) → `atm4.mp4`. A «Mundo detenido» (`stopWorld(F,x,y,o)`
    con `box`/`rad`/`thin`; `popA` = aparece con destello dorado al regresar el tiempo) / B «Tiempo borrado» (`voidOn`: una grieta
    se abre en un vacío carmesí con nebulosa y estrellas que se alejan; lo que pasa son fotogramas sueltos que brincan (`frames`,
    `ghost`), a veces una «visión del futuro» (`vision`) y al final el vacío se rompe en pedazos con un corte blanco). Piezas: aura,
    letras, título, burbuja, fondo, caballo (★ arreglado: carrera a 0.42, burbuja de tiempo detenido solo en su carril y brinco al
    regresar), entrada, robo grande y poderes nuevos en vez del MVP: Remontada, Tablero perfecto y Rompe ruletas (solo A). Ojo
    técnico: `backdrop-filter` no respeta el `clip-path` del mismo elemento (se abre con `scaleY`) y se rompe si un padre lleva
    máscara, filtro, opacidad o `clip-path`; para teñir de rojo algo claro, primero oscurecer (`brightness`) y luego `sepia`.
  - ✅ **Atemporal A «Mundo detenido», YA EN EL JUEGO** (dic 2026, aprobado al 100 %; en la rama, sin publicar): motor `ATM` en
    `logros.js` (`ATM.stop(x,y,o)`: esfera de oro cuyo cascarón invierte los colores y detrás todo gris y QUIETO —pausa las
    animaciones con `getAnimations`, `body.ent-frz` y los SVG—; `.back(ms,fin)` contrae el gris y regresa el tiempo; `ATM.pop` =
    «ya está» con destello, brillo y aro; en ligero/tele vieja/sin `backdrop-filter`: una capa gris «saturación»). Regla: mientras
    el tiempo está detenido NO se ve nada; al regresar, lo nuevo YA ESTÁ. Piezas con los ids de siempre: letras `wrAtmIn`, aura
    `AU.creador` «Instante detenido» (imágenes quietas + keyframes CSS `atmAuB/F/S` en `cmd.css`, porque el SMIL de adentro no se
    puede sincronizar; la regla general de auras excluye `.aus-creador`), título `.tit-atm`, burbuja `bu_creador` (la esfera dentro
    del globo con `.tic`), fondo `fo_creador` «Ciudad detenida» (`fg-atmciu`; la parvada se queda quieta en el aire), caballo
    «Galope congelado» (`raceFreeze` en `avatars.js`: a media carrera se detiene su carril y al regresar ya va adelante; brinca y se
    alenta para llegar en su tiempo real), entrada `ENT.atm` (`atm()` en `tienda.js`: frena el reloj `CK` y todo con `waOn`;
    `CARD.creador` = versión chica) y 3 poderes solo del creador (`cre:1` en `PWR`: `atm_pf` «Todo en un instante», `atm_rm`
    «Nadie lo vio venir», `atm_br` «Nadie la vio romperse»; `FXP.atm` en `j_fxp.js`). El rompe ruletas sale JUSTO al romperse:
    `brNow` (j_pow.js envuelve `wBreakFx`; foto de la ruleta con sus canvas, 8 gajos con `clip-path`; la de verdad sigue girando
    escondida). `own()` en `app.js` los da al creador, se le ponen solos una vez (`cre-pw1`), a nadie más le salen y si los traía
    se le quitan. Vitrina `VIT.SETS.atm` (`?vit=atm`; `st.hide` = su fila no se ve hasta que la entrada la revela) → video
    `fuente/rediseno/vitrina/atm.mp4`. Pruebas: `tatm`, `tatm2` (nueva), `taura`, `tpow`. **B «Tiempo borrado»** ya está en el
    juego también (ver la 7.ª ronda abajo): el creador tiene los dos y escoge pieza por pieza.
  - 📨 **Atemporal B «Tiempo borrado», 5.ª ronda** (dic 2026; de la 4.ª dijo: el corte que invierte a rojo del aura le encantó pero
    el rayo era feo; en las letras el vacío salía como un rectángulo grande —que sea del tamaño de cada letra— y la dimensión roja con
    más detalle; el título se queda; la burbuja sin puntitos ni rayo; el fondo era muy simple; la entrada sin el rayito; el robo le
    gustó mucho; cambiar la remontada; faltaba el rompe ruletas): `prop_atm5.js` (set `atm5`) → `atm5.mp4`. Lo nuevo: la **dimensión
    roja** con detalle (`TEX`: nebulosa carmesí de 320² con zonas moradas y vetas rosas hecha con ruido que se repite sin costuras, y
    dos capas de estrellas; `dimEl` = la nebulosa QUIETA, `starL` = las estrellas que se mueven con `transform` en una capa ENCIMA);
    adentro las cosas solo como **contornos de luz** (`wire()`: copia con `fxClone` y el filtro SVG `#a5w`, que saca las orillas de la
    luminosidad y les da brillo carmesí); el vacío con la **forma de lo que se borra** (`win` con el radio de cada cosa: cada letra, el
    globo, tu fila, el tablero, la ruleta); se entra con un **corte** limpio (`corte`: lente de luz que se dibuja y se adelgaza, sin
    rayos) o con un parpadeo que **invierte** (`inv`, `backdrop-filter`) y se sale de golpe (destello de colores `chroma`, pedazos
    `shards`). Piezas: aura «Vacío carmesí», letras, título (igual), burbuja, fondo «Dimensión carmesí», entrada, robo grande (con la
    «visión del futuro» `vision`), remontada nueva «La parte borrada» (una tira de película con las rondas; se borran las de en medio
    y el inicio se junta con el final), tablero perfecto «Ya estaba destapado» y rompe ruletas «Ya estaba rota». Caballo: el
    «Galope congelado» de la A u otro propio. **Ojo con la fluidez** (se midió en cuadros por segundo): un `filter:url(#…)` en algo
    con `will-change` o en su propia capa lo vuelve a calcular cada cuadro (bajó a 5 cps); y si DEBAJO del filtro algo se repinta
    (un `background-position` animado) también (15 cps): la nebulosa quieta y lo que se mueve encima con `transform`. Las copias
    caras (`fxClone` del tablero ~110 ms + el filtro) se arman antes, escondidas con `opacity:.01`, y se destapan al momento
    (`boardVoid`, la sala de la entrada, la ruleta); si no, el parpadeo se queda congelado.
  - 📨 **Atemporal B «Tiempo borrado», 6.ª ronda (la de salida)** (dic 2026; de la 5.ª dijo: aura muy buena pero el marquito muy
    sencillo; en las letras se veía raro el espacio —el vacío dentro de cada letra—: otra idea; la burbuja excelente, solo afinar los
    desfases; el fondo bueno; en la entrada, el robo y la ruleta se sentía raro que todo se pintara del color del vacío; quitar la
    película. «Lo apruebo, solo afínalo todo ya para la salida»): `prop_atm6.js` (set `atm6`) → `atm6.mp4`. Lo nuevo: **el vacío es el
    FONDO** (`voidL`: degradado carmesí, la nebulosa en grande que se mueve con `transform`, estrellas que se abren desde donde empezó
    el corte, brillo y orillas oscuras) y las cosas siguen **a color** encima (copias `fxClone` con luz carmesí en la orilla, `addSh`);
    se entra con el corte que abre el vacío a lo largo (`cutOpen` = `corte` + `inv` + `openCut`) y lo que se mueve brinca en
    **fotogramas sueltos** (`frm`, transformados alrededor de su centro con `tf`) que dejan una **estela roja** que se apaga (`ghost`,
    filtro `GF`). Piezas: aura con marco nuevo (anillo de la dimensión roja con máscara, aros, aro en tramos y arcos con estela; todo
    brinca adelante con el corte, `sk()`), letras A «Fotogramas saltados» / B «El corte» (la mitad de arriba adelantada y la de abajo
    atrasada, se juntan en dos brincos) —**que escoja**—, título y fondo iguales, burbuja con fotogramas derechos, entrada (el fondo de
    la sala es el vacío), robo grande (visión del futuro a color y los puntos que brincan), remontada «Las rondas que nadie vio» (sin
    película: las rondas pasan de un brinco y el marcador sube a saltos), tablero perfecto y rompe ruletas (hueco redondo del vacío
    alrededor de la ruleta). Caballo: el «Galope congelado» de la A.
  - 📨 **Atemporal B NUEVO «Cortes en el espacio» (demo rápida, dic 2026; ❌ NO se quedó)**: el dueño pidió cambiar la idea
    de la B por los cortes en el espacio y el momento en que el tiempo se congela y todo se quiebra como vidrio (inspirado en cierto poder
    de un videojuego de acción; **sin nombres, sin espada, sin ropa ni frases**, puros efectos; aclaró que NO es como el tiempo detenido de
    la A: no hay esfera ni gris, el tiempo simplemente se queda quieto). `prop_yam.js` (set `yam`) → `yam.mp4`, 4 piezas: aura «Filo azul»,
    letras «Cortes en el aire», entrada «Espacio quebrado» y robo grande «Mil cortes». Motor: `quiebre(F,o)` = `freeze` (toda la pantalla
    quieta, oscura y azulada con `backdrop-filter`) → `cut` (cortes azules: los largos se quedan como rayita y parten el vidrio, los cortos
    solo brillan) → calma → destello (guardar la espada) → `glass().crack()` (se cuartea con luz azul por las grietas) → `shatter()` (los
    pedazos caen girando en 3D y debajo ya pasó). `glass` = copia congelada (filtro `FZ`, SVG pausados con `still`) partida con `polysOf`
    (recorta el rectángulo con cada línea) en pedazos del tamaño de su caja (`clip-path`), con brillo de vidrio y orillas de luz. Si le
    gusta: título, burbuja, fondo, caballo y poderes con el mismo estilo, y versión ligera.
    ❌ Al dueño no le convenció: «el problema de este último es que solo tiene un ataque… mejor me quedo con el de King Crimson,
    ve mejorándolo mucho más». Se queda solo como demo; de ella se reusó la técnica de romper en pedazos (`polysOf`).
  - 📨 **Atemporal B «Tiempo borrado», 7.ª ronda** (dic 2026; «ve mejorándolo mucho más»): `prop_atm7.js` (set `atm7`) → `atm7.mp4`.
    Se arma con un script (`build.py` en la carpeta de borradores) a partir de `prop_atm6.js` más el código nuevo. Lo nuevo:
    - **El desgarre** (`rip`): el tiempo borrado ya no se abre en una franja recta; el espacio se rasga con orillas dentadas que
      brillan y se separan (también en el aura, con SMIL: la abertura es un `polygon` cuyos `points` se animan, y sus orillas).
    - **El tiempo corre** (`stream`): adentro del vacío, estrellas que pasan como rayas desde donde se abrió (lienzo; `set(v,ms)`
      cambia la velocidad: en la remontada va cada vez más rápido). En el aura, rayas SMIL.
    - **Los demás siguen sin darse cuenta** (`unaware`): en la sala los animalitos de los otros brincan y dejan su estela; en el
      tablero el marcador del otro equipo.
    - **La dimensión se rompe** (`vcrack`): al regresar el tiempo le corren grietas carmesí y cae en pedazos 3D; debajo ya pasó.
      Ojo técnico (se midió): copiar con `fxClone` y luego `cloneNode` de esas copias es MUY lento (la rotura tardaba 0.6–2.6 s);
      ahora los pedazos son solo las capas del vacío (`w.__vn`, sin lo de encima) y lo de verdad ya con el resultado va en UNA copia
      (`resTop`) armada AL PRINCIPIO (antes de que algo se mueva: se pone el resultado, se copia y se regresa, todo en el mismo
      instante, sin que se vea) y que al romperse queda ENCIMA de los pedazos; los brillos van en su gemela (`tw`). Así la rotura
      tarda <0.1 s. Los pedazos conservan la forma del vacío (`clip-path:inset(0 round …)` y sus orillas recortadas igual).
    - La entrada también empieza **viendo el futuro** (`vision`, como el robo). En la ruleta, sus gajos salen volando encima de
      los pedazos (se animan la ruleta y su copia de encima).
    Piezas: aura (con el desgarre), letras A/B (igual que la 6.ª: que escoja), título, burbuja y fondo como en la 6.ª, entrada, robo
    grande, remontada, tablero perfecto y rompe ruletas. Caballo: el «Galope congelado» de la A.
    ✅ **APROBADO (dic 2026: «te quedó increíble», «ya no le toques a los efectos de nada, está perfecto»)**. Escogió las letras
    **B «El corte»**. Único cambio: el **marco del aura más angosto** (hecho en `prop_atm7.js`: la banda de la dimensión roja ahora va
    de r 98 a 118 en vez de 98 a 132, y los aros, el halo, los arcos y los pedacitos que orbitan se acercaron; las animaciones,
    iguales). Lo que vio «lento» en la entrada y el robo es la repetición en cámara lenta de la vitrina y los brincos a propósito
    del tiempo borrado (no es error).
    ✅ **YA EN EL JUEGO** (dic 2026; ✅ aprobado y publicado en la v96): igual que la propuesta, solo acomodado a lo de verdad. Solo del creador
    (como la A): en el vestidor cada pieza B va junto a la A como «🕰️ Tiempo borrado» y se escoge pieza por pieza; a quien ya era
    creador no se le cambia nada de lo puesto, solo un aviso una vez (`cre-b1`); al meter el código se le pone la A, como antes.
    Ids: aura `crb` (`AU.creadorb` en `auras.js`, clase `.aus-creadorb`; en grande —perfil, vestidor, vitrina— sus 3 capas con
    mezcla de colores van como SVG dentro del animalito, `.atb-au`), letras `creadorb` (`WRIN.creadorb` → «El corte», `ATB.wr`),
    título `tp_creadorb` (`.tit-atmb`), fondo `fo_creadorb` («Dimensión carmesí», `FOND` en `tienda.js`), burbuja `bu_creadorb`
    (`ATB.bu`; `chatAdd` en `app.js`), entrada `ce_creadorb` (tier 3; `FXP.atmb.ent` → `ATB.ent`, la corta y la de muestra
    `ATB.entS`; `CARD.creadorb`) y poderes `atmb_st` «Tiempo borrado», `atmb_rm` «Las rondas que nadie vio», `atmb_pf` «Ya estaba
    destapado» y `atmb_br` «Ya estaba rota» (`fx:'atmb'`, `cre:1` en `PWR`). Caballo: el «Galope congelado» de la A (`h:'creador'`).
    Motor `ATB` en `logros.js` (lo comparten celular y tele; las texturas, chiquitas y ya hechas, en `ATBT`, las pone
    `fuente/rediseno/vitrina/atb_tex.py`), efectos de la tele en `FXP.atmb` (`j_fxp.js`): en el juego el vacío va DETRÁS de lo de
    verdad (capa `.kai-l.atb-bk`, entre el fondo y `#game`; el marco del tablero se vuelve transparente un rato), el tablero perfecto
    sale JUSTO al destapar la última (`pfNow`, gancho en `reveal` de `j_pow.js`: esa ficha no se ve voltear), la remontada usa los
    marcadores reales de cada ronda (`G.st.atbS`, se anotan al empezar cada ronda) y el rompe ruletas, la foto de la ruleta en 8
    gajos (la de verdad se esconde y al final se vuelve a ver). **Ojo con la fluidez** (la ruleta del juego es más grande que la de
    la propuesta): los gajos de cada fotograma van pintados en UN canvas y cada gajo que vuela en uno chiquito (con 8 capas con
    `clip-path` del tamaño de la ruleta se trababa), la lluvia de estrellas de ese vacío va en un lienzo de a lo más ~520 px
    (`sq` de `voidL` → `q` de `stream`) y las copias de `ATB` (`inl`) no le copian el estilo calculado a lo de adentro de los
    dibujos SVG (los animalitos: la copia de la sala tardaba ~450 ms). Ligero, tele vieja o sin `backdrop-filter`: un destello carmesí
    cortito y lo nuevo ya está. Mini demo del vestidor: `pdAtb` (`vest2.js`). Vitrina `VIT.SETS.atmb` (`?vit=atmb`) → video
    `fuente/rediseno/vitrina/atmb.mp4`. Prueba: `tatmb` (también `taura`, que ya cuenta 25 auras); mide los cuadros por
    segundo de cada efecto contra la tele sin él en ese momento (el rompe ruletas, también contra el de «Mundo detenido») y, si la
    máquina está tan ocupada que ni sin el efecto llega a 20, lo dice con `AVISO` sin contarlo como falla.
  - 📨 **Kaiju volcán (Lava), 2.ª ronda** (dic 2026; el dueño pidió rehacerlo todo con el nivel de Papupistan/Caprini, menos el robo
    que derrite, y que las letras salgan de un «rayo atómico de lava»): `prop_lava2.js` → `lava2.mp4`. A «Aliento atómico» (cristales de
    ámbar que se encienden uno por uno y el rayo de lava) / B «Corazón del volcán» (costra que se rompe, pisadas que agrietan, erupción,
    bombas de lava) en aura, letras, burbuja, entrada, MVP y ganar sin que les roben. Sin modelos ni azules. Los ayudantes del motor que
    usan las propuestas salen en `__j.fxk` (ahora también `kBeam`, `kDustTop`, `kMix`, `kSnd`, `kC`).
    📨 **Kaiju volcán (Lava), 3.ª ronda** (dic 2026; de la 2.ª solo le medio gustaron las letras y la entrada; el rayo se veía «entre
    dibujo y 3D»; pidió un aliento atómico épico como el del monstruo clásico pero de lava, en un solo estilo, letras que se forjen
    mientras pasa el rayo y una entrada que salga del rayo, no «cortina de humo»): `prop_lava3.js` (set `lava3`) → `lava3.mp4`. Rayo
    nuevo `beam3(E,o)`: todo de luz (sin piezas dibujadas), en capas (halo naranja, cuerpo de lava con dos texturas que corren —vetas
    claras `TXB` y costra oscura en las orillas `TXD`—, centro blanco), espiral suave de energía, pulsos que viajan, boca que se ensancha
    y punta redonda; `boom3` (estallido), `charge` (carga), `drip`/`steam`. ★ fijos (los tres le dan forma al set): el rayo, letras
    «Forjadas por el rayo» (la punta recorre la palabra y cada letra se llena de lava al rojo blanco de abajo arriba y se enfría
    escurriendo) y entrada «Nace del rayo» (el rayo cruza la sala a la altura de tu fila, se recoge hasta tu lugar y lo que queda del rayo
    se vuelve tu fila, que se enfría). A/B: aura «Magma vivo» / «Órbita atómica» · burbuja «Borde de lava» / «Soldada por el rayo» ·
    MVP «Rugido al cielo» (barre el cielo con el aliento; la orilla de arriba estalla por donde pasa) / «Círculo de fuego» (la punta le
    da la vuelta a tu tarjeta por el piso y el anillo estalla) · robo grande «Fundición» (el rayo entra por el lado de tu equipo, cada
    ficha robada suelta una bola de lava con sus puntos) / «Río de lava» (tu marcador dispara contra las fichas y la lava regresa como
    río). Sin cristales ni modelos.
    📨 **Kaiju volcán (Lava), 4.ª ronda** (dic 2026; de la 3.ª dijo: la punta del rayo se veía recortada, «como un rectángulo que
    avanza», y al apagarse se contraía: que se difumine y se vaya desapareciendo, que no se vea tan cuadrado y perfecto; aura = A y
    burbuja = A; el MVP no le gustó por el rayo, pero los anillos de la carga «están increíbles»: meterlos en más piezas; el robo: un rayo
    desde el logo que funda las letras y queden de lava; NADA de temblores ni de puntos que vuelan al marcador): `prop_lava4.js` (set
    `lava4`) → `lava4.mp4`. Rayo nuevo `beam4(E,o)`: rebanadas finas (~6 px; las capas que se suman pegadas sin encimarse, si no salen
    rayitas), punta que se adelgaza con lenguas de fuego y una bola de luz al frente, orillas de arriba y abajo que ondulan cada una a
    su paso, centro que serpentea, lenguas de fuego y humo que se desprenden, la cola en punta cuando se recoge (`o.S0`) y al apagarse
    (`o.fade`/`o.fadeAt`) se queda en su lugar: pierde el centro blanco, se adelgaza, se rompe en manchas (`nz2`) y se deshace en
    brasas y humo. `rings(E,o)` = los anillos de la carga (en letras, entrada, MVP, robo y el aura «+ anillos» con `ringsSVG`). Piezas:
    ★ rayo, ★ letras, ★ entrada, aura A (y A + anillos), burbuja A, MVP A «Rugido al cielo» (sale del icono, en diagonal) / B «Corona de
    magma» (sin rayo: los anillos se quedan girando, se cierran, ondas de lava y corona de flamitas) y ★ robo «Letras fundidas» (el rayo
    sale del logo de su equipo, las letras de cada ficha se funden con un filtro que escurre y quedan como letras de lava sobre roca
    oscura; en vez de puntos que vuelan, «El marcador se forja»: el número se funde y se vuelve a juntar con el total nuevo).
    📨 **Kaiju volcán (Lava), 5.ª ronda** (dic 2026; de la 4.ª dijo: el rayo perfecto, pero las chispitas se veían muy reales; letras
    sin anillos y de izquierda a derecha «como si salieran del rayo»; entrada sin anillos y que, mientras se recoge la cola del rayo,
    se vaya forjando el borde de la tarjeta (antes aparecía de la nada); aura solo «Magma vivo» sin anillos; MVP = B «Corona de
    magma»; el robo con el mismo rayo aprobado, mucha más interacción y muy derretido «como las primeras», sin el fondo feo que
    quedaba): `prop_lava5.js` (set `lava5`) → `lava5.mp4`. Chispas → **gotitas de lava de caricatura** (`blob(E,q)`: bolitas con
    contorno rojo oscuro, centro claro y brillito, se estiran con la velocidad; van en su propia lista dibujada con `E.d`, que se
    registra con una microtarea `ED` porque un `E.d` puesto mientras se dibuja un cuadro se pierde). Letras «Salen del rayo» (cada
    letra se destapa con `clip-path` justo hasta donde va la punta). Entrada «Nace del rayo» (la cola del rayo se recoge sobre la
    fila y detrás de ella se dibuja el borde al rojo vivo, que se enfría; la fila sale detrás del rastro). Robo «Fundición» (la
    punta raspa cada ficha en zigzag; la ficha se vuelve lava que corre —capa `.pl5-mo`—, se derrite con mapa de desplazamiento y
    gotea a un charco por columna con burbujas; las letras quedan de lava con contorno —`.pl5-lv`— y todo se enfría de regreso al
    rosa, sin costra oscura; el marcador se forja con el total nuevo). Ojo técnico: la región del filtro de desplazamiento debe
    medir lo mismo que su mapa (`y="0%" height=K*100%`), si no, sale una copia fantasma de la ficha.
    ✅ **De la 5.ª ronda solo cambió el robo** (dic 2026: «que no vaya ficha por ficha con el rayo, que pase una vez y le dé a las que
    estén»; lo demás —rayo con gotitas, letras, entrada, aura «Magma vivo», burbuja A y MVP «Corona de magma»— quedó como está). Ahora
    la punta hace UN solo barrido de arriba abajo por la orilla de las fichas más lejanas al logo (`tipAt` en `stB`) y se prende cada
    ficha que cruza el CUERPO del rayo (`cross()`: puntos del rayo dentro de la ficha), sin esperar a la punta; el derretido dura más
    (`RF`). Además el mapa del derretido ahora es un poco más grande que la región del filtro (si se queda corto, la orilla jala la
    ficha y sale una raya brillante). Video: `fuente/rediseno/vitrina/lava5_robo.mp4`.
    ✅ **Lava quedó APROBADO completo** (dic 2026: «excelente, ya quedó el kaiju»). Falta pasarlo al juego con los ids de siempre
    (`WRIN.kaiju`, `ENT.X.kaiju`/`FXP.lava.ent`, `AU.kaiju`, `bu_kaiju`, `FXP.lava.mv`, `FXP.lava.st`) y rehacer la vitrina `lava`.
    ✅ **Publicado en la v93** (dic 2026; el dueño avisó que a la 1.ª de noviembre «no se le ha visto» su entrada desde hace varios
    parches). La causa: la tele siempre iba en modo ligero (entonces `errbox.js` ponía `tvlow` y `lite-auto` a toda tele; desde el 9 dic 2026 solo a las viejas, ver «Teles nuevas con efectos completos») y en ligero la entrada de Lava era
    solo un brillito dentro de su renglón (2.2 s): desde el sillón no se notaba. Arreglo: **entrada ligera propia** `entLite` en
    `FXP.lava` (`j_fxp.js`): la sala se oscurece, se carga la luz en la orilla, un rayo (barra con el degradado de la lava) cruza la
    sala a la altura de su fila con un golpe de luz donde pega, late, se recoge sobre su fila y detrás sale su tarjeta con el borde al
    rojo vivo que se enfría; solo piezas con `transform`/`opacity` (sin lienzo ni filtros) y con el reloj de las entradas. Dura 3.2 s
    (`entLms` → `XFX[k].lms`: en ligero, una entrada de pantalla completa puede pedir durar más que el tope de 2.2 s; no en la versión
    corta de la fila). Además la **fila de entradas ya no se puede atorar** (`j_ent.js`): si un efecto truena o se tarda más de 12 s, la
    tarjeta sale igual (`show()`) y la fila sigue; la espera entre una y otra nunca pasa de 3 s de verdad; y «Atemporal» (`atm()` en
    `tienda.js`) a los 6 s regresa solo el tiempo si algo falló a medias. Prueba: `tent3` (en `correr_todas.sh`). Ojo en las pruebas:
    para prender el modo ligero, `localStorage lite='on'` (no '1').
    🧩 **YA EN EL JUEGO (dic 2026, rama `lava-juego`, sin publicar)**, con los ids de siempre (nadie pierde nada). Todo en `FXP.lava`
    (`j_fxp.js`): `beam()` = el rayo de la 4.ª/5.ª ronda (rebanadas, punta con bola de luz, orillas que ondulan, cola en punta y apagado
    que se deshace) con **gotitas de caricatura** (`blob`, lista propia que se dibuja con `E.d`; `ED` las registra fuera del cuadro),
    `charge` (anillos de la carga), `boom` (estallido con `lava:explosion`), `drip`/`steam`. Piezas: **letras** «Salen del rayo»
    (`wr`; `WRIN.kaiju` → `wrLavaIn` en `logros.js`: cada letra se destapa con `clip-path` hasta donde va la punta; `box.__lvw` cancela
    lo de antes) · **entrada** «Nace del rayo» (`ent`, `entMs` 4900; el primer hijo de la capa es el reloj, así «Atemporal» la congela;
    la cola del rayo se recoge sobre la fila y detrás se forja el borde al rojo que se enfría; la fila sale detrás del rastro con
    animaciones WAAPI registradas con `ENT.reg`, porque `domMorph` borra los estilos del `li`; versión chica `CARD.kaiju` en
    `tienda.js`) · **robo grande** «Fundición» (`st`, ~8 a 10 s con 4 fichas: carga en el logo, UN barrido de la punta por la orilla de las
    fichas más lejanas al logo, cada ficha que cruza el cuerpo del rayo se vuelve lava que corre —capa `div.fx-lmo` dentro de `.face.back`
    (un `div`: un `<i>` lo agarra `.vit .vt-tile i`), clase `fx-lft` en la ficha— y se escurre con `melter` a un charco por columna; las letras quedan de lava `.fx-llv` y todo se enfría
    al rosa; el marcador se forja con el total nuevo (`forge`). En la tele el logo va arriba de la pregunta: si el barrido de arriba
    abajo no cruza todas las fichas, la punta sigue por abajo hacia el lado del logo (camino en L, `PT`/`tipAt`) y el barrido dura más
    (hasta 3.4 s); así cada robada se derrite. En el juego la ficha de los puntos vuela **escondida** (`fxHoldFly`) y
    llega cuando el número se forja, y el letrero espera hasta entonces (`fxHoldCinta(FO+800)`). Acepta `o.t/bd/sc/tiles/vit/onBack`
    para la vitrina; las clases se ponen solas con `lcss()`) · **MVP** «Corona de magma» (`mv`, 5 s, sin rayo) · **aura** «Magma vivo»
    (`AU.kaiju` en `auras.js`, sin anillos; `LVT` ya no se usa) · **burbuja** «Borde de lava» (`.bu-kaiju` en `cmd.css`; al mandar
    hace `tic` como la del creador; en la vitrina además gotea y echa vapor con `FXP.lava.bu`). `cl` (ganar sin robos) se quedó igual. Mini demos
    del vestidor (`pdPlay` en `vest2.js`) y vitrina `VIT.SETS.lava` (`?vit=lava`) con lo nuevo → `fuente/rediseno/vitrina/lava.mp4`.
    Sonidos: solo los `FXSND['lava:…']` de siempre (el MVP ya no usa `lava:aliento`). Ligero/tele vieja: las versiones simples de antes.
    Pruebas: `tpow` (que ningún set suene, desde la v99), `tregalo` (nombre del MVP), más las de siempre.
    ✅ **También en la v93: «¿Cuenta?» solo lo decide el admin** (dic 2026, lo pidió el dueño: votaron dos jugadores y se
    decidió solo sin que él votara). Cuando lo que escribieron «casi» es una respuesta (`arbStart` en `j_ask.js`), la pregunta solo
    le llega al celular con la llave de anfitrión (`arbTo`; si ese celular se reconecta o se vuelve admin a media pregunta, se le
    vuelve a mandar desde `NH.on.adm` en `j_adm.js`) y a la pantalla (botones de `#arbm`). Los jugadores ya no votan (`NH.on.arbv`
    ignora a quien no es admin, aunque el admin sí puede juzgar su propia respuesta), ya no hay tiempo límite y nada se decide
    solo: el reloj se queda en pausa hasta que el admin diga, o hasta que la pantalla destape una ficha o marque ✕. Prueba: `tarb`.
    (Lo de abajo es el robo de antes, ya reemplazado por «Fundición».)
    ✅ **Robo grande mejorado, ya en el juego** (`FXP.lava.st`, dic 2026): primero se calientan las orillas de la ficha (sombra de adentro)
    y salen sus grietas; luego toda al rojo y se escurre; sus gotas caen pesadas a **un charco de lava por columna** (debajo de la ficha de
    más abajo, porque las fichas van pegadas) con burbujas que revientan y ondas; la ficha regresa ya como costra quemada, el charco se
    enfría con grietas, las grietas se vuelven a prender, la costra tiembla y **se rompe en pedazos** (`KSP.flk0-2`) y debajo está la
    ficha de siempre con un brillo tibio. Dura 4.6 s (`SH`=3650 la rotura; los puntos salen a 1.5 s).
  - 📨 **Kaiju volcán (Lava), mejoras** (`prop_lava.js` → `lava_p.mp4`, esperando que escoja A, B o «se queda la de ahora»):
    Aura A «Volcán despierto» / B «Corona de llamas» · Letras A «Forja» / B «Erupción» · Burbuja A «Basalto» / B «Lava que
    gotea» · Entrada A «Erupción» (géiser) / B «Meteoro» · Robo grande A «Río de lava» / B «Bombas de lava» · MVP A «Erupción»
    / B «Corona de magma» · Ganar sin que les roben A «Muralla de obsidiana» / B «Fuegos de lava». El icono no se toca. Ids de
    siempre al ponerlas (`AU.kaiju`, `WRIN.kaiju`, `bu_kaiju`, `ce_kaiju`/`ENT.X.kaiju`, `FXP.lava.st/mv/cl`).
- 📨 **Después de Papupistan y Caprini (lo pidió el dueño, dic 2026)**: (1) **regalar cualquier set** (también de edición limitada; lista
  automática de sets) con **mensaje** del creador; al abrir el juego, animación de **caja de regalo** con el mensaje y las piezas que
  salen, y botones «🎬 Ver el set» y «Ponérmelo todo»; (2) **vitrina del set** (showcase): escenario aparte sin tablero donde cada pieza
  tiene su momento corto (entrada, aura en grande, letras, título, burbuja, fondo, caballo, poderes) con nombre y explicación, ~30-40 s,
  botón en el vestidor para quien tenga el set; cada set al terminarse lleva su vitrina (después, versión de tele desde la sala).
  (3) **mejorar muchísimo los sets de Lava y Atemporal** con el nivel de trabajo de Papupistan/Caprini.
- 📨 **Set «Caprini»** (regalo, dic 2026; DEMO en **rojo**, sin personaje: una IA rebelde de campos electromagnéticos; ids `*_capri`,
  `set:'capri'`): aura `AU.capri` «Campo magnético», letras `capri` (`wrCapIn`), título «IA Rebelde» (`.tit-capri`), burbuja
  «Interferencia» (`.bu-capri`), fondo «Tormenta eléctrica» (`FOND.fo_capri`), caballo «Corcel magnético» (`HSKIN.capri`, rayos
  `HCPZ`), entrada «Apagón» (`FXP.capri.ent`, `CARD.capri`) y poder de **robo grande** `capri_st` **«Reinicio»** (dic 2026; primero fue el poder de MVP `capri_mv`, antes
  «Pulso EMP»; el dueño pidió «que el apagón no sea en el mvp, que sea en el robo»; Caprini no estaba publicado, así que no hizo falta
  pasarle nada a nadie; `FXP.capri.st`, ~5.3 s según lo largo del nombre del equipo): las fichas robadas fallan y sale «> ROBO DETECTADO»,
  la pantalla se apaga como tele vieja (dos mitades negras hasta una raya y un puntito), una terminal roja escribe «> REINICIANDO
  SISTEMA» con su barra y porcentaje, «> TRANSFIRIENDO N PUNTOS…» y «> PUNTOS → EQUIPO ✔», prende desde una raya con destello,
  interferencia y la imagen que brinca (`#game` en el juego, `.vt-cam` en la vitrina), los puntos salen volando (`fxHoldFly`), una mira
  roja se cierra sobre su marcador, onda y «¡SISTEMA REINICIADO!», y su animalito del marcador se queda
  brillando con chispazos; en ligero solo calor, un parpadeo negro y el brillo. Mini demo en `pdPlay` (`vest2.js`) igual en chiquito.
  En la entrada «Apagón» ya no salen las «líneas de campo» que giraban alrededor de la fila al reventar (el dueño dijo que parecían un
  átomo).
  **Efecto especial del fondo** (solo Caprini por ahora; se prende o apaga en el vestidor, categoría Fondo, caja `#fgbox` de
  `vest2.js`; se guarda en `PF.eq.fg`): con él, el animalito usa `fo_caprig` (`foFx()` en `logros.js`) y `avGlitch()` en `tienda.js`
  lo teletransporta con los rayos (se carga, un rayo lo deshace en 6 franjas, unos instantes no está y otro rayo lo arma), al compás
  de los relámpagos del fondo; en modo ligero no se glitchea. Videos: `capri_grabar.py`, `glitch_grabar.py` y la vitrina
  (`grabar.py capri` → `fuente/rediseno/vitrina/capri.mp4`). Caprini ya está completo (no quiere más poderes).
- **Sets de regalo** (dic 2026, lo pidió el dueño: Papupistan y Caprini son regalo para 2 personas, sin requisitos): `SETG` en
  `tienda.js` (`setGItems`/`setGOf`/`setGive`; piezas = SHOP con `set:<id>` + sus poderes de `PWR` + `x`). Ya no hay misiones
  (`SETCH={}` en `eventos.js`; la maquinaria de `diario.js` se queda para otros sets) ni compra. El creador lo regala en su panel
  («🎁 Regalar set», `#csetf`): va por `/cuenta/darlogros` como el «logro» `set<id>` (el servidor ya acepta cualquier id de letras
  y números, no hubo que cambiarlo) y `regGive()` en `app.js` (lo que cobra `regalos()`) le da todas las piezas, pone el poder solo
  y avisa «¡Regalo especial!». Cada pieza dice «🎁 Regalo especial · set «…»» (`setTxt`/`cosOrigin`). Prueba: `tpapu`.
  ✅ **Regalos con mensaje y caja de regalo** (dic 2026, en la rama): la lista del panel se arma sola con `giftSets()` (`tienda.js`:
  los de `SETG` y los sets del 1.er lugar de cada mes de `TPSETS`, id `tp<AAAAMM>`, p. ej. `tp202611` = «Kaiju volcán»; `giftSet`,
  `giftPiece` = nombre, icono y categoría de cada pieza). El creador puede escribir un mensaje (`#csetm`, hasta 160 letras; el
  servidor lo limpia y lo guarda en `m` del regalo en `/cuenta/darlogros`). Al cobrarlo, el celular enseña la **caja de regalo**
  (`gbShow`/`gbNext`, cola `gbQ`; espera a que no haya aviso de logro ni botón en juego): se abre al tocarla, dice el mensaje y las
  piezas, y trae «🎬 Ver el set» (vitrina), «✨ Ponérmelo todo» (`gbWear`: cada pieza en su casilla, los poderes y el animalito) y
  «Cerrar». En el vestidor, «Mis sets» (`#vtools`, `vest2.js`) tiene el botón de la vitrina de cada set completo que tienes. Dibujo
  de la caja: provisional (CSS, `.gbox`/`.gb-*` al final de `app.css`). Prueba: `tregalo`.
✅ **v94 (dic 2026, publicada; lo pidió el dueño)**: 3 arreglos del celular y la IA para respuestas parecidas.
- **Junta para robar con lo que contesta el otro equipo**: antes la hoja de la junta tapaba el juego y no se veía qué decía el otro
  equipo. Ahora trae una franja en vivo (`#chatlive`, `chatLive()` en `app.js`, estilos `.chat-live`/`.cl-…` al final de `app.css`):
  sus ✕, quién contesta, los cuadritos mientras escribe (sin las letras, como en la tele), qué dijo y si estaba; vibra y brinca al
  destapar o tachar. Sale aunque la junta esté chiquita, y la hoja de robo es más bajita (62 % del alto) para ver el juego arriba.
  Usa `GV.say` (lo de `sayV()` de la tele). Prueba: `tjlive`.
- **Vigilante del juego en vivo** (el dueño: «a veces se traba en una imagen»): (1) `ver.html` arma cada parte de la vista por
  separado (`VS` en `j_ver.js`): si una truena, las demás se siguen actualizando (antes un error a la mitad congelaba todo); el
  marcador ya no se queda esperando una animación que no regresó (`FLY` con hora, 4 s). (2) `ver.html` contesta `ver-ok` a cada
  vista y `ver-err` si algo truena; el celular (`VW`/`verReload` en `app.js`) la recarga sola sin salir de la sala si en 6 s no
  contestó (congelada) o si no cargó en 15 s (máx. una vez cada 20 s), o si truena 3 veces en 15 s (máx. una vez cada 2 min).
  (3) Si el botón del celular se quedó esperando mientras la tele ya está en otra cosa (se perdió el aviso), se acomoda solo a
  los 6 s. (4) La tele repite la vista cada 3 s aunque no cambie (`LASTVT` en `j_cel.js`), así un aviso perdido se arregla solo.
  Todo se anota en el registro de red de la sala (`vlog` → `NH.net.note` en `nethost.js`): así, si vuelve a pasar, se ve cuándo
  y por qué. Prueba: `tvigil`.
- **IA para respuestas parecidas** (`fuente/juego/j_ia.js`, envuelve `judge`; servidor `/ia/juzgar` en `servidor/src/index.js`
  con Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, binding `AI` en `wrangler.toml`): cuando lo que escribieron no sale
  igual en el tablero, la tele pregunta (4 s máx.). «alto» = cuenta sola (o «ya salió» si esa ya estaba) y la tele avisa ««x» cuenta como «y»»;
  «medio» = decide el admin («¿Cuenta?» con «Parece que sí, pero hay duda»); «bajo», sin internet, sin IA o tarda = como siempre. Solo se manda
  la pregunta, lo que escribieron y las respuestas (con 2 formas de cada una), nunca nombres. El servidor limita a 40 por minuto
  por lugar y recuerda lo ya preguntado. No aplica en el Cara a cara ni en la Ronda Relámpago. **v98 (lo pidió el
  dueño)**: siempre prendida (ya no hay opción en Ajustes; `CFG.ia=1` fijo) y en el tablero no se ve que es una máquina: mientras
  pregunta, «🤔 Pensando…» (antes «🤖 Revisando…») y los avisos sin robot ni «IA». Gratis con lo del día de Workers AI (10 000 «neuronas» al día, unas
  mil preguntas; en el plan gratis, si se acaba, solo deja de contestar). **Ojo**: la IA no corre en `wrangler dev` sin la llave
  de la cuenta; para las pruebas del servidor usar `npx wrangler dev -c wrangler.local.toml` (igual, sin la IA). Prueba: `tia`
  (imita al servidor).
  **Listo para cambiar a Claude (dic 2026, apagado)**: `iaPedir()` en `servidor/src/index.js` usa la librería oficial
  (`@anthropic-ai/sdk`, en `servidor/package.json`; la publicación hace `npm ci`) con `claude-haiku-5-5` solo si en Cloudflare están
  el secreto `ANTHROPIC_API_KEY` (`npx wrangler secret put ANTHROPIC_API_KEY`) **y** la variable `IA_MOTOR = "claude"` (en `[vars]`
  de `wrangler.toml`); si no, o si Claude falla, la de Cloudflare. Para probar el servidor en local ahora hace falta
  `(cd servidor && npm install)` antes de `wrangler dev`.
✅ **v95 (dic 2026, lo pidió el dueño: «sin pantalla es prácticamente injugable», «el celular se congela»)**:
- **Vista propia del celular** en el modo «cada quien en su celular»: ya no se carga la copia de la tele (`ver.html` en el `iframe`
  `#gvf`, pesada y la que se trababa); el celular arma su vista con lo que manda la tele (`gvDraw`/`gvNat`/`gvFl`/`gvCin` en `app.js`,
  estilos al final de `app.css`, `#v-play.gvn`): marcador, «Ronda N de M · Vale ×N» (y el premio en la 1.ª ronda), pregunta, quién
  contesta con su animalito y sus cuadritos mientras escribe, qué dijo y si estaba (`#gvwho`), tablero con pistas (`.gv-hn`), ✕ y
  reloj, aviso de robo (`#gvbn`), la junta del otro equipo (`#gvjt`), avisos grandes como la cinta de la tele (`#gvcin`: ¡Robo!,
  ¡Prepárense!, +puntos, comodines, pregunta de oro, ganaron) y la Ronda Relámpago (`#gvfl`: quién contesta, cuánto lleva y, al
  destapar, las respuestas con sus puntos). La ruleta, el botón, el final (`#finph`) y la junta ya eran propios del celular. En
  Mi perfil → «📱 El juego en tu celular» (`#gvncard`, `gvnSet`) se puede regresar a «📺 Como en la tele» (`bt-gvn=0`). Las pruebas
  viejas van con la de antes (`pinprueba.py` pone `bt-gvn=0`); la nueva: `tcelv`. Arreglo de paso: el botón para cerrar la vitrina
  usaba la clase `.gv-x` igual que los ✕ del celular (ahora `.gvit .gv-x`), y los animalitos del marcador ya no se redibujan con
  cada mensaje de la tele.
- **Compu con la ventana bajita** (`j_big.js`, al final): el juego mide ~1030 px de alto (1120 en 1920 de ancho); si no cabe, se
  achica todo junto con `transform` (como la sala) y un margen negativo (con `display:flow-root` en el body para que no se salga),
  así siempre se ven «Vale ×N», el marcador, la pregunta, el tablero y los botones sin mover la barra. No aplica en la tele (`tvlow`)
  ni en `ver.html`. Se achica con la propiedad `scale` (Chrome 104+; si no hay, `transform`): así no se pelea con los efectos que mueven
  `#game` con `transform` (temblores de `kQuake`, brincos de Caprini…), que antes lo regresaban a su tamaño mientras duraban. Ojo: las pruebas a 1280×720 ya corren con el juego achicado (~0.7). Prueba: `tfit`.
✅ **v96 (dic 2026, el dueño aprobó las 4 demos)**: títulos con efecto propio (ver «Títulos con efecto propio»), Atemporal B
«Tiempo borrado» para el creador (ver el set «Atemporal»), el burrito de posada del nivel 30 del Pase de Navidad y las parejas en la
sala (hilo de luz y entrada juntos, ver «Parejas en la sala» en «Logros de dupla»).
✅ **v98 (8 dic 2026, publicada; lo pidió el dueño)**: la IA de respuestas parecidas siempre prendida (sin opción en Ajustes) y en el
tablero «🤔 Pensando…» sin robot (ver «IA para respuestas parecidas» en la v94). Ronda completa: 121 bien.
✅ **v99 (8 dic 2026, lo pidió el dueño: «vamos a quitarle sonido a todos los sets, no me gustaron»)**: ningún set suena
(se quitaron `FXSND['lava:…']` y `sounds/lava_*.mp3`; los `kSnd` se quedan, callados). `tpow` revisa que no haya sonidos de sets.
Publicada el 8 dic (solo el commit de la v99, sin Holograma). Ronda completa: todo bien (ver «Lo que falló»).
✅ **v100 (8 dic 2026)**: el set «Holograma» (premio del 1.er lugar de diciembre), aprobado por el dueño con el video sin sonido
(«está perfecto»). Ver «Set cyberpunk de diciembre». Ojo: es la primera versión de 3 cifras; el juego solo compara versiones con
igual/distinto (`updCheck`, `newsShow`, caché del `sw.js`), así que no importa el orden.
✅ **v102 (9 dic 2026)**: la 2.ª versión del set «Holograma» (robo, MVP, aura, caballo y finales propios; ver «Set cyberpunk de
diciembre») y sin el atorón del robo al arrancar en las teles. Ronda completa: 122 bien, ninguna falla.
✅ **v103 (9 dic 2026, lo pidió el dueño antes de dejar el juego en pausa; «no hagas nada más»)**: las apuestas de los de «Solo
ver» ya se cobran al terminar. Antes la tele mandaba el «fin» solo a quien tenía equipo (`j_ev.js`), así que al espectador nunca le
llegaba y solo se le devolvía a las 6 h. Ahora a los que no tienen equipo les manda `{t:'x',k:'betfin',w,pod:[{uid,r}]}` y `grupo.js`
cobra con `settle()` (lo mismo que hace con «fin»; sin anotar la partida como jugada). `tbet` ya revisa a un espectador que apuesta.
**En pausa por ahora** (lo dijo el dueño): las mejoras de Papupistan (la revisión con 🔴/🟡 ya se le dio) y las funciones a medias.
✅ **v104 (13 dic 2026, lo pidió el dueño: «ya estoy harto de las animaciones de entrada que no salen, ya pon para que siempre salgan
al entrar»)**: las entradas salen SIEMPRE que alguien entra a la sala (`j_ent.js`). Antes no salían si esa persona jugó la partida
anterior en esa sala en las últimas 3 h (`j-entr`, ya no se usa), si salía y volvía a entrar (`j-entd` duraba 3 h por sala) ni si la
tele tenía una partida guardada a medias (`entLive` miraba `hasSaved`). Ahora `j-entd = {u, v}`: `v[uid]` = última vez que se le vio
(se revisa cada 2 s, también durante la partida); si no estaba o se fue hace más de 30 s (`ENT_GONE`), es una visita nueva y se le
borra lo ya hecho (también las de pareja). Quien se queda en la sala entre partidas no la repite (`entStart` anota las de todos al
empezar), ni si la tele se recarga rápido. `entOk` ya siempre dice que sí. Pruebas: `tent`, `tentme` (y siguen `tent2`, `tduo`).
✅ **v101 (9 dic 2026, lo pidió el dueño: «mi tele es una Samsung nueva y debería ver los efectos completos»)**: las teles nuevas ya no
se quedan en modo ligero para siempre (ver «Teles nuevas con efectos completos» en «Reglas del dueño»). Prueba nueva: `ttvlite`.
✅ **v97 (dic 2026, lo pidió el dueño con una captura de su Android; aprobada y publicada el 8 dic)**: la vista
propia del celular (`#v-play.gvn.gvon`) igual que la tele.
- **Tablero «Rosa mexicano»** (bloque «v97» al final de `app.css`): fichas **rosas** (con el visto bueno pidió «rosas, no moradas»;
  en la tele siguen moradas) con su número rosa de orilla dorada, destapadas de un rosa más claro y con brillo, con letras de aeropuerto (cuadritos `.l2-c`, como la tele) y los puntos en dorado; `gvAfs()` en `app.js` escoge el tamaño de
  letra de cada respuesta (de 10 a 18 px; si es muy larga, en dos renglones).
- **Pregunta con letras de aeropuerto que giran** (`gvQ`/`gvFlip`/`gvCells` en `app.js`, antes de `gvDraw`): cada letra da de 3 a 5
  vueltas con su sonido (`flap`, bajito y espaciado) y al final `flap2`; las respuestas al destaparse también giran. En modo ligero,
  con «menos movimiento» o con el celular en segundo plano salen de una vez. Si la pregunta es larga se achica (`long`/`xlong`).
- **Tu ícono de arriba a la izquierda** (lo pidió 4 veces). **Por qué regresaba**: el ícono se dibuja en varios lugares con reglas
  distintas (tu barra `#me .me-av`, la tarjeta de «va a contestar» `#gvwav`, el marcador `.gv-t i` y la tele/`ver.html` `.tk>i`), y en
  tu barra una regla vieja (`.me .l3-svg`) dejaba el DIBUJO más chico (36 o 30 px) que su cuadro (40 px) y pegado arriba a la
  izquierda, mientras el aura se centra en el CUADRO: quedaba chueca y se veía gigante. Los arreglos de antes (v74 recorte, v91 aro
  delgado) solo tocaban el aura, nunca el dibujo. Ahora el dibujo llena su cuadro, el aura va completa a 160 % (igual que en «va a
  contestar»; `.me-av` ya no está en la lista de recortadas de `auras.js`), con margen para no cortarse arriba ni tapar nada, y la
  guirnalda navideña va detrás de la barra. Tu nombre lleva «…» si no cabe (`.me-n`) y tu título solo sale si cabe entero (`.me-tm`
  equipo, `.me-ti` título; si no cabe se va a un renglón escondido). El medidor de racha 🔥🔥🔥 (`#rxm` de `evo.js`) también es un
  `<span>` de tu barra y las reglas del nombre lo volvían columna aplastada (asomaba un fueguito cortado junto a tu nombre): ahora va
  en fila y chiquito (`.pbar #me .rx-m`).
- **Comodines sin encimarse**: `cmdFit()` (al final de `drawCmdBar`, al cambiar de tamaño y al cargar las letras) mide si el nombre
  de algún botón (Pista, Silencio, Junta…) se sale de su botón y los va acomodando en 3 pasos (`snug` más pegados, `tight` en
  columna, `tiny` letra más chica); los comodines nuevos (`#c2bar`) dejan lugar al botón de reacciones.
- Prueba nueva `tcelv2` (Android 412×915 e iPhone 390×844 con el set y aura del creador puestos; con `PORT=8791` corre contra otra
  copia para las capturas de «antes» y con `VIDEO=<carpeta>` graba lo que ve cada celular). Ojo: el celular se pasa solo a modo
  ligero si va lento (`avatars.js`, `lite-auto`), y en ligero a propósito no gira nada; por eso la prueba pone `lite=off`. `taura2` ahora espera el aura completa en tu barra. Se quitó el nombre real del dueño de
  `tme`, `tme2`, `tme3`, `taura2` y `fuente/rediseno/v91/neon.html`.
- **Ventana «¿Cuenta?» de la tele** (8 dic 2026; `tarb` falló dos rondas seguidas y el dueño pidió revisar si a un jugador de verdad
  también le tapaba: sí, iba en medio de la pantalla y tapaba hasta 4 fichas y la pregunta, y quien maneja la tele no podía destapar
  esas con el mouse). Ahora va en una tira debajo del tablero (`arbPlace` en `j_ask.js`, clase `.dock` en `juego.css`): mide `#marq`
  y se pone en lo que queda libre abajo; si ahí no cabe, arriba del tablero; se vuelve a acomodar cada 0.5 s mientras está abierta
  (el juego se reacomoda un poco después de cambiar de tamaño). Revisado en 1280×720, 1920×1080, 1366×768, 1024×768, 800×600 y con
  letra grande: no tapa ninguna ficha. **Regla del dueño**: si una prueba falla porque algo tapa un botón, primero revisar si a un
  jugador de verdad también le tapa; si sí, se arregla el juego, no la prueba.
🧩 **v92 (dic 2026, en la rama de trabajo `v92`; sin subir la versión)**: 4 arreglos que pidió el dueño.
- **Volumen por aparato** (Música y Efectos, de 0 a 100, de entrada 70; la barra va al cuadrado). Tele: `volGet/volSet/volG` en
  `fuente/game/src/new.js` (llaves `j-vmus`/`j-vfx`; en la vitrina dentro del celular, `?vitsolo=1`, las del celular `bt-…`). Las
  ganancias `VF` (efectos) y `VM` (música) van **después** de cada compresor (`audComp`; antes del compresor casi no se notaba);
  `sf('m:…')` (cortinilla, ganaron, oro) va por la música, y las mañanitas (`j_ev.js`) usan `volG('m')`. Barras en Ajustes
  (`#volaj`) y en el botón 🔊 de la cabecera (`#volb` → `#volp`, también a media partida; cierra con Escape o tocando afuera);
  código en `j_mus2.js` (`volUI`, `__j.vol`). `mkver.py` las quita de `ver.html`. Celular: Mi perfil → «Este aparato» (`#volcard`,
  `pvol…` en `app.js`, llaves `bt-vmus`/`bt-vfx`; `VO` después del compresor, ahí pasan también los sonidos que manda `ver.html`)
  y «🔊 Volumen» en el inicio (`#hivol`, abre el perfil en esa tarjeta). Prueba: `tvol`.
- **Moneda dibujada** (el emoji no existe en todos los celulares): `<i class=coin></i>` (sin comillas: cabe en cualquier texto
  del código) con su dibujo SVG y `coinTx`/`coinEsc`/`coinH` al principio de `avatars.js` (sirve en celular, tele, `ver.html` y
  vitrinas). El cambio lo hace el script `moneda.py` (está fuera del repo, en la carpeta de borradores de la sesión de v92; se puede
  volver a correr tras juntar ramas: `python3 moneda.py <repo> [--ver]`): en comentarios y atributos (`title`, `aria-label`…) pone
  «fichas», y también en `cosOrigin` (`logros.js`) y `setTxt` (`eventos.js`), que pasan por `esc()` en `vest2.js`. **Lo que pinta
  texto** (avisos `toast` del celular y de la tele, `#unlt`/`#unld`, botones de «¿Pagar…?», «¿Regalar…?», novedades) usa
  `coinTx`/`coinEsc`; si algo nuevo con moneda va por `textContent` o `esc()`, cámbialo a esos.
- **«🏠 Volver al inicio» en el celular** sin salirse de la sala (`goHome`/`goGame`/`roomRow`/`overSync` en `app.js`): en el final
  (`#finphhome`), en el botón y en el juego dentro del celular ya que terminó (`#phome`/`#gvhome`, con `P.over`) y «🏠 Inicio» al
  escoger equipo. En el inicio sale «Sigues en la sala ABCD» (`#hiroom`: volver o salir). Si la tele empieza otra partida, el
  celular regresa solo al juego. Prueba: `tmenu`.
- **Final de la tele**: el final nuevo (MVP, SVP y momentos, `j_show.js`) ES el final; el viejo (corona, animalitos, medallas y
  momentos) ya no sale en la tele. Al terminar (o saltarlo) queda el **cierre** (`finCierre`, `#fin.j-cierre` en `body.html`:
  quién ganó, marcador, premio, foto de los campeones y los botones de siempre; con `j-e2=0` sale directo, y en ligero la
  función va en su versión quieta y el cierre sin animación ni confeti). La foto
  que llega a media función sale en una esquina del escenario (`finPicStage`, `#shpic`) y luego en grande en el cierre;
  `finHide` también quita la función. `ver.html` (la pantalla dentro del celular) sigue con su final de antes (`j_fin.js`; su
  `#fin` lo pone `mkver.py`). Pruebas que cambiaron porque esperaban las medallas en la tele: `te2v`, `tskip` (ahora prende el
  final nuevo para votar que se salte) y `tfin` (solo imprime).
✅ **Burrito de posada (nivel 30 del Pase de Navidad), aprobado y publicado en la v96** (dic 2026): el dueño mandó
la imagen de Gemini (`fuente/burrito/ref/burrito.jpg`: burrito gris con copete oscuro, nochebuena en la oreja, sarape y farolito). Se
dibujó como los demás animalitos (`AV1.burrito` en `avatars.js`, estilo 1, con las piezas de siempre: `blob`, `eI`, `ck`, `body`), con la
forma y los colores de la imagen y de fondo la noche con foquitos de posada; el farolito no se puso (en chiquito no se entendía).
Decisión chica: no se usó el calcado del kaiju (contorno negro): así combina con los otros animalitos. Va en `AVSHOP` (`ps:'2026-12'`) y
en `SHOP` (`k:'av'`, `ns:1,ps:30,pm:'2026-12'`, para que diga de dónde sale). Se da al llegar al nivel 30 (`PSETS['2026-12'].av.id`,
`pavGive` en `diario.js`) y a quien ya había llegado (`PF.rw['pav:'+mes]`). En el pase ya sale dibujado (`.ps-avi`). Capturas:
`fuente/rediseno/burrito/` (`junto_a_3.png` = junto a 3 animalitos en grande y en chiquito; `junto.html` las arma). Pruebas: `tpase`, `tani` (27).

📨 **Esperando al dueño** (el logo ya quedó): el **logo nuevo de la app** (le pareció feo el de ahora; 1.ª muestra A «La burbuja»,
B «Los ceros que hablan», C «La placa del tablero» en `fuente/rediseno/logo.html` y `logo/opciones.png`: **no le gustaron**;
2.ª muestra con los animalitos: D «La familia del tablero», E «La placa del ajolote», F «El botón y sus fans» en
`fuente/rediseno/logo/logo2.js` (`logo2(k)`, se arma con `AVM`) y `logo/opciones2.png`: **tampoco le gustaron** (dic 2026). Él pidió una 3.ª ronda: G «El letrero de neón», H «Papel
picado», I «La carta de lotería» (el ajolote) y J «Las letras del juego» (el mismo logo de letras de la app) en
`fuente/rediseno/logo/logo3.js` (`logo3(k)`, se arma con `AVM`) y `logo/opciones3.png`. ✅ **Escogió la J** (dic 2026):
publicada en la **v90** como icono de la app (`icons/icon-192.png`, `icon-512.png` e `icon-maskable.png`, esta con las
letras dentro del círculo del 80 % del centro). Se rehacen con `python3 fuente/rediseno/logo/hacer_icono.py` (no necesita
servidor). El logo de letras de `index.html`/`#spl` ya era ese, no se tocó), la **imagen del conductor** (los textos para Gemini y una
imagen de 3 animalitos para adjuntar están en `fuente/conductor/`) y qué **logros de pareja y de clasificatoria** quiere
(propuesta abajo, en «Logros de dupla»).
1. **Demos primero (rápidas)**:
   - Voz del conductor: voz original y gratis (TTS libre), estilo conductor de concursos, animada y natural, sin imitar a
     nadie real. Frases generadas de antemano (archivos), exactamente a la par del texto en pantalla (se precargan y el
     texto sale cuando empieza el audio). No lee nombres de jugadores ni de equipos. Demo con «¡Encuestamos a 100
     personas!», «¡Y la gente dijo…!», «¡Robo!», «¡Ronda Relámpago!», «¡Ganaron!» y una pregunta con respuestas de ejemplo.
   - Música de fondo y cortinilla original de «¡100 Familiares Dijeron!».
   - Decoración navideña.
   - Imagen para presumir al final de la partida (el mejor momento, lista para WhatsApp).
2. **Eventos de temporada** (prioridad por la fecha):
   - En fechas especiales, al crear la partida se escoge Normal o Especial (preguntas temáticas). Durante el evento se
     decora todo: sala, tablero, vestidor y celular.
   - Fechas chicas: regalos por entrar cada día.
   - Fechas grandes: misiones de evento, racha del evento y una **ficha de evento** única muy rara (cae al terminar una
     partida, en la pregunta del día o en las misiones del evento; probabilidad calculada para que, jugando unas
     partidas al día todo el evento, sea posible pero de panzazo). La ficha da el artículo exclusivo del evento (solo se
     consigue así).
   - Easter egg en cada evento grande: se avisa que existe (sin los pasos) y da monedas según su dificultad.
   - **Navidad a Reyes**: 24 dic – 6 ene, preguntas de posadas, Navidad y Año Nuevo.
3. **Razones para volver**: misiones diarias y semanales (monedas) · pase de temporada gratis con niveles y premios ·
   pregunta del día en el celular (encuesta diaria; ves qué contestó tu grupo; las respuestas sirven para crear preguntas
   como el modo encuesta; da monedas) · racha diaria de la pregunta del día (buen premio cada 7 días) · **estampas
   rehechas**: ya no se compran; caen en misiones, racha, pregunta del día y con poca probabilidad al terminar partida;
   repetidas → monedas; álbum en el perfil con avance; completar colección da premio · notificaciones inteligentes (solo a
   quien entró en los últimos 2 días, máx. 1 al día, nunca de noche; tienda nueva, cumpleaños, misión al 80 %) ·
   cumpleaños (tarjetita al abrir el vestidor; guarda solo día y mes; ese día marco especial, mañanitas libres de
   derechos en la sala y monedas).
4. **Vestidor**: probador en vivo (todo, aunque esté bloqueado, en su contexto: caballo en carrilito con estela, aura en
   tu animalito, letras en una ficha, burbuja con mensaje, título bajo tu nombre, fondo, entrada en una mini fila,
   poderes como mini demo; si está bloqueado, «Cómo conseguirlo») · «Así me ven los demás» (fila, tablero, chat y carrera)
   · conjuntos (hasta 3 con nombre) · «Sorpréndeme», puntito de «Nuevo» y comparar puesto vs. nuevo · versión simple en
   celulares lentos.
5. **En grupo**: reacciones mejoradas (más grandes y animadas, combo si 3 mandan la misma, con el estilo de su burbuja o
   aura, anti-spam) · apuestas antes de la partida (equipo ganador o MVP; máx. 20 % de tus monedas) · torneo (desde el
   panel del dueño con código; 3 a 5 partidas, tabla en vivo, ceremonia, título y marco «Campeón del torneo» con fecha,
   monedas e historial) · escudo por dupla (nombre y escudo la primera vez; si no, uno generado) · química de equipo
   (presentación: «Juntos: 8 ganadas, 3 perdidas»; perfil: «Tu mejor compañero») · logros de dupla (desde mítico, con esa
   misma dupla sus cosas interactúan) · rivalidades («¡Rivales!» en la presentación) · revancha rápida (mismos o nuevos
   equipos) · resumen de la semana (botón en la sala) · historial de partidas.
6. **Partidas**: pregunta de oro (máx. 1 por partida, más probable si un equipo va perdiendo por mucho; puede remontar
   sin garantizarlo; el conductor la anuncia con suspenso) · **comodines** (opción en Ajustes; 10; a cada equipo le
   salen 3, escoge 2, uno por partida cada uno): pasar al compañero (+5 s), cambio de pregunta (antes de destapar),
   robo doble (solo ×1), +5 s (solo Relámpago), candado (si les roban, el rival se lleva la mitad; antes del 2.° ✕),
   tomar el turno (aunque pierdas el botón, no en Relámpago; si pierden la ronda el rival se lleva 50 % extra), reloj
   rápido (rival −5 s en su siguiente respuesta), espejo (devuelve el comodín), seguro (si pierden por 3 ✕ conservan
   20 % sin multiplicador, máx. 40), doble respuesta · **modo público** (Ajustes): los que no juegan votan, apuestan y
   ganan monedas; 2 comodines más: Señalar y Comodín del público · **botón**: revisar con datos reales si el anfitrión
   tiene ventaja y balancear.
7. **Clasificatoria** (con comodines): puntos de temporada (atinada, extra por la #1, ganar, MVP; robo = bono fijo; tope
   por partida) para la tabla del mes y el podio de los kaijus · mínimo de partidas · rangos Bronce, Plata, Oro,
   Platino, Diamante y «6-7» con divisiones · 5 de colocación, protección al subir, animación de ascenso · individual
   dentro del equipo · tabla en la sala, logros, cosmético desde Diamante y uno animado para «6-7», rango en la tarjeta
   de la presentación · premio de rango al final de temporada (insignia o marco) · el modo normal queda tranquilo.
8. **Cosméticos que evolucionan**: maestría desde legendario (3 niveles con retos de su tema; nivel 2 agrega capa,
   nivel 3 transforma con colores de energía a escoger; barra en el vestidor; mostrar un nivel más bajo) · racha en la
   partida (medidor que enciende el aura en 3 pasos; se reinicia cada partida).
9. **Conductor animado**: mascota original sencilla (estilo animalitos) con expresiones; conduce con la voz cuando el
   dueño apruebe la demo.
10. **Otros**: letra grande (opción solo para la tele) · tutorial rápido con imágenes para nuevos.

### Decisiones de la noche
- **Cómo quedó armado** (todo en la rama, sin publicar):
  - `eventos.js` (compartido celular/tele, va después de `tienda.js`): calendario `EVS` (Navidad a Reyes = grande, 24 dic–6 ene;
    fechas chicas con regalo diario: Candelaria, Amor y Amistad, Niño, Mamás, Maestro, Fiestas Patrias, Muertos),
    `evNow()/evKey()/evDay()/evLeft()`, `evQOk()` (las preguntas con `ev` solo salen en partida Especial de su evento), la
    decoración (`EVDECO.nav`: guirnalda con foquitos SMIL, nieve con `transform`, ramas de pino en las esquinas, gorritos de
    nieve `.ev-cap` en tarjetas; quieta en `.lite`/`.tvlow`) y las preguntas del día `QDQ` (+ `EVM.navidad.qdq`; `qdOf()`).
    **Para probar fuera de fecha**: `localStorage ev-test=navidad` (u `off`), `ev-date=AAAA-MM-DD`, o `?ev=navidad` en la tele.
  - Tele `fuente/juego/j_ev.js`: fila «¿Qué partida juegan? Normal / Especial de Navidad» (`#evrow`, arriba de «¿Juegas desde
    esta pantalla?»; en cada evento nuevo empieza en Especial), chip en el marcador (`#evchip`), `nextQ`/`flPickQs` prefieren
    las del evento (y ahí no aplica la regla de un tema por partida), `gend.ev` a los celulares, llave del grupo (`x`/`grk`),
    preguntas del día → encuestas del grupo (`ENCQ[1000+i]`), cumpleaños (marco `.ev-bd` y mañanitas una vez al día) y los
    datos de la imagen para presumir (`x`/`fin`). Prueba: `tev` (ya en `correr_todas.sh`).
  - Preguntas: `fuente/juego/evento_navidad.txt` (72) y `evento_navidad_rel.txt` (30, Relámpago); `merge.py` lee
    `evento_<id>.txt` y `evento_<id>_rel.txt` y les pone `ev`.
  - Celular `diario.js` (después de `app.js`; usa `window.__bt`, que ahora presta PF, pfSave, coinAdd, toast, accPost, etc.):
    página «Hoy» `#dia` (pestañas Hoy / Semana / Pase / Evento / Álbum) y filas en el inicio (`#hidia`, `#hiev`).
    Canal nuevo celular↔tele: `x` en hello/me (`window.__btX`) y mensajes `{t:'x',k}` (`NH.on.x`, `window.__btXh[k]`).
  - Servidor: `/cuenta/dia` y `/cuenta/diaver` (respuestas por día y llave de grupo; además el conteo general sin nombres) y
    `/cuenta/diatop` (creador: lo más contestado de 14 días). Se guardan 40 días.
  - `nube.js`: `rw` (premios ya dados, días del evento) y `qd` (respuestas) se juntan entre aparatos; `mi` (bases de las
    misiones y del pase) y `bd` (cumpleaños) los gana el aparato que los cambió al último (`o.x`).
- **Misiones**: 3 diarias y 3 semanales escogidas con semilla (día/semana + uid); miden cuánto subió un contador de `PF.c`
  desde el inicio del periodo (`PF.mi.bd/bw/be`). Se cobran solas con la animación de desbloqueo. Partidas de 1 sola ronda
  no cuentan para el pase ni el evento (para que no se haga trampa).
- **Pase**: uno por mes, 30 niveles de 120 ⭐ (`PF.c.pxp` − base del mes). Premios: fichas en todos, estampa cada 5, títulos
  «Pasajero Frecuente» (10), «Coleccionista de Estrellas» (20) y «Leyenda del Pase» (30; +500). Si ya tenías el título, +150.
  (Desde «Retos» cada mes tiene su tema y los meses con premios propios no dan esos títulos: ver «Retos y pase del mes».)
- **Pregunta del día**: 20 🪙 y 20 ⭐; racha = días seguidos contestando; cada 7 días +200 🪙 y una estampa. Durante Navidad
  salen preguntas navideñas. Los nombres de tu grupo salen junto a su respuesta (con la llave del grupo que da la tele).
- **Estampas = las piezas de las colecciones** (ya no salen en la tienda: `x.est`). Caen: misión del día 15 %, de la semana
  100 %, del evento 50 %, pregunta del día 12 %, fin de partida 4 %, racha de 7 días y niveles 5/10/15/20/25/30 del pase.
  Peso por rareza 6/4/3/2/1/0.5. Repetida = 25 % de su precio en fichas (mín. 20). El álbum está en «Hoy → Álbum» (falta
  ponerle un botón en el perfil).
- **Ficha de evento (Navidad)**: da el aura «Nevada mágica» (`au_navidad`, dibujo provisional en `AU.navidad`). Probabilidad:
  1 % por partida, 1.5 % por pregunta del día, 4 % por misión del evento (y por racha de 5+). Cálculo: quien juega ~3 partidas
  al día los 14 días, contesta diario y hace 6 misiones: 1−(0.99^42·0.985^14·0.96^6) ≈ **58 %**; quien juega 1 al día y contesta
  la mitad: ≈ **31 %**. Sin «lástima» (es suerte). Se ajusta en `EVM.navidad.tok`.
- **Secreto de Navidad**: una piñata 🪅 escondida (cambia de lugar cada día: perfil, tienda, «Hoy» o Jugar); hay que pegarle
  9 veces (las 9 posadas) → 300 🪙. En la pestaña Evento solo se avisa que existe.
- **Misiones y racha del evento**: 6 misiones (3 Especiales, 25 atinadas, 5 preguntas del día, 8 veces la #1, 6 ganadas →
  título «Espíritu Navideño», 7 días distintos → «Rey Mago del Tablero») y racha de días seguidos jugando (3, 5, 7 →
  «Alma de la Posada», 10, 14).
- ✅ **v92 (dic 2026, lo pidió el dueño: «que el evento de diciembre empiece ya»)**: el evento `navidad` va del **1 de diciembre al 6 de
  enero** (`a:'12-01'`). Navidad y Reyes siguen siendo lo más fuerte: «días grandes» `hot` (24, 25 y 31 dic, 1 y 6 ene; `evHot()`
  en `eventos.js`) con la ficha 3 veces más fácil (`hotX`) y regalo de 150 🪙 (`hotGift`, en `evGift` de `diario.js`). Como el
  evento es más largo, la ficha bajó a `tok:{g:.005,q:.008,m:.03}` (~55-60 % jugando seguido) y las misiones piden más (5
  Especiales, 40 atinadas, 10 preguntas del día, 12 veces la #1, 8 ganadas, 10 días) y la racha llega a 21 días (+600).
  **Tienda del evento**: piezas de `SHOP` con `ev:'navidad',evs:1` (gorro navideño, astas de reno, piel de caramelo, fondo
  de papel picado (`fo_papel`), burbuja de bastón de caramelo y los títulos «Me Tocó el Muñeco» (`ti_rosca`) y «Más Calientito que el Ponche»; dibujos
  provisionales en `ACC`/`SKPAL`/`FOND` de `tienda.js` y `.bu-navidad` en `cmd.css`). Solo se compran mientras dura el evento;
  salen arriba de la tiendita (`#shopev`, se redibuja con un `MutationObserver` de `#shopg`) y en «Hoy → Evento»
  (`evShopHTML`/`evShopDraw` y el clic `[data-evbuy]` en `diario.js`). Prueba: `tdia`.
- ✅ **Pregunta del día del grupo para todos (v92)**: el servidor junta las respuestas de los dos grupos del jugador (`diaver` con
  `g:[fam,ami]`) y dice si ya está la suya (`me`); si contestaste antes de que la tele te diera la llave del grupo, el celular la
  vuelve a mandar sola (`qdLoad`). Antes de contestar se ve quién ya contestó; al contestar, qué dijeron (`qdGrpHTML`). Con
  «Hoy» abierto se refresca cada 40 s. Prueba: `tqdg` (servidor de prueba, como `tresc`).
- ✅ **Texto de las estampas (v92)**: dice de qué colección es («🧩 Estampa de la colección «Pirata» 🏴‍☠️: ya no se compra…»).
  `trar` ya pasa (también se puso al día lo de «3 de 57 logros», que ahora está en `#lgsumt`).
- **Demos de la v91 (dic 2026), lo que dijo el dueño**:
  - «Hoy» en la barra + pase de cada mes (`fuente/rediseno/v91/hoy_pase.html`/`.png`): **aprobado, pero que NO se llame «Hoy»**:
    otro nombre que tenga que ver con lo que trae (pregunta del día, misiones, pase, evento y álbum). Decisión chica: **«Retos»**
    (la pestaña de adentro que decía «Hoy» pasa a «Del día»). Ojo: los premios del pase de diciembre que se repiten con la tienda
    del evento de la v92 (fondo «Noche de posada», título «Duende del Tablero») se quedan solo en el pase:
    en la tienda quedaron «Fondo de papel picado» (`fo_papel`) y el título «Me Tocó el Muñeco» (`ti_rosca`).
  - Títulos con efecto propio (`fuente/rediseno/v91/titulos.html`/`.mp4`): **la idea es perfecta, pero esos dibujos se ven feos**:
    la versión del juego tiene que verse mucho mejor (video antes de publicar).
  - Papupistan v9: «ya está bien por ahora».
  - El conductor se ve después. No entendió lo de la «foto del resumen del botón» (ver «¿El botón es parejo?»): se le explicó.
- 🧪 **Retos y pase del mes** (dic 2026, rama `retos`, sale de la demo aprobada `fuente/rediseno/v91/hoy_pase.html`):
  - **Barra**: «Retos» va en medio (`#tabbar [data-htab=retos]`, `.tb-ret`/`.tb-bub`, sale 30 px arriba de la barra; por eso
    `--navx` = 26 px se suma al espacio de abajo del inicio, el perfil, el aviso y el toast). Globito `#tbretn` = pregunta del día
    sin contestar + misiones a punto (80 % o más) + pase con nivel nuevo sin ver (`pend()`/`hiDia()` en `diario.js`; lo visto
    del pase en `bt-psv`); las pestañas de adentro con algo pendiente llevan puntito (`.dot`). Se marca mientras `#dia` está
    abierta (`navSync()` en `app.js` también mira `#dia`); tocar otro botón de la barra la cierra. Todo lo que el jugador veía
    como «Hoy» dice «Retos» y la pestaña «Hoy» se llama «Del día» (los id siguen igual: `#dia`, `data-dt="hoy"`, `__dia.open('hoy')`).
  - **Inicio**: arriba, debajo del logo, el recordatorio de la pregunta del día (`#hidia.hqd`, con la pregunta en `#hidiat`); se
    quita cuando ya la contestaste. La fila «Hoy» de abajo ya no existe (se repetía con la barra).
  - **«Del día»**: pregunta del día, racha, el pase en chiquito (`psMini()`, abre la pestaña del pase), misiones de hoy con un
    atajo a las de la semana (`[data-dtgo]`), cadena de misiones (si hay) y avisos.
  - **Pase del mes con tema**: `PSTEMA` (12 meses: «Pase de Reyes y Año Nuevo» … «Pase de Navidad», con emoji y 2 colores) y
    `PSETS` (premios propios por mes) en `tienda.js` (`psTema`, `psSetOf`, `psTxt`, `psLive`). Fichas por nivel de 60 a 200
    (`pcoin`), estampa cada 5. Los meses sin premios propios siguen con los títulos 10/20/30 (quien ya los tiene se los queda);
    los meses con premios dan sus piezas (`passOf`/`passCheck` en `diario.js`): fichas en `PF.rw['ps:mes:nivel']` y pieza aparte
    en `'pp:mes:nivel'` (así quien cobró las fichas antes de «Retos» también recibe la pieza). Cada pieza sale con su animación
    de desbloqueo y se pone sola si su casilla está vacía (`wearNew`); un título del pase no quita el que ya traes puesto; en
    un nivel grande con estampa, primero sale el premio y luego la estampa; los niveles de solo fichas se juntan en una tarjeta.
    `check()` solo redibuja «Retos» si algo cambió (si no, se borraría lo que estés escribiendo); el globito se pone al día siempre.
    Pantalla (`tabPase()`): tarjeta con el nivel (en diciembre en una esfera, si no en una medalla de sus colores), barra (de
    bastón de caramelo en diciembre), cuándo termina y cuántos días quedan, el siguiente premio grande en grande, la fila de
    premios que se desliza (`#pstrk`, se acomoda en el nivel que sigue), los premios grandes juntos y cómo se ganan las
    estrellas. Los premios grandes se tocan para verlos en el probador 👁 (`[data-pstry]` → `__vtry`).
  - **Premios de diciembre 2026** (`ps:12`/`pm:'2026-12'` en `SHOP`, `ns:1`: no se venden y no vuelven; dibujos provisionales):
    4 burbuja «Esfera navideña» (`bu_pnav`, `.bu-pnav`), 8 letras «Bastón de caramelo» (`wr:pnav`, `.w-pnav`, `WRIN.pnav`),
    12 título «Duende del Tablero» (`ti_duende`, `.tit-pnav`), 16 fondo «Noche de posada» (`FOND.fo_posada`), 20 aura «Luces de
    posada» (`AU.pnav`, `.aus-pnav`), 24 entrada «Nevada» (`ce_pnav`, `CARD.pnav`), 27 caballo «Reno» (`HSKIN.pnav`, astas y
    cascabel en `horseSVG`), 30 título «Leyenda del Pase de Navidad» (`ti_pnav`, `.tit-pnavl`) + **animalito exclusivo**.
    Cada pieza dice «🎟️ Pase de Navidad · nivel N · diciembre 2026» (`cosOrigin` y `setTxt`); en el vestidor salen con candado en
    «🎟️ Del pase de este mes» solo mientras el pase se puede jugar.
  - ⏳ **PENDIENTE: el animalito exclusivo de Navidad no tiene dibujo** (personaje: hace falta la imagen de referencia del dueño
    en Gemini y el método de «Ilustraciones nuevas»). En el pase sale en silueta con «?» y «muy pronto». A quien llega al nivel
    30 se le anota `PF.rw['pav:2026-12']`: cuando exista el animalito, darle `av:<id>` (p. ej. en `tpFix` o al abrir) a todos los
    que tengan esa marca, y ponerlo en `PSETS['2026-12'].av`.
  - Prueba: `tpase` (en la ronda completa); `taura` cuenta 24 auras.
  - 📨 **Video de la demo** (esperando el visto bueno del dueño, porque los premios son arte nuevo y provisional):
    `fuente/rediseno/retos/retos.mp4` y la foto `retos.png` (inicio y pase lado a lado); los graba
    `fuente/rediseno/retos/retos_grabar.py` (celular de 390×844: la barra, «Del día», el «Pase de Navidad» con su fila de premios,
    el aura que se desbloquea en el nivel 20 y cada premio en grande en el probador; 37 s, revisado con una hoja de cuadros).
  - Arreglo de paso (`unlShow` en `app.js`): en las tarjetas de desbloqueo míticas o más el nombre se va escribiendo; si se cerraba una
    y salía otra, el nombre de la de antes se seguía escribiendo encima de la nueva. Ahora se corta (`#unln._tk`).
- **Cumpleaños**: al abrir el vestidor sale la tarjetita (día y mes; «Ahora no» no vuelve a preguntar). Ese día: +300 🪙,
  marco dorado con 🎂 en la sala de la tele y mañanitas (`sounds/musica/mananitas.mp3`, del arreglo propio) una vez al día.
- **Avisos**: con «periodicsync» del sw.js (sin servidor de push): el celular deja su estado en la caché `bt-estado`. Solo
  funciona con la app instalada en Android/Chrome; en iPhone no hay forma gratis sin servidor de push (anotado).
- **Imagen para presumir**: botón «🌟 Imagen para presumir» en el final del celular; 1080×1350 con TU mejor momento (MVP > robo
  > la #1 > dedo más rápido > SVP > momento divertido > «¡Ganamos!»), animalito grande, marcador y fecha.

- **Avisos** (sw.js, `avisar()`): con «periodicsync» `bt-avisos` lee `/__estado` de la caché `bt-estado` (que `activate` ya no borra) y
  guarda el día del último aviso en `/__aviso`. Prioridad: cumpleaños > misión al 80 % > tienda nueva (que también recuerda la
  pregunta del día). Al tocarlo abre o enfoca el juego.
- **Panel del creador**: «📅 Pregunta del día → Ver respuestas» (`/cuenta/diatop`, en `diario.js`). Probado con wrangler.
  **Álbum**: botón en «Mi perfil» (`.palb`, abre «Hoy → Álbum» y dice cuántas llevas).
- **Música nueva** (demo; la hizo un agente con `fuente/musica/componer.py`, FluidR3 GM con licencia MIT; ver su `LEEME.txt`):
  en la tele va con `?mus=nueva` (o `localStorage j-mus2=1`; `?mus=vieja` la apaga) en `fuente/juego/j_mus2.js`: sala (o
  sala navideña en Navidad) con la sala abierta, juego durante la partida, cortinilla al empezar la 1.ª ronda y «ganaron» al
  final. Los loops ya vienen de una vuelta exacta (`TRK[n].one`). «Las Mañanitas»: arreglo propio de la melodía tradicional;
  **hay que oírla** (el agente no pudo escucharla). Falta usar `oro.mp3` (pregunta de oro, punto 6).
  ✅ **Lo que dijo el dueño (dic 2026)**: «la música de todo está increíble» (aprobada, también «Las Mañanitas», que iba en
  el video). Desde la v86 va **prendida de entrada** (`j-mus2` vale 1 si no hay nada; `?mus=vieja` regresa la de antes).
- **Vestidor 2** (`vest2.js`, demo): tocar algo con candado abre el **probador** (`window.__vtry(g,v,porqué)`, los candados
  traen `data-pg`/`data-pv`; los poderes `data-pwid`): «Lo que traes» contra «Así se vería» en su contexto (caballo en carril
  con estela, letras en una ficha, burbuja con mensaje, entrada en una mini fila con `ENT.fx(...,{prev:1})`, título bajo el
  nombre, aura/piel/fondo en el animalito) y «Cómo conseguirlo». Lo que ya tienes se sigue poniendo con un toque (así lo
  esperan las pruebas viejas). Debajo de «Lo que traes puesto» (`#vtools`): «👀 Así me ven» (sala, marcador, chat, respuesta,
  carrera y entrada), «🎲 Sorpréndeme» (al azar entre lo que tienes, con «↩️ Deshacer») y 3 conjuntos con nombre (`PF.sets`
  = `[{n,e,t}]`; se juntan entre aparatos con `o.x`, gana el más nuevo). Puntito rosa en cada cosa nueva (`VNEW` en
  `vOpen`). En modo ligero o «menos movimiento» todo quieto. Prueba: `tvest2`.
  ✅ **v88**: (1) **sin brincos**: el perfil y el vestidor ya no se rehacen enteros; `morph(el,html)` en `app.js` (antes de
  `profDraw`) solo cambia lo que cambió (`#profav`, `#profeq`, `#vsav`), deja en paz lo que llevan `data-ext` («Mi tarjeta»
  y «Poder» se dibujan aparte) y `#msbox`; la caja de maestría (`evo.js`) va debajo de la lista y se pone en el mismo
  momento (`__evo.sync(0)` al final de `profDraw`); el animalito grande del vestidor tiene el mismo margen con cualquier
  aura (`.vstage .vs-av` en `auras.js`). (2) **vista previa 👁 en todo** (también en lo que ya tienes, sin cambiar lo
  puesto): cada casilla va en `.pcw` con su botón `.pc-eye` (`data-eye`/`data-ev`; las de candado en `.pcw.lkw`) y los
  poderes también; abre el probador de `vest2.js`: caballos en una carrerita de 2 carriles («Así se ve» con la estela de tu
  aura contra «Lo que traes», `raceHTML`/`raceRun`, se repite), entradas en una mini sala (`sala()`, con Ana y Beto),
  poderes con su mini demo (`pdPlay`: tablero con fichas que se derriten, el aliento del MVP o las brasas; en ligero
  quieto) y auras con botones de nivel de maestría 1, 2 y 3 aunque no los tengas (`[data-vtl]`; en la caja de maestría
  «👁 Ver los 3 niveles», `[data-msprev]`). Prueba: `tprev`.
- **Pruebas**: `pinprueba.py` ahora apaga la tarjetita del cumpleaños (`bt-bdno=1`) y los eventos (`ev-test=off`) en todas;
  `tdia` y `tev` los prenden.
- **Voz del conductor** (demo): voz libre Kokoro (Apache 2.0; `fuente/voz/generar.py`, `frases.json`, `LEEME.txt`) en
  `sounds/voz/*.mp3`; en la tele `fuente/juego/j_voz.js` con `?voz=1` (o `localStorage j-voz=1`; `?voz=0` la apaga). Se
  precargan y el letrero (`#vzcap`) sale cuando empieza el sonido; baja la música mientras habla (`MUS.duck`). Nunca lee
  nombres. Dice: bienvenida, primera/siguiente ronda, al botón, está en el tablero / la número uno, tache / tres taches,
  robo, se llevan los puntos, Ronda Relámpago, ganaron / empate. Las 4 voces de muestra: `fuente/rediseno/noche/voz/opciones/`.
  Ojo: «¡Robo!» a veces suena a «robot»; leer todas las preguntas costaría ~40 MB de audio (no se hizo).
  ❌ **Lo que dijo el dueño (dic 2026)**: la voz del video «está muy feo»; de las 4 muestras: «se escuchan sin emoción y muy
  artificiales». Sigue **apagada** (solo con `?voz=1`). Después dijo: **por ahora sin voz ni sonidos de público**. Opciones que se le dieron: probar Chatterbox (licencia MIT, trae
  perilla de emoción; necesita abrir huggingface.co, que está bloqueado en el entorno), sonidos de público libres
  (aplausos, «¡ooh!») en lugar de voz, o grabar las frases alguien de la familia.
- **Reacciones** (demo): más grandes, con la burbuja de quien la manda (`bu` en el aviso `react`, `reactFx` en
  `avatars.js`); si 3 distintos mandan la misma en 2.5 s sale «¡COMBO ×n!» al centro (`RXCB` en `j_cmd.js`,
  `reactCombo`); anti-spam: medio segundo entre toques en el celular. Prueba: `trx2`.
- **En grupo** (`fuente/juego/j_grp2.js`, demo): cada partida del historial guarda los uid de cada equipo (`pu`); química
  («🤝 Juntos: G ganadas, P perdidas» desde 2 partidas juntos), rivales («⚔️ ¡Rivales!» con 3+ duelos y diferencia ≤ 2),
  tu mejor compañero (aviso `chem` → `PF.bf`), «🔀 Revancha con equipos nuevos» (`#finmix`) y «Resumen de la semana»
  (`#wkbtn` en la sala). En el celular: «📜 Mis partidas» (`PF.hist`, 20 últimas, y torneos) en el perfil. Prueba: `tgrp2`.
- **Apuestas** (`grupo.js` en el celular, `betOk/betSend` en la tele; demo): antes de la 1.ª ronda, hasta el 20 % de tus
  fichas (mín. 10); equipo ganador paga ×2, MVP ×3; con empate se devuelve; si en 6 h no hay final, se devuelve. **Quien
  juega solo puede apostar por su equipo y por alguien de su equipo** (para que nadie gane dejándose perder); quien solo ve
  apuesta a lo que quiera y cobra con el aviso `betfin` (v103). Prueba: `tbet`.
- **Torneo** (`fuente/juego/j_tor.js`, demo): el anfitrión lo empieza (panel 🎛 del celular o botones de la sala) de 3, 4
  o 5 partidas; puntos por jugador: ganar 3, empate 1, MVP +2, SVP +1 (desempate: ganadas, luego atinadas). Tabla en la
  sala, chip en el marcador y ceremonia con podio; 1.º título «Campeón del torneo» (`tp_torneo`) y 500 🪙, 2.º 250,
  3.º 120, los demás 40; cada celular lo guarda (`PF.tor`). Se guarda en `j-tor`. Prueba: `ttor`.
- **Escudo por dupla** (en `j_grp2.js`, demo): equipo de 2 → nombre y escudo generados siempre iguales para esa pareja
  (`DUN`/`DUA`/`DUE`); si lo cambian a mano se guarda en el grupo (`own.duo[uidA|uidB]`). Solo se pone si el equipo
  trae su nombre de siempre o el de otra dupla.
- **Pregunta de oro** (`fuente/juego/j_oro.js`, demo): como mucho una por partida, nunca en la 1.ª ronda ni en el
  desempate ni al «Cambiar la pregunta»; probabilidad por ronda 12 % + diferencia/450 (máx. +45 %), y +25 % en la última si
  alguien va perdiendo por 100 o más (tope 85 %). Vale el **doble de lo que dio la ruleta** (`R.m*=2` justo antes de destapar
  la pregunta; con «rompe ruletas» ×8). Anuncio: con la voz prendida la sala se oscurece (`oro-sus`) y dice «Atención…
  ésta es… ¡la pregunta de oro!»; luego letrero, fanfarria `sounds/musica/oro.mp3`, lluvia de monedas (no en ligero),
  chip «🥇 Vale ×N» y tablero con borde dorado (`body.oro`). Los celulares lo ven (`view.oro`). Opción en Ajustes
  (`CFG.oro`). En las pruebas va apagada (`j-oro=0` en `pinprueba.py`). Prueba: `toro`. Capturas: `fuente/rediseno/noche/oro/`.
- **Comodines nuevos** (`fuente/juego/j_cmd2.js` en la tele y `comodines.js` en el celular; demo): opción en Ajustes
  (`CFG.c2`, apagada de entrada). Al empezar la partida a cada equipo le salen 3 de 10 al azar (`G.st.c2.d`; sin Ronda
  Relámpago no sale «+5 s») y escoge 2 (`p`) desde el celular o la tele; uno por partida cada uno (`u`). Los 3 de siempre
  siguen. Lo de cada ronda va en `R.c2x`. Reglas que se decidieron: pasar al compañero = el siguiente de la fila con +5 s
  (no con «cualquiera del equipo»); cambio de pregunta = solo el que tiene el turno y antes de destapar, se queda con el
  turno; robo doble = desde la 2.ª ✕ o ya robando, solo ×1; candado = antes de la 2.ª ✕ (el que roba se lleva la mitad);
  tomar el turno = justo después del botón, antes de contestar (si pierden la ronda, el otro se lleva ×1.5); reloj rápido =
  −5 s a la siguiente respuesta del otro equipo, aunque sea otra ronda (`S.rr`); espejo = regresa el reloj rápido o rompe
  el candado del otro; seguro = si les roban, se quedan con 20 % sin multiplicar (máx. 40); doble respuesta = si la
  siguiente respuesta escrita no está (o ya salió), otra oportunidad sin ✕ (si la pantalla marca ✕ a mano, sí cuenta).
  El celular recibe `{t:'x',k:'c2'}` y manda `{t:'x',k:'c2',a:'pick'|'use',c}` (en la tele `NH.on.x` → `XH`). Prueba: `tc2`.
- **Modo público** (`fuente/juego/j_pub.js` en la tele y `publico.js` en el celular; demo): opción en Ajustes (`CFG.pub`,
  apagada de entrada). Los de «Solo ver» votan en cada ronda qué equipo se la lleva (se cierra al destapar la primera o
  con la primera ✕; +10 🪙 si atinan; en la tele el chip `#pubchip` con cuántos votaron) y apuestan como todos
  (`grupo.js`). Los dos equipos traen 2 comodines más (`S.x`, no se reparten): 👉 Señalar (escogen a uno del público, que
  les sopla una respuesta) y 🙋 Comodín del público (todos escriben y les sale lo más repetido, juntando las que dicen lo
  mismo sin artículos ni plural: `pubKey`). El reloj se pausa hasta 12 s y la ayuda le llega a quien contesta como pista
  (`hint`). Prueba: `tpub`.
- **¿El botón es parejo?** (`fuente/juego/j_bzst.js`): aquí no hay partidas reales para revisarlo, así que cada pantalla
  guarda sus últimos 300 botones con 2 toques o más (`j-bzst`: quién tocó desde la pantalla y quién desde un celular, con
  su tiempo) y el registro de red de la sala (tocar el estado de conexión) enseña el resumen: cuántas veces ganó la
  pantalla contra las que le «tocaban» si todos fueran igual de rápidos y el tiempo típico de cada lado. Con 30 o más dice
  si conviene subir o bajar `BZ_TACTIL` (gana de más si es 1.5 veces lo esperado). ✅ **Dic 2026 (lo pidió el dueño: «que la tele
  mande las cuentas sola, solo números y sin nombres»)**: ya no hace falta la foto. Los botones en los que tocaron a la vez la
  pantalla y celulares se mandan solos al servidor propio (`bzqAdd`/`bzqSend` en `j_bzst.js`, cola `j-bzq`, en tandas cada 20 s;
  `d` = número al azar de esa pantalla en `j-bzd`, `v` = el `BZ_TACTIL` de ese momento) y allá se juntan los de todas las pantallas
  (`/cuenta/bzst` en `servidor/src/index.js`, guarda los últimos 3000 en `bz`). Para revisarlo: abrir
  `https://cien-familiares.100familiares.workers.dev/cuenta/bzst` (o `?dias=7`): `todo.r` = veces que ganó la pantalla ÷ las que le
  «tocaban» (1 es parejo, más de 1.5 gana de más), `ml`/`mp` = tiempo típico de la pantalla y de los celulares, y lo mismo por
  pantalla en `por`. Prueba: `tbzst`.
- **Letra grande** (`fuente/juego/j_big.js`, solo en la tele): opción en Ajustes (`CFG.big`, clase `body.bigtxt`, estilos al
  final de `juego.css`): pregunta, lo que escriben, tablero, nombres y puntos ~25 % más grandes; con letra grande una
  respuesta muy larga se puede achicar hasta `--k` 0.32 para caber. Prueba: `tbig`.
- **Tutorial con imágenes** (`app.js`, `TUT`/`tutGo`/`tutFirst`; demo): el «¿Cómo se juega?» de siempre ahora tiene 7 pasos
  (Únete, Escoge tu equipo, botón, contestar, ✕, comodines, ruleta; 4 s cada uno, por eso dice «30 s») y los 4 primeros
  llevan una captura del propio juego (`img/tuto/1..4.webp`, `#tutimg`; las demás su emoji). Sale **solo** la primera vez
  que alguien **nuevo** (sin partidas) llega a escoger equipo (`bt-tuto`); a quien ya jugó no. `pinprueba.py` pone
  `bt-tuto=1` en todas las pruebas; `ttuto` lo quita. Las capturas son provisionales (se rehacen si cambia el diseño).
- **Clasificatoria** (demo; tele `fuente/juego/j_clas.js`, celular `clas.js`, rangos compartidos `RKT`/`rkOf`/`rkBadge` en
  `logros.js`, estilos `.rkb`/`.tit-dia`/`.tit-67` en `cmd.css`): opción «🏆 Clasificatoria» en Ajustes (apagada: el modo
  normal se queda igual); se fija al empezar (`G.st.clas`) y prende los comodines nuevos (`c2On`). Cuenta desde 3 rondas y
  con alguien con rango (celular o perfil en la pantalla, v87) en cada equipo. **Puntos de rango (RP)**: ganar +20 · empate +5 · perder −12, más lo individual (atinada +2
  hasta 10, la #1 +3 hasta 9, robo +6, MVP +6, SVP +3; al perder cuenta la mitad y se pierden entre 2 y 12); tope +40
  (`clasCalc`). **Rangos**: Bronce, Plata, Oro, Platino y Diamante con divisiones III-II-I de 50 RP y «6-7» desde 750.
  **5 de colocación** (cuentan doble al ganar y la mitad al perder; mientras dice «Colocación n/5»), **protección al
  subir** (2 derrotas sin bajar del rango nuevo), animación de ascenso en el celular (`#rkres`, espera a que acabe el
  aviso de logro), tarjeta en «Mi perfil» (`#rkcard`), tabla de rangos en la sala (`#clastab`), rango en la tarjeta de la
  presentación (`presP`/`presCard`), chip en el marcador. **Tabla del mes** por grupo: columnas 5 y 6 de la temporada
  (`a[4]` puntos, `a[5]` partidas; `grMerge` ya suma 6): jugar 2 · ganar 10 · empate 5 · atinada 1 · la #1 +2 · robo +5 ·
  MVP +5, máx. 30 por partida, en la tabla desde 3 partidas (en el salón de la fama). **Cada mes**: insignia con lo más
  alto que llegaste y fichas (40/80/120/200/300/500), y los puntos a la mitad. Títulos para siempre: «💎 Diamante» y «🔥 6-7»
  (animado) (`TPTIT`, `__rkTop`). `PF.rk` se junta entre aparatos como `mi`. Prueba: `tclas`.
  ✅ **v87 (lo pidió el dueño)**: **el podio de la temporada sale de la clasificatoria** desde diciembre de 2026
  (`CLMIN`, `CLSP`, `CLDESDE='2026-12'` y `tpNew()` en `j_temp.js`): título «Campeón de temporada», fichas, set de los
  kaijus, la corona 👑, «Mata gigantes», «Podio» y «Bicampeón» salen de los puntos de la clasificatoria (`a[4]`) con
  mínimo `CLMIN` = 3 partidas de clasificatoria en el mes (`a[5]`). Los meses de antes (noviembre ya se repartió) se quedan
  con la tabla vieja. En el salón de la fama, la «Temporada» del mes ya es esa tabla (la vieja sigue en «Tabla de siempre»);
  sin clasificatoria en el mes no hay podio. **Quien juega desde la pantalla con su perfil lleva rango** (`clMe`/`clasMeGot`
  en `j_clas.js`; se guarda en `bt-prof` de ese aparato con `rkGame`/`rkRoll`/`rkNorm`/`rkPub` de `logros.js`, que ahora
  también usa `clas.js`; en la tabla del grupo cuenta con su `puid`). Su botón ya lleva la penalización de mouse y teclado
  (`BZ_TACTIL`). Para que cuente la partida hace falta alguien con rango (celular o perfil en la pantalla) en cada equipo.
  Prueba: `tclas2`. Logros de la clasificatoria: propuesta en «Logros de dupla» (abajo), esperando al dueño.
- **Cosméticos que evolucionan** (demo; celular `evo.js`, tele `fuente/juego/j_evo.js`, compartido `MSCOL`/`msClean`/`msCls`
  en `logros.js` y estilos `.aum2`/`.aum3`/`.aumc1-4`/`.rx1-3` al final de `cmd.css`, todo con `filter: drop-shadow` para no
  pelearse con las sombras de las auras). **Maestría** de las auras legendarias o más (rareza leg/mit/sec, las de logros
  `lg_…` legendarios o más, las de la tienda r≥4 y la del creador): se gana con el aura puesta al terminar cada partida de 2+
  rondas (jugar +3 · ganar +4 · atinada +1 hasta 5 · **reto de su tema** +4 cada vez hasta 16: el de su logro, o botones /
  la #1 / robos / atinadas según la rareza). **Nivel 2** (60): capa de luz; **nivel 3** (180): luz más fuerte y **color de
  energía a escoger** (Original, Rosa, Turquesa, Dorado, Morado). Se puede **enseñar un nivel más bajo**. `PF.ms` = puntos
  por aura, `PF.msp` = lo que quieres enseñar, `PF.eq.ms` = lo que se enseña (lo ve la tele). En el vestidor, categoría
  Aura: caja `#msbox` con la barra, el reto y los botones. Al subir de nivel: «¡Tu aura evolucionó!». **Racha en la
  partida**: atinada desde tu celular o botón ganado +1, ✕ al contestar o adelantarte la apaga; cada 2 seguidas el aura se
  enciende un paso (rx1-rx3, hasta 3); se ve en tu celular (`#me` con 🔥🔥🔥) y en la tele en la tarjeta de quien contesta
  (`#sayav`, `#sayrx`); se reinicia cada partida (`G.st.p[uid].rx`). Prueba: `tevo`. **Provisional**: la «transformación»
  del nivel 3 hoy es solo luz y color; la de verdad (cada aura con su capa propia) va con el rediseño y su visto bueno.
  ⏳ **PENDIENTE (lo confirmó el dueño, dic 2026): la transformación del nivel 3 de maestría.** Cada aura legendaria o más
  necesita su propia transformación (su capa extra con su tema, como pide la regla de «Ilustraciones nuevas» si lleva
  dibujos); se hace con el rediseño y con demo rápida antes.
- **Conductor animado** (punto 9): **no se empezó**. Es un personaje y la regla de «Ilustraciones nuevas» pide primero
  una imagen de referencia del dueño (hecha en Gemini, estilo de los animalitos). Ya se le dieron los textos para pedirla
  (`fuente/conductor/prompt_gemini.txt`: un tecolote conductor con saco turquesa, moño rosa y micrófono dorado; paso 1 el
  personaje adjuntando `referencia_estilo.png`, paso 2 la hoja con 5 caras). Cuando la mande: calcarla con el método
  de `fuente/kaiju/LEEME.txt`, hacer 4 o 5 caras (contento, sorprendido, suspenso, triste, festejando) y que la voz
  (`j_voz.js`) le cambie la cara con cada frase.
- **Logros de dupla** («desde mítico, con esa misma dupla sus cosas interactúan»): **no se hicieron** (necesitan dibujos
  de cómo interactúan las auras; queda para cuando el dueño diga cómo los quiere).
  ✅ **Aprobada (dic 2026): «sí a todos»** («pareja» = las mismas dos personas en el mismo equipo):
  - De pareja: poc «Buena mancuerna» (ganen 3 partidas juntos) · rar «Pase de magia» (tu compañero gana el botón y tú
    atinas la respuesta, 5 veces) · epi «Uña y mugre» (jueguen 25 partidas juntos) · mit «Dupla imbatible» (ganen 5
    partidas seguidas juntos; extra: si los dos están en la sala, sus auras se unen con un hilo de luz y su entrada sale
    junta) · sec «Almas gemelas» (en la Ronda Relámpago los dos contestan lo mismo en las 5 preguntas).
  - De clasificatoria: com «Colocado» (termina tus 5 de colocación) · rar «Sangre dorada» (llega a Oro) · epi «Escalador»
    (sube 3 divisiones en un mismo mes) · leg «Racha de liga» (gana 5 de clasificatoria seguidas) · mit «MVP de la liga»
    (sé MVP en 15 partidas de clasificatoria) · sec «Seis siete» (termina una partida de clasificatoria con exactamente
    67 RP). Con todos serían 67 logros.
  - **Cambios del dueño**: «Seis siete» primero pasó a épico y luego cambió (dic 2026: «que sea un logro en conjunto de rareza
    secreta, uno que sea el six y el otro el 7, también con sus interacciones compartidas»): **secreto y de pareja**. Decisión chica:
    en una partida de clasificatoria en el mismo equipo, uno de los dos atina exactamente 6 respuestas y el otro exactamente 7. Los
    dos ganan el logro; el de 6 lleva el título «Six» y el de 7 «Seven», y cuando están juntos sus cosas interactúan (como «Dupla
    imbatible»: sus auras se unen y su entrada sale junta, con su propio tema del 6 y el 7). Con eso quedan 68 logros (8 com, 10 poc,
    11 rar, 9 epi, 12 leg, 11 mit, 7 sec). Las interacciones son algo visual nuevo: demo antes de publicar.
  - 🧩 **Hechos (dic 2026, rama `logros2`, sin publicar: las auras son provisionales)**. Cómo se cuentan:
    - **Pareja** = cualquiera de tu mismo equipo (con 3 en el equipo, cada compañero cuenta como pareja). La tele manda en `gend`
      `pu` = los id de tus compañeros (`q.local?q.puid:q.uid`); `lgPair()` en `logros.js` (lo llama `lgGame`) lleva por compañero
      `c['dg_'+id]` (partidas juntos), `c['dw_'+id]` (ganadas juntos) y `c['dwm_'+id]` (la mejor racha de ganadas seguidas juntos;
      entre aparatos se queda la más alta: `psMx()` en `nube.js`; la racha en curso es de cada aparato, `p.dws`, y empatar no la corta).
      `lgDuo(p,pre)` = lo más que llevas con una misma pareja. «Buena mancuerna» (3 ganadas), «Uña y mugre» (25 partidas) y «Dupla
      imbatible» (racha de 5) usan `f` con `lgDuo`.
    - **Pase de magia** (`pmag`): la tele anota quién ganó el botón de la ronda (`R.bzW` en el `NH.on.result` de `j_stats.js`) y, si
      atina alguien de su equipo que no es él (no en el robo), le manda `pmag` una vez por ronda.
    - **Almas gemelas** (`almas` en el aviso `fm`, `j_flash.js`): las dos tandas de un equipo son de dos personas distintas y en las 5
      contestaron la misma respuesta del tablero o el mismo texto (`mNorm`); se les da a los dos.
    - **Clasificatoria**: `rkGame(r,cp,{w,mvp})` lleva en `PF.rk` la racha de ganadas (`ws`, la mejor `wsm`), las veces MVP (`mvp`) y
      las divisiones que subiste en el mes (`esc`, la mejor; cuentan desde que terminas la colocación o desde que empieza el mes, `s0`).
      La tele manda `w` y `mvp` en el aviso `clas` (`clasSend`). «Colocado» (`rk.pl` = 5), «Sangre dorada» (`rk.top` ≥ 2 = Oro).
    - **Seis siete** (`sxs`): al terminar la partida de clasificatoria (`clasEnd`), si en un equipo alguien atinó exactamente 6 y otro
      exactamente 7, a todos esos les llega `sxs` con su número (`c.sx6`/`c.sx7`); los títulos `tp_six` «Six» y `tp_seven` «Seven»
      (`TPTIT`, estilo `.tit-67`) salen en el vestidor con `c.sx6`/`c.sx7`.
    - Auras y letras de los 5 legendarios o más (`rachaliga`, `imbatible`, `mvpliga`, `almas`, `seissiete`): provisionales con
      `LGAU`/`WRIN` (las de siempre: colores y animación de entrada). **Falta (visual, con demo antes)**: su dibujo como las otras 18
      (`AU` en `auras.js`) y las **interacciones de pareja** de «Dupla imbatible» y «Seis siete» (auras unidas con un hilo de luz y
      entrada juntos; la demo rápida está en `fuente/rediseno/dupla/`, `dupla.js` + `dupla.mp4`). Prueba: `tlgd` (en `correr_todas.sh`;
      también `tlgn`, `tlgb`, `trar` y `tvest` ya cuentan 68).
    - ✅ **Parejas en la sala (aprobado, publicado en la v96)**: `fuente/juego/j_duo.js` (va después de `j_ent.js`). Cada celular manda
      `dp` = `[[id de su pareja,'imb'|'s67'],…]` en `hello`/`me` (`dpSend()` en `app.js` → `lgDp(PF)` en `logros.js`: «Dupla imbatible» =
      `c['dwm_'+id]` ≥ 5; «Seis siete» = `c['s67_'+id]`, que suma `lgCount('sxs')` con el `pu` que ahora manda `clasEnd` en `j_clas.js`);
      la tele lo limpia con `dpClean` (`nethost.js`) y quien juega desde la pantalla lo saca de su perfil (`me.dp` en `j_me.js`). Basta
      con que uno de los dos la tenga. Si están en el **mismo equipo** en la sala, un hilo de luz une sus animalitos (capa `#duol`
      dentro de `#lobby`, grupos `g.dl`; «imb» = turquesa-rosa con 2 pulsos y un nudo; «s67» = dos hebras trenzadas con el «6» y el «7»)
      y la primera vez de la noche salen **juntos**: las tarjetas que acaban de llegar esperan escondidas, el hilo se dibuja desde los
      dos lados (1.1 s), destello en medio y salen las dos a la vez; luego sigue la entrada de cada quien (`ENTQ.hold` las detiene
      mientras tanto; `ENTQ.shown` = ya no se vuelve a esconder su tarjeta). Se anota en `j-entd` como `duo|id|id|tipo` con las reglas de
      las entradas (`entOk`, se repite si se cortó, a los 5 s sale todo pase lo que pase). Ligero: hilo quieto (se acomoda cada 0.7 s) y
      la entrada solo con opacidad y transform. Al empezar la partida se quita (`entSkip` → `duoStop`). Quien ya tenía «Seis siete» antes
      de la v96 no tiene con quién anotado (no se mandaba). Prueba: `tduo`.
  - Historia de «Almas gemelas» (`hi`): «Cuentan que en una posada dos primos jugaron la Ronda Relámpago lado a lado, cada quien
    tapando su celular con la mano. Al destapar, sus cinco respuestas eran idénticas, hasta con la misma falta de ortografía.
    Nadie les creyó que no se habían copiado. Si a ti y a tu compañero les pasa lo mismo, ya saben lo que se siente.»

### Demos guardadas como parche (dic 2026)
Ya se aplicaron todas (títulos, «Tiempo borrado» y burrito, aprobados y publicados en la v96); los parches de
`fuente/rediseno/parches/` quedan solo como historia.

### Set cyberpunk de diciembre (✅ «Holograma», aprobado y publicado en la v100, 8 dic 2026)
Premio del podio de diciembre (sale de la clasificatoria, se reparte al acabar el mes con `TPSETS['2026-12']` y `tpFix`); ocuparía el
lugar del Mecakaiju, que sigue en pausa. Sin Navidad, sin personajes y sin parecerse a Papupistan (cámara lenta y ecos, verde) ni a
Caprini (apagones y rayos, rojo). Idea: **«Holograma»**, una ciudad de noche donde todo es luz proyectada: drones, rejillas de luz y
anuncios flotantes; colores **azul eléctrico y amarillo neón**.
- 1.er lugar (set completo): aura «Proyector» · letras «Impresión holográfica» · título «Usuario Desconocido» · burbuja «Ventana
  flotante» · fondo «Distrito Holograma» · caballo «Corcel de luz» · entrada «Proyección» · poder de robo grande «Copia pirata» ·
  poder de MVP «Espectacular». Animalito solo si manda su imagen de Gemini (opcional).
- 2.º lugar: burbuja «Ventana flotante» y fondo «Distrito Holograma». 3.er lugar: burbuja «Ventana flotante».
- Plan: con su visto bueno, demo rápida (entrada, letras y robo en la vitrina, 20 a 30 min) y luego el set completo.
- ✅ **Lista aprobada** (8 dic 2026; el animalito se deja para después). **1.ª demo rápida** (la de ese día; ya se reescribió
  `prop_holo.js`, la de antes está en git) → `holo.mp4` (`grabar.py holo fuente/rediseno/vitrina/prop_holo.js`): entrada
  «Proyección» (sala oscura, 3 drones, conos de luz, la tarjeta se arma por rayitas en azul y un barrido amarillo la deja de su
  color), letras «Impresión holográfica» (cada letra se imprime de abajo arriba con una barrita de luz y rejilla; barrido amarillo) y
  robo «Copia pirata» (2 drones escanean las fichas, copias de holograma vuelan al marcador y las de verdad quedan «SIN SEÑAL»). Ojo
  técnico: no animar `filter` de un tono azul (`sepia+hue-rotate`) a `none`, porque al interpolar pasa por verde y rojo; se cambia de
  golpe con `easing:'steps(1,end)'` en el cuadro de antes.
- 📨 **2.ª demo mandada (8 dic 2026), esperando su opinión.** De la 1.ª dijo: buenas ideas, pero «muy verdes, como de borrador»; pidió
  más capas y profundidad, movimiento suave, un remate de luz en cada momento, sonido propio y el nivel de las auras secretas y de Lava;
  no seguir con las demás piezas hasta que la vea. `prop_holo.js` (set `holo2`) → `holo2.mp4` (`grabar.py holo2 …/prop_holo.js`).
  Cómo se arma: el **holograma** es una copia (`fxClone`) con el filtro SVG `#hlTint` (pasa la luz de cada punto a azul y respeta lo
  transparente; con `mix-blend-mode:color` se pintaba de azul todo el cuadro de las tarjetas sin fondo), rayas de escaneo que corren,
  una banda de luz, brillo alrededor y orillas roja/cian de 1.5 px (`holo()`); el **fondo** de la escena se oscurece y desenfoca con
  `backdrop-filter` (`dim()`), y lo de verdad que ya quedó va ENCIMA como copia a color (`real()`), si no se ve borroso hasta que el
  fondo se va; un **lienzo de luz** (`kFx` + partículas azules/amarillas propias, `eng()`) con drones, conos, contornos, la línea que
  imprime, polvito, chispas y el **remate** (`rem()`: destello, aro amarillo, aro azul, raya de luz y chispas). El **parpadeo** (`flick()`)
  es una suma de ondas que se va calmando con 2 a 4 caídas cortitas de 40-60 ms donde la imagen se corre 2-3 px. Todo con curvas
  suaves (`E3io`, `E5o`…). Versiones ligeras simples (`entL`, `wrL`, `stL`). **Sonidos** (❌ quitados en la v99 con los de todos los sets; eran `sounds/holo_*.mp3`, 13, del «SFX Kit» de
  Wyzowl, CC0, copia en npm `@fastmotion/sfx`; créditos en `sounds/LEEME_sonidos.txt`): `FXSND['holo:…']`. **`grabar.py` ya mete el
  sonido al video**: la página anota cada sonido en `window.__vsnd` (`{n,t:Date.now(),a,r}`; en cámara lenta suenan más graves).
- ✅ **Le gustó la 2.ª demo** (8 dic 2026: «haz el set completo con ese mismo nivel de pulido en todas las piezas»).
- ✅ **Set completo, publicado en la v100** (8 dic 2026: «está perfecto», con el video `fuente/rediseno/vitrina/holo.mp4` ya sin sonido; lo graba `PORT=… python3 fuente/rediseno/vitrina/grabar.py holo`). Ids (`set` del 1.er lugar de diciembre,
  `TPSETS['2026-12']` en `tienda.js`, todas `r:5,ns:1,tp:1`; 2.º lugar burbuja y fondo; 3.º burbuja):
  - **Entrada** `ce_holo` «Proyección» = `FXP.holo.ent` (`j_fxp.js`, 3.9 s; ligera `entLite` 3.2 s) y la versión chica `CARD.holo`
    (`tienda.js`: dron, cono, la fila se imprime en azul, barrido amarillo y destello).
  - **Letras** `hologr` «Impresión holográfica»: `WRIN.hologr` → `wrHoloIn` (`logros.js`), que en la tele usa `window.__holoWr` (lo pone
    `FXP.holo`) y si no, la versión sencilla (cada letra se imprime de abajo arriba en azul y queda de su color). Estilo `.w-hologr` (`cmd.css`).
  - **Robo grande** `holo_st` «Copia pirata» y **MVP** `holo_mv` «Espectacular» (`PWR`, `fx:'holo'`): `FXP.holo.st` (2 drones escanean
    las fichas robadas, sus copias de holograma vuelan al marcador y las de verdad quedan «SIN SEÑAL») y `FXP.holo.mv` (detrás de la
    tarjeta del MVP se imprime un espectacular de holograma: tu animalito en grande, «MVP» en neón amarillo, tu nombre que se escribe,
    4 drones que dibujan el marco, reflectores, barrido amarillo, remate y se dobla en una raya). Ligeros: `stL`, `mvL`.
  - **Aura** `au_holo` «Proyector» (`AU.holo` en `auras.js`, `shop:1`): cono de luz desde una base proyectora, 2 aros inclinados con un dron
    que pasa por detrás y por delante, línea que te reimprime cada 4 s, esquinas amarillas que se cierran y «ID ???».
  - **Título** `ti_holo` «Usuario Desconocido» (`.tit-holo`: luz azul que se cae a ratos y un brillo amarillo que la cruza).
  - **Burbuja** `bu_holo` «Ventana flotante» (`.bu-holo`: ventanita de holograma con 3 puntitos, rayas, esquinas amarillas y flota; al
    mandar se imprime de abajo arriba con `.tic`, `chatAdd` en `app.js`; en la vitrina además `FXP.holo.bu`).
  - **Fondo** `fo_holo` «Distrito Holograma» (`FOND` en `tienda.js`: ciudad de noche con ventanas que parpadean, anuncios de holograma, un dron
    que barre con su luz, rejilla de luz en el piso y polvito).
  - **Caballo** `hz:holo` «Corcel de luz» (`HSKIN.holo`; en `horseSVG` rayas de escaneo recortadas a su silueta `hrSil`; en `raceHTML` un dron
    que lo va proyectando `.hr-hld` y una estela de cuadritos de luz `.hr-hlt`, sin estela de aura).
  - Mini demos del vestidor (`pdPlay` en `vest2.js`, clases `.pd-hlg`/`.pd-hlo` en `app.css`) y vitrina `VIT.SETS.holo` (`?vit=holo`).
  - `kSnd` (`j_fx.js`) anota solo cada sonido en `window.__vsnd` cuando la vitrina está abierta (así el video lleva sonido sin que cada set lo
    tenga que anotar; desde la v99 los sets ya no suenan). `taura` ya cuenta 26 auras.
- ✅ **2.ª versión (9 dic 2026; aprobada con el video `fuente/rediseno/vitrina/holo_antes_despues.mp4`: «me encantó, todo está
  increíble»; publicada en la v102)**. Lo pidió el dueño tras la revisión del set (lo marcado 🔴: robo, MVP, aura y
  caballo, en compu y tele, completo y ligero; y lo 🟡 «un final propio para cada efecto»). Primero una demo del robo y el MVP
  (`prop_holo3.js` → `holo3.mp4`): «me gustó, solo quita eso del disco que dice 100% original». Todo en los ids de siempre:
  - **Robo** (`FXP.holo.st`/`stL`): los drones salen del marcador y escanean cada ficha robada; la ficha se corta en rebanadas como
    tele sin señal (`slices`/`sliceGo`), su copia de holograma se despega y vuela al marcador llenando un pedazo de su aro, y la de
    verdad queda «SIN SEÑAL» con estática (`noiseURL`). Final propio: el aro se cierra con una onda amarilla, una línea de luz vuelve
    a imprimir el marcador y salen cuadritos de luz. Ya sin el sello «100% ORIGINAL» de la demo. La ficha de los puntos vuela
    escondida y llega en el final; el letrero (`.rib.fx-holo`) sale después.
  - **MVP** (`FXP.holo.mv`/`mvL`, `mvLay`): 4 drones dibujan un espectacular en el cielo, detrás de tu tarjeta se levanta tu animalito
    GIGANTE de holograma (`artOnly`: solo el dibujo, sin placa), arriba «★ ESTRELLA DE LA NOCHE ★» en neón (sin repetir MVP ni el
    nombre), aplausómetros, reflectores y, de final, flashes de estreno; se dobla en una raya que se mete a tu tarjeta (`.fx-hlmv`).
  - **Aura** `AU.holo` (2.ª): aros más gruesos, aro punteado azul y otro amarillo que giran al revés, el dron que pasa por detrás y
    por delante, esquinas amarillas SIEMPRE a la vista (se abren al reimprimir y se cierran parpadeando) y cada 4 s una línea que te
    reimprime con velo azul y rayitas de holograma (recortado al círculo, `pK`). La versión quieta: lo que empieza escondido empieza
    en 0 (`still()` toma el primer valor).
  - **Caballo**: `hrHolo()` en `avatars.js` (envuelve a `horseSVG0`): transparente como vidrio con la orilla clara; estela `.hr-hlt`
    de 12 cuadritos de luz que se quedan atrás (`cmd.css`) y sin polvito; en ligero 6 cuadritos y sin el dron.
  - **Finales propios** (antes todos usaban el mismo destello con marco amarillo, `rem()`): entrada = la mira amarilla del aura se
    cierra sobre tu tarjeta (`lockOn`) y su luz sube en cuadritos a los drones, que se van con ella (ligera: 4 esquinas y 12 cuadritos
    de `div`); letras = la línea del proyector se pone amarilla y se recoge al centro, y la palabra da un brinquito de señal letra por
    letra (con los colores separados un instante) soltando un cuadrito de luz; la sencilla (`wrHoloIn` en `logros.js`, que ahora
    también usa el modo ligero) hace el brinquito.
  - **Que no se trabe en la tele**: el brillo del holograma (4 sombras) va en una capa quieta y la copia va congelada (`.hl-frz`,
    `pauseAnimations`); antes se recalculaba cada cuadro porque las rayitas se movían debajo. `fxClone(el,r,1)`/`fxInl(a,b,1)` no
    copian el estilo de lo de adentro de los dibujos SVG (el MVP ligero se congelaba 1.3 s al empezar en un procesador lento; ahora
    0.17 s) y el robo hace una sola copia por ficha. Medido en la vitrina con el procesador 4 veces más lento (cuadros por segundo):
    entrada 45, letras 48, robo 41, MVP 38, aura 51, caballo 57 (como referencia, Lava robo 33 y MVP 41, Atemporal B robo 43); la
    ligera con el procesador 6 veces más lento, de 52 a 59. Cómo se midió: la vitrina con un solo paso y `Emulation.setCPUThrottlingRate`
    (CDP), contando el tiempo entre cuadros con `requestAnimationFrame`.
  - Ojo técnico: el `Tm` de `kTm` cuenta desde que se llama: un `Tm` dentro de otro suma los dos tiempos.
  - Ronda completa (9 dic 2026): 121 bien y `tflw`, que falló con la máquina ocupada y sola pasa (ya había pasado en la v94).
  - **Atorón del robo al arrancar** (lo pidió el dueño antes de publicar; v102): en la tele, sobre todo en ligero, el robo se quedaba
    0.4 a 0.55 s congelado al empezar (procesador 6 veces más lento). La causa: `fxInl` copiaba las ~500 propiedades del estilo
    calculado de cada pedacito de cada ficha (en el juego cada ficha trae de 17 a 37 pedacitos: los cuadritos de las letras). Ahora
    `fxClone(el,r,2)`/`fxInl(a,b,2)` copian solo las ~120 que cambian cómo se ve (`FXQ` en `j_fx.js`; 4.5 veces más rápido y la copia
    sale idéntica, comparada pixel por pixel), la estática se prepara cuando la tele no hace nada (`requestIdleCallback`) y en el robo
    ligero cada ficha se arma en su propio momento (`setTimeout` por ficha; sus animaciones llevan `delay` negativo para quedar en su
    tiempo). Lo peor bajó a 0.08-0.13 s. **Para lo nuevo: copias de fichas del tablero con `fxClone(el,r,2)`.**
- ❌ **Ya no va** (8 dic 2026, después de verlo: «vamos a quitarle sonido a todos los sets, no me gustaron»; ver la v99): ningún set
  lleva sonidos, tampoco Holograma (se borraron `sounds/holo_*.mp3`; los `SND('holo:…')` van callados). Lo de antes:
  **Sonidos de los otros sets, para que escoja el dueño** (8 dic 2026: «sobre los sonidos va, yo escojo»): video
  `fuente/rediseno/sonidos/opciones.mp4` (15 momentos de Papupistan, Caprini y Atemporal A y B, cada uno con un pedazo de su vitrina y la
  opción A y luego la B; todos del «SFX Kit» de Wyzowl, CC0). Qué sonido es cada opción: `fuente/rediseno/sonidos/LEEME.txt` (y cómo
  ponerlos en el juego cuando escoja). Lo arma `armar.py` con `segs.py`.

### Lo que falló
(se va agregando)
- Ronda de la v99 (8 dic 2026): se corrió desde una copia aparte del repo (`git worktree`) y desde `tredo` fallaron todas: esa prueba
  apaga el servidor de mensajes de prueba y lo vuelve a prender desde la carpeta `broker` de la copia, que no tenía `node_modules`. **Al
  probar desde otra copia**: antes, `ln -s <repo>/fuente/pruebas/broker/node_modules <copia>/fuente/pruebas/broker/node_modules`. Con eso
  se repitieron las que fallaron y salieron todas bien; se publicó la v99.
- Ronda completa de la noche (rama de trabajo, antes de clasificatoria/evolución): 87 bien y 3 que fallaron: `taura` y `tpow`
  esperaban lo de antes (el aura de Navidad es la 21 y tiene una sola capa; en el vestidor, tocar un poder con candado ahora abre
  el probador): se actualizaron las pruebas. `tw` (aventar la ruleta) falló por «el gesto salió flojo»: pasa sola cuando la
  máquina no está ocupada (esa noche corrían dos rondas de pruebas a la vez).
- Segunda ronda completa con todo lo de la noche junto (incluidas `ttuto`, `tclas` y `tevo`): **las 98 bien**.
- ✅ (arreglado en la v92) `trar` (prueba del servidor propio, no está en la ronda completa) ya fallaba antes de la v90: espera «57 logros» y que
  un aura de la tienda diga «de la tiendita y de la colección Pirata». Seguramente quedó vieja con los cambios de la noche
  (estampas y logros); falta revisarla.
- Ronda de la v88 (100 pruebas): solo `tdia` falló, y era la prueba: las misiones del día salen al azar y le tocó «Contesta la
  pregunta del día», que ya se había cobrado al contestarla. Ahora usa la primera misión que no esté hecha.
- **Revisión general (noche del 6 dic 2026)**: recorrido automático por todas las pantallas del celular (320 y 412 de ancho:
  inicio, jugar, tienda, perfil, las 12 casillas del vestidor y «Hoy») y la sala de la tele (1280, 1920 y 1024 en modo ligero):
  sin errores ni nada que se salga. Arreglos: el nombre del título en las casillas del pase se encimaba en celulares chicos
  (ahora la casilla dice «🏷️ Título» y abajo la lista «Títulos del pase»), la caja de regalo ya no sale a media ronda
  (`gbBusy`), la llave de la tele y la del celular ya no se pisan (`bt-hkey`) y el rescate ya no cobra misiones solas (arriba).
  Después de todo, la ronda completa (106 pruebas, con `tregalo`) salió **toda bien**; `tresc` (servidor) también.
- Ronda de la v94: `tflw` falló una vez con la máquina ocupada (pasa sola) y `tjlive` revisaba los cuadritos antes de que llegaran
  (ahora espera hasta 3 s). Después, todo bien y se publicó.
- Ronda de la v96: 118 bien y 2 que fallaron por la máquina ocupada y pasan solas: `tarb` (un clic tapado por la ventana de
  «¿Cuenta?») y `tmenu` (la hoja de novedades tapaba un botón si la prueba escribía el nombre antes de que el celular las revisara;
  ahora la prueba las marca como vistas, como las demás). Antes, `tpase` encontró un error de verdad: dos toques seguidos en el aviso
  de desbloqueo cerraban también el siguiente (`box._hd` en `unlHide`, `app.js`).
  La publicación de la v96 en GitHub Pages se quedó horas «en fila» sin empezar; desde aquí GitHub no deja cancelarla ni
  relanzarla («ya está corriendo») y la ruta de Pages de la API está cerrada. Lo que sí la relanza: un commit nuevo (con un
  cambio de verdad, nunca vacío) a `main`. Para saber qué está publicado: `gh api repos/<dueño>/<repo>/deployments` (la última
  de `github-pages` y su commit); la página en línea no se puede abrir desde aquí.
- Un **set cyberpunk original** como premio de diciembre se pidió, luego dijo «olvida lo de cyberpunk» y el 8 de dic. lo volvió a pedir
  («ya van varias veces que te la pido»): ✅ quedó como el set «Holograma», aprobado y publicado en la v100 (ver «Set cyberpunk
  de diciembre» abajo).
- Ronda de la v97 (8 dic 2026): 118 bien y 3 que fallaron: `tarb` (la ventana «¿Cuenta?» tapaba fichas: era del juego, ver la v97),
  `tmenu` (marcaba como vistas las novedades con un número de versión que no existe, `botones-v99`; ahora lee `version.txt`) y `tlgd`
  (la tarjeta de «¡Subiste de rango!» sale hasta 1.5 s después de quitar el aviso de logro y tapó el perfil; ahora la espera y la
  cierra). Con el arreglo de la ventana se volvió a correr la ronda completa.
  Segunda ronda: 120 bien y solo `tcos`, que era de la prueba: la tarjeta de desbloqueo también se cierra sola y, con la máquina
  ocupada, se cerraba justo entre «¿sigue abierta?» y el toque, y la prueba esperaba 30 s a tocar algo que ya no estaba (a un jugador
  no le pasa). Ahora no la toca si ya se está cerrando. Se publicó la v97.
- Ronda de la v95: 116 bien y `tpapu`, que encontró un error de verdad: con el juego achicado en la compu (`j_big.js`), los efectos
  que mueven `#game` con `transform` (temblores, brincos) lo regresaban a su tamaño mientras duraban. Se arregló achicando con la
  propiedad `scale` (ver la v95 arriba).

## PLAN NUEVO (dic 2026) — orden anterior (ya casi todo hecho)
Orden general del dueño: **primero todo lo técnico** (errores, mecánicas, sistemas), **después los diseños**
(animalitos, auras, sets) y **al final los retoques visuales**.
- **Lo técnico** se publica en cuanto pasa sus pruebas (autor y formato de arriba).
- **Lo visual nuevo** (sets, final, presentación, vestidor, entradas) primero se le manda como **muestra en imagen y
  video** y se espera su visto bueno.
- **Antes de cada entrega**, avisarle cuánto tiempo y cuántos tokens va a llevar.
- Si algo falla y no se puede arreglar, no se publica: se deja en la rama de trabajo y se sigue con lo siguiente.
- **No detenerse por decisiones chicas**: escoger, anotarlo aquí y seguir. Solo detenerse por cosas que no se puedan
  deshacer. Las muestras visuales se le mandan, pero **mientras las revisa se sigue con lo técnico**.

Estado al anotar este plan: v71 (las 18 auras) y v72 (cúpulas de la tele al estilo maquinita) ya publicadas. Los
animalitos del paso 5 ya estaban hechos y probados: se publican sin el kaiju «Lava» ni la celebración «Podio» (que
cambian con este plan; el kaiju se queda con su dibujo de antes hasta la entrega 3).

Orden (lo actualizó el dueño, dic 2026: «primero quiero terminar el juego»):
1. ✅ **Entrega 1: arreglos y sistemas.** ✅ **Entrega 2** (v76). ✅ Entradas sin letrero ni cuadro grande (v78).
2. ✅ **Kaiju «Lava»** con el estilo aprobado, publicado en la v79. **Ahora (dic 2026, pidió el dueño): sus momentos con
   efectos y apariciones parciales** (ver la regla de abajo): entrada = sala oscura, tres pisotones con temblor y polvo,
   solo los ojos naranjas y la silueta de los cuernos asomando por la orilla, y el aliento de lava barre desde fuera de
   la pantalla; al irse el humo aparece el jugador · robo grande (lo más trabajado del set) = asoma solo la cabeza de lado
   (recortada del calcado, con la boca abierta), se encienden los cristales y lanza el aliento sobre el tablero; las
   fichas se queman y los puntos vuelan · ganar sin robos = pisotón, temblor, rugido y lluvia de brasas · el icono es el
   único lugar con el kaiju completo, con animación suave. El esqueleto se usa solo para la cabeza que asoma y el icono.
   Los videos de Gemini (Veo) ya no hacen falta. Demo antes de publicar.
   📨 **Hecho en la rama de trabajo, SIN publicar (esperando su visto bueno con el video)**: `kHead()` en `j_kai.js`
   (canvas con cuello, cabeza y quijada: `img/kaiju/lava_h_*.webp`, de `fuente/kaiju/asoma.py`; el tiempo sale de
   `kNow()`, que usa `ENT.now` si existe, para que «Atemporal» lo congele), `kaiEnt`/`kaiSteal`/`kaiWin` nuevos y el
   icono que abre la boca al rugir (`put_icon.py` con `lava_icon_jaw.json`). Modo ligero: la cabeza quieta, sin temblor
   ni partículas. Decisiones chicas: en la entrada la cabeza sale en la esquina contraria a la tarjeta y la boca queda
   justo abajo de la orilla (el aliento sale «de fuera»); los cristales se ven encendidos aunque esté en silueta; en el
   robo la boca queda en la orilla del tablero de su lado y el cuello se va por la esquina; ganar sin robos ya no
   enseña al kaiju (solo pisotón con grieta de lava, rugido y brasas); el icono conserva su encuadre (pecho para arriba)
   y solo se le agregó la quijada (8°). Lo de antes (cuerpo completo caminando) está en git (v79) por si lo pide.
   🔁 **Ese video no le convenció; se rehízo (dic 2026)** con la regla nueva de abajo («Estilo de los momentos»):
   cabeza como sombra entre niebla (solo brillan ojos y cristales), carga de cristales de la cola a la cabeza, aliento
   en capas de 18 % del alto con explosión, luz, temblor con desenfoque y brasas, pisotones con polvo y grietas que se
   enfrían, fichas al rojo y quemadas, y sonidos propios sintetizados (después se quitaron: ver «Efectos especiales»).
   La entrada dura 4 s (`kaiEnt.ms`, lo lee `tienda.js` con `XFX[k].ms`). 📨 **Demo mandada, SIN publicar, esperando
   su visto bueno.** Cómo grabar la demo: `fuente/kaiju/demo/` (ver el paso 7 del LEEME).
   🔁 **CAMBIO DE RUMBO (dic 2026, lo pidió el dueño; manda sobre lo de arriba y sobre las reglas de los kaijus):**
   ver «Efectos especiales: poderes y entradas con marco» más abajo. Ya no hay cabeza ni sombra en la tele.
3. **Los demás kaijus y premios de temporada, EN PAUSA** hasta que el dueño diga (también el Dragón del trueno y la
   Polilla de luz de noviembre: después, con puro efecto y sin criaturas dibujadas con código): no hacer prompts ni modelos de ningún
   otro kaiju (Dragón, Polilla, Meca, Simio, Ptero, Leviatán…). Cuando se retome: el método de «Ilustraciones nuevas».
4. ✅ **Entrada de quien juega desde la pantalla** (v79): mismas reglas; espera a que la tele ya se vea y se oiga
   (`entMeReady()` en `j_ent.js`). Prueba: `tentme`.
5. **Su set «Atemporal»** (lo acordado; video antes de publicar).
   ✅ **Publicado en la v80** (lo aprobó con el video): el set completo ya está en el
   juego con los ids de siempre (nadie pierde nada): aura `AU.creador` (reloj de bolsillo, `auras.js`; sin emoji enfrente),
   título `tp_creador` «Atemporal» (`.tit-atm`, dorado), letras `wrAtmIn()` (`WRIN.creador` con `f`, `logros.js`),
   burbuja `bu_creador` (relojito con tic; `.tic` al mandar, `chatAdd` en `app.js`), fondo `fo_creador` = túnel del
   tiempo (`FOND` en `tienda.js`), caballo `HSKIN.creador` con 2 ecos (`.hr-echo`, `raceHTML` en `avatars.js`) y la
   entrada `ENT.atm` (tier 4, no hace fila; reloj `CK` de `ENT`; congela y pausa a las demás; dic 2026, pidió el dueño
   que se detenga de verdad TODO: `waOn`/`waRate`/`waOff` en `tienda.js` frenan con el reloj y pausan todas las
   animaciones de CSS, de JS y las transiciones de la pantalla con `document.getAnimations()` —Chrome 84+— y las que
   empiezan durante la pausa; al regresar siguen en el mismo cuadro; las partículas van con el reloj `CK` vía `kNow`). Pruebas: `tatm`, `tcre`,
   `taura` (19 auras; 20 con Lava desde la v80). Decisiones chicas: las letras se quedan turquesa como en la muestra aprobada; el caballo del
   creador no lleva estela de aura (lleva sus ecos); ya no hay celebración `ce_creador` al ganar (son entradas); en el
   celular todo dice «🕰️ Atemporal» en vez de «👑 Del creador». Lo único que faltaba aprobar de la muestra era la
   entrada (reloj de bolsillo que dibuja la tarjeta): va así en el video.
6. **Revisión final**: todas las pruebas, teles viejas y modo ligero.
- El **cambio de link** sigue en pausa hasta que el dueño diga (lo repitió en dic 2026).
- **Orden que pidió (dic 2026)**: 1) ✅ el arreglo de la entrada (v81) · 2) ✅ revisión final en teles viejas y modo ligero
  (v82) · 3) ✅ entrada «Arcoíris» con marco (v83; ver «Efectos especiales»). ✅ Los momentos «Rompe ruletas» y «Por una nariz» van en la v82.

### Efectos especiales: poderes y entradas con marco (CAMBIO DE RUMBO, dic 2026 — ESTO MANDA)
- **Regla general**: **nada de modelos animados en pantalla** (ni el kaiju completo, ni la cabeza, ni la sombra). El modelo
  del kaiju solo se queda en su **icono**. Todo lo demás es **puro efecto que interactúa de verdad con el tablero y las
  tarjetas** (la ficha misma se calienta, se deforma, gotea…), no líneas dibujadas encima (en la demo anterior el rayo
  solo pintaba rayas sobre las fichas y se veía mal). Esto reemplaza la «parte que asoma» y la «sombra» de las reglas de
  los kaijus (lo que sí sigue: carga, rayo épico en capas, luz, temblor, brasas, sonido propio y versión simple).
- **Entradas con marco temático animado**: las mejores entradas (temporada, míticas y secretas) son la tarjeta del
  jugador apareciendo con un marco animado de su tema. Al terminar, el jugador queda en su lugar de la sala, sin anuncio
  ni cuadro grande. La entrada del set «Atemporal» se queda como está.
  - **Lava**: borde de roca con grietas de magma que se encienden, cristales de ámbar brillando y brasas saliendo, con
    temblor ligero y sonido.
  - Las míticas y secretas que ya existen se pasan a este estilo, cada una con su tema, **pero primero se le manda la
    lista con la idea de cada una**. Solo existe una mítica («Arcoíris»; secretas no hay). ✅ Le gustó la idea (dic 2026)
    y pidió **demo rápida**: marco de cristal que se llena de luz como prisma, ola de colores por el borde, destellos y
    estrellitas en las esquinas, arco de luz que queda arriba (el acorde de campanitas, cuando pase los sonidos).
    ✅ **Publicada en la v83** (dic 2026; de la demo dijo «se ve excelente»): `FXP.arcoiris` en `j_fxp.js`
    (`ce_arcoiris`, 2.2 s; aro de prisma con colores que giran, filo de cristal, franja de luz, brillo de colores hacia
    adentro, la sala se pinta de colores un instante, estrellitas en las esquinas, destellos y el arco de 6 colores por
    dentro de la fila, detrás del nombre; en ligero solo el aro) y en `tienda.js` las míticas (tier 2) con efecto propio
    en `XFX` lo usan en vez del destello de siempre (en teles viejas sale el aro, por el modo ligero). Prueba: `tarc`.
    Video: `fuente/rediseno/arcoiris_grabar.py`.
- **Categoría nueva del vestidor «Poder»**, con su casilla por momento; cada jugador escoge un efecto por casilla y
  puede combinar efectos de distintos sets. Momentos:
  - **Robo grande**: cuando ese jugador hace un robo grande.
  - **MVP**: cuando queda MVP al final.
  - **Ganar sin que les roben**: su equipo gana la partida sin que les roben.
  - **Tablero perfecto**: su equipo destapa todas las respuestas sin ningún ✕.
  - **Remontada**: su equipo gana después de ir perdiendo por mucho.
  - Para que no canse: **máximo 1 o 2 poderes por partida**; si se juntan, **sale el más raro**. Cada poder dice en el
    vestidor qué hace y de dónde sale. Otro momento igual de raro: **proponérselo antes de agregarlo** (✅ dic 2026: dijo
    que sí a **«Rompe ruletas»** y **«Por una nariz»** como momentos nuevos de «Poder»).
- **Poderes del set de Lava** (premio del 1.er lugar de temporada; se le dan al 1.° de noviembre):
  - **Robo grande**: las fichas robadas se incendian y se derriten de verdad: la ficha misma al rojo vivo, grietas
    brillantes, se deforma y gotea como cera, llamas y humo, y luego regresa a la normalidad. Los puntos vuelan al
    marcador del equipo con estela de fuego, la pantalla se tiñe de naranja y tiembla, y suena fuerte.
  - **MVP**: aliento de lava súper épico, sin modelo, que entra desde fuera de la pantalla. Carga (brillo y partículas
    que se juntan) → rayo de al menos 15 % del alto, en capas (blanco, amarillo, naranja, rojo), que ondula como lava
    viva, con gotas, humo y ondas de calor → impacto en la tarjeta del MVP, que queda brillando, con explosión, luz
    naranja en toda la pantalla, temblor y brasas cayendo.
  - **Ganar sin que les roben**: lluvia de brasas, destello y temblor corto.
- **Paquete de efectos por set**: todo en un solo lugar del código; cada set futuro solo define sus efectos (Lava: fuego
  y lava; otros: hielo, rayo, etc.).
- Teles viejas y modo ligero: versión simple. Sonidos: ❌ **quitados en la v99** (dic 2026: «vamos a quitarle sonido a todos
  los sets, no me gustaron»; ya no hay `FXSND` ni `sounds/lava_*.mp3`, todo va callado). Lo de antes: ✅ **v84** (dic 2026): el dueño pidió buscarlos y escogió de 2
  opciones cada uno (paquetes CC0 de OpenGameArt, Kenney y lentikula, bajados de copias en GitHub porque esos sitios están
  bloqueados en el entorno; autores en `sounds/LEEME_sonidos.txt`): `sounds/lava_{carga,rugido,aliento,pisoton,explosion}.mp3`,
  en `FXSND['lava:…']` (`j_fxp.js`; cada set con su prefijo para no pisarse). MVP: carga → rugido → aliento con la
  explosión donde sale (`kBoom(…,'lava:explosion')`); robo grande: explosión al prenderse, llamarada mientras arden y
  pisotón al llegar los puntos; ganar sin robos: pisotón (y explosión bajita); entrada: pisotón cuando el borde se vuelve
  lava. Se bajan con `fxSndLoad()` dentro de `loadSounds()` (`fuente/game/src/new.js`) para que suenen desde la primera
  vez. `tpow` revisa que existan, se preparen y suenen en orden (`__j.efx.sndLog`). Para escoger sonidos nuevos: buscar en
  GitHub copias de paquetes CC0 (p. ej. `zuujis-cc0/opengameart-sound-effect-N`, que anota autor y origen) y mandarle
  2 opciones por sonido.
- **No publicar**: primero un video del robo grande, el MVP y la entrada de Lava. Cálculo que se le dio: 7 a 8 h y 2 a
  2.5 millones de tokens.
- ✅ **Publicado en la v80** (dic 2026, sin sonidos; aprobado con el video). Cómo quedó:
  - **Datos** (`tienda.js`, compartido): `PWM` = los 7 momentos (`st` robo grande, `mv` MVP, `cl` ganar sin que les roben,
    `pf` tablero perfecto, `rm` remontada = ganar tras ir 100 puntos o más abajo al empezar alguna ronda, y desde la v82
    `br` rompe ruletas = quien rompe la ruleta al aventarla y `pn` por una nariz = quien gana el botón en foto final) y `PWR` = los
    poderes (`{id,m,fx,r,e,n,d}`: momento, paquete, rareza, emoji, nombre y qué hace). Se tienen con `own['pw:<id>']`
    (salen en `TPSETS`, p. ej. `pw:lava_st` en el 1.er lugar de `2026-11`; `tpFix` se los dio solo al 1.° de noviembre) y
    se traen puestos en `eq.pw = {momento: id}` (`pwClean` en `eqClean`). `pwGot()` pone solo el poder nuevo si esa
    casilla estaba vacía.
  - **Vestidor** (`app.js`, `pwDraw()`/`pwTap()`; estilos `.pw-*` al final de `app.css`): casilla ancha «⚡ Poder»
    (`#vslots [data-vcat=pw]`) y adentro una sección por momento (qué es, «Ninguno», los que tienes y los bloqueados con
    candado que dicen de dónde salen; lo que traes dice qué hace). Los momentos sin poderes todavía dicen que saldrán
    con los próximos sets.
  - **Tele, cuándo sale cada uno** (`fuente/juego/j_pow.js`): máximo 2 por partida, 1 durante el juego (robo grande,
    tablero perfecto, rompe ruletas o por una nariz: el primero; `br` se engancha en `wStopped` con `R.brkBy` y `pn` en
    `netCard` con `lgPhoto`, al terminar la carrera) y 1 al final (el más raro de MVP, remontada y ganar sin robos; si empatan,
    MVP > remontada > ganar sin robos). El MVP sale dentro del final nuevo (`SHW.pwMv` en `finPod`, `j_show.js`); los
    otros dos antes del final, que los espera (máx. `PWMAX`). Se guarda en `G.st.pw` y `G.st.dfx` (remontada).
  - **Motor de efectos** (`fuente/juego/j_fx.js`, antes en `j_kai.js`): canvas de partículas `kFx`, temblor `kQuake`,
    sonidos `kSnd` (dic 2026: **sin sonidos hechos con código**, el dueño los quitó; solo suenan archivos de verdad en `FXSND`, ver arriba; sin archivo va callado), aliento `kBeam`, explosión `kBoom`, brasas
    `kEmbers`, capas `fxLay`/`fxStop` (encima del juego; con la clase `fx-top` encima del final `#shw`, como el MVP) (se quitan al saltar el final o empezar otra ronda), filtros SVG `fxFilt`,
    `fxHoldFly` (detiene los puntos que vuelan para que salgan cuando la ficha ya arde) y `fxLite()` (modo ligero o tele
    vieja `tvlow`). `__j.efx` para las pruebas (`__j.fx` es de la ruleta).
  - **Paquetes por set** (`fuente/juego/j_fxp.js`, un solo lugar): `FXP.<fx> = {st, mv, cl, pf, rm, ce, entMs, ent}`.
    Lava: robo grande = la ficha misma se derrite (filtro SVG con mapa de desplazamiento que la escurre como cera, la
    pone al rojo y luego quemada, con sus grietas que brillan dentro de la ficha), llamas, humo y gotas; los puntos
    vuelan con estela de fuego y estallan en el marcador; luz naranja y temblor; el letrero del robo sale con fuego
    (`fxHoldCinta(ms,'fx-fire fx-lava')`; `.rib.fx-lava` = opción A «Lava viva», escogida por el dueño sin cristales:
    la cinta es lava que corre con la textura `img/kaiju/lava_tex.webp`, orillas de lava y letras al rojo blanco con
    contorno; la lava corre en `::before` con `transform` para que se mueva suave; lo arma `fuente/kaiju/rib_lava.py`, que escribe el bloque «RIB-LAVA» al final de `juego.css`). MVP (dic 2026, lo corrigió el dueño: **sale del icono**, no entra):
    se carga en la tarjeta del MVP, rugido, y el aliento en capas sale de su icono hacia arriba y fuera de la pantalla;
    la tarjeta se queda brillando (`.fx-mvl`); va en una capa `fx-top` encima del final; en ligero solo el brillo, sin
    rayo. Ganar sin robos = destello, temblor corto y lluvia de brasas. Entrada (`ENT.X.kaiju`, 3.6 s; dic 2026, idea
    del dueño: «que el borde normal de la fila se transforme»; opción A «Lava viva», escogida sin cristales): **el borde
    normal de la fila** del jugador se calienta de rojo oscuro, da un destello y se vuelve lava que corre (aro `.fx-lvr`
    con la textura de lava recortada al borde con una máscara, más un resplandor hacia adentro `.fx-lvg`), brasas
    cortitas que saltan de la orilla y un temblor leve de la sala; al final se enfría y vuelve a ser el borde normal.
    **Va dentro de la fila y debajo de su contenido** (capa `.fx-lvb` con `data-fxk` como primer hijo del `li`, que lleva
    `data-fxlv` e `isolation:isolate`), con su mismo tamaño, forma y esquinas (`border-radius:inherit`, así sigue a la
    fila aunque cambie de tamaño).
    `domMorph` (`j_sala.js`) no toca los hijos con `data-fxk` ni los atributos `data-fx…` al redibujar. En ligero, solo
    un brillo naranja por dentro del borde. Las entradas propias (`XFX`) ya no llevan el destello de afuera al terminar.
    Sus sonidos (v84) iban en `FXSND['lava:…']`; desde la v99 ya no suena (ver «Sonidos» arriba). El aura de Lava es `AU.kaiju` en `auras.js`
    (v80, aprobada: «se ve maravilloso»; anillo de magma con rayos morados y 3 cristales de ámbar de su espalda en la
    insignia; antes era un aro con franjas que «parecía el de tres tristes tigres»). Todo con su versión ligera. Para otro set solo se agrega su objeto
    `FXP.hielo={…}`.
  - ✅ **El letrero del robo y el borde de la entrada** (dic 2026, los primeros le parecieron feos): de 2 opciones de cada
    uno escogió la A «Lava viva» para los dos, **sin cristales** («solo quítale los cristales»). La textura
    (`img/kaiju/lava_tex.webp`, placas de costra oscura con vetas de magma que se repiten sin costuras) la arma
    `fuente/kaiju/lava_tex.py`.
  - **Letras del kaiju** (dic 2026, pidió el dueño): ahora son de lava (`.w-kaiju` en `cmd.css`: lava viva con costra
    oscura que late, `wrLava`; entrada `WRIN.kaiju`: brotan al rojo blanco, rebotan, se enfrían y pisotón). **Son solo del
    1.er lugar**: el 2.° de noviembre ya no las recibe y a quien se las dieron se le quitan (`TPREV`/`tpRev` en
    `tienda.js`, dentro de `tpFix`; si las traía puestas también se le quitan). Prueba: `tcos`.
  - Se quitaron `j_kai.js`, `j_tpm.js` (sus momentos pasaron a poderes), las imágenes de la cabeza y el cuerpo del kaiju
    (solo queda `lava_head.webp` para el aura y la burbuja) y la prueba `ttpm`. Prueba nueva: `tpow`.
  - Video demo: `fuente/kaiju/demo/grabar.py` y `armar.py` (ver el paso 7 del LEEME; `RAPIDA=3` graba la entrada, la de
    «Atemporal» a media entrada de Lava y el robo grande con su letrero y letras).

### ✅ El animalito secreto kaiju se cambió por el **cacomixtle** (escogido; va en la entrega 1)
- El kaiju «Lava» será **único y exclusivo del 1.er lugar**, así que el animalito secreto `kaiju` (el easter egg de tocar
  5 veces el título de la hoja de animalitos) se quitó y en su lugar está el **cacomixtle** (`cacomixtle` en `AV1` de
  `avatars.js`, estilo 1, de noche con luna, cola con anillos; suena como el tlacuache). Sin monedas. Quien ya traía el
  kaiju recibe el cacomixtle solo: `AVALIAS`/`avFix()` en `avatars.js` (lo usan `AVM`, `P.av` en `app.js`, `PSHOOK` y
  `meAv()` en `j_me.js`), también con piel/accesorio/fondo `kaiju~…`. Quien ya había descubierto el easter egg lo ve en
  su hoja (los secretos salen con `av-secret`).

### Pendiente aparte: Potranca como chica caballo (muestra primero)
- El dueño no quiso la Potranca como caballo. Rediseñarla como **chica caballo original**, inspirada en el estilo de
  anime de carreras de chicas caballo: orejas y cola de caballo, ropa de corredora y pose de carrera, con los colores de
  Daitaku Helios (café oscuro y azul rey, amarillo, sol y estrellita). Que no se parezca a ninguna personaje real de ese
  anime (ni su peinado, ni su uniforme, ni su logo). Conserva el «1» de la pista del acertijo del sol. **Mandar muestra
  antes de ponerla en el juego**; mientras, sigue con su dibujo de antes.
- Muestras: la 1 (de lado) y la 2 (de frente, colores de Helios) no le gustaron. **Muestra 3** (`potranca.html`): pidió
  basarla en Gold Ship; como no se puede copiar a la de Umamusume, va basada en el **caballo real Gold Ship** (tordillo gris,
  travieso): pelo gris plateado con manchitas, orejas de caballo, ojos turquesa, expresión normal y tranquila
  (ojos almendrados medianos que miran al frente, media sonrisa segura; no le gustaron la cara pícara con curita,
  la muy kawaii ni la que se veía bizca), camiseta azul con el «1». Opciones A «pelo esponjado» y B «melena
  ondulada». ✅ **Escogió la B «melena ondulada»** (dic 2026): publicada en la v75 (`AV1.potra` en `avatars.js`; pruebas `tani`, `tcos`, `trace`).

### Entrega 1: arreglos y sistemas
- **Fotos del final**: el dueño no puede subirlas cuando está en el mismo internet donde se creó la sala (las de los demás
  sí las ve). Encontrar la causa y arreglarlo.
  ✅ v74: era la conexión directa (WebRTC): al abrir la cámara se queda «abierta» pero ya no entrega nada. Ahora la
  pantalla confirma (`wphok`/`wphno`); si en 4 s no llega la confirmación, el celular la manda por el servidor
  (`phSend()`/`phRelay()` y `psendNet()` en `app.js`; `dcLive()` = conexión directa con mensajes en los últimos 6 s, y si
  pasan 10 s sin nada se tira y se rehace). Prueba: `tfoto`.
- **Sonido de las medallas**: más bajo. ✅ v74 (`j_fin.js`).
- **Quitar las celebraciones del botón** y cambiarlas por **«Entradas»** en la sala de espera (nunca durante el juego):
  - Quien ya tiene celebraciones recibe la entrada equivalente, sin perder nada. La celebración «Podio» también pasa a
    ser entrada.
  - Duración y forma por rareza:
    - Común a épica: ~1 s, dentro de su tarjeta, todas a la vez.
    - Legendaria: ~1.5 s, se sale un poco de la tarjeta, todas a la vez.
    - Mítica: ~2 s, toma toda la sala un instante (luz y sonido propios). Hace fila, siempre en versión corta.
    - Secreta, de temporada y el set del dueño: 3 a 4 s, pantalla completa, en fila.
  - Fila: por orden de llegada, una por una, con medio segundo entre cada una. Mientras esperan, su tarjeta brilla con
    «entrando…». Si hay más de 2 en fila, las que esperan usan versión corta de 1.5 s. Si se arranca la partida antes de
    que terminen, se saltan las que falten.
  - Solo en la primera partida de la noche: hay entrada si es la primera partida de esa sala, si pasaron más de 3 horas
    desde la última o si el jugador no estuvo en la anterior. No hay entrada con «Jugar otra vez» con la misma gente.
    Retomar una partida tras una desconexión no cuenta como nueva.
  ✅ v75: los efectos están en `ENT` de `tienda.js` (`ENT.fx(id,tarjeta,o)`, `ENT.tier()`; mismos id `ce_…`, así que
  nadie pierde nada: en la tienda y el vestidor ahora se llaman «Entrada») y la fila en `fuente/juego/j_ent.js`
  (`entScan()` desde `drawLobby()`, `entArrive`/`entPump`/`entPlay`, `entStart()` al tocar «¡Listo, a jugar!»; guarda
  `j-entr` = quiénes jugaron la última partida y `j-entd` = a quién ya se le hizo en esta sala). La sala ya no rehace las
  tarjetas con cada ping: `domMorph()` en `j_sala.js` solo cambia lo que cambió (las tarjetas llevan `data-uid`), y los
  efectos van en capas aparte (`.ent-l`) encima de la tarjeta. Las que esperan: `li.ent-wait` con «entrando…» (sin decir
  cuál traen). Las de pantalla completa (kaiju y la del creador) son una plantilla: el kaiju «Lava» tendrá la suya en la
  entrega 3 y el set «Atemporal» en la entrega 4. Ya no hay celebración al ganar el botón. Prueba: `tent`.
  ✅ v78 (pidió el dueño, aplica a **todas** las entradas): ya no sale «¡LLEGÓ EL CAMPEÓN!» ni la foto en un cuadro
  grande; pasa la animación y al terminar aparece una luz en su lugar de la sala y ahí aparece el jugador (`full()` en
  `tienda.js`). `tent` y `tcre` revisan que no haya letrero.
  ✅ v81 (arreglo urgente, dic 2026: al 1.° de noviembre no le salía su entrada de Lava; la del dueño sí): la tele anotaba
  «ya se le hizo» en `j-entd` **en cuanto llegaba**, aunque nadie la viera. Si la tele se recargaba (p. ej. al
  actualizarse sola a la v80) o se abría con su celular ya conectado, la entrada se cortaba y ya no volvía a salir; y si
  ya en la sala se cambiaba de entrada, la nueva tampoco salía. Ahora `j-entd.u` guarda `uid|entrada` y se anota solo
  cuando la entrada **terminó de verse** (`entMark` al final de `entPlay`; si no se pudo ver, se reintenta a los 3 s), una
  entrada nueva sí sale (una vez), y ninguna sale antes de que la tele esté lista (`entTvReady()`: 2.5 s abierta,
  visible y sin el aviso del sonido, o ya con 15 s abierta; la de quien juega desde la pantalla sigue con `entMeReady`).
  Prueba: `tent2`.
- **Saltar animaciones largas** (presentación y final): solo el anfitrión, o si **todos** los jugadores votan que sí
  (no por mayoría).
  ✅ v74: `fuente/juego/j_long.js` (`longStart(k,alSaltar)`/`longEnd()`; avisa `{t:'long',on,v,n}` a los celulares).
  Botón «Saltar» en la tele (`#lgskip`, el anfitrión) y en los celulares (`#lgsk`, `longDraw()` en `app.js`: con la llave
  de anfitrión salta con `admSend('skip')`; si no, vota `skipv`). Ya lo usa el final (`finSkip()` en `j_fin.js`); la
  presentación de la entrega 2 debe usarlo igual. Prueba: `tskip`.
- **Vestidor reorganizado** (mandar muestra antes de hacerlo):
  - Arriba, «Lo que traes puesto» con las casillas en chiquito.
  - Al tocar una casilla se abre solo esa categoría: primero lo que tienes; lo bloqueado se despliega aparte con «Ver X
    por conseguir», conservando las descripciones de dónde sale cada cosa.
  - Revisar si la tienda y los logros también están amontonados y proponer cómo ordenarlos.
- ✅ v75 **vestidor, «Mi tarjeta» y logros compactos** (`app.js`, estilos al final de `app.css`; prueba `tvest`):
  arriba las casillas de «Lo que traes puesto» (`vSlots()`; el «+N» rosa cuenta lo nuevo sin ver, `bt-vseen` en este
  aparato); al tocar una se abre solo esa categoría (`VCAT`, `vOpen()`), lo bloqueado va aparte agrupado por de dónde
  sale («Ver N por conseguir», `VLK`). «Mi tarjeta» (`mdDraw()`/`mdTap()`; datos en `MDAT`/`mdCard()` de `logros.js`,
  guardado en `PF.eq.md` como `'k1,k2'`; los de tienda se compran ahí con dos toques y quedan en `PF.own['td:k']`).
  Logros (`lgDraw()`): anillo con el total, «Cerca de lograrlos», por rareza (`details` cerrados) y filtros
  `LGF` (cerca / me faltan / ya los tengo / secretos); al tocar uno dice qué da (`.lgc-x`). La presentación de la
  entrega 2 debe usar `mdCard()` para los 2 datos.
- **Sección nueva «Mi tarjeta»** en el vestidor: cada jugador elige 2 datos para la presentación de equipos.
  - Gratis para todos: partidas jugadas, partidas ganadas, botones ganados, respuestas atinadas.
  - Por logro: racha más larga, veces que atinó la #1, robos hechos, mejor tiempo en el botón.
  - De tienda (los más difíciles): robo más grande, veces en el podio, logro más raro.
  - Los datos ya existen en el perfil: `c.games`, `c.wins`, `c.bz`, `c.hits`, `c.streakMax`, `c.ones`, `c.steals`,
    `PF.best`, `c.roboMax` (v74, `PSMX`), veces en el podio = temporadas en `tp` y logro más raro con `lgR()`.
- **Aura de «Remontada imposible»** (la que parece slime): en el vestidor está muy grande, tapa el nombre y a veces se
  sale del recuadro. Ajustarla para que no tape nada y revisar que ninguna otra aura haga lo mismo en el vestidor, el
  perfil, el inicio, el marcador y el chat.
  ✅ v74 (`auras.js`, al final del CSS): en chiquito (inicio, marcador, sala, chat, `#me`) el aura se recorta al
  círculo (`clip-path`) y en el perfil y el vestidor grandes se le da margen para que no tape el nombre. `taura` revisa
  4 auras (Remontada, Mente de cien, una de rareza e Imparable) en el perfil y el vestidor.
- **Animación al abrir la app**: muy ligera, de 1 a 2 s como máximo y que no retrase el juego. **Mandar muestra antes.**
  ✅ v75: `#spl` al principio de `index.html` (con su scriptito ahí mismo, para que salga antes de que cargue lo demás) y
  estilos al final de `app.css` (`spl-*`). 1 s + 0.4 s de salida, se quita al tocar, solo la primera vez en la sesión
  (`sessionStorage spl`) y nunca dentro de otra página; ligera (`spl-lite`) con modo ligero o «menos movimiento». Prueba: `tabrir`.
- ✅ **Muestras aprobadas (dic 2026)** (vestidor, «Mi tarjeta», logros, entradas y animación al abrir), con un cambio: **en la
  fila de entradas no se dice qué entrada trae cada quien**. El link nuevo se queda **en pausa hasta nuevo aviso**.
  Pidió arreglar los animalitos colibrí, guacamaya, iguana, mariposa monarca (daba miedo) y pterodáctilo. La Potranca
  sale con la siguiente versión. Antes decía: 📨 **Muestras mandadas (dic 2026), esperando su visto bueno** (están en `fuente/rediseno/`; `?h=video` arma el video):
  `vestidor.html` (vestidor con «Lo que traes puesto», categoría abierta, «Ver X por conseguir», «Mi tarjeta» y logros
  compactos con «Cerca de lograrlos»; la tienda casi igual), `entradas.html` (sala de la tele con las entradas por rareza
  y la fila; `?h=tabla` la tabla de qué entrada recibe cada celebración), `abrir.html` (logo de 1.4 s al abrir; se quita
  al tocar) y `potranca.html` (chica caballo, opciones A «diadema» y B «visera»).
  Decisiones chicas (cambiarlas si el dueño dice): en «Mi tarjeta», racha más larga sale con «Ganador», veces que atinó
  la #1 con «Ojo para la #1», robos hechos con «Ladronzuelo» y mejor tiempo con «Dedo veloz»; los de tienda cuestan
  700 (robo más grande), 1200 (veces en el podio) y 1200 (logro más raro), y se compran ahí mismo. Al tocar un tercer
  dato se cambia el más viejo. Cada celebración pasa a la entrada del mismo nombre y rareza.
- **Cambiar el link** para que no salga su nombre de usuario: proponerle opciones gratis (por ejemplo, con su Cloudflare)
  y un plan de mudanza para que nadie pierda su perfil y el link viejo mande al nuevo. **No cambiarlo sin su visto bueno.**
- **Robo grande**: revisar las partidas guardadas (cuántos puntos se roban y cada cuánto). Robo grande = uno que le da la
  vuelta al marcador y está entre los más grandes, para que salga más o menos 1 de cada 5 partidas.
  ✅ v74 (`j_stats.js`): con 20 000 partidas simuladas, 170 puntos o más da ~1 de cada 5. Cada pantalla guarda el robo
  más grande de sus últimas 40 partidas (`j-robo`) y, desde 10 partidas, el umbral es el que deja arriba a 1 de cada 5
  (nunca menos de 60). Al haber uno: `R.bigSteal={t,pts,uid}`, `G.st.bigSteals` y `window.__onBigSteal` (ahí se
  enganchan los kaiju de la entrega 3). Quien contestó el robo guarda `c.roboMax`. Prueba: `trobo`.
  🔁 Dic 2026 (lo pidió el dueño: que sea sorpresa, ~1 de cada 8 a 10 partidas): solo cuenta si el equipo que roba **iba
  perdiendo y queda arriba** (de verdad le da la vuelta); umbral = el que deja arriba a 1 de cada 9 de las últimas 40
  partidas (`ROBO` en `j_stats.js`, guardado en `j-robo2`), 170 hasta tener 10 partidas y nunca menos de 100.
  Simulado: ~1 de cada 9 a 10 partidas. En el final, quien roba se lleva todos los puntos del robo (`G.st.p[uid].pts`) y
  el MVP/SVP dice por qué (`why` en `finData`: «Se robó N puntos», respuestas, botones; `.sh-why`).

### Entrega 2: presentación de equipos y final de partida (muestra primero)
- **Presentación al empezar la partida**, inspirada en las de juegos como Apex:
  - «Esta noche se enfrentan…».
  - Entra cada equipo con sus 3 tarjetas al mismo tiempo, todos con el mismo protagonismo: icono con aura, nombre,
    título y sus 2 datos elegidos («Mi tarjeta»).
  - Después un «VS», y quien ganó la partida pasada sale con corona de «Campeones vigentes».
  - Unos 8 a 10 s en total.
- ✅ **v76: presentación y final en el juego** (`fuente/juego/j_show.js`, estilos al final de `juego.css` con prefijo `sh-`:
  ojo, hay clases viejas como `.who{display:none}` en otros CSS). Muestra aprobada: `fuente/rediseno/entrega2.html`.
  Escenario de 1280×720 escalado a la pantalla (`#shw`, debajo del botón Saltar). `presRun(cb)` sale al empezar partida
  nueva (`#lobok` con `G.ri===0` y marcador en cero, y «Jugar otra vez»); tarjetas en 1 fila hasta 3 jugadores y en 2
  filas compactas de 4 a 8. El final: `finStart` guarda `SHW.fin=finData()` y `finShow` primero corre `finPlay()` (MVP/SVP
  y momentos) y luego el resumen de siempre (`#fin`); saltar lleva directo al resumen con todo (`finSkip`). Las dos usan
  `longStart('pres'|'fin')`. Modo ligero: sin rayitos/confeti/partículas. **En las pruebas va apagado** (`pinprueba.py`
  pone `localStorage j-e2=0`); las de esto (`te2v`) ponen `j-e2=1`. Para revisarlo a ojo: `__j.show.presRun()` y
  `__j.show.fin(d)` con un `d` como el de `finData()`. Decisión chica: también sale con «Jugar otra vez».
- ✅ **Parte técnica (datos)**, sin esperar la muestra: el celular manda sus 2 datos de «Mi tarjeta» con su valor (`md` en
  `hello`/`me`, `mdSend()` en `app.js`); la tele los limpia con `mdcClean()` (`logros.js`) y los guarda en el jugador.
  Al final de `j_stats.js`: puntos de cada quien (`G.st.p[uid].pts`: lo que valen las respuestas que escribió, con el ×2/×3),
  momento divertido (`mo.rnd` con uid y equipo), robo más grande (`mo.steal` con uid, respuesta, marcador de antes y
  `flip`), más rápido (`best` y `bestM` = por cuánto le ganó al segundo, también con los que tocan tarde) y mejor
  respuesta (`mo.one`: la #1 con más puntos atinada desde un celular). `presData()`, `finData()` y `champTeam()` (en las
  pruebas: `__j.e2`). `j-champ` guarda por grupo quiénes ganaron. Prueba: `te2d`.
  Aprobado por el dueño (con su cambio: en vez del podio de 3, **MVP** = el mejor del equipo ganador y **SVP** = el mejor
  del que perdió; con empate, el mejor de cada equipo). Reglas:
  con empate en la partida siguen los campeones de antes; la corona va al equipo que traiga más campeones de la partida
  pasada (si traen los mismos, nadie); a un celular viejo sin datos de tarjeta le salen sin datos.
- **Final de partida** con rediseño total en «Rosa mexicano»:
  - Podio del equipo ganador con auras e iconos animados.
  - Después 3 o 4 momentos destacados de unos 4 s cada uno: el momento divertido, el robo más grande, el más rápido en
    el botón y la mejor respuesta.

### Entrega 3: premios de temporada, tema kaiju (muestra primero)
- ✅ **Parte técnica** (publicada en la v77; prueba `ttpm`, hoy `tpow`): un set por mes en `TPSETS` (`tienda.js`; `tpSetOf(m)`,
  `tpSetGive(p,pl,m)`, `tpWhere`/`tpTxt` para decir de qué mes y lugar sale cada pieza). Si al set de un mes se le
  agregan piezas, a quien ya lo ganó se le dan solas (`tpFix`: al abrir el celular, al juntar el perfil de la nube y en
  `meLoad`). Momentos en la tele: `fuente/juego/j_tpm.js` (`TPFX[fx]={steal,win}`; solo a quien trae puesta una pieza
  `w` del set del 1er lugar; robo grande con `__onBigSteal` y ganar sin que les roben con `G.st.rob`; una vez por
  partida cada uno; el final espera al de ganar, máx. 4 s; **desde el cambio de rumbo esto son los poderes**, ver «Efectos
  especiales»). Decisiones chicas: «traer puesto el set» = traer su aura (o
  su animalito, cuando lo tenga); al 2.° y 3.° de noviembre se les suma lo nuevo sin quitarles lo de antes.
- **Historia corta de los dibujos de los kaijus** (todo eso quedó en git y en `fuente/rediseno/`): la primera muestra
  (estilo 1, kawaii) se rechazó; luego direcciones a mano con código (silueta, «Coloso bajo la tormenta», versiones
  filosas de Lava/Meca/Simio/Ptero en `kaijus2.html`/`kaijus3.html`) que se veían amontonadas o «de plastilina»; luego
  el calcado de la imagen de Gemini con partes dibujadas a mano, que mejoró pero la cara no quedaba. **Lo que funcionó**:
  el dueño hizo en Gemini un dibujo de caricatura (`fuente/kaiju/ref/lava_dibujo.webp`) y se llevó al estilo del juego
  con `dib_clases.py` → `dib_estilo.py` (ver `fuente/kaiju/LEEME.txt`). ✅ Aprobado tal cual (dic 2026).
- **Lava en el juego** (rama de trabajo, para publicar): el icono `AV1.lava` (200×200 del estilo aprobado: respira, le
  laten los ojos, echa vapor y ruge con un rayo) va en el set del 1.er lugar (`av:lava` en `TPSETS['2026-11']`, `tp:1` en
  `AVSHOP`; `tani` cuenta 26). (Ya no: desde el cambio de rumbo la tele solo usa efectos, ver «Efectos especiales».) En la tele (`fuente/juego/j_kai.js`): las capas `img/kaiju/lava*.webp` (cuerpo, lo que
  brilla, brillo borroso, luz de borde y cabeza; salen de `export.py`), `KAI.lava` con sus puntos, la entrada `ENT.X.kaiju`
  (registro `XFX` en `tienda.js` para entradas propias de pantalla completa), el robo grande y ganar sin robos
  (`TPFX.lava`). La burbuja usa `lava_head.webp` (el aura ya es `AU.kaiju` en `auras.js`). Al poner «Atemporal», el parche
  (`fuente/rediseno/atemporal_tecnico.patch`) hay que acomodarlo a `XFX` en `tienda.js`.
- Las muestras de antes de los otros kaijus (`fuente/rediseno/kaijus*.html`, `lib_kai.js`, `kai_set.js`, `kai_fx.js`)
  quedan solo como idea de los movimientos (entradas, robo, letras, burbujas); los dibujos se rehacen con el método.
Reglas del tema:
- **Regla para todos los kaijus (dic 2026, la pidió el dueño)**: en la tele **nunca el modelo completo caminando** (se ve
  artificial). Cada kaiju sale con **sus efectos característicos y solo una parte asomando** (cabeza, garra, cola, alas o
  sombra), como en las películas de monstruos. El kaiju completo solo va en su icono, con animación suave.
- **Estilo de los momentos de TODOS los kaijus (regla del dueño, dic 2026; detalle en el paso 7 de
  `fuente/kaiju/LEEME.txt`)**:
  1. **La parte que asoma es una sombra**: silueta oscura que sale de la oscuridad entre humo y niebla, orillas
     difuminadas, solo brillan los ojos y los cristales; se mueve lento y con peso (levanta la cabeza, abre la quijada),
     nunca se desliza como calcomanía.
  2. **Carga antes del ataque** (entrada y robo grande): los cristales se encienden uno por uno de la cola a la cabeza,
     la boca brilla cada vez más y se le juntan partículas de luz.
  3. **El ataque es lo más épico del juego**: rayo de al menos 15 % del alto, en capas (blanco, amarillo, naranja, rojo),
     que parpadea y ondula, con gotas, humo y ondas de calor; explosión con salpicadura al pegar, luz que ilumina toda la
     pantalla, temblor fuerte con desenfoque y brasas después; en el robo grande las fichas al rojo y quemadas un momento.
  4. **Pisotones pesados**: tiembla toda la pantalla, cae polvo de arriba y quedan grietas anchas que brillan y se apagan.
  5. **Sonido propio** (nada de Godzilla ni de otras películas), volumen moderado y se calla con el modo silencio.
  6. **Teles viejas y modo ligero**: versión simple.
- **Método para cada kaiju nuevo (lo pidió el dueño, dic 2026)**: él genera la imagen en Gemini adjuntando la de Lava
  como referencia de estilo → se calca y se lleva al estilo (pasos 1 a 4 de `fuente/kaiju/LEEME.txt`) → se arma el
  esqueleto **solo de la parte que va a asomar** (cabeza con quijada, garra, cola o alas; paso 6: `asoma.py` y `kHead()`)
  → sus efectos. (**Ya no**, cambio de rumbo dic 2026: nada asoma; el kaiju solo es su icono y lo demás son efectos en
  su paquete de `j_fxp.js`.) Nunca el modelo completo caminando. Costo calculado (está en el LEEME): uno con cabeza que asoma ≈ 3 a
  4 h y 600 a 900 mil tokens; con otra parte (garra, cola, alas) ≈ 1 h más; un 2.° o 3.er lugar sencillo ≈ 1.5 a 2 h.
- Monstruos **originales**, inspirados en los clásicos, sin copiar diseños ni nombres.
- **Cómo se dibujan (lo que manda, dic 2026)**: con el método de «Ilustraciones nuevas» (arriba, en «Reglas del dueño»
  y `fuente/kaiju/LEEME.txt`): dibujo de caricatura del dueño hecho en Gemini → `dib_clases.py` → `dib_estilo.py`.
  Kaijus **imponentes, no tiernos** (proporciones de monstruo: altos, cola larga, brazos poderosos; nada de cachetes ni
  ojos grandes y redondos), pero en el estilo del juego. Lo de «estilo silueta» y «vistos desde abajo» de antes ya no va.
- **Aliento de lava**: primero carga (los picos se encienden uno por uno desde la cola hasta la cabeza); luego un rayo
  con centro blanco y orilla naranja que brilla, con ondas de calor, chispas y una onda expansiva al pegar.
- Para que no se confunda con Godzilla (personaje con dueño): nada de picos azules ni placas como hojas; Lava lleva
  cuernos, picos de cristal ámbar y grietas de magma, y una cabeza claramente distinta.
- Nada de recolores: cada premio es único.
- Cada kaiju tiene su «movimiento estrella» muy bien hecho, sin que opaque lo demás.
- Los momentos especiales en la tele solo salen a quien trae puesto el set del 1.er lugar, como mucho 1 o 2 veces por
  partida. En teles viejas y modo ligero, versión simple.

**Mes 1 (noviembre, ya repartido).** Mejorarlo y darle lo nuevo al podio de noviembre sin quitarles nada.
- 1.° **Kaiju «Lava»**:
  - Icono animado como Chispita: respira, echa vapor y ruge.
  - Aura, letras y burbuja con el kaiju visible.
  - Entrada: entra caminando con dos pisotones que hacen temblar la sala, ruge, lanza su aliento de lava sobre el lugar
    vacío, y al irse el humo aparece la tarjeta del jugador.
  - En un robo grande: sale por un lado y lanza el aliento sobre el tablero; las fichas se queman un poco y los puntos
    vuelan a su equipo. No cubre toda la pantalla.
  - Al ganar la partida sin que les roben: pisotón con rugido, sencillo.
- 2.° **Dragón del trueno**, dorado de tres cabezas: letras como relámpago triple, burbuja, y entrada con las tres
  cabezas rugiendo.
- 3.° **Polilla de luz**: letras como polvo brillante de alas, y burbuja. Sencilla.
- ⏸️ **Dragón del trueno y Polilla de luz, EN PAUSA (dic 2026, lo dijo el dueño)**: se hacen después, con **puro
  efecto** y **sin criaturas dibujadas con código**. No empezarlos hasta que él diga. Lo que se le mandó como demo
  rápida (después de la v80; la hizo `demo.py` en la carpeta de borradores, no está en el repo) queda como idea: Solo efectos, sin dibujar a los monstruos (regla de
  «Efectos especiales»). Dragón del trueno: letras «Relámpago triple» (oro al rojo blanco con contorno; caen en 3 tandas,
  cada una con su rayo, y cada tercio de las letras chispea por su lado), burbuja de tormenta con filo de oro y un
  rayito que chispea, y entrada = el borde de la fila se oscurece como tormenta, le pegan 3 rayos desde arriba (sus 3
  cabezas) con destello y sacudida, y queda con chispazos dorados que corren alrededor. Polilla de luz: letras «Polvo de
  alas» (luz de luna crema, lila y aqua que brilla en ola; se forman de un polvito que cae) y burbuja lila con polvito
  que flota. Cálculo que se le dio para terminarlo: unas 4 h y ~1 millón de tokens. Decisión chica: el 3.er lugar se
  queda también con la burbuja de Lava que ya tenía (solo se pidió quitar las letras al 2.°).

**Mes 2 (diciembre). EN PAUSA hasta que el dueño diga** (dic 2026: no tiene que estar antes de fin de mes; **se le reparte
después a los ganadores de diciembre, igual que con noviembre**: `TPSETS` con la fecha del mes y `tpFix` les da lo que
falte a quien ya ganó).
- 1.° **Mecakaiju**, el más trabajado:
  - Icono animado, aura, letras y burbuja.
  - Entrada: aterriza con propulsores, escanea con un láser rojo e imprime la tarjeta de arriba a abajo.
  - En un robo grande: rayo rojo o misiles sobre el tablero. Puede usar la base del aliento de Lava, pero que no se
    note reciclado.
  - Al ganar sin que les roben: un momento propio.
- 2.° **Titán simio**: letras, burbuja y entrada (golpes de pecho o su hacha). El hacha es una placa del lomo del kaiju
  «Lava», con diseño propio, no la de la película.
- 3.° **Pterokaiju**: letras y burbuja, con un chillido suave.

**Mes 3 (enero, cierre del tema).**
- 1.° **Leviatán coronado**, serpiente marina gigante y antigua, el más épico:
  - Icono animado, aura, letras y burbuja.
  - Entrada: sube agua desde abajo, sale con la tarjeta en la boca, la deja y se hunde.
  - En un robo grande: sale del agua y se traga las fichas robadas.
  - Al ganar sin que les roben: un momento propio relacionado con el agua.
- 2.° **Caballo kaiju** (placas, picos y ojos brillantes) y fondo animado **«Ciudad en alerta»** (ciudad de noche con
  reflectores buscando en el cielo).
- 3.° Entrada **«Sirena de alerta»** (suena la alarma y la sala se pone roja un instante).

### Entrega 4: set especial del dueño «Atemporal» (muestra primero)
- Quitar el título «El Creador», su celebración de arcoíris y su fondo dorado. El código de creador sigue sirviendo solo
  para su panel.
- Sin icono propio: usa cualquier animalito y el set le pone sus efectos.
- Título «Atemporal», con efecto.
- Aura: reloj holográfico futurista con anillos de luz, números digitales y manecillas finas que a veces giran en sentidos
  opuestos y a veces se congelan con un pulso de luz.
- Letras que aparecen rebobinando, al revés, hasta quedar en su lugar. Muy épicas.
- Burbuja con una manecilla de luz que recorre el borde y da un «tic» al mandar el mensaje.
- Fondo: túnel del tiempo, anillos de luz que pasan lento.
- Caballo que en la carrera deja ecos de sí mismo desfasados en el tiempo.
- **Todo el set sencillo pero muy bien trabajado, que no llame tanto la atención.** Sin frases ni efectos copiados de
  otras series.
- **Entrada (reemplaza lo anterior)**: no hace fila. Si entra mientras otra entrada se está reproduciendo (por ejemplo, el
  aliento de lava), todo se congela y se pone gris a media acción; suena un tic suave, aparece él con una onda de luz leve
  y luego el color y el tiempo regresan. Las animaciones de los demás **se pausan, no se cortan**, y al reanudarse siguen
  exactamente en el mismo cuadro donde se quedaron, sin saltos ni errores; la pausa y la vuelta a la normalidad deben
  verse muy suaves y bonitas. Dura ~2 s. En teles viejas y modo ligero: solo el gris y aparecer. **Probar el caso de
  entrar justo a mitad de una entrada larga de otro jugador.**
- 📨 **Muestra mandada (dic 2026), esperando su visto bueno**: `fuente/rediseno/atemporal.html` (`?h=video` arma el video;
  `?h=letras`, `?h=carrera`, `?h=sala`). Ahí está cada pieza ya en el formato del juego: aura `auraAtm()` (formato de
  `AU` en `auras.js`: carátula, anillos que también se congelan, números de 7 segmentos que se van a «00» al congelarse,
  manecillas con `keyTimes` y órbita inclinada atrás/enfrente), título `.tit-atm`, burbuja `.bu-atm` (cono de luz que
  gira detrás de un borde de 2 px; `.tic` al mandar), letras `wrAtmIn()` (orden al revés, cada letra regresa volteada con
  sus ecos en `text-shadow` calculados en sus propias medidas, se voltea y se clava; luz al final), fondo `tunel()`
  (formato de `FOND`; en modo ligero hay que quitarle los `<animate>`), caballo `HSKIN.atemporal` con 2 ecos
  (`.hr-echo`, un cuadro y dos cuadros atrás del galope, que se atrasan y lo alcanzan) y la entrada `atm()`.
  Decisiones chicas: ids de siempre (`cr`, `creador`, `fo_creador`, `bu_creador`, `ce_creador`, `tp_creador`) con el
  dibujo nuevo, así nadie pierde nada; el código del creador sigue dando el set (PF.cre) y abriendo su panel.
- **Lo que dijo de la muestra (dic 2026)**: el **caballo está muy bien** (se queda así). El **aura no le gustó**: la quiere
  más sencilla, un reloj cuyas manecillas giran a veces en sentido horario, a veces al revés, y a ratos se detienen
  (inspirado en el tiempo detenido de cierto villano de anime, sin copiar su frase ni la esfera que invierte colores).
  📨 Aura nueva mandada (`auraAtm()` en `atemporal.html`, `?h=aura`): reloj con aro, marcas y dos manecillas (el centro
  queda detrás del animalito); ciclo de 10 s horario → se frena de golpe (todo gris + onda) → al revés → se frena → sigue
  (el color regresa con una onda rápida). Falta que diga si le gustan el título, las letras, la burbuja y el túnel.
  Después dijo que el reloj y la burbuja se veían **muy futuristas**. 📨 Versión clásica mandada: aura = reloj de
  bolsillo antiguo (esfera de esmalte oscuro, números romanos con IIII, bisel de oro moleteado, corona arriba, manecillas
  de oro; al detenerse el oro se pone gris); burbuja con filo de oro doble y un relojito en la esquina cuya manecilla hace
  tic cada segundo y se rebobina una vuelta al mandar. Decisión chica: el título pasó a dorado para que haga juego.
  ✅ **El estilo del set quedó aprobado** (dic 2026: aura de reloj de bolsillo, burbuja, título dorado, letras, túnel y
  caballo). 📨 **Falta la entrada**: mandada en estilo clásico (`atm()` y `bigClock()` en `atemporal.html`, `?h=ent`): todo
  se frena y se pone gris, en su lugar aparece un reloj de bolsillo de oro cuyas manecillas se rebobinan y, siguiendo a la
  grande, se dibuja su tarjeta; tic, onda dorada y el color regresa desde él (sin tarjeta grande ni letrero, como la v78).
- **Parte técnica adelantada** (sin publicar hasta que apruebe; estaba en una copia aparte del repo): reloj de las
  entradas que se puede frenar y pausar (`CK`, `tset`/`wait`/`reg`/`speed` dentro de `ENT` en `tienda.js`; todas sus
  animaciones y esperas van con él, también el medio segundo de la fila en `j_ent.js`), la entrada como tier 4 (no hace
  fila; `ENT.atm`: capa gris con `mix-blend-mode:saturation`, `body.ent-frz` pausa lo de CSS y pone las auras quietas,
  `pauseAnimations()` a los SVG, copia de la tarjeta con su estilo calculado, el color regresa con una máscara
  redonda desde él) y la prueba `tatm`. ✅ Probada (pasa `tatm`) y guardada como parche en
  `fuente/rediseno/atemporal_tecnico.patch` (se aplica con `git apply` cuando apruebe la muestra; no publicar antes).
  ✅ Ya aplicado en la rama de trabajo (ver el punto 5 del PLAN NUEVO).

## Pendiente para el rediseño (punto 4)
⏳ **Nuevo («Retos», provisional)**: los premios del «Pase de Navidad» (burbuja «Esfera navideña», letras «Bastón de caramelo»,
títulos «Duende del Tablero» y «Leyenda del Pase de Navidad», fondo «Noche de posada», aura «Luces de posada», entrada «Nevada»
y caballo «Reno»), el botón grande de «Retos» y la pantalla del pase (esfera, guirnalda, barra de bastón) son dibujos sencillos
hechos a mano; se pulen en el rediseño. El animalito exclusivo del pase espera la imagen del dueño.

✅ Todo lo de abajo ya se rehízo en la v73 (se deja como referencia de los diseños escogidos).
Dibujos que se rehicieron al final:
- **Kaiju del set de temporada** (`aus-kaiju`, letras `kaiju`, `bu_kaiju`, `ce_kaiju` y el animalito secreto `kaiju`):
  el dueño mandó una imagen de referencia (kaiju rechoncho y simpático, de pie con los brazos abiertos, escamas,
  **picos de cristal que brillan** en la espalda y la cola, panza clara y **rugiendo**). Úsala como referencia de
  **estilo y vibra**, lo más parecido posible en **tamaño, pose, picos que brillan y rugido**, pero **cambiando colores y
  cabeza** para que no se confunda con **Godzilla** (personaje con dueño): nada de negro con picos azules y panza crema,
  y una cabeza/cara claramente distinta. ✅ **Escogió la opción «Lava»** (`fuente/rediseno/personajes.html?h=k`): rojo
  lava `#e8553e` con contorno `#8a2416`, panza `#ffe0b0`, picos de cristal amarillos que brillan (`#fffbd0`→`#ffd23f`→
  `#ff8a1a`), cabeza redonda con dos cuernitos curvos color crema, ojos grandes con cejas, boca abierta rugiendo con dos
  colmillos, brazos abiertos, cola con 3 cristales y ondas de rugido a los lados. Como animalito: el mismo dibujo
  recortado del pecho para arriba, con un volcán de fondo.
- **Chispita** (animalito mítico del logro «Travieso»): ayudante travieso original, sin parecerse a los Minions.
  ✅ **Escogió «Bengalita»** (`personajes.html?h=d`): una chispa viva como bengala de fiesta; cuerpo de llamita rosa
  `#ff4fa3` con centro amarillo/dorado, chispas que salen de la punta de la cabeza, guiña un ojo y saca la lengua,
  bracitos arriba; fondo azul noche `#26206e` con estrellitas. Al animarla: que chisporroteen las chispas.
- **Fondo «Línea de meta»** (`fo_meta` en `FOND`, del logro «Por una nariz») y **caballo «Pinto»** (`hrPin` en
  `horseSVG()`, del logro «Jinete»): dibujos sencillos (cuadros de meta con listón rosa; caballo blanco con manchas cafés).
- **Celebración «Podio»** (`ce_podio` en `celebFx()`, del logro «Podio»: tres escalones con medallas y confeti) y
  **caballo «Corona de oro»** (`corona` en `horseSVG()`, del logro «Bicampeón»: dorado, crin morada y coronita).
- **Letras y burbujas propias de «Imparable», «Mata gigantes», «Muralla», «Bicampeón» y «Mente de cien»**
  (`LGAU`/`WRIN`): las de siempre (colores + emoji). Sus auras ya son las nuevas (v71).
- **Caballo «Daitaku Helios»**: colores parecidos a los de la corredora del anime, diseño propio (sin copiar el personaje).
  ✅ **Escogió la versión con los colores de la corredora** (`personajes.html?h=hel`): pelaje café oscuro `#7a4426`,
  crin y cola cafés con puntas y mechones azul rey `#2f5bff`, mantilla azul `#1f3fbf` con franja amarilla `#ffd23f` y un
  sol, botas azules en las 4 patas y una estrellita dorada en el copete.
