# Lo que Sirius sabe del backend

Se lee antes de llamar a la API o de tocar `src/shared/api/`. **El contrato es el de Polaris 1.2.0**
(antes `spiderShareAPI`), tomado el **2026-12-23**. Su código aún no está publicado, así que lo que
el esquema no dice sale de dos sitios, y cada trampa de abajo puede venir de cualquiera de ellos:

- **Leer el código anterior**, la rama `main` de `spiderShareAPI` (commit `8e3ef5c`), el 2026-11-27.
  Lo que dependa de esto se vuelve a comprobar antes de construir encima.
- **Probar la instancia de desarrollo**, el 2026-12-23, solo con lecturas y sin sesión. No tenía
  ningún clip público, así que nada de un clip real está comprobado.

Cuando algo deje de ser cierto, se corrige en la misma MR que lo descubre.

## El contrato es `openapi.json`

**La fuente de verdad es el fichero `openapi.json` de la raíz del repo**, una copia del esquema
de la instancia de desarrollo (`https://cliponomicon-developv2.luigifun.es/api/openapi.json`,
tomada el 2026-12-23, con 72 rutas). El cliente se genera de esa copia, no del backend que cada
persona tenga a mano: así el equipo de quien escribe, el de quien revisa y Jenkins comprueban
contra lo mismo.

- **La copia se actualiza en su propia MR**, `chore/contrato-<fecha>`, nunca dentro de una rama
  de funcionalidad. Esa MR descarga el esquema, regenera el cliente, arregla lo que deje de
  compilar y corrige este fichero.
- **Se descarga con `./run api:pull`**, que lee `SIRIUS_OPENAPI_URL` de tu `.env` y escribe el
  fichero con las claves ordenadas, para que el diff enseñe qué cambió y no un reordenado.
- **El diff de `openapi.json` es el aviso de que el backend cambió**: se lee entero en la
  revisión.
- **Lo que el esquema no dice** (lo que hace de verdad un endpoint) sigue saliendo de leer el
  código del backend o de probarlo, y se anota abajo.

## Lo básico

- **FastAPI**, con el esquema en `/openapi.json` y Swagger en `/docs`, sin autenticación.
- **JSON en `snake_case`.** Las rutas `/admin/*` ya no existen; las de `mateu` son del backoffice, y
  Sirius no las llama.
- **Identificadores UUID** como texto.
- **Sin tiempo real**: ni WebSocket ni SSE. El estado de procesado de un vídeo se consulta
  repitiendo `GET /videos/{id}`.

## Trampas del contrato

- **`detail` de un error puede ser texto, lista u objeto**: texto en general, lista en un 422 de
  validación, objeto en el 413 de vídeo demasiado grande. `ApiError` lo normaliza; nadie lee
  `detail` directamente.
- **Las fechas no llevan zona horaria.** Se asume UTC en un solo sitio.
- **Los filtros de fecha del listado usan `DD/MM/AAAA`**, no ISO como el resto.
- **Las URL de `playback_url`, `thumbnail_url`, `clip_url` y `download_url` son relativas** y no
  incluyen el prefijo de la API: se les antepone la base. Son `null` hasta que el vídeo está
  procesado.
- **Un token caducado en un endpoint de autenticación opcional no da 401**: se trata como
  anónimo, y la persona ve solo lo público sin ningún aviso. La caducidad se detecta en el
  cliente.
- **Un PATCH reemplaza las listas enteras** (`category_ids`, `tag_ids`).
- **`GET /videos` devuelve también vídeos pendientes y fallidos de todo el mundo**, sin filtro
  de estado. La interfaz los oculta o los marca. `total` también los cuenta.
- **El cuerpo de `POST /auth/login` y los endpoints de ficheros no salen tipados** en el esquema.
- **`GET /videos` ordena solo por** `created_at` (la subida), `source_created_at`, `updated_at`,
  `title`, `favorite_count` y `duration_seconds`; otro valor da 422. El esquema dice solo *string*.
- **Los filtros de fecha miran `created_at`**, la subida, no la fecha original del clip.
- **`GET /videos?seen=…` sin sesión da 401**, no una lista vacía.
- **Paginación mezclada**: vídeos y favoritos dan `{items, total, limit, offset}`; categorías,
  tags y usuarios, una lista sin total.
- **Las reacciones no dicen cuáles son del usuario**: solo `[{type, count}]`. Y el DELETE borra
  todas las del usuario en ese vídeo, no una.
- **Nombres desiguales**: `/category` en singular; favoritos y reacciones bajo `/interactions/`;
  tres rutas de reproducción (`/videos/{id}/stream`, `/clip/{id}`, `/clip/{id}/h264`).
