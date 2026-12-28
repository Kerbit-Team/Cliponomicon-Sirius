# Panel y reacciones

**Estado:** PENDIENTE de construir; diseño aprobado el 2026-12-28. · **Se construye en:**
`src/features/clips/` el panel y `src/features/reactions/` las reacciones

Lo que se lee de un clip y lo que se hace con él, al lado del vídeo o debajo en
[móvil](movil.md). Los comentarios van aparte, en [comentarios](comentarios.md).

## De arriba abajo

1. **Cabecera fija (56 px):** autor y fecha; abrir la página del clip, ocultar el panel y cerrar. En
   móvil no hay cabecera, y autor y fecha van bajo el título.
2. **Título**, y **descripción** si la hay.
3. **Categorías, etiquetas y «Editado»**, en una fila que salta de línea. Sin ninguno, no hay fila.
4. **Acciones:** favorito con su recuento, visto, copiar enlace y, si `can_edit`, «Gestionar».
5. **Reacciones.**
6. **Comentarios**, con el campo para escribir fijo al pie en escritorio.

La cabecera y el campo no se mueven: se desplaza lo de en medio.

## Autor

- **El nombre lleva a los clips de esa persona** y se enseña como `@usuario`.
- **Sin nombre, «Anónimo»**: sin arroba, sin enlace y con una silueta en lugar de la inicial. En
  los comentarios `author.username` puede venir vacío; en un clip el esquema dice que nunca, así
  que ahí es solo una red.

## Textos que no caben

- **Título y descripción:** dos líneas cada uno, y un solo «Ver más» que abre los dos.
- **Usuario, categoría y etiqueta:** una línea. Enteros al pasar el ratón o al llegar con el
  teclado, en un aviso propio: el del navegador tarda y no sale con el teclado.
- **«Ver más» solo sale si hay algo cortado**, y eso se mide (`scrollHeight` mayor que
  `clientHeight`), también al cambiar el ancho; contar letras falla. En móvil cuentan también
  usuario, categoría y etiqueta, porque «Ver más» es la única forma de leerlos. En el canvas se
  aproxima por número de letras.
- **Abierto, «Ver menos» queda a la vista** al pie mientras se lee, y al pulsarlo se vuelve arriba.
- **Los saltos de línea se respetan** y una palabra larguísima se parte.
- **Los enlaces de la descripción se pulsan**, con las reglas de
  [comentarios](comentarios.md#enlaces).
- Máximos del esquema: título 255, descripción 5.000, usuario, categoría y etiqueta 100.

## Categorías

`categories` es una lista: **salen todas en la misma fila**, cada una con su imagen, su nombre y su
enlace. Hoy ningún clip visible tiene más de una, y uno no tiene ninguna.

## Reacciones

- **Cada emoji distinto es un botón con su recuento.** Pulsarlo pone o quita la tuya; la tuya va
  resaltada. Al final, el botón que abre el selector.
- **Hasta siete distintos salen todos. Con ocho o más, salen seis y un «+N»** que abre el resto y
  pasa a «Menos». Con el botón de añadir llenan dos filas en un panel de 324 px. «+1» nunca
  sale: ocuparía lo mismo que la reacción que esconde.
- **Las tuyas están siempre entre las seis**, aunque sean las menos votadas: son las que se quitan.
- **De más a menos votos, y el orden no cambia mientras el clip está abierto.** Si se reordenara al
  pulsar, el botón se movería bajo el dedo. Una nueva se añade al final.
- **Las palabras de la web anterior se pintan y se suman como su emoji**; la tabla está en las
  [notas de `reactions`](../../../../src/features/reactions/AGENTS.md).
- **Al llegar al máximo** (hoy 2, un 409): «Ya tienes 2 reacciones en este clip. Quita una para
  poner otra.» El número sale de la configuración de la instancia cuando exista.
- **Sin sesión** se ven los recuentos y funciona «+N», pero no se pulsan ni hay botón de añadir.

## Acciones

- **Favorito, visto y reacciones cambian al pulsar** y vuelven atrás con un aviso si el backend los
  rechaza.
- **Copiar enlace** copia `/clip/:id` y confirma en el propio botón durante 2 segundos.
- **Sin sesión** solo queda copiar enlace.

## Mientras carga

Cabecera con sus botones, y esqueletos en lugar de los textos. El vídeo no espera al panel.

## Tests

- `like` y 👍 en el mismo clip dan un solo botón con la suma. `❤` y `❤️` también: son el mismo emoji
  con y sin selector de variante.
- 7 y 8 reacciones distintas; una propia que quedaría escondida; sin sesión.
- Cero, una y dos categorías; sin autor; sin descripción.
- «Ver más» no sale si nada está cortado.
- El 409 enseña el aviso y no cambia el recuento.
