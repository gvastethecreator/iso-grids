# Guía de uso y desarrollo

## Preparación

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Requisitos: pnpm 11.21+ y Node `^22.22.2`, `^24.15.0` o `>=26`.

## Editor

- `V`: seleccionar, mover celdas/etiquetas y desplazar la vista.
- `B`: pintar celdas con el color activo.
- `T`: crear etiquetas.
- `Ctrl+Z` / `Ctrl+Shift+Z`: deshacer / rehacer.
- Rueda: zoom centrado en el puntero.
- Menú inferior derecho: exportar SVG/PNG o guardar/cargar JSON.

Los encabezados de panel aceptan flechas para mover, `Enter`/espacio para abrir o cerrar y `Escape` para cerrar.
En pantallas de hasta 640 px los paneles inician colapsados para dejar visible la grilla.

## Gates

```bash
pnpm run check
pnpm run build
pnpm run deps:outdated
pnpm run deps:audit
```

`check` ejecuta formato, lint, TypeScript 7 y 17 pruebas con cobertura. Los comandos no crean logs permanentes.

## Tareas de VS Code

`🚀 dev`, `👀 preview`, `🏗️ build`, `✅ check`, `🔷 type`, `🧹 lint`, `✨ format`, `🧪 test`, `👁️ watch`, `📦 outdated`, `🛡️ audit` y `🤖 ci`.
