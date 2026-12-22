# BACKAN library

Start building your REST API app now 🌈.

## 🔑 Installation

<!--@include: ../../partials/install.md-->

[![NPM Version](https://img.shields.io/npm/v/backan?style=for-the-badge&color=yellow)](https://www.npmjs.com/package/backan)

### Install only `core`

::: code-group

```bash [npm]
npm install @backan/core
```

```bash [pnpm]
pnpm add @backan/core
```

```bash [yarn]
yarn add @backan/core
```

```bash [bun]
bun add @backan/core
```

```bash [deno]
deno add npm:@backan/core
```

:::

[![NPM Version](https://img.shields.io/npm/v/%40backan%2Fcore?style=for-the-badge&color=yellow)](https://www.npmjs.com/package/@backan/core)

## Setup

You can automatically create a `backan` template with:

<!--@include: ../../partials/create.md-->

<video src="/backan-create.webm" controls/>

[Read more](../create/index.md)

## Create `App` instance

[Read more](./app.md)

## Create routes

[Read more](./route.md)

## Add endpoints

- [GET](./get.md)
- [POST](./post.md)
- [PUT](./put.md)
- [PATCH](./patch.md)
- [DELETE](./delete.md)
- [STREAM](./stream.md)

## Validation and responses

- [Validation](./validation.md)
- [Responses and errors](./errors.md)
- [Middleware](./middleware.md)
- [Utilities and Hono middleware](./utils.md)

## Recipes

- [Authentication (JWT/JWK)](./auth.md)
- [File uploads](./uploads.md)
- [Streaming and SSE](./streaming.md)

## Migrating

- [Route → App and Hono 5 notes](../development/migration.md)
- [Deployment](../development/deployment.md)

## Production

- [Security guide](../development/security.md)

## Development of this library

- [dovenv workflow](../development/dovenv.md)
- [Package overview](../development/packages.md)
