# Known limits

No product blockers.

## Remaining work

1. Raise coverage of the export path in `utils/gridIO.ts`. SVG serialization and JSON import are tested. The PNG branch (image decode, canvas draw, download) needs a real canvas and is only checked by hand. Focused coverage is about 82% of statements; `gridState` paths are at 100%.
2. `components/` is outside the coverage scope. Panels and `IsometricGrid` have behavior tests for the main flows only.
3. Add a visual diagram of the tool-to-SVG-to-history flow if onboarding needs it.

## Done

- Import and export live in `utils/gridIO.ts`. `App.tsx` only wires them to the UI.
- Import errors appear in an inline `role="alert"` notice (`components/Notice.tsx`) instead of a native `alert()`.
- `useGridEditorState`, `useGridView` and the keyboard shortcuts have behavior tests.
