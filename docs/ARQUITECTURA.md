# Arquitectura técnica

## Stack principal

- **React 19 + TypeScript** para UI y tipado estático.
- **Vite 8** para desarrollo/build.
- **Rolldown (vía Vite 8)** como bundler base.
- **OXC** (`oxlint` + `oxfmt`) para lint y formato.
- **Vitest** para pruebas unitarias y cobertura.
- **pnpm** como package manager y **Node.js** como runtime de scripts.

## Estructura actual

- `App.tsx`: orquestador de estado global y composición de paneles.
- `components/IsometricGrid.tsx`: render SVG, interacción de canvas y animaciones GSAP.
- `hooks/useHistory.ts`: historial undo/redo con modo efímero.
- `hooks/useDebouncedCallback.ts`: utilitario de debounce para interacciones.
- `components/panels/*`: UI modular por dominio (tools, styling, grid, export).

## Decisiones clave recientes

1. **Eliminación de CDN runtime** (Tailwind/GSAP/importmap) para asegurar reproducibilidad.
2. **Sincronización explícita de vista** (zoom/pan) entre `App` y `IsometricGrid`.
3. **Registro de drag en historial** para que movimientos de label/cell soporten undo/redo.
4. **No mutación de props en render** (ordenamiento de celdas memoizado).

## Calidad y observabilidad

- Scripts de `lint`, `test`, `build` y `check` persisten salida en `logs/`.
- Cobertura habilitada por V8 (`coverage/`).
- Task runner de VS Code en `.vscode/tasks.json`.
