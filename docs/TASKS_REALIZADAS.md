# Tareas realizadas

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

## Testing

- Nuevos tests unitarios para:
  - `useHistory`
  - `useDebouncedCallback`
  - utilitario `isTypingTarget`
  - `gridState` (sanitización y validación estructural)

## Validación reciente

- `bun run format` ✅
- `bun run check` ✅
- `bun run build` ✅
- Cobertura actual reportada por Vitest: 11 tests aprobados.
