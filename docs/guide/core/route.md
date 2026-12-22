# Routes and mounting apps

Backan used to expose a `Route` class. It is still exported for backwards compatibility but is marked **deprecated**. The recommended way to split an API is to create child `App` instances and mount them with `app.route(path, childApp)`.

## Creating a nested app

```ts twoslash
import { App } from 'backan'

const childApp = new App()

childApp.add(
	{
		method    : 'get',
		path      : '/',
		summary   : 'Get a random fact',
		responses : {
			200 : childApp.response.responseJSONSuccess( childApp.validation.object( { fact: childApp.validation.string() } ) ),
			400 : childApp.response.responseJSONError400,
			500 : childApp.response.responseJSONError500,
		},
		tags : [ 'random' ],
	},
	c => childApp.response.addSuccessResponse( c, { fact: 'Example fact' } ),
)

const app = new App( {
	version     : '1.0.0',
	title       : 'BACKAN Example',
	description : 'API with a nested app',
} )

app.route( 'random', childApp )

export default app
```

The child routes are served under `/random/...` and appear in the OpenAPI document of the parent app.

## Deprecated `Route` class

```ts
import { App, Route } from 'backan'

const route = new Route( { path: 'users' } )
// use route.add(...) for endpoints
const app = new App( { version: '1.0.0', title: 'API', description: 'API' } )
app.addRoute( route ) // deprecated
```

If you have existing code using `Route`, prefer migrating it to `new App()` + `app.route(path, app)`. `Route` works by extending the same `AppSuper` base class and exposing `path` and `add`.

## Telling apps apart: routes vs documented apps

`new App({ version, title, description })` enables:

- `/docs` Swagger UI,
- `/docs.json` OpenAPI JSON,
- built-in 404 handler with docs help URL.

An `App` created without all three fields is a lightweight route container. It still supports `add`, `response`, `validation`, `ERROR_ID`, `RESPONSE_MESSAGES`, middleware and `route()`, but does not register docs or 404 of its own.

## Registering routes

```ts
const app = new App( {
	version     : '1.0.0',
	title       : 'API',
	description : 'API',
} )

app.add(
	{
		method    : 'get',
		path      : '/health',
		responses : { 200 : app.response.responseJSONSuccess( app.validation.object( { ok: app.validation.boolean() } ) ) },
		tags      : [ 'system' ],
	},
	c => app.response.addSuccessResponse( c, { ok: true } ),
)

app.get( '/ping', c => c.text( 'pong' ) ) // raw Hono route (not in OpenAPI)
```

See [GET](./get.md), [POST](./post.md), [PUT](./put.md), [PATCH](./patch.md), [DELETE](./delete.md) and [STREAM](./stream.md) for method-specific examples.
