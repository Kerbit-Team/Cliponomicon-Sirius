# Entorno y comandos

Se lee antes de ejecutar cualquier comando, o al empezar en un equipo. **En el equipo solo hace
falta Docker y git.** Node, pnpm y las dependencias viven dentro del contenedor, para que los dos
equipos ejecuten exactamente lo mismo (acordado 2026-11-27). Qué ejecuta Jenkins no se ve desde
este repo: su pipeline no vive aquí.

## La regla

- **Todo se ejecuta con `./run`**, que envuelve `docker compose -f docker-compose.dev.yml`.
  Nunca `pnpm`, `npm`, `npx` ni `node` directamente en el equipo: no están instalados, y si lo
  estuvieran darían un resultado distinto del de Jenkins.
- **Ningún fichero del repo lleva una ruta absoluta ni el nombre de un equipo.** Lo que es de una
  persona (claves, URL de su instancia de pruebas) va en su `settings.env` o su `.env`, ignorados.
- **Si un comando falla porque falta algo en el equipo, se dice y se para.** No se instala nada
  en el equipo de nadie sin que lo pida.

## Comandos

| Comando | Hace |
|---|---|
| `./run install` | Instala las dependencias dentro del contenedor |
| `./run dev` | Arranca el servidor de desarrollo en `http://localhost:5173`, con recarga en caliente |
| `./run check` | Comprueba la documentación y los hooks de git, y después tipos, lint, formato y tests. **Es lo que tiene que pasar antes de una MR** |
| `./run lint` · `./run typecheck` · `./run format:check` | Cada parte por separado |
| `./run format` | Reescribe los ficheros con el formato de Prettier |
| `./run test` · `./run test:watch` | Tests de Vitest. Admite argumentos: `./run test src/features/clips` |
| `./run test:e2e` | Tests de Playwright contra la compilación de producción. Borra `test-results/` |
| `./run shot <ruta> [nombre]` | Capturas de esa ruta a 1920, 1280 y 390 px en `test-results/shots/`. Usa la compilación de producción sin backend: una página con datos enseña su estado vacío o de error. Con `--mock session` o `--mock anonymous`, el [modo de ejemplo](#el-modo-de-ejemplo) |
| `./run api:generate` | Regenera el cliente de la API desde `openapi.json` |
| `./run api:pull` | Descarga el esquema de `SIRIUS_OPENAPI_URL` y reescribe `openapi.json`. Solo en una rama `chore/contrato-<fecha>` |
| `./run build` | Compila para producción en `dist/` |
| `./run image` | Construye la imagen final (nginx) como `sirius:local` |
| `./run mr create` · `update` · `show` · `comments` | La merge request de la rama actual en GitLab ([merge-requests.md](merge-requests.md)) |
| `./run mr comment` | Publica un comentario en una merge request, al revisarla ([review.md](review.md)) |
| `./run pnpm <args>` | Cualquier orden de pnpm, por ejemplo añadir una dependencia ya acordada |
| `./run shell` | Una terminal dentro del contenedor |
| `./run down` | Para y elimina los contenedores de desarrollo |

Los comandos de `package.json` reinstalan solos cuando `pnpm-lock.yaml` o `package.json` son más
nuevos que la última instalación, y reconstruyen la imagen de desarrollo si cambió el
`Dockerfile`. `./run pnpm` y `./run shell` no comprueban nada. La imagen final escucha en el
puerto 8080 y responde en `/healthz`.

`tools/check_agents_md.sh` es la parte de `./run check` que corre en el equipo, sin Docker:
límites de líneas, enlaces rotos, versión de Playwright igual en `package.json` y `Dockerfile`,
línea `**Estado:**` en planes y rondas, y ningún `CLAUDE.md`.

**Cualquier `./run` activa los hooks de `.githooks/`** en ese clon, poniendo `core.hooksPath`. Si
el clon ya tenía hooks propios no los toca, y avisa de que los del repo no están activos. Qué
rechaza cada uno está en [merge-requests.md](merge-requests.md). `tools/test_githooks.sh` los
prueba en un repo temporal, también sin Docker.

## Mientras se trabaja

- **El check rápido es el test de lo que tocas**: `./run test <carpeta>` y `./run typecheck`.
  `./run check` entero, antes de la MR.
- **`node_modules` vive en la carpeta del repo**, escrito desde el contenedor con tu usuario,
  para que el editor resuelva tipos y lint. No se instala desde fuera del contenedor.
- **El cliente generado de la API y el árbol de rutas no se guardan en git**: se regeneran solos
  antes de `dev`, `typecheck`, `lint`, `test`, `build` y `check`. Si el editor no encuentra un
  tipo de la API en un clon recién hecho, basta `./run typecheck`.
- **El servidor de desarrollo redirige `/api` al backend** que diga `SIRIUS_API_PROXY_TARGET` en
  tu `.env`. Sin backend a mano, los tests usan MSW y no necesitan red.
- **La versión de Playwright está fijada en dos sitios**, `package.json` y `PLAYWRIGHT_VERSION`
  del `Dockerfile`: se suben juntas.
- **`pnpm-lock.yaml` se guarda en git**; `./run image` lo necesita.
- **El editor**: `.vscode/extensions.json` recomienda las extensiones y `.vscode/settings.json`
  formatea con Prettier y arregla ESLint al guardar; es lo único de `.vscode/` que va en git.
  Las extensiones de Vitest y Playwright se desaconsejan: lanzan los tests con el Node del
  equipo, fuera del contenedor (acordado 2026-11-27).

## El modo de ejemplo

`SIRIUS_MOCK_API=session ./run dev`, o la misma variable en tu `.env`, sirve la web con clips
simulados y una sesión iniciada; con `anonymous`, sin sesión (vexo, 2026-12-23). MSW contesta a
`/api` en el navegador y no hace falta backend.

- **Las respuestas llevan los tipos del cliente generado**: un cambio de contrato las rompe al
  compilar, no en pantalla.
- **Solo existe en desarrollo**: la compilación de producción no lo incluye.
- **Los datos están en `src/test/mocks/`, y los tests usan los mismos.** Una pantalla nueva añade
  ahí sus respuestas. Llevan a propósito los casos límite: título larguísimo, miniatura rota, sin
  categoría, sin procesar.

## Ficheros de cada persona

| Fichero | Para | En git |
|---|---|---|
| `settings.env` | Claves para el agente: Outline ([requirements.md](../notes/requirements.md)) y GitLab | No |
| `.env` | Variables del entorno de desarrollo: a qué backend apunta el proxy | No |
| `.env.example` | La lista de variables, con valores de ejemplo y sin secretos | Sí |
| `.claude/settings.local.json` | Permisos propios de Claude Code | No |
| `.claude/settings.json` | Permisos compartidos: lo que el agente hace sin preguntar | Sí |

**Una variable nueva se añade a `.env.example` en la misma MR**, con un comentario que diga para
qué es.

## Empezar en un equipo

1. Docker con el plugin de compose, y tu usuario en el grupo `docker`.
2. Acceso a GitLab configurado en git (el agente no pide ni guarda credenciales).
3. `cp .env.example .env` y ajusta el backend al que apuntas.
4. `./run install` y `./run check`: los dos pasan antes de tocar nada. El primer `./run` activa
   también los hooks de git.
5. Crea tu `settings.env` con tus propias claves, para que el agente lea Outline y gestione las
   merge requests.
6. Claude Code 2.1.277 o posterior (`claude --version`): uno anterior no lee `AGENTS.md`.

## El token de GitLab

`settings.env` lleva `GITLAB_URL=https://gitlab.luigifun.es` y `GITLAB_TOKEN=...`. Se crea en
GitLab, en *Edit profile → Access tokens*, **con permisos detallados y solo los que hacen
falta**: sobre el proyecto, *Merge Request* en lectura y escritura, y *Project*, *Branch* y
*Pipeline* en lectura. Con eso el agente crea y edita merge requests, y lee y publica
comentarios; no puede cambiar ajustes del proyecto ni tocar otros repositorios.

- **El token no se imprime ni se pega en el chat**; solo lo usa `./run mr`.
- **Sin token todo sigue funcionando**: el agente da el cuerpo de la MR para pegarlo.
- **El push no usa este token**, sino la credencial de git del equipo.

## La imagen de producción

La misma imagen sirve para cualquier instancia: al arrancar, el contenedor genera `/config.js` a
partir de sus variables de entorno. **Nada que cambie entre instancias se fija al compilar.** Las
variables están en `.env.example`, y lo que hace nginx, en
[architecture.md](../notes/architecture.md).

**Con Podman, `docker run` de la imagen necesita `--user 101:101`** (2026-12-29): sin él arranca con
tu usuario, no puede escribir su configuración y sirve la de desarrollo.
