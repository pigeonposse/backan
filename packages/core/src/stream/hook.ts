type hookStdoutCallback = (
	string: string,
	encoding: BufferEncoding,
	isError: boolean,
	fd?: number,
) => void

/**
 * Hooks the stdout and stderr streams to intercept their outputs.
 * @param          callback - A function to be called with the intercepted output.
 *                          The callback receives four parameters: the output string, encoding, file descriptor, and a boolean indicating if it's stderr.
 * @returns {void}          - A function to restore the original stdout and stderr behavior.
 */
export const hookStdout = (callback: hookStdoutCallback) => {
	const boundProcessStdout = process.stdout.write.bind(process.stdout)
	const boundProcessStderr = process.stderr.write.bind(process.stderr)
	process.stdout.write = ((
		string: string | Uint8Array,
		encoding?: BufferEncoding | ((err?: Error) => void),
		fd?: (err?: Error) => void,
	): boolean => {
		if (typeof string !== 'string') return boundProcessStdout(string)
		const enc = typeof encoding === 'string' ? encoding : 'utf8'
		boundProcessStdout(string, enc)
		callback(string, enc, false, typeof fd === 'number' ? fd : undefined)
		return true
	}) as unknown as typeof process.stdout.write

	process.stderr.write = ((
		string: string | Uint8Array,
		encoding?: BufferEncoding | ((err?: Error) => void),
		fd?: (err?: Error) => void,
	): boolean => {
		if (typeof string !== 'string') return boundProcessStderr(string)
		const enc = typeof encoding === 'string' ? encoding : 'utf8'
		boundProcessStderr(string, enc)
		callback(string, enc, true, typeof fd === 'number' ? fd : undefined)
		return true
	}) as unknown as typeof process.stderr.write

	return () => {
		process.stdout.write = boundProcessStdout
		process.stderr.write = boundProcessStderr
	}
}
