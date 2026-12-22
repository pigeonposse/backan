export { swaggerUI } from '@hono/swagger-ui'
export { cache } from 'hono/cache'
export { cors } from 'hono/cors'
export { hc as createClient } from 'hono/client'
export { appendTrailingSlash, trimTrailingSlash } from 'hono/trailing-slash'
export { env, getRuntimeKey } from 'hono/adapter'
export { secureHeaders } from 'hono/secure-headers'
export { ipRestriction } from 'hono/ip-restriction'
export { compress } from 'hono/compress'
export { timeout } from 'hono/timeout'
export { bodyLimit } from 'hono/body-limit'
export { prettyJSON } from 'hono/pretty-json'

export { some, every, except } from 'hono/combine'
export { contextStorage, getContext } from 'hono/context-storage'
export { getCookie, getSignedCookie, setCookie, setSignedCookie, deleteCookie } from 'hono/cookie'
export * from './validate'
export * from 'hono/factory'
export { poweredBy } from 'hono/powered-by'
export { accepts } from 'hono/accepts'
export { proxy } from 'hono/proxy'
export { jwt } from 'hono/jwt'
export { jwk } from 'hono/jwk'
export { csrf } from 'hono/csrf'
export { etag } from 'hono/etag'
export { logger } from 'hono/logger'
export { languageDetector } from 'hono/language'
export { methodOverride } from 'hono/method-override'
export { HTTPException } from 'hono/http-exception'

const connInfoAdapters = {
	node: '@hono/node-server/conninfo',
	bun: '@hono/bun',
	deno: '@hono/deno',
	'cf-workers': '@hono/cloudflare-workers',
	vercel: '@hono/vercel',
} as const

export type ConnInfoAdapter = keyof typeof connInfoAdapters

/**
 * Dynamically loads the `getConnInfo` helper from the runtime adapter package.
 *
 * Hono 5 moved runtime adapters to separate packages. Install the adapter you need
 * (for example `@hono/node-server` for Node.js) in your application.
 */
export const getConnInfo = async (type: ConnInfoAdapter) => {
	const packageName = connInfoAdapters[type]
	if (!packageName) return undefined
	try {
		const mod = (await import(/* @vite-ignore */ packageName)) as {
			getConnInfo?: unknown
		}
		return mod.getConnInfo
	} catch {
		return undefined
	}
}
