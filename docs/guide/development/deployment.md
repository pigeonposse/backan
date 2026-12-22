# Deployment

Backan apps expose a standard `fetch` handler, so they can run anywhere Hono runs. Pick the runtime adapter you need.

## Node.js (`@backan/server`)

```ts
import { App } from 'backan'
import { server } from '@backan/server'

const app = new App({
	version: process.env.npm_package_version ?? '1.0.0',
	title: 'My API',
	description: 'Production API',
	docs: { active: false },
	health: { active: true, path: '/health' },
})

const httpServer = await server({
	app,
	hostname: process.env.HOST ?? '0.0.0.0',
	port: Number(process.env.PORT ?? 3000),
	onSuccess: (info) => console.log(`Listening on ${info.url}`),
	onError: ({ id, error }) => console.error(`Server error: ${id}`, error),
})
```

`server()` returns the Node `ServerType` instance (useful for graceful shutdown):

```ts
process.on('SIGTERM', () => {
	httpServer?.close(() => process.exit(0))
})
```

Environment variables: `PORT`, `HOST`, `NODE_ENV=production` (disables `/docs` by default and hides error details in 500 responses).

## Docker (example)

```dockerfile
FROM node:24-alpine AS base
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile --prod --ignore-scripts
COPY . .
RUN pnpm build
USER node
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Adjust copy/build steps to your build tool; keep secrets out of image layers and use runtime environment variables.

## Bun / Deno / Cloudflare / Vercel

Because `App.fetch` follows the Web Fetch API, use Hono's runtime adapters for your platform:

```ts
// Bun
export default { fetch: app.fetch }

// Deno
Deno.serve(app.fetch)

// Cloudflare Workers
export default { fetch: app.fetch }

// Vercel (for example in api/index.ts)
import { handle } from '@hono/vercel'
export const GET = handle(app)
```

Install the matching adapter package. Hono 5 moved runtime helpers such as connection info (`getConnInfo`) into separate packages:

```bash
pnpm add @hono/node-server # includes @hono/node-server/conninfo
pnpm add @hono/bun @hono/deno @hono/cloudflare-workers @hono/vercel
```

`getConnInfo()` from Backan dynamically loads the adapter you installed when you pass `'node' | 'bun' | 'deno' | 'cf-workers' | 'vercel'`; it returns `undefined` when the adapter is missing.

## Production checklist

- Disable `/docs` (default in production) or protect it; keep `/health` on an internal path if needed.
- Configure reverse-proxy TLS, request size limits and timeouts.
- Set `cors` to an explicit origin list.
- Use `secureHeaders` (enabled by default) and review CSP/headers for your frontend needs.
- Keep `errorDetails` disabled in production (default when `NODE_ENV=production`) and log errors internally.
- Use a process manager/container platform with restart and readiness checks.
- Monitor the health endpoint and structured logs.
