# dovenv

Backan is built and maintained with **[dovenv](https://dovenv.pigeonposse.com/)**, a workspace automation toolkit from PigeonPosse. dovenv centralizes build, documentation, linting, checks, package versioning, publishing and Git hooks instead of duplicating scripts in every package.

## Configuration files

### `.dovenv/main.js`

The root dovenv entry point. It combines the PigeonPosse theme with the shared workspace config:

```js
import { defineConfig } from '@dovenv/core'
import ppTheme          from '@dovenv/theme-pigeonposse'

import core from './core.js'

export default defineConfig(
	ppTheme( {
		core,
		repo : { commit : { scopes : [
			{ value: 'core', desc: 'Core package' },
			{ value: 'docs' },
			{ value: 'server' },
			{ value: 'builder' },
			{ value: 'create' },
			{ value: 'backan' },
			{ value: 'all', desc: 'All packages' },
			{ value: 'env', desc: 'Only development environment' },
		] } },
		todo : { ws : {
			input     : [ '**/*.{js,ts}', '**/*.md' ],
			inputOpts : { gitignore: true, onlyFiles: true, dot: true },
		} },
	} ),
)
```

- `repo.commit.scopes` defines the scopes accepted by the commit-message linter (for example `feat(core): ...`, `docs(env): ...`).
- `todo.ws` scans source and Markdown files for TODO markers.

### `.dovenv/core.js`

Creates the reusable workspace configuration with `getWorkspaceConfig` from `@dovenv/theme-pigeonposse`:

```js
import { getWorkspaceConfig } from '@dovenv/theme-pigeonposse'

export default await getWorkspaceConfig( {
	metaURL  : import.meta.url,
	path     : '../',
	corePath : './packages/backan',
} )
```

- `path` is the workspace root.
- `corePath` points to the main published package (`packages/backan`).
- This plugin is consumed by the root config and by `packages/docs/dovenv.config.js`.

### `packages/docs/dovenv.config.js`

Configures the documentation build with the same theme. It exports an async `docs` function:

```js
export default defineConfig(
	ppTheme( {
		core : corePlugin,
		docs : async () => ( {
			input   : '../../docs',
			output  : 'build',
			sidebar : {
				'/guide/' : sidebar,
				'/todo/'  : sidebar,
				'/contributors' : sidebar,
			},
			autoSidebar : { intro: false, reference: false },
			pwa : { manifest : { icons : [ /* ... */ ] } },
		} ),
	} ),
)
```

- `input: '../../docs'` reads documentation from the repository-level `docs/` folder.
- `output: 'build'` writes VitePress output to `packages/docs/build` (the docs deployment workflow publishes `packages/docs/build/docs`).
- `sidebar` is declared manually; newly created pages are **not** automatically added. Register every new page in this file.
- `autoSidebar` is disabled for the configured paths to keep the hand-written navigation.
- PWA manifests/icons are configured here. `pnpm build-assets` uses `dovenv docs generate-assets` to regenerate icons.

### `packages/docs/package.json`

The docs package delegates to dovenv:

```json
{
	"scripts": {
		"build": "dovenv docs build",
		"dev": "dovenv docs dev",
		"preview": "dovenv docs preview",
		"test": "playwright test"
	}
}
```

## Running dovenv

The root `package.json` exposes:

```json
{
	"scripts": {
		".": "dovenv"
	}
}
```

Use `pnpm dovenv <command>` (or `pnpm exec dovenv <command>`). The old `pnpm .` shortcut is hidden in pnpm 12 and cannot be called directly.

Show the command tree and help:

```bash
pnpm dovenv --help
pnpm dovenv docs --help
pnpm dovenv docs build --help
```

## Command reference

### Workspace checks

```bash
pnpm dovenv check --silent
```

Validates the PigeonPosse workspace rules: package schemas, static dependency rules, allowed files, README/config presence, etc. CI runs this through `pnpm test:check-ws`.

```bash
pnpm dovenv transform --silent
```

Transforms/checks workspace paths and metadata; it is part of `pnpm test`.

### Documentation

```bash
pnpm dovenv docs dev              # local VitePress dev server
pnpm dovenv docs build            # production docs build (also validates twoslash samples)
pnpm dovenv docs preview          # preview the built docs
pnpm dovenv docs generate-assets  # regenerate PWA icons/assets (via pnpm build-assets)
```

The production build is executed by `pnpm build:docs` (or as the last step of `pnpm build`). Pages can use VitePress features supported by the theme: frontmatter, `@include` partials (see `docs/guide/core/index.md` for examples), code groups, containers and `twoslash` code fences. `twoslash` samples are type-checked against the built package declarations, so run a package build first when changing public types.

### Linting and formatting

The repository migrated from ESLint to **oxlint** and **Prettier**:

```bash
pnpm lint                            # oxlint .
pnpm lint:fix                        # oxlint --fix .
pnpm format                          # prettier --write .
pnpm format:check                    # prettier --check .
pnpm dovenv lint commitlint --silent $1   # lint commit messages (commit-msg hook)
pnpm dovenv lint publint --silent         # check publishable package contents
```

- `oxlintrc.json` configures oxlint (recommended rules, ignores generated/build directories and templates output).
- `.prettierrc` uses the repository convention: tabs (`tabWidth: 4`), no semicolons, single quotes, trailing commas and print width 100.
- `.prettierignore` excludes generated output, lockfiles, Markdown docs, changelogs and Husky internals.
- The pre-commit hook runs `pnpm test:check-ws`, `pnpm lint` and `pnpm format:check`.

### Git and commits

```bash
pnpm dovenv git husky --silent  # install/update husky hooks (runs on prepare)
pnpm dovenv git --help          # other Git helpers (add, commit, branch, pull, push...)
```

Hooks live in `.dovenv/husky/`:

- **pre-commit**: `pnpm test:check-ws`, `pnpm lint` and `pnpm format:check`.
- **commit-msg**: `pnpm dovenv lint commitlint` against Conventional Commits with the scopes from `.dovenv/main.js`.

### Packages, versions and publishing

```bash
pnpm dovenv pkg show-version            # local and npm versions
pnpm dovenv pkg size                    # package size information
pnpm dovenv pkg version --silent        # update versions (used by Changesets in CI)
pnpm dovenv pkg publish --silent        # publish packages (used by Changesets in CI)
pnpm dovenv pkg release                 # version + publish shortcut
```

The version and publish scripts are invoked by `changesets/action` in `.github/workflows/checks.yml`. Package versions are managed through Changesets (see [Releases](./releases.md)).

### Workspace utilities

```bash
pnpm dovenv ws audit        # audit workspace dependencies
pnpm dovenv ws outdated     # list outdated packages
pnpm dovenv ws info         # workspace metadata
pnpm dovenv ws reinstall    # reinstall dependencies
pnpm dovenv ws size         # workspace size
pnpm dovenv gh info update  # sync repository metadata
pnpm dovenv todo            # inspect TODO markers
pnpm dovenv const           # inspect workspace constants
pnpm dovenv alias           # list aliases
```

`pnpm dovenv ws audit` is complementary to `pnpm security:audit` / `pnpm audit`: dovenv wraps workspace tooling, while `pnpm audit` queries the npm/GitHub advisory database.

## Adding documentation pages

1. Create a Markdown file under `docs/guide/<section>/<page>.md`.
2. Add it to the `sidebar` array in `packages/docs/dovenv.config.js`.
3. If the page links to assets, place them in `docs/public/`.
4. If the page needs shared snippets, add them under `docs/partials/` and include them using the dovenv include directive (see `docs/guide/core/index.md` for the syntax).
5. Run `pnpm build` (or `pnpm --filter @backan/docs build`) to validate links, rendering and `twoslash` snippets.

> [!NOTE]
> `twoslash` snippets in `docs/` are compiled against the generated `dist/*.d.ts` files. A type error in a snippet fails `pnpm build:docs`, which is why docs are built after all packages.

## Customizing the configuration

- Add new packages under `packages/`; `pnpm-workspace.yaml` already includes `packages/*`.
- Add commit scopes in `.dovenv/main.js`.
- Add ignore patterns/rule overrides in `oxlintrc.json` and `.prettierignore`.
- Add documentation sidebar entries in `packages/docs/dovenv.config.js`.
- Keep `pnpm dovenv check` passing after changing workspace metadata.
