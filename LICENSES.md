# Créditos y registro de licencias

## Juego y arte

PHILOSOFIGHTER es una creación para este proyecto. El código propio, los dibujos de lucha, la interfaz, los escenarios, la tipografía, el texto, la puesta en escena y los arreglos de audio se entregan con sus fuentes. No se ha elegido una licencia general para terceros sobre ese material. El titular puede decidir cómo distribuirlo. Las licencias de componentes ajenos se conservan de forma independiente.

- El eclipse de portada y los retratos **estáticos** se crearon con la herramienta integrada de generación de imágenes a partir de instrucciones originales. Se conservan [las instrucciones](art/PROMPTS.md), [los originales](art/original/) y el proceso de preparación en `scripts/sheets.ts` y `scripts/icon.ts`.
- Las secuencias de combate usan figuras ficticias con vestuario civil, dibujadas en la cuadrícula del juego mediante código y poses específicas. Sus fuentes se enumeran en [ASSET_MANIFEST.json](ASSET_MANIFEST.json). Las imágenes de museos y archivos citadas para el estudio histórico no se incluyen como gráficos del juego.
- Las biografías, las fichas y los textos narrativos se escribieron para el juego. Las referencias y reservas de atribución están en [Fuentes](docs/SOURCES.md). Los diálogos del torneo son ficción.

## Anunciador

**“Announcer Pack - Dragon” por VoiceBosch (SoundBiter / SoundBiterSFX)**, [Freesound 730453](https://freesound.org/people/SoundBiterSFX/sounds/730453/), publicado bajo [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). [Texto legal de la licencia](https://creativecommons.org/licenses/by/4.0/legalcode).

Se seleccionaron 15 fragmentos de la preescucha pública de alta calidad. Se recortaron, mezclaron a mono, filtraron, remuestrearon a 22.050 Hz, ajustaron de nivel y fundieron en los extremos. Se conservó la interpretación humana en inglés. Estos cambios también afectan a los fragmentos de la muestra de mezcla. No se sintetizó ni clonó la voz. El autor solicita evitar la reproducción de su voz con IA. Los créditos no implican respaldo del autor al juego.

Archivos usados en `public/audio/dragon/`, créditos dentro del juego, tomas y procedencia en [VOICE.json](docs/VOICE.json). Al redistribuir grabaciones o la demostración de audio, conserva el título, autor, enlace, licencia e indicación de cambios.

## Partitura

Wolfgang Amadeus Mozart, *Réquiem en re menor*, K. 626, secuencia *Dies irae*. Referencia de dominio público identificada como [Mutopia 364](https://sca.uwaterloo.ca/Mutopia/cgibin/piece-info.cgi?id=364), transcripción de Martin Norbäck a partir de la edición Breitkopf & Härtel de 1877. Los arreglos para pulsos, triángulo y ruido, sus variaciones y los efectos están renderizados en este proyecto. Se trabajó a partir de la partitura, sin muestrear grabaciones orquestales. Véase [Música](docs/MUSIC.md).

## Software

| Uso | Paquete | Licencia declarada |
| --- | --- | --- |
| Duelo directo WebRTC | [PeerJS 1.5.5](https://github.com/peers/peerjs/tree/v1.5.5) | MIT y avisos de dependencias en [PEERJS-LICENSES.txt](docs/PEERJS-LICENSES.txt), incluidos también en el HTML. |
| Servidor de WebSocket | [ws](https://github.com/websockets/ws) | MIT, [aviso completo](docs/WS-LICENSE.txt) |
| Construcción y desarrollo | [Vite](https://github.com/vitejs/vite), [tsx](https://github.com/privatenumber/tsx), [Prettier](https://github.com/prettier/prettier) | MIT |
| Tipos y pruebas | [DefinitelyTyped para Node y ws](https://github.com/DefinitelyTyped/DefinitelyTyped), [Vitest](https://github.com/vitest-dev/vitest) | MIT |
| Compilador, PNG y navegador | [TypeScript](https://github.com/microsoft/TypeScript), [sharp](https://github.com/lovell/sharp), [playwright-core](https://github.com/microsoft/playwright) | Apache-2.0 |
| Decodificador de preparación de la voz | [minimp3](https://github.com/lieff/minimp3) | CC0. Herramienta externa de preparación que no se distribuye en el juego. |

El archivo `public/net/peerjs.min.js` conserva los bytes de la [distribución de cdnjs](https://cdnjs.com/libraries/peerjs/1.5.5). La huella SHA-512 del proveedor se verifica en las pruebas. Las versiones de npm se fijan en `package-lock.json`. Los paquetes instalados por npm conservan sus archivos de licencia. No se distribuyen Chromium, Node, los binarios de sharp ni la carpeta de dependencias en los ZIP del proyecto. La entrega web usa las API de la plataforma. El servidor carga `ws` desde la instalación de producción.
