# Security policy

## Supported versions

Security fixes are applied to the latest release published on npm (the `main` branch and its latest tag). Older versions do not receive backported fixes.

## Reporting a vulnerability

Please report security issues **privately** to `dev@pigeonposse.com` with the subject `[SECURITY] backan`. You can also use GitHub's private vulnerability reporting (Security → Advisories → Report a vulnerability) if it is enabled for the repository.

Include as much detail as possible:

- Description of the issue, affected package(s) and versions.
- Impact and attack scenarios.
- Steps to reproduce or a proof of concept.
- Any suggested fix or mitigation.

Do **not** publish the vulnerability in public issues, social networks or forums before a fix is released. We will acknowledge receipt within a reasonable time (target: 72 business hours), keep you informed of the progress and credit you in the release notes if you wish.

## Scope

- **In scope:** code and configuration of the packages in this repository (`backan`, `@backan/core`, `@backan/server`, `@backan/builder`, `@backan/client`, `create-backan`, `@backan/config`, `@backan/docs`), their build and release workflows, dependency choices and published package contents.
- **Out of scope:** vulnerabilities in third-party services, denial of service against our infrastructure, social engineering and issues in applications built with Backan that are caused by the application's own code, configuration or missing hardening.

## Security model of Backan

Backan is a library and toolkit built on top of [Hono](https://hono.dev/) and [Zod](https://zod.dev/) for building REST APIs with runtime validation and OpenAPI documentation. It does not provide authentication, authorization, TLS termination, persistence or rate limiting by default: those are responsibilities of the application that consumes Backan.

Security practices in this repository:

- **Runtime validation:** request bodies, parameters and query strings are validated with Zod schemas through `@hono/zod-openapi`. Invalid requests return structured `400` errors.
- **Secure defaults and opt-in hardening:** utilities expose Hono middleware such as `secureHeaders`, `cors`, `csrf`, `bodyLimit`, `timeout`, `ipRestriction`, `jwt` and `jwk`. Applications should configure them according to their threat model.
- **Documentation endpoints:** `/docs` and `/docs.json` can be disabled with `docs: { active: false }` or restricted in production. The health endpoint can also be disabled or moved with `health: { active: false, path: '...' }`.
- **Secrets:** never commit `.env` files, tokens or private keys. Use environment variables locally and GitHub Secrets in CI. The repository uses `GITHUB_TOKEN`, `secrets.NPM_ACCESS_TOKEN`, `secrets.CLOUDFLARE_API_TOKEN` and `secrets.CLOUDFLARE_ACCOUNT_ID` only inside GitHub Actions.
- **Secure defaults in `App`:** `secureHeaders` is enabled by default, docs endpoints are disabled by default when `NODE_ENV=production`, and `errorDetails` hides stack traces/raw errors from 500 responses in production.
- **Dependencies:** `preinstall` runs `pnpm run security:audit` before every install; direct dependencies use `~` ranges, the lockfile is committed and installed with `pnpm install --frozen-lockfile` in CI. `pnpm-workspace.yaml` enforces `minimumReleaseAge: 1440` (only package versions published at least 24 hours ago are installed) and contains explicit security overrides for vulnerable transitive dependencies.
- **Automated maintenance:** Dependabot checks npm and GitHub Actions weekly (grouped by ecosystem), the `Automatic security updates` workflow runs `pnpm audit --fix=override` daily, updates patch/minor dependencies within `~` ranges, verifies the workspace and opens a pull request; Dependency Review blocks advisories on PRs, CodeQL scans the JavaScript/TypeScript code, SBOM artifacts are generated, and GitHub Actions are pinned to commit SHAs.
- **Release integrity:** packages are published with npm provenance enabled (`NPM_CONFIG_PROVENANCE: true`) through GitHub Actions and Changesets.

Before exposing an API in production, review the production checklist in [`docs/guide/development/security.md`](docs/guide/development/security.md): disable or protect API docs and health endpoints as needed, configure HTTPS at the reverse proxy, add authentication, CORS allow-lists, security headers, body limits, timeouts, rate limiting, logging that avoids sensitive data and error responses that do not leak stack traces.

## Coordinated disclosure

We will publicly credit reporters of valid vulnerabilities if they wish, once the fix is released and deployed. We may publish a GitHub Security Advisory for significant issues.
