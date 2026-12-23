# clippers — notas

La pestaña de clipeadores: cards de las personas que suben clips, y los clips de cada una.
Requisitos: RF-05, RNF-08.

## Lo que ya está decidido

- **La card muestra foto, nombre, número de clips, categoría estrella y clip estrella.** La
  categoría estrella la calcula el backend; el clip estrella lo elige la persona en `profile`.
- **Los clips de una persona son el listado de `clips` con un filtro en la URL.**
- **El tamaño de las cards es la misma preferencia que en `clips`.**

## Sin construir

Todo.

## Depende del backend

Ya se puede construir: `GET /clippers` es público, busca por nombre, pagina con `limit`/`offset` y
trae foto, recuento, categoría y clip estrella. Los dos últimos pueden ser `null`. El avatar de
`/clippers/{id}/avatar` se sirve sin sesión, así que vale para un `<img>`.
