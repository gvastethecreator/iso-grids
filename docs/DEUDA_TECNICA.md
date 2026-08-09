# Deuda técnica vigente

No quedan bloqueantes conocidos después del mantenimiento de 2026-08-09.

## Media

1. Elevar la cobertura de `useGridEditorState`, `useGridView` y shortcuts. La cobertura focal actual es 57,14% de statements; las rutas puras de `gridState` llegan a 100%.
2. Extraer exportación/importación de `App.tsx` solo cuando una segunda salida o formato justifique el límite. Hoy mantenerla en el orquestador evita una abstracción prematura.

## Baja

1. Añadir un diagrama visual del flujo herramienta → interacción SVG → historial si el equipo necesita onboarding adicional.

## Resuelto

- El chunk principal bajó de 525,72 kB a ≈379,3 kB al eliminar `react-color`; ya no dispara la advertencia de 500 kB.
- Los listeners globales de drag dejaron de reinstalarse en cada cambio de props.
- Los comandos dejaron de producir `logs/` residuales.
- El estado JSON mantiene validación Zod antes de aplicarse.
- SVG, PNG y JSON se descargan correctamente desde el build de producción.
- Los paneles ya no cubren el canvas al iniciar en viewports móviles.
