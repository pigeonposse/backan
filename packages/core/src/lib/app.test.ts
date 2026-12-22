import { afterEach, describe, expect, it, vi } from 'vitest'

import { App } from './app'
import { createLiteralObjectValues } from './validate'

const createTestApp = (params = {}) =>
	new App({
		version: '1.0.0',
		title: 'Test API',
		description: 'Test API description',
		...params,
	})

const jsonRequest = (path: string) => new Request(`http://localhost${path}`)

afterEach(() => {
	vi.unstubAllEnvs()
})

describe('App', () => {
	it('serves the health route and includes it in the OpenAPI document', async () => {
		const app = createTestApp({
			health: {
				active: true,
				path: '/health',
				opts: { additionalResponseValues: { database: true } },
			},
		})

		const health = await app.fetch(jsonRequest('/health'))
		expect(health.status).toBe(200)
		expect(await health.json()).toEqual({ ok: true, database: true })

		const schema = await app.fetch(jsonRequest('/docs.json'))
		expect(schema.status).toBe(200)
		const doc = (await schema.json()) as { paths: Record<string, unknown> }
		expect(doc.paths['/health']).toBeDefined()
	})

	it('mounts child apps with app.route() and validates requests', async () => {
		const child = new App()
		child.add(
			{
				method: 'get',
				path: '/:name',
				request: {
					params: child.validation.object({ name: child.validation.string().min(2) }),
				},
				responses: {
					200: child.response.responseJSONSuccess(
						child.validation.object({ hello: child.validation.string() }),
					),
					400: child.response.responseJSONError400,
				},
			},
			(c) => child.response.addSuccessResponse(c, { hello: c.req.valid('param').name }),
		)

		const app = createTestApp()
		app.route('children', child)

		const ok = await app.fetch(jsonRequest('/children/world'))
		expect(ok.status).toBe(200)
		expect(await ok.json()).toEqual({ hello: 'world' })

		const invalid = await app.fetch(jsonRequest('/children/a'))
		expect(invalid.status).toBe(400)
		const error = (await invalid.json()) as { id: string; status: number }
		expect(error.status).toBe(400)
		expect(error.id).toBe('VALIDATION')

		const notFound = await app.fetch(jsonRequest('/does-not-exist'))
		expect(notFound.status).toBe(404)
		const notFoundBody = (await notFound.json()) as { id: string }
		expect(notFoundBody.id).toBe('PAGE-NOT-FOUND')
	})

	it('sends secure headers by default and allows disabling them', async () => {
		const app = createTestApp({ health: { active: true } })
		const response = await app.fetch(jsonRequest('/health'))
		expect(response.headers.get('x-content-type-options')).toBe('nosniff')

		const unsecured = createTestApp({ secureHeaders: false, health: { active: true } })
		const unsecuredResponse = await unsecured.fetch(jsonRequest('/health'))
		expect(unsecuredResponse.headers.get('x-content-type-options')).toBeNull()
	})

	it('hides error details when errorDetails is false', async () => {
		const makeApp = (errorDetails: boolean) => {
			const app = createTestApp({ errorDetails })
			app.logger = vi.fn()
			app.add(
				{
					method: 'get',
					path: '/boom',
					responses: {
						500: app.response.responseJSONError500,
					},
				},
				(c) => {
					try {
						throw new Error('secret-internal-detail')
					} catch (e) {
						return app.response.add500Error(c, e)
					}
				},
			)
			return app
		}

		const publicResponse = await makeApp(false).fetch(jsonRequest('/boom'))
		expect(publicResponse.status).toBe(500)
		expect(JSON.stringify(await publicResponse.json())).not.toContain('secret-internal-detail')

		const debugResponse = await makeApp(true).fetch(jsonRequest('/boom'))
		expect(debugResponse.status).toBe(500)
		expect(JSON.stringify(await debugResponse.json())).toContain('secret-internal-detail')
	})

	it('disables docs in production by default, unless explicitly enabled', async () => {
		vi.stubEnv('NODE_ENV', 'production')

		const productionApp = createTestApp()
		expect((await productionApp.fetch(jsonRequest('/docs'))).status).toBe(404)
		expect((await productionApp.fetch(jsonRequest('/docs.json'))).status).toBe(404)

		const explicitDocs = createTestApp({ docs: { active: true } })
		expect((await explicitDocs.fetch(jsonRequest('/docs.json'))).status).toBe(200)
	})

	it('allows explicitly disabling docs', async () => {
		const app = createTestApp({ docs: { active: false } })
		expect((await app.fetch(jsonRequest('/docs'))).status).toBe(404)
	})
})

describe('validation helpers', () => {
	it('creates literal unions from objects', () => {
		const schema = createLiteralObjectValues({ ADMIN: 'admin', USER: 'user' })
		expect(schema.safeParse('admin').success).toBe(true)
		expect(schema.safeParse('user').success).toBe(true)
		expect(schema.safeParse('guest').success).toBe(false)
	})
})
