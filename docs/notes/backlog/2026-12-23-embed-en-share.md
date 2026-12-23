# nginx manda a los bots a una ruta que el backend no tiene

**Tipo:** bug
**Dónde:** `docker/nginx/default.conf.template`, `location @clip_embed`
**Encontrado:** 2026-12-23, en la rama `chore/contrato-2026-12-23`

Un bot que pide `/clip/:id` se reenvía a `/embed/clip/:id`, que nunca llegó a existir, y recibe el
404 del backend: un enlace pegado en Discord sale sin tarjeta. El backend 1.2.0 ofrece esa página
en `/share/{clip_id}`, con OpenGraph, y responde siempre 200: un clip que no existe se ve igual que
uno privado.

**Arreglarlo cuesta:** cambiar la ruta del `rewrite` y su comentario, y probarlo con la imagen de
producción y un clip público. Hay que mirar qué URL ponen `og:url`, el vídeo y la miniatura: la
instancia de desarrollo devolvió `og:url` con `http://` y bajo `/api/share/`.
