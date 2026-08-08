# Tareas realizadas

> Las referencias a Bun registran la sesión original. El flujo vigente usa pnpm desde 2026-08-08.

## Infraestructura y toolchain

- Migración de scripts a **Bun**.
- Actualización a **Vite 8**.
- Configuración de **Vitest + coverage (v8)**.
- Integración de **OXC** (`oxlint`, `oxfmt`) en scripts.
- Incorporación de dependencias para **Vite+** y scripts `vp:*`.

## Calidad y DX

- Se creó `scripts/run-task.mjs` para persistir logs en `logs/`.
- Se añadió `.vscode/tasks.json` con nombres cortos y emojis.
- Se reforzó `tsconfig.json` con `strict` y opciones de robustez.

## Frontend y runtime

- Eliminación de CDN y `importmap` en `index.html`.
- Traspaso de estilos a `index.css` (sin rediseñar UI).
- Integración de GSAP vía paquete NPM (sin global `any`).
- Mejora de shortcuts para ignorar campos editables reales.
- Corrección de sincronización de zoom/pan entre controles y canvas.
- Movimientos drag de celdas/labels ahora preservan historial undo/redo.
- Corrección de mutación accidental por `sort` directo sobre props.
- Refactor principal de `App.tsx` usando hooks de dominio:
  - `useGridEditorState`
  - `useGridView`
  - `useKeyboardToolShortcuts`
- Endurecimiento de importación JSON mediante schema validation con `zod`.
- Throttling con `requestAnimationFrame` integrado en interacciones intensivas de `IsometricGrid`.
- Mejora de accesibilidad en `FloatingPanel`:
  - foco más predecible al expandir/colapsar
  - `aria-*` para contenido/control
  - movimiento del panel con teclado

## Testing

- Nuevos tests unitarios para:
  - `useHistory`
  - `useDebouncedCallback`
  - utilitario `isTypingTarget`
  - `gridState` (sanitización y validación estructural)
  - `IsometricGrid` (paint drag, zoom wheel, commit de drag)
  - `FloatingPanel` (teclado, expansión y foco)

## Validación reciente

- `bun run format` ✅
- `bun run check` ✅
- `bun run build` ✅
- Cobertura actual reportada por Vitest: 16 tests aprobados.
