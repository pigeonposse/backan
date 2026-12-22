# Troubleshooting

## `ERR_PNPM_NO_MATURE_MATCHING_VERSION` / `minimumReleaseAge` errors

pnpm refuses versions younger than 24 hours when `minimumReleaseAge: 1440` is active in `pnpm-workspace.yaml`. This is intentional supply-chain protection.

Options:

1. Wait until the package is old enough and run `pnpm install` again.
2. If it is an urgent security fix, add the exact version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` (review and remove later if appropriate):

```yaml
minimumReleaseAgeExclude:
  - package-name@1.2.3
```

## TypeScript 7 / `unplugin-dts` / Twoslash

The project uses **TypeScript `~7.1.2`**. Because TS7 does not expose the JavaScript Compiler API, `@typescript/typescript6` is installed as a fallback:

- `vite-plugin-dts` / `unplugin-dts` uses TS6 for declaration emit (`dts({ entryRoot: 'src' })`, without `bundleTypes`).
- Docs `twoslash` uses the TS6 compiler API explicitly (`twoslash: { twoslashOptions: { tsModule: ts6, tsLibDirectory } }` in `packages/docs/dovenv.config.js`).
- `@backan/builder` aliases `typescript` to `@typescript/typescript6` in `packages/builder/vite.config.ts` and bundles `openapi-typescript` (`resolve.noExternal`) so schema `.d.ts` generation works under TS7. `@typescript/typescript6` is a runtime dependency of the builder; do not remove the alias or change `openapi-typescript` back to an external runtime import.
- Scaffolded TypeScript projects (`packages/create/data/templates/*-ts`) include `@typescript/typescript6` and use `dts({ entryRoot: 'src' })` for the same reason.
- Do not re-enable `bundleTypes: true` or remove `@typescript/typescript6` while on TypeScript 7.
- `preinstall` runs `pnpm audit --audit-level=moderate`; installs fail if the lockfile contains vulnerable packages.

## `pnpm audit` shows a vulnerability

Run `pnpm audit --fix=override --yes`, or add a targeted override under `overrides` in `pnpm-workspace.yaml`:

```yaml
overrides:
  'vulnerable-package@<safe-version': ^safe-version
```

Then run `pnpm install` and `pnpm verify`. Prefer updating the direct dependency when a fix is already available.

## Peer dependency warnings

`pnpm peers check` lists unmet peer dependencies from third-party tooling (for example `typedoc` expecting older TypeScript, or `unbuild` expecting TypeScript 5.x). They are warnings from dev/doc tooling, not install failures. Do not silence them by downgrading runtime packages unless they actually break builds.

## ESLint / Prettier / oxlint

The repository uses **oxlint** and **Prettier** (not ESLint):

```bash
pnpm lint            # oxlint .
pnpm lint:fix        # auto-fix safe rules
pnpm format          # prettier --write .
pnpm format:check    # verify formatting
```

Generated `docs/` Markdown, `dist/`, `build/`, lockfiles, changelogs and Husky internals are intentionally ignored by Prettier; check `.prettierignore` and `oxlintrc.json`.

## Hono 5 runtime adapter errors (`hono/bun`, `hono/cloudflare-workers`, ...)

Hono 5 moved runtime adapters to separate packages. Install the adapter for your runtime (`@hono/node-server`, `@hono/deno`, `@hono/bun`, `@hono/cloudflare-workers`, `@hono/vercel`) and import `getConnInfo` from there (or call Backan's `getConnInfo(type)` after installing it).

## Build fails with `unresolved relative imports` in `.d.ts`

`vite-plugin-dts` emits declarations per-file with `entryRoot: 'src'`. If a public type references a private/unexported local helper or a declaration cannot be emitted (TS7056 “inferred type exceeds maximum length”), add an explicit type annotation. See `AppResponse` in `packages/core/src/lib/super.ts` and `JSONResponse` in `packages/core/src/lib/response.ts` for examples.

## Missing `dist/main.d.ts` or nested `dist/packages/...` folders

Check `vite.config.ts`:

```ts
dts( { entryRoot: 'src' } )
```

With TypeScript 7 declarations are emitted per-file; do not enable `bundleTypes`/`rollupTypes`. Also make sure every exported subpath in `package.json` has a matching entry file in `build.lib.entry`.

## Docs build fails at `Twoslash (ts) Error`

A `twoslash` Markdown snippet failed to compile against the generated declarations. Fix the snippet or, for intentionally incomplete examples, use `// @errors: <code>` or switch to a plain `ts` fence. Rebuild packages first (`pnpm build`) because docs consume `dist/*.d.ts`.

## `pnpm dovenv check` fails after editing package metadata or README

`dovenv check` enforces PigeonPosse workspace rules (README markers, package.json schemas, allowed files, static dependencies). Check the failing rule output and update the affected file; do not bypass it in CI.

## Port already in use

`@backan/server` returns `PORT-NOT-AVAILABLE` (or `PORTS-NOT-AVAILABLE` when `autoPort` exhausts attempts). Pass `port`, `autoPort: true` or CLI flags with `allowFlags: true`.

## Docs dev server or preview port conflicts

The docs Playwright config uses port `13124`; package Vite dev configs use `13125`/`13126`. Override the port for local work:

```bash
pnpm dovenv docs dev --port=1312
pnpm --filter @backan/docs preview --port 13124
```

## Husky hooks not installed

Run `pnpm install` (it triggers `dovenv git husky --silent`) or `pnpm dovenv git husky`. The hook scripts live in `.dovenv/husky`.
