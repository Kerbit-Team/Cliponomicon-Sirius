# comments — notas

Comentarios de un clip: leerlos y escribirlos, en el modal y en la página del clip. Requisito:
RF-06.2.

## Lo que ya está decidido

- **Son lineales en V2.** El backend prevé una columna para respuestas que no se usa; la
  interfaz no deja sitio a hilos.
- **Quién puede editar o borrar un comentario lo dice el backend** (`can_edit`, `can_delete`); no
  se deduce aquí.
- **Uno borrado no se enseña ni cuenta** (raider, 2026-12-28), aunque el backend lo devuelva.
- **Se edita en el sitio del comentario**, y el campo lleva el selector de emojis de `reactions`
  (raider, 2026-12-28).
- **En móvil van los más nuevos primero; en escritorio, los más antiguos** (raider, 2026-12-28). El
  resto (páginas, borradores, enlaces, autor vacío) está en el
  [diseño](../../../docs/ui/clip/piezas/comentarios.md).

## Sin construir

Todo.

## Depende del backend

Leer, escribir, editar y borrar ya existen, en `/videos/{id}/comments`. Vienen del más antiguo al
más nuevo, sin otro orden que pedir, y uno borrado conserva su sitio sin texto. El máximo de
caracteres lo fija la instancia y no se puede leer todavía.
