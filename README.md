# Interactive Map Workspace

React and Three.js map library with a Next.js demo.

- `packages/interactive-map`: `@sektorlabs/interactive-map` (public npm package)
- `apps/demo`: private Next.js demo

## Development

Use Node.js 20.9+ and pnpm 9.15.4.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` builds the library, then runs its build watcher and the demo together.
The demo consumes compiled `dist` exports, matching published consumers.

Run the full verification sequence from the workspace root before publishing:

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm check:package
```

`pnpm build` builds the library before the demo. Do not run the demo build against
missing or stale library output.

## Consumers

See the [library README](packages/interactive-map/README.md) for installation,
compatible peer versions, Next.js usage, and the configuration reference.
The library ships ESM JavaScript and TypeScript declarations. Demo assets are not
published. Local workspace consumers use `"@sektorlabs/interactive-map": "workspace:*"`.

## Release

See the [release checklist](docs/publishing.md). Publishing is performed from
`packages/interactive-map`, not from the private workspace root.

The library is licensed under [MIT](packages/interactive-map/LICENSE), copyright
2026 SektorLabs. Demo image ownership is separate from the library code license.
