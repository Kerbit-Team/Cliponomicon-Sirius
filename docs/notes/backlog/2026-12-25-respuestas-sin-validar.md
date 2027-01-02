# Las respuestas del backend no se validan al llegar

**Tipo:** práctica
**Dónde:** `src/shared/api/http.ts` y `orval.config.ts`
**Encontrado:** 2026-12-25, en la rama `ui/home-esqueleto` (raider, al revisar la MR !10)

Confiamos en los tipos del contrato, que desaparecen al compilar: si el backend manda otra cosa, el
fallo sale lejos, al pintar. Se validan con zod en un solo sitio, `http()`:

- Orval genera los esquemas desde `openapi.json` con `schemas.type: 'zod'`,
  `includeSchemaInArguments` y `fetch.runtimeValidation`.
- Hace falta `zod.dateTimeOptions: { local: true, offset: true }`: por defecto rechaza las fechas
  sin zona horaria, que son las del backend.
- Los ids de los datos de ejemplo pasan a ser UUID.
- En desarrollo y en los tests, una respuesta que no cumple da error. En producción se registra y se
  sigue, para que un campo secundario no deje la Home vacía.
- La norma de `code.md`, que hoy solo pide zod para lo que no tiene tipo generado, se amplía.

raider lo probó en una copia: pasan tipos y compilación, y suma 5,9 kB comprimidos. Con los ids de
entonces fallaban 10 tests.

**Arreglarlo cuesta:** su propia rama, cuando la MR !10 esté mergeada. Mueve esos dos ficheros, los
datos de ejemplo de `src/test/mocks/` y `code.md`. Toca lo mismo que
[2026-12-23-tipo-de-error](2026-12-23-tipo-de-error.md): conviene hacerlos seguidos.
