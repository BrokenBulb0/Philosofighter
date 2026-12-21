# PHILOSOFIGHTER · Diseño del juego

**Ideas are weapons.** En el Ágora una idea puede apartar un proyectil, cerrar una ruta de escape o volverse contra quien insiste en repetirla. Al final del torneo, una entidad que borra el sentido de todo obliga a cada escuela a resolver una contradicción propia.

## La primera decisión

La primera pantalla permite entrar, cambiar idioma o detenerse a escuchar a Mozart. El menú abre con un duelo corto. Quien ya sabe bloquear puede elegir escuela y rival. Quien llega por primera vez dispone de un oponente que deja aperturas, de 16 ejercicios jugables y de un visor de técnicas que permite congelar el instante del contacto. El objetivo didáctico es que se pueda identificar qué decisión dejó a alguien expuesto y ensayar otra.

En cada ronda se elige entre mantener distancia, acercarse con un ataque, ceder espacio, defender, responder o gastar Logos. Una orden de contraataque consume tiempo aun si falla. Una guardia evita el impacto directo, pero un agarre puede romperla. Una acción larga puede dominar espacio y dejar a su autor vendido durante la recuperación.

## Reglas de un duelo

Por defecto gana quien consigue dos rondas. Una ronda dura 90 segundos de reloj de combate, salvo KO. Al agotar el tiempo se comparan proporciones de Vitalidad mediante productos cruzados. Un empate, incluso un doble KO, deja el marcador igual y da paso a otra ronda. La práctica, la Academia y los retos tienen condiciones de salida propias.

- **Vitalidad.** Cada escuela tiene un máximo distinto. El daño por bloqueo de un especial deja al menos un punto. El reloj se detiene durante el impacto y la pausa cinematográfica.
- **Logos.** Se obtiene al golpear, bloquear, anticipar o satisfacer una condición de escuela. La reserva se limita a 100. Un arte EX cuesta 25, el súper cuesta 50 y la definitiva 100. Esta economía plantea una elección entre dos conversiones cortas y una intervención de gran alcance.
- **Contradicción.** Tres rombos muestran las lecturas ganadas mediante bloqueos perfectos, castigos, réplicas y ciertas pasivas. Si hay tres al ejecutar un contraataque acertado se consumen y añaden 48 al valor base de la réplica. Contra proyectiles lejanos la respuesta puede preparar otro ataque. Es una regla experimental. La opción local permite compararla con la versión sin lecturas. Los ejercicios que la necesitan fijan sus reglas.
- **Riesgo.** El antiaéreo fuerte agachado cubre un arco alto. Un salto profundo puede cambiar el lado de la guardia. Un derribo da margen para levantarse con protección y preparar una respuesta. Un impulso hacia atrás protege brevemente, a cambio de espacio.
- **Confirmación.** Los ataques normales agachados y aéreos tienen datos propios. Una cadena en tierra puede cancelar hacia una prioridad superior al conectar. La ventana llega hasta ocho cuadros desde el contacto. Las técnicas de agarre, las burlas y la lectura común no se insertan de ese modo. Hay excepciones de escuela como la superación de Hegel.
- **Límites.** El factor de daño pierde ocho puntos porcentuales por impacto previo, o cinco para movimientos con coste, con un suelo del 35 %. Hay límites de tres elevaciones y catorce impactos por cadena. El contraataque general tiene dos cuadros de preparación, ocho activos y veinticuatro de recuperación.

Consulta el [manual](docs/CONTROLS.md), el [registro de 780 filas](docs/FRAME_DATA.csv) y los [datos de cada escuela](docs/ROSTER.json). Las treinta filas por escuela incluyen respuestas internas y continuaciones. Las cuatro artes, el súper y la definitiva se pueden estudiar en combate reproducible.

## Escuelas y combatientes

Los personajes animados son habitantes ficticios del Ágora que encarnan formas de pensar. Los retratos fijos e historias documentales identifican a los autores. Cada pareja de textos en los datos está ordenada en inglés y castellano. Los nombres de técnicas son títulos de ficción. La [guía de fuentes](docs/SOURCES.md) separa obra, tradición y licencia narrativa.

![Elenco de intérpretes del Ágora en la cuadrícula de combate](docs/images/roster.png)

