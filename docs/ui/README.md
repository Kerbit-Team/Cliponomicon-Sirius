# Trabajo de interfaz

Se lee antes de tocar una pantalla, un modal o un componente visual. **La interfaz se itera, no
se planifica**: una pregunta sobre cómo debe verse algo no se resuelve hablando, sino con un
cambio pequeño que mirar. Tiene 150 líneas como máximo, como las reglas.

## Una carpeta viva por pantalla

`docs/ui/<pantalla>/` nace con la primera ronda de esa pantalla y no se archiva nunca:

```
<pantalla>/
├── README.md            la pantalla entera; lo que lee toda sesión
├── piezas/<pieza>.md    una por pieza, cuando la pieza tiene historia propia
└── rondas/
    ├── AAAA-MM-DD-<nombre>.md   la ronda en curso; su rama la nombra
    └── archive/                 rondas terminadas, movidas en la MR que las mergea
```

**README de la pantalla:**

```markdown
# <Pantalla>

**Estado:** dónde está, lo primero que se lee. · **Ruta:** `/...`

## El encargo                — las palabras de quien la pidió, con fecha; requisitos (RF-xx)
## Piezas                    — Pieza / Qué es / Estado
## La disposición            — qué va dónde en escritorio, tablet y móvil
## Cómo llegar               — la ruta y los datos que hacen falta (instancia, handler de MSW)
## Decidido y descartado     — cada aspecto probado y rechazado, con su motivo
## Esperando a que se mire   — cambios hechos que aún no ha visto quien conduce
## Preguntas abiertas
```

**Doc de ronda:**

```markdown
# <Ronda> — <pantalla>

**Estado:** el cambio en curso y qué espera a una persona · **Rama:** `ui/<pantalla>-<ronda>`
**Conduce:** <quién>

## El encargo        — lo pedido, citado y con fecha; cada pregunta hecha y su respuesta
## Cambios           — Cambio / Pieza / Estado, en el orden en que se construyen
## Dónde está        — lo último que se probó, qué dijo quien conduce, qué viene después
## Preguntas abiertas
```

- ***Decidido y descartado* solo crece.** Es lo que evita que el agente, o el de la otra
  persona, vuelva a proponer algo que ya se rechazó, después de un `/clear`.
- **Lo que describe cómo se ve se reescribe**, no crece como un diario.
- **Estados fijos**: `PENDIENTE` · `EN CURSO` · `APROBADA` (quien conduce dijo que vale y sus
  tests están escritos) · `ENTREGADA (AAAA-MM-DD)`.

## El bucle

1. **Una rama por ronda, `ui/<pantalla>-<ronda>`.** La ronda empieza con las preguntas
   ([questions.md](../rules/questions.md)) y después su doc, que es el primer commit.
2. **Haz un cambio pequeño y di cómo verlo**: la ruta y, si hace falta, el estado de datos.
3. **Compruébalo tú antes de entregarlo** con la lista de abajo: `./run shot <ruta>` saca
   capturas a 1920, 1280 y 390 px en `test-results/shots/`, y se miran; `--mock session` las saca
   con [datos de ejemplo](../rules/environment.md#el-modo-de-ejemplo). El tiempo de la persona
   va al gusto, no a «se sale de la pantalla». Lo que no se pudo mirar se dice.
4. **La persona mira y responde.** Anota la respuesta en el mismo turno: lo nuevo en *El
   encargo*, lo sustituido en *Decidido y descartado* con su motivo, y *Dónde está*.
5. **Commit con libertad**: cada commit es un punto al que volver.
6. **Cuando quien conduce dice que una pieza vale**, escribe sus tests en esa sesión y márcala
   `APROBADA`.
7. **Cuando dice que la ronda está lista**, sigue el flujo normal de
   [merge request](../rules/merge-requests.md). La MR mueve el doc a `rondas/archive/`.

`/clear` cuando el doc de ronda diga dónde están las cosas: la sesión siguiente empieza desde él.

## Antes de entregar una pieza

- **Tres anchos**: 1920, 1280 y 390 px. La barra lateral pasa a carril de iconos y luego a barra
  inferior; nada queda inalcanzable en móvil (en el frontend anterior, la subida desaparecía).
- **En móvil en vertical, la cabecera y la barra inferior de navegación se ven siempre** (raider,
  2026-12-28): en cualquier pantalla, también con un clip abierto, y sin esconderse al bajar. Son
  la forma de moverse por la app. En horizontal no hace falta que salgan, y el teclado tapa la
  inferior mientras se escribe.
- **Los cuatro estados**: cargando, vacío, error y con datos.
- **El caso límite se monta, no se espera a encontrarlo**: un título de 255 caracteres, un
  nombre de usuario largo, cero clips, mil clips, una miniatura que no carga, un clip sin
  procesar, un clip sin permiso.
- **Teclado**: todo se alcanza con Tab en un orden con sentido, el foco se ve, Escape cierra un
  modal y devuelve el foco a donde estaba.
- **Accesibilidad**: los controles tienen nombre accesible (desde el diccionario), las imágenes
  con significado tienen texto alternativo, el contraste del texto se sostiene sobre el fondo.
- **Tokens**: ningún color, radio o espaciado escrito a mano.
- **Textos**: todos son claves; ninguno se corta ni rompe la caja con un 40 % más de longitud.
- **Movimiento**: respeta `prefers-reduced-motion`.
- **Nada se desplaza de lado** (raider, 2026-12-13). En escritorio, el contenido va en filas
  completas; en móvil, uno debajo de otro, o en un carrusel con flechas si son pocos elementos
  del mismo tipo. Una barra de chips enseña los que caben en una línea, y el resto va a otro
  sitio (un panel). Motivo: la gente espera bajar, no ir de lado. En las pruebas de NN/g, las
  flechas a menudo pasaban desapercibidas
  ([artículo](https://www.nngroup.com/articles/horizontal-scrolling/)), y nadie se desplazó de
  lado: el borde derecho de la pantalla es una barrera casi infranqueable, mientras que el de
  abajo solo frena el desplazamiento
  ([artículo](https://www.nngroup.com/articles/horizontal-attention-leans-left/)). En las de
  Baymard, una zona con scroll lateral se comía el gesto de bajar por la página
  ([artículo](https://baymard.com/research-articles/mobile-app-ux-trends)).

## Lo que se conserva del frontend anterior

Su diseño es el punto de partida mientras no haya uno nuevo en Penpot: barra lateral con
navegación y subida, barra superior con búsqueda y orden, tema oscuro, rejilla de cards con
miniatura, duración, título, categoría, autor y fecha, y reproductor en modal con el panel de
información al lado. De la subida: el título se rellena con el nombre del fichero, la vista
previa respeta la proporción real del vídeo, y un error devuelve al formulario sin perder datos.

Un diseño de Penpot, cuando lo haya, manda sobre esto: se enlaza en *El encargo* de la pantalla.

## Trampas ya vistas

Se añaden aquí, en la sesión en que aparecen, las de interfaz. Las generales van a
[mistakes.md](../rules/mistakes.md).

- **Un `z-index` dentro de una pieza tapa lo que está fuera de ella** (2026-12-23): los clips del
  carrusel escondían el aviso «Muy pronto». La pieza que apila cosas dentro lleva `isolate`.
- **`toBeVisible()` de Playwright no ve que algo esté tapado** (2026-12-23): eso lo comprueba
  `click({ trial: true })`.
- **Un `role="status"` dentro de un botón lo deja sin nombre accesible** (2026-12-23): va al lado.
