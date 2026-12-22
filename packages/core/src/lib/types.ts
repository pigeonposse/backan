import type { Context } from 'hono'
import type { StatusCode } from 'hono/utils/http-status'
import type { HealthRouteOptions } from './health/types'
import type { AppSuper } from './super'

/**
 * Parameters for configuring the App.
 */
export type CORSOptions = {
	origin?:
		| string
		| string[]
		| ((
				origin: string,
				c: Context,
		  ) => Promise<string | undefined | null> | string | undefined | null)
	allowMethods?: string[] | ((origin: string, c: Context) => Promise<string[]> | string[])
	allowHeaders?: string[]
	maxAge?: number
	credentials?: boolean
	exposeHeaders?: string[]
}

export type CacheOptions = {
	cacheName: string | ((c: Context) => Promise<string> | string)
	wait?: boolean
	cacheControl?: string
	vary?: string | string[]
	keyGenerator?: (c: Context) => Promise<string> | string
	maxQueryBodySize?: number
	cacheableStatusCodes?: StatusCode[]
	onCacheNotAvailable?: ((reason: string) => void) | false
}

export type AppParameters = {
	/** The version of the application. */
	version: string

	/** The title of the application. */
	title: string

	/** A brief description of the application. */
	description: string

	/** Contact information for the application. */
	contact?: {
		/** The URL for contact information. */
		url?: string

		/** The email address for contact. */
		mail?: string
	}

	/**
	 * Whether to format JSON responses prettily. If is a string, it will be used as a query parameter for pretty printing.
	 * @default true
	 */
	jsonPretty?: boolean | string

	/**
	 * CORS (Cross-Origin Resource Sharing) configuration.
	 *
	 * This extends from `hono` cors params.
	 * @see https://hono.dev/docs/middleware/builtin/cors
	 * @example
	 * {
	 *   origin       : '*',
	 *   allowMethods : [ 'GET'],
	 * }
	 */
	cors?: CORSOptions
	/**
	 * Cache Opts.
	 * @see {@link https://hono.dev/docs/middleware/builtin/cache}
	 * @example
	 * ```{
	 *     cacheName: 'my-app',
	 *     cacheControl: 'max-age=3600',
	 *   }
	 * ```
	 */
	cache?: CacheOptions
	/**
	 * Controls the behavior of the trailing slash in a URL.
	 *
	 * - `'trim'`    → Removes the trailing slash if it exists.
	 * - `'append'`  → Adds a trailing slash if it does not exist.
	 * - `false`     → Leaves the URL unchanged.
	 * @default false
	 */
	trailingSlash?: 'trim' | 'append' | false
	/**
	 * The value for X-Powered-By header.
	 * @default backan
	 */
	poweredBy?: string | false
	/**
	 * Enable Hono secure headers middleware by default.
	 * @default true
	 */
	secureHeaders?: boolean
	/**
	 * Include internal error details (stack traces, objects) in 500 responses.
	 * Defaults to `false` when `NODE_ENV=production`, `true` otherwise.
	 * @default !isProduction
	 */
	errorDetails?: boolean
	/** Documentation configuration. */
	docs?: {
		/**
		 * The path where documentation is served.
		 * @default '/docs'
		 */
		path?: string

		/**
		 * Whether the documentation is active.
		 * @default true outside production, false in production
		 */
		active?: boolean
	}

	/** Health check route configuration. */
	health?: {
		/** The path where the health check route is served. */
		path?: string

		/** Whether the health check route is active. */
		active?: boolean

		/** Additional options for the health route. */
		opts?: HealthRouteOptions
	}
	/** Add hooks */
	hook?: {
		/** Hook before all */
		beforeAll?: <E extends object>(app: AppSuper<E>['app']) => void
	}
}

export type RouteParams<Path extends string> = {
	/**
	 * The path of the route.
	 * @example 'users'
	 */
	path: Path
	// /**
	//  * Optional custom messages.
	//  */
	// msg?: {
	// 	/**
	// 	 * Custom message for 400 Bad Request errors.
	// 	 *
	// 	 * @example 'Invalid request parameters'
	// 	 */
	// 	error400?: string
	// }
}
