# ISO Grid

Herramienta interactiva para crear, editar y exportar grillas isométricas con flujo 100% client-side.

## Stack

- **React 19 + TypeScript**
- **pnpm** (package manager) + **Node.js** (runtime)
- **Vite 8** + **Rolldown**
- **Vite+** (scripts `vp:*` disponibles)
- **OXC** (`oxlint` + `oxfmt`)
- **Vitest** con cobertura (provider V8)
- **Tailwind CSS**
- **GSAP**

## Scripts

- `pnpm run dev`
- `pnpm run build`
- `pnpm run lint`
- `pnpm run format`
- `pnpm run test`
- `pnpm run check`

> Los scripts `build`, `lint`, `test`, `check`, etc. generan logs automáticos en `logs/`.

## Uso rápido

1. Instalar dependencias con `pnpm install`.
2. Levantar `pnpm run dev`.
3. Usar herramientas:
   - `V`: Select
   - `B`: Paint
   - `T`: Text
4. Exportar como SVG/PNG o guardar/cargar JSON.

## Documentación

Toda la documentación viva está en `docs/`:

- `docs/README.md`
- `docs/ARQUITECTURA.md`
- `docs/DEPENDENCIAS.md`
- `docs/GUIA_USO.md`
- `docs/TASKS_REALIZADAS.md`
- `docs/DEUDA_TECNICA.md`
