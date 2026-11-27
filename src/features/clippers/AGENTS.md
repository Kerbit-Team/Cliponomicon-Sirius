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

**Hoy no se puede construir con datos reales**: listar usuarios es solo de admin, y el perfil y
el avatar de otra persona solo los ve ella misma o un rol superior. Falta un listado público de
clipeadores con sus recuentos. No están definidos el desempate de la categoría estrella ni qué
pasa cuando alguien se queda sin clips.
