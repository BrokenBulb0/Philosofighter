# Arquitectura técnica

## Separación y elección del motor

El cliente se construye con TypeScript y Vite. Un motor específico del proyecto gestiona reglas, avance de cuadros, colisiones y dibujo. El mismo módulo `src/core` corre en el cliente, el servidor, las pruebas de Node y el visor de movimientos. Compartir el estado en estos cuatro lugares permite reproducir un intercambio sin canvas, reloj de navegador ni una dependencia de físicas externa. El servidor HTTP y WebSocket usa Node y `ws`. No se importa Phaser en el cliente.

| Directorio | Responsabilidad |
| --- | --- |
| `src/core` | Entrada cuantizada, movimiento, colisiones, recursos, fases, IA y copias del estado. |
| `src/content` | Escuelas, repertorio, tácticas, pasivas descritas, escenarios, práctica, lecciones, desafíos, archivo y guion bilingüe. |
| `src/art` | Atlas, primitivas de píxel, planos, combatientes, partículas, tipografía, HUD y presentación gráfica. |
| `src/audio` | Partitura, osciladores, bancos de efectos, cortes de voz y mezclador Web Audio. |
| `src/ui` | Máquina de pantallas, progresión, dispositivos, perfiles, tutoriales, demostraciones, accesibilidad y vida de la sesión. |
| `src/net` y `server` | Protocolo, predicción, confirmaciones, salas, servidor HTTP y WebSocket. |
| `src/assets` y `public` | Coordenadas, tintes y cargador, PNG, metadatos completos y WAV. |
| `scripts` y `tests` | Fabricación de recursos, análisis de partidas, verificación de distribuciones, pruebas de integración y publicaciones. |

## Simulación y entrada

**Contrato.** `match(config)` construye ambos lados de un `Game`. `step(g, one, two)` modifica ese estado y devuelve los eventos de un cuadro. Cada jugador envía una máscara de 19 botones. Los códigos físicos y el estado de las ventanas quedan fuera de la simulación. El escenario mide 384 unidades gráficas de ancho, la imagen cubre 320 y la cámara horizontal puede recorrer los 64 píxeles sobrantes. La planta de los pies está en y = 151. Las posiciones y velocidades usan 16 subunidades por píxel. El eje de altura de la simulación crece hacia arriba.

`src/main.ts` acumula tiempo de `requestAnimationFrame` en pasos de 1/60 s y limita el salto local a 100 ms por presentación. Cada paso lee la entrada. `frame` cuenta envíos y pausas de impacto. `tick` avanza durante la acción física. Las introducciones y los resultados de ronda se resuelven por separado. Si la pestaña pierde el foco, se limpian pulsaciones, se suspende el audio y se pausa el duelo local. La conexión utiliza sus propias señales de ausencia y regreso.

1. `buttons.ts` recibe direcciones y flancos. `control.ts` conserva un historial direccional relativo al lado y una orden pendiente de siete cuadros. Los botones rápidos y los cuartos de círculo producen los mismos identificadores. En parada de impacto se recoge la orden antes de detener la física.
2. La prioridad, el tipo de ataque, el contacto, la recuperación y la reserva deciden si la orden puede ejecutarse. La unidad avanza por su estado. Los movimientos se componen a partir de `moves.ts`, `technique.ts`, `content/arsenal.ts` y `content/supers.ts`.
3. `resolve.ts` separa cuerpos, actualiza proyectiles y evalúa contactos de ambos bandos antes de aplicar resultados. Distingue agarre, escape, guardia, defensa perfecta, réplica, absorción e impacto. `passives.ts` consume hechos observables del duelo. El desenlace se calcula una vez aplicados los impactos.
4. Sonido, partículas y cámara consumen eventos. La presentación puede reconstruirse sin introducir entradas en un duelo activo. El visor `ui/study.ts` reproduce una simulación independiente. La reproducción cuadro a cuadro reconstruye la trayectoria de efectos al buscar un instante anterior.

