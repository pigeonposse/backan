<!-- PIGEONPOSSE START MARK -->
<!--
██████╗ ██╗ ██████╗ ███████╗ ██████╗ ███╗   ██╗
██╔══██╗██║██╔════╝ ██╔════╝██╔═══██╗████╗  ██║
██████╔╝██║██║  ███╗█████╗  ██║   ██║██╔██╗ ██║
██╔═══╝ ██║██║   ██║██╔══╝  ██║   ██║██║╚██╗██║
██║     ██║╚██████╔╝███████╗╚██████╔╝██║ ╚████║
╚═╝     ╚═╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝  ╚═══╝

██████╗  ██████╗ ███████╗███████╗███████╗
██╔══██╗██╔═══██╗██╔════╝██╔════╝██╔════╝
██████╔╝██║   ██║███████╗███████╗█████╗
██╔═══╝ ██║   ██║╚════██║╚════██║██╔══╝
██║     ╚██████╔╝███████║███████║███████╗
╚═╝      ╚═════╝ ╚══════╝╚══════╝╚══════╝

█████╗█████╗█████╗█████╗█████╗█████╗█████╗
╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝

██████╗  █████╗  ██████╗██╗  ██╗ █████╗ ███╗   ██╗
██╔══██╗██╔══██╗██╔════╝██║ ██╔╝██╔══██╗████╗  ██║
██████╔╝███████║██║     █████╔╝ ███████║██╔██╗ ██║
██╔══██╗██╔══██║██║     ██╔═██╗ ██╔══██║██║╚██╗██║
██████╔╝██║  ██║╚██████╗██║  ██╗██║  ██║██║ ╚████║
╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝

