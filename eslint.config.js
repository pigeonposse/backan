import {
	config,
	includeGitIgnore,
	setIgnoreConfig,
} from '@dovenv/theme-pigeonposse/eslint'

/** @type {import('eslint').Linter.Config[]} */
export default [
	includeGitIgnore(),
	...config,
	setIgnoreConfig( [
		'**/templates/**/*',
		'**/partials/**/*',
		'**/*.d.ts',
		'**/CHANGELOG.md',
		'**/README.md',
		'./docs/index.md',
	] ),
]
