# Responses and errors

Backan provides helper functions on `app.response` (also available on `route.response` and from `backan/utils`) so handlers return consistent payloads with matching OpenAPI schemas.

## Success helpers

```ts
return app.response.addSuccessResponse( c, { hello: 'world' } )      // 200 JSON
return app.response.addSuccess201Response( c, { id: '123' } )        // 201 JSON
return app.response.addSuccess202Response( c, { accepted: true } )   // 202 JSON
```

Each helper returns the Hono JSON response typed with the JSON status code, so route handlers and OpenAPI response schemas accept it directly.

## Error helpers

```ts
return app.response.add400Error( c, error )   // 400 with validation/bad-request shape
return app.response.add500Error( c, error )   // 500 with internal error shape
```

- `add400ErrorObject(error)` and `add500ErrorObject(data)` build the plain error payloads.
- `add404Error(c, { id, message, help })` is used by the built-in not-found handler.
- The default logger (`app.logger`) logs JSON payloads with an ISO timestamp; override `app.logger` to integrate your logging stack.

## Error payload shapes

`400`:

```ts
type Error400Object = {
	status  : 400
	id      : string
	message : string
	error   : unknown
	help    : string | undefined
}
```

`500`:

```ts
type Error500Object = {
	status  : 500
	id      : string
	message : string
	error   : unknown
	help    : string
}
```

## OpenAPI response descriptors

Use these when declaring `responses` in `app.add({...})`:

```ts
app.response.responseJSONSuccess( schema )       // 200 application/json
app.response.responseStreamSuccess( schema )     // 200 text/plain (streams)
app.response.responseJSONError400                // 400 descriptor
app.response.responseJSONError404                // 404 descriptor
app.response.responseJSONError500                // 500 descriptor
app.response.schemaError400 / schemaError404 / schemaError500
```

`responseJSONSuccess` and `responseStreamSuccess` accept a second `more` object whose properties are merged into the response descriptor (for example a custom `description`).

## Error identifiers and messages

`app.ERROR_ID` is a constant map with stable ids:

| ID | Meaning |
| --- | --- |
| `PAGE-NOT-FOUND` | Route not found (`404`) |
| `BAD-REQUEST` | Generic bad request (`400`) |
| `SERVER-FETCH` | Internal server error (`500`) |
| `VALIDATION` | Zod validation failure (`400`) |
| `NO-DOCS-PROVIDED` | Docs disabled/not available in not-found help |

`app.RESPONSE_MESSAGES` contains the default messages (`ERROR_400`, `ERROR_404`, `ERROR_500`, `SUCCESS_FETCH`, `HELP_400`, `HELP_500`, ...). You can override messages per app or per mounted child app, for example:

```ts
route.RESPONSE_MESSAGES.ERROR_400 = 'Error getting random data'
```

The `ERROR_400` override is also picked up by the health route option `error400`.

## Custom error class

`ApiError` (exported from `@backan/core` internal modules / types) is a small `Error` subclass with an id and `details`, plus `ApiError.isInstanceOf(value)` for safe checks. Use it in your own services and translate it to `400`/`404`/`500` in the route handler.

## Production error details

`errorDetails` controls whether internal error information is included in `500` responses:

- Default: `true` outside production and `false` when `NODE_ENV=production`.
- You can force it with `new App({ ..., errorDetails: false })` or `errorDetails: true`.
- Errors are always logged through `app.logger`; only the HTTP response is sanitized.
- The built-in health route error uses the same helper.

For custom 400 responses, `add400ErrorObject` now preserves an explicit `id`/`message` object (for example `{ id: 'VALIDATION', message: '...' }`) instead of treating the message as an id, and `RESPONSE_MESSAGES`/`ERROR_ID` are copied per app so overriding one app does not mutate another app's messages.
