# Tareas realizadas

## Mantenimiento 2026-08-09

- pnpm 11.21 quedó fijado como package manager canónico; no existe dependencia operativa de Bun.
- Se actualizaron todos los paquetes directos y se migraron TypeScript 7, jsdom 30, Oxfmt 0.62 y Vite+ 0.2.8.
- Se elevó el engine de Node al mínimo real de jsdom 30.
- Se eliminó `react-color` y sus tipos; los selectores nativos redujeron el JS de producción 27,9%.
- Se retiraron los directos sin uso `@gsap/react` y `rolldown` (Rolldown sigue provisto por Vite).
- Se estabilizaron los listeners de drag de `IsometricGrid`.
- Se corrigió la exportación SVG/PNG: el contenedor referenciado se usa directamente y las URLs temporales no se revocan antes de la descarga.
- Los paneles inician colapsados en pantallas pequeñas y mantienen el canvas utilizable.
- Se eliminó el wrapper de comandos que creaba logs y los punteros/documentos sin contenido propio.
- Se actualizaron README, arquitectura, dependencias, guía, deuda, `.gitignore` y tareas de VS Code.
- Se regeneró el lockfile y se revisaron changelogs oficiales.

## Base funcional existente

- Estado e historial delegados a hooks de dominio.
- Atajos que ignoran campos editables.
- Zoom/pan sincronizados y drag compatible con undo/redo.
- Validación Zod de JSON importado.
- Throttling con `requestAnimationFrame` en interacciones intensivas.
- Paneles flotantes con teclado, foco y atributos accesibles.
- Pruebas de historial, debounce, estado, grilla y paneles, incluido el arranque responsive.

La evidencia completa de esta iteración está en [MAINTENANCE_2026-08-09.md](MAINTENANCE_2026-08-09.md).
