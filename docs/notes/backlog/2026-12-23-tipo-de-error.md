# Los hooks generados declaran un tipo de error que nunca llega

**Tipo:** bug
**Dónde:** `orval.config.ts` y `src/shared/api/http.ts`
**Encontrado:** 2026-12-23, en la rama `ui/home-esqueleto`

Orval declara `TError = HTTPValidationError` en 181 sitios del cliente generado, pero `http()`
siempre rechaza con `ApiError`. `query.error` tiene un tipo falso: leer `error.status` no compila,
y leer `error.detail` como lista compila y falla al ejecutarse.

**Arreglarlo cuesta:** exportar un tipo `ErrorType` desde `http.ts`, que Orval usa si lo encuentra
en el fichero del mutator, y comprobar que el cliente generado lo toma.
