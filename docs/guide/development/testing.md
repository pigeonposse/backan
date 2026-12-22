# Testing and verification

## Root commands

```bash
pnpm test                 # sequential: check-ws, package unit tests, transform-ws, config tests
pnpm test:check-ws        # dovenv check --silent
pnpm test:pkgs            # pnpm -r --if-present run test:unit
pnpm test:transform-ws    # dovenv transform --silent
pnpm test:unit            # pnpm --filter @backan/config test
pnpm security:audit       # pnpm audit --audit-level=moderate
pnpm verify               # test + build + security:audit
```

`pnpm test` uses `pnpm run --sequential "/test:.*/"` to run every root script whose name matches `test:*`.

## Package unit tests

Packages with Vitest scripts:

```bash
pnpm --filter @backan/core test:unit
pnpm --filter @backan/builder test:unit
pnpm --filter @backan/client test:unit
pnpm --filter @backan/server test:unit
pnpm --filter create-backan test:unit
pnpm --filter @backan/config test
```

`test:unit` scripts run `vitest run src --passWithNoTests`; packages without tests exit successfully. `@backan/config` contains the example test suite under `packages/_config/src/tests`.

Vitest picks up the workspace `vite.config.ts`; a harmless warning may appear because both `esbuild` and `oxc` options are configured. The build uses `node20` target from `packages/_config/src/const.mjs`.

## Documentation E2E

The docs package has a Playwright smoke test (`packages/docs/tests/test.ts`) that loads the built docs site and checks the home page:

```bash
pnpm build:docs
pnpm exec playwright install --with-deps
pnpm e2e:docs
```

`packages/docs/playwright.config.ts` starts `pnpm run preview --port 13124` as its web server. The CI `checks` workflow caches Playwright browsers and installs them before running tests.

## Lint, format and workspace checks

```bash
pnpm lint                 # oxlint .
pnpm lint:fix             # oxlint --fix .
pnpm format               # prettier --write .
pnpm format:check         # prettier --check .
pnpm test:check-ws        # dovenv check --silent
pnpm test:transform-ws    # dovenv transform --silent
pnpm dovenv lint publint --silent   # package publish sanity check
```

`pnpm verify` and CI run `format:check` and `lint` before building and testing. Keep new code aligned with `.prettierrc` (`useTabs: true`, no semicolons, single quotes, trailing commas) and `oxlintrc.json`.

`dovenv check` validates PigeonPosse workspace metadata rules, package schemas, static dependency rules, READMEs and allowed files. Run it after changing `package.json` metadata or workspace files.

## Build checks

```bash
pnpm build
```

This compiles all packages and finally `pnpm build:docs`. The docs build type-checks every `twoslash` code sample against the built `dist/*.d.ts` files. If a public type changes, rebuild packages before building docs.

Common build observations:

- `vite-plugin-dts` runs with `entryRoot: 'src'` (no `bundleTypes`); declarations are emitted per-file into `dist/main.d.ts`, `dist/utils.d.ts`, etc. via the `@typescript/typescript6` fallback.
- Every package's `vite.config.ts` uses `target` from `@backan/config/consts`.
- If you add a new package export, add the corresponding entry file to `build.lib.entry` in that package's `vite.config.ts`.

## Current test coverage

Unit tests live next to the source code and run with Vitest:

- `packages/core/src/lib/app.test.ts`: health route, child routes, validation errors, secure headers, 404, production docs default, `errorDetails` sanitization and literal validation helpers.
- `packages/server/src/main.test.ts`: server start/return handle, occupied port error and `autoPort`.
- `packages/builder/src/builder.test.ts`: `buildSchema` (JSON + `.d.ts`), `dts: false` and `buildMD`.
- `packages/client/src/main.test.ts`: `openapi-fetch` wrapper success/error parsing.
- `packages/create/src/main.test.ts`: template catalog, `create()` delegation and template metadata.
- `packages/backan/src/main.test.ts`: umbrella package re-exports.
- `packages/_config/src/tests`: config test helper example.
- `packages/docs/tests`: Playwright home-page smoke test (`pnpm e2e:docs`).

## Adding tests

- Place unit tests under `packages/<pkg>/src/**/*.test.ts` so `vitest run src` picks them up.
- Use `hono/testing` (exported from `backan/test` / `@backan/core/test`) to test routes without starting a network server.
- Keep tests deterministic and avoid real network calls (mock `fetch` where needed).
- Add Playwright tests under `packages/docs/tests` for documentation pages.
- Add tests for every bug fix and new helper; CI runs unit tests and docs E2E.

See the [v1 roadmap](../../todo/v1.md) for longer-term improvements.
