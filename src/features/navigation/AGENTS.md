# navigation — notas

El marco de todas las páginas: barra superior, barra lateral, carril de iconos y barra inferior.
La raíz de las rutas monta `AppShell`, que es quien pone el `<main>`; una página no lleva el suyo.
Cómo se ve vive en [docs/ui/home/](../../../docs/ui/home/README.md).

## Cómo encaja

- **Los destinos están una sola vez, en `nav-items.ts`**, también «Iniciar sesión» y «Subir». Las
  barras los dibujan como entrada (`NavEntry`) o como botón (`NavButton`). Un destino sin `to` no
  tiene página todavía y sale desactivado, como «Próximamente»; **al construir su página basta con
  darle su `to`** y se enciende en todas partes.
- **El ancho lo decide solo el CSS**, sin medir la ventana en JavaScript: desde 1280 px, la barra
  lateral; desde 768, el carril; por debajo, la barra inferior.
- **Hay dos ☰, uno por ancho.** Desde 1280 px pliega la barra al carril y lo guarda en la
  preferencia `nav-collapsed`; por debajo, `MenuDrawer` abre la barra completa encima de la página.
- **Quién ha entrado lo dice `useSession()` de `auth`**, que se lee en `AppShell` y baja por props.
  Sin sesión no hay grupo «Tú» ni Subir, y el avatar es «Iniciar sesión». **Mientras carga, o
  si no se pudo saber de quién es, no se ofrece iniciar sesión**: hay un token, así que casi siempre
  es alguien que ya entró.
- **El alto de la barra superior es el token `topbar`** (`top-topbar`, `h-topbar`): lo que se queda
  fijo bajo ella lo usa, nunca un número.
- **En móvil en vertical las dos barras se ven siempre** ([docs/ui/](../../../docs/ui/README.md)).

## Sin construir

El buscador (espera a la Biblioteca), Subir, las sugerencias de la campana, el menú del avatar e
«Iniciar sesión» están dibujados y desactivados.
