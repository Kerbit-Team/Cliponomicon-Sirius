# Requisitos: dónde están y cómo se leen

Se lee antes de buscar qué pide un requisito. **Los requisitos viven en Outline y no se copian
aquí**: una copia caduca. Este fichero dice dónde mirar y qué funcionalidad atiende cada uno.

## Los documentos

En el Outline del equipo, colección **Cliponomicon**:

| Documento | Contiene | Peso |
|---|---|---|
| *Solución Técnica* | Las decisiones acordadas, requisito a requisito | **Manda** cuando precisa o cambia a los demás |
| *Análisis del proyecto — [Cliponomicon]* | La lista de RF y RNF y la solución funcional | El planteamiento de partida |
| *Privacidad y visibilidad de Cliponomicon* | El modelo de visibilidad en cascada | Contexto de RF-03 y RF-12 |
| *Architecture* | Stack, contenedores, pipelines y entornos de todo el proyecto | La sección 1 describe Sirius |

Muchos puntos de *Solución Técnica* dicen *pendiente*. **Un pendiente no se rellena con una
suposición**: se pregunta a quien conduce o se anota como bloqueo en el plan.

## Cómo los lee el agente

Cada persona tiene en la raíz del repo un `settings.env`, ignorado por git, con su propia clave:

```
OUTLINE_URL=https://...
OUTLINE_API_KEY=...
```

La API es `POST $OUTLINE_URL/api/<método>` con `Authorization: Bearer $OUTLINE_API_KEY` y cuerpo
JSON. Los métodos que hacen falta: `collections.list`, `documents.list` (con `collectionId`) y
`documents.info` (con `id`); el texto viene en Markdown en el campo `text`.

- **La clave nunca se imprime, ni se escribe en un fichero del repo, ni en un comando que quede
  en el historial**: se carga con `set -a; . ./settings.env; set +a` y se usa por su nombre.
- **Los documentos se descargan a una carpeta temporal fuera del repo**, no a `docs/`.
- **Sin `settings.env`, se pide a quien conduce** el texto del requisito; no se trabaja de
  memoria ni de lo que diga otro fichero.
- **Outline no se edita sin que se pida**, y antes se enseña el borrador. Las secciones de
  backend y de sistemas de *Architecture* son de otras personas.
- **Un documento existente no se edita por la API** (2026-11-27). `documents.update` vuelve a
  interpretar el documento entero desde Markdown y cambia lo que no se tocó: las listas que
  empiezan en 0 pasan a empezar en 1 y los saltos de línea se pierden. La clave tampoco puede
  restaurar una revisión. Los cambios se entregan como lista de líneas para que una persona los
  aplique en el editor; la API sirve para leer y para crear documentos nuevos.

## Qué funcionalidad atiende cada requisito

Solo lo que toca al frontend. Backups, importación y fusión de cuentas (RF-08, RF-09, RNF-01,
RNF-12) son del backoffice, que es otra aplicación. RF-07 y RNF-05 no tienen definición.

| Requisito | Qué es | Carpeta en `src/features/` |
|---|---|---|
| RF-01, RNF-10 | Login local y SSO, *Recuérdame* | `auth` |
| RF-02, RNF-02 | Visto y no visto, marcar todos | `clips` |
| RF-03 | Visibilidad y avisos de permiso | `clips`, `player` |
| RF-04 | MultiPOV | `multipov` |
| RF-05, RF-05.1 | Clipeadores y clip estrella | `clippers`, `profile` |
| RF-06.1 | Reacciones con emoji libre | `reactions` |
| RF-06.2 | Comentarios | `comments` |
| RF-10 | Página propia del clip y modal con URL | `clips`, `player` |
| RF-11, RNF-03 | Categorías propias e imágenes de SteamGridDB | `categories` |
| RF-12 | Enlaces temporales | `clips` |
| RNF-04 | Modo demo | `app` (configuración de la instancia) |
| RNF-06 | Sugerencias de tags | `clips` |
| RNF-07 | Carrusel diario | `clips` |
| RNF-08 | Tamaño de las cards | `clips`, `categories`, `clippers` |
| RNF-09 | Embed de Discord | nginx y backend; el frontend da la ruta `/clip/:id` |
| RNF-11 | Elegir miniatura | `upload` |

Lo que el backend aún no ofrece para cada uno está en [backend.md](backend.md).
