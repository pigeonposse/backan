# Development

This repository is a **pnpm monorepo** maintained with **dovenv** and the **PigeonPosse theme**. It contains the Backan runtime toolkit, its tooling packages and the VitePress documentation site.

## Requirements

- **Node.js** `>= 24` (CI uses Node 24).
- **pnpm** `>= 12` (`packageManager` is pinned to `pnpm@12.16.1`).
- Git. Husky hooks are installed by `pnpm install` through `dovenv git husky`.
- Optional: Playwright browsers for documentation end-to-end tests (`pnpm exec playwright install --with-deps`).

## Repository layout

```text
.
├── .dovenv/                  # dovenv workspace configuration and husky hooks
├── .github/
│   ├── actions/setup/        # composite action: pnpm + Node + frozen install
│   ├── dependabot.yml        # weekly grouped npm and GitHub Actions updates
│   └── workflows/            # CI, CodeQL, security updates, docs deploy
├── .changeset/               # Changesets configuration
├── docs/                     # VitePress documentation source
├── packages/
│   ├── _config/              # @backan/config (shared tsconfig and constants)
│   ├── backan/               # backan umbrella package
│   ├── builder/              # @backan/builder (binaries, OpenAPI, types, Markdown)
│   ├── client/               # @backan/client (typed openapi-fetch wrapper)
│   ├── core/                 # @backan/core (App, Route, validation, responses)
│   ├── create/               # create-backan CLI scaffolder
│   ├── docs/                 # @backan/docs (dovenv docs configuration)
│   └── server/               # @backan/server (Node server)
├── pnpm-workspace.yaml       # workspace packages, release age and overrides
└── pnpm-lock.yaml            # committed lockfile
```

## First setup

```bash
git clone https://github.com/pigeonposse/backan.git
cd backan
pnpm install --frozen-lockfile
```

`pnpm install` also runs the repository `prepare` script: `dovenv git husky --silent`, which installs the commit message and pre-commit hooks from `.dovenv/husky`.

## Everyday commands

| Command | What it does |
| --- | --- |
| `pnpm build` | Builds every package sequentially (`core` → `backan` → `server`/`builder`/`client` → `create` → docs). |
| `pnpm format` / `pnpm format:check` | Format / verify formatting with Prettier. |
| `pnpm lint` / `pnpm lint:fix` | Lint / auto-fix with oxlint. |
| `pnpm test` | Runs workspace checks (`dovenv check`, `dovenv transform`) and package unit tests. |
| `pnpm security:audit` | Runs `pnpm audit --audit-level=moderate`. |
| `pnpm verify` | Runs `format:check`, `lint`, `build`, `test` and `security:audit` in sequence. |
| `pnpm dovenv <cmd>` | Runs any dovenv command (`docs`, `check`, `pkg`, `gh`, ...). |
| `pnpm dovenv <cmd>` | Runs any dovenv command from the workspace configuration. |
| `pnpm --filter @backan/core build` | Builds a single package. |
| `pnpm --filter @backan/docs dev` | Starts the VitePress development server. |
| `pnpm e2e:docs` | Runs the Playwright smoke test against the built docs. |
| `pnpm changeset` | Creates a changeset for the next release. |

> [!TIP]
> Use `pnpm --filter <package> <script>` to iterate on one package. Run `pnpm build` before `pnpm --filter @backan/docs build` when changing package APIs, because docs `twoslash` samples import the built declarations.

## Build pipeline

Each library package uses Vite (`ssr` library mode) and `vite-plugin-dts` 5 with:

```js
dts( { entryRoot: 'src' } )
```

`entryRoot: 'src'` keeps declarations flat inside `dist/` (`dist/main.d.ts`, `dist/utils.d.ts`, etc.). With TypeScript 7 the declarations are emitted per-file using the `@typescript/typescript6` compiler-API fallback (`bundleTypes` is intentionally not used because API Extractor cannot bundle TS7 declarations yet). `@backan/builder` also aliases `typescript` to `@typescript/typescript6` and bundles `openapi-typescript` so its schema `.d.ts` generation works under TS7. Packages are built in dependency order by the root `build` script:

1. `build:1` — `@backan/core` and `backan`
2. `build:2` — `@backan/server`, `@backan/builder` and `@backan/client`
3. `build:create` — `create-backan`
4. `build:docs` — `dovenv docs build` (VitePress + twoslash validation)

## Documentation site

The documentation source lives in `docs/`, not inside `packages/docs`. The `packages/docs/dovenv.config.js` file configures `@dovenv/theme-pigeonposse` and tells dovenv to read `../../docs`, write the site to `build`, and use the sidebar defined there.

See [dovenv](./dovenv.md) for configuration details and [Testing](./testing.md), [Releases](./releases.md), [Dependencies](./dependencies.md) and [Security](./security.md) for the rest of the development workflow.