En [FRAME_DATA.csv](docs/FRAME_DATA.csv), `startup` es el número de cuadros de preparación, `first_active_tick` usa numeración desde uno y `active_per_hit` mide la ventana de cada impacto. Para una técnica cuerpo a cuerpo, la duración base es preparación + actividad + (impactos − 1) × período + recuperación. La ventaja indicada para el primer cuadro activo del último impacto es aturdimiento − actividad − recuperación. Un contacto tardío altera la ventaja. El recorrido de un proyectil, un derribo o una finta requieren comprobar el desenlace en juego. Las celdas vacías corresponden a magnitudes que no aplican.

## Dibujo y recursos

Cada cuadro es una superficie de 320 × 180 con RGBA de ocho bits por componente y enteros de 32 bits en plataformas little endian. WebGL actualiza una textura con filtrado vecino más próximo. El sombreador permite líneas de barrido y esquinas CRT. El modo Canvas 2D copia al búfer de imagen y admite los mismos ajustes generales. Las opciones de navegador `?canvas=2d` y `?qa` fuerzan la ruta alternativa y exponen datos de diagnóstico respectivamente. La capa HTML gestiona el lienzo, botones, carga y región accesible. La simulación mueve las figuras.

- `scripts/figures.ts`, `choreo.ts`, `gestures.ts`, `costumes.ts` y `wardrobe/` describen anatomía, postura, secuencias de articulaciones, ropa, cabello y objetos. `src/art/atlas.ts` ordena 63 clips de distintas duraciones. El lienzo de autor mide 128 × 104, con ancla a (60, 92). Hay 16 celdas por fila. `npm run sprites` exporta las 26 hojas a `release/sheets/` y los atlas compactos a `public/art/spirits/`.
- Cada atlas suprime transparencia periférica y comparte regiones idénticas. `atlas.json` contiene la información legible. `src/assets/regions.json` contiene una cadena Base64 por escuela. Cada región usa ocho bytes, dos enteros de 16 bits little endian para x e y, dos bytes sin signo para dimensiones y dos con signo para el ancla. `dyes.json` define los intercambios de color.
- `Bank` limita las decodificaciones simultáneas a cuatro, conserva cuatro atlas de combatiente y tres arenas además de las imágenes de interfaz. El remapeo de color conserva hasta 160 regiones. `planes.ts` indexa secuencias de píxeles opacos en un WeakMap vinculado a la textura de cada capa inmutable. `pixels.ts` reutiliza tablas por canal para las veladuras.
- `scripts/stages.ts` genera tres planos de 384 × 180 por arena. `src/art/arena.ts` aplica desplazamientos, clima y elementos animados. La escena de combate y las ilustraciones especiales leen el estado. Su reloj visual nunca cambia los puntos de vida.
- `npm run assets` parte de los originales estáticos y los cortes licenciados ya incluidos. `npm run export` genera [el manifiesto](ASSET_MANIFEST.json), plantel, arenas, créditos de voz y fotogramas. `npm run test:sheets` compara todos los dibujos reanclados. `node --import tsx scripts/render-signatures.ts revision` escribe las firmas RGBA para cotejarlas con [la referencia](docs/qa/render-sha256.txt).

## Audio

Los siete temas y sonidos de síntesis se calculan fuera de la partida. El mezclador prepara el tema principal, solicita el resto de los archivos bajo demanda y conserva promesas de decodificación. El toque o pulsación inicial habilita el contexto de audio. Tres buses ajustables se mezclan con una atenuación breve de la música durante la locución. Las llamadas de red proceden de cuadros confirmados. [MUSIC.md](docs/MUSIC.md) describe la reducción, la procedencia de los clips y cómo regenerar el audio.

## IA y progresión

`Bot.read` recibe una vista reducida del rival con posición, acción, repetición, amenaza visible y tiempo estimado restante. Una cola la retrasa en función de `core/difficulty.ts`. Las decisiones de cancelación pueden usar la confirmación del propio impacto. La semilla del bot permite comparar ambos lados de los mismos cruces. El bot produce exactamente las máscaras que consume el juego local.

