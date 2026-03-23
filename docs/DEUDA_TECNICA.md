# Deuda técnica

## Alta prioridad

1. **Cobertura de componentes complejos**
   - Falta testear `IsometricGrid` a nivel de interacción compleja (drag + zoom + export).

2. **Validación fuerte de JSON importado**
   - Actualmente hay sanitización básica; conviene usar validación estructural con schema.

3. **Refactorización de `App.tsx`**
   - Aún centraliza mucha coordinación; conviene extraer hooks de dominio por feature.

## Media prioridad

1. **Performance en grillas grandes**
   - Evaluar throttling adicional en eventos de mouse wheel y drag.

2. **Paneles flotantes**
   - Mejorar accesibilidad de teclado y focus management.

3. **Estrategia de snapshot de historial**
   - Formalizar convenciones de cuándo usar `saveSnapshot` para evitar casos frontera.

## Baja prioridad

1. **Limpieza de artefactos heredados**
   - Revisar archivos legacy no usados en próximas iteraciones.

2. **Documentación visual**
   - Incluir diagramas de flujo de interacción canvas/tools.
