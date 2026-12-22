# Migration guides

## `Route` → `App` + `app.route()`

`Route` is deprecated. Migrate route modules to child `App` instances and mount them with `app.route(path, childApp)`.

### Before

```ts
import { Route } from 'backan'

const route = new Route({ path: 'users' })

route.add(
	{
		method: 'get',
		path: '/',
		responses: {
			200: route.response.responseJSONSuccess(route.validation.object({ ok: route.validation.boolean() })),
		},
	},
	(c) => route.response.addSuccessResponse(c, { ok: true }),
)

// in app.ts
app.addRoute(route) // deprecated
```

### After

```ts
import { App } from 'backan'

const route = new App()

route.add(
	{
		method: 'get',
		path: '/',
		responses: {
			200: route.response.responseJSONSuccess(route.validation.object({ ok: route.validation.boolean() })),
		},
	},
	(c) => route.response.addSuccessResponse(c, { ok: true }),
)

// in app.ts
app.route('users', route)
```

Nested routes work the same way: call `route.route('children', childApp)` inside a route app.

## Hono 5 changes

Backan `0.2.10` migrated from Hono 4 to Hono 5.

- **Runtime adapters are separate packages:** `hono/bun`, `hono/deno`, `hono/cloudflare-workers` and `hono/vercel` were removed from core Hono. Install `@hono/bun`, `@hono/deno`, `@hono/cloudflare-workers` or `@hono/vercel` as needed. For Node use `@hono/node-server` (including `@hono/node-server/conninfo`).
- **`getConnInfo` helper:** Backan now dynamically imports the adapter package for the requested runtime and returns `undefined` if it is not installed.
- **No API changes required for normal `App` usage** if you only use `App`, `Route` and the re-exported Hono middleware; run your test suite after upgrading.

## TypeScript 7 status

TypeScript `~6.0.3` remains the supported version for now. TypeScript 7 removes the JavaScript Compiler API used by `vite-plugin-dts` / `unplugin-dts` and the current `@microsoft/api-extractor` bundling path fails when bundling declarations (`Unable to follow symbol for "Promise"/"Parameters"`). A dedicated migration can be attempted once `unplugin-dts`/API Extractor publish TS7-compatible releases; track the devDependencies update separately from Hono 5.
