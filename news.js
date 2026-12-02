/* lo nuevo de cada versión (sale una vez en el celular después de actualizarse) */
const NEWS=[{v:'botones-v73',t:['🎨 ¡Animalitos nuevos! Los 25 tienen dibujo nuevo: más tiernos, con su cuerpecito y sus chapitas. El kaiju ahora ruge de lava y Chispita es una bengalita que chisporrotea.','🏁 También se ven mejor el fondo «Línea de meta», los caballos «Pinto» y «Corona de oro» y la celebración «Podio».']},
 {v:'botones-v72',t:['🔴 En la tele, los botones de cada equipo ahora son tipo maquinita, igual que el de tu celular: foquitos alrededor, rosa en el ¡YA! y turquesa para el que gana.']},
 {v:'botones-v71',t:['✨ ¡Auras nuevas! Las míticas y las secretas ahora tienen su propia animación alrededor de tu animalito: ruleta que truena, escudo de racha, muralla de piedra, doble corona, eclipse rojo y muchas más. También las de «Imparable» y «Mata gigantes».']},
 {v:'botones-v70',t:['🛠️ Arreglos: al actualizarse, la tele y los celulares ya no se pueden quedar recargando sin parar. Y si diriges el juego desde tu celular, la pregunta sale centrada.']},
 {v:'botones-v69',t:['🏅 5 logros nuevos de las temporadas: «Dos casas» (juega en Familia y en Amigos), «Temporadista», «Podio» y el mítico «Bicampeón». Y uno secreto… 🤫','🎁 Premios nuevos: la celebración «Podio» y el caballo «Corona de oro».']},
 {v:'botones-v68',t:['🏅 ¡10 logros nuevos! De la ruleta («Primer giro», «Ruletero»), del Cara a cara («Mano a mano», «Duelista», «Mata gigantes» y el mítico «Muralla») y del botón («En racha», «Imparable», «Por una nariz» y «Jinete»).','🎁 Premios nuevos: el fondo «Línea de meta» y el caballo «Pinto». Búscalos en tu vestidor.']},
 {v:'botones-v67',t:['🏇 Carrera de caballos nueva: caballos con la mantilla de tu equipo, estela con los colores de tu aura y, si llegan casi juntos, ¡foto final con las dos cabezas en la meta!']},
 {v:'botones-v66',t:['📺 La tele se estrena con colores «rosa mexicano»: tablero nuevo, reloj de foquitos y animalitos más grandes en el marcador. 🎡 Los números de la ruleta ya siempre se ven derechos. 🔴 El botón de tu celular ahora es tipo maquinita: se prende rosa en el ¡YA! y te muestra tu tiempo.']},
 {v:'botones-v65',t:['🎒 El vestidor ya tiene todo: animalitos, títulos, auras, pieles, accesorios, fondos, caballos, letras, burbujas y celebraciones. Lo que te falta sale con candado y te dice cómo conseguirlo (también el set del kaiju, premio de la temporada).']},
 {v:'botones-v64',t:['🎨 Arreglos del celular nuevo: logo más compacto, títulos con efecto en tu perfil y lo que traes puesto en el vestidor se marca con una palomita.']},
 {v:'botones-v63',t:['🌺 ¡Celular nuevo! Colores «rosa mexicano» y una barra abajo con Inicio, Jugar, Tienda y Perfil.','📷 En «Jugar» puedes escanear el QR de la tele desde aquí (en los celulares que se puede) o escribir el código en cuadros grandes.','🛍️ La tiendita ahora tiene vitrina del día, estantes y un álbum de estampitas para tus colecciones.','🎒 Tu perfil tiene pestañas: Mi perfil, Vestidor y Logros.']},
 {v:'botones-v62',t:['🏅 El creador del juego ya puede devolverte logros (por ejemplo, si se te perdió el perfil): te llegan solos la próxima vez que abras el juego.']},
 {v:'botones-v61',t:['🎁 El creador del juego ya puede regalar fichas: te llegan solas la próxima vez que abras el juego.','🛟 Arreglos en el rescate de perfil.']},
 {v:'botones-v60',t:['☁️ Tu perfil ahora se guarda solo en la nube (cifrado). Si se te borra el juego del celular, pide un rescate en Mi perfil → «Recuperar mi perfil» y el creador del juego lo aprueba: te vuelve todo.','🕶️ Si abres el juego en modo incógnito, te avisa que al cerrar se borra todo y te recomienda instalar la app. En iPhone te recuerda agregarlo a tu pantalla de inicio para que Safari no lo borre.','🧑‍⚖️ Arreglo: si mientras votan si una respuesta «casi» cuenta, la pantalla destapa la ficha o marca ✕, la votación se quita y ya no se cuenta una ✕ de más.']},
 {v:'botones-v59',t:['🎡💥 El «rompe ruletas» ya sí sale: un súper giro a veces rompe la ruleta, más o menos una vez cada 35 partidas (nunca dos veces muy seguidas). Aventarla con muchísima fuerza la sigue rompiendo siempre.']},
 {v:'botones-v58',t:['🥊 Modo «Cara a cara» como en la tele (se prende en Ajustes): antes de cada pregunta pasa uno de cada equipo al botón, por turnos. El primero contesta; si no es la #1, contesta el otro y se queda con el turno quien tenga la respuesta más alta. Si ninguno atina, pasan los siguientes dos.','⚖️ El botón es más parejo: el tiempo cuenta desde que el ¡YA! de verdad sale en cada pantalla, y quien juega con mouse o teclado (por ejemplo desde la pantalla grande) ya no le gana siempre a los celulares.']},
 {v:'botones-v57',t:['🌋 Premio de temporada: el set del «Kaiju volcán». El 1° del mes se lleva todo (aura, letras tipo rayo, burbuja y un rugido al ganar el botón); el 2° las letras y el 3° la burbuja.','🔧 Nuevo logro mítico «Travieso»: te da a Chispita, un ayudante travieso con hélice que gira.','☀️ Nuevo logro «Daitaku Helios»: resuelve el acertijo del sol (3 pasos, las pistas están en el logro) y gana su caballo.','🐾 Arreglo: la hoja de animalitos ya se abre encima de «Mi perfil».']},
 {v:'botones-v56',t:['🔐 El PIN del anfitrión y el código del creador ahora los revisa el servidor del juego, con límite de intentos: ya no se pueden adivinar. Si tu celular era el anfitrión, pon el PIN una vez más.']},
 {v:'botones-v55',t:['✨ Cada estilo de letras ahora aparece en el tablero con su propia animación: las de fuego brotan desde abajo, las de gis se escriben, las de cómic caen con un ¡POW!, y así cada una (también las de los logros).','👑 Los títulos legendarios, míticos y secretos tienen efectos (entre más raro, más se luce), y tu título sale junto a tu nombre cuando contestas.','💬 Mientras escribes, el globito de «está escribiendo» de la pantalla usa tu burbuja de chat.']},
 {v:'botones-v54',t:['🏅 Ahora hay 40 logros: 11 nuevos, y las rarezas quedaron más parejas (4 secretos, 6 míticos y 8 legendarios). Los secretos tienen su propia historia.','📉 Si un logro lo saca mucha gente, el juego lo baja de rareza solo. Si ya lo tenías, te quedas con todo lo que te dio y te llegan fichas de compensación.','🔎 En Mi perfil, cada título, aura, caballo, letras, burbuja o animalito dice de dónde sale: de qué logro, de la tiendita, de una colección o de la temporada. Y cada logro dice lo que da.']},
 {v:'botones-v53',t:['🛠️ Arreglos chiquitos y el juego listo para seguir mejorándolo.']},
 {v:'botones-v52',t:['🚀 Servidor propio: ahora el juego se conecta por un servidor nuestro, más cerca y más rápido (si fallara, usa los de antes).','🪪 Nombres únicos: si alguien ya tiene un nombre, nadie más lo puede usar.','🔐 Tu cuenta con PIN: en Mi perfil → «Ponerle PIN», y desde otro aparato «Entrar a mi cuenta» con tu nombre y PIN; tu aparato te pregunta si lo dejas entrar.']},
 {v:'botones-v51',t:['📋 Modo encuesta: mientras esperan en la sala te llegan preguntas de encuesta. Con suficientes respuestas, el admin las revisa en Fama y entran al juego con los puntos reales de tu familia o amigos.','🔐 Ya viene tu cuenta con PIN para entrar desde otro aparato (se activa en cuanto esté listo el servidor propio).']},
 {v:'botones-v50',t:['🧑‍⚖️ Árbitro: si lo que escribes «casi» es una respuesta (como «comer» por «Comer helado»), votan los demás y el admin tiene la última palabra.','📚 Preguntas: quitamos las adivinanzas, las traducidas, las de tíos y muchas que se repetían de fiestas y papás; llegaron 140 nuevas de la vida en México y una categoría de anime y videojuegos que se puede apagar en Ajustes. En una misma partida ya no se repiten los temas.','📸 La foto de los ganadores ya les llega a todos los celulares, no solo a la pantalla.','🐎 En la carrera, el aura ya no da vueltas: ahora es una estela detrás del caballo.','⏱️ En el celular, el reloj ya no tapa la pregunta; y el sonido de las medallas está más bajito.']},
 {v:'botones-v49',t:['🔗 El mismo perfil en varios aparatos: en Mi perfil → «Ver mi código» en uno y «Tengo el código del otro» en el otro. Tus fichas, logros, cosas y nombre se suman y se ven igual en los dos (también en la pantalla del juego de la compu).']},
 {v:'botones-v48',t:['📚 126 preguntas nuevas al estilo 100 Mexicanos Dijeron, con las respuestas que de verdad diría la gente.','🧹 Quitamos 44 preguntas que no tenían sentido, eran de otro país o eran muy de una sola región, y arreglamos respuestas raras.']},
 {v:'botones-v47',t:['👪🎮 Grupos: cada pantalla juega con Familia o con Amigos. Cada grupo tiene su temporada, su tabla de siempre, su salón de la fama y su historial, y los de un grupo no ven los nombres del otro.','🔗 Las tablas ya son iguales en la compu, el celular y la tele: en Fama → «Cambiar de grupo o vincular otra pantalla» copias el código de una pantalla a la otra (pide el PIN).','♻️ Empezamos de cero: se reiniciaron las tablas y a cada quien le llega una compensación de fichas al conectarse. Las preguntas que ya habían salido ya no vuelven a salir.']},
 {v:'botones-v46',t:['🪪 Ahora cada quien tiene un solo nombre: lo escoges una vez y se queda. Cambiarlo cuesta 300 🪙 (en Mi perfil).','🛒 La tiendita ya es individual: a cada quien le sale distinta.','🧩 Llegaron las colecciones (Pirata, Espacio, Ninja, Dinosaurio, Magia y Videojuegos retro): junta todas las piezas y te ganas fichas.','🎖️ Compensación: si ya habías jugado, te llegan fichas y el título «Veterano».']},
 {v:'botones-v45',t:['✍️ Cada logro legendario, mítico y secreto ahora también trae sus propias letras de respuesta y su burbuja del chat.','🛒 La tiendita creció: 8 letras nuevas, 8 burbujas, 9 títulos, 4 pieles, 4 fondos, 4 auras, 4 caballos, 4 accesorios y 3 celebraciones (corazones, lluvia de monedas y piñata).']},
 {v:'botones-v44',t:['💠 Cada logro legendario, mítico y secreto ahora trae su propia aura, con su color, movimiento y emoji. Póntelas en Mi perfil → Aura.']},
 {v:'botones-v43',t:['📵 Si a quien le toca contestar se le va el internet, el turno pasa solo a otro de su equipo (sin contar ✕) y la pantalla avisa.']},
 {v:'botones-v42',t:['🛠️ Arreglado: en la pantalla del juego en celular, los botones de comodines (como Junta) a veces no respondían, y el cuadro de la junta para robar tapaba ✕ Error.']},
 {v:'botones-v41',t:['🙋 En «Cada quien en su celular», quien juega desde la pantalla del juego ya puede escribir en la junta para robar y jugar la Ronda Relámpago.']},
 {v:'botones-v40',t:['🐢 En la tele, Ajustes → Modo ligero → «No» regresa todos los efectos si tu tele aguanta.']},
 {v:'botones-v39',t:[
 '📺 En teles el juego va más ligero: quité los adornos que se mueven sin parar y arreglé las animaciones que fallaban en navegadores viejitos.']},
 {v:'botones-v38',t:[
 '📺 El juego ya arranca en navegadores de teles más viejitas, y se ve mejor en ellas. Si algo falla, la pantalla muestra un aviso con el detalle.']},
 {v:'botones-v37',t:[
 '🙋 Si creas la partida en el mismo celular donde tienes tu perfil, al jugar desde esa pantalla eres tú: tu animalito, tu aura, tu título y lo demás. Lo que juegues suma a tus logros, fichas y temporada.']},
 {v:'botones-v36',t:['🔧 Ajustes menores.']},
 {v:'botones-v35',t:[
 '👑 Hay un set secreto del creador del juego. Solo hay uno.']},
 {v:'botones-v34',t:[
 '🛠️ Arreglado: si ya habías jugado desde la pantalla del juego, al abrirla de nuevo se trababa en «Reconectando» y no respondían los botones.']},
 {v:'botones-v33',t:[
 '🔄 Las actualizaciones llegan al instante (antes el celular podía seguir con la versión anterior unos minutos).']},
 {v:'botones-v32',t:[
 '📶 Toca el letrero de conexión de la sala para ver qué está pasando y reconectar con otro servidor.']},
 {v:'botones-v31',t:[
 '📶 La pantalla del juego ya no se queda atorada en «Reconectando»: si el servidor falla, prueba otro sola. También puedes tocar el letrero para reconectar al instante.',
 '📱 Los celulares encuentran solos la pantalla del juego si esta tuvo que cambiarse de servidor.']},
 {v:'botones-v30',t:[
 '✍️ Si juegas desde la pantalla del juego (aunque estés solo), ya te sale dónde escribir tu respuesta.',
 '📺 Si intentas unirte desde el mismo celular que es la pantalla del juego, te avisa: esa pantalla tiene que quedarse abierta y al frente.']},
 {v:'botones-v29',t:[
 '🛒 ¡La tiendita! Ganas 🪙 fichas jugando (terminar, ganar, atinar, ganar el botón, logros) y compras pieles, accesorios, fondos, auras, títulos, letras, caballos, burbujas del chat y celebraciones. Cambia cada día y lo más raro casi no sale.',
 '🎁 Si ya habías jugado, te regalamos fichas por tus logros y partidas.',
 '🎉 Celebración al ganar el botón: si te compras una, sale en la pantalla y en los celulares cuando ganas.',
 '📅 Temporadas: cada mes hay tabla en la pestaña 🏆 Fama. El 1er lugar se lleva el título «Campeón de temporada» y fichas. Ahí mismo salen las últimas partidas.',
 '📦 ¿Cambias de celular? En Mi perfil saca tu código y escanéalo con el celular nuevo.']},
 {v:'botones-v28',t:[
 'La foto de los ganadores ya llega a la pantalla aunque estés conectado “por servidor”: se manda cifrada con una clave que solo viene en el QR.',
 'Toca la etiqueta de conexión (arriba) para ver qué significa.',
 'Tus reacciones 😀 ya salen también en tu propio celular.',
 'Los títulos míticos y secretos ahora se mueven.']},
 {v:'botones-v27',t:[
 'Arreglos: la tele ya no se actualiza sola a media Ronda Relámpago, se puede saltar la ronda desde la tele, y la tabla de respuestas ya cabe completa.',
 'Si se te recarga el celular a media Ronda Relámpago, vuelves a donde ibas.',
 'La barra de arriba ya cabe bien en celulares angostos.']},
 {v:'botones-v26',t:[
 '⚡ Ronda Relámpago al final: dos de cada equipo contestan 5 preguntas en secreto en su celular, ¡y los puntos valen doble! (se puede apagar en Ajustes)',
 '📚 300 preguntas nuevas: de todos los días, con trampa, de Mérida y México, familia y fiestas, nostalgia, y gamer/anime/internet. Ya son 524.',
 'En la pestaña 🏆 Fama ves cuántas preguntas ya salieron y cuántas faltan.']},
 {v:'botones-v25',t:[
 'Tu perfil: toca tu nombre arriba para ver tus números, tus logros y lo que traes puesto.',
 'Logros de 7 rarezas (¡hay secretos!) que dan títulos, auras, caballos y letras especiales. Cuando sacas uno, sale una animación solo en tu celular.',
 'Ya no te tocan preguntas que ya viste en otras partidas.',
 'Salón de la fama, momentos de la partida y tarjeta de resultados para compartir.',
 'Si quedan empatados: ¡desempate a muerte súbita!']},
 {v:'botones-v24',t:[
 'Junta para robar: con 2 ✕, el otro equipo platica en secreto en sus celulares, y con “✋ Yo la digo” escogen quién contesta.',
 'Chat más bonito: con tu animalito, “escribiendo…”, respuestas rápidas y reloj redondo.',
 'Cada quien escoge su propio animalito (tócate arriba a la izquierda) y puedes mandar reacciones con 😀.',
 'Ruleta con 5 niveles de fuerza… y si la avientas con muchísima fuerza, ¡la rompes!',
 'Carrera de caballos nueva, con cámara lenta cuando llegan casi juntos.',
 'Foto de los ganadores (si quieren), botón para silenciar el celular, “¿Cómo se juega?” y modo para solo ver.']},
 {v:'botones-v23',t:['El anfitrión ya puede controlar todo desde su celular.']}];
