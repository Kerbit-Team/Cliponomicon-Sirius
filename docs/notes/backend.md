# Lo que Sirius sabe del backend

Se lee antes de llamar a la API o de tocar `src/shared/api/`. Las trampas y los pendientes de
abajo salen de leer el código de `spiderShareAPI` (rama `main`, commit `8e3ef5c`) el
**2026-11-27**; lo del listado de vídeos, de su rama `develop` (commit `c2b562d`) el
**2026-12-23**.

**El backend va a cambiar** (pasa a llamarse Polaris, con enrutado y contratos nuevos), y casi
nada de esto se comprobó contra una instancia en marcha. Cuando algo deje de ser cierto, se
corrige en la misma MR que lo descubre.

## El contrato es `openapi.json`

**La fuente de verdad es el fichero `openapi.json` de la raíz del repo**, una copia del esquema
de la instancia de desarrollo (`https://cliponomicon-develop.luigifun.es/api/openapi.json`,
tomada el 2026-11-27, con 45 rutas). El cliente se genera de esa copia, no del backend que cada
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
- **JSON en `snake_case`**, salvo `/admin/*`, que responde en `camelCase`.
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
- **`GET /videos` ordena solo por** `created_at` (la subida), `source_created_at`, `updated_at`,
  `title`, `favorite_count` y `duration_seconds`; otro valor da 422. El esquema dice solo
  *string*. Los empates se resuelven por `id`.
- **Los filtros de fecha miran `created_at`**, la subida, no la fecha original del clip.
- **`GET /videos` sin sesión da solo los clips públicos**; con sesión, también los de solo
  registrados.
- **El cuerpo de `POST /auth/login` y los endpoints de ficheros no salen tipados** en el esquema.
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
| Autenticación de vídeo, miniatura y avatar | Solo cabecera `Authorization`, que `<video src>` e `<img src>` no pueden enviar | Cookie o URL firmada | Reproducir clips privados con salto; RF-03 |
| Renovación de sesión | La instancia de desarrollo ya tiene `POST /auth/refresh` (rama `develop` del backend), con el token en el cuerpo; en `main` no existe y el token dura 15 min | Refresh en cookie httpOnly (Architecture) y *Recuérdame* | RNF-10 |
| Retorno de OIDC | Los tokens llegan como parámetros de la URL a `/login/oidc/callback` | Idealmente cookie; si no, leerlos y limpiar la URL al instante | RF-01 |
| Visto / no visto | No existe | Estado por clip en el listado, endpoints individual y masivo ([propuesta](#forma-propuesta-para-la-home)) | RF-02, RNF-02 |
| Comentarios | No existen | CRUD lineal | RF-06.2 |
| Reacciones propias | Solo recuentos | Qué reacciones son del usuario, y borrar una | RF-06.1 |
| Perfiles y avatares ajenos | Solo uno mismo o un rol superior; listar usuarios es de admin | Listado público de clipeadores con foto, recuento, categoría y clip estrella | RF-05 |
| Paginación por cursor | `limit`/`offset` | Cursor, para el scroll infinito | Listados |
| Formato de error | `detail` variable, sin código | Carga única con código (está en el TODO del backend) | Todo |
| Configuración pública de la instancia | No existe | SSO activo, modo demo, máximo de reacciones | RF-01, RNF-04 |
| Endpoint de embed | `/clip/{id}/h264` devuelve el MP4 | HTML mínimo con OpenGraph que respete permisos | RNF-09 |
| MultiPOV | No existe | Composición guardada, pistas de audio separadas, error por clip sin permiso | RF-04 |
| Enlaces temporales, sugerencias de tags, carrusel, miniatura elegida | No existen | Según *Solución Técnica* | RF-12, RNF-06, RNF-07, RNF-11 |
| Recuento de clips por categoría | No existe | Para las cards de categorías | Categorías |

### Forma propuesta para la Home

**Sin acordar con quien lleva el backend.** Es contra lo que corre el mock, y vive en
`src/shared/api/proposed.ts`, que dice también cuáles existen ya. Al llegar uno al
esquema, su parte de ese fichero se borra y se usa el cliente generado.

| Petición | Responde | Para |
|---|---|---|
| `GET /videos/daily` | `{date, items}`, con hasta 5 vídeos públicos ya procesados, los mismos para todos hasta que cambie el día | Clips del día (RNF-07) |
| `is_seen` en cada vídeo, y `GET /videos?seen=false` | Lo mismo que hoy | Recomendados y la marca de visto (RF-02) |
| `POST /interactions/me/seen-videos` con `{all: true}` | `{video_ids}`, solo los que ha marcado ahora | «Marcar todos como vistos» (RNF-02) |
| `DELETE /interactions/me/seen-videos` con `{video_ids}` | 204 | «Deshacer» |

**`/videos/daily` tiene que declararse antes que `/videos/{video_id}`**: si no, FastAPI lee
`daily` como un identificador y responde 422.

## Lo que ya sirve

Login local y OIDC, listado de vídeos con filtros (título, propietario, categorías, tags, fechas,
editado) y orden, detalle, subida, edición y borrado, categorías (con búsqueda e importación de
SteamGridDB para admin), tags, favoritos, reacciones de texto libre de hasta 32 caracteres (con
un máximo por usuario y vídeo), perfil propio, avatar y cambio de contraseña.

Cada respuesta de vídeo trae `is_owner`, `can_edit`, `can_delete` e `is_favorite` para quien la
pide: se usan esos campos, no se recalculan.
