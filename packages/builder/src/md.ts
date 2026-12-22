import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'

import { buildSchema } from './schema'
import { execFile, getDirname, joinPath, removePathIfExist } from './utils'

import type { BuilderMDParams } from './types'

const getOpenApiToMDBin = () => {
	const require = createRequire(import.meta.url)
	const pkgPath = require.resolve('openapi-to-md/package.json')
	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
		bin?: string | Record<string, string>
	}
	const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.['openapi-to-md']
	if (!bin) throw new Error('Could not resolve the openapi-to-md binary')
	return joinPath(getDirname(pkgPath), bin)
}

/**
 * Builds a Markdown file from Backan app.
 * @param   {object}        params        - The parameters for building the Markdown file.
 * @param   {App<object>}   params.app    - The instance of the Backan application used to generate the OpenAPI schema.
 * @param   {string}        params.output - The path where the resulting Markdown file will be saved.
 * @returns {Promise<void>}               - A promise that resolves when the Markdown file is successfully built.
 * @throws {Error} Throws an error if any of the operations fail, including schema generation, file execution, or file removal.
 * @see https://backan.pigeonposse.com/guide/builder/
 */
export const buildMD = async <Env extends object>({ app, output }: BuilderMDParams<Env>) => {
	try {
		output = output.endsWith('.md') ? output : output + '.md'
		const outputDir = getDirname(output)
		const outputSchema = joinPath(outputDir, 'schema.json')

		await buildSchema({
			app,
			output: outputSchema,
		})

		await execFile(process.execPath, [getOpenApiToMDBin(), outputSchema, output])
		await removePathIfExist(outputSchema)
	} catch (e) {
		throw new Error(
			`Markdown build failed: ${e instanceof Error ? e.message : 'Unknown error'}`,
		)
	}
}
