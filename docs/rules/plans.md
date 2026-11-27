# Planes

Se lee antes de escribir o trabajar un plan. Un plan es para trabajo que no cabe en una sesión o
que necesita decisiones antes de empezar. Un arreglo, un cambio de documentación o una ronda de
UI ([docs/ui/README.md](../ui/README.md)) no llevan plan.

## Dónde y cómo se llama

- **Todos los planes viven en [docs/plans/](../plans/)**, también los de una sola funcionalidad:
  un único sitio donde mirar. El fichero se llama `AAAA-MM-DD-nombre-corto.md`, con la fecha en
  que se escribió.
- **Se parte de la plantilla** [docs/plans/_plantilla.md](../plans/_plantilla.md). Sus secciones
  son obligatorias; una que no aplica dice *Nada* y por qué, no se borra.
- **Todo fichero de `docs/plans/` que no está en `archive/` está en curso.**

## El estado

- **Todo plan abre con su línea `**Estado:**`**, que es lo primero que lee quien retoma:
  `SIN EMPEZAR` / `Fase X HECHA AAAA-MM-DD` / `HECHO AAAA-MM-DD, archivado`.
- **Un plan con fases lleva un tablero de fases justo debajo de la cabecera**, y es el **único**
  sitio donde vive el estado de sus fases. No se marca además el título de una fase, o los dos se
  separan. La línea `**Estado:**` resume el tablero.
- **Los estados son fijos**: `PENDIENTE` · `EN CURSO` · `HECHA (AAAA-MM-DD)` ·
  `BLOQUEADA: <por qué y por quién>` · `APLAZADA (AAAA-MM-DD)`.
- **`BLOQUEADA` nombra de quién depende.** En Sirius lo habitual es el backend: un endpoint que
  aún no existe o un contrato sin cerrar. La fase dice qué falta y qué se puede adelantar contra
  un mock de MSW mientras tanto.
- **La cabecera enlaza la tarea de Vikunja** del plan. El orden entre planes vive en Vikunja; el
  repo no guarda una segunda lista que mantener alineada.
- **Quién tiene cogida una fase también vive en Vikunja.** El tablero solo cambia al mergear, así
  que en `develop` una fase en la que alguien trabaja sigue `PENDIENTE`: antes de empezar una,
  quien conduce confirma que no la tiene la otra persona.

## Cómo se trabaja

- **Una fase por sesión y por rama**, `<nombre-corto>/fase-<x>`, con `/clear` entre fases. El
  fichero del plan es el estado: cada paso se marca al terminarlo, para que la siguiente sesión,
  en cualquiera de los dos equipos, retome leyéndolo.
- **La fase abre con las preguntas abiertas del plan** ([questions.md](questions.md)).
- **La MR de la fase marca su fila `HECHA`** y actualiza la línea `**Estado:**`.
- **Un plan nuevo entra por su propia MR**, para que la otra persona lo lea entero antes de que
  se empiece a trabajar.

## Cómo se verá

**Todo plan dice cómo se llega a ver lo que construye**: la ruta, el estado de datos que hace
falta y de dónde sale (la instancia de desarrollo, un handler de MSW, un fixture). Se pregunta
al escribir el plan, no al trabajarlo: una funcionalidad a la que solo se llega con datos que
nadie tiene no se puede confirmar.

## Al terminar

Cuando el plan está terminado, **la MR de su última fase**:

1. pasa las conclusiones que duran al `AGENTS.md` de la funcionalidad (invariantes, decisiones y
   su porqué), y a [architecture.md](../notes/architecture.md) si cambian el modelo;
2. mueve el fichero con `git mv` a `docs/plans/archive/`;
3. deja `**Estado:** HECHO AAAA-MM-DD, archivado`.

Un plan archivado no se edita: es el registro de cómo se decidió.

## Lo que un plan no hace

- **No lleva decisiones tomadas sin preguntar** ([questions.md](questions.md)).
- **Un comentario del código no nombra un número de fase.** Nombra el trabajo, *cuando exista el
  endpoint de comentarios*, no su posición en una cola: el número caduca en silencio al
  reordenar. Enlazar un plan sí vale, porque un enlace roto se ve.
- **No duplica el requisito.** Cita su identificador (RF-06.2) y enlaza; el texto vive en Outline.
