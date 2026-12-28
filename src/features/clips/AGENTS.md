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

## Sin construir

Todo. El listado con datos reales es el primer paso, porque casi todo lo demás se monta sobre él.

## Depende del backend

La paginación por cursor y las sugerencias de tags no existen todavía. El listado pagina con
`limit`/`offset` y mezcla vídeos sin procesar.
