# ISO Grid

Editor client-side para crear, pintar, rotular y exportar grillas isométricas. No envía datos a servicios externos.

## Requisitos

- Node.js `^22.22.2`, `^24.15.0` o `>=26`
- pnpm `>=11.21`

El mínimo de Node está alineado con `jsdom@30`, usado por las pruebas.

## Inicio rápido

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Atajos del editor: `V` selecciona, `B` pinta y `T` agrega texto. El menú inferior derecho exporta SVG/PNG y guarda o carga el estado JSON.

## Comandos

| Comando                  | Uso                                   |
| ------------------------ | ------------------------------------- |
| `pnpm run dev`           | servidor de desarrollo                |
| `pnpm run preview`       | vista previa del build                |
| `pnpm run build`         | build de producción                   |
| `pnpm run test`          | pruebas y cobertura                   |
| `pnpm run check`         | formato, lint, tipos y pruebas        |
| `pnpm run ci`            | `check` y build                       |
| `pnpm run deps:outdated` | dependencias directas desactualizadas |
| `pnpm run deps:audit`    | auditoría de seguridad                |

## Stack

React 19, TypeScript 7, Vite 8/Rolldown, Tailwind CSS 4, GSAP, OXC y Vitest. pnpm es el package manager canónico; Bun no es necesario para operar el proyecto.

## Documentación

- [Arquitectura](docs/ARQUITECTURA.md)
- [Guía de uso](docs/GUIA_USO.md)
- [Dependencias y migraciones](docs/DEPENDENCIAS.md)
- [Mantenimiento 2026-08-09](docs/MAINTENANCE_2026-08-09.md)
- [Deuda técnica vigente](docs/DEUDA_TECNICA.md)
- [Mapa de código](docs/codemap/codemap.html)
