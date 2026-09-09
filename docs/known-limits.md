# Known limits

No product blockers.

## Remaining work

1. Raise coverage of `useGridEditorState`, `useGridView`, and shortcuts. Focused coverage is 57.14% of statements. Pure `gridState` paths are at 100%.
2. Extract export/import from `App.tsx` only when a second output or format justifies the boundary. Keeping it in the orchestrator avoids a premature abstraction.
3. Add a visual diagram of the tool-to-SVG-to-history flow if onboarding needs it.
