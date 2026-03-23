# Guía de uso

## Requisitos

- Bun >= 1.2
- Node >= 20.19

## Flujo local

1. Instalar dependencias.
2. Levantar dev server.
3. Ejecutar validaciones (`format`, `lint`, `test`, `check`).

## Scripts principales

- `bun run dev`
- `bun run build`
- `bun run lint`
- `bun run test`
- `bun run check`

## Logs

Cada ejecución de scripts críticos genera un archivo en `logs/` con:

- comando ejecutado,
- timestamp,
- salida completa,
- código de salida.

Esto facilita depuración y trazabilidad en CI/local.

## Tareas de VS Code

Se proveen tareas con nombres cortos y emoji:

- `⚡ dev`
- `🏗️ build`
- `🔍 lint`
- `🧪 test`
- `✅ check`