- **Subida**: una sola petición multipart de hasta 500 MB, MP4 o WebM, 300 s como máximo. La
  duración se valida después de subir todo. No es reanudable; admite `Idempotency-Key`.
- **No está comprobado que el streaming acepte `Range`** (depende de la versión de Starlette):
  se prueba el salto en el vídeo contra la instancia antes de dar el reproductor por bueno.

## Pendiente de acordar con el backend

Lo que el frontend necesita y hoy no existe o no encaja. Una fase que dependa de una fila va
`BLOQUEADA` en su plan, y mientras tanto se trabaja contra un mock de MSW con la forma propuesta.

| Qué | Hoy | Hace falta | Afecta a |
|---|---|---|---|
| Autenticación de vídeo y miniatura | El esquema solo declara la cabecera `Authorization`, que `<video src>` e `<img src>` no pueden enviar | Cookie o URL firmada | Reproducir clips privados con salto; RF-03 |
| *Recuérdame* | Una sesión dice si se recuerda (`remember`), pero el esquema no dice cómo se pide al entrar | Saber qué campo lo pide, y cuánto dura | RNF-10 |
| Filtrar el listado por estado | `GET /videos` mezcla los procesados con los pendientes y los fallidos | Pedir solo los que se pueden reproducir | Home, Biblioteca |
| Deshacer «Marcar todos como vistos» | `POST /videos/seen` devuelve solo cuántos marcó, y se desmarcan de uno en uno | Los clips marcados, y desmarcar varios a la vez | RF-02, RNF-02 |
| Quién puede ver un clip, en el listado | `is_registered_only` ya no está; las reglas de acceso se piden clip a clip | Un dato en el listado, si la card lo va a enseñar | RF-02 |
| Reacciones propias | Solo recuentos | Qué reacciones son del usuario, y borrar una | RF-06.1 |
| Paginación por cursor | `limit`/`offset` | Cursor, para el scroll infinito | Listados |
| Formato de error | `detail` variable, sin código | Carga única con código | Todo |
| Configuración pública de la instancia | No existe | SSO activo, modo demo, máximo de reacciones, color de la interfaz | RF-01, RNF-04 |
| MultiPOV | No existe | Composición guardada, pistas de audio separadas, error por clip sin permiso | RF-04 |
| Sugerencias de tags | No existen | Según *Solución Técnica* | RNF-06 |
| Recuento de clips por categoría | No existe | Para las cards de categorías | Categorías |
| Orden de los comentarios | Solo del más antiguo al más nuevo | Poder pedir los más nuevos primero | RF-06.2, móvil |
| Comentarios borrados | Vienen en la lista, sin texto | Saber si `comment_count` y `total` los cuentan; mejor, que no | RF-06.2 |
| Permiso para comentar y descargar | El detalle no lo trae | Saber si puede todo el que ve el clip o, si no, un campo como `can_edit` | RF-03, RF-06.2 |
| Clip privado o inexistente | El esquema no dice qué error da cada uno | Saber si se distinguen: hay un aviso para cada caso | RF-03 |
| Vídeos en vertical | `aspect_ratio` solo es 4:3, 16:9, 21:9 o vacío | Saber si se rechazan o llegan sin proporción | Reproductor, subida |

## Lo que ya sirve

- **Sesión:** login local; OIDC, que vuelve con un código que se cambia por los tokens en
  `POST /auth/oidc/exchange`; renovación en `POST /auth/refresh`, con el token en cookie o en el
  cuerpo; cierre de sesión, y lista de sesiones abiertas.
- **Clips:** listado con filtros (título, propietario, categorías, tags, fechas, editado, visto) y
  orden, detalle, subida, edición y borrado, miniatura elegida (un instante o una imagen), reglas
  de acceso por clip y enlaces temporales.
- **Carrusel del día:** `GET /carousel`, también sin sesión. Da la fecha y los clips en orden; el
  esquema no dice cuántos.
- **Visto y no visto:** `seen` en cada clip (`null` sin sesión), `GET /videos?seen=false`, y
  marcar uno, varios (1.000 como máximo) o todos.
- **Lo social:** favoritos, comentarios lineales, reacciones de texto libre de hasta 32 caracteres
  (con un máximo por usuario y vídeo) y registro de reproducciones.
- **Clipeadores:** listado público con foto, recuento, categoría y clip estrella.
- **Lo demás:** categorías (con búsqueda e importación de SteamGridDB para admin), tags, perfil
  propio, avatar y contraseña, y `/share/{id}`, la página con OpenGraph para Discord.

Cada respuesta de vídeo trae `is_owner`, `can_edit`, `can_delete` e `is_favorite` para quien la
pide: se usan esos campos, no se recalculan. Un comentario trae los suyos.
