# player — notas

El reproductor de un clip: código propio sobre el elemento `<video>` nativo, sin librería
(decisión del 2026-11-27, en [architecture.md](../../../docs/notes/architecture.md)). Lo usan el
modal y la página del clip, y `multipov` reutiliza sus piezas. Requisitos: RF-03, RF-10.

## Lo que ya está decidido

- **El backend sirve MP4 progresivo**, con una variante `low_h264` siempre y `original_h264`
  cuando el original es AV1. No hay HLS ni calidad adaptativa: no hace falta `hls.js`.
- **La lógica del reproductor va separada de sus controles**: un hook dueño del elemento
  (reproducir, pausar, saltar, volumen, velocidad, pantalla completa) y componentes que solo lo
  pintan. `multipov` necesita lo primero sin lo segundo.
- **El volumen y el silencio son preferencias del navegador**; el frontend anterior no los
  recordaba.
- **Atajos de teclado y accesibilidad son parte del reproductor**, no un añadido: espacio, flechas,
  `M`, `F`, Escape en el modal, y controles con nombre accesible.
- **En móvil, la pantalla completa es siempre horizontal** (raider, 2026-12-28): el botón gira la
  vista aunque el móvil esté en vertical, y no hay pantalla completa en vertical. Se hace con
  `requestFullscreen` y después `screen.orientation.lock('landscape')`, que van en Chrome y Samsung
  Internet de Android. **En iPhone no existe ninguno de los dos**
  ([datos de MDN](https://github.com/mdn/browser-compat-data), 2026-12-28), y el reproductor de
  Apple solo gira si se gira el móvil: ahí la propia página tiene que girar el vídeo con CSS, y la
  barra de Safari sigue a la vista. Sin probar en un móvil de verdad.
- **Arranca solo y con sonido si se abre desde un listado, y en pausa si se llega por un enlace**
  (raider, 2026-12-28). Quien monta el reproductor se lo dice; él no mira la ruta. Si el navegador
  lo rechaza, espera en pausa. El detalle está en el
  [diseño](../../../docs/ui/clip/piezas/reproductor.md).
- **Sin permiso no hay reproductor**: se muestra el aviso en su lugar.

## Sin construir

Todo.

## Depende del backend

- **Los clips privados no se pueden reproducir con `<video src>`**: el endpoint solo acepta la
  cabecera `Authorization`. Descargar el vídeo entero a un blob pierde el salto y no escala a
  500 MB. Hasta que haya cookie o URL firmada, el reproductor funciona de verdad solo con clips
  públicos; esto se pregunta antes de construir una solución intermedia.
- **No está comprobado que el streaming acepte peticiones `Range`.** Se prueba el salto contra
  la instancia antes de dar el reproductor por bueno.
