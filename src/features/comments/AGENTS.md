# comments — notas

Comentarios de un clip: leerlos y escribirlos, en el modal y en la página del clip. Requisito:
RF-06.2.

## Lo que ya está decidido

- **Son lineales en V2.** El backend prevé una columna para respuestas que no se usa; la
  interfaz no deja sitio a hilos.
- **Quién puede editar o borrar un comentario lo dirá el backend**; no se deduce aquí.

## Sin construir

Todo.

## Depende del backend

**No existe nada**: ni tabla ni endpoints. Los permisos de edición y borrado están pendientes en
*Solución Técnica*. Mientras tanto se puede construir contra un mock de MSW con una forma
propuesta, que hay que acordar antes con quien lleva el backend.
