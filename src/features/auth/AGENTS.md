# auth — notas

Sesión de la persona: login local, login por SSO (OIDC), *Recuérdame*, cierre de sesión y la
protección de rutas. Requisitos: RF-01, RNF-10. Lee antes
[backend.md](../../../docs/notes/backend.md).

## Un solo dueño del token

**Solo esta carpeta lee y escribe el token.** `src/shared/api/http.ts` lo pide por el hueco que
deja para ello; ningún componente ni otra funcionalidad lo toca ni mira `localStorage`. Así,
cambiar de cabecera a cookie cuando el backend lo permita es un cambio en un sitio. Por eso
`index.ts` no exporta nada que lo cambie; los tests y el modo de ejemplo usan `src/test/session.ts`.

- **`useSession()` tiene cuatro estados**: sin sesión, cargando, con sesión y sin saber de quién es.
  Los tres últimos solo se dan con un token. **Solo un 401 cuenta como «sin sesión»** (raider,
  2026-12-30): un 500 o un fallo de red no dicen nada del token, y pedirle a esa persona que inicie
  sesión sería mentira.
- **Al cambiar de persona se vacía toda la caché de datos** (raider, 2026-12-25), para que nadie vea
  los clips privados de quien estaba antes. Quien inicia o cierra sesión llama a `startSession` o
  `endSession`, que avisan a `src/app/query-client.ts`. **Renovar el token de la misma persona es
  `renewSession`**, y no vacía nada.

## Lo que ya está decidido

- **El retorno de OIDC llega con un código, no con los tokens.** Se cambia por ellos en
  `POST /auth/oidc/exchange` y la URL se limpia en el mismo paso, para que no quede en el historial.
- **La caducidad se detecta en el cliente**: el backend trata un token caducado como anónimo en
  los endpoints de autenticación opcional, sin 401.
- **Tras entrar se vuelve a la página que se pidió**, no siempre al inicio.
- **No hay registro propio**: las cuentas las crea un admin, desde el backoffice.
- **Lo que una persona puede hacer lo dice el backend**; esta carpeta expone quién es, no
  calcula permisos sobre clips.

## Sin construir

Casi todo. `session.ts` ya es el dueño del token, de momento en memoria, y `useSession()` dice
quién ha entrado; pero nada inicia una sesión, salvo el modo de ejemplo. El orden natural: login
local, retorno de OIDC, renovación, *Recuérdame*.

## Depende del backend

La renovación ya admite una cookie (`POST /auth/refresh`): falta probar con una cuenta si el login
la pone y si es httpOnly, como pide Architecture. Cómo se pide *Recuérdame* y cuánto dura está en
la tabla de pendientes de [backend.md](../../../docs/notes/backend.md).
