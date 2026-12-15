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

## Sin construir

Todo: la página solo enseña el título de la instancia y el aviso de que no hay nada. Las piezas
y su estado están en el README de la pantalla.

## Depende del backend

El carrusel diario (RNF-07) y el visto o no visto (RF-02, RNF-02), que alimentan Clips del día y
Recomendados, no existen todavía ([backend.md](../../../docs/notes/backend.md)). Recientes ya se
puede construir con el listado de vídeos.
