# AGENTS.md

Guía para cualquier agente de código que trabaje en este repositorio. Claude Code la lee como
instrucciones del proyecto. Donde un paso nombra herramientas de Claude Code (`/clear`, la
herramienta de preguntas, `.claude/settings.json`), otro agente usa su equivalente.

**No hay `CLAUDE.md` ni `CLAUDE.local.md` en el repo.** Claude Code solo lee un `AGENTS.md` cuando
no hay uno de esos en su carpeta o por encima, así que uno solo taparía en silencio todas las notas.
Hace falta Claude Code 2.1.277 o posterior: uno anterior no lee este fichero y no avisa.

**Este fichero tiene 200 líneas como máximo; cualquier otro `AGENTS.md` y cualquier fichero de
`docs/rules/`, 150.** La raíz se lee entera en cada sesión, así que su longitud se paga siempre.
Una regla nueva entra aquí en una o dos líneas con su motivo; el detalle va al fichero que nombra
*Antes de…*. `./run check` falla si se cruza un límite. **La raíz enuncia la regla; el fichero de
detalle dice cómo se cumple y por qué**, sin volver a enunciarla con otras palabras.

## Proyecto

**Sirius** es el frontend de **Cliponomicon V2**: una biblioteca autoalojada de clips de vídeo para
un grupo de amigos (listado con filtros, reproductor, subida, reacciones, comentarios, categorías,
clipeadores, MultiPOV). Es una SPA en React + TypeScript servida por nginx, que sustituye al
frontend anterior. El backend es un servicio aparte (Polaris) y **está cambiando**: su contrato se
lee del esquema OpenAPI, nunca de la memoria.

## Comandos

Todo pasa por `./run`, dentro de Docker; nunca `pnpm`, `npx` ni `node` en el equipo. La lista
completa está en [environment.md](docs/rules/environment.md).

```bash
./run dev               # servidor de desarrollo en http://localhost:5173
./run test <carpeta>    # los tests de lo que tocas
./run typecheck         # tipos
./run check             # todo lo que debe pasar antes de una MR
```

## Quién es quién

Trabajan dos personas, cada una en su equipo, **una tarea cada vez y sin worktrees**.

- **Quien conduce** es la persona que abrió la sesión. Responde las preguntas, confirma el
  comportamiento y da el *adelante*.
- **Quien revisa** es la otra persona. Revisa y mergea la merge request; el agente nunca mergea.
- **En GitLab son `raider` y `vexo`.** El agente pregunta quién conduce si no lo sabe, y pone a
  la otra persona como revisora.
- Una regla que nace de una decisión se anota con su fecha, y con el nombre de quien la tomó si
  no fue acordada entre los dos.

## Antes de…

Las reglas de este fichero son breves. Su detalle y sus motivos están en estos ficheros, que se
leen en el momento que dice la fila.

| Antes de… | Lee |
|---|---|
| abrir sesión, cambiar de rama o cerrar sin haber terminado | [docs/rules/session.md](docs/rules/session.md) |
| hacer las preguntas con las que abre una tarea | [docs/rules/questions.md](docs/rules/questions.md) |
| trabajar en una funcionalidad | el `AGENTS.md` de su carpeta en `src/features/` |
| escribir o trabajar un plan | [docs/rules/plans.md](docs/rules/plans.md) |
| tocar una pantalla, un modal o un componente visual | [docs/ui/README.md](docs/ui/README.md) |
| escribir TypeScript, estilos, textos o tests | [docs/rules/code.md](docs/rules/code.md) |
| añadir una dependencia, una carpeta o una capa | [docs/notes/architecture.md](docs/notes/architecture.md) |
| llamar a la API o tocar `src/shared/api/` | [docs/notes/backend.md](docs/notes/backend.md) |
| buscar qué pide un requisito (RF-xx, RNF-xx) | [docs/notes/requirements.md](docs/notes/requirements.md) |
| ejecutar cualquier comando, o empezar en un equipo | [docs/rules/environment.md](docs/rules/environment.md) |
| crear una rama, hacer commit, abrir una merge request | [docs/rules/merge-requests.md](docs/rules/merge-requests.md) |
| revisar la merge request de la otra persona | [docs/rules/review.md](docs/rules/review.md) |
| mover, renombrar o partir algo | [docs/rules/mistakes.md](docs/rules/mistakes.md) |
| anotar algo mal que está fuera de tu tarea | [docs/notes/backlog/](docs/notes/backlog/README.md) |

