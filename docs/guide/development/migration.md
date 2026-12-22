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

## TypeScript 7

The repository now runs on **TypeScript `~7.1.2`**. Since TS7 does not expose the JavaScript Compiler API:

- `@typescript/typescript6` is installed as a fallback.
- Package declarations are emitted per-file with `dts({ entryRoot: 'src' })` (no `bundleTypes`), avoiding API Extractor's TS7 bundling issue.
- Docs `twoslash` configures `twoslashOptions.tsModule` and `tsLibDirectory` with TS6 (`packages/docs/dovenv.config.js`), so docs samples are still type-checked.
- `@backan/builder` aliases `typescript` to `@typescript/typescript6` and bundles `openapi-typescript` so schema `.d.ts` generation works with TS7.
- Scaffolded TypeScript templates include `@typescript/typescript6` and use `dts({ entryRoot: 'src' })`.
- Keep `typescript` on TS7 and update `@typescript/typescript6` alongside it until `openapi-typescript`, `unplugin-dts` and API Extractor support TS7 directly.
