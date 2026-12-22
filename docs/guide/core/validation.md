# Validation

Backan validates requests with [Zod](https://zod.dev/) through `@hono/zod-openapi`. Every `App` (and deprecated `Route`) exposes a `validation` property with the Zod namespace re-exported as `validate`.

## Using `route.validation`

```ts
import { App } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'Users API',
	description : 'Example users API',
} )

app.add(
	{
		method  : 'post',
		path    : '/users/:id',
		request : {
			params : app.validation.object( {
				id : app.validation.string().uuid(),
			} ),
			query : app.validation.object( {
				include : app.validation.enum( [ 'profile', 'roles' ] ).optional(),
			} ),
			body : {
				content : {
					'application/json' : {
						schema : app.validation.object( {
							name  : app.validation.string().min( 2 ),
							email : app.validation.string().email(),
							age   : app.validation.number().int().positive().optional(),
						} ),
					},
				},
			},
		},
		responses : {
			200 : app.response.responseJSONSuccess(
				app.validation.object( {
					id   : app.validation.string(),
					name : app.validation.string(),
				} ),
			),
			400 : app.response.responseJSONError400,
			404 : app.response.responseJSONError404,
			500 : app.response.responseJSONError500,
		},
		tags : [ 'users' ],
	},
	async c => {

		const { id }              = c.req.valid( 'param' )
		const { include }         = c.req.valid( 'query' )
		const { name, email }     = c.req.valid( 'json' )
		return c.json( { id, name, email, include } )

	},
)
```

When a request fails validation, `AppSuper`'s default hook returns a structured `400` response:

```json
{
	"status": 400,
	"id": "VALIDATION",
	"message": "Bad request",
	"error": [ /* Zod issues */ ],
	"help": "Please read the documentation for a successful response"
}
```

## Typed responses

`app.response.responseJSONSuccess(schema)` builds the OpenAPI response object for JSON success payloads. `responseStreamSuccess(schema)` does the same for `text/plain` streaming responses. The generated `/docs.json` document uses the same schemas, so the OpenAPI contract and runtime validation stay aligned.

## Literal object unions

`createLiteralObjectValues` is exported from `backan/utils` / `@backan/core/utils` to build a union of Zod literals from an object of primitive values:

```ts
import { createLiteralObjectValues } from '@backan/core/utils'

const ROLE = {
	ADMIN : 'admin',
	USER  : 'user',
} as const

const roleSchema = createLiteralObjectValues( ROLE )
// z.ZodUnion<[z.ZodLiteral<'admin'>, z.ZodLiteral<'user'>]>
```

It is useful for enums declared as constant objects and for keeping values and types in sync.

## Validation target names

Hono/Zod validation targets follow Hono's conventions:

- `param` for path params (`c.req.valid('param')`)
- `query` for query string (`c.req.valid('query')`)
- `json` for `application/json` bodies (`c.req.valid('json')`)
- `form` for form/multipart bodies (`c.req.valid('form')`)
- `header`, `cookie` when configured in `request` with the Hono OpenAPI shape.

## Tips

- Use `.openapi({ example: ... })` to enrich the generated API documentation.
- Keep response schemas explicit: generated clients (`@backan/client`) get their types from OpenAPI, not from runtime inference.
- Avoid large, deeply nested Zod schemas in hot paths; reuse shared schemas.
- Use `app.validation` (a `z` instance) consistently instead of importing Zod separately so all schemas share the same version.
