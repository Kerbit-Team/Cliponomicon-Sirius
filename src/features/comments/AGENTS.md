# comments — notas

Comentarios de un clip: leerlos y escribirlos, en el modal y en la página del clip. Requisito:
RF-06.2.

## Lo que ya está decidido

- **Son lineales en V2.** El backend prevé una columna para respuestas que no se usa; la
  interfaz no deja sitio a hilos.
- **Quién puede editar o borrar un comentario lo dice el backend** (`can_edit`, `can_delete`); no
  se deduce aquí.

## Sin construir

Todo.

## Depende del backend

Ya existe todo: leer, escribir, editar y borrar, en `/videos/{id}/comments`. Vienen del más antiguo
al más nuevo, y uno borrado conserva su sitio sin texto. El máximo de caracteres lo fija la
instancia y no se puede leer todavía.
