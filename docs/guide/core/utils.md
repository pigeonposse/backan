# `backan/utils` - Utility exports

These are helpful utilities, response helpers and Hono middleware re-exported by `backan` and `@backan/core` for building APIs faster with Hono.

## Validation and responses

- `validate` — the Zod namespace used by `app.validation`.
- `createLiteralObjectValues` — build a Zod union of literals from a constant object.
- `responseJSONSuccess`, `responseStreamSuccess` — OpenAPI success response descriptors.
- `responseJSONError400`, `responseJSONError404`, `responseJSONError500` — OpenAPI error descriptors.
- `schemaError400`, `schemaError404`, `schemaError500` — Zod error schemas.
- `add400Error`, `add400ErrorObject`, `add404Error`, `add500Error`, `add500ErrorObject`, `addSuccessResponse`, `addSuccess201Response`, `addSuccess202Response` — response helpers.

See [Responses and errors](./errors.md) and [Validation](./validation.md).

## Hono middleware and helpers

### 🌐 Swagger UI

- `swaggerUI` — serve interactive API docs.

```ts
import { swaggerUI } from 'backan/utils'

app.get( '/reference', swaggerUI( { url: '/docs.json' } ) )
```

### 🧁 Cookies & sessions

- `getCookie`, `setCookie`, `deleteCookie`, `getSignedCookie`, `setSignedCookie` — work with cookies. Use signed cookies or `jwt` for authentication; set `httpOnly`, `secure` and `sameSite` appropriately.

### 📦 Cache, compression and ETag

- `cache`, `compress`, `etag` — response caching/compression/smart conditional responses.

### 🧠 Context storage

- `contextStorage`, `getContext` — store and retrieve request-scoped context across async calls.

### 🔄 URL normalization

- `appendTrailingSlash`, `trimTrailingSlash` — normalize URL endings (also configurable via `App`'s `trailingSlash`).

### 🌍 CORS

- `cors` — Cross-Origin Resource Sharing middleware.

```ts
app.use( '*', cors( { origin: [ 'https://app.example.com' ] } ) )
```

### 🕵️ Secure headers and CSRF

- `secureHeaders` — common security headers.
- `csrf` — CSRF token origin checks for cookie-based flows.

### ⛔ IP restriction

- `ipRestriction` — restrict access by client IP.

### 🕑 Timeout and body limit

- `timeout`, `bodyLimit` — request timeouts and body size limits.

### 🧹 Pretty JSON

- `prettyJSON` — pretty-print JSON in dev (enabled by default in `App` when `jsonPretty: true`).

### 🔄 Method override

- `methodOverride` — allow `_method` to override HTTP methods.

### 🧠 Combine

- `some`, `every`, `except` — combine middleware/handlers.

### 🧾 Accepts

- `accepts` — content negotiation.

### 🧼 Powered by

- `poweredBy` — add the `X-Powered-By` header (used by `App` unless `poweredBy: false`).

### 🧼 Logger

- `logger` — request logging middleware.

### 🌐 Language detection

- `languageDetector` — detect preferred language from headers.

### ⚠️ HTTP exceptions

- `HTTPException` — throw structured HTTP errors.

### 🔐 JWT & JWK

- `jwt`, `jwk` — handle JWT auth and JSON Web Keys.

```ts
import { jwt } from 'backan/utils'

app.use( '/secure/*', jwt( { secret: process.env.JWT_SECRET! } ) )
```

### 🔁 Proxy

- `proxy` — forward requests to another origin.

### 🏭 Factory

- Re-exports from `hono/factory` (`createFactory`, `createMiddleware`, ...).

### 🧠 Hono adapter helpers

- `env`, `getRuntimeKey` — runtime helpers re-exported from Hono.
- `getConnInfo( type )` — dynamically loads `getConnInfo` from the Hono 5 runtime adapter package for `node`, `bun`, `deno`, `cf-workers` or `vercel`. Install the matching adapter (`@hono/node-server`, `@hono/bun`, `@hono/deno`, `@hono/cloudflare-workers`, `@hono/vercel`); returns `undefined` when it is not installed.
- `createClient` (from `@backan/core/client` or `backan/client`) — typed Hono RPC client (`hc`).

### 🌊 Streaming

- `stream`, `streamText`, `streamSSE` — streaming helpers from `hono/streaming`, also used by the `STREAM` endpoint examples.
- `utils` from the stream module exposes `hookStdout` helpers.

See [Middleware](./middleware.md) for examples.
