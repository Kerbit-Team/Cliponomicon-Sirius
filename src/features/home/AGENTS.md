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
- **La ruta precarga Recientes** (`src/routes/index.tsx`); el botón a la Biblioteca saca su
  número de esa misma petición.

## Depende del backend

Clips del día (RNF-07) y Recomendados (RF-02, RNF-02) enseñan un placeholder mientras su endpoint
esté apagado en `shared/api/proposed.ts`; encenderlo ahí es lo único que hace falta. Recomendados
sale entonces solo con sesión; el placeholder, siempre. Recientes ya usa el listado real.
