# Dependencies

Exact installed versions are pinned in `pnpm-lock.yaml`. Ranges below match `package.json`.

## Runtime

| Package           | Version | Responsibility                    |
| ----------------- | ------: | --------------------------------- |
| React / React DOM |  19.2.8 | UI and render                     |
| GSAP              |  3.15.0 | SVG animation and interaction     |
| Lucide React      |  1.30.0 | icons                             |
| Zod               |   4.4.3 | validation of imported JSON state |

The old `react-color` picker was removed. Controls use `<input type="color">`.

## Development

| Area          | Main packages                                          |
| ------------- | ------------------------------------------------------ |
| build         | Vite 8.2.1 with Rolldown, `@vitejs/plugin-react` 6.0.5 |
| types         | TypeScript 7.0.2, `@types/node` 26.2.0, React 19 types |
| styles        | Tailwind CSS 4.3.3 and PostCSS plugin 4.3.3            |
| quality       | Oxlint 1.77.0 and Oxfmt 0.62.0                         |
| tests         | Vitest 5.0.0, jsdom 30.0.1, Testing Library 16.3.2     |
| optional flow | Vite+ 0.2.8 through `vp:*`                             |

## Assets

| Asset          | Version | License                                            |
| -------------- | ------: | -------------------------------------------------- |
| Departure Mono |   1.500 | SIL OFL 1.1, `public/fonts/departure-mono/OFL.txt` |

The `.woff2` and `OFL.txt` are byte-identical to the upstream `v1.500` release by Helena Zhang. The OFL allows bundling and redistribution with software. The font is not renamed or sold alone.

## Constraints

- TypeScript 7 is used as the CLI only. CSS side imports need `vite/client`.
- jsdom 30 requires Node `^22.22.2 || ^24.15.0 || >=26`. The project `engines` field matches that range.
- Oxfmt walks paths through `.gitignore`. The repo keeps `.oxfmtrc.json`.
- Vite+ 0.2.8 uses `VP_*` names. This repo did not use the old `VITE_*` names it replaced.
- pnpm `12.0.0` is pinned in `packageManager` and `engines.pnpm`.
- `@gsap/react` and a direct `rolldown` dependency were removed: no hook imports, and Vite already supplies its bundler.
- Vitest 5.0.0 and `@vitest/coverage-v8` 5.0.0 are pinned in `pnpm-workspace.yaml` `overrides`.

## Policy

- `pnpm-lock.yaml` is required. `pnpm install --frozen-lockfile` is the reproducible install.
- Bun is not part of runtime, build, tests, or deploy for this project.
- Before a major upgrade, review the official changelog, engines, and the `check`/`build` commands.
