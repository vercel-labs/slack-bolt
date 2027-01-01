# @vercel/slack-bolt

## 2.0.2

### Patch Changes

- efb429c: Update `@vercel/functions` to `^4.0.8`.

## 2.0.1

### Patch Changes

- d8abc75: Update `@vercel/functions` to v4.

## 2.0.0

### Major Changes

- 0ac0691: `VercelReceiver` now extends Bolt's `HTTPReceiver`. Export `receiver.POST` instead of `createHandler(app, receiver)`, or pass an unread Web request to `receiver.fetch`. Bolt handles signatures, parsing, acknowledgments and error responses. Vercel’s `waitUntil` keeps listeners running after the response.

  If a listener misses the acknowledgment deadline, Bolt’s default `unhandledRequestHandler` returns HTTP `404` instead of v1’s custom `408`. Replace `ackTimeoutMs` with `unhandledRequestTimeoutMillis` to change the timer. Supply your own `unhandledRequestHandler` to change the response.

  The `vercel-slack` CLI and `@vercel/slack-bolt/preview` export are removed. Remove `vercel-slack build` (including `--cleanup`) from build scripts. The package no longer provisions or cleans up Slack apps for preview branches.

  Bolt routes OAuth by pathname. Export `receiver.GET` at the install and callback paths configured in `installerOptions.installPath` and `installerOptions.redirectUriPath`. Pass OAuth credentials and a persistent `installationStore` explicitly. Only the signing secret still defaults from the environment.

  Requires Node.js 22.19.0 or newer and `@slack/bolt` `^4.7.3` or `^5.0.0`. The Node.js minimum accounts for `undici` 8, which fresh Bolt 5 installations can resolve. See [Migrating from v1](https://github.com/vercel-labs/slack-bolt/blob/main/packages/slack-bolt/MIGRATION.md) for removed helpers, types, and changes to hooks and timeout behavior.

## 1.7.9

### Patch Changes

- ad003ae: Update `@vercel/functions` and refresh package build and test tooling.

## 1.7.8

### Patch Changes

- 9b62fe8: Update `@vercel/functions` and refresh package build and test tooling.

## 1.7.7

### Patch Changes

- bd90d09: Update `@vercel/functions` and refresh package test tooling.

## 1.7.6

### Patch Changes

- 8c24df5: Update `@vercel/functions` and refresh package test tooling.

## 1.7.5

### Patch Changes

- 805d43b: Update `@vercel/functions` and refresh package build tooling.

## 1.7.4

### Patch Changes

- fbdf046: Update `@vercel/functions` and refresh package build and test tooling.

## 1.7.3

### Patch Changes

- 621fa49: Update `@slack/logger`, `@vercel/functions`, and `zod`, and refresh package build and test tooling. Preserve support for Node.js 22 and newer and both Bolt 4 and Bolt 5.

## 1.7.2

### Patch Changes

- 01f7b0f: Refresh the package's Vite and Vitest development dependencies.

## 1.7.1

### Patch Changes

- 662ae31: Update compatible runtime and development dependencies and refresh the locked `qs` dependency to resolve two moderate security advisories. Retain support for Bolt 4 and Bolt 5.

## 1.7.0

### Minor Changes

- e551398: Support `@slack/bolt` 5.x by widening the peer dependency range to `^4.4.0 || ^5.0.0`.

  No source changes were needed. The receiver only depends on Bolt symbols that are unchanged in 5.x (`verifySlackRequest`, `ReceiverAuthenticityError`, `ReceiverMultipleAckError` and the `Receiver` interface), and Bolt 5 continues to consume the receiver's OAuth `installer` the same way. CI now runs the full suite against both Bolt 4 and Bolt 5.

  Things to know when upgrading to Bolt 5:

  - If you previously forced Bolt 5 with `--legacy-peer-deps`, remove it. That flag also skips `@slack/socket-mode`'s `undici` peer, which makes `require('@slack/bolt')` fail with `Cannot find module 'undici'`.
  - If you do not list `@slack/bolt` in your own `package.json` and rely on peer auto-install, pin it explicitly. The widened range means a fresh install now resolves to Bolt 5.
  - The OAuth installer still uses `@slack/oauth` 3.x internally (Bolt 5 ships 4.x), so Bolt 5 apps carry both. This is harmless: the shared `Installation`, `InstallationStore` and `Logger` types are structurally identical across the two versions. Two consequences:
    - `installerOptions.clientOptions` follows `@slack/web-api` 7's `WebClientOptions` (`agent`, `tls`), not 8's (`fetch`). A custom `fetch` passed to the Bolt `App` is not applied to the OAuth token exchange.
    - Errors passed to `installerOptions.callbackOptions.failure` are `@slack/oauth` 3.x instances. Check `error.code` rather than using `instanceof` against classes imported from `@slack/oauth`.

  Moving the installer to `@slack/oauth` 4.x is planned for the next major, when Bolt 4 support is dropped.

## 1.6.5

### Patch Changes

- ad44445: Bump `zod` to ^4.5.4.

## 1.6.4

### Patch Changes

- ea68c67: Update package dependencies.

## 1.6.3

### Patch Changes

- e1beec6: Update package dependencies.

## 1.6.2

### Patch Changes

- 66a5bd3: Paginate through all active branches during orphan cleanup so live branches beyond the first 100 are never misclassified as orphaned and their Slack apps deleted
- 13712a8: Prevent secret leakage by redacting raw Vercel API error response bodies from error messages on secret-sensitive endpoints (protection bypass and environment variable operations); only the Vercel error code is included.

## 1.6.1

### Patch Changes

- 3adddf0: Bump Next.js
- 9da1677: bump deps

## 1.6.0

### Minor Changes

- 9cd5951: Raise minimum supported Node.js version to >=22.0.0 (Node 20 is EOL). CI now tests against Node 22, 24, and 26.

### Patch Changes

- 9616b3d: Bump `@vercel/functions`, `@types/node`, and dev tooling (`@biomejs/biome`, `vitest`, `tsdown`, `tsx`). Add `vite` ^7.3.6 as a direct devDependency to resolve security advisories, replacing the previous root-level pnpm override.

## 1.5.1

### Patch Changes

- cf16f99: Adding parsed body to customPropertiesExtractor params

## 1.5.0

### Minor Changes

- 3d56462: Adding before process function + dynamic scope resolution

### Patch Changes

- fd4a7c3: bump deps

## 1.4.3

### Patch Changes

- 569a2d1: Bump dependencies and override vite due to vitest range including vulnerable version.

## 1.4.2

### Patch Changes

- e1802af: Add badges to README

## 1.4.1

### Patch Changes

- 6166cc8: Migrate to ts-down and bump all dependencies

## 1.4.0

### Minor Changes

- 074eae8: Add built in OAuth support for multi-tenant apps.

## 1.3.1

### Patch Changes

- 73e5d03: Warn users about mismatched service and config tokens that lead to failed installations.

## 1.3.0

### Minor Changes

- cf718ab: Add support for .yml and .yaml files for Slack app manifest
- 0130804: Add support for auto-refresh of Slack Configuration tokens

## 1.2.5

### Patch Changes

- 995aae8: show warning when branch param is missing

## 1.2.4

### Patch Changes

- 75429bf: Add debug logs to fetch when --debug flag is passed

## 1.2.3

### Patch Changes

- c94b47c: Improve error handling when manifest.json is missing

  Previously, when manifest.json was missing, users would see a raw Node.js ENOENT error. This change adds early validation in the CLI build process to provide a clear, actionable error message with documentation link when the manifest file is not found.

## 1.2.2

### Patch Changes

- 952c839: Fix protection bypass secret generation to meet Vercel API requirements

  The automation bypass secret generator was creating 64-character hex strings, but the Vercel API now requires exactly 32 characters without special characters. This change updates the secret generation to use 16 random bytes (resulting in 32 hex characters) instead of 32 random bytes (which resulted in 64 hex characters).

  This fixes deployment failures with the error: "Invalid value for `generate.secret` provided. Must be a string with a length of 32 characters. Cannot include special characters."

## 1.2.1

### Patch Changes

- 2608ccb: fix readme location for monorepo

## 1.2.0

### Minor Changes

- 2506df8: Add preview deployment support with automatic Slack app provisioning

  - New `vercel-slack` CLI that creates and manages a dedicated Slack app per preview branch
  - Rewrites manifest URLs to point to the preview deployment URL
  - Stores app credentials as branch-scoped environment variables
  - Auto-installs the app when `SLACK_SERVICE_TOKEN` is set
  - `--cleanup` flag removes Slack apps and env vars for inactive preview branches
  - New `preview` function exported from `@vercel/slack-bolt/preview` for programmatic usage

## 1.1.0

### Minor Changes

- 3f992a0: Fix late ack() calls after timeout. Previously, if `ack()` was called after the 3-second timeout had already fired, it would silently succeed instead of throwing an error. Now it properly throws `ReceiverMultipleAckError`, making it clear to developers that their acknowledgment was too late.

### Patch Changes

- c098020: Fix init retry after transient failure. Previously, if `app.init()` failed, the rejected promise was cached and all subsequent requests would fail until a cold start. Now the handler resets and retries initialization on the next request, allowing recovery from transient failures like network blips.

## 1.0.4

### Patch Changes

- bf45f37: upgrade vitest to v4
- 17b49fe: bump vercel packages to latest version

## 1.0.3

### Patch Changes

- e7f758f: Bump package dependencies

## 1.0.2

### Patch Changes

- 3ade59d: Bump dependencies

## 1.0.1

### Patch Changes

- e75d60e: Bug fix for empty error log when `createHandler` fails. Use `console.error` instead of `app.logger.error` which is undefined if `app.init` fails.

## 1.0.0

### Major Changes

- 9a99e5b: Release v1 of the package.

## 0.1.5

### Patch Changes

- 1660169: Fix URLs in our package.json for repository and bugs.

## 0.1.4

### Patch Changes

- 40126ec: Added better testing and error logging. Fixed bug where no error was logged for ReceiverAuthenticityError

## 0.1.3

### Patch Changes

- 34bcf47: Remove double error logging when SignatureVerificationError is thrown.
- bf81350: Add coded errors that follow the Bolt pattern

## 0.1.2

### Patch Changes

- 31250d6: Fix a bug that caused Slack commands to fail when the ack() response body is empty.

## 0.1.1

### Patch Changes

- 5749d5a: Update dependencies

## 0.1.0

### Minor Changes

- d3c926d: Improved version

## 0.0.1

### Patch Changes

- 859945e: Initial release
