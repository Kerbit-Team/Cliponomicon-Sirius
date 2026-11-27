# multipov — notas

Ver varios clips a la vez, sincronizados: un lienzo donde colocarlos y redimensionarlos, y el
ajuste de tiempo y de audio de cada uno. Requisito: RF-04. **Es lo más complejo de Sirius; su
prueba de concepto va antes que su plan.**

## Lo que ya está decidido

- **El lienzo es código propio** con pointer events (decisión del 2026-11-27). **La prueba de
  concepto lo confirma o lo descarta**: si arrastrar y redimensionar se complica, se reevalúa
  react-grid-layout, preguntando antes.
- **Cada clip es un elemento `<video>` nativo**, gobernado por la lógica de `player` sin sus
  controles. El audio se mezcla con la Web Audio API, una ganancia por clip.
- **Un reloj maestro manda**: los vídeos se corrigen hacia él, con el desfase de cada clip
  aplicado. Qué tolerancia de desincronización es aceptable sale de la prueba de concepto.
- **La composición es parcial cuando falta un permiso**: en el sitio de ese clip va el aviso y
  el resto se ve.
- **La composición se guarda en el backend**: clips, posiciones, desfases y audio.

## Sin construir

Todo. La prueba de concepto responde, con vídeos locales y sin backend: si N vídeos se mantienen
sincronizados al saltar y pausar, si la mezcla de audio funciona con el vídeo y el audio
separados, y si el lienzo propio basta.

## Depende del backend

No existe nada. Falta decidir en equipo quién puede componer (quien tenga un clip, con cualquier
clip público a su alcance, o con aprobación de los demás propietarios), el formato del error por
clip, y que el worker genere el vídeo sin audio y las pistas por separado.
