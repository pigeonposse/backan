# Contributing to Backan

Thanks for your interest in improving Backan! This repository is a pnpm monorepo managed with **dovenv** and the PigeonPosse theme.

## Before you start

- Read [`AGENTS.md`](AGENTS.md) for repository rules and package boundaries.
- Read [`SECURITY.md`](SECURITY.md) before reporting or fixing security issues (report vulnerabilities privately, not in public issues).
- Use Node.js `>= 24` and pnpm `>= 12` (CI uses Node 24 and `pnpm@12.16.1`).

## Development workflow

```bash
pnpm install --frozen-lockfile
pnpm --filter @backan/core build   # iterate on a package
pnpm format                        # Prettier write
pnpm lint                          # oxlint .
pnpm build                         # build everything, including dovenv docs
pnpm test                          # workspace checks + real unit tests
pnpm security:audit                # pnpm audit --audit-level=moderate
pnpm verify                        # format:check + lint + build + test + audit
```

Useful dovenv commands:

```bash
pnpm dovenv check --silent
pnpm dovenv docs dev
pnpm dovenv docs build
pnpm dovenv pkg show-version
pnpm dovenv lint publint --silent
```

See the full [development documentation](docs/guide/development/index.md), the [dovenv guide](docs/guide/development/dovenv.md) and the [testing guide](docs/guide/development/testing.md).

## Adding documentation

Documentation source lives in `docs/`. Add new pages under `docs/guide/<section>/` and register them in the `sidebar` array of `packages/docs/dovenv.config.js`. Use `twoslash` fences only when the sample should be type-checked against built package declarations, and always run `pnpm build` before opening a PR.

## Commits and changesets

- Use [Conventional Commits](https://www.conventionalcommits.org/) with a scope from `.dovenv/main.js` (for example `feat(core): ...`, `fix(server): ...`, `docs(env): ...`).
- Add a Changeset for user-visible changes and dependency updates:

  ```bash
  pnpm changeset
  ```

- Keep changes focused and include tests where possible. See the [testing guide](docs/guide/development/testing.md) for current gaps.

## Dependency and security rules

- Keep dependency ranges at `~`, commit `pnpm-lock.yaml` and keep `preinstall` running `pnpm run security:audit`.
- Do not remove `minimumReleaseAge: 1440` from `pnpm-workspace.yaml`; urgent exceptions go in `minimumReleaseAgeExclude` with a review note.
- Put security overrides in `overrides` in `pnpm-workspace.yaml` and run `pnpm audit`.
- Automated update workflows live in `.github/workflows/` (`security-updates.yml`, `dependabot-auto-merge.yml`, `codeql.yml`); Dependabot config is `.github/dependabot.yml`.
- Never commit secrets or `.env` files.

## Pull requests

Before opening a PR:

- [ ] `pnpm verify` passes.
- [ ] `pnpm e2e:docs` passes after building docs.
- [ ] `pnpm build` builds the docs (including `twoslash` samples).
- [ ] A changeset describes the change.
- [ ] Documentation (root README, `docs/`, package READMEs) is updated when behavior or APIs change.
- [ ] No secrets, credentials or generated build artifacts are committed.
