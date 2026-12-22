# Security

This page collects the security rules for contributors and the checklist for applications built with Backan. The disclosure policy lives in [`SECURITY.md`](https://github.com/pigeonposse/backan/blob/main/SECURITY.md) at the repository root.

## Repository security

- **Never commit secrets.** Use environment variables locally and GitHub Actions Secrets in CI (`.env` files are not committed; no npm tokens, Cloudflare credentials or personal tokens in code).
- **Lockfile and release age.** `pnpm install --frozen-lockfile` in CI; `minimumReleaseAge: 1440` in `pnpm-workspace.yaml`; `~` dependency ranges; committed `pnpm-lock.yaml`.
- **Audit gate.** `pnpm security:audit` runs in CI and in the security update workflow; `pnpm audit` must report no known vulnerabilities before merging dependency changes.
- **Automated updates.** Dependabot (weekly, grouped), the daily `Automatic security updates` workflow and CodeQL are enabled in `.github/workflows/`.
- **Least privilege in workflows.** Workflows declare explicit `permissions`; `dependabot-auto-merge.yml` uses `pull_request_target` only to inspect Dependabot metadata and never checks out or executes PR code.
- **Publishing provenance.** npm publishing uses `NPM_CONFIG_PROVENANCE: true` in the release workflow.
- **Review docs code samples.** `twoslash` snippets are executed during docs build type-checking; never put real credentials in examples.

## Hardening a Backan application

Backan is intentionally small: it gives you route definitions, validation and helpful middleware, but production hardening is the application's responsibility.

### Disable or protect documentation in production

```ts
const app = new App( {
	version     : '1.0.0',
	title       : 'My API',
	description : 'Production API',
	docs        : { active: false },
	health      : { active: false },
} )
```

If you need Swagger UI in production, protect it with authentication or IP restriction:

```ts
import { App, secureHeaders } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'My API',
	description : 'Production API',
	health      : { path: '/internal/health' },
} )

app.use( '/docs*', async ( c, next ) => {

	const token = c.req.header( 'authorization' )
	if ( token !== `Bearer ${process.env.DOCS_TOKEN}` ) return c.json( { error: 'Unauthorized' }, 401 )
	await next()

} )

app.use( '*', secureHeaders() )
```

### Middleware worth enabling

- `secureHeaders()` — common security headers.
- `bodyLimit({ maxSize: ... })` — limit request body size to prevent memory abuse.
- `timeout(...)` — fail slow requests.
- `cors({ origin: [ 'https://app.example.com' ], allowMethods: [ 'GET', 'POST' ] })` — avoid `origin: '*'` with credentials.
- `csrf()` — CSRF protection for cookie-based flows.
- `jwt()` / `jwk()` — verify bearer tokens (prefer a JWKS endpoint over a static secret when possible).
- `ipRestriction(...)` or `app.setIpRestriction(...)` — restrict admin/internal endpoints.
- `compress()` / `cache(...)` / `etag()` — performance helpers; configure cache carefully for authenticated responses.

### Authentication and authorization

Backan does not ship a user model or session store. Add authentication as middleware (JWT/JWK, API keys, reverse-proxy auth) and check authorization inside every sensitive handler. Never trust client-provided identifiers without validation.

### Validation

Use `route.validation` (Zod via `@hono/zod-openapi`) for params, query, headers, cookies and bodies. Validation failures are converted to structured `400` responses by the default hook. Prefer `.openapi(...)` schemas and `app.response.responseJSONSuccess(...)` so the generated OpenAPI contract matches runtime behavior.

### Error handling

Use `app.response.add400Error(c, e)` and `app.response.add500Error(c, e)` inside handlers. The default 500 helper includes error details in development-friendly form; in production, audit or replace `app.logger` and error formatting if responses may expose stack traces or internal data to untrusted clients.

### TLS, proxies and rate limiting

Terminate TLS at a reverse proxy or platform load balancer and forward only trusted headers. Add rate limiting at the edge or with middleware appropriate to your runtime. The included `@backan/server` is a minimal Node server: use a process manager/container in production and do not expose internal ports directly.

### Secrets and configuration

Read configuration from environment variables at runtime (for example `process.env.DATABASE_URL`); never embed secrets in the client bundle or OpenAPI docs. Use `docs: { active: false }` if schemas contain internal details you do not want to publish.

## Reporting a vulnerability

See [`SECURITY.md`](https://github.com/pigeonposse/backan/blob/main/SECURITY.md) for the private reporting process, supported versions and coordinated disclosure policy.
