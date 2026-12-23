# auth — notas

Sesión de la persona: login local, login por SSO (OIDC), *Recuérdame*, cierre de sesión y la
protección de rutas. Requisitos: RF-01, RNF-10. Lee antes [backend.md](../../../docs/notes/backend.md).

## Un solo dueño del token

**Solo esta carpeta lee y escribe el token.** `src/shared/api/http.ts` lo pide por el hueco que
deja para ello; ningún componente ni otra funcionalidad lo toca ni mira `localStorage`. Así,
cambiar de cabecera a cookie cuando el backend lo permita es un cambio en un sitio.

## Lo que ya está decidido

- **El retorno de OIDC llega a `/login/oidc/callback` con los tokens en la URL.** Se leen y la
  URL se limpia en el mismo paso, antes de pintar nada, para que no queden en el historial.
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

Dónde se guarda el token (hoy solo puede ser en JavaScript; Architecture pide cookie httpOnly),
la renovación de sesión y la duración de *Recuérdame* están sin cerrar. Ver la tabla de
pendientes de [backend.md](../../../docs/notes/backend.md).
