# Publicación de PHILOSOFIGHTER

## GitHub Pages con un clic en macOS

El destino autorizado es [BrokenBulb0/Philosofighter](https://github.com/BrokenBulb0/Philosofighter). El formato de la URL de proyecto de [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) da `https://brokenbulb0.github.io/Philosofighter/` sin dominio personalizado. La URL válida de una entrega es la que devuelve Pages después de verificarla.

Si necesitas distinguir cuentas, **Comprobar GitHub.command** muestra el usuario configurado localmente e intenta confirmar con GitHub la identidad, el destino y el acceso de escritura. Solo realiza consultas de lectura. La sesión de GitHub CLI es independiente de la conexión de [GitHub en ChatGPT](https://help.openai.com/es-es/articles/11145903-connecting-github-to-chatgpt). Puedes iniciar la publicación directamente.

En la carpeta completa del código abre **Publicar en GitHub.command**. Es un script de texto ejecutable. Usa la sesión de GitHub CLI del Mac y necesita acceso a `github.com` y `api.github.com`, Git, Node 20.19 o posterior y `gh`. No requiere instalar los paquetes del juego. El script sustituye los archivos de la rama predeterminada en un commit nuevo y conserva el historial. También contiene la configuración para publicar las futuras actualizaciones de esa rama.

Al abrir **Publicar en GitHub.command** en una terminal interactiva, el asistente comprueba la cuenta con GitHub. Si hay otra cuenta activa, intenta seleccionar la sesión guardada de BrokenBulb0 y al terminar restaura la anterior. Si falta una sesión válida, inicia el [acceso web de GitHub CLI](https://cli.github.com/manual/gh_auth_login). Si GitHub rechaza el fichero de Actions específicamente por el alcance de la credencial, permite revisar la [solicitud de autorización](https://cli.github.com/manual/gh_auth_refresh) y reintenta el mismo commit una vez. Si la rama cambió, se detiene. No pide que pegues contraseñas en el juego. Una caída de red o una credencial impuesta por el entorno no inicia el cambio automático de sesión.

Tras verificar la entrega, el asistente del Mac abre la dirección confirmada en el navegador y guarda la URL y el commit en `release/PUBLICACION.txt`. No se crea un justificante de publicación cuando falla la comprobación. La consulta preliminar es independiente de la publicación.

Si prefieres Terminal, entra en la raíz del código y ejecuta `npm run publish:github` con una sesión ya iniciada. Para el modo asistido usa `node scripts/publish.mjs --interactive` desde tu terminal. Desde otra plataforma también puedes usar `node scripts/publish.mjs`. Para comprobar el destino sin modificarlo, usa `npm run preflight:github`.

El publicador sigue esta secuencia.

1. Comprueba las sumas de `RELEASE_FILES.json`. Rechaza rutas ajenas a la entrega y archivos modificados o ausentes. Excluye las credenciales, los archivos de configuración privados, las dependencias locales, los informes temporales y las copias de distribución.
2. Confirma que la identidad activa es `BrokenBulb0` y que el repositorio público correcto permite escritura. Clona la rama en una carpeta temporal, construye el nuevo árbol sobre el último commit y ensaya el envío.
3. Configura [Pages en modalidad de workflow](https://docs.github.com/en/rest/pages/pages) y envía el commit sin forzar la rama. Si llega otro commit, Git puede rechazar el envío. Revisa el cambio antes de repetir. La configuración de Pages puede haberse aplicado aunque el envío falle.
4. Contrasta la referencia remota y busca la ejecución de `pages.yml` que coincide con esa revisión. Si ya se publicó ese árbol, solicita una ejecución manual nueva de Actions. Muestra el enlace y espera el resultado.
5. Comprueba sobre HTTPS que `release.json` indica el commit enviado, que el HTML enlaza el JavaScript del juego y que coinciden las sumas de un atlas, los retratos, la obertura y la voz de inicio. Imprime la dirección verificada.

La lista de archivos detecta cambios accidentales. Conserva la entrega recibida de una fuente de confianza. Para preparar intencionalmente otra entrega, ejecuta `npm run verify`, añade los archivos destinados a publicación al índice de Git, revisa `git diff --cached --stat` y usa `npm run files` antes de registrar también `RELEASE_FILES.json`. Para el desarrollo normal en GitHub basta enviar el commit a la rama predeterminada. Actions recompila directamente el código.

### Si el publicador se detiene

| Mensaje | Acción |
| --- | --- |
| No se puede resolver github.com o conectar con api.github.com | Comprueba que el equipo y el entorno desde el que se ejecuta tienen salida de red. Una sesión local de CLI puede seguir mostrando el usuario aunque no pueda consultar GitHub. |
| No hay sesión válida | Usa `gh auth login --hostname github.com --web --git-protocol https --scopes workflow` en tu equipo. Elige BrokenBulb0. No guardes tokens en el código. |
| Otra cuenta activa | Usa `gh auth switch --hostname github.com --user BrokenBulb0` si ya tienes esa cuenta configurada. |
| GitHub rechaza editar flujos de trabajo por falta de alcance | Para una sesión OAuth de CLI, revisa y concede el alcance con `gh auth refresh -h github.com -s workflow`. |
| Pages o Actions restringidos | Revisa [Pages](https://github.com/BrokenBulb0/Philosofighter/settings/pages), [permisos de Actions](https://github.com/BrokenBulb0/Philosofighter/settings/actions) y protecciones de la rama con el propietario. |
| El commit llegó pero el flujo falló | Consulta [Actions](https://github.com/BrokenBulb0/Philosofighter/actions/workflows/pages.yml). El paso que falla identifica si falta probar, compilar, desplegar o verificar. Es posible que la URL todavía sirva una versión anterior. |

## Alternativa desde el navegador

Para publicar únicamente el juego web, sin Terminal, usa los archivos de **`release/github-pages/`** o descomprime **`Philosofighter-GitHub-Pages.zip`**. Este camino sirve los archivos de la rama directamente y conserva los demás archivos anteriores del repositorio. El publicador de arriba realiza el reemplazo completo solicitado e incluye el código.

1. Abre [Subir archivos a main](https://github.com/BrokenBulb0/Philosofighter/upload/main) con tu cuenta. En el ordenador, entra en la carpeta descomprimida, selecciona **los 98 archivos** y arrástralos juntos. `index.html` debe estar en la raíz junto a los ficheros `pf-…`. Evita subir el ZIP o anidar la carpeta.
2. Registra los cambios en `main`. Si la rama está protegida, completa la revisión que pida el repositorio.
3. En [Settings → Pages](https://github.com/BrokenBulb0/Philosofighter/settings/pages), elige **Deploy from a branch**, **main**, **/(root)** y **Save**. Si eliges después el publicador completo, restaurará el origen GitHub Actions.
4. Espera a que Pages indique que terminó. Abre **Visit site**, recarga y comprueba **M** en el título, la selección de escuela y el primer intercambio del duelo. Un 404 al visitar una URL prevista no confirma una entrega.

Esta carpeta usa 98 de los [100 archivos por subida web](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository). El archivo mayor ocupa menos de 4 MiB. El juego carga las pistas y las hojas desde rutas relativas. El [procedimiento oficial de publicación desde una rama](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) es independiente de la distribución por Actions.

## Qué ejecuta Actions

[pages.yml](../.github/workflows/pages.yml) instala las dependencias bloqueadas, hace las pruebas de Vitest, compila, ejecuta las tres presentaciones del juego, ensaya la publicación en Git local y prueba TCP y Chromium. El uso de [un flujo personalizado de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) permite publicar solamente `dist/` al aprobar la rama predeterminada. Las peticiones de cambio ejecutan las comprobaciones. El trabajo de despliegue tiene permisos para Pages y para obtener la identidad temporal del despliegue. Un trabajo posterior abre la dirección pública en Chromium, escucha el inicio de la obertura según el reloj de Web Audio, recorre el visor, inicia un duelo, comprueba que haya daño y verifica la pausa.

Si la verificación posterior falla, abre la consola de Actions y comprueba el último SHA, la ruta respetando mayúsculas y el tipo MIME del JavaScript. Desde el clon puedes repetir la comprobación con `node scripts/pages.mjs https://brokenbulb0.github.io/Philosofighter/ SHA_DEL_COMMIT`. Para deshacer una sustitución, revisa el historial, revierte el commit de entrega en una rama y comprueba por separado el origen de Pages y las rutas del contenido restaurado.

## Servidor de partidas

GitHub Pages sirve el cliente estático con duelos privados mediante WebRTC. Por defecto en `github.io` y en archivo local, el primer jugador mantiene la sala en su navegador. [PeerJS Cloud](https://peerjs.com/client/getting-started) coordina el encuentro y se usa un servidor STUN de Google. No se incluye servicio TURN. Para redes restrictivas, emparejamiento casual o una autoridad independiente de los jugadores, instala el servicio Node. En alojamientos propios también se puede elegir **DIRECT** desde **Servidor**.

```sh
npm ci
npm run build
npm run serve
```

La dirección local es `http://127.0.0.1:8787/`. Para un segundo equipo en una red privada, establece `HOST=0.0.0.0` y abre la dirección de red del anfitrión en ambos dispositivos. También puedes utilizar el ZIP de servidor con `npm ci --omit=dev` y `npm run serve` desde su carpeta. Usa un proceso por conjunto de salas. El estado de combate reside en memoria.

```sh
docker build -t philosofighter .
docker run --rm -p 127.0.0.1:8787:8787 -e ALLOWED_ORIGINS=https://brokenbulb0.github.io philosofighter
```

Para exponerlo en Internet, conecta un proxy con certificado TLS a `/arena`, permite las cabeceras de cambio de protocolo y configura tiempos de espera para sesiones continuas. `GET /health` informa del proceso y de las salas. `HOST` y `PORT` controlan la escucha. `ALLOWED_ORIGINS` acepta orígenes exactos separados por comas, sin ruta, y vacío permite todos. Incluye el origen propio si sirves el HTML desde Node.

Configura en el repositorio la variable de Actions `VITE_ARENA_URL` con la dirección real `wss://tu-servidor/arena` y vuelve a desplegar. También puedes escribirla en **En línea → Servidor**. La dirección se incorpora al enlace de invitación y debe ser pública. Evita incluir secretos. Para páginas HTTPS se exige WSS. El servicio de desarrollo de Vite y el proceso de salas son independientes.

Para el lanzamiento público de red quedan por medir carga concurrente, reconexión tras suspensión móvil y calidad bajo pérdida o latencia real. El modo casual requiere dos participantes. La versión actual no ofrece cuentas, clasificación persistente ni migración entre servidores.

## Validación desde el teléfono

La prueba `npm run e2e:mobile` usa dos procesos de Chromium con perfiles de móvil, un enlace capturado localmente, señalización controlada por Playwright y canales de datos WebRTC del navegador. En local sirve los archivos de `dist/` desde rutas simuladas. Con `PF_URL` abre la página pública. El último trabajo de Actions la ejecuta después de la comprobación de escritorio. El servicio de señalización externo y dos dispositivos físicos necesitan verificación aparte.

Cuando Actions comunica un fallo, el publicador intenta guardar las últimas 140 líneas de los pasos fallidos en `artifacts/gh-ID.log`, fuera del repositorio. Si el despliegue ya ha pasado y falla una prueba posterior, verifica de nuevo la revisión de Pages y muestra la advertencia junto a la URL.
