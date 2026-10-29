# Architecture

ISO Grid is a client-side SPA. It has no backend and no remote persistence. JSON files are the only state I/O.

## Main flow

1. `App.tsx` composes panels and coordinates tools, selection, and view. File export/import is delegated to `utils/gridIO.ts`.
2. `useGridEditorState` keeps the validated state and its undo/redo history.
3. `IsometricGrid` projects the domain to SVG and handles paint, drag, pan, and zoom.
4. Panels receive values and callbacks. They do not keep a copy of the domain.
5. `gridState.ts` validates and sanitizes JSON before it replaces the active state.

## Boundaries

- `types.ts`: contracts for the grid, cells, labels, and view.
- `utils/gridState.ts`: defaults, normalization, and the Zod schema.
- `utils/gridIO.ts`: SVG/PNG export, JSON save, and JSON import. Export and import use the DOM and file APIs; state rules stay in `gridState.ts`.
- `components/Notice.tsx`: inline `role="alert"` message for import errors.
- `hooks/`: reusable state and interaction hooks.
- `components/panels/`: controls grouped by domain.
- `components/IsometricGrid.tsx`: SVG render and interaction. GSAP stays isolated here.

## Current decisions

- pnpm and Node are the only operational toolchain. A second JavaScript package manager is not required.
- CSS imports are typed with `vite/client` for TypeScript 7.
- `vite.config.ts` keeps types compatible with Vite plugins and exposes the `fmt` block that Vite+ uses to exclude generated artifacts.
- Paint and label colors use native `<input type="color">` controls.
- Chrome and canvas share `#111` / `#BBB`. Invert is `data-theme` on `documentElement`. Grid fill is an SVG halftone of those two colors. `halftoneOpacity` is in the grid JSON. Painted cells stay in the grid JSON.
- Global drag listeners are installed once and read current props from a ref. State changes must not recreate those listeners.
- High-frequency interactions go through `requestAnimationFrame`.
- Export clones the SVG, removes preview/selection overlays, and bakes `--paper` / `--ink` so the file does not depend on page CSS.
- Commands are direct and must not write leftover logs by default.
- On viewports up to 640 px, panels start collapsed so the canvas stays visible. Each header still works with keyboard or touch.
- Import errors show in a dismissible inline notice, not a native `alert()`. A successful import clears it.
- Temporary export URLs are released after the download starts, not on the same tick.

## Quality

`pnpm run check` validates format, lint, types, and tests. `pnpm run ci` also runs the production build. The generated map lives in `docs/codemap/`.
