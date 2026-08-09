# Arquitectura

ISO Grid es una SPA 100% client-side. No tiene backend ni persistencia remota; los archivos JSON son el límite de entrada/salida del estado.

## Flujo principal

1. `App.tsx` compone paneles y coordina herramientas, selección, vista y archivos.
2. `useGridEditorState` conserva el estado validado y su historial undo/redo.
3. `IsometricGrid` proyecta el dominio a SVG y gestiona paint, drag, pan y zoom.
4. Los paneles reciben valores y callbacks; no mantienen una copia del dominio.
5. `gridState.ts` valida y sanea JSON antes de reemplazar el estado activo.

## Límites

- `types.ts`: contratos de grilla, celdas, etiquetas y vista.
- `utils/gridState.ts`: defaults, normalización y esquema Zod.
- `hooks/`: estado e interacciones reutilizables.
- `components/panels/`: controles por dominio.
- `components/IsometricGrid.tsx`: render e interacción SVG; GSAP queda aislado aquí.

## Decisiones vigentes

- pnpm y Node son el único toolchain operativo; no hay requisito de Bun.
- Las importaciones de CSS se tipan con `vite/client` para TypeScript 7.
- `vite.config.ts` conserva tipos compatibles con los plugins de Vite y expone el bloque `fmt` que Vite+ usa para excluir artefactos generados.
- El color usa controles nativos: menos JS, mejor entrada táctil y menor superficie de dependencias.
- Los listeners globales de drag se instalan de forma estable y leen las props vigentes desde una ref; los cambios de estado ya no recrean listeners.
- Las interacciones de alta frecuencia pasan por `requestAnimationFrame`.
- La exportación clona el SVG y elimina overlays de preview/selección.
- Los comandos son directos y no generan logs residuales por defecto.
- En viewports de hasta 640 px los paneles inician colapsados para conservar el canvas; cada encabezado sigue disponible con teclado o toque.
- Las URLs temporales de exportación se liberan después de iniciar la descarga, no en el mismo tick.

## Calidad

`pnpm run check` valida formato, lint, tipos y pruebas. `pnpm run ci` agrega el build de producción. El mapa generado vive en `docs/codemap/`.
