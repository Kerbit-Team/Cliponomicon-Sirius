# Sirius

Sirius es el frontend de **Cliponomicon V2**: una biblioteca de clips autoalojada para un grupo de
amigos. Es una SPA en React y TypeScript que en producción sirve nginx, y habla con el backend
(Polaris) a través de `/api`.

Los requisitos y la arquitectura acordada están en Outline, colección *Cliponomicon*. Cómo se
trabaja en este repo, con o sin agentes de IA, está en [AGENTS.md](AGENTS.md) y en [docs/](docs/).

## Requisitos

Solo **Docker** con Docker Compose. Node, pnpm y el resto de herramientas viven dentro del
contenedor de desarrollo; no hay que instalar nada más en el equipo.

## Empezar

```bash
git clone https://gitlab.luigifun.es/cliponomicon/sirius.git
cd sirius
./run dev
```

`./run dev` construye el contenedor, instala las dependencias y arranca el servidor de desarrollo
en <http://localhost:5173>, con recarga en caliente. Las dependencias quedan en `node_modules/`
dentro del repo, así que el editor las ve con normalidad.

Cualquier `./run` activa también los hooks de git del repo (`.githooks/`), que rechazan un commit o
un push directo a `develop` o `main`.

Por defecto, las peticiones a `/api` se reenvían a un backend en el puerto 8000 de tu equipo. Para
apuntar a otro, copia `.env.example` a `.env` y cambia `SIRIUS_API_PROXY_TARGET`. Sin backend a
mano, `SIRIUS_MOCK_API=session ./run dev` arranca con datos de ejemplo.

## Comandos

Todo se ejecuta con `./run`, que lanza el comando dentro del contenedor.

| Comando | Qué hace |
|---|---|
| `./run dev` | Servidor de desarrollo en el puerto 5173 |
| `./run install` | Instala las dependencias |
| `./run check` | Documentación, hooks de git, tipos, lint, formato y tests; debe pasar antes de una merge request |
| `./run test` | Tests unitarios (Vitest), una pasada |
| `./run test:watch` | Tests unitarios en modo observación |
| `./run test:e2e` | Tests de extremo a extremo (Playwright) contra el build de producción |
| `./run lint` | ESLint |
| `./run typecheck` | Comprobación de tipos |
| `./run format` | Formatea el código con Prettier |
| `./run build` | Compila el bundle de producción en `dist/` |
| `./run shot <ruta>` | Capturas de una ruta a 1920, 1280 y 390 px en `test-results/shots/`; con `--mock session`, con datos de ejemplo |
| `./run api:generate` | Regenera el cliente de la API desde `openapi.json` |
| `./run api:pull` | Actualiza `openapi.json` desde `SIRIUS_OPENAPI_URL` |
| `./run mr <orden>` | Crea, actualiza, lee o comenta la merge request de la rama actual |
| `./run pnpm <args>` | Ejecuta pnpm, por ejemplo `./run pnpm add <paquete>` |
| `./run shell` | Terminal dentro del contenedor |
| `./run image` | Construye la imagen de producción como `sirius:local` |
| `./run down` | Para y elimina los contenedores de desarrollo |

## Estructura

```
src/
  app/         arranque y providers (router, caché de peticiones)
  routes/      rutas de TanStack Router, una por fichero
  features/    una carpeta por área de la aplicación, con sus notas en AGENTS.md
  shared/      lo que usan varias áreas: api, config, i18n, lib, styles, ui
tests/e2e/     tests de Playwright
docker/        configuración de nginx y arranque de la imagen de producción
docs/          reglas de trabajo, notas de arquitectura y planes
```

`src/routeTree.gen.ts` y `src/shared/api/generated/` son código generado: no se editan ni se suben
al repo.

## Imagen de producción

`./run image` construye la imagen final: nginx sin root sirviendo el bundle en el puerto 8080.
La misma imagen vale para cualquier instancia, porque lee su configuración de variables de entorno
al arrancar. Están descritas en [.env.example](.env.example).

| Ruta | Destino |
|---|---|
| `/assets/*` | Ficheros estáticos con caché larga |
| `/api/*` | Proxy al backend (`SIRIUS_API_UPSTREAM`) |
| `/clip/:id` pedido por un bot (Discord…) | Proxy al endpoint de embed del backend |
| `/config.js` | Configuración de la instancia, generada al arrancar |
| `/healthz` | Comprobación de salud |
| Cualquier otra | `index.html`; el router de la SPA resuelve la página |
