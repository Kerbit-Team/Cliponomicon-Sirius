# ui — notas

Los componentes de shadcn sobre Base UI. Son código nuestro: los trae su CLI y aquí se adaptan. No
saben nada del dominio.

## Añadir uno

`./run pnpm dlx shadcn@<versión> add <componente>` lo deja en esta carpeta; `components.json` ya
dice dónde. Después se adapta a mano, porque **los nombres de color de shadcn no son los nuestros**:

| shadcn | Sirius |
|---|---|
| `background` | `canvas` |
| `popover`, `muted`, `secondary`, `accent` (al señalar) | `surface-raised`, o `line` encima de ella |
| `foreground`, `*-foreground` | `content` |
| `muted-foreground` | `content-muted` |
| `primary` | `accent-strong` |
| `border`, `input` | `line` |
| `destructive` | `danger` |

- **Ojo con `accent`**: en shadcn es el fondo gris al señalar; aquí, el color de la marca.
- **`cn` se importa de `@/shared/lib/cn`**, no del paquete: ese es el que conoce nuestros tokens.
  Sin él, `text-card` junto a un color desaparece sin avisar. **La CLI escribe `from "cn"`**, aunque
  `components.json` apunte al nuestro (comprobado con la 4.24.1, 2027-01-02): se cambia a mano.
- **El foco no se toca**: lo pinta `:focus-visible` en `app.css` para toda la web, así que se quitan
  los `focus-visible:ring-*`.
- **Se quitan las partes que nadie usa** y los textos en inglés, como el «Close» de Dialog.
- **Un fichero lleva la familia entera** (`Dialog`, `DialogTitle`…), como lo escribe la CLI. El
  porqué está en [code.md](../../../docs/rules/code.md).
