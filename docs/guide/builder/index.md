# *Backan* `Builder`

The Backan builder library helps you ship a Backan application: build standalone executables, export the OpenAPI JSON and TypeScript definitions, generate Markdown API documentation and create a typed client.

- [**Executables / binaries**](#build-binaries)
- [**JSON schema file**](#build-json-types-schema)
- [**TypeScript definitions file**](#build-json-types-schema)
- [**Markdown documentation**](#build-markdown-documentation)
- [**Create client**](#create-client)

## 🔑 Installation

::: code-group

```bash [npm]
npm install @backan/builder
```

```bash [pnpm]
pnpm add @backan/builder
```

```bash [yarn]
yarn add @backan/builder
```

```bash [bun]
bun add @backan/builder
```

```bash [deno]
deno add npm:@backan/builder
```

:::

[![NPM Version](https://img.shields.io/npm/v/@backan/builder?style=for-the-badge&color=yellow)](https://www.npmjs.com/package/@backan/builder)

## Build `binaries`

Package your Node.js project into an executable that can be run even on devices without Node.js installed. Binaries are built for `arm` and `x64` architectures (running on `x64` produces `x64`; running on `arm` produces both when the tooling supports it).

This package uses [binarium](https://www.npmjs.com/package/binarium) (built on `@yao-pkg/pkg`, `@vercel/ncc` and esbuild) to create executables. You can also use alternatives such as `ncc` or `pkg` directly if needed.

### 📈 Usage

::: code-group

```js twoslash
import { build } from '@backan/builder'

await build( {
	input : 'src/server.js', // JS or TS file
	name  : 'app-name', // defaults to the input filename
} )
```

```bash
backan-builder --input=src/server.js --name=app-name
```

:::

### ⚙️ Configuration

All options are available from the `backan-builder` CLI by appending `--option=value`:

```ts
type BuilderParams = {
	/** App server input file (extension optional: .ts, .js, .mjs, .mts). */
	input   : string
	/** Binary name. Defaults to the input filename. */
	name?   : string
	/** Output directory. Default: './build'. */
	outDir? : string
	/** Build only for the current OS. Default: false. */
	onlyOs? : boolean
	/** Build result type: 'all' | 'cjs' | 'bin'. Default: 'all'. */
	type?   : 'all' | 'cjs' | 'bin'
}
```

The package also re-exports the lower-level binarium helpers (`buildNode`, `buildDeno`, `buildAuto`, `defineConfig`, `BINARIUM_CONSTS`). See `packages/builder/src/main.ts` and `examples/build.ts`.

## Build `JSON` and TypeScript definitions

```js twoslash
// @filename: app.js
import { App } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'BACKAN Example app',
	description : 'API documentation',
} )

export { app }
// ---cut---
import { buildSchema } from '@backan/builder'
import { app } from './app.js'

await buildSchema( {
	app,
	output : 'openapi-schema.json',
} )
// writes openapi-schema.json and openapi-schema.d.ts
```

### Parameters

```ts
type BuilderSchemaParams<Env extends object> = {
	/** Backan application instance. */
	app    : App<Env>
	/** Output path for the JSON file (a `.json` extension is added when missing). */
	output : string
	/** Generate the `.d.ts` file next to the JSON. Default: true. */
	dts?   : boolean
}
```

`buildSchema` uses `openapi-typescript` to generate the `paths` type consumed by `@backan/client` (`createClient<paths>`). The builder bundles `openapi-typescript` with the `@typescript/typescript6` compiler-API fallback, so type generation keeps working when your project uses TypeScript 7.

## Build `Markdown` documentation

```js twoslash
// @filename: app.js
import { App } from 'backan'

const app = new App( {
	version     : '1.0.0',
	title       : 'BACKAN Example app',
	description : 'API documentation',
} )

export { app }
// ---cut---
import { buildMD } from '@backan/builder'
import { app } from './app.js'

await buildMD( {
	app,
	output : 'api-documentation.md',
} )
```

### Parameters

```ts
type BuilderMDParams<Env extends object> = {
	/** Backan application instance. */
	app    : App<Env>
	/** Output path for the Markdown file. */
	output : string
}
```

`buildMD` generates a temporary OpenAPI schema and converts it with `openapi-to-md`, then removes the temporary schema file.

## Create client

`@backan/client` provides the typed `openapi-fetch` wrapper for the generated `paths`:

[Read more about the client](../client/index.md).
