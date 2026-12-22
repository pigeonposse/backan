# Streaming responses

Backan re-exports Hono streaming helpers from `backan/utils` (`@backan/core/utils`):

- `stream(c, callback, onError?)` — generic streaming response.
- `streamText(c, callback)` — `text/plain` chunked response.
- `streamSSE(c, callback)` — Server-Sent Events response.

## NDJSON-style stream

```ts
import { App } from 'backan'
import { stream } from 'backan/utils'

const app = new App()
const id = 'stream-example'

app.add(
	{
		method: 'post',
		path: '/stream',
		request: {
			body: {
				content: {
					'application/json': {
						schema: app.validation.object({ count: app.validation.number().int().min(1) }),
					},
				},
			},
		},
		responses: {
			200: app.response.responseStreamSuccess(app.validation.string()),
			400: app.response.responseJSONError400,
			500: app.response.responseJSONError500,
		},
		tags: [id],
	},
	async (c) => {

		try {
			const { count } = c.req.valid('json')
			return await stream(
				c,
				async (s) => {

					s.onAbort(async () => {

						console.info('Client aborted the stream')

					})

					for (let i = 1; i <= count; i++) {
						await s.writeln(JSON.stringify({ index: i }))
					}
					await s.close()

				},
				async (e, s) => {

					await s.writeln(JSON.stringify(app.response.add400ErrorObject(e)))

				},
			)
		} catch (e) {
			return app.response.add500Error(c, e)
		}

	},
)
```

`stream()` returns a `Response`; if you declare `responseStreamSuccess` in the OpenAPI responses, cast the return value in TypeScript or use the handler type assertion accepted by your client generator.

## Server-Sent Events

```ts
import { streamSSE } from 'backan/utils'

app.get('/events', async (c) => {

	return streamSSE(c, async (sse) => {

		let id = 0
		while (!sse.closed) {
			await sse.writeSSE({
				event: 'tick',
				id: String(++id),
				data: JSON.stringify({ time: Date.now() }),
			})
			await new Promise((resolve) => setTimeout(resolve, 1000))
		}

	})
})
```

## Operational tips

- Always handle client disconnects (`onAbort` / `sse.closed`) to release resources.
- Put reverse proxies and servers behind sensible timeouts; long-lived streams may need proxy buffering disabled.
- Avoid unbounded streams or infinite loops without backpressure/connection limits.
- Do not leak sensitive data in error chunks; Error details follow the `errorDetails` setting only for JSON 500 responses — sanitize streamed errors yourself.
