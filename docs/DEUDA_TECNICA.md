# Deuda técnica

## Alta prioridad

## Media prioridad

1. **Estrategia de snapshot de historial**
   - Formalizar convenciones de cuándo usar `saveSnapshot` para evitar casos frontera.

2. **Refactor fino restante de `App.tsx`**
   - El orquestador principal ya delega estado, vista y shortcuts en hooks dedicados.
   - Aún puede extraerse la lógica de export/import y paneles de label si se busca una composición todavía más granular.

3. **Performance de bundle**
   - El build sigue emitiendo advertencia por chunk principal > 500 kB.
   - Evaluar code-splitting o lazy loading de paneles/utilidades secundarias.

## Baja prioridad

1. **Limpieza de artefactos heredados**
   - Revisar archivos legacy no usados en próximas iteraciones.

2. **Documentación visual**
   - Incluir diagramas de flujo de interacción canvas/tools.

## Resuelto en esta iteración

- **Cobertura de componentes complejos**
  - Se añadieron pruebas para `IsometricGrid` cubriendo paint click+drag, zoom con wheel y commit de drag sobre celdas.

- **Performance en grillas grandes**
  - Se integró `useRafThrottledCallback` en drag, mouse move y wheel dentro de `IsometricGrid` para reducir trabajo por frame.

- **Paneles flotantes**
  - Se mejoró accesibilidad de teclado y focus management en `FloatingPanel`.
  - El panel ahora expone atributos accesibles, soporta movimiento con flechas y gestiona mejor el foco al expandir/colapsar.

- **Validación fuerte de JSON importado**
  - Se implementó validación estructural con `zod` en `utils/gridState.ts`.
  - La importación ahora devuelve errores legibles por campo y sanea el estado antes de aplicarlo.

- **Refactorización principal de `App.tsx`**
  - Se extrajo la coordinación de estado a `useGridEditorState`.
  - Se extrajo la sincronización de zoom/pan a `useGridView`.
  - Se extrajeron los atajos de teclado a `useKeyboardToolShortcuts`.
