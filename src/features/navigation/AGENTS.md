# navigation — notas

El marco de todas las páginas: barra superior, barra lateral, carril de iconos y barra inferior.
La raíz de las rutas monta `AppShell`, que es quien pone el `<main>`; una página no lleva el suyo.
Cómo se ve vive en [docs/ui/home/](../../../docs/ui/home/README.md).

## Cómo encaja

- **Los destinos están una sola vez, en `nav-items.ts`.** La barra lateral, el carril y la barra
  inferior eligen de ahí. Un destino sin `to` no tiene página todavía y sale desactivado, como
  «Próximamente»; **al construir su página basta con darle su `to`** y se enciende en todas partes.
- **El ancho lo decide solo el CSS**, sin medir la ventana en JavaScript: desde 1280 px, la barra
  lateral; desde 768, el carril; por debajo, la barra inferior.
- **☰ hace dos cosas según el ancho.** Desde 1280 px pliega la barra al carril y lo guarda en la
  preferencia `nav-collapsed`; por debajo abre la barra completa encima de la página, en un
  `<dialog>` nativo que ya trae el foco, Escape y el fondo.
- **Quién ha entrado lo dice `useSession()` de `auth`**, que se lee en `AppShell` y baja por
  props. Sin sesión no hay grupo «Tú» ni Subir, y el avatar es «Iniciar sesión».
- **El `sticky` de una página cuenta con la barra superior**: mide 56 px (`top-14`).

## Sin construir

El buscador (espera a la Biblioteca), Subir, las sugerencias de la campana, el menú del avatar e
«Iniciar sesión» están dibujados y desactivados.
