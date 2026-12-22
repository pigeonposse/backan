# What is BACKAN?

![HEADER](/banner.png)

**`BACKAN`** is a library and toolkit designed to build **REST API** applications quickly and safely, with runtime validation and automatic OpenAPI documentation.

> [!IMPORTANT]
> Currently in phase `Beta`. The library can be used in production, but APIs may evolve until version `1`. To avoid ongoing maintenance issues, installing a fixed version (without `^`) is recommended for applications.

## Project intention

Backan is not intended to be a substitute for any web framework. It focuses on a specific use case: building APIs with less boilerplate, explicit runtime validation and a generated OpenAPI contract. Its design comes from the PigeonPosse collective's need to create well-documented APIs quickly — for example the API section of [`bepp`](https://github.com/pigeonposse/bepp/tree/main/packages/api).

Internally it is built on [Hono](https://hono.dev/) and [Zod](https://zod.dev/) via `@hono/zod-openapi`.

## What it includes

- ✅ **Request validation** with Zod (`route.validation`) and sensible default `400` responses.
- ✅ **Near-automatic OpenAPI documentation** served at `/docs` (Swagger UI) and `/docs.json`.
- ✅ **Response helpers** with consistent payloads and matching OpenAPI schemas.
- ✅ **Hono middleware re-exports** (CORS, secure headers, JWT, CSRF, cache, timeout, body limits, ...).
- ✅ **Streaming** helpers (`stream`, `streamText`, `streamSSE`).
- ✅ **Server** (`@backan/server`) for running an app on Node with zero config.
- ✅ **Builder** (`@backan/builder`) for executables, OpenAPI JSON, `.d.ts` files and Markdown docs.
- ✅ **Client** (`@backan/client`) typed `openapi-fetch` wrapper.
- ✅ **Project creator** (`create-backan`) with JavaScript/TypeScript demo and skeleton templates.
- ✅ **dovenv workspace**: checks, docs, lint, Git hooks, versioning and publishing.

## Get started

Start building your REST API app now 🌈.

[Read more](./core/index.md)

[Get started with Backan server](./server/index.md)

[Create a typed client](./client/index.md)

## Build your project

The Backan builder library allows you to build:

- [**Executables / binaries**](./builder/index.md#build-binaries): build binaries for all supported systems/architectures with zero config.
- [**JSON schema file**](./builder/index.md#build-json-and-typescript-definitions): export the **OpenAPI schema** to a JSON file.
- [**TypeScript definitions file**](./builder/index.md#build-json-and-typescript-definitions): export the OpenAPI schema to a `.d.ts` file.
- [**Markdown documentation**](./builder/index.md#build-markdown-documentation): generate application docs as Markdown.
- [**Typed client**](./client/index.md): consume the API from a frontend or another service.

## Contribute and self-host the docs

This repository is built with **dovenv** and the PigeonPosse theme.

- [Development overview](./development/index.md)
- [dovenv configuration and commands](./development/dovenv.md)
- [Packages and architecture](./development/packages.md)
- [Testing](./development/testing.md)
- [Dependencies and automated updates](./development/dependencies.md)
- [Security](./development/security.md)
- [Releases](./development/releases.md)
- [Troubleshooting](./development/troubleshooting.md)

[Read the v1 roadmap](../todo/v1.md)
