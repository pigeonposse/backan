import {
	getCurrentDir,
	joinPath,
} from '@dovenv/core/utils'

import { buildSchema } from '../../src/schema'
import { app }         from '../app/main'

const output = joinPath( getCurrentDir( import.meta.url ), 'openapi.json' )
buildSchema( {
	app,
	output,
} )
console.log(`Output: ${output}`)