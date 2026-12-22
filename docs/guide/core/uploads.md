# File uploads

Backan uses Hono's validation integration, so multipart/form-data uploads can be described and validated with Zod. Uploaded files arrive as `File` instances (Web API).

```ts
import { App, bodyLimit } from 'backan'

const app = new App({
	version: '1.0.0',
	title: 'Uploads API',
	description: 'API with a validated multipart upload',
})

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

// Reject large bodies before parsing multipart data.
app.use('/files', bodyLimit({ maxSize: MAX_FILE_SIZE + 1024 }))

const FILE_SCHEMA = app.validation
	.instanceof(File)
	.refine((file) => file.size <= MAX_FILE_SIZE, 'File is too large')
	.refine(
		(file) => ['image/png', 'image/jpeg', 'application/pdf'].includes(file.type),
		'Unsupported file type',
	)
	.openapi({ type: 'string', format: 'binary' })

app.add(
	{
		method: 'post',
		path: '/files',
		request: {
			body: {
				content: {
					'multipart/form-data': {
						schema: app.validation.object({
							title: app.validation.string().min(1).max(120),
							file: FILE_SCHEMA,
						}),
					},
				},
			},
		},
		responses: {
			200: app.response.responseJSONSuccess(
				app.validation.object({
					title: app.validation.string(),
					filename: app.validation.string(),
					size: app.validation.number(),
				}),
			),
			400: app.response.responseJSONError400,
			413: app.response.responseJSONError400,
			500: app.response.responseJSONError500,
		},
		tags: ['files'],
	},
	async (c) => {

		try {
			const { title, file } = c.req.valid('form')
			// Persist the file using your storage layer (object storage, disk, ...).
			// Never trust file.name or file.type for authorization decisions.
			return app.response.addSuccessResponse(c, {
				title,
				filename: file.name,
				size: file.size,
			})
		} catch (e) {
			return app.response.add500Error(c, e)
		}

	},
)
```

## Security notes

- Enforce both `bodyLimit` and per-file schema checks; the Zod refinement limits file size but multipart parsing may already have buffered the request.
- Validate MIME type and file signature/magic bytes on the server, and store uploads outside the public web root or in object storage.
- Generate random storage names; do not use the client-provided filename as a filesystem path.
- Scan uploaded files with antivirus (for example ClamAV) if they will be served to other users.
- Serve downloads with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.
- Required files need `.openapi({ required: [...] })` or `.nonoptional()` as appropriate for your OpenAPI schema.
