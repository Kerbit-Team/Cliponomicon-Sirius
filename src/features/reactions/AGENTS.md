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
- **La web anterior guardó tres reacciones como palabras** (en 16 clips, vistos el 2026-12-28):
  `like` es 👍, `laugh` es 😂 y `wow` es 😮. Se traducen al leer la respuesta y se suman a las del
  mismo emoji; al reaccionar se envía siempre el emoji (raider, 2026-12-28).
- **Cómo se ven, y cuándo se pliegan en «+N»**, en el
  [diseño del panel](../../../docs/ui/clip/piezas/panel.md#reacciones).

## Sin construir

Todo.

## Depende del backend

- **La respuesta no dice qué reacciones son de quien mira**: solo recuentos. Sin eso no se puede
  marcar la propia tras recargar.
- **El DELETE borra todas las reacciones de la persona en ese clip**, no una: para quitar una de
  dos hay que borrar y volver a enviar la otra.
- **El máximo no se puede leer** hasta que exista la configuración pública de la instancia.
