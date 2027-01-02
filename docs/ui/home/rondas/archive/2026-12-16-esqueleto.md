# Esqueleto y primera versión — Home

**Estado:** terminada; vexo dio por buenas todas las piezas el 2026-12-23.
· **Rama:** `ui/home-esqueleto`
**Conduce:** vexo

## El encargo

vexo, 2026-12-16:

> vale, vamos a crear una home, crea la carpeta y un archivo limpio para empezar

Es la primera ronda con código de la Home. El diseño está en el canvas y en la
[ronda de diseño](../2026-12-13-diseno.md); **raider aún no lo ha dado por bueno**, así que su
revisión puede pedir cambios.

Preguntas y respuestas (vexo, 2026-12-16):

- **Dónde vive la Home:** en una funcionalidad propia, `src/features/home/`, que compone la
  página. La card, el carrusel diario y el visto o no visto son de `clips` y entran por su
  `index.ts`; así `clips` no crece con lo que solo es de la Home. Descartado: meterla dentro de
  `clips`.
- **Qué enseña el archivo nuevo:** lo mismo que la ruta de antes, el título de la instancia y
  el aviso de que no hay nada, con sus claves `home.title` y `home.empty`. En pantalla no cambia
  nada. Descartados: una página vacía y los títulos de las secciones del canvas.
- **Quién conduce:** vexo; revisa raider.

vexo, 2026-12-23, sobre la misma rama, que no estaba subida:

> empecemos a trabajar con la home, intenta replicar de manera escalable y con codigo eficiente
> esta home [el canvas]. intenta conectarla o preparar para conectarla al backend cuando este
> listo. […] la seccion de clips del dia seria una seleccion de unos 5 videos aleatorios de los
> que esten subidos y cambien cada dia, los recomendados serian los que tengan mas favoritos y
> los recientes pues los ultimos videos subidos pero solo unos 8 dos filas porque luego estara la
> biblioteca donde se podran ver todos

Preguntas y respuestas (vexo, 2026-12-23):

- **Qué es Recomendados:** los clips que no has visto, como el canvas, con «Marcar todos como
  vistos». Entre ellos, **los de más favoritos primero**.
- **De dónde salen los clips del día:** de un endpoint del backend, que aún no existe. Descartado:
  elegirlos en el navegador con la fecha como semilla.
- **Qué se ve mientras falte un endpoint:** un placeholder en el sitio de la sección, con la
  silueta de las cards y «Muy pronto». Nunca clips inventados, que parecerían de verdad.
- **La navegación:** entra entera, para toda la web.
- **Enlaces a páginas que no existen:** `/biblioteca` y `/clip/:id` abren una página provisional;
  lo demás sale desactivado, como «Próximamente».
- **Con qué datos se ve:** un modo de ejemplo con MSW, solo en desarrollo.
- **Tipografía:** Inter, desde `@fontsource-variable/inter`.

Dicho a vexo antes de empezar, y dado el adelante: los clips sin procesar no salen en la Home; el
menú ⋮ solo trae «Copiar enlace»; la vista previa al pasar el ratón queda para otra ronda; el
buscador sale desactivado hasta que exista la Biblioteca.

vexo, 2026-12-23, con la primera versión ya construida:

> te paso la docu del backend: https://cliponomicon-developv2.luigifun.es/api/docs

El backend 1.2.0 ya tiene el carrusel del día y el visto. Propuesto a vexo, y dado el adelante:

- **El contrato se actualiza antes, en su propia MR**, `chore/contrato-2026-12-23`; la Home se
  conecta cuando se mergee.
- **«Marcar todos como vistos» pide confirmación, sin «Deshacer»:** el backend solo dice cuántos
  ha marcado y desmarca de uno en uno; con unos 1.200 clips serían 1.200 peticiones.
- **La card pierde el candado de «Solo registrados»:** el listado ya no trae ese dato.

vexo, 2026-12-23, tras mirar la versión conectada al backend:

> me parece todo bien, en un futuro alomejor cambio algunos estilos o colores pero asi esta bien

Por eso los tests comprueban lo que hace cada pieza y nunca una clase ni un color.

## Cambios

| Cambio | Pieza | Estado |
|---|---|---|
| `src/features/home/` con `AGENTS.md`, `index.ts` y `HomePage`; la ruta `/` solo la monta | La página | APROBADA |
| Tokens del canvas, Inter y modo de ejemplo | Todas | APROBADA |
| Card, rejilla de 8 y sus datos | Card de clip | APROBADA |
| Carrusel | Clips del día | APROBADA |
| Barra superior, lateral, carril y barra inferior | Navegación | APROBADA |
| Las tres secciones, el botón final y las páginas provisionales | Clips del día, Recomendados, Recientes, Botón | APROBADA |
| Pasar Clips del día y Recomendados al cliente generado y borrar `proposed.ts` | Clips del día, Recomendados | APROBADA |
| Confirmación en lugar de «Deshacer» | Recomendados | APROBADA |
| Quitar el candado | Card de clip | APROBADA |

## Dónde está

- **Lo último:** todo aprobado y con sus tests. Lo que depende del CSS (plegar en móvil, la barra
  lateral, el menú ⋮) lo prueba Playwright; el resto, Vitest.
- **Sin probar:** clips reales. La instancia de desarrollo no tenía ninguno público el 2026-12-23.
- **Qué viene, en otras ramas:** el login, sin el que Recomendados no se ve en una instancia real, y
  la Biblioteca.

## Preguntas abiertas

Ninguna propia de la ronda; las de la pantalla están en el [README](../../README.md).
