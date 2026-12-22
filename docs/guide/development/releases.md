# Releases and versioning

Backan uses **[Changesets](https://github.com/changesets/changesets)** with a fixed group for all `*backan*` packages. All published packages and the docs package share the same version (for example `0.2.x`), and internal dependency bumps are updated automatically.

## Creating a changeset

Add a Markdown file under `.changeset/`, or run:

```bash
pnpm changeset
```

Example `.changeset/my-change.md`:

```md
---
"@backan/core": patch
"backan": patch
"@backan/server": patch
"@backan/builder": patch
"@backan/client": patch
"create-backan": patch
"@backan/config": patch
"@backan/docs": patch
---

fix(core): describe the user-facing change here.
```

Rules:

- Use **patch** for fixes, docs-only changes, dependency updates and other non-breaking changes.
- Use **minor** for backwards-compatible features.
- Use **major** for breaking changes (currently pre-1.0, but still treat breaking changes explicitly).
- Every package belongs to the `fixed` group `["*backan*"]` in `.changeset/config.json`; internal dependency updates use `patch`.

## Versioning locally

```bash
pnpm changeset version        # apply changesets and update versions/changelogs
pnpm dovenv pkg show-version       # compare local versions with npm
```

`pnpm dovenv pkg version --silent` is the dovenv wrapper used by CI. It reads the changesets and updates package versions/changelogs. `pnpm dovenv pkg publish --silent` publishes to npm.

## Release workflow

`.github/workflows/checks.yml` runs on `pull_request` and on manual `workflow_dispatch`:

1. On PRs: checkout → setup → build → `pnpm test` → `pnpm security:audit` → exit.
2. On `workflow_dispatch` (not a PR): after checks it runs `changesets/action@v2`:
   - If there are pending changesets, creates/updates the release PR (`chore(release): version packages 🦋`) using `version-script`.
   - If versions were already bumped by merging the release PR, publishes packages with `publish-script` and `NPM_CONFIG_PROVENANCE: true`.
3. Reads `published-packages`, creates a GitHub tag for the core version, updates repo metadata with `pnpm dovenv gh info update` when `package.json` changed and dispatches `release-docs.yml` when docs are published.

Required repository secrets:

- `NPM_ACCESS_TOKEN` — npm automation token with publish rights. For stronger supply-chain security, configure npm Trusted Publishing for `pigeonposse/backan` / workflow `checks.yml` (the workflow already requests `id-token: write` and sets `NPM_CONFIG_PROVENANCE: true`); once trusted publishing is enabled on npm, the token can be removed.
- `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` — for the docs deployment workflow.
- `GITHUB_TOKEN` is provided automatically by GitHub Actions.

## Documentation deployment

`.github/workflows/release-docs.yml` is triggered manually or by the release workflow. It uses the composite setup action, runs `pnpm build`, and deploys `packages/docs/build/docs` to Cloudflare Pages with `cloudflare/wrangler-action@v3` (project `backan`).

## Commit convention

Commits follow Conventional Commits and the scopes declared in `.dovenv/main.js`:

```text
feat(core): add a new response helper
fix(server): handle autoPort exhaustion
docs(env): document dovenv configuration
chore(deps): update dependencies
ci(all): update workflows
```

The commit-msg hook (`dovenv lint commitlint`) validates messages. The pre-commit hook runs workspace checks and staged linting.

## Additional workflows

- `changeset-check.yml` verifies PRs touching `packages/` include a changeset.
- `dependency-review.yml` evaluates dependency changes on PRs.
- `sbom.yml` publishes a CycloneDX SBOM artifact on pushes to `main`.
- `security-updates.yml` runs daily audit/patch updates and opens a PR with an automatic patch changeset.
- `dependabot-auto-merge.yml` auto-merges patch/minor Dependabot PRs once required checks pass.

## Publishing checklist

- [ ] `pnpm verify` passes locally (format:check, lint, build, test, audit).
- [ ] `pnpm e2e:docs` passes after building docs.
- [ ] Changeset exists for every user-visible change or dependency update.
- [ ] `pnpm audit` is clean and docs build passes.
- [ ] After merging the Changesets release PR, run the release workflow from `main` (or let it run on dispatch).
- [ ] Verify the npm packages and the docs deployment.
