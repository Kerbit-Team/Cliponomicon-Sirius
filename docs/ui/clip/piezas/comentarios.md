# Comentarios

**Estado:** PENDIENTE de construir; diseño aprobado el 2026-12-28. · **Se construye en:**
`src/features/comments/`, con el selector de emojis de `src/features/reactions/`

La lista y el campo para escribir. Van en el [panel](panel.md) y, en [móvil](movil.md), debajo.

## La lista

- **Escritorio: del más antiguo al más nuevo**, con el campo al pie. **Móvil: del más nuevo al más
  antiguo**, con el campo encima. En los dos, el que acabas de enviar queda junto al campo.
- **Uno borrado no se enseña.** El backend lo devuelve con `deleted: true` y sin texto; se quita
  antes de pintar. Una página con todos borrados no es el final: se pide la siguiente.
- **Cada uno:** inicial, usuario, fecha y texto; «editado» junto a la fecha si `edited_at` tiene
  valor. Sin usuario, «Anónimo», como en el [panel](panel.md#autor).
- **Largo:** cinco líneas y «Leer más», que lo abre en su sitio. «Leer menos» queda a la vista al
  pie y devuelve a su primera línea.

## Cargar más

- **De 100 en 100**, el máximo de la API (si no se pide, da 20): casi ningún clip pasará de una
  página. La siguiente se pide al acercarse al final, y mientras llega sale «Cargando más
  comentarios».
- **Si falla,** la misma línea pasa a «No se han podido cargar más» con «Reintentar». Los ya
  cargados siguen ahí.
- **Se juntan por `id`:** con `offset`, un comentario nuevo mueve las páginas y puede llegar
  repetido.
- **Los más nuevos primero, mientras el backend no dé ese orden:** se pide la primera página y se
  mira `total`. Con 100 o menos basta darle la vuelta; con más, se piden las páginas desde el final.
- **Al enviar en escritorio con páginas sin cargar,** se cargan antes de bajar: si no, el tuyo
  quedaría a continuación de uno de hace meses.

## Escribir

- **Escritorio:** Intro envía y Mayúsculas+Intro salta de línea; mientras se compone un carácter
  (`isComposing`), Intro no envía. **Móvil:** Intro salta de línea y se envía con la flecha.
- **El campo se vacía cuando el backend responde bien.** Mientras tanto no se puede enviar otra vez.
  Si falla, el texto se queda: «No se ha podido enviar. Tu texto sigue aquí: vuelve a intentarlo.»
- **Al enviar, en escritorio la lista baja hasta el nuevo;** en móvil la vista no se mueve, porque
  aparece justo debajo del campo.
- **Cada clip guarda su borrador** en memoria, hasta recargar. Pasar de clip y volver lo devuelve.
- **El campo crece** hasta 112 px y luego se desplaza por dentro.
- **La cuenta de caracteres sale al pasar del 90 %** del máximo. El esquema dice 10.000; el real es
  un ajuste de la instancia que aún no se puede leer, así que un 422 se trata como fallo al enviar.
- **Sin sesión:** «Entra para comentar y reaccionar.» e «Iniciar sesión» en el sitio del campo.

## Editar y borrar

- **El menú ⋮** sale con `can_edit` o `can_delete`, y enseña solo lo que se puede hacer.
- **Editar** cambia el texto por un campo en el sitio del comentario, con el foco al final. Esc
  cancela e Intro guarda; en móvil, dos botones. Guardar sin cambios cierra sin pedir nada.
- **Si no se guarda,** el campo sigue abierto con el texto y un aviso igual que el de enviar.
- **Borrar** pide confirmarlo en el mismo botón («Sí, borrarlo»). Después desaparece y el recuento
  baja uno.

## Emojis

- **La cara, dentro del campo y a la izquierda de la flecha**, abre el selector de las reacciones.
  También al editar.
- **El emoji entra donde está el cursor**, o en lugar de lo seleccionado, y el cursor queda detrás.
- **En escritorio el selector se cierra** al elegir, salvo con Mayúsculas, y el foco vuelve al
  campo. En móvil sigue abierto, y [ocupa el sitio del teclado](movil.md#el-teclado).

## Enlaces

- **Solo `http://` y `https://`** se convierten en enlace; cualquier otro esquema se queda en texto.
- **Se abren en otra pestaña**, con `rel="noopener nofollow ugc"`. Sin vista previa: pedirla diría a
  esa web quién está mirando.
- **El punto, la coma o el paréntesis que cierran la frase no son parte del enlace.**
- **El texto se parte en trozos y React los pinta.** Nunca se inserta como HTML.

## Otros estados

- **No cargan:** «No se han podido cargar los comentarios.» y «Reintentar». El campo sigue ahí.
- **Vacío:** «Todavía no hay ninguno. Escribe el primero.»; sin sesión, solo la primera frase.
- **Recuento:** al lado del título, sin los borrados. Falta saber si `comment_count` y `total` los
  incluyen ([backend.md](../../../notes/backend.md)).

## Tests

- Enlaces: con punto final, entre paréntesis, dos en una frase, `javascript:` y texto sin enlace.
- Orden en cada ancho; 100, 101 y 250 comentarios; repetidos entre páginas; una página de borrados.
- Enviar con páginas pendientes, enviar dos veces seguidas y enviar con fallo.
- Borrador al pasar de clip y volver.
- Emoji en medio del texto y sobre una selección.
