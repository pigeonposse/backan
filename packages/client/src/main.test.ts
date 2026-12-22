import { afterEach, describe, expect, it, vi } from 'vitest'

import { createClient } from './main'

afterEach(() => {
	vi.restoreAllMocks()
})

describe('createClient', () => {
	it('creates an openapi-fetch client and returns parsed data', async () => {
		const fetchMock = vi.fn(
			async () =>
				new Response(JSON.stringify({ ok: true }), {
					status: 200,
					headers: { 'content-type': 'application/json' },
				}),
		)
		vi.stubGlobal('fetch', fetchMock)

		const client = createClient({ baseUrl: 'http://localhost:3000' })

		const response = await client.GET('/ping' as never)
		expect(response.data).toEqual({ ok: true })
		expect(response.error).toBeUndefined()
		expect(fetchMock).toHaveBeenCalledTimes(1)
		const request = fetchMock.mock.calls[0]?.[0] as Request
		expect(request.url).toBe('http://localhost:3000/ping')
		expect(request.method).toBe('GET')
	})

	it('exposes typed error responses', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(
				async () =>
					new Response(JSON.stringify({ status: 400, message: 'Bad request' }), {
						status: 400,
						headers: { 'content-type': 'application/json' },
					}),
			),
		)

		const client = createClient({ baseUrl: 'http://localhost:3000' })
		const response = await client.POST('/users' as never, {} as never)

		expect(response.error).toEqual({ status: 400, message: 'Bad request' })
		expect(response.data).toBeUndefined()
	})
})
