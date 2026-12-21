# PHILOSOFIGHTER

**Ideas are weapons.** Torneo de lucha 2D para navegador en castellano e inglés. En el Ágora, el método socrático puede parar un puñetazo y una sombra de la caverna te puede ganar la espalda.

![Eclipse sobre el Ágora. Pantalla de inicio de PHILOSOFIGHTER](docs/images/title.png)

[Jugar en GitHub Pages](https://brokenbulb0.github.io/Philosofighter/) · [Estado de publicación](https://github.com/BrokenBulb0/Philosofighter/actions/workflows/pages.yml)

## Desde el celular

El mando aparece automáticamente. En horizontal, desliza el pulgar izquierdo sobre la cruceta y usa el derecho para atacar. En vertical, los controles quedan debajo. **ART** elige la técnica según la dirección. **EX** intenta potenciarla con 25 de Logos. **II** abre el menú.

![Combate en horizontal con cruceta, guardia y seis golpes normales](docs/images/touch.png)

Para desafiar a otra persona, abre **1v1 en línea → Invitar a un amigo**. Elige tu escuela, espera a que aparezca el código y toca **Compartir** o **Copiar enlace**. Mantén la partida abierta. Tu rival abre el enlace, elige **Aceptar 1v1** y selecciona su escuela. Si no hay enlace, puede emplear **Ingresar código**. [Detalles, privacidad y límites de conexión](docs/CONTROLS.md#partidas-en-red).

## Primera partida

En la edición descargable, abre **`release/PHILOSOFIGHTER.html`** directamente. Es un archivo autónomo. Los recursos están integrados. En un clon del proyecto, sigue la sección de compilación.

1. Pulsa **M** en el título para escuchar la obertura de *Dies irae*, o **Intro** para entrar al menú. El navegador puede exigir un toque o una tecla para iniciar el sonido.
2. Elige **Duelo rápido**, selecciona **Iniciado** para aprender o **Erudito** para empezar con la dificultad predeterminada. Elige tu escuela, tu rival y el escenario.
3. Avanza con **D**, retrocede con **A**, salta con **W** y agáchate con **S**. Enlaza **J → K → L** a corta distancia. Prueba **H** con distintas direcciones. Bloquea con **F**. **Esc** abre la pausa.
4. En selección, pulsa **F2** y después **C** para ver cómo se ejecuta un ataque. En una pantalla táctil, toca la técnica. Usa la **Academia** para practicar y **Filosopedia** para leer los textos y referencias.

[Todos los controles](docs/CONTROLS.md) · [Partitura y voces](docs/MUSIC.md) · [Cómo publicar en GitHub Pages](docs/DEPLOYMENT.md)

![Duelo en Sils Maria](docs/images/battle.png)

## En esta edición

- 20 escuelas iniciales, cinco guardianes y El Vacío. Cada escuela ofrece cuatro artes, un súper, una definitiva y una pasiva. Los retratos históricos son estáticos. Los combatientes son representaciones ficticias originales, con vestuario propio.
- 27 arenas, cuatro paletas por combatiente, 16 lecciones, 26 retos, demostraciones interactivas, práctica con grabación, cuatro rutas de combo y siete dificultades.
- Arcade de cinco capítulos, supervivencia, versus local, torneos de cuatro u ocho, duelo rápido, 25 entradas históricas y un servidor de partidas por WebSocket. Los duelos privados también funcionan por WebRTC. El emparejamiento casual utiliza el servidor Node.
- Música de ocho bits, siete pistas, 156 señales de técnicas, 38 efectos y ambientes, 15 intervenciones en inglés de [VoiceBosch / SoundBiter](https://freesound.org/people/SoundBiterSFX/sounds/730453/) editadas para el juego bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El idioma de los textos se ajusta por separado.
- Teclado, mandos de mapeo estándar, controles multitáctiles, contraste, reducción de destellos y ajustes de pantalla. Cada origen del navegador guarda su propio progreso. En **Opciones → Transferir progreso** puedes llevar tus logros del archivo local a la página web mediante una clave.

![Selección de escuelas](docs/images/select-es.png)

## Compilar

Requiere Node 20.19 o posterior compatible con Vite. La integración continua usa Node 22. El código, los recursos gráficos y el audio del juego están incluidos.

```sh
npm ci
npm run dev
```

Abre `http://127.0.0.1:5173/`. Para generar la entrega y ejecutar la batería sin navegador, usa `npm run verify`. Para jugar con el servidor, ejecuta `npm run build` y después `npm run serve`. Abre `http://127.0.0.1:8787/` en dos perfiles del mismo ordenador. Para otra máquina consulta las opciones de red en [despliegue](docs/DEPLOYMENT.md).

| Salida de `npm run build` | Uso |
| --- | --- |
| `dist/` | Sitio estático para GitHub Pages. Rutas relativas, carga bajo demanda. |
| `release/PHILOSOFIGHTER.html` | Edición autónoma con las imágenes y los sonidos integrados. |
| `release/github-pages/` | Alternativa plana para subir los archivos desde el navegador. |
| `build/server/index.js` | Servidor de salas, combates y contenido estático. Necesita `ws` y `dist/`. |

En el Mac del propietario, **Comprobar GitHub.command** consulta solo la identidad y el acceso al repositorio. **Publicar en GitHub.command** utiliza la sesión de GitHub CLI del Mac y, si hace falta, pide iniciar sesión en el navegador. La guía de [despliegue](docs/DEPLOYMENT.md) detalla cómo se conserva el historial.

La dirección de proyecto de GitHub Pages es `https://brokenbulb0.github.io/Philosofighter/`. Verifica la entrega en [Actions](https://github.com/BrokenBulb0/Philosofighter/actions) y [Pages](https://github.com/BrokenBulb0/Philosofighter/settings/pages). La existencia del repositorio por sí sola no confirma una publicación.

## Desarrollo y pruebas

| Comando | Resultado |
| --- | --- |
| `npm run verify` | Tipos, Vitest, compilación, ejecución de tres distribuciones con el anfitrión de Node y simulación local de publicación. |
| `npm run assets` | Reconstruye retratos derivados, atlas, escenarios, audio, fichas y manifiesto. Conserva las tomas de voz editadas. |
| `npm run test:sheets` | Compara cada recorte del atlas con su dibujo de origen. |
| `npm run screens:mobile` | Genera los controles en ocho tamaños y las invitaciones en ambos idiomas. |
| `npm run screens` | Dibuja escenas reproducibles en `artifacts/`. |
| `npm run balance -- 12 3` | Simula todos los cruces ordenados en Maestro con 12 semillas por pareja. |
| `npm run difficulty` y `npm run onboarding` | Compara niveles con un rival común y con secuencias sencillas de entrada. |
| `npm run profile` | Mide el motor y el dibujo en CPU. |
| `npm run preview:audio` | Mezcla una muestra del anunciador, la música y los impactos. |

Para las pruebas de navegador y TCP, en un equipo que permita abrir puertos locales, ejecuta estos comandos tras compilar.

```sh
node node_modules/playwright-core/cli.js install chromium
npm run e2e
npm run test:network
npm run e2e:network
npm run e2e:mobile
```

## Para continuar el proyecto

[Estado](PROJECT_STATE.md) · [Diseño](GAME_DESIGN.md) · [Arquitectura](ARCHITECTURE.md) · [Pruebas y límites](QA_REPORT.md) · [Pendientes](ROADMAP.md) · [Cambios](CHANGELOG.md) · [Licencias](LICENSES.md)

[Plantel](docs/ROSTER.json) · [Datos de combate](docs/FRAME_DATA.csv) · [Arenas](docs/STAGES.json) · [Fuentes históricas](docs/SOURCES.md) · [Inventario de recursos](ASSET_MANIFEST.json) · [Arte de origen](art/PROMPTS.md)
