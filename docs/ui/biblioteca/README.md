# Biblioteca

**Estado:** diseño en el canvas, cuarta vuelta aplicada; falta que la mire quien conduce y
comentarla con el equipo. Sin código. Dónde está, en la
[ronda de diseño](rondas/2026-12-13-diseno.md). · **Ruta:** sin decidir (hoy el listado del
frontend anterior está en `/`)

## El encargo

Nace del encargo de la [Home](../home/README.md) (raider, 2026-12-13): «Videos» se parte en una
Home de entrada y una biblioteca con todos los clips. RF-01 de *[Cliponomicon analisis v1?]*,
en Outline: «estaria todo el repertorio de clips en su totalidad, por defecto ordenados de mas
nuevo a mas viejo». Atiende además RF-02 y RNF-02 (visto y no visto) y RNF-08 (tamaño de las
cards) de *Solución Técnica*.

**Diseño:** el mismo canvas que la Home,
[Cliponomicon — Home y Biblioteca](https://claude.ai/artifact/Bgoxfq8BeTQ4EugScCFyJH). Las
preguntas y respuestas comunes a las dos pantallas están en la
[ronda de diseño de la Home](../home/rondas/2026-12-13-diseno.md). El tweak
«escenario» de la Biblioteca de escritorio enseña un filtro activo, una búsqueda que tapan los
filtros y la Biblioteca sin filtros.

Lo que raider pidió en cada vuelta sobre el canvas, citado y con sus respuestas, está en la
[ronda de diseño](rondas/2026-12-13-diseno.md).

## Piezas

| Pieza | Qué es | Estado |
|---|---|---|
| Rejilla | Todos los clips con scroll infinito; columnas según Ajustes | PENDIENTE |
| Filtros rápidos | Una línea de chips: Todos, Sin ver, Editados y categorías | PENDIENTE |
| Panel de filtros | Usuario, visto, edición, fecha, categorías y etiquetas | PENDIENTE |
| Clips ocultos | Número junto a Filtros con los clips que los filtros esconden | PENDIENTE |
| Orden | Más recientes, más antiguos o más populares | PENDIENTE |
| Clips por fila | En Ajustes, por dispositivo (RNF-08): 1, 2, 4, 6 u 8 | PENDIENTE |
| Card de clip | La de la Home ([home/README.md](../home/README.md)) | PENDIENTE |

## La disposición

- **Escritorio:** título con el total de clips y «Marcar todos como vistos»; debajo, los chips a
  la izquierda, en una sola línea y solo los que caben, y a la derecha el número de clips
  ocultos, Filtros y Orden. El panel de filtros se abre como desplegable bajo la barra. Al
  final, una fila de esqueletos mientras carga la página siguiente.
- **Clips ocultos:** cuenta los clips que saldrían quitando los filtros, con la búsqueda que
  haya; si no esconden nada, no sale. Con búsqueda y ningún resultado, el aviso de vacío dice
  cuántos esconden los filtros y ofrece quitarlos.
- **Móvil:** barra superior fija con el título, la búsqueda y los filtros, con el número de
  ocultos junto al icono de filtros; una línea de chips, los que caben; total y orden; barra
  inferior fija. Los filtros se abren en una hoja inferior con «Ver resultados».

## Cómo llegar

El listado de vídeos ya existe con filtros de título, propietario, categorías, tags, fechas y
editado ([backend.md](../../notes/backend.md)). Falta el estado de visto para el chip y el
filtro «Sin ver», y el orden por popularidad está sin comprobar. El número de ocultos sale de
pedir el total con la misma búsqueda y sin filtros; `total` ya viene en la respuesta.

## Decidido y descartado

- **2026-12-13 — Nombre «Biblioteca»**, frente a «Clips» o «Grimorio». (raider)
- **2026-12-13 — Control de clips por fila en la barra de la Biblioteca:** pasa a Ajustes.
  (raider)
- **2026-12-13 — Chips con scroll lateral:** solo salen los que caben en una línea; el resto de
  categorías está en el panel de Filtros. (raider)

## Esperando a que se mire

- Los filtros rápidos en chips encima de la rejilla, además del panel completo.
- El panel de filtros como desplegable en escritorio y hoja inferior en móvil, en lugar del
  modal del frontend anterior.
- Pulsar el número de clips ocultos abre los filtros.
- Si nadie elige en Ajustes, 4 clips por fila en el ordenador y 2 en el móvil.

## Preguntas abiertas

- La ruta: si la Home ocupa `/`, ¿la Biblioteca va en `/biblioteca`, en `/clips` o en otra?
- ¿Qué categorías salen como chips: las de más clips, las últimas usadas o una lista fija?
- Clips por fila pasa a Ajustes, y RNF-08 de *Solución Técnica* dice que va en la barra lateral
  o la superior. Falta que una persona actualice Outline.
