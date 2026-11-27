# La imagen final pesa casi el doble de lo previsto

**Tipo:** práctica
**Dónde:** `Dockerfile` (etapa `runtime`)
**Encontrado:** 2026-11-27, en la rama `chore/bootstrap`

`./run image` da una imagen de 91,8 MB con la aplicación vacía. *Architecture* preveía unos
50 MB. No se ha mirado de dónde sale la diferencia: la imagen base `nginx-unprivileged`, o algo
copiado de más.

**Arreglarlo cuesta:** medir las capas con `docker history sirius:local`; según lo que salga,
cambiar la etiqueta de la imagen base o lo que copia la última etapa.
