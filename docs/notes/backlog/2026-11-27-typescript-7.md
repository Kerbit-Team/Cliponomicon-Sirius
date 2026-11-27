# TypeScript está fijado en la 6 a la espera del linter

**Tipo:** práctica
**Dónde:** `package.json` (`typescript ~6.0`)
**Encontrado:** 2026-11-27, en la rama `chore/bootstrap`

TypeScript 7 es la versión estable, pero `typescript-eslint` solo admite hasta la 6.x, así que se
eligió quedarse en la 6. Nada avisará cuando eso cambie.

**Arreglarlo cuesta:** comprobar que `typescript-eslint` declara soporte estable de TypeScript 7
(su rango de `peerDependencies`), subir en una rama `chore/deps-<fecha>` y pasar `./run check`.
