import { defineConfig } from '@dovenv/core'
import { dirname } from 'node:path'
import ts6 from '@typescript/typescript6'
import ppTheme from '@dovenv/theme-pigeonposse'

import corePlugin from '../../.dovenv/core.js'

const ts6LibDirectory = dirname(ts6.getDefaultLibFilePath({}))

const sidebar = [
	{
		text: 'Introduction',
		items: [
			{
				text: 'What is BACKAN?',
				link: '/guide/',
			},
		],
	},
	{
		text: 'Reference',
		items: [
			{
				text: '📚 Library',
				collapsed: false,
				items: [
					{
						text: '🏁 Get started',
						link: '/guide/core/',
					},
					{
						text: 'App',
						link: '/guide/core/app',
					},
					{
						text: 'Route',
						link: '/guide/core/route',
					},
					{
						text: 'Validation',
						link: '/guide/core/validation',
					},
					{
						text: 'Responses and errors',
						link: '/guide/core/errors',
					},
					{
						text: 'Endpoints',
						collapsed: true,
						items: [
							{
								text: 'GET',
								link: '/guide/core/get',
							},
							{
								text: 'POST',
								link: '/guide/core/post',
							},
							{
								text: 'STREAM',
								link: '/guide/core/stream',
							},
							{
								text: 'PUT',
								link: '/guide/core/put',
							},
							{
								text: 'DELETE',
								link: '/guide/core/delete',
							},
							{
								text: 'PATCH',
								link: '/guide/core/patch',
							},
						],
					},
					{
						text: 'Middleware',
						link: '/guide/core/middleware',
					},
					{
						text: 'Utils',
						link: '/guide/core/utils',
					},
				],
			},
			{
				text: '🎉 Create (setup)',

				link: '/guide/create/',
			},
			{
				text: '🗄️ Server',
				link: '/guide/server/',
			},
			{
				text: '🌐 Client',
				link: '/guide/client/',
			},
			{
				text: '📦 Builder',
				link: '/guide/builder/',
			},
		],
	},
	{
		text: 'Development',
		items: [
			{
				text: 'Overview',
				link: '/guide/development/',
			},
			{
				text: 'dovenv',
				link: '/guide/development/dovenv',
			},
			{
				text: 'Packages',
				link: '/guide/development/packages',
			},
			{
				text: 'Testing',
				link: '/guide/development/testing',
			},
			{
				text: 'Dependencies and updates',
				link: '/guide/development/dependencies',
			},
			{
				text: 'Security',
				link: '/guide/development/security',
			},
			{
				text: 'Releases',
				link: '/guide/development/releases',
			},
			{
				text: 'Troubleshooting',
				link: '/guide/development/troubleshooting',
			},
		],
	},
]

export default defineConfig(
	ppTheme({
		core: corePlugin,
		docs: async () => ({
			input: '../../docs',
			output: 'build',
			sidebar: {
				'/guide/': sidebar,
				'/todo/': sidebar,
				'/contributors': sidebar,
			},
			css: `
			:root {
				--vp-c-brand-1: var(--pp-brand-3) !important;
			}
			`,
			autoSidebar: {
				intro: false,
				reference: false,
			},
			twoslash: {
				twoslashOptions: {
					tsModule: ts6,
					tsLibDirectory: ts6LibDirectory,
				},
			},
			pwa: {
				manifest: {
					icons: [
						{
							src: 'pwa-64x64.png',
							sizes: '64x64',
							type: 'image/png',
						},
						{
							src: 'pwa-192x192.png',
							sizes: '192x192',
							type: 'image/png',
						},
						{
							src: 'pwa-512x512.png',
							sizes: '512x512',
							type: 'image/png',
						},
						{
							src: 'maskable-icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable',
						},
					],
				},
			},
		}),
	}),
)
