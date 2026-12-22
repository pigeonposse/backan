# Dependencies and automated updates

## Dependency policy

- Direct npm dependencies use the `~` range (for example `~4.13.27`) so patch releases are picked up automatically while minor/major upgrades still require an explicit change.
- Workspace links always use `workspace:*`.
- `pnpm-lock.yaml` is committed. CI and the composite setup action install with `pnpm install --frozen-lockfile`.
- `pnpm-workspace.yaml` sets `minimumReleaseAge: 1440`: pnpm only resolves versions published at least 24 hours ago, reducing the blast radius of a compromised or freshly broken release. Latest requested releases can be allowed individually through `minimumReleaseAgeExclude`; add a review note and remove the exception once mature.
- Native build scripts are allow-listed in `pnpm-workspace.yaml` (`allowBuilds: { esbuild: true, sharp: true }`). Add packages there only when a build script is really required.

## Security overrides

`pnpm-workspace.yaml` contains targeted `overrides` for transitive dependencies that have known advisories (for example `tar`, `cross-spawn`, `minimatch`, `semver`, `terser`, `vite`, `zod`, ...). pnpm overrides can force a safe version across the whole workspace without waiting for every parent package to release a new version.

Rules:

1. Prefer updating the direct dependency first, then remove the override once the transitive dependency is fixed upstream.
2. Override only affected ranges (for example `'cross-spawn@<7.1.1': ^7.1.1`) instead of forcing a blanket version for every major.
3. Run `pnpm audit` and `pnpm verify` after changing overrides.

## Auditing locally

```bash
pnpm audit                          # full audit report
pnpm security:audit                 # fails on moderate, high or critical advisories
pnpm audit --fix=override --yes     # add/update overrides automatically
pnpm dovenv ws audit                     # dovenv workspace audit helper
pnpm dovenv ws outdated                  # list outdated packages
pnpm outdated -r                    # check direct updates
```

Current state: `pnpm audit` reports **no known vulnerabilities** as of the dependency update in this release. All direct dependencies are pinned to their latest releases: TypeScript `~7.1.2`, Vite `~8.4.5`, oxlint `~1.99.0`, API Extractor `~7.61.2`, Hono `~5.0.4`, `@hono/zod-openapi` `~1.6.5` and `@hono/swagger-ui` `~0.6.4`. `@typescript/typescript6` remains as the TS6 compiler-API fallback for declaration emit, docs `twoslash` and `@backan/builder` (which bundles `openapi-typescript` with a `typescript` → TS6 alias). The scaffolded TypeScript templates use TypeScript `~7.1.2` too, with the same TS6 fallback for `vite-plugin-dts`.

## Dependabot

`.github/dependabot.yml` is active for:

- **npm** at `/` — weekly, Mondays at 06:00 Europe/Madrid, up to 5 open PRs, grouped updates for `@dovenv/*`, `hono`/`@hono/*`, testing (`@playwright/test`, `vitest`), tooling and `@changesets/*`. Major bumps for `typescript`, `vite`, `hono`, `@hono/zod-openapi` and `vitest` are ignored automatically because they require manual migration and full verification.
- **GitHub Actions** at `/` — weekly, grouped into a single `actions` update group.

Dependabot PRs still run the full `checks` workflow. `dependabot-auto-merge.yml` enables GitHub auto-merge for **semver-patch and semver-minor** Dependabot PRs; branch protection on `main` should require the CI checks so auto-merge waits for green checks before merging.

Dependabot security updates can be enabled in the repository settings (Settings → Code security → Dependabot alerts / security updates). The configuration in this repository complements those alerts with a deterministic workflow.

## Automatic security updates workflow

`.github/workflows/security-updates.yml` runs every day at 04:17 UTC and can also be triggered manually (`workflow_dispatch`):

1. Checks out `main` and installs with the composite setup action.
2. Runs `pnpm audit --fix=override --yes` to add/update overrides for vulnerable transitive dependencies.
3. Runs `pnpm update -r --no-frozen-lockfile` and `pnpm install --no-frozen-lockfile` to update direct dependencies inside their `~` ranges (patch/minor safe updates), always respecting `minimumReleaseAge`.
4. If package manifests, `pnpm-lock.yaml` or `pnpm-workspace.yaml` changed, runs `pnpm verify` (`test` + `build` + `security:audit`).
5. Creates or force-updates a `chore/security-updates` branch, adds a patch changeset for all packages and opens/updates a PR titled `chore(deps): automatic security and patch updates`.
6. Requests auto-merge (`gh pr merge --auto --squash`) so the PR merges once required checks pass (when branch protection is configured).

> [!IMPORTANT]
> The workflow needs `contents: write` and `pull-requests: write` permissions (declared in the workflow file).

## CodeQL

`.github/workflows/codeql.yml` runs CodeQL (`javascript-typescript`, `security-extended` queries) on pushes/PRs to `main` and weekly. Results are uploaded to GitHub Security → Code scanning.

Additional security automation:

- `.github/workflows/dependency-review.yml` blocks PRs introducing moderate or higher advisories.
- `.github/workflows/changeset-check.yml` requires a changeset when a PR modifies `packages/`.
- `.github/workflows/sbom.yml` generates a CycloneDX SBOM artifact on pushes to `main` and manual runs.

## Updating dependencies manually

```bash
pnpm outdated -r
# update a direct dependency (respect minimumReleaseAge)
pnpm up -r --filter @backan/core @hono/zod-openapi@~1.6.4
# refresh lockfile after overrides changes
pnpm install
pnpm verify
```

For a major upgrade (for example TypeScript, Vite, Hono, Vitest or a Dependabot major ignored by config):

1. Read the upstream migration guide.
2. Update the manifest and lockfile.
3. Run `pnpm build`, `pnpm test` and `pnpm security:audit`.
4. Check `pnpm build:docs` because `twoslash` samples compile against the declared types.
5. Add a changeset and document user-facing breaking changes.
