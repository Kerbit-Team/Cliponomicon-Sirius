# Errores ya cometidos

Se lee antes de mover, renombrar o partir algo. Aquí va cada trampa que ya costó una sesión o
dejó pasar un defecto en silencio, para que nadie la pague dos veces. **Una trampa entra en la
misma sesión en que se encuentra.**

No es el [backlog](../notes/backlog/README.md): allí va lo que está mal y hay que arreglar; aquí, lo que
no se ve venir aunque todo esté bien. Las trampas del contrato del backend están en
[backend.md](../notes/backend.md).

## Formato de una entrada

```markdown
## <La trampa, como afirmación>

**Qué pasó** (fecha, MR): en dos líneas.
**Por qué no avisa:** qué hace que pase los tests o el compilador.
**Qué hacer:** la comprobación concreta antes de repetir el gesto.
```

## Heredadas del frontend anterior

Vistas al revisar el frontend que Sirius sustituye (2026-11-27). No se cometieron aquí, pero son
fáciles de repetir.

## Un PATCH con listas las reemplaza enteras

**Qué pasó:** editar un clip enviaba siempre `category_ids: []` y `tags: []`, porque la tarjeta
no los llevaba, y borraba las categorías y tags del clip.
**Por qué no avisa:** la petición es válida y responde 200.
**Qué hacer:** un formulario de edición parte del detalle completo del recurso, nunca del objeto
de una tarjeta de listado, y envía solo los campos que la persona tocó.

## Un permiso deducido en el cliente acaba mintiendo

**Qué pasó:** la propiedad de un clip se decidía comparando el `@usuario` mostrado con el nombre
de la sesión.
**Por qué no avisa:** coincide casi siempre.
**Qué hacer:** usar los campos `can_edit` y `can_delete` de la respuesta. Un administrador puede
editar un clip ajeno pero no borrarlo; esa asimetría solo la conoce el backend.

## Una URL de blob que no se libera se queda en memoria

**Qué pasó:** la función que revocaba la URL de cada miniatura se devolvía desde dentro de una
función asíncrona, así que nunca se ejecutaba.
**Por qué no avisa:** la imagen se ve bien; la fuga solo se nota tras mucho scroll.
**Qué hacer:** la limpieza de un efecto se devuelve desde el propio efecto, de forma síncrona. Un
test del hook comprueba que `revokeObjectURL` se llama al desmontar.

## Generales

## Cuenta quién lo usa; no te fíes de «su único uso»

**Qué hacer:** antes de mover, renombrar o cambiar la firma de algo exportado, busca todos sus
usos en `src/` y `tests/`, incluidas las claves de texto y las rutas escritas como cadena.

## La longitud avisa de que hay que mirar, no de que hay que partir

**Qué hacer:** pasado de unas 300 líneas, cuenta cuántas responsabilidades nombra el fichero y
parte por esa respuesta, o déjalo como está a propósito. Partir por tamaño reparte una
responsabilidad en dos ficheros.
