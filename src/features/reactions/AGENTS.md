# reactions — notas

Reaccionar a un clip con cualquier emoji, y el selector de emojis, que es código propio
(decisión del 2026-11-27). Requisito: RF-06.1.

## Lo que ya está decidido

- **El selector se escribe aquí** sobre `emojibase-data`, que solo trae datos: rejilla por
  categorías, búsqueda por nombre y recientes. La dependencia se añade al empezar esta
  funcionalidad, y sus datos se sirven desde la instancia, no desde una CDN.
- **Los datos de emojis se cargan cuando se abre el selector**, no con la aplicación.
- **El catálogo no se restringe**; el máximo de reacciones por persona y clip lo fija la
  instancia (hoy 2, y un 409 al pasarse).
- **El backend guarda la reacción como texto libre** de hasta 32 caracteres. El frontend envía
  el emoji, no un nombre.
- **Los recientes son una preferencia del navegador.**

## Sin construir

Todo.

## Depende del backend

- **La respuesta no dice qué reacciones son de quien mira**: solo recuentos. Sin eso no se puede
  marcar la propia tras recargar.
- **El DELETE borra todas las reacciones de la persona en ese clip**, no una.
- **El máximo no se puede leer** hasta que exista la configuración pública de la instancia.
