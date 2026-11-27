# Backlog

Lo que una sesión encontró mal **fuera de su tarea**. **Cada hallazgo es un fichero de esta
carpeta**, abierto hasta que el arreglo lo borra. No es la cola de trabajo: esa está en Vikunja, y
quien conduce decide si un hallazgo pasa allí como tarea.

Un fichero por hallazgo y no una tabla, porque dos ramas que añaden una fila a la misma tabla
chocan siempre al mergear (acordado 2026-11-27).

## Qué va dónde

| Se encuentra | Va a |
|---|---|
| Un bug, una regla rota, un doc que no coincide con el código, código muerto, una regla que el código y los docs leen distinto, **fuera de la tarea** | **Un fichero aquí** |
| Lo mismo, **dentro de la tarea** | Se arregla en la tarea, o se pregunta ([questions.md](../../rules/questions.md)) |
| Una trampa que ya costó una sesión | [mistakes.md](../../rules/mistakes.md) |
| Algo que el backend no ofrece o hace distinto de lo esperado | [backend.md](../backend.md) |
| Una funcionalidad pedida que aún no tiene código | El `AGENTS.md` de su carpeta, en *Sin construir* |

## Cómo se usa

- **Anótalo y sigue.** Crea el fichero en tu rama y nombra su identificador en el informe y en
  el cuerpo de la MR. Un hallazgo no es una pregunta sobre la tarea, así que no detiene el
  trabajo.
- **No se arregla en esa rama.** El arreglo es su propia rama desde `develop`, y **esa MR borra
  el fichero**: `fix/` con su test de regresión si es un `bug`; `docs/` si es un `doc`; `chore/`
  para lo demás.
- **Un hallazgo anotado en una rama aún sin mergear no existe en `develop`.** Su arreglo espera
  a ese merge, o se corta de esa rama.
- **El fichero se llama `AAAA-MM-DD-dos-o-tres-palabras.md`**, y ese nombre es su identificador.

## Formato de un hallazgo

```markdown
# <Lo que está mal, como afirmación>

**Tipo:** bug | regla rota | práctica | doc | código muerto | duda de regla
**Dónde:** fichero y línea, o la pantalla y los pasos
**Encontrado:** AAAA-MM-DD, en la rama `<rama>`

Qué pasa y cómo se ve, en dos o tres líneas.

**Arreglarlo cuesta:** los ficheros que mueve, o la decisión que hace falta antes.
```

Un hallazgo de tipo `duda de regla` lo tiene que decidir una persona, y su arreglo espera a esa
decisión.
