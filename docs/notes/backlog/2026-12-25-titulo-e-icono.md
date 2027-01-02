# La pestaña dice «Cliponomicon» en todas las páginas y no tiene icono

**Tipo:** bug
**Dónde:** `index.html` y `src/routes/`; se ve en la pestaña del navegador
**Encontrado:** 2026-12-25, en la rama `ui/home-esqueleto` (raider, al revisar la MR !10)

El título es fijo, aunque la instancia tenga otro nombre, y es el mismo en la Home, la Biblioteca y
un clip: con varias pestañas abiertas no se distinguen.

- Un título por página, con `head` de TanStack Router e `instanceName`: «Biblioteca · Cliponomicon».
- Un icono con el logotipo. De momento puede ir en morado, aunque la instancia elija otro color.

**Arreglarlo cuesta:** su propia rama, cuando la MR !10 esté mergeada. Mueve `index.html`, las
rutas, el diccionario y un icono nuevo.
