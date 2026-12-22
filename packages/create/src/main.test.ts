import { access, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { core } from './core'
import { TEMPLATE, create } from './main'

const tempDirs: string[] = []

afterEach(async () => {
	vi.restoreAllMocks()
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
})

describe('create-backan', () => {
	it('exposes all supported templates', () => {
		expect(Object.values(TEMPLATE)).toEqual(['demo', 'demo-ts', 'skeleton', 'skeleton-ts'])
	})

	it('delegates create() to core.build', async () => {
		const dir = await mkdtemp(join(tmpdir(), 'backan-create-test-'))
		tempDirs.push(dir)
		const output = join(dir, 'out')
		const buildSpy = vi.spyOn(core, 'build').mockResolvedValue({
			output,
			input: TEMPLATE.SKELETON,
			name: 'my-api',
		} as never)

		await create(
			{
				input: TEMPLATE.SKELETON,
				output,
				name: 'my-api',
			},
			{ activeCli: false },
		)

		expect(buildSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				input: TEMPLATE.SKELETON,
				output,
				name: 'my-api',
			}),
			{ activeCli: false },
		)
	})

	it.each(Object.values(TEMPLATE))(
		'template %s includes a valid package.json',
		async (template) => {
			const templateDir = new URL(`../data/templates/${template}/`, import.meta.url)
			const pkg = JSON.parse(
				await readFile(new URL('package.json', templateDir), 'utf8'),
			) as {
				name: string
				dependencies: Record<string, string>
			}
			expect(pkg.name).toBe('{{prompt.name}}')
			expect(pkg.dependencies.backan).toBe('{{consts.version}}')

			const appFile = template.endsWith('-ts') ? 'src/app.ts' : 'src/app.js'
			await expect(access(new URL(appFile, templateDir))).resolves.toBeUndefined()
		},
	)
})
