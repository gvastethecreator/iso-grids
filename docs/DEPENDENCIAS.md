# Dependencias

Estado verificado el 2026-08-09 con pnpm 11.21.0. Las versiones exactas instaladas están fijadas en `pnpm-lock.yaml`.

## Runtime

| Paquete           | Versión | Responsabilidad                      |
| ----------------- | ------: | ------------------------------------ |
| React / React DOM |  19.2.8 | UI y render                          |
| GSAP              |  3.15.0 | animaciones SVG e interacción        |
| Lucide React      |  1.30.0 | iconografía                          |
| Zod               |   4.4.3 | validación del estado JSON importado |

El selector antiguo `react-color` fue eliminado. Los controles usan `<input type="color">`, reducen dependencias y funcionan con el selector accesible de cada plataforma.

## Desarrollo

| Área           | Paquetes principales                                      |
| -------------- | --------------------------------------------------------- |
| build          | Vite 8.2.1 con Rolldown, `@vitejs/plugin-react` 6.0.5     |
| tipos          | TypeScript 7.0.2, `@types/node` 26.2.0, tipos de React 19 |
| estilos        | Tailwind CSS 4.3.3 y plugin PostCSS 4.3.3                 |
| calidad        | Oxlint 1.77.0 y Oxfmt 0.62.0                              |
| pruebas        | Vitest 4.1.10, jsdom 30.0.1 y Testing Library 16.3.2      |
| flujo opcional | Vite+ 0.2.8 mediante scripts `vp:*`                       |

## Migraciones revisadas

- **TypeScript 7.0.2**: compilador nativo y paralelo. El proyecto solo usa su CLI, por lo que no depende de la API programática que 7.0 no incluye. La migración requirió declarar `vite/client` para la importación lateral de CSS. [Anuncio oficial](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- **jsdom 30.0.1**: eleva Node a `^22.22.2 || ^24.15.0 || >=26`, añade APIs CSS y corrige `getComputedStyle()`. El engine del proyecto se elevó al mismo rango. [Releases oficiales](https://github.com/jsdom/jsdom/releases/tag/30.0.1)
- **Oxfmt 0.62.0**: respeta `.gitignore` al recorrer rutas y corrige formato CSS/TS. Se añadió `.oxfmtrc.json` y se normalizó el repositorio con la versión nueva. [Release oficial](https://github.com/oxc-project/oxc/releases/tag/apps_v1.77.0)
- **Vite+ 0.2.8**: corrige resolución bajo el virtual store de pnpm y renombra variables específicas a `VP_*`. El repositorio no usaba los nombres anteriores. [Release oficial](https://github.com/voidzero-dev/vite-plus/releases/tag/v0.2.8)
- **@types/node 26.2.0**: alinea declaraciones con Node 26 y conserva compatibilidad con el rango operativo documentado. [Fuente oficial](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/node)
- **pnpm 11.21.0**: package manager fijado en `packageManager` y `engines.pnpm`; el lockfile fue regenerado con esa versión. [Releases oficiales](https://github.com/pnpm/pnpm/releases)

`@gsap/react` y la declaración directa de `rolldown` se eliminaron: no había imports del hook y Vite ya provee su bundler.

## Política

- `pnpm-lock.yaml` es obligatorio y `pnpm install --frozen-lockfile` es el flujo reproducible.
- Bun no forma parte del runtime, build, pruebas ni despliegue de este proyecto.
- Antes de aceptar un major se revisan el changelog oficial, engines y gates `check`/`build`.
