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

## Lint and workspace checks

```bash
pnpm test:check-ws        # dovenv check --silent
pnpm test:transform-ws    # dovenv transform --silent
pnpm . lint staged --silent    # lint staged files (pre-commit hook)
pnpm . lint eslint --silent    # full ESLint run through dovenv
pnpm . lint publint --silent   # package publish sanity check
```

> [!NOTE]
> The repository's ESLint stylistic baseline still has pre-existing issues in some legacy files; `pnpm verify` and CI do not gate on the full ESLint run yet. Prefer fixing files you touch and keep new code aligned with `eslint.config.js` (tabs, spacing and stylistic rules from `@dovenv/theme-pigeonposse/eslint`).

`dovenv check` validates PigeonPosse workspace metadata rules, package schemas, static dependency rules, READMEs and allowed files. Run it after changing `package.json` metadata or workspace files.

## Build checks

```bash
pnpm build
```

This compiles all packages and finally `pnpm build:docs`. The docs build type-checks every `twoslash` code sample against the built `dist/*.d.ts` files. If a public type changes, rebuild packages before building docs.

Common build observations:

- `vite-plugin-dts` runs with `bundleTypes: true` and `entryRoot: 'src'`; keep those options so declarations are flattened into `dist/main.d.ts` etc.
- Every package's `vite.config.ts` uses `target` from `@backan/config/consts`.
- If you add a new package export, add the corresponding entry file to `build.lib.entry` in that package's `vite.config.ts`.

## Adding tests

There is currently a small amount of unit test coverage (the package scripts are mostly placeholders with `--passWithNoTests`). When adding tests:

- Place them under `packages/<pkg>/src/**/*.test.ts` so Vitest's `vitest run src` picks them up.
- Use `hono/testing` (exported from `backan/test` / `@backan/core/test`) to test routes without starting a network server.
- Keep tests deterministic and avoid real network calls (mock `fetch` where needed).
- Add Playwright tests under `packages/docs/tests` for documentation pages.

See the [v1 roadmap](../../todo/v1.md) for known improvements and test gaps.
