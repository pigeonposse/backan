import { mkdtemp, readFile, rm, access } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { buildMD } from './md'
import { buildSchema } from './schema'

const openApiDocument = {
	openapi: '3.0.0',
	info: { title: 'Builder Test API', version: '1.0.0' },
	paths: {
		'/ping': {
			get: {
				summary: 'Ping',
				responses: {
					200: { description: 'OK' },
				},
			},
		},
	},
}

const mockApp = {
	getOpenApiObject: () => openApiDocument,
} as unknown as Parameters<typeof buildSchema>[0]['app']

const tempDirs: string[] = []

const getTempDir = async () => {
	const dir = await mkdtemp(join(tmpdir(), 'backan-builder-test-'))
	tempDirs.push(dir)
	return dir
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
})

describe('buildSchema', () => {
	it('writes OpenAPI JSON and TypeScript definitions', async () => {
		const dir = await getTempDir()
		const output = join(dir, 'openapi')

		await buildSchema({ app: mockApp, output })

		const json = JSON.parse(await readFile(`${output}.json`, 'utf8')) as {
			info: { title: string }
			paths: Record<string, unknown>
		}
		expect(json.info.title).toBe('Builder Test API')
		expect(json.paths['/ping']).toBeDefined()

		const dts = await readFile(`${output}.d.ts`, 'utf8')
		expect(dts).toContain('export interface paths')
		expect(dts).toContain('"/ping"')
	})

	it('skips .d.ts generation when dts is false', async () => {
		const dir = await getTempDir()
		const output = join(dir, 'schema.json')

		await buildSchema({ app: mockApp, output, dts: false })

		await expect(access(join(dir, 'schema.d.ts'))).rejects.toThrow()
	})
})

describe('buildMD', () => {
	it('generates Markdown documentation and removes the temporary schema', async () => {
		const dir = await getTempDir()
		const output = join(dir, 'api-docs')

		await buildMD({ app: mockApp, output })

		const markdown = await readFile(`${output}.md`, 'utf8')
		expect(markdown.length).toBeGreaterThan(0)
		expect(markdown).toContain('Builder Test API')

		await expect(access(join(dir, 'schema.json'))).rejects.toThrow()
	})
})
