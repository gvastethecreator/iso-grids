# Mantenimiento 2026-08-09

## Resultado

El proyecto queda operable con pnpm, dependencias directas actuales, TypeScript 7 y documentación alineada. Bun no se usa en runtime, build, pruebas ni despliegue.

## Cambios con valor

- **Performance/UX:** reemplazo de `react-color` por el selector nativo de cada plataforma. El bundle JS pasó de 525,72 kB (160,43 kB gzip) a ≈379,3 kB (≈121,4 kB gzip), una reducción de 27,9% sin perder edición hexadecimal.
- **Arquitectura:** los listeners globales de drag ahora son estables y consultan las props vigentes; se eliminó trabajo repetido al cambiar el estado del editor.
- **Mantenimiento:** scripts directos, lockfile pnpm 11.21, configuración explícita de Oxfmt y limpieza de documentos/punteros sin contenido.
- **Dependencias:** se eliminaron `react-color`, `@types/react-color`, `@gsap/react` y el `rolldown` directo; los dos últimos no tenían consumidor propio.
- **Compatibilidad:** TypeScript 7 requirió `vite/client`; jsdom 30 requirió elevar el rango de Node.
- **DX:** 12 tareas cortas con emojis cubren desarrollo, build, preview, calidad y dependencias.
- **Fiabilidad:** se corrigió un selector que buscaba el contenedor dentro de sí mismo e impedía exportar; SVG, PNG y JSON se descargaron y el JSON se volvió a importar en Chromium.
- **Responsive:** los tres paneles de control inician colapsados a 640 px o menos; una prueba de regresión y una sesión táctil 390×844 confirman canvas visible y ancho sin overflow.

## Changelogs revisados

Las notas y decisiones por paquete están en [DEPENDENCIAS.md](DEPENDENCIAS.md). No se detectaron usos de las variables `VITE_*` eliminadas por Vite+ 0.2.8 ni consumo de la API programática ausente en TypeScript 7.0.

## Evidencia técnica

- `pnpm run check`: 6 archivos de prueba / 17 pruebas aprobadas; formato, lint y typecheck aprobados.
- `pnpm run build`: Vite 8.2.1, 1.889 módulos, ≈379,3 kB de JS y sin advertencia de chunk >500 kB.
- `pnpm outdated --format json`: sin dependencias directas pendientes.
- `pnpm audit`: 0 vulnerabilidades conocidas.
- Chromium, escritorio 1440×900: carga 200, pintura/undo y selectores nativos sin errores de consola.
- Chromium, móvil táctil 390×844: paneles colapsados, canvas visible, sin overflow ni errores.
- Descargas reales: `isometric-grid.svg`, `isometric-grid.png` e `isometric-grid-state.json`; reimportación JSON correcta.

## Calidad aplicada

Se revisaron mantenimiento, rendimiento, arquitectura y experiencia de usuario; después se ejecutó una autopsia adversarial de dependencias, residuos, documentación, tareas, build, tests y rutas interactivas. Los pendientes no bloqueantes permanecen explícitos en [DEUDA_TECNICA.md](DEUDA_TECNICA.md).
