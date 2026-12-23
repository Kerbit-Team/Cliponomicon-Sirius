# upload — notas

Subir un clip: elegir el fichero, rellenar sus datos, seguir el progreso y el procesado. Incluye
elegir la miniatura. Requisito: RNF-11.

## Lo que ya está decidido

- **La subida es una sola petición multipart**, de hasta 500 MB, MP4 o WebM y 300 s como máximo.
  No es reanudable. El tamaño y el tipo se comprueban en el cliente antes de enviar; la duración
  también, leyéndola del vídeo, porque el backend la valida después de recibirlo todo.
- **El progreso es real**, medido en el cliente; `fetch` no informa del progreso de subida, así
  que esta petición puede necesitar otro mecanismo. Se decide al construirla.
- **Se envía una `Idempotency-Key`** por intento, para que un reintento no duplique el clip.
- **Tras subir, el clip queda pendiente de procesar.** No hay tiempo real: su estado se consulta
  repitiendo la petición del detalle, con un intervalo que se alarga.
- **Los tags se crean antes** (`POST /tags`) y se envían por identificador, seis como máximo.
- **Se conserva del frontend anterior**: el título se rellena con el nombre del fichero, la vista
  previa respeta la proporción real, y un error devuelve al formulario sin perder lo escrito.
- **La subida se alcanza en cualquier ancho**; en el anterior desaparecía por debajo de 1080 px.

## Sin construir

Todo.

## Depende del backend

La miniatura (RNF-11) se cambia después de subir, en `PUT /videos/{id}/thumbnail`, con un instante o
con una imagen; responde 202 y la hace el worker. Quién puede ver el clip va en `access_rules`, un
texto cuyo formato el esquema no dice. El 413 de vídeo demasiado grande devuelve un objeto
con los límites, a diferencia de los demás errores.
