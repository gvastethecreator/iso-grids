# Usage and development

## Prepare the project

Requires pnpm 12 or later, and Node `^22.22.2`, `^24.15.0` or `>=26`.

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Vite serves the editor at http://localhost:33777.

## Editor

- `V`: select, move cells or labels, and pan the view.
- `B`: paint cells with the active color.
- `T`: create labels.
- `Ctrl+Z` / `Ctrl+Shift+Z`: undo / redo.
- Wheel: zoom centered on the pointer.
- Lower-right menu: export SVG or PNG, or save and load JSON. A rejected JSON file shows its reasons in a dismissible notice at the top.
- `BW` in the header inverts chrome and canvas between `#111` and `#BBB`. Grid fill is a two-color halftone; Styling controls its opacity.

Panel headers accept arrow keys to move, `Enter`/Space to open or close, and `Escape` to close.
On screens up to 640 px, panels start collapsed so the grid stays visible.

## Commands

| Command                  | Use                            |
| ------------------------ | ------------------------------ |
| `pnpm run dev`           | development server             |
| `pnpm run preview`       | production preview             |
| `pnpm run build`         | production build               |
| `pnpm run test`          | tests and coverage             |
| `pnpm run check`         | format, lint, types, and tests |
| `pnpm run ci`            | `check` and build              |
| `pnpm run deps:outdated` | outdated direct dependencies   |
| `pnpm run deps:audit`    | security audit                 |

`check` runs format, lint, TypeScript 7, and the test suite with coverage. The commands do not create permanent logs.

## VS Code tasks

`🚀 Dev`, `👀 Preview`, `🧪 Test`, `👁️ Watch`, `🧹 Lint`, `✨ Format`, `🔷 Type`, `🏗️ Build`, `✅ Check`, `🤖 CI`, `📦 Outdated`, and `🛡️ Audit`.
