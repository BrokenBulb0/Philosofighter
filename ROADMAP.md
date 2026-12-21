# PHILOSOFIGHTER · Pendientes y criterios de aceptación

## Recorrido

| Etapa | Estado local | Evidencia |
| --- | --- | --- |
| 1. Base | Motor y controles funcionales | `src/core`, pruebas de colisión y reproducción |
| 2. Primer cuarteto | Combate, sonido y arenas | Primeras entradas de [QA](QA_REPORT.md) |
| 3. Revisión del cuarteto | Ajustes de presión, alcance y defensa | Comparaciones entre ambos lados del duelo |
| 4. Plantel | 20 escuelas y seis secretos | [Datos](docs/ROSTER.json) y [auditoría](docs/qa/sheet-audit.json) |
| 5. Modos | Ocho modos locales, progresión y archivo | Pruebas de campañas, desafíos, lecciones y combos |
| 6. Red | WebSocket y WebRTC comparten la autoridad de sala | TCP en GitHub, pruebas de WebRTC en dos dispositivos pendientes |
| 7. Acabado | Nuevas poses, vestuario, tácticas, audio, dificultades y acceso | [Capturas](docs/images/) y [mediciones](docs/qa/) |
| 8. Publicación | Sustitución inicial enviada a main | [Estado de Actions y Pages](https://github.com/BrokenBulb0/Philosofighter/actions/workflows/pages.yml) |

## Prioridad de salida

**P0 · GitHub Pages.** En cada actualización confirmar que los trabajos de Actions pasan y que la URL pública devuelve la revisión esperada. En una ventana privada completar un duelo y una importación de progreso. Probar tanto audio inicial por toque como por teclado.

**P0 · Navegadores y dispositivos.** Completar Playwright en Chromium con Canvas y WebGL. Ampliar a Safari, Firefox y las tres plataformas de escritorio. Medir presentación, cuadros largos y latencia de entrada con un mando físico. Probar reconexión en dos puertos, audio tras pérdida de foco y controles táctiles en pantalla estrecha, horizontal y con muesca. Registrar el dispositivo, versión y resultado.

**P0 · Partidas públicas.** Probar el enlace directo mediante PeerJS entre Safari en iOS y Chrome en Android a través de redes independientes. Para la cola casual falta alojamiento persistente Node con HTTPS, WSS y lista de orígenes. Probar dos redes, enlace de invitación, emparejamiento casual, pérdida de red dentro y fuera del margen de reconexión y dos revanchas seguidas. Comparar confirmaciones y correcciones a 50, 100 y 180 ms de ida y vuelta. Medir concurrencia, límites de tráfico y memoria. Las salas son volátiles si se reinicia el proceso.

## Revisión jugable

**P1 · Participantes humanos.** Observar partidas con jugadores nuevos y experimentados. Registrar tiempo hasta bloquear, primer combo intencional, comprensión de los siete niveles y percepción de los impactos. Comparar sesiones con Contradicción activa e inactiva antes de consolidarla. Revisar claridad de los efectos bajo el modo de destellos reducidos.

**P1 · Equilibrio.** Las escuelas de Foucault y Pitágoras están en el extremo bajo de la simulación de Maestro. Beauvoir está en el alto. En otros niveles la dispersión es mayor. Investigar repertorio y estrategia del bot antes de alterar daño o salud. Repetir ambos lados, documentar cambios de versión y comprobar rutas manuales de escape.

**P1 · Voz.** Las líneas humanas son en inglés. Mantener la atribución. Para disponer de frases propias del juego y locución completa en español, licenciar tomas adicionales con derechos compatibles. Comprobar que el texto se entienda en altavoces pequeños.

**P2 · Accesibilidad y conservación.** Ampliar la descripción audible del combate más allá de la navegación. Validar lectura con VoiceOver y NVDA. Mantener compatibilidad con las claves PF1 al introducir nuevas escuelas y probar que una edición anterior conserva su progreso.

**P2 · Distribución.** Evaluar instaladores de escritorio firmados, teclados internacionales adicionales y mejoras al empaquetado de audio tras medir cargas reales. Revisión editorial de fichas y referencias por especialista antes de una explotación comercial.
