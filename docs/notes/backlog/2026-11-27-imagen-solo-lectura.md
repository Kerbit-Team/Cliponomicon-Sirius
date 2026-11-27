# La imagen final no arranca con el sistema de ficheros en solo lectura

**Tipo:** práctica
**Dónde:** `Dockerfile` (etapa `runtime`) y `docker/nginx/default.conf.template`
**Encontrado:** 2026-11-27, en la rama `chore/bootstrap`

Con `docker run --read-only --tmpfs /tmp`, el arranque falla: el script de nginx que aplica las
variables de entorno escribe en `/etc/nginx/conf.d/`, que queda de solo lectura. Sin esa opción
la imagen funciona. Solo importa si el despliegue la monta así.

**Arreglarlo cuesta:** generar la configuración en `/tmp` e incluirla desde allí, o documentar
que hace falta un `tmpfs` en `/etc/nginx/conf.d`. Antes hay que saber cómo la despliega Coolify.