REPOSITORY: https://github.com/pigeonposse/backan
AUTHORS:
	- Angelo (https://github.com/angelespejo)

DEVELOPED BY Angelo 🐦🌈

-->
<!-- PIGEONPOSSE END MARK -->

# Backan - All in one web API builder

<!-- PIGEONPOSSE START HEADER -->

[![HEADER](https://raw.githubusercontent.com/pigeonposse/backan/main/docs/public/banner.png)](https://backan.pigeonposse.com/)

[![Web](https://img.shields.io/badge/Web-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com)
[![About Us](https://img.shields.io/badge/About%20Us-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com?popup=about)
[![Donate](https://img.shields.io/badge/Donate-pink?style=for-the-badge&logoColor=white)](https://pigeonposse.com/?popup=donate)
[![Github](https://img.shields.io/badge/Github-black?style=for-the-badge&logo=github&logoColor=white)](https://github.com/pigeonposse)
[![Twitter](https://img.shields.io/badge/Twitter-black?style=for-the-badge&logo=twitter&logoColor=white)](https://twitter.com/pigeonposse_)
[![Instagram](https://img.shields.io/badge/Instagram-black?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/pigeon.posse/)
[![Medium](https://img.shields.io/badge/Medium-black?style=for-the-badge&logo=medium&logoColor=white)](https://medium.com/@pigeonposse)

[![License](https://img.shields.io/github/license/pigeonposse/backan?color=green&style=for-the-badge&logoColor=white)](/LICENSE)
[![Version](https://img.shields.io/npm/v/backan?color=blue&style=for-the-badge&label=Version)](https://www.npmjs.com/package/backan)

[**BACKAN**](https://backan.pigeonposse.com/) Create endpoints with type validations and OpenApi documentation, safely and quickly.

<!-- PIGEONPOSSE END HEADER -->

<!-- PIGEONPOSSE START INDEX -->

## More from Backan

- [Documentation](https://backan.pigeonposse.com/)
  - 📚 [Library](https://backan.pigeonposse.com/guide/core)
  - 🏁 [Create (setup)]( https://backan.pigeonposse.com/guide/create )
  - 🗄️ [Server]( https://backan.pigeonposse.com/guide/server )
  - 📦 [Builder]( https://backan.pigeonposse.com/guide/builder )
- [Installation](https://backan.pigeonposse.com/guide/core/#installation)
<!-- PIGEONPOSSE END INDEX -->

<!-- PIGEONPOSSE START CONTENT -->

## Overview

**Backan** is an all-in-one toolkit for building REST APIs in JavaScript/TypeScript with runtime validation and OpenAPI documentation. It is built on [Hono](https://hono.dev/) and [Zod](https://zod.dev/) (`@hono/zod-openapi`) and published as focused packages in a pnpm monorepo.

```ts
import { App, secureHeaders } from 'backan'
import { server } from '@backan/server'

const app = new App( {
	version     : '1.0.0',
	title       : 'My API',
	description : 'Example API',
	health      : { active: true, path: '/health' },
	cors        : { origin: [ 'http://localhost:5173' ] },
} )

app.use( '*', secureHeaders() )

app.add(
	{
		method    : 'get',
		path      : '/hello/:name',
		request   : {
			params : app.validation.object( { name: app.validation.string() } ),
		},
		responses : {
			200 : app.response.responseJSONSuccess(
				app.validation.object( { message: app.validation.string() } ),
			),
			400 : app.response.responseJSONError400,
			500 : app.response.responseJSONError500,
		},
		tags : [ 'greetings' ],
	},
	c => app.response.addSuccessResponse( c, {
		message : `Hello ${c.req.valid( 'param' ).name}!`,
	} ),
)

await server( { app, port: 3000 } )
```

Open `http://localhost:3000/docs` for Swagger UI and `http://localhost:3000/docs.json` for the OpenAPI document.

## Packages

| Package | npm | Description |
| --- | --- | --- |
| [`packages/core`](packages/core) | `@backan/core` | `App`, deprecated `Route`, validation and response helpers, health route, middleware utils, streaming helpers. |
| [`packages/backan`](packages/backan) | `backan` | Umbrella package re-exporting core, utils, client and test helpers. |
| [`packages/server`](packages/server) | `@backan/server` | Zero-config Node.js server built on `@hono/node-server`. |
| [`packages/builder`](packages/builder) | `@backan/builder` | Build executables, OpenAPI JSON, `.d.ts` definitions and Markdown docs; CLI `backan-builder`. |
| [`packages/client`](packages/client) | `@backan/client` | Typed `openapi-fetch` client for generated OpenAPI paths. |
| [`packages/create`](packages/create) | `create-backan` | Scaffolding CLI with JavaScript/TypeScript demo and skeleton templates. |
| [`packages/_config`](packages/_config) | `@backan/config` | Private shared TypeScript config, constants and test helpers. |
| [`packages/docs`](packages/docs) | `@backan/docs` | Private VitePress documentation built with dovenv. |

## Quick start

```bash
# create a new project
pnpm create backan@latest --name my-api --input skeleton-ts --install pnpm

# or install the packages in an existing project
pnpm add backan @backan/server
pnpm add -D @backan/builder @backan/client
```

Full documentation is available at <https://backan.pigeonposse.com/>. The repository-level docs source is in [`docs/`](docs), including the [development guide](docs/guide/development/index.md).

## Development with dovenv

This monorepo is maintained with **[dovenv](https://dovenv.pigeonposse.com/)** and the PigeonPosse theme. Workspace automation (checks, docs, lint, Git hooks, package versioning/publishing, TODO scanning) is centralized in `.dovenv/` instead of duplicated scripts.

### Requirements

- Node.js `>= 24` (CI uses Node 24)
- pnpm `>= 12` (`packageManager`: `pnpm@12.16.1`)
- Optional: Playwright browsers for docs tests (`pnpm exec playwright install --with-deps`)

### Setup

```bash
pnpm install --frozen-lockfile
```

`pnpm install` also installs the Husky hooks through `dovenv git husky --silent`.

### Common commands

| Command | Description |
| --- | --- |
| `pnpm build` | Build all packages and docs (`@backan/core` → `backan` → server/builder/client → create → docs). |
| `pnpm test` | Run `dovenv check`, package unit tests, `dovenv transform` and config tests. |
| `pnpm security:audit` | Run `pnpm audit --audit-level=moderate`. |
| `pnpm verify` | Run tests, build and audit. |
| `pnpm dovenv <command>` | Run any dovenv command (`check`, `docs build`, `pkg version`, `gh info update`, ...). |
| `pnpm changeset` | Add a Changeset for the next patch/minor/major release. |
| `pnpm --filter @backan/docs dev` | Start the VitePress docs dev server. |

### dovenv configuration

- `.dovenv/main.js`: theme setup, commit scopes and TODO workspace scan.
- `.dovenv/core.js`: shared workspace config (`getWorkspaceConfig`) pointing to `packages/backan`.
- `packages/docs/dovenv.config.js`: VitePress docs configuration (`input: '../../docs'`, `output: 'build'`, sidebar, PWA manifest, custom CSS).
- `.dovenv/husky/`: pre-commit (workspace checks + oxlint + Prettier check) and commit-msg (commitlint) hooks.
- `oxlintrc.json` and `.prettierrc`: oxlint and Prettier configuration (Prettier uses tabs, no semicolons, single quotes and trailing commas).

### Documentation

The documentation site is built with VitePress through dovenv:

```bash
pnpm dovenv docs dev        # local docs server
pnpm dovenv docs build      # production build, also validates twoslash snippets
pnpm dovenv docs preview    # preview built site
pnpm dovenv docs generate-assets --flag="--preset minimal" --flag="docs/public/logo.png"
```

Add new pages under `docs/` and register them in the sidebar inside `packages/docs/dovenv.config.js`. See the [dovenv guide](docs/guide/development/dovenv.md) for the full command reference.

## Security and dependency management

- `preinstall` runs `pnpm run security:audit` before installing dependencies, so installs fail if a vulnerability is present.
- Direct dependencies use `~` ranges; `pnpm-lock.yaml` is committed and CI uses `pnpm install --frozen-lockfile`.
- `pnpm-workspace.yaml` enforces `minimumReleaseAge: 1440` (24 h release age), with explicit `minimumReleaseAgeExclude` entries for the latest requested releases, and contains targeted security `overrides` for vulnerable transitive packages.
- Tooling runs on **TypeScript 7**; `@typescript/typescript6` is installed as a compiler-API fallback for declaration emit, docs `twoslash` and `@backan/builder` schema generation (the builder aliases `typescript` to TS6 and bundles `openapi-typescript`).
- **Dependabot** (`.github/dependabot.yml`) checks npm and GitHub Actions weekly in groups.
- **Automatic security updates** (`.github/workflows/security-updates.yml`) runs daily: `pnpm audit --fix=override --yes`, updates direct dependencies within `~` ranges, validates with `pnpm verify` and opens/updates a PR with a patch changeset.
- **Dependabot auto-merge** (`.github/workflows/dependabot-auto-merge.yml`) enables auto-merge for semver-patch/minor updates once required checks pass.
- **CodeQL** (`.github/workflows/codeql.yml`) scans JavaScript/TypeScript on pushes, PRs and weekly.
- **Dependency Review** (`.github/workflows/dependency-review.yml`), **Changeset check** (`.github/workflows/changeset-check.yml`) and **SBOM** (`.github/workflows/sbom.yml`) run on PRs/pushes to main.
- Workflows pin GitHub Actions to commit SHAs. Hono 5 is supported via separate runtime adapter packages (`@hono/node-server`, `@hono/bun`, `@hono/deno`, `@hono/cloudflare-workers`, `@hono/vercel`).
- `pnpm audit` reports no known vulnerabilities. See [SECURITY.md](SECURITY.md) for reporting vulnerabilities and the production hardening checklist.

Never commit `.env` files or secrets; use environment variables locally and GitHub Secrets in CI (`NPM_ACCESS_TOKEN`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).

## Releases

Backan uses [Changesets](https://github.com/changesets/changesets) with a fixed version group for all `*backan*` packages. Add a changeset for user-visible changes or dependency updates, then the `checks` workflow (`.github/workflows/checks.yml`) versions and publishes through `dovenv pkg version` / `dovenv pkg publish` with npm provenance enabled. Documentation deployment is handled by `.github/workflows/release-docs.yml`.

## Further documentation

- [Documentation site](https://backan.pigeonposse.com/)
- [Development overview](docs/guide/development/index.md)
- [dovenv guide](docs/guide/development/dovenv.md)
- [Packages and architecture](docs/guide/development/packages.md)
- [Dependencies and automated updates](docs/guide/development/dependencies.md)
- [Security guide](docs/guide/development/security.md)
- [Testing](docs/guide/development/testing.md)
- [Releases](docs/guide/development/releases.md)
- [Troubleshooting](docs/guide/development/troubleshooting.md)
- [Contributing guide](CONTRIBUTING.md)
- [Agent/contributor rules](AGENTS.md)

<!-- PIGEONPOSSE END CONTENT -->

<!-- PIGEONPOSSE START ORG -->
## 👨‍💻 Development

**BACKAN** is an open-source project and its development is open to anyone who wants to participate.

[![Issues](https://img.shields.io/badge/Issues-grey?style=for-the-badge)](https://github.com/pigeonposse/backan/issues)
[![Pull requests](https://img.shields.io/badge/Pulls-grey?style=for-the-badge)](https://github.com/pigeonposse/backan/pulls)
[![Read more](https://img.shields.io/badge/Read%20more-grey?style=for-the-badge)](https://backan.pigeonposse.com/)

## ☕ Donate

Help us to develop more interesting things.

[![Donate](https://img.shields.io/badge/Donate-grey?style=for-the-badge)](https://pigeonposse.com/?popup=donate)

## 📜 License

This software is licensed with **[GPL-3.0](/LICENSE)**.

[![Read more](https://img.shields.io/badge/Read-more-grey?style=for-the-badge)](/LICENSE)

## 🐦 About us

*PigeonPosse* is a ✨ **code development collective** ✨ focused on creating practical and interesting tools that help developers and users enjoy a more agile and comfortable experience. Our projects cover various programming sectors and we do not have a thematic limitation in terms of projects.

[![More](https://img.shields.io/badge/Read-more-grey?style=for-the-badge)](https://github.com/pigeonposse)

### Collaborators

|                                                                                    | Name        | Role         | GitHub                                         |
| ---------------------------------------------------------------------------------- | ----------- | ------------ | ---------------------------------------------- |
| <img src="https://github.com/angelespejo.png?size=72" alt="Angelo" style="border-radius:100%"/> | Angelo |   Author & Development   | [@Angelo](https://github.com/angelespejo) |
| <img src="https://github.com/PigeonPosse.png?size=72" alt="PigeonPosse" style="border-radius:100%"/> | PigeonPosse | Collective | [@PigeonPosse](https://github.com/PigeonPosse) |

<br>
<p align="center">

[![Web](https://img.shields.io/badge/Web-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com)
[![About Us](https://img.shields.io/badge/About%20Us-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com?popup=about)
[![Donate](https://img.shields.io/badge/Donate-pink?style=for-the-badge&logoColor=white)](https://pigeonposse.com/?popup=donate)
[![Github](https://img.shields.io/badge/Github-black?style=for-the-badge&logo=github&logoColor=white)](https://github.com/pigeonposse)
[![Twitter](https://img.shields.io/badge/Twitter-black?style=for-the-badge&logo=twitter&logoColor=white)](https://twitter.com/pigeonposse_)
[![Instagram](https://img.shields.io/badge/Instagram-black?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/pigeon.posse/)
[![Medium](https://img.shields.io/badge/Medium-black?style=for-the-badge&logo=medium&logoColor=white)](https://medium.com/@pigeonposse)

</p>
<!-- PIGEONPOSSE END ORG -->
