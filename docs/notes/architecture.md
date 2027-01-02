# Arquitectura de Sirius

El modelo del frontend y el porqué de cada pieza. Se lee antes de añadir una dependencia, una
carpeta o una capa. La descripción de equipo (backend, pipelines, despliegue) vive en Outline,
documento *Architecture*; esto es el detalle que el agente necesita para trabajar aquí.

**Comprobado el 2026-11-27.** Las versiones y el estado de mantenimiento de las librerías son de
esa fecha; una decisión que dependa de ellos se vuelve a comprobar, no se cita de aquí.

## Qué es

Una SPA sin renderizado en servidor: no hace falta SEO. Lo único que necesita servidor son los
embeds de Discord, que resuelven nginx y el backend. La misma imagen sirve para cualquier
instancia, porque su configuración se genera al arrancar el contenedor (`/config.js`), no al
compilar.

## Stack

| Pieza | Para qué | Por qué esta |
|---|---|---|
| Vite 8 | Desarrollo y compilación | Mantenida por un equipo; Rolldown es su único empaquetador |
| React 19 + TypeScript 6 | Interfaz con tipos | TypeScript 7 es estable, pero typescript-eslint aún no lo soporta; se sube cuando lo haga |
| TanStack Router | Rutas con parámetros de búsqueda tipados | Los filtros viven en la URL y se validan |
| TanStack Query | Estado del servidor, caché, scroll infinito | Sustituye a cualquier store global para datos remotos |
| Orval | Cliente de la API generado desde OpenAPI | El generador mejor mantenido; `openapi-typescript` anunció su fin en 2026-09 |
| Tailwind 4 + shadcn/ui sobre Base UI | Estilos y componentes accesibles | shadcn copia el código al repo; Base UI es su opción por defecto y Radix depende de una persona. Trae `cn`, `class-variance-authority` y `tw-animate-css` (raider, 2026-12-25). Cómo se añade uno: [ui/](../../src/shared/ui/AGENTS.md) |
| Inter, desde `@fontsource-variable/inter` | Tipografía | La sirve la propia instancia: nadie avisa a Google de cada visita (vexo, 2026-12-23) |
| zod 4 | Validar lo que llega de fuera | Lo aceptan Orval y TanStack Router |
| ESLint + Prettier | Lint y formato | Tienen las reglas de hooks y los plugins de TanStack |
| Vitest, Testing Library, MSW, Playwright | Tests | Ver [code.md](../rules/code.md) |
| pnpm | Paquetes | Retrasa un día las versiones nuevas y bloquea scripts de instalación |

## Lo que se escribe aquí en vez de instalarse

Decisión del 2026-11-27: lo pequeño o lo que una librería hace peor que nuestro caso, es código
propio. Cada pieza vive en su funcionalidad y lleva sus tests.

| Pieza | En vez de | Motivo |
|---|---|---|
| Reproductor sobre `<video>` nativo | Vidstack (deprecado), Video.js 10 (recién salido) | El backend sirve MP4 progresivo, sin HLS. MultiPOV necesita control directo de varios elementos y de Web Audio |
| Selector de emojis | emoji-mart (abandonado, sin React 19) | Rejilla, búsqueda y categorías sobre `emojibase-data`, que solo trae datos y se sirve desde la instancia |
| Lienzo de MultiPOV | react-grid-layout, dnd-kit | Arrastrar y redimensionar rectángulos con pointer events. **Se confirma en la prueba de concepto**; si se complica, se reevalúa react-grid-layout |
| Diccionario de textos | una librería de i18n | Un idioma, claves tipadas e interpolación caben en un fichero |
| Preferencias y estado global | una librería de estado | `usePreference` sobre `localStorage`; lo demás es Query o la URL |
| Formularios | una librería de formularios | Son pocos; acciones de formulario de React 19 y zod |

`emojibase-data` se añade cuando se construyan las reacciones, no antes.

## Capas

```
src/
  app/        arranque, providers, router y cliente de Query
  routes/     rutas de TanStack Router, basadas en ficheros
  features/   una carpeta por funcionalidad, con su AGENTS.md
  shared/
    api/      cliente generado y envoltorio de fetch
    config/   configuración de runtime (/config.js), validada
    i18n/     diccionario de textos
    lib/      utilidades y hooks sin dominio
    styles/   tokens y Tailwind
    ui/       componentes de shadcn
  test/       preparación de los tests, renderAtHome para montar un componente con enlaces o
              datos, y mocks/, los datos de ejemplo de tests y desarrollo
tests/e2e/    Playwright
```

