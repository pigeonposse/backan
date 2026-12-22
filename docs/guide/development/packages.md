# Packages

Backan is split into focused packages so applications only install what they need.

| Package | Name | Role | Built output |
| --- | --- | --- | --- |
| `packages/core` | `@backan/core` | Core `App`/`Route` classes, Zod/OpenAPI integration, responses, health route, Hono utilities and stream helpers. | `dist/main.js`, `dist/utils.js`, `dist/client.js`, `dist/testing.js` + `.d.ts` |
| `packages/backan` | `backan` | Umbrella package re-exporting `@backan/core`, utils, client, testing and shared types. | `dist/main.js`, `dist/utils.js`, `dist/client.js`, `dist/testing.js` + `.d.ts` |
| `packages/server` | `@backan/server` | Zero-config Node.js server for a Backan app using `@hono/node-server`. | `dist/main.js` + `.d.ts` |
| `packages/builder` | `@backan/builder` | Build binaries (`binarium`), OpenAPI JSON/d.ts (`openapi-typescript`) and Markdown docs (`openapi-to-md`). Also exposes `backan-builder` CLI. | `dist/main.js`, `dist/bin.js` + `.d.ts` |
| `packages/client` | `@backan/client` | Thin wrapper around `openapi-fetch` to create a typed client from generated OpenAPI types. | `dist/main.js` + `.d.ts` |
| `packages/create` | `create-backan` | Interactive CLI scaffolder based on `creatium` with JavaScript/TypeScript demo and skeleton templates. | `dist/bin.js`, `dist/main.js` + `.d.ts` |
| `packages/_config` | `@backan/config` | Private shared TypeScript config (`tsconfig.json`), constants and test helpers. | source only (private workspace package) |
| `packages/docs` | `@backan/docs` | Private VitePress documentation package configured through dovenv. | `build/docs` (static site) |

## Dependency graph

```text
@backan/config (tsconfig/constants)
        ▲
        │
@backan/core ──────────────► backan (umbrella re-exports)
   ▲        ▲                     ▲
   │        │                     │
@backan/server  @backan/builder  @backan/client
                      │
                      └──────────► @backan/docs (docs examples/twoslash)
create-backan (standalone CLI; reads metadata from backan package)
```

Internal packages are referenced with `workspace:*`. Never import another package's `src/` directory from a different package: use the public export paths (`@backan/core/utils`, `@backan/core/client`, `@backan/core/test`, `backan`, etc.).

## `@backan/core`

Main exports from `@backan/core`:

- `App`: configures an OpenAPI-aware Hono application with JSON pretty printing, optional CORS, cache, trailing slash handling, `X-Powered-By`, health route, docs route (`/docs` + `/docs.json`), hooks and 404 handling.
- `Route`: deprecated route class kept for backwards compatibility. New code should create child apps with `new App()` and mount them with `app.route('/path', childApp)`.
- Types: `AppParameters`, `RouteParams`, `HealthRouteOptions`, `ServerError`-related utility types and response error types.

Subpath exports:

- `@backan/core/utils`: Zod validation helpers (`validate`, `createLiteralObjectValues`), response helpers (`responseJSONSuccess`, `schemaError400/404/500`, `addSuccessResponse`, `add400Error`, ...), Hono middleware (`cors`, `secureHeaders`, `csrf`, `jwt`, `jwk`, `bodyLimit`, `timeout`, `ipRestriction`, `cache`, `compress`, `prettyJSON`, `etag`, `logger`, `languageDetector`, `methodOverride`, `proxy`, ...), streaming helpers (`stream`, `streamText`, `streamSSE`) and `getConnInfo` (loads Hono 5 adapter packages dynamically).
- `@backan/core/client`: `createClient` from `hono/client` plus its types.
- `@backan/core/test`: re-exports `hono/testing` helpers.

## `backan`

The umbrella package for quick starts. It re-exports:

- `App` and `Route` from `@backan/core`
- all utilities from `@backan/core/utils`
- `createClient` from `@backan/core/client`
- test helpers from `@backan/core/test`
- shared types via `export type *`

Use `backan` when you want a single dependency for both building the app and using utils. Use `@backan/core` when you only need the runtime core.

## `@backan/server`

`server({ app, ... })` starts a Node HTTP server with:

- zero-config defaults (`localhost`, port `80` or `443` protocol hint, `http`), returns the Node server handle (also works with port `0` for ephemeral ports),
- automatic next-port search with `autoPort: true`,
- CLI flag support with `allowFlags: true` (`--port`, `--hostname`, `--protocol`, `--autoPort`),
- lifecycle callbacks `onSuccess`, `onError` and `onExit`,
- structured error ids `SERVER_ERROR` (`PORT-NOT-AVAILABLE`, `PORTS-NOT-AVAILABLE`, `HOSTNAME-NOT-VALID`, `UNEXPECTED`).

## `@backan/builder`

- `build(...)` (from `binarium`) builds standalone executables from a server entry file.
- `buildSchema({ app, output, dts })` writes an OpenAPI JSON file and (by default) an accompanying `*.d.ts` file with the generated OpenAPI types. Returns a Promise.
- `buildMD({ app, output })` creates OpenAPI schema temporarily and converts it to Markdown with `openapi-to-md` (spawned without a shell).
- CLI: `backan-builder --input=src/server.ts --name=my-app --output=build --type=all`; supports `--json` for machine-readable output and exits non-zero on failure.

## `@backan/client`

```ts
import { createClient } from '@backan/client'
import type { paths } from './openapi.d.ts'

const client = createClient<paths>( { baseUrl: 'http://localhost:3000' } )
const response = await client.GET( '/health' )
```

Generate `paths` with `buildSchema` from `@backan/builder`.

## `create-backan`

Templates:

- `demo` (JavaScript)
- `demo-ts` (TypeScript)
- `skeleton` (JavaScript)
- `skeleton-ts` (TypeScript)

Programmatic API: `create(params, opts)` and `TEMPLATE` constant from `create-backan`. See [Create](../create/index.md).

## `@backan/docs`

Private package that owns the VitePress/dovenv documentation configuration and the Playwright smoke test for the docs. See [dovenv](./dovenv.md).
