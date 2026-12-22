# AGENTS.md — Backan (monorepo)

This repository is a pnpm workspace built and maintained with [dovenv](https://dovenv.pigeonposse.com/) and the PigeonPosse theme. It ships the Backan API toolkit as independent packages:

- `packages/core`: `@backan/core` — `App`/`Route` classes, Zod/OpenAPI integration, response helpers, health route and Hono utilities.
- `packages/backan`: `backan` — umbrella package re-exporting core, utils, client and testing helpers.
- `packages/server`: `@backan/server` — zero-config Node server built on `@hono/node-server`.
- `packages/builder`: `@backan/builder` — CLI/library to build binaries, OpenAPI JSON, TypeScript definitions and Markdown docs.
- `packages/client`: `@backan/client` — typed `openapi-fetch` client wrapper.
- `packages/create`: `create-backan` — project scaffolder built with `creatium`.
- `packages/_config`: `@backan/config` — shared private TypeScript config and constants.
- `packages/docs`: `@backan/docs` — VitePress documentation source built with `dovenv docs`.

## Repository rules

1. **Package boundaries:** keep runtime dependencies of each package limited to what it needs. Do not import another package's internal `src` files: use package exports (`@backan/core`, `@backan/core/utils`, etc.).
2. **Dependencies:** use `~` ranges for npm dependencies, commit `pnpm-lock.yaml` and install with `pnpm install --frozen-lockfile`. Do not remove `minimumReleaseAge: 1440` from `pnpm-workspace.yaml` without a documented reason. Security overrides live in `pnpm-workspace.yaml` under `overrides`. `pnpm audit` must stay clean.
3. **Automated updates:** Dependabot configuration is `.github/dependabot.yml`; scheduled security updates are in `.github/workflows/security-updates.yml`; CodeQL is in `.github/workflows/codeql.yml`. Do not propose semver-major bumps for TypeScript, Vite, Hono or Vitest without running the full verification.
4. **dovenv:** workspace configuration lives in `.dovenv/main.js` and `.dovenv/core.js`; documentation configuration is `packages/docs/dovenv.config.js`. Prefer `pnpm dovenv <command>` over bespoke scripts. Add docs pages under `docs/` and register them in the sidebar in `packages/docs/dovenv.config.js`.
5. **Changesets:** user-visible changes, dependency updates and releases require a changeset in `.changeset/` (patch for fixes/dependency updates). Commits follow Conventional Commits (`feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`).
6. **Verification:** before finishing a task run `pnpm verify` (format:check, lint, build, test, audit). `preinstall` runs `pnpm run security:audit` before every install. Declarations are emitted per-file with `vite-plugin-dts` (`dts({ entryRoot: 'src' })`); do not re-enable `bundleTypes` with TypeScript 7 because API Extractor cannot bundle TS7 declarations. `@typescript/typescript6` is the fallback used by `unplugin-dts`, by docs `twoslash` (`tsModule` / `tsLibDirectory`) and by `@backan/builder` (which aliases `typescript` to it and bundles `openapi-typescript`); keep those fallbacks when updating tooling.
7. **Security:** never commit secrets, `.env` files, npm tokens or Cloudflare credentials. Use GitHub Secrets in workflows. Report vulnerabilities according to `SECURITY.md`. Do not use `// @ts-ignore` unless strictly necessary; `twoslash` samples must compile during `pnpm build`. `App` enables `secureHeaders`, disables docs in production and hides `errorDetails` in production by default; keep these defaults safe.
8. **Lint/format:** use oxlint (`pnpm lint`) and Prettier (`pnpm format`), configured in `oxlintrc.json` and `.prettierrc`. Do not reintroduce ESLint.
9. **Documentation:** write docs in English, keep code samples runnable and mention the dovenv workflow when describing development tasks. Update `README.md`, `docs/` and package `README.md` files when adding public APIs.
