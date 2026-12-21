# Verificación

## 0.9.1 · Corrección de entrega, controles e invitaciones

La [ejecución 50674693171](https://github.com/BrokenBulb0/Philosofighter/actions/runs/50674693171) de la revisión `9f15b0d` aprobó instalación, Vitest, compilación, las tres presentaciones del juego, TCP y el ensayo de publicación. La línea 28 de `tests/browser.mjs` intentó pasar una variable inexistente al navegador. El error fue `ReferenceError: name is not defined`. El flujo se detuvo antes del despliegue. El recorrido corregido vive en `tests/browser.ts` y comparte el método de espera de pantalla de `tests/screen.ts`. La regresión ejecuta la función de Playwright en otro contexto de JavaScript.

- 138 pruebas en 23 archivos, comprobación de tipos y las tres ediciones ejecutadas en el anfitrión local de Node. Son 198 recursos incrustados en la edición autónoma. El manifiesto contiene 209 entradas, incluido PeerJS 1.5.5, con comprobación de su huella.
- 2.004 combinaciones de geometría sin botones superpuestos ni controles fuera del área útil. Las teclas de combate alcanzan 44 píxeles CSS de lado en las seis dimensiones habituales incluidas en la prueba específica. En pantallas más compactas pueden ser menores. Se revisaron las imágenes de ambas orientaciones y se ejecutaron toques simultáneos, cambios de dirección, cancelación, EX, rotación, pausa y confirmación en el juego compilado.
- La prueba determinista de la conexión directa ejercita invitación, ausencia durante el envío, recuperación de conexión, dos participantes, rechazo de tercero, corrección de predicciones, final de partida, revancha y abandono. Usa canales en memoria. Comprueba la conservación del código y que el secreto del asiento no aparezca en el enlace.
- Los trabajos de [GitHub Actions](https://github.com/BrokenBulb0/Philosofighter/actions/workflows/pages.yml) dan el resultado de navegador de cada revisión. La prueba posterior a la publicación usa dos navegadores Chromium con pantallas de móvil y canales WebRTC, con señalización y hoja de compartir locales de prueba. Quedan por medir el servicio de encuentro externo, el audio y la respuesta táctil entre teléfonos físicos en redes independientes.

## Entorno inicial

macOS Intel, Node 20.19.5. Sin acceso de red desde procesos, bind TCP y socket local denegados con EPERM. El arranque local de Chromium con Playwright falla con SIGTRAP y Firefox termina con código 134. No se infiere de los tests headless de lógica que el juego se haya probado en navegador.

## Fase 1
La batería inicial de Vitest pasó 10 casos, incluidos intercambio simultáneo, apertura y consumo de ventanas, gasto, movimientos direccionales, escalado y copia de estado. Ejecuté cinco escenas de combate en el rasterizador compartido con `node --import tsx scripts/showfight.ts`. Se inspeccionaron sus PNG 3× y una hoja de poses. Ajusté los guantes adelantados, acorté el destello de un golpe fuerte y separé glifos compactos. Repetí los renders, el chequeo de tipos y las diez pruebas. Falta observación con pantalla y mandos físicos.

## Fase 2
Pantallas de título, menú, selección, versus, ajustes, ayuda e inicio de combate revisadas con scripts/preview.ts. Los textos auxiliares se ajustaron tras detectar flechas que parecían cruces y un rótulo de inicio sin contraste. Los 66 archivos de audio pasaron los chequeos de onda de scripts/audio.ts. La voz sintética queda pendiente de evaluación de inteligibilidad. El cliente de navegador se compiló con Vite 7.3.6. El intento de Playwright con Chrome for Testing acabó con SIGABRT. La prueba alternativa tests/packaged.mjs ejecutó el JavaScript de release/PHILOSOFIGHTER.html, leyó recursos incrustados, aplicó teclado y conexión/desconexión de mandos simulados y generó capturas reales del framebuffer. No valida navegador, GPU, dispositivos ni salida de sonido.

## Fase 3
Con los cuatro personajes y los dos lados, 512 duelos al nivel Master mostraron una tasa de victoria de 72,3 % para Marx. Se redujeron alcance y daño de la entrada, se quitó la absorción de esa entrada y se revisaron la presión de Sócrates y el tiempo de recuperación de Platón. Una segunda serie de 768 duelos mostró 59,9 % para Sócrates. Se ajustaron duración y frecuencia del contraataque. En 1.024 duelos posteriores (64 semillas por pareja ordenada) las victorias fueron Sócrates 52,1 %, Platón 43,9 %, Marx 47,3 %, Nietzsche 56,4 %. Un empate, ninguna batalla sin terminar ni valores de estado inválidos. Bots y reglas de esta fase, incluidos espejos. No se extrapolan a humanos.

19 pruebas Vitest correctas. Una aserción temprana de salida del bloqueo se corrigió después de trazar los ticks. La orden entra durante la pausa del impacto en el tick 11 y sale en el 16. Contradiction suma daño al cuarto contraataque acertado, con opción de desactivarlo en simulación. Es experimental hasta pruebas con personas.

Perfil Node 20.19.5 Darwin x64 de 6.000 cuadros con dos bots. Simulación mediana 0,043 ms y p95 0,241 ms. Incluido rasterizado, mediana 2,484 ms y p95 5,532 ms, dos cuadros de más de 16,67 ms. Excluye decodificación, GPU, composición de ventana y audio.

## Fase 4
Se inspeccionaron 27 escenarios, los 26 diseños en escena con variaciones de paleta y las 26 secuencias de definitiva mediante capturas del framebuffer. Corregí una llamada con una paleta redundante, el orden de expulsión de imágenes bajo carga concurrente y la conducta defensiva de los bots. Vitest pasó 23 pruebas. Segunda ejecución de la prueba de HTML empaquetado correcta con 175 recursos.

Pruebas distribuidas por parejas ordenadas al nivel Master, con espejos y sin privilegios del jefe. 2.028 duelos iniciales, 4.056 después de ajustar defensa y opciones de media distancia y 4.732 tras ajustar fintas y proyectiles. En esta última serie, 9 empates, cero tiempos agotados, cero partidas estancadas, máximo de 10 golpes y rango de victorias de 44,5 % a 58,5 %. Las definitivas recibieron después tiempos y recompensas individuales. Se medirán de nuevo para la versión candidata.

## Fase 5
8.112 partidas entre bots Master con las definitivas diferenciadas, 12 semillas por combinación ordenada de escuelas, 8.172.516 cuadros. 18 empates, máximo 11 golpes, cero tiempos agotados o bloqueos. Las primeras soluciones a los desafíos de Aristóteles y Spinoza fallaron. Corregí la distancia con signo y aclaré que el jugador debe soltar la dirección para recibir el golpe con armadura. Verifiqué las 26 soluciones con órdenes normales.

59 pruebas correctas en cinco archivos. La integración de menús fuerza un resultado de ronda para validar las transiciones de Arcade, supervivencia y eliminatorias. La simulación de equilibrio juega por separado hasta el KO. El script mode-check.ts produjo dos mosaicos de 21 pantallas para revisión. Correcciones tras la inspección en el rótulo de El Vacío, número del participante al avanzar una fase y logotipo de menú. Verificación repetida de la edición autónoma con Node.

## Fase 6
66 pruebas correctas. Se validaron reejecución de comandos tardíos, límite de predicción, desacuerdo de estados, dos clientes WebSocket, partida completa, revancha de mutuo acuerdo, cierre de una conexión, reincorporación y caducidad. El banco de pruebas ejecutó la codificación de ws sobre dos flujos dúplex Node, sin abrir puertos. Se revisaron nueve pantallas de la ruta en línea leyendo los PNG reales en scripts/network-check.ts. El intento de tests/network-tcp.ts no pasó de listen en 127.0.0.1, denegado por EPERM. Faltan la verificación con un navegador real desde dos equipos, publicación del servidor y medición sobre Internet. No se ha validado el tiempo de respuesta de una red real.

## Fase 7

Se verificaron 9.438 fotogramas después de agregar las invocaciones, comparando el dibujo original y cada recorte reanclado en el motor. Cero celdas vacías o con dibujo en el borde. Las hojas regulares se reconstruyen en release/sheets. El atlas publicado compacta regiones transparentes y cuadros idénticos. En la medición previa a las invocaciones, el máximo de texturas de entrada pasó de 77.922.304 a 24.616.960 bytes. Mismo mosaico de los 27 escenarios y las definitivas.

El nuevo ejercicio de entrenamiento verifica cuatro rutas sin interrupción en 676 parejas. Se midió la ventaja al volver ambas unidades a un estado libre, corrigiendo un desfase de un cuadro. Se revisaron las páginas de ayuda y controles, la desconexión del primer mando, la liberación escalonada de gatillos y la desactivación de Contradiction. El paquete autónomo recibió entradas de teclado, mando y puntero en el entorno de pruebas de Node. La ruta HTTP acepta peticiones y el cambio de protocolo sobre flujos dúplex. Se probó el retorno del anfitrión a una sala privada tras cambiar de pestaña para compartir el enlace.

13.520 partidas CPU en cinco dificultades. En la muestra Master con 12 semillas por cruce ordenado, 8.112 duelos, 8.172.337 fotogramas, 19 empates, cero tiempos agotados, cero estados inválidos y máximo de 11 golpes. Los resultados van de 43,8 % a 56,4 %. La prueba separada de dificultades enfrenta a cada nivel a Master en ambos lados. Con 624 partidas por nivel, los porcentajes de victoria fueron 19,23 %, 34,46 %, 47,60 %, 70,03 % y 83,49 %. Falta evaluar las decisiones e impresiones de participantes humanos.

## Fase 7 · revisión de diseño, dificultad y sonido de 0.9.0

Las secciones anteriores documentan versiones previas. Esta revisión sustituyó los diseños con protección fantástica por ropa y objetos de oficio. El combate presenta avatares ficticios diferenciados. Las voces sintéticas de las pruebas iniciales se retiraron. La versión candidata usa quince tomas editadas del paquete de VoiceBosch en inglés. [Licencias](LICENSES.md) y [registro de voz](docs/VOICE.json).

### Medios y coherencia

- `npm run assets` volvió a generar el inventario de 208 recursos. El manifiesto resultó idéntico al previo. `npm run test:sheets` cotejó 10.634 posiciones con su representación a partir del atlas. Hubo 9.935 regiones únicas en el recuento por escuela, cero celdas vacías y cero bordes cortados. `scripts/fit.ts` comprobó también los 10.634 dibujos originales. [Informe de hojas](docs/qa/sheet-audit.json).
- Se revisaron capturas de portada, obertura, plantel, dificultad, selección, HUD, visor de técnicas, ajustes, transferencia y secuencias de definitivas. Se corrigió la persistencia de avisos al salir de la transferencia y se separó el texto de la clave del fondo luminoso. [Ejemplos](docs/images/).
- El visor cubre cuatro artes, súper y definitiva por escuela. Los ensayos usan el motor de combate, con carga, barrera, contragolpe, repetición y bifurcaciones. Se comprobó la búsqueda hacia atrás en pausa y la continuidad de los efectos. Las cuatro rutas de combo se ejercitaron en las 676 parejas ordenadas, con 2.704 recorridos.
- Se comprobaron frecuencia de muestreo, canales, cabecera, duración y niveles de los 86 WAV. Los 26 bancos dan 156 señales de técnicas. Se revisaron las tomas del locutor y la mezcla de 13,25 segundos. Las pruebas del mezclador usan una representación de Web Audio. No confirman reproducción en un dispositivo ni ausencia de interrupciones en móvil.

### Equilibrio

Se simularon 16.224 rondas independientes con las reglas normales y 16.747.396 cuadros. Cada dificultad cubre las 676 combinaciones ordenadas, espejos incluidos. Maestro usa doce semillas por pareja. Los otros rangos usan dos. Se registraron 34 empates, cero límites de tiempo, cero combates estancados y cero errores de invariantes de posición, salud, recursos o cadenas. La columna derecha procede de un experimento distinto, con 624 duelos contra Maestro por nivel y alternancia de lado. Los empates no cuentan como victorias.

| Grado | Cruces | Cuadros | Empates | Cadena máx. | Duración media en s | Victoria vs. Maestro |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Novice](docs/qa/balance-0.json) | 1352 | 1796168 | 1 | 10 | 22,142 | 1,44 % |
| [Student](docs/qa/balance-1.json) | 1352 | 1558002 | 2 | 10 | 19,206 | 20,03 % |
| [Scholar](docs/qa/balance-2.json) | 1352 | 1423631 | 3 | 10 | 17,55 | 31,09 % |
| [Master](docs/qa/balance-3.json) | 8112 | 8014168 | 16 | 11 | 16,466 | 48,72 % |
| [Philosopher](docs/qa/balance-4.json) | 1352 | 1292729 | 8 | 12 | 15,936 | 66,99 % |
| [Übermensch](docs/qa/balance-5.json) | 1352 | 1314704 | 1 | 12 | 16,207 | 83,33 % |
| [Abyss](docs/qa/balance-6.json) | 1352 | 1347994 | 3 | 11 | 16,617 | 94,07 % |

En Maestro las tasas de victoria por escuela van del 43,9 % de Foucault y Pitágoras al 56,3 % de Beauvoir. Los extremos varían bastante con la política de IA. Por ejemplo, en Übermensch van del 27,9 % al 72,1 %. Estas cifras indican enfrentamientos que conviene investigar, y no garantizan equilibrio competitivo. Véanse los [resultados por duelo en Maestro](docs/qa/roster-3.csv), los CSV del resto de grados y el [ensayo de las siete dificultades](docs/qa/difficulty.json).

Un tercer experimento compara tres secuencias de entrada fijas en ambos lados, 104 duelos por secuencia y grado, para un total de 2.184 rondas. El jugador inmóvil perdió siempre. Caminar y lanzar un fuerte cada 36 cuadros ganó 89 veces en Iniciado y ninguna en Abismo. Caminar y alternar un medio y un barrido ganó 96 veces en Iniciado, 48 en Estudiante y 26 en Erudito. Los [resultados](docs/qa/onboarding.json) evalúan aperturas ante patrones sencillos. Hace falta observar el aprendizaje de personas.

### Perfil del motor

En macOS Intel y Node 20.19.5, `npm run profile` ejecutó 480 cuadros por cada una de las 27 arenas, con dos bots, cámara, cambio de paletas, cuadros de depuración y una definitiva al inicio de cada muestra. Una traza de CPU identificó copia de píxeles y oscurecimiento como principales costes. Se indexaron tramos opacos, se redujo la creación de arreglos y se reutilizaron tablas de mezcla. Se compararon las [621 firmas de imagen](docs/qa/render-sha256.txt) antes y después. Todas coincidieron. Los nuevos tests comparan también recortes a izquierda y derecha, transparencias 127 y 128 y el redondeo de color.

| Simulación y dibujo | Mediana | p95 | p99 | Máximo | Más de 16,67 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Antes](docs/qa/profile-before.json) | 3,658 ms | 8,112 ms | 11,839 ms | 181,931 ms | 41 / 12.960 |
| [Después](docs/qa/profile.json) | 1,375 ms | 4,722 ms | 7,076 ms | 64,090 ms | 7 / 12.960 |

