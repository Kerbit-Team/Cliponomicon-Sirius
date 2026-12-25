# Revisar la merge request de la otra persona

Se lee antes de revisar. En una sesión de revisión, **quien conduce es quien revisa**. No hay CI
por merge request: la ejecución en este equipo es la única segunda comprobación antes de que
Jenkins despliegue lo mergeado.

## Bajar la rama

1. Abre la sesión como dice [session.md](session.md), con tu propio trabajo guardado.
2. `git fetch origin` y `git switch --detach origin/<rama>`. En modo *detached* no queda una
   rama local que limpiar ni se puede empujar a la de la otra persona por descuido.
3. `./run install` si la rama cambia `pnpm-lock.yaml`.

`./run mr show --branch <rama>` enseña el cuerpo de la MR; en modo *detached* no hay rama
actual, por eso se nombra.

## Qué se ejecuta

- **`./run check`**, entero.
- **`./run test:e2e`** si el cambio toca `src/routes/`, `src/app/`, `vite.config.ts`,
  `Dockerfile` o `docker/`.
- **`./run image`** si toca `Dockerfile`, `docker/` o las dependencias.

Los totales se anotan: son lo que se compara con *Cómo se verificó* del cuerpo.

## Qué se mira

- **El cuerpo contra el diff** (`git diff origin/develop...HEAD`): que lo que dice que se
  construyó es lo que hay, y que no hay nada más. Lo que el cuerpo no menciona se pregunta.
- **Las reglas**, no el gusto: capas e imports, textos por clave, permisos leídos del backend,
  validación de lo que llega de fuera, los cuatro estados de una pantalla, tests de la lógica.
  Un patrón del vecino no lo justifica.
- **Cómo verlo**: se sigue la ruta que da el cuerpo con `./run dev`. En un cambio de interfaz,
  la lista de [docs/ui/README.md](../ui/README.md); `./run shot <ruta>` saca los tres anchos.
- **La documentación**: que el `AGENTS.md` de la funcionalidad, el plan o el doc de ronda
  cuentan lo construido, y que una decisión nueva lleva su porqué.
- **Lo que no se pudo comprobar** (un endpoint que no existe, datos que no se tienen) se dice
  tal cual. No se da por bueno lo que no se vio.

## Qué hace el agente con lo que encuentra

- **No edita, no hace commit y no empuja a esa rama.** Arreglarlo es de quien la escribió, que
  es quien sabe qué se decidió.
- **Entrega una lista ordenada por gravedad**, cada punto con fichero y línea, qué pasa y qué
  regla o requisito toca. Distingue lo que impide mergear de lo que es una sugerencia.
- **Quien revisa decide qué se pide**, y queda escrito en GitLab, sobre la línea a la que se
  refiere. El agente de la otra persona lo lee con `./run mr comments`, y los cambios llegan en
  commits nuevos.
- **El agente publica un comentario solo cuando quien revisa ha visto su texto y lo ha pedido**
  (raider, 2026-12-25): sale firmado con la cuenta de quien revisa. No aprueba, no resuelve hilos
  y no cambia el título ni el cuerpo de una MR ajena. El texto entra desde un fichero temporal
  fuera del repo; sin `--file` ni `--line`, el comentario es general:

  ```
  ./run mr comment --branch <rama> --file <fichero> --line <línea> < comentario.md
  ```

  GitLab solo admite una línea que la MR añade o cambia.
- **Algo mal que ya estaba en `develop`** no es de esa MR: va al
  [backlog](../notes/backlog/README.md), en una rama propia.

## Mergear

Lo hace quien revisa, nunca el agente: con squash, borrando la rama, y comprobando antes que el
cuerpo de la MR es el mensaje que quedará. **Después mira la pipeline de Jenkins**; si falla,
sigue [merge-requests.md](merge-requests.md).

Al acabar, `git switch` de vuelta a tu rama: del modo *detached* no queda nada.
