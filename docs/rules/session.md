# Abrir y cerrar una sesión

Se lee al abrir sesión, antes de cambiar de rama y antes de cerrar sin haber terminado. Dos
personas trabajan en dos equipos: lo que una sesión deja a medias lo retoma otra, quizá en el
otro equipo, y solo ve lo que hay en git.

## Al abrir sesión

1. **`git status` y `git branch -vv`**, antes de nada.
2. **Un árbol con cambios que esta sesión no creó se enseña a quien conduce.** No se descarta,
   no se guarda en stash y no se hace commit de él sin preguntar: puede ser trabajo de otra
   sesión que no llegó a guardarse.
3. **`git fetch origin --prune`.** Si la rama en la que estás tiene remota y va atrasada,
   `git pull --ff-only`. Si no avanza en limpio, las dos copias han divergido: se para y se
   pregunta.
4. **Si al actualizar cambió `pnpm-lock.yaml`**, `./run install`. `./run` lo hace solo cuando
   detecta el lockfile más nuevo que la instalación, pero tras un cambio de rama conviene
   decirlo.
5. **Si cambió `Dockerfile` o `docker-compose.dev.yml`**, la imagen de desarrollo se
   reconstruye en el siguiente `./run`; la primera orden tardará más.

Hasta aquí no se ha decidido nada. Qué tarea se hace lo dice quien conduce.

## Seguir un trabajo empezado

- **La rama dice qué es**: `<plan>/fase-<x>` abre el plan de `docs/plans/`;
  `ui/<pantalla>-<ronda>`, el doc de ronda que lleva esa rama en su línea `**Rama:**`. Su línea
  `**Estado:**` y su tablero dicen qué viene después.
- **Una rama `feat/`, `fix/`, `chore/` o `docs/` guarda su estado en el cuerpo de su MR**
  ([merge-requests.md](merge-requests.md)): `./run mr show` lo enseña.
- **Si la rama la empezó la otra persona**, se sigue igual, y quien conduce ahora es quien
  responde las preguntas nuevas. No se rehace lo que ya está decidido y escrito.
- **`git log origin/develop..HEAD`** enseña lo hecho en la rama; se lee antes de tocar nada.

## Antes de cambiar de rama o de cerrar la sesión

Vale para el final del día, para un arreglo urgente que se cuela, para los cambios que pide una
revisión y para un Jenkins en rojo.

1. **El árbol queda limpio con un commit de guardado en la rama.** Nunca stash: un stash vive
   en un equipo, no tiene nombre y nadie lo encuentra después.
2. **La línea `**Estado:**` queda al día**, y *Dónde está* en un doc de ronda: qué se probó lo
   último y qué viene después. En una tarea sin plan, el agente actualiza el cuerpo de la MR
   (`./run mr update`).
3. **La rama queda subida**: `git status -sb` no dice `ahead`, y la rama tiene remota. Una rama
   sin subir deja el trabajo atrapado en este equipo; si el push falla, se dice a quien conduce.
4. **Si queda una pregunta sin responder**, va escrita en *Preguntas abiertas*, no solo dicha.

`/clear` va después de estos pasos, no antes.

## Una tarea cada vez

**Aparcar una tarea es cerrarla con los cuatro pasos de arriba** y abrir la otra en su propia
rama desde `develop`. No se llevan cambios de una rama a otra en el árbol de trabajo, ni se
mezclan dos tareas en una rama porque «ya que estaba».

Al volver, se abre la sesión como siempre y se sigue desde su estado escrito.
