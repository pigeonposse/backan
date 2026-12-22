/* eslint-disable @stylistic/object-curly-newline */
import { core, TEMPLATE } from './core'

export { TEMPLATE }

type Prettify<T> = {
	[K in keyof T]: T[K]
} & {}

export type Installer = 'npm' | 'pnpm' | 'yarn' | 'deno' | 'bun' | 'none'
export type TextEditor = 'code' | 'subl' | 'webstorm' | 'none'

export type CreateParams = Prettify<{
	/** Directory where the project will be created. */
	output: string
	/** Name of the project. Defaults to the output directory name. */
	name?: string
	/** Input template key or path. */
	input?: (typeof TEMPLATE)[keyof typeof TEMPLATE]
	/** Package manager used to install dependencies, or `none`. */
	install?: Installer
	/** Text editor to open the project, or `none`. */
	openEditor?: TextEditor
}>

export type CreateOpts = {
	/** Arguments to pass to the CLI. */
	args?: string[]
	/** Hide the first two arguments (`node` and script path). */
	hideBin?: boolean
	/** Activate CLI parsing (`true` by default). */
	activeCli?: boolean
}

/**
 * Create project template.
 * @param   {CreateParams}    params - The parameters required for creation.
 * @param   {CreateOpts}      opts   - Optional configuration options.
 * @returns {Promise<object>}        - A promise that resolves to the result of the creation process.
 */
export const create = async (params: CreateParams, opts?: CreateOpts) => {
	return await core.build(params as never, opts as never)
}
