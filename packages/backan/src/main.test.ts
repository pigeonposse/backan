import { describe, expect, it } from 'vitest'

import { createClient as coreClient } from './client'
import { App, Route } from './main'
import * as testing from './testing'
import * as utils from './utils'

describe('backan umbrella package', () => {
	it('re-exports core runtime, utils, client and testing helpers', () => {
		expect(typeof App).toBe('function')
		expect(typeof Route).toBe('function')
		expect(typeof utils.validate.string).toBe('function')
		expect(typeof utils.responseJSONSuccess).toBe('function')
		expect(typeof coreClient).toBe('function')
		expect(typeof testing).toBe('object')
	})
})