| Escuela | Combatiente | Plan | Pasiva |
| --- | --- | --- | --- |
| Sócrates | El discípulo | Contraataque | Bloquea una técnica repetida para ganar Logos y una lectura. |
| Platón | La geómetra | Distancia | Terminar una barrera prepara una proyección más rápida y potente. |
| Aristóteles | El tutor | Equilibrio | Golpea poco después de defenderte para ganar Logos. |
| Diógenes | El errante | Engaño | Una burla sin interrupciones otorga 29 Logos. |
| Descartes | La escriba | Técnica | Dos bloqueos perfectos seguidos otorgan 14 Logos. |
| Spinoza | El óptico | Control | Recibes menos daño durante un combo enemigo. |
| Hume | El anfitrión | Evasión | Bloquea un ataque ya visto para ganar Logos. |
| Kant | La erudita | Defensa | Un bloqueo perfecto vale dos lecturas. |
| Rousseau | La botánica | Movilidad | Golpea antes de 30 ticks tras correr y gana 7 Logos. |
| Hegel | El decano | Combos | El tercer golpe seguido da una lectura y Logos. |
| Marx | La tipógrafa | Agarres | Acierta de nuevo en un segundo para forjar Logos adicionales. |
| Nietzsche | El alpinista | Presión | Con menos de un tercio de Vitalidad infliges un 14% más de daño. |
| Schopenhauer | La solitaria | Desgaste | Cada bloqueo exitoso produce 3 Logos adicionales. |
| Kierkegaard | El peregrino | Alto riesgo | Abre con un salto o golpe fuerte y gana 8 Logos. |
| Confucio | El maestro | Precisión | Encadena leve, medio y fuerte para ganar 15 Logos. |
| Lao-Tsé | La ermitaña | Fluidez | Tras 45 ticks sin atacar, bloquea y gana 8 Logos. |
| Sartre | La escritora | Adaptación | Tres golpes distintos seguidos aportan 7 Logos. |
| Beauvoir | La rebelde | Presión | Escapar de la presión con una salida da Logos. |
| Foucault | El archivero | Trampas | Las trampas dan una lectura y 8 Logos al acertar. |
| Žižek | El montador | Engaño | Tras fingir, conecta otra técnica para ganar Logos. |
| Engels | El capataz | Presión | Enlaza dos golpes y gana 6 Logos. |
| Pitágoras | La música | Patrones | Cada cuarto acierto te da 8 Logos. |
| Heráclito | El corredor | Presión | Cambia de ataque para ganar Logos. |
| Parménides | El sabio | Defensa | Bloquea sin retroceder para ganar más Logos. |
| Maquiavelo | La emisaria | Táctica | Gana 8 Logos si una trampa acierta a distancia. |
| El Vacío | Nulo | Anomalía | Una réplica certera alimenta el silencio. |

La caverna de Platón deja intercambiar movilidad por control a distancia. Una barrera completada prepara la siguiente proyección. La tipógrafa de Marx quiere entrar en distancia de agarre y puede transferir hasta 13 puntos de Logos. El alpinista de Nietzsche elige cuándo soltar la carga de su primer arte y qué técnica le conviene repetir. Diógenes puede usar la linterna para despejar una trampa. Maquiavelo puede devolver una proyección. En las escuelas de Kierkegaard, Beauvoir y Žižek se puede elegir una continuación baja. Estas son acciones jugables inspiradas en conceptos o tradiciones.

## Viaje y secretos

El Arcade tiene dos primeras disputas, una confrontación con un rival, una guardia en el umbral y la pelea con El Vacío. Cada ruta tiene textos propios y epílogo. Los intercambios entre los intérpretes de Platón y Aristóteles, Hume y Kant, Marx y Hegel, Nietzsche y Schopenhauer, Sartre y Beauvoir, Heráclito y Parménides y Confucio y Lao-Tsé pertenecen al guion. Ninguna de sus réplicas es una cita histórica.

| Recompensa | Otra forma de acceder además del encuentro de Arcade |
| --- | --- |
| Engels | Tres victorias en Supervivencia |
| Pitágoras | Completar tres retos diferentes |
| Heráclito | Cinco victorias en Supervivencia |
| Parménides | Ronda perfecta contra la CPU |
| Maquiavelo | Completar una copa local |
| El Vacío | Ganar el capítulo final de Arcade |

El jefe pierde integridad al cruzar dos tercios y un tercio de su vida. La arena cambia y aparecen 35 puntos de Logos, 20 cuadros de invulnerabilidad y una pausa de transformación. Estas ventajas se limitan al oponente final de Arcade. La versión elegible usa las reglas ordinarias.

- **Supervivencia** encadena duelos de una ronda. Recupera 18 puntos porcentuales de salud entre victorias, hasta el máximo. El nivel avanza cada cinco victorias.
- **Torneo** admite cuatro u ocho puestos locales y eliminación directa. **Versus local** usa dos esquemas de entrada en el mismo equipo.
- **Práctica** incluye un rival manipulable, historial, cajas, daño, ventaja, grabación de diez segundos y cuatro rutas comprobadas contra el plantel. **Retos filosóficos** plantea una misión por escuela.
- **Filosopedia** abre inicialmente cuatro fichas. Encontrar escuelas y desbloquear secretos amplía el archivo. Hay 25 fichas históricas. El Vacío pertenece a la ficción.
- **1v1 en línea** ofrece invitación privada por enlace o código, latencia, reconexión y revancha acordada. WebRTC permite jugar entre dos navegadores desde Pages. La cola casual y el alojamiento dedicado utilizan WebSocket.

## Dirección visual y sonora

El área visible es de 320 × 180. Un contorno oscuro separa el rostro y el gesto de la profundidad del fondo. Las escuelas se distinguen por anatomía, silueta, ropa, gestos y objetos de oficio. Los tonos de oro marcan recursos disponibles y las señales de ambos lados usan azul y carmín. El escenario neutral une épocas. Las 26 arenas temáticas comparten el alto del suelo, con tres planos, partículas y sucesos ambientales. En las definitivas se modifica la lectura del fondo mientras los contornos del golpe permanecen visibles.

![Secuencias de seis definitivas](docs/images/cinema.png)

La [música](docs/MUSIC.md) convierte el *Dies irae* en un hilo conductor. La llamada del anunciador tiene prioridad frente a la música. Los impactos sincronizan pausa, destello, sonido y desplazamiento. La reducción de destellos, la vibración ajustable y el contraste ofrecen alternativas visuales.

## Criterio de revisión

Las simulaciones buscan bloqueos, emparejamientos extremos y un orden comprensible de las dificultades. Para consolidar Contradicción se debe observar si los participantes identifican los rombos y cambian de decisión. Para valorar el ritmo se debe medir cuánto tardan en entender la guardia, confirmar una cadena y reconocer el inicio de un especial. Los [resultados y límites](QA_REPORT.md) distinguen medición automática de observación humana.