**Las notas de una carpeta cargan tarde.** Claude Code carga el `AGENTS.md` de una carpeta solo
cuando su herramienta Read abre un fichero de ella, así que léelo tú antes de trabajar allí.

## Antes de trabajar, pregunta

**Toda tarea empieza leyendo, diciendo qué se va a hacer y preguntando lo que admite dos
lecturas**: una petición se lee más clara para quien la escribió de lo que es. Lee primero la
petición, el requisito, el plan, las notas de la funcionalidad y el código, y no preguntes lo que
ya responden. El procedimiento completo está en [questions.md](docs/rules/questions.md).

- **Todo lo que no es un arreglo acotado espera el *adelante*** de quien conduce antes de la
  primera edición, aunque no hubiera nada que preguntar. Un cambio de reglas o de dependencias
  espera siempre.
- **Un arreglo acotado no espera**: una errata, una línea, un test roto. Dice qué va a hacer y
  sigue, salvo que algo admita dos lecturas (acordado 2026-11-27).
- **Una pregunta que aparece a mitad de trabajo lo detiene** y se hace entonces; nunca se decide
  a solas y se lista al final para que alguien lo corrija.
- **Las respuestas se escriben donde el trabajo guarda su estado** (el plan, el doc de trabajo de
  UI, el cuerpo de la MR), para que un `/clear` o el otro equipo no las pierdan.
- **Una regla que estorba no se salta**: se para y se pregunta. Si quien conduce la cambia, el
  cambio va en su propia MR `docs/` y rige cuando se mergea.

## Dónde vive cada cosa

| Lugar | Contiene | Lo mantiene |
|---|---|---|
| **Outline**, colección *Cliponomicon* | Requisitos y decisiones de producto y de equipo | Las personas |
| **Vikunja** | La cola de tareas y su orden | Las personas |
| **[docs/notes/architecture.md](docs/notes/architecture.md)** | El modelo de arquitectura del frontend y el porqué del stack | El agente |
| **[docs/notes/backend.md](docs/notes/backend.md)** | Lo que el frontend sabe del contrato del backend, y qué falta | El agente |
| **`src/features/<x>/AGENTS.md`** | Hechos que cruzan ficheros de esa funcionalidad: cómo encajan, invariantes, decisiones y su porqué | El agente |
| **Comentario de cabecera de un módulo** | El contrato de ese fichero | El agente |
| **[docs/plans/](docs/plans/)** | Los planes abiertos; terminados, en `archive/` | El agente |
| **`docs/ui/<pantalla>/`** | Una carpeta viva por pantalla | El agente |
| **[docs/rules/](docs/rules/)** | El detalle de las reglas de este fichero | El agente |
| **[docs/notes/backlog/](docs/notes/backlog/README.md)** | Lo que una sesión encontró mal fuera de su tarea, un fichero por hallazgo | El agente |

- **El agente no ve Vikunja ni Jenkins**: quien conduce dice qué tarea se hace, y el plan enlaza
  su tarea. GitLab sí lo ve, con el token de `settings.env`, solo para las merge requests.
- **Outline manda sobre los requisitos.** Si el código y un requisito no coinciden, lo decide quien
  conduce; se informa y no se cambia ninguno de los dos lados en silencio. El agente no edita
  Outline salvo que se le pida, y enseña antes el borrador.
- **El `AGENTS.md` de una funcionalidad no es una segunda copia del código**: ni lista de
  componentes ni de props. Un hecho que cabe en un fichero va en la cabecera de ese fichero.
- **El estado vive en ficheros, no en la conversación.** Un plan o un doc de trabajo abre con su
  línea `**Estado:**`, que es lo primero que lee quien retoma, sea la misma persona o la otra.
- **Nada del proyecto se guarda en la memoria privada del agente**: el agente de la otra persona
  no la ve. Lo aprendido va a un fichero del repo (acordado 2026-11-27).

## Ramas y merge requests

**El trabajo llega a `develop` por una merge request que mergea quien revisa**; el agente nunca
mergea. `main` solo recibe releases. **Nada va directo a `develop` ni a `main`**, tampoco
documentación; la excepción la decide y la sube una persona, nunca el agente. El cómo está en
[merge-requests.md](docs/rules/merge-requests.md).

