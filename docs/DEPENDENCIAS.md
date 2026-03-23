# Dependencias y estado

## Runtime

- `react`, `react-dom`: UI principal.
- `lucide-react`: íconos.
- `react-color`: selector de color.
- `gsap`: animaciones.

## Desarrollo

- `vite@8`: dev server y build.
- `rolldown`: bundling de alto rendimiento.
- `typescript`: typecheck.
- `vitest`, `@vitest/coverage-v8`, `jsdom`: testing y cobertura.
- `oxlint`, `oxfmt`: lint y formato.
- `tailwindcss`, `@tailwindcss/postcss`: estilos utilitarios y pipeline CSS.
- `@testing-library/react`: pruebas de hooks/componentes.

## Vite+

- `vite-plus`, `@voidzero-dev/vite-plus-core`, `@voidzero-dev/vite-plus-test` incluidos para alineación con el stack unificado.
- Se incluyen scripts `vp:*` para flujos de Vite+ si `vp` está disponible globalmente.

## Limpieza aplicada

- Se removió la dependencia operativa de CDN (Tailwind/GSAP/importmap) en `index.html`.
- Se dejó `.env.example` para control de variables futuras.
