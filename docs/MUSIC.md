# Partitura y mezcla

La obertura arranca con la primera interacción permitida. **M** o la nota del título permite quedarse un minuto en la pantalla inicial siguiendo siete textos sincronizados. **Intro** lleva al menú con la misma reproducción. Si el navegador ha suspendido el contexto, toca la pantalla o pulsa una tecla. En Opciones los niveles de música, efectos y voz tienen controles independientes.

## Reducción de *Dies irae*

El movimiento de referencia es el *Dies irae* del *Réquiem* K. 626 de Mozart, en la versión completada por Franz Xaver Süssmayr. La ficha de [Mutopia, pieza 364](https://sca.uwaterloo.ca/Mutopia/cgibin/piece-info.cgi?id=364) acredita el trabajo de Martin Norbäck, identifica la edición de Breitkopf & Härtel de 1877 y señala dominio público. Identificador Mutopia-2014/03/24-364.

[partitura.ts](../src/audio/partitura.ts) contiene 68 compases de reducción libre. Cada línea guarda la melodía superior, una voz intermedia y el bajo. La unidad es una corchea. Un número tras la nota prolonga su duración y el guion indica silencio. El gesto inicial en re menor, las entradas del coro y las escalas de respuesta guían la voz aguda. La segunda alterna acordes rotos y contrapunto. El triángulo recoge la base del órgano. El ruido articula redobles, respiraciones y ataques. Los patrones rítmicos, finales cortos, enlaces y reducciones de voces son decisiones del arreglo.

| Archivo en `public/audio/music/` | Material en orden de reproducción | Pulso en BPM | Segundos |
| --- | --- | ---: | ---: |
| menu.wav | 1–8, 41–48, 53–64 | 112 | 60,000 |
| select.wav | 53–56, 1–8, 57–64 | 186 | 25,806 |
| battle.wav | 1–68 | 178 | 91,685 |
| final.wav | 1–40, 53–56 | 192 a 216 | 51,827 |
| boss.wav | 41–56, 1–8, 37–40, 57–64 | 139 | 62,158 |
| victory.wav | Fanfarria original de ocho compases | 166 | 11,566 |
| over.wav | Lamento original de ocho compases | 76 | 25,263 |

[opening.ts](../src/audio/opening.ts) comparte tempo y estructura con la portada. [chip.ts](../src/audio/chip.ts) define dos osciladores de pulso, una onda triangular escalonada y un registro de ruido. [score.ts](../src/audio/score.ts) dirige la articulación, el ciclo de trabajo, los acentos y las duraciones. Es un arreglo inspirado en las voces del 2A03 con mezcla moderna y fundidos breves. El juego reproduce WAV para evitar calcular el arreglo en el hilo de combate.

## Voz humana

[Announcer Pack - Dragon](https://freesound.org/people/SoundBiterSFX/sounds/730453/), interpretado por **VoiceBosch (SoundBiter / SoundBiterSFX)**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se editaron quince tomas en inglés. La interfaz traduce los anuncios. La grabación dice *Fight!* cuando la pantalla llama al debate. Las expresiones originales exclusivas del Ágora aparecen en texto cuando no existe una toma correspondiente. Los avisos de ronda, muerte súbita, jefe, KO, victoria y derrota utilizan grabaciones disponibles. En Opciones se escucha *Embrace the fury* al modificar la voz.

En [VOICE.json](VOICE.json) constan el enlace de origen, la suma de la preescucha y el intervalo en segundos de cada fragmento. El script opcional `node --import tsx scripts/voice-source.ts archivo.s16` utiliza el máster estéreo PCM firmado de 16 bits, little endian y 44.100 Hz. La referencia se decodificó con minimp3 conservando 4.230.144 pares de muestras antes de recortar el retardo del codificador. Otro decodificador que quite el silencio de cabecera puede desplazar los cortes. El script mezcla a mono, elimina graves por debajo de la zona de 46 Hz, remuestrea, ajusta los niveles y aplica fundidos. El proyecto conserva las tomas ya editadas. No necesita descargar el paquete completo para compilar.

## Señales y prioridades

- [effects.ts](../src/audio/effects.ts) genera 38 efectos y ambientes. [signatures.ts](../src/audio/signatures.ts) genera 26 bancos con seis marcas auditivas por escuela. Cada archivo `arts/N.wav` reúne las cuatro artes, el súper y la definitiva. Los límites son 0, 320, 640, 960, 1.280, 1.800 y 2.600 ms. [cuepoints.ts](../src/audio/cuepoints.ts) es la fuente de esos intervalos.
- El mezclador Web Audio prepara los dos bancos del duelo y reutiliza los búferes decodificados. Reduce temporalmente la música al 51 % de su nivel durante la voz. El control de música del usuario se mantiene separado. Los canales convergen en un compresor. La pausa por pérdida de foco suspende el contexto.
- `npm run audio` regenera música, bancos y efectos y valida las grabaciones. `npm run preview:audio` escribe `release/PHILOSOFIGHTER-Dragon.wav`, una mezcla de ejemplo de 13,25 segundos preparada con los recursos reales. Es una muestra editada fuera del navegador.
- [audio.csv](audio.csv) contiene segundos, pico y valor RMS de cada uno de los 86 archivos. Todos usan PCM mono de 16 bits a 22.050 Hz. Para redistribuir la voz o la muestra conserva los [créditos](../LICENSES.md).
