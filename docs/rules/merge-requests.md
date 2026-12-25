# Ramas, commits y merge requests

Se lee antes de crear una rama, hacer commit o abrir una merge request. La raíz enuncia las
reglas; aquí está cómo se cumplen y por qué. Abrir y cerrar una sesión está en
[session.md](session.md); revisar la MR de la otra persona, en [review.md](review.md).

## Las ramas

- **`develop` despliega sola**: un push a ella dispara la pipeline de Jenkins, que pasa los
  tests, construye la imagen y la despliega en la instancia de desarrollo.
- **`main` son las releases.** El merge de `develop` a `main` lo decide y lo hace una persona.
  Un arreglo urgente de producción también entra por `develop`; el agente no toca `main`.
- **La limpieza del principio**, en este orden, para no borrar trabajo:
  1. `git branch -vv`: anota las ramas que están `ahead` o que no tienen rama remota.
  2. `git fetch origin --prune`.
  3. Corta la rama nueva (abajo).
  4. Borra con `git branch -D` las que ahora salen `gone` y **no** estaban en la lista del
     paso 1. `gone` significa que su MR se mergeó o se cerró; con squash git no las reconoce
     como mergeadas, por eso `-D`.

  Una rama de la lista del paso 1 no se borra: se enseña a quien conduce (acordado 2026-11-27).
- **La rama se corta así**: `git switch -c <rama> --no-track origin/develop`. Sin `--no-track`
  seguiría a `develop`, y un `git push` sin argumentos iría contra ella.

| Rama | Para |
|---|---|
| `feat/<qué>` | una funcionalidad o parte de ella, sin plan |
| `<plan>/fase-<x>` | una fase de un plan; `<plan>` es el nombre corto de su fichero |
| `ui/<pantalla>-<ronda>` | una ronda de UI y su doc de trabajo |
| `fix/<qué>` | el arreglo de un bug, con su test de regresión |
| `docs/<qué>` | solo documentación, también el arreglo de una fila `doc` del backlog |
| `chore/<qué>` | herramientas y configuración; `chore/deps-<fecha>` y `chore/contrato-<fecha>` |

- **Una tarea, una rama, una MR.** Lo que se encuentra mal fuera de la tarea va al
  [backlog](../notes/backlog/README.md), no a la rama.
- **Una rama que necesita otra sin mergear espera a su merge.** Si quien conduce decide no
  esperar, se corta de esa rama y, tras su squash, se mergea `develop` dentro.

## Los commits y el push

- **En la rama, los commits son puntos de guardado**: pequeños y frecuentes. Se aplastan al
  mergear, así que no hace falta pulirlos.
- **Título en imperativo y en español, sin prefijos de tipo**; la rama ya dice el tipo.
  *Añade el filtro por categoría al listado*, no *feat: filtro*.
- **Nunca se hace commit de un secreto.** `settings.env` y todo `*.env` están ignorados; si uno
  aparece en `git status`, se para y se avisa.
- **Cada commit se sube al hacerlo**: el primero con `git push -u origin <rama>`, los demás con
  `git push`. Lo que solo está en un equipo no lo ve la otra persona, y se pierde con él.
- **Un push que falla se dice enseguida** a quien conduce, con su error.
- **Subir directo a `develop` es un caso especial, y lo hace una persona** con `--no-verify`. El
  agente explica por qué haría falta y para (decidido por raider, 2026-12-25).

## Los hooks de git

Viven en `.githooks/` y frenan a cualquiera, persona o agente (decidido por raider, 2026-12-15).
Evitan un descuido, no a quien quiera saltárselos: la barrera real es proteger las ramas en GitLab.

| Hook | Rechaza |
|---|---|
| `pre-commit`, `pre-merge-commit` | Un commit en `develop` o `main`; un `.env`, código generado o un `CLAUDE.md` |
| `commit-msg` | Un título con prefijo de tipo, como `feat:` |
| `pre-push` | Un push a `develop` o `main`, uno forzado, o uno con `tools/check_agents_md.sh` en rojo |

- **`pre-push` no ejecuta `./run check`**: una MR en borrador se sube a medias. Sigue siendo
  obligatorio antes de pedir la revisión.
- **Un rechazo se arregla.** Si el hook se equivoca, el agente para y lo dice; saltárselo con
  `--no-verify` solo lo decide y lo hace una persona.
- **Un cambio en un hook lleva su caso** en `tools/test_githooks.sh`.

## Una tarea sin plan guarda su estado en la MR

