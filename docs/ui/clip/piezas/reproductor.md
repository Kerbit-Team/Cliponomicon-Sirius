# Reproductor

**Estado:** PENDIENTE de construir; diseño aprobado el 2026-12-28. · **Se construye en:**
`src/features/player/`. Lo técnico (formatos, pantalla completa, clips privados) está en
[sus notas](../../../../src/features/player/AGENTS.md)

El vídeo, sus controles y sus avisos. Los usan la [card](card.md), la vista de [móvil](movil.md) y,
más adelante, la página completa del clip.

## Arranque y sonido

- **Desde el listado o con las flechas, arranca solo y con sonido**, al volumen que la persona dejó
  la última vez; si lo dejó en silencio, en silencio.
- **Por un enlace, espera en pausa** sobre la miniatura, con el botón grande en el centro. No se
  llama a `play()`.
- **El navegador puede negarse a arrancar:** `play()` devuelve una promesa que falla con
  `NotAllowedError` ([MDN](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)).
  Entonces queda igual que por un enlace. **Nunca arranca en silencio por su cuenta**: parecería
  que el clip no tiene sonido.
- **Al terminar se para** en el último fotograma, con «Ver otra vez» en el centro y los controles a
  la vista. Ni se repite ni pasa al siguiente.

## Controles en escritorio

- **Abajo:** barra de progreso; reproducir, silenciar, volumen y tiempo a la izquierda; ajustes y
  pantalla completa a la derecha. **A los lados**, las
  [flechas](card.md#flechas-de-anterior-y-siguiente).
- **Con el panel oculto**, arriba a la derecha salen mostrar el panel y cerrar.
- **Pulsar el vídeo** reproduce o pausa. Con los ajustes abiertos, solo los cierra.
- **Mientras se reproduce, los controles se esconden** si el ratón no está encima y el foco del
  teclado no está en uno de ellos.
- **Ajustes:** Calidad (Original y 720p), Velocidad (0,5x, Normal, 1,5x y 2x), Imagen en imagen y
  Descargar. Calidad y Velocidad abren su propia lista, con *atrás* arriba. Una opción que el
  navegador o el clip no tienen no sale. Cambiar la calidad conserva el momento del vídeo.
- **El volumen y el silencio** se recuerdan en ese navegador. Quitar el silencio con el volumen a
  cero lo sube a la mitad.

## Controles en móvil

- **Arriba:** cerrar a la izquierda; silenciar y ajustes a la derecha. **En el centro:** anterior,
  reproducir y siguiente. **Abajo:** tiempo, pantalla completa y progreso.
- **Sin barra de volumen:** está en los botones del teléfono, y en iPhone la página no puede
  cambiarlo ([datos de MDN](https://github.com/mdn/browser-compat-data): `volume` vale siempre 1).
  Silenciar sí funciona, con `muted`.
- **Sin flecha en los extremos, el hueco se conserva**, para que reproducir no se mueva bajo el
  dedo.
- **Tocar el vídeo** enseña o esconde los controles. En pausa están siempre.
- Todo lo que se toca mide 44 px, salvo pantalla completa, que mide 44 × 36 junto a la barra.

## Avisos en el hueco del vídeo

El panel sigue al lado, con lo que se sepa del clip.

| Caso | Qué sale |
|---|---|
| Cargando | La miniatura atenuada desde el primer momento, y un indicador |
| Procesando | «Preparando el clip». Se actualiza solo, repitiendo `GET /videos/{id}` |
| Fallido, si `can_edit` | «No se ha podido preparar este clip. El vídeo original sigue guardado.» y «Volver a intentarlo» |
| Fallido, para los demás | Que el clip no está disponible, sin botón |
| Error al cargar | «No se ha podido cargar el vídeo. Comprueba tu conexión.» y «Reintentar» |

«Volver a intentarlo» llama a `POST /videos/{id}/processing/retry` y deja el aviso de «Procesando».

## Tests

- Arranca desde el listado y desde las flechas; por un enlace no llama a `play()`.
- Un `play()` rechazado deja el botón grande y no silencia.
- El silencio y el volumen se guardan, y el siguiente clip los respeta.
- Al terminar: parado, «Ver otra vez» y vuelta al principio.
- Cada aviso, según `processing_status` y `can_edit`.
