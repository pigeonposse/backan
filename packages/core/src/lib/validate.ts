import { z as validate } from '@hono/zod-openapi'

import type { z as Validate } from '@hono/zod-openapi'

type ObjectInput = { [key: string]: string | number }

type LiteralObjectValue<T extends ObjectInput> = Validate.ZodLiteral<T[keyof T]>
type LiteralObjectValues<T extends ObjectInput> = [
	LiteralObjectValue<T>,
	...LiteralObjectValue<T>[],
]
type LiteralObjectValuesResponse<T extends ObjectInput> = Validate.ZodUnion<LiteralObjectValues<T>>

const createLiteralObjectValues = <T extends ObjectInput>(
	obj: T,
): LiteralObjectValuesResponse<T> => {
	const literals = Object.values(obj).map((value) => validate.literal(value))
	return validate.union(literals as never) as LiteralObjectValuesResponse<T>
}

export {
	validate,
	Validate,
	createLiteralObjectValues,
	// createLiteralEnumFromObjectValues,
}
