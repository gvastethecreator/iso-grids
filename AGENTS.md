# ISO Grid

Client-side isometric grid editor. No backend. No remote persistence. JSON files are the only state I/O.

## Toolchain

- Node.js `^22.22.2`, `^24.15.0` or `>=26`
- pnpm `>=12`

Do not migrate the package manager. Install with the frozen lockfile.

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Vite listens on port 33777.

## Commands

| Command                  | Use                            |
| ------------------------ | ------------------------------ |
| `pnpm run dev`           | development server             |
| `pnpm run preview`       | production preview             |
| `pnpm run build`         | production build               |
| `pnpm run test`          | tests and coverage             |
| `pnpm run check`         | format, lint, types, and tests |
| `pnpm run ci`            | `check` and build              |
| `pnpm run deps:outdated` | outdated direct dependencies   |
| `pnpm run deps:audit`    | security audit                 |

## Stack

React 19, TypeScript 7, Vite 8/Rolldown, Tailwind CSS 4, GSAP, OXC, and Vitest. pnpm is the package manager. A second JavaScript package manager is not required.

## Docs

- [Architecture](docs/architecture.md): boundaries, state, and interaction rules
- [Usage](docs/usage.md): install, shortcuts, and commands
- [Dependencies](docs/dependencies.md): stack, engines, and install policy
- [Known limits](docs/known-limits.md): remaining work
- [Code map](docs/codemap/codemap.html): generated module map

## Logs

Write generated logs only under `logs/`. Source, docs, and scripts must not collect log files.

Never write tickets under tracked `docs/`. Live tickets go to `.scratch/iso-grid/issues/`.

## Boundaries

- Do not swap the package manager, bundler, or framework.
- Do not rewrite git history or force-push.
- Do not delete public API or product paths without asking.
- Never print or commit secrets. Report the path and a rough type only.
- Preserve unrelated dirty work. Do not stash, reset, or discard it.
