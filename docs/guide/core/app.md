# Create `app` instance

## Usage

```ts twoslash
import { App } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'BACKAN Example app',
	description : 'API documentation for BACKAN Example',
} )

export default app
```

`new App()` with no parameters is also valid for route modules or tests; it defaults to an empty app with no docs/health routes until configured. A fully documented application is created when `version`, `title` and `description` are provided: in that case `/docs` (Swagger UI), `/docs.json` (OpenAPI document) and the 404 handler are registered.

## Parameters

The full `AppParameters` type (TypeScript) is:

```ts
type AppParameters = {
	/** Application version exposed in OpenAPI and docs. */
	version        : string
	/** Application title exposed in OpenAPI and docs. */
	title          : string
	/** Application description exposed in OpenAPI and docs. */
	description    : string
	/** Contact information for OpenAPI. */
	contact?       : { url?: string; mail?: string }
	/** Pretty-print JSON responses. If string, acts as query flag name. Default: true. */
	jsonPretty?    : boolean | string
	/** Hono CORS options. Example: { origin: '*', allowMethods: ['GET'] }. */
	cors?          : Parameters<typeof corsFunction>[0]
	/** Hono cache middleware options. */
	cache?         : Parameters<typeof cache>[0]
	/** Trailing slash behavior: 'trim' | 'append' | false. Default: false. */
	trailingSlash? : 'trim' | 'append' | false
	/** X-Powered-By value. Default: 'backan'; false disables the header. */
	poweredBy?     : string | false
	/** Enable Hono secureHeaders middleware. Default: true. */
	secureHeaders? : boolean
	/** Include internal error details in 500 responses. Default: false in production, true otherwise. */
	errorDetails?  : boolean
	/** Swagger UI and OpenAPI JSON configuration. */
	docs?          : {
		/** Path of Swagger UI. Default: '/docs'. */
		path?   : string
		/** Register docs routes. Default: true outside production, false in production. */
		active? : boolean
	}
	/** Health check endpoint configuration. */
	health?        : {
		/** Path of the health endpoint. Default: '/health'. */
		path?   : string
		/** Register health endpoint (when active: true). Default: false until opted in. */
		active? : boolean
		/** Additional health options (summary, description, error400, additionalResponseValues). */
		opts?   : HealthRouteOptions
	}
	/** Hooks executed during app setup. */
	hook?          : {
		/** Runs before middleware/routes are configured; receives the Hono OpenAPI instance. */
		beforeAll? : <E extends object>( app: AppSuper<E>['app'] ) => void
	}
}
```

## Examples

### Enable health check

```ts twoslash
import { App } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'API',
	description : 'API with health check',
	health      : {
		active : true,
		path   : '/health',
		opts   : {
			summary                  : 'Check API health status',
			description              : 'Check if your API is healthy',
			additionalResponseValues : { database: true },
		},
	},
} )
```

`additionalResponseValues` currently supports boolean flags (for example `{ database: true }`); the endpoint always returns `{ ok: true, ...additionalResponseValues }`.

### CORS, cache and trailing slash

```ts
import { App } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'API',
	description : 'Configured API',
	cors        : {
		origin       : [ 'https://app.example.com' ],
		allowMethods : [ 'GET', 'POST', 'PUT', 'DELETE' ],
	},
	cache         : { cacheName: 'api-cache', cacheControl: 'max-age=60' },
	trailingSlash : 'trim',
	poweredBy     : false,
} )
```

### Disable docs in production

`docs` is disabled by default when `NODE_ENV=production`. You can also disable it explicitly:

```ts
const app = new App( {
	version     : process.env.npm_package_version || '1.0.0',
	title       : 'Private API',
	description : 'Internal API',
	docs        : { active: false },
	health      : { active: true, path: '/internal/health' },
} )
```

`secureHeaders` is enabled by default and 500 responses hide internal error details when `NODE_ENV=production` (or when `errorDetails: false` is passed).

### Middleware, hooks and IP restriction

```ts
import {
	App,
	secureHeaders,
	bodyLimit,
} from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'API',
	description : 'Hardened API',
	hook        : {
		beforeAll : honoApp => {

			honoApp.use( '*', secureHeaders() )
			honoApp.use( '*', bodyLimit( { maxSize: 1024 * 1024 } ) )

		},
	},
} )

app.use( '*', async ( c, next ) => {

	console.log( `${c.req.method} ${c.req.path}` )
	await next()

} )
```

`app.honoInstance` exposes the underlying `OpenAPIHono` instance for advanced middleware, and `app.use`, `app.get`, `app.post`, etc. are available through `AppSuper`/Hono.

### IP restriction helper

```ts
app.setIpRestriction( {
	pattern : '/admin/*',
	getIP   : c => c.req.header( 'x-forwarded-for' )?.split( ',' )[0]?.trim() || 'unknown',
	rules   : { allow: [ '127.0.0.1' ] },
} )
```

## Methods and properties

- `app.add(routeConfig, handler)` — register an OpenAPI route.
- `app.route(path, childApp)` — mount a child `App` (or `Route`) under a path prefix.
- `app.getOpenApiObject()` — return the OpenAPI document object.
- `app.getPaths()` — unique registered route paths.
- `app.addComponent(type, name, component)` — register an OpenAPI component schema.
- `app.fetch` — Hono fetch handler (bound to the app), suitable for Node/Bun/Deno/Cloudflare adapters or `@backan/server`.
- `app.honoInstance` — raw `OpenAPIHono` instance.
- `app.logger(data)` — override to integrate structured logging.
