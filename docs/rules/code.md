# Reglas de código

Se lee antes de escribir TypeScript, estilos, textos o tests. La raíz enuncia las reglas; aquí
están su detalle y su motivo.

## Dónde va un fichero

- **Dentro de una funcionalidad**, plano mientras quepa: `ClipCard.tsx`, `ClipCard.test.tsx`,
  `useClipFilters.ts`. Se abren subcarpetas (`components/`, `hooks/`) cuando pasa de una docena
  de ficheros, no antes.
- **`index.ts` es la puerta de la funcionalidad**: exporta lo que otras pueden usar. Lo que no
  sale por ahí es privado, y ESLint rechaza el import que se la salta.
- **Algo sube a `src/shared/` cuando lo usa una segunda funcionalidad**, no por si acaso. Sube
  con sus tests y sin saber nada de quien lo usa.
- **Los tests van junto a lo que prueban**, `*.test.ts(x)`. Los de extremo a extremo, en
  `tests/e2e/`.
- **Un componente por fichero**, con el nombre del componente.
- **En `src/shared/ui/`, cada fichero lleva una familia de shadcn entera, a propósito** (raider,
  2026-12-30): `dialog.tsx` tiene `Dialog`, `DialogTitle` y el resto de sus piezas. No funcionan
  sueltas y se importan juntas. Además, la CLI trae un fichero por familia y compara por fichero
  (`--diff`): partirlos obligaría a rehacerlo a mano con cada componente nuevo y perdería esa
  comparación.
- **Un hook va en `useX.ts`, y los hooks de datos de una funcionalidad pueden ir juntos** en
  `<dominio>-queries.ts`, como `clip-queries.ts` (raider, 2026-12-25). Comparten claves de caché
  e invalidación, y así ese fichero es la única puerta a los datos.
- **Una cadena de clases y un import del cliente generado pueden pasar de 100 caracteres**
  (raider, 2026-12-25): Prettier no los parte, y hacerlo a mano no los hace más legibles. Lo
  demás se parte, también los comentarios y los títulos de los tests.

## TypeScript

- **Sin `any`, sin `as` para callar al compilador y sin `@ts-ignore`.** Un `as` solo vale tras
  una comprobación que lo justifica, y `@ts-expect-error` solo con un comentario que diga qué
  espera. El motivo: los tipos generados de la API son la única alarma cuando el backend cambia.
- **Los tipos de la API vienen del cliente generado.** No se redeclara a mano una forma que ya
  existe allí; se deriva (`Pick`, `Omit`) o se envuelve.
- **Lo que llega de fuera sin tipo generado pasa por zod**: parámetros de búsqueda de la URL,
  `localStorage`, `window.__SIRIUS_CONFIG__`, y las respuestas que el esquema OpenAPI no tipa.
- **Las fechas del backend no llevan zona horaria**; se interpretan como UTC en un solo sitio de
  `src/shared/`, nunca con `new Date(texto)` suelto.

## Componentes y estado

- **Los datos del servidor se leen con TanStack Query**, a través de hooks de la funcionalidad
  que envuelven al cliente generado. Un componente no llama a `fetch` ni construye una URL.
- **Los filtros, el orden y la página viven en los parámetros de búsqueda de la ruta**, validados
  con zod. Así se comparten y el botón atrás funciona (Architecture, sección 1).
- **Una preferencia del navegador usa `usePreference`**, que valida y tolera un `localStorage`
  vacío o bloqueado.
- **Toda pantalla tiene sus cuatro estados**: cargando, vacío, error y con datos. Ninguno es un
  texto suelto ni un `alert()`.
- **Ni `alert()` ni `confirm()`**: una confirmación es un diálogo del sistema de componentes.
- **Los componentes de `src/shared/ui/` son de shadcn sobre Base UI**, añadidos con su CLI cuando
  hacen falta. Son código nuestro: se adaptan, pero un cambio que afecta a todos se pregunta.

## Textos

- **Todo texto que ve una persona es una clave del diccionario** (`src/shared/i18n/`):
  etiquetas, placeholders, `aria-label`, `title`, mensajes de error. El frontend anterior
  mezclaba español e inglés por escribirlos en línea.
- **Una frase es una clave**, con sus huecos (`{count}`), nunca fragmentos unidos: el orden de
  las palabras cambia entre idiomas.
- **Las claves se nombran por lugar y función**, `clips.empty.title`, no por su texto.
- **Los mensajes de error del backend vienen en inglés y no se muestran tal cual.** Se traducen
  por código de estado y contexto, y el `detail` original va al log.

## Estilos

- **Tailwind, con los tokens de `src/shared/styles/`.** Un color, un radio o un espaciado que no
  es un token no se escribe en un componente: se pregunta si hace falta uno nuevo.
- **Sin CSS global por componente** ni nombres de clase compartidos de forma implícita.
- **Solo tema oscuro por ahora.** Los tokens están en variables CSS para que un segundo tema sea
  redefinirlas, no repasar componentes.

## Comentarios

- **Un módulo con contrato abre con un comentario de cabecera**: qué hace, de qué depende y qué
  no garantiza. Un componente trivial no lo necesita.
- **Un comentario explica lo que el código no puede decir**: una restricción del backend, un
  motivo. No narra lo que hace la línea siguiente ni nombra una fase de un plan.
- **Un hueco a propósito se marca y se enlaza**: `// Seam: ...` con el plan o la fila de
  [backend.md](../notes/backend.md) que lo cierra.

## Tests

- **Vitest y Testing Library para lógica y componentes**; se pregunta por rol y texto accesible,
  no por clase ni estructura.
- **La red se simula con MSW**, con handlers que devuelven la forma del cliente generado. Un
  test no simula `fetch` a mano ni el hook que está probando.
- **Playwright cubre recorridos enteros**, pocos y estables: entrar, ver el listado, abrir un
  clip. No repite lo que ya prueba un test de componente.
- **Un test que falla a veces no se reintenta**: se arregla o se borra. Si es de tu rama, en
  ella; si ya fallaba en `develop`, en una rama `fix/` aparte.

## Dependencias

- **Una dependencia nueva se pregunta antes**, con: qué resuelve, cuánto costaría escribirlo
  aquí, quién la mantiene y cuándo publicó por última vez. El stack se eligió así
  ([architecture.md](../notes/architecture.md)).
- **Las actualizaciones van en su propia MR**, `chore/deps-<fecha>`, nunca dentro de una
  funcionalidad: así un fallo tras actualizar tiene un solo sospechoso.
- **pnpm no instala versiones de menos de un día y bloquea los scripts de instalación no
  revisados.** Si una instalación falla por eso, se pregunta; no se desactiva la protección.
- **Añadir, quitar o actualizar una dependencia pide permiso siempre**: `.claude/settings.json`
  obliga a confirmar todo `./run pnpm` y las órdenes directas (`./run add`, `rm`, `update`…),
  aunque el resto de `./run` no pregunte.
