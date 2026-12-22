# Authentication

Backan includes Hono middleware re-exports for JWT/JWK validation, but it does not ship a user database or session store. Add authentication as middleware and enforce authorization in each sensitive handler.

## JWT bearer tokens

```ts
import { App, jwt } from 'backan'

const app = new App({
	version: '1.0.0',
	title: 'Protected API',
	description: 'API protected with JWT',
})

const secret = process.env.JWT_SECRET
if (!secret) throw new Error('JWT_SECRET is required')

app.use('/private/*', jwt({ secret }))

app.add(
	{
		method: 'get',
		path: '/private/profile',
		responses: {
			200: app.response.responseJSONSuccess(
				app.validation.object({
					sub: app.validation.string(),
				}),
			),
			401: app.response.responseJSONError400,
		},
		tags: ['auth'],
	},
	(c) => {

		const payload = c.get('jwtPayload') as { sub?: string }
		return app.response.addSuccessResponse(c, { sub: payload.sub ?? 'unknown' })

	},
)
```

Put the JWT secret in an environment variable (or GitHub Secret in CI). Never commit it or expose it to frontend bundles.

## JWK / remote identity provider

Use `jwk` when tokens are signed by an identity provider with a public JWKS endpoint:

```ts
import { jwk } from 'backan/utils'

app.use(
	'/private/*',
	jwk({
		jwks_uri: 'https://auth.example.com/.well-known/jwks.json',
	}),
)
```

Verify audience, issuer and token expiration in your authorization logic; Hono validates the signature, but your application owns the claim policy.

## API keys / custom middleware

```ts
app.use('/admin/*', async (c, next) => {

	const token = c.req.header('authorization')?.replace(/^Bearer\s+/i, '')
	if (!token || token !== process.env.ADMIN_TOKEN) {
		return c.json({ error: 'Unauthorized' }, 401)
	}
	await next()

})
```

Use constant-time comparison for secret tokens in production code (for example `crypto.timingSafeEqual`).

## Authorization checklist

- Validate tokens and API keys before handlers run, on every protected route.
- Check ownership/roles inside the handler; do not trust IDs supplied by clients.
- Use HTTPS (terminated at your reverse proxy/platform) so bearer tokens are not sent in clear text.
- Configure `cors` with an explicit origin allow-list when credentials/cookies are used.
- Enable `csrf()` for cookie-based browser flows.
- Rate-limit login/token endpoints at the edge or with middleware.
- Log authentication failures without logging raw tokens or passwords.
