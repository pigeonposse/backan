/**
 * Vite config.
 * @description Vite config.
 * @see https://vitejs.dev/guide
 */
import { target } from '@backan/config/consts'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export const port = 13126

export default defineConfig({
	esbuild: {
		platform: 'node',
		target,
	},
	server: {
		host: '0.0.0.0',
		port,
	},
	preview: { port },
	resolve: {
		alias: {
			typescript: '@typescript/typescript6',
		},
		noExternal: ['openapi-typescript'],
	},
	build: {
		ssr: true,
		target,
		lib: {
			entry: ['src/main.ts', 'src/bin.ts'],
			formats: ['es'],
		},
	},
	plugins: [dts({ entryRoot: 'src' })],
})
