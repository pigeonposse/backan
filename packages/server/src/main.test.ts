import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

import { afterEach, describe, expect, it } from 'vitest'

import { server } from './main'

import type { ServerType } from '@hono/node-server'

const servers: ServerType[] = []

afterEach(async () => {
	await Promise.all(
		servers.splice(0).map(
			(httpServer) =>
				new Promise<void>((resolve) => {
					httpServer.close(() => resolve())
				}),
		),
	)
})

const mockApp = {
	fetch: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
} as unknown as Parameters<typeof server>[0]['app']

describe('server', () => {
	it('starts a server, calls onSuccess and returns the Node server instance', async () => {
		let info: { url: string; hostname: string; port: number; protocol: string } | undefined
		const httpServer = await server({
			app: mockApp,
			hostname: '127.0.0.1',
			port: 0,
			onSuccess: async (data) => {
				info = data
			},
		})

		expect(httpServer).toBeDefined()
		if (!httpServer) return
		servers.push(httpServer)
		expect(info?.hostname).toBe('127.0.0.1')
		expect(info?.port).toBeGreaterThan(0)
		expect(info?.url).toContain('http://127.0.0.1')

		const response = await fetch(`http://127.0.0.1:${info?.port}`)
		expect(response.status).toBe(200)
		expect(await response.json()).toEqual({ ok: true })
	})

	it('reports PORT-NOT-AVAILABLE when the port is in use', async () => {
		const occupied = createServer()
		await new Promise<void>((resolve) => occupied.listen(0, '127.0.0.1', resolve))
		const occupiedPort = (occupied.address() as AddressInfo).port

		try {
			let errorId: string | undefined
			const result = await server({
				app: mockApp,
				hostname: '127.0.0.1',
				port: occupiedPort,
				onError: async ({ id }) => {
					errorId = id
				},
			})

			expect(result).toBeUndefined()
			expect(errorId).toBe('PORT-NOT-AVAILABLE')
		} finally {
			await new Promise<void>((resolve) => occupied.close(() => resolve()))
		}
	})

	it('finds the next available port when autoPort is enabled', async () => {
		const occupied = createServer()
		await new Promise<void>((resolve) => occupied.listen(0, '127.0.0.1', resolve))
		const occupiedPort = (occupied.address() as AddressInfo).port

		try {
			let startedPort: number | undefined
			const httpServer = await server({
				app: mockApp,
				hostname: '127.0.0.1',
				port: occupiedPort,
				autoPort: true,
				onSuccess: async (info) => {
					startedPort = info.port
				},
			})
			if (httpServer) servers.push(httpServer)

			expect(startedPort).toBeDefined()
			expect(startedPort).not.toBe(occupiedPort)
		} finally {
			// Keep the newly started server until afterEach closes it.
			await new Promise<void>((resolve) => occupied.close(() => resolve()))
		}
	})
})