1. **Toda tarea empieza limpiando las ramas locales ya mergeadas** y corta una rama nueva de
   `develop` al día: `feat/<qué>`, `fix/<qué>`, `docs/<qué>`, `chore/<qué>`,
   `ui/<pantalla>-<ronda>`, `<plan>/fase-<x>`.
2. **Commit con libertad, y cada commit se sube enseguida**, sin pedir permiso: nada se queda
   solo en local (decidido por raider, 2026-12-25).
3. **Una tarea sin plan ni doc de trabajo abre su MR como borrador tras el primer commit**, y
   guarda en su cuerpo las preguntas y respuestas.
4. **Antes de pedir la revisión, `./run check` pasa en limpio**, y `./run test:e2e` si el cambio
   toca rutas, arranque, Vite o Docker. Un rojo que introduce tu rama se arregla en ella; uno que
   ya estaba en `develop` es una rama `fix/` aparte que va antes.
5. **El cuerpo de la MR** dice qué se construyó, en qué se apartó de lo pedido y cómo se
   verificó. El agente crea y actualiza la MR con `./run mr`.
6. **Si la rama choca con `develop`, se mergea `develop` dentro**: ni rebase ni push forzado.
7. **Informa del enlace de la MR y para.** Una rama mergeada no recibe más push.

**Los hooks de `.githooks/` rechazan los descuidos** (commit o push a `develop` o `main`, secretos,
push forzado). Un rechazo se arregla, no se rodea: el agente nunca usa `--no-verify` ni cambia la
ruta de los hooks ([merge-requests.md](docs/rules/merge-requests.md)).

**Cambiar de rama o cerrar la sesión exige el árbol limpio**, con un commit de guardado y nunca
stash ([session.md](docs/rules/session.md)).

## Arquitectura

El modelo completo está en [architecture.md](docs/notes/architecture.md). Lo que se exige siempre:

- **Las dependencias van en un sentido**: `routes` → `features` → `shared`. `shared` no importa de
  `features`; una funcionalidad importa de otra solo por su `index.ts`.
- **Las rutas son finas**: validan los parámetros de búsqueda y montan componentes de una
  funcionalidad. No contienen lógica ni llamadas a la API.
- **El estado del servidor vive en TanStack Query**, los filtros en la URL y las preferencias del
  navegador en `localStorage` a través de `usePreference`. No hay librería de estado global.
- **Toda llamada a la API pasa por `src/shared/api/`**. El cliente generado no se edita a mano;
  se regenera con `./run api:generate`.
- **Una dependencia nueva se pregunta antes de añadirse.** Lo pequeño se escribe aquí: reproductor,
  selector de emojis, lienzo de MultiPOV e i18n son código propio por decisión (2026-11-27).

## Reglas de código

El detalle y los motivos están en [code.md](docs/rules/code.md).

- **Un error que ya está en el código no es precedente**: un patrón se comprueba contra las
  reglas, no se copia del vecino, y lo que no cumple se anota en el backlog.
- **El texto visible es una clave del diccionario, nunca un literal**, y una frase es una sola
  clave, no fragmentos unidos.
- **Código, identificadores y comentarios en inglés; documentación en español.**
- **TypeScript estricto**: sin `any`, sin `as` para callar al compilador, sin `@ts-ignore`.
- **Lo que llega de fuera se valida**: respuestas sin tipo generado, parámetros de la URL,
  `localStorage` y configuración de runtime pasan por un esquema zod.
- **Los permisos vienen del backend** (`can_edit`, `can_delete`), nunca se deducen en el cliente.
- **Una línea tiene 100 caracteres como máximo**, salvo las cadenas de clases y los imports del
  cliente generado.

## Tests y hecho

- **La lógica lleva sus tests en la misma rama desde el principio**: cliente de API, hooks,
  utilidades, validación. **Un componente visual se testea cuando quien conduce aprueba cómo
  queda.** Un bug confirmado lleva su test de regresión (acordado 2026-11-27).
- **Una tarea está hecha** cuando: quien conduce confirmó el comportamiento, los tests están
  escritos, `./run check` pasa, las notas y el plan reflejan lo construido, y la MR está abierta
  con su enlace entregado. Mergear no es parte de la tarea del agente.
- **Nada se da por verificado sin haberlo ejecutado.** Si algo no se pudo ejecutar, se dice.
