# Create `STREAM` *endpoint*

<!--@include: ../../partials/coming-soon.md-->

## Usage

```ts
import { App } from 'backan'
import { stream } from 'backan/utils'

const app = new App()

app.add(
	{
		method: 'post',
		path: '/stream',
		request: {
			body: {
				content: {
					'application/json': {
						schema: app.validation.object({ loop: app.validation.number() }),
					},
				},
			},
		},
		responses: {
			200: app.response.responseStreamSuccess(app.validation.string()),
			400: app.response.responseJSONError400,
			500: app.response.responseJSONError500,
		},
		tags: ['loop'],
	},
	async (c) => {

		try {
			const { loop } = c.req.valid('json')
			return await stream(
				c,
				async (s) => {

					const write = async (data: string, success = true) => {

						await s.writeln(JSON.stringify({ success, data }))

					}

					s.onAbort(async () => await write('aborted', false))

					for (let i = 0; i < loop; i++) {
						await write(String(i))
					}

					await s.close()

				},
				async (e, s) => {

					await s.writeln(JSON.stringify(app.response.add400ErrorObject(e)))

				},
			)
		} catch (e) {
			return app.response.add400Error(c, e)
		}

	},
)

export default app
```

See [Streaming and SSE](./streaming.md) for `streamText`, `streamSSE` and operational tips.
