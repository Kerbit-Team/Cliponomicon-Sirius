# Vista de clip

**Estado:** diseño aprobado por raider el 2026-12-28; sin código. Para construirla se lee el fichero
de cada [pieza](#piezas). · **Ruta:** `/clip/:id`, como card flotante
sobre el listado

## El encargo

raider, 2026-12-28:

> El panel ira al lado como ahora. Con un boton para ocultarlo y que los videos de 16:9 queden
> centrados y que los 21:9 ocupen toda la card, de normal el panel estara desplegado. Los
> comentarios se ven siempre y en movil se seguiria el diseño de youtube. Video arriba centrado,
> comentarios debajo con scroll vertical. Si el mobil se pone en horizontal pues el video centrado
> que ocupe toda la pantalla y al hacer scroll aparece el resto. Al terminar el clip se para. La
> gestion va en una pestaña aparte accesible desde la card por un boton solo visible por el
> propietario.

Requisitos, en Outline: RF-03, RF-06.1, RF-06.2 y RF-10 de *Solución Técnica*, y RF-03 (vista de
clip) de *[Cliponomicon analisis v1?]*. RF-12 y RNF-11 van en la página de gestión.

**Diseño:** [Cliponomicon — Vista de clip](https://claude.ai/artifact/EsmAb6jQshgxxavRBcipVr),
canvas de Claude Design con la card en escritorio, el móvil, los textos de longitud máxima y los
estados del panel y del vídeo. La paleta y la tipografía son las de la [Home](../home/README.md).
Lo que raider pidió en cada vuelta está en la
[ronda de diseño](rondas/archive/2026-12-28-diseno.md).

**La ronda siguiente es la página completa del clip** (RF-10), donde caen los enlaces y las
recargas. Sin ella un enlace no tiene adónde llegar, así que conviene construirla a la vez que la
card. **La página de gestión** es otra ronda; aquí solo está el botón.

## Piezas

Cada fichero dice cómo se comporta la pieza, qué datos usa, sus medidas y los tests que lleva.

| Pieza | Qué es | Estado |
|---|---|---|
| [Card](piezas/card.md) | La caja sobre el listado: medidas, abrir, cerrar, flechas y colores | PENDIENTE |
| [Reproductor](piezas/reproductor.md) | El vídeo, su arranque, sus controles y sus avisos | PENDIENTE |
| [Panel](piezas/panel.md) | Autor, textos, categorías, acciones y reacciones (RF-06.1) | PENDIENTE |
| [Comentarios](piezas/comentarios.md) | La lista, escribir, editar y emojis (RF-06.2) | PENDIENTE |
| [Móvil](piezas/movil.md) | La misma vista entre las barras de la app; horizontal y teclado | PENDIENTE |

## La disposición

- **La card es siempre 21:9**, sobre el listado oscurecido. El panel mide lo que le sobra a un 16:9:
  con él abierto, un 16:9 llena su hueco sin bandas; sin él, un 21:9 llena la card. Tres de cada
  cuatro clips son 16:9 y casi todos los demás, 21:9.
- **El vídeo** lleva los controles abajo y las flechas a los lados. Al terminar se para.
- **El panel, de arriba abajo:** autor y fecha, con los botones de abrir la página del clip, ocultar
  el panel y cerrar; título y descripción; categorías, etiquetas y «Editado»; favorito, visto,
  copiar enlace y «Gestionar»; reacciones, y comentarios. La cabecera y el campo para escribir no se
  mueven.
- **Móvil en vertical:** las barras de la app siempre a la vista, el vídeo fijo bajo la de arriba y
  lo demás debajo, con el campo para escribir justo tras el título «Comentarios».
- **Móvil en horizontal:** el vídeo ocupa la pantalla, y al bajar aparece el resto. La pantalla
  completa es siempre horizontal.
- **Los avisos del vídeo** salen en su hueco, con el panel al lado. Los de un clip privado o que no
  existe ocupan toda la card, sin panel.

## Cómo llegar

La ruta `/clip/:id`, abierta desde la Home o la Biblioteca. Para lo que el backend aún no da
([backend.md](../../notes/backend.md)) se trabajará con MSW, en el modo de ejemplo que trae la rama
`ui/home-esqueleto`. En el canvas, los tweaks de «16:9 con panel» cambian el clip (hay uno con los
textos al máximo), ocultan el panel, quitan la sesión y enseñan lo que ve un administrador. Hay
láminas con los estados del panel y del vídeo.

## Decidido y descartado

- **2026-12-28 — Sugerir etiquetas y MultiPOV en la card:** fuera por ahora. (raider)
- **2026-12-28 — Gestionar el clip dentro de la card, en una pestaña:** descartado; tiene su
  propia página, y la card solo lleva el botón. (raider)
- **2026-12-28 — El botón «Gestionar» solo para quien subió el clip:** lo ve quien pueda editar,
  también un administrador. (raider)
- **2026-12-28 — Repetir el clip al terminar, o pasar al siguiente:** descartado, se para. (raider)
- **2026-12-28 — Panel abierto cada vez que se abre un clip:** descartado; se queda como se dejó
  la última vez en ese navegador. (raider)
- **2026-12-28 — Editar un comentario en el campo de abajo:** sustituido por editarlo en su
  sitio, como en Discord. (raider)
- **2026-12-28 — «Comentario borrado» en el hueco de uno borrado:** descartado; desaparece como si
  no hubiera existido. (raider)
- **2026-12-28 — Clip a pantalla completa en móvil vertical, sin las barras de la app:**
  descartado; las dos barras se ven siempre. (raider)
- **2026-12-28 — Campo para escribir fijo abajo en móvil:** pasa a estar bajo el título
  «Comentarios», antes de la lista. (raider)
- **2026-12-28 — Pantalla completa en vertical en móvil:** no existe; el botón pasa directamente a
  horizontal. (raider)
- **2026-12-28 — Las trece propuestas del
  [repaso](rondas/archive/2026-12-28-diseno.md#repaso-de-cabos-sueltos):** aprobadas. Con ellas se
  descarta que las flechas den la vuelta, que un enlace arranque solo, los comentarios más antiguos
  primero en móvil y la vista previa de enlaces. (raider)
- **2026-12-28 — Lo que puso el agente sin que nadie lo pidiera:** aprobado con el resto del diseño
  (raider):
  - La card 21:9 con un máximo de 1080 px de alto, y el ancho del panel que sale de ella.
  - Visto y copiar enlace, solo con icono; Descargar, dentro de los ajustes del vídeo.
  - El corte de 1024 px entre la card y la vista de móvil, que incluye las tablets en vertical. Ahí
    no hay botón para abrir la página del clip, y «Inicio» sigue marcado en la barra.
  - La confirmación al borrar un comentario; en escritorio, Intro envía y Mayúsculas+Intro salta de
    línea; los comentarios se cortan en cinco líneas.
  - Seis reacciones a la vista antes del «+N», con las propias siempre entre ellas.
  - En la Home, las flechas recorren solo la sección desde la que se abrió el clip.
  - Los avisos de fallo al guardar una edición, al borrar y al cargar más comentarios, que están
    escritos en su pieza y no dibujados.

## Esperando a que se mire

Nada.

## Preguntas abiertas

De diseño, ninguna. Las del backend están en su [tabla](../../notes/backend.md), y ninguna impide
empezar: cada pieza dice qué se hace mientras tanto.
