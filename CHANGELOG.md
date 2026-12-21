# Registro de cambios

## 0.1.0
Inicio del proyecto, herramientas de compilación y esquema de fases.

## 0.2.0
Motor determinista de combate, primer plantel, atlas con anclajes y cuadros por técnica, cámara, HUD, colisiones y pruebas de reproducción.

## 0.3.0
Primera edición autónoma. Mezclador, locuciones bilingües, mandos, menús y dos modos de presentación gráfica. Auditoría de jugabilidad del cuarteto y cambios de equilibrio basados en repeticiones.

## 0.4.0
Plantel y arenas completos. Variantes de ritmo, mecánicas pasivas, proyectiles, elementos ambientales, 25 fichas históricas y segunda revisión de la IA.

## 0.5.0
Cinco capítulos por campaña, rivales, finales originales, seis desbloqueables, supervivencia, torneos locales, grabación y reproducción de rivales, 26 desafíos mecánicos y 25 entradas de Filosopedia bilingües.

## 0.6.0
Servidor de partidas en Node, cliente de red, reejecución determinista, reconexión, partidas privadas y cola casual. Pruebas separadas para transporte en memoria y transporte TCP.

## 0.7.0

Atlas compactos, animaciones de invocación, efectos de agarre, choque y fase, perfil de portátil y mando, alto contraste, prácticas de combo, correcciones de fotogramas y contraataques. Ampliación de pruebas, datos exportables y herramientas de entrega a GitHub.

## 0.8.0

- Portada con obertura interactiva de Mozart, títulos bilingües sincronizados, demostración automática y menú de duelo rápido.
- Academia de 16 lecciones, guardado de progreso, ejercicios de combate y ajuste de controles de teclado y mando.
- Rediseño de los 26 intérpretes con ropa de época o de oficio, siluetas, accesorios y gestos propios. Retratos estáticos y archivo histórico separados de las animaciones.
- Ajustes de la presentación de arena, legibilidad de impactos y títulos de técnicas.

## 0.9.0 · 20 de diciembre de 2026

- Siete niveles de CPU con memoria de observaciones y distintos tiempos de reacción. Migración de preferencias de los cinco niveles anteriores.
- Visor interactivo de 156 técnicas, pausa, velocidad media, avance, retroceso, preparación y consejos en castellano e inglés.
- Revisión de las artes de cada escuela y de sus efectos en guardias, fintas, proyectiles, cambios de postura, repeticiones y continuaciones.
- Sustitución de las voces sintéticas de prueba por 15 tomas de VoiceBosch del paquete Dragon. Mezcla de voz independiente y 26 bancos con 156 sonidos de técnicas.
- Índice de tramos opacos en los tres planos de arena y mezcla por canal para veladuras. Conservación de imagen verificada en 621 escenas.
- Claves de progreso PF1 para unir partidas entre archivo local, móviles y web. Vista previa, cifras máximas, cancelación y recuperación sin portapapeles.
- Tres distribuciones del cliente, servidor Node, validación de rutas de GitHub Pages, ensayo de preservación de historial y controles de publicación mediante GitHub Actions.
- Publicador de macOS con acceso web asistido de GitHub CLI, comprobación de identidad antes de enviar y recuperación ante el rechazo de permisos de Actions. Conserva el mismo commit en el reintento.
- El servidor utiliza los recursos públicos de la versión web y evita duplicar los gráficos y el audio durante la compilación.
- Los resultados y bloqueos de esta edición están en [QA_REPORT.md](QA_REPORT.md). La publicación pública sigue pendiente.

## 0.9.1 · 20 de diciembre de 2026

- Pruebas de navegador en TypeScript y regresión del argumento de espera que causó el fallo de la primera publicación.
- Mando táctil de píxeles, controles por orientación, guardia central, gestos simultáneos, EX con un toque y costes de Logos.
- Invitaciones privadas desde GitHub Pages con WebRTC y PeerJS. Botones para compartir, copiar, aceptar y rechazar. Código manual, reconexión del invitado y revancha.
- Verificación del archivo de PeerJS, sus avisos de licencia y el flujo móvil de dos navegadores. El publicador guarda los fallos de Actions y distingue el resultado de la validación posterior al despliegue.
