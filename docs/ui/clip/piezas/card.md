# Card

**Estado:** PENDIENTE de construir; diseño aprobado el 2026-12-28. · **Se construye en:**
`src/features/clips/`, que monta `player`, `reactions` y `comments` por su `index.ts`

La caja flotante sobre el listado: cuánto mide, cómo se abre y se cierra, y cómo se pasa de un clip
a otro. Por debajo de 1024 px de ancho la vista es la de [móvil](movil.md).

## Medidas

- **Card:** `min((100vh − 80px) × 21/9, 100vw − 80px, 2520px)` de ancho, y el alto que dé 21:9.
  Así queda un margen de 40 px como mínimo y un clip de 1080p no se amplía.
- **Panel:** `max(320px, 23,81 %)` del ancho de la card, que es lo que le sobra a un 16:9 dentro de
  un 21:9. Es una medida relativa a la card (`cqw`), no a la ventana.
- **Vídeo:** ocupa el resto, centrado y entero (`object-fit: contain`), con fondo negro.
- **Radio de 16 px.** Detrás, el listado difuminado (6 px) y oscurecido (60 %).
- **Al ocultar o mostrar el panel** cambia su ancho en 250 ms. No se anima al abrir la card, ni con
  `prefers-reduced-motion`.

| Clip | Panel abierto | Panel oculto |
|---|---|---|
| 16:9 | Llena su hueco, sin bandas | Centrado, con bandas a los lados |
| 21:9 | Entero, con bandas arriba y abajo | Llena la card |
| 4:3, o sin proporción | Centrado, con bandas a los lados | Igual, con más banda |

## Abrir y cerrar

- **Se abre desde un listado** y el listado sigue montado detrás, sin perder su posición ni sus
  filtros. Abrirla añade una entrada al historial.
- **Se cierra** con su botón, con Esc, pulsando fuera o con *atrás*, y las cuatro hacen lo mismo:
  volver al mismo punto del listado, con el foco en la miniatura desde la que se abrió.
- **Las flechas sustituyen esa entrada, no añaden otra** (`replace`). Después de ver diez clips
  seguidos, un solo *atrás* cierra la card.
- **Recargar, o llegar por un enlace, enseña la página completa del clip**, no la card. El router
  guarda en el historial que aquello era una card, y ese dato sobrevive a la recarga: con
  [*route masking*](https://tanstack.com/router/latest/docs/framework/react/guide/route-masking)
  hay que activar `unmaskOnReload`, que viene apagado.
- **Esc cierra primero lo de dentro**, por este orden: menú o selector, edición de un comentario,
  card.
- **Es un diálogo modal** con el título del clip como nombre accesible, y el foco no sale de él.
- **El panel empieza abierto.** Ocultarlo se recuerda en ese navegador con `usePreference`.
- **Abrir un clip lo marca como visto** si hay sesión (RF-02).

## Flechas de anterior y siguiente

- **Recorren el listado desde el que se abrió la card**, con sus filtros y su orden. En la Home,
  cada sección es su propio listado.
- **En los extremos no hay flecha**: ni antes del primero ni después del último. No dan la vuelta.
- **El último cargado no es el último del listado:** si quedan páginas, la flecha sigue ahí y la
  página siguiente se pide al llegar a él, sin esperar a que se pulse.
- **La lista se queda como estaba al abrir la card.** Al ver un clip deja de estar «sin ver», y si
  el listado se rehace con ese filtro, el clip desaparece y las flechas pierden su sitio.
- **Pasar de clip** lo arranca desde el principio, sube el panel arriba y recoge los textos
  desplegados. El panel sigue abierto u oculto, como estuviera.
- **Al desaparecer la flecha que tenía el foco**, el foco pasa a reproducir. Si se pierde, el
  teclado deja de responder dentro de la card.
- En la página completa no hay flechas: no viene de ningún listado.

## Avisos que ocupan toda la card

Sin vídeo no hay panel, ni título ni autor: un clip privado no enseña nada de sí mismo.

| Caso | Aviso | Botón |
|---|---|---|
| Privado, sin sesión | Este clip es privado. Inicia sesión para saber si puedes verlo. | Iniciar sesión |
| Privado, sin permiso | No tienes permiso para ver este clip. Pide acceso a quien te ha pasado el enlace. | Cerrar |
| Borrado o mal copiado | Este clip no existe. Puede que lo hayan borrado o que el enlace esté incompleto. | Cerrar |

Si el backend responde lo mismo a los dos últimos, se usa el tercero para ambos.

## Colores

Los de la Home. Casi todos son ya tokens en la rama `ui/home-esqueleto`, sin mergear el 2026-12-28;
los que no tienen nombre se preguntan antes de crearlos.

| Uso | Color | Token |
|---|---|---|
| Fondo de la app, y de la vista en móvil | `#05000c` | `canvas` |
| Panel | `#18181b` | `surface` |
| Campos, botones y menús | `#232327` | `surface-raised` |
| Líneas, y fondo al pasar el ratón | `#2e2e34` | `line` |
| Bordes de menús y botones | `#3f3f46` | falta |
| Texto · secundario · apagado | `#f4f4f5` · `#d4d4d8` · `#a1a1aa` | `content` · falta · `content-muted` |
| Botón principal · progreso y bordes activos | `#6d28d9` · `#8b5cf6` | `accent-strong` · `accent` |
| Iconos marcados y foco · enlaces | `#a78bfa` · `#c4b5fd` | `accent-icon` · `accent-text` |
| Reacción propia, fondo | `#2e1065` | falta |
| Borrar · texto de un error | `#f87171` · `#fca5a5` | `danger` · falta |

## Tests

- Con las flechas: primero, uno de en medio, último, último cargado con más páginas, y un clip que
  sale del listado al marcarse como visto.
- *Atrás* después de pasar tres clips cierra la card y deja el listado donde estaba.
- Recargar `/clip/:id` enseña la página completa.
- El orden de Esc, y que el foco vuelve a la miniatura.
