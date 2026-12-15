# Esqueleto — Home

**Estado:** preguntas respondidas; se crea `src/features/home/` y se monta en `/`, con lo
mismo que enseñaba la ruta. · **Rama:** `ui/home-esqueleto`
**Conduce:** vexo

## El encargo

vexo, 2026-12-16:

> vale, vamos a crear una home, crea la carpeta y un archivo limpio para empezar

Es la primera ronda con código de la Home. El diseño sigue en el canvas, en la
[ronda de diseño](2026-12-13-diseno.md), que espera a que raider lo dé por bueno; esta ronda no
construye nada de él.

Preguntas y respuestas (vexo, 2026-12-16):

- **Dónde vive la Home:** en una funcionalidad propia, `src/features/home/`, que compone la
  página. La card, el carrusel diario y el visto o no visto son de `clips` y entran por su
  `index.ts`; así `clips` no crece con lo que solo es de la Home. Descartado: meterla dentro de
  `clips`.
- **Qué enseña el archivo nuevo:** lo mismo que la ruta de antes, el título de la instancia y
  el aviso de que no hay nada, con sus claves `home.title` y `home.empty`. En pantalla no cambia
  nada. Descartados: una página vacía y los títulos de las secciones del canvas.
- **Quién conduce:** vexo; revisa raider.

## Cambios

| Cambio | Pieza | Estado |
|---|---|---|
| `src/features/home/` con `AGENTS.md`, `index.ts` y `HomePage`; la ruta `/` solo la monta | La página | EN CURSO |

## Dónde está

- **Lo último:** la ronda abre con sus preguntas respondidas; aún no hay código.
- **Qué viene:** crear la carpeta y `HomePage`, montarla en `/` y pasar `./run check` y
  `./run test:e2e`.

## Preguntas abiertas

Ninguna propia de la ronda; las de la pantalla están en el [README](../README.md).
