# categories — notas

Las categorías (juegos y categorías propias): su vista en cards, los clips de una categoría, y
para un admin, crearlas y elegir sus imágenes. Requisitos: RF-11, RNF-03, RNF-08.

## Lo que ya está decidido

- **Una categoría no tiene por qué ser un juego.** Se puede crear desde cero, con su nombre y
  sus imágenes, sin pasar por SteamGridDB.
- **Elegir imágenes de SteamGridDB es un modal de búsqueda y selección**; el backend hace de
  intermediario, y sus resultados sí vienen paginados (`has_more`, `next_offset`).
- **Los clips de una categoría son el listado de `clips` con un filtro en la URL**, no un
  segundo listado.
- **El tamaño de las cards es la misma preferencia que en `clips`.**
- **Crear, editar y borrar son de admin**; la interfaz los muestra según el rol que dé `auth`.

## Sin construir

Todo. El frontend anterior solo tenía seis juegos de ejemplo escritos a mano.

## Depende del backend

La ruta es `/category`, en singular. La lista no pagina ni trae cuántos clips tiene cada
categoría. Las miniaturas son URL externas de SteamGridDB; subir una imagen propia y servirla
desde la instancia está en el TODO del backend.
