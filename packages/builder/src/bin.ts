#!/usr/bin/env node
import { build } from './main'

const args = process.argv.slice(2)
const jsonOutput = args.includes('--json')

try {
	await build({ input: '' })
	if (jsonOutput) console.log(JSON.stringify({ ok: true }))
} catch (error) {
	const message = error instanceof Error ? error.message : String(error)
	if (jsonOutput) console.log(JSON.stringify({ ok: false, error: message }))
	else console.error(`Backan builder failed: ${message}`)
	process.exit(1)
}