`ui/game.ts` transita entre pantallas de `ui/model.ts`. `agora.v1` almacena opciones y progreso con validación y migración de los cinco niveles antiguos a siete. `agora.relay` contiene únicamente la dirección de servidor seleccionada. `ui/password.ts` codifica los campos de progreso en una clave PF1 con 125 bits de logros, dos contadores y tres caracteres para detectar errores de escritura. La combinación requiere confirmación, une listas y lecciones y usa máximos para victorias y racha. Los ajustes, el escenario preferido, los mandos, la dirección de servidor y las sesiones de sala permanecen en cada dispositivo. El progreso es local y editable. No sirve para autorizar premios competitivos.

## Partidas en red

El protocolo `agora-4` usa `/arena`. El servidor asigna sala y asiento, recoge selecciones, espera que ambos tengan recursos y resuelve cuadros consecutivos con entradas de los dos jugadores. En los clientes, `Timeline` mantiene un estado confirmado y otro visible. Supone la última orden del rival durante un máximo de diez cuadros. Al equivocarse reconstruye desde el estado confirmado y reejecuta las órdenes pendientes. En el límite conserva pulsaciones breves hasta poder avanzar.

Cada 120 cuadros y al terminar se envía una suma de estado. Una discrepancia obliga a resincronizar. La sala suspende el avance en ausencia de un participante y admite 30 segundos para volver. Los códigos de invitación tienen seis caracteres. El fragmento del enlace deja fuera el secreto de reconexión. Las revanchas exigen el voto de ambos participantes. La cola casual no crea bots. El proceso conserva las salas en memoria. Un reinicio pierde la sesión. [Despliegue](docs/DEPLOYMENT.md) detalla servicio, puertos y orígenes.

## Ampliaciones

Para crear otra escuela conserva los identificadores publicados. Registra estadísticas y textos en `roster.ts`, define artes y efectos con las primitivas existentes, decide los disparadores de la pasiva y completa súper, definitiva, consejos, secuencias y prueba. Añade traje, dibujo, movimiento, timbres, arena, retrato fijo, biografía, rival y ruta. Revisa la grilla, las reglas con identificadores especiales, la validación de red y los límites de guardado. El formato PF1 describe este plantel y exige migración si se amplía. Ejecuta fabricación, auditoría de poses, comparaciones visuales y ensayos por parejas antes de publicar.

Para una edición de escritorio, empaqueta `dist/` en una vista web local de origen estable o usa la edición autónoma. El runtime del juego no requiere APIs de Node. No se han generado instaladores nativos firmados.

## Móvil y conexión directa de la versión 0.9.1

`src/ui/touch-layout.ts` calcula, dentro del área segura, los rectángulos para el lienzo de combate, las acciones y la navegación. El mismo mapa sirve para el arte de píxeles de `src/art/touch.ts` y los botones con etiquetas accesibles. `TouchDeck` guarda cada identificador de puntero por separado, transmite incluso una pulsación menor que un tick, y limpia contactos al cambiar de tamaño o de pantalla. La imagen del mando se actualiza al pulsar, soltar o cambiar de umbral de Logos.

`src/net/relay.ts` es común al servidor y al anfitrión de un duelo directo. `DirectSocket` adapta un canal de datos WebRTC fiable al contrato de `Link`. El anfitrión procesa los mismos mensajes que el servidor dedicado, restringidos a una sala. El invitado puede recuperar su asiento con un secreto en memoria. La latencia del anfitrión mide la ida y vuelta al otro navegador. El combate y sus predicciones no consumen eventos del servidor de señalización.

`src/ui/invite.ts` construye enlaces con fragmento, descarta parámetros de depuración y excluye el secreto de reconexión. El receptor ve el destino antes de aceptar. `src/net/peerjs.ts` carga la biblioteca local al solicitar un duelo. Para partidas privadas depende del servidor público de señalización y de STUN. La autoridad en el navegador anfitrión es apropiada para jugar entre amigos. Una partida competitiva debe usar el servicio de confianza.
