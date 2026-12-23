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

- **Cada sección es un componente que se basta solo**: pide sus datos a `clips` y resuelve sus
  cuatro estados con `ClipsState`. Un fallo en una no toca a las demás, y añadir o reordenar
  secciones es cambiar `HomePage`.
- **Ocho clips en cualquier pantalla.** `SectionGrid` mide su propio ancho con *container
  queries*, no el de la ventana: plegar la barra lateral cambia las columnas.
- **La ruta precarga Clips del día y Recientes** (`src/routes/index.tsx`); el botón a la
  Biblioteca saca su número de la petición de Recientes.
- **Recomendados solo existe con sesión**: sin ella el backend no sabe qué has visto y responde
  401. Mientras `auth` no inicie sesiones, en una instancia real no sale.
- **«Marcar todos como vistos» pide confirmación** porque no tiene vuelta atrás: el backend dice
  cuántos ha marcado, no cuáles ([backend.md](../../../docs/notes/backend.md)).
