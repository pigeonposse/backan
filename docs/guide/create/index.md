# Setup a `backan` project

A CLI for creating new [Backan](https://backan.pigeonposse.com) projects.

[![NPM Version](https://img.shields.io/npm/v/create-backan?style=for-the-badge&color=yellow)](https://www.npmjs.com/package/create-backan)

![backan-image](/create-banner.png)

<video src="/backan-create.webm" controls autoplay />

## CLI

<!--@include: ../../partials/create.md-->

Available templates (`TEMPLATE`):

- `demo` — demo API in JavaScript.
- `demo-ts` — demo API in TypeScript.
- `skeleton` — minimal skeleton in JavaScript.
- `skeleton-ts` — minimal skeleton in TypeScript.

```bash
Usage: create-backan [options]

Options:
      --output      Set the path where you want to create your project        [string]
      --name        Set the name of the project                               [string]
      --input       Select the project template                               [string]
                    [choices: "demo", "demo-ts", "skeleton", "skeleton-ts"]
      --install     Select the package manager to install dependencies        [string]
                    [choices: "npm", "pnpm", "yarn", "deno", "none"]
      --openEditor  Select the text editor to open the project                [string]
                    [choices: "subl", "code", "webstorm", "none"]
      --debug       Enable debug mode                                         [boolean]
  -h, --help        Show help                                                 [boolean]
  -v, --version     Show version number                                       [boolean]
```

## API

You can also use `create-backan` programmatically:

```js twoslash
import { create } from 'create-backan'

await create( {
	output     : './my-project',
	name       : 'my-app-name',
	input      : 'demo-ts',
	install    : 'npm',
	openEditor : 'code',
} )
```

## Parameters

```ts twoslash
import type { CreateParams } from 'create-backan'

const params: CreateParams = {
	input  : 'skeleton-ts',
	output : './my-api',
}
void params
```

`CreateParams` extends the `creatium` build options (output path, name, installer, editor, debug) and restricts `input` to the available template keys. `TEMPLATE` is exported for convenience:

```ts
import { create, TEMPLATE } from 'create-backan'

await create( {
	input  : TEMPLATE.SKELETON_TS,
	output : './my-api',
} )
```

## Examples

```bash
npm create backan@latest -- --name my-app-name --input skeleton --install npm
pnpm create backan@latest --name my-app-name --input skeleton-ts --install pnpm
```

## Next steps

Start building with the library: [Read more](../core/app.md). See the [packages overview](../development/packages.md) and the [dovenv development guide](../development/index.md) if you want to contribute to the repository.
