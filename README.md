# ISO Grid

Client-side editor for isometric grids. Paint cells, add labels, and export SVG, PNG, or JSON. The app does not send data to a server.

## Quick start

Requires Node.js `^22.22.2`, `^24.15.0` or `>=26`, and pnpm `>=12`.

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Vite serves the editor at http://localhost:33777. `V` selects, `B` paints, and `T` adds a label. The lower-right menu exports SVG or PNG and saves or loads JSON.

## Documentation

- [Usage and commands](docs/usage.md)
- [Architecture](docs/architecture.md)
- [Dependencies](docs/dependencies.md)
- [Known limits](docs/known-limits.md)
- [Code map](docs/codemap/codemap.html)

## Status

Browser SPA. JSON files are the only state I/O. Remaining limits are in `docs/known-limits.md`.

## License

[MIT](LICENSE). The bundled Departure Mono font is under the SIL Open Font License 1.1: [OFL.txt](public/fonts/departure-mono/OFL.txt).
