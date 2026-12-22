import { OpenAPIHono } from '@hono/zod-openapi'

import { ERROR_ID, RESPONSE_MESSAGES } from './const'
import * as response from './response'
import { Route } from './route'
import { validate } from './validate'

import type { Context } from 'hono'

type AppResponse = {
	add400Error: (c: Context, e: unknown) => ReturnType<typeof response.add400Error>
	add400ErrorObject: (e: unknown) => ReturnType<typeof response.add400ErrorObject>
	add404Error: typeof response.add404Error
	add500Error: (c: Context, e: unknown) => ReturnType<typeof response.add500Error>
	add500ErrorObject: typeof response.add500ErrorObject
	addSuccess201Response: typeof response.addSuccess201Response
	addSuccess202Response: typeof response.addSuccess202Response
	addSuccessResponse: typeof response.addSuccessResponse
	responseJSONError400: typeof response.responseJSONError400
	responseJSONError404: typeof response.responseJSONError404
	responseJSONError500: typeof response.responseJSONError500
	responseJSONSuccess: typeof response.responseJSONSuccess
	responseStreamSuccess: typeof response.responseStreamSuccess
	schemaError400: typeof response.schemaError400
	schemaError404: typeof response.schemaError404
	schemaError500: typeof response.schemaError500
}

export class AppSuper<Env extends object> {
	/**
	 * Whether error responses include internal error details (stack traces/objects).
	 * Defaults to false in production (`NODE_ENV=production`) and true otherwise.
	 */
	errorDetails: boolean =
		typeof process !== 'undefined' && process.env?.NODE_ENV === 'production' ? false : true

	/**
	 * Method to add route with OpenAPI configuration.
	 */
	add: AppSuper<Env>['app']['openapi']

	constructor() {
		this.add = this.app.openapi
	}

	/**
	 * Validation option works with zod library.
	 * @see https://zod.dev/
	 * @example const stringSchema = validation.string()
	 */
	validation = validate

	RESPONSE_MESSAGES = { ...RESPONSE_MESSAGES }

	/**
	 * Predefined error IDs used for consistent error identification in responses.
	 * These are used throughout the application to ensure uniform error handling.
	 *
	 */
	ERROR_ID = { ...ERROR_ID }

	/**
	 * Contains methods to generate and handle responses, including error handling.
	 *
	 * This object allows adding success responses, 500 errors, and 400 errors with predefined structures.
	 */
	response: AppResponse = {
		...response,
		addSuccessResponse: response.addSuccessResponse,
		add500ErrorObject: response.add500ErrorObject,
		add500Error: (c: Context, e: unknown) => {
			const loggedData = {
				id: this.ERROR_ID.SERVER_FETCH,
				error: e,
			}
			this.logger(JSON.stringify(response.add500ErrorObject(loggedData)))
			return response.add500Error(
				c,
				this.errorDetails ? loggedData : { id: this.ERROR_ID.SERVER_FETCH, error: {} },
			)
		},
		add400ErrorObject: (e: unknown) => {
			const object = e && typeof e === 'object' ? (e as Record<string, unknown>) : undefined
			const id =
				typeof object?.id === 'string'
					? object.id
					: typeof object?.message === 'string'
						? object.message
						: this.ERROR_ID.BAD_REQUEST
			const message =
				typeof object?.id === 'string' && typeof object.message === 'string'
					? object.message
					: this.RESPONSE_MESSAGES.ERROR_400
			const error = object && 'error' in object ? object.error : e
			return response.add400ErrorObject({
				id,
				message,
				error,
			})
		},
		add400Error: (c: Context, e: unknown) => {
			const res = this.response.add400ErrorObject(e)
			// console.log( res )
			this.logger(JSON.stringify(res))
			return response.add400Error(c, res)
		},
	}

	protected app = new OpenAPIHono<Env>({
		defaultHook: (res, c) => {
			if (res.success) return res

			return this.response.add400Error(c, {
				id: this.ERROR_ID.VALIDATION,
				message: this.RESPONSE_MESSAGES.ERROR_400,
				error: res.error.issues,
			})
		},
	})

	/**
	 * Hono app instace for add hono custom routes or middlewars or etc
	 */
	honoInstance = this.app

	/**
	 * Logs a string of data, determining if it's JSON and formatting accordingly.
	 * This method can be overridden to customize how logging is handled within the application.
	 * By default, it logs data to the console, parsing JSON strings if necessary.
	 * @param {string} data - The string to log. If it's JSON, it will be parsed and logged as an object.
	 * @example
	 *
	 * // Customizing logger
	 * app.logger = (data: string) => {
	 *   // Custom logging logic, e.g., writing to a file
	 *   fs.appendFileSync('app.log', data + '\n');
	 * };
	 */
	logger = (data: string) => {
		const isJsonString = (str: string) => {
			try {
				JSON.parse(str)
				return true
			} catch {
				return false
			}
		}

		const isJSON = isJsonString(data)
		const timestamp = new Date().toISOString()

		console.log(
			isJSON
				? {
						...JSON.parse(data),
						time: timestamp,
					}
				: data,
		)
	}

	/**
	 * Adds a route to the BACKAN application instance.
	 * @param {Route} app - The route to add, containing the path and the associated app.
	 * @param route
	 * @deprecated
	 */
	addRoute<R extends Route<Env, string>>(route: R) {
		this.app.route(route.path, route.app)
	}

	/**
	 * Adds a route to the BACKAN application instance.
	 * @param {AppSuper} app - The route to add, containing the path and the associated app.
	 * @param path
	 * @param route
	 */
	route<R extends AppSuper<Env>>(path: string, route: R) {
		this.app.route(path, route.app)
	}

	/**
	 * Registers an OpenAPI component within the app's OpenAPI registry.
	 * @returns {void}
	 */
	addComponent(
		type:
			| 'schemas'
			| 'responses'
			| 'parameters'
			| 'examples'
			| 'requestBodies'
			| 'headers'
			| 'securitySchemes'
			| 'links'
			| 'callbacks'
			| 'pathItems'
			| 'mediaTypes',
		name: string,
		component: unknown,
	) {
		return this.app.openAPIRegistry.registerComponent(type, name, component as never)
	}

	/**
	 * Retrieves a list of unique paths from the application's routes.
	 * @returns {string[]} - An array of unique paths as strings.
	 */
	getPaths() {
		const uniquePaths = new Set(
			this.app
				.all()
				.routes.filter((d) => d.path && !d.path.endsWith('*'))
				.map((d) => d.path),
		)

		return Array.from(uniquePaths)
	}
}