Una tarea `feat/`, `fix/`, `chore/` o `docs/` no tiene plan ni doc de trabajo donde escribir las
respuestas, y un `/clear` o el cambio de equipo las perdería. Por eso **su MR se abre como
borrador tras el primer commit**, con *Preguntas y respuestas* ya en el cuerpo:

```
git push -u origin <rama>
./run mr create --draft --title "<título>" --reviewer <la otra persona> < cuerpo.md
```

`./run mr` habla con GitLab con el token de `settings.env`
([environment.md](environment.md)): crea la MR contra `develop`, con squash y borrado de la
rama marcados. La descripción entra por la entrada estándar, desde un fichero temporal fuera
del repo. **Cada vez que el estado cambia, el agente actualiza el cuerpo**:
`./run mr update < cuerpo.md`. `./run mr show` enseña la MR tal como está.

Sin token, el agente escribe el cuerpo en el chat y quien conduce lo pega.

## Antes de pedir la revisión

1. Quien conduce ha confirmado el comportamiento, y los tests están escritos.
2. `git fetch origin` y, si la rama choca con la base, `git merge origin/develop`. El squash
   deja ese commit de merge fuera de la base, y sin rebase no hay push forzado.
3. **Un conflicto en `pnpm-lock.yaml` no se resuelve a mano**:
   `git checkout origin/develop -- pnpm-lock.yaml` y `./run install`.
4. `./run check` pasa en limpio; incluye la comprobación de la documentación. **Hoy no hay CI
   por MR**: esta es la única comprobación antes de que Jenkins despliegue.
5. `./run test:e2e` pasa si el cambio toca `src/routes/`, `src/app/`, `vite.config.ts`,
   `Dockerfile` o `docker/`.
6. Las notas reflejan lo construido: el `AGENTS.md` de la funcionalidad, el plan o el doc de
   trabajo, y [backend.md](../notes/backend.md) si se aprendió algo del contrato.

**Un rojo que introduce tu rama se arregla en ella. Un rojo que ya estaba en `develop` es una
rama `fix/` aparte, que va antes**: se aparca la tarea ([session.md](session.md)) y se arregla
primero.

## El cuerpo de la merge request

Es el commit en que se convertirá, porque se mergea con squash:

```markdown
<Título: qué hace el cambio, en una frase>

## Qué se construyó
## En qué se aparta de lo pedido        (o «En nada»)
## Cómo se verificó                     (los totales de ./run check; qué se miró a mano)
## Cómo verlo                           (la ruta y los datos, para quien revisa)
## Preguntas y respuestas               (solo si la tarea no tiene plan ni doc de trabajo)
## Backlog                              (los identificadores de las filas que añade o cierra)
```

- **Si no se pudo ejecutar algo, el cuerpo lo dice**: qué no se verificó y por qué.
- **Una tarea de Vikunja se enlaza** en el cuerpo, o en el plan si lo hay.
- **Al terminar**, con el cuerpo al día: `./run mr update --ready`. El agente da el enlace y
  para; quien conduce avisa a quien revisa.

## Después

- **Los cambios que pide la revisión** se leen con `./run mr comments`, que enseña los hilos sin
  resolver con su fichero y línea. Se hacen en la misma rama, en commits nuevos, y el cuerpo se
  actualiza. Resolver un hilo en GitLab es de quien lo abrió.
- **Una rama mergeada no recibe más push**: su diff repetido mergearía lo mismo dos veces. Lo
  que falte es una rama nueva.
- **Quien mergea mira la pipeline de Jenkins.** El agente no la ve: si falla, esa persona le
  pega el log. Se aparca la tarea en curso y se abre `fix/` desde `develop`, o **se revierte la
  MR** si el arreglo no es inmediato: una base en rojo esconde el siguiente fallo.

## Ajustes de GitLab que estas reglas suponen

Los pone una persona con rol Maintainer. **El 2026-11-27 los tres primeros no estaban puestos**;
este párrafo se borra cuando lo estén.

- *Squash commits when merging*: **Require**. Estaba en «permitido, sin marcar»; `./run mr`
  marca el squash en cada MR que crea, pero una abierta desde la web no lo lleva.
- Plantilla del commit de squash con la descripción de la MR (`%{title}` y `%{description}`).
  Sin ella, el commit se queda solo con el título.
- `develop` como rama por defecto, para que una MR abierta desde la web apunte a ella. Era
  `main`.
- `develop` y `main` protegidas: sin push directo ni forzado. No se pudo comprobar.
