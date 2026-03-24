# Deuda técnica

## Alta prioridad

1. **Cobertura de componentes complejos**
   - Falta testear `IsometricGrid` a nivel de interacción compleja (drag + zoom + export).

## Media prioridad

1. **Performance en grillas grandes**
   - Evaluar throttling adicional en eventos de mouse wheel y drag.

2. **Paneles flotantes**
   - Mejorar accesibilidad de teclado y focus management.

3. **Estrategia de snapshot de historial**
   - Formalizar convenciones de cuándo usar `saveSnapshot` para evitar casos frontera.

4. **Refactor fino restante de `App.tsx`**
   - El orquestador principal ya delega estado, vista y shortcuts en hooks dedicados.
   - Aún puede extraerse la lógica de export/import y paneles de label si se busca una composición todavía más granular.

## Baja prioridad

1. **Limpieza de artefactos heredados**
   - Revisar archivos legacy no usados en próximas iteraciones.

2. **Documentación visual**
   - Incluir diagramas de flujo de interacción canvas/tools.

## Resuelto en esta iteración

- **Validación fuerte de JSON importado**
  - Se implementó validación estructural con `zod` en `utils/gridState.ts`.
  - La importación ahora devuelve errores legibles por campo y sanea el estado antes de aplicarlo.

- **Refactorización principal de `App.tsx`**
  - Se extrajo la coordinación de estado a `useGridEditorState`.
  - Se extrajo la sincronización de zoom/pan a `useGridView`.
  - Se extrajeron los atajos de teclado a `useKeyboardToolShortcuts`.
