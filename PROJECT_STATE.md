# PHILOSOFIGHTER · Estado de relevo

**20 de diciembre de 2026 · 0.9.1.** El propietario autorizó la sustitución de [BrokenBulb0/Philosofighter](https://github.com/BrokenBulb0/Philosofighter). Se envió `9f15b0d` a `main` con `0ba6550` como padre. La [primera ejecución](https://github.com/BrokenBulb0/Philosofighter/actions/runs/50674693171) pasó la prueba TCP y falló en Playwright por una referencia a `name` en el entorno de Node. Se corrigió la espera de pantalla y se trasladó el recorrido a TypeScript. La [ejecución más reciente](https://github.com/BrokenBulb0/Philosofighter/actions/workflows/pages.yml) y [la revisión servida](https://brokenbulb0.github.io/Philosofighter/release.json) determinan qué versión está pública.

La actualización incorpora un mando táctil con cruceta, rotación, EX directo y disposición para ambas orientaciones. Los duelos privados se pueden compartir y aceptar desde Pages mediante WebRTC. Para emparejamiento casual y como alternativa a redes restrictivas se conserva el servidor Node. Véanse [controles](docs/CONTROLS.md) y [arquitectura](ARCHITECTURE.md).

## Cómo reanudar

1. Lee [README](README.md), [pruebas](QA_REPORT.md) y [despliegue](docs/DEPLOYMENT.md). Para una partida inmediata, abre `release/PHILOSOFIGHTER.html` en la entrega local. Para compilar desde un clon, usa `npm ci` y `npm run verify`.
2. El publicador de macOS necesita Git, GitHub CLI, Node y conexión. **Comprobar GitHub.command** hace una comprobación de lectura de la sesión de GitHub del equipo. **Publicar en GitHub.command** ejecuta la entrega completa, con control de destino, asistencia de autenticación y manifiesto. Tras verificar la revisión pública, registra la dirección en `release/PUBLICACION.txt`. `npm run preflight:github` prepara un envío en seco.
3. En la sesión original hay restricciones de red, escucha TCP, navegador y escritura de metadatos Git en la carpeta principal. La Terminal del propietario confirmó la cuenta BrokenBulb0, la rama y el permiso de escritura. La conexión de ChatGPT y el inicio de sesión de GitHub CLI son independientes. No hay evidencia de una asociación con otra cuenta de OpenAI. No pedir credenciales por chat.
4. Para continuar el historial de desarrollo desde la distribución utiliza `git clone release/Philosofighter.bundle trabajo` desde la raíz de la entrega. El historial de desarrollo se preparó en un directorio Git externo. Es distinto del historial del repositorio antiguo. Para actualizar el repositorio autorizado, el publicador usa el historial remoto existente como base.
5. Los ZIP de entrega se generan localmente. Los recursos listos para jugar sí están versionados. `npm run assets` reconstruye las hojas de autor y los atlas a partir del contenido entregado. Después de un cambio de código o arte, actualiza `RELEASE_FILES.json` con `npm run files` desde un clon con los cambios de publicación ya en el índice.
6. En un anfitrión con navegador y red ejecuta las pruebas TCP y Playwright. El flujo de GitHub las requiere antes de publicar y ejecuta otro recorrido en la URL real tras el despliegue. Conserva evidencia de la ejecución y la revisión publicada antes de marcar esta fase como finalizada.

## Alcance verificado en local

El juego ya incluye 26 escuelas, 27 arenas, 63 secuencias por intérprete, cuatro artes, súper, definitiva, pasivas, siete dificultades, nueve modos de juego y archivo documental. Los pensadores se muestran en retratos fijos. Las figuras que combaten son intérpretes ficticios de las doctrinas. La obertura sintetiza Mozart y la locución usa 15 tomas humanas en inglés de VoiceBosch. El progreso PF1 permite pasar logros del archivo local al sitio.

La batería automática local cubre lógica, datos, imágenes, montaje de audio, entradas, progresión y protocolo de red. Los informes se conservan en [docs/qa](docs/qa/). No hay pruebas humanas, validación completa en navegador, cobertura de mandos físicos ni mediciones de red pública. Los siguientes pasos con criterio de aceptación están en [ROADMAP.md](ROADMAP.md).

## Fuentes de verdad

- El diseño se recoge en [GAME_DESIGN.md](GAME_DESIGN.md) y las dependencias en [ARCHITECTURE.md](ARCHITECTURE.md).
- El código que decide el combate está en `src/core`. Los datos originales se editan en `src/content`. Los JSON del directorio `docs` y [FRAME_DATA.csv](docs/FRAME_DATA.csv) son exportaciones.
- Las fuentes de gráficos y audio están en [ASSET_MANIFEST.json](ASSET_MANIFEST.json). Conserva [las licencias](LICENSES.md), [los créditos de voz](docs/VOICE.json), los archivos de voz editados y [los originales gráficos](art/original/).
- `server/index.ts` abre el proceso HTTP y WebSocket. GitHub Pages aloja el cliente estático. `VITE_ARENA_URL` queda vacío hasta disponer de un servidor WSS. Los modos locales son independientes.
