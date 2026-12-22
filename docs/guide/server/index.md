# *Backan* `Server`

Build the `backan` server with zero config.

## 🔑 Installation

::: code-group

```bash [npm]
npm install @backan/server
```

```bash [pnpm]
pnpm add @backan/server
```

```bash [yarn]
yarn add @backan/server
```

```bash [bun]
bun add @backan/server
```

```bash [deno]
deno add npm:@backan/server
```

:::

[![NPM Version](https://img.shields.io/npm/v/@backan/server?style=for-the-badge&color=yellow)](https://www.npmjs.com/package/@backan/server)

## 📈 Usage

```ts
import { server } from '@backan/server'
import { App } from 'backan'

// create a backan app
const app = new App( {
	version     : '1.0.0',
	title       : 'BACKAN sample application',
	description : 'API documentation',
} )

// start a Node server for the app
await server( { app } )
```

`server()` uses `@hono/node-server` and binds to `localhost:80` by default (or `https` protocol when `port` is `443`; TLS termination is expected to happen at a proxy/platform).

## ⚙️ Configuration

```ts
type ServerOpts = {
	/** The Backan app instance (or anything exposing a fetch handler). */
	app         : App<Env> | InstanceType<typeof App>
	/** Port to listen on. Default: 80. */
	port?       : number
	/** Hostname to bind. Default: 'localhost'. */
	hostname?   : string
	/** Protocol hint ('http' | 'https'). Default: 'http' unless port is 443. */
	protocol?   : 'http' | 'https'
	/** Try consecutive ports when the requested port is in use. Default: false. */
	autoPort?   : boolean
	/** Allow CLI flags --port, --hostname, --protocol, --autoPort. Default: false. */
	allowFlags? : boolean
	/** Called when the server starts. */
	onSuccess?  : ( info: ServerInfo ) => Promise<void>
	/** Called when an error occurs. */
	onError?    : ( opts: { id: ServerError; error: unknown; data: ServerInfo } ) => Promise<void>
	/** Called on Ctrl+C / exit code 130. */
	onExit?     : ( opts: { data: ServerInfo } ) => Promise<void>
}

type ServerInfo = {
	hostname : string
	port     : number
	protocol : string
	url      : string
}
```

Server error ids (`SERVER_ERROR`):

- `PORT-NOT-AVAILABLE` — the requested port is already in use.
- `PORTS-NOT-AVAILABLE` — `autoPort` exhausted 500 attempts.
- `HOSTNAME-NOT-VALID` — hostname could not be resolved (`ENOTFOUND`).
- `UNEXPECTED` — any other error.

## 💡 Examples

### Zero config

```ts
import { server } from '@backan/server'
import app from './app.js' // your default-exported Backan app

await server( { app } )
```

### Fully customized

```ts
import { server } from '@backan/server'
import app from './app.js'

await server( {
	app,
	hostname   : '0.0.0.0',
	port       : 1312,
	autoPort   : true,
	allowFlags : true,
	onError    : async ( { id, error } ) => {

		if ( id === 'UNEXPECTED' ) console.error( 'Unexpected error', error )
		else console.error( `Server error: ${id}` )

	},
	onSuccess : async info => console.info( 'Server ready', info ),
	onExit    : async () => console.warn( 'Bye!' ),
} )
```

With `allowFlags: true`, the same server can be tuned from the command line:

```bash
node dist/server.js --port=1312 --hostname=0.0.0.0 --autoPort
```

### Health endpoint

```ts
const app = new App( {
	version     : '1.0.0',
	title       : 'API',
	description : 'API',
	health      : { active: true, path: '/health' },
} )

await server( { app, port: 3000 } )
```

Then `GET http://localhost:3000/health` returns `{ "ok": true }` (plus any boolean `additionalResponseValues`).

> [!TIP]
> For production use a process manager or container and put a reverse proxy/platform in front for TLS, request limits and edge rate limiting. See [Security](../development/security.md).