- **`routes` → `features` → `shared`, y nunca al revés.** `app` monta todo y no contiene dominio.
- **Una ruta es fina**: valida sus parámetros de búsqueda, declara qué datos precarga y monta
  componentes de una funcionalidad.
- **Una funcionalidad es dueña de su trozo de dominio**: componentes, hooks de datos, lógica y
  tests. Expone lo público por `index.ts`.
- **Entre funcionalidades se importa solo por `index.ts`**, y solo cuando una compone a otra (el
  detalle del clip monta el reproductor y las reacciones). Si dos se necesitan mutuamente, lo
  compartido baja a `shared` o la composición sube a la ruta.
- **`shared` no sabe de dominio.** `shared/api` conoce el contrato; no decide qué se muestra.
- **ESLint impone el sentido de las capas**: `shared` no puede importar de `app`, `features` ni
  `routes`, y `features` no puede importar de `app` ni `routes`.
- **ESLint impone también la puerta `index.ts`**: desde `routes`, `app` u otra funcionalidad solo
  pasa `@/features/<x>`. Dentro de una funcionalidad, sus propios ficheros se importan por ruta
  relativa. Un import relativo de una funcionalidad a las tripas de otra (`../player/usePlayer`
  desde `clips/`) no lo detecta la regla: se cumple a mano y se mira en la revisión.
- **El código generado no se guarda en git**: el árbol de rutas (`src/routeTree.gen.ts`) y el
  cliente de la API (`src/shared/api/generated/`), generado desde `openapi.json`. Los dos se
  regeneran solos antes de `dev`, `typecheck`, `lint`, `test` y `build`, también al construir la
  imagen.

## Dónde vive el estado

| Estado | Vive en | Ejemplo |
|---|---|---|
| Datos del servidor | TanStack Query | listado de clips, reacciones |
| Lo que se puede compartir o deshacer con *atrás* | Parámetros de búsqueda de la ruta | filtros, orden, clip abierto en el modal |
| Preferencia del navegador | `localStorage` con `usePreference` | tamaño de las cards (RNF-08), volumen |
| Sesión | Un módulo de `features/auth`, único dueño del token | ver [backend.md](backend.md) |
| Efímero de una pantalla | `useState` del componente | un desplegable abierto |

## Decisiones de diseño ya tomadas

- **El clip se abre en un modal con URL propia** (`/clip/:id`) desde el listado, y desde ahí se
  pasa a la página completa (RF-10). La página completa no mantiene el scroll infinito.
- **El tamaño de las cards** es una cuadrícula CSS con columnas variables, guardada en
  `localStorage`, y aplica a clips, categorías y clipeadores (RNF-08).
- **Sin permiso se muestra un aviso en el sitio del clip**, también dentro de MultiPOV, donde el
  resto de la composición se sigue viendo (RF-04).
- **MultiPOV es lo más complejo**: su prueba de concepto va pronto.
- **La paleta sale de un solo color**, `--brand`, que cada instancia elige con `SIRIUS_ACCENT_COLOR`
  (raider, 2026-12-25). `app.css` calcula cada tono: conserva su claridad y toma el matiz del color,
  y por eso el texto se lee con cualquiera. Más adelante el color vendrá del backend. Pide Chrome
  119, Firefox 128 o Safari 16.4.
- **Los errores se registran en un solo sitio cada uno**, con `logError`: los de una petición, en
  `query-client.ts`; los de un componente que falla al pintarse, en `main.tsx`. Una pantalla solo
  enseña su aviso.
- **Lo que falla al pintarse no deja la app en blanco**: `ErrorPage` ocupa el sitio de la página y
  las barras siguen. Una página con partes independientes pone además un límite en cada una.

## Contenedor

Un `Dockerfile` por etapas: desarrollo, tests de extremo a extremo, compilación y la imagen
final, que lleva `nginx-unprivileged`, sin Node y sin root. Lo que hace nginx:

| Ruta | Destino |
|---|---|
| `/assets/*` | Estáticos con caché larga |
| `/api/*` | Proxy al backend |
| `/clip/:id` para bots (Discord) | Proxy al endpoint de embed del backend |
| `/config.js` | Configuración de la instancia, sin caché |
| Cualquier otra | `index.html`; el router resuelve la página |

Frontend y API comparten dominio, así que no hay CORS y las cookies son sencillas.
