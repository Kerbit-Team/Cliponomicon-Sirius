# Móvil

**Estado:** PENDIENTE de construir; diseño aprobado el 2026-12-28, sin probar en un móvil de verdad.
· **Vale para:** todo ancho por debajo de 1024 px

La misma vista sin card ni panel: el vídeo arriba y lo demás debajo. Los controles del vídeo están
en [reproductor](reproductor.md#controles-en-móvil).

## En vertical

- **La barra superior (56 px) y la inferior (64 px) de la app se ven siempre.** Entre ellas se
  desplaza la página.
- **El vídeo queda fijo bajo la barra superior**, a todo el ancho y con el alto de su proporción:
  219 px un 16:9 en un móvil de 390.
- **Debajo, en este orden:** título, autor y fecha, descripción, categorías y etiquetas, acciones,
  reacciones, «Comentarios», el campo para escribir y la lista.
- **Entre 768 y 1023 px** es la misma vista, con el carril de iconos de la
  [Home](../../home/README.md) en lugar de la barra inferior. No está dibujada.

## En horizontal

- **El vídeo ocupa toda la pantalla** y las barras de la app no salen.
- **Al bajar, o con el botón «Comentarios», el vídeo sube con la página** y aparece lo demás, en una
  columna de 640 px como máximo. El botón baja con suavidad, salvo con `prefers-reduced-motion`.

## Pantalla completa

- **Siempre en horizontal:** el botón gira la vista aunque el móvil esté en vertical. No existe en
  vertical. Al salir se vuelve a donde se estaba.
- **En iPhone la página tiene que girar el vídeo con CSS**; cómo y por qué, en las
  [notas de `player`](../../../../src/features/player/AGENTS.md).

## El teclado

- **Mientras se escribe, el teclado tapa la barra inferior.** Es lo que hacen los navegadores si no
  se les dice nada: Safari, y Chrome desde la versión 108, encogen solo la parte visible, no la
  página ([Chrome](https://developer.chrome.com/blog/viewport-resize-behavior/)). **No se añade
  `interactive-widget=resizes-content`** a la etiqueta `viewport`: subiría la barra encima del
  teclado y le quitaría 64 px a la lista.
- **Al tocar el campo, «Comentarios» sube hasta quedar bajo el vídeo.** Así el campo, el vídeo y los
  últimos comentarios caben sobre el teclado, y el navegador no desplaza la página por su cuenta.
  Con pocos comentarios hace falta espacio al final para poder subir tanto.
- **Al editar un comentario,** la página se mueve lo justo para que el campo y sus botones queden
  sobre el teclado. Lo que se ve de verdad lo dice `visualViewport.height`.
- **Emojis y teclado no salen a la vez**, porque no caben: abrir los emojis cierra el teclado, y
  tocar el campo cierra los emojis.

## Al tacto

- Lo que se toca mide 44 px de alto. Entre reacciones hay 6 px.
- No hay ratón encima: usuario, categoría y etiqueta largos se leen con «Ver más».
- No hay botón para abrir la página del clip. Si hace falta, se decide al diseñarla.

## Probar en un móvil de verdad

Nada de esto se ha podido comprobar en el equipo:

- Pantalla completa en un iPhone, con la barra de Safari a la vista.
- El arranque con sonido en Safari después de esperar a que lleguen los datos del clip.
- El teclado, el vídeo fijo y la página a la vez, en Chrome y en Safari.
- El gesto de *atrás* de Android con la card abierta.
