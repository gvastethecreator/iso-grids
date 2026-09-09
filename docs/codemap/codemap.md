# Code map: iso-grid-maker

Generated: 2026-09-09T22:53:38Z | Commit: `d501f2660bb0` | Schema: 2
Generation: `7fa5b2828fc9f781ebb047a4420976deb4f6554ba4e5bbf35e5192e155703c3e`
Scope: . | Inventory: working-tree
Nodes: 40 | Edges: 115 | Flows: 0

## Coverage

- Analysis: **partial**; 29 analyzed of 30 included files.
- Configuration files: 1; omitted untracked files: 0.
- Unresolved references and analysis limits: 95.
- Static references and call paths do not prove runtime execution or test coverage.

## Modules

- `App.tsx` | module | Repository | callers: index.tsx | callees: components/Controls.tsx, components/Header.tsx, components/IsometricGrid.tsx, components/ZoomControls.tsx | tests: 0 | entry: none
- `components/Controls.tsx` | module | Repository | callers: App.tsx, components/panels/GridSettingsPanel.tsx, components/panels/StylingPanel.tsx | callees: external:javascript:lucide-react, external:javascript:react, external:javascript:react | tests: 0 | entry: none
- `components/Header.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/IsometricGrid.tsx` | module | Repository | callers: App.tsx, tests/IsometricGrid.test.tsx | callees: external:javascript:gsap, external:javascript:react, external:javascript:react, hooks/useRafThrottledCallback.ts | tests: 1 | entry: none
- `components/ZoomControls.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/panels/ExportMenu.tsx` | module | Repository | callers: App.tsx | callees: external:javascript:lucide-react, external:javascript:react, external:javascript:react | tests: 0 | entry: none
- `components/panels/FloatingPanel.tsx` | module | Repository | callers: App.tsx, components/panels/GridSettingsPanel.tsx, components/panels/StylingPanel.tsx, components/panels/ToolsPanel.tsx | callees: external:javascript:lucide-react, external:javascript:react, external:javascript:react | tests: 1 | entry: none
- `components/panels/GridSettingsPanel.tsx` | module | Repository | callers: App.tsx | callees: components/Controls.tsx, components/panels/FloatingPanel.tsx, external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/panels/StylingPanel.tsx` | module | Repository | callers: App.tsx | callees: components/Controls.tsx, components/panels/FloatingPanel.tsx, external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `components/panels/ToolsPanel.tsx` | module | Repository | callers: App.tsx, hooks/useKeyboardToolShortcuts.ts | callees: components/panels/FloatingPanel.tsx, external:javascript:lucide-react, external:javascript:react | tests: 0 | entry: none
- `external:javascript:@testing-library/react` | external | External | callers: tests/FloatingPanel.test.tsx, tests/FloatingPanel.test.tsx, tests/IsometricGrid.test.tsx, tests/IsometricGrid.test.tsx | callees: none | tests: 4 | entry: none
- `external:javascript:@vitejs/plugin-react` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:gsap` | external | External | callers: components/IsometricGrid.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:lucide-react` | external | External | callers: App.tsx, components/Controls.tsx, components/Header.tsx, components/ZoomControls.tsx | callees: none | tests: 1 | entry: none
- `external:javascript:node:path` | external | External | callers: vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:react` | external | External | callers: App.tsx, App.tsx, components/Controls.tsx, components/Controls.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:react-dom` | external | External | callers: index.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:vite` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:vitest` | external | External | callers: tests/FloatingPanel.test.tsx, tests/FloatingPanel.test.tsx, tests/IsometricGrid.test.tsx, tests/IsometricGrid.test.tsx | callees: none | tests: 6 | entry: none
- `external:javascript:zod` | external | External | callers: utils/gridState.ts | callees: none | tests: 0 | entry: none
- Showing 20 of 40 nodes. Query `impact --module <path>` or open the HTML hierarchy for the rest.

## Edges

- `App.tsx` -> `components/Controls.tsx` | imports
- `App.tsx` -> `components/Header.tsx` | imports
- `App.tsx` -> `components/IsometricGrid.tsx` | imports
- `App.tsx` -> `components/ZoomControls.tsx` | imports
- `App.tsx` -> `components/panels/ExportMenu.tsx` | imports
- `App.tsx` -> `components/panels/FloatingPanel.tsx` | imports
- `App.tsx` -> `components/panels/GridSettingsPanel.tsx` | imports
- `App.tsx` -> `components/panels/StylingPanel.tsx` | imports
- `App.tsx` -> `components/panels/ToolsPanel.tsx` | imports
- `App.tsx` -> `external:javascript:lucide-react` | imports
- `App.tsx` -> `external:javascript:react` | calls
- `App.tsx` -> `external:javascript:react` | imports
- `App.tsx` -> `hooks/useGridEditorState.ts` | calls
- `App.tsx` -> `hooks/useGridEditorState.ts` | imports
- `App.tsx` -> `hooks/useGridView.ts` | calls
- `App.tsx` -> `hooks/useGridView.ts` | imports
- `App.tsx` -> `hooks/useKeyboardToolShortcuts.ts` | calls
- `App.tsx` -> `hooks/useKeyboardToolShortcuts.ts` | imports
- `App.tsx` -> `types.ts` | imports (type only)
- `components/Controls.tsx` -> `external:javascript:lucide-react` | imports
- `components/Controls.tsx` -> `external:javascript:react` | calls
- `components/Controls.tsx` -> `external:javascript:react` | imports
- `components/Header.tsx` -> `external:javascript:lucide-react` | imports
- `components/Header.tsx` -> `external:javascript:react` | imports
- `components/IsometricGrid.tsx` -> `external:javascript:gsap` | imports
- `components/IsometricGrid.tsx` -> `external:javascript:react` | calls
- `components/IsometricGrid.tsx` -> `external:javascript:react` | imports
- `components/IsometricGrid.tsx` -> `hooks/useRafThrottledCallback.ts` | calls
- `components/IsometricGrid.tsx` -> `hooks/useRafThrottledCallback.ts` | imports
- `components/IsometricGrid.tsx` -> `types.ts` | imports (type only)
- `components/ZoomControls.tsx` -> `external:javascript:lucide-react` | imports
- `components/ZoomControls.tsx` -> `external:javascript:react` | imports
- `components/panels/ExportMenu.tsx` -> `external:javascript:lucide-react` | imports
- `components/panels/ExportMenu.tsx` -> `external:javascript:react` | calls
- `components/panels/ExportMenu.tsx` -> `external:javascript:react` | imports
- `components/panels/FloatingPanel.tsx` -> `external:javascript:lucide-react` | imports
- `components/panels/FloatingPanel.tsx` -> `external:javascript:react` | calls
- `components/panels/FloatingPanel.tsx` -> `external:javascript:react` | imports
- `components/panels/GridSettingsPanel.tsx` -> `components/Controls.tsx` | imports
- `components/panels/GridSettingsPanel.tsx` -> `components/panels/FloatingPanel.tsx` | imports
- `components/panels/GridSettingsPanel.tsx` -> `external:javascript:lucide-react` | imports
- `components/panels/GridSettingsPanel.tsx` -> `external:javascript:react` | imports
- `components/panels/GridSettingsPanel.tsx` -> `types.ts` | imports (type only)
- `components/panels/StylingPanel.tsx` -> `components/Controls.tsx` | imports
- `components/panels/StylingPanel.tsx` -> `components/panels/FloatingPanel.tsx` | imports
- `components/panels/StylingPanel.tsx` -> `external:javascript:lucide-react` | imports
- `components/panels/StylingPanel.tsx` -> `external:javascript:react` | imports
- `components/panels/StylingPanel.tsx` -> `types.ts` | imports (type only)
- `components/panels/ToolsPanel.tsx` -> `components/panels/FloatingPanel.tsx` | imports
- `components/panels/ToolsPanel.tsx` -> `external:javascript:lucide-react` | imports
- Showing 50 of 115 edges; JSON contains every edge and its evidence.

## Unknown

- `components/IsometricGrid.tsx:183`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:191`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:196`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:207`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:233`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:239`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:257`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:275`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:282`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:302`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:308`: object-member-call-not-resolved (gsap)
- `components/IsometricGrid.tsx:325`: object-member-call-not-resolved (gsap)

## Flows

- no source-backed call path from a recognized trigger

## Architecture changes

- Nodes: +40 / -0; edges: +115 / -0.
- Boundary changes: 0; new cycles: 0.

## Read next

- Use `status` before relying on this generation.
- Use `impact --changed` for possible impact and related test evidence.
- Use `diff --before <model> --after <model>` for architecture changes.