La medición posterior obtuvo 0,033 ms de mediana en simulación y dos bots, máximo de 28.545.024 bytes de texturas fuente contabilizadas y una mediana de 40,387 ms en carga de arena en Node. El tiempo de carga se mide aparte. No se incluyeron navegador, transferencia a GPU, salida de audio, tráfico de red ni espera de vsync. Queda pendiente confirmar la cadencia sostenida de 60 FPS, consumo completo de memoria y latencia del mando.

## Fase 8 · candidato de entrega

- `npm run verify` aprobó tipos, 129 pruebas de Vitest en 21 archivos, compilación con Vite, ejecución de los paquetes y pruebas de publicación. Se usaron macOS Intel, Node 20.19.5 y la caché de npm.
- El recorrido de `tests/packaged.mjs` ejecuta el JavaScript compilado. Simula eventos del anfitrión, la API de audio y el reloj. Decodifica PNG reales y lee WAV reales. Recorre portada, obertura, dificultad, selección, visor, duelo, daño, pausa, reconexión de mando simulado, tacto, Academia y transferencia de progreso. Las siete capturas de cada una de las tres distribuciones coinciden. Se comprobaron 198 archivos públicos bajo la subruta `/Philosofighter/`. La variante de subida web conserva 197 recursos multimedia en 98 archivos.
- El importador PF1 superó pruebas de campos máximos, errores de un carácter, entradas demasiado largas, publicación en portapapeles simulado, cancelación, conservación de controles, fusión idempotente, denegación de almacenamiento y recarga. Dentro de los tres paquetes, una partida que había completado la primera lección incorporó una segunda sin perder la anterior.
- La prueba de Git local ejercita reemplazo, conservación del padre, rechazo de un cambio concurrente, repetición idempotente, detección de cambios en archivos y exclusión de secretos del entorno. Un ensayo adicional replicó el árbol del proyecto en un repositorio temporal con historial, clonó el resultado e instaló con `npm ci` sin conexión. La edición autónoma y el índice web coincidieron byte por byte con el origen.
- Se probaron también escenarios de sesión vencida, DNS inaccesible, cuenta distinta, selección y restauración de cuenta y denegación del permiso para publicar un flujo. Se usaron respuestas controladas de autenticación y un repositorio local que rechaza temporalmente un envío. El segundo intento conservó el mismo identificador de commit.
- El verificador de Pages distingue un sitio correcto de una revisión vieja, una respuesta 404, una respuesta HTML donde debería cargar el script y un WAV alterado. Usa respuestas locales controladas en esta prueba.

### Bloqueos concretos

Se comprobó el protocolo WebSocket con flujos dúplex, el cambio de protocolo HTTP, comandos tardíos, predicción limitada, restauración, caducidad y revancha. Los intentos más recientes de `npm run test:network` y `npm run e2e:network` terminaron al abrir `127.0.0.1` con `listen EPERM`. Chromium de escritorio terminó con SIGABRT y su ejecutable headless con SIGTRAP. Firefox tampoco arrancó. No hay validación de Playwright completada en este entorno, capturas de un navegador ni partida a través de Internet.

El repositorio público consultado declaraba `main` y Pages inactivo. La configuración de GitHub CLI contiene `BrokenBulb0`. La red del entorno no resolvió `github.com` y `gh api user` no alcanzó `api.github.com`. La revisión automática impidió salir del entorno aislado para consultar repositorios con `gh repo list`, ejecutar Firefox y probar `git push --dry-run`. El conector de GitHub figuraba sin instalar en esta sesión. Las pruebas de publicación locales no implican una edición pública ni acreditan el estado de otras cuentas. La verificación real se realizará con [el flujo de entrega](docs/DEPLOYMENT.md).
