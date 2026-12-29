# clips — notas

El listado de clips y todo lo que se hace con un clip sin reproducirlo: cards, rejilla, filtros,
orden, búsqueda, scroll infinito, visto y no visto, carrusel diario, edición, borrado, enlaces
temporales y sugerencias de tags. Requisitos: RF-02, RF-03, RF-10, RF-12, RNF-02, RNF-06,
RNF-07, RNF-08.

Es la funcionalidad más grande. Cuando sus notas pasen de 150 líneas, se parte por
responsabilidad (por ejemplo `clips/filters/`), con su propio `AGENTS.md`.

## Lo que ya está decidido

- **Filtros, orden y clip abierto viven en la URL** como parámetros de búsqueda validados. El
  listado nunca guarda un filtro en estado local.
- **El clip se abre en un modal con URL propia**, `/clip/:id`, sobre el listado; recargar esa URL
  muestra la página completa del clip. El modal monta `player`, `reactions` y `comments` por sus
  `index.ts`.
- **Las flechas del modal recorren el listado desde el que se abrió**, tal como estaba en ese
  momento, sin dar la vuelta. Sustituyen la entrada del historial, y *atrás* cierra el modal
  (raider, 2026-12-28; el detalle, en el
  [diseño](../../../docs/ui/clip/piezas/card.md#flechas-de-anterior-y-siguiente)).
- **El tamaño de las cards es una preferencia del navegador** (`usePreference`), con columnas
  variables en una cuadrícula CSS. La misma preferencia sirve a `categories` y `clippers`.
- **Un clip sin procesar o fallido no se presenta como reproducible**: `playback_url` y
  `thumbnail_url` son `null` hasta que está listo.
- **Editar parte del detalle completo del clip**, nunca del objeto de la card, y envía solo lo
  que se tocó ([mistakes.md](../../../docs/rules/mistakes.md)).
- **Editar y borrar se muestran según `can_edit` y `can_delete`.**
- **Ver el listado no marca nada como visto.**

## Cómo encaja

- **Los componentes reciben un `Clip`, nunca el vídeo del backend.** `toClip` es el único sitio
  que conoce la forma de la API, así que un cambio de contrato se arregla ahí.
- **`clip-queries.ts` es la única puerta a los datos.** Las claves salen del cliente
  generado, nunca de un texto: invalidar los listados alcanza a todos. Cuántos clips quiere una
  fila lo dice la página que la enseña.
- **Una fila pide el doble de lo que enseña.** El listado trae vídeos sin procesar, que se quitan
  en el navegador; con muchos seguidos en proceso, una fila puede quedar corta, y si no queda
  ninguno, `isUnready` lo distingue de que no haya clips.
- **`ClipCard` es la card de todas las pantallas**, y `ClipThumbnail`, la miniatura de todas las
  piezas. Una acción nueva entra en `ClipMenu`, no en la card.
- **El enlace cubre la card entera, y por eso recibe él el ratón**: un `title` o un tooltip en un
  texto de debajo no sale nunca. `ClipLink` enseña los textos que se cortan; lo que necesite el
  ratón para sí (las marcas, el menú ⋮) va encima con `z-10`.
- **`useMarkSeen` recibe qué marcar**: unos clips o `'all'`. `MarkSeenButton` es el botón de una
  fila; el de la Biblioteca, que lo marcará todo, llevará sus propios textos.

## Sin construir

El listado con filtros (`/biblioteca`) y el clip (`/clip/:id`) son páginas provisionales. Faltan
también la vista previa al pasar el ratón, el tamaño de las cards, la edición y el borrado. En
`ClipMenu`, solo está «Copiar enlace».

## Depende del backend

La paginación por cursor y las sugerencias de tags no existen todavía. El listado pagina con
`limit`/`offset` y mezcla vídeos sin procesar. Marcar todos como vistos no se podrá deshacer: el
backend no dice cuáles ha marcado ([backend.md](../../../docs/notes/backend.md)).
