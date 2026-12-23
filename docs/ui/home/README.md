# Home

**Estado:** diseño en el canvas, sexta vuelta aplicada; falta que la mire raider y comentarla
con el equipo ([ronda de diseño](rondas/2026-12-13-diseno.md)). La primera versión en código está
construida y espera a que la mire vexo ([ronda](rondas/2026-12-16-esqueleto.md)).
· **Ruta:** `/`

## El encargo

raider, 2026-12-13:

> Quiero crear el diseño para la Home. […] la actual tiene unos colores y fondo cuestionables para
> una app de ver videos. […] La idea es que el Videos actual se cambio por una Home como landing
> page cuando se entra y una biblioteca donde alli se encuentre todos los videos. Coje referencia
> de buenas practicas de diseño youtube seria una buena referencia y mantener que el diseño se vea
> bien en mobil es esencial tambien.

Requisitos: RF-01 y RF-02 de *[Cliponomicon analisis v1?]*, en Outline, escrito el mismo día;
RNF-07 (carrusel diario), RF-02 y RNF-02 (visto y no visto) de *Solución Técnica*.

**Diseño:** [Cliponomicon — Home y Biblioteca](https://claude.ai/artifact/Bgoxfq8BeTQ4EugScCFyJH),
canvas de Claude Design con la Home, la [Biblioteca](../biblioteca/README.md) y sus piezas.

Las preguntas de la primera vuelta y lo que raider pidió en cada vuelta sobre el canvas, citado
y con sus respuestas, están en la [ronda de diseño](rondas/2026-12-13-diseno.md).

## Piezas

| Pieza | Qué es | Estado |
|---|---|---|
| Clips del día | Los cinco clips públicos del día (RNF-07), en carrusel | EN CURSO |
| Recomendados | Ocho clips sin ver, los de más favoritos primero, con «Marcar todos como vistos» | EN CURSO |
| Recientes | Los ocho últimos clips | EN CURSO |
| Botón a la Biblioteca | Al final de la Home, fuera de las filas; sale siempre | EN CURSO |
| Card de clip | La card de RF-02, la misma que en la Biblioteca | EN CURSO |
| Navegación | Barra superior, barra lateral, carril de iconos y barra inferior | EN CURSO |

## La disposición

- **Nada se desplaza de lado:** en escritorio, filas completas; en móvil, uno debajo de otro.
- **Ocho clips por sección en cualquier pantalla:** Recomendados y Recientes enseñan siempre 8,
  sin número junto al título. Las columnas son divisores de 8 para no dejar filas a medias (8×1
  en ultrawide, 4×2 en 1080p y 1440, 2×4 en tablet, 1×8 en móvil), con cards de 260 px como
  mínimo: cambia el tamaño de la card, no cuántas hay.
- **Escritorio, desde 1280 px:** barra superior con el logo de la web actual en morado,
  búsqueda, Subir, campana y avatar; barra lateral de 240 px. En el contenido:
  - **Clips del día:** uno en el centro, con título, `@usuario · fecha · juego` y duración, y
    los otros cuatro detrás, difuminados y opacos; flechas a los lados, y pulsar uno lo trae
    al centro. El central mide la mitad de la fila, hasta 800 px; en pantallas más anchas, los
    de detrás se separan hasta los bordes, con huecos iguales.
  - **Recomendados**, con «Marcar todos como vistos» junto al título, y **Recientes**: siempre
    desplegadas.
  - **Botón «Ver los 1.210 clips en la Biblioteca»** al final, aparte.
- **La card:** marcas cuadradas oscuras arriba a la izquierda, con el icono en morado (ojo,
  vista; tijeras, editada); debajo, título, `@usuario · fecha` y el juego, portada a la izquierda.
- **De 768 a 1279 px:** la barra lateral pasa a carril de iconos (Inicio, Biblioteca, Explorar,
  Tú); ☰ abre la barra completa.
- **Móvil, por debajo de 768 px:** barras superior e inferior fijas. El título de cada sección
  se pega bajo la barra superior hasta que llega la siguiente, con lo que hace falta para usarla:
  nombre y, en Recomendados, «Marcar todos como vistos». Clips del día es el carrusel.
  Recomendados y Recientes empiezan desplegados, con sus 8 clips en una columna; la flecha del
  título los pliega a uno. Al final, el botón a la Biblioteca.
- **Sin sesión:** no hay Recomendados ni grupo «Tú»; el avatar es «Iniciar sesión».

## Cómo llegar

La ruta `/`, con el modo de ejemplo encendido
([environment.md](../../rules/environment.md#el-modo-de-ejemplo)). Del backend solo existe lo que
necesita Recientes; Clips del día y Recomendados enseñan un placeholder hasta que llegue su
endpoint ([backend.md](../../notes/backend.md)).

## Decidido y descartado

- **2026-12-13 — Fondo con remolinos morados, degradado rosa en la navegación y verde neón en
  usuarios y estrellas** (frontend anterior): descartados, compiten con las miniaturas. (raider)
- **2026-12-13 — Filas «Más populares», «Por categoría» y «Clipeadores destacados»:** no entran
  en la Home por ahora. (raider)
- **2026-12-13 — Logo nuevo (un play en un cuadrado violeta):** descartado, se parecía al de
  YouTube; se mantiene el de la web actual. (raider)
- **2026-12-13 — Clips del día como clip grande con la lista de los cinco al lado:** sustituido
  por el carrusel al estilo Twitch. (raider)
- **2026-12-13 — Marca «Sin ver» en los clips no vistos:** sustituida por un icono de ojo en los
  ya vistos, que ocupa menos miniatura; «Editado» pasa también a icono. (raider)
- **2026-12-13 — Texto de la card con el juego en segunda línea:** ahora es título,
  `@usuario · fecha` y el juego. (raider)
- **2026-12-13 — Recientes con un número fijo de clips:** dejaba la última fila a medias según
  el ancho; ahora son siempre dos filas completas. (raider)
- **2026-12-13 — Botón a la Biblioteca dentro de Recientes, y enlace en su cabecera:** pasa a ser
  un solo botón al final, que no depende de ninguna fila. (raider)
- **2026-12-13 — Descripción de Clips del día, botón «Reproducir» y etiqueta «Clip n de 5»:**
  quitados. (raider)
- **2026-12-13 — Estantería de clips sin ver con scroll lateral:** pasa a dos filas en escritorio
  y a una columna en móvil; la gente apenas se desplaza de lado. (raider)
- **2026-12-13 — Nombre «Sin ver para ti»:** pasa a «Recomendados». (raider)
- **2026-12-13 — Marcas y logo en blanco:** pasan a morado; las marcas casi no se veían. (raider)
- **2026-12-13 — En móvil, cuatro clips seguidos por sección y «Ver todos»:** había que bajar
  por todos para llegar a la siguiente; ahora uno y una flecha que despliega. (raider)
- **2026-12-13 — Clips de detrás del carrusel semitransparentes:** pasan a opacos. (raider)
- **2026-12-13 — Carrusel a todo el ancho:** en una ultrawide el clip central medía unos 1.570 px
  y la miniatura se pixelaba; ahora no pasa de 800 px. (raider)
- **2026-12-13 — En móvil, secciones plegadas al entrar:** empiezan desplegadas. (raider)
- **2026-12-13 — Carrusel de 1.600 px como máximo, centrado:** en pantallas anchas dejaba franjas
  vacías; ahora llena la fila y los clips se separan, con el central aún en 800 px. (raider)
- **2026-12-13 — Recomendados y Recientes en dos filas según el ancho:** el número de clips
  cambiaba con la pantalla; ahora son 8 fijos y cambian las columnas. (raider)
- **2026-12-13 — 12 clips por sección, en 6, 4, 3 o 2 columnas:** descartado; en móvil son más de
  los 8–10 pedidos. (raider)
- **2026-12-13 — Una fila con flechas, como Twitch:** descartada; choca con la norma de no
  desplazar de lado, y casi nadie pasa de la primera página. (raider)
- **2026-12-13 — Número de clips junto al título:** no cuadraba con lo que se veía (10 en
  Recomendados con 8 a la vista, 1.210 en Recientes de móvil); se quita. (raider)
- **2026-12-13 — «Ver todos» en Recomendados de escritorio:** sobra, en escritorio las secciones
  están siempre desplegadas. (raider)
- **2026-12-13 — Recientes en móvil cargando más al bajar:** ahora son 8, como en escritorio.
  (raider)

- **2026-12-23 — Recomendados con los más favoritos de toda la colección, vistos o no:**
  descartado; siguen siendo los no vistos, con los de más favoritos primero. (vexo)
- **2026-12-23 — Clips del día elegidos en el navegador:** descartado, los elige el backend. (vexo)
- **2026-12-23 — «Deshacer» tras marcar todos como vistos:** pasa a pedir confirmación antes; el
  backend no dice qué clips ha marcado. (vexo)
- **2026-12-23 — Candado de «Solo registrados» en la card:** se quita, el listado ya no lo trae. (vexo)

## Esperando a que se mire

- **La primera versión en código, entera** (2026-12-23): las seis piezas y los placeholders.
- **A 1280 px con la barra lateral abierta caben 2 columnas**, no 4: el contenido mide 976 px y la
  card, 260 como mínimo. Al plegar la barra son 4.
- **Fondo #05000C, en prueba** (antes #0f0f11); las superficies siguen en gris neutro.
- Copiar enlace, favorito y marcar como visto pasan de la card a un menú ⋮; la card deja de
  enseñar el recuento de favoritos (★).
- Campana en la barra superior para las sugerencias de etiquetas (RF-06 del análisis).
- Al pasar el ratón por la card, vista previa muda con su barra de progreso. Tipografía Inter.
- En móvil, Clips del día enseña solo los dos vecinos del central: los otros dos no caben.
- Con menos de 8 clips sin ver, Recomendados enseña los que haya, aunque la última fila quede a
  medias: así el número no depende de la pantalla.
- En el menú ⋮ de un clip visto, «Marcar como no visto».
- El morado del logo es el acento (#8b5cf6) y el de las marcas, #a78bfa.

## Preguntas abiertas

- ¿El canvas de Claude Design pasa a ser el diseño de referencia en lugar del de Penpot que
  nombra [docs/ui/README.md](../README.md)? Si es que sí, ese cambio va en su propia MR `docs/`.
- ¿Qué pasa con Clips del día si hay menos de cinco clips públicos? *Solución Técnica* lo deja
  sin definir (RNF-07); es una decisión del backend.
