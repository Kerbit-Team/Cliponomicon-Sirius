# home — notas

La página de entrada, en `/`: las secciones de clips con las que se abre Sirius (Clips del día,
Recomendados, Recientes) y el botón a la Biblioteca. Cómo se ve vive en
[docs/ui/home/](../../../docs/ui/home/README.md); aquí, cómo encaja con el resto.

## Lo que ya está decidido

- **home compone la página; el dominio del clip es de `clips`** (vexo, 2026-12-16). La card, el
  carrusel diario y el visto o no visto se construyen en `clips` y entran aquí por su
  `index.ts`. Aquí vive solo lo que es de la página: qué secciones hay, en qué orden, sus títulos
  y su plegado en móvil. Motivo: `clips` ya es la funcionalidad más grande, y la Biblioteca usa
  las mismas piezas.

## Cómo encaja

- **`HOME_SECTIONS`, en `sections.ts`, es el único sitio que dice qué secciones hay y en qué orden**
  (raider, 2026-12-25). La página y la precarga de la ruta (`prefetchHome`) recorren esa lista. Más
  adelante, una opción del backoffice dirá cuáles se muestran.
- **Cada sección es un componente que se basta solo**: pide sus datos a `clips` y resuelve sus
  estados con `ClipsState`. **Un fallo en una no toca a las demás**, ni el de una petición ni el de
  un clip que no se puede pintar: de lo segundo se ocupa `SectionBoundary`. Al reintentar vuelve a
  pedir los datos de esa sección (`queryKey` en `HOME_SECTIONS`), porque los que la rompieron siguen
  en la caché, y no toca los de las demás.
- **«No hay clips» no es «ninguno está listo»**: el listado trae vídeos sin procesar, y si todos los
  que llegan lo están, `isUnready` lo dice.
- **El `h1` es de la página**, solo para lectores de pantalla: así ninguna sección es
  imprescindible.
- **Ocho clips en cualquier pantalla** (`CLIPS_PER_SECTION`): lo decide esta carpeta y los hooks de
  `clips` reciben el número. `SectionGrid` mide su propio ancho con *container queries*, no el de la
  ventana: plegar la barra lateral cambia las columnas.
- **El botón a la Biblioteca saca su número de la petición de Recientes**, así que los dos piden con
  el mismo `CLIPS_PER_SECTION`.
- **Recomendados solo existe con sesión**: sin ella el backend no sabe qué has visto y responde
  401. Mientras `auth` no inicie sesiones, en una instancia real no sale.
- **«Marcar estos como vistos» marca solo los clips que se ven** (raider y vexo, 2026-12-29). En
  móvil no está con la sección plegada, porque marcaría siete que no se ven.
